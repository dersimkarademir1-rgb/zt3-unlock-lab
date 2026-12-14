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

## Supabase license system

The license request and administration system is backed by Supabase Auth, Postgres, and the `license-api` Edge Function. It is intentionally unavailable until a project is configured; there is no local or browser-side license fallback.

### Deploy the backend

1. Create a Supabase project and configure its Auth site URL and redirect allowlist for `https://dersimkarademir1-rgb.github.io/zt3-unlock-lab/` (plus your local development URL if needed).
2. Install/use the Supabase CLI, authenticate, and link this repository to the project:

   ```sh
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   npx supabase functions deploy license-api
   ```

3. Configure the Gmail OAuth integration as Supabase Function secrets. Enable Gmail API for your Google OAuth client and create a refresh token with the `gmail.send` scope. Keep every value private. For CLI setup, copy the ignored local template, fill it locally, and never commit the resulting file:

   ```sh
   cp supabase/.env.example supabase/.env.local
   # Fill supabase/.env.local locally, then:
   npx supabase secrets set --env-file supabase/.env.local
   ```

   Alternatively, enter these values directly in the Supabase project’s Edge Function secrets UI.
   Supabase supplies `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. Add a comma-separated local origin to `APP_ORIGINS` for development if required. The service-role key is used only server-side and must never be added to Pages variables, `.env`, or frontend code.

4. Create a rider account through the app and confirm its email. To grant the first administrator, use the Supabase SQL Editor as the project owner, replacing the email with the exact administrator account:

   ```sql
   insert into public.zt3_license_admins (user_id)
   select id from auth.users where lower(email) = lower('admin@example.com')
   on conflict (user_id) do nothing;
   ```

   Admin enrollment is not exposed to application users. The SQL migration enables RLS and revokes direct table access; Edge Functions perform authenticated user/admin checks. Approvals create random license codes and persist only their SHA-256 hashes. The license code is sent through Gmail and the active authorization is checked server-side against the signed-in user and browser-reported Bluetooth device ID.

5. In GitHub repository **Settings → Secrets and variables → Actions → Variables**, set the public build variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Supabase project URL and publishable/anon key. These are public client values; never place the service-role key or Gmail credentials there. Push or rerun the Pages workflow to rebuild the frontend.

### Authorization and device limitations

- Users must sign in with a confirmed email and connect a ZT3-named Bluetooth device before requesting access to Live Settings.
- The browser-reported Bluetooth name and opaque per-origin device ID are not cryptographic proof of a physical scooter model. Admins see this limitation in request details; no claim of hardware authentication is made.
- Live Settings is hidden until the Edge Function confirms a non-expired, non-revoked license for both the authenticated user and the currently connected browser device ID. Disconnecting locks it again.
- The license service does not read scooter telemetry or issue light, firmware, or configuration commands. Those remain unavailable until a verified manufacturer-supported device protocol exists.
- If Gmail is not configured or rejects a message, the request/license remains recorded and the UI reports that the email notification failed; it never claims delivery.

Keep GitHub Pages deployment configured as before. If Supabase has not been configured, the existing checker and dashboard still build and run, while account, license, and administrator actions remain unavailable.
