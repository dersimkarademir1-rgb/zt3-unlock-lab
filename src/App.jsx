import React, { useEffect, useState } from "react";

const COLORS = ["#ffffff","#c0c7d1","#8a8f98","#ff3326","#ff1f5a","#ff6a1a",
  "#ff9f1c","#ffd60a","#f4ffc4","#b5ff45","#22e06b","#00e0b8",
  "#22d3ee","#1e90ff","#3b5bff","#8b5cf6","#ff4fd8","rainbow"];

const PARTS = [["speed","km/h Anzeige"],["clock","Uhrzeit"],["battery","Akku & Range"],
  ["trip","ODO Kilometer"],["light","Licht-Symbol"],["left","Linker Blinker"],
  ["right","Rechter Blinker"],["cruise","Tempomat"],["eco","ECO"],["bt","Bluetooth"]];

const BGS = {
  Schwarz: "#000",
  KASAI: "radial-gradient(circle at 50% 100%,#8a0f16,#1a0408 55%,#000)",
  Carbon: "repeating-linear-gradient(45deg,#08080a 0 5px,#1b1c20 5px 10px)",
  Silber: "linear-gradient(150deg,#727b8a,#1d222c 55%,#454d5b)",
};

const DEF = {
  color: { speed:"#f4ffc4", clock:"#ffffff", battery:"#ff3326", trip:"#ffffff", light:"#22e06b",
    left:"#22e06b", right:"#22e06b", cruise:"#1e90ff", eco:"#22e06b", bt:"#1e90ff" },
  on: { speed:true, clock:true, battery:true, trip:true, light:true,
    left:false, right:false, cruise:false, eco:false, bt:false },
  bg: "Schwarz", photo: "", boot: "",
};

const merge = (d) => ({ ...DEF, ...d,
  color: { ...DEF.color, ...d?.color }, on: { ...DEF.on, ...d?.on } });

const load = () => {
  try { return merge(JSON.parse(localStorage.getItem("aeronix-g3"))); }
  catch { return DEF; }
};

const paint = (c) =>
  c === "rainbow" ? "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)" : c;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Figtree:wght@500;600;700;800&display=swap');
