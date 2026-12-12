//
//  WebAppView.swift
//  FastFlow
//
//  Zeigt die gebündelte Web-App (offline, aus dem App-Bundle) in einem WKWebView.
//

import SwiftUI
import WebKit

struct WebAppView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let contentController = WKUserContentController()
        // Antwortfähige Brücke: postMessage(...) liefert in JavaScript ein Promise.
        contentController.addScriptMessageHandler(context.coordinator.bridge, contentWorld: .page, name: "fastflow")

        let config = WKWebViewConfiguration()
        config.userContentController = contentController
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 0.02, green: 0.05, blue: 0.10, alpha: 1)
        webView.scrollView.backgroundColor = webView.backgroundColor
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.pinchGestureRecognizer?.isEnabled = false
        webView.allowsLinkPreview = false
        webView.navigationDelegate = context.coordinator
        // Zurück in der App: Wasserzähler aus dem Widget übernehmen und Widgets auffrischen.
        context.coordinator.resumeObserver = NotificationCenter.default.addObserver(
            forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main
        ) { [weak webView] _ in
            webView?.evaluateJavaScript("window.ffResume && window.ffResume()", completionHandler: nil)
        }
        // Ein anderes Gerät hat den Stand in iCloud geändert: abgleichen
        context.coordinator.cloudObserver = NotificationCenter.default.addObserver(
            forName: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: nil, queue: .main
        ) { [weak webView] _ in
            webView?.evaluateJavaScript("window.ffCloudChanged && window.ffCloudChanged()", completionHandler: nil)
        }
        NSUbiquitousKeyValueStore.default.synchronize()
        // Abo-Änderungen von außen (Verlängerung, Kündigung): Web-App prüft den Zugang neu.
        context.coordinator.subTask = Subscription.listen { [weak webView] in
            webView?.evaluateJavaScript("window.ffResume && window.ffResume()", completionHandler: nil)
        }
        #if DEBUG
        if #available(iOS 16.4, *) { webView.isInspectable = true } // Safari > Entwickler zum Debuggen
        #endif

        // Je nach Xcode-Version liegt die Datei im Bundle direkt oder im Unterordner „Web“.
        let bundled = Bundle.main.url(forResource: "webapp", withExtension: "html")
            ?? Bundle.main.url(forResource: "webapp", withExtension: "html", subdirectory: "Web")
        if let url = bundled {
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        } else {
            webView.loadHTMLString("<body style='background:#050d1a;color:#fff;font:17px -apple-system;padding:40px'>webapp.html fehlt im App-Bundle.</body>", baseURL: nil)
        }
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate {
        let bridge = NativeBridge()
        var resumeObserver: NSObjectProtocol?
        var subTask: Task<Void, Never>?
        var cloudObserver: NSObjectProtocol?

        deinit {
            subTask?.cancel()
            if let cloudObserver { NotificationCenter.default.removeObserver(cloudObserver) }
            if let resumeObserver { NotificationCenter.default.removeObserver(resumeObserver) }
        }

        /// Externe Links (https) im Safari öffnen statt in der App.
        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            if let url = navigationAction.request.url,
               let scheme = url.scheme?.lowercased(),
               scheme == "http" || scheme == "https",
               navigationAction.navigationType == .linkActivated {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }

        /// Falls iOS den Web-Prozess beendet (Speicherdruck), die App neu laden.
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            webView.reload()
        }
    }
}
