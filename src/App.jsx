
import React, { useState } from "react";

const themes = {
  AERONIX: {
    accent: "#48c8ff",
    glow: "rgba(72,200,255,.25)",
    background: "#080d14",
  },
  KASAI: {
    accent: "#ff405d",
    glow: "rgba(255,64,93,.25)",
    background: "#10090e",
  },
  NOVEX: {
    accent: "#a78bfa",
    glow: "rgba(167,139,250,.25)",
    background: "#0d0a16",
  },
  PHANTOM: {
    accent: "#e5e7eb",
    glow: "rgba(229,231,235,.16)",
    background: "#090b0e",
  },
  VOLT: {
    accent: "#b5ff45",
    glow: "rgba(181,255,69,.22)",
    background: "#0b1009",
  },
};

const initialIndicators = {
  eco: false,
  sport: true,
  bluetooth: false,
  lock: false,
  light: true,
  left: false,
  right: false,
  cruise: false,
  warning: false,
  temperature: false,
  battery: true,
  odometer: true,
};

const indicators = [
  ["eco", "ECO Mode", "Eco-Fahrmodus", "E"],
  ["sport", "Sport Mode", "Sport-Anzeige", "S"],
  ["bluetooth", "Bluetooth", "Bluetooth-Symbol", "ᛒ"],
  ["lock", "Lock", "Schloss-Symbol", "▣"],
  ["light", "Headlight", "Lichtanzeige", "☼"],
  ["left", "Left Signal", "Linker Blinker", "◀"],
  ["right", "Right Signal", "Rechter Blinker", "▶"],
  ["cruise", "Cruise Control", "Tempomat-Symbol", "C"],
  ["warning", "Warning", "Warnsymbol", "!"],
  ["temperature", "Temperature", "Temperaturanzeige", "°"],
  ["battery", "Battery", "Akkuanzeige", "▰"],
  ["odometer", "Odometer", "Kilometerstand", "ODO"],
];

const tabs = [
  ["overview", "Overview", "⌂"],
  ["design", "Design Studio", "◈"],
  ["indicators", "Indicators", "◉"],
  ["colors", "Appearance", "◐"],
  ["startup", "Boot Screen", "✦"],
];

