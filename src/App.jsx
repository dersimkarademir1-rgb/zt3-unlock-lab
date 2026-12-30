
import React, { useEffect, useRef, useState } from "react";

const COLORS = [
  ["Weiß", "#f5f5f5"], ["Rot", "#ff3030"], ["Dunkelrot", "#a90020"],
  ["Orange", "#ff861e"], ["Gelb", "#ffe34a"], ["Grün", "#42e879"],
  ["Dunkelgrün", "#078b51"], ["Türkis", "#28e0cf"], ["Cyan", "#36cfff"],
  ["Blau", "#3985ff"], ["Dunkelblau", "#1742a5"], ["Lila", "#a66bff"],
  ["Pink", "#ff55b8"], ["Rosa", "#ff9ecb"], ["Gold", "#d9ad54"],
  ["Silber", "#bfc8d2"], ["Grau", "#858b95"], ["Schwarz", "#222831"],
  ["Limette", "#b5f542"], ["Regenbogen", "rainbow"]
];

const ELEMENTS = [
  { id: "left", name: "Linker Blinker", icon: "←", group: "Statussymbole", toggle: true },
  { id: "bluetooth", name: "Bluetooth", icon: "ᛒ", group: "Statussymbole", toggle: true },
  { id: "light", name: "Licht", icon: "☼", group: "Statussymbole", toggle: true },
  { id: "time", name: "Uhrzeit", icon: "12:45", group: "Statussymbole", toggle: true },
  { id: "external", name: "Externer Akku", icon: "▰", group: "Statussymbole", toggle: true },
  { id: "right", name: "Rechter Blinker", icon: "→", group: "Statussymbole", toggle: true },
  { id: "modeE", name: "ECO-Modus", icon: "E", group: "Fahrmodi", toggle: true },
  { id: "modeD", name: "DRIVE-Modus", icon: "D", group: "Fahrmodi", toggle: true },
  { id: "modeS", name: "SPORT-Modus", icon: "S", group: "Fahrmodi", toggle: true },
  { id: "speed", name: "Geschwindigkeit", icon: "00", group: "Fahrdaten", toggle: true },
  { id: "unit", name: "Einheit km/h", icon: "km/h", group: "Fahrdaten", toggle: true },
  { id: "trip", name: "TRIP", icon: "TRIP", group: "Fahrdaten", toggle: true },
  { id: "battery", name: "Akku-Prozent", icon: "100%", group: "Fahrdaten", toggle: true },
  { id: "range", name: "Reichweite", icon: "00 km", group: "Fahrdaten", toggle: true },
  { id: "tcs", name: "TCS", icon: "TCS", group: "Weitere Elemente", toggle: true },
  { id: "warning", name: "Warnsymbol", icon: "△", group: "Weitere Elemente", toggle: true },
];

const DEFAULTS = Object.fromEntries(
  ELEMENTS.map((e) => [
    e.id,
    {
      enabled: ["time", "speed", "unit", "trip", "battery", "range", "modeD"].includes(e.id),
      color: "#f5f5f5"
    }
  ])
);

const initialProfile = {
  elements: DEFAULTS,
  background: "original",
  customBackground: "",
  startupImage: "",
  startupEnabled: false,
  speedValue: "00",
  tripValue: "00",
  rangeValue: "50",
  batteryValue: "100"
};

const BACKGROUNDS = [
  { id: "original", name: "Original Schwarz", css: "#050608" },
  { id: "carbon", name: "Carbon", css: "repeating-linear-gradient(45deg,#111 0px,#111 3px,#202329 4px,#202329 6px)" },
  { id: "silver", name: "Silber", css: "linear-gradient(135deg,#777,#d3d5d8,#777)" },
  { id: "metal", name: "Gebürstetes Metall", css: "repeating-linear-gradient(0deg,#292d33 0px,#454b53 2px,#292d33 4px)" },
  { id: "blue", name: "Dark Blue", css: "linear-gradient(135deg,#06162e,#102c4c,#030912)" },
  { id: "titanium", name: "Titanium", css: "linear-gradient(135deg,#34383d,#777e86,#25292e)" }
];

function colorStyle(color) {
  return color === "rainbow"
    ? {
        background: "linear-gradient(90deg,red,orange,yellow,lime,cyan,blue,violet)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent"
      }
    : { color };
}

