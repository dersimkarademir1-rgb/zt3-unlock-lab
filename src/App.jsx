import React, { useEffect, useState } from "react";

const COLORS = ["#ffffff","#c0c7d1","#8a8f98","#ff3326","#ff1f5a","#ff6a1a",
  "#ff9f1c","#ffd60a","#f4ffc4","#b5ff45","#22c55e","#00b8a0",
  "#6fd3f5","#1e90ff","#2b46d6","#8b5cf6","#e040c0","rainbow"];
const LIGHT = ["#ffffff","#c0c7d1","#f4ffc4","#b5ff45","#ffd60a","#6fd3f5"];

const WALLS = [2905,2911,2908,2909,2907,2913,2912,2906,2910].map((n) => `IMG_${n}.jpeg`);
const src = (w) => w.startsWith("data:") ? w : `${import.meta.env.BASE_URL}wallpapers/${w}`;

const ICONS = {
  all: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  speed: "M4.5 18a9 9 0 1 1 15 0M12 13l4-4",
  unit: "M3 17l5-10M13 17v-6q2-2 4 0v6M17 11q4-2 4 1v5",
  clock: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3 2",
  battery: "M3 7h16v10H3zM22 11v2M12 9l-3 3h4l-3 3",
  trip: "M5 19h10a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h10",
  light: "M13 5h2c8 0 8 14 0 14h-2zM2 7l7 2M2 12h7M2 17l7-2",
  left: "M11 4L3 12l8 8v-4.5h10v-7H11z",
  right: "M13 4l8 8-8 8v-4.5H3v-7h10z",
  cruise: "M5 17a9 9 0 1 1 14 0M12 13L8 9M8 21h8",
  eco: "M5 19C4 9 11 4 20 4c1 10-5 16-13 15M4 21c3-6 7-9 11-11",
  bt: "M7 7l10 10-5 4V3l5 4L7 17",
};

const PARTS = [["speed","Tempo"],["unit","km/h"],["clock","Uhr"],["battery","Akku"],
  ["trip","ODO"],["light","Licht"],["left","Links"],["right","Rechts"],
  ["cruise","Tempomat"],["eco","ECO"],["bt","Bluetooth"]];

// Name, Tempo, Akzent, Range-Kasten
const PRESETS = [
  ["Nebula","#ffffff","#6fd3f5","#2b46d6"], ["Werk","#f4ffc4","#ffffff","#ff3326"],
  ["Rot","#ffffff","#ff3326","#ff3326"], ["Ice","#6fd3f5","#6fd3f5","#00b8a0"],
  ["Violet","#ffffff","#8b5cf6","#8b5cf6"], ["Toxic","#b5ff45","#b5ff45","#22c55e"],
  ["Gold","#ffd60a","#ffd60a","#ff9f1c"], ["Stealth","#c0c7d1","#8a8f98","#8a8f98"],
  ["Orange","#ffffff","#ff9f1c","#ff6a1a"], ["Pink","#ffffff","#e040c0","#e040c0"],
  ["Mint","#ffffff","#00b8a0","#00b8a0"], ["Ocean","#ffffff","#1e90ff","#1e90ff"],
  ["Blood","#ff3326","#ff3326","#ff1f5a"], ["Silber","#ffffff","#c0c7d1","#c0c7d1"],
  ["Lime","#ffffff","#b5ff45","#b5ff45"], ["Rainbow","rainbow","rainbow","rainbow"],
];

const colorsOf = ([, speed, accent, box]) => ({
  speed, unit: accent, battery: box, clock: "#ffffff", trip: "#ffffff",
  light: "#22c55e", left: "#22c55e", right: "#22c55e", cruise: "#1e90ff",
  eco: "#22c55e", bt: "#1e90ff",
});

const DEF = {
  color: colorsOf(PRESETS[0]),
  on: { speed:true, unit:true, clock:true, battery:true, trip:true, light:true,
    left:true, right:true, cruise:false, eco:false, bt:true },
  wall: "", mine: [], boot: "",
};

const merge = (d) => ({ ...DEF, ...d,
  color: { ...DEF.color, ...d?.color }, on: { ...DEF.on, ...d?.on } });

const load = () => {
  try { return merge(JSON.parse(localStorage.getItem("aeronix-g3-v3"))); }
  catch { return DEF; }
};

const paint = (c) =>
  c === "rainbow" ? "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)" : c;

