
import React, { useState } from "react";
import "./aeronix-flow.css";

function DemoSlider({ title, description, value, unit, max, onChange }) {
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
        onChange={event => onChange(Number(event.target.value))}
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
  onBack
}) {
  const [field, setField] = useState(25);
  const [slew, setSlew] = useState(50);
  const [amps, setAmps] = useState(30);
  const [response, setResponse] = useState(55);
  const [regen, setRegen] = useState(20);
  const [displayPower, setDisplayPower] = useState(65);

  function reset() {
    setField(25);
    setSlew(50);
    setAmps(30);
    setResponse(55);
    setRegen(20);
    setDisplayPower(65);
  }

  return (
    <main className="aeronix-flow lab-screen">
      <header className="flow-header">
        <button onClick={onBack}>← ZURÜCK</button>
        <b>AERONIX</b>
        <span>CONTROL CENTER</span>
      </header>

      <section className="lab-vehicle">
        <img src={vehicle.image} alt={vehicle.name} />
        <div>
          <span className="flow-eyebrow">YOUR VEHICLE</span>
          <h1>{vehicle.name}</h1>
          <p>
            {connection === "connected"
              ? "Bluetooth verbunden · Demo-Anzeigen"
              : "Demo Mode · Keine Verbindung"}
          </p>
        </div>
        <span className="demo-tag">DEMO</span>
      </section>

      <div className="lab-title">
        <div>
          <span className="flow-eyebrow">INTERACTIVE ENVIRONMENT</span>
          <h2>Performance Lab</h2>
        </div>
        <button className="reset-demo" onClick={reset}>↺ RESET</button>
      </div>

      <section className="demo-metrics">
        <div><small>BATTERY PREVIEW</small><b>84%</b></div>
        <div><small>TEMPERATURE PREVIEW</small><b>38°C</b></div>
        <div><small>AMP DISPLAY</small><b>{amps} A</b></div>
      </section>

      <section className="demo-controls-grid">
        <div className="demo-panel">
          <span className="flow-eyebrow">MOTOR VISUALIZER</span>
          <h3>Motor Parameters</h3>

          <DemoSlider
            title="Field Weakening"
            description="Reine grafische Vorschau"
            value={field}
            unit="%"
            max={100}
            onChange={setField}
          />

          <DemoSlider
            title="Current Slew"
            description="Reine grafische Vorschau"
            value={slew}
            unit="%"
            max={100}
            onChange={setSlew}
          />

          <DemoSlider
            title="Ampere-Anzeige"
            description="Simulierter Anzeigewert"
            value={amps}
            unit=" A"
            max={40}
            onChange={setAmps}
          />
        </div>

        <div className="demo-panel">
          <span className="flow-eyebrow">RIDE VISUALIZER</span>
          <h3>Response & Display</h3>

          <DemoSlider
            title="Response Visualizer"
            description="Reine grafische Vorschau"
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
      </section>

      <div className="demo-disclaimer">
        Alle Regler sind Visualisierungen. Es werden keine Einstellungen an
        Motor, Akku, Controller oder Firmware übertragen.
      </div>
    </main>
  );
}
