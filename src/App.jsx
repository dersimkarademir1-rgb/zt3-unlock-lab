
import React, { useRef, useState } from "react";

const presets = [
  ["Factory White", "#f5f5ee", "#17191d"],
  ["Ice Blue", "#31caff", "#071b2b"],
  ["Electric Blue", "#1678ff", "#07152d"],
  ["Deep Ocean", "#00a8d6", "#061a27"],
  ["Neon Green", "#39ff88", "#071b12"],
  ["Lime", "#b8ff32", "#17200a"],
  ["Red Racing", "#ff3838", "#220b0d"],
  ["Crimson", "#d90036", "#200913"],
  ["Orange", "#ff9138", "#241208"],
  ["Golden", "#ffd15c", "#21190b"],
  ["Purple", "#b36bff", "#190d2b"],
  ["Violet", "#773cff", "#120c25"],
  ["Pink", "#ff65bd", "#260d20"],
  ["Rose Gold", "#e7a18d", "#211512"],
  ["Turquoise", "#35e7d0", "#09201e"],
  ["Arctic", "#c5f5ff", "#10212a"],
  ["Silver", "#d0d5dc", "#161c24"],
  ["Stealth", "#a4aab4", "#090b10"],
  ["Cyber Yellow", "#efff00", "#171800"],
  ["Rainbow", "#ffffff", "#080d19", true],
];

const backgrounds = [
  { name: "Original Black", value: "original" },
  { name: "Carbon Black", value: "carbon" },
  { name: "Carbon Silver", value: "silver-carbon" },
  { name: "Brushed Silver", value: "brushed" },
  { name: "Dark Titanium", value: "titanium" },
  { name: "Midnight Blue", value: "midnight" },
  { name: "Pure Black", value: "black" },
];

const initial = {
  color: "#f5f5ee",
  panel: "#17191d",
  rainbow: false,
  background: "original",
  customBackground: "",
  startImage: "",
  logo: "ninebot",
  clock: true,
  lights: true,
  modes: true,
  speed: true,
  unit: true,
  odo: true,
  range: true,
  battery: true,
  startScreen: false,
  clockValue: "17:03",
  speedValue: "0",
  odoValue: "484",
  rangeValue: "35.9",
  batteryValue: "87",
};

const textureCSS = {
  original: "radial-gradient(ellipse at 50% 40%,#192d40,#05080e 80%)",
  carbon: `
    repeating-linear-gradient(45deg,#16191e 0px,#16191e 3px,#0c0e12 3px,#0c0e12 6px),
    #111
  `,
  "silver-carbon": `
    repeating-linear-gradient(45deg,#aeb4bc 0px,#aeb4bc 3px,#737b85 3px,#737b85 6px)
  `,
  brushed: `
    repeating-linear-gradient(0deg,#737b84 0px,#c3c9ce 2px,#7f8790 4px,#b7bec4 6px)
  `,
  titanium: `
    radial-gradient(ellipse at 50% 40%,#46515d,#111820 80%)
  `,
  midnight: `
    radial-gradient(ellipse at 50% 40%,#123d65,#050c18 80%)
  `,
  black: "#030406",
};

