
import React, { useRef, useState } from "react";

const colors = [
  ["Original White", "#f5f5f2", "#e52b36"],
  ["Ice Blue", "#65dfff", "#1678ff"],
  ["Electric Blue", "#168cff", "#1455dc"],
  ["Ocean", "#25c9ed", "#087da8"],
  ["Neon Green", "#51ff8a", "#159b43"],
  ["Lime", "#c5ff38", "#6aaf16"],
  ["Racing Red", "#ff424b", "#d71925"],
  ["Crimson", "#ff557a", "#a90035"],
  ["Orange", "#ff9b45", "#e85c12"],
  ["Gold", "#ffda65", "#d99b18"],
  ["Purple", "#c18aff", "#7837db"],
  ["Violet", "#9b76ff", "#5932cc"],
  ["Pink", "#ff83ce", "#df389c"],
  ["Rose Gold", "#efb29d", "#bc7567"],
  ["Turquoise", "#50f4df", "#12a99b"],
  ["Arctic", "#c9f5ff", "#6ac9ed"],
  ["Silver", "#d5dce5", "#8795a7"],
  ["Stealth", "#aab3c1", "#424d5d"],
  ["Cyber Yellow", "#efff36", "#b3a900"],
  ["Rainbow", "#ffffff", "#1768d9", true],
];

const backgrounds = [
  { name: "Original Black", id: "original" },
  { name: "Carbon Black", id: "carbon" },
  { name: "Carbon Silver", id: "silver" },
  { name: "Brushed Silver", id: "brushed" },
  { name: "Dark Titanium", id: "titanium" },
  { name: "Midnight Blue", id: "midnight" },
  { name: "Pure Black", id: "black" },
];

const initialDesign = {
  color: "#f5f5f2",
  panel: "#e52b36",
  rainbow: false,
  background: "original",
  customBackground: "",
  startImage: "",
  startPreview: false,
  clock: true,
  lights: true,
  modes: true,
  speed: true,
  odo: true,
  range: true,
  battery: true,
  logo: "ninebot",
  clockValue: "17:03",
  speedValue: "0",
  odoValue: "484",
  rangeValue: "35.9",
  batteryValue: "87",
};

const backgroundStyles = {
  original:
    "radial-gradient(ellipse at 50% 40%, #182b3e, #030508 80%)",
  carbon:
    "repeating-linear-gradient(45deg,#191d23 0px,#191d23 3px,#0b0d11 3px,#0b0d11 6px)",
  silver:
    "repeating-linear-gradient(45deg,#b9c0c9 0px,#b9c0c9 3px,#707985 3px,#707985 6px)",
  brushed:
    "repeating-linear-gradient(0deg,#727c87,#c4cbd2 2px,#7b8590 4px,#b5bdc5 6px)",
  titanium:
    "radial-gradient(ellipse at 50% 35%,#596574,#171d25 80%)",
  midnight:
    "radial-gradient(ellipse at 50% 40%,#164775,#030b18 80%)",
  black: "#030405",
};

