//
//  FastFlowWidgets.swift
//  FastFlowWidget
//
//  Sieben Homescreen-Widgets plus Sperrbildschirm-Varianten:
//  Gezeiten (Status), Körper, Mond, Wochenbilanz, Perlen, Wasser, Fahrplan.
//

import AppIntents
import SwiftUI
import WidgetKit

// MARK: - 1. Gezeiten (Status)

struct StatusWidgetView: View {
    let entry: TideEntry
    @Environment(\.widgetFamily) private var family

    var body: some View {
        switch family {
        case .accessoryCircular: lockCircular
        case .accessoryRectangular: lockRectangular
        case .accessoryInline: lockInline
        case .systemMedium: medium
        default: small
        }
    }

    private func ringColors(_ state: TideState) -> [Color] {
        state.isFasting ? [Tide.glow, Tide.sky, Tide.glow] : [Tide.moon, Tide.coral, Tide.moon]
    }

    private func ring(_ state: TideState, timerSize: CGFloat) -> some View {
        TideRing(progress: state.progress(at: entry.date), colors: ringColors(state)) {
            VStack(spacing: 1) {
                TideLabel(text: state.isFasting ? "Ebbe" : "Flut", color: state.isFasting ? Tide.glow : Tide.moon)
                Text(timerInterval: state.range, countsDown: true)
                    .font(Tide.rounded(timerSize, .heavy))
                    .monospacedDigit()
                    .multilineTextAlignment(.center)
                    .foregroundStyle(Tide.ink)
                    .lineLimit(1)
                    .minimumScaleFactor(0.6)
                Text("bis \(TideText.clock(state.end))")
                    .font(Tide.rounded(10, .medium))
                    .foregroundStyle(Tide.muted)
            }
            .padding(.horizontal, 12)
        }
    }

    private var small: some View {
        Shell(entry, tide: entry.state?.isFasting == false ? 0.60 : 0.74) { _ in
            if let state = entry.state {
                ring(state, timerSize: 19)
            } else {
                EmptyState()
            }
        }
    }

    private var medium: some View {
        Shell(entry, tide: entry.state?.isFasting == false ? 0.60 : 0.74) { payload in
            if let state = entry.state {
                HStack(spacing: 14) {
                    ring(state, timerSize: 18)
                        .aspectRatio(1, contentMode: .fit)
                    VStack(alignment: .leading, spacing: 5) {
                        TideLabel(text: state.isFasting ? "Ebbe · Fasten" : "Flut · Essen",
                                  color: state.isFasting ? Tide.glow : Tide.moon)
                        Text(state.isFasting
                             ? "Flut \(TideText.dayWord(state.end)) um \(TideText.clock(state.end))"
                             : "Ebbe \(TideText.dayWord(state.end)) ab \(TideText.clock(state.end))")
                            .font(Tide.rounded(15, .bold))
                            .foregroundStyle(Tide.ink)
                            .lineLimit(2)
                            .minimumScaleFactor(0.8)
                        if let pearls = state.pearlsIfCompleted {
                            HStack(spacing: 4) {
                                PearlDot(size: 10)
                                Text("+\(pearls) Perlen fürs Durchhalten")
                                    .font(Tide.rounded(11, .semibold))
                                    .foregroundStyle(Tide.moon)
                                    .lineLimit(1)
                                    .minimumScaleFactor(0.7)
                            }
                        } else {
                            Text("Guten Appetit, \(payload.name)!")
                                .font(Tide.rounded(11, .semibold))
                                .foregroundStyle(Tide.muted)
                                .lineLimit(1)
                        }
                        Spacer(minLength: 0)
                        HStack(spacing: 5) {
                            TideChip(text: payload.stats.streak == 1 ? "1 Tag" : "\(payload.stats.streak) Tage", symbol: "flame.fill")
                            TideChip(text: "\(payload.stats.pearls)", symbol: "circle.fill")
                        }
                    }
                    Spacer(minLength: 0)
                }
            } else {
                EmptyState()
            }
        }
    }

    // Sperrbildschirm

    private var lockCircular: some View {
        Group {
            if let state = entry.state {
                ProgressView(timerInterval: state.range, countsDown: false) {
                    Image(systemName: state.isFasting ? "moon.fill" : "fork.knife")
                } currentValueLabel: {
                    Image(systemName: state.isFasting ? "moon.fill" : "fork.knife")
                }
                .progressViewStyle(.circular)
            } else {
                Image(systemName: "moon")
            }
        }
        .containerBackground(for: .widget) { Color.clear }
    }

