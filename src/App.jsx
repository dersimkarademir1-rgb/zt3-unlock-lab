import React, { useEffect, useState } from "react";
import {
  connectToZt3Candidate,
  getBluetoothErrorMessage,
  getBluetoothSupport,
} from "./bluetooth/zt3Connection.js";
import { callLicenseApi, supabase, supabaseConfigured } from "./lib/supabase.js";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bluetooth,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Cpu,
  Gauge,
  Home,
  Info,
  Lightbulb,
  LockKeyhole,
  Menu,
  FileUp,
  Search,
  Settings2,
  Shield,
  ShieldAlert,
  Sparkles,
  UserRound,
  X,
  Zap,
} from "lucide-react";

const KNOWN_FIRMWARE = {
  VCU: "1.5.9",
  MCU: "1.6.0",
};

const DEFAULT_COMPATIBILITY = {
  vcu: "restricted",
  mcu: "restricted",
};

const STATUS_OPTIONS = [
  { value: "supported", label: "Supported" },
  { value: "restricted", label: "Restricted" },
  { value: "unavailable", label: "Unavailable" },
];

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "checker", label: "Firmware checker", icon: Search },
  { id: "lights", label: "Light controls", icon: Lightbulb },
  { id: "firmware-manager", label: "Firmware manager", icon: FileUp },
  { id: "live-settings", label: "Live settings", icon: LockKeyhole },
  { id: "diagnostics", label: "Diagnostics", icon: Activity },
];

const MORE_ITEMS = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "licenses", label: "License access", icon: Shield },
  { id: "admin-dashboard", label: "License admin", icon: Settings2 },
  { id: "admin", label: "Admin settings", icon: Settings2 },
];

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function StatusPill({ status, children }) {
  return (
    <span className={`status-pill status-${status}`}>
      <span className="status-dot" />
      {children || status}
    </span>
  );
}

