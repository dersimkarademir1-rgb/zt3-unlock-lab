
import React, { useEffect, useState } from "react";
import {
  Activity,
  Battery,
  Bluetooth,
  ChevronDown,
  ChevronLeft,
  Cpu,
  Gauge,
  Radio,
  RotateCcw,
  ShieldCheck,
  Zap
} from "lucide-react";
import "./aeronix-flow.css";

function Metric({ label, value, unit, icon: Icon }) {
  return (
    <article className="aero-metric">
      <div>
        <span>{label}</span>
        <Icon size={16} />
      </div>
      <strong>{value}<small>{unit}</small></strong>
      <em>SIMULATED DISPLAY</em>
    </article>
  );
}

function DemoSlider({
  title,
  value,
  setValue,
  min = 0,
  max = 100,
  unit = "%",
  description
}) {
  return (
    <div className="aero-control">
      <div className="aero-control-head">
        <div>
          <b>{title}</b>
          <small>{description || "Lokale Demo-Anzeige"}</small>
        </div>
        <strong>{value}{unit}</strong>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step="1"
        value={value}
        onChange={e => setValue(Number(e.target.value))}
      />

      <div className="aero-scale">
        <span>{min}{unit}</span>
        <span>{Math.round((min + max) / 2)}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

function VersionAccordion({
  title,
  versions,
  open,
  onToggle,
  selected,
  onSelect
}) {
  return (
    <div className="version-group">
      <button
        className={"version-heading " + (open ? "opened" : "")}
        onClick={onToggle}
      >
        <span>
          <b>{title}</b>
          <small>{selected || "Choose a version"}</small>
        </span>
        <ChevronDown
          size={19}
          className={open ? "version-chevron rotated" : "version-chevron"}
        />
      </button>

      {open && (
        <div className="version-options">
          {versions.map(version => (
            <button
              key={version}
              className={
                selected === version
                  ? "version-option selected"
                  : "version-option"
              }
              onClick={() => onSelect(version)}
            >
              <span>{version}</span>
              <small>
                {selected === version ? "SELECTED ✓" : "SELECT"}
              </small>
            </button>
          ))}
        </div>
      )}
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

  const [battery, setBattery] = useState(84);
  const [speed, setSpeed] = useState(24);
  const [temperature, setTemperature] = useState(38);
  const [amps, setAmps] = useState(18);
  const [watts, setWatts] = useState(420);
  const [voltage, setVoltage] = useState(53.8);

  const [field, setField] = useState(25);
  const [slew, setSlew] = useState(50);
  const [response, setResponse] = useState(55);
  const [regen, setRegen] = useState(20);

  const [lightOn, setLightOn] = useState(false);

  const [vcuOpen, setVcuOpen] = useState(true);
  const [mcuOpen, setMcuOpen] = useState(false);
  const [stockVcuOpen, setStockVcuOpen] = useState(false);
  const [stockMcuOpen, setStockMcuOpen] = useState(false);

  const [vcuVersion, setVcuVersion] = useState("");
  const [mcuVersion, setMcuVersion] = useState("");
  const [stockVcuVersion, setStockVcuVersion] = useState("");
  const [stockMcuVersion, setStockMcuVersion] = useState("");

  const [gateAccepted, setGateAccepted] = useState(false);
  const [gateSeconds, setGateSeconds] = useState(3);
  const [flashUnlocked, setFlashUnlocked] = useState(false);

  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  const model = vehicle?.name || "SELECTED SCOOTER";
  const isDemo = connection !== "connected";

  const vcuVersions = ["VCU 1.6.2", "VCU 1.6.4"];
  const mcuVersions = ["MCU 1.5.7", "MCU 1.6.0", "MCU 1.6.2"];

  useEffect(() => {
    if (!isDemo) return;

    const timer = setInterval(() => {
      setBattery(15 + Math.floor(Math.random() * 85));
      setSpeed(Math.floor(Math.random() * 40));
      setTemperature(30 + Math.floor(Math.random() * 25));
      setAmps(1 + Math.floor(Math.random() * 40));
      setWatts(100 + Math.floor(Math.random() * 1000));
      setVoltage(48 + Math.random() * 8);
    }, 2400);

    return () => clearInterval(timer);
  }, [isDemo]);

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
          clearInterval(timer);
          setRunning(false);
          setFinished(true);
          return 100;
        }
        return Math.min(100, value + 1);
      });
    }, 100);

    return () => clearInterval(timer);
  }, [running]);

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
    setRunning(true);
  }

  function cancelFlashDemo() {
    setRunning(false);
    setProgress(0);
    setFinished(false);
    setCancelled(true);
  }

  function resetLab() {
    setField(25);
    setSlew(50);
    setResponse(55);
    setRegen(20);
    setAmps(18);
  }

  function navigate(nextPage) {
    setPage(nextPage);
  }

  return (
    <main className="aeronix-flow lab-screen">
      <header className="flow-header">
        <button onClick={onBack}>
          <ChevronLeft size={15} /> GARAGE
        </button>
        <b>AERONIX</b>
        <span>{isDemo ? "DEMO ENVIRONMENT" : "DEVICE LINKED"}</span>
      </header>

      {/* VEHICLE HERO */}

      <section className="aero-vehicle-hero">
        <div className="aero-hero-copy">
          <span className="flow-eyebrow">
            YOUR SELECTED VEHICLE
          </span>
          <h1>{model}</h1>
          <p>
            {vehicle?.subtitle} · {isDemo ? "DEMO MODE" : "BLUETOOTH"}
          </p>
          <div className="aero-glow-line" />
        </div>

        <div className="aero-scooter-wrap">
          <div className="aero-orbit" />
          <img
            src={vehicle?.image}
            alt={model}
          />
        </div>

        <div className="aero-battery">
          <div>
            <Battery size={17} />
            <span>BATTERY LEVEL</span>
          </div>
          <strong>{isDemo ? `${battery}%` : "—"}</strong>
          <div className="aero-battery-track">
            <i style={{ width: isDemo ? `${battery}%` : "0%" }} />
          </div>
        </div>
      </section>

      {/* BOTTOM NAVIGATION */}

      {page !== "flash" && (
        <nav className="aero-bottom-nav">
          <button
            className={page === "dashboard" ? "active" : ""}
            onClick={() => navigate("dashboard")}
          >
            <span>⌂</span>
            <small>Dashboard</small>
          </button>

          <button
            className={page === "lab" ? "active" : ""}
            onClick={() => navigate("lab")}
          >
            <span>◈</span>
            <small>Lab</small>
          </button>

          <button
            className={page === "device" ? "active" : ""}
            onClick={() => navigate("device")}
          >
            <span>⌁</span>
            <small>Device</small>
          </button>
        </nav>
      )}

      {/* DASHBOARD PAGE */}

      {page === "dashboard" && (
        <section className="aero-page">
          <div className="aero-section-title">
            <div>
              <span className="flow-eyebrow">LIVE OVERVIEW</span>
              <h2>Vehicle Status</h2>
            </div>
            <span className="aero-demo-pill">
              {isDemo ? "DEMO DATA" : "NO TELEMETRY"}
            </span>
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
              <span className="flow-eyebrow">VIRTUAL DEMO ENGINE</span>
              <h2>Flash Center</h2>
              <p>
                Separate VCU and MCU demo selection,
                stock version display and animated progress.
              </p>
            </div>
            <button
              className="flow-primary"
              onClick={openFlash}
            >
              OPEN FLASH MENU →
            </button>
          </article>

          <article className="aero-panel aero-light-panel">
            <div className="aero-section-title">
              <div>
                <span className="flow-eyebrow">LIGHT CHECK</span>
                <h2>Light Test</h2>
              </div>
              <span className={lightOn ? "light-status on" : "light-status"}>
                {lightOn ? "ON" : "OFF"}
              </span>
            </div>

            <div className="light-demo-row">
              <div className={lightOn ? "demo-lamp glowing" : "demo-lamp"} />
              <div>
                <b>Virtual light animation</b>
                <small>Website preview only.</small>
              </div>
              <button
                className="aero-small-button"
                onClick={() => setLightOn(v => !v)}
              >
                {lightOn ? "TURN OFF" : "TEST LIGHT"}
              </button>
            </div>
          </article>
        </section>
      )}

      {/* LAB PAGE */}

      {page === "lab" && (
        <section className="aero-page">
          <div className="aero-section-title">
            <div>
              <span className="flow-eyebrow">INTERACTIVE ENVIRONMENT</span>
              <h2>Performance Lab</h2>
            </div>
            <button className="aero-reset" onClick={resetLab}>
              <RotateCcw size={14}/> RESET
            </button>
          </div>

          <div className="aero-lab-grid">
            <article className="aero-panel">
              <span className="flow-eyebrow">MOTOR VISUALIZER</span>
              <h3>Motor Parameters</h3>

              <DemoSlider
                title="Field Weakening"
                value={field}
                setValue={setField}
                description="Grafische Prozentanzeige"
              />

              <DemoSlider
                title="Current Slew"
                value={slew}
                setValue={setSlew}
                description="Grafische Prozentanzeige"
              />

              <DemoSlider
                title="Ampere Display"
                value={amps}
                setValue={setAmps}
                min={1}
                max={40}
                unit=" A"
                description="Schrittweise Auswahl von 1 bis 40"
              />
            </article>

            <article className="aero-panel">
              <span className="flow-eyebrow">RIDE VISUALIZER</span>
              <h3>Response & Display</h3>

              <DemoSlider
                title="Response"
                value={response}
                setValue={setResponse}
              />

              <DemoSlider
                title="Rekuperations-Anzeige"
                value={regen}
                setValue={setRegen}
              />

              <div className="aero-readout">
                <span>SIMULATED CURRENT</span>
                <b>{amps} A</b>
                <small>Lokaler Demo-Wert</small>
              </div>
            </article>
          </div>

          <article className="aero-flash-callout">
            <div>
              <span className="flow-eyebrow">SEPARATE PAGE</span>
              <h2>Flash Center</h2>
              <p>Öffne das eigenständige Flash-Menü.</p>
            </div>
            <button className="flow-primary" onClick={openFlash}>
              OPEN FLASH CENTER →
            </button>
          </article>
        </section>
      )}

      {/* DEVICE PAGE */}

      {page === "device" && (
        <section className="aero-page">
          <div className="aero-section-title">
            <div>
              <span className="flow-eyebrow">BLUETOOTH INFORMATION</span>
              <h2>Device</h2>
            </div>
            <Bluetooth size={19}/>
          </div>

          <article className="aero-panel aero-device">
            <div className="aero-device-status">
              <span className="aero-device-dot"/>
              <div>
                <b>{isDemo ? "Demo ohne Verbindung" : "Bluetooth verbunden"}</b>
                <small>{isDemo ? "Virtual environment" : "GATT connection"}</small>
              </div>
            </div>

            <div className="aero-device-row">
              <span>Selected model</span>
              <b>{model}</b>
            </div>
            <div className="aero-device-row">
              <span>Device name</span>
              <b>{deviceName || "Not connected"}</b>
            </div>
            <div className="aero-device-row">
              <span>Serial number</span>
              <b>{serialNumber || "Not available"}</b>
            </div>
            <div className="aero-device-row">
              <span>MCU version</span>
              <b>Not read</b>
            </div>
            <div className="aero-device-row">
              <span>VCU version</span>
              <b>Not read</b>
            </div>

            <p>
              Eine Bluetooth-Verbindung allein liefert keine
              bestätigten Fahrzeug-Messwerte. Demo-Anzeigen
              werden nicht als echte Telemetrie ausgegeben.
            </p>
          </article>
        </section>
      )}

      {/* FLASH PAGE */}

      {page === "flash" && (
        <section className="aero-flash-page">
          <div className="aero-flash-top">
            <button onClick={() => setPage("dashboard")}>
              <ChevronLeft size={16}/> DASHBOARD
            </button>
            <span>VIRTUAL FLASH CENTER</span>
          </div>

          {!flashUnlocked ? (
            <article className="aero-flash-gate">
              <ShieldCheck size={32}/>
              <span className="flow-eyebrow">SAFETY NOTICE</span>
              <h1>Use at your own risk.</h1>
              <p>
                Dieses Flash Center ist eine reine Simulation.
                Es werden keine Firmware-Dateien übertragen
                und keine Änderungen am Scooter vorgenommen.
              </p>

              <label>
                <input
                  type="checkbox"
                  checked={gateAccepted}
                  onChange={e => {
                    setGateAccepted(e.target.checked);
                    setGateSeconds(3);
                  }}
                />
                Ich habe den Hinweis gelesen und akzeptiere
                den reinen Demo-Modus.
              </label>

              <button
                className="flow-primary"
                disabled={!gateAccepted || gateSeconds > 0}
                onClick={() => setFlashUnlocked(true)}
              >
                {!gateAccepted
                  ? "BITTE BESTÄTIGEN"
                  : gateSeconds > 0
                    ? `BITTE WARTEN · ${gateSeconds}`
                    : "CONTINUE →"}
              </button>
            </article>
          ) : (
            <>
              <div className="aero-flash-heading">
                <span className="flow-eyebrow">
                  SELECTED VEHICLE / {model}
                </span>
                <h1>Flash Center</h1>
                <p>
                  Wähle eine Version für die visuelle
                  Demo-Auswahl.
                </p>
              </div>

              <article className="aero-flash-selector">
                <div className="aero-version-label">
                  <Cpu size={17}/>
                  <span>CONTROLLER VERSION SELECTION</span>
                </div>

                <VersionAccordion
                  title="VCU"
                  versions={vcuVersions}
                  open={vcuOpen}
                  onToggle={() => setVcuOpen(v => !v)}
                  selected={vcuVersion}
                  onSelect={setVcuVersion}
                />

                <VersionAccordion
                  title="MCU"
                  versions={mcuVersions}
                  open={mcuOpen}
                  onToggle={() => setMcuOpen(v => !v)}
                  selected={mcuVersion}
                  onSelect={setMcuVersion}
                />

                <div className="aero-stock-divider">
                  <i/>
                  <b>FLASH STOCK</b>
                  <i/>
                </div>

                <VersionAccordion
                  title="VCU STOCK"
                  versions={vcuVersions}
                  open={stockVcuOpen}
                  onToggle={() => setStockVcuOpen(v => !v)}
                  selected={stockVcuVersion}
                  onSelect={setStockVcuVersion}
                />

                <VersionAccordion
                  title="MCU STOCK"
                  versions={mcuVersions}
                  open={stockMcuOpen}
                  onToggle={() => setStockMcuOpen(v => !v)}
                  selected={stockMcuVersion}
                  onSelect={setStockMcuVersion}
                />

                <div className="aero-selection-summary">
                  <span>VCU</span>
                  <b>{vcuVersion || "Not selected"}</b>
                  <span>MCU</span>
                  <b>{mcuVersion || "Not selected"}</b>
                  <span>STOCK VCU</span>
                  <b>{stockVcuVersion || "Not selected"}</b>
                  <span>STOCK MCU</span>
                  <b>{stockMcuVersion || "Not selected"}</b>
                </div>

                <p className="aero-flash-note">
                  Alle Versionsnamen sind Demo-Auswahloptionen.
                  Die Auswahl löst keinen Firmware-Vorgang aus.
                </p>

                <button
                  className="flow-primary"
                  onClick={startFlashDemo}
                  disabled={running}
                >
                  START FLASH DEMO →
                </button>
              </article>

              {(running || finished || cancelled) && (
                <article className={
                  "aero-animation-panel " +
                  (cancelled ? "is-cancelled" : "")
                }>
                  <div className="aero-animation-head">
                    <div>
                      <span className="flow-eyebrow">
                        {cancelled
                          ? "PROCESS CANCELLED"
                          : finished
                            ? "DEMO COMPLETE"
                            : "VIRTUAL PROCESS"}
                      </span>
                      <h2>{model}</h2>
                      <small>
                        {vcuVersion || vcuMcuLabel(mcuVersion, stockVcuVersion, stockMcuVersion)}
                      </small>
                    </div>
                    <strong>{progress}%</strong>
                  </div>

                  <div className="aero-progress">
                    <i style={{width: `${progress}%`}}/>
                  </div>

                  <div className="aero-track-scene">
                    <div className="aero-sun"/>
                    <div className="aero-cloud cloud-one"/>
                    <div className="aero-cloud cloud-two"/>
                    <div className="aero-ramp"/>
                    <div className="aero-road"/>
                    <img
                      src={vehicle?.image}
                      alt={model}
                      className={
                        running
                          ? "aero-moving-scooter"
                          : "aero-still-scooter"
                      }
                    />
                  </div>

                  {running ? (
                    <>
                      <div className="aero-process-label">
                        SIMULATING PROCESS · {progress}%
                      </div>
                      <button
                        className="aero-cancel"
                        onClick={cancelFlashDemo}
                      >
                        CANCEL FLASH
                      </button>
                    </>
                  ) : (
                    <div className={
                      "aero-finished " + (cancelled ? "red" : "")
                    }>
                      <span>
                        {cancelled
                          ? "SIMULATION ABGEBROCHEN"
                          : "DEMO ABGESCHLOSSEN – NICHTS GESCHRIEBEN"}
                      </span>
                      <button
                        onClick={() => {
                          setCancelled(false);
                          setFinished(false);
                          setProgress(0);
                        }}
                      >
                        RESET DEMO
                      </button>
                    </div>
                  )}
                </article>
              )}
            </>
          )}
        </section>
      )}

      <footer className="aero-disclaimer">
        AERONIX DEMO ENVIRONMENT — Alle Werte, Versionen,
        Regler und Flash-Animationen sind lokale Simulationen.
        Keine Firmware-Übertragung oder Fahrzeugänderung.
      </footer>
    </main>
  );
}

function vcuMcuLabel(mcu, stockVcu, stockMcu) {
  return mcu || stockVcu || stockMcu || "DEMO VERSION";
}
