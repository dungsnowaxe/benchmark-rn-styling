# Compare styling engines by screen scenario

Developers choose a styling engine for the screens their app needs to handle. Each engine may use its idiomatic styling APIs to produce the same visible behavior under the same workload. This lets the comparison capture benefits such as an engine applying a theme change without rendering every row again.

Report results by scenario, platform and device, including variation across runs. When the observed difference falls within run-to-run variation, report that the measurements give insufficient evidence to prefer an engine. Isolated styling measurements can help explain screen-level results.

Start the new measurement series with StyleSheet, Unistyles and Uniwind in the same Expo SDK 58 Release app on iOS and Android. Upgrade dependencies separately from measurement changes so failures can be traced to either change. Establish the baseline once each engine has been verified to complete its assigned workload.

The first report covers all seven existing styling workloads individually: static list, realtime quotes, realtime quotes with flash, user states, form validation, list item states and skeleton transitions. Measure static list opening separately from a fixed scroll through the list. Also scroll the quote list along a fixed path during replay and measure a theme switch with the same visible content and scroll position across engines. The animation backend comparison and the headless JavaScript microbenchmark retain their own results.

Replay the same initial data, event values, affected rows and planned event times for every engine in a realtime comparison. Record the number of events processed so an engine that falls behind is visible in the report. Keep the live feed for manual exploration.

Verify observable behavior outside the timed runs. For a skeleton transition, check the affected row, its resulting height and the scroll position. For a price flash, check the affected fields, color direction and duration.

Measure screen opening from navigation on the home screen of an already running app, with the engine selected beforehand, through the first displayed frame containing the expected viewport content. For state and theme changes, measure from the triggering event to the first displayed frame showing the change. During scrolling and sustained updates, report the share of frames that miss their presentation deadline at the device's refresh rate. JavaScript callback timing and React commit timing help explain these results.

Base performance conclusions on Release runs on physical devices, identifying the device for each result. Simulator and emulator runs can verify workload completion and sample collection. Publish physical-device results independently for each platform as they become available.

For each scenario on each device, warm up each engine once. Then run six comparison rounds covering every ordering of the three engines once. Reset the scenario to the same starting state for every run. Keep individual samples, report each engine's median and variation, and compare engines within the same round.

Record collection failures, such as a missing presentation marker, and retry the affected sample. Keep valid runs in which the engine falls behind. Report how many events were processed and how many updates became visible so a slow engine cannot improve its result by skipping work.
