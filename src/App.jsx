import React, { useEffect, useState } from "react";
import "./styles.css";

const COLORS = ["#ffffff","#c0c7d1","#ff1f3d","#ff5a1f","#ff9f1c","#ffd60a",
  "#b5ff45","#22e06b","#00e0b8","#22d3ee","#1e90ff","#3b5bff",
  "#8b5cf6","#d946ef","#ff4fa3","#8a8f98","rainbow"];

const PARTS = [["speed","km/h Anzeige"],["clock","Uhrzeit"],["battery","Akkubalken & Prozent"],
  ["left","Linker Blinker"],["right","Rechter Blinker"],["cruise","Tempomat"],
  ["eco","ECO"],["light","Licht"],["bt","Bluetooth"],["trip","Kilometer"]];

const BGS = {
  Schwarz: "#000",
  KASAI: "radial-gradient(circle at 50% 100%,#7a0f14,#16040a 55%,#000)",
  Carbon: "repeating-linear-gradient(45deg,#0a0a0a 0 6px,#1c1c1c 6px 12px)",
  Silber: "linear-gradient(145deg,#6b7280,#1f2430 55%,#4b5563)",
};

const DEF = {
  color: { speed:"#ffffff", clock:"#ffffff", battery:"#22e06b", left:"#22e06b", right:"#22e06b",
    cruise:"#1e90ff", eco:"#22e06b", light:"#1e90ff", bt:"#1e90ff", trip:"#c0c7d1" },
  on: { speed:true, clock:true, battery:true, left:false, right:false,
    cruise:false, eco:false, light:false, bt:false, trip:true },
  bg: "Schwarz", photo: "", boot: "",
};

const paint = (c) =>
  c === "rainbow" ? "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)" : c;

function Swatches({ value, onPick }) {
  return (
    <div className="sw">
      {COLORS.map((c) => (
        <button key={c} aria-label={c} className={value === c ? "sel" : ""}
          style={{ background: paint(c) }} onClick={() => onPick(c)} />
      ))}
    </div>
  );
}

function Upload({ label, onChange, accept = "image/*" }) {
  return (
    <label className="btn">
      {label}
      <input type="file" accept={accept} hidden onChange={onChange} />
    </label>
  );
}

export default function App() {
  const [cfg, setCfg] = useState(DEF);
  const [speed, setSpeed] = useState(20);
  const [battery, setBattery] = useState(76);
  const [demo, setDemo] = useState(false);
  const [booting, setBooting] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!demo) return;
    const t = setInterval(() => setSpeed((s) => (s >= 45 ? 0 : s + 1)), 100);
    return () => clearInterval(t);
  }, [demo]);

  const set = (key, value) => setCfg((o) => ({ ...o, [key]: value }));
  const setPart = (group, id, value) =>
    setCfg((o) => ({ ...o, [group]: { ...o[group], [id]: value } }));

  const look = (id, extra = "") => ({
    className: `${extra} ${cfg.color[id] === "rainbow" ? "rb" : ""}`,
    style: { color: cfg.color[id], visibility: cfg.on[id] ? "visible" : "hidden" },
  });

  const pickImage = (key) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => set(key, reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const testBoot = () => {
    setBooting(true);
    setTimeout(() => setBooting(false), 2500);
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
    try {
      const d = JSON.parse(await file.text());
      setCfg({ ...DEF, ...d,
        color: { ...DEF.color, ...d.color },
        on: { ...DEF.on, ...d.on } });
    } catch {
      alert("Ungültige Datei.");
    }
  };

  const ring = look("speed", "ring");

  return (
    <div className="app">
      <h2>AERONIX · G3 MAX</h2>

      <div className="top">
        <div className="screen" style={{
          background: cfg.photo ? `url("${cfg.photo}") center/cover` : BGS[cfg.bg],
        }}>
          <div className="row">
            <span {...look("light")}>☼ LICHT</span>
            <b {...look("clock")}>
              {now.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}
            </b>
            <span {...look("bt")}>ᛒ BT</span>
          </div>
          <div className="row">
            <span {...look("left", "bl")}>◀</span>
            <span {...look("eco")}>ECO</span>
            <span {...look("cruise", "cc")}>C</span>
            <span {...look("right", "bl")}>▶</span>
          </div>
          <div className={ring.className} style={{ ...ring.style, "--p": (speed / 99) * 100 }}>
            <div><b>{speed}</b>km/h</div>
          </div>
          <div {...look("battery")}>
            <b>{battery}%</b>
            <div className="bars">
              {Array.from({ length: 10 }, (_, i) => (
                <i key={i} className={i < Math.ceil(battery / 10) ? "" : "empty"} />
              ))}
            </div>
          </div>
          <div {...look("trip")}>ODO 1284 km</div>
          {booting && (
            <div className="boot">
              {cfg.boot ? <img src={cfg.boot} alt="" /> : <h1>AERONIX</h1>}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <b>Alles auf einmal färben</b>
        <Swatches onPick={(c) =>
          set("color", Object.fromEntries(PARTS.map(([id]) => [id, c])))} />
      </div>

      {PARTS.map(([id, name]) => (
        <div className="card" key={id}>
          <label className="row">
            <b>{name}</b>
            <input type="checkbox" checked={cfg.on[id]}
              onChange={(e) => setPart("on", id, e.target.checked)} />
          </label>
          <Swatches value={cfg.color[id]} onPick={(c) => setPart("color", id, c)} />
        </div>
      ))}

      <div className="card">
        <b>Hintergrund</b>
        {Object.keys(BGS).map((name) => (
          <button key={name} className="btn"
            onClick={() => setCfg((o) => ({ ...o, bg: name, photo: "" }))}>
            {name}
          </button>
        ))}
        <Upload label="Eigenes Hintergrundfoto" onChange={pickImage("photo")} />
      </div>

      <div className="card">
        <b>Startbildschirm</b>
        <Upload label="Startfoto wählen" onChange={pickImage("boot")} />
        <button className="btn" onClick={testBoot}>Startbildschirm testen</button>
        <button className="btn" onClick={() => set("boot", "")}>Startfoto entfernen</button>
      </div>

      <div className="card">
        <b>Test: Tempo {speed} · Akku {battery}%</b>
        <input type="range" max="99" value={speed} onChange={(e) => setSpeed(+e.target.value)} />
        <input type="range" max="100" value={battery} onChange={(e) => setBattery(+e.target.value)} />
        <button className="btn" onClick={() => setDemo(!demo)}>
          {demo ? "Demofahrt stoppen" : "Demofahrt starten"}
        </button>
      </div>

      <div className="card">
        <button className="btn" onClick={exportCfg}>Design herunterladen</button>
        <Upload label="Design importieren" onChange={importCfg} accept=".json,application/json" />
        <button className="btn" onClick={() => setCfg(DEF)}>Zurücksetzen</button>
      </div>

      <p>Nur Vorschau, es wird nichts an den Roller übertragen.</p>
    </div>
  );
}
