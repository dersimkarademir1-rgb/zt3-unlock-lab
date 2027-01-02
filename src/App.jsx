import React, { useState, useEffect } from "react";

const mk = (accent, glow, background, label) => ({ accent, glow, background, label });
const themes = {
  AERONIX: mk("#48c8ff", "rgba(72,200,255,.25)", "#080d14", "Signature blue"),
  KASAI: mk("#ff405d", "rgba(255,64,93,.25)", "#10090e", "Crimson edition"),
  NOVEX: mk("#a78bfa", "rgba(167,139,250,.25)", "#0d0a16", "Purple edition"),
  PHANTOM: mk("#e5e7eb", "rgba(229,231,235,.16)", "#090b0e", "Stealth edition"),
  VOLT: mk("#b5ff45", "rgba(181,255,69,.22)", "#0b1009", "Electric edition"),
};

const initialIndicators = {
  eco: false, sport: true, bluetooth: false, lock: false, light: true,
  left: false, right: false, cruise: false, warning: false,
  temperature: false, battery: true, odometer: true,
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

const colors = ["#48c8ff", "#ff405d", "#a78bfa", "#e5e7eb", "#b5ff45", "#ffb84d"];

const css = `
*{box-sizing:border-box}
body{margin:0;background:#05070b;font-family:system-ui,sans-serif}
.app{min-height:100vh;color:#f3f6fa;padding:16px 14px 30px;background:radial-gradient(700px 500px at 90% 0,var(--glow),transparent 70%),#05070b}
.app .layout{max-width:760px;margin:auto}
.app button,.app input{font:inherit;color:inherit}
.app .row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.app h1{font-size:44px;margin:24px 0 6px;letter-spacing:-2px;color:var(--accent)}
.app .dim{color:#8d9bae;font-size:12px;line-height:1.6}
.app .nav{display:flex;gap:6px;overflow-x:auto;position:sticky;top:8px;z-index:5;padding:6px;margin:20px 0;border-radius:18px;background:#101722ee}
.app .nav button{flex:1;min-width:112px;padding:12px;border:0;border-radius:13px;background:none;font-size:12px;font-weight:700}
.app .nav button.active{background:var(--accent);color:#05070b}
.app .panel{display:block;padding:19px;margin-bottom:16px;border-radius:25px;border:1px solid #ffffff14;background:#ffffff09}
.app h2{font-size:14px;letter-spacing:1.5px;margin:0}
.app .count{color:var(--accent);font:700 11px monospace;white-space:nowrap}
.app .small-label{color:#8d9bae;font-size:10px;font-weight:700;letter-spacing:2px;margin:24px 0 10px}
.app .display{min-height:300px;display:flex;flex-direction:column;padding:18px;margin-top:16px;border-radius:32px;border:8px solid #28313d;font-family:monospace;background:radial-gradient(circle,var(--glow),transparent 65%),var(--surface);box-shadow:0 0 45px var(--glow)}
.app .symbols{display:flex;flex-wrap:wrap;gap:11px;color:var(--accent);font-weight:700;min-height:20px}
.app .speed{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center}
.app .speed strong{font-size:110px;line-height:1;letter-spacing:-8px;text-shadow:0 0 32px var(--glow)}
.app .bar{width:80px;height:9px;border:1px solid #8a9aab;border-radius:4px}
.app .bar div{height:100%;background:var(--accent)}
.app .cards{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.app .card{padding:15px;text-align:left;border-radius:18px;border:1px solid #ffffff14;background:#ffffff08;font-weight:800;font-size:12px}
.app .card.active{border-color:var(--accent);box-shadow:0 0 20px var(--glow)}
.app .control{padding:14px;margin-bottom:9px;border-radius:16px;background:#ffffff08}
.app .toggle{width:48px;height:28px;padding:3px;flex-shrink:0;border:0;border-radius:30px;background:#344052}
.app .toggle span{display:block;width:22px;height:22px;border-radius:50%;background:#fff;transition:.2s}
.app .toggle.on{background:var(--accent)}
.app .toggle.on span{transform:translateX(20px)}
.app input[type=range]{flex:1;accent-color:var(--accent)}
.app .text-input{width:100%;padding:14px;font-size:16px;border-radius:14px;border:1px solid #ffffff20;background:#0006}
.app .button{display:block;width:100%;margin-top:10px;padding:15px;text-align:center;font-size:11px;font-weight:700;border-radius:15px;border:1px solid #ffffff20;background:#ffffff0a}
.app .button.primary{border:0;background:var(--accent);color:#05070b}
.app .logo-preview{min-height:220px;display:grid;place-items:center;text-align:center;margin-top:16px;border-radius:22px;background:radial-gradient(circle,var(--glow),#05070b 72%)}
.app .logo-preview strong{display:block;font-size:34px;letter-spacing:5px;color:var(--accent)}
`;

function Toggle({ value, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`toggle ${value ? "on" : ""}`}>
      <span />
    </button>
  );
}

