import React, { useState } from "react";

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
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&family=Space+Mono:wght@400;700&display=swap');
*{box-sizing:border-box}
body{margin:0;background:#05070b;font-family:Inter,sans-serif}
button,input{font:inherit}
button{-webkit-tap-highlight-color:transparent;cursor:pointer;color:inherit}
.app{min-height:100vh;color:#f3f6fa;padding:0 14px 24px;background:radial-gradient(800px 500px at 90% 0,color-mix(in srgb,var(--accent) 20%,transparent),transparent 70%),radial-gradient(600px 500px at 0 55%,color-mix(in srgb,var(--accent) 9%,transparent),transparent 70%),#05070b}
.app .layout{max-width:1200px;margin:auto}
.app .row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.app .topbar{height:76px;max-width:none;padding:0;border-bottom:1px solid #ffffff12;margin-bottom:28px}
.app .start{justify-content:flex-start}
.app .brand-symbol{width:42px;height:42px;display:grid;place-items:center;border-radius:14px;font-weight:900;font-size:20px;color:#05070b;background:linear-gradient(145deg,var(--accent),#ffffffcc);box-shadow:0 0 28px var(--glow)}
.app .brand-title{font-size:16px;font-weight:900;letter-spacing:4px}
.app .dim{color:#8d9bae;font-size:11px;line-height:1.6}
.app .status{font-size:10px;letter-spacing:1px;padding:9px 13px;border-radius:30px;background:#ffffff08;border:1px solid #ffffff14;white-space:nowrap}
.app .status i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:7px;background:#e4a64d;box-shadow:0 0 10px #e4a64d}
.app .hero{padding:0;margin-bottom:24px;align-items:flex-end}
.app .eyebrow{color:var(--accent);font-size:10px;font-weight:700;letter-spacing:3px;margin-bottom:10px}
.app .hero h1{font-size:clamp(38px,8vw,62px);margin:0;letter-spacing:-2.5px;line-height:1.05;font-weight:900;background:linear-gradient(100deg,#fff 45%,var(--accent));-webkit-background-clip:text;background-clip:text;color:transparent}
.app .hero p{color:#95a2b5;font-size:14px;line-height:1.6}
.app .hero-tag{color:var(--accent);font-size:10px;letter-spacing:2px;border:1px solid #ffffff18;border-radius:30px;padding:10px 14px}
.app .nav{display:flex;gap:6px;padding:6px;overflow-x:auto;position:sticky;top:8px;z-index:5;margin-bottom:20px;border-radius:19px;border:1px solid #ffffff14;background:#0b1017e0;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.app .nav button{flex:1;min-width:112px;padding:12px;border:1px solid transparent;border-radius:14px;background:none;color:#8d9bae;font-size:12px;font-weight:700}
.app .nav button.active{color:#fff;border-color:var(--accent);background:color-mix(in srgb,var(--accent) 18%,#111925);box-shadow:0 0 22px var(--glow)}
.app .nav b{color:var(--accent);margin-right:7px}
.app .grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(280px,.8fr);gap:18px;align-items:start}
.app .panel{min-width:0;padding:19px;border-radius:25px;border:1px solid #ffffff14;background:linear-gradient(160deg,#ffffff0e,#ffffff04);box-shadow:inset 0 1px 0 #ffffff10,0 24px 60px #0007}
.app .panel h2{font-size:14px;letter-spacing:1.5px;margin:0}
.app .count{color:var(--accent);font:700 10px "Space Mono",monospace;white-space:nowrap}
.app .sub{margin:6px 0 20px}
.app .small-label{color:#8d9bae;font-size:10px;font-weight:700;letter-spacing:2px;margin:26px 0 12px}
.app .display-frame{padding:10px;border-radius:32px;border:1px solid #ffffff30;background:linear-gradient(150deg,#4d5663,#0d1118 35%,#242c37);box-shadow:0 30px 60px #000b,0 0 50px var(--glow)}
.app .display{min-height:285px;display:flex;flex-direction:column;padding:18px;border-radius:23px;font-family:"Space Mono",monospace;background:radial-gradient(ellipse at 50% 40%,var(--glow),transparent 62%),var(--surface)}
.app .symbols{display:flex;flex-wrap:wrap;gap:11px;color:var(--accent);font-size:12px;font-weight:700;min-height:20px}
.app .speed{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:177px}
.app .speed strong{font-size:clamp(82px,18vw,112px);line-height:1;letter-spacing:-8px;text-shadow:0 0 32px var(--glow)}
.app .speed span{font-size:11px;letter-spacing:5px;color:#92a0b0}
.app .bottom{border-top:1px solid #ffffff22;padding-top:12px;align-items:flex-end;font-size:13px}
.app .bar{width:78px;height:10px;padding:2px;border:1px solid #8a9aab;border-radius:4px;margin-top:6px}
.app .bar div{height:100%;background:var(--accent)}
.app .caption{text-align:center;margin-top:14px;letter-spacing:1px;font-size:9px}
.app .cards{display:grid;grid-template-columns:repeat(2,1fr);gap:11px}
.app .card{padding:15px;text-align:left;border-radius:19px;border:1px solid #ffffff12;background:#ffffff08;font-size:12px;font-weight:900}
.app .card.active{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 13%,#0b1119);box-shadow:0 0 20px var(--glow)}
.app .card .dim{font-weight:400;margin-top:6px}
.app .control{padding:15px;margin-bottom:9px;border-radius:17px;border:1px solid #ffffff10;background:#ffffff07}
.app .name{font-size:13px;font-weight:700}
.app .icon{width:38px;height:38px;display:grid;place-items:center;border-radius:12px;font-size:12px;font-weight:900;color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,#0b1119)}
.app .toggle{width:48px;height:28px;padding:3px;flex-shrink:0;border-radius:30px;border:1px solid #ffffff1f;background:#1a222e}
.app .toggle span{display:block;width:20px;height:20px;border-radius:50%;background:#8795a8;transition:.2s}
.app .toggle.on{background:var(--accent)}
.app .toggle.on span{transform:translateX(20px);background:#fff}
.app input[type=range]{flex:1;accent-color:var(--accent)}
.app .text-input{width:100%;padding:14px;font-size:16px;color:#fff;border-radius:15px;border:1px solid #ffffff18;background:#0006;outline-color:var(--accent)}
.app input[type=color]{width:100%;height:54px;border:0;background:none}
.app .button{display:block;width:100%;margin-top:10px;padding:15px;text-align:center;cursor:pointer;font-size:11px;font-weight:700;letter-spacing:1px;border-radius:16px;border:1px solid #ffffff18;background:#ffffff0a}
.app .primary{border:0;color:#05070b;background:linear-gradient(110deg,var(--accent),#ffffffdd);box-shadow:0 8px 28px var(--glow)}
.app button:active{transform:scale(.97)}
.app .logo-preview{min-height:225px;display:grid;place-items:center;text-align:center;border-radius:23px;border:1px solid #ffffff18;background:radial-gradient(circle,var(--glow),#05070b 72%)}
.app .logo-preview strong{display:block;font-size:clamp(28px,8vw,48px);letter-spacing:6px;color:var(--accent);text-shadow:0 0 30px var(--glow)}
.app .notice{margin-top:18px;padding:15px;border-radius:17px;border:1px solid #ffffff12;background:#ffffff06}
.app .footer{display:block;width:auto;max-width:none;margin:0;border:0;text-align:center;padding:28px 0 8px;font-size:9px;letter-spacing:2px;color:#617084}
@media(max-width:760px){.app .grid{grid-template-columns:1fr}.app .hero-tag{display:none}}
`;

function Toggle({ value, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`toggle ${value ? "on" : ""}`}>
      <span />
    </button>
  );
}

function Panel({ title, tag, sub, children, style }) {
  return (
    <section className="panel" style={style}>
      <div className="row">
        <h2>{title}</h2>
        <span className="count">{tag}</span>
      </div>
      <div className="dim sub">{sub}</div>
      {children}
    </section>
  );
}

function Screen({ speed, top, bottom }) {
  return (
    <div className="display-frame">
      <div className="display">
        {top}
        <div className="speed">
          <strong>{speed}</strong>
          <span>KM / H</span>
        </div>
        {bottom}
      </div>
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

  const current = themes[theme];
  const accent = customAccent || current.accent;
  const activeCount = Object.values(activeIndicators).filter(Boolean).length;

  const toggleIndicator = (id) =>
    setActiveIndicators((old) => ({ ...old, [id]: !old[id] }));

  const selectTheme = (name) => {
    setTheme(name);
    setCustomAccent(null);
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

  const control = ([id, name, description, icon], withIcon) => (
    <div className="control row" key={id}>
      <div className="row start">
        {withIcon && <div className="icon">{icon}</div>}
        <div>
          <div className="name">{name}</div>
          <div className="dim">{description}</div>
        </div>
      </div>
      <Toggle value={activeIndicators[id]} onClick={() => toggleIndicator(id)} />
    </div>
  );

  return (
    <div className="app"
      style={{ "--accent": accent, "--glow": current.glow, "--surface": current.background }}>
      <style>{css}</style>
      <div className="layout">
        <header className="row topbar">
          <div className="row start">
            <div className="brand-symbol">A</div>
            <div>
              <div className="brand-title">AERONIX</div>
              <div className="dim" style={{ fontSize: 8, letterSpacing: 2 }}>
                NEXT GENERATION DISPLAY LAB
              </div>
            </div>
          </div>
          <div className="status"><i />VISUAL MODE</div>
        </header>

        <section className="row hero">
          <div>
            <div className="eyebrow">G3 DISPLAY CUSTOMIZATION</div>
            <h1>Make it yours.</h1>
            <p>Build your own display identity.<br />Customize every visual detail.</p>
          </div>
          <div className="hero-tag">AERONIX / STUDIO 01</div>
        </section>

        <nav className="nav">
          {tabs.map(([id, name, icon]) => (
            <button key={id} className={activeTab === id ? "active" : ""}
              onClick={() => setActiveTab(id)}>
              <b>{icon}</b>{name}
            </button>
          ))}
        </nav>

        {activeTab === "overview" && (
          <div className="grid">
            <Panel title="DISPLAY PREVIEW" tag="LIVE PREVIEW"
              sub="Your current G3 visual configuration.">
              <Screen
                speed={activeIndicators.speed === false ? "--" : speed}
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
                  <div className="row bottom">
                    <div>
                      {activeIndicators.odometer && (
                        <><div className="dim">ODO</div>{distance} km</>
                      )}
                      {activeIndicators.temperature && (
                        <div style={{ marginTop: 9 }}><div className="dim">TEMP</div>32°C</div>
                      )}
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
              <div className="dim caption">DISPLAY SIMULATION · NOT CONNECTED</div>
              <div className="small-label">SELECT YOUR DESIGN</div>
              <div className="cards">
                {Object.entries(themes).map(([name, value]) => (
                  <button key={name} className={`card ${theme === name ? "active" : ""}`}
                    onClick={() => selectTheme(name)}>
                    <span style={{ color: value.accent, marginRight: 7 }}>●</span>{name}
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
              {indicators.slice(0, 5).map((item) => control(item, false))}
              <button className="button" onClick={() => setActiveTab("indicators")}>
                OPEN ALL INDICATORS →
              </button>
            </Panel>
          </div>
        )}

        {activeTab === "design" && (
          <Panel title="DESIGN STUDIO" tag="05 PRESETS"
            sub="Choose a complete visual identity for your display.">
            <div className="cards">
              {Object.entries(themes).map(([name, value]) => (
                <button key={name} className={`card ${theme === name ? "active" : ""}`}
                  onClick={() => selectTheme(name)}>
                  <div style={{
                    height: 72, display: "grid", placeItems: "center", marginBottom: 13,
                    borderRadius: 13, fontSize: 28, fontFamily: "monospace",
                    color: value.accent, border: `1px solid ${value.accent}66`,
                    background: `radial-gradient(circle, ${value.glow}, ${value.background})`,
                  }}>24</div>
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
            {indicators.map((item) => control(item, true))}
            <button className="button" onClick={() => setActiveIndicators(initialIndicators)}>
              RESET INDICATORS
            </button>
          </Panel>
        )}

        {activeTab === "colors" && (
          <Panel title="APPEARANCE" tag="CUSTOM COLORS"
            sub="Choose the accent color used throughout your visual design.">
            <div className="control">
              <div className="name">Accent Color</div>
              <input type="color" value={accent}
                onChange={(e) => setCustomAccent(e.target.value)} />
            </div>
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
                  <div className="dim" style={{ letterSpacing: 4 }}>DISPLAY SYSTEM</div>
                </div>
              ) : (
                <span className="dim">LOGO HIDDEN</span>
              )}
            </div>
            <div className="small-label">LOGO TEXT</div>
            <input className="text-input" value={logo} maxLength={16} placeholder="AERONIX"
              onChange={(e) => setLogo(e.target.value.toUpperCase())} />
            <div className="control row" style={{ marginTop: 15 }}>
              <div>
                <div className="name">Show startup logo</div>
                <div className="dim">Toggle the logo in the preview.</div>
              </div>
              <Toggle value={showLogo} onClick={() => setShowLogo(!showLogo)} />
            </div>
          </Panel>
        )}

        <Panel title="PROFILE MANAGER" tag="LOCAL DESIGN" style={{ marginTop: 18 }}
          sub="Export your visual profile or import a previously saved one.">
          <button className="button primary" onClick={exportProfile}>↓ EXPORT PROFILE</button>
          <label className="button">
            ↑ IMPORT PROFILE
            <input type="file" accept=".json,application/json" onChange={importProfile}
              style={{ display: "none" }} />
          </label>
        </Panel>

        <div className="dim notice">
          <b style={{ color: "var(--accent)" }}>VISUAL DEMO ONLY</b> — This studio changes the
          appearance of the website preview only. It does not connect to, write to, or modify
          scooter firmware.
        </div>

        <footer className="footer">AERONIX © DISPLAY DESIGN STUDIO</footer>
      </div>
    </div>
  );
}

export default App;
