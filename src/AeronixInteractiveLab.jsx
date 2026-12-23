
import React, { useEffect, useMemo, useState } from "react";
import {
  Activity, Gauge, SlidersHorizontal, Sparkles,
  RotateCcw, ShieldCheck, Battery, Thermometer,
  Zap, Radio
} from "lucide-react";

const CSS = `
.lab-wrap{display:grid;gap:14px;color:#e8f4fc}
.lab-intro{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin:4px 0}
.lab-intro h2{font:600 clamp(23px,3vw,31px) 'Space Grotesk';letter-spacing:-.05em;margin:8px 0 5px}
.lab-intro p{margin:0;color:#879aaa;font-size:11px;line-height:1.6}
.lab-demo-pill,.lab-live-tag{display:inline-flex;align-items:center;gap:7px;border:1px solid #31516a;border-radius:20px;padding:8px 11px;color:#a8dafa;font:8px monospace;letter-spacing:.13em;white-space:nowrap}
.lab-demo-pill span,.lab-live-tag span{width:6px;height:6px;border-radius:50%;background:#75d8b1;box-shadow:0 0 10px #75d8b1}
.lab-hero{padding:20px 22px;position:relative;overflow:hidden}
.lab-hero:after{content:"";position:absolute;width:280px;height:280px;right:-110px;top:-180px;border-radius:50%;background:var(--lab-accent);opacity:.09;filter:blur(55px);pointer-events:none}
.lab-hero-top{display:flex;justify-content:space-between;align-items:center;gap:12px}
.lab-hero-top h3{font:600 19px 'Space Grotesk';margin:7px 0 0}
.lab-cockpit{display:flex;align-items:center;gap:35px;padding:22px 10px 15px}
.lab-gauge{width:180px;height:180px;flex:0 0 auto;padding:8px;border-radius:50%;background:conic-gradient(var(--lab-accent) var(--progress),#233744 0);box-shadow:0 0 35px color-mix(in srgb,var(--lab-accent) 20%,transparent);animation:lab-pulse 4s infinite}
.lab-gauge-inner{width:100%;height:100%;border:1px solid #2c4556;border-radius:50%;background:radial-gradient(circle at 50% 30%,#1b2c3a,#080e14 72%);display:flex;flex-direction:column;align-items:center;justify-content:center}
.lab-gauge-inner span,.lab-gauge-inner small{font:8px monospace;letter-spacing:.15em;color:#8aa8bd}
.lab-gauge-inner b{font:600 58px/.98 'Space Grotesk';letter-spacing:-.08em;margin:6px 0}
.lab-stats{display:grid;grid-template-columns:repeat(3,minmax(90px,1fr));gap:22px;flex:1}
.lab-stats>div{display:grid;gap:7px}
.lab-stats span{font:8px monospace;letter-spacing:.14em;color:#8199ab}
.lab-stats b{font:600 25px 'Space Grotesk'}
.lab-stats b small{font:10px 'DM Sans';color:#8ba1b2}
.lab-stats i{height:5px;border-radius:5px;background:#243642;overflow:hidden}
.lab-stats i em{display:block;height:100%;border-radius:5px;background:var(--lab-accent);transition:width .3s}
.lab-muted{font-size:9px;color:#71889a}
.lab-preview-note{display:flex;align-items:center;gap:9px;border-top:1px solid #20313e;padding-top:13px;color:#91a9ba;font-size:9px}
.lab-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.lab-card{padding:20px;min-width:0}
.lab-card .panel-top{margin-bottom:17px}
.mode-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.mode-tile{min-height:77px;display:grid;grid-template-columns:12px 1fr;grid-template-rows:auto auto;align-content:center;column-gap:9px;row-gap:4px;text-align:left;padding:11px;border:1px solid #293c49;border-radius:9px;background:#0d1720;color:#e8f4fc;transition:.2s;cursor:pointer}
.mode-tile:hover,.mode-tile.active{border-color:var(--mode-color);background:color-mix(in srgb,var(--mode-color) 9%,#0d1720);transform:translateY(-1px)}
.mode-dot{grid-row:1/3;align-self:center;width:8px;height:8px;border-radius:50%;background:var(--mode-color);box-shadow:0 0 12px var(--mode-color)}
.mode-tile b{font:600 10px 'Space Grotesk';letter-spacing:.12em}
.mode-tile small{font-size:8px;color:#7f93a3}
.lab-control{margin-top:20px}
.lab-control-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
.lab-control-head label{font-size:10px;color:#b9c9d5}
.lab-control-head b{font:600 11px monospace;color:var(--lab-accent)}
.lab-control input[type=range]{width:100%;accent-color:var(--lab-accent);cursor:pointer}
.lab-scale{display:flex;justify-content:space-between;color:#637c8e;font:8px monospace;letter-spacing:.1em;margin-top:5px}
.field-value{display:flex;align-items:flex-end;justify-content:space-between;margin:24px 0 14px;gap:12px}
.field-value b{font:600 46px/.9 'Space Grotesk';letter-spacing:-.06em;color:#e8f4fc}
.field-value b small{font-size:16px;color:var(--lab-accent)}
.field-value span{font:8px monospace;letter-spacing:.1em;color:#d9b77d}
.field-range{width:100%;height:8px;appearance:none;border-radius:8px;background:linear-gradient(90deg,#4c9fdb,var(--lab-accent));outline:none;cursor:pointer}
.field-range::-webkit-slider-thumb{appearance:none;width:21px;height:21px;border-radius:50%;background:#e8f7ff;border:4px solid var(--lab-accent);box-shadow:0 0 0 5px color-mix(in srgb,var(--lab-accent) 18%,transparent),0 0 17px var(--lab-accent)}
.field-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#e8f7ff;border:4px solid var(--lab-accent)}
.field-ticks{display:flex;justify-content:space-between;margin-top:12px;color:#8197a8;font:8px monospace}
.field-track-caption{display:flex;align-items:center;gap:8px;margin-top:17px;color:#88a0b2;font-size:9px}
.field-track-dot{width:7px;height:7px;border-radius:50%;background:var(--lab-accent);box-shadow:0 0 10px var(--lab-accent)}
.lab-warning{display:flex;gap:9px;margin-top:17px;padding:11px;border:1px solid #59482d;border-radius:8px;background:#241d14;color:#c5a979;font-size:9px;line-height:1.6}
.lab-color-row{display:flex;align-items:center;gap:10px;margin-top:17px;color:#8fa4b4;font-size:9px;flex-wrap:wrap}
.lab-color-row>span{margin-right:auto}
.color-dot{width:17px;height:17px;border-radius:50%;border:2px solid #101820;outline:1px solid transparent;cursor:pointer}
.color-dot.chosen{outline-color:#e5f4ff;transform:scale(1.13)}
.lab-telemetry{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.lab-telemetry-item{padding:12px;border:1px solid #223441;border-radius:9px;background:linear-gradient(145deg,#101d28,#0b131b);display:grid;gap:7px;min-width:0}
.lab-telemetry-item span{font:8px monospace;letter-spacing:.1em;color:#829aaa}
.lab-telemetry-item strong{font:600 19px 'Space Grotesk'}
.lab-telemetry-item small{font-size:8px;color:#71889a}
.lab-bottom-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:13px 15px;border:1px solid #223441;border-radius:10px;background:#0c151e}
.lab-bottom-row>div{display:flex;align-items:center;gap:10px;color:var(--lab-accent)}
.lab-bottom-row>div span{display:grid;gap:4px}
.lab-bottom-row b{font-size:10px;color:#d5e2eb}
.lab-bottom-row small{font-size:8px;color:#7f94a4}
.lab-bottom-row button{display:inline-flex;align-items:center;gap:7px;cursor:pointer}
@keyframes lab-pulse{50%{filter:brightness(1.15);transform:scale(1.012)}}
@media(max-width:850px){.lab-grid{grid-template-columns:1fr}}
@media(max-width:600px){
.lab-intro{align-items:flex-start;flex-direction:column}
.lab-cockpit{flex-direction:column;align-items:center;gap:20px}
.lab-gauge{width:158px;height:158px}
.lab-gauge-inner b{font-size:50px}
.lab-stats{width:100%;gap:10px}
.lab-stats b{font-size:20px}
.lab-card{padding:15px}
.field-ticks{font-size:7px}
.lab-bottom-row{align-items:flex-start;flex-wrap:wrap}
.lab-telemetry{grid-template-columns:1fr 1fr}
.lab-telemetry-item:last-child{grid-column:1/-1}
}
`;

