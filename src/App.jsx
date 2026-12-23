
import React, { useEffect, useState } from "react";
import "./styles.css";

const scooters = [
  { id: "zt3", name: "ZT3 PRO", full: "Ninebot ZT3 Pro", type: "ALL TERRAIN", color: "#39aaff", battery: 84, temp: 38 },
  { id: "g3", name: "G3 MAX", full: "Ninebot G3 Max", type: "PERFORMANCE", color: "#a58bff", battery: 91, temp: 32 }
];

function App() {
  const [page, setPage] = useState("home");
  const [scooter, setScooter] = useState(scooters[0]);
  const [tab, setTab] = useState("overview");
  const [fw, setFw] = useState(25);
  const [amps, setAmps] = useState(30);
  const [progress, setProgress] = useState(0);
  const [flashing, setFlashing] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!flashing) return;
    const timer = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(timer);
          setFlashing(false);
          setFinished(true);
          return 100;
        }
        return Math.min(100, p + 1);
      });
    }, 90);
    return () => clearInterval(timer);
  }, [flashing]);

  function openScooter(item) {
    setScooter(item);
    setPage("dashboard");
    setTab("overview");
  }

  function startDemo() {
    setProgress(0);
    setFinished(false);
    setFlashing(true);
  }

  function cancelDemo() {
    setFlashing(false);
    setProgress(0);
    setFinished(false);
  }

  return (
    <div className="aeronix">
      <div className="background-glow glow-a" />
      <div className="background-glow glow-b" />

      <header className="navbar">
        <button className="logo" onClick={() => setPage("home")}>
          <span className="logo-mark">A</span>
          <span className="logo-copy">
            <b>AERONIX</b>
            <small>INTELLIGENT CONTROL</small>
          </span>
        </button>
        <div className="nav-right">
          <span className="online"><i /> SYSTEM ONLINE</span>
          <span className="version">V2.0</span>
        </div>
      </header>

      {page === "home" && (
        <main className="main">
          <section className="welcome">
            <div className="overline"><span /> THE NEXT LEVEL OF CONTROL</div>
            <h1>CONTROL<br /><em>YOUR RIDE.</em></h1>
            <p className="welcome-text">
              Your personal electric mobility command center.
              Choose your vehicle to enter the experience.
            </p>
            <div className="welcome-bottom">
              <span>01 — SELECT YOUR VEHICLE</span>
              <span>SCROLL TO EXPLORE ↓</span>
            </div>
          </section>

          <section className="garage">
            <div className="section-top">
              <div>
                <span className="section-kicker">YOUR GARAGE</span>
                <h2>Select vehicle</h2>
              </div>
              <span className="count">02 / VEHICLES</span>
            </div>

            <div className="vehicle-grid">
              {scooters.map((item, index) => (
                <button
                  className={`vehicle-card ${item.id}`}
                  key={item.id}
                  onClick={() => openScooter(item)}
                  style={{ "--accent": item.color }}
                >
                  <div className="vehicle-top">
                    <span className="vehicle-index">0{index + 1}</span>
                    <span className="vehicle-type">{item.type}</span>
                    <span className="vehicle-open">↗</span>
                  </div>
                  <div className={`vehicle-graphic ${item.id}-graphic`}>
                    <div className="graphic-orbit orbit-one" />
                    <div className="graphic-orbit orbit-two" />
                    <div className="graphic-core">A</div>
                    <div className="graphic-line" />
                    <span className="graphic-label">AERONIX</span>
                  </div>
                  <div className="vehicle-bottom">
                    <div>
                      <span className="vehicle-manufacturer">NINEBOT / SEGWAY</span>
                      <h3>{item.name}</h3>
                      <p>{item.full}</p>
                    </div>
                    <span className="vehicle-arrow">→</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="home-strip">
            <div><span className="strip-icon">◈</span><b>CONTROL</b><small>PERSONAL DASHBOARD</small></div>
            <div><span className="strip-icon">⌁</span><b>SIMULATION</b><small>INTERACTIVE LAB</small></div>
            <div><span className="strip-icon">✳</span><b>EXPERIENCE</b><small>AERONIX INTERFACE</small></div>
          </section>
        </main>
      )}

      {page === "dashboard" && (
        <main className="main dashboard">
          <button className="back" onClick={() => setPage("home")}>← BACK TO GARAGE</button>

          <section className="dash-heading">
            <div>
              <span className="section-kicker">VEHICLE / {scooter.id.toUpperCase()}</span>
              <h1>{scooter.name}<span className="heading-dot">.</span></h1>
              <p>{scooter.full} · {scooter.type}</p>
            </div>
            <div className="demo-status"><i /> DEMO ENVIRONMENT</div>
          </section>

          <nav className="tabs">
            {[
              ["overview", "OVERVIEW"],
              ["lab", "PERFORMANCE LAB"],
              ["flash", "FLASH DEMO"]
            ].map(([id, label]) => (
              <button key={id} className={tab === id ? "tab active" : "tab"} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </nav>

          {tab === "overview" && (
            <>
              <section className="overview-hero">
                <div className="overview-copy">
                  <span className="section-kicker">AERONIX / LIVE INTERFACE</span>
                  <h2>Everything<br />under control.</h2>
                  <p>Explore your virtual vehicle dashboard and interactive simulation tools.</p>
                  <button className="action-button" onClick={() => setTab("lab")}>
                    OPEN PERFORMANCE LAB <span>↗</span>
                  </button>
                </div>
                <div className={`hero-emblem ${scooter.id}`}>
                  <div className="emblem-ring ring-outer" />
                  <div className="emblem-ring ring-inner" />
                  <div className="emblem-letter">A</div>
                  <span className="emblem-caption">{scooter.name}</span>
                </div>
              </section>

              <div className="metrics">
                <Metric label="SPEED" value="25" unit="KM/H" symbol="↗" />
                <Metric label="BATTERY" value={scooter.battery} unit="%" symbol="▰" />
                <Metric label="MOTOR TEMP" value={scooter.temp} unit="°C" symbol="⌁" />
                <Metric label="SYSTEM" value="READY" unit="DEMO" symbol="◈" />
              </div>
              <p className="disclaimer">All displayed vehicle values are simulated and are not read from a real scooter.</p>
            </>
          )}

          {tab === "lab" && (
            <section className="lab-grid">
              <div className="surface lab-controls">
                <div className="surface-heading">
                  <div><span className="section-kicker">INTERACTIVE ENVIRONMENT</span><h2>Performance Lab</h2></div>
                  <span className="tag">SIMULATION</span>
                </div>

                <div className="slider-block">
                  <div className="slider-heading">
                    <div><b>Field Weakening</b><small>Visual demonstration control</small></div>
                    <strong>{fw}<small>%</small></strong>
                  </div>
                  <input type="range" min="0" max="100" value={fw} onChange={e => setFw(+e.target.value)} style={{ "--fill": `${fw}%` }} />
                  <div className="scale"><span>0%</span><span>50%</span><span>100%</span></div>
                </div>

                <div className="slider-block">
                  <div className="slider-heading">
                    <div><b>Current display</b><small>Simulated value only</small></div>
                    <strong>{amps}<small>A</small></strong>
                  </div>
                  <input className="purple-slider" type="range" min="0" max="40" value={amps} onChange={e => setAmps(+e.target.value)} style={{ "--fill": `${amps / 40 * 100}%` }} />
                  <div className="scale"><span>0 A</span><span>20 A</span><span>40 A</span></div>
                </div>

                <div className="readout">
                  <div><small>FW SIMULATION</small><b>{fw}%</b></div>
                  <div><small>CURRENT DISPLAY</small><b>{amps} A</b></div>
                  <div><small>MODE</small><b>VIRTUAL</b></div>
                </div>
                <button className="reset-button" onClick={() => { setFw(25); setAmps(30); }}>↺ RESET DEMO VALUES</button>
              </div>

              <aside className="surface lab-aside">
                <div className="aside-symbol">◈</div>
                <span className="section-kicker">SYSTEM STATUS</span>
                <h3>Simulation ready.</h3>
                <p>Move the sliders to explore how the interface responds to different demo values.</p>
                <div className="aside-line"><i /> No vehicle connection</div>
                <div className="aside-line"><i /> No controller changes</div>
              </aside>
            </section>
          )}

          {tab === "flash" && (
            <section className="surface flash-screen">
              <div className="flash-intro">
                <div className="flash-icon">⚡</div>
                <span className="section-kicker">AERONIX / VIRTUAL ENGINE</span>
                <h2>Flash simulation</h2>
                <p>A visual-only demo of a progress sequence. No firmware is accessed or changed.</p>
                <span className="tag">SIMULATION ONLY</span>
              </div>
              <div className="flash-console">
                <div className="console-top"><span>PROCESS MONITOR</span><b>{progress}%</b></div>
                <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
                <div className="console-log">
                  <Log done={true} text="Demo environment initialized" />
                  <Log done={progress >= 15} text="Virtual sequence started" />
                  <Log done={progress >= 40} text="Simulated data processing" />
                  <Log done={progress >= 70} text="Final demo stage" />
                  <Log done={finished} text="Simulation completed" />
                </div>
                {finished && <div className="success">✓ Demo completed. No scooter was modified.</div>}
                {flashing
                  ? <button className="cancel-button" onClick={cancelDemo}>CANCEL DEMO</button>
                  : <button className="action-button wide" onClick={startDemo}>{finished ? "RUN AGAIN" : "START DEMO"} <span>→</span></button>
                }
              </div>
            </section>
          )}
        </main>
      )}

      <footer className="footer">
        <span>AERONIX © 2026</span>
        <span>DESIGNED FOR THE NEXT RIDE</span>
        <span>V2.0.0 / DEMO</span>
      </footer>
    </div>
  );
}

function Metric({ label, value, unit, symbol }) {
  return (
    <div className="metric">
      <div className="metric-top"><span>{label}</span><b>{symbol}</b></div>
      <div className="metric-value">{value}<small>{unit}</small></div>
      <div className="metric-bottom"><i /> SIMULATED DATA</div>
    </div>
  );
}

function Log({ done, text }) {
  return <div className={done ? "log-row done" : "log-row"}><i />{text}</div>;
}

export default App;
