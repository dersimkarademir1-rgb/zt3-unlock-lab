import React, { useEffect, useState } from "react";
import {
  connectToZt3Candidate,
  getBluetoothErrorMessage,
  getBluetoothSupport,
} from "./bluetooth/zt3Connection.js";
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
  { id: "diagnostics", label: "Diagnostics", icon: Activity },
];

const MORE_ITEMS = [
  { id: "profile", label: "Profile", icon: UserRound },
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
    if (!bluetoothDevice) return undefined;
    const onDisconnected = () => {
      setBluetoothState("idle");
      setBluetoothMessage("Scooter disconnected.");
      setBluetoothDevice(null);
    };
    bluetoothDevice.addEventListener("gattserverdisconnected", onDisconnected);
    return () =>
      bluetoothDevice.removeEventListener("gattserverdisconnected", onDisconnected);
  }, [bluetoothDevice]);

  const vcuStatus = getFirmwareStatus(firmware.vcu, "vcu", compatibility);
  const mcuStatus = getFirmwareStatus(firmware.mcu, "mcu", compatibility);
  const checkerHasResult = checked && firmware.vcu.trim() && firmware.mcu.trim();
  const currentPageLabel = [...NAV_ITEMS, ...MORE_ITEMS].find(
    (item) => item.id === activePage,
  )?.label;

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
              <span className="avatar">{profile.name ? profile.name[0].toUpperCase() : "R"}</span>
              <span className="profile-chip-name">{profile.name || "Rider"}</span>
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
