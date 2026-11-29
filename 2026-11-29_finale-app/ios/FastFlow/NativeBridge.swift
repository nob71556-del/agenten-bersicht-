//
//  NativeBridge.swift
//  FastFlow
//
//  Verbindung zwischen Web-App und iOS. Die Web-App ruft
//  window.webkit.messageHandlers.fastflow.postMessage({ type: ... }) auf und bekommt
//  ein Promise mit der Antwort zurück.
//
//  Nachrichten:
//    haptic                 { style: "light" | "medium" | "success" }
//    storage.get            -> String? (gespeicherter App-Zustand als JSON; fällt bei Beschädigung auf Sicherungskopien zurück)
//    storage.set            { value: String } -> Bool
//    storage.wipeBackups    löscht die lokalen Sicherungskopien (nach „Alles zurücksetzen“)
//    cloud.status           -> { signedIn, entitled, available }
//    cloud.push             { value: String } -> { ok, error? }  (Snapshot komprimiert in iCloud ablegen)
//    cloud.pull             -> String? (Snapshot aus iCloud)
//    notifications.request  -> Bool (Erlaubnis erteilt?)
//    notifications.schedule { items: [{ id, at (ms seit 1970), title, body }] } -> Anzahl geplant
//    notifications.clear
//    widget.update          { payload: String (JSON für die Homescreen-Widgets), waterDay: "JJJJ-MM-TT", water: Int }
//    widget.pull            -> { day, water, known } (Wasserzähler, den das Widget evtl. erhöht hat)
//

import Foundation
import UIKit
import UserNotifications
import WebKit
import WidgetKit

final class NativeBridge: NSObject, WKScriptMessageHandlerWithReply {
    private static let notificationPrefix = "ff."
    /// iOS erlaubt höchstens 64 ausstehende lokale Mitteilungen pro App.
    private static let maxPending = 60

    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage,
        replyHandler: @escaping (Any?, String?) -> Void
    ) {
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else {
            replyHandler(nil, "invalid message")
            return
        }

        switch type {
        case "haptic":
            Haptics.play(body["style"] as? String ?? "light")
            replyHandler(true, nil)

        case "storage.get":
            replyHandler(AppStorageFile.read(), nil)

        case "storage.set":
            if let value = body["value"] as? String {
                replyHandler(AppStorageFile.write(value), nil)
            } else {
                replyHandler(nil, "missing value")
            }

        case "storage.wipeBackups":
            AppStorageFile.wipeBackups()
            replyHandler(true, nil)

        case "cloud.status":
            replyHandler(CloudSnapshot.status(), nil)

        case "cloud.push":
            if let value = body["value"] as? String {
                replyHandler(CloudSnapshot.push(value), nil)
            } else {
                replyHandler(nil, "missing value")
            }

        case "cloud.pull":
            replyHandler(CloudSnapshot.pull(), nil)

        case "notifications.request":
            Task { @MainActor in
                let granted = (try? await UNUserNotificationCenter.current()
                    .requestAuthorization(options: [.alert, .sound, .badge])) ?? false
                replyHandler(granted, nil)
            }

        case "notifications.schedule":
            let items = body["items"] as? [[String: Any]] ?? []
            Task { @MainActor in
                let count = await Self.schedule(items)
                replyHandler(count, nil)
            }

        case "notifications.clear":
            Task { @MainActor in
                await Self.removeOurPending()
                replyHandler(true, nil)
            }

        case "widget.update":
            guard let payload = body["payload"] as? String else { replyHandler(nil, "missing payload"); return }
            WidgetShare.update(payload: payload, waterDay: body["waterDay"] as? String, water: body["water"] as? Int)
            replyHandler(true, nil)

        case "widget.pull":
            replyHandler(WidgetShare.pull(), nil)

        default:
            replyHandler(nil, "unknown type \(type)")
        }
    }

    // MARK: Mitteilungen

    private static func removeOurPending() async {
        let center = UNUserNotificationCenter.current()
        let pending = await center.pendingNotificationRequests()
        let ids = pending.map(\.identifier).filter { $0.hasPrefix(notificationPrefix) }
        center.removePendingNotificationRequests(withIdentifiers: ids)
    }

    private static func schedule(_ items: [[String: Any]]) async -> Int {
        let center = UNUserNotificationCenter.current()
        await removeOurPending()
        let settings = await center.notificationSettings()
        guard settings.authorizationStatus == .authorized || settings.authorizationStatus == .provisional else { return 0 }

        let now = Date()
        var added = 0
        for item in items.prefix(maxPending) {
            guard let id = item["id"] as? String, id.hasPrefix(notificationPrefix),
                  let atMs = item["at"] as? Double,
                  let title = item["title"] as? String else { continue }
            let fireDate = Date(timeIntervalSince1970: atMs / 1000)
            let interval = fireDate.timeIntervalSince(now)
            guard interval > 1 else { continue }

            let content = UNMutableNotificationContent()
            content.title = title
            content.body = item["body"] as? String ?? ""
            content.sound = .default
            // Absoluter Zeitabstand: unabhängig von Zeitzone und Sommerzeit korrekt.
            let trigger = UNTimeIntervalNotificationTrigger(timeInterval: interval, repeats: false)
            do {
                try await center.add(UNNotificationRequest(identifier: id, content: content, trigger: trigger))
                added += 1
            } catch {
                continue
            }
        }
        return added
    }
}

