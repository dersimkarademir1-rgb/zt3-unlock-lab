import React, { useState } from "react";
import "./aeronix-flow.css";

function DemoSlider({
  title,
  description,
  value,
  unit,
  max,
  onChange
}) {
  return (
    <div className="demo-control">
      <div className="demo-control-heading">
        <div>
          <b>{title}</b>
          <small>{description}</small>
        </div>

        <strong>{value}{unit}</strong>
      </div>

      <input
        type="range"
        min="0"
        max={max}
        value={value}
        onChange={event =>
          onChange(Number(event.target.value))
        }
      />

      <div className="demo-scale">
        <span>0</span>
        <span>{Math.round(max / 2)}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export default function AeronixInteractiveLab({
  vehicle,
  connection,
  deviceName,
  serialNumber,
  onBack,
  onStartFlash
}) {
  const [field, setField] = useState(25);
  const [slew, setSlew] = useState(50);
  const [amps, setAmps] = useState(30);
  const [response, setResponse] = useState(55);
  const [regen, setRegen] = useState(20);
  const [displayPower, setDisplayPower] = useState(65);

  const [activeTab, setActiveTab] = useState("dashboard");

  function reset() {
    setField(25);
    setSlew(50);
    setAmps(30);
    setResponse(55);
    setRegen(20);
    setDisplayPower(65);
  }

  function navigate(id) {
    setActiveTab(id);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  return (
    <main className="aeronix-flow lab-screen">

      <header className="flow-header">
        <button onClick={onBack}>
          ← GARAGE
        </button>

        <b>AERONIX</b>

        <span>CONTROL CENTER</span>
      </header>

      {/* DASHBOARD */}

      <section
        className="dashboard-hero"
        id="dashboard"
      >
        <div className="dashboard-hero-top">
          <div>
            <span className="flow-eyebrow">
              VEHICLE OVERVIEW
            </span>

            <h1>{vehicle.name}</h1>

            <p>{vehicle.subtitle}</p>
          </div>

          <span
            className={
              connection === "connected"
                ? "connection-pill online"
                : "connection-pill demo"
            }
          >
            <i />
            {connection === "connected"
              ? "CONNECTED"
              : "DEMO MODE"}
          </span>
        </div>

        <div className="dashboard-scooter">
          <img
            src={vehicle.image}
            alt={vehicle.name}
          />
        </div>

        <div className="dashboard-vehicle-bottom">
          <span>SEGWAY / AERONIX</span>
          <span>CONTROL CENTER</span>
        </div>
      </section>

      {/* METRICS */}

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="flow-eyebrow">
              LIVE OVERVIEW
            </span>

            <h2>Vehicle Status</h2>
          </div>

          <span className="demo-tag">PREVIEW</span>
        </div>

        <div className="dashboard-metrics">
          <div className="metric-card">
            <span>BATTERY</span>
            <strong>84%</strong>
            <small>Demo value</small>
          </div>

          <div className="metric-card">
            <span>TEMPERATURE</span>
            <strong>38°</strong>
            <small>Demo value</small>
          </div>

          <div className="metric-card">
            <span>AMP DISPLAY</span>
            <strong>{amps} A</strong>
            <small>Simulated</small>
          </div>

          <div className="metric-card">
            <span>POWER DISPLAY</span>
            <strong>{displayPower}%</strong>
            <small>Simulated</small>
          </div>
        </div>
      </section>

      {/* BLUETOOTH DEVICE */}

      <section
        className="dashboard-section"
        id="device"
      >
        <div className="section-heading">
          <div>
            <span className="flow-eyebrow">
              BLUETOOTH INFORMATION
            </span>

            <h2>Device Information</h2>
          </div>
        </div>

        <div className="device-panel">
          <div className="device-status-row">
            <span className="device-icon">⌁</span>

            <div>
              <strong>
                {connection === "connected"
                  ? "Bluetooth verbunden"
                  : "Demo ohne Verbindung"}
              </strong>

              <small>
                {connection === "connected"
                  ? "Gerät wurde ausgewählt"
                  : "Kein Scooter verbunden"}
              </small>
            </div>

            <span className="device-status-dot" />
          </div>

          <div className="device-info-row">
            <span>Gerätename</span>

            <strong>
              {deviceName || "Nicht verfügbar"}
            </strong>
          </div>

          <div className="device-info-row">
            <span>Seriennummer</span>

            <strong>
              {serialNumber || "Nicht bereitgestellt"}
            </strong>
          </div>

          <p className="device-readonly-note">
            Die Seriennummer wird nur angezeigt, wenn das
            Bluetooth-Gerät sie über den standardisierten
            Geräte-Informationsdienst bereitstellt.
          </p>
        </div>
      </section>

      {/* LAB */}

      <section
        className="dashboard-section"
        id="lab"
      >
        <div className="section-heading">
          <div>
            <span className="flow-eyebrow">
              INTERACTIVE ENVIRONMENT
            </span>

            <h2>Performance Lab</h2>
          </div>

          <button
            className="reset-demo"
            onClick={reset}
          >
            ↺ RESET
          </button>
        </div>

        <div className="demo-controls-grid">

          <div className="demo-panel">
            <span className="flow-eyebrow">
              MOTOR VISUALIZER
            </span>

            <h3>Motor Parameters</h3>

            <DemoSlider
              title="Field Weakening"
              description="Nur grafische Demo-Vorschau"
              value={field}
              unit="%"
              max={100}
              onChange={setField}
            />

            <DemoSlider
              title="Current Slew"
              description="Nur grafische Demo-Vorschau"
              value={slew}
              unit="%"
              max={100}
              onChange={setSlew}
            />

            <DemoSlider
              title="Ampere Display"
              description="Simulierter Anzeigewert"
              value={amps}
              unit=" A"
              max={40}
              onChange={setAmps}
            />
          </div>

          <div className="demo-panel">
            <span className="flow-eyebrow">
              RIDE VISUALIZER
            </span>

            <h3>Response & Display</h3>

            <DemoSlider
              title="Response Visualizer"
              description="Nur grafische Vorschau"
              value={response}
              unit="%"
              max={100}
              onChange={setResponse}
            />

            <DemoSlider
              title="Rekuperations-Anzeige"
              description="Simulierter Anzeigewert"
              value={regen}
              unit="%"
              max={100}
              onChange={setRegen}
            />

            <DemoSlider
              title="Power Display"
              description="Virtuelle Leistungsanzeige"
              value={displayPower}
              unit="%"
              max={100}
              onChange={setDisplayPower}
            />
          </div>
        </div>
      </section>

      {/* OPTIONAL VIRTUAL FLASH */}

      <section className="dashboard-section">
        <div className="demo-flash-panel">
          <div>
            <span className="flow-eyebrow">
              VIRTUAL DEMO ENGINE
            </span>

            <h2>Flash Simulation</h2>

            <p>
              Startet nur eine Animation.
              Es werden keine Scooter-Daten verändert.
            </p>
          </div>

          <button
            className="flow-primary"
            onClick={onStartFlash}
          >
            START DEMO ANIMATION →
          </button>
        </div>
      </section>

      <div className="demo-disclaimer">
        AERONIX DEMO ENVIRONMENT — Alle Werte und Regler
        sind Visualisierungen. Es werden keine Einstellungen
        an Motor, Akku, Controller oder Firmware übertragen.
      </div>

      {/* FIXED BOTTOM NAVIGATION */}

      <nav className="aeronix-bottom-nav">
        <button
          className={activeTab === "dashboard" ? "active" : ""}
          onClick={() => navigate("dashboard")}
        >
          <span className="nav-symbol">⌂</span>
          <small>Dashboard</small>
        </button>

        <button
          className={activeTab === "lab" ? "active" : ""}
          onClick={() => navigate("lab")}
        >
          <span className="nav-symbol">◈</span>
          <small>Lab</small>
        </button>

        <button
          className={activeTab === "device" ? "active" : ""}
          onClick={() => navigate("device")}
        >
          <span className="nav-symbol">⌁</span>
          <small>Device</small>
        </button>
      </nav>

    </main>
  );
}
