
import React, { useEffect, useMemo, useState } from "react";
import AeronixSplash from "./AeronixSplash.jsx";
import AeronixInteractiveLab from "./AeronixInteractiveLab.jsx";
import {
  connectToZt3Candidate,
  getBluetoothErrorMessage,
  getBluetoothSupport,
} from "./bluetooth/zt3Connection.js";

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:#05070b}
button{font:inherit}
.aero{min-height:100vh;background:#05070b;color:#edf5fc;font-family:'DM Sans',sans-serif;position:relative;overflow:hidden}
.aero:before{content:"";position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% -15%,#17334b 0,transparent 55%),linear-gradient(180deg,#070b11,#040609 75%);z-index:0}
.aero-content{position:relative;z-index:1;max-width:1320px;margin:auto;padding:24px clamp(15px,3vw,38px) 42px}
.snow{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:2}
.flake{position:absolute;top:-15px;border-radius:50%;background:#dff3ff;box-shadow:0 0 8px #bde8ff88;animation:fall linear infinite}
@keyframes fall{to{transform:translate3d(35px,110vh,0);opacity:.08}}
.top{display:flex;align-items:center;justify-content:space-between;gap:15px;padding-bottom:18px;border-bottom:1px solid #203040}
.brand{font:700 19px 'Space Grotesk';letter-spacing:.2em}.brand span{color:#8ed5ff}
.tag{color:#8299ac;font-size:9px;letter-spacing:.18em}
.topright{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.pill{display:flex;align-items:center;gap:8px;border:1px solid #294254;background:#0b1721;border-radius:30px;padding:8px 11px;color:#9eb4c6;font-size:9px;letter-spacing:.1em}
.dot{width:7px;height:7px;border-radius:50%;background:#728394}.dot.on{background:#68dfac;box-shadow:0 0 12px #68dfac99}
.btn{border:1px solid #7bc9f3;background:linear-gradient(120deg,#c8efff,#7bc9f3);color:#06111a;border-radius:6px;padding:11px 15px;font-size:9px;font-weight:800;letter-spacing:.12em;cursor:pointer}
.btn:disabled{opacity:.45;cursor:not-allowed}
.btn.alt{background:#0d1a25;border-color:#2b465b;color:#c4e6f8}
.hero{padding:35px 0 23px;display:flex;align-items:flex-end;justify-content:space-between;gap:20px}
.kicker{color:#8ecdf2;font-size:9px;font-weight:700;letter-spacing:.2em}
.hero h1{font:700 clamp(32px,5vw,55px)/.98 'Space Grotesk';letter-spacing:-.06em;margin:12px 0}
.hero h1 span{color:#91d6ff}
.hero p{color:#8ea2b4;font-size:12px;line-height:1.7;max-width:560px;margin:0}
.tabs{display:flex;gap:7px;overflow:auto;padding:0 0 16px;border-bottom:1px solid #1d2c39}
.tabs button{white-space:nowrap;border:1px solid transparent;background:transparent;color:#8095a8;padding:10px 13px;border-radius:6px;font-size:9px;font-weight:700;letter-spacing:.12em;cursor:pointer}
.tabs button.active{border-color:#31536b;background:#102131;color:#c5eaff}
.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:13px;padding-top:18px}
.card{grid-column:span 6;min-width:0;border:1px solid #203444;border-radius:11px;background:linear-gradient(145deg,#101b26ed,#0a1119f2);padding:19px;box-shadow:0 15px 40px #0003}
.card.wide{grid-column:1/-1}
.card h2{font:600 14px 'Space Grotesk';margin:0 0 6px}
.eyebrow{color:#718ba0;font-size:8px;letter-spacing:.17em}
.cardhead{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}
.speedlayout{display:flex;align-items:center;justify-content:center;gap:clamp(20px,5vw,65px);padding:12px 0 3px}
.speedring{width:clamp(210px,30vw,310px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;position:relative;background:conic-gradient(from -220deg,#7dd4ff 0deg,#2c7098 205deg,#172b3a 206deg 280deg,transparent 281deg);padding:9px;box-shadow:0 0 50px #4ba9e51a}
.speedring:before{content:"";position:absolute;inset:9px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#142535,#080e15 70%);border:1px solid #294356}
.speedinner{position:relative;text-align:center}
.speednum{font:600 clamp(58px,9vw,92px)/.95 'Space Grotesk';letter-spacing:-.08em;color:#eff9ff}
.speedunit{color:#92cfee;font-size:11px;letter-spacing:.25em;margin-top:8px}
.speedlabel{color:#71899c;font-size:8px;letter-spacing:.18em;margin-top:16px}
.speedside{min-width:170px;max-width:240px}
.speedside strong{display:block;font:600 17px 'Space Grotesk';margin:8px 0}
.speedside p{color:#8297a9;font-size:10px;line-height:1.65}
.metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-top:17px}
.metric{padding:13px;border:1px solid #1d2d3b;border-radius:7px;background:#09121a;min-width:0}
.metric small{display:block;color:#71889b;font-size:8px;letter-spacing:.12em;text-transform:uppercase}
.metric b{display:block;color:#e3f2fc;font:600 19px 'Space Grotesk';margin-top:8px;overflow-wrap:anywhere}
.metric em{display:block;color:#71899c;font-size:8px;font-style:normal;margin-top:4px}
.status{display:flex;align-items:center;gap:9px;color:#b1c3d1;font-size:10px;margin:14px 0}
.statusdot{width:8px;height:8px;border-radius:50%;background:#75899a}.statusdot.on{background:#68dfac;box-shadow:0 0 10px #68dfac88}
.message{margin-top:12px;padding:11px;border:1px solid #294253;border-radius:7px;background:#09131c;color:#a8c1d2;font-size:10px;line-height:1.6;overflow-wrap:anywhere}
.row{display:flex;justify-content:space-between;gap:12px;padding:13px 0;border-top:1px solid #1c2b37}
.row b{display:block;color:#dcebf5;font-size:10px}.row small{display:block;color:#788fa2;font-size:9px;margin-top:4px}
.readonly{border:1px solid #344858;border-radius:4px;padding:6px 8px;color:#8da5b7;font-size:8px;letter-spacing:.12em;white-space:nowrap}
.empty{padding:19px;border:1px dashed #294154;border-radius:7px;text-align:center;color:#8198aa;font-size:10px;line-height:1.7;margin-top:13px}
.footer{display:flex;justify-content:space-between;gap:12px;margin-top:27px;padding-top:16px;border-top:1px solid #1b2b38;color:#61798d;font-size:8px;letter-spacing:.15em}
.notice{min-height:100vh;display:grid;place-items:center;padding:20px;position:relative;z-index:3;background:radial-gradient(ellipse at 50% 0%,#17344b,#060a10 65%)}
.noticebox{width:min(590px,100%);padding:clamp(22px,5vw,40px);border:1px solid #294456;border-radius:13px;background:#0c151fee;box-shadow:0 25px 90px #0009}
.noticebox h1{font:700 clamp(28px,5vw,43px) 'Space Grotesk';margin:12px 0}
.noticebox p{color:#9aafbf;font-size:11px;line-height:1.7}
.check{display:flex;gap:10px;padding:13px 0;border-top:1px solid #20303d;color:#c4d2dd;font-size:10px;line-height:1.55}
.check input{accent-color:#8ed5ff;flex:0 0 auto}
.panel{min-width:0;border:1px solid #203444;border-radius:11px;background:linear-gradient(145deg,#101b26ed,#0a1119f2);box-shadow:0 15px 40px #0003}
.panel-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:17px}
.panel-top h2{font:600 14px 'Space Grotesk';margin:5px 0 0}
.outline-btn{border:1px solid #34516a;border-radius:6px;padding:9px 12px;background:#101e29;color:#c5eaff;font-size:9px}
@media(max-width:700px){.hero{align-items:flex-start;flex-direction:column}.card{grid-column:1/-1}.speedlayout{flex-direction:column}.speedside{text-align:center;max-width:340px}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.top{align-items:flex-start;flex-direction:column}.footer{flex-direction:column}}
`;

const flakeData = Array.from({length:48},(_,i)=>({
  left:`${(i*37)%100}%`, delay:`-${(i*7)%23}s`,
  duration:`${13+(i*5)%15}s`, size:`${2+(i%4)}px`,
  opacity:.22+(i%5)*.12
}));

export default function App(){
  const [screen,setScreen]=useState("splash");
  const [tab,setTab]=useState("overview");
  const [accepted,setAccepted]=useState(false);
  const [law,setLaw]=useState(false);
  const [device,setDevice]=useState(null);
  const [bluetoothState,setBluetoothState]=useState("idle");
  const [message,setMessage]=useState("");

  const support=useMemo(()=>{
    try{return getBluetoothSupport();}
    catch{return {supported:!!navigator.bluetooth,message:"Bluetooth-Unterstützung konnte nicht ermittelt werden."};}
  },[]);

  const connected=bluetoothState==="connected";

  useEffect(()=>{
    if(!device)return undefined;
    const disconnected=()=>{
      setDevice(null);
      setBluetoothState("idle");
      setMessage("Die Bluetooth-Verbindung wurde getrennt.");
    };
    device.addEventListener?.("gattserverdisconnected",disconnected);
    return()=>device.removeEventListener?.("gattserverdisconnected",disconnected);
  },[device]);

  async function connect(){
    if(!support?.supported){
      setBluetoothState("unsupported");
      setMessage(support?.message||"Web Bluetooth wird von diesem Browser nicht unterstützt.");
      return;
    }
    setBluetoothState("connecting");
    setMessage("Bluetooth-Geräteauswahl wird geöffnet …");
    try{
      const result=await connectToZt3Candidate();
      const selected=result?.device||result?.bluetoothDevice||result;
      setDevice(selected);
      setBluetoothState("connected");
      setMessage(`${selected?.name||"Scooter"} verbunden. Es liegen noch keine bestätigten Telemetriedaten vor.`);
    }catch(error){
      setBluetoothState(error?.name==="NotFoundError"?"idle":"error");
      let readable=error?.message||"Bluetooth-Verbindung fehlgeschlagen.";
      try{readable=getBluetoothErrorMessage(error)||readable;}catch{}
      setMessage(readable);
    }
  }

  function disconnect(){
    if(device?.gatt?.connected)device.gatt.disconnect();
    else{
      setDevice(null);
      setBluetoothState("idle");
      setMessage("Nicht verbunden.");
    }
  }

  return <div className="aero">
    <style>{styles}</style>

    {screen==="splash"&&<AeronixSplash onEnter={()=>setScreen("notice")}/>}

    {screen==="notice"&&<main className="notice">
      <section className="noticebox">
        <div className="kicker">AERONIX · SAFETY NOTICE</div>
        <h1>Bevor du fortfährst.</h1>
        <p>Dieses unabhängige Projekt zeigt Fahrzeugstatus und Diagnoseinformationen für den Ninebot ZT3 Pro. Es führt keine Firmware-Änderungen, Geschwindigkeitsfreischaltungen oder Schreibvorgänge am Scooter aus.</p>
        <label className="check"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/>Ich habe den Sicherheitshinweis gelesen.</label>
        <label className="check"><input type="checkbox" checked={law} onChange={e=>setLaw(e.target.checked)}/>Ich nutze den Scooter ausschließlich im rechtlich zulässigen Rahmen.</label>
        <button className="btn" disabled={!accepted||!law} onClick={()=>setScreen("dashboard")}>ZUM DASHBOARD →</button>
      </section>
    </main>}

    {screen==="dashboard"&&<>
      <div className="snow" aria-hidden="true">
        {flakeData.map((f,i)=><i className="flake" key={i} style={{left:f.left,animationDelay:f.delay,animationDuration:f.duration,width:f.size,height:f.size,opacity:f.opacity}}/>)}
      </div>

      <main className="aero-content">
        <header className="top">
          <div>
            <div className="brand">AERO<span>NIX</span></div>
            <div className="tag">ZT3 PRO · VEHICLE LAB</div>
          </div>
          <div className="topright">
            <div className="pill"><span className={`dot ${connected?"on":""}`}/>{connected?"SCOOTER CONNECTED":"SCOOTER OFFLINE"}</div>
            {connected
              ? <button className="btn alt" onClick={disconnect}>TRENNEN</button>
              : <button className="btn" onClick={connect} disabled={!support?.supported||bluetoothState==="connecting"}>{bluetoothState==="connecting"?"VERBINDE…":"ZT3 VERBINDEN →"}</button>}
          </div>
        </header>

        <section className="hero">
          <div>
            <div className="kicker">● PERSONAL CONTROL CENTER</div>
            <h1>YOUR RIDE.<br/><span>YOUR DATA.</span></h1>
            <p>Ein aufgeräumtes Dashboard für Verbindung, Fahrzeugstatus und Diagnose. Die große Geschwindigkeitsanzeige zeigt ausschließlich echte, bestätigte Messwerte – solange keine Telemetrie verfügbar ist, bleibt sie auf „—“.</p>
          </div>
        </section>

        <nav className="tabs">
          {[
            ["overview","ÜBERSICHT"],
            ["live","LIVE-DATEN"],
            ["vehicle","FAHRZEUG"],
            ["settings","EINSTELLUNGEN"],
            ["diagnostics","DIAGNOSE"],
            ["lab","INTERACTIVE LAB"]
          ].map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}</button>)}
        </nav>

        {tab==="overview"&&<section className="grid">
          <article className="card wide">
            <div className="cardhead"><div><div className="eyebrow">LIVE INSTRUMENT</div><h2>Geschwindigkeit</h2></div><span className="readonly">REAL DATA ONLY</span></div>
            <div className="speedlayout">
              <div className="speedring"><div className="speedinner"><div className="speednum">—</div><div className="speedunit">KM/H</div><div className="speedlabel">NO TELEMETRY</div></div></div>
              <div className="speedside">
                <div className="eyebrow">FAHRZEUGSTATUS</div>
                <strong>{connected?"Verbindung aktiv":"Warte auf Verbindung"}</strong>
                <p>Die Bluetooth-Verbindung allein liefert noch keinen Messwert. Die Anzeige aktualisiert sich erst, wenn eine unterstützte und verifizierte Telemetriequelle vorhanden ist.</p>
                <button className="btn" onClick={connected?disconnect:connect} disabled={!connected&&(!support?.supported||bluetoothState==="connecting")}>{connected?"VERBINDUNG TRENNEN":"SCOOTER VERBINDEN →"}</button>
              </div>
            </div>
            <div className="metrics">
              {[["BATTERIE","—","%"],["MOTOR","—","°C"],["SPANNUNG","—","V"],["LEISTUNG","—","W"]].map(([a,b,c])=><div className="metric" key={a}><small>{a}</small><b>{b}</b><em>{c} · keine Daten</em></div>)}
            </div>
          </article>
          <article className="card">
            <div className="cardhead"><h2>Bluetooth-Verbindung</h2><span className="eyebrow">DEVICE LINK</span></div>
            <div className="status"><span className={`statusdot ${connected?"on":""}`}/>{connected?"Verbunden":bluetoothState==="connecting"?"Verbindung läuft …":"Nicht verbunden"}</div>
            <p className="eyebrow">{device?.name||"NINEBOT ZT3 PRO"}</p>
            {message&&<div className="message" role="status">{message}</div>}
            {!support?.supported&&<div className="message">{support?.message||"Web Bluetooth wird in diesem Browser nicht unterstützt."}</div>}
          </article>
          <article className="card">
            <div className="cardhead"><h2>Steuergeräte</h2><span className="eyebrow">IDENTIFICATION</span></div>
            <div className="row"><div><b>VCU</b><small>Firmware nicht ausgelesen</small></div><span className="readonly">UNKNOWN</span></div>
            <div className="row"><div><b>MCU</b><small>Firmware nicht ausgelesen</small></div><span className="readonly">UNKNOWN</span></div>
          </article>
        </section>}

        {tab==="live"&&<section className="grid">
          <article className="card wide">
            <div className="cardhead"><h2>Live-Telemetrie</h2><span className="eyebrow">SENSOR DATA</span></div>
            <div className="speedlayout">
              <div className="speedring"><div className="speedinner"><div className="speednum">—</div><div className="speedunit">KM/H</div><div className="speedlabel">NO TELEMETRY</div></div></div>
              <div className="speedside"><strong>Keine Messwerte empfangen</strong><p>Es werden keine Werte erfunden oder aus der Bluetooth-Verbindung abgeleitet.</p></div>
            </div>
            <div className="empty">Noch keine bestätigten Sensordaten verfügbar.</div>
          </article>
        </section>}

        {tab==="vehicle"&&<section className="grid">
          <article className="card"><h2>Fahrzeug</h2>
            {[["Modell","Ninebot ZT3 Pro"],["Bluetooth-Gerät",device?.name||"Nicht erkannt"],["VCU-Version","Nicht ausgelesen"],["MCU-Version","Nicht ausgelesen"]].map(([a,b])=><div className="row" key={a}><div><b>{a}</b><small>{b}</small></div><span className="readonly">INFO</span></div>)}
          </article>
          <article className="card"><h2>Batterie & Motor</h2><p className="message">Spannung, Temperatur, Strom und Leistungsdaten werden erst angezeigt, wenn eine unterstützte Schnittstelle echte Messwerte liefert.</p></article>
        </section>}

        {tab==="settings"&&<section className="grid">
          <article className="card wide">
            <h2>Einstellungen</h2>
            <p className="message">Diese Version ist eine reine Anzeige- und Diagnoseoberfläche. Sie verändert keine Controller-, Firmware-, Leistungs- oder Geschwindigkeitseinstellungen.</p>
            {[["Fahrzeugprofil","ZT3 Pro · Anzeige"],["Verbindung","Bluetooth-Status"],["Datenquelle","Nur verifizierte Messwerte"],["Firmware","Keine Schreibfunktion"]].map(([a,b])=><div className="row" key={a}><div><b>{a}</b><small>{b}</small></div><span className="readonly">READ ONLY</span></div>)}
          </article>
        </section>}

        {tab==="diagnostics"&&<section className="grid">
          <article className="card wide">
            <h2>Diagnose</h2>
            <div className="status"><span className="statusdot"/>Noch keine Diagnosewerte empfangen</div>
            <div className="empty">Es wurden keine Fehlercodes ausgelesen. Das bedeutet nicht automatisch, dass das Fahrzeug fehlerfrei ist.</div>
          </article>
        </section>}

        {tab==="lab"&&<AeronixInteractiveLab vehicle="ZT3 PRO"/>}

        <footer className="footer">
          <span>AERONIX © 2026</span>
          <span>INDEPENDENT ZT3 PRO PROJECT · READ ONLY</span>
        </footer>
      </main>
    </>}
  </div>;
}

