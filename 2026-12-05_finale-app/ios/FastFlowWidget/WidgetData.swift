//
//  WidgetData.swift
//  FastFlowWidget
//
//  Daten für die Homescreen-Widgets. Die App rechnet alles aus (Essensfenster der nächsten
//  Tage, Perlen, Serie, Wochenbilanz) und legt es als JSON in den gemeinsamen Speicher
//  (App Group). Die Widgets lesen es hier und bestimmen daraus den Zustand für jeden Zeitpunkt.
//

import Foundation
import WidgetKit

// MARK: - Gemeinsamer Speicher (App Group)

enum SharedStore {
    static let payloadKey = "payload"

    /// "group." + Bundle-ID der App. Die Widget-Erweiterung heißt "<App-ID>.Widget".
    static var groupID: String {
        var id = Bundle.main.bundleIdentifier ?? "de.liebhabereidesign.fastflow"
        if id.hasSuffix(".Widget") { id.removeLast(".Widget".count) }
        return "group." + id
    }

    static var defaults: UserDefaults? { UserDefaults(suiteName: groupID) }

    static func loadPayload() -> WidgetPayload? {
        guard let text = defaults?.string(forKey: payloadKey), let data = text.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(WidgetPayload.self, from: data)
    }

    /// Gleiches Format wie in der App: lokales Datum als JJJJ-MM-TT.
    static func dayKey(_ date: Date = Date()) -> String {
        let c = Calendar.current.dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }

    static func water(on date: Date = Date()) -> Int {
        defaults?.integer(forKey: "water." + dayKey(date)) ?? 0
    }

    static func setWater(_ count: Int, on date: Date = Date()) {
        defaults?.set(max(0, count), forKey: "water." + dayKey(date))
    }
}

// MARK: - Daten aus der App

struct WidgetPayload: Codable {
    struct Window: Codable {
        /// Beginn und Ende des Essensfensters in Millisekunden seit 1970.
        let s: Double
        let e: Double
        /// Soll-Minuten der Fastenphase, die mit diesem Fenster endet (laut Plan).
        let t: Int?

        var start: Date { Date(timeIntervalSince1970: s / 1000) }
        var end: Date { Date(timeIntervalSince1970: e / 1000) }
    }

    struct Stats: Codable {
        let pearls: Int
        let rank: String
        let nextRank: String?
        let rankProgress: Double
        let toNext: Int
        let streak: Int
        let jokersLeft: Int
        let weekDeltaMin: Int
        let weekFastedMin: Int
        let weekTargetMin: Int
        let weekPhases: Int
        let weekAdjusted: Int
        let nextBadge: String?
        let nextBadgeProgress: Double?
    }

    let v: Int
    let generatedAt: Double
    let name: String
    let windows: [Window]
    let stats: Stats
}

// MARK: - Zustand zu einem Zeitpunkt

struct TideState {
    enum Mode { case fasting, eating }

    let mode: Mode
    let start: Date
    let end: Date
    /// Soll-Minuten laut Plan (nur beim Fasten bekannt).
    let targetMinutes: Int?

    var isFasting: Bool { mode == .fasting }

    /// Für Live-Countdown und Live-Fortschritt. Nie leer.
    var range: ClosedRange<Date> { start...max(end, start.addingTimeInterval(1)) }

    func progress(at date: Date) -> Double {
        let total = end.timeIntervalSince(start)
        guard total > 0 else { return 0 }
        return min(1, max(0, date.timeIntervalSince(start) / total))
    }

    /// Perlen, wenn die laufende Fastenphase bis zum Ende durchgehalten wird (gleiche Regel wie in der App).
    var pearlsIfCompleted: Int? {
        guard mode == .fasting else { return nil }
        let fasted = Int(end.timeIntervalSince(start) / 60)
        let target = targetMinutes ?? fasted
        let counted = min(fasted, max(target, 1440))
        return counted / 60 + (fasted >= target - 10 ? 5 : 0)
    }

    static func resolve(at date: Date, windows: [WidgetPayload.Window]) -> TideState? {
        let sorted = windows.sorted { $0.s < $1.s }
        if let open = sorted.first(where: { $0.start <= date && date < $0.end }) {
            return TideState(mode: .eating, start: open.start, end: open.end, targetMinutes: nil)
        }
        guard let previous = sorted.last(where: { $0.end <= date }),
              let next = sorted.first(where: { $0.start > date }) else { return nil }
        return TideState(mode: .fasting, start: previous.end, end: next.start, targetMinutes: next.t)
    }
}

// MARK: - Körperphasen (Richtwerte, gleiche Texte wie in der App)

struct BodyPhase {
    let from: Double
    let title: String
    let span: String
    let text: String
    let symbol: String

    static let all: [BodyPhase] = [
        BodyPhase(from: 0, title: "Verdauung", span: "0–4 h",
                  text: "Dein Körper verarbeitet die letzte Mahlzeit. Blutzucker und Insulin sinken wieder.", symbol: "fork.knife"),
        BodyPhase(from: 4, title: "Speicher anzapfen", span: "4–12 h",
                  text: "Die Leber gibt gespeicherten Zucker frei, der Fettabbau zieht langsam an.", symbol: "battery.50"),
        BodyPhase(from: 12, title: "Fettstoffwechsel", span: "12–16 h",
                  text: "Dein Körper nutzt mehr Fett als Energie. Die Leber beginnt, Ketonkörper zu bilden.", symbol: "flame.fill"),
        BodyPhase(from: 16, title: "Tiefe Ebbe", span: "16–24 h",
                  text: "Fettverbrennung und Ketonkörper nehmen zu. Zellrecycling könnte anlaufen, ist beim Menschen aber wenig erforscht.", symbol: "water.waves"),
        BodyPhase(from: 24, title: "Zellrecycling", span: "24 h+",
                  text: "Hinweise auf mehr Autophagie: Zellen verwerten beschädigte Bestandteile neu.", symbol: "arrow.triangle.2.circlepath"),
    ]

