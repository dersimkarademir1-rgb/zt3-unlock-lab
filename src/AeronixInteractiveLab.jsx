import React, { useEffect, useState } from "react";
import {
  Activity, Battery, Bluetooth, ChevronLeft, Gauge,
  Zap, Radio, Cpu, Gamepad2, RotateCcw, ShieldCheck
} from "lucide-react";
import "./aeronix-flow.css";

export default function AeronixInteractiveLab({
  vehicle,
  connection,
  deviceName,
  serialNumber,
  onBack
}) {
  const [page, setPage] = useState("dashboard");

  // Statische Demo-Anzeigen: ändern sich nicht zufällig.
  const [battery] = useState(84);
  const [speed] = useState(24);
  const [temperature] = useState(38);
  const [amps] = useState(18);
  const [watts] = useState(420);
  const [voltage] = useState(53.8);

  // Nur visuelle Arcade-Regler, keine Fahrzeugsteuerung.
  const [field, setField] = useState(25);
  const [slew, setSlew] = useState(50);
  const [response, setResponse] = useState(55);
  const [regen, setRegen] = useState(20);

  const [gateAccepted, setGateAccepted] = useState(false);
  const [gateSeconds, setGateSeconds] = useState(3);
  const [flashUnlocked, setFlashUnlocked] = useState(false);

  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [shake, setShake] = useState(false);

  // Minispiel
  const [gasHeld, setGasHeld] = useState(false);
  const [gameSpeed, setGameSpeed] = useState(0);
  const [gameDistance, setGameDistance] = useState(0);

  const model = vehicle?.name || "SELECTED SCOOTER";
  const isDemo = connection !== "connected";

  useEffect(() => {
    if (!gateAccepted || gateSeconds <= 0 || flashUnlocked) return;
    const timer = setTimeout(() => {
      setGateSeconds(v => Math.max(0, v - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [gateAccepted, gateSeconds, flashUnlocked]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setProgress(value => {
        if (value >= 100) {
          setRunning(false);
          setFinished(true);
          return 100;
        }
        return Math.min(100, value + 1);
      });
    }, 100);
    return () => clearInterval(timer);
  }, [running]);

  // Arcade-Gas: ausschließlich für das kleine Spiel.
  useEffect(() => {
    const timer = setInterval(() => {
      setGameSpeed(old => {
        const next = gasHeld
          ? Math.min(65, old + 1.1)
          : Math.max(0, old - 1.8);
        if (gasHeld) setGameDistance(d => d + next / 900);
        return next;
      });
    }, 60);
    return () => clearInterval(timer);
  }, [gasHeld]);

  function openFlash() {
    setGateAccepted(false);
    setGateSeconds(3);
    setFlashUnlocked(false);
    setProgress(0);
    setRunning(false);
    setFinished(false);
    setCancelled(false);
    setPage("flash");
  }

  function startFlashDemo() {
    setProgress(0);
    setFinished(false);
    setCancelled(false);
    setShake(false);
    setPage("flash-running");
    setRunning(true);
  }

  function cancelFlashDemo() {
    setRunning(false);
    setProgress(0);
    setFinished(false);
    setCancelled(true);
    setShake(true);
    window.setTimeout(() => setShake(false), 1500);
  }

  function resetLab() {
    setField(25);
    setSlew(50);
    setResponse(55);
    setRegen(20);
  }

  function resetGame() {
    setGasHeld(false);
    setGameSpeed(0);
    setGameDistance(0);
  }

  return (
    <main className="aeronix-flow lab-screen">
      <style>{`
        .aero-vehicle-hero { margin-bottom:25px; }
        .aero-scooter-wrap {
          height:clamp(125px,25vw,190px);
          max-width:560px;
          margin:4px auto 10px;
        }
        .aero-scooter-wrap img {
          width:90%; height:100%; object-fit:contain;
          animation:none;
        }
        .aero-orbit { opacity:.45; }
        .aero-bottom-nav button { cursor:pointer; }

        .arcade-box {
          margin:38px 0 35px;
          padding:16px;
          border:1px solid #31516a;
          border-radius:17px;
          background:linear-gradient(145deg,#14283a,#08111b);
          box-shadow:0 15px 40px #0005;
        }
        .arcade-heading {
          display:flex; justify-content:space-between;
          align-items:center; gap:10px; margin-bottom:13px;
        }
        .arcade-heading h3 {
          margin:5px 0; font:600 19px "Space Grotesk";
        }
        .arcade-heading small { color:#8199ad; font-size:9px; }
        .arcade-screen {
          position:relative; height:190px; overflow:hidden;
          border:1px solid #34536b; border-radius:12px;
          background:linear-gradient(#17344c 0%,#315a70 67%,#273b48 67%);
          isolation:isolate;
        }
        .arcade-sun {
          position:absolute; top:18px; right:14%;
          width:27px; height:27px; border-radius:50%;
          background:#ffe0a0; box-shadow:0 0 30px #ffe0a077;
        }
        .arcade-cloud {
          position:absolute; width:65px; height:16px;
          border-radius:20px; background:#d9eaf0bb;
        }
        .arcade-cloud:before,.arcade-cloud:after {
          content:""; position:absolute; bottom:4px;
          border-radius:50%; background:inherit;
        }
        .arcade-cloud:before { left:12px; width:22px; height:22px; }
        .arcade-cloud:after { left:34px; width:18px; height:18px; }
        .arcade-cloud.one { top:35px; animation:arcadeCloud 13s linear infinite; }
        .arcade-cloud.two { top:65px; transform:scale(.7); animation:arcadeCloud 19s linear infinite reverse; }
        @keyframes arcadeCloud {
          from { left:110%; }
          to { left:-100px; }
        }
        .arcade-buildings {
          position:absolute; bottom:33%; left:0; height:45%;
          display:flex; align-items:flex-end; gap:7px;
          width:max-content; animation:arcadeBuildings 9s linear infinite;
        }
        .arcade-buildings i {
          display:block; width:35px; height:65%;
          background:linear-gradient(90deg,#263d4c,#587183);
          border-top:3px solid #91a9b8; position:relative;
        }
        .arcade-buildings i:nth-child(2n) { height:95%; width:43px; }
        .arcade-buildings i:after {
          content:""; position:absolute; inset:8px 7px;
          background:repeating-linear-gradient(180deg,#b8d7e455 0 4px,transparent 4px 13px);
        }
        @keyframes arcadeBuildings {
          from { transform:translateX(100vw); }
          to { transform:translateX(-650px); }
        }
        .arcade-ground {
          position:absolute; z-index:2; bottom:0; left:0; right:0;
          height:34%; background:linear-gradient(#354b58,#111c25);
          border-top:4px solid #9aafbd; overflow:hidden;
        }
        .arcade-ground:after {
          content:""; position:absolute; left:0; right:0; top:48%;
          height:4px;
          background:repeating-linear-gradient(90deg,#e9edf0 0 38px,transparent 38px 78px);
          animation:arcadeRoad .55s linear infinite;
        }
        @keyframes arcadeRoad {
          from { transform:translateX(0); }
          to { transform:translateX(-78px); }
        }
        .arcade-player {
          position:absolute; z-index:4; left:50%; bottom:22%;
          width:45%; height:43%; transform:translateX(-50%);
          object-fit:contain; filter:drop-shadow(0 7px 8px #000b);
        }
        .arcade-controls {
          display:grid; grid-template-columns:1fr auto;
          align-items:center; gap:12px; margin-top:14px;
        }
        .arcade-gas {
          min-height:53px; border:1px solid #398ac0;
          border-radius:11px; color:white; font-weight:800;
          letter-spacing:1px;
          background:linear-gradient(100deg,#1685d5,#4abaff);
          touch-action:none; user-select:none;
        }
        .arcade-reset {
          min-height:48px; padding:0 13px;
          border:1px solid #344d61; border-radius:10px;
          background:#122131; color:#b9d1e4;
        }
        .arcade-stats {
          display:grid; grid-template-columns:repeat(3,1fr);
          gap:8px; margin-top:12px;
        }
        .arcade-stat {
          padding:10px 7px; border:1px solid #293f51;
          border-radius:9px; background:#0b1722;
        }
        .arcade-stat span { display:block; color:#8199ad; font-size:8px; }
        .arcade-stat b { display:block; margin-top:5px; color:#a9e3ff; font-size:17px; }
        .arcade-hint { color:#71899c; font-size:9px; margin:12px 0 0; }

        .aero-flash-running-screen { max-width:1000px; margin:auto; }
        .run-scene {
          position:relative; height:clamp(250px,55vw,390px);
          margin:18px 0; overflow:hidden; border-radius:15px;
          border:1px solid #34536b;
          background:linear-gradient(#17364e 0%,#315a70 67%,#263d4a 67%);
          isolation:isolate;
        }
        .run-scene .arcade-player {
          width:min(76%,620px); height:48%; bottom:19%;
        }
        .run-scene .arcade-buildings { animation-duration:8s; }
        .run-scene .arcade-cloud.one { animation-duration:12s; }
        .run-scene .arcade-cloud.two { animation-duration:17s; }
        .run-scene .arcade-ground { height:31%; }
        .run-shake { animation:runShake 1.5s ease-in-out; }
        @keyframes runShake {
          0%,100% { transform:translate(0,0); }
          10%,30%,50%,70%,90% { transform:translateX(-7px); }
          20%,40%,60%,80% { transform:translateX(7px); }
        }
        .run-top {
          display:flex; justify-content:space-between; align-items:center;
          padding:10px 0 16px; border-bottom:1px solid #293e50;
          color:#90a9bc; font-size:9px; letter-spacing:1px;
        }
        .run-title { margin:25px 0 15px; }
        .run-title h1 { font:700 clamp(28px,6vw,42px) "Space Grotesk"; margin:8px 0; }
        .run-progress {
          padding:14px; border:1px solid #2b465b;
          border-radius:12px; background:#101e2b;
        }
        .run-progress-head { display:flex; justify-content:space-between; color:#91aabd; font-size:10px; }
        .run-progress-head b { color:#8bd5ff; font-size:21px; }
        .run-buttons { margin-top:14px; }
        .arcade-field-note {
          padding:12px; border:1px solid #34516a;
          border-radius:9px; color:#91aabd; font-size:10px;
          line-height:1.6; background:#0b1722;
        }
        @media(max-width:700px) {
          .aero-scooter-wrap { height:135px; }
          .arcade-screen { height:175px; }
          .arcade-player { width:58%; }
          .arcade-controls { grid-template-columns:1fr 75px; }
          .run-scene { height:250px; }
          .run-scene .arcade-player { width:88%; height:43%; }
        }
      `}</style>

      <header className="flow-header">
        <button onClick={onBack}><ChevronLeft size={15}/> GARAGE</button>
        <b>AERONIX</b>
        <span>{isDemo ? "DEMO ENVIRONMENT" : "DEVICE LINKED"}</span>
      </header>

      {/* DASHBOARD */}
      {page === "dashboard" && (
        <>
          <section className="aero-vehicle-hero">
            <div className="aero-hero-copy">
              <span className="flow-eyebrow">YOUR SELECTED VEHICLE</span>
              <h1>{model}</h1>
              <p>{vehicle?.subtitle} · {isDemo ? "DEMO MODE" : "BLUETOOTH"}</p>
              <div className="aero-glow-line"/>
            </div>

            <div className="aero-scooter-wrap">
              <div className="aero-orbit"/>
              <img src={vehicle?.image} alt={model}/>
            </div>

            <div className="aero-battery">
              <div><Battery size={17}/><span>BATTERY LEVEL</span></div>
              <strong>{isDemo ? `${battery}%` : "—"}</strong>
              <div className="aero-battery-track">
                <i style={{width:isDemo ? `${battery}%` : "0%"}}/>
              </div>
            </div>
          </section>

          <section className="aero-page">
            <div className="aero-section-title">
              <div>
                <span className="flow-eyebrow">LIVE OVERVIEW</span>
                <h2>Vehicle Status</h2>
              </div>
              <span className="aero-demo-pill">{isDemo ? "SIMULATED DATA" : "NO TELEMETRY"}</span>
            </div>

            <div className="aero-metrics-grid">
              <Metric label="SPEED" value={isDemo ? speed : "—"} unit=" km/h" icon={Gauge}/>
              <Metric label="BATTERY" value={isDemo ? battery : "—"} unit="%" icon={Battery}/>
              <Metric label="TEMPERATURE" value={isDemo ? temperature : "—"} unit="°C" icon={Activity}/>
              <Metric label="CURRENT" value={isDemo ? amps : "—"} unit=" A" icon={Zap}/>
              <Metric label="POWER" value={isDemo ? watts : "—"} unit=" W" icon={Zap}/>
              <Metric label="VOLTAGE" value={isDemo ? voltage.toFixed(1) : "—"} unit=" V" icon={Radio}/>
            </div>

            <article className="aero-flash-callout">
              <div>
                <span className="flow-eyebrow">VIRTUAL ENVIRONMENT</span>
                <h2>Flash Center</h2>
                <p>Öffne das separate Menü für die visuellen Demo-Funktionen.</p>
              </div>
              <button className="flow-primary" onClick={openFlash}>OPEN FLASH MENU →</button>
            </article>

            {/* MINI GAME — ganz unten und mit Abstand */}
            {isDemo && (
              <article className="arcade-box">
                <div className="arcade-heading">
                  <div>
                    <span className="flow-eyebrow">AERONIX ARCADE</span>
                    <h3>Mini Ride</h3>
                    <small>Dein kleines virtuelles Fahrspiel</small>
                  </div>
                  <Gamepad2 color="#78caff" size={25}/>
                </div>

                <div className="arcade-screen">
                  <div className="arcade-sun"/>
                  <div className="arcade-cloud one"/>
                  <div className="arcade-cloud two"/>
                  <div className="arcade-buildings">
                    {Array.from({length:18},(_,i)=><i key={i}/>)}
                  </div>
                  <div className="arcade-ground"/>
                  <img className="arcade-player" src={vehicle?.image} alt="Arcade scooter"/>
                </div>

                <div className="arcade-controls">
                  <button
                    className="arcade-gas"
                    onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setGasHeld(true);}}
                    onPointerUp={()=>setGasHeld(false)}
                    onPointerCancel={()=>setGasHeld(false)}
                    onPointerLeave={()=>setGasHeld(false)}
                  >
                    HOLD TO ACCELERATE
                  </button>
                  <button className="arcade-reset" onClick={resetGame}>
                    <RotateCcw size={16}/>
                  </button>
                </div>

                <div className="arcade-stats">
                  <div className="arcade-stat"><span>GAME SPEED</span><b>{Math.round(gameSpeed)} km/h</b></div>
                  <div className="arcade-stat"><span>VIRTUAL CURRENT</span><b>{Math.round(gameSpeed*.42)} A</b></div>
                  <div className="arcade-stat"><span>GAME POWER</span><b>{Math.round(gameSpeed*18)} pts</b></div>
                </div>
                <p className="arcade-hint">
                  Halte den Gas-Knopf gedrückt. Die Spielwerte sind erfundene Arcade-Werte und keine echten Scooter-Messwerte.
                  Strecke: {gameDistance.toFixed(1)} km
                </p>
              </article>
            )}
          </section>

          <nav className="aero-bottom-nav">
            <button className="active" onClick={()=>setPage("dashboard")}><span>⌂</span><small>Dashboard</small></button>
            <button onClick={openFlash}><span>◈</span><small>Flash Center</small></button>
            <button onClick={()=>setPage("device")}><span>⌁</span><small>Device</small></button>
          </nav>
        </>
      )}

      {/* FLASH CENTER */}
      {page === "flash" && (
        <section className="aero-flash-page">
          <div className="aero-flash-top">
            <button onClick={()=>setPage("dashboard")}><ChevronLeft size={16}/> DASHBOARD</button>
            <span>VIRTUAL FLASH CENTER</span>
          </div>

          {!flashUnlocked ? (
            <article className="aero-flash-gate">
              <ShieldCheck size={32}/>
              <span className="flow-eyebrow">DEMO NOTICE</span>
              <h1>Virtual Environment</h1>
              <p>Alle folgenden Menüs und Animationen sind lokale Simulationen. Es werden keine Firmware-Dateien übertragen.</p>
              <label>
                <input type="checkbox" checked={gateAccepted} onChange={e=>{setGateAccepted(e.target.checked);setGateSeconds(3);}}/>
                Ich habe verstanden, dass dies nur eine visuelle Demo ist.
              </label>
              <button className="flow-primary" disabled={!gateAccepted || gateSeconds>0} onClick={()=>setFlashUnlocked(true)}>
                {!gateAccepted ? "BITTE BESTÄTIGEN" : gateSeconds>0 ? `BITTE WARTEN · ${gateSeconds}` : "CONTINUE →"}
              </button>
            </article>
          ) : (
            <>
              <div className="aero-flash-heading">
                <span className="flow-eyebrow">SELECTED VEHICLE / {model}</span>
                <h1>Flash Center</h1>
                <p>Wähle einen Bereich der virtuellen Umgebung.</p>
              </div>

              <article className="aero-flash-selector">
                <div className="aero-version-label"><Cpu size={17}/><span>VIRTUAL CONTROL CENTER</span></div>

                <button className="flow-primary" onClick={()=>setPage("field-lab")}>
                  OPEN FIELD LAB →
                </button>

                <p className="arcade-field-note">
                  Das Field Lab ist ein reiner UI-Spielplatz. Prozentwerte verändern keine realen Motorparameter.
                </p>

                <div className="aero-stock-divider"><i/><b>FLASH SIMULATION</b><i/></div>

                <button className="flow-primary" onClick={startFlashDemo}>
                  START FLASH DEMO →
                </button>
              </article>
            </>
          )}
        </section>
      )}

      {/* FIELD LAB — nur über Flash Center erreichbar */}
      {page === "field-lab" && (
        <section className="aero-page">
          <div className="aero-flash-top">
            <button onClick={()=>setPage("flash")}><ChevronLeft size={16}/> FLASH CENTER</button>
            <span>ARCADE LAB</span>
          </div>
          <div className="aero-flash-heading">
            <span className="flow-eyebrow">VIRTUAL CONTROLS</span>
            <h1>Field Lab</h1>
            <p>Alle Regler sind nur visuelle Spielparameter.</p>
          </div>

          <article className="aero-panel">
            <DemoSlider title="Field Weakening (Arcade)" value={field} setValue={setField} min={0} max={150} description="Virtueller Effekt · keine reale Einstellung"/>
            <DemoSlider title="Current Slew (Arcade)" value={slew} setValue={setSlew} min={0} max={100}/>
            <DemoSlider title="Response (Arcade)" value={response} setValue={setResponse} min={0} max={100}/>
            <DemoSlider title="Regen (Arcade)" value={regen} setValue={setRegen} min={0} max={100}/>
            <div className="aero-readout">
              <span>ARCADE FIELD LEVEL</span>
              <b>{field}%</b>
              <small>Keine Verbindung zu Motor, Ampere oder Firmware.</small>
            </div>
            <button className="aero-reset" onClick={resetLab}><RotateCcw size={14}/> RESET</button>
          </article>
        </section>
      )}

      {/* EIGENES FLASH-FAHRMENÜ */}
      {page === "flash-running" && (
        <section className={"aero-flash-running-screen" + (shake ? " run-shake" : "")}>
          <div className="run-top">
            <button onClick={()=>setPage("flash")}><ChevronLeft size={16}/> FLASH MENU</button>
            <span>AERONIX / VIRTUAL PROCESS</span>
          </div>
          <div className="run-title">
            <span className="flow-eyebrow">{model}</span>
            <h1>{cancelled ? "Process cancelled" : finished ? "Demo complete" : "Flashing in progress"}</h1>
            <p>Reine Animation · keine Firmware-Übertragung</p>
          </div>
          <div className="run-progress">
            <div className="run-progress-head"><span>VIRTUAL PROGRESS</span><b>{progress}%</b></div>
            <div className="aero-progress"><i style={{width:`${progress}%`}}/></div>
          </div>
          <div className="run-scene">
            <div className="arcade-sun"/>
            <div className="arcade-cloud one"/>
            <div className="arcade-cloud two"/>
            <div className="arcade-buildings">
              {Array.from({length:22},(_,i)=><i key={i}/>)}
            </div>
            <div className="arcade-ground"/>
            <img className="arcade-player" src={vehicle?.image} alt={model}/>
          </div>
          <div className="run-buttons">
            {running ? (
              <button className="aero-cancel" onClick={cancelFlashDemo}>CANCEL FLASH</button>
            ) : (
              <div className={"aero-finished " + (cancelled ? "red" : "")}>
                <span>{cancelled ? "SIMULATION ABGEBROCHEN" : "DEMO ABGESCHLOSSEN"}</span>
                <button onClick={()=>{setProgress(0);setCancelled(false);setFinished(false);setPage("flash");}}>BACK TO FLASH MENU</button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* DEVICE */}
      {page === "device" && (
        <section className="aero-page">
          <div className="aero-section-title">
            <div><span className="flow-eyebrow">DEVICE INFORMATION</span><h2>Device</h2></div>
            <Bluetooth size={19}/>
          </div>
          <article className="aero-panel aero-device">
            <div className="aero-device-row"><span>Status</span><b>{isDemo ? "Demo ohne Verbindung" : "Bluetooth verbunden"}</b></div>
            <div className="aero-device-row"><span>Model</span><b>{model}</b></div>
            <div className="aero-device-row"><span>Device name</span><b>{deviceName || "Not connected"}</b></div>
            <div className="aero-device-row"><span>Serial number</span><b>{serialNumber || "Not available"}</b></div>
            <p>Es werden keine echten Telemetriedaten ausgelesen oder verändert.</p>
          </article>
        </section>
      )}

      <footer className="aero-disclaimer">
        AERONIX DEMO ENVIRONMENT — Virtuelle Anzeigen und Spielwerte. Keine Firmware-Übertragung oder Fahrzeugsteuerung.
      </footer>
    </main>
  );
}

function Metric({label,value,unit,icon:Icon}) {
  return (
    <article className="aero-metric">
      <div><span>{label}</span><Icon size={16}/></div>
      <strong>{value}<small>{unit}</small></strong>
      <em>SIMULATED DISPLAY</em>
    </article>
  );
}

function DemoSlider({title,value,setValue,min=0,max=100,description}) {
  return (
    <div className="aero-control">
      <div className="aero-control-head">
        <div><b>{title}</b><small>{description || "Arcade simulation only"}</small></div>
        <strong>{value}%</strong>
      </div>
      <input type="range" min={min} max={max} step="1" value={value} onChange={e=>setValue(Number(e.target.value))}/>
      <div className="aero-scale"><span>{min}%</span><span>{Math.round((min+max)/2)}%</span><span>{max}%</span></div>
    </div>
  );
}
