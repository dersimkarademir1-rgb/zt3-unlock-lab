
import React, { useEffect, useState } from "react";
import {
  Activity, Battery, Bluetooth, ChevronLeft, Gauge, Zap,
  Cpu, Settings2, RotateCcw, ShieldCheck, Thermometer,
  Radio, Gamepad2, CheckCircle2
} from "lucide-react";
import "./aeronix-flow.css";

const SCOOTERS = {
  g3: {
    name: "MAX G3",
    subtitle: "MAX SERIES",
    image: "https://shop.segway.com/cdn/shop/files/segway-max-g3-transparent-side.png?v=1794983640&width=1080"
  },
  zt3: {
    name: "ZT3 PRO",
    subtitle: "ALL-TERRAIN SERIES",
    image: "https://shop.segway.com/cdn/shop/files/segway-zt3-pro-transparent-side.png?v=1794983641&width=1080"
  }
};

function Meter({ name, value, unit, icon: Icon }) {
  return (
    <div className="aero-metric">
      <div><span>{name}</span><Icon size={16}/></div>
      <strong>{value}<small>{unit}</small></strong>
      <em>VIRTUAL TELEMETRY</em>
    </div>
  );
}

function Control({ name, value, setValue, min = 0, max = 100, unit = "%" }) {
  return (
    <div className="aero-control">
      <div className="aero-control-head">
        <b>{name}</b>
        <strong>{value}{unit}</strong>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={e => setValue(Number(e.target.value))}
      />
      <div className="aero-scale">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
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
  const isDemo = connection !== "connected";

  // Scooter is fixed from the initial garage selection.
  const scooterKey = vehicle?.name?.toUpperCase().includes("ZT3")
    ? "zt3" : "g3";
  const scooter = SCOOTERS[scooterKey];

  const [page, setPage] = useState("dashboard");

  // Virtual motor profiles
  const [motor, setMotor] = useState("DE");
  const [flashed, setFlashed] = useState(false);

  // Flash center
  const [flashType, setFlashType] = useState("PERFORMANCE");
  const [flashProgress, setFlashProgress] = useState(0);
  const [flashRunning, setFlashRunning] = useState(false);
  const [flashFinished, setFlashFinished] = useState(false);
  const [flashCancelled, setFlashCancelled] = useState(false);
  const [flashTarget, setFlashTarget] = useState("US");
  const [accepted, setAccepted] = useState(false);
  const [vcu, setVcu] = useState("VCU 1.6.4");
  const [mcu, setMcu] = useState("MCU 1.6.2");

  // Virtual game controls
  const [fieldWeakening, setFieldWeakening] = useState(0);
  const [currentSlew, setCurrentSlew] = useState(40);
  const [acceleration, setAcceleration] = useState(50);
  const [motorLoad, setMotorLoad] = useState(50);
  const [gameSettings, setGameSettings] = useState(true);

  // Virtual game telemetry
  const [gas, setGas] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [battery, setBattery] = useState(84);
  const [temperature, setTemperature] = useState(32);
  const [distance, setDistance] = useState(0);

  // Simulated motor characteristics.
  // These are game values, not real scooter limits or firmware settings.
  const profiles = {
    DE: {
      label: "DE MOTOR",
      power: 700,
      maxDisplay: 45,
      current: 15,
      color: "#78baff"
    },
    US: {
      label: "US MOTOR",
      power: 1100,
      maxDisplay: 65,
      current: 23,
      color: "#6ce4bd"
    }
  };

  const profile = profiles[motor];

  const virtualSpeedLimit = Math.min(
    profile.maxDisplay,
    profile.maxDisplay *
      (0.25 + acceleration / 140 + fieldWeakening / 200)
  );

  const virtualPower = Math.round(
    profile.power * (motorLoad / 100) *
    (0.35 + speed / Math.max(1, profile.maxDisplay))
  );

  const virtualCurrent = (
    profile.current * (motorLoad / 100) *
    (0.35 + speed / Math.max(1, profile.maxDisplay))
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setSpeed(old => {
        const target = gas ? virtualSpeedLimit : 0;
        const response = 0.012 + currentSlew / 1800;
        const next = old + (target - old) * response;
        return Math.max(0, Math.min(profile.maxDisplay, next));
      });

      if (gas) {
        setDistance(d => d + speed / 360000);
        setBattery(b => Math.max(10, b - 0.0008));
        setTemperature(t => Math.min(75, t + 0.012 + motorLoad / 12000));
      } else {
        setTemperature(t => Math.max(25, t - 0.025));
      }
    }, 50);

    return () => clearInterval(timer);
  }, [
    gas, virtualSpeedLimit, currentSlew,
    profile.maxDisplay, motorLoad, speed
  ]);

  useEffect(() => {
    if (!flashRunning) return;

    const timer = setInterval(() => {
      setFlashProgress(old => {
        if (old >= 100) {
          setFlashRunning(false);
          setFlashFinished(true);

          if (flashType === "STOCK") {
            setMotor("DE");
            setFlashed(false);
            setFieldWeakening(0);
            setCurrentSlew(40);
            setAcceleration(50);
            setMotorLoad(50);
          } else {
            setMotor(flashTarget);
            setFlashed(true);
          }

          return 100;
        }

        return Math.min(100, old + 1);
      });
    }, 100);

    return () => clearInterval(timer);
  }, [flashRunning, flashType, flashTarget]);

  function beginFlash(type, target = "DE") {
    setFlashType(type);
    setFlashTarget(target);
    setFlashProgress(0);
    setFlashFinished(false);
    setFlashCancelled(false);
    setFlashRunning(true);
    setPage("flash-running");
  }

  function cancelFlash() {
    setFlashRunning(false);
    setFlashCancelled(true);
    setFlashFinished(false);
  }

  function resetGame() {
    setGas(false);
    setSpeed(0);
    setDistance(0);
    setBattery(84);
    setTemperature(32);
  }

  function resetSettings() {
    setFieldWeakening(0);
    setCurrentSlew(40);
    setAcceleration(50);
    setMotorLoad(50);
  }

  const nav = [
    ["dashboard", "⌂", "Dashboard"],
    ["game", "◉", "Game"],
    ["lab", "◈", "Lab"],
    ["flash", "⚡", "Flash"]
  ];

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
        }

        .aero-demo-vehicle {
          width:100%;
          max-width:560px;
          height:clamp(125px,25vw,190px);
          margin:auto;
          display:flex;
          align-items:center;
          justify-content:center;
          overflow:hidden;
        }

        .aero-demo-battery {
          max-width:420px;
          margin:12px auto 20px;
          padding:13px;
          background:#091521;
          border:1px solid #304b62;
          border-radius:11px;
        }

        .aero-demo-battery-head {
          display:flex;
          justify-content:space-between;
          color:#a6c5dc;
          font-size:11px;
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
        }

        .aero-profile-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:10px;
          margin:15px 0;
        }

        .aero-profile {
          padding:15px;
          text-align:left;
          border:1px solid #34516a;
          border-radius:12px;
          background:#0d1b28;
          color:#dcecff;
        }

        .aero-profile.active {
          border-color:#70caff;
          background:#18344b;
          box-shadow:0 0 15px #48aaff22;
        }

        .aero-profile b {
          display:block;
          font-size:16px;
        }

        .aero-profile small {
          display:block;
          margin-top:7px;
          color:#8eaac0;
        }

        .aero-profile-status {
          display:block;
          margin-top:10px;
          color:#81d9c0;
          font-size:9px;
        }

        .aero-game-scene {
          height:190px;
          position:relative;
          overflow:hidden;
          border:1px solid #34536b;
          border-radius:12px;
          background:linear-gradient(#17344c 0%,#315a70 67%,#273b48 67%);
        }

        .aero-game-sun {
          position:absolute;
          top:20px;
          right:15%;
          width:30px;
          height:30px;
          border-radius:50%;
          background:#ffe0a0;
          box-shadow:0 0 30px #ffe0a077;
        }

        .aero-game-ground {
          position:absolute;
          bottom:0;
          left:0;
          right:0;
          height:34%;
          background:linear-gradient(#354b58,#111c25);
          border-top:4px solid #9aafbd;
        }

        .aero-game-ground:after {
          content:"";
          position:absolute;
          left:0;
          right:0;
          top:48%;
          height:4px;
          background:repeating-linear-gradient(90deg,#e9edf0 0 38px,transparent 38px 78px);
          animation:aeroRoad .55s linear infinite;
        }

        @keyframes aeroRoad {
          to { transform:translateX(-78px); }
        }

        .aero-game-hud {
          position:absolute;
          top:12px;
          left:12px;
          z-index:3;
          color:#fff;
          font-size:10px;
          letter-spacing:2px;
        }

        .aero-game-speed {
          position:absolute;
          z-index:3;
          right:14px;
          bottom:44%;
          color:white;
          font-size:26px;
          font-weight:800;
          text-shadow:0 2px 8px #000;
        }

        .aero-game-controls {
          display:grid;
          grid-template-columns:1fr auto;
          gap:10px;
          margin-top:12px;
        }

        .aero-gas {
          min-height:54px;
          border:1px solid #398ac0;
          border-radius:11px;
          color:white;
          font-weight:800;
          background:linear-gradient(100deg,#1685d5,#4abaff);
          touch-action:none;
          user-select:none;
        }

        .aero-game-stats {
          display:grid;
          grid-template-columns:repeat(2,1fr);
          gap:9px;
          margin-top:12px;
        }

        .aero-game-stat {
          padding:12px;
          border:1px solid #293f51;
          border-radius:9px;
          background:#0b1722;
        }

        .aero-game-stat span {
          display:block;
          color:#8199ad;
          font-size:9px;
        }

        .aero-game-stat b {
          display:block;
          margin-top:6px;
          color:#a9e3ff;
          font-size:19px;
        }

        .aero-game-settings {
          display:grid;
          gap:15px;
          margin-top:15px;
          padding:15px;
          border:1px solid #2b465b;
          border-radius:12px;
          background:#0b1722;
        }

        .aero-flash-card {
          padding:17px;
          margin-top:15px;
          border:1px solid #34516a;
          border-radius:14px;
          background:linear-gradient(145deg,#14283a,#08111b);
        }

        .aero-flash-option {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:10px;
          width:100%;
          padding:15px;
          margin-top:10px;
          border:1px solid #34516a;
          border-radius:10px;
          background:#102131;
          color:#eaf5ff;
          text-align:left;
        }

        .aero-flash-option.active {
          border-color:#70caff;
          background:#18364d;
        }

        .aero-flash-option small {
          display:block;
          color:#8eaac0;
          margin-top:5px;
        }

        .aero-flash-version {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:10px;
          margin:15px 0;
        }

        .aero-flash-version label {
          display:grid;
          gap:8px;
          color:#9db5c8;
          font-size:10px;
        }

        .aero-flash-version select {
          padding:12px;
          border:1px solid #34516a;
          border-radius:9px;
          background:#0d1b28;
          color:white;
        }

        .aero-flash-progress {
          height:9px;
          background:#263d50;
          border-radius:10px;
          overflow:hidden;
          margin:15px 0;
        }

        .aero-flash-progress i {
          display:block;
          height:100%;
          background:linear-gradient(90deg,#258bdf,#8bd5ff);
          transition:width .1s;
        }

        .aero-flash-result {
          padding:20px;
          text-align:center;
          border:1px solid #34516a;
          border-radius:14px;
          background:#0d1b28;
        }

        .aero-flash-result svg {
          color:#78d8b8;
        }

        .aero-flash-cancel {
          width:100%;
          min-height:48px;
          border:1px solid #e34d63;
          border-radius:9px;
          background:#8e2638;
          color:white;
          font-weight:800;
        }

        .aero-demo-note {
          margin-top:14px;
          color:#8299ad;
          font-size:9px;
          line-height:1.7;
        }

        .aero-bottom-nav {
          grid-template-columns:repeat(4,1fr)!important;
        }

        @media(max-width:700px) {
          .aero-metrics-grid {
            grid-template-columns:repeat(2,minmax(0,1fr));
          }

          .aero-lab-grid {
            grid-template-columns:1fr;
          }
        }
      `}</style>

      <header className="flow-header">
        <button onClick={onBack}>
          <ChevronLeft size={15}/> GARAGE
        </button>
        <b>AERONIX</b>
        <span>{isDemo ? "DEMO MODE" : "DEVICE LINKED"}</span>
      </header>

      {/* DASHBOARD: ORIGINAL SCOOTER PHOTO ONLY HERE */}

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
              <img
                className="aero-original-scooter"
                src={scooter.image}
                alt={scooter.name}
              />
            </div>

            <div className="aero-demo-battery">
              <div className="aero-demo-battery-head">
                <span>BATTERY LEVEL</span>
                <strong>{Math.round(battery)}%</strong>
              </div>
              <div className="aero-demo-battery-track">
                <i style={{width:battery+"%"}}/>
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
              <Meter name="SPEED" value={speed.toFixed(1)} unit=" km/h" icon={Gauge}/>
              <Meter name="BATTERY" value={Math.round(battery)} unit="%" icon={Battery}/>
              <Meter name="MOTOR TEMP" value={temperature.toFixed(1)} unit=" °C" icon={Thermometer}/>
              <Meter name="CURRENT" value={virtualCurrent.toFixed(1)} unit=" A" icon={Activity}/>
              <Meter name="MOTOR POWER" value={virtualPower} unit=" W" icon={Zap}/>
              <Meter name="VOLTAGE" value="53.8" unit=" V" icon={Radio}/>
            </div>

            <article className="aero-flash-callout">
              <div>
                <span className="flow-eyebrow">VIRTUAL ENVIRONMENT</span>
                <h2>Flash Center</h2>
                <p>Stock, DE and US demo profiles.</p>
              </div>
              <button className="flow-primary" onClick={() => {
                setAccepted(false);
                setPage("flash");
              }}>
                OPEN FLASH CENTER →
              </button>
            </article>
          </section>
        </>
      )}

      {/* GAME: NO SCOOTER PHOTO */}

      {page === "game" && (
        <section className="aero-page">
          <div className="aero-flash-top">
            <button onClick={() => {
              setGas(false);
              setPage("dashboard");
            }}>
              <ChevronLeft size={16}/> DASHBOARD
            </button>
            <span>AERONIX ARCADE</span>
          </div>

          <div className="aero-flash-heading">
            <span className="flow-eyebrow">VIRTUAL RIDE</span>
            <h1>Mini Ride</h1>
            <p>{motor} MOTOR · {profile.label}</p>
          </div>

          <article className="arcade-box">
            <div className="aero-game-scene">
              <div className="aero-game-sun"/>
              <div className="aero-game-hud">AERONIX / VIRTUAL ROAD</div>
              <div className="aero-game-speed">{speed.toFixed(1)} km/h</div>
              <div className="aero-game-ground"/>
            </div>

            <div className="aero-game-stats">
              <div className="aero-game-stat">
                <span>MOTOR CURRENT</span>
                <b>{virtualCurrent.toFixed(1)} A</b>
              </div>
              <div className="aero-game-stat">
                <span>MOTOR POWER</span>
                <b>{virtualPower} W</b>
              </div>
              <div className="aero-game-stat">
                <span>MOTOR TEMPERATURE</span>
                <b>{temperature.toFixed(1)} °C</b>
              </div>
              <div className="aero-game-stat">
                <span>BATTERY</span>
                <b>{Math.round(battery)}%</b>
              </div>
              <div className="aero-game-stat">
                <span>FIELD WEAKENING</span>
                <b>{fieldWeakening}%</b>
              </div>
              <div className="aero-game-stat">
                <span>DISTANCE</span>
                <b>{distance.toFixed(3)} km</b>
              </div>
            </div>

            <div className="aero-game-controls">
              <button
                className="aero-gas"
                onPointerDown={e => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setGas(true);
                }}
                onPointerUp={() => setGas(false)}
                onPointerCancel={() => setGas(false)}
                onLostPointerCapture={() => setGas(false)}
              >
                HOLD TO ACCELERATE
              </button>

              <button className="aero-reset" onClick={resetGame}>
                <RotateCcw size={16}/>
              </button>
            </div>

            <button
              className="flow-secondary"
              style={{marginTop:16}}
              onClick={() => setGameSettings(v => !v)}
            >
              <Settings2 size={16}/>
              GAME SETTINGS
            </button>

            {gameSettings && (
              <div className="aero-game-settings">
                <div>
                  <span className="flow-eyebrow">MOTOR PROFILE</span>
                  <div className="aero-profile-grid">
                    {["DE","US"].map(item => (
                      <button
                        key={item}
                        className={`aero-profile ${motor === item ? "active" : ""}`}
                        onClick={() => {
                          if (flashed) setMotor(item);
                        }}
                      >
                        <b>{item} MOTOR</b>
                        <small>{profiles[item].label}</small>
                        <span className="aero-profile-status">
                          {motor === item ? "ACTIVE" : flashed ? "SELECT" : "LOCKED"}
                        </span>
                      </button>
                    ))}
                  </div>
                  {!flashed && (
                    <p className="aero-demo-note">
                      Die Profile werden nach einem virtuellen Performance-Flash
                      freigeschaltet.
                    </p>
                  )}
                </div>

                <Control
                  name="FIELD WEAKENING"
                  value={fieldWeakening}
                  setValue={setFieldWeakening}
                />

                <Control
                  name="CURRENT SLEW"
                  value={currentSlew}
                  setValue={setCurrentSlew}
                />

                <Control
                  name="ACCELERATION RESPONSE"
                  value={acceleration}
                  setValue={setAcceleration}
                />

                <Control
                  name="MOTOR LOAD"
                  value={motorLoad}
                  setValue={setMotorLoad}
                />

                <button className="aero-reset" onClick={resetSettings}>
                  <RotateCcw size={14}/> RESET SETTINGS
                </button>
              </div>
            )}

            <p className="aero-demo-note">
              Alle Werte und Einstellungen sind ausschließlich Spielsimulationen.
              Sie verändern weder Controller noch Motor.
            </p>
          </article>
        </section>
      )}

      {/* PERFORMANCE LAB */}

      {page === "lab" && (
        <section className="aero-page">
          <div className="aero-section-title">
            <div>
              <span className="flow-eyebrow">VIRTUAL CONTROLS</span>
              <h2>Performance Lab</h2>
            </div>
            <Settings2 color="#75c9ff"/>
          </div>

          <article className="aero-panel">
            <h3>Active Profile</h3>
            <div className="aero-device-row">
              <span>Motor</span><b>{motor}</b>
            </div>
            <div className="aero-device-row">
              <span>Profile</span><b>{profile.label}</b>
            </div>
            <div className="aero-device-row">
              <span>Flash Status</span><b>{flashed ? "DEMO PROFILE" : "STOCK"}</b>
            </div>
            <div className="aero-device-row">
              <span>Field Weakening</span><b>{fieldWeakening}%</b>
            </div>
            <div className="aero-device-row">
              <span>Current Slew</span><b>{currentSlew}%</b>
            </div>
            <div className="aero-device-row">
              <span>Motor Power</span><b>{virtualPower} W</b>
            </div>
            <div className="aero-device-row">
              <span>Temperature</span><b>{temperature.toFixed(1)} °C</b>
            </div>
          </article>

          <article className="aero-panel" style={{marginTop:15}}>
            <h3>Visual Parameters</h3>
            <Control name="FIELD WEAKENING" value={fieldWeakening} setValue={setFieldWeakening}/>
            <Control name="CURRENT SLEW" value={currentSlew} setValue={setCurrentSlew}/>
            <Control name="ACCELERATION RESPONSE" value={acceleration} setValue={setAcceleration}/>
            <Control name="MOTOR LOAD" value={motorLoad} setValue={setMotorLoad}/>
          </article>
        </section>
      )}

      {/* FLASH CENTER */}

      {page === "flash" && (
        <section className="aero-page">
          <div className="aero-flash-top">
            <button onClick={() => setPage("dashboard")}>
              <ChevronLeft size={16}/> DASHBOARD
            </button>
            <span>FLASH CENTER</span>
          </div>

          <div className="aero-flash-heading">
            <span className="flow-eyebrow">{scooter.name} / VIRTUAL</span>
            <h1>Flash Center</h1>
            <p>Choose your virtual demo profile.</p>
          </div>

          {!accepted ? (
            <article className="aero-flash-card">
              <ShieldCheck size={30}/>
              <h2>Demo Environment</h2>
              <p>Alle Vorgänge sind lokale Simulationen. Es werden keine Firmware-Dateien übertragen.</p>
              <label style={{display:"flex",gap:10,alignItems:"center",marginTop:15}}>
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={e => setAccepted(e.target.checked)}
                />
                I understand this is a simulation.
              </label>
            </article>
          ) : (
            <>
              <article className="aero-flash-card">
                <div className="aero-version-label">
                  <Cpu size={18}/> VIRTUAL MOTOR PROFILES
                </div>

                <button
                  className={`aero-flash-option ${flashTarget === "DE" ? "active" : ""}`}
                  onClick={() => {
                    setFlashTarget("DE");
                    setFlashType("PERFORMANCE");
                  }}
                >
                  <div>
                    <b>DE MOTOR PROFILE</b>
                    <small>German demo configuration</small>
                  </div>
                  {flashTarget === "DE" && <CheckCircle2/>}
                </button>

                <button
                  className={`aero-flash-option ${flashTarget === "US" ? "active" : ""}`}
                  onClick={() => {
                    setFlashTarget("US");
                    setFlashType("PERFORMANCE");
                  }}
                >
                  <div>
                    <b>US MOTOR PROFILE</b>
                    <small>US demo configuration · stronger virtual profile</small>
                  </div>
                  {flashTarget === "US" && <CheckCircle2/>}
                </button>

                <div className="aero-flash-version">
                  <label>
                    VCU VERSION
                    <select value={vcu} onChange={e => setVcu(e.target.value)}>
                      <option>VCU 1.6.2</option>
                      <option>VCU 1.6.4</option>
                    </select>
                  </label>
                  <label>
                    MCU VERSION
                    <select value={mcu} onChange={e => setMcu(e.target.value)}>
                      <option>MCU 1.5.7</option>
                      <option>MCU 1.6.0</option>
                      <option>MCU 1.6.2</option>
                    </select>
                  </label>
                </div>

                <button
                  className="flow-primary"
                  onClick={() => beginFlash("PERFORMANCE",flashTarget)}
                >
                  START {flashTarget} DEMO →
                </button>

                <div style={{marginTop:25}}>
                  <div className="aero-stock-divider">
                    <i/><b>STOCK FLASH</b><i/>
                  </div>

                  <button
                    className="aero-flash-option"
                    onClick={() => beginFlash("STOCK","DE")}
                  >
                    <div>
                      <b>FLASH TO STOCK</b>
                      <small>Reset the virtual profile and game controls</small>
                    </div>
                    <RotateCcw/>
                  </button>
                </div>

                <p className="aero-demo-note">
                  VCU and MCU choices are display-only. No real firmware is
                  flashed, modified or sent to the scooter.
                </p>
              </article>
            </>
          )}
        </section>
      )}

      {/* FLASH PROGRESS AND RESULT */}

      {page === "flash-running" && (
        <section className="aero-page">
          <div className="aero-flash-top">
            <span>AERONIX / VIRTUAL PROCESS</span>
          </div>

          <article className="aero-flash-card">
            <span className="flow-eyebrow">FLASH SIMULATION</span>
            <h1>
              {flashCancelled ? "Cancelled" :
               flashFinished ? "Completed" :
               flashType === "STOCK" ? "Restoring Stock" : "Applying Profile"}
            </h1>

            <p>
              {flashType === "STOCK"
                ? "Virtual stock profile"
                : `${flashTarget} motor profile`}
            </p>

            <div className="aero-flash-progress">
              <i style={{width:flashProgress+"%"}}/>
            </div>

            <div className="run-progress-head">
              <span>PROCESS</span>
              <b>{flashProgress}%</b>
            </div>

            {flashRunning && (
              <button className="aero-flash-cancel" onClick={cancelFlash}>
                CANCEL PROCESS
              </button>
            )}

            {(flashFinished || flashCancelled) && (
              <div className="aero-flash-result" style={{marginTop:18}}>
                {flashFinished && <CheckCircle2 size={35}/>}
                <h2>{flashCancelled ? "Process cancelled" : "Demo complete"}</h2>
                <p>
                  {flashCancelled
                    ? "The virtual process was cancelled."
                    : flashType === "STOCK"
                    ? "Virtual stock profile restored. Game settings reset."
                    : `${flashTarget} demo profile is now active. Virtual game settings unlocked.`}
                </p>
                <button
                  className="flow-primary"
                  onClick={() => setPage("game")}
                >
                  OPEN GAME →
                </button>
                <button
                  className="flow-secondary"
                  style={{marginTop:10}}
                  onClick={() => setPage("flash")}
                >
                  BACK TO FLASH CENTER
                </button>
              </div>
            )}
          </article>
        </section>
      )}

      {/* DEVICE */}

      {page === "device" && (
        <section className="aero-page">
          <div className="aero-section-title">
            <div>
              <span className="flow-eyebrow">DEVICE INFORMATION</span>
              <h2>Device</h2>
            </div>
            <Bluetooth/>
          </div>

          <article className="aero-panel">
            <div className="aero-device-row">
              <span>Model</span><b>{scooter.name}</b>
            </div>
            <div className="aero-device-row">
              <span>Connection</span><b>{isDemo ? "DEMO" : "CONNECTED"}</b>
            </div>
            <div className="aero-device-row">
              <span>Device name</span><b>{deviceName || "Not connected"}</b>
            </div>
            <div className="aero-device-row">
              <span>Serial number</span><b>{serialNumber || "Not available"}</b>
            </div>
          </article>
        </section>
      )}

      {/* BOTTOM MENU */}

      <nav className="aero-bottom-nav">
        {nav.map(([id, symbol, label]) => (
          <button
            key={id}
            className={page === id ? "active" : ""}
            onClick={() => {
              setGas(false);
              setPage(id);
              if (id === "flash") setAccepted(false);
            }}
          >
            <span>{symbol}</span>
            <small>{label}</small>
          </button>
        ))}
      </nav>

      <footer className="aero-disclaimer">
        AERONIX · VIRTUAL ENVIRONMENT · NO FIRMWARE WRITES
      </footer>
    </main>
  );
}
