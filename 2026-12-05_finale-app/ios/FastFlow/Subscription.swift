//
//  Subscription.swift
//  FastFlow
//
//  Jahresabo mit 7 Tagen gratis (StoreKit 2). Apple verwaltet Testzeit, Zahlung und Verlängerung.
//  Die Web-App fragt nur den Status ab. Es wird nichts in der App-Datei gespeichert.
//
//  Produkt in App Store Connect: Auto-renewable Subscription, ID unten, Dauer 1 Jahr, 9,99 €,
//  Einführungsangebot „Gratis“ für 1 Woche. Zum Testen ohne Apple-Konto: Config/FastFlow.storekit.
//

import Foundation
import StoreKit
import UIKit

enum Subscription {
    static let productID = "de.fastflow.gezeiten.jahr"

    /// Status für die Web-App: state = "trial" | "active" | "none".
    static func status() async -> [String: Any] {
        if let entitled = await currentEntitlement() { return entitled }
        var result: [String: Any] = ["state": "none", "trialEligible": true]
        if let product = await loadProduct() {
            result["price"] = product.displayPrice
            if let info = product.subscription {
                result["trialEligible"] = await info.isEligibleForIntroOffer
            }
        } else {
            result["storeError"] = true
        }
        return result
    }

    static func purchase() async -> [String: Any] {
        guard let product = await loadProduct() else { return ["result": "unavailable"] }
        do {
            switch try await product.purchase() {
            case .success(let verification):
                guard case .verified(let transaction) = verification else { return ["result": "unverified"] }
                await transaction.finish()
                return ["result": "success"]
            case .pending:
                return ["result": "pending"]
            case .userCancelled:
                return ["result": "cancelled"]
            @unknown default:
                return ["result": "error"]
            }
        } catch {
            return ["result": "error"]
        }
    }

    static func restore() async -> [String: Any] {
        do { try await AppStore.sync() } catch { return ["result": "error"] }
        return ["result": "ok"]
    }

    @MainActor
    static func manage() async {
        guard let scene = UIApplication.shared.connectedScenes
            .first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene else { return }
        try? await AppStore.showManageSubscriptions(in: scene)
    }

    /// Meldet Änderungen von außen (Verlängerung, Kündigung, Kauf auf anderem Gerät).
    static func listen(onChange: @escaping @MainActor () -> Void) -> Task<Void, Never> {
        Task.detached {
            for await update in Transaction.updates {
                if case .verified(let transaction) = update { await transaction.finish() }
                await onChange()
            }
        }
    }

    // MARK: Intern

    private static func loadProduct() async -> Product? {
        try? await Product.products(for: [productID]).first
    }

    /// Läuft ohne Netz: StoreKit hält die geprüften Käufe lokal vor.
    private static func currentEntitlement() async -> [String: Any]? {
        var best: Transaction?
        for await result in Transaction.currentEntitlements {
            guard case .verified(let t) = result, t.productID == productID, t.revocationDate == nil else { continue }
            if let end = t.expirationDate, end <= Date() { continue }
            if best == nil || (t.expirationDate ?? .distantFuture) > (best?.expirationDate ?? .distantFuture) { best = t }
        }
        guard let t = best else { return nil }
        return [
            "state": isTrial(t) ? "trial" : "active",
            "expires": (t.expirationDate?.timeIntervalSince1970 ?? 0) * 1000,
        ]
    }

    private static func isTrial(_ t: Transaction) -> Bool {
        if #available(iOS 17.2, *) { return t.offer?.type == .introductory }
        return t.offerType == .introductory
    }
}
