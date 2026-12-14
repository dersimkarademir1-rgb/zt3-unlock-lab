# ZT3 Unlock Lab

A free React dashboard for Ninebot ZT3 Pro firmware compatibility information.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Scope and limitations

- The compatibility checker compares the entered VCU and MCU strings with the tracked versions VCU `1.5.9` and MCU `1.6.0`.
- Those versions are shown as restricted: supported unlocking and custom firmware installation are not available.
- Bluetooth is isolated in `src/bluetooth/zt3Connection.js` and uses the browser Web Bluetooth picker to connect to devices advertising a ZT3 name. A Bluetooth name is not authenticated model identity. The app establishes a GATT connection only; it does not read scooter services, retrieve diagnostics, or write characteristics. Bluefy works only if the installed version exposes Web Bluetooth over this HTTPS site; iPhone Safari does not expose the API.
- Light controls stay disabled until a documented ZT3 Pro light command and a read-back characteristic can be verified. No undocumented Bluetooth writes are sent.
- Firmware files can be selected for local review; only a non-empty `.bin` filename is checked. The file contents, signature, and compatibility are not verified, and there is no firmware updater or update progress state.
- Rider profile and compatibility settings are local browser previews stored in `localStorage`; they are not accounts, shared data, or an authenticated admin system.
- No firmware files, unlocking actions, or fake operation/progress states are included.

Production user accounts, shared admin configuration, and actual scooter diagnostics require trusted backend services and device protocol support.