function Toggle({ value, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`toggle ${value ? "on" : ""}`}
      type="button"
    >
      <span />
    </button>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [theme, setTheme] = useState("AERONIX");
  const [activeIndicators, setActiveIndicators] =
    useState(initialIndicators);
  const [speed, setSpeed] = useState(24);
  const [battery, setBattery] = useState(76);
  const [distance, setDistance] = useState(1284);
  const [logo, setLogo] = useState("AERONIX");
  const [showLogo, setShowLogo] = useState(true);
  const [customAccent, setCustomAccent] = useState(null);

  const current = themes[theme];
  const accent = customAccent || current.accent;

  const toggleIndicator = (id) => {
    setActiveIndicators((old) => ({
      ...old,
      [id]: !old[id],
    }));
  };

  const selectTheme = (name) => {
    setTheme(name);
    setCustomAccent(null);
  };

  const exportProfile = () => {
    const profile = {
      theme,
      activeIndicators,
      speed,
      battery,
      distance,
      logo,
      showLogo,
      customAccent,
    };

    const blob = new Blob(
      [JSON.stringify(profile, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aeronix-profile.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importProfile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);

        if (data.activeIndicators)
          setActiveIndicators(data.activeIndicators);
        if (data.theme && themes[data.theme])
          setTheme(data.theme);
        if (typeof data.speed === "number")
          setSpeed(data.speed);
        if (typeof data.battery === "number")
          setBattery(data.battery);
        if (typeof data.distance === "number")
          setDistance(data.distance);
        if (typeof data.logo === "string")
          setLogo(data.logo);
        if (typeof data.showLogo === "boolean")
          setShowLogo(data.showLogo);
        if (data.customAccent)
          setCustomAccent(data.customAccent);
      } catch {
        alert("Invalid profile file.");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  };

  const activeCount = Object.values(activeIndicators).filter(Boolean).length;

  return (
    <div
      className="app"
      style={{
        "--accent": accent,
        "--glow": current.glow,
        "--surface": current.background,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Space+Mono:wght@400;700&display=swap');

        * { box-sizing: border-box; }

        body {
          margin: 0;
          background: #070a0f;
          font-family: Inter, sans-serif;
        }

        button, input { font: inherit; }

        button { -webkit-tap-highlight-color: transparent; }

        .app {
          min-height: 100vh;
          color: #f3f6fa;
          background:
            radial-gradient(ellipse at 70% -15%, #1a2c43 0%, transparent 42%),
            #070a0f;
          padding: 22px;
        }

        .layout {
          max-width: 1250px;
          margin: auto;
        }

        .topbar {
          height: 66px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #1c2734;
          margin-bottom: 30px;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .brand-symbol {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          background: linear-gradient(145deg, #1d344c, #101923);
          border: 1px solid #34516a;
          border-radius: 12px;
          color: var(--accent);
          font-weight: 900;
          font-size: 19px;
          box-shadow: 0 0 25px var(--glow);
        }

        .brand-title {
          font-size: 16px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .brand-subtitle {
          font-size: 9px;
          color: #738297;
          letter-spacing: 2px;
          margin-top: 4px;
        }

        .status {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #8795a7;
          font-size: 10px;
          letter-spacing: 1px;
          border: 1px solid #263342;
          padding: 9px 13px;
          border-radius: 30px;
          background: #101721;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #e4a64d;
          box-shadow: 0 0 10px #e4a64d;
        }

        .hero {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 20px;
          margin-bottom: 25px;
        }

        .eyebrow {
          color: var(--accent);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 3px;
          margin-bottom: 10px;
        }

        .hero h1 {
          font-size: clamp(27px, 5vw, 43px);
          letter-spacing: -2px;
          line-height: 1.05;
          margin: 0;
          font-weight: 900;
        }

        .hero p {
          color: #7f8da0;
          font-size: 12px;
          margin-top: 10px;
          line-height: 1.6;
        }

        .hero-tag {
          color: var(--accent);
          font-size: 10px;
          letter-spacing: 2px;
          border: 1px solid #293849;
          padding: 10px 13px;
          border-radius: 8px;
          white-space: nowrap;
        }

        .nav {
          display: flex;
          gap: 7px;
          padding: 6px;
          border: 1px solid #202c3a;
          border-radius: 14px;
          background: #0c121a;
          overflow-x: auto;
          margin-bottom: 20px;
        }

        .nav button {
          min-width: 115px;
          flex: 1;
          padding: 12px 10px;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: #7e8da0;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .nav button.active {
          color: white;
          background: #1b2939;
          box-shadow: inset 0 0 0 1px #34485e;
        }

        .nav-icon {
          color: var(--accent);
          margin-right: 7px;
        }

        .grid {
          display: grid;
          grid-template-columns: minmax(0, 1.2fr) minmax(280px, .8fr);
          gap: 18px;
          align-items: start;
        }

        .panel {
          min-width: 0;
          background: linear-gradient(145deg, #121b26, #0c121a);
          border: 1px solid #243141;
          border-radius: 17px;
          padding: 19px;
          box-shadow: 0 15px 40px #0002;
        }

        .panel-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 5px;
        }

        .panel-heading h2 {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
          margin: 0;
        }

        .panel-sub {
          font-size: 10px;
          color: #77869a;
          line-height: 1.6;
          margin-bottom: 19px;
        }

        .small-label {
          color: #75869a;
          font-size: 9px;
          letter-spacing: 2px;
          font-weight: 800;
          margin: 20px 0 12px;
        }

        .display-frame {
          padding: 12px;
          border-radius: 22px;
          background: linear-gradient(145deg, #3c4652, #111720 28%, #303b48);
          border: 1px solid #56616c;
          box-shadow: 0 22px 50px #0009;
        }

        .display {
          min-height: 275px;
          position: relative;
          overflow: hidden;
          border-radius: 13px;
          padding: 15px;
          color: white;
          background:
            radial-gradient(ellipse at 50% 40%, var(--glow), transparent 60%),
            var(--surface);
          border: 1px solid #ffffff20;
          font-family: "Space Mono", monospace;
        }

        .display:after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: .09;
          background: repeating-linear-gradient(
            0deg,
            transparent 0px,
            transparent 3px,
            white 4px
          );
        }

        .display-top {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          min-height: 23px;
        }

        .symbols {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          align-items: center;
        }

        .symbol {
          color: var(--accent);
          font-size: 11px;
          font-weight: 900;
          text-shadow: 0 0 12px var(--glow);
        }

        .battery-percent {
          font-size: 11px;
          color: var(--accent);
        }

        .speed-display {
          position: relative;
          z-index: 1;
          min-height: 177px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .speed-number {
          font-size: clamp(75px, 14vw, 105px);
          line-height: .95;
          font-weight: 700;
          letter-spacing: -9px;
          text-shadow: 0 0 30px var(--glow);
        }

        .speed-unit {
          font-size: 11px;
          letter-spacing: 4px;
          color: #92a0b0;
          margin-top: 12px;
        }

        .display-bottom {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: space-between;
          align-items: end;
          border-top: 1px solid #ffffff22;
          padding-top: 12px;
          min-height: 45px;
        }

        .data-label {
          font-size: 8px;
          letter-spacing: 2px;
          color: #8190a1;
          margin-bottom: 5px;
        }

        .data-value {
          font-size: 13px;
          color: white;
        }

        .battery-bar {
          width: 75px;
          height: 9px;
          padding: 2px;
          border: 1px solid #8a9aab;
          border-radius: 3px;
          margin-top: 6px;
        }

        .battery-fill {
          height: 100%;
          background: var(--accent);
          box-shadow: 0 0 8px var(--glow);
        }

        .preview-caption {
          text-align: center;
          color: #627186;
          font-size: 9px;
          letter-spacing: 1px;
          margin-top: 12px;
        }

        .theme-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 9px;
        }

        .theme-card {
          background: #0a1119;
          border: 1px solid #273648;
          border-radius: 12px;
          padding: 13px;
          text-align: left;
          color: white;
          cursor: pointer;
          transition: .2s;
        }

        .theme-card.active {
          border-color: var(--accent);
          background: #172332;
          box-shadow: 0 0 18px var(--glow);
        }

        .theme-name {
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .theme-description {
          font-size: 9px;
          color: #77879a;
          margin-top: 6px;
        }

        .theme-dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-right: 7px;
        }

        .control {
          padding: 13px;
          background: #0b121a;
          border: 1px solid #223143;
          border-radius: 11px;
          margin-bottom: 9px;
        }

        .control-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .control-title {
          font-size: 11px;
          font-weight: 700;
        }

        .control-description {
          color: #75869a;
          font-size: 9px;
          margin-top: 5px;
        }

        .toggle {
          width: 42px;
          height: 23px;
          border: 1px solid #39485a;
          border-radius: 30px;
          background: #18212c;
          padding: 3px;
          cursor: pointer;
          flex-shrink: 0;
          transition: .2s;
        }

        .toggle span {
          display: block;
          width: 15px;
          height: 15px;
          border-radius: 50%;
          background: #748397;
          transition: .2s;
        }

        .toggle.on {
          background: color-mix(in srgb, var(--accent) 23%, #111923);
          border-color: var(--accent);
        }

        .toggle.on span {
          transform: translateX(18px);
          background: var(--accent);
          box-shadow: 0 0 9px var(--accent);
        }

        .count {
          color: var(--accent);
          font-size: 10px;
          font-family: "Space Mono", monospace;
        }

        .range-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 13px 0;
        }

        input[type="range"] {
          flex: 1;
          accent-color: var(--accent);
        }

        .range-value {
          color: var(--accent);
          font-family: "Space Mono", monospace;
          font-size: 11px;
          min-width: 55px;
          text-align: right;
        }

        .text-input {
          width: 100%;
          padding: 13px;
          background: #090f16;
          border: 1px solid #2a394b;
          border-radius: 9px;
          outline: none;
          color: white;
          font-size: 12px;
        }

        .text-input:focus {
          border-color: var(--accent);
        }

        .color-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 11px;
        }

        .color-box {
          background: #0a1119;
          border: 1px solid #253548;
          border-radius: 11px;
          padding: 12px;
        }

        .color-box label {
          display: block;
          font-size: 10px;
          color: #a7b3c2;
          margin-bottom: 10px;
        }

        .color-box input {
          width: 100%;
          height: 38px;
          border: 0;
          background: transparent;
          cursor: pointer;
        }

        .button {
          width: 100%;
          border: 1px solid #30445a;
          background: #182638;
          color: white;
          padding: 13px;
          border-radius: 9px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
          cursor: pointer;
          margin-top: 9px;
        }

        .button.primary {
          background: var(--accent);
          color: #071019;
          border-color: var(--accent);
        }

        .button:hover {
          filter: brightness(1.13);
        }

        .logo-preview {
          min-height: 190px;
          display: grid;
          place-items: center;
          text-align: center;
          background: radial-gradient(circle, #1a2c40, #090e15 70%);
          border: 1px solid #2c4054;
          border-radius: 14px;
          margin-bottom: 18px;
        }

        .logo-preview strong {
          display: block;
          font-size: clamp(25px, 6vw, 43px);
          letter-spacing: 5px;
          color: var(--accent);
          text-shadow: 0 0 30px var(--glow);
        }

        .logo-preview small {
          display: block;
          color: #8192a5;
          font-size: 9px;
          letter-spacing: 4px;
          margin-top: 10px;
        }

        .notice {
          border: 1px solid #263747;
          background: #101923;
          color: #8292a5;
          border-radius: 11px;
          padding: 13px;
          font-size: 10px;
          line-height: 1.6;
          margin-top: 18px;
        }

        .notice b { color: var(--accent); }

        .footer {
          text-align: center;
          color: #526174;
          font-size: 9px;
          letter-spacing: 2px;
          padding: 28px 0 10px;
        }

        @media(max-width: 760px) {
          .app { padding: 14px; }
          .grid { grid-template-columns: 1fr; }
          .hero { align-items: start; }
          .hero-tag { display: none; }
          .panel { padding: 15px; }
          .nav button { min-width: 105px; }
        }
      `}</style>

      <div className="layout">
        <header className="topbar">
          <div className="brand">
            <div className="brand-symbol">A</div>
            <div>
              <div className="brand-title">AERONIX</div>
              <div className="brand-subtitle">NEXT GENERATION DISPLAY LAB</div>
            </div>
          </div>
          <div className="status">
            <span className="status-dot" />
            VISUAL MODE
          </div>
        </header>

        <section className="hero">
          <div>
            <div className="eyebrow">G3 DISPLAY CUSTOMIZATION</div>
            <h1>Make it yours.</h1>
            <p>
              Build your own display identity.
              <br />
              Customize every visual detail.
            </p>
          </div>
          <div className="hero-tag">AERONIX / STUDIO 01</div>
        </section>

        <nav className="nav">
          {tabs.map(([id, name, icon]) => (
            <button
              key={id}
              className={activeTab === id ? "active" : ""}
              onClick={() => setActiveTab(id)}
            >
              <span className="nav-icon">{icon}</span>
              {name}
            </button>
          ))}
        </nav>

        {activeTab === "overview" && (
          <div className="grid">
            <section className="panel">
              <div className="panel-heading">
                <h2>DISPLAY PREVIEW</h2>
                <span className="count">LIVE PREVIEW</span>
              </div>
              <div className="panel-sub">
                Your current G3 visual configuration.
              </div>

              <div className="display-frame">
                <div className="display">
                  <div className="display-top">
                    <div className="symbols">
                      {indicators.map(([id, , , icon]) =>
                        activeIndicators[id] &&
                        id !== "battery" &&
                        id !== "odometer" &&
                        id !== "temperature" ? (
                          <span className="symbol" key={id}>{icon}</span>
                        ) : null
                      )}
                    </div>
                    {activeIndicators.battery && (
                      <span className="battery-percent">{battery}%</span>
                    )}
                  </div>

                  <div className="speed-display">
                    <div className="speed-number">
                      {activeIndicators.speed === false ? "--" : speed}
                    </div>
                    <div className="speed-unit">KM / H</div>
                  </div>

                  <div className="display-bottom">
                    <div>
                      {activeIndicators.odometer && (
                        <>
                          <div className="data-label">ODO</div>
                          <div className="data-value">{distance} km</div>
                        </>
                      )}
                      {activeIndicators.temperature && (
                        <div style={{ marginTop: 9 }}>
                          <div className="data-label">TEMP</div>
                          <div className="data-value">32°C</div>
                        </div>
                      )}
                    </div>

                    {activeIndicators.battery && (
                      <div>
                        <div className="data-label">BATTERY</div>
                        <div className="battery-bar">
                          <div
                            className="battery-fill"
                            style={{ width: `${battery}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="preview-caption">
                DISPLAY SIMULATION · NOT CONNECTED
              </div>

              <div className="small-label">SELECT YOUR DESIGN</div>
              <div className="theme-grid">
                {Object.entries(themes).map(([name, value]) => (
                  <button
                    key={name}
                    className={`theme-card ${theme === name ? "active" : ""}`}
                    onClick={() => selectTheme(name)}
                  >
                    <div className="theme-name">
                      <span
                        className="theme-dot"
                        style={{ background: value.accent }}
                      />
                      {name}
                    </div>
                    <div className="theme-description">
                      {name === "AERONIX" && "Signature blue"}
                      {name === "KASAI" && "Crimson edition"}
                      {name === "NOVEX" && "Purple edition"}
                      {name === "PHANTOM" && "Stealth edition"}
                      {name === "VOLT" && "Electric edition"}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <h2>QUICK SETTINGS</h2>
                <span className="count">{activeCount} ACTIVE</span>
              </div>
              <div className="panel-sub">
                Change the values shown in the display preview.
              </div>

              <div className="small-label">SPEED PREVIEW</div>
              <div className="range-row">
                <input
                  type="range"
                  min="0"
                  max="99"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                />
                <span className="range-value">{speed} km/h</span>
              </div>

              <div className="small-label">BATTERY PREVIEW</div>
              <div className="range-row">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={battery}
                  onChange={(e) => setBattery(Number(e.target.value))}
                />
                <span className="range-value">{battery}%</span>
              </div>

              <div className="small-label">ODOMETER PREVIEW</div>
              <input
                className="text-input"
                type="number"
                value={distance}
                onChange={(e) => setDistance(Number(e.target.value))}
              />

              <div className="small-label">DISPLAY INDICATORS</div>
              {indicators.slice(0, 5).map(([id, name, description]) => (
                <div className="control" key={id}>
                  <div className="control-head">
                    <div>
                      <div className="control-title">{name}</div>
                      <div className="control-description">{description}</div>
                    </div>
                    <Toggle
                      value={activeIndicators[id]}
                      onClick={() => toggleIndicator(id)}
                    />
                  </div>
                </div>
              ))}

              <button
                className="button"
                onClick={() => setActiveTab("indicators")}
              >
                OPEN ALL INDICATORS →
              </button>
            </section>
          </div>
        )}

        {activeTab === "design" && (
          <section className="panel">
            <div className="panel-heading">
              <h2>DESIGN STUDIO</h2>
              <span className="count">05 PRESETS</span>
            </div>
            <div className="panel-sub">
              Choose a complete visual identity for your display.
            </div>

            <div className="theme-grid">
              {Object.entries(themes).map(([name, value]) => (
                <button
                  key={name}
                  className={`theme-card ${theme === name ? "active" : ""}`}
                  onClick={() => selectTheme(name)}
                  style={{ padding: 22 }}
                >
                  <div
                    style={{
                      height: 60,
                      borderRadius: 9,
                      marginBottom: 15,
                      background: `radial-gradient(circle, ${value.glow}, ${value.background})`,
                      border: `1px solid ${value.accent}66`,
                      display: "grid",
                      placeItems: "center",
                      color: value.accent,
                      fontFamily: "monospace",
                      fontSize: 24,
                    }}
                  >
                    24
                  </div>
                  <div className="theme-name">{name}</div>
                  <div className="theme-description">
                    {theme === name ? "CURRENT DESIGN" : "SELECT DESIGN"}
                  </div>
                </button>
              ))}
            </div>

            <div className="small-label">CURRENT CONFIGURATION</div>
            <div className="display-frame">
              <div className="display">
                <div className="speed-display">
                  <div className="speed-number">{speed}</div>
                  <div className="speed-unit">KM / H</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "indicators" && (
          <section className="panel">
            <div className="panel-heading">
              <h2>INDICATOR CONTROL</h2>
              <span className="count">{activeCount} / {indicators.length}</span>
            </div>
            <div className="panel-sub">
              Each indicator has its own setting. Disabled icons are hidden
              from the display preview.
            </div>

            {indicators.map(([id, name, description, icon]) => (
              <div className="control" key={id}>
                <div className="control-head">
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        display: "grid",
                        placeItems: "center",
                        borderRadius: 9,
                        color: "var(--accent)",
                        background: "#1a2736",
                        fontWeight: 900,
                        fontSize: 12,
                      }}
                    >
                      {icon}
                    </div>
                    <div>
                      <div className="control-title">{name}</div>
                      <div className="control-description">{description}</div>
                    </div>
                  </div>
                  <Toggle
                    value={activeIndicators[id]}
                    onClick={() => toggleIndicator(id)}
                  />
                </div>
              </div>
            ))}

            <button
              className="button"
              onClick={() => setActiveIndicators(initialIndicators)}
            >
              RESET INDICATORS
            </button>
          </section>
        )}

        {activeTab === "colors" && (
          <section className="panel">
            <div className="panel-heading">
              <h2>APPEARANCE</h2>
              <span className="count">CUSTOM COLORS</span>
            </div>
            <div className="panel-sub">
              Choose the accent color used throughout your visual design.
            </div>

            <div className="color-grid">
              <div className="color-box">
                <label>Accent Color</label>
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setCustomAccent(e.target.value)}
                />
              </div>
            </div>

            <div className="small-label">QUICK COLORS</div>
            <div className="theme-grid">
              {[
                "#48c8ff",
                "#ff405d",
                "#a78bfa",
                "#e5e7eb",
                "#b5ff45",
                "#ffb84d",
              ].map((color) => (
                <button
                  key={color}
                  className="theme-card"
                  onClick={() => setCustomAccent(color)}
                >
                  <div
                    style={{
                      height: 30,
                      borderRadius: 7,
                      background: color,
                    }}
                  />
                  <div className="theme-description">{color}</div>
                </button>
              ))}
            </div>

            <div className="small-label">PREVIEW</div>
            <div className="display-frame">
              <div className="display">
                <div className="speed-display">
                  <div className="speed-number">{speed}</div>
                  <div className="speed-unit">KM / H</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "startup" && (
          <section className="panel">
            <div className="panel-heading">
              <h2>BOOT SCREEN DESIGNER</h2>
              <span className="count">STARTUP VISUAL</span>
            </div>
            <div className="panel-sub">
              Customize the logo shown in your website preview.
            </div>

            <div className="logo-preview">
              {showLogo ? (
                <div>
                  <strong>{logo || "AERONIX"}</strong>
                  <small>DISPLAY SYSTEM</small>
                </div>
              ) : (
                <span style={{ color: "#8192a5", fontSize: 11 }}>
                  LOGO HIDDEN
                </span>
              )}
            </div>

            <div className="small-label">LOGO TEXT</div>
            <input
              className="text-input"
              value={logo}
              maxLength={16}
              onChange={(e) => setLogo(e.target.value.toUpperCase())}
              placeholder="AERONIX"
            />

            <div className="control" style={{ marginTop: 15 }}>
              <div className="control-head">
                <div>
                  <div className="control-title">Show startup logo</div>
                  <div className="control-description">
                    Toggle the logo in the preview.
                  </div>
                </div>
                <Toggle
                  value={showLogo}
                  onClick={() => setShowLogo(!showLogo)}
                />
              </div>
            </div>
          </section>
        )}

        <section className="panel" style={{ marginTop: 18 }}>
          <div className="panel-heading">
            <h2>PROFILE MANAGER</h2>
            <span className="count">LOCAL DESIGN</span>
          </div>
          <div className="panel-sub">
            Export your visual profile or import a previously saved one.
          </div>

          <button className="button primary" onClick={exportProfile}>
            ↓ EXPORT PROFILE
          </button>

          <label className="button" style={{ display: "block", textAlign: "center" }}>
            ↑ IMPORT PROFILE
            <input
              type="file"
              accept=".json,application/json"
              onChange={importProfile}
              style={{ display: "none" }}
            />
          </label>
        </section>

        <div className="notice">
          <b>VISUAL DEMO ONLY</b> — This studio changes the appearance of
          the website preview only. It does not connect to, write to, or
          modify scooter firmware.
        </div>

        <footer className="footer">
          AERONIX © DISPLAY DESIGN STUDIO
        </footer>
      </div>
    </div>
  );
}

export default App;
