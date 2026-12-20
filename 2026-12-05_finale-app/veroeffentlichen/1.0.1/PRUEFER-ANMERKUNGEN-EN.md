# Anmerkungen für die App-Prüfung, Version 1.0.1 (Englisch, ins Feld „Anmerkungen“ kopieren)

1. Purpose: FastenWelle is an intermittent-fasting tracker for adults (18+). Users set a fasting plan, start and end fasts, and log water and weight.
2. Access: No login or account. A hard paywall requires the yearly subscription (9.99 EUR, 1 week free). Use a Sandbox Apple ID to test the purchase. Onboarding asks the user to confirm adult age, a health notice and, new in 1.0.1, an explicit consent to store health data on the device (unticked checkbox, required). Users who set up version 1.0 see the same consent once in a dialog at first launch.
3. External services: None besides Apple's StoreKit for the subscription. No server, no analytics, no ads, no tracking. All data stays on the device. Version 1.0.1 removes the iCloud key-value sync that version 1.0 contained, so the iCloud capability is no longer in the app.
4. Regional differences: None. The app is offered in the DACH region only.
5. Regulated industry: Not a medical device. It makes no diagnoses and gives no treatment advice. It shows a health notice (pregnancy, eating disorders, diabetes, medication: consult a doctor).
6. In-app purchases: One auto-renewable subscription, "FastenWelle Jahresabo" (yearly, 1 week free trial), inside the subscription group "FastenWelle".
