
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
  const [message, setMessage] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [mode, setMode] = useState("demo");

  useEffect(() => {
    if (!accepted || entered || countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown(v => Math.max(0, v - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [accepted, entered, countdown]);

  function selectVehicle(selected) {
    setVehicle(selected);
    setDevice(null);
    setSerialNumber("");
    setMessage("");
    setMode("demo");
    setScreen("connect");
  }

  async function connectScooter() {
    const support = getBluetoothSupport();

    if (!support.supported) {
      setMessage(
        support.message ||
        "Bluetooth wird von diesem Browser nicht unterstützt."
      );
      return;
    }

    try {
      setConnecting(true);
      setMessage("Bluetooth-Geräte werden gesucht …");

      const selected = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ["device_information"]
      });

      if (!selected.gatt) {
        throw new Error("Keine GATT-Verbindung verfügbar.");
      }

      setMessage("Verbindung wird hergestellt …");

      await selected.gatt.connect();
      setDevice(selected);
      setMode("connected");

      let serial = "";

      try {
        const service = await selected.gatt.getPrimaryService(
          "device_information"
        );

        const characteristic = await service.getCharacteristic(
          "serial_number_string"
        );

        const value = await characteristic.readValue();

        serial = new TextDecoder()
          .decode(value)
          .replace(/\0/g, "")
          .trim();
      } catch {
        serial = "";
      }

      setSerialNumber(serial);
      setMessage("Bluetooth-Verbindung hergestellt.");
      setScreen("controls");
    } catch (error) {
      setMessage(getBluetoothErrorMessage(error));
    } finally {
      setConnecting(false);
    }
  }

  function startDemo() {
    setMode("demo");
    setDevice(null);
    setScreen("controls");
  }

  function backToConnect() {
    setScreen("connect");
  }

  if (!entered) {
    return (
      <main className="aeronix-flow safety-screen">
        <section className="connect-card safety-card">
          <div className="flow-eyebrow">
            AERONIX / SAFETY NOTICE
          </div>

          <h1>Before you enter.</h1>

          <p>
            Willkommen bei AERONIX. Alle Lab-Regler,
            Messwerte und Flash-Abläufe sind in dieser
            Version ausschließlich Simulationen.
          </p>

          <div className="safety-notice">
            <strong>USE AT YOUR OWN RISK</strong>
            <p>
              Es werden keine Firmware-Dateien übertragen
              und keine Einstellungen am Scooter verändert.
              Die angezeigten Versionen und Werte dienen
              nur der visuellen Demonstration.
            </p>
          </div>

          <label className="safety-checkbox">
            <input
              type="checkbox"
              checked={accepted}
              onChange={e => {
                setAccepted(e.target.checked);
                setCountdown(3);
              }}
            />
            <span>
              Ich habe den Hinweis gelesen und verstanden.
            </span>
          </label>

          <button
            className="flow-primary"
            disabled={!accepted || countdown > 0}
            onClick={() => setEntered(true)}
          >
            {!accepted
              ? "BITTE BESTÄTIGEN"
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
      <main className="aeronix-flow connect-screen">
        <header className="flow-header">
          <button onClick={() => setScreen("home")}>
            ← GARAGE
          </button>
          <b>AERONIX</b>
          <span>VEHICLE LINK</span>
        </header>

        <section className="connect-hero">
          <div className="connect-glow connect-glow-one" />
          <div className="connect-glow connect-glow-two" />

          <div className="connect-heading">
            <span className="flow-eyebrow">
              SELECTED VEHICLE / 01
            </span>
            <h1>Connect your scooter.</h1>
            <p>
              Choose your connection mode to enter
              the AERONIX control center.
            </p>
          </div>

          <div className="connect-scooter">
            <div className="connect-scan-ring" />
            <img
              src={vehicle?.image}
              alt={vehicle?.name}
            />
          </div>

          <div className="connect-model">
            <span>SEGWAY / AERONIX</span>
            <h2>{vehicle?.name}</h2>
            <p>{vehicle?.subtitle}</p>
          </div>

          <div className="connect-actions">
            <button
              className="flow-primary"
              onClick={connectScooter}
              disabled={connecting}
            >
              {connecting
                ? "SEARCHING FOR DEVICE ..."
                : "CONNECT VIA BLUETOOTH"}
            </button>

            <button
              className="flow-secondary"
              onClick={startDemo}
            >
              <span>◈</span> ENTER DEMO MODE
            </button>
          </div>

          {message && (
            <div className="flow-message">
              {message}
            </div>
          )}

          <div className="connect-footer">
            <span>BLUETOOTH LINK</span>
            <span>OR</span>
            <span>LOCAL DEMO</span>
          </div>
        </section>
      </main>
    );
  }

  if (screen === "controls") {
    return (
      <AeronixInteractiveLab
        vehicle={vehicle}
        connection={mode}
        deviceName={device?.name || ""}
        serialNumber={serialNumber}
        onBack={backToConnect}
      />
    );
  }

  return null;
}
