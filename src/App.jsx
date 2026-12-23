import React, { useEffect, useState } from "react";
import "./styles.css";

const vehicles = [
  {
    id: "zt3",
    name: "Ninebot ZT3 Pro",
    subtitle: "ALL TERRAIN ELECTRIC",
    speed: "25",
    battery: "72",
    temp: "34",
    color: "#38a9ff",
    type: "ZT3",
  },
  {
    id: "g3",
    name: "Ninebot G3 Max",
    subtitle: "PERFORMANCE ELECTRIC",
    speed: "25",
    battery: "86",
    temp: "31",
    color: "#a78bfa",
    type: "G3",
  },
];

function ScooterArt({ type }) {
  return (
    <div className={`scooter-art ${type.toLowerCase()}-art`}>
      <div className="scooter-glow" />
      <div className="scooter-deck" />
      <div className="scooter-stem" />
      <div className="scooter-handle" />
      <div className="scooter-front-light" />
      <div className="scooter-wheel wheel-back">
        <span />
      </div>
      <div className="scooter-wheel wheel-front">
        <span />
      </div>
      <div className="scooter-detail" />
      <div className="scooter-label">{type}</div>
    </div>
  );
}

function App() {
  const [page, setPage] = useState("home");
  const [vehicle, setVehicle] = useState(vehicles[0]);
  const [fieldWeakening, setFieldWeakening] = useState(25);
  const [current, setCurrent] = useState(30);
  const [demoMode, setDemoMode] = useState(true);
  const [flashRunning, setFlashRunning] = useState(false);
  const [flashProgress, setFlashProgress] = useState(0);
  const [flashDone, setFlashDone] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (!flashRunning) return;

    const timer = setInterval(() => {
      setFlashProgress((old) => {
        if (old >= 100) {
          clearInterval(timer);
          setFlashRunning(false);
          setFlashDone(true);
          return 100;
        }
        return Math.min(old + 2, 100);
      });
    }, 140);

    return () => clearInterval(timer);
  }, [flashRunning]);

  const startFlashDemo = () => {
    setFlashProgress(0);
    setFlashDone(false);
    setFlashRunning(true);
  };

  const cancelFlashDemo = () => {
    setFlashRunning(false);
    setFlashProgress(0);
    setFlashDone(false);
  };

  const openVehicle = (item) => {
    setVehicle(item);
    setPage("dashboard");
    setActiveTab("overview");
  };

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <button className="brand" onClick={() => setPage("home")}>
          <span className="brand-symbol">A</span>
          <span>
            <strong>AERONIX</strong>
            <small>CONTROL CENTER</small>
          </span>
        </button>

        <div className="topbar-right">
          <span className="demo-indicator">
            <i />
            DEMO SYSTEM
          </span>
          <button className="icon-button" onClick={() => setPage("settings")}>
            ⚙
          </button>
        </div>
      </header>

      {page === "home" && (
        <main className="home-page">
          <section className="hero">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              NEXT GENERATION CONTROL
            </div>

            <h1>
              YOUR RIDE.
              <br />
              <span>YOUR CONTROL.</span>
            </h1>

            <p className="hero-description">
              Willkommen bei AERONIX. Wähle dein Fahrzeug und öffne dein
              persönliches Control Center.
            </p>

            <div className="hero-status">
              <span><i /> SYSTEM ONLINE</span>
              <span>VERSION 2.0 DEMO</span>
            </div>
          </section>

          <section className="vehicle-section">
            <div className="section-heading">
              <div>
                <div className="eyebrow">YOUR GARAGE</div>
                <h2>Fahrzeug auswählen</h2>
              </div>
              <span className="vehicle-count">02 VEHICLES</span>
            </div>

            <div className="vehicle-grid">
              {vehicles.map((item) => (
                <button
                  className="vehicle-card"
                  key={item.id}
                  onClick={() => openVehicle(item)}
                  style={{ "--vehicle-color": item.color }}
                >
                  <div className="vehicle-card-top">
                    <span className="vehicle-tag">AERONIX EDITION</span>
                    <span className="vehicle-arrow">↗</span>
                  </div>

                  <ScooterArt type={item.type} />

                  <div className="vehicle-info">
                    <span className="vehicle-subtitle">{item.subtitle}</span>
                    <h3>{item.name}</h3>
                    <div className="vehicle-card-bottom">
                      <span>CONTROL CENTER ÖFFNEN</span>
                      <span>→</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="home-bottom">
            <div className="mini-stat">
              <span className="mini-stat-icon">◈</span>
              <div><strong>DEMO</strong><small>SIMULATION MODE</small></div>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-icon">⌁</span>
              <div><strong>READY</strong><small>INTERFACE STATUS</small></div>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-icon">✳</span>
              <div><strong>2.0</strong><small>AERONIX VERSION</small></div>
            </div>
          </section>
        </main>
      )}

      {page === "dashboard" && (
        <main className="dashboard-page">
          <button className="back-button" onClick={() => setPage("home")}>
            ← ZURÜCK ZUR GARAGE
          </button>

          <section className="dashboard-heading">
            <div>
              <div className="eyebrow">VEHICLE CONTROL CENTER</div>
              <h1>{vehicle.name}</h1>
              <p>Alle Anzeigen laufen im sicheren Demo-Modus.</p>
            </div>
            <span className="connected-pill"><i /> DEMO VERBUNDEN</span>
          </section>

          <nav className="dashboard-tabs">
            {[
              ["overview", "Übersicht"],
              ["performance", "Performance Lab"],
              ["flash", "Flash Demo"],
            ].map(([id, label]) => (
              <button
                key={id}
                className={activeTab === id ? "tab active" : "tab"}
                onClick={() => setActiveTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>

          {activeTab === "overview" && (
            <>
              <section className="dashboard-vehicle-panel">
                <div className="dashboard-vehicle-copy">
                  <span className="vehicle-tag">LIVE SIMULATION</span>
                  <h2>Dein Fahrzeug.</h2>
                  <p>
                    Eine visuelle Vorschau deiner Fahrzeugdaten. Die Werte
                    sind simuliert und werden nicht vom Scooter ausgelesen.
                  </p>
                  <button
                    className="primary-button"
                    onClick={() => setActiveTab("performance")}
                  >
                    PERFORMANCE LAB <span>→</span>
                  </button>
                </div>
                <ScooterArt type={vehicle.type} />
              </section>

              <div className="stats-grid">
                <StatCard label="GESCHWINDIGKEIT" value="25" unit="km/h" icon="↗" />
                <StatCard label="AKKUSTAND" value={vehicle.battery} unit="%" icon="▰" />
                <StatCard label="MOTOR TEMPERATUR" value={vehicle.temp} unit="°C" icon="⌁" />
                <StatCard label="SYSTEM STATUS" value="READY" unit="" icon="◈" />
              </div>
            </>
          )}

          {activeTab === "performance" && (
            <section className="lab-layout">
              <div className="panel lab-main">
                <div className="panel-heading">
                  <div>
                    <div className="eyebrow">INTERACTIVE SIMULATION</div>
                    <h2>Performance Lab</h2>
                  </div>
                  <span className="demo-pill">DEMO ONLY</span>
                </div>

                <div className="control-block">
                  <div className="control-title">
                    <div>
                      <span className="control-name">Field Weakening</span>
                      <span className="control-description">
                        Visueller Simulationsregler
                      </span>
                    </div>
                    <strong className="control-value">{fieldWeakening}%</strong>
                  </div>

                  <input
                    className="range-input blue-range"
                    type="range"
                    min="0"
                    max="100"
                    value={fieldWeakening}
                    onChange={(e) => setFieldWeakening(Number(e.target.value))}
                    style={{ "--range-progress": `${fieldWeakening}%` }}
                  />

                  <div className="range-labels">
                    <span>0%</span><span>50%</span><span>100%</span>
                  </div>
                  <div className="simulation-note">
                    Dieser Regler verändert nur die Demo-Anzeige.
                  </div>
                </div>

                <div className="control-block">
                  <div className="control-title">
                    <div>
                      <span className="control-name">Simulierter Stromwert</span>
                      <span className="control-description">
                        Anzeige in Ampere
                      </span>
                    </div>
                    <strong className="control-value purple-value">{current} A</strong>
                  </div>

                  <input
                    className="range-input purple-range"
                    type="range"
                    min="0"
                    max="40"
                    value={current}
                    onChange={(e) => setCurrent(Number(e.target.value))}
                    style={{ "--range-progress": `${(current / 40) * 100}%` }}
                  />

                  <div className="range-labels">
                    <span>0 A</span><span>20 A</span><span>40 A</span>
                  </div>
                </div>

                <div className="demo-readout">
                  <div><span>FIELD WEAKENING</span><strong>{fieldWeakening}%</strong></div>
                  <div><span>SIMULIERTER STROM</span><strong>{current} A</strong></div>
                  <div><span>MODUS</span><strong>VIRTUELL</strong></div>
                </div>
              </div>

              <aside className="panel lab-side">
                <div className="eyebrow">SIMULATION STATUS</div>
                <div className="status-orb"><span>◈</span></div>
                <h3>Alles bereit.</h3>
                <p>Du kannst die Regler bewegen und die simulierten Anzeigen beobachten.</p>
                <div className="side-status"><i /> Keine Verbindung zum Controller</div>
                <button
                  className="secondary-button"
                  onClick={() => {
                    setFieldWeakening(25);
                    setCurrent(30);
                  }}
                >
                  ↺ Werte zurücksetzen
                </button>
              </aside>
            </section>
          )}

          {activeTab === "flash" && (
            <section className="panel flash-panel">
              <div className="flash-visual">
                <div className="flash-ring"><span>⚡</span></div>
                <span className="eyebrow">AERONIX DEMO ENGINE</span>
                <h2>Flash Simulation</h2>
                <p>
                  Erlebe einen vollständig simulierten Ablauf mit Animation
                  und Fortschrittsanzeige.
                </p>
                <span className="demo-pill">KEIN ECHTES FLASHEN</span>
              </div>

              <div className="flash-process">
                <div className="flash-process-heading">
                  <strong>SIMULIERTER VORGANG</strong>
                  <span>{flashProgress}%</span>
                </div>

                <div className="progress-track">
                  <div
                    className={flashRunning ? "progress-fill running" : "progress-fill"}
                    style={{ width: `${flashProgress}%` }}
                  />
                </div>

                <div className="flash-log">
                  <div className={flashProgress >= 0 ? "log-line complete" : "log-line"}>
                    <i /> Demo-System vorbereitet
                  </div>
                  <div className={flashProgress >= 20 ? "log-line complete" : "log-line"}>
                    <i /> Simulation gestartet
                  </div>
                  <div className={flashProgress >= 50 ? "log-line complete" : "log-line"}>
                    <i /> Virtuelle Daten werden verarbeitet
                  </div>
                  <div className={flashProgress >= 80 ? "log-line complete" : "log-line"}>
                    <i /> Demo-Abschluss wird vorbereitet
                  </div>
                  <div className={flashDone ? "log-line complete" : "log-line"}>
                    <i /> Simulation abgeschlossen
                  </div>
                </div>

                {flashDone && (
                  <div className="success-message">
                    ✓ Demo erfolgreich abgeschlossen. Es wurde nichts auf ein
                    Fahrzeug geschrieben.
                  </div>
                )}

                {flashRunning ? (
                  <button className="danger-button" onClick={cancelFlashDemo}>
                    Vorgang abbrechen
                  </button>
                ) : (
                  <button className="primary-button full-button" onClick={startFlashDemo}>
                    {flashDone ? "DEMO ERNEUT STARTEN" : "FLASH DEMO STARTEN"}
                    <span>→</span>
                  </button>
                )}
              </div>
            </section>
          )}
        </main>
      )}

      {page === "settings" && (
        <main className="settings-page panel">
          <button className="back-button" onClick={() => setPage("home")}>← ZURÜCK</button>
          <div className="eyebrow">PREFERENCES</div>
          <h1>Einstellungen</h1>
          <div className="setting-row">
            <div><strong>Demo Mode</strong><small>Alle Fahrzeugwerte sind simuliert.</small></div>
            <button
              className={demoMode ? "toggle on" : "toggle"}
              onClick={() => setDemoMode(!demoMode)}
              aria-label="Demo Mode umschalten"
            ><span /></button>
          </div>
          <div className="setting-row">
            <div><strong>AERONIX Version</strong><small>Control Center Interface</small></div>
            <span className="setting-value">2.0.0</span>
          </div>
          <div className="setting-row">
            <div><strong>System</strong><small>Lokale Demo-Oberfläche</small></div>
            <span className="setting-value">ONLINE</span>
          </div>
        </main>
      )}

      <footer className="footer">
        <span>© 2026 AERONIX</span>
        <span>BUILT FOR THE RIDE <b>✳</b></span>
        <span>DEMO INTERFACE</span>
      </footer>
    </div>
  );
}

function StatCard({ label, value, unit, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-number">{value}<small>{unit}</small></div>
      <div className="stat-bottom"><i /> SIMULIERTER WERT</div>
    </div>
  );
}

export default App;