    private var lockRectangular: some View {
        Group {
            if let state = entry.state {
                VStack(alignment: .leading, spacing: 1) {
                    Label(state.isFasting ? "Ebbe · Fasten" : "Flut · Essen",
                          systemImage: state.isFasting ? "moon.fill" : "fork.knife")
                        .font(.headline)
                    Text(timerInterval: state.range, countsDown: true)
                        .font(.title3.monospacedDigit())
                    Text("bis \(TideText.dayWord(state.end)) \(TideText.clock(state.end)) Uhr")
                        .font(.caption2)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            } else {
                Text("FastenWelle öffnen")
            }
        }
        .containerBackground(for: .widget) { Color.clear }
    }

    private var lockInline: some View {
        Group {
            if let state = entry.state {
                Text("\(state.isFasting ? "Ebbe" : "Flut") bis \(TideText.clock(state.end)) Uhr")
            } else {
                Text("FastenWelle")
            }
        }
        .containerBackground(for: .widget) { Color.clear }
    }
}

struct StatusWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FastFlowStatus", provider: TideProvider()) { entry in
            StatusWidgetView(entry: entry)
        }
        .configurationDisplayName("Gezeiten")
        .description("Fastest du gerade oder isst du? Mit Live-Countdown bis zum Wechsel.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

// MARK: - 2. Körper

struct BodyWidgetView: View {
    let entry: TideEntry
    @Environment(\.widgetFamily) private var family

    var body: some View {
        Shell(entry) { _ in
            if let state = entry.state {
                if state.isFasting {
                    fasting(state)
                } else {
                    eating(state)
                }
            } else {
                EmptyState()
            }
        }
    }

    private func fasting(_ state: TideState) -> some View {
        let hours = entry.date.timeIntervalSince(state.start) / 3600
        let index = BodyPhase.index(hours: hours)
        let phase = BodyPhase.all[index]
        return VStack(alignment: .leading, spacing: 4) {
            HStack(alignment: .center) {
                Image(systemName: phase.symbol)
                    .font(.system(size: 20, weight: .semibold))
                    .foregroundStyle(Tide.glow)
                Spacer(minLength: 4)
                Text(state.start, style: .timer)
                    .font(Tide.rounded(12, .bold))
                    .monospacedDigit()
                    .multilineTextAlignment(.trailing)
                    .foregroundStyle(Tide.moon)
            }
            TideLabel(text: "Im Körper · \(phase.span)")
            Text(phase.title)
                .font(Tide.rounded(17, .heavy))
                .foregroundStyle(Tide.ink)
                .lineLimit(2)
                .minimumScaleFactor(0.75)
            if family == .systemMedium {
                Text(phase.text)
                    .font(Tide.rounded(11, .medium))
                    .foregroundStyle(Tide.muted)
                    .lineLimit(3)
            }
            Spacer(minLength: 0)
            HStack(spacing: 4) {
                ForEach(0..<BodyPhase.all.count, id: \.self) { i in
                    Capsule()
                        .fill(i < index ? Tide.glow : i == index ? Tide.moon : Tide.muted.opacity(0.25))
                        .frame(height: 5)
                }
            }
            Text(nextText(state: state, hours: hours, index: index))
                .font(Tide.rounded(10, .medium))
                .foregroundStyle(Tide.muted)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }

    private func nextText(state: TideState, hours: Double, index: Int) -> String {
        if index + 1 < BodyPhase.all.count {
            let next = BodyPhase.all[index + 1]
            let change = state.start.addingTimeInterval(next.from * 3600)
            if change < state.end {
                return "\(next.title) in \(TideText.duration(minutes: Int((next.from - hours) * 60)))"
            }
        }
        return "Flut \(TideText.dayWord(state.end)) um \(TideText.clock(state.end))"
    }

    private func eating(_ state: TideState) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Image(systemName: "fork.knife")
                .font(.system(size: 20, weight: .semibold))
                .foregroundStyle(Tide.moon)
            TideLabel(text: "Im Körper", color: Tide.moon)
            Text("Dein Körper tankt auf")
                .font(Tide.rounded(17, .heavy))
                .foregroundStyle(Tide.ink)
                .lineLimit(2)
                .minimumScaleFactor(0.75)
            if family == .systemMedium {
                Text("Nach dem Essen steigen Blutzucker und Insulin, die Speicher werden wieder gefüllt.")
                    .font(Tide.rounded(11, .medium))
                    .foregroundStyle(Tide.muted)
                    .lineLimit(3)
            }
            Spacer(minLength: 0)
            Text("Ebbe ab \(TideText.clock(state.end)) Uhr")
                .font(Tide.rounded(10, .medium))
                .foregroundStyle(Tide.muted)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

struct BodyWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FastFlowBody", provider: TideProvider()) { entry in
            BodyWidgetView(entry: entry)
        }
        .configurationDisplayName("Körper")
        .description("Was gerade im Körper passiert. Richtwerte, individuell verschieden.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

// MARK: - 3. Mond

struct MoonWidgetView: View {
    let entry: TideEntry

    var body: some View {
        Shell(entry, tide: 0.80) { _ in
            if let state = entry.state {
                let phase = state.isFasting ? state.progress(at: entry.date) : 1
                VStack(spacing: 5) {
                    MoonView(phase: phase)
                        .frame(maxWidth: .infinity)
                        .frame(height: 70)
                    Text(state.isFasting ? "Zu \(Int((phase * 100).rounded())) % gefüllt" : "Vollmond")
                        .font(Tide.rounded(14, .heavy))
                        .foregroundStyle(Tide.ink)
                        .lineLimit(1)
                        .minimumScaleFactor(0.8)
                    Text(state.isFasting ? "Vollmond \(TideText.dayWord(state.end)) \(TideText.clock(state.end))" : "Zeit zu essen")
                        .font(Tide.rounded(10, .medium))
                        .foregroundStyle(Tide.muted)
                        .lineLimit(1)
                        .minimumScaleFactor(0.8)
                }
            } else {
                EmptyState()
            }
        }
    }
}

struct MoonWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FastFlowMoon", provider: TideProvider()) { entry in
            MoonWidgetView(entry: entry)
        }
        .configurationDisplayName("Dein Mond")
        .description("Der Mond füllt sich mit deiner Fastenzeit. Vollmond heißt: Ziel erreicht.")
        .supportedFamilies([.systemSmall])
    }
}

