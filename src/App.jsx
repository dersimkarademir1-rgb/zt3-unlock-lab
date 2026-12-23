
import React, { useEffect, useState } from "react";
import AeronixSplash from "./AeronixSplash.jsx";
import AeronixInteractiveLab from "./AeronixInteractiveLab.jsx";
import {
  getBluetoothSupport,
  getBluetoothErrorMessage
} from "./bluetooth/zt3Connection.js";
import "./aeronix-flow.css";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [vehicle, setVehicle] = useState(null);
  const [device, setDevice] = useState(null);
  const [connectionMessage, setConnectionMessage] = useState("");
  const [progress, setProgress] = useState(0);
  const [flashing, setFlashing] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!flashing) return;

    const timer = setInterval(() => {
      setProgress(old => {
        if (old >= 100) {
          clearInterval(timer);
          setFlashing(false);
          setFinished(true);
          return 100;
        }
        return Math.min(old + 2, 100);
      });
    }, 120);

    return () => clearInterval(timer);
  }, [flashing]);

  function selectVehicle(selected) {
    setVehicle(selected);
    setDevice(null);
    setConnectionMessage("");
    setScreen("connect");
  }

  async function connectScooter() {
    const support = getBluetoothSupport();

    if (!support.supported) {
      setConnectionMessage(support.message);
      return;
    }

    try {
      setConnectionMessage("Bluetooth-Auswahl wird geöffnet …");

      const filters = vehicle.name.includes("ZT3")
        ? [{ namePrefix: "Ninebot ZT3" }, { namePrefix: "ZT3" }]
        : [{ namePrefix: "Ninebot MAX G3" }, { namePrefix: "MAX G3" }];

      const selected = await navigator.bluetooth.requestDevice({
        filters
      });

      await selected.gatt.connect();
      setDevice(selected);
      setConnectionMessage(
        "Bluetooth-Verbindung hergestellt. Es werden noch keine Fahrzeugdaten ausgelesen."
      );
      setScreen("controls");
    } catch (error) {
      setConnectionMessage(getBluetoothErrorMessage(error));
    }
  }

  function startDemo() {
    setProgress(0);
    setFinished(false);
    setFlashing(true);
    setScreen("flash");
  }

  function cancelDemo() {
    setFlashing(false);
    setProgress(0);
    setFinished(false);
  }

  if (screen === "home") {
    return <AeronixSplash onEnter={selectVehicle} />;
  }

  if (screen === "connect") {
    return (
      <main className="aeronix-flow">
        <header className="flow-header">
          <button onClick={() => setScreen("home")}>← GARAGE</button>
          <b>AERONIX</b>
          <span>VEHICLE LINK</span>
        </header>

        <section className="connect-card">
          <div className="flow-eyebrow">SELECTED VEHICLE</div>
          <img src={vehicle.image} alt={vehicle.name} />
          <h1>{vehicle.name}</h1>
          <p>{vehicle.subtitle}</p>

          <div className="connect-actions">
            <button className="flow-primary" onClick={connectScooter}>
              BLUETOOTH VERBINDEN
            </button>
            <button className="flow-secondary" onClick={startDemo}>
              DEMO MODE STARTEN
            </button>
          </div>

          {connectionMessage && (
            <div className="flow-message">{connectionMessage}</div>
          )}

          <p className="flow-note">
            Die Demo funktioniert auch ohne Scooter-Verbindung.
          </p>
        </section>
      </main>
    );
  }

  if (screen === "flash") {
    return (
      <main className="aeronix-flow">
        <header className="flow-header">
          <button onClick={() => setScreen("connect")}>← ZURÜCK</button>
          <b>AERONIX</b>
          <span>DEMO ENGINE</span>
        </header>

        <section className="flash-card">
          <div className="flash-symbol">⚡</div>
          <div className="flow-eyebrow">VIRTUAL FLASH PROCESS</div>
          <h1>Flash Simulation</h1>
          <p>Simulierter Vorgang. Keine Firmware wird übertragen.</p>

          <div className="flash-progress-heading">
            <span>PROCESS</span>
            <strong>{progress}%</strong>
          </div>

          <div className="flow-progress">
            <div style={{ width: `${progress}%` }} />
          </div>

          <div className="flash-stages">
            <div className={progress >= 0 ? "done" : ""}>01 — Demo vorbereiten</div>
            <div className={progress >= 20 ? "done" : ""}>02 — Virtuelle Prüfung</div>
            <div className={progress >= 50 ? "done" : ""}>03 — Simulation ausführen</div>
            <div className={progress >= 80 ? "done" : ""}>04 — Abschluss</div>
          </div>

          {finished ? (
            <>
              <div className="flow-success">
                ✓ Demo abgeschlossen. Es wurde nichts auf den Scooter geschrieben.
              </div>
              <button
                className="flow-primary"
                onClick={() => setScreen("controls")}
              >
                WEITER ZU DEN EINSTELLUNGEN →
              </button>
            </>
          ) : flashing ? (
            <button className="flow-danger" onClick={cancelDemo}>
              DEMO ABBRECHEN
            </button>
          ) : (
            <button className="flow-primary" onClick={startDemo}>
              DEMO ERNEUT STARTEN
            </button>
          )}
        </section>
      </main>
    );
  }

  if (screen === "controls") {
    return (
      <AeronixInteractiveLab
        vehicle={vehicle}
        connection={device ? "connected" : "demo"}
        onBack={() => setScreen("connect")}
      />
    );
  }

  return null;
}
