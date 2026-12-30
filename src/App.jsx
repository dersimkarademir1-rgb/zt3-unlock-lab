import React, { useState } from "react";
import "./App.css";

const DEFAULT_ELEMENTS = {
  eco: false,
  sport: false,
  bluetooth: false,
  lock: false,
  light: false,
  left: false,
  right: false,
  cruise: false,
  warning: false,
  battery: true,
  speed: true,
  temperature: false,
  odometer: true,
};

const PRESETS = {
  STOCK: {
    accent: "#f4f4f4",
    background: "#080b0f",
    text: "#ffffff",
    secondary: "#858b94",
    ring: "#ffffff",
  },
  KASAI: {
    accent: "#ff3b4e",
    background: "#10090d",
    text: "#ffffff",
    secondary: "#a77a80",
    ring: "#ff3b4e",
  },
  "NØVEX": {
    accent: "#00d9ff",
    background: "#061018",
    text: "#effaff",
    secondary: "#6b9aa9",
    ring: "#00d9ff",
  },
  NEON: {
    accent: "#a8ff35",
    background: "#0a1007",
    text: "#f5ffe9",
    secondary: "#8da77a",
    ring: "#a8ff35",
  },
};

const ELEMENTS = [
  { id: "eco", name: "ECO", detail: "Eco-Fahrmodus", icon: "E" },
  { id: "sport", name: "SPORT", detail: "Sport-Fahrmodus", icon: "S" },
  { id: "bluetooth", name: "Bluetooth", detail: "Bluetooth-Symbol", icon: "ᛒ" },
  { id: "lock", name: "Schloss", detail: "Schloss-Symbol", icon: "▣" },
  { id: "light", name: "Licht", detail: "Lichtanzeige", icon: "☼" },
  { id: "left", name: "Linker Blinker", detail: "Linker Richtungsanzeiger", icon: "◀" },
  { id: "right", name: "Rechter Blinker", detail: "Rechter Richtungsanzeiger", icon: "▶" },
  { id: "cruise", name: "Cruise", detail: "Tempomat-Anzeige", icon: "C" },
  { id: "warning", name: "Warnung", detail: "Warnsymbol", icon: "!" },
  { id: "battery", name: "Akku", detail: "Akkuanzeige", icon: "▰" },
  { id: "speed", name: "Geschwindigkeit", detail: "Große Geschwindigkeitsanzeige", icon: "km/h" },
  { id: "temperature", name: "Temperatur", detail: "Temperaturanzeige", icon: "°" },
  { id: "odometer", name: "Kilometerstand", detail: "Gesamtkilometer", icon: "ODO" },
];

function Toggle({ value, onChange }) {
  return (
    <button
      className={`toggle ${value ? "active" : ""}`}
      onClick={onChange}
      type="button"
      aria-label="Ein/Aus"
    >
      <span />
    </button>
  );
}

