
import React, { useEffect, useState } from "react";
import {
  Activity, Battery, Bluetooth, ChevronLeft, ChevronRight,
  ChevronDown, Gauge, Zap, Cpu, Settings2, RotateCcw,
  ShieldCheck, Thermometer, Radio, Gamepad2
} from "lucide-react";
import "./aeronix-flow.css";

const SCOOTERS = [
  {
    name: "ZT3 PRO",
    subtitle: "ALL-TERRAIN SERIES",
    image: "https://shop.segway.com/cdn/shop/files/segway-zt3-pro-transparent-side.png?v=1794983641&width=1080"
  },
  {
    name: "MAX G3",
    subtitle: "MAX SERIES",
    image: "https://shop.segway.com/cdn/shop/files/segway-max-g3-transparent-side.png?v=1794983640&width=1080"
  }
];

function ScooterImage({ scooter, moving = false }) {
  return (
    <img
      className={`aero-original-scooter ${moving ? "moving" : ""}`}
      src={scooter.image}
      alt={`${scooter.name} side view`}
      draggable="false"
    />
  );
}

function Metric({ label, value, unit, icon: Icon }) {
  return (
    <article className="aero-metric">
      <div>
        <span>{label}</span>
        <Icon size={16} />
      </div>
      <strong>
        {value}<small>{unit}</small>
      </strong>
      <em>SIMULATED DATA</em>
    </article>
  );
}

