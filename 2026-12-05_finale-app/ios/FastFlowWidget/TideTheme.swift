//
//  TideTheme.swift
//  FastFlowWidget
//
//  Aussehen der Widgets: Nachtmeer mit Sternen und Wellen, Mond, Fortschrittsring, Perle.
//

import SwiftUI
import WidgetKit

enum Tide {
    static let night = Color(red: 0.039, green: 0.114, blue: 0.200)
    static let deep = Color(red: 0.027, green: 0.098, blue: 0.165)
    static let sea = Color(red: 0.043, green: 0.165, blue: 0.227)
    static let glow = Color(red: 0.37, green: 0.89, blue: 0.82)
    static let sky = Color(red: 0.50, green: 0.71, blue: 1.00)
    static let moon = Color(red: 0.96, green: 0.93, blue: 0.78)
    static let coral = Color(red: 1.00, green: 0.70, blue: 0.54)
    static let ok = Color(red: 0.55, green: 0.89, blue: 0.65)
    static let ink = Color(red: 0.957, green: 0.933, blue: 0.863)
    static let muted = Color(red: 0.616, green: 0.722, blue: 0.745)

    static func rounded(_ size: CGFloat, _ weight: Font.Weight = .semibold) -> Font {
        .system(size: size, weight: weight, design: .rounded)
    }
}

/// Wellenlinie, nach unten gefüllt.
struct WaveShape: Shape {
    var amplitude: CGFloat
    var wavelength: CGFloat
    var phase: CGFloat

    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to: CGPoint(x: rect.minX, y: rect.maxY))
        var x: CGFloat = 0
        let length = max(wavelength, 1)
        while x <= rect.width + 4 {
            let y = amplitude + amplitude * sin((x / length) * 2 * .pi + phase)
            path.addLine(to: CGPoint(x: rect.minX + x, y: rect.minY + y))
            x += 4
        }
        path.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
        path.closeSubpath()
        return path
    }
}

/// Feste Sterne (immer gleich verteilt, damit das Widget nicht flackert).
struct StarField: View {
    var body: some View {
        Canvas { context, size in
            var seed: UInt64 = 42
            func random() -> CGFloat {
                seed = seed &* 6364136223846793005 &+ 1442695040888963407
                return CGFloat((seed >> 33) % 10_000) / 10_000
            }
            for _ in 0..<28 {
                let x = random() * size.width
                let y = random() * size.height * 0.55
                let r = 0.4 + random() * 0.9
                let alpha = 0.3 + Double(random()) * 0.55
                context.fill(Path(ellipseIn: CGRect(x: x, y: y, width: r * 2, height: r * 2)), with: .color(Color.white.opacity(alpha)))
            }
        }
    }
}

/// Hintergrund aller Widgets. `tide` ist die Höhe der Wasserlinie (0 = oben, 1 = unten).
struct TideBackground: View {
    var tide: CGFloat = 0.68

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .bottom) {
                LinearGradient(colors: [Tide.night, Tide.deep, Tide.sea], startPoint: .top, endPoint: .bottom)
                StarField()
                ZStack(alignment: .top) {
                    WaveShape(amplitude: 4, wavelength: geo.size.width * 0.70, phase: 0.6)
                        .fill(Tide.glow.opacity(0.16))
                    WaveShape(amplitude: 6, wavelength: geo.size.width * 0.95, phase: 2.3)
                        .fill(Tide.sea.opacity(0.92))
                        .offset(y: 7)
                    WaveShape(amplitude: 5, wavelength: geo.size.width * 1.20, phase: 4.1)
                        .fill(Tide.night.opacity(0.72))
                        .offset(y: 18)
                }
                .frame(height: max(12, geo.size.height * (1 - tide)))
            }
        }
    }
}

/// Mond, der sich mit dem Fortschritt füllt (0 = Neumond, 1 = Vollmond).
struct MoonView: View {
    var phase: Double

