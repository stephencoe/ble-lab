# BLE Lab 0.6.0

A mobile-first, read-only Bluetooth Low Energy workbench. Use only with equipment you own or have permission to inspect.

## Run

Serve the default branch root with GitHub Pages and open [BLE Lab](https://stephencoe.github.io/ble-lab/) over HTTPS in Chrome. For local development run `python3 -m http.server 3000 --bind 127.0.0.1` and open the local server on the same machine. Use Node.js 22 for `npm test`. No build, application dependencies, backend or external collector are required.

## Explore

1. Expand **API support** and try **Check adapter**. Exposure, availability, permission and successful operation are separate checks. Experimental flags do not guarantee support.
2. **Start scanning** collects up to 500 devices per session. Expand a result and open it in the workbench. Gaps measure delivery to the browser, not radio intervals. Signal strength is relative. The UUID and company dictionaries are partial and cannot establish identity.
3. Without scanning, use **List authorised devices** or **Choose device**. Before choosing, tick needed services or enter comma-separated UUIDs. Reopen the chooser to expand access. A scan result or saved profile alone may lack GATT permission. Watch advertisements independently for the selected device. During an active broad scan the scanner supplies the shared feed to avoid duplicates.
4. **Connect GATT** lists authorised services, properties and descriptors. Read individually or run up to 64 sequential reads. Each GATT operation has a 10-second timeout. Cancel disconnects the link. Raw hex, printable ASCII, binary and signed/unsigned integers at offset zero are available. Notifications require explicit subscription. There are no characteristic writes or pairing bypasses.
5. Start **New baseline**, add markers around actions, take snapshots and scrub the replay slider. Events retain the selected device's latest payloads, reads and notifications. Diffs compare consecutive events and the baseline. Changes within five seconds of a marker are timing hypotheses only. Recording stops at 200 events or an oversized event (32,000 JSON characters). Export before replacing a recording or reloading. Import accepts version 1 experiment JSON up to 8 MB.

## Privacy

No telemetry. Scan results and experiments live in memory. Saving a labelled profile opts into local IndexedDB storage of its browser-scoped opaque ID, label, room, notes, observation times, observed UUIDs and structural fingerprints (advertised UUIDs and data keys). Later observations update saved profiles. IDs are not MAC addresses. No fingerprint matching merges records. Delete individual profiles or clear the catalogue under **Local profile**. Catalogue export is separate from experiment replay. Clear site permissions separately in Chrome. Treat every export as sensitive, including raw payloads and free text.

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

Cloud Chromium on Linux reported a secure context with Web Bluetooth absent. At 360 CSS pixels the page fit the viewport and missing scan and chooser APIs produced local errors. Synthetic browser checks exercised IndexedDB upgrade, profile reload, independent scan and watch feeds, reads, subscriptions and snapshot replay. These checks provide no evidence of radio compatibility.