// MARK: - 4. Wochenbilanz

struct BalanceBar: View {
    let deltaMinutes: Int
    let targetMinutes: Int

    var body: some View {
        GeometryReader { geo in
            let span = max(120, Double(targetMinutes) * 0.12)
            let position = min(0.96, max(0.04, 0.5 + Double(deltaMinutes) / span * 0.46))
            ZStack(alignment: .leading) {
                Capsule().fill(LinearGradient(colors: [Tide.coral.opacity(0.55), Tide.muted.opacity(0.25), Tide.ok.opacity(0.6)],
                                              startPoint: .leading, endPoint: .trailing))
                Rectangle().fill(Tide.ink.opacity(0.6)).frame(width: 1.5).offset(x: geo.size.width / 2)
                Circle().fill(Tide.moon)
                    .frame(width: 13, height: 13)
                    .shadow(color: Tide.moon, radius: 4)
                    .offset(x: geo.size.width * CGFloat(position) - 6.5)
            }
        }
        .frame(height: 8)
    }
}

struct BalanceWidgetView: View {
    let entry: TideEntry
    @Environment(\.widgetFamily) private var family

    var body: some View {
        Shell(entry) { payload in
            let stats = payload.stats
            let delta = stats.weekDeltaMin
            let color = delta >= 5 ? Tide.ok : delta <= -5 ? Tide.coral : Tide.ink
            HStack(alignment: .top, spacing: 14) {
                VStack(alignment: .leading, spacing: 4) {
                    TideLabel(text: "Wochenbilanz")
                    if stats.weekPhases == 0 {
                        Text("Noch keine Phase in dieser Woche")
                            .font(Tide.rounded(14, .bold))
                            .foregroundStyle(Tide.ink)
                            .minimumScaleFactor(0.8)
                        Spacer(minLength: 0)
                    } else {
                        Text(TideText.signed(minutes: delta))
                            .font(Tide.rounded(26, .heavy))
                            .foregroundStyle(color)
                            .lineLimit(1)
                            .minimumScaleFactor(0.5)
                        Text(delta >= 5 ? "mehr gefastet als geplant" : delta <= -5 ? "weniger gefastet als geplant" : "genau im Plan")
                            .font(Tide.rounded(11, .semibold))
                            .foregroundStyle(Tide.muted)
                            .lineLimit(2)
                            .minimumScaleFactor(0.8)
                        Spacer(minLength: 0)
                        BalanceBar(deltaMinutes: delta, targetMinutes: stats.weekTargetMin)
                    }
                }
                if family == .systemMedium {
                    VStack(alignment: .leading, spacing: 6) {
                        TideChip(text: stats.streak == 1 ? "1 Tag Serie" : "\(stats.streak) Tage Serie", symbol: "flame.fill")
                        TideChip(text: "\(stats.weekPhases) Phasen", symbol: "checkmark.circle.fill")
                        TideChip(text: "\(stats.weekAdjusted)× eigene Zeiten", symbol: "slider.horizontal.3")
                        Spacer(minLength: 0)
                        Text("\(TideText.duration(minutes: stats.weekFastedMin)) von \(TideText.duration(minutes: stats.weekTargetMin))")
                            .font(Tide.rounded(10, .medium))
                            .foregroundStyle(Tide.muted)
                            .lineLimit(1)
                            .minimumScaleFactor(0.7)
                    }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
    }
}

struct BalanceWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FastFlowBalance", provider: TideProvider()) { entry in
            BalanceWidgetView(entry: entry)
        }
        .configurationDisplayName("Wochenbilanz")
        .description("Hast du diese Woche mehr oder weniger gefastet als geplant?")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

// MARK: - 5. Perlen & Rang

struct PearlsWidgetView: View {
    let entry: TideEntry
    @Environment(\.widgetFamily) private var family

    var body: some View {
        Shell(entry) { payload in
            let stats = payload.stats
            HStack(alignment: .top, spacing: 14) {
                VStack(alignment: .leading, spacing: 4) {
                    TideLabel(text: "Dein Rang", color: Tide.moon)
                    Text(stats.rank)
                        .font(Tide.rounded(15, .heavy))
                        .foregroundStyle(Tide.ink)
                        .lineLimit(2)
                        .minimumScaleFactor(0.7)
                    HStack(spacing: 6) {
                        PearlDot(size: 18)
                        Text("\(stats.pearls)")
                            .font(Tide.rounded(26, .heavy))
                            .foregroundStyle(Tide.ink)
                            .lineLimit(1)
                            .minimumScaleFactor(0.6)
                    }
                    Spacer(minLength: 0)
                    TideBar(progress: stats.rankProgress)
                    Text(stats.nextRank.map { "Noch \(stats.toNext) bis \($0)" } ?? "Höchster Rang erreicht")
                        .font(Tide.rounded(10, .medium))
                        .foregroundStyle(Tide.muted)
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                }
                if family == .systemMedium {
                    VStack(alignment: .leading, spacing: 5) {
                        TideLabel(text: "Nächstes Abzeichen")
                        Text(stats.nextBadge ?? "Alle gesammelt")
                            .font(Tide.rounded(14, .bold))
                            .foregroundStyle(Tide.ink)
                            .lineLimit(2)
                            .minimumScaleFactor(0.8)
                        if let progress = stats.nextBadgeProgress {
                            TideBar(progress: progress, colors: [Tide.sky, Tide.glow])
                            Text("\(Int((progress * 100).rounded())) % geschafft")
                                .font(Tide.rounded(10, .medium))
                                .foregroundStyle(Tide.muted)
                        }
                        Spacer(minLength: 0)
                        TideChip(text: stats.streak == 1 ? "1 Tag Serie" : "\(stats.streak) Tage Serie", symbol: "flame.fill")
                    }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
    }
}

struct PearlsWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FastFlowPearls", provider: TideProvider()) { entry in
            PearlsWidgetView(entry: entry)
        }
        .configurationDisplayName("Perlen & Rang")
        .description("Deine Perlen, dein Rang und wie weit es bis zum nächsten ist.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

// MARK: - 6. Wasser (mit Knopf direkt im Widget)

struct AddWaterIntent: AppIntent {
    static let title: LocalizedStringResource = "Ein Glas Wasser eintragen"
    static let description: IntentDescription? = IntentDescription("Zählt ein Glas Wasser für heute.")

    func perform() async throws -> some IntentResult {
        SharedStore.setWater(min(30, SharedStore.water() + 1))
        WidgetCenter.shared.reloadTimelines(ofKind: "FastFlowWater")
        return .result()
    }
}

struct WaterWidgetView: View {
    let entry: TideEntry

    var body: some View {
        Shell(entry, tide: 0.62) { _ in
            VStack(alignment: .leading, spacing: 5) {
                HStack {
                    TideLabel(text: "Wasser", color: Tide.sky)
                    Spacer(minLength: 2)
                    Text("\(entry.water) / 8")
                        .font(Tide.rounded(13, .heavy))
                        .foregroundStyle(Tide.ink)
                }
                VStack(spacing: 4) {
                    ForEach(0..<2, id: \.self) { row in
                        HStack(spacing: 4) {
                            ForEach(0..<4, id: \.self) { column in
                                let filled = row * 4 + column < entry.water
                                Image(systemName: filled ? "drop.fill" : "drop")
                                    .font(.system(size: 17, weight: .semibold))
                                    .foregroundStyle(filled ? Tide.sky : Tide.muted.opacity(0.55))
                                    .frame(maxWidth: .infinity)
                            }
                        }
                    }
                }
                Spacer(minLength: 0)
                Button(intent: AddWaterIntent()) {
                    HStack(spacing: 4) {
                        Image(systemName: "plus")
                        Text("1 Glas")
                    }
                    .font(Tide.rounded(13, .heavy))
                    .foregroundStyle(Tide.night)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 6)
                    .background(LinearGradient(colors: [Tide.glow, Tide.sky], startPoint: .leading, endPoint: .trailing), in: Capsule())
                }
                .buttonStyle(.plain)
            }
        }
    }
}

struct WaterWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FastFlowWater", provider: TideProvider()) { entry in
            WaterWidgetView(entry: entry)
        }
        .configurationDisplayName("Wasser")
        .description("Gläser zählen mit einem Tipp, direkt auf dem Homescreen.")
        .supportedFamilies([.systemSmall])
    }
}

// MARK: - 7. Fahrplan (nächste Essensfenster)

struct DayTrack: View {
    let window: WidgetPayload.Window

