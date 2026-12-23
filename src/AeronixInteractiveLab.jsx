
import React, { useEffect, useState } from "react";
import {
  Activity, Battery, Thermometer, Zap, Cpu,
  ShieldCheck, Play, Pause, RotateCcw, X,
  CheckCircle2, Loader2, AlertTriangle, Gauge
} from "lucide-react";

const styles = `
.aeronix-lab{color:#eaf4ff;display:grid;gap:15px;font-family:inherit;min-width:0}
.aeronix-lab *{box-sizing:border-box}
.aeronix-lab .panel{background:linear-gradient(145deg,#101d2a,#09121b);border:1px solid #253b4d;border-radius:13px;padding:17px;min-width:0}
.aeronix-lab .eyebrow{font:9px monospace;letter-spacing:2px;color:#75bfe9}
.aeronix-lab h2{font-size:27px;margin:8px 0 5px;letter-spacing:-1px}
.aeronix-lab h3{font-size:16px;margin:6px 0 16px}
.aeronix-lab p{font-size:11px;color:#91a7b9;line-height:1.6;margin:0}
.aeronix-lab .top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.aeronix-lab .tag{font:9px monospace;color:#85d5ff;border:1px solid #31546c;border-radius:30px;padding:8px 11px}
.aeronix-lab .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.aeronix-lab .stat{background:#0b1722;border:1px solid #233b4c;border-radius:9px;padding:12px;min-width:0}
.aeronix-lab .stat span{font:9px monospace;color:#89a3b8;display:block;margin-bottom:9px}
.aeronix-lab .stat strong{font-size:22px;letter-spacing:-1px;overflow-wrap:anywhere}
.aeronix-lab .stat small{font-size:10px;color:#8da5b8}
.aeronix-lab .meter{height:5px;background:#243744;border-radius:9px;margin-top:10px;overflow:hidden}
.aeronix-lab .meter i{height:100%;display:block;background:linear-gradient(90deg,#398ac5,#8bdcff);border-radius:9px;transition:width .3s}
.aeronix-lab .control{margin-top:19px}
.aeronix-lab .control-head{display:flex;justify-content:space-between;gap:10px;font-size:11px;margin-bottom:11px}
.aeronix-lab .control-head strong{color:#80ceff;font-family:monospace}
.aeronix-lab input[type=range]{width:100%;accent-color:#69c7ff;cursor:pointer}
.aeronix-lab .scale{display:flex;justify-content:space-between;color:#7891a5;font:9px monospace;margin-top:8px}
.aeronix-lab .bigvalue{font-size:47px;font-weight:700;letter-spacing:-3px;color:#86d3ff}
.aeronix-lab .bigvalue small{font-size:15px;color:#91aabd}
.aeronix-lab .warning{display:flex;gap:9px;background:#241e15;border:1px solid #66502e;border-radius:8px;padding:11px;color:#d7bd91;font-size:10px;line-height:1.5;margin-top:15px}
.aeronix-lab .safe{display:flex;gap:8px;color:#94b6a8;font-size:10px;margin-top:14px;line-height:1.5}
.aeronix-lab .modes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.aeronix-lab .mode{padding:12px;border:1px solid #304658;border-radius:8px;background:#0b1722;color:#dcecff;text-align:left;cursor:pointer}
.aeronix-lab .mode.active{border-color:#70caff;background:#122b3e}
.aeronix-lab .mode b{display:block;font-size:10px;margin-bottom:5px}
.aeronix-lab .mode small{font-size:9px;color:#8ca5b9}
.aeronix-lab .flash{position:relative;overflow:hidden}
.aeronix-lab .flash.running{border-color:#398cc0;box-shadow:0 0 30px #328ac020}
.aeronix-lab .flash.cancelled{border-color:#a34e58;animation:labglitch .3s linear 2}
.aeronix-lab .flash.complete{border-color:#388e72}
.aeronix-lab .flashbar{height:11px;border-radius:20px;background:#1d3040;overflow:hidden;margin:17px 0 10px}
.aeronix-lab .flashbar i{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#3389c9,#8de0ff);box-shadow:0 0 15px #65caff;transition:width .3s}
.aeronix-lab .flashvalue{font-size:45px;font-weight:700;letter-spacing:-3px;color:#83d2ff}
.aeronix-lab .logs{display:grid;gap:10px;margin-top:18px}
.aeronix-lab .log{display:flex;align-items:center;gap:9px;color:#a6bac9;font-size:10px}
.aeronix-lab .log svg{width:15px;height:15px;flex-shrink:0}
.aeronix-lab .actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:17px}
.aeronix-lab button.action{flex:1;min-width:110px;min-height:39px;border:1px solid #37617c;background:#10273a;color:#ccecff;border-radius:7px;display:flex;align-items:center;justify-content:center;gap:7px;font-size:10px;cursor:pointer}
.aeronix-lab button.primary{background:linear-gradient(110deg,#176a9e,#258fc9);border-color:#4caee7;color:white}
.aeronix-lab button.danger{border-color:#85434b;background:#2b151c;color:#ffb5bb}
.aeronix-lab button:disabled{opacity:.4;cursor:not-allowed}
.aeronix-lab .status{font:9px monospace;letter-spacing:1px;padding:7px 10px;border-radius:20px;background:#142b3b;color:#8bd5ff}
.aeronix-lab .flash-footer{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px}
@keyframes labglitch{0%{transform:translateX(0);filter:none}25%{transform:translateX(-2px);filter:hue-rotate(35deg)}50%{transform:translateX(2px);filter:brightness(1.5)}100%{transform:translateX(0);filter:none}}
@media(max-width:540px){
 .aeronix-lab .panel{padding:14px}
 .aeronix-lab .grid{grid-template-columns:1fr 1fr}
 .aeronix-lab .stat:last-child{grid-column:1/-1}
 .aeronix-lab h2{font-size:23px}
 .aeronix-lab .bigvalue{font-size:40px}
}
`;