// MARK: - Haptik

enum Haptics {
    static func play(_ style: String) {
        DispatchQueue.main.async {
            switch style {
            case "success":
                UINotificationFeedbackGenerator().notificationOccurred(.success)
            case "medium":
                UIImpactFeedbackGenerator(style: .medium).impactOccurred()
            default:
                UIImpactFeedbackGenerator(style: .light).impactOccurred()
            }
        }
    }
}

// MARK: - Dauerhafter Speicher

/// Speichert den App-Zustand als JSON-Datei in „Application Support“.
/// - Der Ordner liegt außerhalb der App selbst: Bei App-Updates bleibt die Datei unverändert erhalten.
/// - Application Support gehört zum iCloud-Backup des iPhones. Die Datei ist ausdrücklich nicht davon ausgenommen.
/// - Vor dem Überschreiben wird der letzte gültige Stand als Sicherungskopie aufgehoben
///   (höchstens eine neue pro Stunde, eine zweite, ältere pro Tag). Ist die Hauptdatei beschädigt, liest `read()` die Kopien.
/// - Es wird nur gültiges JSON geschrieben, ein leerer oder kaputter Stand ersetzt nie einen guten.
enum AppStorageFile {
    private static let names = ["fastflow-state.json", "fastflow-state.backup1.json", "fastflow-state.backup2.json"]
    private static let options: Data.WritingOptions = [.atomic, .completeFileProtectionUntilFirstUserAuthentication]

    private static func fileURL(_ name: String) -> URL? {
        let fm = FileManager.default
        guard let dir = fm.urls(for: .applicationSupportDirectory, in: .userDomainMask).first else { return nil }
        try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent(name)
    }

    private static func isValidState(_ data: Data) -> Bool {
        ((try? JSONSerialization.jsonObject(with: data)) as? [String: Any]) != nil
    }

    private static func includeInBackup(_ url: URL) {
        var target = url
        var values = URLResourceValues()
        values.isExcludedFromBackup = false
        try? target.setResourceValues(values)
    }