export default function App() {
  const [design, setDesign] = useState(initial);
  const [saved, setSaved] = useState([]);
  const [notice, setNotice] = useState("");

  const backgroundInput = useRef(null);
  const startInput = useRef(null);
  const importInput = useRef(null);

  const update = (key, value) =>
    setDesign(old => ({ ...old, [key]: value }));

  function choosePreset(p) {
    setDesign(old => ({
      ...old,
      color: p[1],
      panel: p[2],
      rainbow: !!p[3],
    }));
  }

  function uploadImage(event, key) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice("Bitte ein Bild auswählen.");
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      setNotice("Das Bild darf maximal 12 MB groß sein.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      update(key, reader.result);
      setNotice("Bild erfolgreich geladen.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function saveDesign() {
    setSaved(old => [
      {
        id: Date.now(),
        name: design.logo || "G3 Design",
        data: { ...design },
      },
      ...old,
    ]);
    setNotice("Design gespeichert.");
  }

  function exportDesign() {
    const fileData = {
      format: "AERONIX-G3-DISPLAY",
      version: 1,
      design,
    };

    const blob = new Blob(
      [JSON.stringify(fileData, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "AERONIX-G3-CUSTOM-DISPLAY.json";
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Design-Datei exportiert.");
  }

  function importDesign(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);

        if (
          data.format !== "AERONIX-G3-DISPLAY" ||
          !data.design
        ) throw new Error();

        setDesign({ ...initial, ...data.design });
        setNotice("Design erfolgreich importiert.");
      } catch {
        setNotice("Ungültige AERONIX-Design-Datei.");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  }

  const toggle = (key, label) => (
    <label className="toggle" key={key}>
      <span>{label}</span>
      <input
        type="checkbox"
        checked={design[key]}
        onChange={e => update(key, e.target.checked)}
      />
    </label>
  );

  return (
    <main className="aeronix">
      <style>{`
        * { box-sizing: border-box; }

        body {
          margin: 0;
          background: #05080e;
          color: #f5f8fc;
          font-family: Inter, Arial, sans-serif;
        }

        button, input, select { font: inherit; }
        button { cursor: pointer; }

        .aeronix {
          min-height: 100vh;
          padding: 18px;
          background:
            radial-gradient(ellipse at 50% 0%,#173b5b 0%,transparent 55%),
            #05080e;
        }

        .header {
          max-width: 1150px;
          margin: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0 22px;
          border-bottom: 1px solid #26394d;
        }

        .brand {
          font-size: 24px;
          font-weight: 900;
          letter-spacing: 4px;
        }

        .brand small {
          display: block;
          margin-top: 5px;
          color: #829db5;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .device {
          border: 1px solid #36739a;
          background: #102a40;
          color: #9cddff;
          padding: 10px 15px;
          border-radius: 30px;
          font-size: 10px;
          font-weight: bold;
        }

        .intro, .main, .footer {
          max-width: 1150px;
          margin: auto;
        }

        .intro { padding: 30px 0 20px; }

        .intro small {
          color: #53c4ff;
          font-weight: bold;
          letter-spacing: 3px;
        }

        .intro h1 {
          font-size: clamp(29px,5vw,43px);
          margin: 10px 0;
        }

        .intro p {
          color: #91a5b8;
          font-size: 13px;
          line-height: 1.6;
        }

        .main {
          display: grid;
          grid-template-columns: minmax(0,1.05fr) minmax(0,.95fr);
          gap: 16px;
          align-items: start;
        }

        .panel {
          min-width: 0;
          padding: 19px;
          border: 1px solid #304457;
          border-radius: 20px;
          background: linear-gradient(145deg,#192634,#0b111b);
          box-shadow: 0 20px 50px #0006;
        }

        .heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .heading h2 {
          font-size: 16px;
          margin: 0;
        }

        .heading span {
          font-size: 9px;
          letter-spacing: 1px;
          color: #7e9db5;
        }

        /* ORIGINAL G3 DISPLAY */

        .display-wrap {
          display: flex;
          justify-content: center;
          padding: 8px 0 22px;
        }

        .housing {
          width: min(100%,310px);
          padding: 12px;
          border-radius: 43px;
          background: linear-gradient(145deg,#59636d,#202831 35%,#10151c 70%,#404b56);
          border: 2px solid #596573;
          box-shadow: 0 22px 40px #0009,inset 0 1px 3px #ffffff50;
        }

        .screen {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          width: 100%;
          aspect-ratio: 0.72;
          border: 5px solid #050608;
          border-radius: 12px;
          background: #05080c;
          color: ${design.color};
          box-shadow: inset 0 0 15px #000;
        }

        .screen-background {
          position: absolute;
          inset: 0;
          z-index: -2;
          background: ${textureCSS[design.background] || textureCSS.original};
          background-size: 100% 100%;
        }

        .screen-background.photo {
          background-image:
            linear-gradient(#0003,#0003),
            url("${design.customBackground}");
          background-size: cover;
          background-position: center;
        }

        .screen-overlay {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          background: linear-gradient(180deg,#0002,transparent 35%,#0004);
        }

        .screen.rainbow {
          animation: rainbow 5s linear infinite;
        }

        @keyframes rainbow {
          from { filter: hue-rotate(0deg); }
          to { filter: hue-rotate(360deg); }
        }

        .top-info {
          position: absolute;
          top: 8%;
          left: 0;
          right: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          font-size: 14px;
          font-weight: bold;
          text-shadow: 0 2px 4px #000;
        }

        .clock-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .light-symbol {
          color: #53ef82;
          font-size: 18px;
        }

        .mode-row {
          display: flex;
          gap: 12px;
          font-size: 22px;
          line-height: 1;
        }

        .mode-d { color: #b7c3c8; }
        .mode-s { color: #ff3636; }

        .speed-area {
          position: absolute;
          top: 24%;
          left: 0;
          right: 0;
          text-align: center;
        }

        .speed-number {
          color: ${design.color};
          font-size: clamp(105px,22vw,145px);
          font-weight: 800;
          line-height: .95;
          letter-spacing: -7px;
          text-shadow: 0 0 15px ${design.color}30;
        }

        .speed-unit {
          font-size: 17px;
          font-weight: bold;
          margin-top: 1px;
        }

        .odo {
          position: absolute;
          top: 64%;
          left: 5%;
          right: 5%;
          height: 8%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 10px;
          color: #f5f6f7;
          background: #7b849055;
          border-radius: 7px;
          font-size: 14px;
          font-weight: bold;
        }

        .range-box {
          position: absolute;
          top: 73%;
          left: 5%;
          right: 5%;
          height: 18%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 10px;
          border-radius: 12px;
          background: ${design.panel};
          color: ${design.color};
          box-shadow: 0 3px 12px #0005;
        }

        .range-left {
          display: flex;
          flex-direction: column;
          gap: 9px;
          font-size: 12px;
          font-weight: bold;
        }

        .range-right {
          display: flex;
          align-items: baseline;
          gap: 3px;
        }

        .range-number {
          font-size: clamp(32px,8vw,48px);
          letter-spacing: -2px;
          font-weight: 500;
        }

        .range-unit { font-size: 12px; }

        .display-logo {
          position: absolute;
          bottom: 1.5%;
          left: 0;
          right: 0;
          text-align: center;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
          color: ${design.color};
        }

        .startup-preview {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          background: #0008;
        }

        .startup-preview img,
        .startup-placeholder {
          width: 46%;
          aspect-ratio: 1;
          object-fit: cover;
          border-radius: 5px;
          border: 2px solid ${design.color};
          box-shadow: 0 0 20px ${design.color}66;
        }

        .startup-placeholder {
          display: grid;
          place-items: center;
          font-size: 42px;
          font-weight: bold;
        }

        .display-button {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          margin: 15px auto 0;
          border: 2px solid #65717e;
          background: radial-gradient(#4b5663,#141b23);
        }

        /* COLOR SHOWCASES */

        .section { margin-top: 24px; }

        .section-title {
          font-size: 13px;
          font-weight: bold;
          margin-bottom: 13px;
        }

        .showcases {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 12px 9px;
        }

        .showcase {
          min-width: 0;
          padding: 0;
          border: 0;
          background: transparent;
          color: #cbd6e1;
          text-align: center;
        }

        .color-square {
          width: 100%;
          aspect-ratio: 1;
          border-radius: 11px;
          border: 2px solid #4b5969;
          display: block;
          box-shadow: inset 0 0 12px #0004,0 3px 8px #0004;
          transition: .2s;
        }

        .showcase.selected .color-square {
          border: 3px solid white;
          box-shadow: 0 0 0 2px #4abfff,0 0 16px #36aaff66;
        }

        .showcase-name {
          display: block;
          margin-top: 6px;
          font-size: 9px;
          line-height: 1.3;
          min-height: 23px;
        }

        .rainbow-square {
          background: linear-gradient(135deg,red,orange,yellow,lime,cyan,blue,violet);
        }

        .texture-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 10px;
        }

        .texture-button {
          position: relative;
          height: 75px;
          border-radius: 11px;
          overflow: hidden;
          border: 1px solid #536474;
          color: white;
          font-size: 11px;
          font-weight: bold;
          text-shadow: 0 2px 5px black;
        }

        .texture-button.active {
          border: 2px solid #6bcaff;
        }

        .texture-button span {
          position: absolute;
          bottom: 8px;
          left: 8px;
        }

        .carbon {
          background: repeating-linear-gradient(45deg,#20252b 0 3px,#080a0d 3px 6px);
        }

        .silver-carbon {
          background: repeating-linear-gradient(45deg,#c1c6cd 0 3px,#777e87 3px 6px);
        }

        .brushed {
          background: repeating-linear-gradient(0deg,#747e89,#c9d0d7 2px,#7e8993 4px);
        }

        .titanium {
          background: linear-gradient(135deg,#65717e,#111923,#48515b);
        }

        .midnight {
          background: radial-gradient(circle,#175080,#07101c);
        }

        .original {
          background: radial-gradient(circle,#1d374d,#030609);
        }

        .pure-black { background: #030406; }

        .upload {
          display: flex;
          width: 100%;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border-radius: 11px;
          border: 1px dashed #47718f;
          background: #101c29;
          color: white;
          text-align: left;
        }

        .upload-icon { font-size: 22px; }

        .upload strong {
          display: block;
          font-size: 11px;
        }

        .upload small {
          display: block;
          color: #8aa1b6;
          font-size: 9px;
          margin-top: 5px;
        }

        .custom-color {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .custom-color input {
          width: 50px;
          height: 42px;
          padding: 2px;
          background: #101c29;
          border: 1px solid #40576b;
          border-radius: 8px;
        }

        .custom-color span {
          font-size: 11px;
          color: #9eb4c6;
        }

        .field {
          width: 100%;
          padding: 12px;
          border-radius: 9px;
          background: #0a1420;
          color: white;
          border: 1px solid #344d63;
          margin-top: 7px;
        }

        .toggle {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid #263b4e;
          font-size: 11px;
        }

        .toggle input {
          width: 18px;
          height: 18px;
          accent-color: #42bdff;
        }

        .actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 9px;
          margin-top: 22px;
        }

        .action {
          padding: 14px 7px;
          border: 1px solid #4287b2;
          border-radius: 10px;
          background: linear-gradient(135deg,#1765a2,#123d69);
          color: white;
          font-size: 10px;
          font-weight: bold;
        }

        .action.secondary {
          background: #111d29;
          border-color: #3a4b5e;
        }

        .message {
          max-width: 1150px;
          margin: 15px auto;
          color: #82d5ff;
          font-size: 11px;
        }

        .footer {
          margin-top: 35px;
          padding: 20px 0;
          border-top: 1px solid #243749;
          color: #71879a;
          font-size: 10px;
          line-height: 1.8;
        }

        @media(max-width:760px) {
          .main { grid-template-columns: 1fr; }
          .aeronix { padding: 12px; }
          .panel { padding: 14px; }
          .showcases { gap: 10px 8px; }
        }
      `}</style>

      <header className="header">
        <div className="brand">
          AERONIX
          <small>G3 DISPLAY CUSTOM STUDIO</small>
        </div>
        <div className="device">G3 MAX</div>
      </header>

      <section className="intro">
        <small>PERSONALIZE YOUR DISPLAY</small>
        <h1>Make it yours.</h1>
        <p>
          Dein original inspiriertes G3 Display.
          Eigene Farben, Carbon-Designs und persönliche Bilder.
        </p>
      </section>

      <div className="main">

        {/* LEFT SIDE: DISPLAY */}

        <section className="panel">
          <div className="heading">
            <h2>Original G3 Display</h2>
            <span>LIVE PREVIEW</span>
          </div>

          <div className="display-wrap">
            <div className="housing">
              <div className={`screen ${design.rainbow ? "rainbow" : ""}`}>
                <div
                  className={`screen-background ${design.customBackground ? "photo" : ""}`}
                  style={design.customBackground ? {
                    backgroundImage: `linear-gradient(#0003,#0003),url("${design.customBackground}")`
                  } : {}}
                />
                <div className="screen-overlay"/>

                {!design.startScreen && (
                  <>
                    <div className="top-info">
                      {design.clock && (
                        <div className="clock-row">
                          {design.lights && <span className="light-symbol">◉</span>}
                          <span>{design.clockValue}</span>
                        </div>
                      )}

                      {design.modes && (
                        <div className="mode-row">
                          <span className="mode-d">D</span>
                          <span className="mode-s">S</span>
                        </div>
                      )}
                    </div>

                    <div className="speed-area">
                      {design.speed && (
                        <div className="speed-number">
                          {design.speedValue}
                        </div>
                      )}
                      {design.unit && (
                        <div className="speed-unit">km/h</div>
                      )}
                    </div>

                    {design.odo && (
                      <div className="odo">
                        <span>ODO</span>
                        <span>{design.odoValue}km</span>
                      </div>
                    )}

                    {design.range && (
                      <div className="range-box">
                        <div className="range-left">
                          <span>RANGE</span>
                          {design.battery && (
                            <span>ϟ {design.batteryValue}%</span>
                          )}
                        </div>

                        <div className="range-right">
                          <span className="range-number">
                            {design.rangeValue}
                          </span>
                          <span className="range-unit">km</span>
                        </div>
                      </div>
                    )}

                    <div className="display-logo">
                      {design.logo}
                    </div>
                  </>
                )}

                {design.startScreen && (
                  <div className="startup-preview">
                    {design.startImage ? (
                      <img src={design.startImage} alt="Startbild"/>
                    ) : (
                      <div className="startup-placeholder">G3</div>
                    )}
                  </div>
                )}
              </div>

              <div className="display-button"/>
            </div>
          </div>

          <div className="section">
            <div className="section-title">
              DISPLAY COLOR SHOWCASE
            </div>

            <div className="showcases">
              {presets.map(p => (
                <button
                  key={p[0]}
                  className={`showcase ${
                    design.color === p[1] &&
                    design.rainbow === !!p[3]
                      ? "selected" : ""
                  }`}
                  onClick={() => choosePreset(p)}
                >
                  <span
                    className={`color-square ${p[3] ? "rainbow-square" : ""}`}
                    style={!p[3] ? {
                      background: `linear-gradient(145deg,${p[1]},${p[2]})`
                    } : {}}
                  />
                  <span className="showcase-name">{p[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="section">
            <div className="section-title">DISPLAY BACKGROUNDS</div>

            <div className="texture-grid">
              {backgrounds.map(bg => (
                <button
                  key={bg.value}
                  className={`texture-button ${bg.value} ${
                    design.background === bg.value &&
                    !design.customBackground ? "active" : ""
                  }`}
                  onClick={() => {
                    update("background",bg.value);
                    update("customBackground","");
                  }}
                >
                  <span>{bg.name}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT SIDE: CUSTOMIZATION */}

        <section className="panel">
          <div className="heading">
            <h2>Custom Settings</h2>
            <span>G3 DESIGNER</span>
          </div>

          <div className="section">
            <div className="section-title">YOUR OWN BACKGROUND</div>

            <button
              className="upload"
              onClick={() => backgroundInput.current?.click()}
            >
              <span className="upload-icon">▧</span>
              <span>
                <strong>Foto aus Galerie auswählen</strong>
                <small>Eigenes Bild als Displayhintergrund</small>
              </span>
            </button>

            <input
              hidden
              ref={backgroundInput}
              type="file"
              accept="image/*"
              onChange={e => uploadImage(e,"customBackground")}
            />

            {design.customBackground && (
              <button
                className="action secondary"
                style={{marginTop:8,width:"100%"}}
                onClick={() => update("customBackground","")}
              >
                Hintergrund entfernen
              </button>
            )}
          </div>

          <div className="section">
            <div className="section-title">STARTUP PICTURE</div>

            <button
              className="upload"
              onClick={() => startInput.current?.click()}
            >
              <span className="upload-icon">▣</span>
              <span>
                <strong>Eigenes Startbild hochladen</strong>
                <small>Quadratisches Bild in der Displaymitte</small>
              </span>
            </button>

            <input
              hidden
              ref={startInput}
              type="file"
              accept="image/*"
              onChange={e => uploadImage(e,"startImage")}
            />

            <label className="toggle">
              Startbildschirm-Vorschau
              <input
                type="checkbox"
                checked={design.startScreen}
                onChange={e => update("startScreen",e.target.checked)}
              />
            </label>
          </div>

          <div className="section">
            <div className="section-title">CUSTOM DISPLAY COLORS</div>

            <div className="custom-color">
              <input
                type="color"
                value={design.color}
                onChange={e => {
                  update("color",e.target.value);
                  update("rainbow",false);
                }}
              />
              <span>Eigene Schrift- und Symbolfarbe</span>
            </div>

            <div className="custom-color" style={{marginTop:12}}>
              <input
                type="color"
                value={design.panel}
                onChange={e => update("panel",e.target.value)}
              />
              <span>Reichweitenfeld-Farbe</span>
            </div>

            <button
              className="action"
              style={{
                width:"100%",
                marginTop:14,
                background:"linear-gradient(90deg,red,orange,yellow,lime,cyan,blue,violet)",
                color:"#05080e",
                border:0
              }}
              onClick={() => {
                update("rainbow",!design.rainbow);
              }}
            >
              {design.rainbow ? "✓ RAINBOW AKTIV" : "🌈 RAINBOW MODE"}
            </button>
          </div>

          <div className="section">
            <div className="section-title">DISPLAY ELEMENTS</div>

            {toggle("clock","Uhrzeit")}
            {toggle("lights","Lichtsymbol")}
            {toggle("modes","D / S Fahrmodi")}
            {toggle("speed","Geschwindigkeitsanzeige")}
            {toggle("unit","km/h Einheit")}
            {toggle("odo","ODO Kilometer")}
            {toggle("range","Reichweite")}
            {toggle("battery","Akkuanzeige")}
          </div>

          <div className="section">
            <div className="section-title">DISPLAY DATA PREVIEW</div>

            <label className="toggle">
              Uhrzeit
              <input
                className="field"
                style={{width:110,margin:0,padding:7}}
                value={design.clockValue}
                onChange={e => update("clockValue",e.target.value)}
              />
            </label>

            {[
              ["speedValue","Geschwindigkeit"],
              ["odoValue","ODO Kilometer"],
              ["rangeValue","Reichweite km"],
              ["batteryValue","Akku Prozent"],
            ].map(([key,label]) => (
              <label key={key} style={{
                display:"block",
                marginTop:12,
                color:"#9fb4c7",
                fontSize:10
              }}>
                {label}
                <input
                  className="field"
                  value={design[key]}
                  onChange={e => update(key,e.target.value)}
                />
              </label>
            ))}
          </div>

          <div className="section">
            <div className="section-title">CUSTOM LOGO</div>
            <input
              className="field"
              maxLength={18}
              value={design.logo}
              onChange={e => update("logo",e.target.value)}
            />
          </div>

          <div className="actions">
            <button className="action" onClick={saveDesign}>
              ♡ SAVE DESIGN
            </button>

            <button className="action" onClick={exportDesign}>
              ↓ EXPORT FILE
            </button>

            <button
              className="action secondary"
              onClick={() => importInput.current?.click()}
            >
              ↑ IMPORT FILE
            </button>

            <button
              className="action secondary"
              onClick={() => setDesign(initial)}
            >
              RESET DESIGN
            </button>

            <input
              hidden
              ref={importInput}
              type="file"
              accept=".json,application/json"
              onChange={importDesign}
            />
          </div>

          {saved.length > 0 && (
            <div className="section">
              <div className="section-title">SAVED DESIGNS</div>

              {saved.map(item => (
                <div
                  key={item.id}
                  style={{
                    padding:12,
                    marginTop:8,
                    border:"1px solid #344b60",
                    borderRadius:9,
                    display:"flex",
                    justifyContent:"space-between",
                    alignItems:"center",
                    gap:8
                  }}
                >
                  <span style={{fontSize:11}}>{item.name}</span>
                  <button
                    className="action"
                    onClick={() => setDesign(item.data)}
                  >
                    LOAD
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="message">{notice}</div>

      <footer className="footer">
        AERONIX G3 DISPLAY STUDIO · CUSTOMIZE YOUR RIDE
        <br/>
        Die Vorschau und JSON-Dateien speichern ausschließlich visuelle
        Design-Einstellungen. Sie sind noch keine kompatiblen BLE- oder
        Display-Firmwaredateien und verändern den Roller nicht.
      </footer>
    </main>
  );
}