    var body: some View {
        GeometryReader { geo in
            let calendar = Calendar.current
            let dayStart = calendar.startOfDay(for: window.start)
            let startFraction = window.start.timeIntervalSince(dayStart) / 86400
            let length = min(1 - startFraction, window.end.timeIntervalSince(window.start) / 86400)
            ZStack(alignment: .leading) {
                Capsule().fill(Tide.sky.opacity(0.16))
                Capsule()
                    .fill(LinearGradient(colors: [Tide.glow, Tide.sky], startPoint: .leading, endPoint: .trailing))
                    .frame(width: max(5, geo.size.width * CGFloat(length)))
                    .offset(x: geo.size.width * CGFloat(startFraction))
            }
            .clipShape(Capsule())
        }
        .frame(height: 7)
    }
}

struct PlanWidgetView: View {
    let entry: TideEntry

    var body: some View {
        Shell(entry, tide: 0.84) { payload in
            let upcoming = Array(payload.windows.sorted { $0.s < $1.s }.filter { $0.end > entry.date }.prefix(3))
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    TideLabel(text: "Dein Fahrplan")
                    Spacer(minLength: 4)
                    if let state = entry.state {
                        Text(state.isFasting ? "Ebbe" : "Flut")
                            .font(Tide.rounded(11, .heavy))
                            .foregroundStyle(state.isFasting ? Tide.glow : Tide.moon)
                        Text(timerInterval: state.range, countsDown: true)
                            .font(Tide.rounded(11, .bold))
                            .monospacedDigit()
                            .multilineTextAlignment(.trailing)
                            .foregroundStyle(Tide.ink)
                            .frame(width: 62, alignment: .trailing)
                    }
                }
                if upcoming.isEmpty {
                    EmptyState()
                } else {
                    ForEach(0..<upcoming.count, id: \.self) { i in
                        let window = upcoming[i]
                        HStack(spacing: 8) {
                            Text(TideText.dayWord(window.start).capitalized)
                                .font(Tide.rounded(12, .bold))
                                .foregroundStyle(Tide.ink)
                                .frame(width: 52, alignment: .leading)
                                .lineLimit(1)
                                .minimumScaleFactor(0.7)
                            DayTrack(window: window)
                            Text("\(TideText.clock(window.start))–\(TideText.clock(window.end))")
                                .font(Tide.rounded(11, .semibold))
                                .monospacedDigit()
                                .foregroundStyle(Tide.muted)
                                .lineLimit(1)
                                .fixedSize()
                        }
                    }
                    Spacer(minLength: 0)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
    }
}

struct PlanWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FastFlowPlan", provider: TideProvider()) { entry in
            PlanWidgetView(entry: entry)
        }
        .configurationDisplayName("Fahrplan")
        .description("Deine nächsten drei Essensfenster auf einen Blick.")
        .supportedFamilies([.systemMedium])
    }
}

// MARK: - Bündel

@main
struct FastFlowWidgetBundle: WidgetBundle {
    var body: some Widget {
        StatusWidget()
        BodyWidget()
        MoonWidget()
        BalanceWidget()
        PearlsWidget()
        WaterWidget()
        PlanWidget()
    }
}
