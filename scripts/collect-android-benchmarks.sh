#!/usr/bin/env bash
# Collect JS callback and commit diagnostics from an installed Release APK.
set -euo pipefail

APK="${1:-android/app/build/outputs/apk/release/app-release.apk}"
OUT="${2:-benchmark-reports.jsonl}"
PACKAGE="com.dzungsnowaxe.benchmarkstyling"
MAX_UPDATES="${MAX_UPDATES:-100}"
ROUNDS=(
  "stylesheet unistyles uniwind"
  "stylesheet uniwind unistyles"
  "unistyles stylesheet uniwind"
  "unistyles uniwind stylesheet"
  "uniwind stylesheet unistyles"
  "uniwind unistyles stylesheet"
)
SCREENS=(realtime realtime-flash user-states form-validation list-item-states skeleton-transition)

if [[ ! "$MAX_UPDATES" =~ ^[1-9][0-9]{0,5}$ ]]; then
  echo "MAX_UPDATES must be a positive integer of at most six digits." >&2
  exit 1
fi
if [[ -e "$OUT" ]]; then
  echo "Choose a new output file: $OUT" >&2
  exit 1
fi

adb wait-for-device
adb install -r "$APK"
model=$(adb shell getprop ro.product.model | tr -d '\r')
os=$(adb shell getprop ro.build.version.release | tr -d '\r')
log=$(mktemp)
adb logcat -T 1 -v brief ReactNativeJS:V '*:S' > "$log" &
logger=$!
cleanup() {
  kill "$logger" 2>/dev/null || true
  wait "$logger" 2>/dev/null || true
  rm -f "$log"
}
trap cleanup EXIT

run_workload() {
  local scenario=$1 engine=$2 round=$3 attempt=$4 id deadline report
  id="$(basename "$log")-${scenario}-${round}-${engine}-${attempt}"
  adb shell am force-stop "$PACKAGE" || return 1
  adb shell am start -W -a android.intent.action.VIEW \
    -d "acme://${scenario}-benchmark?auto=1\&single=1\&maxUpdates=${MAX_UPDATES}\&engine=${engine}\&runId=${id}" \
    "$PACKAGE/.MainActivity" > /dev/null || return 1
  deadline=$((SECONDS + MAX_UPDATES / 2 + 30))

  until rg -q -F "\"phase\":\"suite-complete\",\"runId\":\"$id\"" "$log"; do
    if (( SECONDS >= deadline )) || ! kill -0 "$logger" 2>/dev/null; then
      echo "Collection failed for $id" >&2
      return 1
    fi
    sleep 1
  done
  report=$(rg -F "\"runId\":\"$id\"" "$log" | sed 's/.*BENCHMARK_REPORT //' |
    jq -c --arg engine "$engine" --arg scenario "$scenario" --argjson count "$MAX_UPDATES" \
      'select(.phase == "stress-complete" and .engine == $engine and .benchmark == $scenario and .updateCount == $count and .lastMs != null)')
  if [[ -z "$report" || "$report" == *$'\n'* ]]; then
    echo "Expected one completed sample for $id" >&2
    return 1
  fi
  printf '%s\n' "$report" | jq -c --argjson round "$round" --arg model "$model" --arg os "$os" \
    '. + {round: $round, deviceModel: $model, androidVersion: $os, metricSource: "js"}' >> "$OUT"
}

for scenario in "${SCREENS[@]}"; do
  for round in 0 1 2 3 4 5 6; do
    index=$((round > 0 ? round - 1 : 0))
    read -r -a engines <<< "${ROUNDS[$index]}"
    for engine in "${engines[@]}"; do
      echo "$scenario / round $round / $engine"
      if ! run_workload "$scenario" "$engine" "$round" 1; then
        run_workload "$scenario" "$engine" "$round" 2
      fi
    done
  done
done
