
import React, { useRef, useState } from "react";

const factory = {
  color: "#eafaff",
  backgroundColor: "#071522",
  background: "",
  startupImage: "",
  rainbow: false,
  logo: "NINEBOT",
  layout: "drive",
  backgroundSize: "cover",
  showBattery: true,
  showRange: true,
};

const themes = [
  ["FACTORY", "#eafaff", "#071522"],
  ["ICE BLUE", "#26caff", "#071522"],
  ["RED", "#ff4545", "#190b12"],
  ["PURPLE", "#b66aff", "#160d25"],
  ["GREEN", "#42f59b", "#071b13"],
  ["GOLD", "#ffc45b", "#21170b"],
  ["WHITE", "#ffffff", "#101010"],
];

export default function App() {
  const [d, setD] = useState(factory);
  const [page, setPage] = useState("studio");
  const [gallery, setGallery] = useState([]);
  const [message, setMessage] = useState("");

  const bgInput = useRef(null);
  const startInput = useRef(null);
  const fileInput = useRef(null);

  const update = (key, value) =>
    setD(old => ({ ...old, [key]: value }));

  async function upload(e, key) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Bitte ein Bild auswählen.");
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      setMessage("Maximal 12 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      update(key, reader.result);
      setMessage("Bild hinzugefügt.");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function save() {
    setGallery(old => [
      {
        id: Date.now(),
        name: d.logo || "Mein G3 Design",
        design: { ...d },
      },
      ...old,
    ]);
    setMessage("Design gespeichert.");
  }

  function exportDesign() {
    const data = {
      format: "AERONIX_G3_DISPLAY",
      version: 1,
      design: d,
    };

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AERONIX-G3-Display.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importDesign(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.format !== "AERONIX_G3_DISPLAY" || !data.design) {
          throw new Error("Invalid");
        }
        setD({ ...factory, ...data.design });
        setMessage("Design importiert.");
      } catch {
        setMessage("Ungültige Design-Datei.");
      }
    };

    reader.readAsText(file);
    e.target.value = "";
  }

  function theme(t) {
    setD(old => ({
      ...old,
      logo: old.logo,
      color: t[1],
      backgroundColor: t[2],
      rainbow: false,
    }));
  }

  return (
    <main className="app">
      <style>{`
        * { box-sizing: border-box; }

        body {
          margin: 0;
          background: #050a12;
          color: #edf5ff;
          font-family: Inter, Arial, sans-serif;
        }

        button, input, select { font: inherit; }

        .app {
          min-height: 100vh;
          padding: 18px;
          background:
            radial-gradient(ellipse at 50% 0%, #163b5b, transparent 55%),
            #050a12;
        }

        .header {
          max-width: 1100px;
          margin: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0 22px;
          border-bottom: 1px solid #26394d;
        }

        .brand {
          font-size: 23px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .brand small {
          display: block;
          font-size: 9px;
          color: #7e9ab3;
          letter-spacing: 2px;
          margin-top: 5px;
        }

        .vehicle {
          color: #8edcff;
          background: #102b40;
          border: 1px solid #28658b;
          border-radius: 30px;
          padding: 9px 13px;
          font-size: 10px;
          font-weight: bold;
        }

        .intro, .nav, .content, .footer {
          max-width: 1100px;
          margin-left: auto;
          margin-right: auto;
        }

        .intro { margin-top: 30px; }

        .intro small {
          color: #54bfff;
          letter-spacing: 3px;
          font-weight: bold;
        }

        .intro h1 {
          font-size: clamp(29px, 5vw, 44px);
          margin: 10px 0;
        }

        .intro p {
          color: #849bb0;
          font-size: 13px;
        }

        .nav {
          display: flex;
          gap: 8px;
          margin-top: 25px;
          margin-bottom: 20px;
          overflow-x: auto;
        }

        button {
          cursor: pointer;
        }

        .nav button {
          flex: 1;
          min-width: 90px;
          padding: 13px 8px;
          border-radius: 10px;
          background: #101c29;
          color: #a4b8ca;
          border: 1px solid #30475d;
          font-size: 11px;
          font-weight: bold;
        }

        .nav button.active {
          background: #17466a;
          color: white;
          border-color: #54bfff;
        }

        .content {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 16px;
          align-items: start;
        }

        .panel {
          min-width: 0;
          padding: 18px;
          border-radius: 18px;
          border: 1px solid #2a4055;
          background: linear-gradient(145deg,#172433,#0a111c);
          box-shadow: 0 20px 55px #0005;
        }

        .heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 20px;
        }

        .heading h2 {
          font-size: 16px;
          margin: 0;
        }

        .heading small {
          color: #6d8da8;
          font-size: 9px;
          letter-spacing: 1px;
        }

        /* G3 DISPLAY HOUSING */

        .preview {
          display: flex;
          justify-content: center;
          padding: 12px 0 20px;
        }

        .housing {
          width: min(100%, 300px);
          padding: 14px;
          border-radius: 34px;
          border: 2px solid #596675;
          background: linear-gradient(145deg,#3b4651,#111923 45%,#252f3b);
          box-shadow: 0 25px 55px #0009,inset 0 1px 3px #ffffff40;
        }

        .screen {
          position: relative;
          overflow: hidden;
          width: 100%;
          aspect-ratio: 3 / 4;
          border: 5px solid #030609;
          border-radius: 10px;
          background-color: ${d.backgroundColor};
          color: ${d.color};
          isolation: isolate;
        }

        .screen-bg {
          position: absolute;
          inset: 0;
          z-index: -1;
          background-image:
            ${d.background
              ? `linear-gradient(#0003,#0003),url("${d.background}")`
              : "radial-gradient(ellipse at 50% 45%,#16364c,#071522 75%)"};
          background-size: ${d.backgroundSize};
          background-position: center;
        }

        .screen.rainbow {
          animation: rainbow 6s linear infinite;
        }

        @keyframes rainbow {
          0% { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }

        .contours {
          position: absolute;
          inset: 0;
          opacity: .35;
          pointer-events: none;
          background-image:
            repeating-radial-gradient(
              ellipse at 30% 30%,
              transparent 0px,
              transparent 24px,
              ${d.color} 25px,
              transparent 27px,
              transparent 42px
            );
        }

        .top {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          padding: 12px 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11px;
          font-weight: 900;
          text-shadow: 0 2px 5px #000;
        }

        .icons {
          display: flex;
          gap: 7px;
          align-items: center;
        }

        .speed-area {
          position: absolute;
          top: 26%;
          left: 0;
          right: 0;
          text-align: center;
        }

        .speed {
          font-size: clamp(76px, 19vw, 112px);
          line-height: .95;
          font-weight: 900;
          letter-spacing: -7px;
          color: ${d.color};
          text-shadow: 0 0 16px ${d.color}55;
        }

        .unit {
          font-size: 15px;
          font-weight: 900;
          margin-top: 8px;
          color: ${d.color};
        }

        .bottom-info {
          position: absolute;
          bottom: 8%;
          left: 7%;
          right: 7%;
          border: 2px solid ${d.color};
          border-radius: 12px;
          padding: 9px 10px;
          background: #07152299;
          box-shadow: 0 0 12px ${d.color}30;
        }

        .bottom-label {
          font-size: 9px;
          font-weight: bold;
          letter-spacing: 1px;
        }

        .bottom-value {
          font-size: 33px;
          font-weight: 900;
          margin-top: 3px;
          letter-spacing: -1px;
        }

        .bottom-unit {
          font-size: 10px;
          font-weight: bold;
        }

        .logo {
          position: absolute;
          bottom: 2%;
          left: 0;
          right: 0;
          text-align: center;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 2px;
          text-shadow: 0 2px 5px black;
        }

        .startup {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          background: #050b15aa;
        }

        .startup img, .startup-placeholder {
          width: 48%;
          aspect-ratio: 1;
          object-fit: cover;
          border: 2px solid ${d.color};
          border-radius: 8px;
          box-shadow: 0 0 25px ${d.color}77;
        }

        .startup-placeholder {
          display: grid;
          place-items: center;
          font-size: 40px;
          font-weight: 900;
          color: ${d.color};
        }

        .button-housing {
          width: 42px;
          height: 42px;
          border: 2px solid #65717e;
          border-radius: 50%;
          margin: 13px auto 0;
          background: radial-gradient(#4b5663,#141b23);
        }

        .layouts, .themes {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 8px;
        }

        .layouts button {
          padding: 12px 4px;
          border-radius: 9px;
          border: 1px solid #334d64;
          background: #101b28;
          color: #b6c8d8;
          font-size: 10px;
          font-weight: bold;
        }

        .layouts button.active {
          background: #19476a;
          border-color: #65caff;
          color: white;
        }

        .section { margin-top: 24px; }

        .section h3 {
          font-size: 13px;
          margin-bottom: 12px;
        }

        .themes { grid-template-columns: repeat(3,1fr); }

        .theme {
          border: 1px solid #30475d;
          border-radius: 9px;
          padding: 8px;
          background: #101b28;
          color: white;
          text-align: left;
        }

        .theme.active {
          border: 2px solid #6acaff;
          padding: 7px;
        }

        .swatch {
          display: block;
          height: 34px;
          border-radius: 6px;
          margin-bottom: 7px;
        }

        .theme b { font-size: 9px; }

        .upload {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 13px;
          border: 1px dashed #416581;
          border-radius: 10px;
          background: #101c29;
          color: white;
          text-align: left;
        }

        .upload strong {
          display: block;
          font-size: 11px;
        }

        .upload small {
          display: block;
          color: #8299ac;
          font-size: 9px;
          margin-top: 4px;
        }

        .field {
          width: 100%;
          padding: 12px;
          border: 1px solid #30475d;
          background: #0b1520;
          color: white;
          border-radius: 9px;
          margin-top: 7px;
        }

        .color-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        input[type=color] {
          width: 48px;
          height: 42px;
          padding: 3px;
          background: #111d29;
          border: 1px solid #3c5267;
          border-radius: 8px;
        }

        .rainbow-btn {
          flex: 1;
          padding: 12px;
          border: 0;
          border-radius: 9px;
          color: #07111c;
          font-size: 10px;
          font-weight: 900;
          background: linear-gradient(100deg,red,orange,yellow,lime,cyan,blue,violet);
        }

        .toggle {
          display: flex;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid #273a4d;
          font-size: 11px;
        }

        .toggle input { accent-color: #55c5ff; }

        .actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 20px;
        }

        .action {
          padding: 13px 6px;
          border: 1px solid #3c6c8d;
          border-radius: 9px;
          background: #174263;
          color: white;
          font-size: 10px;
          font-weight: 900;
        }

        .secondary {
          background: #101b28;
          border-color: #34495e;
        }

        .message {
          color: #8bd5ff;
          font-size: 11px;
          margin-top: 16px;
        }

        .gallery {
          max-width: 1100px;
          margin: auto;
          display: grid;
          grid-template-columns: repeat(auto-fill,minmax(210px,1fr));
          gap: 12px;
        }

        .gallery-card {
          background: #111c29;
          border: 1px solid #30475d;
          padding: 13px;
          border-radius: 12px;
        }

        .gallery-card h3 { font-size: 13px; }

        .gallery-card button {
          padding: 9px;
          border: 1px solid #3c617c;
          background: #173a53;
          color: white;
          border-radius: 7px;
          font-size: 10px;
        }

        .footer {
          margin-top: 30px;
          color: #71879a;
          font-size: 10px;
          line-height: 1.7;
        }

        @media(max-width:760px) {
          .content { grid-template-columns: 1fr; }
          .app { padding: 13px; }
          .panel { padding: 14px; }
        }
      `}</style>

      <header className="header">
        <div className="brand">
          AERONIX
          <small>G3 DISPLAY CUSTOMIZER</small>
        </div>
        <div className="vehicle">G3 MAX ONLY</div>
      </header>

      <section className="intro">
        <small>ORIGINAL DISPLAY CUSTOMIZATION</small>
        <h1>Your G3. Your Display.</h1>
        <p>Gestalte die Optik deines G3 Displays nach deinem Geschmack.</p>
      </section>

      <nav className="nav">
        <button className={page === "studio" ? "active" : ""} onClick={() => setPage("studio")}>▣ Studio</button>
        <button className={page === "themes" ? "active" : ""} onClick={() => setPage("themes")}>◈ Farben</button>
        <button className={page === "gallery" ? "active" : ""} onClick={() => setPage("gallery")}>▤ Galerie</button>
        <button onClick={() => fileInput.current?.click()}>↑ Import</button>
        <input hidden ref={fileInput} type="file" accept=".json,application/json" onChange={importDesign}/>
      </nav>

      {page === "studio" && (
        <div className="content">
          <section className="panel">
            <div className="heading">
              <h2>Original G3 Display</h2>
              <small>LIVE PREVIEW</small>
            </div>

            <div className="preview">
              <div className="housing">
                <div className={`screen ${d.rainbow ? "rainbow" : ""}`}>
                  <div className="screen-bg"/>
                  <div className="contours"/>

                  {d.layout === "drive" && <>
                    <div className="top">
                      <span>17:03</span>
                      <span className="icons">◈ E D S ◉</span>
                    </div>

                    <div className="speed-area">
                      <div className="speed">23</div>
                      <div className="unit">km/h</div>
                    </div>

                    <div className="bottom-info">
                      <div className="bottom-label">G3 MAX · RANGE</div>
                      <div className="bottom-value">
                        {d.showRange ? "42.3" : "—"}
                        <span className="bottom-unit"> km</span>
                      </div>
                      {d.showBattery && (
                        <div className="bottom-label">▣ AKKU 87%</div>
                      )}
                    </div>

                    <div className="logo">{d.logo}</div>
                  </>}

                  {d.layout === "park" && (
                    <div className="startup">
                      <div style={{textAlign:"center"}}>
                        <div style={{fontSize:55,fontWeight:900}}>P</div>
                        <div style={{letterSpacing:3}}>PARK MODE</div>
                        <div className="logo">{d.logo}</div>
                      </div>
                    </div>
                  )}

                  {d.layout === "startup" && (
                    <div className="startup">
                      {d.startupImage
                        ? <img src={d.startupImage} alt="Startbild"/>
                        : <div className="startup-placeholder">G3</div>}
                    </div>
                  )}
                </div>
                <div className="button-housing"/>
              </div>
            </div>

            <div className="layouts">
              <button className={d.layout === "drive" ? "active" : ""} onClick={() => update("layout","drive")}>FAHREN</button>
              <button className={d.layout === "park" ? "active" : ""} onClick={() => update("layout","park")}>PARKEN</button>
              <button className={d.layout === "startup" ? "active" : ""} onClick={() => update("layout","startup")}>START</button>
            </div>

            <div className="section">
              <h3>Original-Farbprofile</h3>
              <div className="themes">
                {themes.map(t => (
                  <button
                    key={t[0]}
                    className="theme"
                    onClick={() => theme(t)}
                  >
                    <span className="swatch" style={{background:`linear-gradient(135deg,${t[1]},${t[2]})`}}/>
                    <b>{t[0]}</b>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="heading">
              <h2>Display Customization</h2>
              <small>SETTINGS</small>
            </div>

            <div className="section">
              <h3>Display Hintergrund</h3>
              <button className="upload" onClick={() => bgInput.current?.click()}>
                <span>▧</span>
                <span>
                  <strong>Foto aus Galerie wählen</strong>
                  <small>Eigenes Bild als Displayhintergrund</small>
                </span>
              </button>
              <input hidden ref={bgInput} type="file" accept="image/*" onChange={e => upload(e,"background")}/>
              {d.background && (
                <button className="action secondary" style={{marginTop:8}} onClick={() => update("background","")}>Hintergrund entfernen</button>
              )}
            </div>

            <div className="section">
              <h3>Startbildschirm</h3>
              <button className="upload" onClick={() => startInput.current?.click()}>
                <span>▣</span>
                <span>
                  <strong>Eigenes Startfoto hochladen</strong>
                  <small>Quadratisches Bild in der Displaymitte</small>
                </span>
              </button>
              <input hidden ref={startInput} type="file" accept="image/*" onChange={e => upload(e,"startupImage")}/>
              {d.startupImage && (
                <button className="action secondary" style={{marginTop:8}} onClick={() => update("startupImage","")}>Startfoto entfernen</button>
              )}
            </div>

            <div className="section">
              <h3>Displayfarbe ändern</h3>
              <div className="color-row">
                <input type="color" value={d.color} onChange={e => update("color",e.target.value)}/>
                <span style={{fontSize:11,color:"#9db5c8"}}>{d.color}</span>
              </div>
              <button className="rainbow-btn" style={{marginTop:12,width:"100%"}} onClick={() => update("rainbow",!d.rainbow)}>
                {d.rainbow ? "✓ RAINBOW AKTIV" : "🌈 RAINBOW COLOR MODE"}
              </button>
            </div>

            <div className="section">
              <h3>Hintergrundfarbe</h3>
              <input type="color" value={d.backgroundColor} onChange={e => update("backgroundColor",e.target.value)}/>
            </div>

            <div className="section">
              <h3>Bilddarstellung</h3>
              <select className="field" value={d.backgroundSize} onChange={e => update("backgroundSize",e.target.value)}>
                <option value="cover">Bild ausfüllen</option>
                <option value="contain">Ganzes Bild anzeigen</option>
                <option value="100% 100%">Bild strecken</option>
              </select>
            </div>

            <div className="section">
              <h3>Displayanzeigen</h3>
              <label className="toggle">
                Akkuanzeige
                <input type="checkbox" checked={d.showBattery} onChange={e => update("showBattery",e.target.checked)}/>
              </label>
              <label className="toggle">
                Reichweitenanzeige
                <input type="checkbox" checked={d.showRange} onChange={e => update("showRange",e.target.checked)}/>
              </label>
            </div>

            <div className="section">
              <h3>Eigenes Logo</h3>
              <input className="field" maxLength={16} value={d.logo} onChange={e => update("logo",e.target.value)}/>
            </div>

            <div className="actions">
              <button className="action" onClick={save}>♡ SPEICHERN</button>
              <button className="action" onClick={exportDesign}>↓ EXPORT DATEI</button>
              <button className="action secondary" onClick={() => fileInput.current?.click()}>↑ IMPORT</button>
              <button className="action secondary" onClick={() => setD(factory)}>RESET</button>
            </div>
          </section>
        </div>
      )}

      {page === "themes" && (
        <section className="panel" style={{maxWidth:1100,margin:"auto"}}>
          <div className="heading"><h2>Display Farben</h2></div>
          <div className="themes">
            {themes.map(t => (
              <button className="theme" key={t[0]} onClick={() => {theme(t);setPage("studio");}}>
                <span className="swatch" style={{height:90,background:`linear-gradient(135deg,${t[1]},${t[2]})`}}/>
                <b>{t[0]}</b>
              </button>
            ))}
          </div>
        </section>
      )}

      {page === "gallery" && (
        <section className="gallery">
          {gallery.length === 0 && (
            <div className="panel">
              <h2>Deine Galerie ist noch leer.</h2>
              <p>Speichere zuerst ein Design im Studio.</p>
              <button className="action" onClick={() => setPage("studio")}>STUDIO ÖFFNEN</button>
            </div>
          )}

          {gallery.map(item => (
            <article className="gallery-card" key={item.id}>
              <h3>{item.name}</h3>
              <p style={{fontSize:10,color:"#8ca2b5"}}>G3 MAX DESIGN</p>
              <button onClick={() => {setD(item.design);setPage("studio");}}>ÖFFNEN</button>
              <button style={{marginLeft:7}} onClick={() => setGallery(old => old.filter(x => x.id !== item.id))}>LÖSCHEN</button>
            </article>
          ))}
        </section>
      )}

      <div className="message">{message}</div>

      <footer className="footer">
        AERONIX · G3 MAX DISPLAY STUDIO
        <br/>
        Die Vorschau zeigt ein Designmodell. Exportierte JSON-Dateien speichern die Gestaltungseinstellungen und sind keine verifizierten BLE-Display-Firmwaredateien.
      </footer>
    </main>
  );
}
