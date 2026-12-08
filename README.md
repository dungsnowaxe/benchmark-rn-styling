# React Native styling benchmark

This app renders the same lists with three styling engines so you can compare them on one device. One screen holds styling fixed and compares two animation libraries instead.

<p align="center">
  <a href="#latest-report">Latest report</a> · <a href="#benchmarks">Benchmarks</a> · <a href="#animation-engine-benchmark">Animation engine</a> · <a href="#quick-start">Quick start</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React%20Native-0.88.1-blue?logo=react" alt="React Native 0.88.1" />
  <img src="https://img.shields.io/badge/Expo%20SDK-58-black?logo=expo" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-blue?logo=typescript" alt="TypeScript 6.0" />
  <img src="https://img.shields.io/badge/iOS%20and%20Android-Supported-green" alt="iOS and Android" />
</p>

## Why this exists

A styling API and a long updating list answer different questions. This app runs one UI through React Native `StyleSheet`, [react-native-unistyles](https://www.unistyl.es/) v3, and [Uniwind](https://uniwind.dev/). You switch engines with the radio group on each screen. The screen shows render time for that session. Four screens also show JavaScript callback rates and gaps while stress mode is on.

The animation engine screen is a separate comparison. It keeps `StyleSheet` and switches the flash implementation between [react-native-ease](https://github.com/AppAndFlow/react-native-ease) and [react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/).

| Engine | Approach |
| --- | --- |
| React Native `StyleSheet` | Built-in styles. No extra dependency. |
| [react-native-unistyles](https://www.unistyl.es/) v3 | Build-time stylesheets with theme and breakpoint support. The runtime is C++. |
| [Uniwind](https://uniwind.dev/) | Tailwind-style `className` on native views. Metro processes `src/global.css`. |

## Latest report

The headless JavaScript microbenchmark and the SDK 58 Release emulator runs measure different parts of the app.

### JS style microbench

Collected on 2026-09-24 with Bun 1.2.5, before the Expo SDK 57 upgrade. `scripts/microbench-styles.ts` on current `main` differs from that run by one line, the removal of `/// <reference types="node" />`. The timed functions are the same.

The script times the user-states shape. Each update rebuilds flags for 100 rows and resolves styles for those rows. One process runs 100 warm-up calls, then 1000 timed updates. The clock covers JavaScript only. Native layout, Yoga, and paint stay outside the number. The Unistyles path builds a plain object. The Uniwind path joins `className` strings. Both paths are the functions in that script.

Five separate processes produced the means below. The host was Linux 6.12.94+ on 4 vCPU (Intel Xeon). `totalMs` is the time for 1000 updates. Microseconds per update equal that total, because the script divides milliseconds by 1000 and then multiplies by 1000.

| Script path | Mean total | Range across 5 runs | Per update (mean) |
| --- | --- | --- | --- |
| StyleSheet array compose | 11.66 ms | 10.42 ms to 12.73 ms | 11.66 µs |
| Unistyles-like object merge | 15.36 ms | 12.09 ms to 24.16 ms | 15.36 µs |
| Uniwind `className` string join | 29.44 ms | 24.86 ms to 42.81 ms | 29.44 µs |

Run 1 is the high end for the object merge (24.16 ms) and the string join (42.81 ms). StyleSheet peaks on run 2 (12.73 ms). These five processes started within a second of each other on a freshly booted VM, so the mean includes that first-process cost. The medians are 11.63 ms, 13.44 ms, and 26.60 ms.

```bash
bun scripts/microbench-styles.ts
```

### On-device measurements

See [the measurement protocol](docs/benchmark-protocol.md) for Release runs on physical devices. There is no SDK 58 physical-device dataset in this repository yet.

#### Android FrameTimeline pilot, 2026-12-08

Argent drove the Release app using StyleSheet on the `Medium_Phone` Android 15 emulator. The counts cover distinct app surface frames within each short Perfetto recording. FrameTimeline deadline categories can overlap.

| Scenario | Run | App frames | Late Present | App Deadline Missed | SurfaceFlinger CPU Deadline Missed |
| --- | ---: | ---: | ---: | ---: | ---: |
| Realtime scroll | 1 | 92 | 90 | 62 | 50 |
| Realtime scroll | 2 | 98 | 97 | 57 | 41 |
| Realtime scroll | 3 | 89 | 86 | 60 | 43 |
| Static opening | 1 | 10 | 10 | 10 | 10 |
| Static scroll | 1 | 95 | 90 | 49 | 38 |
| Theme switch | 1 | 1 | 1 | 1 | 0 |

The same-engine realtime scroll produced 96.6–99.0% late presentations across three takes. This baseline is close to the ceiling of the metric, so these traces do not support a smoothness ranking on this emulator. The opening and theme traces count frames in the recording. Identifying the first frame containing the expected content still requires synchronization with visual evidence.

[Realtime scroll flow](docs/benchmark-results/realtime-scroll-stylesheet.yaml) · [Static opening, scroll and theme flow](docs/benchmark-results/static-opening-scroll-theme.yaml) · [Pilot counts and trace checksums](docs/benchmark-results/realtime-scroll-android-pilot.csv)

Both flows replayed successfully on Android. Argent reported minor screen movement during two readiness waits in the static flow. Those waits are UI checks and their elapsed times are excluded from the results.

On the iPhone 18 Pro Simulator running iOS 27.2, Argent also captured the same realtime scroll with the Instruments Animation Hitches template. The export included CPU and hang tables. It exposed no Frame Lifetimes table, so this pilot contributes no iOS frame-timing results.

<!-- emulator-js-results:start -->
#### SDK 58 Android emulator, 2026-12-08

Android 15 / API 35 on the `Medium_Phone` arm64 emulator, with a Release APK on the same macOS host. Each run applied 20 input updates. Each scenario had one warm-up per engine followed by all six engine orders. Each cell is the median and observed range (minimum to maximum) of the six **last-update-to-React-layout-effect** samples, in milliseconds. These timings describe the JavaScript update path on this emulator.

| Scenario | StyleSheet | Unistyles | Uniwind |
| --- | ---: | ---: | ---: |
| Realtime data | 67.6 (42.6–176.9) | 74.3 (42.3–161.1) | 69.9 (40.9–142.4) |
| Realtime flash | 194.1 (155.3–264.5) | 279.3 (183.9–384.7) | 203.2 (151.9–266.7) |
| User states | 20.1 (14.0–25.0) | 32.1 (17.3–40.1) | 17.4 (13.7–29.1) |
| Form validation | 32.3 (14.5–92.2) | 39.6 (8.2–50.4) | 41.6 (31.6–84.1) |
| List item states | 7.2 (4.8–87.7) | 5.7 (5.1–76.7) | 5.9 (4.5–43.6) |
| Skeleton transition | 69.8 (48.9–187.8) | 69.4 (55.6–95.2) | 72.2 (65.2–89.4) |

Paired differences use runs from the same comparison round. Positive values mean the first named engine took longer.

| Scenario | Unistyles − StyleSheet | Uniwind − StyleSheet | Uniwind − Unistyles |
| --- | ---: | ---: | ---: |
| Realtime data | 6.7 (-94.8–101.7) | -7.1 (-103.3–99.8) | -8.5 (-106.5–78.9) |
| Realtime flash | 91.0 (-80.7–207.5) | 3.0 (-112.7–62.8) | -76.1 (-144.7–-32.0) |
| User states | 11.1 (-2.5–21.1) | -1.0 (-8.4–9.3) | -12.2 (-26.1–11.8) |
| Form validation | -2.4 (-55.9–20.5) | 9.6 (-60.6–69.6) | -2.9 (-11.2–75.9) |
| List item states | -0.7 (-38.9–23.5) | -1.6 (-47.7–1.8) | -0.9 (-71.1–1.5) |
| Skeleton transition | -5.4 (-117.8–37.3) | -1.1 (-114.5–36.0) | 1.8 (-30.0–33.8) |

[Raw terminal reports, including warm-ups](docs/benchmark-results/android-emulator-2026-12-08.jsonl)

The suite completed all 126 runs, including 18 warm-ups. Realtime flash was the only scenario in which one pair kept the same direction in all six rounds. Uniwind reached the last update's layout effect 32.0–144.7 ms sooner than Unistyles. All other pairwise ranges included zero. These are device-specific diagnostic observations from the emulator session.

<!-- emulator-js-results:end -->

#### Run the Android collector

The Android collector exercises the six sustained styling workloads and writes JavaScript diagnostics. Round 0 is a warm-up. Rounds 1 through 6 cover all six engine orderings. Choose a new output path for each session.

```bash
MAX_UPDATES=100 ./scripts/collect-android-benchmarks.sh \
  android/app/build/outputs/apk/release/app-release.apk \
  ./benchmark-reports.jsonl
bun scripts/summarize-benchmarks.ts ./benchmark-reports.jsonl
```

`lastMs` is the last measured update's time through React's layout effect. The legacy `fps` and `dropsPerMinute` keys describe JavaScript animation-frame callbacks. Use the native presentation tracks for displayed-frame metrics.

## Benchmarks

Screens 1 to 7 render StyleSheet, Unistyles, and Uniwind. The radio group switches the engine. Screen 8 holds `StyleSheet` and switches the animation backend.

| Screen | What it renders | Updates |
| --- | --- | --- |
| Static list | 96 rows of static styles | None. Switching engines re-renders the list. |
| Realtime data | 40 rows of prices | Mock feed every 280 ms. Row 1 can show a Binance BTC price. |
| Realtime flash | The same 40-row feed, plus a green or red flash when a price moves | Mock feed every 280 ms. |
| User states | 100 profiles with premium, verified, muted, notification, and new flags | 20% of rows every 200 ms. Stops after 100 updates. |
| Form validation | 50 fields with error, warning, success, disabled, focused, and filled | Every field every 150 ms. Stops after 100 updates. |
| List item states | 200 items with selected, disabled, unread, highlighted, loading, and new | 10% of rows every 100 ms. Stops after 100 updates. |
| Skeleton transition | 100 rows. Skeleton height is 60 px. Content height is 40 px through 99 px. | 25% of rows every 300 ms. Stops after 100 updates. |
| Animation engine | The realtime flash, with `react-native-ease` or Reanimated | Mock feed every 280 ms. Stress stops after 300 ticks. Row count is 20, 60, or 150. |

## Animation engine benchmark

This screen compares [react-native-ease](https://github.com/AppAndFlow/react-native-ease) with [react-native-reanimated](https://github.com/software-mansion/react-native-reanimated) on the same realtime flash UI. Every row's price and change percent flash green or red when the value moves.

| | react-native-ease | react-native-reanimated |
| --- | --- | --- |
| Model | Declarative target values on a native `EaseView` | Shared values and worklets |
| Runs on | Core Animation on iOS. `ObjectAnimator` and `ValueAnimator` on Android. | UI thread via worklets |
| JS cost during animation | No animation loop | Worklet dispatch per property change |
| Text colour | Not supported | `interpolateColor` on `Animated.Text` |

### What the flash needs

Both libraries can flash the background. `backgroundColor` is a key of Ease's `AnimateProps`, so the Ease arm sets the target colour and the native view animates to it. Reanimated interpolates the colour from a shared value.

Only Reanimated can flash text colour. react-native-ease 0.8.0 exports one component, `EaseView`. There is no `EaseText`, and `AnimateProps` has no `color` key.

The Ease arm is a hybrid. `EaseView` owns the background. Text colour still runs on Reanimated's `interpolateColor`. A pure-Ease opacity crossfade of two stacked `Text` layers was rejected. It adds a native view and a text layout per flashing field, and it is still not a colour transition.

Ease cannot own this effect end to end. A price flash that recolours text needs a second library. The Ease arm pays for a shared value and a native view transition per field.

On Android, Ease animates `backgroundColor` with `ValueAnimator.ofArgb()`, which is timing only. A `spring` transition on a colour falls back to timing at 300 ms. Both arms use `timing`, with the cubic bezier `[0, 0, 0.58, 1]` (Ease's `easeOut` preset), so the pulse shape matches on iOS and Android.

### Keeping the comparison honest

Both arms render one shared row body, `LiveRowAnimInner`. They share the palette, the `StyleSheet`, and `useFieldDirectionFlashes`.

Both arms use the same `useFlashPhase` pulse. The phases are `idle`, then `in`, then `out`, then `idle`, with 75 ms in and 280 ms out. React work and timings match. Only the component that turns `phase` into pixels differs.

Stress mode drops `FlatList` virtualization so every row is mounted and animating. That is the axis react-native-ease's own benchmark varies, at 10, 100, and 500 views.

### Requirements

`react-native-ease` is a native Fabric component (codegen spec `EaseViewSpec`). A JS reload is not enough. It needs a development or release build, React Native 0.76 or newer with the new architecture, iOS 15.1 or newer, and Android `minSdk` 24.

```bash
npx expo prebuild
npx expo run:ios
```

Use `npx expo run:android` for Android.

### Release build on the iOS simulator

Debug builds make these numbers meaningless. JavaScript is unoptimised, and Reanimated worklets run uncompiled.

```bash
npx expo run:ios --configuration Release --device "<simulator UDID>"
```

`expo run:ios` then opens the app with an `expo-development-client://` link. That screen says a development server is required, even when the Release build has `main.jsbundle` embedded. Launch the app directly instead.

```bash
xcrun simctl launch <UDID> com.dzungsnowaxe.benchmarkstyling
```

The amber "Debug build" line under the FPS readout is gated on `__DEV__`. If that line is absent, the optimised bundle is running. Stop Metro. It is not used.

Scrape the metrics on iOS.

```bash
xcrun simctl spawn <UDID> log stream --level debug --style compact \
  --predicate 'eventMessage CONTAINS "BENCHMARK_REPORT"' > reports.txt
```

Do not truncate `reports.txt` while `log stream` holds the file. The stream keeps its write offset, and a truncated file stays empty. Restart the stream into a new file.

On Android, run `npx expo run:android --variant release`, then `adb logcat -s ReactNativeJS`.

### First Release numbers (iPhone 17 simulator)

These figures were recorded on `main` for this screen. 150 rows, stress mode, virtualization off, 300 animated fields, 280 ms feed, steady-state `stress-progress` samples.

| Arm | Average FPS | Minimum FPS | Average render (ms) |
| --- | --- | --- | --- |
| ease (hybrid, `EaseView` background and Reanimated text) | 14.6 | 13 | 88.8 |
| reanimated (shared value and `interpolateColor`) | 2.8 | 2 | 167.2 |

Idle, at 60 rows and with virtualization on, both arms hold about 50 FPS. The gap shows up under load. At 300 fields animating together, the Ease arm holds 5.2 times the frame rate and the render time is 1.9 times lower.

Read the table with these limits.

The run is a simulator, not a phone. Core Animation and the render thread differ on hardware. Treat the gap as relative, and repeat the run on a device before you treat it as a device result.

The Ease arm is a hybrid. It still runs a Reanimated worklet for text colour. A pure Ease measurement of this effect is not available, because Ease cannot colour text.

React reconciliation dominates at this load. Both arms re-render 150 rows every 280 ms. That JavaScript cost is shared, and it is most of what caps the frame rate. The animation backend is the difference between the arms.

Drops per minute are not comparable across arms. The counter is an absolute count of frames slower than about 66 ms. A 15 FPS arm logs more drops than a 3 FPS arm because it produces more frames. Compare FPS and render time.

## Quick start

```bash
git clone https://github.com/dungsnowaxe/benchmark-rn-styling.git
cd benchmark-rn-styling
bun install
bunx expo start
```

`bun run start` runs `expo start --dev-client`. You need a development build on the device.

For iOS, run `npx expo run:ios`. For Android, run `npx expo run:android`.

`index.ts` loads `react-native-gesture-handler`, then `./src/lib/unistyles`, then `expo-router/entry`. Keep that order. Unistyles configures before the router so iOS does not emit native events before `RCTEventEmitter` is registered.

To build an Android release APK, generate the native project, then assemble it.

```bash
npx expo prebuild -p android
cd android && ./gradlew assembleRelease
```

## Stress mode

Four styling screens have a **Start Stress** toggle. Those screens are user states, form validation, list item states, and skeleton transition. The toggle uses a seeded random sequence, so each engine sees the same updates. `useAutoBench` sets `maxUpdates` to 100 unless the deep link passes another value. The button shows the count out of that limit. The toggle hooks default to 1000 only when a caller omits `maxUpdates`. These screens always pass it.

The static screen has no toggle. Realtime and realtime flash keep the 280 ms timer running while the screen is open.

The animation engine screen has its own stress toggle. `MAX_UPDATES` there is 300. Stress mounts every row.

## Metrics

| Metric | Measurement |
| --- | --- |
| Render time | `useRenderMeasurement` stores `performance.now()` from `markStart`, or from first mount, until the next `useLayoutEffect`. Compare engines in one session. |
| Frames per second | While stress is on, `useFrameRateMonitor` counts `requestAnimationFrame` callbacks and reports the count for the latest 1 second window. |
| Frame drops per minute | A gap longer than 66.6 ms counts as one drop. The hook scales the drops in that 1 second window to a per-minute rate. |
| Update count | Stress progress, shown as the current count out of `maxUpdates` (100 on the styling screens unless the link overrides it, 300 on the animation screen). |

Realtime and realtime flash show render time. They collect JavaScript frame diagnostics during automated replay.

## Run a fair comparison

1. Install a release build. Debug builds add noise.
2. Compare engines on one device.
3. Let the auto cycle finish, or kill the app before you switch engines by hand.
4. Let stress reach `maxUpdates` (100 by default on the styling screens).

The HUD shows the latest render time, frames per second, and frame drops per minute. It does not show an average stress render. `markStart` runs when you press **Start Stress** and when you change the radio group. Auto mode turns stress on without that call, so `lastMs` in an auto `BENCHMARK_REPORT` stays the mount time.

Copy this table and fill the cells from the HUD at the end of stress, or from the `stress-complete` log line for frames per second and frame drops. The 2026-09-24 run left every cell empty.

| Benchmark | Metric | StyleSheet | Unistyles | Uniwind |
| --- | --- | --- | --- | --- |
| User states | Last render (ms) |  |  |  |
| User states | Frames per second |  |  |  |
| User states | Frame drops per minute |  |  |  |
| Form validation | Last render (ms) |  |  |  |
| Form validation | Frames per second |  |  |  |
| Form validation | Frame drops per minute |  |  |  |
| List item states | Last render (ms) |  |  |  |
| List item states | Frames per second |  |  |  |
| List item states | Frame drops per minute |  |  |  |
| Skeleton transition | Last render (ms) |  |  |  |
| Skeleton transition | Frames per second |  |  |  |
| Skeleton transition | Frame drops per minute |  |  |  |

## Live data

The realtime screens call `useBinanceBtcTicker` at `wss://stream.binance.com:9443/ws/btcusdt@ticker`. If the socket fails, the rows stay on the mock feed. Binance is a third party. Follow their terms.

## Tech stack

Expo SDK 58 uses Expo 58.1.1, React 19.3.0 and React Native 0.88.1. `bun.lock` records the exact versions of native and styling dependencies. EAS builds use Node 24.14.1 and Bun 1.2.5.

`babel.config.js` enables the Unistyles Babel plugin for `src`. `metro.config.js` enables Uniwind with `src/global.css`.

## Contributing

Pull requests are welcome. A new benchmark screen, a filled comparison table from a device, or a fix for a wrong measurement are all useful.

## License

MIT
