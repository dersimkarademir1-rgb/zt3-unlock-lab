
import React, { useEffect, useState } from "react";
import AeronixSplash from "./AeronixSplash.jsx";
import AeronixInteractiveLab from "./AeronixInteractiveLab.jsx";
import {
  getBluetoothSupport,
  getBluetoothErrorMessage
} from "./bluetooth/zt3Connection.js";
import "./aeronix-flow.css";

export default function App() {
  const [accepted, setAccepted] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [entered, setEntered] = useState(false);

  const [screen, setScreen] = useState("home");
  const [vehicle, setVehicle] = useState(null);
  const [device, setDevice] = useState(null);
  const [connectionMessage, setConnectionMessage] = useState("");

  const [progress, setProgress] = useState(0);
  const [flashing, setFlashing] = useState(false);
  const [finished, setFinished] = useState(false);

  // Drei-Sekunden-Freigabe nach Bestätigung
  useEffect(() => {
    if (!accepted || entered || countdown <= 0) return;

    const timer = window.setTimeout(() => {
      setCountdown(value => Math.max(0, value - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [accepted, entered, countdown]);

  // Virtuelle Flash-Animation
  useEffect(() => {
    if (!flashing) return;

    const timer = window.setInterval(() => {
      setProgress(old => {
        if (old >= 100) {
          window.clearInterval(timer);
          setFlashing(false);
          setFinished(true);
          return 100;
        }
        return Math.min(old + 2, 100);
      });
    }, 120);

    return () => window.clearInterval(timer);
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
      setConnectionMessage("Bluetooth-Geräte werden gesucht …");

      // Keine festen Namensfilter:
      // Das Gerät wird manuell ausgewählt.
      // Es werden keine Fahrzeugparameter verändert.
      const selected = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true
      });

      if (!selected.gatt) {
        throw new Error(
          "Dieses Gerät bietet keine passende GATT-Verbindung."
        );
      }

      await selected.gatt.connect();

      setDevice(selected);
      setConnectionMessage(
        "Bluetooth-Verbindung hergestellt. AERONIX zeigt weiterhin nur Demo-Werte an."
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
    setScreen("connect");
  }

  // Sicherheitshinweis beim ersten Website-Aufruf
  if (!entered) {
    return (
      <main className="aeronix-flow" style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center"
      }}>
        <section className="connect-card" style={{
          maxWidth: "540px",
          margin: "20px auto"
        }}>
          <div className="flow-eyebrow">
            AERONIX / SAFETY NOTICE
          </div>

          <h1 style={{ fontSize: "30px" }}>
            Before you enter.
          </h1>

          <p style={{
            textAlign: "left",
            lineHeight: 1.8,
            color: "#b4c5d5"
          }}>
            AERONIX ist ein experimentelles Interface.
            Die angezeigten Werte und Einstellungen dienen
            ausschließlich der Demonstration.
          </p>

          <div style={{
            textAlign: "left",
            padding: "15px",
            margin: "20px 0",
            border: "1px solid #34516a",
            borderRadius: "10px",
            background: "#0b1722",
            color: "#a9bdce",
            fontSize: "12px",
            lineHeight: 1.8
          }}>
            <strong style={{ color: "#78caff" }}>
              WICHTIGER HINWEIS
            </strong>
            <p>
              Keine Funktion dieser Demo ist für Änderungen
              an Controller, Akku, Motor oder Firmware gedacht.
              Der virtuelle Flash-Vorgang überträgt keine Daten.
            </p>
            <p>
              Verwende keine experimentellen Einstellungen
              während der Fahrt. Beachte die geltenden
              Verkehrsregeln und Herstellervorgaben.
            </p>
            <p>
              Die Bestätigung dieses Hinweises ist kein
              Verzicht auf gesetzliche Rechte oder Ansprüche.
            </p>
          </div>

          <label style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
            textAlign: "left",
            fontSize: "12px",
            color: "#dce9f5",
            lineHeight: 1.6,
            cursor: "pointer"
          }}>
            <input
              type="checkbox"
              checked={accepted}
              onChange={event => {
                setAccepted(event.target.checked);
                setCountdown(3);
              }}
              style={{
                width: "19px",
                height: "19px",
                flexShrink: 0,
                accentColor: "#55baff"
              }}
            />
            <span>
              Ich habe den Sicherheitshinweis gelesen und
              verstanden. Ich nutze AERONIX nur als
              Demo- und Visualisierungsoberfläche.
            </span>
          </label>

          <button
            className="flow-primary"
            disabled={!accepted || countdown > 0}
            onClick={() => setEntered(true)}
            style={{
              width: "100%",
              marginTop: "24px",
              opacity: accepted && countdown === 0 ? 1 : 0.4,
              cursor: accepted && countdown === 0
                ? "pointer"
                : "not-allowed"
            }}
          >
            {!accepted
              ? "BITTE ZUERST BESTÄTIGEN"
              : countdown > 0
                ? `BITTE WARTEN · ${countdown}`
                : "ENTER AERONIX →"}
          </button>

          <p style={{
            fontSize: "9px",
            color: "#647c90",
            marginTop: "18px"
          }}>
            AERONIX CONTROL CENTER · DEMO ENVIRONMENT
          </p>
        </section>
      </main>
    );
  }

  if (screen === "home") {
    return <AeronixSplash onEnter={selectVehicle} />;
  }

  if (screen === "connect") {
    return (
      <main className="aeronix-flow">
        <header className="flow-header">
          <button onClick={() => setScreen("home")}>
            ← GARAGE
          </button>
          <b>AERONIX</b>
          <span>VEHICLE LINK</span>
        </header>

        <section className="connect-card">
          <div className="flow-eyebrow">
            SELECTED VEHICLE
          </div>

          <img src={vehicle.image} alt={vehicle.name} />

          <h1>{vehicle.name}</h1>
          <p>{vehicle.subtitle}</p>

          <div className="connect-actions">
            <button
              className="flow-primary"
              onClick={connectScooter}
            >
              BLUETOOTH VERBINDEN
            </button>

            <button
              className="flow-secondary"
              onClick={startDemo}
            >
              DEMO MODE STARTEN
            </button>
          </div>

          {connectionMessage && (
            <div className="flow-message">
              {connectionMessage}
            </div>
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
          <button onClick={() => setScreen("connect")}>
            ← ZURÜCK
          </button>
          <b>AERONIX</b>
          <span>DEMO ENGINE</span>
        </header>

        <section className="flash-card">
          <div className="flash-symbol">⚡</div>

          <div className="flow-eyebrow">
            VIRTUAL FLASH PROCESS
          </div>

          <h1>Flash Simulation</h1>

          <p>
            Virtuelle Animation. Keine Firmware wird übertragen.
          </p>

          <div className="flash-progress-heading">
            <span>PROCESS</span>
            <strong>{progress}%</strong>
          </div>

          <div className="flow-progress">
            <div style={{ width: `${progress}%` }} />
          </div>

          <div className="flash-stages">
            <div className={progress >= 0 ? "done" : ""}>
              01 — Demo vorbereiten
            </div>
            <div className={progress >= 20 ? "done" : ""}>
              02 — Virtuelle Prüfung
            </div>
            <div className={progress >= 50 ? "done" : ""}>
              03 — Simulation ausführen
            </div>
            <div className={progress >= 80 ? "done" : ""}>
              04 — Abschluss
            </div>
          </div>

          {finished ? (
            <>
              <div className="flow-success">
                ✓ Demo abgeschlossen. Es wurde nichts auf
                den Scooter geschrieben.
              </div>

              <button
                className="flow-primary"
                onClick={() => setScreen("controls")}
              >
                WEITER ZU DEN EINSTELLUNGEN →
              </button>
            </>
          ) : (
            <button
              className="flow-danger"
              onClick={cancelDemo}
            >
              DEMO ABBRECHEN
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