function Slider({ title, value, setValue, max = 100 }) {
  return (
    <div className="aero-control">
      <div className="aero-control-head">
        <div>
          <b>{title}</b>
          <small>Visual demo only</small>
        </div>
        <strong>{value}%</strong>
      </div>
      <input
        type="range"
        min="0"
        max={max}
        step="1"
        value={value}
        onChange={e => setValue(Number(e.target.value))}
      />
      <div className="aero-scale">
        <span>0%</span>
        <span>{Math.round(max / 2)}%</span>
        <span>{max}%</span>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="arcade-stat">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

export default function AeronixInteractiveLab({
  vehicle,
  connection,
  deviceName,
  serialNumber,
  onBack
}) {
  const [page, setPage] = useState("dashboard");

  const initialIndex = vehicle?.name?.includes("ZT3") ? 0 : 1;
  const [scooterIndex, setScooterIndex] = useState(initialIndex);

  const scooter = SCOOTERS[scooterIndex];
  const isDemo = connection !== "connected";

  // Random demo telemetry
  const [telemetry, setTelemetry] = useState({
    speed: 0,
    battery: 84,
    temperature: 36,
    current: 4,
    power: 180,
    voltage: 53.8
  });

  // Visual lab
  const [field, setField] = useState(25);
  const [slew, setSlew] = useState(50);
  const [response, setResponse] = useState(55);
  const [displayLoad, setDisplayLoad] = useState(30);

  // Flash simulation
  const [accepted, setAccepted] = useState(false);
  const [seconds, setSeconds] = useState(3);
  const [unlocked, setUnlocked] = useState(false);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  const [flashType, setFlashType] = useState("VCU + MCU");
  const [vcu, setVcu] = useState("VCU 1.6.4");
  const [mcu, setMcu] = useState("MCU 1.6.2");

  // Mini game
  const [gasHeld, setGasHeld] = useState(false);
  const [gameSpeed, setGameSpeed] = useState(0);
  const [gameResponse, setGameResponse] = useState(50);
  const [gameSettings, setGameSettings] = useState(false);
  const [gameDistance, setGameDistance] = useState(0);
  const [gameHeat, setGameHeat] = useState(28);

  useEffect(() => {
    const timer = setInterval(() => {
      setTelemetry(old => ({
        speed: Math.max(0, Math.min(28, old.speed + (Math.random() * 6 - 3))),
        battery: Math.max(20, Math.min(100, old.battery + (Math.random() * 2 - 1))),
        temperature: Math.max(25, Math.min(60, old.temperature + (Math.random() * 3 - 1.5))),
        current: Math.max(1, Math.min(25, old.current + (Math.random() * 4 - 2))),
        power: Math.max(40, Math.min(1100, old.power + (Math.random() * 120 - 60))),
        voltage: Math.max(45, Math.min(54, old.voltage + (Math.random() * .3 - .15)))
      }));
    }, 1700);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!accepted || seconds <= 0 || unlocked) return;

    const timer = setTimeout(() => {
      setSeconds(s => Math.max(0, s - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [accepted, seconds, unlocked]);

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      setProgress(old => {
        if (old >= 100) {
          setRunning(false);
          setFinished(true);
          return 100;
        }
        return Math.min(100, old + 1);
      });
    }, 100);

    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    const timer = setInterval(() => {
      setGameSpeed(old => {
        const target = gasHeld ? 5 + gameResponse * .23 : 0;
        const next = old + (target - old) * (gasHeld ? .045 : .065);
        const speed = Math.max(0, Math.min(28, next));

        if (gasHeld) {
          setGameDistance(d => d + speed / 50000);
        }

        setGameHeat(h =>
          Math.max(25, Math.min(55, h + (gasHeld ? .025 : -.02)))
        );

        return speed;
      });
    }, 50);

    return () => clearInterval(timer);
  }, [gasHeld, gameResponse]);

  function changeScooter(direction) {
    setScooterIndex(old => (old + direction + SCOOTERS.length) % SCOOTERS.length);
  }

  function openFlash() {
    setAccepted(false);
    setSeconds(3);
    setUnlocked(false);
    setFinished(false);
    setCancelled(false);
    setPage("flash");
  }

  function startFlash() {
    setProgress(0);
    setFinished(false);
    setCancelled(false);
    setPage("flash-running");
    setRunning(true);
  }

  function cancelFlash() {
    setRunning(false);
    setCancelled(true);
    setFinished(false);
  }

  function resetGame() {
    setGasHeld(false);
    setGameSpeed(0);
    setGameDistance(0);
    setGameHeat(28);
  }

  function resetLab() {
    setField(25);
    setSlew(50);
    setResponse(55);
    setDisplayLoad(30);
  }

  return (
    <main className="aeronix-flow lab-screen">

      <style>{`
        .aero-original-scooter {
          display:block;
          width:100%;
          height:100%;
          object-fit:contain;
          object-position:center;
          filter:drop-shadow(0 15px 25px #000b);
          user-select:none;
          -webkit-user-drag:none;
          transition:opacity .3s;
        }

        .aero-original-scooter.moving {
          animation:aeroScooterMove .3s ease-in-out infinite alternate;
        }

        @keyframes aeroScooterMove {
          from { transform:translateY(0); }
          to { transform:translateY(-3px); }
        }

        .aero-demo-vehicle {
          position:relative;
          height:clamp(125px,25vw,190px);
          width:100%;
          max-width:560px;
          margin:8px auto;
          display:flex;
          align-items:center;
          justify-content:center;
          overflow:hidden;
        }

        .aero-demo-small {
          width:100%;
          height:95px;
          display:flex;
          align-items:center;
          justify-content:center;
          overflow:hidden;
          margin:10px 0;
        }

        .aero-demo-small img {
          max-width:100%;
          height:100%;
          object-fit:contain;
        }

        .aero-demo-switch {
          display:flex;
          align-items:center;
          justify-content:center;
          gap:15px;
          margin:10px auto;
        }

        .aero-demo-switch button {
          width:36px;
          height:36px;
          border:1px solid #34516a;
          border-radius:50%;
          background:#102131;
          color:#8bd5ff;
          font-size:20px;
        }

        .aero-demo-switch span {
          color:#8ebbd8;
          font-size:10px;
          letter-spacing:2px;
        }

        .aero-demo-battery {
          max-width:420px;
          margin:8px auto 18px;
          padding:12px 15px;
          background:#091521;
          border:1px solid #304b62;
          border-radius:11px;
        }

        .aero-demo-battery-head {
          display:flex;
          justify-content:space-between;
          align-items:center;
          color:#a6c5dc;
          font-size:10px;
        }

        .aero-demo-battery-head strong {
          color:#8bd5ff;
          font-size:20px;
        }

        .aero-demo-battery-track {
          height:6px;
          margin-top:10px;
          background:#263b4c;
          border-radius:8px;
          overflow:hidden;
        }

        .aero-demo-battery-track i {
          display:block;
          height:100%;
          background:linear-gradient(90deg,#42bd9a,#a0f0d0);
          border-radius:8px;
          transition:width .4s;
        }

        .aero-four-nav {
          grid-template-columns:repeat(4,1fr)!important;
        }

        .arcade-box {
          margin:22px 0 35px;
          padding:15px;
          border:1px solid #31516a;
          border-radius:16px;
          background:linear-gradient(145deg,#14283a,#08111b);
        }

        .arcade-heading,.arcade-top {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:12px;
        }

        .arcade-heading h3 {
          margin:5px 0;
          font:600 19px "Space Grotesk";
        }

        .arcade-screen,.ride-scene {
          position:relative;
          height:180px;
          overflow:hidden;
          border:1px solid #34536b;
          border-radius:12px;
          background:linear-gradient(#17344c 0%,#315a70 67%,#273b48 67%);
        }

        .arcade-sun {
          position:absolute;
          top:18px;
          right:14%;
          width:27px;
          height:27px;
          border-radius:50%;
          background:#ffe0a0;
          box-shadow:0 0 30px #ffe0a077;
        }

        .arcade-cloud {
          position:absolute;
          width:65px;
          height:16px;
          border-radius:20px;
          background:#d9eaf0bb;
        }

        .arcade-cloud.one {
          top:35px;
          left:20%;
        }

        .arcade-cloud.two {
          top:65px;
          right:20%;
        }

        .arcade-ground {
          position:absolute;
          z-index:2;
          bottom:0;
          left:0;
          right:0;
          height:34%;
          background:linear-gradient(#354b58,#111c25);
          border-top:4px solid #9aafbd;
        }

        .arcade-ground:after {
          content:"";
          position:absolute;
          left:0;
          right:0;
          top:48%;
          height:4px;
          background:repeating-linear-gradient(90deg,#e9edf0 0 38px,transparent 38px 78px);
          animation:arcadeRoad .55s linear infinite;
        }

        @keyframes arcadeRoad {
          to { transform:translateX(-78px); }
        }

        .ride-scooter {
          position:absolute;
          z-index:4;
          left:50%;
          bottom:18%;
          width:65%;
          height:48%;
          transform:translateX(-50%);
        }

        .arcade-controls {
          display:grid;
          grid-template-columns:1fr auto;
          gap:10px;
          margin-top:13px;
        }

        .arcade-gas {
          min-height:52px;
          border:1px solid #398ac0;
          border-radius:11px;
          color:white;
          font-weight:800;
          background:linear-gradient(100deg,#1685d5,#4abaff);
          touch-action:none;
          user-select:none;
        }

        .arcade-stats {
          display:grid;
          grid-template-columns:repeat(3,1fr);
          gap:8px;
          margin-top:12px;
        }

        .arcade-stat {
          padding:10px 7px;
          border:1px solid #293f51;
          border-radius:9px;
          background:#0b1722;
        }

        .arcade-stat span {
          display:block;
          color:#8199ad;
          font-size:8px;
        }

        .arcade-stat b {
          display:block;
          margin-top:5px;
          color:#a9e3ff;
          font-size:15px;
        }

        .arcade-settings {
          display:grid;
          gap:12px;
          margin-top:15px;
          padding:15px;
          border:1px solid #2b465b;
          border-radius:12px;
          background:#0b1722;
        }

        .arcade-settings label {
          display:grid;
          gap:7px;
          color:#9bb2c5;
          font-size:10px;
        }

        .arcade-settings input {
          width:100%;
          accent-color:#52baff;
        }

        .run-scene {
          position:relative;
          height:clamp(230px,50vw,360px);
          margin:18px 0;
          overflow:hidden;
          border-radius:15px;
          border:1px solid #34536b;
          background:linear-gradient(#17364e 0%,#315a70 67%,#263d4a 67%);
        }

        .run-progress {
          padding:14px;
          border:1px solid #2b465b;
          border-radius:12px;
          background:#101e2b;
        }

        .run-progress-head {
          display:flex;
          justify-content:space-between;
          color:#91aabd;
          font-size:10px;
        }

        .run-progress-head b {
          color:#8bd5ff;
          font-size:21px;
        }

        .run-bar {
          height:8px;
          margin-top:12px;
          background:#263d50;
          border-radius:10px;
          overflow:hidden;
        }

        .run-bar i {
          display:block;
          height:100%;
          background:linear-gradient(90deg,#258bdf,#8bd5ff);
          transition:width .1s;
        }

        .flash-running {
          max-width:900px;
          margin:auto;
        }

        .flash-version {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:12px;
          margin:15px 0;
        }

        .flash-version label {
          display:grid;
          gap:8px;
          color:#9db5c8;
          font-size:10px;
        }

        .flash-version select {
          padding:12px;
          border:1px solid #34516a;
          border-radius:9px;
          background:#0d1b28;
          color:#eaf5ff;
        }

        .flash-choice {
          display:grid;
          gap:9px;
          margin:15px 0;
        }

        .flash-choice button {
          padding:14px;
          border:1px solid #34516a;
          border-radius:10px;
          background:#102131;
          color:#eaf5ff;
          text-align:left;
        }

        .flash-choice button.selected {
          border-color:#6bc8ff;
          background:#18364d;
        }

        .aero-cancel {
          width:100%;
          min-height:48px;
          border:1px solid #e34d63;
          border-radius:9px;
          background:#8e2638;
          color:white;
          font-weight:800;
        }

        .aero-demo-note {
          margin-top:16px;
          color:#8299ad;
          font-size:9px;
          line-height:1.7;
        }

        @media(max-width:700px) {
          .aero-metrics-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
          .aero-lab-grid { grid-template-columns:1fr; }
          .aero-flash-callout { grid-template-columns:1fr; }
          .flash-version { grid-template-columns:1fr 1fr; }
          .arcade-stats { grid-template-columns:repeat(2,1fr); }
        }
      `}</style>

      <header className="flow-header">
        <button onClick={onBack}>
          <ChevronLeft size={15}/> GARAGE
        </button>
        <b>AERONIX</b>
        <span>{isDemo ? "DEMO ENVIRONMENT" : "DEVICE LINKED"}</span>
      </header>

      {/* DASHBOARD */}
      {page === "dashboard" && (
        <>
          <section className="aero-vehicle-hero">

            <div className="aero-hero-copy">
              <span className="flow-eyebrow">YOUR SELECTED VEHICLE</span>
              <h1>{scooter.name}</h1>
              <p>{scooter.subtitle} · {isDemo ? "DEMO MODE" : "BLUETOOTH"}</p>
              <div className="aero-glow-line"/>
            </div>

            <div className="aero-demo-vehicle">
              <ScooterImage scooter={scooter}/>
            </div>

            <div className="aero-demo-switch">
              <button onClick={() => changeScooter(-1)}>‹</button>
              <span>{scooter.name}</span>
              <button onClick={() => changeScooter(1)}>›</button>
            </div>

            <div className="aero-demo-battery">
              <div className="aero-demo-battery-head">
                <span><Battery size={15}/> BATTERY LEVEL</span>
                <strong>{Math.round(telemetry.battery)}%</strong>
              </div>
              <div className="aero-demo-battery-track">
                <i style={{width:telemetry.battery+"%"}}/>
              </div>
            </div>
          </section>

          <section className="aero-page">
            <div className="aero-section-title">
              <div>
                <span className="flow-eyebrow">LIVE OVERVIEW</span>
                <h2>Vehicle Status</h2>
              </div>
              <span className="aero-demo-pill">SIMULATION</span>
            </div>

            <div className="aero-metrics-grid">
              <Metric label="SPEED" value={telemetry.speed.toFixed(1)} unit=" km/h" icon={Gauge}/>
              <Metric label="BATTERY" value={Math.round(telemetry.battery)} unit="%" icon={Battery}/>
              <Metric label="MOTOR TEMP" value={telemetry.temperature.toFixed(1)} unit=" °C" icon={Thermometer}/>
              <Metric label="CURRENT" value={telemetry.current.toFixed(1)} unit=" A" icon={Activity}/>
              <Metric label="MOTOR POWER" value={Math.round(telemetry.power)} unit=" W" icon={Zap}/>
              <Metric label="VOLTAGE" value={telemetry.voltage.toFixed(1)} unit=" V" icon={Radio}/>
            </div>

            <article className="aero-flash-callout">
              <div>
                <span className="flow-eyebrow">VIRTUAL ENVIRONMENT</span>
                <h2>Flash Center</h2>
                <p>Separate Flash-Seite mit Versionsauswahl und abbrechbarer Animation.</p>
              </div>
              <button className="flow-primary" onClick={openFlash}>
                OPEN FLASH MENU →
              </button>
            </article>

            {isDemo && (
              <article className="arcade-box">
                <div className="arcade-heading">
                  <div>
                    <span className="flow-eyebrow">AERONIX ARCADE</span>
                    <h3>Mini Ride</h3>
                    <small>Virtual environment</small>
                  </div>
                  <Gamepad2 color="#78caff" size={25}/>
                </div>

                <div className="arcade-screen">
                  <div className="arcade-sun"/>
                  <div className="arcade-cloud one"/>
                  <div className="arcade-cloud two"/>
                  <div className="arcade-ground"/>
                  <div className="ride-scooter">
                    <ScooterImage scooter={scooter} moving={gasHeld}/>
                  </div>
                </div>

                <button className="flow-primary" style={{marginTop:14}} onClick={() => setPage("game")}>
                  OPEN MINI RIDE →
                </button>
              </article>
            )}
          </section>
        </>
      )}

      {/* LAB */}
      {page === "lab" && (
        <section className="aero-page">
          <div className="aero-section-title">
            <div>
              <span className="flow-eyebrow">VIRTUAL CONTROLS</span>
              <h2>Performance Lab</h2>
            </div>
            <Settings2 color="#75c9ff"/>
          </div>

          <div className="aero-lab-grid">
            <article className="aero-panel">
              <h3>Visual Parameters</h3>

              <Slider title="Field Lab Intensity" value={field} setValue={setField}/>
              <Slider title="Current Display" value={slew} setValue={setSlew}/>
              <Slider title="Response Animation" value={response} setValue={setResponse}/>
              <Slider title="Visual Load" value={displayLoad} setValue={setDisplayLoad}/>

              <div className="aero-readout">
                <span>VISUAL LAB LEVEL</span>
                <b>{field}%</b>
                <small>Nur die Darstellung dieser Demo wird verändert.</small>
              </div>

              <button className="aero-reset" onClick={resetLab}>
                <RotateCcw size={14}/> RESET
              </button>
            </article>

            <article className="aero-panel">
              <h3>Simulated Telemetry</h3>

              <div className="aero-device-row">
                <span>Current</span>
                <b>{telemetry.current.toFixed(1)} A</b>
              </div>
              <div className="aero-device-row">
                <span>Motor Power</span>
                <b>{Math.round(telemetry.power)} W</b>
              </div>
              <div className="aero-device-row">
                <span>Motor Temperature</span>
                <b>{telemetry.temperature.toFixed(1)} °C</b>
              </div>
              <div className="aero-device-row">
                <span>Speed Display</span>
                <b>{telemetry.speed.toFixed(1)} km/h</b>
              </div>
              <div className="aero-device-row">
                <span>Battery</span>
                <b>{Math.round(telemetry.battery)}%</b>
              </div>

              <p className="aero-demo-note">
                Diese Anzeigen werden zufällig simuliert und sind keine Messungen
                am Fahrzeug.
              </p>
            </article>
          </div>
        </section>
      )}

      {/* FLASH MENU */}
      {page === "flash" && (
        <section className="aero-flash-page">
          <div className="aero-flash-top">
            <button onClick={() => setPage("dashboard")}>
              <ChevronLeft size={16}/> DASHBOARD
            </button>
            <span>VIRTUAL FLASH CENTER</span>
          </div>

          {!unlocked ? (
            <article className="aero-flash-gate">
              <ShieldCheck size={32}/>
              <span className="flow-eyebrow">DEMO NOTICE</span>
              <h1>Virtual Environment</h1>
              <p>Nur eine lokale Animation. Es werden keine Firmware-Dateien übertragen.</p>

              <label>
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={e => {
                    setAccepted(e.target.checked);
                    setSeconds(3);
                  }}
                />
                Ich habe verstanden, dass dies nur eine visuelle Demo ist.
              </label>

              <button
                className="flow-primary"
                disabled={!accepted || seconds > 0}
                onClick={() => setUnlocked(true)}
              >
                {!accepted ? "BITTE BESTÄTIGEN" : seconds > 0 ? `BITTE WARTEN · ${seconds}` : "CONTINUE →"}
              </button>
            </article>
          ) : (
            <>
              <div className="aero-flash-heading">
                <span className="flow-eyebrow">{scooter.name} / VIRTUAL</span>
                <h1>Flash Center</h1>
                <p>Alle Vorgänge sind ausschließlich Animationen.</p>
              </div>

              <article className="aero-flash-selector">
                <div className="aero-version-label">
                  <Cpu size={17}/> VIRTUAL CONTROL CENTER
                </div>

                <div className="flash-choice">
                  {["VCU","MCU","VCU + MCU"].map(item => (
                    <button
                      key={item}
                      className={flashType === item ? "selected" : ""}
                      onClick={() => setFlashType(item)}
                    >
                      {item} FLASH
                    </button>
                  ))}
                </div>

                <div className="flash-version">
                  <label>
                    VCU VERSION
                    <select value={vcu} onChange={e => setVcu(e.target.value)}>
                      {["VCU 1.6.2","VCU 1.6.4"].map(v => <option key={v}>{v}</option>)}
                    </select>
                  </label>

                  <label>
                    MCU VERSION
                    <select value={mcu} onChange={e => setMcu(e.target.value)}>
                      {["MCU 1.5.7","MCU 1.6.0","MCU 1.6.2"].map(v => <option key={v}>{v}</option>)}
                    </select>
                  </label>
                </div>

                <div className="aero-stock-divider">
                  <i/><b>STOCK FLASH DEMO</b><i/>
                </div>

                <p className="aero-demo-note">
                  Virtuelle Auswahl. Es werden keine Firmware-Dateien geladen,
                  verändert oder übertragen.
                </p>

                <button className="flow-primary" onClick={startFlash}>
                  START {flashType} DEMO →
                </button>
              </article>
            </>
          )}
        </section>
      )}

      {/* FLASH ANIMATION */}
      {page === "flash-running" && (
        <section className="flash-running">
          <div className="aero-flash-top">
            <button onClick={() => setPage("flash")}>
              <ChevronLeft size={16}/> FLASH MENU
            </button>
            <span>AERONIX / VIRTUAL PROCESS</span>
          </div>

          <div className="aero-flash-heading">
            <span className="flow-eyebrow">{scooter.name} · {flashType}</span>
            <h1>{cancelled ? "Process cancelled" : finished ? "Demo complete" : "Flashing in progress"}</h1>
            <p>Visual animation only.</p>
          </div>

          <div className="run-progress">
            <div className="run-progress-head">
              <span>VIRTUAL PROGRESS</span>
              <b>{progress}%</b>
            </div>
            <div className="run-bar">
              <i style={{width:progress+"%"}}/>
            </div>
          </div>

          <div className="run-scene">
            <div className="arcade-sun"/>
            <div className="arcade-cloud one"/>
            <div className="arcade-ground"/>
            <div className="ride-scooter">
              <ScooterImage scooter={scooter} moving={running}/>
            </div>
          </div>

          {running ? (
            <button className="aero-cancel" onClick={cancelFlash}>
              CANCEL FLASH
            </button>
          ) : (
            <article className="aero-panel">
              <h3>{cancelled ? "Simulation cancelled" : "Demo finished"}</h3>
              <button className="flow-primary" onClick={() => setPage("flash")}>
                BACK TO FLASH MENU
              </button>
            </article>
          )}
        </section>
      )}

      {/* MINI RIDE */}
      {page === "game" && (
        <section className="aero-page">
          <div className="aero-flash-top">
            <button onClick={() => {
              setGasHeld(false);
              setPage("dashboard");
            }}>
              <ChevronLeft size={16}/> DASHBOARD
            </button>
            <span>AERONIX ARCADE</span>
          </div>

          <div className="aero-flash-heading">
            <span className="flow-eyebrow">MINI RIDE / FREE PLAY</span>
            <h1>Arcade Ride</h1>
            <p>Independent game simulation.</p>
          </div>

          <article className="arcade-box">
            <div className="arcade-top">
              <b>ARCADE ROUTE</b>
              <button className="arcade-reset" onClick={resetGame}>
                <RotateCcw size={16}/>
              </button>
            </div>

            <div className="ride-scene">
              <div className="arcade-sun"/>
              <div className="arcade-cloud one"/>
              <div className="arcade-cloud two"/>
              <div className="arcade-ground"/>
              <div className="ride-scooter">
                <ScooterImage scooter={scooter} moving={gasHeld}/>
              </div>
            </div>

            <div className="arcade-controls">
              <button
                className="arcade-gas"
                onPointerDown={e => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setGasHeld(true);
                }}
                onPointerUp={() => setGasHeld(false)}
                onPointerCancel={() => setGasHeld(false)}
                onLostPointerCapture={() => setGasHeld(false)}
              >
                HOLD TO ACCELERATE
              </button>

              <button className="arcade-reset" onClick={resetGame}>
                <RotateCcw size={16}/>
              </button>
            </div>

            <div className="arcade-stats">
              <Stat label="ARCADE SPEED" value={gameSpeed.toFixed(1)+" km/h"}/>
              <Stat label="CURRENT" value={(gameSpeed*.35).toFixed(1)+" A"}/>
              <Stat label="POWER" value={Math.round(gameSpeed*32)+" W"}/>
              <Stat label="TEMPERATURE" value={gameHeat.toFixed(1)+" °C"}/>
              <Stat label="DISTANCE" value={gameDistance.toFixed(3)+" km"}/>
              <Stat label="RESPONSE" value={gameResponse+"%"}/>
            </div>

            <button
              className="flow-secondary"
              style={{marginTop:15}}
              onClick={() => setGameSettings(v => !v)}
            >
              <Settings2 size={16}/> GAME SETTINGS <ChevronDown size={16}/>
            </button>

            {gameSettings && (
              <div className="arcade-settings">
                <label>
                  GAME RESPONSE · {gameResponse}%
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={gameResponse}
                    onChange={e => setGameResponse(Number(e.target.value))}
                  />
                </label>
              </div>
            )}

            <p className="aero-demo-note">
              Alle Anzeigen sind fiktive Spielwerte. Sie verändern keine
              Scooter-Einstellungen.
            </p>
          </article>
        </section>
      )}

      {/* DEVICE */}
      {page === "device" && (
        <section className="aero-page aero-device">
          <div className="aero-section-title">
            <div>
              <span className="flow-eyebrow">DEVICE INFORMATION</span>
              <h2>Device</h2>
            </div>
            <Bluetooth size={19}/>
          </div>

          <article className="aero-panel">
            <div className="aero-device-status">
              <span className="aero-device-dot"/>
              <div>
                <b>{isDemo ? "Demo Environment" : "Bluetooth linked"}</b>
                <small>{isDemo ? "No live telemetry" : "GATT connection"}</small>
              </div>
            </div>

            <div className="aero-device-row">
              <span>Model</span><b>{scooter.name}</b>
            </div>
            <div className="aero-device-row">
              <span>Device name</span><b>{deviceName || "Not connected"}</b>
            </div>
            <div className="aero-device-row">
              <span>Serial number</span><b>{serialNumber || "Not available"}</b>
            </div>

            <p className="aero-demo-note">
              Bluetooth-Verbindung bedeutet nicht, dass bestätigte
              Fahrzeug-Telemetrie verfügbar ist.
            </p>
          </article>
        </section>
      )}

      {/* BOTTOM NAV */}
      {page !== "flash-running" && page !== "game" && (
        <nav className="aero-bottom-nav aero-four-nav">
          <button
            className={page === "dashboard" ? "active" : ""}
            onClick={() => setPage("dashboard")}
          >
            <span>⌂</span><small>Dashboard</small>
          </button>

          <button
            className={page === "lab" ? "active" : ""}
            onClick={() => setPage("lab")}
          >
            <span>◈</span><small>Lab</small>
          </button>

          <button
            className={page === "flash" ? "active" : ""}
            onClick={openFlash}
          >
            <span>⚡</span><small>Flash</small>
          </button>

          <button
            className={page === "device" ? "active" : ""}
            onClick={() => setPage("device")}
          >
            <span>⌁</span><small>Device</small>
          </button>
        </nav>
      )}

      <footer className="aero-disclaimer">
        AERONIX · DEMO ENVIRONMENT · NO FIRMWARE WRITES
      </footer>
    </main>
  );
}
