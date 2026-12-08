# Styling benchmark protocol

Use a Release build on a physical Android or iOS device for performance conclusions. Record the app revision, engine versions, device, OS, refresh-rate setting and measurement tool. Keep the orientation, motion settings and power settings fixed throughout the comparison.

Before timing, check each engine at the same starting scroll position. Check text, colors, row heights, affected rows and flash timing. For the theme scenario, check both palettes and verify that switching preserves the scroll position. Record any discrepancy and resolve it before comparing the corresponding runs.

## Scenarios

| Scenario                                                                | Start the measurement                                                                                                             |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Static opening                                                          | Select the engine on Home, then tap Static list benchmark in the running app                                                      |
| Static scroll                                                           | Open Static list benchmark and tap Run fixed scroll                                                                               |
| Realtime                                                                | Run the realtime route with `auto=1&single=1&engine=ENGINE`                                                                       |
| Realtime flash                                                          | Run the realtime flash route with the same parameters                                                                             |
| Realtime scroll                                                         | Select the engine on Home, open Realtime scroll replay and tap Run fixed scroll                                                   |
| User states, form validation, list item states and skeleton transitions | Run each route with `auto=1&single=1&engine=ENGINE`                                                                               |
| Theme switch                                                            | Open the static list with the engine already selected and tap Switch theme from a consistent starting palette and scroll position |

The fixed scroll uses six animated moves between offsets 0, 240, 480 and 720 layout units. In Realtime scroll replay, the same button starts the deterministic price feed from its initial values. Automated realtime routes avoid the live network feed.

Run a warm-up for each engine. Then run each of the six engine orderings once, starting each run from the same scenario state. Report each engine's median and range and the paired differences within each round. Keep the raw measurements and any errors from collection. Use separate results for each physical device.

## Physical-device capture

On Android 12 or newer, use Perfetto FrameTimeline and retain the app's expected and actual frame tracks. On iOS, capture the User Events, Commits, and Frame Lifetimes tracks with the Instruments Animation Hitches template. Keep the source trace with the report.

For sustained workloads, record the count of frames that missed presentation and the total eligible frames in the same window. For openings and discrete changes, determine the first displayed frame showing the expected content using synchronized visual evidence. Record collection failure if the event cannot be matched to the displayed result. A valid run can show fewer updates than the input contains. Keep that run and report both counts.

The app and Android collector provide JavaScript diagnostics. Correlation with displayed content and native trace extraction currently require manual analysis. Release simulator runs can verify the workload and UI before physical collection.

- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [Apple Animation Hitches workflow](https://developer.apple.com/documentation/xcode/improving-app-responsiveness)
