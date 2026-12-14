import { createClient, type User } from "npm:@supabase/supabase-js@2.49.1";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const defaultOrigin = "https://dersimkarademir1-rgb.github.io";
const allowedOrigins = new Set(
  (Deno.env.get("APP_ORIGINS") ?? defaultOrigin)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

function corsHeaders(origin: string | null) {
  const allowedOrigin = origin && allowedOrigins.has(origin) ? origin : defaultOrigin;
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function jsonResponse(body: unknown, status = 200, origin: string | null = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
  });
}

function requiredString(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string" || value.trim().length === 0 || value.length > maxLength) {
    throw new Error(`Invalid ${field}.`);
  }
  return value.trim();
}

async function authenticate(request: Request): Promise<User> {
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) throw new Error("Sign in to continue.");

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await userClient.auth.getUser();
  if (error || !data.user) throw new Error("Your session is invalid or expired. Sign in again.");
  return data.user;
}

async function requireAdmin(userId: string) {
  const { data, error } = await adminClient
    .from("zt3_license_admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error("Could not verify administrator access.");
  if (!data) throw new Error("Administrator access required.");
}

function makeLicenseCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return `ZT3-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function encodeBase64Url(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

async function sendGmail(to: string, subject: string, body: string) {
  const clientId = Deno.env.get("GMAIL_OAUTH_CLIENT_ID");
  const clientSecret = Deno.env.get("GMAIL_OAUTH_CLIENT_SECRET");
  const refreshToken = Deno.env.get("GMAIL_OAUTH_REFRESH_TOKEN");
  const from = Deno.env.get("GMAIL_FROM_ADDRESS");
  if (!clientId || !clientSecret || !refreshToken || !from) {
    throw new Error("Gmail notification is not configured on the server.");
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!tokenResponse.ok) throw new Error("Could not authorize the server Gmail integration.");
  const token = await tokenResponse.json();
  const message = [
    `From: ZT3 Unlock Lab <${from}>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "",
    body,
  ].join("\r\n");
  const gmailResponse = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: encodeBase64Url(message) }),
    },
  );
  if (!gmailResponse.ok) throw new Error("Gmail did not accept the notification.");
}

async function notifyAdmin(subject: string, body: string) {
  const adminEmail = Deno.env.get("LICENSE_ADMIN_EMAIL");
  if (!adminEmail) throw new Error("Administrator notification address is not configured.");
  await sendGmail(adminEmail, subject, body);
}