function App() {
  const [page, setPage] = useState("display");
  const [preset, setPreset] = useState("STOCK");
  const [elements, setElements] = useState(DEFAULT_ELEMENTS);
  const [accent, setAccent] = useState(PRESETS.STOCK.accent);
  const [background, setBackground] = useState(PRESETS.STOCK.background);
  const [textColor, setTextColor] = useState(PRESETS.STOCK.text);
  const [secondary, setSecondary] = useState(PRESETS.STOCK.secondary);
  const [ring, setRing] = useState(PRESETS.STOCK.ring);
  const [speed, setSpeed] = useState(24);
  const [battery, setBattery] = useState(76);
  const [distance, setDistance] = useState(1284);
  const [logo, setLogo] = useState("AERONIX");
  const [showLogo, setShowLogo] = useState(true);

  const updateElement = (id) => {
    setElements((old) => ({ ...old, [id]: !old[id] }));
  };

  const applyPreset = (name) => {
    const theme = PRESETS[name];
    setPreset(name);
    setAccent(theme.accent);
    setBackground(theme.background);
    setTextColor(theme.text);
    setSecondary(theme.secondary);
    setRing(theme.ring);
  };

  const resetElements = () => setElements(DEFAULT_ELEMENTS);

  const exportDesign = () => {
    const data = {
      preset,
      elements,
      accent,
      background,
      textColor,
      secondary,
      ring,
      logo,
      showLogo,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aeronix-display-design.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importDesign = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.elements) setElements(data.elements);
        if (data.accent) setAccent(data.accent);
        if (data.background) setBackground(data.background);
        if (data.textColor) setTextColor(data.textColor);
        if (data.secondary) setSecondary(data.secondary);
        if (data.ring) setRing(data.ring);
        if (data.logo) setLogo(data.logo);
        if (typeof data.showLogo === "boolean") setShowLogo(data.showLogo);
        if (data.preset) setPreset(data.preset);
      } catch {
        alert("Diese Design-Datei konnte nicht gelesen werden.");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  };

  const themeStyle = {
    "--accent": accent,
    "--display-bg": background,
    "--display-text": textColor,
    "--display-secondary": secondary,
    "--display-ring": ring,
  };

  const navigation = [
    { id: "display", label: "Display", icon: "▣" },
    { id: "elements", label: "Elemente", icon: "◈" },
    { id: "colors", label: "Farben", icon: "◉" },
    { id: "logo", label: "Startlogo", icon: "✦" },
  ];

  return (
    <div className="aeronix-app" style={themeStyle}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Space+Mono:wght@400;700&display=swap');

        * { box-sizing: border-box; }

        body {
          margin: 0;
          background: #07090d;
          font-family: Inter, sans-serif;
        }

        .aeronix-app {
          min-height: 100vh;
          background:
            radial-gradient(ellipse at 50% -20%, #172337 0%, transparent 50%),
            #07090d;
          color: white;
          padding: 25px 18px 50px;
        }

        .app-inner {
          width: 100%;
          max-width: 1050px;
          margin: auto;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 30px;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .brand-mark {
          width: 42px;
          height: 42px;
          border: 1px solid #34465d;
          background: linear-gradient(145deg, #18283d, #0b111c);
          border-radius: 13px;
          display: grid;
          place-items: center;
          color: var(--accent);
          font-weight: 900;
          font-size: 19px;
          box-shadow: 0 0 25px #0008;
        }

        .brand-name {
          font-size: 17px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .brand-sub {
          font-size: 9px;
          color: #78889b;
          letter-spacing: 2px;
          margin-top: 4px;
        }

        .version {
          border: 1px solid #263445;
          color: #8293a8;
          border-radius: 20px;
          padding: 8px 12px;
          font-size: 10px;
          letter-spacing: 1px;
          white-space: nowrap;
        }

        .heading {
          margin-bottom: 22px;
        }

        .eyebrow {
          color: var(--accent);
          font-size: 10px;
          letter-spacing: 3px;
          font-weight: 800;
          margin-bottom: 9px;
        }

        .heading h1 {
          font-size: clamp(25px, 5vw, 38px);
          margin: 0;
          font-weight: 900;
          letter-spacing: -1.5px;
        }

        .heading p {
          color: #7d8999;
          font-size: 13px;
          line-height: 1.6;
          margin: 10px 0 0;
        }

        .navigation {
          display: flex;
          gap: 7px;
          padding: 6px;
          border: 1px solid #202b39;
          background: #0c1119;
          border-radius: 15px;
          margin-bottom: 23px;
          overflow-x: auto;
        }

        .nav-button {
          flex: 1;
          min-width: 100px;
          padding: 12px 14px;
          background: transparent;
          color: #78879a;
          border: 0;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .nav-button.active {
          color: white;
          background: #1a2635;
          box-shadow: inset 0 0 0 1px #34475d;
        }

        .nav-icon {
          color: var(--accent);
          margin-right: 8px;
        }

        .main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(260px, .85fr);
          gap: 18px;
          align-items: start;
        }

        .panel {
          background: linear-gradient(145deg, #111923, #0b1017);
          border: 1px solid #202d3b;
          border-radius: 18px;
          padding: 20px;
          min-width: 0;
        }

        .panel-title {
          font-size: 13px;
          font-weight: 800;
          letter-spacing: .5px;
          margin-bottom: 5px;
        }

        .panel-description {
          color: #778699;
          font-size: 11px;
          line-height: 1.5;
          margin-bottom: 18px;
        }

        .display-shell {
          padding: 14px;
          border-radius: 23px;
          background: linear-gradient(145deg, #27303b, #080a0e 45%, #202936);
          border: 1px solid #46515e;
          box-shadow: 0 20px 55px #0009;
        }

        .display-screen {
          min-height: 275px;
          border-radius: 14px;
          padding: 17px 17px 14px;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 60%),
            var(--display-bg);
          border: 1px solid #ffffff15;
          color: var(--display-text);
          font-family: "Space Mono", monospace;
        }

        .display-screen::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: .13;
          background: repeating-linear-gradient(
            to bottom,
            transparent 0px,
            transparent 3px,
            #ffffff 4px
          );
        }

        .screen-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: 25px;
          position: relative;
          z-index: 1;
          gap: 8px;
        }

        .screen-icons {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 11px;
          font-size: 12px;
          font-weight: 700;
        }

        .screen-icon {
          color: var(--accent);
          text-shadow: 0 0 12px color-mix(in srgb, var(--accent) 50%, transparent);
        }

        .screen-mode {
          color: var(--accent);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .speed-area {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 22px 0 15px;
        }

        .speed-number {
          font-size: clamp(65px, 13vw, 91px);
          font-weight: 700;
          letter-spacing: -8px;
          line-height: 1;
          color: var(--display-text);
          text-shadow: 0 0 28px color-mix(in srgb, var(--accent) 15%, transparent);
        }

        .speed-unit {
          font-size: 12px;
          letter-spacing: 3px;
          color: var(--display-secondary);
          margin-top: 8px;
        }

        .screen-bottom {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 10px;
          border-top: 1px solid #ffffff18;
          padding-top: 13px;
          position: relative;
          z-index: 1;
        }

        .screen-data-label {
          color: var(--display-secondary);
          font-size: 9px;
          letter-spacing: 1px;
          margin-bottom: 5px;
        }

        .screen-data-value {
          font-size: 14px;
          font-weight: 700;
        }

        .battery-visual {
          width: 75px;
          height: 12px;
          border: 1px solid var(--display-secondary);
          border-radius: 3px;
          padding: 2px;
          position: relative;
          margin-top: 6px;
        }

        .battery-fill {
          height: 100%;
          background: var(--accent);
          border-radius: 1px;
        }

        .battery-visual::after {
          content: "";
          position: absolute;
          right: -5px;
          top: 3px;
          width: 3px;
          height: 4px;
          background: var(--display-secondary);
        }

        .preview-note {
          text-align: center;
          color: #667487;
          font-size: 10px;
          margin-top: 13px;
        }

        .preset-list {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 9px;
        }

        .preset-button {
          padding: 14px;
          border-radius: 12px;
          background: #0a1018;
          border: 1px solid #253344;
          color: #a7b3c2;
          text-align: left;
          cursor: pointer;
          transition: .2s;
        }

        .preset-button.active {
          border-color: var(--accent);
          background: #17212d;
          color: white;
          box-shadow: 0 0 18px color-mix(in srgb, var(--accent) 10%, transparent);
        }

        .preset-name {
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .preset-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
          margin-right: 7px;
          background: var(--preset-color);
        }

        .preset-caption {
          font-size: 10px;
          color: #728196;
          margin-top: 7px;
        }

        .section-label {
          color: #77879a;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
          margin: 22px 0 12px;
        }

        .element-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .element-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 13px;
          background: #0b1119;
          border: 1px solid #1e2b3a;
          border-radius: 12px;
        }

        .element-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .element-icon {
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: #182332;
          color: var(--accent);
          font-size: 11px;
          font-weight: 900;
        }

        .element-name {
          font-size: 12px;
          font-weight: 700;
        }

        .element-detail {
          color: #748296;
          font-size: 10px;
          margin-top: 4px;
        }

        .toggle {
          width: 42px;
          height: 24px;
          border-radius: 30px;
          border: 1px solid #344151;
          background: #151d28;
          padding: 3px;
          cursor: pointer;
          flex-shrink: 0;
          transition: .2s;
        }

        .toggle span {
          display: block;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #758194;
          transition: .2s;
        }

        .toggle.active {
          background: color-mix(in srgb, var(--accent) 25%, #111923);
          border-color: var(--accent);
        }

        .toggle.active span {
          transform: translateX(17px);
          background: var(--accent);
          box-shadow: 0 0 10px var(--accent);
        }

        .color-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .color-card {
          background: #0b1119;
          border: 1px solid #243141;
          border-radius: 12px;
          padding: 13px;
        }

        .color-card label {
          display: block;
          color: #aeb9c7;
          font-size: 11px;
          margin-bottom: 10px;
          font-weight: 700;
        }

        .color-input {
          width: 100%;
          height: 39px;
          border: 1px solid #344255;
          background: #111923;
          border-radius: 8px;
          cursor: pointer;
          padding: 3px;
        }

        .slider-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 15px 0;
        }

        input[type="range"] {
          flex: 1;
          accent-color: var(--accent);
        }

        .slider-value {
          min-width: 48px;
          text-align: right;
          color: var(--accent);
          font-family: "Space Mono", monospace;
          font-size: 12px;
        }

        .text-input {
          width: 100%;
          border-radius: 10px;
          border: 1px solid #293849;
          background: #080e15;
          color: white;
          padding: 13px;
          outline: none;
          font-family: inherit;
          font-size: 13px;
        }

        .text-input:focus {
          border-color: var(--accent);
        }

        .action-button {
          width: 100%;
          border: 1px solid #34475c;
          background: #182536;
          color: white;
          padding: 13px;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 800;
          font-size: 11px;
          letter-spacing: 1px;
          margin-top: 10px;
        }

        .action-button.primary {
          background: var(--accent);
          color: #061018;
          border-color: var(--accent);
        }

        .action-button:hover {
          filter: brightness(1.12);
        }

        .notice {
          margin-top: 18px;
          padding: 13px;
          border-radius: 11px;
          background: #101923;
          border: 1px solid #263747;
          color: #8d9daf;
          font-size: 10px;
          line-height: 1.6;
        }

        .notice strong {
          color: var(--accent);
        }

        .logo-preview {
          min-height: 180px;
          border: 1px solid #28394b;
          border-radius: 15px;
          background: radial-gradient(circle, #18283a, #080d14 70%);
          display: grid;
          place-items: center;
          text-align: center;
          margin-bottom: 18px;
        }

        .logo-preview strong {
          display: block;
          color: var(--accent);
          font-size: clamp(25px, 6vw, 42px);
          letter-spacing: 5px;
          font-weight: 900;
          text-shadow: 0 0 30px color-mix(in srgb, var(--accent) 40%, transparent);
        }

        .logo-preview span {
          color: #788a9e;
          font-size: 9px;
          letter-spacing: 4px;
          margin-top: 10px;
          display: block;
        }

        .footer {
          text-align: center;
          color: #4f5c6c;
          font-size: 9px;
          letter-spacing: 2px;
          margin-top: 30px;
        }

        @media (max-width: 700px) {
          .aeronix-app { padding: 20px 12px 40px; }
          .main-grid { grid-template-columns: 1fr; }
          .panel { padding: 15px; }
          .display-screen { min-height: 255px; }
          .topbar { margin-bottom: 24px; }
          .version { font-size: 9px; }
        }
      `}</style>

      <div className="app-inner">
        <header className="topbar">
          <div className="brand">
            <div className="brand-mark">A</div>
            <div>
              <div className="brand-name">AERONIX</div>
              <div className="brand-sub">DISPLAY STUDIO</div>
            </div>
          </div>
          <div className="version">G3 DESIGN LAB</div>
        </header>

        <div className="heading">
          <div className="eyebrow">PERSONALIZE YOUR DISPLAY</div>
          <h1>G3 Display Studio</h1>
          <p>Gestalte deine Display-Vorschau mit eigenen Farben, Symbolen und Designs.</p>
        </div>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-button ${page === item.id ? "active" : ""}`}
              onClick={() => setPage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {page === "display" && (
          <div className="main-grid">
            <section className="panel">
              <div className="panel-title">DISPLAY PREVIEW</div>
              <div className="panel-description">
                Live-Vorschau deiner ausgewählten Display-Gestaltung.
              </div>

              <div className="display-shell">
                <div className="display-screen">
                  <div className="screen-top">
                    <div className="screen-icons">
                      {elements.eco && <span className="screen-icon">ECO</span>}
                      {elements.sport && <span className="screen-icon">SPORT</span>}
                      {elements.bluetooth && <span className="screen-icon">ᛒ</span>}
                      {elements.lock && <span className="screen-icon">▣</span>}
                      {elements.light && <span className="screen-icon">☼</span>}
                      {elements.left && <span className="screen-icon">◀</span>}
                      {elements.right && <span className="screen-icon">▶</span>}
                      {elements.cruise && <span className="screen-icon">C</span>}
                      {elements.warning && <span className="screen-icon">!</span>}
                    </div>
                    {elements.battery && (
                      <div className="screen-mode">{battery}%</div>
                    )}
                  </div>

                  {elements.speed && (
                    <div className="speed-area">
                      <div className="speed-number">{speed}</div>
                      <div className="speed-unit">KM / H</div>
                    </div>
                  )}

                  <div className="screen-bottom">
                    <div>
                      {elements.odometer && (
                        <>
                          <div className="screen-data-label">ODO</div>
                          <div className="screen-data-value">{distance} km</div>
                        </>
                      )}
                      {elements.temperature && (
                        <div style={{ marginTop: 10 }}>
                          <div className="screen-data-label">TEMP</div>
                          <div className="screen-data-value">32°C</div>
                        </div>
                      )}
                    </div>

                    {elements.battery && (
                      <div>
                        <div className="screen-data-label">BATTERY</div>
                        <div className="battery-visual">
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

              <div className="preview-note">
                VISUAL SIMULATION · NOT CONNECTED TO SCOOTER
              </div>

              <div className="section-label">PRESET DESIGNS</div>
              <div className="preset-list">
                {Object.keys(PRESETS).map((name) => (
                  <button
                    key={name}
                    className={`preset-button ${preset === name ? "active" : ""}`}
                    onClick={() => applyPreset(name)}
                  >
                    <div className="preset-name">
                      <span
                        className="preset-dot"
                        style={{ "--preset-color": PRESETS[name].accent }}
                      />
                      {name}
                    </div>
                    <div className="preset-caption">
                      {name === "STOCK" && "Original inspired"}
                      {name === "KASAI" && "Red signature"}
                      {name === "NØVEX" && "Ice blue edition"}
                      {name === "NEON" && "Neon green edition"}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="panel">
              <div className="panel-title">LIVE CONTROLS</div>
              <div className="panel-description">
                Ändere die Werte, um die Vorschau zu testen.
              </div>

              <div className="section-label">GESCHWINDIGKEITSANZEIGE</div>
              <div className="slider-row">
                <input
                  type="range"
                  min="0"
                  max="99"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                />
                <span className="slider-value">{speed} km/h</span>
              </div>

              <div className="section-label">AKKUANZEIGE</div>
              <div className="slider-row">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={battery}
                  onChange={(e) => setBattery(Number(e.target.value))}
                />
                <span className="slider-value">{battery}%</span>
              </div>

              <div className="section-label">KILOMETERSTAND</div>
              <input
                className="text-input"
                type="number"
                min="0"
                value={distance}
                onChange={(e) => setDistance(Number(e.target.value))}
              />

              <div className="section-label">DISPLAY-ELEMENTE</div>
              <div className="element-list">
                {ELEMENTS.slice(0, 6).map((item) => (
                  <div className="element-row" key={item.id}>
                    <div className="element-left">
                      <div className="element-icon">{item.icon}</div>
                      <div>
                        <div className="element-name">{item.name}</div>
                        <div className="element-detail">{item.detail}</div>
                      </div>
                    </div>
                    <Toggle
                      value={elements[item.id]}
                      onChange={() => updateElement(item.id)}
                    />
                  </div>
                ))}
              </div>

              <button
                className="action-button"
                onClick={() => setPage("elements")}
              >
                ALLE ELEMENTE ÖFFNEN →
              </button>
            </section>
          </div>
        )}

        {page === "elements" && (
          <section className="panel">
            <div className="panel-title">DISPLAY ELEMENTS</div>
            <div className="panel-description">
              Jedes Symbol lässt sich einzeln ein- und ausschalten.
              Deaktivierte Symbole werden in der Vorschau ausgeblendet.
            </div>

            <div className="element-list">
              {ELEMENTS.map((item) => (
                <div className="element-row" key={item.id}>
                  <div className="element-left">
                    <div className="element-icon">{item.icon}</div>
                    <div>
                      <div className="element-name">{item.name}</div>
                      <div className="element-detail">{item.detail}</div>
                    </div>
                  </div>
                  <Toggle
                    value={elements[item.id]}
                    onChange={() => updateElement(item.id)}
                  />
                </div>
              ))}
            </div>

            <button className="action-button" onClick={resetElements}>
              ELEMENTE ZURÜCKSETZEN
            </button>
          </section>
        )}

        {page === "colors" && (
          <section className="panel">
            <div className="panel-title">COLOR CUSTOMIZATION</div>
            <div className="panel-description">
              Erstelle deine eigene Farbkombination oder wähle eines der Presets.
            </div>

            <div className="color-grid">
              <div className="color-card">
                <label>Akzentfarbe</label>
                <input
                  className="color-input"
                  type="color"
                  value={accent}
                  onChange={(e) => {
                    setAccent(e.target.value);
                    setPreset("CUSTOM");
                  }}
                />
              </div>

              <div className="color-card">
                <label>Display-Hintergrund</label>
                <input
                  className="color-input"
                  type="color"
                  value={background}
                  onChange={(e) => {
                    setBackground(e.target.value);
                    setPreset("CUSTOM");
                  }}
                />
              </div>

              <div className="color-card">
                <label>Haupttext</label>
                <input
                  className="color-input"
                  type="color"
                  value={textColor}
                  onChange={(e) => {
                    setTextColor(e.target.value);
                    setPreset("CUSTOM");
                  }}
                />
              </div>

              <div className="color-card">
                <label>Sekundärtext</label>
                <input
                  className="color-input"
                  type="color"
                  value={secondary}
                  onChange={(e) => {
                    setSecondary(e.target.value);
                    setPreset("CUSTOM");
                  }}
                />
              </div>

              <div className="color-card">
                <label>Display-Ring</label>
                <input
                  className="color-input"
                  type="color"
                  value={ring}
                  onChange={(e) => {
                    setRing(e.target.value);
                    setPreset("CUSTOM");
                  }}
                />
              </div>
            </div>

            <div className="section-label">SCHNELLE FARBPALETTEN</div>
            <div className="preset-list">
              {Object.keys(PRESETS).map((name) => (
                <button
                  key={name}
                  className={`preset-button ${preset === name ? "active" : ""}`}
                  onClick={() => applyPreset(name)}
                >
                  <div className="preset-name">{name}</div>
                  <div className="preset-caption">
                    {PRESETS[name].accent}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {page === "logo" && (
          <section className="panel">
            <div className="panel-title">BOOT SCREEN DESIGN</div>
            <div className="panel-description">
              Gestalte das Startlogo deiner Display-Vorschau.
            </div>

            <div className="logo-preview">
              {showLogo ? (
                <div>
                  <strong>{logo || "AERONIX"}</strong>
                  <span>DISPLAY SYSTEM</span>
                </div>
              ) : (
                <span>STARTLOGO AUSGEBLENDET</span>
              )}
            </div>

            <div className="section-label">LOGO-TEXT</div>
            <input
              className="text-input"
              value={logo}
              maxLength={16}
              onChange={(e) => setLogo(e.target.value.toUpperCase())}
              placeholder="AERONIX"
            />

            <div className="element-row" style={{ marginTop: 15 }}>
              <div>
                <div className="element-name">Startlogo anzeigen</div>
                <div className="element-detail">Logo in der Vorschau einblenden</div>
              </div>
              <Toggle
                value={showLogo}
                onChange={() => setShowLogo((old) => !old)}
              />
            </div>
          </section>
        )}

        <section className="panel" style={{ marginTop: 18 }}>
          <div className="panel-title">DESIGN PROFILE</div>
          <div className="panel-description">
            Speichere dein Design als Datei oder lade ein vorhandenes Profil.
          </div>

          <button className="action-button primary" onClick={exportDesign}>
            ↓ EXPORT DESIGN
          </button>

          <label
            className="action-button"
            style={{
              display: "block",
              textAlign: "center",
              cursor: "pointer",
            }}
          >
            ↑ IMPORT DESIGN
            <input
              type="file"
              accept=".json,application/json"
              onChange={importDesign}
              style={{ display: "none" }}
            />
          </label>
        </section>

        <div className="notice">
          <strong>INFO:</strong> AERONIX Display Studio ist eine visuelle
          Design-Vorschau. Die Einstellungen verändern ausschließlich die
          Website und werden nicht auf den Scooter übertragen.
        </div>

        <footer className="footer">
          AERONIX · DISPLAY STUDIO · VISUAL DESIGN LAB
        </footer>
      </div>
    </div>
  );
}

export default App;
