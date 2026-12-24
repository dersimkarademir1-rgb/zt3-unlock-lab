
import React, { useEffect, useState } from "react";
import AeronixSplash from "./AeronixSplash.jsx";
import AeronixInteractiveLab from "./AeronixInteractiveLab.jsx";

import {
  getBluetoothSupport,
  getBluetoothErrorMessage,
  connectToZt3Candidate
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
  const [detectedModel, setDetectedModel] = useState("");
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
    setDetectedModel("");
    setMessage("");
    setMode("demo");
    setScreen("connect");
  }

  async function connectScooter() {
    const support = getBluetoothSupport();

    if (!support.supported) {
      setMessage(support.message);
      return;
    }

    try {
      setConnecting(true);
      setMessage("SEARCHING FOR SCOOTER...");

      const result = await connectToZt3Candidate();

      const selectedDevice = result.device;
      const serial = result.serialNumber || "";
      const model = result.model || "";

      if (!model || (!serial.startsWith("1C") && !serial.startsWith("1K"))) {
        selectedDevice.gatt?.disconnect();
        throw new Error("UNSUPPORTED SCOOTER");
      }

      selectedDevice.addEventListener(
        "gattserverdisconnected",
        () => {
          setDevice(null);
          setSerialNumber("");
          setDetectedModel("");
          setMode("demo");
          setMessage("CONNECTION LOST");
          setScreen("connect");
        }
      );

      setDevice(selectedDevice);
      setSerialNumber(serial);
      setDetectedModel(model);
      setMode("connected");

      setMessage(`CONNECTED: ${model}`);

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
    setSerialNumber("");
    setDetectedModel("");
    setMessage("");
    setScreen("controls");
  }

  function backToConnect() {
    if (device?.gatt?.connected) {
      device.gatt.disconnect();
    }

    setDevice(null);
    setSerialNumber("");
    setDetectedModel("");
    setMode("demo");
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
                ? "SEARCHING FOR SCOOTER ..."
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
        deviceName={
          mode === "connected"
            ? detectedModel
            : ""
        }
        serialNumber={serialNumber}
        onBack={backToConnect}
      />
    );
  }

  return null;
}
