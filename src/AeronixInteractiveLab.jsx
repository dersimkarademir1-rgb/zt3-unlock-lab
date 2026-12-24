
import React, { useEffect, useState } from "react";
import {
  Activity, Battery, ChevronLeft, Gauge, Zap, Settings2,
  RotateCcw, Thermometer, Lightbulb, ArrowLeft, ArrowRight,
  AlertTriangle, Power, Bluetooth, Cpu, CheckCircle2,
  Radio, Sun, Moon, ShieldCheck
} from "lucide-react";
import "./aeronix-flow.css";

const SCOOTERS = {
  g3: {
    name: "MAX G3",
    subtitle: "MAX SERIES",
    image: "https://shop.segway.com/cdn/shop/files/segway-max-g3-transparent-side.png?v=1794983640&width=1080"
  },
  zt3: {
    name: "ZT3 PRO",
    subtitle: "ALL-TERRAIN SERIES",
    image: "https://shop.segway.com/cdn/shop/files/segway-zt3-pro-transparent-side.png?v=1794983641&width=1080"
  }
};

function Meter({name,value,unit,icon:Icon}) {
  return (
    <div className="aero-metric">
      <div><span>{name}</span><Icon size={16}/></div>
      <strong>{value}<small>{unit}</small></strong>
      <em>VIRTUAL TELEMETRY</em>
    </div>
  );
}

