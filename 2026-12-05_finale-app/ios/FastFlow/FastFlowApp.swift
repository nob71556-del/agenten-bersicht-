//
//  FastFlowApp.swift
//  FastFlow
//
//  Einstieg der iOS-App. Die Oberfläche (Gezeiten-Design, Flo, Analyse …) ist die
//  mitgelieferte Web-App in Web/webapp.html. Native Teile: Mitteilungen, Haptik,
//  dauerhaftes Speichern auf dem iPhone (siehe NativeBridge.swift).
//

import SwiftUI
import UserNotifications

@main
struct FastFlowApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var appDelegate

    var body: some Scene {
        WindowGroup {
            WebAppView()
                .ignoresSafeArea()
                .background(Color(red: 0.02, green: 0.05, blue: 0.10).ignoresSafeArea())
                .preferredColorScheme(.dark)
                .statusBarHidden(false)
        }
    }
}

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    /// Mitteilungen auch anzeigen, wenn die App gerade offen ist.
    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        completionHandler([.banner, .sound, .list])
    }
}