const MODES = [
  {id:"calm",name:"CALM",detail:"Ruhige Cockpit-Ansicht",color:"#8ce0c0"},
  {id:"daily",name:"DAILY",detail:"Ausgewogene Demo-Ansicht",color:"#82caff"},
  {id:"sport",name:"SPORT",detail:"Dynamische Demo-Ansicht",color:"#c5a6ff"},
  {id:"custom",name:"CUSTOM",detail:"Eigene Darstellung",color:"#ffc78a"}
];

const COLORS = ["#82caff","#8ce0c0","#c5a6ff","#ffc78a","#ff8e9e"];

export default function DemoLab({vehicle="G3 MAX"}) {
  const [mode,setMode] = useState("daily");
  const [fieldVisual,setFieldVisual] = useState(30);
  const [response,setResponse] = useState(55);
  const [regen,setRegen] = useState(25);
  const [slewVisual,setSlewVisual] = useState(50);
  const [accent,setAccent] = useState("#82caff");
  const [running,setRunning] = useState(true);
  const [tick,setTick] = useState(0);

  useEffect(()=>{
    if(!running) return undefined;
    const timer = window.setInterval(()=>setTick(v=>v+1),1400);
    return ()=>window.clearInterval(timer);
  },[running]);

  const active = MODES.find(m=>m.id===mode) || MODES[1];
  const preview = useMemo(()=>Math.round(response*.6+regen*.4),[response,regen]);

  const telemetry = useMemo(()=>({
    speed:Math.max(12,Math.min(42,Math.round(18+preview/5+Math.sin(tick*.7)*3))),
    battery:Math.max(72,86-Math.floor(tick/5)),
    temperature:Math.round(31+Math.abs(Math.sin(tick*.45))*8),
    progress:Math.min(100,48+preview/2)
  }),[preview,tick]);

  function reset(){
    setMode("daily");
    setFieldVisual(30);
    setResponse(55);
    setRegen(25);
    setSlewVisual(50);
    setAccent("#82caff");
    setRunning(true);
    setTick(0);
  }

  return <>
    <style>{CSS}</style>
    <section className="lab-wrap" style={{"--lab-accent":accent}}>
      <div className="lab-intro">
        <div>
          <div className="eyebrow"><span className="eyebrow-line"/> AERONIX INTERACTIVE LAB</div>
          <h2>Dein Cockpit. Dein Look.</h2>
          <p>Interaktive Oberfläche mit animierten Beispieldaten. Alle Regler verändern ausschließlich diese Vorschau.</p>
        </div>
        <span className="lab-demo-pill"><span/> DEMO ONLY</span>
      </div>

      <article className="panel lab-hero">
        <div className="lab-hero-top">
          <div><span className="eyebrow">COCKPIT PREVIEW · {vehicle}</span><h3>{active.name} MODE</h3></div>
          <div className="lab-live-tag"><span/>{running?"PREVIEW ACTIVE":"PREVIEW PAUSED"}</div>
        </div>
        <div className="lab-cockpit">
          <div className="lab-gauge" style={{"--progress":`${telemetry.progress}%`}}>
            <div className="lab-gauge-inner">
              <span>DEMO SPEED</span><b>{telemetry.speed}</b><small>KM/H · SIMULIERT</small>
            </div>
          </div>
          <div className="lab-stats">
            <div><span>BATTERY</span><b>{telemetry.battery}<small>%</small></b><i><em style={{width:`${telemetry.battery}%`}}/></i></div>
            <div><span>MOTOR STATUS</span><b>{telemetry.temperature}<small> °C</small></b><small className="lab-muted">Beispieltemperatur</small></div>
            <div><span>MODE</span><b>{active.name}</b><small className="lab-muted">Nur visuelle Auswahl</small></div>
          </div>
        </div>
        <div className="lab-preview-note"><ShieldCheck size={15}/> Keine Verbindung zur Motorsteuerung. Es werden keine Controller-Befehle gesendet.</div>
      </article>

      <div className="lab-telemetry">
        <div className="lab-telemetry-item"><span><Gauge size={12}/> SIM SPEED</span><strong>{telemetry.speed} km/h</strong><small>Animierter Demo-Wert</small></div>
        <div className="lab-telemetry-item"><span><Battery size={12}/> BATTERY</span><strong>{telemetry.battery}%</strong><small>Fiktive Anzeige</small></div>
        <div className="lab-telemetry-item"><span><Thermometer size={12}/> TEMP</span><strong>{telemetry.temperature} °C</strong><small>Keine echte Messung</small></div>
      </div>

      <div className="lab-grid">
        <article className="panel lab-card">
          <div className="panel-top"><div><div className="eyebrow">RIDE PROFILES</div><h2>Fahrmodi</h2></div><Gauge size={18}/></div>
          <div className="mode-grid">
            {MODES.map(m=><button key={m.id} type="button" className={mode===m.id?"mode-tile active":"mode-tile"} style={{"--mode-color":m.color}} onClick={()=>{setMode(m.id);setAccent(m.color);}}>
              <span className="mode-dot"/><b>{m.name}</b><small>{m.detail}</small>
            </button>)}
          </div>

          <div className="lab-control">
            <div className="lab-control-head"><label>Reaktions-Animation</label><b>{response}%</b></div>
            <input type="range" min="0" max="100" value={response} onChange={e=>setResponse(Number(e.target.value))}/>
            <div className="lab-scale"><span>SOFT</span><span>SMOOTH</span><span>QUICK</span></div>
          </div>
          <div className="lab-control">
            <div className="lab-control-head"><label>Rekuperations-Anzeige</label><b>{regen}%</b></div>
            <input type="range" min="0" max="100" value={regen} onChange={e=>setRegen(Number(e.target.value))}/>
            <div className="lab-scale"><span>LOW</span><span>MID</span><span>HIGH</span></div>
          </div>
          <div className="lab-control">
            <div className="lab-control-head"><label>Current-Slew Visualizer</label><b>{slewVisual}%</b></div>
            <input type="range" min="0" max="100" value={slewVisual} onChange={e=>setSlewVisual(Number(e.target.value))}/>
            <div className="lab-scale"><span>SOFT CURVE</span><span>MEDIUM</span><span>FAST CURVE</span></div>
          </div>
        </article>

        <article className="panel lab-card">
          <div className="panel-top"><div><div className="eyebrow">FIELD VISUALIZER</div><h2>Field-Weakening Vorschau</h2></div><SlidersHorizontal size={18}/></div>
          <div className="field-value"><b>{fieldVisual}<small> A</small></b><span>DEMO-WERT · NICHT AKTIV</span></div>
          <input className="field-range" type="range" min="25" max="32" step="1" value={fieldVisual} onChange={e=>setFieldVisual(Number(e.target.value))}/>
          <div className="field-ticks">{[25,26,27,28,29,30,31,32].map(v=><span key={v}>{v} A</span>)}</div>
          <div className="field-track-caption"><span className="field-track-dot"/>Vorschau-Regler · nur grafische Demonstration</div>
          <div className="lab-warning"><Activity size={15}/> Diese Skala ist ausschließlich eine UI-Demonstration. Sie stellt keine Controller-Empfehlung dar und sendet keine Werte an den Scooter.</div>
          <div className="lab-color-row">
            <span>Akzentfarbe</span>
            {COLORS.map(c=><button key={c} type="button" aria-label="Akzentfarbe wählen" className={accent===c?"color-dot chosen":"color-dot"} style={{background:c}} onClick={()=>setAccent(c)}/>)}
          </div>
        </article>
      </div>

      <div className="lab-bottom-row">
        <div><Sparkles size={16}/><span><b>Live UI Preview</b><small>Alle Werte sind simuliert.</small></span></div>
        <div>
          <button type="button" className="outline-btn" onClick={()=>setRunning(v=>!v)}><Radio size={14}/>{running?"Pause":"Start"}</button>
          <button type="button" className="outline-btn" onClick={reset}><RotateCcw size={14}/> Zurücksetzen</button>
        </div>
      </div>
    </section>
  </>;
}