function Control({name,value,setValue,min=0,max=100,unit="%"}) {
  return (
    <div className="aero-control">
      <div className="aero-control-head">
        <b>{name}</b>
        <strong>{value}{unit}</strong>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={e=>setValue(Number(e.target.value))}
      />
      <div className="aero-scale">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

function Toggle({title,description,value,onChange,icon:Icon}) {
  return (
    <div className="aero-toggle-row">
      <div className="aero-toggle-info">
        <div className={`aero-toggle-icon ${value?"enabled":""}`}>
          <Icon size={19}/>
        </div>
        <div>
          <b>{title}</b>
          <small>{description}</small>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        className={`aero-switch ${value?"on":""}`}
        onClick={()=>onChange(!value)}
      >
        <i/>
      </button>
    </div>
  );
}

export default function AeronixInteractiveLab({
  vehicle,
  connection,
  deviceName,
  serialNumber,
  onBack
}) {
  const isDemo = connection !== "connected";

  const scooterKey = vehicle?.name?.toUpperCase().includes("ZT3")
    ? "zt3" : "g3";

  const scooter = SCOOTERS[scooterKey];

  const [page,setPage] = useState("dashboard");

  // GAME PROFILES - independent from Flash Center
  const [motor,setMotor] = useState("DE");
  const [fieldWeakening,setFieldWeakening] = useState(0);
  const [currentSlew,setCurrentSlew] = useState(40);
  const [acceleration,setAcceleration] = useState(50);
  const [motorLoad,setMotorLoad] = useState(50);
  const [gameSettings,setGameSettings] = useState(true);

  // VIRTUAL GAME
  const [gas,setGas] = useState(false);
  const [speed,setSpeed] = useState(0);
  const [battery,setBattery] = useState(84);
  const [temperature,setTemperature] = useState(32);
  const [distance,setDistance] = useState(0);

  const profiles = {
    DE:{label:"DE MOTOR",power:700,maxDisplay:45,current:15},
    US:{label:"US MOTOR",power:1100,maxDisplay:65,current:23}
  };

  const profile = profiles[motor];

  const virtualSpeedLimit = Math.min(
    profile.maxDisplay,
    profile.maxDisplay*(0.25+acceleration/140+fieldWeakening/200)
  );

  const virtualPower = Math.round(
    profile.power*(motorLoad/100)*
    (0.35+speed/Math.max(1,profile.maxDisplay))
  );

  const virtualCurrent = (
    profile.current*(motorLoad/100)*
    (0.35+speed/Math.max(1,profile.maxDisplay))
  );

  // GAME LOOP
  useEffect(()=>{
    const timer=setInterval(()=>{
      setSpeed(old=>{
        const target=gas?virtualSpeedLimit:0;
        const response=0.012+currentSlew/1800;
        return Math.max(0,Math.min(
          profile.maxDisplay,
          old+(target-old)*response
        ));
      });

      if(gas){
        setDistance(d=>d+speed/360000);
        setBattery(b=>Math.max(10,b-0.0008));
        setTemperature(t=>Math.min(75,t+0.012+motorLoad/12000));
      }else{
        setTemperature(t=>Math.max(25,t-0.025));
      }
    },50);

    return ()=>clearInterval(timer);
  },[gas,virtualSpeedLimit,currentSlew,profile.maxDisplay,motorLoad,speed]);

  function resetGame(){
    setGas(false);
    setSpeed(0);
    setDistance(0);
    setBattery(84);
    setTemperature(32);
  }

  // LAB: LIGHTS AND COMFORT
  const [headlight,setHeadlight] = useState(false);
  const [taillight,setTaillight] = useState(true);
  const [leftSignal,setLeftSignal] = useState(false);
  const [rightSignal,setRightSignal] = useState(false);
  const [hazards,setHazards] = useState(false);
  const [brake,setBrake] = useState(false);
  const [daylight,setDaylight] = useState(true);
  const [cruise,setCruise] = useState(false);
  const [sound,setSound] = useState(true);
  const [units,setUnits] = useState("KM/H");

  function toggleLeft(value){
    setLeftSignal(value);
    if(value){
      setRightSignal(false);
      setHazards(false);
    }
  }

  function toggleRight(value){
    setRightSignal(value);
    if(value){
      setLeftSignal(false);
      setHazards(false);
    }
  }

  function toggleHazards(value){
    setHazards(value);
    if(value){
      setLeftSignal(false);
      setRightSignal(false);
    }
  }

  function resetLights(){
    setHeadlight(false);
    setTaillight(true);
    setLeftSignal(false);
    setRightSignal(false);
    setHazards(false);
    setBrake(false);
    setDaylight(true);
  }

  // FLASH CENTER - no DE/US motor selection
  const [flashType,setFlashType] = useState("PERFORMANCE");
  const [flashProgress,setFlashProgress] = useState(0);
  const [flashRunning,setFlashRunning] = useState(false);
  const [flashFinished,setFlashFinished] = useState(false);
  const [flashCancelled,setFlashCancelled] = useState(false);
  const [accepted,setAccepted] = useState(false);
  const [vcu,setVcu] = useState("VCU 1.6.4");
  const [mcu,setMcu] = useState("MCU 1.6.2");

  useEffect(()=>{
    if(!flashRunning)return;

    const timer=setInterval(()=>{
      setFlashProgress(old=>{
        if(old>=100){
          setFlashRunning(false);
          setFlashFinished(true);
          return 100;
        }
        return Math.min(100,old+1);
      });
    },100);

    return ()=>clearInterval(timer);
  },[flashRunning]);

  function beginFlash(type){
    setFlashType(type);
    setFlashProgress(0);
    setFlashFinished(false);
    setFlashCancelled(false);
    setFlashRunning(true);
    setPage("flash-running");
  }

  function cancelFlash(){
    setFlashRunning(false);
    setFlashCancelled(true);
    setFlashFinished(false);
  }

  const nav=[
    ["dashboard","⌂","Home"],
    ["game","◉","Game"],
    ["lab","◈","Lab"],
    ["flash","⚡","Flash"]
  ];

  return (
    <main className="aeronix-flow lab-screen">
      <style>{`
        .aero-original-scooter{
          display:block;width:100%;height:100%;
          object-fit:contain;object-position:center;
          filter:drop-shadow(0 15px 25px #000b);
          user-select:none;-webkit-user-drag:none;
        }
        .aero-demo-vehicle{
          width:100%;max-width:560px;
          height:clamp(125px,25vw,190px);
          margin:auto;display:flex;align-items:center;
          justify-content:center;overflow:hidden;
        }
        .aero-demo-battery{
          max-width:420px;margin:12px auto 20px;
          padding:13px;background:#091521;
          border:1px solid #304b62;border-radius:11px;
        }
        .aero-demo-battery-head{
          display:flex;justify-content:space-between;
          color:#a6c5dc;font-size:11px;
        }
        .aero-demo-battery-head strong{
          color:#8bd5ff;font-size:20px;
        }
        .aero-demo-battery-track{
          height:6px;margin-top:10px;
          background:#263b4c;border-radius:8px;overflow:hidden;
        }
        .aero-demo-battery-track i{
          display:block;height:100%;
          background:linear-gradient(90deg,#42bd9a,#a0f0d0);
        }
        .aero-game-scene{
          height:190px;position:relative;overflow:hidden;
          border:1px solid #34536b;border-radius:12px;
          background:linear-gradient(#17344c 0%,#315a70 67%,#273b48 67%);
        }
        .aero-game-sun{
          position:absolute;top:20px;right:15%;
          width:30px;height:30px;border-radius:50%;
          background:#ffe0a0;box-shadow:0 0 30px #ffe0a077;
        }
        .aero-game-ground{
          position:absolute;bottom:0;left:0;right:0;height:34%;
          background:linear-gradient(#354b58,#111c25);
          border-top:4px solid #9aafbd;
        }
        .aero-game-ground:after{
          content:"";position:absolute;left:0;right:0;top:48%;
          height:4px;background:repeating-linear-gradient(
            90deg,#e9edf0 0 38px,transparent 38px 78px
          );
          animation:aeroRoad .55s linear infinite;
        }
        @keyframes aeroRoad{to{transform:translateX(-78px)}}
        .aero-game-hud{
          position:absolute;top:12px;left:12px;z-index:3;
          color:#fff;font-size:10px;letter-spacing:2px;
        }
        .aero-game-speed{
          position:absolute;z-index:3;right:14px;bottom:44%;
          color:white;font-size:26px;font-weight:800;
          text-shadow:0 2px 8px #000;
        }
        .aero-game-controls{
          display:grid;grid-template-columns:1fr auto;
          gap:10px;margin-top:12px;
        }
        .aero-gas{
          min-height:58px;border:1px solid #398ac0;
          border-radius:11px;color:white;font-weight:800;
          background:linear-gradient(100deg,#1685d5,#4abaff);
          touch-action:none;user-select:none;
          -webkit-user-select:none;-webkit-touch-callout:none;
          -webkit-tap-highlight-color:transparent;
          -webkit-appearance:none;appearance:none;
          outline:none;cursor:pointer;
        }
        .aero-gas:active{background:#126eae;transform:scale(.99)}
        .aero-game-stats{
          display:grid;grid-template-columns:repeat(2,1fr);
          gap:9px;margin-top:12px;
        }
        .aero-game-stat{
          padding:12px;border:1px solid #293f51;
          border-radius:9px;background:#0b1722;
        }
        .aero-game-stat span{
          display:block;color:#8199ad;font-size:9px;
        }
        .aero-game-stat b{
          display:block;margin-top:6px;color:#a9e3ff;font-size:19px;
        }
        .aero-game-settings{
          display:grid;gap:15px;margin-top:15px;
          padding:15px;border:1px solid #2b465b;
          border-radius:12px;background:#0b1722;
        }
        .aero-profile-grid{
          display:grid;grid-template-columns:1fr 1fr;
          gap:10px;margin:15px 0;
        }
        .aero-profile{
          padding:15px;text-align:left;
          border:1px solid #34516a;border-radius:12px;
          background:#0d1b28;color:#dcecff;
        }
        .aero-profile.active{
          border-color:#70caff;background:#18344b;
          box-shadow:0 0 15px #48aaff22;
        }
        .aero-profile b{display:block;font-size:16px}
        .aero-profile small{
          display:block;margin-top:7px;color:#8eaac0;
        }
        .aero-profile-status{
          display:block;margin-top:10px;color:#81d9c0;font-size:9px;
        }
        .aero-lab-card{
          padding:16px;margin-top:13px;
          border:1px solid #2c4559;border-radius:13px;
          background:linear-gradient(145deg,#122638,#0a1420);
        }
        .aero-lab-heading{
          display:flex;align-items:center;justify-content:space-between;
          margin-bottom:13px;
        }
        .aero-lab-heading h3{
          margin:0;color:#e6f3ff;font-size:15px;
        }
        .aero-lab-heading span{
          color:#8ca9c0;font-size:9px;letter-spacing:1px;
        }
        .aero-toggle-row{
          display:flex;align-items:center;justify-content:space-between;
          gap:12px;padding:13px 0;
          border-bottom:1px solid #223749;
        }
        .aero-toggle-row:last-child{border-bottom:0}
        .aero-toggle-info{
          display:flex;align-items:center;gap:12px;min-width:0;
        }
        .aero-toggle-icon{
          width:38px;height:38px;flex-shrink:0;
          display:flex;align-items:center;justify-content:center;
          border-radius:10px;background:#1a2b3a;color:#91a9bc;
        }
        .aero-toggle-icon.enabled{
          color:#8bd5ff;background:#153b54;
          box-shadow:inset 0 0 12px #3286b522;
        }
        .aero-toggle-info b{
          display:block;color:#e3edf6;font-size:12px;
        }
        .aero-toggle-info small{
          display:block;margin-top:4px;color:#8199ad;font-size:10px;
        }
        .aero-switch{
          width:47px;height:26px;flex-shrink:0;
          border:1px solid #385066;border-radius:30px;
          background:#263849;padding:3px;
          transition:background .2s;
        }
        .aero-switch i{
          display:block;width:18px;height:18px;
          background:#b8c8d4;border-radius:50%;
          transition:transform .2s;
        }
        .aero-switch.on{background:#1685c6;border-color:#45a9e6}
        .aero-switch.on i{
          transform:translateX(20px);background:white;
        }
        .aero-indicator-grid{
          display:grid;grid-template-columns:repeat(3,1fr);
          gap:9px;margin-top:12px;
        }
        .aero-indicator-button{
          min-height:76px;padding:10px 4px;
          display:flex;flex-direction:column;
          justify-content:center;align-items:center;gap:8px;
          color:#b6cadd;background:#101f2c;
          border:1px solid #30485d;border-radius:10px;
          font-size:10px;font-weight:700;
        }
        .aero-indicator-button.active{
          background:#453918;border-color:#e8bd54;color:#ffe29a;
        }
        .aero-indicator-button svg{width:20px;height:20px}
        .aero-lab-status{
          display:flex;align-items:center;gap:8px;
          margin-top:13px;padding:12px;
          border-radius:9px;background:#0a1a27;
          color:#8faabe;font-size:10px;line-height:1.6;
        }
        .aero-lab-status i{
          width:7px;height:7px;flex-shrink:0;
          background:#72d9b4;border-radius:50%;
        }
        .aero-flash-card{
          padding:17px;margin-top:15px;
          border:1px solid #34516a;border-radius:14px;
          background:linear-gradient(145deg,#14283a,#08111b);
        }
        .aero-flash-option{
          display:flex;align-items:center;justify-content:space-between;
          gap:10px;width:100%;padding:16px;margin-top:12px;
          border:1px solid #34516a;border-radius:10px;
          background:#102131;color:#eaf5ff;text-align:left;
        }
        .aero-flash-option.active{
          border-color:#70caff;background:#18364d;
        }
        .aero-flash-option small{
          display:block;color:#8eaac0;margin-top:5px;
        }
        .aero-flash-version{
          display:grid;grid-template-columns:1fr 1fr;
          gap:10px;margin:15px 0;
        }
        .aero-flash-version label{
          display:grid;gap:8px;color:#9db5c8;font-size:10px;
        }
        .aero-flash-version select{
          padding:12px;border:1px solid #34516a;
          border-radius:9px;background:#0d1b28;color:white;
        }
        .aero-flash-progress{
          height:9px;background:#263d50;
          border-radius:10px;overflow:hidden;margin:15px 0;
        }
        .aero-flash-progress i{
          display:block;height:100%;
          background:linear-gradient(90deg,#258bdf,#8bd5ff);
          transition:width .1s;
        }
        .aero-flash-result{
          padding:20px;text-align:center;
          border:1px solid #34516a;border-radius:14px;
          background:#0d1b28;
        }
        .aero-flash-result svg{color:#78d8b8}
        .aero-flash-cancel{
          width:100%;min-height:48px;
          border:1px solid #e34d63;border-radius:9px;
          background:#8e2638;color:white;font-weight:800;
        }
        .aero-demo-note{
          margin-top:14px;color:#8299ad;
          font-size:9px;line-height:1.7;
        }
        .aero-bottom-nav{
          grid-template-columns:repeat(4,1fr)!important;
        }
        .aero-stock-divider{
          display:flex;align-items:center;gap:10px;
          margin:22px 0 8px;color:#9db5c8;font-size:10px;
        }
        .aero-stock-divider i{
          height:1px;flex:1;background:#30475a;
        }
        @media(max-width:700px){
          .aero-metrics-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
        }
      `}</style>

      <header className="flow-header">
        <button onClick={onBack}>
          <ChevronLeft size={15}/> GARAGE
        </button>
        <b>AERONIX</b>
        <span>{isDemo?"DEMO MODE":"DEVICE LINKED"}</span>
      </header>

      {/* HOME */}

      {page==="dashboard"&&(
        <>
          <section className="aero-vehicle-hero">
            <div className="aero-hero-copy">
              <span className="flow-eyebrow">YOUR SELECTED VEHICLE</span>
              <h1>{scooter.name}</h1>
              <p>{scooter.subtitle} · {isDemo?"DEMO MODE":"BLUETOOTH"}</p>
              <div className="aero-glow-line"/>
            </div>

            <div className="aero-demo-vehicle">
              <img className="aero-original-scooter" src={scooter.image} alt={scooter.name}/>
            </div>

            <div className="aero-demo-battery">
              <div className="aero-demo-battery-head">
                <span>BATTERY LEVEL</span>
                <strong>{Math.round(battery)}%</strong>
              </div>
              <div className="aero-demo-battery-track">
                <i style={{width:battery+"%"}}/>
              </div>
            </div>
          </section>

          <section className="aero-page">
            <div className="aero-section-title">
              <div>
                <span className="flow-eyebrow">LIVE OVERVIEW</span>
                <h2>Vehicle Status</h2>
              </div>
              <span className="aero-demo-pill">SIMULATION</span>
            </div>

            <div className="aero-metrics-grid">
              <Meter name="SPEED" value={speed.toFixed(1)} unit=" km/h" icon={Gauge}/>
              <Meter name="BATTERY" value={Math.round(battery)} unit="%" icon={Battery}/>
              <Meter name="MOTOR TEMP" value={temperature.toFixed(1)} unit=" °C" icon={Thermometer}/>
              <Meter name="CURRENT" value={virtualCurrent.toFixed(1)} unit=" A" icon={Activity}/>
              <Meter name="MOTOR POWER" value={virtualPower} unit=" W" icon={Zap}/>
              <Meter name="VOLTAGE" value="53.8" unit=" V" icon={Radio}/>
            </div>

            <article className="aero-flash-callout">
              <div>
                <span className="flow-eyebrow">FIRMWARE CENTER</span>
                <h2>Flash Center</h2>
                <p>Performance Demo and Stock Flash.</p>
              </div>
              <button className="flow-primary" onClick={()=>{setAccepted(false);setPage("flash")}}>
                OPEN FLASH CENTER →
              </button>
            </article>
          </section>
        </>
      )}

      {/* GAME */}

      {page==="game"&&(
        <section className="aero-page">
          <div className="aero-flash-top">
            <button onClick={()=>{setGas(false);setPage("dashboard")}}>
              <ChevronLeft size={16}/> DASHBOARD
            </button>
            <span>AERONIX ARCADE</span>
          </div>

          <div className="aero-flash-heading">
            <span className="flow-eyebrow">VIRTUAL RIDE</span>
            <h1>Mini Ride</h1>
            <p>{motor} MOTOR · {profile.label}</p>
          </div>

          <article className="arcade-box">
            <div className="aero-game-scene">
              <div className="aero-game-sun"/>
              <div className="aero-game-hud">AERONIX / VIRTUAL ROAD</div>
              <div className="aero-game-speed">{speed.toFixed(1)} km/h</div>
              <div className="aero-game-ground"/>
            </div>

            <div className="aero-game-stats">
              <div className="aero-game-stat"><span>MOTOR CURRENT</span><b>{virtualCurrent.toFixed(1)} A</b></div>
              <div className="aero-game-stat"><span>MOTOR POWER</span><b>{virtualPower} W</b></div>
              <div className="aero-game-stat"><span>MOTOR TEMPERATURE</span><b>{temperature.toFixed(1)} °C</b></div>
              <div className="aero-game-stat"><span>BATTERY</span><b>{Math.round(battery)}%</b></div>
              <div className="aero-game-stat"><span>FIELD WEAKENING</span><b>{fieldWeakening}%</b></div>
              <div className="aero-game-stat"><span>DISTANCE</span><b>{distance.toFixed(3)} km</b></div>
            </div>

            <div className="aero-game-controls">
              <button
                type="button"
                className="aero-gas"
                onPointerDown={e=>{
                  e.preventDefault();
                  setGas(true);
                }}
                onPointerUp={()=>setGas(false)}
                onPointerLeave={()=>setGas(false)}
                onPointerCancel={()=>setGas(false)}
                onContextMenu={e=>e.preventDefault()}
                onDragStart={e=>e.preventDefault()}
                onSelect={e=>e.preventDefault()}
              >
                HOLD TO ACCELERATE
              </button>

              <button className="aero-reset" onClick={resetGame}>
                <RotateCcw size={16}/>
              </button>
            </div>

            <button className="flow-secondary" style={{marginTop:16}} onClick={()=>setGameSettings(v=>!v)}>
              <Settings2 size={16}/> GAME SETTINGS
            </button>

            {gameSettings&&(
              <div className="aero-game-settings">
                <div>
                  <span className="flow-eyebrow">GAME MOTOR PROFILE</span>
                  <div className="aero-profile-grid">
                    {["DE","US"].map(item=>(
                      <button
                        key={item}
                        className={`aero-profile ${motor===item?"active":""}`}
                        onClick={()=>setMotor(item)}
                      >
                        <b>{item} MOTOR</b>
                        <small>{profiles[item].label}</small>
                        <span className="aero-profile-status">{motor===item?"ACTIVE":"SELECT PROFILE"}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <Control name="FIELD WEAKENING" value={fieldWeakening} setValue={setFieldWeakening}/>
                <Control name="CURRENT SLEW" value={currentSlew} setValue={setCurrentSlew}/>
                <Control name="ACCELERATION RESPONSE" value={acceleration} setValue={setAcceleration}/>
                <Control name="MOTOR LOAD" value={motorLoad} setValue={setMotorLoad}/>

                <button className="aero-reset" onClick={()=>{
                  setFieldWeakening(0);
                  setCurrentSlew(40);
                  setAcceleration(50);
                  setMotorLoad(50);
                }}>
                  <RotateCcw size={14}/> RESET SETTINGS
                </button>
              </div>
            )}

            <p className="aero-demo-note">
              Game profiles and performance values are simulated locally.
              They do not change the scooter's firmware or motor.
            </p>
          </article>
        </section>
      )}

      {/* LAB - GENERAL SCOOTER CONTROLS */}

      {page==="lab"&&(
        <section className="aero-page">
          <div className="aero-section-title">
            <div>
              <span className="flow-eyebrow">VEHICLE CONTROL CENTER</span>
              <h2>General Settings</h2>
              <p style={{color:"#8299ad",fontSize:11}}>Lights, indicators and comfort</p>
            </div>
            <Settings2 color="#75c9ff"/>
          </div>

          <div className="aero-lab-status">
            <i/>
            {isDemo
              ?"DEMO CONTROLS · Changes are visual simulations."
              :"DEVICE CONNECTED · Controls are currently local UI simulations."}
          </div>

          <article className="aero-lab-card">
            <div className="aero-lab-heading">
              <h3>Lighting</h3>
              <span>LIGHT SYSTEM</span>
            </div>

            <Toggle
              title="Front Light"
              description="Headlight on / off"
              value={headlight}
              onChange={setHeadlight}
              icon={Lightbulb}
            />

            <Toggle
              title="Rear Light"
              description="Rear light on / off"
              value={taillight}
              onChange={setTaillight}
              icon={Sun}
            />

            <Toggle
              title="Daytime Running Light"
              description="Daylight mode"
              value={daylight}
              onChange={setDaylight}
              icon={Sun}
            />

            <Toggle
              title="Brake Light"
              description="Visual brake light test"
              value={brake}
              onChange={setBrake}
              icon={Power}
            />

            <button className="flow-secondary" style={{marginTop:14}} onClick={resetLights}>
              <RotateCcw size={15}/> RESET LIGHTS
            </button>
          </article>

          <article className="aero-lab-card">
            <div className="aero-lab-heading">
              <h3>Turn Signals</h3>
              <span>INDICATORS</span>
            </div>

            <div className="aero-indicator-grid">
              <button
                className={`aero-indicator-button ${leftSignal?"active":""}`}
                onClick={()=>toggleLeft(!leftSignal)}
              >
                <ArrowLeft/>
                LEFT
              </button>

              <button
                className={`aero-indicator-button ${hazards?"active":""}`}
                onClick={()=>toggleHazards(!hazards)}
              >
                <AlertTriangle/>
                HAZARDS
              </button>

              <button
                className={`aero-indicator-button ${rightSignal?"active":""}`}
                onClick={()=>toggleRight(!rightSignal)}
              >
                <ArrowRight/>
                RIGHT
              </button>
            </div>

            <div className="aero-demo-note">
              Only one direction can be active at a time. Hazard lights disable
              individual indicators.
            </div>
          </article>

          <article className="aero-lab-card">
            <div className="aero-lab-heading">
              <h3>Comfort & Preferences</h3>
              <span>SETTINGS</span>
            </div>

            <Toggle
              title="Cruise Control"
              description="Virtual cruise-control status"
              value={cruise}
              onChange={setCruise}
              icon={Gauge}
            />

            <Toggle
              title="Sound"
              description="Virtual sound preference"
              value={sound}
              onChange={setSound}
              icon={Radio}
            />

            <div className="aero-toggle-row">
              <div className="aero-toggle-info">
                <div className="aero-toggle-icon"><Gauge size={19}/></div>
                <div>
                  <b>Speed Unit</b>
                  <small>Choose display units</small>
                </div>
              </div>
              <div className="aero-unit-selector">
                <button
                  className={units==="KM/H"?"active":""}
                  onClick={()=>setUnits("KM/H")}
                >KM/H</button>
                <button
                  className={units==="MPH"?"active":""}
                  onClick={()=>setUnits("MPH")}
                >MPH</button>
              </div>
            </div>
          </article>

          <article className="aero-lab-card">
            <div className="aero-lab-heading">
              <h3>Current Light Status</h3>
              <span>OVERVIEW</span>
            </div>

            {[
              ["Front light",headlight],
              ["Rear light",taillight],
              ["Daylight",daylight],
              ["Brake light",brake],
              ["Left indicator",leftSignal],
              ["Right indicator",rightSignal],
              ["Hazard lights",hazards]
            ].map(([name,value])=>(
              <div className="aero-device-row" key={name}>
                <span>{name}</span>
                <b style={{color:value?"#80d9b9":"#8096a8"}}>
                  {value?"ON":"OFF"}
                </b>
              </div>
            ))}
          </article>

          <p className="aero-demo-note">
            These controls currently change the AERONIX interface only.
            Actual Bluetooth commands require verified scooter-specific
            command support; no real scooter settings are being written.
          </p>
        </section>
      )}

      {/* FLASH CENTER - NO DE/US MOTOR */}

      {page==="flash"&&(
        <section className="aero-page">
          <div className="aero-flash-top">
            <button onClick={()=>setPage("dashboard")}>
              <ChevronLeft size={16}/> DASHBOARD
            </button>
            <span>FLASH CENTER</span>
          </div>

          <div className="aero-flash-heading">
            <span className="flow-eyebrow">{scooter.name} / VIRTUAL</span>
            <h1>Firmware Center</h1>
            <p>Select the virtual firmware operation.</p>
          </div>

          {!accepted?(
            <article className="aero-flash-card">
              <ShieldCheck size={30}/>
              <h2>Demo Environment</h2>
              <p>
                This is a visual flash simulation. No firmware is transferred
                or written to the scooter.
              </p>
              <label style={{display:"flex",gap:10,alignItems:"center",marginTop:15}}>
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={e=>setAccepted(e.target.checked)}
                />
                I understand this is a simulation.
              </label>
            </article>
          ):(
            <article className="aero-flash-card">
              <div className="aero-lab-heading">
                <h3>Firmware Selection</h3>
                <span>VIRTUAL ONLY</span>
              </div>

              <button
                className={`aero-flash-option ${flashType==="PERFORMANCE"?"active":""}`}
                onClick={()=>setFlashType("PERFORMANCE")}
              >
                <div>
                  <b>PERFORMANCE FLASH</b>
                  <small>Virtual performance firmware process</small>
                </div>
                {flashType==="PERFORMANCE"&&<CheckCircle2/>}
              </button>

              <button
                className={`aero-flash-option ${flashType==="STOCK"?"active":""}`}
                onClick={()=>setFlashType("STOCK")}
              >
                <div>
                  <b>STOCK FLASH</b>
                  <small>Virtual original firmware restore process</small>
                </div>
                {flashType==="STOCK"&&<CheckCircle2/>}
              </button>

              <div className="aero-flash-version">
                <label>
                  VCU VERSION
                  <select value={vcu} onChange={e=>setVcu(e.target.value)}>
                    <option>VCU 1.6.2</option>
                    <option>VCU 1.6.4</option>
                  </select>
                </label>

                <label>
                  MCU VERSION
                  <select value={mcu} onChange={e=>setMcu(e.target.value)}>
                    <option>MCU 1.5.7</option>
                    <option>MCU 1.6.0</option>
                    <option>MCU 1.6.2</option>
                  </select>
                </label>
              </div>

              <button className="flow-primary" onClick={()=>beginFlash(flashType)}>
                START {flashType==="STOCK"?"STOCK":"PERFORMANCE"} FLASH →
              </button>

              <p className="aero-demo-note">
                Game motor profiles DE and US are independent from this menu.
                Flash selection does not change them.
              </p>
            </article>
          )}
        </section>
      )}

      {/* FLASH PROGRESS */}

      {page==="flash-running"&&(
        <section className="aero-page">
          <div className="aero-flash-top">
            <span>AERONIX / VIRTUAL PROCESS</span>
          </div>

          <article className="aero-flash-card">
            <span className="flow-eyebrow">FLASH SIMULATION</span>

            <h1>
              {flashCancelled?"Cancelled":
               flashFinished?"Completed":
               flashType==="STOCK"?"Restoring Stock":"Applying Performance"}
            </h1>

            <p>
              {flashType==="STOCK"?"Original Stock Firmware":"Performance Firmware"}
            </p>

            <div className="aero-flash-progress">
              <i style={{width:flashProgress+"%"}}/>
            </div>

            <div className="run-progress-head">
              <span>PROCESS</span>
              <b>{flashProgress}%</b>
            </div>

            {flashRunning&&(
              <button className="aero-flash-cancel" onClick={cancelFlash}>
                CANCEL PROCESS
              </button>
            )}

            {(flashFinished||flashCancelled)&&(
              <div className="aero-flash-result" style={{marginTop:18}}>
                {flashFinished&&<CheckCircle2 size={35}/>}
                <h2>{flashCancelled?"Process cancelled":"Demo complete"}</h2>
                <p>
                  {flashCancelled
                    ?"The virtual process was cancelled."
                    :flashType==="STOCK"
                    ?"Virtual stock flash completed."
                    :"Virtual performance flash completed."}
                </p>

                <button className="flow-primary" onClick={()=>setPage("dashboard")}>
                  BACK TO DASHBOARD →
                </button>

                <button
                  className="flow-secondary"
                  style={{marginTop:10}}
                  onClick={()=>{setAccepted(true);setPage("flash")}}
                >
                  BACK TO FLASH CENTER
                </button>
              </div>
            )}
          </article>
        </section>
      )}

      {/* NAVIGATION */}

      <nav className="aero-bottom-nav">
        {nav.map(([id,symbol,label])=>(
          <button
            key={id}
            className={page===id?"active":""}
            onClick={()=>{
              setGas(false);
              setPage(id);
              if(id==="flash")setAccepted(false);
            }}
          >
            <span>{symbol}</span>
            <small>{label}</small>
          </button>
        ))}
      </nav>

      <footer className="aero-disclaimer">
        AERONIX · VIRTUAL ENVIRONMENT · NO FIRMWARE WRITES
      </footer>
    </main>
  );
}