export default function App() {
  const [design, setDesign] = useState(initialDesign);
  const [saved, setSaved] = useState([]);
  const [notice, setNotice] = useState("");

  const backgroundInput = useRef(null);
  const startInput = useRef(null);
  const importInput = useRef(null);

  const update = (key, value) => {
    setDesign(old => ({ ...old, [key]: value }));
  };

  function selectColor(item) {
    setDesign(old => ({
      ...old,
      color: item[1],
      panel: item[2],
      rainbow: !!item[3],
    }));
  }

  function uploadImage(event, key) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice("Bitte eine Bilddatei auswählen.");
      event.target.value = "";
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      setNotice("Maximal 12 MB pro Bild.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      update(key, reader.result);
      setNotice(
        key === "startImage"
          ? "Startbild erfolgreich geladen."
          : "Hintergrund erfolgreich geladen."
      );
    };

    reader.onerror = () => setNotice("Bild konnte nicht geladen werden.");
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function saveDesign() {
    const entry = {
      id: Date.now(),
      name: design.logo || "Mein G3 Design",
      data: { ...design },
    };

    setSaved(old => [entry, ...old]);
    setNotice("Design gespeichert.");
  }

  function loadDesign(item) {
    setDesign({ ...initialDesign, ...item.data });
    setNotice("Design geladen.");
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
    link.download = "AERONIX-G3-DESIGN.json";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("G3 Designprofil exportiert.");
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
        ) {
          throw new Error("Invalid file");
        }

        setDesign({ ...initialDesign, ...data.design });
        setNotice("Design erfolgreich importiert.");
      } catch {
        setNotice("Ungültige AERONIX Design-Datei.");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  }

  const Toggle = ({ label, field }) => (
    <label className="ax-toggle">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={design[field]}
        onChange={e => update(field, e.target.checked)}
      />
      <i />
    </label>
  );

  const colorText = design.rainbow
    ? "ax-rainbow-text"
    : "";

  const bgStyle = design.customBackground
    ? {
        backgroundImage:
          `linear-gradient(#0002,#0002),url("${design.customBackground}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : {
        background: backgroundStyles[design.background],
      };

  return (
    <main
      className="ax-app"
      onContextMenu={e => {
        if (!["INPUT", "TEXTAREA"].includes(e.target.tagName)) {
          e.preventDefault();
        }
      }}
    >
      <style>{`
        * {
          box-sizing: border-box;
          -webkit-tap-highlight-color: transparent;
        }

        .ax-app {
          min-height: 100vh;
          padding: 18px;
          color: #f4f7fc;
          background:
            radial-gradient(ellipse at 50% 0%,#153653,transparent 55%),
            #05080e;
          font-family: Inter, Arial, sans-serif;
          user-select: none;
          -webkit-user-select: none;
          -webkit-touch-callout: none;
        }

        .ax-app button {
          font-family: inherit;
          cursor: pointer;
          color: inherit;
        }

        .ax-header {
          max-width: 1050px;
          margin: auto;
          padding: 12px 0 22px;
          border-bottom: 1px solid #293d51;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .ax-brand {
          font-size: 24px;
          font-weight: 900;
          letter-spacing: 4px;
        }

        .ax-brand small {
          display: block;
          margin-top: 5px;
          color: #849bb0;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .ax-device {
          padding: 10px 15px;
          border: 1px solid #3476a0;
          border-radius: 30px;
          background: #102b40;
          color: #9ddcff;
          font-size: 10px;
          font-weight: bold;
        }

        .ax-intro, .ax-main, .ax-footer {
          max-width: 1050px;
          margin-left: auto;
          margin-right: auto;
        }

        .ax-intro {
          padding: 30px 0 22px;
        }

        .ax-eyebrow {
          color: #55bfff;
          font-size: 10px;
          font-weight: bold;
          letter-spacing: 2.5px;
        }

        .ax-intro h1 {
          margin: 12px 0;
          font-size: clamp(32px,6vw,48px);
          letter-spacing: -1.5px;
        }

        .ax-intro p {
          color: #91a5b8;
          font-size: 13px;
          line-height: 1.7;
        }

        .ax-main {
          display: grid;
          grid-template-columns: minmax(0,1fr) minmax(0,1fr);
          gap: 16px;
          align-items: start;
        }

        .ax-panel {
          min-width: 0;
          padding: 19px;
          border: 1px solid #34495c;
          border-radius: 20px;
          background: linear-gradient(145deg,#192634,#0b111b);
          box-shadow: 0 20px 50px #0005;
        }

        .ax-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
        }

        .ax-heading h2 {
          margin: 0;
          font-size: 16px;
        }

        .ax-heading span {
          color: #7d9bb4;
          font-size: 9px;
          letter-spacing: 1px;
        }

        /* G3 DISPLAY */

        .ax-display-wrap {
          display: flex;
          justify-content: center;
          padding: 8px 0 20px;
        }

        .ax-housing {
          width: min(100%,310px);
          padding: 12px;
          border-radius: 42px;
          border: 2px solid #56616e;
          background:
            linear-gradient(145deg,#606c77,#202831 40%,#111820 75%,#4a5662);
          box-shadow:
            0 20px 40px #0009,
            inset 0 1px 3px #ffffff50;
        }

        .ax-screen {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          width: 100%;
          aspect-ratio: .72;
          border: 5px solid #030405;
          border-radius: 12px;
          background: #030405;
          color: ${design.color};
          box-shadow: inset 0 0 15px #000;
        }

        .ax-screen-bg {
          position: absolute;
          inset: 0;
          z-index: -2;
        }

        .ax-screen-overlay {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          background: linear-gradient(
            180deg,#0002,transparent 40%,#0004
          );
        }

        .ax-top {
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

        .ax-clock {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .ax-light {
          color: #55ee82;
          font-size: 18px;
        }

        .ax-modes {
          display: flex;
          gap: 12px;
          font-size: 22px;
        }

        .ax-mode-d { color: #c4cbd0; }
        .ax-mode-s { color: #ff3939; }

        .ax-speed-area {
          position: absolute;
          top: 24%;
          left: 0;
          right: 0;
          text-align: center;
        }

        .ax-speed {
          font-size: clamp(95px,21vw,140px);
          font-weight: 800;
          line-height: .95;
          letter-spacing: -6px;
          text-shadow: 0 0 12px #ffffff18;
        }

        .ax-unit {
          margin-top: 3px;
          font-size: 17px;
          font-weight: bold;
        }

        .ax-odo {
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
          background: #777e875e;
          border-radius: 7px;
          font-size: 14px;
          font-weight: bold;
        }

        .ax-range {
          position: absolute;
          top: 73%;
          left: 5%;
          right: 5%;
          height: 18%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 10px;
          border-radius: 12px;
          background: ${design.panel};
          color: #fff;
          box-shadow: 0 3px 12px #0005;
        }

        .ax-range-left {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 12px;
          font-weight: bold;
        }

        .ax-range-right {
          display: flex;
          align-items: baseline;
          gap: 3px;
        }

        .ax-range-number {
          font-size: clamp(30px,7vw,46px);
          letter-spacing: -2px;
        }

        .ax-range-unit {
          font-size: 12px;
        }

        .ax-logo {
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

        /* START SCREEN: ALWAYS BLACK */

        .ax-start-preview {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          background: #000 !important;
          z-index: 5;
        }

        .ax-start-preview img {
          width: 44%;
          aspect-ratio: 1;
          object-fit: cover;
          border-radius: 4px;
          border: none;
          box-shadow: none;
        }

        .ax-start-empty {
          width: 44%;
          aspect-ratio: 1;
          display: grid;
          place-items: center;
          color: #777;
          border: 1px dashed #555;
          font-size: 12px;
        }

        .ax-display-button {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          margin: 15px auto 0;
          display: block;
          border: 2px solid #65717e;
          background: radial-gradient(#4b5663,#141b23);
        }

        /* COLOR SHOWCASES */

        .ax-section {
          margin-top: 25px;
        }

        .ax-section-title {
          margin-bottom: 14px;
          font-size: 13px;
          font-weight: bold;
        }

        .ax-showcases {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 13px 9px;
        }

        .ax-showcase {
          min-width: 0;
          padding: 0;
          border: 0;
          background: transparent;
          text-align: center;
          color: #cbd6e1;
        }

        .ax-color-square {
          width: 100%;
          aspect-ratio: 1;
          display: block;
          border: 2px solid #526172;
          border-radius: 11px;
          box-shadow: inset 0 0 10px #0004;
          transition: .2s;
        }

        .ax-showcase.active .ax-color-square {
          border: 3px solid white;
          box-shadow: 0 0 0 2px #40aaff;
        }

        .ax-showcase-name {
          display: block;
          margin-top: 6px;
          font-size: 9px;
          line-height: 1.3;
          min-height: 24px;
        }

        .ax-rainbow-square {
          background: linear-gradient(
            135deg,
            red,orange,yellow,lime,cyan,blue,violet,red
          );
        }

        .ax-rainbow-text {
          background: linear-gradient(
            90deg,
            #ff3030,#ffad30,#ffff45,#36ff75,
            #35dfff,#5265ff,#d34bff,#ff3030
          );
          background-size: 300% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: ax-rainbow 4s linear infinite;
        }

        @keyframes ax-rainbow {
          from { background-position: 0% 50%; }
          to { background-position: 300% 50%; }
        }

        /* BACKGROUNDS */

        .ax-textures {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 10px;
        }

        .ax-texture {
          position: relative;
          height: 75px;
          overflow: hidden;
          border-radius: 11px;
          border: 1px solid #536474;
          text-align: left;
          padding: 0;
          text-shadow: 0 2px 5px #000;
          font-size: 11px;
          font-weight: bold;
        }

        .ax-texture.active {
          border: 2px solid #6bcaff;
        }

        .ax-texture span {
          position: absolute;
          left: 9px;
          bottom: 8px;
        }

        /* UPLOADS */

        .ax-upload {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border: 1px dashed #47718f;
          border-radius: 11px;
          background: #101c29;
          text-align: left;
        }

        .ax-upload-icon {
          font-size: 24px;
        }

        .ax-upload strong,
        .ax-upload small {
          display: block;
        }

        .ax-upload strong { font-size: 11px; }

        .ax-upload small {
          margin-top: 5px;
          color: #8aa1b6;
          font-size: 9px;
        }

        .ax-hidden-input {
          display: none;
        }

        /* SETTINGS */

        .ax-custom-color {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .ax-custom-color input {
          width: 52px;
          height: 42px;
          padding: 2px;
          border: 1px solid #40576b;
          border-radius: 8px;
          background: #101c29;
        }

        .ax-custom-color span {
          color: #9eb4c6;
          font-size: 11px;
        }

        .ax-toggle {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 12px 0;
          border-bottom: 1px solid #263b4e;
          font-size: 11px;
          cursor: pointer;
        }

        .ax-toggle input {
          width: 18px;
          height: 18px;
          accent-color: #42bdff;
        }

        .ax-field {
          width: 100%;
          margin-top: 8px;
          padding: 12px;
          border-radius: 9px;
          background: #0a1420;
          color: white;
          border: 1px solid #344d63;
          font-size: 12px;
          user-select: text;
          -webkit-user-select: text;
        }

        .ax-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 9px;
          margin-top: 20px;
        }

        .ax-action {
          padding: 14px 7px;
          border: 1px solid #4287b2;
          border-radius: 10px;
          background: linear-gradient(135deg,#1765a2,#123d69);
          color: white;
          font-size: 11px;
          font-weight: bold;
        }

        .ax-action.secondary {
          background: #111d29;
          border-color: #3a4b5e;
        }

        .ax-message {
          max-width: 1050px;
          margin: 15px auto;
          color: #82d5ff;
          font-size: 11px;
        }

        .ax-saved {
          margin-top: 15px;
          display: grid;
          gap: 8px;
        }

        .ax-saved-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 11px;
          border: 1px solid #34495c;
          border-radius: 9px;
          background: #0b1420;
          font-size: 11px;
        }

        .ax-saved-item button {
          padding: 7px 12px;
          border: 1px solid #3c8cc0;
          border-radius: 7px;
          background: #123b5a;
          font-size: 10px;
        }

        .ax-footer {
          margin-top: 30px;
          padding: 20px 0;
          border-top: 1px solid #243749;
          color: #71879a;
          font-size: 10px;
          line-height: 1.8;
        }

        @media(max-width:760px) {
          .ax-main { grid-template-columns: 1fr; }
          .ax-app { padding: 12px; }
          .ax-panel { padding: 14px; }
          .ax-showcases { gap: 11px 8px; }
        }

        @media(max-width:360px) {
          .ax-showcase-name { font-size: 8px; }
          .ax-device { font-size: 9px; }
        }
      `}</style>

      <header className="ax-header">
        <div className="ax-brand">
          AERONIX
          <small>G3 DISPLAY CUSTOM STUDIO</small>
        </div>
        <div className="ax-device">NINEBOT G3 MAX</div>
      </header>

      <section className="ax-intro">
        <div className="ax-eyebrow">PERSONALIZE YOUR DISPLAY</div>
        <h1>Make it yours.</h1>
        <p>
          Gestalte dein G3 Display selbst.
          Eigene Farben, Hintergründe, Carbon-Designs
          und persönliche Startbilder.
        </p>
      </section>

      <div className="ax-main">

        {/* DISPLAY PREVIEW */}

        <section className="ax-panel">
          <div className="ax-heading">
            <h2>Original G3 Display</h2>
            <span>LIVE PREVIEW</span>
          </div>

          <div className="ax-display-wrap">
            <div className="ax-housing">
              <div className="ax-screen">

                <div
                  className="ax-screen-bg"
                  style={design.startPreview
                    ? { background: "#000" }
                    : bgStyle}
                />

                <div className="ax-screen-overlay" />

                {design.startPreview ? (
                  <div className="ax-start-preview">
                    {design.startImage ? (
                      <img src={design.startImage} alt="Startbild" />
                    ) : (
                      <div className="ax-start-empty">
                        START
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {design.clock && (
                      <div className="ax-top">
                        <div className="ax-clock">
                          {design.lights && (
                            <span className="ax-light">◉</span>
                          )}
                          <span className={colorText}>
                            {design.clockValue}
                          </span>
                        </div>

                        {design.modes && (
                          <div className="ax-modes">
                            <span className="ax-mode-d">D</span>
                            <span className="ax-mode-s">S</span>
                          </div>
                        )}
                      </div>
                    )}

                    {design.speed && (
                      <div className="ax-speed-area">
                        <div className={`ax-speed ${colorText}`}>
                          {design.speedValue}
                        </div>
                        <div className={`ax-unit ${colorText}`}>
                          km/h
                        </div>
                      </div>
                    )}

                    {design.odo && (
                      <div className="ax-odo">
                        <span>ODO</span>
                        <span>{design.odoValue}km</span>
                      </div>
                    )}

                    {design.range && (
                      <div className="ax-range">
                        <div className="ax-range-left">
                          <span>RANGE</span>
                          {design.battery && (
                            <span>ϟ {design.batteryValue}%</span>
                          )}
                        </div>

                        <div className="ax-range-right">
                          <span className={`ax-range-number ${colorText}`}>
                            {design.rangeValue}
                          </span>
                          <span className="ax-range-unit">km</span>
                        </div>
                      </div>
                    )}

                    {design.logo && (
                      <div className={`ax-logo ${colorText}`}>
                        {design.logo.toUpperCase()}
                      </div>
                    )}
                  </>
                )}
              </div>

              <button
                className="ax-display-button"
                onClick={() => update("startPreview", !design.startPreview)}
                aria-label="Startbild-Vorschau umschalten"
              />
            </div>
          </div>

          <div className="ax-section">
            <div className="ax-section-title">
              Display-Vorschau
            </div>

            <div className="ax-actions">
              <button
                className="ax-action"
                onClick={() => update("startPreview", false)}
              >
                FAHREN
              </button>

              <button
                className="ax-action secondary"
                onClick={() => update("startPreview", true)}
              >
                STARTBILD
              </button>
            </div>
          </div>
        </section>

        {/* CUSTOMIZATION */}

        <section className="ax-panel">
          <div className="ax-heading">
            <h2>Display Customizer</h2>
            <span>DESIGN STUDIO</span>
          </div>

          <div className="ax-section">
            <div className="ax-section-title">
              Display Farben
            </div>

            <div className="ax-showcases">
              {colors.map(item => (
                <button
                  key={item[0]}
                  className={
                    "ax-showcase " +
                    (
                      design.color === item[1] &&
                      design.rainbow === !!item[3]
                        ? "active"
                        : ""
                    )
                  }
                  onClick={() => selectColor(item)}
                >
                  <span
                    className={
                      "ax-color-square " +
                      (item[3] ? "ax-rainbow-square" : "")
                    }
                    style={
                      item[3]
                        ? {}
                        : { background: item[1] }
                    }
                  />
                  <span className="ax-showcase-name">
                    {item[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="ax-section">
            <div className="ax-section-title">
              Eigene Displayfarbe
            </div>

            <div className="ax-custom-color">
              <input
                type="color"
                value={design.color}
                onChange={e => {
                  update("color", e.target.value);
                  update("rainbow", false);
                }}
              />
              <span>
                Eigene Farbe auswählen
              </span>
            </div>
          </div>

          <div className="ax-section">
            <div className="ax-section-title">
              Display Hintergrund
            </div>

            <div className="ax-textures">
              {backgrounds.map(bg => (
                <button
                  key={bg.id}
                  className={
                    "ax-texture " +
                    (design.background === bg.id &&
                    !design.customBackground ? "active" : "")
                  }
                  style={{
                    background: backgroundStyles[bg.id],
                  }}
                  onClick={() => {
                    setDesign(old => ({
                      ...old,
                      background: bg.id,
                      customBackground: "",
                    }));
                  }}
                >
                  <span>{bg.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ax-section">
            <div className="ax-section-title">
              Eigener Hintergrund
            </div>

            <input
              ref={backgroundInput}
              className="ax-hidden-input"
              type="file"
              accept="image/*"
              onChange={e => uploadImage(e, "customBackground")}
            />

            <button
              className="ax-upload"
              onClick={() => backgroundInput.current?.click()}
            >
              <span className="ax-upload-icon">▧</span>
              <span>
                <strong>Bild aus Galerie oder Dateien</strong>
                <small>Eigenes Foto als Display-Hintergrund</small>
              </span>
            </button>

            {design.customBackground && (
              <button
                className="ax-action secondary"
                style={{ width: "100%", marginTop: 8 }}
                onClick={() => update("customBackground", "")}
              >
                Hintergrund entfernen
              </button>
            )}
          </div>

          <div className="ax-section">
            <div className="ax-section-title">
              Eigenes Startbild
            </div>

            <input
              ref={startInput}
              className="ax-hidden-input"
              type="file"
              accept="image/*"
              onChange={e => uploadImage(e, "startImage")}
            />

            <button
              className="ax-upload"
              onClick={() => startInput.current?.click()}
            >
              <span className="ax-upload-icon">▣</span>
              <span>
                <strong>Startbild hochladen</strong>
                <small>
                  Quadratisches Bild wird mittig auf Schwarz angezeigt
                </small>
              </span>
            </button>

            {design.startImage && (
              <button
                className="ax-action secondary"
                style={{ width: "100%", marginTop: 8 }}
                onClick={() => update("startImage", "")}
              >
                Startbild entfernen
              </button>
            )}

            <button
              className="ax-action"
              style={{ width: "100%", marginTop: 10 }}
              onClick={() => update("startPreview", true)}
            >
              STARTBILD ANZEIGEN
            </button>
          </div>
        </section>

      </div>

      {/* MORE SETTINGS */}

      <section
        className="ax-panel"
        style={{
          maxWidth: 1050,
          margin: "16px auto 0",
        }}
      >
        <div className="ax-heading">
          <h2>Weitere Einstellungen</h2>
          <span>PERSONALIZATION</span>
        </div>

        <div className="ax-section-title">
          Display-Elemente
        </div>

        <Toggle label="Uhrzeit" field="clock" />
        <Toggle label="Lichtsymbol" field="lights" />
        <Toggle label="D / S Fahrmodi" field="modes" />
        <Toggle label="Geschwindigkeit" field="speed" />
        <Toggle label="ODO Kilometer" field="odo" />
        <Toggle label="Reichweite" field="range" />
        <Toggle label="Akkuanzeige" field="battery" />

        <div className="ax-section">
          <div className="ax-section-title">
            Eigene Anzeigewerte
          </div>

          <label>
            Uhrzeit
            <input
              className="ax-field"
              value={design.clockValue}
              onChange={e => update("clockValue", e.target.value)}
            />
          </label>

          <label>
            Geschwindigkeit
            <input
              className="ax-field"
              value={design.speedValue}
              onChange={e => update("speedValue", e.target.value)}
            />
          </label>

          <label>
            ODO Kilometer
            <input
              className="ax-field"
              value={design.odoValue}
              onChange={e => update("odoValue", e.target.value)}
            />
          </label>

          <label>
            Reichweite
            <input
              className="ax-field"
              value={design.rangeValue}
              onChange={e => update("rangeValue", e.target.value)}
            />
          </label>

          <label>
            Akku Prozent
            <input
              className="ax-field"
              value={design.batteryValue}
              onChange={e => update("batteryValue", e.target.value)}
            />
          </label>

          <label>
            Display Logo
            <input
              className="ax-field"
              value={design.logo}
              onChange={e => update("logo", e.target.value)}
            />
          </label>
        </div>

        <div className="ax-section">
          <div className="ax-section-title">
            Design verwalten
          </div>

          <div className="ax-actions">
            <button className="ax-action" onClick={saveDesign}>
              DESIGN SPEICHERN
            </button>

            <button className="ax-action secondary" onClick={exportDesign}>
              DATEI EXPORTIEREN
            </button>
          </div>

          <input
            ref={importInput}
            className="ax-hidden-input"
            type="file"
            accept=".json,.aeronix"
            onChange={importDesign}
          />

          <button
            className="ax-action secondary"
            style={{ width: "100%", marginTop: 9 }}
            onClick={() => importInput.current?.click()}
          >
            DESIGNDATEI IMPORTIEREN
          </button>

          {saved.length > 0 && (
            <div className="ax-saved">
              <div className="ax-section-title">
                Gespeicherte Designs
              </div>

              {saved.map(item => (
                <div className="ax-saved-item" key={item.id}>
                  <span>{item.name}</span>
                  <button onClick={() => loadDesign(item)}>
                    LADEN
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {notice && (
        <div className="ax-message">
          {notice}
        </div>
      )}

      <footer className="ax-footer">
        AERONIX · G3 DISPLAY CUSTOM STUDIO
        <br />
        Design preview and profile creator.
        <br />
        Exportierte JSON-Dateien sind Designprofile,
        keine originale Ninebot-BLE-Firmware.
      </footer>
    </main>
  );
}