    static func index(hours: Double) -> Int {
        var result = 0
        for (i, phase) in all.enumerated() where hours >= phase.from { result = i }
        return result
    }
}

// MARK: - Timeline

struct TideEntry: TimelineEntry {
    let date: Date
    let payload: WidgetPayload?
    let state: TideState?
    let water: Int

    static func make(at date: Date, payload: WidgetPayload?) -> TideEntry {
        TideEntry(date: date,
                  payload: payload,
                  state: payload.flatMap { TideState.resolve(at: date, windows: $0.windows) },
                  water: SharedStore.water(on: date))
    }

    /// Beispiel für die Widget-Galerie.
    static var sample: TideEntry {
        let now = Date()
        func ms(_ hours: Double) -> Double { now.addingTimeInterval(hours * 3600).timeIntervalSince1970 * 1000 }
        let payload = WidgetPayload(
            v: 1, generatedAt: ms(0), name: "Alex",
            windows: [
                .init(s: ms(-19), e: ms(-11), t: 960),
                .init(s: ms(5), e: ms(13), t: 960),
                .init(s: ms(29), e: ms(37), t: 960),
                .init(s: ms(53), e: ms(61), t: 960),
            ],
            stats: .init(pearls: 228, rank: "Wellenreiter", nextRank: "Riffkundiger", rankProgress: 0.68, toNext: 52,
                         streak: 6, jokersLeft: 2, weekDeltaMin: 95, weekFastedMin: 3935, weekTargetMin: 3840,
                         weekPhases: 4, weekAdjusted: 2, nextBadge: "Wochen-Gezeit", nextBadgeProgress: 0.86))
        return TideEntry(date: now, payload: payload, state: TideState.resolve(at: now, windows: payload.windows), water: 3)
    }
}

struct TideProvider: TimelineProvider {
    func placeholder(in context: Context) -> TideEntry { .sample }

    func getSnapshot(in context: Context, completion: @escaping (TideEntry) -> Void) {
        if context.isPreview {
            completion(TideEntry.sample)
        } else {
            completion(TideEntry.make(at: Date(), payload: SharedStore.loadPayload()))
        }
    }

    /// Ein Eintrag je Viertelstunde für 24 Stunden, dazu genau an jedem Wechsel
    /// (Fenster öffnet/schließt, neue Körperphase). Countdown und Timer laufen dazwischen live.
    func getTimeline(in context: Context, completion: @escaping (Timeline<TideEntry>) -> Void) {
        let now = Date()
        guard let payload = SharedStore.loadPayload() else {
            completion(Timeline(entries: [.make(at: now, payload: nil)], policy: .after(now.addingTimeInterval(1800))))
            return
        }
        let horizon = now.addingTimeInterval(24 * 3600)
        var dates: Set<Date> = [now]

        var tick = Date(timeIntervalSince1970: (now.timeIntervalSince1970 / 900).rounded(.up) * 900)
        while tick < horizon {
            dates.insert(tick)
            tick = tick.addingTimeInterval(900)
        }
        for window in payload.windows {
            for boundary in [window.start, window.end] where boundary > now && boundary < horizon {
                dates.insert(boundary)
            }
            for phase in BodyPhase.all where phase.from > 0 {
                let change = window.end.addingTimeInterval(phase.from * 3600)
                if change > now && change < horizon { dates.insert(change) }
            }
        }
        // Mitternacht: der Wasserzähler beginnt neu.
        if let midnight = Calendar.current.nextDate(after: now, matching: DateComponents(hour: 0, minute: 0), matchingPolicy: .nextTime),
           midnight < horizon {
            dates.insert(midnight)
        }

        let entries = dates.sorted().map { TideEntry.make(at: $0, payload: payload) }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

// MARK: - Textbausteine

enum TideText {
    private static let clockFormatter: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "de_DE")
        f.dateFormat = "HH:mm"
        return f
    }()

    private static let weekdayFormatter: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "de_DE")
        f.dateFormat = "EE"
        return f
    }()

    static func clock(_ date: Date) -> String { clockFormatter.string(from: date) }

    static func dayWord(_ date: Date) -> String {
        let calendar = Calendar.current
        if calendar.isDateInToday(date) { return "heute" }
        if calendar.isDateInTomorrow(date) { return "morgen" }
        return weekdayFormatter.string(from: date)
    }

    static func duration(minutes: Int) -> String {
        let m = abs(minutes)
        let h = m / 60, rest = m % 60
        if h == 0 { return "\(rest) min" }
        return rest == 0 ? "\(h) h" : "\(h) h \(rest) min"
    }

    static func signed(minutes: Int) -> String {
        let sign = minutes >= 5 ? "+" : minutes <= -5 ? "−" : "±"
        return sign + duration(minutes: minutes)
    }
}