function Icon({ id, active, onClick, color }) {
  const item = ELEMENTS.find((e) => e.id === id);
  if (!item) return null;
  const rainbow = color === "rainbow";
  return (
    <button
      type="button"
      onClick={onClick}
      title={item.name}
      className={`g3-icon ${active ? "active" : ""} ${rainbow ? "rainbow" : ""}`}
      style={rainbow ? {} : { color: active ? color : "#42464d" }}
    >
      {item.icon}
    </button>
  );
}

export default function App() {
  const [profile, setProfile] = useState(initialProfile);
  const [page, setPage] = useState("preview");
  const [selected, setSelected] = useState("speed");
  const [notice, setNotice] = useState("");
  const fileRef = useRef(null);
  const startupRef = useRef(null);
  const importRef = useRef(null);

  const updateElement = (id, patch) => {
    setProfile((p) => ({
      ...p,
      elements: {
        ...p.elements,
        [id]: { ...p.elements[id], ...patch }
      }
    }));
  };

  const updateProfile = (patch) =>
    setProfile((p) => ({ ...p, ...patch }));

  const readImage = (file, key) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Bitte eine Bilddatei auswählen.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateProfile({ [key]: reader.result });
    reader.readAsDataURL(file);
  };

  const exportProfile = () => {
    const blob = new Blob(
      [JSON.stringify(profile, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AERONIX-G3-Display-Design.aeronix";
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Designprofil exportiert.");
  };

  const importProfile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data.elements) throw new Error();
        setProfile({ ...initialProfile, ...data });
        setNotice("Designprofil geladen.");
      } catch {
        setNotice("Diese Datei ist kein gültiges AERONIX-Designprofil.");
      }
    };
    reader.readAsText(file);
  };

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  const selectedElement = ELEMENTS.find((e) => e.id === selected);
  const selectedConfig = profile.elements[selected] || {};

  const bg = BACKGROUNDS.find((b) => b.id === profile.background);
  const screenBackground = profile.customBackground
    ? `url(${profile.customBackground}) center/cover`
    : bg?.css || "#050608";

  const colorOf = (id) => profile.elements[id]?.color || "#f5f5f5";
  const active = (id) => !!profile.elements[id]?.enabled;

  const nav = [
    ["preview", "Vorschau", "▣"],
    ["elements", "Elemente", "◈"],
    ["background", "Hintergrund", "▧"],
    ["startup", "Startbild", "✦"],
    ["files", "Dateien", "⇧"]
  ];

  const groups = ["Statussymbole", "Fahrmodi", "Fahrdaten", "Weitere Elemente"];

  return (
    <div className="aeronix">
      <style>{`
        * { box-sizing:border-box; }
        body { margin:0; background:#080a0f; color:#f2f4f8; font-family:Inter,Arial,sans-serif; }
        button,input { font:inherit; }
        button { cursor:pointer; }
        .aeronix { min-height:100vh; padding:24px 16px 50px; max-width:1100px; margin:auto; }
        .top { display:flex; justify-content:space-between; align-items:center; gap:15px; margin-bottom:25px; }
        .brand { font-size:25px; font-weight:900; letter-spacing:5px; }
        .brand span { color:#3e91ff; }
        .sub { color:#727d8e; font-size:10px; letter-spacing:3px; margin-top:5px; }
        .status { font-size:10px; color:#6f7d8f; border:1px solid #222b38; padding:9px 12px; border-radius:20px; }
        .nav { display:flex; gap:8px; overflow-x:auto; padding-bottom:12px; margin-bottom:22px; }
        .nav button { white-space:nowrap; border:1px solid #202936; background:#10151e; color:#8995a5; border-radius:10px; padding:12px 16px; }
        .nav button.active { background:#142c49; border-color:#287bd3; color:white; }
        .layout { display:grid; grid-template-columns:minmax(0,1.1fr) minmax(280px,.9fr); gap:22px; align-items:start; }
        .panel { background:#10151e; border:1px solid #202a38; border-radius:17px; padding:19px; min-width:0; }
        .heading { font-size:17px; font-weight:800; margin:0 0 7px; }
        .muted { color:#7f8b9b; font-size:12px; line-height:1.6; }
        .display-wrap { background:radial-gradient(ellipse at center,#1c2633 0%,#0a0d13 72%); border-radius:17px; padding:24px 15px; display:flex; justify-content:center; }
        .device { width:min(100%,360px); background:linear-gradient(145deg,#272c33,#080a0e 24%,#11151b 78%,#050608); border:2px solid #3b4149; border-radius:34px; padding:13px; box-shadow:0 18px 55px #000b,inset 0 0 0 2px #090b0f; }
        .screen { position:relative; min-height:390px; border-radius:23px; padding:15px 13px 12px; overflow:hidden; background:#030405; border:1px solid #303741; display:flex; flex-direction:column; }
        .top-icons { display:flex; align-items:center; justify-content:space-between; min-height:25px; gap:3px; }
        .g3-icon { background:transparent; border:0; padding:3px 4px; min-width:18px; color:#42464d; font-size:13px; font-weight:800; }
        .g3-icon.active { text-shadow:0 0 8px currentColor; }
        .g3-icon.rainbow { background:linear-gradient(90deg,red,orange,yellow,lime,cyan,blue,violet); color:transparent!important; background-clip:text; -webkit-background-clip:text; }
        .clock { font-size:12px; letter-spacing:1px; color:#f4f4f4; }
        .modes { display:flex; justify-content:center; gap:10px; margin-top:13px; font-size:16px; font-weight:900; letter-spacing:4px; }
        .mode { opacity:.22; }
        .mode.on { opacity:1; text-shadow:0 0 10px currentColor; }
        .speed-area { flex:1; display:flex; align-items:center; justify-content:center; min-height:145px; position:relative; }
        .speed { font-size:clamp(85px,20vw,125px); line-height:.9; font-weight:750; letter-spacing:-7px; color:white; }
        .unit { position:absolute; right:4px; top:55%; font-size:12px; font-weight:700; color:#eee; writing-mode:vertical-rl; }
        .lower { background:linear-gradient(110deg,#16191d,#090b0e); border-radius:7px; padding:9px 10px 8px; border:1px solid #353b41; }
        .triprow { display:flex; justify-content:space-between; font-size:10px; color:#b9c0c8; letter-spacing:1px; padding-bottom:8px; }
        .rangebox { display:grid; grid-template-columns:1fr auto; align-items:center; gap:6px; border-radius:5px; padding:8px; background:#111; min-height:70px; }
        .range-label { font-size:10px; letter-spacing:1px; opacity:.8; }
        .batteryline { display:flex; align-items:center; gap:5px; font-size:12px; margin-top:5px; }
        .range-number { font-size:34px; font-weight:800; letter-spacing:-1px; }
        .bottom-indicators { display:flex; justify-content:space-between; align-items:center; padding:10px 5px 0; min-height:31px; font-size:11px; }
        .bottom-indicators button { background:none; border:0; font-size:12px; font-weight:800; }
        .logo { text-align:center; font-size:10px; font-weight:900; letter-spacing:3px; color:#717780; margin-top:8px; }
        .section-title { font-size:12px; color:#6f7d8f; text-transform:uppercase; letter-spacing:2px; margin:22px 0 10px; }
        .element-list { display:grid; gap:8px; }
        .element-row { display:flex; justify-content:space-between; align-items:center; gap:10px; background:#151c27; border:1px solid #273344; border-radius:11px; padding:12px; text-align:left; color:#e7edf5; width:100%; }
        .element-row.selected { border-color:#3989e8; background:#14263c; }
        .element-name { font-size:13px; font-weight:700; }
        .element-hint { font-size:10px; color:#78879a; margin-top:4px; }
        .switch { width:39px; height:22px; border-radius:20px; background:#333d4b; padding:3px; flex-shrink:0; }
        .switch:after { content:""; display:block; height:16px; width:16px; border-radius:50%; background:#8792a0; transition:.2s; }
        .switch.on { background:#1769bd; }
        .switch.on:after { transform:translateX(17px); background:white; }
        .colors { display:grid; grid-template-columns:repeat(5,1fr); gap:9px; margin-top:12px; }
        .swatch { aspect-ratio:1; border-radius:10px; border:2px solid #394353; position:relative; }
        .swatch.selected { border:3px solid white; box-shadow:0 0 0 2px #3489f0; }
        .rainbow-swatch { background:linear-gradient(135deg,red,orange,yellow,lime,cyan,blue,violet)!important; }
        .field { width:100%; background:#090e16; border:1px solid #293648; border-radius:9px; color:white; padding:12px; margin-top:8px; }
        .action { width:100%; border:1px solid #2d79c9; background:#163b63; color:white; padding:13px; border-radius:10px; font-weight:750; margin-top:10px; }
        .action.secondary { background:#171e29; border-color:#303b4b; }
        .backgrounds { display:grid; grid-template-columns:repeat(2,1fr); gap:10px; margin-top:15px; }
        .background-choice { height:85px; border:2px solid #344052; border-radius:12px; color:white; font-size:11px; font-weight:700; display:flex; align-items:end; padding:9px; }
        .background-choice.selected { border-color:#3993ff; box-shadow:0 0 0 2px #1a4777; }
        .notice { margin-top:15px; padding:12px; border:1px solid #245b8b; background:#10243a; border-radius:10px; color:#bcdfff; font-size:12px; }
        .preview-note { text-align:center; font-size:10px; color:#718093; margin-top:12px; }
        .upload { display:block; border:1px dashed #3c526e; background:#0b111b; padding:20px; text-align:center; border-radius:12px; color:#c8d6e8; margin-top:12px; }
        .hidden { display:none; }
        .start-preview { background:#000; min-height:190px; border-radius:12px; display:flex; align-items:center; justify-content:center; margin-top:12px; overflow:hidden; }
        .start-preview img { max-width:55%; max-height:150px; object-fit:contain; }
        @media(max-width:720px) {
          .aeronix { padding:18px 12px 40px; }
          .layout { grid-template-columns:1fr; }
          .display-wrap { padding:18px 8px; }
          .screen { min-height:360px; }
          .top { align-items:flex-start; }
          .status { font-size:9px; }
        }
      `}</style>

      <header className="top">
        <div>
          <div className="brand">AERO<span>NIX</span></div>
          <div className="sub">G3 DISPLAY STUDIO</div>
        </div>
        <div className="status">G3 MAX · DESIGN MODE</div>
      </header>

      <nav className="nav">
        {nav.map(([id, label, icon]) => (
          <button
            key={id}
            className={page === id ? "active" : ""}
            onClick={() => setPage(id)}
          >
            {icon} &nbsp;{label}
          </button>
        ))}
      </nav>

      <div className="layout">
        <section className="panel">
          <h2 className="heading">Original G3 Display</h2>
          <p className="muted">
            Vorschau der G3-Anordnung. Tippe auf ein Symbol, um es direkt zu aktivieren oder zu deaktivieren.
          </p>

          <div className="display-wrap">
            <div className="device">
              <div className="screen" style={{ background: screenBackground }}>
                {profile.startupEnabled && profile.startupImage ? (
                  <div style={{
                    position:"absolute", inset:0, zIndex:5, background:"#000",
                    display:"flex", justifyContent:"center", alignItems:"center"
                  }}>
                    <img src={profile.startupImage} alt="Startbild" style={{maxWidth:"55%",maxHeight:"150px",objectFit:"contain"}} />
                  </div>
                ) : null}

                <div className="top-icons">
                  <Icon id="left" active={active("left")} color={colorOf("left")}
                    onClick={() => updateElement("left", {enabled:!active("left")})} />
                  <Icon id="bluetooth" active={active("bluetooth")} color={colorOf("bluetooth")}
                    onClick={() => updateElement("bluetooth", {enabled:!active("bluetooth")})} />
                  <Icon id="light" active={active("light")} color={colorOf("light")}
                    onClick={() => updateElement("light", {enabled:!active("light")})} />
                  {active("time") ? (
                    <button className="clock" style={colorStyle(colorOf("time"))}
                      onClick={() => {setSelected("time");setPage("elements");}}>12:45</button>
                  ) : <span style={{width:36}} />}
                  <Icon id="external" active={active("external")} color={colorOf("external")}
                    onClick={() => updateElement("external", {enabled:!active("external")})} />
                  <Icon id="right" active={active("right")} color={colorOf("right")}
                    onClick={() => updateElement("right", {enabled:!active("right")})} />
                </div>

                <div className="modes">
                  {["modeS","modeD","modeE"].map((id) => (
                    <button key={id} onClick={() => updateElement(id,{enabled:!active(id)})}
                      className={`mode ${active(id)?"on":""}`}
                      style={colorStyle(colorOf(id))}>
                      {id === "modeS" ? "S" : id === "modeD" ? "D" : "E"}
                    </button>
                  ))}
                </div>

                <div className="speed-area">
                  <button className="speed" style={colorStyle(colorOf("speed"))}
                    onClick={() => {setSelected("speed");setPage("elements");}}>
                    {profile.speedValue}
                  </button>
                  {active("unit") && (
                    <button className="unit" style={colorStyle(colorOf("unit"))}
                      onClick={() => {setSelected("unit");setPage("elements");}}>
                      km/h
                    </button>
                  )}
                </div>

                <div className="lower">
                  <div className="triprow">
                    <button onClick={() => {setSelected("trip");setPage("elements");}}
                      style={colorStyle(colorOf("trip"))}>
                      {active("trip") ? "TRIP" : ""}
                    </button>
                    <span>{active("trip") ? `${profile.tripValue} km` : ""}</span>
                  </div>
                  <div className="rangebox">
                    <div>
                      <button className="range-label"
                        onClick={() => {setSelected("range");setPage("elements");}}
                        style={colorStyle(colorOf("range"))}>
                        {active("range") ? "RANGE" : ""}
                      </button>
                      <div className="batteryline">
                        {active("battery") && (
                          <button onClick={() => {setSelected("battery");setPage("elements");}}
                            style={colorStyle(colorOf("battery"))}>
                            ⚡ {profile.batteryValue}%
                          </button>
                        )}
                      </div>
                    </div>
                    <button className="range-number"
                      onClick={() => {setSelected("range");setPage("elements");}}
                      style={colorStyle(colorOf("range"))}>
                      {active("range") ? profile.rangeValue : ""}
                      <span style={{fontSize:12,marginLeft:3}}>km</span>
                    </button>
                  </div>
                </div>

                <div className="bottom-indicators">
                  <button onClick={() => updateElement("tcs",{enabled:!active("tcs")})}
                    style={{color:active("tcs")?colorOf("tcs"):"#42464d"}}>
                    {active("tcs") ? "TCS" : ""}
                  </button>
                  <button onClick={() => updateElement("warning",{enabled:!active("warning")})}
                    style={{color:active("warning")?colorOf("warning"):"#42464d"}}>
                    {active("warning") ? "△  0" : ""}
                  </button>
                </div>
                <div className="logo">ninebot</div>
              </div>
            </div>
          </div>
          <div className="preview-note">
            Symbole antippen = Status umschalten · Werte sind Demo-Anzeigen
          </div>
        </section>

        <section className="panel">
          {page === "preview" && (
            <>
              <h2 className="heading">Display Studio</h2>
              <p className="muted">
                Gestalte jedes Element einzeln. Wähle ein Element, öffne sein eigenes Menü und passe Farbe und Sichtbarkeit an.
              </p>
              <button className="action" onClick={() => setPage("elements")}>Elemente bearbeiten</button>
              <button className="action secondary" onClick={() => setPage("background")}>Hintergrund bearbeiten</button>
              <button className="action secondary" onClick={() => setPage("startup")}>Startbild bearbeiten</button>
            </>
          )}

          {page === "elements" && (
            <>
              <h2 className="heading">Elemente</h2>
              <p className="muted">Jedes Display-Element hat eine eigene Einstellungsseite.</p>

              {groups.map((group) => (
                <div key={group}>
                  <div className="section-title">{group}</div>
                  <div className="element-list">
                    {ELEMENTS.filter((e) => e.group === group).map((e) => (
                      <button key={e.id}
                        className={`element-row ${selected === e.id ? "selected" : ""}`}
                        onClick={() => setSelected(e.id)}>
                        <div>
                          <div className="element-name">{e.name}</div>
                          <div className="element-hint">
                            {profile.elements[e.id]?.enabled ? "Aktiviert" : "Ausgeblendet"} · Eigenes Menü öffnen
                          </div>
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <span style={colorStyle(colorOf(e.id))}>{e.icon}</span>
                          <span className={`switch ${active(e.id)?"on":""}`} />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {selectedElement && (
                <div style={{marginTop:20,borderTop:"1px solid #2a3544",paddingTop:18}}>
                  <div className="section-title">Einzelmenü · {selectedElement.name}</div>
                  <div className="element-row">
                    <div>
                      <div className="element-name">{selectedElement.name}</div>
                      <div className="element-hint">Nur dieses Element bearbeiten</div>
                    </div>
                    <button className={`switch ${selectedConfig.enabled?"on":""}`}
                      onClick={() => updateElement(selected,{enabled:!selectedConfig.enabled})}
                      aria-label="Element umschalten" />
                  </div>

                  <div className="section-title">Farbe auswählen</div>
                  <div className="colors">
                    {COLORS.map(([name,value]) => (
                      <button key={name}
                        title={name}
                        aria-label={name}
                        className={`swatch ${selectedConfig.color === value ? "selected" : ""} ${value==="rainbow"?"rainbow-swatch":""}`}
                        style={value==="rainbow"?{}:{background:value}}
                        onClick={() => updateElement(selected,{color:value})}
                      />
                    ))}
                  </div>
                  <div className="muted" style={{marginTop:10}}>
                    Ausgewählt: {COLORS.find((c)=>c[1]===selectedConfig.color)?.[0] || "Weiß"}
                  </div>
                </div>
              )}
            </>
          )}

          {page === "background" && (
            <>
              <h2 className="heading">Display-Hintergrund</h2>
              <p className="muted">Wähle eine Oberfläche oder lade ein eigenes Bild hoch.</p>
              <div className="backgrounds">
                {BACKGROUNDS.map((b) => (
                  <button key={b.id}
                    className={`background-choice ${profile.background===b.id&&!profile.customBackground?"selected":""}`}
                    style={{background:b.css}}
                    onClick={() => updateProfile({background:b.id,customBackground:""})}>
                    {b.name}
                  </button>
                ))}
              </div>
              <label className="upload">
                Eigenes Hintergrundbild auswählen
                <input ref={fileRef} className="hidden" type="file" accept="image/*"
                  onChange={(e)=>readImage(e.target.files?.[0],"customBackground")} />
              </label>
              {profile.customBackground && (
                <button className="action secondary"
                  onClick={()=>updateProfile({customBackground:""})}>
                  Eigenen Hintergrund entfernen
                </button>
              )}
            </>
          )}

          {page === "startup" && (
            <>
              <h2 className="heading">Startbild</h2>
              <p className="muted">
                Eigenes Bild auswählen. Es wird in der Vorschau mittig auf schwarzem Hintergrund angezeigt.
              </p>
              <label className="upload">
                Startbild aus Galerie auswählen
                <input ref={startupRef} className="hidden" type="file" accept="image/*"
                  onChange={(e)=>readImage(e.target.files?.[0],"startupImage")} />
              </label>
              <div className="start-preview">
                {profile.startupImage
                  ? <img src={profile.startupImage} alt="Startbild Vorschau" />
                  : <span className="muted">Noch kein Startbild ausgewählt</span>}
              </div>
              <div className="element-row" style={{marginTop:14}}>
                <div>
                  <div className="element-name">Startbild-Vorschau</div>
                  <div className="element-hint">In der Display-Vorschau anzeigen</div>
                </div>
                <button className={`switch ${profile.startupEnabled?"on":""}`}
                  onClick={()=>updateProfile({startupEnabled:!profile.startupEnabled})} />
              </div>
              <button className="action secondary"
                onClick={()=>updateProfile({startupImage:"",startupEnabled:false})}>
                Startbild entfernen
              </button>
            </>
          )}

          {page === "files" && (
            <>
              <h2 className="heading">Design-Dateien</h2>
              <p className="muted">
                Speichere und lade deine AERONIX-Designprofile. Diese Dateien enthalten nur Design-Einstellungen, keine Scooter-Firmware.
              </p>
              <button className="action" onClick={exportProfile}>Designprofil exportieren</button>
              <button className="action secondary" onClick={()=>importRef.current?.click()}>
                Designprofil importieren
              </button>
              <input ref={importRef} className="hidden" type="file" accept=".aeronix,.json,application/json"
                onChange={(e)=>importProfile(e.target.files?.[0])} />
              <button className="action secondary"
                onClick={()=>{setProfile(initialProfile);setNotice("Design zurückgesetzt.");}}>
                Auf Standard zurücksetzen
              </button>
              <div className="section-title">Wichtiger Hinweis</div>
              <p className="muted">
                Der Export ist eine AERONIX-Design-Datei. Er ist keine Flash-Datei und kann nicht als Scooter-Firmware verwendet werden.
              </p>
            </>
          )}

          {notice && <div className="notice">{notice}</div>}
        </section>
      </div>
    </div>
  );
}