    private static func age(of url: URL, now: Date) -> TimeInterval? {
        guard let modified = (try? url.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate else { return nil }
        return now.timeIntervalSince(modified)
    }

    /// Hauptdatei, sonst die neueste gültige Sicherungskopie.
    static func read() -> String? {
        for name in names {
            if let url = fileURL(name), let data = try? Data(contentsOf: url), isValidState(data),
               let text = String(data: data, encoding: .utf8) {
                return text
            }
        }
        return nil
    }

    @discardableResult
    static func write(_ value: String) -> Bool {
        guard let main = fileURL(names[0]), let data = value.data(using: .utf8), isValidState(data) else { return false }
        rotateBackups(main: main)
        do {
            try data.write(to: main, options: options)
            includeInBackup(main)
            return true
        } catch {
            return false
        }
    }

    private static func rotateBackups(main: URL) {
        guard let current = try? Data(contentsOf: main), isValidState(current),
              let backup1 = fileURL(names[1]), let backup2 = fileURL(names[2]) else { return }
        let now = Date()
        guard age(of: backup1, now: now).map({ $0 > 3600 }) ?? true else { return }
        if let older = try? Data(contentsOf: backup1), isValidState(older),
           age(of: backup2, now: now).map({ $0 > 86400 }) ?? true {
            try? older.write(to: backup2, options: options)
            includeInBackup(backup2)
        }
        try? current.write(to: backup1, options: options)
        includeInBackup(backup1)
    }

    static func wipeBackups() {
        for name in names.dropFirst() {
            if let url = fileURL(name) { try? FileManager.default.removeItem(at: url) }
        }
    }
}

// MARK: - iCloud-Abgleich (Schlüssel-Wert-Speicher)

/// Legt eine komprimierte Kopie des App-Zustands in iCloud ab. Sie gleicht sich mit allen Geräten derselben Apple-ID ab
/// und steht auf einem neuen iPhone nach der Anmeldung bei iCloud wieder zur Verfügung, auch ohne Geräte-Backup.
/// Voraussetzung ist die iCloud-Berechtigung der App (bezahltes Apple-Entwicklerkonto, siehe ios/README.md).
/// Fehlt sie, meldet `status()` „nicht verfügbar“, und die App arbeitet mit Datei und Geräte-Backup weiter.
enum CloudSnapshot {
    static let key = "ff.snapshot"
    private static let magic = Data("FF1".utf8)
    /// iCloud erlaubt insgesamt 1 MB; wir bleiben deutlich darunter.
    private static let maxBytes = 800_000
    private static var store: NSUbiquitousKeyValueStore { NSUbiquitousKeyValueStore.default }

    static func status() -> [String: Any] {
        let signedIn = FileManager.default.ubiquityIdentityToken != nil
        var entitled = false
        if signedIn {
            store.set(Date().timeIntervalSince1970, forKey: key + ".ping")
            entitled = store.synchronize() && store.double(forKey: key + ".ping") > 0
        }
        return ["signedIn": signedIn, "entitled": entitled, "available": signedIn && entitled]
    }

    static func push(_ json: String) -> [String: Any] {
        guard FileManager.default.ubiquityIdentityToken != nil else { return ["ok": false, "error": "signed_out"] }
        guard let raw = json.data(using: .utf8),
              let packed = try? (raw as NSData).compressed(using: .lzfse) as Data else { return ["ok": false, "error": "compress"] }
        let value = magic + packed
        guard value.count <= maxBytes else { return ["ok": false, "error": "too_large"] }
        store.set(value, forKey: key)
        store.set(Date().timeIntervalSince1970, forKey: key + ".at")
        return ["ok": store.synchronize()]
    }

    static func pull() -> String? {
        guard FileManager.default.ubiquityIdentityToken != nil,
              let value = store.data(forKey: key), value.starts(with: magic) else { return nil }
        let packed = Data(value.dropFirst(magic.count))
        guard let raw = try? (packed as NSData).decompressed(using: .lzfse) as Data else { return nil }
        return String(data: raw, encoding: .utf8)
    }
}

// MARK: - Daten für die Homescreen-Widgets

/// Legt die von der App berechneten Daten in den gemeinsamen Speicher (App Group),
/// aus dem die Widget-Erweiterung liest. Ohne eingerichtete App Group passiert nichts Schlimmes:
/// die Widgets zeigen dann nur „FastFlow öffnen“.
enum WidgetShare {
    static var groupID: String { "group." + (Bundle.main.bundleIdentifier ?? "de.fastflow.gezeiten") }
    static var defaults: UserDefaults? { UserDefaults(suiteName: groupID) }

    static func dayKey(_ date: Date = Date()) -> String {
        let c = Calendar.current.dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }

    static func update(payload: String, waterDay: String?, water: Int?) {
        guard let defaults else { return }
        defaults.set(payload, forKey: "payload")
        if let waterDay, let water { defaults.set(max(0, water), forKey: "water." + waterDay) }
        WidgetCenter.shared.reloadAllTimelines()
    }

    static func pull() -> [String: Any] {
        let day = dayKey()
        let key = "water." + day
        let known = defaults?.object(forKey: key) != nil
        return ["day": day, "water": defaults?.integer(forKey: key) ?? 0, "known": known]
    }
}
