import React, { useEffect, useState } from "react";
import {
  Activity, Battery, Bluetooth, Check, Gauge,
  Home, Lightbulb, Menu, Power, Settings,
  Shield, Zap, Thermometer, Cpu, Play, Pause
} from "lucide-react";

const VEHICLES = {
  G3: {
    name: "Ninebot G3 Max",
    model: "G3 MAX",
    image: "/images/g3.png"
  },
  ZT3: {
    name: "Ninebot ZT3 Pro",
    model: "ZT3 PRO",
    image: "/images/zt3.png"
  }
};

const initialTelemetry = {
  speed: 0,
  battery: 84,
  current: 0,
  power: 0,
  temperature: 29
};

export default function App() {
  const [vehicle, setVehicle] = useState("G3");
  const [page, setPage] = useState("Dashboard");
  const [mode, setMode] = useState(null);

  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [deviceName, setDeviceName] = useState("");

  const [lightConfirmed, setLightConfirmed] = useState(false);
  const [lights, setLights] = useState(false);

  const [telemetry, setTelemetry] = useState(initialTelemetry);

  const [flashProgress, setFlashProgress] = useState(0);
  const [flashing, setFlashing] = useState(false);
  const [flashMessage, setFlashMessage] = useState("");

  const [fieldWeakening, setFieldWeakening] = useState(0);
  const [powerLevel, setPowerLevel] = useState(50);
  const [menuOpen, setMenuOpen] = useState(false);

  const currentVehicle = VEHICLES[vehicle];

  // Demo telemetry
  useEffect(() => {
    if (mode !== "demo") return;

    const timer = setInterval(() => {
      setTelemetry({
        speed: Math.floor(Math.random() * 8) + 18,
        battery: Math.floor(Math.random() * 15) + 75,
        current: Math.floor(Math.random() * 8) + 4,
        power: Math.floor(Math.random() * 350) + 350,
        temperature: Math.floor(Math.random() * 8) + 29
      });
    }, 1800);

    return () => clearInterval(timer);
  }, [mode]);

  // Demo flash animation only
  useEffect(() => {
    if (!flashing) return;

    const timer = setInterval(() => {
      setFlashProgress(previous => {
        if (previous >= 100) {
          clearInterval(timer);
          setFlashing(false);
          setFlashMessage("DEMO COMPLETED - NO FIRMWARE WRITTEN");
          return 100;
        }

        return Math.min(previous + 2, 100);
      });
    }, 120);

    return () => clearInterval(timer);
  }, [flashing]);

  // Bluetooth connection
  async function connectBluetooth() {
    if (!navigator.bluetooth) {
      alert("Web Bluetooth is unavailable in this browser.");
      return;
    }

    try {
      setConnecting(true);

      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true
      });

      if (!device.gatt) {
        throw new Error("GATT is unavailable.");
      }

      await device.gatt.connect();

      setConnected(true);
      setMode("connected");
      setDeviceName(device.name || "Unknown scooter");

      // Reset light confirmation after every connection
      setLightConfirmed(false);
      setLights(false);

      // Automatically open the light identification page
      setPage("Lighting");

      device.addEventListener("gattserverdisconnected", () => {
        setConnected(false);
        setMode(null);
        setDeviceName("");
        setLightConfirmed(false);
        setLights(false);
        setPage("Dashboard");
      });

    } catch (error) {
      console.error(error);
      alert("Bluetooth connection failed: " + error.message);
    } finally {
      setConnecting(false);
    }
  }

  function disconnectBluetooth() {
    setConnected(false);
    setMode(null);
    setDeviceName("");
    setLightConfirmed(false);
    setLights(false);
    setPage("Dashboard");
  }

  function startDemo() {
    setConnected(false);
    setMode("demo");
    setPage("Dashboard");
    setLightConfirmed(true);
    setTelemetry(initialTelemetry);
  }

  function changeVehicle(key) {
    if (connected) disconnectBluetooth();

    setVehicle(key);
    setMode(null);
    setPage("Dashboard");
  }

  function startFlashDemo() {
    setFlashProgress(0);
    setFlashMessage("SIMULATION RUNNING");
    setFlashing(true);
  }

  function cancelFlash() {
    setFlashing(false);
    setFlashProgress(0);
    setFlashMessage("DEMO CANCELLED");
  }

  function confirmLight() {
    setLights(!lights);
    setLightConfirmed(true);
  }

  const navItems = [
    { name: "Dashboard", icon: Home },
    { name: "Telemetry", icon: Activity },
    { name: "Performance", icon: Zap },
    { name: "Flash Lab", icon: Cpu },
    { name: "Lighting", icon: Lightbulb },
    { name: "Settings", icon: Settings }
  ];

  function Stat({ icon: Icon, label, value, unit }) {
    return (
      <div className="stat-card">
        <div className="stat-top">
          <span>{label}</span>
          <Icon size={18} />
        </div>
        <div className="stat-value">
          {value}<small>{unit}</small>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">

      <header className="topbar">
        <button className="brand" onClick={() => setPage("Dashboard")}>
          <span className="brand-icon">A</span>
          <span>AERONIX</span>
        </button>

        <div className="top-status">
          <span className={`status-dot ${connected || mode === "demo" ? "green" : ""}`} />
          {connected ? "CONNECTED" : mode === "demo" ? "DEMO MODE" : "STANDBY"}
        </div>

        <button
          className="icon-button mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Menu />
        </button>
      </header>

      <div className="layout">

        <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
          <div className="side-label">MAIN MENU</div>

          {navItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "active" : ""}`}
              onClick={() => {
                setPage(name);
                setMenuOpen(false);
              }}
            >
              <Icon size={18} />
              {name}
            </button>
          ))}

          <div className="sidebar-bottom">
            <Shield size={17} />
            <span>READ-ONLY SAFETY MODE</span>
          </div>
        </aside>

        <main className="main-content">

          {!mode ? (
            <section className="welcome-screen">

              <div className="welcome-heading">
                <span className="eyebrow">AERONIX CONTROL CENTER</span>
                <h1>CONNECT YOUR <span>SCOOTER.</span></h1>
                <p>Select your vehicle to continue.</p>
              </div>

              <div className="vehicle-grid">
                {Object.entries(VEHICLES).map(([key, item]) => (
                  <button
                    key={key}
                    className={`vehicle-card ${vehicle === key ? "selected" : ""}`}
                    onClick={() => changeVehicle(key)}
                  >
                    <div className="vehicle-card-top">
                      <span>{item.model}</span>
                      {vehicle === key && <Check size={18} />}
                    </div>

                    <div className="vehicle-image">
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={e => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <div className="vehicle-placeholder">
                        <span>{key}</span>
                        <small>ADD ORIGINAL SIDE IMAGE</small>
                      </div>
                    </div>

                    <h2>{item.name}</h2>
                    <span className="vehicle-link">
                      SELECT VEHICLE →
                    </span>
                  </button>
                ))}
              </div>

              <div className="connect-options">
                <button
                  className="primary-button"
                  onClick={connectBluetooth}
                  disabled={connecting}
                >
                  <Bluetooth size={19} />
                  {connecting ? "SEARCHING..." : "CONNECT VIA BLUETOOTH"}
                </button>

                <button className="secondary-button" onClick={startDemo}>
                  <Play size={18} />
                  ENTER DEMO MODE
                </button>
              </div>

              <p className="notice">
                Bluetooth compatibility depends on your browser and scooter.
              </p>
            </section>

          ) : (

            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">
                    {currentVehicle.model} / CONTROL CENTER
                  </span>
                  <h1>{page.toUpperCase()}</h1>
                  <p>
                    {mode === "demo"
                      ? "Simulation environment"
                      : deviceName}
                  </p>
                </div>

                <div className="connection-pill">
                  <span className="status-dot green" />
                  {mode === "demo" ? "DEMO" : "CONNECTED"}
                </div>
              </div>

              {page === "Dashboard" && (
                <>
                  <div className="vehicle-banner">
                    <div>
                      <span className="eyebrow">ACTIVE VEHICLE</span>
                      <h2>{currentVehicle.name}</h2>
                      <p>{mode === "demo" ? "Simulation environment" : deviceName}</p>
                    </div>
                    <div className="banner-symbol">
                      <Gauge size={64} />
                    </div>
                  </div>

                  <div className="stats-grid">
                    <Stat icon={Gauge} label="SPEED" value={telemetry.speed} unit="km/h" />
                    <Stat icon={Battery} label="BATTERY" value={telemetry.battery} unit="%" />
                    <Stat icon={Zap} label="CURRENT" value={telemetry.current} unit="A*" />
                    <Stat icon={Activity} label="POWER" value={telemetry.power} unit="W*" />
                    <Stat icon={Thermometer} label="MOTOR TEMP" value={telemetry.temperature} unit="°C*" />
                  </div>

                  <div className="panel">
                    <h3>SYSTEM STATUS</h3>
                    <div className="status-row">
                      <span>Bluetooth</span>
                      <strong>{connected ? "Connected" : "Demo"}</strong>
                    </div>
                    <div className="status-row">
                      <span>Light identification</span>
                      <strong>{lightConfirmed ? "Confirmed" : "Pending"}</strong>
                    </div>
                    <div className="status-row">
                      <span>Firmware operations</span>
                      <strong>Disabled</strong>
                    </div>
                  </div>
                </>
              )}

              {page === "Telemetry" && (
                <div className="panel">
                  <h3>TELEMETRY MONITOR</h3>
                  <div className="stats-grid">
                    <Stat icon={Gauge} label="SPEED" value={telemetry.speed} unit="km/h" />
                    <Stat icon={Battery} label="BATTERY" value={telemetry.battery} unit="%" />
                    <Stat icon={Zap} label="CURRENT" value={telemetry.current} unit="A*" />
                    <Stat icon={Activity} label="POWER" value={telemetry.power} unit="W*" />
                    <Stat icon={Thermometer} label="TEMPERATURE" value={telemetry.temperature} unit="°C*" />
                  </div>
                  <p className="notice">
                    Demo values only. Bluetooth connection does not automatically provide telemetry.
                  </p>
                </div>
              )}

              {page === "Performance" && (
                <div className="panel">
                  <h3>PERFORMANCE LAB</h3>
                  <p className="notice">
                    Visual simulation controls only. No motor commands are sent.
                  </p>

                  <label>FIELD WEAKENING — UI SIMULATION</label>
                  <div className="slider-value">{fieldWeakening}%</div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={fieldWeakening}
                    onChange={e => setFieldWeakening(Number(e.target.value))}
                  />

                  <div className="range-labels">
                    <span>0%</span><span>50%</span><span>100%</span>
                  </div>

                  <label>POWER LEVEL — UI SIMULATION</label>
                  <div className="slider-value">{powerLevel}%</div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={powerLevel}
                    onChange={e => setPowerLevel(Number(e.target.value))}
                  />

                  <div className="safety-notice">
                    <Shield size={20} />
                    Simulation only. No motor-controller writes are enabled.
                  </div>
                </div>
              )}

              {page === "Flash Lab" && (
                <div className="panel flash-panel">
                  <div className="flash-icon"><Cpu size={36} /></div>
                  <h2>FIRMWARE LAB</h2>
                  <p>Visual flashing workflow demonstration.</p>

                  <div className="flash-status">
                    <span>SIMULATION PROGRESS</span>
                    <strong>{flashProgress}%</strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${flashProgress}%` }}
                    />
                  </div>

                  <p className="flash-message">
                    {flashMessage || "READY TO SIMULATE"}
                  </p>

                  {!flashing ? (
                    <button className="primary-button full" onClick={startFlashDemo}>
                      <Play size={18} /> START DEMO FLASH
                    </button>
                  ) : (
                    <button className="danger-button full" onClick={cancelFlash}>
                      <Pause size={18} /> CANCEL SIMULATION
                    </button>
                  )}

                  <div className="safety-notice">
                    <Shield size={20} />
                    No firmware is downloaded or written.
                  </div>
                </div>
              )}

              {page === "Lighting" && (
                <div className="panel lighting-panel">
                  <Lightbulb size={38} />

                  <h2>LIGHT IDENTIFICATION</h2>

                  <p>
                    Bluetooth connection established.
                    Press the button below to confirm your scooter.
                  </p>

                  <div className={`light-preview ${lights ? "lights-on" : ""}`}>
                    <div className="light-scooter">
                      <div className="light-front" />
                      <div className="light-rear" />
                    </div>

                    <span>
                      {lightConfirmed
                        ? "SCOOTER IDENTIFIED"
                        : "WAITING FOR CONFIRMATION"}
                    </span>
                  </div>

                  <button
                    className="primary-button full"
                    onClick={confirmLight}
                  >
                    <Lightbulb size={18} />
                    {lightConfirmed
                      ? "LIGHT TEST AGAIN"
                      : "PRESS LIGHT TO IDENTIFY"}
                  </button>

                  {lightConfirmed && (
                    <button
                      className="secondary-button full"
                      onClick={() => setPage("Dashboard")}
                    >
                      <Check size={18} />
                      CONTINUE TO DASHBOARD
                    </button>
                  )}

                  <div className="safety-notice">
                    <Shield size={20} />
                    This button confirms identification inside AERONIX.
                    Physical scooter lights are not controlled.
                  </div>
                </div>
              )}

              {page === "Settings" && (
                <div className="panel">
                  <h3>SETTINGS</h3>

                  <div className="status-row">
                    <span>Selected scooter</span>
                    <strong>{currentVehicle.model}</strong>
                  </div>

                  <div className="status-row">
                    <span>Connection mode</span>
                    <strong>{mode}</strong>
                  </div>

                  <button
                    className="secondary-button full"
                    onClick={disconnectBluetooth}
                  >
                    <Bluetooth size={18} /> DISCONNECT
                  </button>

                  <button
                    className="danger-button full"
                    onClick={() => {
                      disconnectBluetooth();
                      setMode(null);
                      setPage("Dashboard");
                    }}
                  >
                    EXIT CONTROL CENTER
                  </button>
                </div>
              )}

            </>
          )}

          <footer>
            AERONIX © 2026
            <span>DIAGNOSTIC AND DEMO ENVIRONMENT</span>
          </footer>

        </main>
      </div>
    </div>
  );
}