function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function App() {
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [riskAcknowledged, setRiskAcknowledged] = useState(false);
  const [lawResponsibilityAcknowledged, setLawResponsibilityAcknowledged] = useState(false);
  const [activePage, setActivePage] = useState("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [firmware, setFirmware] = useState({ vcu: "", mcu: "" });
  const [checked, setChecked] = useState(false);
  const [bluetoothState, setBluetoothState] = useState("idle");
  const [bluetoothMessage, setBluetoothMessage] = useState("");
  const [bluetoothDevice, setBluetoothDevice] = useState(null);
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [accountRole, setAccountRole] = useState(null);
  const [serverLicense, setServerLicense] = useState(null);
  const [licenseCheckState, setLicenseCheckState] = useState("idle");
  const [licenseCheckError, setLicenseCheckError] = useState("");
  const [requestFormOpen, setRequestFormOpen] = useState(false);
  const [authIntent, setAuthIntent] = useState("signin");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [requestBusy, setRequestBusy] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestError, setRequestError] = useState("");
  const [requestRows, setRequestRows] = useState([]);
  const [adminRequests, setAdminRequests] = useState([]);
  const [adminLicenses, setAdminLicenses] = useState([]);
  const [adminSearch, setAdminSearch] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminBusyId, setAdminBusyId] = useState("");
  const [adminRefreshing, setAdminRefreshing] = useState(false);
  const [adminResult, setAdminResult] = useState("");
  const bluetoothSupport = getBluetoothSupport();
  const [profile, setProfile] = useState(() => readStorage("zt3-profile", { name: "" }));
  const [profileDraft, setProfileDraft] = useState(profile.name);
  const [savedProfile, setSavedProfile] = useState(false);
  const [compatibility, setCompatibility] = useState(() =>
    readStorage("zt3-compatibility", DEFAULT_COMPATIBILITY),
  );
  const [savedCompatibility, setSavedCompatibility] = useState(false);
  const bluetoothAvailable = bluetoothSupport.supported;

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return undefined;
    }

    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAuthMessage(error.message);
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAccountRole(null);
      setServerLicense(null);
      setLicenseCheckState("idle");
      setRequestRows([]);
      setAuthMessage("");
    });
    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!bluetoothDevice) return undefined;
    const onDisconnected = () => {
      setBluetoothState("idle");
      setBluetoothMessage("Scooter disconnected.");
      setBluetoothDevice(null);
      setServerLicense(null);
      setLicenseCheckState("idle");
    };
    bluetoothDevice.addEventListener("gattserverdisconnected", onDisconnected);
    return () =>
      bluetoothDevice.removeEventListener("gattserverdisconnected", onDisconnected);
  }, [bluetoothDevice]);

  useEffect(() => {
    if (!session?.user) {
      setAccountRole(null);
      setRequestRows([]);
      return undefined;
    }

    let active = true;
    callLicenseApi("account-status")
      .then(async (account) => {
        if (!active) return;
        setAccountRole(account.isAdmin ? "admin" : "user");
        const status = await callLicenseApi("status", {
          deviceId: bluetoothDevice?.gatt?.connected ? bluetoothDevice.id : "",
        });
        if (active) setRequestRows(status.requests || []);
      })
      .catch((error) => {
        if (active) {
          setAccountRole("user");
          setAuthMessage(error.message);
        }
      });
    return () => {
      active = false;
    };
  }, [session, bluetoothDevice]);

  useEffect(() => {
    if (!session?.user || bluetoothState !== "connected" || !bluetoothDevice?.gatt?.connected) {
      setServerLicense(null);
      setLicenseCheckState("idle");
      return undefined;
    }

    let active = true;
    let checking = false;
    const verifyLicense = async () => {
      if (checking) return;
      checking = true;
      setLicenseCheckState("checking");
      setServerLicense(null);
      setLicenseCheckError("");
      try {
        const result = await callLicenseApi("check-license", { deviceId: bluetoothDevice.id });
        if (!active) return;
        setServerLicense(result.authorized ? result.license : null);
        setLicenseCheckState(result.authorized ? "authorized" : "locked");
      } catch (error) {
        if (!active) return;
        setServerLicense(null);
        setLicenseCheckState("error");
        setLicenseCheckError(error.message);
      } finally {
        checking = false;
      }
    };
    void verifyLicense();
    const refreshInterval = window.setInterval(verifyLicense, 30_000);
    window.addEventListener("focus", verifyLicense);
    return () => {
      active = false;
      window.clearInterval(refreshInterval);
      window.removeEventListener("focus", verifyLicense);
    };
  }, [session, bluetoothState, bluetoothDevice, activePage]);

  useEffect(() => {
    if (activePage !== "admin-dashboard" || accountRole !== "admin") return undefined;
    let active = true;
    setAdminRefreshing(true);
    setAdminError("");
    callLicenseApi("admin-list")
      .then((result) => {
        if (!active) return;
        setAdminRequests(result.requests || []);
        setAdminLicenses(result.licenses || []);
      })
      .catch((error) => {
        if (active) setAdminError(error.message);
      })
      .finally(() => {
        if (active) setAdminRefreshing(false);
      });
    return () => {
      active = false;
    };
  }, [activePage, accountRole]);

  const vcuStatus = getFirmwareStatus(firmware.vcu, "vcu", compatibility);
  const mcuStatus = getFirmwareStatus(firmware.mcu, "mcu", compatibility);
  const checkerHasResult = checked && firmware.vcu.trim() && firmware.mcu.trim();
  const currentPageLabel = [...NAV_ITEMS, ...MORE_ITEMS].find(
    (item) => item.id === activePage,
  )?.label;

  async function submitAuth(event) {
    event.preventDefault();
    if (!supabase) {
      setAuthMessage("License services are not configured.");
      return;
    }
    setAuthBusy(true);
    setAuthMessage("");
    try {
      const email = authEmail.trim();
      const result = authIntent === "signup"
        ? await supabase.auth.signUp({ email, password: authPassword })
        : await supabase.auth.signInWithPassword({ email, password: authPassword });
      if (result.error) throw result.error;
      if (authIntent === "signup" && !result.data.session) {
        setAuthMessage("Account created. Check your email to confirm the address, then sign in.");
      } else {
        setAuthMessage(authIntent === "signup" ? "Account created and signed in." : "Signed in.");
      }
    } catch (error) {
      setAuthMessage(error.message || "Authentication failed.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setAuthMessage(error.message);
    else {
      setSession(null);
      setActivePage("overview");
    }
  }

  async function submitLicenseRequest(event) {
    event.preventDefault();
    if (!bluetoothDevice?.gatt?.connected || bluetoothState !== "connected") {
      setRequestError("Connect the scooter again before submitting a request.");
      return;
    }
    setRequestBusy(true);
    setRequestError("");
    setRequestMessage("");
    try {
      const result = await callLicenseApi("request", {
        deviceId: bluetoothDevice.id,
        deviceName: bluetoothDevice.name || "",
      });
      setRequestRows((rows) => [result.request, ...rows]);
      setRequestMessage(
        `Your license request has been submitted. Please wait for administrator approval. Request ID: ${result.request.id}.${result.notificationError ? ` ${result.notificationError}` : ""}`,
      );
      setRequestFormOpen(false);
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setRequestBusy(false);
    }
  }

  async function reviewLicenseRequest(requestId, decision, expiresAt) {
    setAdminBusyId(requestId);
    setAdminError("");
    setAdminResult("");
    try {
      const result = await callLicenseApi("admin-review", { requestId, decision, expiresAt });
      if (decision === "approve") {
        setAdminResult(
          `Approved. License code: ${result.licenseCode}${result.notificationError ? ` — ${result.notificationError}` : " — approval email sent."}`,
        );
      } else {
        setAdminResult("Request rejected.");
      }
      const refreshed = await callLicenseApi("admin-list");
      setAdminRequests(refreshed.requests || []);
      setAdminLicenses(refreshed.licenses || []);
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setAdminBusyId("");
    }
  }

  async function refreshAdminList() {
    setAdminRefreshing(true);
    setAdminError("");
    try {
      const refreshed = await callLicenseApi("admin-list");
      setAdminRequests(refreshed.requests || []);
      setAdminLicenses(refreshed.licenses || []);
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setAdminRefreshing(false);
    }
  }

  async function revokeLicense(licenseId) {
    setAdminBusyId(licenseId);
    setAdminError("");
    setAdminResult("");
    try {
      await callLicenseApi("admin-revoke", { licenseId });
      setAdminResult("License revoked. Subsequent server validation will deny access.");
      const refreshed = await callLicenseApi("admin-list");
      setAdminRequests(refreshed.requests || []);
      setAdminLicenses(refreshed.licenses || []);
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setAdminBusyId("");
    }
  }

  async function connectBluetooth() {
    if (!bluetoothAvailable) {
      setBluetoothState("unsupported");
      setBluetoothMessage(bluetoothSupport.message);
      return;
    }

    setBluetoothState("connecting");
    setBluetoothMessage("");
    try {
      const device = await connectToZt3Candidate();
      setBluetoothDevice(device);
      setBluetoothState("connected");
      setBluetoothMessage(
        `${device.name || "Selected device"} is connected. The advertised name is not independent model verification; no scooter data has been read.`,
      );
    } catch (error) {
      if (error?.name === "NotFoundError") {
        setBluetoothState("idle");
        setBluetoothMessage(getBluetoothErrorMessage(error));
      } else {
        setBluetoothState("error");
        setBluetoothMessage(getBluetoothErrorMessage(error));
      }
    }
  }

  function disconnectBluetooth() {
    if (bluetoothDevice?.gatt?.connected) {
      bluetoothDevice.gatt.disconnect();
    } else {
      setBluetoothState("idle");
      setBluetoothDevice(null);
    }
  }

  function runCheck(event) {
    event.preventDefault();
    setChecked(true);
  }

  function saveProfile(event) {
    event.preventDefault();
    const nextProfile = { name: profileDraft.trim() };
    localStorage.setItem("zt3-profile", JSON.stringify(nextProfile));
    setProfile(nextProfile);
    setSavedProfile(true);
    window.setTimeout(() => setSavedProfile(false), 2400);
  }

  function saveCompatibility(event) {
    event.preventDefault();
    localStorage.setItem("zt3-compatibility", JSON.stringify(compatibility));
    setSavedCompatibility(true);
    window.setTimeout(() => setSavedCompatibility(false), 2400);
  }

  function navigate(page) {
    setActivePage(page);
    setMobileNavOpen(false);
  }

  if (!disclaimerAccepted) {
    return (
      <DisclaimerScreen
        riskAcknowledged={riskAcknowledged}
        lawResponsibilityAcknowledged={lawResponsibilityAcknowledged}
        setRiskAcknowledged={setRiskAcknowledged}
        setLawResponsibilityAcknowledged={setLawResponsibilityAcknowledged}
        onEnter={() => setDisclaimerAccepted(true)}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <a className="brand" href="#" onClick={() => navigate("overview")}>
          <div className="brand-mark"><Zap size={19} fill="currentColor" /></div>
          <div className="brand-copy">
            <span>ZT3 <b>UNLOCK LAB</b></span>
            <small>NINEBOT ZT3 PRO</small>
          </div>
        </a>
        <div className="nav-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavButton
              key={item.id}
              item={item}
              active={activePage === item.id}
              onClick={() => navigate(item.id)}
            />
          ))}
        </nav>
        <div className="nav-label nav-label-more">YOUR SPACE</div>
        <nav className="primary-nav" aria-label="Account navigation">
          {MORE_ITEMS.map((item) => (
            <NavButton
              key={item.id}
              item={item}
              active={activePage === item.id}
              onClick={() => navigate(item.id)}
            />
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="note-icon"><Shield size={15} /></div>
            <div><b>Know before you modify</b><span>Honest compatibility. No unlock claims.</span></div>
          </div>
          <div className="sidebar-foot">
            <span className="online-indicator" /> Community resource <span className="foot-sep">·</span> Free
          </div>
        </div>
      </aside>

      {mobileNavOpen && (
        <button
          className="nav-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <span className="breadcrumb">ZT3 Pro <span>/</span> {currentPageLabel}</span>
          </div>
          <div className="topbar-right">
            <span className="free-chip"><Sparkles size={13} /> Always free</span>
            <button className="profile-chip" onClick={() => navigate("profile")}>
              <span className="avatar">{session?.user?.email ? session.user.email[0].toUpperCase() : profile.name ? profile.name[0].toUpperCase() : "R"}</span>
              <span className="profile-chip-name">{session?.user?.email || profile.name || "Rider"}</span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>

        <div className="page-content" key={activePage}>
          {activePage === "overview" && (
            <Overview
              profile={profile}
              compatibility={compatibility}
              bluetoothAvailable={bluetoothAvailable}
              bluetoothSupport={bluetoothSupport}
              bluetoothState={bluetoothState}
              bluetoothMessage={bluetoothMessage}
              connectBluetooth={connectBluetooth}
              disconnectBluetooth={disconnectBluetooth}
              navigate={navigate}
            />
          )}
          {activePage === "checker" && (
            <Checker
              firmware={firmware}
              setFirmware={setFirmware}
              runCheck={runCheck}
              checkerHasResult={checkerHasResult}
              vcuStatus={vcuStatus}
              mcuStatus={mcuStatus}
              compatibility={compatibility}
            />
          )}
          {activePage === "lights" && (
            <LightControls bluetoothState={bluetoothState} bluetoothDevice={bluetoothDevice} />
          )}
          {activePage === "firmware-manager" && (
            <FirmwareManager bluetoothState={bluetoothState} bluetoothDevice={bluetoothDevice} />
          )}
          {activePage === "diagnostics" && (
            <Diagnostics
              bluetoothAvailable={bluetoothAvailable}
              bluetoothState={bluetoothState}
              bluetoothMessage={bluetoothMessage}
              connectBluetooth={connectBluetooth}
              disconnectBluetooth={disconnectBluetooth}
              bluetoothDevice={bluetoothDevice}
            />
          )}
          {activePage === "live-settings" && (
            <LiveSettings
              bluetoothAvailable={bluetoothAvailable}
              bluetoothState={bluetoothState}
              bluetoothMessage={bluetoothMessage}
              bluetoothDevice={bluetoothDevice}
              connectBluetooth={connectBluetooth}
              disconnectBluetooth={disconnectBluetooth}
              session={session}
              authReady={authReady}
              license={serverLicense}
              licenseCheckState={licenseCheckState}
              licenseCheckError={licenseCheckError}
              onRequestLicense={() => {
                setRequestFormOpen(true);
                setActivePage("licenses");
              }}
            />
          )}
          {activePage === "licenses" && (
            <LicenseAccessPage
              supabaseConfigured={supabaseConfigured}
              session={session}
              authReady={authReady}
              authIntent={authIntent}
              setAuthIntent={setAuthIntent}
              authEmail={authEmail}
              setAuthEmail={setAuthEmail}
              authPassword={authPassword}
              setAuthPassword={setAuthPassword}
              authBusy={authBusy}
              authMessage={authMessage}
              submitAuth={submitAuth}
              signOut={signOut}
              bluetoothAvailable={bluetoothAvailable}
              bluetoothState={bluetoothState}
              bluetoothDevice={bluetoothDevice}
              connectBluetooth={connectBluetooth}
              requestFormOpen={requestFormOpen}
              setRequestFormOpen={setRequestFormOpen}
              submitLicenseRequest={submitLicenseRequest}
              requestBusy={requestBusy}
              requestMessage={requestMessage}
              requestError={requestError}
              requests={requestRows}
            />
          )}
          {activePage === "admin-dashboard" && (
            <LicenseAdminPage
              supabaseConfigured={supabaseConfigured}
              session={session}
              authReady={authReady}
              accountRole={accountRole}
              authIntent={authIntent}
              setAuthIntent={setAuthIntent}
              authEmail={authEmail}
              setAuthEmail={setAuthEmail}
              authPassword={authPassword}
              setAuthPassword={setAuthPassword}
              authBusy={authBusy}
              authMessage={authMessage}
              submitAuth={submitAuth}
              signOut={signOut}
              requests={adminRequests}
              licenses={adminLicenses}
              search={adminSearch}
              setSearch={setAdminSearch}
              error={adminError}
              result={adminResult}
              busyId={adminBusyId}
              refreshing={adminRefreshing}
              reviewRequest={reviewLicenseRequest}
              revokeLicense={revokeLicense}
              refresh={refreshAdminList}
            />
          )}
          {activePage === "profile" && (
            <ProfilePage
              profileDraft={profileDraft}
              setProfileDraft={setProfileDraft}
              saveProfile={saveProfile}
              savedProfile={savedProfile}
            />
          )}
          {activePage === "admin" && (
            <AdminPage
              compatibility={compatibility}
              setCompatibility={setCompatibility}
              saveCompatibility={saveCompatibility}
              savedCompatibility={savedCompatibility}
            />
          )}
        </div>
      </main>
    </div>
  );
}

function DisclaimerScreen({
  riskAcknowledged,
  lawResponsibilityAcknowledged,
  setRiskAcknowledged,
  setLawResponsibilityAcknowledged,
  onEnter,
}) {
  const canEnter = riskAcknowledged && lawResponsibilityAcknowledged;

  return (
    <main className="disclaimer-screen">
      <section className="disclaimer-card" aria-labelledby="disclaimer-title">
        <header className="disclaimer-header">
          <div className="disclaimer-brand">
            <div className="brand-mark disclaimer-mark"><Zap size={20} fill="currentColor" /></div>
            <div className="brand-copy">
              <span>ZT3 <b>UNLOCK LAB</b></span>
              <small>NINEBOT ZT3 PRO</small>
            </div>
          </div>
          <div className="disclaimer-warning-badge">
            <AlertTriangle size={14} />
            REQUIRED CONFIRMATION
          </div>
        </header>

        <div className="disclaimer-heading">
          <div className="warning-icon"><AlertTriangle size={24} /></div>
          <div>
            <span>WARNING – READ BEFORE CONTINUING</span>
            <h1 id="disclaimer-title">You accept full responsibility.</h1>
          </div>
        </div>

        <p className="disclaimer-intro">
          Welcome to ZT3 Unlock Lab. By entering this website, you acknowledge and understand the following:
        </p>

        <ul className="warning-list">
          <li>Any modifications to your electric scooter are performed entirely at your own risk.</li>
          <li>Unauthorized firmware modifications may damage the scooter, battery, motor, controller or other electronic components.</li>
          <li>Modifications that change the vehicle’s approved specifications may invalidate its German road-use approval (ABE).</li>
          <li>Using a modified scooter on public roads may be illegal and may result in fines, insurance problems or other legal consequences.</li>
          <li>Modified scooters should only be operated in legally permitted environments, such as private property with the owner’s permission.</li>
          <li>Always follow applicable local laws and safety regulations.</li>
          <li>ZT3 Unlock Lab is an independent project and is not affiliated with Segway or Ninebot.</li>
          <li>The website developer is not responsible for damage caused by unauthorized modifications or improper use.</li>
        </ul>

        <div className="confirmation-section">
          <div className="confirmation-title">
            <Shield size={16} />
            <span>CONFIRMATION REQUIRED</span>
          </div>

          <label className="confirmation-checkbox">
            <input
              type="checkbox"
              checked={riskAcknowledged}
              onChange={(event) => setRiskAcknowledged(event.target.checked)}
            />
            <span className="custom-checkbox" aria-hidden="true"><Check size={13} /></span>
            <span>I have read and understood all warnings and risks.</span>
          </label>

          <label className="confirmation-checkbox">
            <input
              type="checkbox"
              checked={lawResponsibilityAcknowledged}
              onChange={(event) => setLawResponsibilityAcknowledged(event.target.checked)}
            />
            <span className="custom-checkbox" aria-hidden="true"><Check size={13} /></span>
            <span>I confirm that I am responsible for ensuring that any modifications and use of my scooter comply with applicable laws.</span>
          </label>
        </div>

        <button
          type="button"
          className="disclaimer-enter-button"
          disabled={!canEnter}
          onClick={onEnter}
        >
          I UNDERSTAND – ENTER ZT3 UNLOCK LAB
          <ArrowRight size={18} />
        </button>
      </section>
    </main>
  );
}

function AuthPanel({
  supabaseConfigured: isConfigured,
  session,
  authReady,
  authIntent,
  setAuthIntent,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authBusy,
  authMessage,
  submitAuth,
  signOut,
}) {
  if (!isConfigured) {
    return (
      <div className="backend-unavailable">
        <AlertTriangle size={18} />
        <div>
          <b>License backend is not configured.</b>
          <span>Set the public Supabase URL and anon key in the GitHub Pages build environment. Server secrets stay in Supabase Functions.</span>
        </div>
      </div>
    );
  }
  if (!authReady) return <div className="panel auth-panel"><p>Checking sign-in status…</p></div>;
  if (session?.user) {
    return (
      <div className="panel signed-in-panel">
        <span className="signed-in-icon"><CheckCircle2 size={17} /></span>
        <div><b>Signed in</b><span>{session.user.email}</span></div>
        <button type="button" className="button-quiet" onClick={signOut}>Sign out</button>
      </div>
    );
  }
  return (
    <form className="panel auth-panel" onSubmit={submitAuth}>
      <div className="eyebrow">SECURE ACCOUNT</div>
      <h2>{authIntent === "signup" ? "Create your rider account" : "Sign in to continue"}</h2>
      <p>License requests require an authenticated account and confirmed email address.</p>
      <label className="field-label" htmlFor="license-email">Email address</label>
      <input id="license-email" className="text-input" type="email" autoComplete="email" required value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} />
      <label className="field-label auth-password-label" htmlFor="license-password">Password</label>
      <input id="license-password" className="text-input" type="password" autoComplete={authIntent === "signup" ? "new-password" : "current-password"} minLength={8} required value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} />
      {authMessage && <div className="connection-message" role="status">{authMessage}</div>}
      <button className="button-primary auth-submit" disabled={authBusy} type="submit">{authBusy ? "Please wait…" : authIntent === "signup" ? "Create account" : "Sign in"}</button>
      <button className="auth-switch" type="button" onClick={() => { setAuthIntent(authIntent === "signup" ? "signin" : "signup"); }}>
        {authIntent === "signup" ? "Already registered? Sign in" : "New rider? Create an account"}
      </button>
    </form>
  );
}

function LiveSettings({
  bluetoothAvailable,
  bluetoothState,
  bluetoothMessage,
  bluetoothDevice,
  connectBluetooth,
  disconnectBluetooth,
  session,
  authReady,
  license,
  licenseCheckState,
  licenseCheckError,
  onRequestLicense,
}) {
  const isConnected = bluetoothState === "connected" && Boolean(bluetoothDevice?.gatt?.connected);

  if (!isConnected) {
    return (
      <>
        <SectionTitle eyebrow="AUTHORIZATION REQUIRED" title="Live settings" description="Connect the scooter before license status can be checked." />
        <section className="panel connect-required-panel">
          <div className="live-lock-icon"><Bluetooth size={22} /></div>
          <div>
            <h2>Connect your scooter first</h2>
            <p>{bluetoothAvailable ? "Establish a Bluetooth connection to a device advertising a ZT3 name. Device model and identity are not authenticated by this browser connection." : "This browser does not expose Web Bluetooth. Try Bluefy on iPhone if the installed version supports Web Bluetooth."}</p>
            {bluetoothMessage && <div className="connection-message message-error" role="status">{bluetoothMessage}</div>}
            <button type="button" className="button-primary" disabled={!bluetoothAvailable || bluetoothState === "connecting"} onClick={connectBluetooth}>
              <Bluetooth size={15} /> {bluetoothState === "connecting" ? "Waiting for device…" : "Connect scooter"}
            </button>
          </div>
        </section>
      </>
    );
  }

  if (licenseCheckState === "checking" || (session && !authReady)) {
    return (
      <>
        <SectionTitle eyebrow="SERVER AUTHORIZATION" title="Live settings" description="Checking the current device binding with the license server." />
        <section className="panel license-checking-panel"><span className="license-spinner" /><b>Validating license…</b><span>Protected settings stay locked until the server confirms access.</span></section>
      </>
    );
  }

  if (licenseCheckState === "authorized" && license) {
    return (
      <>
        <SectionTitle eyebrow="AUTHORIZED DEVICE" title="Live settings" description="Your current server-validated license is active for this browser device." action={<StatusPill status="supported">Authorized</StatusPill>} />
        <section className="panel authorized-dashboard">
          <div className="authorized-header"><div className="live-lock-icon live-authorized"><CheckCircle2 size={22} /></div><div><div className="eyebrow">SERVER VALIDATED</div><h2>License active</h2><p>Expires {new Date(license.expires_at).toLocaleString()}</p></div></div>
          <div className="protected-data-grid">
            <ProtectedData label="VCU information" value="Not available" detail="No verified ZT3 Pro read characteristic configured." />
            <ProtectedData label="MCU information" value="Not available" detail="Displayed separately; no value has been read." />
            <ProtectedData label="Battery / voltage" value="Not available" detail="No live telemetry protocol is configured." />
            <ProtectedData label="Temperature / diagnostics" value="Not available" detail="No diagnostic data has been read." />
          </div>
          <div className="safety-note"><Info size={16} /><div><b>Authorization does not imply a supported scooter control.</b><span>Lights, firmware writes, and manufacturer configuration remain unavailable without verified protocols and confirmation from the scooter.</span></div></div>
        </section>
      </>
    );
  }

  return (
    <>
      <SectionTitle eyebrow="LICENSED SETTINGS" title="Live settings" description="Device connection is active. Protected settings require server approval." />
      <div className="snow-scene" aria-hidden="true">
        {Array.from({ length: 42 }, (_, index) => <i key={index} style={{ "--snow-left": `${(index * 37) % 100}%`, "--snow-delay": `${-((index * 13) % 19)}s`, "--snow-duration": `${12 + ((index * 7) % 13)}s`, "--snow-size": `${2 + ((index * 11) % 4)}px` }} />)}
      </div>
      <section className="premium-lock-panel">
        <div className="premium-glass-card">
          <span className="premium-lock-icon"><LockKeyhole size={22} /></span>
          <div className="eyebrow">ZT3 PRO · DEVICE CONNECTED</div>
          <h2>Premium Access Required</h2>
          <p>Live Settings remain locked until an administrator approves a license for your account and connected browser device.</p>
          <div className="premium-device-row"><Bluetooth size={14} /><span>{bluetoothDevice.name || "Unnamed Bluetooth device"}</span><StatusPill status="supported">Connected</StatusPill></div>
          {!authReady && <small className="license-auth-hint">Checking sign-in status…</small>}
          {authReady && !session && <small className="license-auth-hint">Sign in or create an account to submit a request.</small>}
          {licenseCheckState === "error" && <div className="connection-message message-error" role="alert">{licenseCheckError}</div>}
          <button type="button" className="button-primary premium-request-button" onClick={onRequestLicense}>
            Request License <ArrowRight size={16} />
          </button>
          <span className="premium-security-note"><Shield size={13} /> Approval and license validation are performed server-side.</span>
        </div>
      </section>
    </>
  );
}

function ProtectedData({ label, value, detail }) {
  return <article className="protected-data-card"><span>{label}</span><b>{value}</b><small>{detail}</small></article>;
}

function LicenseAccessPage({
  supabaseConfigured: isConfigured,
  session,
  authReady,
  authIntent,
  setAuthIntent,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authBusy,
  authMessage,
  submitAuth,
  signOut,
  bluetoothAvailable,
  bluetoothState,
  bluetoothDevice,
  connectBluetooth,
  requestFormOpen,
  setRequestFormOpen,
  submitLicenseRequest,
  requestBusy,
  requestMessage,
  requestError,
  requests,
}) {
  const connected = bluetoothState === "connected" && Boolean(bluetoothDevice?.gatt?.connected);
  return (
    <>
      <SectionTitle eyebrow="ACCOUNT & AUTHORIZATION" title="License access" description="Request and track server-managed authorization for a connected scooter browser device." />
      {!isConfigured && <AuthPanel supabaseConfigured={isConfigured} />}
      {isConfigured && !session && (
        <AuthPanel
          supabaseConfigured={isConfigured} session={session} authReady={authReady}
          authIntent={authIntent} setAuthIntent={setAuthIntent} authEmail={authEmail}
          setAuthEmail={setAuthEmail} authPassword={authPassword} setAuthPassword={setAuthPassword}
          authBusy={authBusy} authMessage={authMessage} submitAuth={submitAuth} signOut={signOut}
        />
      )}
      {session && (
        <>
          <AuthPanel
            supabaseConfigured={isConfigured} session={session} authReady={authReady}
            authIntent={authIntent} setAuthIntent={setAuthIntent} authEmail={authEmail}
            setAuthEmail={setAuthEmail} authPassword={authPassword} setAuthPassword={setAuthPassword}
            authBusy={authBusy} authMessage={authMessage} submitAuth={submitAuth} signOut={signOut}
          />
          <section className="panel license-request-panel">
            <div className="panel-heading"><div><div className="eyebrow">DEVICE-BOUND ACCESS</div><h2>License request</h2></div><StatusPill status={connected ? "supported" : "unavailable"}>{connected ? "Scooter connected" : "Connection required"}</StatusPill></div>
            {!connected && (
              <>
                <div className="connection-message message-error">{bluetoothAvailable ? "Connect a scooter before requesting a license." : "Bluetooth is not supported in this browser. Use a supported Web Bluetooth browser, such as a compatible Bluefy version on iPhone."}</div>
                <button className="button-secondary" type="button" disabled={!bluetoothAvailable || bluetoothState === "connecting"} onClick={connectBluetooth}>
                  <Bluetooth size={15} /> {bluetoothState === "connecting" ? "Waiting for device…" : "Connect scooter"}
                </button>
              </>
            )}
            {connected && (
              <>
                <div className="request-device-summary">
                  <div><span>Reported model</span><b>Ninebot ZT3 Pro (name-based claim)</b></div>
                  <div><span>Bluetooth device name</span><b>{bluetoothDevice.name || "Unavailable"}</b></div>
                  <div><span>Request email</span><b>{session.user.email}</b></div>
                  <small>Model and device name are reported by the browser and are not authenticated scooter identifiers.</small>
                </div>
                {!requestFormOpen && <button className="button-primary" type="button" onClick={() => setRequestFormOpen(true)}>Request License <ArrowRight size={15} /></button>}
                {requestFormOpen && (
                  <form className="request-confirm-form" onSubmit={submitLicenseRequest}>
                    <p>Submit a request using this verified account email and current Bluetooth device binding?</p>
                    <div className="request-actions">
                      <button type="button" className="button-quiet" onClick={() => setRequestFormOpen(false)}>Cancel</button>
                      <button className="button-primary" type="submit" disabled={requestBusy}>{requestBusy ? "Submitting…" : "Submit request"}</button>
                    </div>
                  </form>
                )}
              </>
            )}
            {requestError && <div className="connection-message message-error" role="alert">{requestError}</div>}
            {requestMessage && <div className="request-success" role="status"><CheckCircle2 size={17} />{requestMessage}</div>}
          </section>
          <section className="panel request-history-panel">
            <div className="eyebrow">PRIVATE TO YOUR ACCOUNT</div><h2>Request history</h2>
            {requests.length ? requests.map((request) => (
              <div className="request-history-row" key={request.id}>
                <span><b>{request.id}</b><small>{new Date(request.created_at).toLocaleString()}</small></span>
                <StatusPill status={request.status === "approved" ? "supported" : request.status === "rejected" ? "unavailable" : "restricted"}>{request.status}</StatusPill>
              </div>
            )) : <p className="empty-state">No license requests are associated with this account yet.</p>}
          </section>
        </>
      )}
    </>
  );
}

function LicenseAdminPage({
  supabaseConfigured: isConfigured,
  session,
  authReady,
  accountRole,
  authIntent,
  setAuthIntent,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authBusy,
  authMessage,
  submitAuth,
  signOut,
  requests,
  licenses,
  search,
  setSearch,
  error,
  result,
  busyId,
  refreshing,
  reviewRequest,
  revokeLicense,
  refresh,
}) {
  const filter = search.trim().toLowerCase();
  const visibleRequests = requests.filter((request) =>
    [request.id, request.email, request.bluetooth_device_name].some((value) => value?.toLowerCase().includes(filter)),
  );
  const activeLicenses = licenses.filter((license) => !license.revoked_at && new Date(license.expires_at) > new Date());

  return (
    <>
      <SectionTitle eyebrow="RESTRICTED ADMIN AREA" title="License administration" description="Only accounts explicitly enrolled as administrators in Supabase can review or change licenses." />
      {!session ? (
        <AuthPanel
          supabaseConfigured={isConfigured} session={session} authReady={authReady}
          authIntent={authIntent} setAuthIntent={setAuthIntent} authEmail={authEmail}
          setAuthEmail={setAuthEmail} authPassword={authPassword} setAuthPassword={setAuthPassword}
          authBusy={authBusy} authMessage={authMessage} submitAuth={submitAuth} signOut={signOut}
        />
      ) : accountRole === null ? (
        <section className="panel license-checking-panel"><span className="license-spinner" /><b>Checking administrator permissions…</b></section>
      ) : accountRole !== "admin" ? (
        <div className="backend-unavailable"><LockKeyhole size={18} /><div><b>Administrator access required.</b><span>This account has no administrator permission in the server-side allowlist.</span></div><button className="button-quiet" onClick={signOut}>Sign out</button></div>
      ) : (
        <>
          <AuthPanel
            supabaseConfigured={isConfigured} session={session} authReady={authReady}
            authIntent={authIntent} setAuthIntent={setAuthIntent} authEmail={authEmail}
            setAuthEmail={setAuthEmail} authPassword={authPassword} setAuthPassword={setAuthPassword}
            authBusy={authBusy} authMessage={authMessage} submitAuth={submitAuth} signOut={signOut}
          />
          {error && <div className="connection-message message-error" role="alert">{error}</div>}
          {result && <div className="request-success" role="status"><CheckCircle2 size={17} />{result}</div>}
          <section className="panel admin-license-panel">
            <div className="panel-heading"><div><div className="eyebrow">REQUEST QUEUE</div><h2>License requests</h2></div><div className="admin-queue-tools"><span className="local-tag">{requests.length} TOTAL</span><button className="button-quiet" type="button" disabled={refreshing} onClick={refresh}>{refreshing ? "Refreshing…" : "Refresh"}</button></div></div>
            <label className="admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search request ID, email, or device name" /></label>
            {visibleRequests.length ? visibleRequests.map((request) => (
              <AdminRequestRow key={request.id} request={request} busy={busyId === request.id} reviewRequest={reviewRequest} />
            )) : <p className="empty-state">No matching license requests.</p>}
          </section>
          <section className="panel admin-license-panel">
            <div className="panel-heading"><div><div className="eyebrow">SERVER AUTHORIZATION</div><h2>Active licenses</h2></div><span className="local-tag">{activeLicenses.length} ACTIVE</span></div>
            {activeLicenses.length ? activeLicenses.map((license) => (
              <div className="admin-license-row" key={license.id}>
                <div className="admin-license-identity"><b>{license.zt3_license_requests?.email || license.user_id}</b><small>{license.zt3_license_requests?.claimed_model || "Scooter model unavailable"}</small><small>Device: {license.zt3_license_requests?.bluetooth_device_name || license.bluetooth_device_id}</small><small>Expires {new Date(license.expires_at).toLocaleString()}</small></div>
                <button className="button-quiet revoke-button" disabled={busyId === license.id} onClick={() => revokeLicense(license.id)}>{busyId === license.id ? "Revoking…" : "Revoke"}</button>
              </div>
            )) : <p className="empty-state">No active licenses.</p>}
          </section>
        </>
      )}
    </>
  );
}

function AdminRequestRow({ request, busy, reviewRequest }) {
  const [expiry, setExpiry] = useState(() => {
    const date = new Date();
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString().slice(0, 10);
  });
  return (
    <article className="admin-request-row">
      <div className="admin-request-top">
        <div><b>{request.id}</b><StatusPill status={request.status === "approved" ? "supported" : request.status === "rejected" ? "unavailable" : "restricted"}>{request.status}</StatusPill></div>
        <small>{new Date(request.created_at).toLocaleString()}</small>
      </div>
      <div className="admin-request-details">
        <span><small>Email</small><b>{request.email}</b></span>
        <span><small>Claimed model</small><b>{request.claimed_model}</b></span>
        <span><small>Device name (reported)</small><b>{request.bluetooth_device_name}</b></span>
        <span><small>Opaque device ID</small><b>{request.bluetooth_device_id}</b></span>
      </div>
      {request.status === "pending" && (
        <div className="admin-request-actions">
          <label className="expiry-field"><span>License expires</span><input type="date" min={new Date().toISOString().slice(0, 10)} value={expiry} onChange={(event) => setExpiry(event.target.value)} /></label>
          <button className="button-quiet" disabled={busy} onClick={() => reviewRequest(request.id, "reject")}>Reject</button>
          <button className="button-primary" disabled={busy || !expiry} onClick={() => reviewRequest(request.id, "approve", new Date(`${expiry}T23:59:59.000Z`).toISOString())}>{busy ? "Processing…" : "Approve"}</button>
        </div>
      )}
    </article>
  );
}

function NavButton({ item, active, onClick }) {
  const Icon = item.icon;
  return (
    <button className={`nav-item ${active ? "active" : ""}`} onClick={onClick}>
      <Icon size={17} strokeWidth={1.8} />
      <span>{item.label}</span>
      {item.id === "checker" && <span className="nav-count">01</span>}
    </button>
  );
}

function getFirmwareStatus(input, key, compatibility) {
  if (!input.trim()) return "unavailable";
  if (input.trim() !== KNOWN_FIRMWARE[key.toUpperCase()]) return "unavailable";
  return compatibility[key];
}

function Overview({
  profile,
  compatibility,
  bluetoothAvailable,
  bluetoothSupport,
  bluetoothState,
  bluetoothMessage,
  connectBluetooth,
  disconnectBluetooth,
  navigate,
}) {
  const greetingName = profile.name || "rider";
  return (
    <>
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="kicker-line" /> COMMUNITY FIRMWARE RESOURCE</div>
          <h1>Your ZT3 Pro,<br /><span>understood.</span></h1>
          <p>Check what your firmware can do — and what it can’t. Straight answers for the Ninebot ZT3 Pro community.</p>
          <div className="hero-actions">
            <button className="button-primary" onClick={() => navigate("checker")}>
              Check firmware <ArrowRight size={16} />
            </button>
            <span className="hero-free"><Shield size={14} /> Free. No unlock promises.</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-glow" />
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-scooter">
            <div className="scooter-handle" />
            <div className="scooter-stem" />
            <div className="scooter-deck" />
            <div className="scooter-rear" />
            <div className="scooter-front" />
            <div className="wheel wheel-back"><i /></div>
            <div className="wheel wheel-front"><i /></div>
          </div>
          <div className="art-tag"><span className="live-dot" /> ZT3 PRO <b>2024—</b></div>
          <div className="art-version"><span>FIRMWARE SNAPSHOT</span><b>V1.5.9 <i>VCU</i></b><b>V1.6.0 <i>MCU</i></b></div>
        </div>
      </section>

      <div className="welcome-strip">
        <div className="welcome-avatar">{greetingName[0].toUpperCase()}</div>
        <div><span>WELCOME BACK, {greetingName.toUpperCase()}</span><b>Let’s get to know your scooter.</b></div>
        <button className="text-button" onClick={() => navigate("profile")}>Edit profile <ArrowRight size={14} /></button>
      </div>

      <SectionTitle
        eyebrow="AT A GLANCE"
        title="Firmware status"
        description="Current community knowledge for the Ninebot ZT3 Pro."
        action={<span className="updated-label"><span className="updated-dot" /> CURRENT STATUS</span>}
      />

      <div className="firmware-grid">
        <FirmwareCard
          label="VEHICLE CONTROL UNIT"
          short="VCU"
          version={KNOWN_FIRMWARE.VCU}
          status={compatibility.vcu}
          subline="Scooter control & ride logic"
          icon={Cpu}
        />
        <FirmwareCard
          label="MOTOR CONTROL UNIT"
          short="MCU"
          version={KNOWN_FIRMWARE.MCU}
          status={compatibility.mcu}
          subline="Motor & power management"
          icon={Gauge}
        />
      </div>

      <section className="status-banner">
        <div className="banner-icon"><ShieldAlert size={19} /></div>
        <div className="banner-copy">
          <b>Customization is currently restricted</b>
          <span>For VCU {KNOWN_FIRMWARE.VCU} and MCU {KNOWN_FIRMWARE.MCU}, supported unlocking methods are not currently available.</span>
        </div>
        <button className="banner-link" onClick={() => navigate("checker")}>Check a version <ArrowRight size={15} /></button>
      </section>

      <div className="lower-grid">
        <section className="panel feature-panel">
          <div className="panel-heading">
            <div><div className="eyebrow">CAPABILITY GUIDE</div><h2>What’s on the table?</h2></div>
            <button className="icon-button" aria-label="Open firmware checker" onClick={() => navigate("checker")}><ArrowRight size={17} /></button>
          </div>
          <div className="capability-list">
            <CapabilityRow icon={CheckCircle2} title="Version lookup" detail="Check reported VCU & MCU compatibility" status="supported" />
            <CapabilityRow icon={Bluetooth} title="Bluetooth connection" detail={bluetoothAvailable ? "Connect to a ZT3-named device; data reads are not configured" : bluetoothSupport.message} status={bluetoothAvailable ? "supported" : "unavailable"} />
            <CapabilityRow icon={LockKeyhole} title="Firmware unlocking" detail="No supported method for current versions" status="restricted" />
            <CapabilityRow icon={Zap} title="Custom firmware install" detail="Not available for the ZT3 Pro today" status="unavailable" />
          </div>
        </section>

        <section className="panel connection-panel">
          <div className="panel-heading">
            <div><div className="eyebrow">DEVICE CONNECTION</div><h2>Bluetooth link</h2></div>
            <div className={`bluetooth-orb ${bluetoothState === "connected" ? "bluetooth-orb-connected" : ""}`}><Bluetooth size={19} /></div>
          </div>
          <p className="connection-desc">{bluetoothAvailable ? "Connect to a nearby device advertising a ZT3 name. Device model is not authenticated." : bluetoothSupport.message}</p>
          {bluetoothMessage && <div className={`connection-message ${bluetoothState === "error" ? "message-error" : ""}`} role="status">{bluetoothMessage}</div>}
          {bluetoothState === "connected" && bluetoothDevice && (
            <div className="connected-device">
              <span className="connected-indicator" />
              <span><b>{bluetoothDevice.name || "Unnamed Bluetooth device"}</b><small>GATT connected · name is not verified identity</small></span>
            </div>
          )}
          {bluetoothState === "connected" ? (
            <button className="button-secondary full-width" onClick={disconnectBluetooth}><X size={15} /> Disconnect</button>
          ) : (
            <button
              className="button-secondary full-width"
              onClick={connectBluetooth}
              disabled={bluetoothState === "connecting"}
            >
              <Bluetooth size={15} /> {bluetoothState === "connecting" ? "Waiting for device selection…" : "Connect scooter"}
            </button>
          )}
          <div className="connection-foot"><Info size={13} /> A connection does not read or modify firmware.</div>
        </section>
      </div>
      <footer className="page-footer"><span>ZT3 UNLOCK LAB <i>·</i> COMMUNITY-LED, ALWAYS FREE</span><span>For private-property use only <Shield size={12} /></span></footer>
    </>
  );
}

function FirmwareCard({ label, short, version, status, subline, icon: Icon }) {
  return (
    <article className="firmware-card">
      <div className="card-topline"><span className="unit-icon"><Icon size={16} /></span><span className="card-label">{label}</span><button className="more-button" aria-label={`Information about ${short}`}><CircleHelp size={16} /></button></div>
      <div className="version-line"><div><span className="version-prefix">VERSION</span><b>{version}</b></div><StatusPill status={status}>{statusLabel(status)}</StatusPill></div>
      <div className="firmware-card-foot"><span>{subline}</span><span className="version-badge">{short}</span></div>
    </article>
  );
}

function CapabilityRow({ icon: Icon, title, detail, status }) {
  return (
    <div className="capability-row">
      <span className={`capability-icon capability-${status}`}><Icon size={15} /></span>
      <span className="capability-text"><b>{title}</b><small>{detail}</small></span>
      <StatusPill status={status}>{statusLabel(status)}</StatusPill>
    </div>
  );
}

function Checker({ firmware, setFirmware, runCheck, checkerHasResult, vcuStatus, mcuStatus, compatibility }) {
  const allStatuses = [vcuStatus, mcuStatus];
  const overallStatus = allStatuses.includes("unavailable")
    ? "unavailable"
    : allStatuses.includes("restricted")
      ? "restricted"
      : "supported";
  return (
    <>
      <SectionTitle
        eyebrow="COMPATIBILITY TOOLS"
        title="Firmware checker"
        description="Enter the firmware versions shown in your scooter’s official app. We’ll compare them against currently known ZT3 Pro support."
      />
      <div className="checker-layout">
        <section className="panel checker-form-panel">
          <div className="checker-form-heading"><div className="form-icon"><Search size={18} /></div><div><h2>Enter your versions</h2><p>Use the exact version format, for example 1.5.9</p></div></div>
          <form onSubmit={runCheck}>
            <FirmwareInput label="Vehicle Control Unit" short="VCU" value={firmware.vcu} onChange={(vcu) => setFirmware((prev) => ({ ...prev, vcu }))} />
            <FirmwareInput label="Motor Control Unit" short="MCU" value={firmware.mcu} onChange={(mcu) => setFirmware((prev) => ({ ...prev, mcu }))} />
            <div className="input-hint"><Info size={14} /> Find these in the Ninebot app under vehicle details / firmware.</div>
            <button className="button-primary check-button" type="submit" disabled={!firmware.vcu.trim() || !firmware.mcu.trim()}>
              Check compatibility <ArrowRight size={16} />
            </button>
          </form>
        </section>
        <section className="panel known-panel">
          <div className="eyebrow">CURRENTLY TRACKED</div><h2>Known firmware</h2>
          <p>This is the current community reference for the Ninebot ZT3 Pro.</p>
          <div className="known-row"><span>VCU</span><b>{KNOWN_FIRMWARE.VCU}</b><StatusPill status={compatibility.vcu}>{statusLabel(compatibility.vcu)}</StatusPill></div>
          <div className="known-row"><span>MCU</span><b>{KNOWN_FIRMWARE.MCU}</b><StatusPill status={compatibility.mcu}>{statusLabel(compatibility.mcu)}</StatusPill></div>
          <div className="known-note"><AlertTriangle size={15} /><span>Compatibility may change as community testing and official releases evolve.</span></div>
        </section>
      </div>
      {checkerHasResult && (
        <section className={`panel result-panel result-${overallStatus}`} aria-live="polite">
          <div className="result-symbol">{overallStatus === "restricted" ? <ShieldAlert size={20} /> : overallStatus === "supported" ? <CheckCircle2 size={20} /> : <CircleHelp size={20} />}</div>
          <div className="result-main">
            <div className="eyebrow">COMPATIBILITY RESULT</div>
            <h2>{overallStatus === "restricted" ? "Customization is restricted" : overallStatus === "supported" ? "Known support is available" : "No verified compatibility data"}</h2>
            <p>{overallStatus === "restricted" ? "These versions are recognized, but supported unlocking or custom firmware options are not available." : overallStatus === "supported" ? "The entered versions match current supported compatibility information." : "One or both versions don’t match our tracked firmware. This is not a confirmation of support or incompatibility."}</p>
          </div>
          <div className="result-versions">
            <ResultVersion label="VCU" value={firmware.vcu} status={vcuStatus} />
            <ResultVersion label="MCU" value={firmware.mcu} status={mcuStatus} />
          </div>
          <div className="result-disclaimer"><Info size={14} /> This checker only compares version strings; no scooter data has been read.</div>
        </section>
      )}
      <div className="safety-note"><Shield size={17} /><div><b>Information only, not a firmware tool.</b><span>ZT3 Unlock Lab does not provide firmware files, bypass instructions or an unlock process. Check local laws and use scooters only where permitted.</span></div></div>
    </>
  );
}

function FirmwareInput({ label, short, value, onChange }) {
  return (
    <label className="firmware-input">
      <span><b>{label}</b><i>{short}</i></span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder="e.g. 1.5.9" autoComplete="off" spellCheck="false" />
    </label>
  );
}

function ResultVersion({ label, value, status }) {
  return <div><span>{label}</span><b>{value}</b><StatusPill status={status}>{statusLabel(status)}</StatusPill></div>;
}

function statusLabel(status) {
  return {
    supported: "Supported",
    restricted: "Restricted",
    unavailable: "Unavailable",
  }[status] || status;
}

function Diagnostics({
  bluetoothAvailable,
  bluetoothState,
  bluetoothMessage,
  connectBluetooth,
  disconnectBluetooth,
  bluetoothDevice,
}) {
  const connected = bluetoothState === "connected";
  return (
    <>
      <SectionTitle
        eyebrow="DEVICE TOOLS"
        title="Diagnostics"
        description="Live values appear only when a verified device protocol is available."
      />
      <section className="diagnostic-hero panel">
        <div className="diagnostic-visual"><div className="diagnostic-ring"><Bluetooth size={29} /></div><span className={connected ? "connected-led" : ""} /></div>
        <div className="diagnostic-copy">
          <div className="eyebrow">BLUETOOTH GATT</div>
          <h2>{connected ? "GATT connection active" : bluetoothAvailable ? "Connection available" : "Not supported here"}</h2>
          <p>{connected ? `Browser-reported name: ${bluetoothDevice?.name || "Unavailable"}. The device name is not authenticated. Firmware, battery, and diagnostic values have not been read.` : bluetoothAvailable ? "Choose a nearby device advertising a ZT3 name. A successful GATT connection does not confirm the scooter model or expose diagnostic data." : "Web Bluetooth is unavailable in this browser. On iPhone, use Bluefy only if the installed version exposes Web Bluetooth; Safari does not provide this API."}</p>
          {bluetoothMessage && <div className={`connection-message ${bluetoothState === "error" ? "message-error" : ""}`} role="status">{bluetoothMessage}</div>}
          {connected ? (
            <button className="button-secondary" onClick={disconnectBluetooth}><X size={15} /> Disconnect</button>
          ) : (
            <button className="button-primary" onClick={connectBluetooth} disabled={!bluetoothAvailable || bluetoothState === "connecting"}>
              <Bluetooth size={15} /> {bluetoothState === "connecting" ? "Waiting for selection…" : "Connect to Ninebot"}
            </button>
          )}
        </div>
      </section>
      <div className="diagnostic-grid">
        <DiagnosticCard icon={Cpu} label="Firmware version" value="Not read" detail="VCU / MCU values remain manual checker input." />
        <DiagnosticCard icon={Activity} label="Scooter diagnostics" value="Not read" detail="No telemetry or error codes are collected." />
        <DiagnosticCard icon={Shield} label="Battery / controller" value="Not read" detail="No verified GATT characteristics are configured." />
      </div>
      <div className="safety-note"><LockKeyhole size={17} /><div><b>Connection is not scooter control.</b><span>This app currently connects at GATT level only. It does not read or write characteristics, control lights, or update firmware.</span></div></div>
    </>
  );
}

function LightControls({ bluetoothState, bluetoothDevice }) {
  const connected = bluetoothState === "connected" && Boolean(bluetoothDevice?.gatt?.connected);
  return (
    <>
      <SectionTitle
        eyebrow="SCOOTER CONTROLS"
        title="Light controls"
        description="No scooter light state is claimed unless a supported device response can be read."
      />
      <section className="panel light-control-panel">
        <div className="light-status-visual"><Lightbulb size={26} /></div>
        <div className="light-status-copy">
          <div className="eyebrow">CURRENT LIGHT STATE</div>
          <h2>Unknown</h2>
          <p>{connected ? "A Bluetooth connection is active, but no verified ZT3 Pro light characteristic or command is configured." : "Connect to a device first. Light state still cannot be read until a verified ZT3 Pro Bluetooth protocol is available."}</p>
        </div>
        <div className="light-buttons">
          <button type="button" className="button-primary" disabled aria-describedby="light-control-note"><Lightbulb size={16} /> ON</button>
          <button type="button" className="button-secondary" disabled aria-describedby="light-control-note"><Lightbulb size={16} /> OFF</button>
        </div>
        <div id="light-control-note" className="light-unavailable"><Info size={15} /> Controls unavailable — no documented command or read-back characteristic. No Bluetooth write was sent.</div>
      </section>
      <div className="safety-note"><Shield size={17} /><div><b>Controls are intentionally disabled.</b><span>There is no verified official ZT3 Pro light-control specification in this project. The app will not guess a Bluetooth command or show an unconfirmed state.</span></div></div>
    </>
  );
}

function FirmwareManager({ bluetoothState, bluetoothDevice }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const connected = bluetoothState === "connected" && Boolean(bluetoothDevice?.gatt?.connected);

  function selectFirmwareFile(event) {
    const file = event.target.files?.[0] || null;
    setSelectedFile(null);
    setFileError("");
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".bin")) {
      setFileError("Unsupported file extension. Only .bin files can be selected for local review.");
      event.target.value = "";
      return;
    }

    if (file.size === 0) {
      setFileError("The selected file is empty.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  return (
    <>
      <SectionTitle
        eyebrow="FIRMWARE MANAGEMENT"
        title="Firmware manager"
        description="Check the information available without risking an unverified firmware write."
      />
      <div className="firmware-manager-grid">
        <section className="panel detected-firmware-panel">
          <div className="panel-heading"><div><div className="eyebrow">DEVICE INFORMATION</div><h2>Detected firmware</h2></div><span className={`local-tag ${connected ? "connected-tag" : ""}`}>{connected ? "CONNECTED" : "NOT CONNECTED"}</span></div>
          <p>{connected ? `Connected device name: ${bluetoothDevice?.name || "Unavailable"}. Firmware and controller identifiers were not read.` : "Connect to a device to establish a GATT link. This app does not yet have verified firmware-reading characteristics."}</p>
          <div className="known-row"><span>VCU</span><b>Not read</b><StatusPill status="unavailable">Unavailable</StatusPill></div>
          <div className="known-row"><span>MCU</span><b>Not read</b><StatusPill status="unavailable">Unavailable</StatusPill></div>
          <div className="known-row"><span>Controller ID</span><b>Not read</b><StatusPill status="unavailable">Unavailable</StatusPill></div>
        </section>
        <section className="panel firmware-file-panel">
          <div className="eyebrow">LOCAL FILE REVIEW</div>
          <h2>Select a firmware file</h2>
          <p>The file stays in your browser. The .bin extension and non-empty size are checked; cryptographic authenticity and ZT3 compatibility cannot be verified.</p>
          <label className="file-picker">
            <FileUp size={18} />
            <span>Choose .bin file</span>
            <input type="file" accept=".bin,application/octet-stream" onChange={selectFirmwareFile} />
          </label>
          {fileError && <div className="connection-message message-error" role="alert">{fileError}</div>}
          {selectedFile && (
            <div className="selected-file">
              <b>{selectedFile.name}</b>
              <span>{formatFileSize(selectedFile.size)} · Extension recognized, contents unverified</span>
            </div>
          )}
          <div className="update-blocked"><LockKeyhole size={16} /><span><b>Firmware updates unavailable</b><small>No verified official ZT3 Pro update package, compatibility manifest, or safe updater is configured. No update or progress operation will start.</small></span></div>
        </section>
      </div>
      <div className="safety-note"><AlertTriangle size={17} /><div><b>Do not install unverified firmware.</b><span>Version compatibility shown elsewhere is community reference data, not an update authorization. This page never writes a selected file to a scooter.</span></div></div>
    </>
  );
}

function formatFileSize(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function DiagnosticCard({ icon: Icon, label, value, detail }) {
  return <div className="panel diagnostic-card"><span className="diag-icon"><Icon size={16} /></span><span className="diag-label">{label}</span><b>{value}</b><small>{detail}</small></div>;
}

function ProfilePage({ profileDraft, setProfileDraft, saveProfile, savedProfile }) {
  return (
    <>
      <SectionTitle
        eyebrow="YOUR SPACE"
        title="Rider profile"
        description="Personalize your community dashboard. Your profile stays in this browser."
      />
      <section className="panel profile-panel">
        <div className="profile-avatar-large">{profileDraft.trim() ? profileDraft.trim()[0].toUpperCase() : "R"}</div>
        <form className="profile-form" onSubmit={saveProfile}>
          <div className="eyebrow">LOCAL PROFILE</div><h2>Your rider details</h2>
          <label className="field-label" htmlFor="rider-name">Display name</label>
          <input id="rider-name" className="text-input" maxLength={32} value={profileDraft} onChange={(event) => setProfileDraft(event.target.value)} placeholder="How should we address you?" />
          <p className="local-hint"><Info size={14} /> Saved on this device only. No account or cloud sync is configured.</p>
          <button className="button-primary" type="submit"><Check size={15} /> {savedProfile ? "Saved on this device" : "Save profile"}</button>
        </form>
      </section>
      <div className="safety-note"><UserRound size={17} /><div><b>Accounts are not connected in this build.</b><span>There is no sign-in, authentication, or server-side profile storage. Your local display name is optional and can be cleared from browser storage.</span></div></div>
    </>
  );
}

function AdminPage({ compatibility, setCompatibility, saveCompatibility, savedCompatibility }) {
  return (
    <>
      <SectionTitle
        eyebrow="CONFIGURATION"
        title="Compatibility settings"
        description="Review the currently displayed status for tracked ZT3 Pro firmware."
      />
      <div className="admin-alert"><LockKeyhole size={17} /><div><b>Local preview only — not an authenticated admin area.</b><span>Changes are saved in this browser only and are not shared with other riders. Production admin access requires a server and authentication.</span></div></div>
      <form className="panel admin-panel" onSubmit={saveCompatibility}>
        <div className="panel-heading"><div><div className="eyebrow">TRACKED VERSIONS</div><h2>Firmware compatibility</h2></div><span className="local-tag">LOCAL</span></div>
        <p>These statuses affect the checker and overview on this device. Firmware version records remain fixed to the community-reported versions below.</p>
        <AdminStatusRow label="VCU" version={KNOWN_FIRMWARE.VCU} value={compatibility.vcu} onChange={(value) => setCompatibility((prev) => ({ ...prev, vcu: value }))} />
        <AdminStatusRow label="MCU" version={KNOWN_FIRMWARE.MCU} value={compatibility.mcu} onChange={(value) => setCompatibility((prev) => ({ ...prev, mcu: value }))} />
        <div className="admin-actions">
          <button type="button" className="button-quiet" onClick={() => setCompatibility(DEFAULT_COMPATIBILITY)}>Reset defaults</button>
          <button className="button-primary" type="submit"><Check size={15} /> {savedCompatibility ? "Saved locally" : "Save local status"}</button>
        </div>
      </form>
      <div className="safety-note"><Info size={17} /><div><b>Current community report</b><span>VCU {KNOWN_FIRMWARE.VCU} and MCU {KNOWN_FIRMWARE.MCU} are restricted for customization; supported unlocking is currently unavailable.</span></div></div>
    </>
  );
}

function AdminStatusRow({ label, version, value, onChange }) {
  return (
    <label className="admin-status-row">
      <span className="admin-version"><b>{label}</b><span>{version}</span></span>
      <span className="field-label">Customization status</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {STATUS_OPTIONS.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

export default App;
