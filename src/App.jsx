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
  const [serialNumber, setSerialNumber] = useState("");
  const [connectionMessage, setConnectionMessage] = useState("");
  const [connecting, setConnecting] = useState(false);

  const [progress, setProgress] = useState(0);
  const [flashing, setFlashing] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!accepted || entered || countdown <= 0) return;

    const timer = window.setTimeout(() => {
      setCountdown(value => Math.max(0, value - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [accepted, entered, countdown]);

  // Ausschließlich virtuelle Animation – kein Firmware-Transfer.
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
    setSerialNumber("");
    setConnectionMessage("");
    setScreen("connect");
  }

  async function connectScooter() {
    const support = getBluetoothSupport();

    if (!support.supported) {
      setConnectionMessage(
        support.message ||
        "Bluetooth wird von diesem Browser nicht unterstützt."
      );
      return;
    }

    try {
      setConnecting(true);
      setConnectionMessage("Bluetooth-Geräte werden gesucht …");

      const selected = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ["device_information"]
      });

      setConnectionMessage(
        `${selected.name || "Unbekanntes Gerät"} ausgewählt. Verbindung wird hergestellt …`
      );

      if (!selected.gatt) {
        throw new Error("Dieses Gerät unterstützt keine GATT-Verbindung.");
      }

      await selected.gatt.connect();

      setDevice(selected);

      // Nur standardisierte Geräteinformationen lesen.
      // Keine Motor-, Akku-, Controller- oder Firmware-Daten verändern.
      let reportedSerial = "";

      try {
        const service = await selected.gatt.getPrimaryService(
          "device_information"
        );

        const characteristic = await service.getCharacteristic(
          "serial_number_string"
        );

        const value = await characteristic.readValue();
        reportedSerial = new TextDecoder()
          .decode(value)
          .replace(/\0/g, "")
          .trim();
      } catch {
        reportedSerial = "";
      }

      setSerialNumber(reportedSerial);

      setConnectionMessage(
        "Bluetooth-Verbindung hergestellt."
      );

      setScreen("controls");
    } catch (error) {
      setConnectionMessage(getBluetoothErrorMessage(error));
    } finally {
      setConnecting(false);
    }
  }

  function startDemo() {
    // Demo öffnet das Dashboard. Kein automatischer Flash.
    setFlashing(false);
    setProgress(0);
    setFinished(false);
    setScreen("controls");
  }

  function startVirtualFlash() {
    setProgress(0);
    setFinished(false);
    setFlashing(true);
    setScreen("flash");
  }

  function cancelVirtualFlash() {
    setFlashing(false);
    setProgress(0);
    setFinished(false);
    setScreen("controls");
  }

  function goBackToConnect() {
    setScreen("connect");
  }

  if (!entered) {
    return (
      <main
        className="aeronix-flow safety-screen"
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center"
        }}
      >
        <section className="connect-card safety-card">
          <div className="flow-eyebrow">
            AERONIX / SAFETY NOTICE
          </div>

          <h1>Before you enter.</h1>

          <p>
            AERONIX ist ein experimentelles Interface.
            Die angezeigten Werte und Einstellungen dienen
            ausschließlich der Demonstration.
          </p>

          <div className="safety-notice">
            <strong>WICHTIGER HINWEIS</strong>

            <p>
              Alle Lab-Regler und Flash-Animationen sind
              ausschließlich visuelle Simulationen.
              Es werden keine Einstellungen an Controller,
              Akku, Motor oder Firmware übertragen.
            </p>

            <p>
              Beachte immer die geltenden Verkehrsregeln
              und die Herstellervorgaben.
            </p>
          </div>

          <label className="safety-checkbox">
            <input
              type="checkbox"
              checked={accepted}
              onChange={event => {
                setAccepted(event.target.checked);
                setCountdown(3);
              }}
            />

            <span>
              Ich habe den Sicherheitshinweis gelesen und
              verstanden. Ich nutze AERONIX nur als Demo-
              und Visualisierungsoberfläche.
            </span>
          </label>

          <button
            className="flow-primary"
            disabled={!accepted || countdown > 0}
            onClick={() => setEntered(true)}
          >
            {!accepted
              ? "BITTE ZUERST BESTÄTIGEN"
              : countdown > 0
                ? `BITTE WARTEN · ${countdown}`
                : "ENTER AERONIX →"}
          </button>

          <div className="safety-footer">
            AERONIX CONTROL CENTER · DEMO ENVIRONMENT
          </div>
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

          <img
            src={vehicle.image}
            alt={vehicle.name}
          />

          <h1>{vehicle.name}</h1>
          <p>{vehicle.subtitle}</p>

          <div className="connect-actions">
            <button
              className="flow-primary"
              onClick={connectScooter}
              disabled={connecting}
            >
              {connecting
                ? "BLUETOOTH SUCHT …"
                : "BLUETOOTH VERBINDEN"}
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
            Demo Mode funktioniert auch ohne Scooter-Verbindung.
          </p>
        </section>
      </main>
    );
  }

  if (screen === "flash") {
    return (
      <main className="aeronix-flow">
        <header className="flow-header">
          <button onClick={cancelVirtualFlash}>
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
            Nur eine virtuelle Animation.
            Es wird keine Firmware übertragen.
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
                ZUM DASHBOARD →
              </button>
            </>
          ) : (
            <button
              className="flow-danger"
              onClick={cancelVirtualFlash}
            >
              SIMULATION ABBRECHEN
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
        deviceName={device?.name || ""}
        serialNumber={serialNumber}
        onBack={goBackToConnect}
        onStartFlash={startVirtualFlash}
      />
    );
  }

  return null;
}
