import React, { useState } from "react";
import "./aeronix-splash.css";

const flakes = Array.from({ length: 34 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${-((i * 7) % 18)}s`,
  duration: `${12 + ((i * 5) % 13)}s`,
  size: `${3 + (i % 5)}px`,
  opacity: 0.25 + ((i % 5) * 0.12),
}));

export default function AeronixSplash({ onEnter }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <main className="aeronix-splash">
      <div className="aeronix-snow" aria-hidden="true">
        {flakes.map((flake, index) => (
          <span
            className="aeronix-flake"
            key={index}
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
            }}
          />
        ))}
      </div>

      <div className="aeronix-glow" aria-hidden="true" />
      <header className="aeronix-topbar">
        <div className="aeronix-brand"><span className="aeronix-brand-mark">A</span> AERONIX</div>
        <span className="aeronix-edition">ZT3 SERIES · CONTROL CENTER</span>
      </header>

      <section className="aeronix-hero">
        <div className="aeronix-copy">
          <p className="aeronix-eyebrow"><span /> THE NEXT RIDE STARTS HERE</p>
          <h1>RIDE<br /><span>BEYOND.</span></h1>
          <p className="aeronix-description">
            Willkommen bei AERONIX. Dein zentraler Bereich für Informationen,
            Fahrzeugstatus und unterstützte Funktionen.
          </p>
          <button className="aeronix-enter" onClick={onEnter} type="button">
            ENTER AERONIX <span aria-hidden="true">→</span>
          </button>
          <p className="aeronix-footnote">PLEASE READ THE SAFETY NOTICE BEFORE CONTINUING</p>
        </div>

        <div className="aeronix-scooter-stage">
          {!imageFailed ? (
            <img
              className="aeronix-scooter-photo"
              src={`${import.meta.env.BASE_URL}images/zt3-hero.jpg`}
              alt="Ninebot ZT3 Pro in side view"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="aeronix-scooter-fallback" aria-label="Stylisierte Seitenansicht eines E-Scooters">
              <svg viewBox="0 0 760 330" role="img" aria-hidden="true">
                <defs>
                  <linearGradient id="deck" x1="0" x2="1">
                    <stop offset="0" stopColor="#59616b" />
                    <stop offset="0.5" stopColor="#d5dbe2" />
                    <stop offset="1" stopColor="#535b65" />
                  </linearGradient>
                </defs>
                <ellipse cx="390" cy="285" rx="310" ry="17" fill="#9ab7d0" opacity=".12" />
                <circle cx="185" cy="245" r="63" fill="#080b10" stroke="#64717f" strokeWidth="9" />
                <circle cx="185" cy="245" r="27" fill="#18212b" stroke="#aab5c0" strokeWidth="5" />
                <circle cx="585" cy="245" r="63" fill="#080b10" stroke="#64717f" strokeWidth="9" />
                <circle cx="585" cy="245" r="27" fill="#18212b" stroke="#aab5c0" strokeWidth="5" />
                <path d="M185 238 L260 231 L330 235 L530 235 Q550 235 565 246 L585 246" fill="none" stroke="url(#deck)" strokeWidth="23" strokeLinecap="round" />
                <path d="M260 229 L303 83 L324 78 L350 87 L310 233" fill="none" stroke="#8794a2" strokeWidth="17" strokeLinecap="round" />
                <path d="M292 79 L359 75 L371 83 L365 96 L303 96" fill="#aeb9c4" />
                <path d="M350 86 L385 75 L404 81 L395 96 L365 98" fill="#596571" />
                <path d="M545 228 L523 245" stroke="#c6d0d9" strokeWidth="9" strokeLinecap="round" />
                <path d="M515 234 L530 245" stroke="#eaf4ff" strokeWidth="5" strokeLinecap="round" />
                <path d="M140 183 L161 183" stroke="#9bdcff" strokeWidth="8" strokeLinecap="round" />
                <path d="M570 183 L595 183" stroke="#ff5366" strokeWidth="8" strokeLinecap="round" />
              </svg>
              <span>ZT3 PRO · SIDE PROFILE</span>
            </div>
          )}
          <div className="aeronix-stage-label">NINEBOT ZT3 PRO <span>•</span> SERIES</div>
        </div>
      </section>

      <footer className="aeronix-footer">
        <span> AERONIX © 2026</span>
        <span>BUILT FOR THE RIDE</span>
      </footer>
    </main>
  );
}
