import React, { useEffect, useState } from "react";

const COLORS = ["#ffffff","#c0c7d1","#8a8f98","#ff3326","#ff1f5a","#ff6a1a",
  "#ff9f1c","#ffd60a","#f4ffc4","#b5ff45","#22c55e","#00b8a0",
  "#6fd3f5","#1e90ff","#2b46d6","#8b5cf6","#e040c0","rainbow"];
const LIGHT = ["#ffffff","#c0c7d1","#f4ffc4","#b5ff45","#ffd60a","#6fd3f5"];

const PARTS = [["speed","Tempo"],["unit","km/h Schrift"],["clock","Uhrzeit"],
  ["battery","Range-Kasten"],["trip","ODO"],["light","Licht"],["left","Blinker links"],
  ["right","Blinker rechts"],["cruise","Tempomat"],["eco","ECO"],["bt","Bluetooth"]];

const glow = (a, b) =>
  `linear-gradient(155deg,#000 18%,${a} 32%,#02030a 46%,#02030a 66%,${b} 80%,#000 94%)`;

const BGS = {
  Nebula: glow("#12365a", "#1b4468"), Schwarz: "#000",
  Rot: glow("#4a0a10", "#7a0f16"), Lila: glow("#2a1350", "#48207a"),
  Grün: glow("#063a28", "#0a5238"), Gold: glow("#3d2a05", "#5c4108"),
  Carbon: "repeating-linear-gradient(45deg,#08080a 0 4px,#191a1e 4px 8px)",
  Silber: "linear-gradient(150deg,#6b7382,#1a1f29 55%,#3f4754)",
};

// Name, Tempo, Akzent, Range-Kasten, Hintergrund
const PRESETS = [
  ["Nebula","#ffffff","#6fd3f5","#2b46d6","Nebula"],
  ["Werk","#f4ffc4","#ffffff","#ff3326","Schwarz"],
  ["Kasai","#ffffff","#ff3326","#c4121c","Rot"],
  ["Ice","#6fd3f5","#6fd3f5","#0e6a96","Nebula"],
  ["Violet","#ffffff","#b79cff","#6d38d9","Lila"],
  ["Toxic","#b5ff45","#b5ff45","#2f7d12","Grün"],
  ["Gold","#ffd60a","#ffd60a","#8a6200","Gold"],
  ["Stealth","#c0c7d1","#8a8f98","#2b2f36","Carbon"],
  ["Silber","#ffffff","#ffffff","#59616e","Silber"],
  ["Orange","#ffffff","#ff9f1c","#d95a00","Schwarz"],
  ["Pink","#ffffff","#ff7ad9","#c0268f","Lila"],
  ["Mint","#ffffff","#5cf2d6","#007d6c","Grün"],
  ["Ocean","#ffffff","#1e90ff","#0a4fb0","Schwarz"],
  ["Blood","#ff3326","#ff3326","#7a0a10","Carbon"],
  ["Ghost","#ffffff","#ffffff","#3a3f4a","Schwarz"],
  ["Rainbow","rainbow","rainbow","rainbow","Schwarz"],
];

const fromPreset = ([, speed, accent, box, bg]) => ({
  bg,
  color: { speed, unit: accent, clock: "#ffffff", battery: box, trip: "#ffffff",
    light: "#22c55e", left: "#22c55e", right: "#22c55e", cruise: "#1e90ff",
    eco: "#22c55e", bt: "#1e90ff" },
});

const DEF = {
  ...fromPreset(PRESETS[0]),
  on: { speed:true, unit:true, clock:true, battery:true, trip:true, light:true,
    left:false, right:false, cruise:false, eco:false, bt:false },
  photo: "", boot: "",
};

const merge = (d) => ({ ...DEF, ...d,
  color: { ...DEF.color, ...d?.color }, on: { ...DEF.on, ...d?.on } });

const load = () => {
  try { return merge(JSON.parse(localStorage.getItem("aeronix-g3-v2"))); }
  catch { return DEF; }
};

const paint = (c) =>
  c === "rainbow" ? "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)" : c;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
