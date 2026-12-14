import React, { useEffect, useState } from "react";
import AeronixSplash from "./AeronixSplash.jsx";
import {
  connectToZt3Candidate,
  getBluetoothErrorMessage,
  getBluetoothSupport,
} from "./bluetooth/zt3Connection.js";

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
.aeronix-app{min-height:100vh;background:#070a0f;color:#eef5fb;font-family:'DM Sans',sans-serif}
.aeronix-app *{box-sizing:border-box}
.aeronix-notice{min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 50% 0%,#15304a 0%,#080d14 55%)}
.aeronix-notice-card{width:min(620px,100%);padding:clamp(24px,5vw,46px);border:1px solid #263b4e;border-radius:18px;background:rgba(12,19,28,.96);box-shadow:0 24px 90px #0008}
.aeronix-kicker{color:#8fcdf4;font-size:10px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
.aeronix-notice h1{font:700 clamp(30px,6vw,48px)/1.05 'Space Grotesk',sans-serif;margin:14px 0}
.aeronix-notice p,.aeronix-card p{color:#9eafbf;font-size:13px;line-height:1.75}
.aeronix-check{display:flex;align-items:flex-start;gap:12px;padding:14px 0;border-top:1px solid #1e2b38;color:#cbd7e2;font-size:13px;line-height:1.55}
.aeronix-check input{accent-color:#8fcdf4;width:17px;height:17px;flex:0 0 auto;margin-top:1px}
.aeronix-primary{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:46px;padding:0 20px;border:1px solid #b7e2ff;border-radius:7px;background:linear-gradient(110deg,#c8ebff,#8fc8ed);color:#07111a;font-weight:700;font-size:11px;letter-spacing:.13em;cursor:pointer}
.aeronix-primary:disabled{opacity:.35;cursor:not-allowed}
.aeronix-dashboard{max-width:1120px;margin:0 auto;padding:34px 24px 60px}
.aeronix-dash-head{display:flex;align-items:center;justify-content:space-between;gap:18px;padding-bottom:24px;border-bottom:1px solid #1b2936}
.aeronix-wordmark{font:700 17px 'Space Grotesk',sans-serif;letter-spacing:.2em}.aeronix-wordmark span{color:#8fcdf4}
.aeronix-device-tag{color:#8498aa;font-size:10px;letter-spacing:.14em}
.aeronix-welcome{padding:42px 0 30px}
.aeronix-welcome h1{font:700 clamp(34px,6vw,58px)/1.02 'Space Grotesk',sans-serif;letter-spacing:-.05em;margin:15px 0}
.aeronix-welcome h1 span{color:#9bdcff}
.aeronix-welcome p{max-width:620px;color:#91a2b3;line-height:1.75;font-size:14px}
.aeronix-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.aeronix-card{border:1px solid #213344;border-radius:12px;background:linear-gradient(145deg,#111c27,#0c131c);padding:22px;min-width:0}
.aeronix-card h2{font:600 16px 'Space Grotesk',sans-serif;margin:0 0 8px}
.aeronix-status{display:flex;align-items:center;gap:9px;color:#a9bac9;font-size:12px;margin:18px 0}
.aeronix-status-dot{width:8px;height:8px;border-radius:50%;background:#738294}
.aeronix-status-dot.on{background:#62d5a5;box-shadow:0 0 12px #62d5a577}
.aeronix-message{margin-top:14px;padding:12px;border:1px solid #26394a;border-radius:8px;color:#a9bdce;background:#0a121a;font-size:12px;line-height:1.6;overflow-wrap:anywhere}
.aeronix-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:18px}
.aeronix-metric{padding:14px;border:1px solid #1d2c3a;border-radius:8px;background:#0b131c;min-width:0}
.aeronix-metric small{display:block;color:#71869a;font-size:9px;letter-spacing:.12em;text-transform:uppercase}
.aeronix-metric strong{display:block;color:#dceaf5;font:600 15px 'Space Grotesk',sans-serif;margin-top:7px;overflow-wrap:anywhere}
.aeronix-muted{color:#71869a!important;font-size:11px!important}
.aeronix-footerline{margin-top:28px;padding-top:18px;border-top:1px solid #1b2936;color:#66798b;font-size:9px;letter-spacing:.14em;display:flex;justify-content:space-between;gap:12px}
@media(max-width:680px){.aeronix-dashboard{padding:22px 17px 40px}.aeronix-grid{grid-template-columns:1fr}.aeronix-dash-head{align-items:flex-start;flex-direction:column}.aeronix-footerline{flex-direction:column}}
`;

export default function App() {
  const [screen, setScreen] = useState("splash");
  const [acceptedRisk, setAcceptedRisk] = useState(false);
  const [acceptedLaw, setAcceptedLaw] = useState(false);
  const [bluetoothState, setBluetoothState] = useState("idle");
  const [bluetoothMessage, setBluetoothMessage] = useState("");
  const [device, setDevice] = useState(null);
  const bluetoothSupport = getBluetoothSupport();

  useEffect(() => {
    if (!device) return undefined;
    const onDisconnected = () => {
      setBluetoothState("idle");
      setBluetoothMessage("Die Bluetooth-Verbindung wurde getrennt.");
      setDevice(null);
    };
    device.addEventListener("gattserverdisconnected", onDisconnected);
    return () => device.removeEventListener("gattserverdisconnected", onDisconnected);
  }, [device]);

  async function connectScooter() {
    if (!bluetoothSupport.supported) {
      setBluetoothState("unsupported");
      setBluetoothMessage(bluetoothSupport.message || "Web Bluetooth wird von diesem Browser nicht unterstützt.");
      return;
    }
    setBluetoothState("connecting");
    setBluetoothMessage("Bluetooth-Geräteauswahl wird geöffnet …");
    try {
      const selected = await connectToZt3Candidate();
      setDevice(selected);
      setBluetoothState("connected");
      setBluetoothMessage(`${selected.name || "Gerät"} ist verbunden. Es wurden noch keine Fahrzeugdaten ausgelesen.`);
    } catch (error) {
      setBluetoothState(error?.name === "NotFoundError" ? "idle" : "error");
      setBluetoothMessage(getBluetoothErrorMessage(error));
    }
  }

  function disconnectScooter() {
    if (device?.gatt?.connected) device.gatt.disconnect();
    else {
      setDevice(null);
      setBluetoothState("idle");
      setBluetoothMessage("Nicht verbunden.");
    }
  }

  return (
    <div className="aeronix-app">
      <style>{css}</style>

      {screen === "splash" && (
        <AeronixSplash onEnter={() => setScreen("notice")} />
      )}

      {screen === "notice" && (
        <main className="aeronix-notice">
          <section className="aeronix-notice-card">
            <div className="aeronix-kicker">AERONIX · SAFETY NOTICE</div>
            <h1>Bevor du fortfährst.</h1>
            <p>Aeronix ist ein unabhängiges Informations- und Verbindungsprojekt. Prüfe vor jeder Fahrt den Zustand deines Scooters und beachte die geltenden Vorschriften.</p>
            <label className="aeronix-check">
              <input type="checkbox" checked={acceptedRisk} onChange={e => setAcceptedRisk(e.target.checked)} />
              <span>Ich habe den Sicherheitshinweis gelesen und verstanden, dass Änderungen am Fahrzeug Risiken verursachen können und die Betriebserlaubnis sowie der Versicherungsschutz beeinträchtigt werden können.</span>
            </label>
            <label className="aeronix-check">
              <input type="checkbox" checked={acceptedLaw} onChange={e => setAcceptedLaw(e.target.checked)} />
              <span>Ich bestätige, dass ich das Fahrzeug nur im rechtlich zulässigen Rahmen nutze und öffentliche Verkehrsflächen nicht mit einem nicht zugelassenen Fahrzeug befahre.</span>
            </label>
            <button className="aeronix-primary" disabled={!acceptedRisk || !acceptedLaw} onClick={() => setScreen("dashboard")}>
              ICH STIMME ZU <span>→</span>
            </button>
            <p className="aeronix-muted">Setze beide Häkchen, um fortzufahren.</p>
          </section>
        </main>
      )}

      {screen === "dashboard" && (
        <main className="aeronix-dashboard">
          <header className="aeronix-dash-head">
            <div className="aeronix-wordmark">AERO<span>NIX</span></div>
            <div className="aeronix-device-tag">ZT3 SERIES · CONTROL CENTER</div>
          </header>

          <section className="aeronix-welcome">
            <div className="aeronix-kicker">● PERSONAL CONTROL CENTER</div>
            <h1>YOUR RIDE.<br /><span>YOUR OVERVIEW.</span></h1>
            <p>Verbinde deinen Scooter, um den Verbindungsstatus zu prüfen. Angezeigt werden nur Informationen, die tatsächlich verfügbar sind – keine erfundenen Messwerte oder Firmware-Erkennungen.</p>
          </section>

          <section className="aeronix-grid">
            <article className="aeronix-card">
              <h2>Bluetooth connection</h2>
              <p>Stelle eine Bluetooth-Verbindung zu einem kompatiblen Gerät her oder trenne die aktuelle Verbindung.</p>
              <div className="aeronix-status">
                <span className={`aeronix-status-dot ${bluetoothState === "connected" ? "on" : ""}`} />
                {bluetoothState === "connected" ? "Connected" : bluetoothState === "connecting" ? "Connecting …" : "Not connected"}
              </div>
              {bluetoothState === "connected"
                ? <button className="aeronix-primary" onClick={disconnectScooter}>DISCONNECT</button>
                : <button className="aeronix-primary" onClick={connectScooter} disabled={bluetoothState === "connecting" || !bluetoothSupport.supported}>CONNECT SCOOTER <span>→</span></button>}
              {bluetoothMessage && <div className="aeronix-message" role="status">{bluetoothMessage}</div>}
              {!bluetoothSupport.supported && <div className="aeronix-message">Bluetooth wird in diesem Browser nicht unterstützt.</div>}
            </article>

            <article className="aeronix-card">
              <h2>Vehicle information</h2>
              <p>Die Verbindung allein bestätigt weder das genaue Modell noch den Zustand oder die installierte Firmware.</p>
              <div className="aeronix-metrics">
                <div className="aeronix-metric"><small>Device</small><strong>{device?.name || "Not detected"}</strong></div>
                <div className="aeronix-metric"><small>Connection</small><strong>{bluetoothState === "connected" ? "Active" : "Inactive"}</strong></div>
                <div className="aeronix-metric"><small>VCU firmware</small><strong>Not read</strong></div>
                <div className="aeronix-metric"><small>MCU firmware</small><strong>Not read</strong></div>
              </div>
            </article>

            <article className="aeronix-card">
              <h2>Diagnostics</h2>
              <p>Eine Bluetooth-Verbindung ist noch keine vollständige Diagnose. Für verlässliche Werte ist eine dokumentierte, unterstützte Datenquelle erforderlich.</p>
              <div className="aeronix-status"><span className="aeronix-status-dot" />No diagnostic data available</div>
              <p className="aeronix-muted">Es werden keine Live-Geschwindigkeit, Temperatur- oder Batteriewerte vorgetäuscht.</p>
            </article>

            <article className="aeronix-card">
              <h2>Safety & legal use</h2>
              <p>Halte dich an die örtlichen Vorschriften und verwende den Scooter nur in einer dafür zugelassenen Konfiguration.</p>
              <div className="aeronix-message">Aeronix ist kein offizielles Produkt von Segway oder Ninebot.</div>
            </article>
          </section>

          <footer className="aeronix-footerline">
            <span>AERONIX © 2026</span>
            <span>INDEPENDENT COMMUNITY PROJECT</span>
          </footer>
        </main>
      )}
    </div>
  );
}