body{margin:0;background:#07090e}
.ax{max-width:440px;margin:auto;padding:0 14px 40px;color:#fff;font-family:Figtree,system-ui,sans-serif}
.ax *{box-sizing:border-box}
.ax-head{padding:22px 2px 12px}
.ax-head b{display:block;font-size:26px;font-weight:800;letter-spacing:6px}
.ax-head span{font-size:11px;letter-spacing:3px;color:#5fb8ff}
.ax-stage{position:sticky;top:0;z-index:5;padding:8px 0 12px;background:#07090ef2}
.ax-device{zoom:.8;width:308px;height:470px;margin:auto;padding:14px;border-radius:58px 58px 150px 150px;background:linear-gradient(160deg,#4a505a,#15181d 22%,#0b0d10 80%,#31363f);box-shadow:0 18px 40px #000}
.ax-glass{position:relative;height:100%;border-radius:46px 46px 138px 138px;background:linear-gradient(165deg,#161b24,#000 30%);display:flex;flex-direction:column;align-items:center;padding-top:26px}
.ax-tft{position:relative;width:246px;height:336px;overflow:hidden;border-radius:14px;padding:10px 10px 8px;display:flex;flex-direction:column;align-items:center}
.ax-top{display:flex;align-items:center;gap:7px;font-size:20px;font-weight:700;line-height:1}
.ax-blink{position:absolute;top:10px;font-size:24px;animation:ax-b 1s steps(2) infinite}
.ax-modes{display:flex;align-items:center;gap:11px;margin-top:6px;font-size:21px;font-weight:800;line-height:1}
.ax-cc{font-size:13px;width:23px;height:23px;border:2.5px solid;border-radius:50%;display:grid;place-items:center}
.ax-speed{font-size:132px;font-weight:700;line-height:1;letter-spacing:-6px;margin-top:2px}
.ax-unit{font-size:15px;font-weight:700;margin:-6px 0 8px}
.ax-info{width:100%;background:#303236e6;border-radius:13px}
.ax-odo{display:flex;justify-content:space-between;padding:5px 12px;font-size:15px;font-weight:700}
.ax-range{padding:7px 12px 8px;border-radius:13px;background:currentColor}
.ax-range div{color:#fff}
.ax-line{display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:600;line-height:1.7}
.ax-line strong{font-size:42px;font-weight:500;line-height:1}
.ax-bars{display:flex;gap:3px;margin-top:3px}
.ax-bars i{flex:1;height:4px;border-radius:2px;background:#fff}
.ax-brand{margin-top:auto;font-size:15px;font-weight:800;letter-spacing:3px}
.ax-btnround{width:58px;height:58px;margin:auto;border-radius:50%;background:#1a1d23;border:1px solid #ffffff18;display:grid;place-items:center;color:#777;font-weight:800;font-size:22px}
.ax-boot{position:absolute;inset:0;background:#000;display:grid;place-items:center;font-size:28px;font-weight:800;letter-spacing:5px}
.ax-boot img{width:70%;aspect-ratio:1;object-fit:cover}
.ax-title{margin:22px 4px 8px;font-size:11px;font-weight:800;letter-spacing:3px;color:#7d8899}
.ax-card{margin-bottom:8px;border-radius:18px;background:linear-gradient(150deg,#161d2a,#0f131c);border:1px solid #ffffff12}
.ax-pad{padding:14px}
.ax-card summary{display:flex;align-items:center;gap:12px;padding:15px;font-weight:700;list-style:none;cursor:pointer}
.ax-card summary::-webkit-details-marker{display:none}
.ax-dot{width:22px;height:22px;border-radius:50%;border:2px solid #ffffff40}
.ax-card summary input{margin-left:auto;width:22px;height:22px;accent-color:#1e90ff}
.ax-sw{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;padding:0 14px 16px}
.ax-sw button{aspect-ratio:1;border-radius:50%;border:2px solid #ffffff25;padding:0}
.ax-sw button.sel{border:4px solid #fff;box-shadow:0 0 12px #ffffff80}
.ax-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ax-btn{display:block;width:100%;padding:14px;border-radius:14px;border:1px solid #ffffff1c;background:#1a2231;color:#fff;font:700 13px Figtree,system-ui;text-align:center}
.ax-btn.sel{border-color:#5fb8ff;box-shadow:0 0 14px #1e90ff60}
.ax-card input[type=range]{width:100%;margin:8px 0 14px}
.ax-rb{color:#ff1f3d!important;animation:ax-h 4s linear infinite}
.ax-blink.ax-rb{animation:ax-h 4s linear infinite,ax-b 1s steps(2) infinite}
@keyframes ax-h{to{filter:hue-rotate(360deg)}}
@keyframes ax-b{50%{opacity:.1}}
`;

function Swatches({ value, onPick }) {
  return (
    <div className="ax-sw">
      {COLORS.map((c) => (
        <button key={c} aria-label={c} className={value === c ? "sel" : ""}
          style={{ background: paint(c) }} onClick={() => onPick(c)} />
      ))}
    </div>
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
  const [speed, setSpeed] = useState(0);
  const [battery, setBattery] = useState(87);
  const [demo, setDemo] = useState(false);
  const [booting, setBooting] = useState(false);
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
    try { localStorage.setItem("aeronix-g3", JSON.stringify(cfg)); } catch {}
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
    reader.onload = () => set(key, reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const testBoot = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    try { setCfg(merge(JSON.parse(await file.text()))); }
    catch { alert("Ungültige Datei."); }
  };

  return (
    <div className="ax">
      <style>{css}</style>
      <header className="ax-head">
        <b>AERONIX</b>
        <span>G3 MAX · DISPLAY STUDIO</span>
      </header>

      <div className="ax-stage">
        <div className="ax-device">
          <div className="ax-glass">
            <div className="ax-tft" style={{
              background: cfg.photo ? `url("${cfg.photo}") center/cover` : BGS[cfg.bg],
            }}>
              <span {...look("left", "ax-blink")}
                style={{ ...look("left").style, left: 10 }}>◀</span>
              <span {...look("right", "ax-blink")}
                style={{ ...look("right").style, right: 10 }}>▶</span>

              <div className="ax-top">
                <svg {...look("light")} width="26" height="19" viewBox="0 0 26 19"
                  fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M13 2h3c11 0 11 15 0 15h-3z" />
                  <path d="M2 4l7 2M2 8l7 2M2 12l7 2M2 16l7 2" />
                </svg>
                <span {...look("clock")}>
                  {now.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>

              <div className="ax-modes">
                {cfg.on.bt && <span {...look("bt")}>ᛒ</span>}
                {cfg.on.eco && <span {...look("eco")}>ECO</span>}
                <span style={{ color: "#8d9079" }}>D</span>
                <span style={{ color: "#ff3b1f" }}>S</span>
                {cfg.on.cruise && <span {...look("cruise", "ax-cc")}>C</span>}
              </div>

              <div {...look("speed", "ax-speed")}>{speed}</div>
              <div {...look("speed", "ax-unit")}>km/h</div>

              <div className="ax-info">
                <div {...look("trip", "ax-odo")}>
                  <span>ODO</span><span>484km</span>
                </div>
                <div {...look("battery", "ax-range")}>
                  <div className="ax-line">
                    <div>RANGE<br />⚡ {battery}%</div>
                    <div><strong>{(battery * 35.9 / 87).toFixed(1)}</strong>km</div>
                  </div>
                  <div className="ax-bars">
                    {Array.from({ length: 10 }, (_, i) => (
                      <i key={i} style={{ opacity: i < Math.ceil(battery / 10) ? 1 : 0.3 }} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="ax-brand">AERONIX</div>

              {booting && (
                <div className="ax-boot">
                  {cfg.boot ? <img src={cfg.boot} alt="" /> : "AERONIX"}
                </div>
              )}
            </div>
            <div className="ax-btnround">A</div>
          </div>
        </div>
      </div>

      <div className="ax-title">ALLES AUF EINMAL FÄRBEN</div>
      <div className="ax-card" style={{ paddingTop: 14 }}>
        <Swatches onPick={(c) =>
          set("color", Object.fromEntries(PARTS.map(([id]) => [id, c])))} />
      </div>

      <div className="ax-title">EINZELNE ANZEIGEN</div>
      {PARTS.map(([id, name]) => (
        <details className="ax-card" key={id}>
          <summary>
            <span className="ax-dot" style={{ background: paint(cfg.color[id]) }} />
            {name}
            <input type="checkbox" checked={cfg.on[id]}
              onChange={(e) => setPart("on", id, e.target.checked)} />
          </summary>
          <Swatches value={cfg.color[id]} onPick={(c) => setPart("color", id, c)} />
        </details>
      ))}

      <div className="ax-title">HINTERGRUND</div>
      <div className="ax-grid">
        {Object.keys(BGS).map((name) => (
          <button key={name} className={`ax-btn ${!cfg.photo && cfg.bg === name ? "sel" : ""}`}
            onClick={() => setCfg((o) => ({ ...o, bg: name, photo: "" }))}>
            {name}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 8 }}>
        <Upload label="Eigenes Foto wählen" onChange={pickImage("photo")} />
      </div>

      <div className="ax-title">STARTBILDSCHIRM</div>
      <div className="ax-grid">
        <Upload label="Startfoto wählen" onChange={pickImage("boot")} />
        <button className="ax-btn" onClick={testBoot}>Testen</button>
      </div>

      <div className="ax-title">TESTFAHRT</div>
      <div className="ax-card ax-pad">
        Tempo {speed} km/h
        <input type="range" max="99" value={speed} onChange={(e) => setSpeed(+e.target.value)} />
        Akku {battery}%
        <input type="range" max="100" value={battery} onChange={(e) => setBattery(+e.target.value)} />
        <button className="ax-btn" onClick={() => setDemo(!demo)}>
          {demo ? "■ Demofahrt stoppen" : "▶ Demofahrt starten"}
        </button>
      </div>

      <div className="ax-title">DEIN DESIGN</div>
      <div className="ax-grid">
        <button className="ax-btn" onClick={exportCfg}>Herunterladen</button>
        <Upload label="Importieren" onChange={importCfg} accept=".json,application/json" />
      </div>
      <button className="ax-btn" style={{ marginTop: 8 }} onClick={() => setCfg(DEF)}>
        Zurücksetzen
      </button>
      <p style={{ fontSize: 11, color: "#6b7587", textAlign: "center" }}>
        Nur Vorschau, es wird nichts an den Roller übertragen.
      </p>
    </div>
  );
}
