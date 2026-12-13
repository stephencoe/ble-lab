# BLE Lab

Dependency-free browser experiment for Bluetooth Low Energy discovery.

## Run

Enable GitHub Pages from the default branch root, then visit https://stephencoe.github.io/ble-lab/ over HTTPS in Chrome. The capability panel reports whether the experimental requestLEScan API is exposed. Availability depends on browser and platform; enabling experimental web platform features does not guarantee support.

Start scanning to observe advertisements, or use the read-only GATT explorer for devices you own or have permission to inspect. Chrome only grants access to requested services.

## Privacy

No backend, telemetry or persistent storage. Observations remain in memory until explicitly exported. Review exported advertising payloads before sharing. Scanning stops when the page is hidden.

## Development

Run npm test with Node.js 22. No dependencies required. Model, scanner and UI are separate modules. Hardware and browser compatibility remain experimental.
