import React, { useEffect, useMemo, useState } from "react";
import {
import AeronixInteractiveLab from "./AeronixInteractiveLab.jsx";
  Activity, Battery, Bluetooth, CheckCircle2, ChevronRight, CircleAlert,
  Cpu, Gauge, Info, LayoutDashboard, Lightbulb, Radio, RefreshCw,
  Settings2, ShieldCheck, Thermometer, Unplug, Wifi, Zap
} from "lucide-react";
import { connectToScooter, getBluetoothErrorMessage, getBluetoothSupport } from "./bluetooth/zt3Connection.js";

const VEHICLES = {
  g3: { name: "Ninebot G3 Max", short: "G3 MAX", subtitle: "MAX SERIES", accent: "#8ce0c0" },
  zt3: { name: "Ninebot ZT3 Pro", short: "ZT3 PRO", subtitle: "OFF-ROAD SERIES", accent: "#82caff" },
};
const NAV = [
  ["overview", "Übersicht", LayoutDashboard],
  ["live", "Live-Daten", Activity],
  ["diagnostics", "Diagnose", ShieldCheck],
  ["vehicle", "Fahrzeug", Gauge],
  ["settings", "Einstellungen", Settings2],
];
const EMPTY_METRICS = [
  { label: "Geschwindigkeit", unit: "km/h", icon: Gauge },
  { label: "Akku", unit: "%", icon: Battery },
  { label: "Motor", unit: "°C", icon: Thermometer },
  { label: "Leistung", unit: "W", icon: Zap },
  { label: "Strom", unit: "A", icon: Activity },
  { label: "Spannung", unit: "V", icon: Radio },
];
const flakes = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 43) % 100}%`, delay: `${-((i * 7) % 19)}s`,
  duration: `${15 + ((i * 5) % 14)}s`, size: `${2 + (i % 3)}px`,
}));

export default function App() {
  const [screen, setScreen] = useState("welcome");
  const [vehicle, setVehicle] = useState("g3");
  const [tab, setTab] = useState("overview");
  const [accepted, setAccepted] = useState(false);
  const [device, setDevice] = useState(null);
  const [bleState, setBleState] = useState("idle");
  const [message, setMessage] = useState("");
  const [lightDemo, setLightDemo] = useState(false);
  const [lightTestDone, setLightTestDone] = useState(false);
  const [lastCheck, setLastCheck] = useState("Noch nicht geprüft");
  const profile = VEHICLES[vehicle];
  const support = useMemo(() => getBluetoothSupport(), []);
  const connected = bleState === "connected";

  useEffect(() => {
    if (screen !== "dashboard" || lightTestDone) return;
    setLightDemo(true);
    const a = window.setTimeout(() => setLightDemo(false), 650);
    const b = window.setTimeout(() => setLightDemo(true), 1300);
    const c = window.setTimeout(() => { setLightDemo(false); setLightTestDone(true); }, 1950);
    return () => { window.clearTimeout(a); window.clearTimeout(b); window.clearTimeout(c); };
  }, [screen, lightTestDone]);

  useEffect(() => {
    if (!device) return;
    const disconnected = () => {
      setDevice(null); setBleState("idle");
      setMessage("Bluetooth-Verbindung getrennt. Es wurden keine Fahrzeugdaten verändert.");
    };
    device.addEventListener?.("gattserverdisconnected", disconnected);
    return () => device.removeEventListener?.("gattserverdisconnected", disconnected);
  }, [device]);

  async function connect() {
    if (!support.supported) {
      setBleState("unsupported");
      setMessage(support.message);
      return;
    }
    setBleState("connecting");
    setMessage(`Bluetooth-Auswahl für ${profile.name} wird geöffnet …`);
    try {
      const selected = await connectToScooter();
      setDevice(selected);
      setBleState("connected");
      setMessage(`${selected.name || "Bluetooth-Gerät"} verbunden. GATT-Verbindung bestätigt; Telemetrie und Steuerbefehle sind noch nicht implementiert.`);
      setLastCheck(new Date().toLocaleTimeString("de-DE"));
    } catch (error) {
      setBleState(error?.name === "NotFoundError" ? "idle" : "error");
      setMessage(getBluetoothErrorMessage(error));
    }
  }

  function disconnect() {
    if (device?.gatt?.connected) device.gatt.disconnect();
    else { setDevice(null); setBleState("idle"); }
  }

  function runCheck() {
    setLastCheck(new Date().toLocaleTimeString("de-DE"));
    setMessage("Lokaler Website-Check abgeschlossen. Oberfläche und Navigation sind aktiv; Scooter-Sensoren wurden nicht geprüft.");
  }

  return (
    <div className="aero-app" style={{ "--accent": profile.accent }}>
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <div className="snow-layer" aria-hidden="true">
        {flakes.map((f, i) => <i key={i} style={{ left: f.left, animationDelay: f.delay, animationDuration: f.duration, width: f.size, height: f.size }} />)}
      </div>

      {screen === "welcome" && (
        <main className="welcome-screen">
          <div className="welcome-top"><div className="logo-mark">A</div><span>AERONIX <small>VEHICLE LAB</small></span><div className="welcome-version">CONTROL CENTER / 01</div></div>
          <div className="welcome-hero">
            <div className="welcome-copy">
              <div className="eyebrow"><span className="eyebrow-line" /> PERSONAL SCOOTER INTERFACE</div>
              <h1>RIDE<br /><em>BEYOND.</em></h1>
              <p>Ein klarer Überblick über Verbindung, Fahrzeugstatus und Diagnose. Für deinen G3 Max und ZT3 Pro.</p>
              <button className="primary-btn" onClick={() => setScreen("notice")}>AERONIX STARTEN <ChevronRight size={17} /></button>
              <div className="welcome-foot"><ShieldCheck size={14} /> Diagnose zuerst. Keine erfundenen Messwerte.</div>
            </div>
            <div className="welcome-art" aria-label="Abstrakte Scooter-Grafik">
              <div className="orbit orbit-a" /><div className="orbit orbit-b" />
              <div className="scooter-illustration">
                <div className="handlebar" /><div className="stem" /><div className="deck" /><div className="rear-fork" />
                <div className="wheel wheel-left" /><div className="wheel wheel-right" /><div className="headlamp" />
              </div>
              <div className="art-caption"><span>01</span> ELECTRIC MOBILITY / DATA SYSTEM</div>
            </div>
          </div>
          <div className="welcome-bottom"><span>G3 MAX <i>•</i> ZT3 PRO</span><span>INDEPENDENT PROJECT · 2026</span></div>
        </main>
      )}

      {screen === "notice" && (
        <main className="notice-screen">
          <section className="notice-card">
            <div className="eyebrow"><ShieldCheck size={14} /> SICHERHEIT & HINWEISE</div>
            <h1>Bevor du loslegst.</h1>
            <p>AERONIX ist eine unabhängige Diagnose-Oberfläche. Diese Version kann eine Bluetooth-GATT-Verbindung aufbauen, liest aber noch keine bestätigten G3- oder ZT3-Sensordaten aus und sendet keine Einstellungen an den Controller.</p>
            <div className="notice-points">
              <div><CheckCircle2 size={17} /><span>Keine Firmware-Änderungen oder Flash-Vorgänge.</span></div>
              <div><CheckCircle2 size={17} /><span>Messwerte erscheinen erst nach Integration und Prüfung des passenden Protokolls.</span></div>
              <div><CircleAlert size={17} /><span>Bei ungewöhnlicher Erwärmung den Scooter nicht weiter belasten und Hersteller-Service nutzen.</span></div>
            </div>
            <label className="accept-row"><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} /> Ich habe die Hinweise gelesen und verstanden.</label>
            <button className="primary-btn full" disabled={!accepted} onClick={() => setScreen("dashboard")}>ZUM DASHBOARD <ChevronRight size={17} /></button>
          </section>
        </main>
      )}

      {screen === "dashboard" && (
        <div className="app-layout">
          <aside className="sidebar">
            <div className="side-brand"><div className="logo-mark">A</div><div><b>AERONIX</b><small>CONTROL CENTER</small></div></div>
            <div className="side-label">WORKSPACE</div>
            <nav className="side-nav">
              {NAV.map(([id, label, Icon]) => <button key={id} className={tab === id ? "selected" : ""} onClick={() => setTab(id)}><Icon size={17} /><span>{label}</span>{tab === id && <i />}</button>)}
            </nav>
            <div className="sidebar-spacer" />
            <div className="side-status"><span className={`status-led ${connected ? "online" : ""}`} /><div><b>{connected ? "Bluetooth verbunden" : "Nicht verbunden"}</b><small>{connected ? device?.name || "Gerät aktiv" : "Warte auf Verbindung"}</small></div></div>
            <div className="side-footer">AERONIX © 2026 <span>v1.1</span></div>
          </aside>

          <main className="main-panel">
            <header className="topbar">
              <div className="breadcrumb">AERONIX <span>/</span> {NAV.find(n => n[0] === tab)?.[1]}</div>
              <div className="top-actions">
                <div className={`connection-chip ${connected ? "connected" : ""}`}><span />{connected ? "DEVICE LINKED" : "DEVICE OFFLINE"}</div>
                {connected ? <button className="outline-btn" onClick={disconnect}><Unplug size={15} /> Trennen</button> : <button className="primary-btn compact" disabled={!support.supported || bleState === "connecting"} onClick={connect}><Bluetooth size={15} /> {bleState === "connecting" ? "Verbinde …" : "Verbinden"}</button>}
              </div>
            </header>

            <div className="page-wrap">
              <section className="page-heading">
                <div><div className="eyebrow"><span className="eyebrow-line" /> YOUR VEHICLE SPACE</div><h1>{tab === "overview" ? "Dein Ride. Deine Daten." : NAV.find(n => n[0] === tab)?.[1]}</h1><p>{tab === "overview" ? "Alle wichtigen Informationen an einem Ort – übersichtlich, ruhig und ehrlich." : "Fahrzeugstatus und Diagnoseinformationen für dein ausgewähltes Modell."}</p></div>
                <div className="date-chip"><span className="live-pulse" /> SYSTEM BEREIT</div>
              </section>

              <section className="vehicle-switcher">
                <div className="switcher-label"><span>FAHRZEUGPROFIL</span><small>Wähle deinen Scooter</small></div>
                <div className="vehicle-options">
                  {Object.entries(VEHICLES).map(([id, v]) => <button key={id} className={`vehicle-option ${vehicle === id ? "active" : ""}`} style={{ "--vehicle-accent": v.accent }} onClick={() => { if (vehicle !== id && connected) disconnect(); setVehicle(id); setMessage(""); }}>
                    <div className="vehicle-icon"><Gauge size={19} /></div><div><b>{v.short}</b><small>{v.name}</small></div><span className="vehicle-check">{vehicle === id ? <CheckCircle2 size={17} /> : null}</span>
                  </button>)}
                </div>
              </section>

              {tab === "overview" && <>
                <section className="overview-grid">
                  <article className="panel hero-panel">
                    <div className="panel-top"><div><div className="eyebrow">LIVE INSTRUMENT</div><h2>Fahrzeugstatus</h2></div><span className="read-only">READ ONLY</span></div>
                    <div className="hero-instrument">
                      <div className="speed-display"><div className="speed-ring"><div><b>—</b><span>KM/H</span></div></div><small>KEINE TELEMETRIE</small></div>
                      <div className="instrument-copy"><div className="instrument-model">{profile.subtitle}</div><h3>{profile.name}</h3><p>Die Verbindung allein liefert noch keine Messwerte. Geschwindigkeit und Sensorwerte bleiben leer, bis das originale Kommunikationsprotokoll verifiziert ist.</p><div className="instrument-state"><span className={`status-led ${connected ? "online" : ""}`} />{connected ? "Bluetooth GATT verbunden" : "Verbindung ausstehend"}</div></div>
                    </div>
                  </article>
                  <article className="panel quick-panel">
                    <div className="panel-top"><div><div className="eyebrow">QUICK ACTIONS</div><h2>Schnellzugriff</h2></div><Zap size={17} /></div>
                    <button className="quick-action" onClick={connect} disabled={!support.supported || connected || bleState === "connecting"}><span className="quick-icon"><Bluetooth size={17} /></span><span><b>Bluetooth verbinden</b><small>Gerät in Reichweite auswählen</small></span><ChevronRight size={16} /></button>
                    <button className="quick-action" onClick={() => setTab("diagnostics")}><span className="quick-icon"><ShieldCheck size={17} /></span><span><b>Diagnose öffnen</b><small>Systemstatus und Hinweise</small></span><ChevronRight size={16} /></button>
                    <button className="quick-action" onClick={runCheck}><span className="quick-icon"><RefreshCw size={17} /></span><span><b>Website prüfen</b><small>Lokaler Oberflächen-Test</small></span><ChevronRight size={16} /></button>
                  </article>
                </section>
                <section className="section-head"><div><div className="eyebrow">VEHICLE TELEMETRY</div><h2>Messwerte</h2></div><span className="read-only">ECHTE DATEN · KEINE SIMULATION</span></section>
                <section className="metric-grid">
                  {EMPTY_METRICS.map(({ label, unit, icon: Icon }) => <article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><Icon size={16} /></div><div className="metric-value">— <small>{unit}</small></div><div className="metric-foot">Noch nicht ausgelesen</div></article>)}
                </section>
                <section className="lower-grid">
                  <article className="panel">
                    <div className="panel-top"><div><div className="eyebrow">LIGHT CHECK</div><h2>Oberflächen-Lichttest</h2></div><Lightbulb size={18} /></div>
                    <div className="light-demo-row"><div className={`demo-lamp ${lightDemo ? "glowing" : ""}`} /><div><b>{lightTestDone ? "Automatischer Test abgeschlossen" : "Automatischer Starttest"}</b><small>Nur eine Animation auf der Website – kein Scooter-Licht wird geschaltet.</small></div><span className={`demo-state ${lightDemo ? "on" : ""}`}>{lightDemo ? "ON" : "OFF"}</span></div>
                  </article>
                  <article className="panel">
                    <div className="panel-top"><div><div className="eyebrow">SYSTEM CHECK</div><h2>Website-Status</h2></div><CheckCircle2 size={18} /></div>
                    <div className="system-row"><span>Oberfläche</span><b className="good">Aktiv</b></div><div className="system-row"><span>Navigation</span><b className="good">Aktiv</b></div><div className="system-row"><span>Letzter lokaler Check</span><b>{lastCheck}</b></div>
                  </article>
                </section>
              </>}

              {tab === "live" && <section className="panel page-panel"><div className="panel-top"><div><div className="eyebrow">SENSOR STREAM</div><h2>Live-Telemetrie · {profile.short}</h2></div><span className="read-only">NO DATA SOURCE</span></div><div className="empty-state"><Activity size={30} /><h3>Noch keine Live-Daten</h3><p>Bluetooth GATT ist nicht gleich Telemetrie. Für Geschwindigkeit, Temperatur, Ampere, Watt und Spannung muss das passende G3- bzw. ZT3-Protokoll zuerst zuverlässig identifiziert und getestet werden.</p></div><div className="metric-grid">{EMPTY_METRICS.map(({label,unit,icon:Icon})=><article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><Icon size={16}/></div><div className="metric-value">— <small>{unit}</small></div><div className="metric-foot">Keine bestätigte Quelle</div></article>)}</div></section>}

              {tab === "diagnostics" && <section className="diagnostic-grid">
                <article className="panel page-panel"><div className="panel-top"><div><div className="eyebrow">HEALTH OVERVIEW</div><h2>Diagnoseübersicht</h2></div><ShieldCheck size={18}/></div>
                  <div className="diagnostic-banner"><CircleAlert size={19}/><div><b>Keine Fahrzeugdiagnose verfügbar</b><small>Es wurden noch keine Sensoren oder Fehlercodes vom Controller ausgelesen. Das ist keine Bestätigung, dass der Scooter fehlerfrei ist.</small></div></div>
                  {[["Bluetooth-Unterstützung",support.supported ? "Verfügbar" : "Nicht verfügbar"],["GATT-Verbindung",connected ? "Verbunden" : "Getrennt"],["Telemetrie-Protokoll","Nicht verifiziert"],["Fehlercodes","Nicht ausgelesen"],["Motortemperatur","Nicht ausgelesen"],["Batterietemperatur","Nicht ausgelesen"]].map(([a,b])=><div className="data-row" key={a}><span>{a}</span><b>{b}</b></div>)}
                </article>
                <article className="panel page-panel"><div className="panel-top"><div><div className="eyebrow">THERMAL SAFETY</div><h2>Temperatur-Hinweis</h2></div><Thermometer size={18}/></div><p className="muted-copy">Da dein Motor bereits ungewöhnlich warm wird, fahre vorerst nicht mit der problematischen Field-Weakening-Konfiguration. Lass den Scooter abkühlen und nutze die originalen Herstellereinstellungen bzw. den Hersteller-Service zur Prüfung.</p><div className="safety-note"><Info size={16}/> AERONIX zeigt hier keine erfundene Temperatur und gibt keine Entwarnung ohne Messdaten.</div></article>
              </section>}

              {tab === "vehicle" && <section className="panel page-panel"><div className="panel-top"><div><div className="eyebrow">VEHICLE IDENTIFICATION</div><h2>Fahrzeugprofil</h2></div><Cpu size={18}/></div><div className="vehicle-detail"><div className="detail-emblem"><Gauge size={30}/></div><div><h3>{profile.name}</h3><p>{profile.subtitle} · ausgewähltes Profil</p></div></div>{[["Modell",profile.name],["Bluetooth-Gerät",device?.name || "Nicht ausgewählt"],["GATT-Verbindung",connected ? "Aktiv" : "Nicht verbunden"],["MCU-Version","Noch nicht ausgelesen"],["BLE-Version","Noch nicht ausgelesen"],["VCU-Version","Noch nicht ausgelesen"],["Kommunikationsprotokoll","Noch nicht verifiziert"]].map(([a,b])=><div className="data-row" key={a}><span>{a}</span><b>{b}</b></div>)}</section>}

              {tab === "settings" && <section className="panel page-panel"><div className="panel-top"><div><div className="eyebrow">PREFERENCES</div><h2>Einstellungen</h2></div><Settings2 size={18}/></div><div className="settings-block"><b>Fahrzeugprofil</b><p>Wechsle zwischen G3 Max und ZT3 Pro über die Fahrzeugauswahl oben. Die Verbindung wird beim Profilwechsel getrennt.</p></div><div className="settings-block"><b>Bluetooth</b><p>{support.supported ? "Dieser Browser stellt Web Bluetooth bereit. Die Geräteauswahl öffnet sich erst nach einem Klick." : support.message}</p><button className="outline-btn" onClick={connect} disabled={!support.supported || connected || bleState === "connecting"}><Bluetooth size={15}/> Bluetooth-Gerät auswählen</button></div><div className="settings-block"><b>Controller-Schreibzugriff</b><p>In dieser Version deaktiviert. Es werden keine Strom-, Field-Weakening-, Geschwindigkeits- oder Firmwarewerte an den Controller geschrieben.</p></div></section>}

              {message && <div className="notice-message" role="status"><Info size={16}/><span>{message}</span><button onClick={() => setMessage("")} aria-label="Meldung schließen">×</button></div>}
              {!support.supported && <div className="notice-message"><Info size={16}/><span>{support.message}</span></div>}
              <footer className="app-footer"><span>AERONIX INDEPENDENT VEHICLE LAB</span><span>G3 MAX + ZT3 PRO <i>·</i> READ-ONLY BUILD</span></footer>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