const shrink = (file, done) => {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const s = Math.min(1, 700 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = img.width * s;
    c.height = img.height * s;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    done(c.toDataURL("image/jpeg", 0.8));
  };
  img.src = url;
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
body{margin:0;background:#05070c;overflow-x:hidden}
.ax{max-width:430px;margin:auto;padding:0 12px 110px;color:#fff;font-family:Outfit,system-ui,sans-serif}
.ax *{box-sizing:border-box;letter-spacing:normal}
.ax button{font-family:inherit;color:#fff;cursor:pointer}
.ax h1{margin:18px 2px 12px;font-size:28px}
.ax h2{margin:0 0 10px;font-size:17px;font-weight:600}
.ax section{margin-bottom:10px;padding:12px;border-radius:24px;background:#ffffff0a;border:1px solid #ffffff16;scroll-margin-top:10px}
.ax-device{width:250px;margin:4px auto;padding:16px 16px 14px;border-radius:38px;background:linear-gradient(160deg,#2c2f37,#17181d);border:1px solid #ffffff20}
.ax-glass{padding:7px 7px 18px;border-radius:24px;background:#000}
.ax-tft{position:relative;height:272px;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:8px 5px 5px;text-shadow:0 1px 5px #000c}
.ax-knob{width:32px;height:32px;margin:12px auto 0;border-radius:50%;background:radial-gradient(circle at 40% 30%,#444853,#1b1c22)}
.ax-top{display:flex;align-items:center;gap:6px;font-size:17px;font-weight:600;line-height:1}
.ax-modes{display:flex;align-items:center;gap:8px;margin-top:5px;font-size:19px;font-weight:700;line-height:1}
.ax-blink{position:absolute;top:7px;animation:ax-b 1s steps(2) infinite}
.ax-speed{font-size:112px;font-weight:700;line-height:.92;margin-top:4px}
.ax-unit{font-size:14px;font-weight:600;margin:0 0 5px}
.ax-info{width:100%;border-radius:11px;background:#0008}
.ax-odo{display:flex;justify-content:space-between;padding:4px 10px;font-size:13px;font-weight:600}
.ax-range{display:flex;justify-content:space-between;align-items:flex-end;margin:0 3px 3px;padding:6px 9px;border-radius:10px;background:currentColor;text-shadow:none}
.ax-range div{color:var(--ink);font-size:12px;font-weight:600}
.ax-range span{display:block;margin-bottom:10px}
.ax-range strong{font-size:38px;font-weight:400;line-height:.85}
.ax-brand{margin-top:auto;font-size:11px;font-weight:800;font-style:italic}
.ax-row{display:flex;gap:8px;overflow-x:auto;padding:3px 2px 8px;scrollbar-width:none}
.ax-row::-webkit-scrollbar{display:none}
.ax-row>*{flex:0 0 auto}
.ax-chip{width:64px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 0 7px;border-radius:16px;border:1px solid #ffffff16;background:#ffffff08;font-size:10px}
.ax-chip.sel{border-color:#fff;background:#ffffff1f}
.ax-sw{width:34px;height:34px;padding:0;border-radius:50%;border:1px solid #ffffff35}
.ax-sw.sel{border:3px solid #fff}
.ax-preset{width:84px;padding:5px;border-radius:15px;border:1px solid #ffffff16;background:#ffffff08;font-size:11px}
.ax-preset.sel{border-color:#6fd3f5;background:#6fd3f522}
.ax-mini{height:112px;margin-bottom:5px;border-radius:10px;display:flex;flex-direction:column;align-items:center;padding:6px 5px 5px;line-height:1;font-size:8px;background-position:center;background-size:cover}
.ax-mini b{font-size:38px;margin-top:6px}
.ax-mini i{width:100%;height:28px;margin-top:auto;border-radius:6px}
.ax-wall{width:66px;height:118px;border-radius:13px;border:2px solid #ffffff1c;background:#000 center/cover}
.ax-wall.sel{border:3px solid #6fd3f5}
.ax-two{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:4px}
.ax-btn{display:block;width:100%;padding:11px 4px;border-radius:13px;border:1px solid #ffffff1a;background:#ffffff0c;font-size:12px;font-weight:600;text-align:center}
.ax nav{position:fixed;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:406px;margin:auto;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:5px;border-radius:32px;background:#2a2d36c0;border:1px solid #ffffff2a;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);z-index:20}
.ax nav button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 0;border:0;border-radius:26px;background:none;font-size:10px}
.ax nav button.sel{background:linear-gradient(#ffffff40,#ffffff18)}
.ax-rb{color:#ff1f3d!important;animation:ax-h 4s linear infinite}
.ax-blink.ax-rb{animation:ax-h 4s linear infinite,ax-b 1s steps(2) infinite}
@keyframes ax-h{to{filter:hue-rotate(360deg)}}
@keyframes ax-b{50%{opacity:.15}}
`;

function Icon({ name, size = 20 }) {
  const solid = name === "left" || name === "right";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={solid ? "currentColor" : "none"}
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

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
  const [part, setPart] = useState("speed");
  const [view, setView] = useState("Fahren");
  const [tab, setTab] = useState("display");
  const [speed, setSpeed] = useState(25);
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
    try { localStorage.setItem("aeronix-g3-v3", JSON.stringify(cfg)); } catch {}
  }, [cfg]);

  const set = (key, value) => setCfg((o) => ({ ...o, [key]: value }));

  const pickColor = (c) => setCfg((o) => {
    const ids = part === "all" ? PARTS.map(([id]) => id) : [part];
    const color = { ...o.color };
    const on = { ...o.on };
    ids.forEach((id) => { color[id] = c; if (part !== "all") on[id] = true; });
    return { ...o, color, on };
  });

  const look = (id, extra = "") => ({
    className: `${extra} ${cfg.color[id] === "rainbow" ? "ax-rb" : ""}`,
    style: { color: cfg.color[id], visibility: cfg.on[id] ? "visible" : "hidden" },
    onClick: () => setPart(id),
  });

  const upload = (done) => (e) => {
    const file = e.target.files?.[0];
    if (file) shrink(file, done);
    e.target.value = "";
  };

  const go = (id) => {
    setTab(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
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
  const wall = cfg.wall
    ? `linear-gradient(#0006,#0006), url("${src(cfg.wall)}") center/cover` : "#000";

  const symbol = (id, size, extra = "", style = {}) => {
    const l = look(id, extra);
    return (
      <span {...l} style={{ ...l.style, ...style }}>
        <Icon name={id} size={size} />
      </span>
    );
  };

  return (
    <div className="ax">
      <style>{css}</style>
      <h1>AERONIX</h1>

      <section id="display">
        <div className="ax-device">
          <div className="ax-glass">
            <div className="ax-tft" style={{ background: view === "Startlogo" ? "#000" : wall }}>
              {view === "Fahren" && (
                <>
                  {symbol("left", 24, "ax-blink", { left: 9 })}
                  {symbol("right", 24, "ax-blink", { right: 9 })}
                  <div className="ax-top">
                    {symbol("light", 20)}
                    <span {...look("clock")}>{time}</span>
                  </div>
                  <div className="ax-modes">
                    {cfg.on.bt && symbol("bt", 18)}
                    {cfg.on.eco && symbol("eco", 18)}
                    <span style={{ color: "#8a8e97" }}>D</span>
                    <span style={{ color: "#ff3326" }}>S</span>
                    {cfg.on.cruise && symbol("cruise", 19)}
                  </div>
                  <div {...look("speed", "ax-speed")}>{speed}</div>
                  <div {...look("unit", "ax-unit")}>km/h</div>
                  <div className="ax-info">
                    <div {...look("trip", "ax-odo")}><span>ODO</span><span>484km</span></div>
                    <div {...look("battery", "ax-range")}
                      style={{ ...look("battery").style, "--ink": ink }}>
                      <div><span>RANGE</span>⚡ 87%</div>
                      <div><strong>35.9</strong> km</div>
                    </div>
                  </div>
                  <div className="ax-brand">AERONIX</div>
                </>
              )}
              {view === "Parken" && (
                <>
                  <div {...look("clock", "ax-top")}>{time}</div>
                  <div {...look("speed", "ax-speed")}
                    style={{ ...look("speed").style, fontSize: 76, marginTop: 60 }}>87%</div>
                  <div {...look("unit", "ax-unit")}>AKKU</div>
                </>
              )}
              {view === "Startlogo" && (cfg.boot ? (
                <img src={cfg.boot} alt=""
                  style={{ width: "75%", aspectRatio: 1, objectFit: "cover", margin: "auto" }} />
              ) : (
                <div className="ax-brand" style={{ margin: "auto", fontSize: 24 }}>AERONIX</div>
              ))}
            </div>
          </div>
          <div className="ax-knob" />
        </div>

        <div className="ax-two" style={{ gridTemplateColumns: "1fr 1fr 1fr", marginBottom: 10 }}>
          {["Fahren", "Parken", "Startlogo"].map((v) => (
            <button key={v} className="ax-btn"
              style={{ borderColor: view === v ? "#fff" : undefined }}
              onClick={() => setView(v)}>{v}</button>
          ))}
        </div>

        <div className="ax-row">
          {[["all", "Alle"], ...PARTS].map(([id, name]) => (
            <button key={id} className={`ax-chip ${part === id ? "sel" : ""}`}
              onClick={() => setPart(id)}>
              <span className={cfg.color[id] === "rainbow" ? "ax-rb" : ""}
                style={{ color: cfg.color[id] || "#fff", opacity: cfg.on[id] === false ? 0.3 : 1 }}>
                <Icon name={id} size={22} />
              </span>
              {name}
            </button>
          ))}
        </div>
        <div className="ax-row">
          {COLORS.map((c) => (
            <button key={c} aria-label={c}
              className={`ax-sw ${cfg.color[part] === c ? "sel" : ""}`}
              style={{ background: paint(c) }} onClick={() => pickColor(c)} />
          ))}
        </div>
        {part !== "all" && (
          <button className="ax-btn"
            onClick={() => set("on", { ...cfg.on, [part]: !cfg.on[part] })}>
            {cfg.on[part] ? "Anzeige ausblenden" : "Anzeige einblenden"}
          </button>
        )}
      </section>

      <section id="designs">
        <h2>Designs</h2>
        <div className="ax-row">
          {PRESETS.map((p) => {
            const [name, s, accent, box] = p;
            const active = cfg.color.speed === s && cfg.color.battery === box;
            const tone = (c) => (c === "rainbow" ? "#e040c0" : c);
            return (
              <button key={name} className={`ax-preset ${active ? "sel" : ""}`}
                onClick={() => set("color", colorsOf(p))}>
                <div className="ax-mini" style={{ background: wall }}>
                  <span>17:03</span>
                  <b style={{ color: tone(s) }}>25</b>
                  <span style={{ color: tone(accent) }}>km/h</span>
                  <i style={{ background: paint(box) }} />
                </div>
                {name}
              </button>
            );
          })}
        </div>
      </section>

      <section id="wallpaper">
        <h2>Background</h2>
        <div className="ax-row">
          {["", ...WALLS, ...cfg.mine].map((w, i) => (
            <button key={i} aria-label={`Background ${i + 1}`}
              className={`ax-wall ${cfg.wall === w ? "sel" : ""}`}
              style={w ? { backgroundImage: `url("${src(w)}")` } : undefined}
              onClick={() => set("wall", w)} />
          ))}
        </div>
        <div className="ax-two">
          <Upload label="+ Add Background" onChange={upload((data) =>
            setCfg((o) => ({ ...o, wall: data, mine: [...o.mine, data].slice(-6) })))} />
          <Upload label="+ Startbild" onChange={upload((data) => {
            set("boot", data);
            setView("Startlogo");
          })} />
        </div>
      </section>

      <section id="mehr">
        <h2>Mehr</h2>
        <div className="ax-two">
          <button className="ax-btn" onClick={() => { setView("Fahren"); setDemo(!demo); }}>
            {demo ? "Demofahrt stoppen" : "Demofahrt"}
          </button>
          <button className="ax-btn" onClick={() => setCfg(DEF)}>Zurücksetzen</button>
          <button className="ax-btn" onClick={exportCfg}>Herunterladen</button>
          <Upload label="Importieren" onChange={importCfg} accept=".json,application/json" />
        </div>
        <p style={{ fontSize: 11, color: "#6b7587", textAlign: "center" }}>
          Nur Vorschau, es wird nichts an den Roller übertragen.
        </p>
      </section>

      <nav>
        {[["display", "light", "Display"], ["designs", "all", "Designs"],
          ["wallpaper", "eco", "Wallpaper"], ["mehr", "speed", "Mehr"]].map(([id, icon, name]) => (
          <button key={id} className={tab === id ? "sel" : ""} onClick={() => go(id)}>
            <Icon name={icon} />
            {name}
          </button>
        ))}
      </nav>
    </div>
  );
}
