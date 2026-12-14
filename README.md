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
- Bluetooth uses the browser Web Bluetooth picker to establish a GATT connection only. It does not read scooter services, retrieve diagnostics, or write firmware. Web Bluetooth is unavailable in iPhone Safari.
- Rider profile and compatibility settings are local browser previews stored in `localStorage`; they are not accounts, shared data, or an authenticated admin system.
- No firmware files, unlocking actions, or fake operation/progress states are included.

Production user accounts, shared admin configuration, and actual scooter diagnostics require trusted backend services and device protocol support.