function Panel({ title, tag, sub, children }) {
  return (
    <section className="panel">
      <div className="row"><h2>{title}</h2><span className="count">{tag}</span></div>
      <div className="dim">{sub}</div>
      {children}
    </section>
  );
}

function Screen({ speed, top, bottom }) {
  return (
    <div className="display">
      {top}
      <div className="speed"><strong>{speed}</strong><span className="dim">KM / H</span></div>
      {bottom}
    </div>
  );
}

function Range({ label, max, value, onChange, unit }) {
  return (
    <>
      <div className="small-label">{label}</div>
      <div className="row">
        <input type="range" min="0" max={max} value={value}
          onChange={(e) => onChange(Number(e.target.value))} />
        <span className="count">{value}{unit}</span>
      </div>
    </>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [theme, setTheme] = useState("AERONIX");
  const [activeIndicators, setActiveIndicators] = useState(initialIndicators);
  const [speed, setSpeed] = useState(24);
  const [battery, setBattery] = useState(76);
  const [distance, setDistance] = useState(1284);
  const [logo, setLogo] = useState("AERONIX");
  const [showLogo, setShowLogo] = useState(true);
  const [customAccent, setCustomAccent] = useState(null);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    if (!demo) return;
    const timer = setInterval(() => setSpeed((s) => (s >= 45 ? 0 : s + 3)), 200);
    return () => clearInterval(timer);
  }, [demo]);

  const current = themes[theme];
  const accent = customAccent || current.accent;
  const activeCount = Object.values(activeIndicators).filter(Boolean).length;

  const toggleIndicator = (id) =>
    setActiveIndicators((old) => ({ ...old, [id]: !old[id] }));

  const selectTheme = (name) => {
    setTheme(name);
    setCustomAccent(null);
  };

  const randomTheme = () => {
    const names = Object.keys(themes).filter((n) => n !== theme);
    selectTheme(names[Math.floor(Math.random() * names.length)]);
  };

  const exportProfile = () => {
    const profile = {
      theme, activeIndicators, speed, battery, distance, logo, showLogo, customAccent,
    };
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" });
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
        if (data.activeIndicators) setActiveIndicators(data.activeIndicators);
        if (data.theme && themes[data.theme]) setTheme(data.theme);
        if (typeof data.speed === "number") setSpeed(data.speed);
        if (typeof data.battery === "number") setBattery(data.battery);
        if (typeof data.distance === "number") setDistance(data.distance);
        if (typeof data.logo === "string") setLogo(data.logo);
        if (typeof data.showLogo === "boolean") setShowLogo(data.showLogo);
        if (data.customAccent) setCustomAccent(data.customAccent);
      } catch {
        alert("Invalid profile file.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  const control = ([id, name, description, icon]) => (
    <div className="control row" key={id}>
      <div><b>{icon} {name}</b><div className="dim">{description}</div></div>
      <Toggle value={activeIndicators[id]} onClick={() => toggleIndicator(id)} />
    </div>
  );

  return (
    <div className="app"
      style={{ "--accent": accent, "--glow": current.glow, "--surface": current.background }}>
      <style>{css}</style>
      <div className="layout">
        <header className="row">
          <div><b>AERONIX</b><div className="dim">NEXT GENERATION DISPLAY LAB</div></div>
          <span className="count">● VISUAL MODE</span>
        </header>

        <h1>Make it yours.</h1>
        <div className="dim">G3 DISPLAY CUSTOMIZATION · AERONIX / STUDIO 01</div>
        <div className="dim">Build your own display identity. Customize every visual detail.</div>

        <nav className="nav">
          {tabs.map(([id, name, icon]) => (
            <button key={id} className={activeTab === id ? "active" : ""}
              onClick={() => setActiveTab(id)}>
              {icon} {name}
            </button>
          ))}
        </nav>

        {activeTab === "overview" && (
          <>
            <Panel title="DISPLAY PREVIEW" tag="LIVE PREVIEW"
              sub="Your current G3 visual configuration.">
              <Screen
                speed={speed}
                top={
                  <div className="row">
                    <div className="symbols">
                      {indicators.map(([id, , , icon]) =>
                        activeIndicators[id] &&
                        !["battery", "odometer", "temperature"].includes(id) ? (
                          <span key={id}>{icon}</span>
                        ) : null
                      )}
                    </div>
                    {activeIndicators.battery && <span className="count">{battery}%</span>}
                  </div>
                }
                bottom={
                  <div className="row">
                    <div>
                      {activeIndicators.odometer && <div>ODO {distance} km</div>}
                      {activeIndicators.temperature && <div>TEMP 32°C</div>}
                    </div>
                    {activeIndicators.battery && (
                      <div>
                        <div className="dim">BATTERY</div>
                        <div className="bar"><div style={{ width: `${battery}%` }} /></div>
                      </div>
                    )}
                  </div>
                }
              />
              <div className="small-label">DISPLAY SIMULATION · NOT CONNECTED</div>
              <button className="button primary" onClick={() => setDemo(!demo)}>
                {demo ? "■ DEMOFAHRT STOPPEN" : "▶ DEMOFAHRT STARTEN"}
              </button>
              <button className="button" onClick={randomTheme}>⚄ ZUFALLSDESIGN</button>
              <div className="small-label">SELECT YOUR DESIGN</div>
              <div className="cards">
                {Object.entries(themes).map(([name, value]) => (
                  <button key={name} className={`card ${theme === name ? "active" : ""}`}
                    onClick={() => selectTheme(name)}>
                    <span style={{ color: value.accent }}>● </span>{name}
                    <div className="dim">{value.label}</div>
                  </button>
                ))}
              </div>
            </Panel>

            <Panel title="QUICK SETTINGS" tag={`${activeCount} ACTIVE`}
              sub="Change the values shown in the display preview.">
              <Range label="SPEED PREVIEW" max="99" value={speed} onChange={setSpeed} unit=" km/h" />
              <Range label="BATTERY PREVIEW" max="100" value={battery} onChange={setBattery} unit="%" />
              <div className="small-label">ODOMETER PREVIEW</div>
              <input className="text-input" type="number" value={distance}
                onChange={(e) => setDistance(Number(e.target.value))} />
              <div className="small-label">DISPLAY INDICATORS</div>
              {indicators.slice(0, 5).map(control)}
              <button className="button" onClick={() => setActiveTab("indicators")}>
                OPEN ALL INDICATORS →
              </button>
            </Panel>
          </>
        )}

        {activeTab === "design" && (
          <Panel title="DESIGN STUDIO" tag="05 PRESETS"
            sub="Choose a complete visual identity for your display.">
            <div className="cards">
              {Object.entries(themes).map(([name, value]) => (
                <button key={name} className={`card ${theme === name ? "active" : ""}`}
                  onClick={() => selectTheme(name)}>
                  <div style={{ fontSize: 30, color: value.accent }}>24</div>
                  {name}
                  <div className="dim">{theme === name ? "CURRENT DESIGN" : "SELECT DESIGN"}</div>
                </button>
              ))}
            </div>
            <div className="small-label">CURRENT CONFIGURATION</div>
            <Screen speed={speed} />
          </Panel>
        )}

        {activeTab === "indicators" && (
          <Panel title="INDICATOR CONTROL" tag={`${activeCount} / ${indicators.length}`}
            sub="Each indicator has its own setting. Disabled icons are hidden from the display preview.">
            {indicators.map(control)}
            <button className="button" onClick={() => setActiveIndicators(initialIndicators)}>
              RESET INDICATORS
            </button>
          </Panel>
        )}

        {activeTab === "colors" && (
          <Panel title="APPEARANCE" tag="CUSTOM COLORS"
            sub="Choose the accent color used throughout your visual design.">
            <div className="small-label">Accent Color</div>
            <input type="color" value={accent}
              onChange={(e) => setCustomAccent(e.target.value)} />
            <div className="small-label">QUICK COLORS</div>
            <div className="cards">
              {colors.map((color) => (
                <button key={color} className="card" onClick={() => setCustomAccent(color)}>
                  <div style={{ height: 34, borderRadius: 10, background: color }} />
                  <div className="dim">{color}</div>
                </button>
              ))}
            </div>
            <div className="small-label">PREVIEW</div>
            <Screen speed={speed} />
          </Panel>
        )}

        {activeTab === "startup" && (
          <Panel title="BOOT SCREEN DESIGNER" tag="STARTUP VISUAL"
            sub="Customize the logo shown in your website preview.">
            <div className="logo-preview">
              {showLogo ? (
                <div>
                  <strong>{logo || "AERONIX"}</strong>
                  <div className="dim">DISPLAY SYSTEM</div>
                </div>
              ) : (
                <span className="dim">LOGO HIDDEN</span>
              )}
            </div>
            <div className="small-label">LOGO TEXT</div>
            <input className="text-input" value={logo} maxLength={16} placeholder="AERONIX"
              onChange={(e) => setLogo(e.target.value.toUpperCase())} />
            <div className="control row">
              <div><b>Show startup logo</b><div className="dim">Toggle the logo in the preview.</div></div>
              <Toggle value={showLogo} onClick={() => setShowLogo(!showLogo)} />
            </div>
          </Panel>
        )}

        <Panel title="PROFILE MANAGER" tag="LOCAL DESIGN"
          sub="Export your visual profile or import a previously saved one.">
          <button className="button primary" onClick={exportProfile}>↓ EXPORT PROFILE</button>
          <label className="button">
            ↑ IMPORT PROFILE
            <input type="file" accept=".json,application/json" onChange={importProfile}
              style={{ display: "none" }} />
          </label>
        </Panel>

        <div className="dim">
          <b>VISUAL DEMO ONLY</b> — This studio changes the appearance of the website preview
          only. It does not connect to, write to, or modify scooter firmware.
        </div>
        <div className="dim">AERONIX © DISPLAY DESIGN STUDIO</div>
      </div>
    </div>
  );
}

export default App;