async function handleUserAction(action: string, body: Record<string, unknown>, user: User) {
  if (action === "account-status") {
    const { data, error } = await adminClient
      .from("zt3_license_admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw new Error("Could not verify account permissions.");
    return { isAdmin: Boolean(data), email: user.email ?? null };
  }

  if (action === "status") {
    const deviceId = typeof body.deviceId === "string" ? body.deviceId : "";
    const [requestsResult, licensesResult] = await Promise.all([
      adminClient.from("zt3_license_requests").select("id,status,created_at").eq("user_id", user.id)
        .order("created_at", { ascending: false }).limit(10),
      deviceId
        ? adminClient.from("zt3_licenses")
          .select("id,expires_at,created_at,revoked_at")
          .eq("user_id", user.id)
          .eq("bluetooth_device_id", deviceId)
          .is("revoked_at", null)
          .gt("expires_at", new Date().toISOString())
          .order("expires_at", { ascending: false })
          .limit(1)
        : Promise.resolve({ data: [], error: null }),
    ]);
    if (requestsResult.error || licensesResult.error) throw new Error("Could not load license status.");
    return {
      requests: requestsResult.data ?? [],
      license: licensesResult.data?.[0] ?? null,
    };
  }

  if (action === "request") {
    if (!user.email_confirmed_at) {
      throw new Error("Confirm your account email before requesting a license.");
    }
    const deviceId = requiredString(body.deviceId, "connected device ID", 256);
    const deviceName = requiredString(body.deviceName, "connected device name", 128);
    if (!/^zt3|^ninebot\s+zt3/i.test(deviceName)) {
      throw new Error("The selected Bluetooth name does not match the ZT3 device filter.");
    }
    if (!user.email) throw new Error("The signed-in account does not have a verified email address.");

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count, error: rateLimitError } = await adminClient
      .from("zt3_license_requests")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", oneHourAgo);
    if (rateLimitError) throw new Error("Could not verify license request limits.");
    if ((count ?? 0) >= 3) throw new Error("Request limit reached. Try again later.");

    const claimedModel = "Ninebot ZT3 Pro (model claim from Bluetooth name; not authenticated)";
    const { data: requestRow, error } = await adminClient
      .from("zt3_license_requests")
      .insert({
        user_id: user.id,
        email: user.email,
        claimed_model: claimedModel,
        bluetooth_device_name: deviceName,
        bluetooth_device_id: deviceId,
      })
      .select("id,email,claimed_model,bluetooth_device_name,created_at,status")
      .single();
    if (error || !requestRow) throw new Error("Could not save your license request.");

    let notificationSent = false;
    let notificationError: string | null = null;
    try {
      await notifyAdmin(
        `ZT3 Unlock Lab license request ${requestRow.id}`,
        [
          `Request ID: ${requestRow.id}`,
          `User email: ${requestRow.email}`,
          `Claimed model: ${requestRow.claimed_model}`,
          `Browser-reported Bluetooth name: ${requestRow.bluetooth_device_name}`,
          `Opaque browser device ID: ${deviceId}`,
          `Requested at: ${requestRow.created_at}`,
          "",
          "The Bluetooth device name and ID are browser-reported and do not authenticate the physical scooter model.",
        ].join("\n"),
      );
      notificationSent = true;
    } catch (error) {
      console.error("License request Gmail notification failed:", error);
      notificationError = "Your request is saved, but its email notification could not be sent. An administrator can still review it in the dashboard.";
    }
    return { request: requestRow, notificationSent, notificationError };
  }

  if (action === "check-license") {
    const deviceId = requiredString(body.deviceId, "connected device ID", 256);
    const { data, error } = await adminClient
      .from("zt3_licenses")
      .select("id,expires_at")
      .eq("user_id", user.id)
      .eq("bluetooth_device_id", deviceId)
      .is("revoked_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("expires_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error("Could not validate license on the server.");
    return { authorized: Boolean(data), license: data };
  }

  throw new Error("Unknown license action.");
}

async function handleAdminAction(action: string, body: Record<string, unknown>, user: User) {
  await requireAdmin(user.id);

  if (action === "admin-list") {
    const [requests, licenses] = await Promise.all([
      adminClient.from("zt3_license_requests").select(
        "id,user_id,email,claimed_model,bluetooth_device_name,bluetooth_device_id,status,created_at",
      ).order("created_at", { ascending: false }).limit(500),
      adminClient.from("zt3_licenses").select(
        "id,request_id,user_id,bluetooth_device_id,expires_at,revoked_at,created_at,zt3_license_requests(email,claimed_model,bluetooth_device_name)",
      ).order("created_at", { ascending: false }).limit(500),
    ]);
    if (requests.error || licenses.error) throw new Error("Could not load administrator records.");
    return { requests: requests.data ?? [], licenses: licenses.data ?? [] };
  }

  if (action === "admin-review") {
    const requestId = requiredString(body.requestId, "request ID", 36);
    const decision = requiredString(body.decision, "decision", 16);
    if (decision === "reject") {
      const { error } = await adminClient.rpc("zt3_reject_license", { p_request_id: requestId });
      if (error) throw new Error(error.message || "Could not reject the request.");
      return { status: "rejected" };
    }
    if (decision !== "approve") throw new Error("Decision must be approve or reject.");

    const expiresAt = requiredString(body.expiresAt, "expiration date", 64);
    const parsedExpiration = new Date(expiresAt);
    if (Number.isNaN(parsedExpiration.getTime()) || parsedExpiration <= new Date()) {
      throw new Error("Choose a valid expiration date in the future.");
    }

    const { data: request, error: requestError } = await adminClient
      .from("zt3_license_requests")
      .select("id,user_id,email,claimed_model,bluetooth_device_name,bluetooth_device_id")
      .eq("id", requestId)
      .eq("status", "pending")
      .maybeSingle();
    if (requestError || !request) throw new Error("Pending license request was not found.");

    const licenseCode = makeLicenseCode();
    const codeHash = await sha256(licenseCode);
    const { data: license, error } = await adminClient.rpc("zt3_approve_license", {
      p_request_id: request.id,
      p_code_hash: codeHash,
      p_expires_at: parsedExpiration.toISOString(),
    });
    if (error || !license) throw new Error(error?.message || "Could not approve this license.");

    let notificationSent = false;
    let notificationError: string | null = null;
    try {
      await sendGmail(
        request.email,
        "Your ZT3 Unlock Lab license was approved",
        [
          "Your license request has been approved.",
          `License code: ${licenseCode}`,
          `Expires: ${parsedExpiration.toISOString()}`,
          `Request ID: ${request.id}`,
          "",
          "The license is bound to the browser-reported Bluetooth device used in the request. This ID does not authenticate a scooter model.",
        ].join("\n"),
      );
      notificationSent = true;
    } catch (error) {
      console.error("License approval Gmail notification failed:", error);
      notificationError = "License approved, but the user email could not be sent. Copy the code below and deliver it securely.";
    }
    return { status: "approved", licenseCode, expiresAt: parsedExpiration.toISOString(), notificationSent, notificationError };
  }

  if (action === "admin-revoke") {
    const licenseId = requiredString(body.licenseId, "license ID", 36);
    const { error } = await adminClient.rpc("zt3_revoke_license", { p_license_id: licenseId });
    if (error) throw new Error(error.message || "Could not revoke the license.");
    return { status: "revoked" };
  }

  throw new Error("Unknown administrator action.");
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin");
  if (request.method === "OPTIONS") {
    if (origin && !allowedOrigins.has(origin)) return jsonResponse({ error: "Origin is not allowed." }, 403, origin);
    return new Response("ok", { headers: corsHeaders(origin) });
  }
  if (request.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405, origin);

  try {
    if (origin && !allowedOrigins.has(origin)) {
      return jsonResponse({ error: "Origin is not allowed." }, 403, origin);
    }

    const user = await authenticate(request);
    const body = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return jsonResponse({ error: "Invalid request body." }, 400);
    }
    const action = requiredString(body.action, "action", 32);
    const result = action.startsWith("admin-")
      ? await handleAdminAction(action, body, user)
      : await handleUserAction(action, body, user);
    return jsonResponse(result, 200, origin);
  } catch (error) {
    console.error("License API request failed:", error);
    const message = error instanceof Error ? error.message : "Unexpected license service error.";
    const status = message.includes("Administrator access required") ? 403
      : message.includes("Sign in") || message.includes("session is invalid") ? 401
      : 400;
    return jsonResponse({ error: message }, status, origin);
  }
});
