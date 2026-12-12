#!/bin/sh
# Builds for the simulator without signing.
cd "$(dirname "$0")" && xcodebuild -project ClayMap.xcodeproj -scheme ClayMap -destination 'generic/platform=iOS Simulator' -derivedDataPath build CODE_SIGNING_ALLOWED=NO build