const stages = [
  "Demo-Engine initialisieren",
  "Demo-Paket vorbereiten",
  "Integritätsprüfung simulieren",
  "Virtuellen Flash-Vorgang simulieren",
  "Demo-Abschluss vorbereiten"
];

export default function AeronixInteractiveLab({vehicle = "G3 MAX"}) {
  const [selectedVehicle,setSelectedVehicle] = useState(vehicle);
  const [field,setField] = useState(60);
  const [slew,setSlew] = useState(50);
  const [response,setResponse] = useState(55);
  const [mode,setMode] = useState("DAILY");
  const [battery,setBattery] = useState(88);
  const [temperature,setTemperature] = useState(42);
  const [progress,setProgress] = useState(0);
  const [flashState,setFlashState] = useState("idle");
  const [paused,setPaused] = useState(false);

  useEffect(()=>{
    if(flashState !== "running" || paused) return;
    const timer = setInterval(()=>{
      setProgress(old=>{
        const next=Math.min(100,old+2);
        if(next>=100) setFlashState("complete");
        return next;
      });
    },180);
    return ()=>clearInterval(timer);
  },[flashState,paused]);

  useEffect(()=>{
    if(flashState !== "running") return;
    const timer=setInterval(()=>{
      setTemperature(value=>Math.min(68,Math.max(38,value+(Math.random()>.5?1:-1))));
    },1200);
    return ()=>clearInterval(timer);
  },[flashState]);

  const startFlash=()=>{
    setProgress(0);
    setPaused(false);
    setTemperature(42);
    setFlashState("running");
  };

  const cancelFlash=()=>{
    setFlashState("cancelled");
    setPaused(false);
  };

  const reset=()=>{
    setProgress(0);
    setFlashState("idle");
    setPaused(false);
    setTemperature(42);
    setBattery(88);
    setField(60);
    setSlew(50);
    setResponse(55);
    setMode("DAILY");
  };

  const stageIndex=Math.min(stages.length-1,Math.floor(progress/21));
  const statusText={
    idle:"READY",
    running:paused?"PAUSED":"SIMULATION RUNNING",
    cancelled:"CANCELLED",
    complete:"DEMO COMPLETE"
  }[flashState];

  return (
    <>
      <style>{styles}</style>
      <main className="aeronix-lab">
        <header className="top">
          <div>
            <div className="eyebrow">AERONIX / PERFORMANCE SYSTEM</div>
            <h2>Interactive Lab</h2>
            <p>Dashboard, Visualizer und virtueller Flash-Simulator.</p>
          </div>
          <span className="tag">● DEMO ONLY</span>
        </header>

        <section className="panel">
          <div className="top">
            <div><div className="eyebrow">VEHICLE CONFIGURATION</div><h3>{selectedVehicle}</h3></div>
            <Cpu color="#80cfff"/>
          </div>
          <div className="modes">
            {["ZT3 PRO","G3 MAX"].map(v=>
              <button key={v} className={"mode "+(selectedVehicle===v?"active":"")} onClick={()=>setSelectedVehicle(v)}>
                <b>{v}</b><small>Demo-Profil auswählen</small>
              </button>
            )}
          </div>
        </section>

        <section className="grid">
          <div className="stat"><span><Battery size={12}/> BATTERY</span><strong>{battery}%</strong><div className="meter"><i style={{width:battery+"%"}}/></div></div>
          <div className="stat"><span><Thermometer size={12}/> MOTOR TEMP</span><strong>{temperature}°<small>C</small></strong><div className="meter"><i style={{width:temperature+"%"}}/></div></div>
          <div className="stat"><span><Activity size={12}/> LOAD</span><strong>{Math.round(30+response*.35)}<small>%</small></strong><div className="meter"><i style={{width:(30+response*.35)+"%"}}/></div></div>
        </section>

        <section className="panel">
          <div className="eyebrow">FIELD WEAKENING / VISUALIZER</div>
          <h3>Field-Weakening Control</h3>
          <div className="bigvalue">{field}<small> / 100</small></div>
          <div className="control">
            <div className="control-head"><label>Demo-Regler</label><strong>{field}%</strong></div>
            <input aria-label="Field Weakening Demo" type="range" min="0" max="100" value={field} onChange={e=>setField(+e.target.value)}/>
            <div className="scale"><span>MIN</span><span>50</span><span>MAX</span></div>
          </div>
          <div className="meter"><i style={{width:field+"%"}}/></div>
          <div className="safe"><ShieldCheck size={15}/> Nur eine grafische Simulation. Keine echten Motorparameter oder Controller-Befehle.</div>
        </section>

        <section className="panel">
          <div className="eyebrow">RIDE RESPONSE</div>
          <h3>Interactive Controls</h3>
          <div className="modes">
            {["CALM","DAILY","SPORT","CUSTOM"].map(v=>
              <button key={v} className={"mode "+(mode===v?"active":"")} onClick={()=>setMode(v)}>
                <b>{v}</b><small>Nur Demo-Profil</small>
              </button>
            )}
          </div>
          <div className="control">
            <div className="control-head"><label>Response Visualizer</label><strong>{response}%</strong></div>
            <input aria-label="Response Visualizer" type="range" min="0" max="100" value={response} onChange={e=>setResponse(+e.target.value)}/>
            <div className="scale"><span>SOFT</span><span>SMOOTH</span><span>QUICK</span></div>
          </div>
          <div className="control">
            <div className="control-head"><label>Current-Slew Visualizer</label><strong>{slew}%</strong></div>
            <input aria-label="Current Slew Visualizer" type="range" min="0" max="100" value={slew} onChange={e=>setSlew(+e.target.value)}/>
            <div className="scale"><span>SMOOTH</span><span>MID</span><span>FAST</span></div>
          </div>
        </section>

        <section className={"panel flash "+flashState}>
          <div className="top">
            <div>
              <div className="eyebrow">AERONIX FLASH ENGINE</div>
              <h3>Firmware Flash Simulator</h3>
            </div>
            <span className="status">{statusText}</span>
          </div>

          <p>Virtueller Flash-Ablauf mit animierter Fortschrittsanzeige und abbrechbarer Demo. Es wird keine Firmware übertragen.</p>

          <div style={{marginTop:20}}>
            <div className="top">
              <span className="eyebrow">SIMULATION PROGRESS</span>
              <strong className="flashvalue">{progress}%</strong>
            </div>
            <div className="flashbar"><i style={{width:progress+"%"}}/></div>
            <div className="scale"><span>START</span><span>PROCESS</span><span>FINISH</span></div>
          </div>

          <div className="logs">
            {stages.map((stage,index)=>{
              const done=flashState==="complete" || (flashState==="running" && index<stageIndex) || (flashState==="cancelled" && index<stageIndex);
              const active=flashState==="running" && index===stageIndex;
              return <div className="log" key={stage}>
                {done?<CheckCircle2 color="#70d9ae"/>:active?<Loader2 color="#75cfff" className="spin"/>:<Activity color="#526a7c"/>}
                <span>{stage}</span>
                {active&&<span style={{marginLeft:"auto",color:"#78cfff"}}>ACTIVE</span>}
              </div>;
            })}
          </div>

          {flashState==="cancelled"&&<div className="warning"><X size={15}/> DEMO ABGEBROCHEN – Der virtuelle Vorgang wurde gestoppt. Es wurde nichts auf einen Scooter geschrieben.</div>}
          {flashState==="complete"&&<div className="safe"><CheckCircle2 size={16}/> Simulation erfolgreich beendet. Kein echter Flash-Vorgang durchgeführt.</div>}

          <div className="flash-footer">
            <span className="eyebrow">TARGET: {selectedVehicle} · VIRTUAL</span>
            <span className="eyebrow">NO HARDWARE CONNECTION</span>
          </div>

          <div className="actions">
            {flashState==="idle"||flashState==="cancelled"||flashState==="complete"?
              <button className="action primary" onClick={startFlash}><Play size={14}/> Demo starten</button>:
              <>
                <button className="action" onClick={()=>setPaused(v=>!v)}>{paused?<Play size={14}/>:<Pause size={14}/>} {paused?"Fortsetzen":"Pause"}</button>
                <button className="action danger" onClick={cancelFlash}><X size={14}/> Abbrechen</button>
              </>
            }
            <button className="action" onClick={reset}><RotateCcw size={14}/> Reset</button>
          </div>
        </section>

        <div className="warning"><AlertTriangle size={15}/> Sämtliche Anzeigen, Profile und Flash-Abläufe sind Demos. Keine Bluetooth-Verbindung, keine Firmware-Übertragung und keine Änderung am Scooter.</div>
      </main>
    </>
  );
}

