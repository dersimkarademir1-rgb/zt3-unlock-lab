
import React, { useRef, useState } from "react";

const themes = [
  { name: "NOVEX", color: "#20baff", bg: "#101d2b", style: "modern" },
  { name: "QUARTZ", color: "#ffc15b", bg: "#292017", style: "classic" },
  { name: "NEON", color: "#c56aff", bg: "#160c29", style: "modern" },
  { name: "ICE", color: "#9ceeff", bg: "#102735", style: "minimal" },
  { name: "RACING", color: "#ff4848", bg: "#260d12", style: "sport" },
  { name: "MATRIX", color: "#42ff9b", bg: "#071b13", style: "minimal" },
];

const initialDesign = {
  theme: "NOVEX",
  color: "#20baff",
  backgroundColor: "#101d2b",
  background: "",
  startupImage: "",
  rainbow: false,
  layout: "drive",
  speed: true,
  battery: true,
  odometer: true,
  clock: true,
  logo: "AERONIX",
  backgroundOpacity: 75,
};

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [design, setDesign] = useState(initialDesign);
  const [section, setSection] = useState("designer");
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState("");

  const bgInput = useRef(null);
  const logoInput = useRef(null);
  const importInput = useRef(null);

  function change(key, value) {
    setDesign(old => ({ ...old, [key]: value }));
    setSaved(false);
  }

  async function uploadImage(event, key) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice("Bitte eine Bilddatei auswählen.");
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      setNotice("Das Bild ist zu groß. Maximum: 12 MB.");
      return;
    }

    try {
      const data = await readFile(file);
      change(key, data);
      setNotice("Bild erfolgreich hinzugefügt.");
    } catch {
      setNotice("Das Bild konnte nicht geladen werden.");
    }

    event.target.value = "";
  }

  function exportDesign() {
    const file = {
      format: "AERONIX_DISPLAY_DESIGN",
      version: 1,
      vehicle: "Ninebot G3 Max",
      design
    };

    const blob = new Blob(
      [JSON.stringify(file, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AERONIX-G3-Display.aeronix.json";
    a.click();
    URL.revokeObjectURL(url);
    setSaved(true);
    setNotice("Dein Display-Design wurde exportiert.");
  }

  async function importDesign(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = JSON.parse(await file.text());

      if (
        data.format !== "AERONIX_DISPLAY_DESIGN" ||
        !data.design
      ) {
        throw new Error("Invalid design");
      }

      setDesign({ ...initialDesign, ...data.design });
      setSaved(true);
      setNotice("Display-Design importiert.");
    } catch {
      setNotice("Diese Datei ist kein gültiges AERONIX-Design.");
    }

    event.target.value = "";
  }

  function reset() {
    setDesign(initialDesign);
    setSaved(false);
    setNotice("Design zurückgesetzt.");
  }

  const accent = design.rainbow
    ? "rainbow"
    : design.color;

  return (
    <main className="studio">
      <style>{`
        * { box-sizing: border-box; }

        body {
          margin: 0;
          background: #070b13;
          color: #eef5ff;
          font-family: Inter, system-ui, sans-serif;
        }

        button, input { font: inherit; }

        button { cursor: pointer; }

        .studio {
          min-height: 100vh;
          padding: 22px;
          background:
            radial-gradient(ellipse at 50% 0%, #173451 0%, transparent 48%),
            #070b13;
        }

        .studio-header {
          max-width: 1200px;
          margin: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 14px 0 25px;
          border-bottom: 1px solid #253548;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .brand-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg,#29baff,#15518c);
          font-size: 22px;
        }

        .brand small {
          display: block;
          color: #7793ac;
          font-size: 9px;
          letter-spacing: 2px;
          margin-top: 3px;
        }

        .g3-tag {
          padding: 9px 14px;
          border: 1px solid #2b6485;
          border-radius: 30px;
          color: #8edcff;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .heading {
          max-width: 1200px;
          margin: 35px auto 24px;
        }

        .heading span {
          color: #6bbfff;
          font-size: 10px;
          letter-spacing: 3px;
          font-weight: 800;
        }

        .heading h1 {
          font-size: clamp(30px,5vw,47px);
          margin: 10px 0;
          letter-spacing: -2px;
        }

        .heading p {
          color: #8297ad;
          font-size: 13px;
          line-height: 1.7;
        }

        .workspace {
          max-width: 1200px;
          margin: auto;
          display: grid;
          grid-template-columns: minmax(0,1.05fr) minmax(300px,.95fr);
          gap: 20px;
          align-items: start;
        }

        .panel {
          min-width: 0;
          border: 1px solid #263b50;
          border-radius: 18px;
          padding: 20px;
          background: linear-gradient(145deg,#121e2c,#0b111c);
          box-shadow: 0 20px 60px #0005;
        }

        .panel-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
        }

        .panel-heading h2 {
          font-size: 17px;
          margin: 0;
        }

        .panel-heading small {
          color: #7792aa;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .preview-wrap {
          display: flex;
          justify-content: center;
          padding: 8px 0 18px;
        }

        .device {
          width: min(100%, 300px);
          padding: 15px 13px 22px;
          border: 2px solid #526171;
          border-radius: 39px;
          background: linear-gradient(145deg,#394451,#111720 45%,#202a35);
          box-shadow: 0 25px 60px #0009, inset 0 1px 2px #ffffff30;
        }

        .screen {
          position: relative;
          aspect-ratio: 3 / 4;
          overflow: hidden;
          border: 5px solid #050609;
          border-radius: 13px;
          background-color: ${design.backgroundColor};
          background-image: ${
            design.background
              ? `linear-gradient(#0005,#0005), url("${design.background}")`
              : "radial-gradient(circle at 50% 40%,#29455d,#101824 70%)"
          };
          background-size: cover;
          background-position: center;
          color: white;
          transition: .2s;
        }

        .screen.rainbow {
          border-color: #111;
          box-shadow: inset 0 0 30px #ffffff22;
        }

        .screen-top {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          padding: 13px 12px;
          font-size: 11px;
          font-weight: 700;
          text-shadow: 0 2px 5px #000;
        }

        .screen-center {
          position: absolute;
          inset: 20% 0 auto;
          text-align: center;
        }

        .speed {
          font-size: clamp(65px,15vw,91px);
          font-weight: 900;
          letter-spacing: -7px;
          line-height: 1;
          color: ${accent};
          text-shadow: 0 0 22px ${design.color}55;
        }

        .speed-unit {
          font-size: 14px;
          font-weight: 800;
          margin-top: 4px;
          color: white;
        }

        .screen-stats {
          position: absolute;
          bottom: 12%;
          left: 8%;
          right: 8%;
          display: flex;
          justify-content: space-between;
          gap: 8px;
          padding-top: 10px;
          border-top: 2px solid ${design.color};
          font-size: 10px;
          font-weight: 700;
          text-shadow: 0 1px 4px #000;
        }

        .screen-stats b {
          display: block;
          font-size: 22px;
          margin-top: 5px;
        }

        .screen-logo {
          position: absolute;
          bottom: 3%;
          left: 0;
          right: 0;
          text-align: center;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
          text-shadow: 0 2px 5px #000;
        }

        .startup-preview {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: ${design.backgroundColor}dd;
          background-image: ${
            design.background
              ? `linear-gradient(#0007,#0007),url("${design.background}")`
              : "none"
          };
          background-size: cover;
          background-position: center;
        }

        .startup-preview img {
          width: 48%;
          aspect-ratio: 1;
          object-fit: cover;
          border-radius: 10px;
          border: 2px solid ${design.color};
          box-shadow: 0 0 24px ${design.color}66;
        }

        .startup-fallback {
          width: 48%;
          aspect-ratio: 1;
          display: grid;
          place-items: center;
          border: 2px solid ${design.color};
          border-radius: 10px;
          font-size: 32px;
          font-weight: 900;
          color: ${design.color};
        }

        .screen-park {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          text-align: center;
        }

        .park-circle {
          width: 115px;
          height: 115px;
          border: 3px solid ${design.color};
          border-radius: 50%;
          display: grid;
          place-items: center;
          color: ${design.color};
          font-size: 25px;
          font-weight: 900;
          box-shadow: 0 0 28px ${design.color}44;
        }

        .screen-park small {
          display: block;
          margin-top: 14px;
          font-size: 12px;
          letter-spacing: 3px;
        }

        .device-button {
          width: 42px;
          height: 42px;
          border: 2px solid #56616d;
          border-radius: 50%;
          background: radial-gradient(#4b5662,#111820);
          margin: 13px auto 0;
          box-shadow: 0 4px 10px #0008;
        }

        .layout-tabs {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 7px;
          margin-top: 15px;
        }

        .layout-tabs button, .tab-button {
          border: 1px solid #30475d;
          background: #101c29;
          color: #9cb2c5;
          border-radius: 9px;
          padding: 11px 5px;
          font-size: 11px;
          font-weight: 700;
        }

        .layout-tabs button.active, .tab-button.active {
          background: #1b4664;
          color: white;
          border-color: #68caff;
        }

        .design-section {
          margin-top: 24px;
        }

        .design-section h3 {
          font-size: 13px;
          margin: 0 0 12px;
        }

        .theme-grid {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 9px;
        }

        .theme {
          border: 1px solid #304357;
          background: #101a26;
          border-radius: 10px;
          padding: 8px;
          text-align: left;
          color: #e8f4ff;
        }

        .theme.active {
          border: 2px solid #72caff;
          padding: 7px;
        }

        .theme-color {
          display: block;
          height: 36px;
          border-radius: 6px;
          margin-bottom: 7px;
        }

        .theme b {
          font-size: 10px;
        }

        .upload-card {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 13px;
          border: 1px dashed #41627e;
          border-radius: 11px;
          background: #101c29;
          color: #dceeff;
          text-align: left;
          margin-top: 9px;
        }

        .upload-icon {
          width: 38px;
          height: 38px;
          flex: none;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #193b55;
          font-size: 19px;
        }

        .upload-card b {
          display: block;
          font-size: 11px;
        }

        .upload-card small {
          display: block;
          margin-top: 4px;
          color: #8099ad;
          font-size: 9px;
        }

        .color-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 12px;
        }

        .color-row input[type=color] {
          width: 48px;
          height: 42px;
          padding: 3px;
          border: 1px solid #425a70;
          border-radius: 8px;
          background: #101c29;
        }

        .rainbow-btn {
          flex: 1;
          min-width: 130px;
          padding: 12px;
          border-radius: 9px;
          border: 1px solid #455b70;
          background: linear-gradient(100deg,#ff4545,#ffc13b,#46e879,#39baff,#b76aff);
          color: #08111a;
          font-weight: 900;
          font-size: 10px;
        }

        .rainbow-btn.active {
          outline: 2px solid white;
          outline-offset: 3px;
        }

        .toggle-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid #26394b;
          font-size: 11px;
          color: #c6d5e2;
        }

        .toggle-row input {
          width: 18px;
          height: 18px;
          accent-color: #62c6ff;
        }

        .text-input {
          width: 100%;
          padding: 12px;
          background: #0c1621;
          border: 1px solid #30475d;
          border-radius: 9px;
          color: white;
          margin-top: 8px;
        }

        .action-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 9px;
          margin-top: 20px;
        }

        .action {
          padding: 13px 8px;
          border-radius: 9px;
          border: 1px solid #3c617c;
          background: #173a53;
          color: white;
          font-size: 10px;
          font-weight: 800;
        }

        .action.secondary {
          background: #121e2b;
          border-color: #34475b;
        }

        .notice {
          max-width: 1200px;
          margin: 15px auto 0;
          color: #9ed9ff;
          font-size: 11px;
          min-height: 20px;
        }

        .footer-note {
          max-width: 1200px;
          margin: 22px auto 0;
          color: #71879a;
          font-size: 10px;
          line-height: 1.7;
        }

        @keyframes rainbow {
          0% { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }

        .rainbow-text {
          animation: rainbow 4s linear infinite;
        }

        @media(max-width:760px) {
          .studio { padding: 14px; }
          .workspace { grid-template-columns: 1fr; }
          .device { width: min(100%,270px); }
          .panel { padding: 15px; }
          .heading { margin-top: 25px; }
        }
      `}</style>

      <header className="studio-header">
        <div className="brand">
          <div className="brand-icon">A</div>
          <div>
            AERONIX
            <small>DISPLAY STUDIO</small>
          </div>
        </div>
        <div className="g3-tag">G3 MAX ONLY</div>
      </header>

      <section className="heading">
        <span>PERSONAL DISPLAY CREATOR / 01</span>
        <h1>Build your own display.</h1>
        <p>Gestalte dein G3 Display. Eigene Bilder, eigene Farben und dein eigener Stil.</p>
      </section>

      <div className="workspace">

        <section className="panel">
          <div className="panel-heading">
            <h2>Display Preview</h2>
            <small>LIVE PREVIEW</small>
          </div>

          <div className="preview-wrap">
            <div className="device">
              <div className={`screen ${design.rainbow ? "rainbow" : ""}`}>
                {design.layout === "drive" && <>
                  <div className="screen-top">
                    <span>{design.clock ? "17:03" : ""}</span>
                    <span>◈ E D S ◈</span>
                  </div>

                  {design.speed && <div className="screen-center">
                    <div className={design.rainbow ? "speed rainbow-text" : "speed"}>25</div>
                    <div className="speed-unit">km/h</div>
                  </div>}

                  <div className="screen-stats">
                    {design.battery && <div>▣ AKKU <b>87%</b></div>}
                    {design.odometer && <div>ODO <b>484 km</b></div>}
                  </div>

                  <div className="screen-logo">{design.logo}</div>
                </>}

                {design.layout === "park" && <div className="screen-park">
                  <div>
                    <div className="park-circle">P</div>
                    <small>PARK MODE</small>
                    <div className="screen-logo">{design.logo}</div>
                  </div>
                </div>}

                {design.layout === "startup" && <div className="startup-preview">
                  {design.startupImage
                    ? <img src={design.startupImage} alt="Eigenes Startbild"/>
                    : <div className="startup-fallback">A</div>}
                </div>}
              </div>
              <div className="device-button"/>
            </div>
          </div>

          <div className="layout-tabs">
            <button className={design.layout === "drive" ? "active" : ""} onClick={() => change("layout","drive")}>FAHREN</button>
            <button className={design.layout === "park" ? "active" : ""} onClick={() => change("layout","park")}>PARKEN</button>
            <button className={design.layout === "startup" ? "active" : ""} onClick={() => change("layout","startup")}>STARTLOGO</button>
          </div>

          <div className="design-section">
            <h3>Display Themes</h3>
            <div className="theme-grid">
              {themes.map(t => <button
                key={t.name}
                className={`theme ${design.theme === t.name ? "active" : ""}`}
                onClick={() => setDesign(old => ({
                  ...old,
                  theme: t.name,
                  color: t.color,
                  backgroundColor: t.bg,
                  rainbow: false
                }))}
              >
                <span className="theme-color" style={{
                  background: `linear-gradient(135deg,${t.color},${t.bg})`
                }}/>
                <b>{t.name}</b>
              </button>)}
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2>Design Settings</h2>
            <small>CUSTOMIZE</small>
          </div>

          <div className="design-section">
            <h3>Eigener Hintergrund</h3>
            <button className="upload-card" onClick={() => bgInput.current?.click()}>
              <span className="upload-icon">▧</span>
              <span>
                <b>Foto aus Galerie auswählen</b>
                <small>JPG, PNG, WEBP · Max. 12 MB</small>
              </span>
            </button>
            <input ref={bgInput} hidden type="file" accept="image/*" onChange={e => uploadImage(e,"background")}/>
            {design.background && <button className="action secondary" style={{marginTop:8}} onClick={() => change("background","")}>Hintergrund entfernen</button>}
          </div>

          <div className="design-section">
            <h3>Eigenes Startbild</h3>
            <button className="upload-card" onClick={() => logoInput.current?.click()}>
              <span className="upload-icon">▣</span>
              <span>
                <b>Quadratisches Startfoto hochladen</b>
                <small>Wird mittig auf dem Startbildschirm angezeigt</small>
              </span>
            </button>
            <input ref={logoInput} hidden type="file" accept="image/*" onChange={e => uploadImage(e,"startupImage")}/>
            {design.startupImage && <button className="action secondary" style={{marginTop:8}} onClick={() => change("startupImage","")}>Startfoto entfernen</button>}
          </div>

          <div className="design-section">
            <h3>Display-Farben</h3>
            <div className="color-row">
              <input type="color" value={design.color} onChange={e => change("color",e.target.value)}/>
              <span style={{fontSize:11,color:"#9db5c8"}}>{design.color}</span>
              <button className={`rainbow-btn ${design.rainbow ? "active" : ""}`} onClick={() => change("rainbow",!design.rainbow)}>🌈 RAINBOW MODE</button>
            </div>
          </div>

          <div className="design-section">
            <h3>Hintergrundfarbe</h3>
            <div className="color-row">
              <input type="color" value={design.backgroundColor} onChange={e => change("backgroundColor",e.target.value)}/>
              <span style={{fontSize:11,color:"#9db5c8"}}>{design.backgroundColor}</span>
            </div>
          </div>

          <div className="design-section">
            <h3>Display-Elemente</h3>
            {[
              ["speed","Geschwindigkeit"],
              ["battery","Akkuanzeige"],
              ["odometer","Kilometerstand"],
              ["clock","Uhrzeit"]
            ].map(([key,label]) => <label className="toggle-row" key={key}>
              {label}
              <input type="checkbox" checked={design[key]} onChange={e => change(key,e.target.checked)}/>
            </label>)}
          </div>

          <div className="design-section">
            <h3>Eigenes Logo / Schrift</h3>
            <input className="text-input" maxLength={16} value={design.logo} onChange={e => change("logo",e.target.value)} placeholder="Dein Name oder Logo-Text"/>
          </div>

          <div className="action-grid">
            <button className="action" onClick={exportDesign}>↓ EXPORT DESIGN</button>
            <button className="action secondary" onClick={() => importInput.current?.click()}>↑ IMPORT DESIGN</button>
            <input ref={importInput} hidden type="file" accept=".json,.aeronix.json,application/json" onChange={importDesign}/>
            <button className="action secondary" onClick={reset}>RESET</button>
            <button className="action" onClick={exportDesign}>SAVE DESIGN</button>
          </div>
        </section>
      </div>

      <div className="notice" role="status">{notice}</div>

      <p className="footer-note">
        AERONIX DISPLAY STUDIO · G3 MAX EDITION.
        Die Vorschau und exportierten JSON-Dateien sind Design-Konfigurationen.
        Sie sind noch keine verifizierten BLE-Displaydateien und verändern
        weder Scooter-Firmware noch das originale Display.
      </p>
    </main>
  );
}
 
