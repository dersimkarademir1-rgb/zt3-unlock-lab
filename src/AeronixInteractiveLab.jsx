import React, { useEffect, useState } from "react";
import {
  Activity, Battery, Bluetooth, ChevronLeft, ChevronDown,
  Gauge, Zap, Cpu, Gamepad2, RotateCcw, ShieldCheck,
  Settings2, Play, Thermometer, Radio
} from "lucide-react";
import "./aeronix-flow.css";

function Scooter({ moving = false }) {
  return (
    <svg className={"drawn-scooter " + (moving ? "scooter-moving" : "")}
      viewBox="0 0 620 260" role="img" aria-label="AERONIX scooter">
      <defs>
        <linearGradient id="deck" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f4f8fc"/>
          <stop offset=".5" stopColor="#9eafbf"/>
          <stop offset="1" stopColor="#354656"/>
        </linearGradient>
        <linearGradient id="stem" x1="0" x2="1">
          <stop stopColor="#dce5ed"/>
          <stop offset=".5" stopColor="#687d90"/>
          <stop offset="1" stopColor="#202d3a"/>
        </linearGradient>
      </defs>

      {/* wheels */}
      <g className="scooter-wheel wheel-back">
        <circle cx="470" cy="205" r="43" fill="#101820" stroke="#718496" strokeWidth="8"/>
        <circle cx="470" cy="205" r="29" fill="#253544" stroke="#b9c9d6" strokeWidth="3"/>
        <circle cx="470" cy="205" r="8" fill="#91a8ba"/>
        {Array.from({length:8},(_,i)=><line key={i} x1="470" y1="179" x2="470" y2="231" transform={`rotate(${i*45} 470 205)`} stroke="#7d91a2" strokeWidth="3"/>)}
      </g>
      <g className="scooter-wheel wheel-front">
        <circle cx="125" cy="205" r="43" fill="#101820" stroke="#718496" strokeWidth="8"/>
        <circle cx="125" cy="205" r="29" fill="#253544" stroke="#b9c9d6" strokeWidth="3"/>
        <circle cx="125" cy="205" r="8" fill="#91a8ba"/>
        {Array.from({length:8},(_,i)=><line key={i} x1="125" y1="179" x2="125" y2="231" transform={`rotate(${i*45} 125 205)`} stroke="#7d91a2" strokeWidth="3"/>)}
      </g>

      {/* rear mudguard and deck */}
      <path d="M430 164 Q472 132 506 165 L510 181 Q478 158 447 181Z" fill="#4a5d6e" stroke="#9eafbd" strokeWidth="3"/>
      <path d="M155 165 L435 165 L462 183 L170 183 Q150 180 155 165Z" fill="url(#deck)" stroke="#d3e1ec" strokeWidth="3"/>
      <path d="M177 177 L430 177" stroke="#ef334b" strokeWidth="7" strokeLinecap="round"/>
      <path d="M175 185 L435 185" stroke="#111a24" strokeWidth="7"/>

      {/* front fork */}
      <path d="M130 160 L160 70 L178 78 L153 177Z" fill="url(#stem)" stroke="#b5c5d2" strokeWidth="3"/>
      <path d="M143 155 L160 91" stroke="#e9f1f8" strokeWidth="4"/>
      <path d="M122 158 L145 158 L143 172 L119 172Z" fill="#d8243f"/>

      {/* steering stem */}
      <path d="M163 83 L217 25 L229 31 L178 100Z" fill="url(#stem)" stroke="#b8c8d6" strokeWidth="3"/>
      <path d="M216 25 L205 13 L232 7 L249 15 L240 25Z" fill="#303e4d" stroke="#9aabba" strokeWidth="3"/>
      <path d="M203 10 L191 4 L182 8 L194 17" fill="none" stroke="#b5c5d2" strokeWidth="5" strokeLinecap="round"/>
      <path d="M228 11 L252 4" stroke="#b5c5d2" strokeWidth="5" strokeLinecap="round"/>
      <path d="M178 93 L188 105" stroke="#ef334b" strokeWidth="5"/>
      <path d="M190 95 L199 84" stroke="#9aabba" strokeWidth="4"/>

      {/* frame details */}
      <path d="M162 164 L175 124 L190 115 L211 127 L228 164" fill="#64798b" stroke="#c1d0dc" strokeWidth="3"/>
      <path d="M177 124 L193 130 L201 162" fill="none" stroke="#ef334b" strokeWidth="5"/>
      <path d="M192 35 L203 44 L184 76" fill="none" stroke="#dce5ed" strokeWidth="3"/>
      <path d="M202 60 L215 69" stroke="#ef334b" strokeWidth="4"/>
      <path d="M250 166 L257 155 L270 155" fill="none" stroke="#8397a8" strokeWidth="5"/>
      <path d="M448 168 L452 145 L479 145" fill="none" stroke="#879aaa" strokeWidth="5"/>
      <text x="275" y="160" fill="#25384a" fontSize="12" fontWeight="bold">AERONIX</text>
    </svg>
  );
}

