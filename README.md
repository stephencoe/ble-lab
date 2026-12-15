# BLE Lab 0.9.0

A mobile-first, read-only Bluetooth Low Energy workbench. Use only with equipment you own or have permission to inspect.

## Run

Serve the default branch root with GitHub Pages and open [BLE Lab](https://stephencoe.github.io/ble-lab/) over HTTPS in Chrome. For local development run `python3 -m http.server 3000 --bind 127.0.0.1` and open the local server on the same machine. Use Node.js 22 for `npm test`. No build, application dependencies, backend or external collector are required.

## Navigate the workbench

The bottom navigation moves to the left on desktop. The top bar shows scanning, connection, watch and recording state. Switching views, opening panels and using Back or Forward keep the session alive. Changing the selected device ends the previous link and recording. Hiding the page still stops collection.

| View | Where to find your data |
| --- | --- |
| Devices | Search saved, authorised and observed devices by name, label, room or UUID. Expand a row for signal history, payload changes, raw data and **Open inspector**. **Manage** contains scan and catalogue exports. **Device access & service permissions** contains authorised device reuse and chooser settings. |
| Inspector | **Matrix** shows capabilities and supporting evidence. **GATT** groups the existing read and notification controls under services, characteristics and descriptors. **Profile** contains identity, fingerprints, editable notes and saved snapshots. **Signal** contains the finder, sound and comparison plot. |
| Lab | Start a baseline and add markers or snapshots. Pick an event by timestamp or scrub the slider. Inspect changed offsets, raw values and baseline differences. Import or export an experiment, or compare two scans. |
| Audit | Review exposure, access outcomes, reported prompts and unknowns. Expand **Benchmark an owned device** for connection timing and the latest results. Start a read benchmark on an individual GATT value. |
| Browser | Check the adapter, expand **API support** and inspect browser evidence independently of a device. |

In a matrix, use **Save, report or export** for snapshots and reports. Expand a row for retained observations, source errors and related experiment history. Stored profiles, evidence snapshots and recording formats from 0.7 remain compatible.

## Capability matrix

Use **Browser** to inspect platform capabilities before choosing a peripheral. Open a scan result or select a device to switch to its live matrix. Expand a capability to see provenance, timestamp (Unix milliseconds), operation, latency, UUIDs, raw hex, interpreted bytes and errors where available. Search matches evidence including previous outcomes. A status filter can show an earlier matching attempt. Reports use the latest result and JSON includes retained history regardless of filters.

- **Declared** means an exposed API or a reported property. **Observed** covers events and returned metadata. **Verified** means that specific operation completed. For example, a successful adapter query can return false.
- **Denied** covers permissions and security policy. **Unsupported** covers missing APIs and unsupported operations. **Failed** records other errors without assigning blame. **Unknown** covers ambiguous results such as cancellation and missing fields. **Not-tested** means there is no attempt yet.
- Browser permissions, service grants and platform filtering constrain discovery. An empty list cannot establish absence. MAC addresses, raw radio frames and link encryption state are inaccessible. Only payloads delivered by Web Bluetooth can be inspected. Background collection is disabled.
- **Audit** highlights fields exposing bytes, denied access, declared writable properties and user-reported pairing prompts. A prompt does not establish successful pairing. Browser permission does not prove authentication. No write tests or security score are provided.
- The inspector decodes standard device information strings, battery, temperature, humidity and pressure using standard UUIDs. Unknown formats retain raw bytes and generic interpretations. A missing property stays unknown. Duplicate UUIDs receive occurrence numbers, which can change when identical instances reorder.
- On an owned device, expand **Benchmark** to time a connection or choose **Benchmark 3 reads** on a readable value. Reads run sequentially with 750 ms gaps. Results show browser elapsed time, median, range and errors. Cancellation, timeout, disconnect or the first error ends a run. Use **Disconnect** to release the link after successful inspection.

### Compare and retain evidence

Select two devices in turn. Use **Compare with** to compare the current matrix to another live session or a saved snapshot. To compare firmware versions, save a labelled profile, enter a session label under **Save, report or export**, and save a matrix before changing firmware. Reconnect and choose that snapshot as the reference. Matching uses UUID paths and compares latest statuses, raw values, decodes and errors. Missing evidence is unknown. Changes alone do not establish their cause.

The live window retains up to 12 records per capability and 1,500 per matrix. IndexedDB v3 upgrades labelled profiles in place. Saving a matrix explicitly retains up to five snapshots per profile, including its current locally recorded experiment when associated. Imported recordings remain separate. Matrix JSON v1 and catalogue JSON v3 can contain identifiers, serial numbers, raw payloads and experiment notes. Delete the profile to remove its saved snapshots. Reload to discard live evidence.

## Explore

1. Expand **API support** and try **Check adapter**. Exposure, availability, permission and successful operation are separate checks. Experimental flags do not guarantee support.
2. **Start scan** collects up to 500 devices per session. Expand a result and open it in the workbench. Gaps measure delivery to the browser, not radio intervals. Signal strength is relative. The UUID and company dictionaries are partial and cannot establish identity.
3. Without scanning, use **List authorised devices** or **Choose device**. Before choosing, tick needed services or enter comma-separated UUIDs. Reopen the chooser to expand access. A scan result or saved profile alone may lack GATT permission. Watch advertisements independently for the selected device. During an active broad scan the scanner supplies the shared feed to avoid duplicates.
4. **Connect GATT** lists authorised services, properties and descriptors. Read individually or run up to 64 sequential reads. Each GATT operation has a 10-second timeout. Cancel disconnects the link. Raw hex, printable ASCII, binary and signed/unsigned integers at offset zero are available. Notifications require explicit subscription. There are no characteristic writes or pairing bypasses.
5. Start **New baseline**, add markers around actions, take snapshots and scrub the replay slider. Events retain the selected device's latest payloads, reads and notifications. Diffs compare consecutive events and the baseline. Changes within five seconds of a marker are timing hypotheses only. Recording stops at 200 events or an oversized event (32,000 JSON characters). Export before replacing a recording or reloading. Import accepts version 1 experiment JSON up to 8 MB.

## Privacy

No telemetry. Scan results and experiments live in memory unless explicitly saved or exported. Saving a labelled profile opts into local IndexedDB storage of its browser-scoped opaque ID, label, room, notes, observation times, observed UUIDs and structural fingerprints (advertised UUIDs and data keys). Later observations update saved profiles. IDs are not MAC addresses. No fingerprint matching merges records. Delete individual profiles in **Inspector → Profile → Local profile** or clear all saved profiles in **Devices → Manage**. Catalogue export is separate from experiment replay. Clear site permissions separately in Chrome. Treat every export as sensitive, including raw payloads and free text.

Hiding the page stops scanning, watching, recording and the GATT link. Stop recording alone leaves live inspection running. Disconnect stops the selected link and its subscriptions. Stop the broad scan separately.

## Android Chrome hardware validation

Use an HTTPS deployment of this revision and an authorised test peripheral with a known readable value and notification source. Record Android version, phone model, Chrome build, flags, permission state and exact errors for each row. No Android hardware was available during development. All Android rows are pending.

| Check | Reproduction and expected observation | Android result |
| --- | --- | --- |
| Adapter and API support | Expand support, check adapter with Bluetooth off and on. Record exposed methods independently. | Unrun |
| Chooser | Cancel, deny if offered, then choose with a known service selected. Verify recovery. | Unrun |
| Reuse | Reload, list authorised devices and select the peripheral. Try chooser if unavailable. | Unrun |
| Scan | Start, observe repeats, gaps and payload changes, filter and stop. Confirm packet count settles. | Unrun |
| Watch | With scan stopped, watch one device, change its advertised data and stop watch. | Unrun |
| GATT | Compare service grants before and after reselecting. Read characteristics and descriptors, switch endian order, check inaccessible values are isolated. | Unrun |
| Notifications | Subscribe, trigger a change, unsubscribe and repeat. Check that updates cease. | Unrun |
| Recording | Set baseline, mark an action, change a value, snapshot, export and reimport. Compare byte offsets and lengths. | Unrun |
| Cleanup | Cancel during reads, power off the peripheral, reconnect, then hide the page. Check subscriptions, recording and scan stop. | Unrun |
| Catalogue | Save a label, reload, export, delete and clear. Confirm unlabelled devices are absent after reload. | Unrun |
| Matrix | Compare API presence to outcomes. Deny one operation, inspect errors and compare two devices or firmware snapshots. | Unrun |
| Audit and benchmark | Report a prompt only if seen. Time a connection, run three reads, cancel mid-run and verify cleanup. | Unrun |

Cloud Chromium on Linux reported a secure context with Web Bluetooth absent. At 360 CSS pixels the page fit the viewport and missing scan and chooser APIs produced local errors. Synthetic browser checks exercised IndexedDB upgrade, profile reload, independent scan and watch feeds, reads, subscriptions and snapshot replay. These checks provide no evidence of radio compatibility.

The 0.8 interface was checked in headless Chromium at 360 and 1280 CSS pixels. Synthetic devices exercised navigation during scanning, a GATT connection, subscription and recording, plus evidence filtering and saved snapshot recovery. These checks do not validate Android radio behaviour.

## Exploration and identity

Expand a device to copy its JSON or latest advertising payload. Clipboard failures provide selectable text. Native sharing appears where available. Review sensitive exports before sharing. **Connect** tries the live handle. Use **Choose again for service access** to grant services after a denial. A matching name only narrows chooser results. Advertising does not establish connectability. TX power −128 may mean unavailable and remains in raw data.

**Favourite**, **Ignore** and **Restore** change the state of one opaque ID. Explicitly marking an unsaved device creates a provisional local profile. Ignored devices continue accumulating observations. Use **Ignored** or **All (including ignored)** to restore them. **Unidentified** includes unconfirmed devices except ignored ones. In Profile, record before/after proximity or power-cycle observations and confirm the label only after independent verification. A company or service ID cannot establish product identity. GATT name, model and manufacturer reads on saved profiles contribute to the last 40 identity records. IndexedDB v4 keeps existing labelled profiles and snapshots.
