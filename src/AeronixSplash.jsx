
import React, { useEffect, useState } from "react";
import "./aeronix-splash.css";

const scooters = [
  {
    name: "ZT3 PRO",
    subtitle: "ALL-TERRAIN PERFORMANCE",
    image:
      "https://shop.segway.com/cdn/shop/files/segway-zt3-pro-transparent-side.png?v=1794983641&width=1080",
    number: "01",
  },
  {
    name: "MAX G3",
    subtitle: "URBAN PERFORMANCE",
    image:
      "https://shop.segway.com/cdn/shop/files/segway-max-g3-transparent-side.png?v=1794983640&width=1080",
    number: "02",
  },
];

export default function AeronixSplash({ onEnter }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(null);

  const active = scooters[activeIndex];

  const changeSlide = (direction) => {
    setActiveIndex((current) =>
      (current + direction + scooters.length) % scooters.length
    );
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % scooters.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, []);

  const handleTouchStart = (event) => {
    setTouchStart(event.touches[0].clientX);
  };

  const handleTouchEnd = (event) => {
    if (touchStart === null) return;

    const difference = touchStart - event.changedTouches[0].clientX;

    if (Math.abs(difference) > 45) {
      changeSlide(difference > 0 ? 1 : -1);
    }

    setTouchStart(null);
  };

  return (
    <main className="aeronix-splash">
      <header className="aeronix-topbar">
        <div className="aeronix-brand">
          <span className="aeronix-brand-mark">A</span>
          <span>AERONIX</span>
        </div>
        <span className="aeronix-edition">CONTROL CENTER / 2026</span>
      </header>

      <section
        className="aeronix-hero"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="aeronix-intro">
          <span className="aeronix-eyebrow">
            ELECTRIC MOBILITY REDEFINED
          </span>
          <h1>
            RIDE
            <br />
            <span>BEYOND.</span>
          </h1>
          <p>
            Your machine. Your settings.
            <br />
            Your control.
          </p>
        </div>

        <div className="aeronix-vehicle">
          <div className="aeronix-image-glow" />

          <img
            key={active.image}
            className="aeronix-scooter-image"
            src={active.image}
            alt={`Segway ${active.name} side view`}
            draggable="false"
          />

          <div className="aeronix-vehicle-label">
            <span>SEGWAY / {active.number}</span>
            <h2>{active.name}</h2>
            <p>{active.subtitle}</p>
          </div>

          <button
            className="aeronix-arrow aeronix-arrow-left"
            onClick={() => changeSlide(-1)}
            aria-label="Previous scooter"
          >
            ‹
          </button>

          <button
            className="aeronix-arrow aeronix-arrow-right"
            onClick={() => changeSlide(1)}
            aria-label="Next scooter"
          >
            ›
          </button>

          <div className="aeronix-slider-dots">
            {scooters.map((scooter, index) => (
              <button
                key={scooter.number}
                className={index === activeIndex ? "active" : ""}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show ${scooter.name}`}
              />
            ))}
          </div>
        </div>
      </section>

      <footer className="aeronix-bottom">
        <span>01 — 02 / SWIPE TO EXPLORE</span>
        <button className="aeronix-enter" onClick={onEnter}>
          ENTER AERONIX <span>→</span>
        </button>
        <span>ENGINEERED FOR RIDERS</span>
      </footer>
    </main>
  );
}