export default function AeronixInteractiveLab({
  vehicle, connection, deviceName, serialNumber, onBack
}) {
  const [page,setPage] = useState("dashboard");
  const [battery] = useState(84);

  const [gateAccepted,setGateAccepted] = useState(false);
  const [gateSeconds,setGateSeconds] = useState(3);
  const [flashUnlocked,setFlashUnlocked] = useState(false);

  const [vcu,setVcu] = useState("VCU 1.6.4");
  const [mcu,setMcu] = useState("MCU 1.6.2");
  const [stockVcu,setStockVcu] = useState("STOCK VCU");
  const [stockMcu,setStockMcu] = useState("STOCK MCU");
  const [flashType,setFlashType] = useState("VCU + MCU");

  const [progress,setProgress] = useState(0);
  const [running,setRunning] = useState(false);
  const [finished,setFinished] = useState(false);
  const [cancelled,setCancelled] = useState(false);
  const [shake,setShake] = useState(false);
  const [labUnlocked,setLabUnlocked] = useState(false);

  // Field Lab: rein optische Prozent-Regler
  const [field,setField] = useState(25);
  const [slew,setSlew] = useState(50);
  const [response,setResponse] = useState(55);
  const [regen,setRegen] = useState(20);

  // Arcade-Spiel: eigene Einstellungen und fiktive Werte
  const [gameSettings,setGameSettings] = useState(false);
  const [gasHeld,setGasHeld] = useState(false);
  const [gameSpeed,setGameSpeed] = useState(0);
  const [gameDistance,setGameDistance] = useState(0);
  const [gamePower,setGamePower] = useState(0);
  const [gameHeat,setGameHeat] = useState(28);
  const [gameBoost,setGameBoost] = useState(50);
  const [gameMode,setGameMode] = useState("CITY");
  const [gameScooter,setGameScooter] = useState("ZT3 PRO");

  const model = vehicle?.name || "ZT3 PRO";
  const isDemo = connection !== "connected";

  useEffect(()=>{
    if(!gateAccepted || gateSeconds<=0 || flashUnlocked) return;
    const t=setTimeout(()=>setGateSeconds(s=>Math.max(0,s-1)),1000);
    return ()=>clearTimeout(t);
  },[gateAccepted,gateSeconds,flashUnlocked]);

  useEffect(()=>{
    if(!running) return;
    const t=setInterval(()=>{
      setProgress(p=>{
        if(p>=100){
          setRunning(false);
          setFinished(true);
          setLabUnlocked(true);
          return 100;
        }
        return Math.min(100,p+1);
      });
    },100);
    return ()=>clearInterval(t);
  },[running]);

  useEffect(()=>{
    const t=setInterval(()=>{
      setGameSpeed(s=>{
        const target=gasHeld ? 35 + gameBoost*.25 : 0;
        const next=s+(target-s)*(gasHeld?.035:.055);
        const clamped=Math.max(0,Math.min(63,next));
        setGamePower(Math.round(clamped*gameBoost*1.1));
        setGameHeat(h=>Math.max(25,Math.min(100,h+(gasHeld?0.035:-0.025))));
        if(gasHeld) setGameDistance(d=>d+clamped/50000);
        return clamped;
      });
    },50);
    return ()=>clearInterval(t);
  },[gasHeld,gameBoost]);

  function openFlash(){
    setGateAccepted(false);
    setGateSeconds(3);
    setFlashUnlocked(false);
    setPage("flash");
  }

  function startFlash(){
    setProgress(0);
    setFinished(false);
    setCancelled(false);
    setShake(false);
    setPage("flash-running");
    setRunning(true);
  }

  function cancelFlash(){
    setRunning(false);
    setCancelled(true);
    setFinished(false);
    setShake(true);
    window.setTimeout(()=>setShake(false),1600);
  }

  function openLab(){
    if(labUnlocked) setPage("field-lab");
  }

  function resetGame(){
    setGasHeld(false);
    setGameSpeed(0);
    setGameDistance(0);
    setGamePower(0);
    setGameHeat(28);
  }

  const flashVersions = [
    {label:"VCU",value:vcu,set:setVcu,options:["VCU 1.6.2","VCU 1.6.4","VCU 1.6.8"]},
    {label:"MCU",value:mcu,set:setMcu,options:["MCU 1.5.7","MCU 1.6.0","MCU 1.6.2"]}
  ];

  return (
    <main className="aeronix-flow lab-screen">
      <style>{`
        .drawn-scooter{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 10px 12px #0009)}
        .scooter-wheel{transform-box:fill-box;transform-origin:center}
        .scooter-moving .scooter-wheel{animation:wheelSpin .55s linear infinite}
        @keyframes wheelSpin{to{transform:rotate(360deg)}}
        .scooter-moving{animation:scooterBob .35s ease-in-out infinite alternate}
        @keyframes scooterBob{to{translate:0 -2px}}
        .aero-scooter-wrap{height:clamp(125px,25vw,190px);max-width:560px;margin:4px auto 10px}
        .aero-scooter-wrap img{width:90%;height:100%;object-fit:contain;animation:none}
        .aero-bottom-nav button{cursor:pointer}
        .arcade-box{margin:38px 0 35px;padding:16px;border:1px solid #31516a;border-radius:17px;background:linear-gradient(145deg,#14283a,#08111b)}
        .arcade-heading,.arcade-top{display:flex;justify-content:space-between;align-items:center;gap:12px}
        .arcade-heading h3{margin:5px 0;font:600 19px "Space Grotesk"}
        .arcade-screen,.ride-scene{position:relative;height:190px;overflow:hidden;border:1px solid #34536b;border-radius:12px;background:linear-gradient(#17344c 0%,#315a70 67%,#273b48 67%);isolation:isolate}
        .arcade-sun{position:absolute;top:18px;right:14%;width:27px;height:27px;border-radius:50%;background:#ffe0a0;box-shadow:0 0 30px #ffe0a077}
        .arcade-cloud{position:absolute;width:65px;height:16px;border-radius:20px;background:#d9eaf0bb}
        .arcade-cloud:before,.arcade-cloud:after{content:"";position:absolute;bottom:4px;border-radius:50%;background:inherit}
        .arcade-cloud:before{left:12px;width:22px;height:22px}.arcade-cloud:after{left:34px;width:18px;height:18px}
        .arcade-cloud.one{top:35px;animation:arcadeCloud 13s linear infinite}.arcade-cloud.two{top:65px;transform:scale(.7);animation:arcadeCloud 19s linear infinite reverse}
        @keyframes arcadeCloud{from{left:110%}to{left:-100px}}
        .arcade-buildings{position:absolute;bottom:33%;left:0;height:45%;display:flex;align-items:flex-end;gap:7px;width:max-content;animation:arcadeBuildings 8s linear infinite}
        .arcade-buildings i{display:block;width:35px;height:65%;background:linear-gradient(90deg,#263d4c,#587183);border-top:3px solid #91a9b8;position:relative}
        .arcade-buildings i:nth-child(2n){height:95%;width:43px}
        .arcade-buildings i:after{content:"";position:absolute;inset:8px 7px;background:repeating-linear-gradient(180deg,#b8d7e455 0 4px,transparent 4px 13px)}
        @keyframes arcadeBuildings{from{transform:translateX(100vw)}to{transform:translateX(-700px)}}
        .arcade-ground{position:absolute;z-index:2;bottom:0;left:0;right:0;height:34%;background:linear-gradient(#354b58,#111c25);border-top:4px solid #9aafbd;overflow:hidden}
        .arcade-ground:after{content:"";position:absolute;left:0;right:0;top:48%;height:4px;background:repeating-linear-gradient(90deg,#e9edf0 0 38px,transparent 38px 78px);animation:arcadeRoad .55s linear infinite}
        @keyframes arcadeRoad{to{transform:translateX(-78px)}}
        .ride-scooter{position:absolute;z-index:4;left:50%;bottom:18%;width:55%;height:48%;transform:translateX(-50%)}
        .arcade-controls{display:grid;grid-template-columns:1fr auto;gap:12px;margin-top:14px}
        .arcade-gas{min-height:53px;border:1px solid #398ac0;border-radius:11px;color:white;font-weight:800;letter-spacing:1px;background:linear-gradient(100deg,#1685d5,#4abaff);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
        .arcade-reset{min-height:48px;padding:0 13px;border:1px solid #344d61;border-radius:10px;background:#122131;color:#b9d1e4}
        .arcade-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
        .arcade-stat{padding:10px 7px;border:1px solid #293f51;border-radius:9px;background:#0b1722}
        .arcade-stat span{display:block;color:#8199ad;font-size:8px}.arcade-stat b{display:block;margin-top:5px;color:#a9e3ff;font-size:16px}
        .arcade-settings{display:grid;gap:12px;margin-top:15px;padding:15px;border:1px solid #2b465b;border-radius:12px;background:#0b1722}
        .arcade-settings label{display:grid;gap:7px;color:#9bb2c5;font-size:10px}
        .arcade-settings select{padding:10px;border:1px solid #34516a;border-radius:8px;background:#122131;color:#eaf5ff}
        .arcade-hint{color:#71899c;font-size:9px;margin:12px 0 0;line-height:1.6}
        .flash-running{max-width:1000px;margin:auto}
        .run-scene{position:relative;height:clamp(250px,55vw,390px);margin:18px 0;overflow:hidden;border-radius:15px;border:1px solid #34536b;background:linear-gradient(#17364e 0%,#315a70 67%,#263d4a 67%);isolation:isolate}
        .run-scene .ride-scooter{width:min(76%,620px);height:48%;bottom:19%}
        .run-shake{animation:runShake 1.5s ease-in-out}
        @keyframes runShake{0%,100%{transform:translate(0,0)}10%,30%,50%,70%,90%{transform:translateX(-7px)}20%,40%,60%,80%{transform:translateX(7px)}}
        .run-top{display:flex;justify-content:space-between;align-items:center;padding:10px 0 16px;border-bottom:1px solid #293e50;color:#90a9bc;font-size:9px;letter-spacing:1px}
        .run-title{margin:25px 0 15px}.run-title h1{font:700 clamp(28px,6vw,42px) "Space Grotesk";margin:8px 0}
        .run-progress{padding:14px;border:1px solid #2b465b;border-radius:12px;background:#101e2b}
        .run-progress-head{display:flex;justify-content:space-between;color:#91aabd;font-size:10px}.run-progress-head b{color:#8bd5ff;font-size:21px}
        .arcade-field-note{padding:12px;border:1px solid #34516a;border-radius:9px;color:#91aabd;font-size:10px;line-height:1.6;background:#0b1722}
        .flash-choice{display:grid;gap:10px;margin:16px 0}
        .flash-choice button{padding:14px;border:1px solid #34516a;border-radius:10px;background:#102131;color:#eaf5ff;text-align:left}
        .flash-choice button.selected{border-color:#6bc8ff;background:#18364d}
        .flash-version{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:15px 0}
        .flash-version label{display:grid;gap:8px;color:#9db5c8;font-size:10px}
        .flash-version select{padding:12px;border:1px solid #34516a;border-radius:9px;background:#0d1b28;color:#eaf5ff}
        .flash-actions{display:grid;gap:10px;margin-top:18px}
        .flash-actions button{min-height:48px}
        .game-stat-label{color:#829db2;font-size:8px}
        .aero-disclaimer{margin-top:30px}
        @media(max-width:700px){.arcade-screen{height:175px}.ride-scooter{width:65%}.run-scene{height:250px}.run-scene .ride-scooter{width:88%;height:43%}.flash-version{grid-template-columns:1fr 1fr}}
      `}</style>

      <header className="flow-header">
        <button onClick={onBack}><ChevronLeft size={15}/> GARAGE</button>
        <b>AERONIX</b>
        <span>{isDemo?"DEMO ENVIRONMENT":"DEVICE LINKED"}</span>
      </header>

      {page==="dashboard" && <>
        <section className="aero-vehicle-hero">
          <div className="aero-hero-copy">
            <span className="flow-eyebrow">YOUR SELECTED VEHICLE</span>
            <h1>{model}</h1>
            <p>{vehicle?.subtitle} · {isDemo?"DEMO MODE":"BLUETOOTH"}</p>
            <div className="aero-glow-line"/>
          </div>
          <div className="aero-scooter-wrap"><div className="aero-orbit"/><Scooter/></div>
          <div className="aero-battery">
            <div><Battery size={17}/><span>BATTERY LEVEL</span></div>
            <strong>{battery}%</strong>
            <div className="aero-battery-track"><i style={{width:battery+"%"}}/></div>
          </div>
        </section>

        <section className="aero-page">
          <div className="aero-section-title"><div><span className="flow-eyebrow">LIVE OVERVIEW</span><h2>Vehicle Status</h2></div><span className="aero-demo-pill">SIMULATED DATA</span></div>
          <div className="aero-metrics-grid">
            <Metric label="SPEED" value="24" unit=" km/h" icon={Gauge}/>
            <Metric label="BATTERY" value="84" unit="%" icon={Battery}/>
            <Metric label="TEMPERATURE" value="38" unit="°C" icon={Activity}/>
            <Metric label="CURRENT" value="18" unit=" A" icon={Zap}/>
            <Metric label="POWER" value="420" unit=" W" icon={Zap}/>
            <Metric label="VOLTAGE" value="53.8" unit=" V" icon={Radio}/>
          </div>

          <article className="aero-flash-callout">
            <div><span className="flow-eyebrow">VIRTUAL ENVIRONMENT</span><h2>Flash Center</h2><p>VCU, MCU und Stock-Demo auswählen.</p></div>
            <button className="flow-primary" onClick={openFlash}>OPEN FLASH MENU →</button>
          </article>

          {isDemo && <article className="arcade-box">
            <div className="arcade-heading">
              <div><span className="flow-eyebrow">AERONIX ARCADE</span><h3>Mini Ride</h3><small>Eigenes virtuelles Fahrspiel</small></div>
              <Gamepad2 color="#78caff" size={25}/>
            </div>
            <div className="arcade-screen">
              <div className="arcade-sun"/>
              <div className="arcade-cloud one"/><div className="arcade-cloud two"/>
              <div className="arcade-buildings">{Array.from({length:18},(_,i)=><i key={i}/>)}</div>
              <div className="arcade-ground"/>
              <div className="ride-scooter"><Scooter moving={gasHeld}/></div>
            </div>
            <button className="flow-primary" style={{marginTop:14}} onClick={()=>setPage("game")}>OPEN MINI RIDE →</button>
          </article>}
        </section>

        <nav className="aero-bottom-nav">
          <button className="active" onClick={()=>setPage("dashboard")}><span>⌂</span><small>Dashboard</small></button>
          <button onClick={openFlash}><span>◈</span><small>Flash Center</small></button>
          <button onClick={()=>setPage("device")}><span>⌁</span><small>Device</small></button>
        </nav>
      </>}

      {page==="flash" && <section className="aero-flash-page">
        <div className="aero-flash-top"><button onClick={()=>setPage("dashboard")}><ChevronLeft size={16}/> DASHBOARD</button><span>VIRTUAL FLASH CENTER</span></div>
        {!flashUnlocked ? <article className="aero-flash-gate">
          <ShieldCheck size={32}/>
          <span className="flow-eyebrow">DEMO NOTICE</span>
          <h1>Virtual Environment</h1>
          <p>Nur eine lokale Animation. Es werden keine Firmware-Dateien übertragen.</p>
          <label><input type="checkbox" checked={gateAccepted} onChange={e=>{setGateAccepted(e.target.checked);setGateSeconds(3);}}/> Ich habe verstanden, dass dies nur eine visuelle Demo ist.</label>
          <button className="flow-primary" disabled={!gateAccepted||gateSeconds>0} onClick={()=>setFlashUnlocked(true)}>{!gateAccepted?"BITTE BESTÄTIGEN":gateSeconds>0?`BITTE WARTEN · ${gateSeconds}`:"CONTINUE →"}</button>
        </article> : <>
          <div className="aero-flash-heading"><span className="flow-eyebrow">SELECTED VEHICLE / {model}</span><h1>Flash Center</h1><p>Wähle deinen virtuellen Flash-Bereich.</p></div>
          <article className="aero-flash-selector">
            <div className="aero-version-label"><Cpu size={17}/> VIRTUAL CONTROL CENTER</div>
            <div className="flash-choice">
              <button className={flashType==="VCU"?"selected":""} onClick={()=>setFlashType("VCU")}>VCU FLASH <small> · Virtual control unit</small></button>
              <button className={flashType==="MCU"?"selected":""} onClick={()=>setFlashType("MCU")}>MCU FLASH <small> · Virtual motor control unit</small></button>
              <button className={flashType==="VCU + MCU"?"selected":""} onClick={()=>setFlashType("VCU + MCU")}>VCU + MCU <small> · Combined demo</small></button>
            </div>
            <div className="flash-version">
              <label>VCU VERSION<select value={vcu} onChange={e=>setVcu(e.target.value)}>{["VCU 1.6.2","VCU 1.6.4","VCU 1.6.8"].map(v=><option key={v}>{v}</option>)}</select></label>
              <label>MCU VERSION<select value={mcu} onChange={e=>setMcu(e.target.value)}>{["MCU 1.5.7","MCU 1.6.0","MCU 1.6.2"].map(v=><option key={v}>{v}</option>)}</select></label>
            </div>
            <div className="aero-stock-divider"><i/><b>STOCK FLASH</b><i/></div>
            <div className="flash-version">
              <label>STOCK VCU<select value={stockVcu} onChange={e=>setStockVcu(e.target.value)}>{["STOCK VCU","STOCK VCU A","STOCK VCU B"].map(v=><option key={v}>{v}</option>)}</select></label>
              <label>STOCK MCU<select value={stockMcu} onChange={e=>setStockMcu(e.target.value)}>{["STOCK MCU","STOCK MCU A","STOCK MCU B"].map(v=><option key={v}>{v}</option>)}</select></label>
            </div>
            <p className="arcade-field-note">Die Versionsnamen dienen nur als Demo-Auswahl. Es werden keine Dateien geladen oder geschrieben.</p>
            <div className="flash-actions">
              <button className="flow-primary" onClick={startFlash}>START {flashType} DEMO →</button>
              <button className="flow-secondary" onClick={()=>{setFlashType("VCU + MCU");startFlash();}}>START STOCK FLASH DEMO →</button>
            </div>
            <div className="aero-stock-divider"><i/><b>FIELD LAB</b><i/></div>
            {labUnlocked ? <button className="flow-primary" onClick={openLab}>OPEN FIELD LAB →</button> : <p className="arcade-field-note">Field Lab wird nach Abschluss einer virtuellen Flash-Demo freigeschaltet.</p>}
          </article>
        </>}
      </section>}

      {page==="flash-running" && <section className={"flash-running"+(shake?" run-shake":"")}>
        <div className="run-top"><button onClick={()=>setPage("flash")}><ChevronLeft size={16}/> FLASH MENU</button><span>AERONIX / VIRTUAL PROCESS</span></div>
        <div className="run-title"><span className="flow-eyebrow">{model} · {flashType}</span><h1>{cancelled?"Process cancelled":finished?"Demo complete":"Flashing in progress"}</h1><p>Virtuelle Animation · keine Übertragung</p></div>
        <div className="run-progress"><div className="run-progress-head"><span>VIRTUAL PROGRESS</span><b>{progress}%</b></div><div className="aero-progress"><i style={{width:progress+"%"}}/></div></div>
        <div className="run-scene">
          <div className="arcade-sun"/><div className="arcade-cloud one"/><div className="arcade-cloud two"/>
          <div className="arcade-buildings">{Array.from({length:22},(_,i)=><i key={i}/>)}</div>
          <div className="arcade-ground"/>
          <div className="ride-scooter"><Scooter moving/></div>
        </div>
        {running?<button className="aero-cancel" onClick={cancelFlash}>CANCEL FLASH</button>:<div className="aero-finished">
          <span>{cancelled?"SIMULATION ABGEBROCHEN":"DEMO ABGESCHLOSSEN"}</span>
          <button onClick={()=>setPage("flash")}>BACK TO FLASH MENU</button>
        </div>}
      </section>}

      {page==="field-lab" && <section className="aero-page">
        <div className="aero-flash-top"><button onClick={()=>setPage("flash")}><ChevronLeft size={16}/> FLASH CENTER</button><span>ARCADE LAB</span></div>
        <div className="aero-flash-heading"><span className="flow-eyebrow">VIRTUAL CONTROLS</span><h1>Field Lab</h1><p>Nur visuelle Arcade-Parameter.</p></div>
        <article className="aero-panel">
          <DemoSlider title="Field Weakening (Arcade)" value={field} setValue={setField} max={150}/>
          <DemoSlider title="Current Slew (Arcade)" value={slew} setValue={setSlew}/>
          <DemoSlider title="Response (Arcade)" value={response} setValue={setResponse}/>
          <DemoSlider title="Regen (Arcade)" value={regen} setValue={setRegen}/>
          <div className="aero-readout"><span>ARCADE FIELD LEVEL</span><b>{field}%</b><small>Keine Verbindung zu Motor oder Firmware.</small></div>
          <button className="aero-reset" onClick={()=>{setField(25);setSlew(50);setResponse(55);setRegen(20);}}><RotateCcw size={14}/> RESET</button>
        </article>
      </section>}

      {page==="game" && <section className="aero-page">
        <div className="aero-flash-top"><button onClick={()=>{setGasHeld(false);setPage("dashboard");}}><ChevronLeft size={16}/> DASHBOARD</button><span>AERONIX ARCADE</span></div>
        <div className="aero-flash-heading"><span className="flow-eyebrow">MINI RIDE / FREE PLAY</span><h1>Arcade Ride</h1><p>Dein eigenes kleines Fahrspiel.</p></div>
        <article className="arcade-box">
          <div className="arcade-top"><b>{gameMode} ROUTE</b><button className="arcade-reset" onClick={resetGame}><RotateCcw size={16}/></button></div>
          <div className="ride-scene">
            <div className="arcade-sun"/><div className="arcade-cloud one"/><div className="arcade-cloud two"/>
            <div className="arcade-buildings">{Array.from({length:22},(_,i)=><i key={i}/>)}</div>
            <div className="arcade-ground"/>
            <div className="ride-scooter"><Scooter moving={gasHeld}/></div>
          </div>
          <div className="arcade-controls">
            <button className="arcade-gas" draggable="false"
              onContextMenu={e=>e.preventDefault()}
              onDragStart={e=>e.preventDefault()}
              onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);setGasHeld(true);}}
              onPointerUp={()=>setGasHeld(false)}
              onPointerCancel={()=>setGasHeld(false)}
              onLostPointerCapture={()=>setGasHeld(false)}>
              HOLD TO ACCELERATE
            </button>
            <button className="arcade-reset" onClick={resetGame}><RotateCcw size={16}/></button>
          </div>
          <div className="arcade-stats">
            <Stat label="ARCADE SPEED" value={Math.round(gameSpeed)+" km/h"}/>
            <Stat label="GAME POWER" value={gamePower+" pts"}/>
            <Stat label="VIRTUAL HEAT" value={Math.round(gameHeat)+"°C"}/>
            <Stat label="BOOST LEVEL" value={gameBoost+"%"}/>
            <Stat label="DISTANCE" value={gameDistance.toFixed(2)+" km"}/>
            <Stat label="GAME MODE" value={gameMode}/>
          </div>
          <button className="flow-secondary" style={{marginTop:15,width:"100%"}} onClick={()=>setGameSettings(v=>!v)}><Settings2 size={16}/> GAME SETTINGS <ChevronDown size={16}/></button>
          {gameSettings && <div className="arcade-settings">
            <label>SCOOTER STYLE<select value={gameScooter} onChange={e=>setGameScooter(e.target.value)}><option>ZT3 PRO</option><option>MAX G3</option></select></label>
            <label>ROUTE<select value={gameMode} onChange={e=>setGameMode(e.target.value)}><option>CITY</option><option>COAST</option><option>NIGHT</option></select></label>
            <label>ARCADE BOOST · {gameBoost}%<input type="range" min="0" max="100" value={gameBoost} onChange={e=>setGameBoost(Number(e.target.value))}/></label>
          </div>}
          <p className="arcade-hint">Gas gedrückt halten zum Beschleunigen. Power und Heat sind frei erfundene Spielwerte und keine technischen Messwerte.</p>
        </article>
      </section>}

      {page==="device" && <section className="aero-page">
        <div className="aero-section-title"><div><span className="flow-eyebrow">DEVICE INFORMATION</span><h2>Device</h2></div><Bluetooth size={19}/></div>
        <article className="aero-panel">
          <div className="aero-device-row"><span>Status</span><b>{isDemo?"Demo ohne Verbindung":"Bluetooth verbunden"}</b></div>
          <div className="aero-device-row"><span>Model</span><b>{model}</b></div>
          <div className="aero-device-row"><span>Device name</span><b>{deviceName||"Not connected"}</b></div>
          <div className="aero-device-row"><span>Serial number</span><b>{serialNumber||"Not available"}</b></div>
        </article>
      </section>}

      <footer className="aero-disclaimer">AERONIX DEMO ENVIRONMENT — Lokale Simulation ohne Firmware-Übertragung oder Fahrzeugsteuerung.</footer>
    </main>
  );
}

function Metric({label,value,unit,icon:Icon}){
  return <article className="aero-metric"><div><span>{label}</span><Icon size={16}/></div><strong>{value}<small>{unit}</small></strong><em>SIMULATED DISPLAY</em></article>;
}
function Stat({label,value}){
  return <div className="arcade-stat"><span>{label}</span><b>{value}</b></div>;
}
function DemoSlider({title,value,setValue,max=100}){
  return <div className="aero-control"><div className="aero-control-head"><div><b>{title}</b><small>Arcade simulation only</small></div><strong>{value}%</strong></div><input type="range" min="0" max={max} value={value} onChange={e=>setValue(Number(e.target.value))}/><div className="aero-scale"><span>0%</span><span>{Math.round(max/2)}%</span><span>{max}%</span></div></div>;
}
