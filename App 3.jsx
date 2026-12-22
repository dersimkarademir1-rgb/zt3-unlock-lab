import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  connectToZt3Candidate,
  getBluetoothErrorMessage,
  getBluetoothSupport,
} from "./bluetooth/zt3Connection.js";

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:#080b12;color:#edf2fb;font-family:Inter,system-ui,sans-serif}
button,input{font:inherit}
.aeronix{min-height:100vh;background:radial-gradient(ellipse at 70% -10%,#14243a 0,transparent 42%),#080b12;overflow:hidden;position:relative}
.snow{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:0}
.flake{position:absolute;top:-20px;color:#b8d9ff;opacity:.5;animation:fall linear infinite}
@keyframes fall{to{transform:translateY(110vh) rotate(360deg)}}
.shell{position:relative;z-index:1;max-width:1180px;margin:auto;padding:22px}
.top{display:flex;align-items:center;justify-content:space-between;gap:14px;border-bottom:1px solid #ffffff15;padding:8px 0 20px}
.brand{font-weight:900;letter-spacing:.18em;font-size:21px}.brand span{color:#52b7ff}
.pill{border:1px solid #ffffff20;border-radius:99px;padding:8px 12px;color:#aab8ca;font-size:12px}
.layout{display:grid;grid-template-columns:220px 1fr;gap:20px;margin-top:22px}
.nav,.panel{background:#101722d9;border:1px solid #ffffff14;border-radius:18px}
.nav{padding:12px;height:max-content;position:sticky;top:15px}
.nav button{width:100%;text-align:left;background:transparent;color:#9eacc0;border:0;padding:13px;border-radius:11px;cursor:pointer;margin:2px 0}
.nav button.active,.nav button:hover{background:#1b2b40;color:#fff}
.main{min-width:0}
.hero{padding:25px;border:1px solid #ffffff16;border-radius:20px;background:linear-gradient(115deg,#142438,#101722 65%);display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:205px}
.eyebrow{font-size:11px;letter-spacing:.2em;color:#69c5ff;font-weight:800}
h1{font-size:clamp(28px,5vw,45px);line-height:1.04;margin:10px 0}
.sub{color:#9eacc0;line-height:1.6;max-width:560px;font-size:14px}
.scooter{font-size:84px;filter:drop-shadow(0 10px 20px #0008);transform:scaleX(-1);padding:10px 24px}
.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px;margin-top:14px}
.card{background:#101722;border:1px solid #ffffff14;border-radius:16px;padding:17px;min-width:0}
.k{font-size:11px;color:#8fa1b8;letter-spacing:.12em;text-transform:uppercase}
.v{font-size:20px;font-weight:800;margin-top:9px;overflow-wrap:anywhere}
.small{font-size:12px;color:#91a1b6;line-height:1.5;margin-top:6px}
.panel{padding:22px;margin-top:14px}
.panel h2{margin:0 0 8px;font-size:20px}
.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.btn{border:0;border-radius:11px;background:#48aef4;color:#07111d;padding:12px 16px;font-weight:800;cursor:pointer}
.btn:disabled{opacity:.45;cursor:not-allowed}
.btn.secondary{background:#1d2b3c;color:#d9e8f8;border:1px solid #ffffff18}
.btn.danger{background:#39202a;color:#ffb6c1;border:1px solid #8e3e52}
.status{padding:12px 14px;border-radius:12px;background:#152131;color:#b6c8dd;font-size:13px;margin:14px 0;line-height:1.5}
.status.good{border:1px solid #2e795e;color:#a9edcf}.status.warn{border:1px solid #80652f;color:#f5d99a}
input[type=file]{max-width:100%;color:#9eacc0;margin:12px 0}
label{font-size:13px;color:#aebdd0}
hr{border:0;border-top:1px solid #ffffff14;margin:18px 0}
ul{color:#aab8ca;line-height:1.8;padding-left:20px}
.footer{color:#68788d;font-size:11px;text-align:center;padding:25px}
@media(max-width:760px){.layout{grid-template-columns:1fr}.nav{position:static;display:grid;grid-template-columns:repeat(2,1fr)}.hero{align-items:flex-start}.scooter{font-size:52px;padding:12px 0}.cards{grid-template-columns:1fr}.shell{padding:14px}}
`;

const tabs = [
  ["overview", "Übersicht"],
  ["connect", "Bluetooth"],
  ["device", "Fahrzeugdaten"],
  ["firmware", "Firmware-Prüfung"],
  ["diagnostics", "Diagnose"],
  ["unlock", "Unlock-Modul"],
  ["flash", "Flash-Modul"],
];

function Snow() {
  const flakes = useMemo(() => Array.from({ length: 34 }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    delay: `${-((i * 1.73) % 18)}s`,
    duration: `${12 + (i % 11)}s`,
    size: `${7 + (i % 8)}px`,
  })), []);
  return <div className="snow" aria-hidden="true">{flakes.map((f, i) =>
    <span key={i} className="flake" style={{ left: f.left, animationDelay: f.delay, animationDuration: f.duration, fontSize: f.size }}>❄</span>
  )}</div>;
}

export default function App() {
  const [tab, setTab] = useState("overview");
  const [device, setDevice] = useState(null);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Noch kein Scooter verbunden.");
  const [firmware, setFirmware] = useState(null);
  const [hash, setHash] = useState("");
  const [fileError, setFileError] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = styles;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  const support = useMemo(() => {
    try { return getBluetoothSupport(); }
    catch { return { supported: !!navigator.bluetooth, message: "Bluetooth-Unterstützung wird geprüft." }; }
  }, []);

  async function connect() {
    setBusy(true);
    setMessage("Bluetooth-Verbindung wird vorbereitet …");
    try {
      if (!support?.supported && !navigator.bluetooth) {
        throw new Error(support?.message || "Web Bluetooth wird von diesem Browser nicht unterstützt. Nutze Chrome oder Edge auf einem kompatiblen Gerät.");
      }
      const result = await connectToZt3Candidate();
      const found = result?.device || result?.bluetoothDevice || result;
      setDevice(found || null);
      setConnected(true);
      setMessage(`Bluetooth-Verbindung hergestellt${found?.name ? `: ${found.name}` : ""}. Es wurden noch keine Steuergerätewerte ausgelesen.`);
    } catch (error) {
      let readable = error?.message || "Verbindung fehlgeschlagen.";
      try { readable = getBluetoothErrorMessage(error) || readable; } catch {}
      setConnected(false);
      setMessage(readable);
    } finally {
      setBusy(false);
    }
  }

  async function inspectFile(file) {
    setFirmware(null); setHash(""); setFileError("");
    if (!file) return;
    if (file.size === 0) { setFileError("Die ausgewählte Datei ist leer."); return; }
    if (file.size > 50 * 1024 * 1024) { setFileError("Datei zu groß. Die lokale Prüfung ist auf 50 MB begrenzt."); return; }
    try {
      const bytes = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      const hex = [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, "0")).join("");
      setFirmware({ name: file.name, size: file.size, type: file.type || "unbekannt", modified: new Date(file.lastModified).toLocaleString() });
      setHash(hex);
    } catch {
      setFileError("Die Datei konnte lokal nicht gehasht werden. Prüfe, ob die Seite in einem sicheren Kontext geöffnet ist.");
    }
  }

  const title = tabs.find(t => t[0] === tab)?.[1] || "Übersicht";

  return <div className="aeronix">
    <Snow />
    <div className="shell">
      <header className="top">
        <div className="brand">AERO<span>NIX</span></div>
        <div className="pill">ZT3 SERVICE LAB · READ-ONLY</div>
      </header>
      <div className="layout">
        <nav className="nav" aria-label="Hauptmenü">
          {tabs.map(([id, label]) => <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{label}</button>)}
        </nav>
        <main className="main">
          <section className="hero">
            <div>
              <div className="eyebrow">NINEBOT ZT3 · SERVICE INTERFACE</div>
              <h1>{tab === "overview" ? "Dein Scooter. Deine Übersicht." : title}</h1>
              <div className="sub">Bluetooth-Serviceoberfläche für Verbindungsstatus, lokale Firmware-Dateiprüfung und sichere Diagnose.</div>
            </div>
            <div className="scooter" aria-label="Scooter-Symbol">🛴</div>
          </section>

          {tab === "overview" && <>
            <div className="cards">
              <div className="card"><div className="k">Bluetooth</div><div className="v">{connected ? "Verbunden" : "Getrennt"}</div><div className="small">{device?.name || "Kein Gerät ausgewählt"}</div></div>
              <div className="card"><div className="k">Firmware-Datei</div><div className="v">{firmware ? "Geprüft" : "Keine Datei"}</div><div className="small">Lokale Metadaten- und SHA-256-Prüfung</div></div>
              <div className="card"><div className="k">Arbeitsmodus</div><div className="v">Read-only</div><div className="small">Keine Änderungen am Fahrzeugsteuergerät</div></div>
            </div>
            <section className="panel"><h2>Schnellstart</h2><p className="sub">Verbinde den Scooter über Bluetooth oder prüfe eine Firmware-Datei lokal auf deinem Gerät.</p><div className="row"><button className="btn" onClick={() => { setTab("connect"); }}>Bluetooth öffnen</button><button className="btn secondary" onClick={() => setTab("firmware")}>Datei prüfen</button></div></section>
          </>}

          {tab === "connect" && <section className="panel">
            <h2>Bluetooth-Verbindung</h2>
            <p className="sub">Die Verbindung nutzt den vorhandenen Aeronix-Bluetooth-Connector. Ein erfolgreicher Verbindungsaufbau bedeutet nicht automatisch, dass Firmware- oder Live-Daten lesbar sind.</p>
            <div className={`status ${connected ? "good" : ""}`}>{message}</div>
            <div className="row"><button className="btn" onClick={connect} disabled={busy}>{busy ? "Verbinde …" : connected ? "Erneut verbinden" : "ZT3 suchen & verbinden"}</button><button className="btn secondary" onClick={() => { setConnected(false); setDevice(null); setMessage("Verbindung lokal zurückgesetzt. Trenne das Gerät gegebenenfalls auch in den Bluetooth-Einstellungen."); }}>Status zurücksetzen</button></div>
            <hr />
            <div className="k">Browser-Unterstützung</div><div className="small">{support?.message || (navigator.bluetooth ? "Web Bluetooth verfügbar." : "Web Bluetooth nicht verfügbar.")}</div>
            {device?.name && <div className="status good">Gerätename: {device.name}</div>}
          </section>}

          {tab === "device" && <section className="panel">
            <h2>Fahrzeugdaten</h2>
            <div className="status warn">Es werden nur Daten angezeigt, die der vorhandene Bluetooth-Connector tatsächlich bereitstellt. Diese Projektversion liest noch keine bestätigten VCU-/MCU-Werte aus.</div>
            <div className="cards">
              <div className="card"><div className="k">Gerät</div><div className="v">{device?.name || "Nicht verfügbar"}</div></div>
              <div className="card"><div className="k">Verbindung</div><div className="v">{connected ? "Aktiv" : "Inaktiv"}</div></div>
              <div className="card"><div className="k">VCU / MCU</div><div className="v">Nicht ausgelesen</div></div>
            </div>
          </section>}

          {tab === "firmware" && <section className="panel">
            <h2>Firmware-Datei lokal prüfen</h2>
            <p className="sub">Die Datei bleibt auf deinem Gerät. Aeronix zeigt Dateiinformationen und berechnet einen SHA-256-Prüfwert. Es wird nichts hochgeladen oder auf den Scooter geschrieben.</p>
            <input ref={fileRef} type="file" onChange={e => inspectFile(e.target.files?.[0])} />
            {fileError && <div className="status warn">{fileError}</div>}
            {firmware && <><div className="status good">Datei erfolgreich eingelesen und gehasht.</div><div className="cards">
              <div className="card"><div className="k">Dateiname</div><div className="v" style={{fontSize:15}}>{firmware.name}</div></div>
              <div className="card"><div className="k">Dateigröße</div><div className="v">{(firmware.size / 1024 / 1024).toFixed(2)} MB</div></div>
              <div className="card"><div className="k">MIME-Typ</div><div className="v" style={{fontSize:15}}>{firmware.type}</div></div>
            </div><div className="status">SHA-256<br /><code style={{overflowWrap:"anywhere"}}>{hash}</code></div><div className="small">Geändert: {firmware.modified}</div></>}
          </section>}

          {tab === "diagnostics" && <section className="panel">
            <h2>Diagnose</h2>
            <div className={`status ${connected ? "good" : "warn"}`}>Bluetooth: {connected ? "Verbindung besteht" : "Kein verbundenes Gerät"}</div>
            <ul><li>Verbindungsstatus lokal prüfen</li><li>Firmware-Datei lokal auf Größe und SHA-256 prüfen</li><li>Fehler beim Verbindungsaufbau anzeigen</li><li>Keine Schreibbefehle an VCU oder MCU</li></ul>
            <p className="small">Für echte Fehlercodes oder Messwerte muss das genaue, dokumentierte Diagnoseprotokoll des jeweiligen Steuergeräts bekannt sein.</p>
          </section>}

          {tab === "unlock" && <section className="panel">
            <h2>Unlock-Modul</h2>
            <div className="status warn">Sicherheits- und Geschwindigkeitsbegrenzungen werden nicht umgangen. Dieses Modul führt keine Entsperrung am Fahrzeug aus.</div>
            <p className="sub">Der Bereich ist für eine sichere Serviceprüfung vorgesehen: Bluetooth-Status, Geräteidentifikation und Anzeige dokumentierter Freigabeinformationen, sofern der Hersteller diese lesbar bereitstellt.</p>
            <div className="cards"><div className="card"><div className="k">Verbindung</div><div className="v">{connected ? "Aktiv" : "Fehlt"}</div></div><div className="card"><div className="k">Freigabestatus</div><div className="v">Nicht geprüft</div></div><div className="card"><div className="k">Änderungen</div><div className="v">Keine</div></div></div>
            <button className="btn secondary" onClick={() => setTab("connect")}>Bluetooth-Status prüfen</button>
          </section>}

          {tab === "flash" && <section className="panel">
            <h2>Flash-Modul</h2>
            <div className="status warn">Firmware-Schreibvorgänge, Bootloader-Änderungen und das Aufspielen modifizierter Firmware sind in dieser Version deaktiviert.</div>
            <p className="sub">Du kannst Firmware-Dateien im Bereich „Firmware-Prüfung“ lokal untersuchen. Es wird kein Flash-Befehl an den Scooter gesendet.</p>
            <div className="row"><button className="btn secondary" onClick={() => setTab("firmware")}>Firmware-Datei prüfen</button><span className="pill">WRITE: DISABLED</span></div>
          </section>}
        </main>
      </div>
      <div className="footer">AERONIX · Service- und Diagnoseoberfläche · Änderungen am Fahrzeug werden nicht vorgenommen.</div>
    </div>
  </div>;
}