body{margin:0;background:#05070c}
.ax{max-width:430px;margin:auto;padding:0 12px 40px;color:#fff;font-family:Outfit,system-ui,sans-serif}
.ax *{box-sizing:border-box}
.ax h1{margin:18px 2px 12px;font-size:28px;font-weight:700}
.ax h1 small{font-size:11px;letter-spacing:3px;color:#6fd3f5;margin-left:10px}
.ax-panel{margin-bottom:10px;padding:12px;border-radius:24px;background:#ffffff0a;border:1px solid #ffffff16}
.ax-panel h2{margin:0 0 10px;font-size:16px;font-weight:600}
.ax-device{width:250px;margin:4px auto 12px;padding:16px 16px 14px;border-radius:38px;background:linear-gradient(160deg,#2c2f37,#17181d);border:1px solid #ffffff20;box-shadow:0 14px 30px #000a}
.ax-glass{padding:7px 7px 18px;border-radius:24px;background:#000}
.ax-tft{position:relative;height:272px;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:8px 5px 5px}
.ax-knob{width:32px;height:32px;margin:12px auto 0;border-radius:50%;background:radial-gradient(circle at 40% 30%,#444853,#1b1c22);border:1px solid #ffffff22}
.ax-top{display:flex;align-items:center;gap:5px;font-size:17px;font-weight:600;line-height:1}
.ax-modes{display:flex;align-items:center;gap:9px;margin-top:4px;font-size:19px;font-weight:700;line-height:1}
.ax-cc{font-size:11px;width:19px;height:19px;border:2px solid;border-radius:50%;display:grid;place-items:center}
.ax-blink{position:absolute;top:8px;font-size:19px;animation:ax-b 1s steps(2) infinite}
.ax-speed{font-size:112px;font-weight:700;line-height:.92;margin-top:4px;font-variant-numeric:tabular-nums}
.ax-unit{font-size:14px;font-weight:600;line-height:1;margin:2px 0 7px}
.ax-info{width:100%;border-radius:11px;background:#ffffff14}
.ax-odo{display:flex;justify-content:space-between;padding:4px 10px;font-size:13px;font-weight:600}
.ax-range{display:flex;justify-content:space-between;align-items:flex-end;margin:0 3px 3px;padding:6px 9px;border-radius:10px;background:currentColor}
.ax-range div{color:var(--ink);font-size:12px;font-weight:600}
.ax-range span{display:block;margin-bottom:10px}
.ax-range strong{font-size:38px;font-weight:400;line-height:.85}
.ax-brand{margin-top:auto;font-size:11px;font-weight:800;font-style:italic;letter-spacing:2px}
.ax-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:30px;background:#00000055;border:1px solid #ffffff12}
.ax button{font-family:inherit;color:#fff;cursor:pointer}
.ax-seg button{padding:9px;border:0;border-radius:24px;background:none;font-size:13px;font-weight:600}
.ax-seg button.sel{background:linear-gradient(#ffffff3a,#ffffff18)}
.ax-presets{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.ax-preset{padding:5px 5px 6px;border-radius:14px;border:1px solid #ffffff14;background:#ffffff08;font-size:11px}
.ax-preset.sel{border-color:#6fd3f5;background:#6fd3f522}
.ax-mini{height:58px;margin-bottom:4px;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:22px;font-weight:700;line-height:1}
.ax-mini i{width:70%;height:9px;margin-top:5px;border-radius:3px}
.ax details{border-top:1px solid #ffffff12}
.ax summary{display:flex;align-items:center;gap:10px;padding:10px 2px;font-size:14px;font-weight:500;list-style:none}
.ax summary::-webkit-details-marker{display:none}
.ax-dot{width:18px;height:18px;border-radius:50%;border:1px solid #ffffff50}
.ax summary input{margin-left:auto;width:20px;height:20px;accent-color:#1e90ff}
.ax-sw{display:grid;grid-template-columns:repeat(9,1fr);gap:7px;padding:2px 2px 12px}
.ax-sw button{aspect-ratio:1;padding:0;border-radius:50%;border:1px solid #ffffff30}
.ax-sw button.sel{border:3px solid #fff}
.ax-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.ax-two{grid-template-columns:1fr 1fr}
.ax-btn{display:block;padding:10px 4px;border-radius:12px;border:1px solid #ffffff1a;background:#ffffff0c;font-size:12px;font-weight:600;text-align:center}
.ax-btn.sel{border-color:#6fd3f5}
.ax-panel input[type=range]{width:100%;margin:6px 0}
.ax-rb{color:#ff1f3d!important;animation:ax-h 4s linear infinite}
.ax-blink.ax-rb{animation:ax-h 4s linear infinite,ax-b 1s steps(2) infinite}
@keyframes ax-h{to{filter:hue-rotate(360deg)}}
@keyframes ax-b{50%{opacity:.1}}
`;

function Upload({ label, onChange, accept = "image/*" }) {
  return (
    <label className="ax-btn">
      {label}
      <input type="file" accept={accept} hidden onChange={onChange} />
    </label>
  );
}

export default function App() {
  const [cfg, setCfg] = useState(load);
  const [view, setView] = useState("Fahren");
  const [speed, setSpeed] = useState(0);
  const [battery, setBattery] = useState(87);
  const [demo, setDemo] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!demo) return;
    const t = setInterval(() => setSpeed((s) => (s >= 45 ? 0 : s + 1)), 120);
    return () => clearInterval(t);
  }, [demo]);

  useEffect(() => {
    try { localStorage.setItem("aeronix-g3-v2", JSON.stringify(cfg)); } catch {}
  }, [cfg]);

  const set = (key, value) => setCfg((o) => ({ ...o, [key]: value }));
  const setPart = (group, id, value) =>
    setCfg((o) => ({ ...o, [group]: { ...o[group], [id]: value } }));

  const look = (id, extra = "") => ({
    className: `${extra} ${cfg.color[id] === "rainbow" ? "ax-rb" : ""}`,
    style: { color: cfg.color[id], visibility: cfg.on[id] ? "visible" : "hidden" },
  });

  const pickImage = (key) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      set(key, reader.result);
      if (key === "boot") setView("Startlogo");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const exportCfg = () => {
    const blob = new Blob([JSON.stringify(cfg)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "aeronix-g3.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const importCfg = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try { setCfg(merge(JSON.parse(await file.text()))); }
    catch { alert("Ungültige Datei."); }
  };

  const time = now.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  const ink = LIGHT.includes(cfg.color.battery) ? "#10131a" : "#ffffff";
  const screenBg = view === "Startlogo" ? "#000"
    : cfg.photo ? `url("${cfg.photo}") center/cover` : BGS[cfg.bg];

  return (
    <div className="ax">
      <style>{css}</style>
      <h1>AERONIX<small>G3 MAX</small></h1>

      <div className="ax-panel">
        <div className="ax-device">
          <div className="ax-glass">
            <div className="ax-tft" style={{ background: screenBg }}>
              {view === "Fahren" && (
                <>
                  <span {...look("left", "ax-blink")}
                    style={{ ...look("left").style, left: 8 }}>◀</span>
                  <span {...look("right", "ax-blink")}
                    style={{ ...look("right").style, right: 8 }}>▶</span>
                  <div className="ax-top">
                    <svg {...look("light")} width="22" height="16" viewBox="0 0 26 19"
                      fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M13 2h3c11 0 11 15 0 15h-3z" />
                      <path d="M2 4l7 2M2 8l7 2M2 12l7 2M2 16l7 2" />
                    </svg>
                    <span {...look("clock")}>{time}</span>
                  </div>
                  <div className="ax-modes">
                    {cfg.on.bt && <span {...look("bt")}>ᛒ</span>}
                    {cfg.on.eco && <span {...look("eco")}>E</span>}
                    <span style={{ color: "#6d717a" }}>D</span>
                    <span style={{ color: "#ff3326" }}>S</span>
                    {cfg.on.cruise && <span {...look("cruise", "ax-cc")}>C</span>}
                  </div>
                  <div {...look("speed", "ax-speed")}>{speed}</div>
                  <div {...look("unit", "ax-unit")}>km/h</div>
                  <div className="ax-info">
                    <div {...look("trip", "ax-odo")}><span>ODO</span><span>484km</span></div>
                    <div {...look("battery", "ax-range")}
                      style={{ ...look("battery").style, "--ink": ink }}>
                      <div><span>RANGE</span>⚡ {battery}%</div>
                      <div><strong>{(battery * 35.9 / 87).toFixed(1)}</strong> km</div>
                    </div>
                  </div>
                </>
              )}
              {view === "Parken" && (
                <>
                  <div {...look("clock", "ax-top")}>{time}</div>
                  <div {...look("speed", "ax-speed")} style={{ ...look("speed").style, fontSize: 76, marginTop: 55 }}>
                    {battery}%
                  </div>
                  <div {...look("unit", "ax-unit")}>AKKU</div>
                </>
              )}
              {view === "Startlogo" && (cfg.boot ? (
                <img src={cfg.boot} alt="" style={{
                  width: "75%", aspectRatio: 1, objectFit: "cover", margin: "auto" }} />
              ) : (
                <div className="ax-brand" style={{ margin: "auto", fontSize: 24 }}>AERONIX</div>
              ))}
              {view !== "Startlogo" && <div className="ax-brand">AERONIX</div>}
            </div>
          </div>
          <div className="ax-knob" />
        </div>
        <div className="ax-seg">
          {["Fahren", "Parken", "Startlogo"].map((v) => (
            <button key={v} className={view === v ? "sel" : ""} onClick={() => setView(v)}>{v}</button>
          ))}
        </div>
      </div>

      <div className="ax-panel">
        <h2>Design</h2>
        <div className="ax-presets">
          {PRESETS.map((p) => {
            const [name, s, , box, bg] = p;
            const active = cfg.color.speed === s && cfg.color.battery === box && cfg.bg === bg;
            return (
              <button key={name} className={`ax-preset ${active ? "sel" : ""}`}
                onClick={() => setCfg((o) => ({ ...o, ...fromPreset(p), photo: o.photo }))}>
                <div className="ax-mini" style={{ background: BGS[bg] }}>
                  <span style={{ color: s === "rainbow" ? "#ff4fd8" : s }}>25</span>
                  <i style={{ background: paint(box) }} />
                </div>
                {name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="ax-panel">
        <h2>Farben einzeln</h2>
        {PARTS.map(([id, name]) => (
          <details key={id}>
            <summary>
              <span className="ax-dot" style={{ background: paint(cfg.color[id]) }} />
              {name}
              <input type="checkbox" checked={cfg.on[id]}
                onChange={(e) => setPart("on", id, e.target.checked)} />
            </summary>
            <div className="ax-sw">
              {COLORS.map((c) => (
                <button key={c} aria-label={c} className={cfg.color[id] === c ? "sel" : ""}
                  style={{ background: paint(c) }} onClick={() => setPart("color", id, c)} />
              ))}
            </div>
          </details>
        ))}
      </div>

      <div className="ax-panel">
        <h2>Hintergrund & Startbild</h2>
        <div className="ax-grid">
          {Object.keys(BGS).map((name) => (
            <button key={name} className={`ax-btn ${!cfg.photo && cfg.bg === name ? "sel" : ""}`}
              onClick={() => setCfg((o) => ({ ...o, bg: name, photo: "" }))}>
              {name}
            </button>
          ))}
        </div>
        <div className="ax-grid ax-two" style={{ marginTop: 8 }}>
          <Upload label="Hintergrundfoto" onChange={pickImage("photo")} />
          <Upload label="Startfoto" onChange={pickImage("boot")} />
        </div>
      </div>

      <div className="ax-panel">
        <h2>Test: {speed} km/h · {battery}%</h2>
        <input type="range" max="99" value={speed} onChange={(e) => setSpeed(+e.target.value)} />
        <input type="range" max="100" value={battery} onChange={(e) => setBattery(+e.target.value)} />
        <div className="ax-grid ax-two">
          <button className="ax-btn" onClick={() => { setView("Fahren"); setDemo(!demo); }}>
            {demo ? "Stoppen" : "Demofahrt"}
          </button>
          <button className="ax-btn" onClick={() => setCfg(DEF)}>Zurücksetzen</button>
          <button className="ax-btn" onClick={exportCfg}>Herunterladen</button>
          <Upload label="Importieren" onChange={importCfg} accept=".json,application/json" />
        </div>
      </div>

      <p style={{ fontSize: 11, color: "#6b7587", textAlign: "center" }}>
        Nur Vorschau, es wird nichts an den Roller übertragen.
      </p>
    </div>
  );
}
