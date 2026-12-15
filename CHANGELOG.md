# Changelog

## 0.10.0
- Add nine individual and guided Inspector diagnostics with bounded execution, foreground cancellation and explicit user input.
- Keep raw evidence, timings and user reports separate. Save, compare, copy and export diagnostic sessions from profiles and surface outcomes in the matrix.
- Share service discovery with the GATT tree and preserve existing IndexedDB v4 profiles.

## 0.9.0
- Add reversible catalogue states, copy and share, identity observations and direct connection from discovery.

## 0.8.0
- Organise the workbench into Devices, Inspector, Lab, Audit and Browser with mobile bottom navigation, a desktop sidebar and persistent session status.
- Unify device search and filters. Group GATT details into a tree and expose saved evidence under Profile.
- Add a timestamped event picker and inline byte differences alongside raw experiment data.
- Keep Bluetooth operations, visibility cleanup and storage formats unchanged.

## 0.7.0
- Add evidence-backed browser, device and audit views with raw drill-down, filters and comparisons.
- Retain optional matrix snapshots and associated experiments in IndexedDB v3. Export JSON or a readable report.
- Decode standard information, battery and environmental data and add bounded connection and read timing.

## 0.6.0
- Replace the remaining radar module with a mobile device workbench while retaining signal diagnostics and scan comparisons.
- Add opt-in IndexedDB profiles, independent browser capability checks and authorised device reuse.
- Explore read-only GATT values and descriptors, subscribe explicitly and record bounded experiments with byte diffs and JSON replay.
- Document local storage, cleanup and pending Android Chrome hardware checks.

## 0.5.0
- Replace illustrative radar with RSSI meter and time-aligned comparison.
- Add in-memory session comparison and observed packet gaps.
- Stable discovery order and lazy detail rendering.

## 0.4.0
- Relative RSSI radar with illustrative angles, five-sample smoothing and opt-in audible finder.
- Correct changed offsets for shortened payloads.

## 0.3.0
- Independent protocol decoder registry with Terma, Eddystone and environmental service hints.
- Latest payload byte changes highlighted, including removed bytes.

## 0.2.0
- Live dashboard, RSSI graphs, sorting, manufacturer hints and payload diffs.

## 0.1.0
- Experimental Chrome advertisement scanner and read-only GATT explorer.
