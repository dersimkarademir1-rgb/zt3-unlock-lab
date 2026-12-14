import React, { useEffect, useState } from "react";
import { ArrowRight, ShieldCheck, Zap } from "lucide-react";
import "./aeronix-splash.css";

function Snowfall() {
  const flakes = Array.from({ length: 42 }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    delay: `${-((i * 13) % 18)}s`,
    duration: `${12 + ((i * 7) % 13)}s`,
    size: `${2 + ((i * 11) % 4)}px`,
    drift: `${-35 + ((i * 19) % 70)}px`,
  }));

  return (
    <div className="aeronix-snow" aria-hidden="true">
      {flakes.map((flake, i) => (
        <i
          key={i}
          style={{
            "--flake-left": flake.left,
            "--flake-delay": flake.delay,
            "--flake-duration": flake.duration,
            "--flake-size": flake.size,
            "--flake-drift": flake.drift,
          }}
        />
      ))}
    </div>
  );
}

export default function AeronixSplash({ onEnter }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Enter" && !leaving) enter();
    };
    function enter() {
      setLeaving(true);
      window.setTimeout(onEnter, 520);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [leaving, onEnter]);

  function handleEnter() {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onEnter, 520);
  }

  return (
    <main className={`aeronix-splash ${leaving ? "is-leaving" : ""}`}>
      <Snowfall />
      <div className="aeronix-vignette" />
      <header className="aeronix-topline">
        <a className="aeronix-wordmark" href="#" aria-label="Aeronix home">
          <span className="aeronix-logo"><Zap size={17} fill="currentColor" /></span>
          <span>AERO<span>NIX</span></span>
        </a>
        <span className="aeronix-edition">ZT3 PRO · COMMUNITY PROJECT</span>
      </header>

      <section className="aeronix-hero">
        <div className="aeronix-copy">
          <div className="aeronix-kicker"><span /> THE NEXT RIDE STARTS HERE</div>
          <h1>CONTROL.<br /><em>CLARITY.</em><br />AERONIX.</h1>
          <p className="aeronix-description">
            Your Ninebot ZT3 Pro companion for compatibility information,
            diagnostics and connected-device status.
          </p>
          <button className="aeronix-enter" onClick={handleEnter} disabled={leaving}>
            <span>ENTER AERONIX</span>
            <ArrowRight size={18} />
          </button>
          <div className="aeronix-footnote">
            <ShieldCheck size={15} />
            <span>Informational tools · Use responsibly and follow local regulations</span>
          </div>
        </div>

        <div className="aeronix-product" aria-label="Ninebot ZT3 Pro image area">
          <div className="aeronix-product-glow" />
          <div className="aeronix-image-frame">
            <img
              src={`${import.meta.env.BASE_URL}images/zt3-hero.jpg`}
              alt="Ninebot ZT3 Pro electric scooter, side view"
              onError={(event) => {
                event.currentTarget.style.display = "none";
                event.currentTarget.parentElement.classList.add("image-missing");
              }}
            />
            <div className="aeronix-image-fallback">
              <div className="fallback-scooter">
                <span className="fallback-deck" />
                <span className="fallback-front" />
                <span className="fallback-rear" />
                <span className="fallback-wheel one" />
                <span className="fallback-wheel two" />
              </div>
              <small>ADD YOUR ZT3 PRO SIDE PHOTO</small>
            </div>
          </div>
          <div className="aeronix-product-caption">
            <span>01 / DEVICE</span>
            <b>NINEBOT ZT3 PRO</b>
            <span>CONNECTED EXPERIENCE</span>
          </div>
        </div>
      </section>

      <footer className="aeronix-bottom">
        <span>© {new Date().getFullYear()} AERONIX</span>
        <span className="aeronix-bottom-center">BUILT FOR RIDERS WHO VALUE CLARITY</span>
        <span>V 1.0</span>
      </footer>
    </main>
  );
}