    var body: some View {
        GeometryReader { geo in
            let d = min(geo.size.width, geo.size.height)
            let hidden = CGFloat(1 - min(max(phase, 0), 1))
            ZStack {
                Circle().fill(Color(red: 0.10, green: 0.16, blue: 0.23))
                Circle().fill(Tide.moon).offset(x: -hidden * d * 1.02)
                Circle().fill(Color.black.opacity(0.07)).frame(width: d * 0.18, height: d * 0.18).offset(x: -d * 0.14, y: -d * 0.10)
                Circle().fill(Color.black.opacity(0.07)).frame(width: d * 0.12, height: d * 0.12).offset(x: d * 0.12, y: d * 0.16)
            }
            .frame(width: d, height: d)
            .clipShape(Circle())
            .shadow(color: Tide.moon.opacity(0.45), radius: d * 0.10)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }
}

/// Fortschrittsring mit Inhalt in der Mitte.
struct TideRing<Content: View>: View {
    let progress: Double
    let colors: [Color]
    let lineWidth: CGFloat
    let content: Content

    init(progress: Double, colors: [Color], lineWidth: CGFloat = 9, @ViewBuilder content: () -> Content) {
        self.progress = progress
        self.colors = colors
        self.lineWidth = lineWidth
        self.content = content()
    }

    var body: some View {
        ZStack {
            Circle().stroke(Tide.muted.opacity(0.20), lineWidth: lineWidth)
            Circle()
                .trim(from: 0, to: CGFloat(min(max(progress, 0.004), 1)))
                .stroke(AngularGradient(colors: colors, center: .center),
                        style: StrokeStyle(lineWidth: lineWidth, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .shadow(color: (colors.first ?? Tide.glow).opacity(0.5), radius: 4)
            content
        }
        .padding(lineWidth / 2)
    }
}

/// Schimmernde Perle.
struct PearlDot: View {
    var size: CGFloat = 12

    var body: some View {
        Circle()
            .fill(RadialGradient(colors: [.white, Tide.moon, Color(red: 0.56, green: 0.51, blue: 0.38)],
                                 center: UnitPoint(x: 0.35, y: 0.30), startRadius: 0, endRadius: size * 0.75))
            .frame(width: size, height: size)
            .shadow(color: Tide.moon.opacity(0.6), radius: size * 0.25)
    }
}

/// Schmaler Fortschrittsbalken.
struct TideBar: View {
    var progress: Double
    var colors: [Color] = [Tide.moon, Tide.glow]

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(Tide.muted.opacity(0.20))
                Capsule()
                    .fill(LinearGradient(colors: colors, startPoint: .leading, endPoint: .trailing))
                    .frame(width: max(geo.size.height, geo.size.width * CGFloat(min(max(progress, 0), 1))))
            }
        }
        .frame(height: 7)
    }
}

/// Kleine Kapsel mit Symbol und Text.
struct TideChip: View {
    let text: String
    let symbol: String

    var body: some View {
        HStack(spacing: 3) {
            Image(systemName: symbol).font(.system(size: 9, weight: .bold))
            Text(text).font(Tide.rounded(11, .bold)).lineLimit(1)
        }
        .foregroundStyle(Tide.ink)
        .padding(.horizontal, 7)
        .padding(.vertical, 3)
        .background(Tide.night.opacity(0.5), in: Capsule())
    }
}

/// Überschrift in Kleinbuchstaben-Optik.
struct TideLabel: View {
    let text: String
    var color: Color = Tide.glow

    var body: some View {
        Text(text.uppercased())
            .font(Tide.rounded(9, .heavy))
            .kerning(1.2)
            .foregroundStyle(color)
            .lineLimit(1)
    }
}

/// Wird gezeigt, solange die App noch keine Daten übergeben hat.
struct EmptyState: View {
    var body: some View {
        VStack(spacing: 6) {
            MoonView(phase: 0.35).frame(width: 34, height: 34)
            Text("FastenWelle öffnen")
                .font(Tide.rounded(13, .bold))
                .foregroundStyle(Tide.ink)
            Text("Dann erscheinen hier deine Gezeiten.")
                .font(Tide.rounded(10, .medium))
                .foregroundStyle(Tide.muted)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

/// Rahmen für jedes Widget: Hintergrund und leerer Zustand.
struct Shell<Content: View>: View {
    let entry: TideEntry
    let tide: CGFloat
    let content: (WidgetPayload) -> Content

    init(_ entry: TideEntry, tide: CGFloat = 0.70, @ViewBuilder content: @escaping (WidgetPayload) -> Content) {
        self.entry = entry
        self.tide = tide
        self.content = content
    }

    var body: some View {
        ZStack {
            if let payload = entry.payload {
                content(payload)
            } else {
                EmptyState()
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .containerBackground(for: .widget) {
            TideBackground(tide: tide)
        }
    }
}
