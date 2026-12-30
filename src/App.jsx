
import React, { useRef, useState } from "react";

const COLORS = [
  ["Original", "#f5f5f2"], ["Ice Blue", "#65dfff"],
  ["Electric Blue", "#168cff"], ["Ocean", "#25c9ed"],
  ["Neon Green", "#51ff8a"], ["Lime", "#c5ff38"],
  ["Racing Red", "#ff424b"], ["Crimson", "#ff557a"],
  ["Orange", "#ff9b45"], ["Gold", "#ffda65"],
  ["Purple", "#c18aff"], ["Violet", "#9b76ff"],
  ["Pink", "#ff83ce"], ["Turquoise", "#50f4df"],
  ["Silver", "#d5dce5"], ["White", "#ffffff"],
  ["Yellow", "#ffff36"], ["Stealth", "#aab3c1"],
  ["Mint", "#7dffcf"], ["Rainbow", "rainbow"]
];

const ELEMENTS = [
  {id:"clock",name:"Uhrzeit",symbol:"◷",color:"#f5f5f2"},
  {id:"speed",name:"Geschwindigkeit",symbol:"88",color:"#f5f5f2"},
  {id:"unit",name:"KM/H Anzeige",symbol:"km/h",color:"#f5f5f2"},
  {id:"battery",name:"Akkuanzeige",symbol:"▰",color:"#f5f5f2"},
  {id:"batteryText",name:"Akku Prozent",symbol:"87%",color:"#f5f5f2"},
  {id:"odo",name:"ODO Kilometer",symbol:"ODO",color:"#f5f5f2"},
  {id:"range",name:"Reichweite",symbol:"35 km",color:"#f5f5f2"},
  {id:"temperature",name:"Temperatur",symbol:"°C",color:"#f5f5f2"},
  {id:"cruise",name:"Tempomat",symbol:"◉",color:"#168cff"},
  {id:"left",name:"Blinker links",symbol:"←",color:"#ffb52e"},
  {id:"right",name:"Blinker rechts",symbol:"→",color:"#ffb52e"},
  {id:"call",name:"Anrufsymbol",symbol:"☎",color:"#51ff8a"},
  {id:"light",name:"Lichtsymbol",symbol:"☼",color:"#f5f5f2"},
  {id:"eco",name:"Eco-Modus",symbol:"ECO",color:"#51ff8a"},
  {id:"sport",name:"Sport-Modus",symbol:"S",color:"#ff424b"},
  {id:"bluetooth",name:"Bluetooth",symbol:"ᛒ",color:"#65dfff"},
  {id:"lock",name:"Schloss",symbol:"▣",color:"#65dfff"},
  {id:"warning",name:"Warnsymbol",symbol:"⚠",color:"#ffb52e"}
];

const TEXTURES = [
  ["Original Black","original"],
  ["Carbon Black","carbon"],
  ["Carbon Silver","silver"],
  ["Brushed Metal","metal"],
  ["Dark Titanium","titanium"],
  ["Midnight Blue","blue"],
  ["Pure Black","black"]
];

const BG = {
  original:"radial-gradient(#182b3e,#030508 80%)",
  carbon:"repeating-linear-gradient(45deg,#191d23 0px,#191d23 3px,#0b0d11 3px,#0b0d11 6px)",
  silver:"repeating-linear-gradient(45deg,#b9c0c9 0px,#b9c0c9 3px,#707985 3px,#707985 6px)",
  metal:"repeating-linear-gradient(0deg,#727c87,#c4cbd2 2px,#7b8590 4px,#b5bdc5 6px)",
  titanium:"radial-gradient(#596574,#171d25 80%)",
  blue:"radial-gradient(#164775,#030b18 80%)",
  black:"#030405"
};

const initial = {
  colors:Object.fromEntries(ELEMENTS.map(e=>[e.id,e.color])),
  enabled:Object.fromEntries(ELEMENTS.map(e=>[e.id,true])),
  background:"original",
  customBackground:"",
  startImage:"",
  logo:"AERONIX",
  startPreview:false
};

export default function App(){
  const [design,setDesign] = useState(initial);
  const [menu,setMenu] = useState("display");
  const [selected,setSelected] = useState("clock");
  const [message,setMessage] = useState("");
  const [saved,setSaved] = useState([]);
  const bgRef = useRef(null);
  const startRef = useRef(null);
  const importRef = useRef(null);

  const update = (key,value) =>
    setDesign(old=>({...old,[key]:value}));

  const setColor = (id,color) =>
    setDesign(old=>({
      ...old,
      colors:{...old.colors,[id]:color}
    }));

  const colorStyle = id => {
    const color = design.colors[id];
    return color==="rainbow"
      ? "ax-rainbow"
      : "";
  };

  function upload(refKey,file){
    const reader=new FileReader();
    reader.onload=()=>update(refKey,reader.result);
    reader.readAsDataURL(file);
  }

  function download(){
    const blob=new Blob([
      JSON.stringify({
        format:"AERONIX-G3-DESIGN",
        version:2,
        design
      },null,2)
    ],{type:"application/json"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;
    a.download="AERONIX-G3-DISPLAY.aeronix";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
    setMessage("Designdatei heruntergeladen.");
  }

  function importFile(file){
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        const data=JSON.parse(reader.result);
        if(data.format!=="AERONIX-G3-DESIGN") throw Error();
        setDesign({...initial,...data.design});
        setMessage("Design importiert.");
      }catch{
        setMessage("Ungültige Designdatei.");
      }
    };
    reader.readAsText(file);
  }

  function save(){
    setSaved(old=>[...old,{id:Date.now(),data:design}]);
    setMessage("Design gespeichert.");
  }

  const nav=[
    ["display","▣","Display"],
    ["colors","◉","Farben"],
    ["background","▧","Hintergrund"],
    ["start","✦","Startbild"],
    ["other","⚙","Weitere Elemente"],
    ["files","⇩","Dateien"]
  ];

  const activeElement=ELEMENTS.find(e=>e.id===selected);

  return(
    <main className="ax">
      <style>{`
        *{box-sizing:border-box}
        .ax{
          min-height:100vh;padding:16px;
          color:#f3f6fa;background:
          radial-gradient(ellipse at 50% 0%,#153653,transparent 55%),#05080e;
          font-family:Arial,sans-serif
        }
        .ax-header,.ax-main,.ax-nav,.ax-footer{
          max-width:1050px;margin:auto
        }
        .ax-header{
          display:flex;justify-content:space-between;
          align-items:center;padding:15px 0;
          border-bottom:1px solid #293d51
        }
        .ax-brand{font-size:25px;font-weight:900;letter-spacing:4px}
        .ax-brand small{display:block;font-size:9px;color:#8aa3b8;letter-spacing:2px;margin-top:5px}
        .ax-tag{padding:10px 13px;border-radius:20px;background:#102b40;color:#9ddcff;font-size:10px}
        .ax-nav{
          display:flex;gap:7px;overflow-x:auto;
          padding:18px 0;scrollbar-width:none
        }
        .ax-nav button{
          flex-shrink:0;border:1px solid #344d63;
          background:#101a27;border-radius:10px;
          padding:12px 15px;color:#aabed0;font-size:11px
        }
        .ax-nav button.active{background:#15517b;border-color:#51baff;color:white}
        .ax-main{display:grid;grid-template-columns:1fr 1fr;gap:15px;align-items:start}
        .ax-card{
          min-width:0;padding:17px;border-radius:20px;
          border:1px solid #34495c;
          background:linear-gradient(145deg,#192634,#0b111b)
        }
        .ax-card h2{font-size:16px;margin:0 0 18px}
        .ax-display-wrap{display:flex;justify-content:center;padding:10px}
        .ax-housing{
          width:min(100%,290px);padding:12px;
          border:2px solid #56616e;border-radius:42px;
          background:linear-gradient(145deg,#606c77,#202831 45%,#111820 80%,#4a5662);
          box-shadow:0 20px 40px #0009
        }
        .ax-screen{
          position:relative;overflow:hidden;
          width:100%;aspect-ratio:.72;
          border:5px solid #030405;border-radius:25px;
          background:#030405
        }
        .ax-bg{position:absolute;inset:0;z-index:0;background-size:cover;background-position:center}
        .ax-content{position:absolute;inset:0;z-index:1;color:white}
        .ax-clock{position:absolute;top:8%;width:100%;text-align:center;font-size:17px;font-weight:bold}
        .ax-status{position:absolute;top:19%;width:100%;display:flex;justify-content:center;gap:12px;font-size:15px}
        .ax-speed{position:absolute;top:27%;width:100%;text-align:center;font-size:clamp(85px,20vw,125px);font-weight:800;line-height:1}
        .ax-unit{text-align:center;font-size:16px}
        .ax-odo{position:absolute;top:65%;left:5%;right:5%;padding:8px;background:#777e875e;border-radius:8px;display:flex;justify-content:space-between;font-size:12px}
        .ax-range{position:absolute;top:75%;left:5%;right:5%;padding:10px;border-radius:12px;background:#e52b36;color:white;display:flex;justify-content:space-between;align-items:center}
        .ax-range strong{font-size:30px}
        .ax-logo{position:absolute;bottom:2%;width:100%;text-align:center;font-size:11px;font-weight:bold;letter-spacing:2px}
        .ax-rainbow{
          background:linear-gradient(90deg,red,orange,yellow,lime,cyan,blue,violet,red);
          background-size:300% 100%;background-clip:text;
          -webkit-background-clip:text;-webkit-text-fill-color:transparent;
          animation:rainbow 4s linear infinite
        }
        @keyframes rainbow{to{background-position:300% 50%}}
        .ax-start{
          position:absolute;inset:0;background:#000;
          display:grid;place-items:center
        }
        .ax-start img{width:43%;aspect-ratio:1;object-fit:cover;border-radius:5px}
        .ax-display-btn{
          display:block;margin:12px auto;width:42px;height:42px;
          border-radius:50%;border:2px solid #65717e;
          background:radial-gradient(#4b5663,#141b23)
        }
        .ax-section{margin-top:22px}
        .ax-title{font-size:13px;font-weight:bold;margin-bottom:12px}
        .ax-elements{display:grid;grid-template-columns:1fr 1fr;gap:9px}
        .ax-element{
          display:flex;align-items:center;gap:10px;
          width:100%;padding:12px;border:1px solid #34495c;
          border-radius:10px;background:#101b28;text-align:left;color:white
        }
        .ax-element.active{border:2px solid #51baff;background:#15334a}
        .ax-symbol{width:33px;height:33px;border-radius:8px;background:#20384e;display:grid;place-items:center;font-size:14px}
        .ax-element small{display:block;color:#9db1c4;margin-top:4px;font-size:9px}
        .ax-colors{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
        .ax-color{background:transparent;border:0;color:#cbd6e1;text-align:center;font-size:9px}
        .ax-swatch{display:block;width:100%;aspect-ratio:1;border:2px solid #536172;border-radius:10px;margin-bottom:6px}
        .ax-color.active .ax-swatch{outline:2px solid #55bdff;outline-offset:2px}
        .ax-textures{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
        .ax-texture{height:80px;border:1px solid #536474;border-radius:11px;text-align:left;padding:10px;display:flex;align-items:end;color:white;font-size:11px;font-weight:bold}
        .ax-texture.active{border:2px solid #51baff}
        .ax-upload,.ax-button{
          width:100%;padding:14px;border:1px solid #4287b2;
          border-radius:10px;background:linear-gradient(135deg,#1765a2,#123d69);
          color:white;font-size:11px;font-weight:bold;margin-top:9px
        }
        .ax-button.secondary{background:#111d29;border-color:#3a4b5e}
        .ax-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid #263b4e;font-size:11px}
        .ax-row input{accent-color:#42bdff}
        .ax-field{width:100%;padding:12px;margin-top:7px;background:#0a1420;color:white;border:1px solid #344d63;border-radius:9px}
        .ax-message{max-width:1050px;margin:14px auto;color:#82d5ff;font-size:11px}
        .ax-footer{padding:25px 0;color:#71879a;font-size:10px}
        @media(max-width:720px){.ax-main{grid-template-columns:1fr}.ax{padding:11px}}
      `}</style>

      <header className="ax-header">
        <div className="ax-brand">
          AERONIX
          <small>G3 DISPLAY CUSTOM STUDIO</small>
        </div>
        <span className="ax-tag">NINEBOT G3 MAX</span>
      </header>

      <nav className="ax-nav">
        {nav.map(([id,icon,label])=>(
          <button key={id} className={menu===id?"active":""}
            onClick={()=>setMenu(id)}>
            {icon} {label}
          </button>
        ))}
      </nav>

      <div className="ax-main">
        <section className="ax-card">
          <h2>Original G3 Display · Live Preview</h2>
          <div className="ax-display-wrap">
            <div className="ax-housing">
              <div className="ax-screen">
                <div className="ax-bg" style={{
                  background:design.customBackground?"#000":BG[design.background],
                  backgroundImage:design.customBackground?
                    `url("${design.customBackground}")`:undefined
                }}/>
                <div className="ax-content">
                  {design.startPreview?(
                    <div className="ax-start">
                      {design.startImage&&<img src={design.startImage}/>}
                    </div>
                  ):(
                    <>
                      {design.enabled.clock&&<div className={`ax-clock ${colorStyle("clock")}`} style={{color:design.colors.clock==="rainbow"?undefined:design.colors.clock}}>17:03</div>}
                      <div className="ax-status">
                        {ELEMENTS.filter(e=>!["clock","speed","unit","battery","batteryText","odo","range","temperature"].includes(e.id)&&design.enabled[e.id]).map(e=>(
                          <span key={e.id} className={colorStyle(e.id)}
                            style={{color:design.colors[e.id]==="rainbow"?undefined:design.colors[e.id]}}>
                            {e.symbol}
                          </span>
                        ))}
                      </div>
                      {design.enabled.speed&&<div className={`ax-speed ${colorStyle("speed")}`} style={{color:design.colors.speed==="rainbow"?undefined:design.colors.speed}}>0</div>}
                      {design.enabled.unit&&<div className={`ax-unit ${colorStyle("unit")}`} style={{color:design.colors.unit==="rainbow"?undefined:design.colors.unit}}>km/h</div>}
                      {design.enabled.odo&&<div className="ax-odo" style={{color:design.colors.odo}}>ODO <b>484 km</b></div>}
                      {design.enabled.range&&<div className="ax-range">
                        <span>RANGE<br/>{design.enabled.batteryText&&"87%"}</span>
                        <strong style={{color:design.colors.range}}>35.9</strong> km
                      </div>}
                      <div className="ax-logo">{design.logo}</div>
                    </>
                  )}
                </div>
              </div>
              <button className="ax-display-btn" onClick={()=>update("startPreview",!design.startPreview)}/>
            </div>
          </div>
          <button className="ax-button secondary" onClick={()=>update("startPreview",!design.startPreview)}>
            {design.startPreview?"DISPLAY ANZEIGEN":"STARTBILD ANZEIGEN"}
          </button>
        </section>

        <section className="ax-card">
          {menu==="display"&&<>
            <h2>Display Übersicht</h2>
            <p style={{color:"#9db1c4",fontSize:12,lineHeight:1.7}}>
              Dein G3 Display wird live aktualisiert. Wähle ein Menü, um einzelne Bereiche zu gestalten.
            </p>
            <div className="ax-elements">
              {nav.slice(1).map(([id,icon,label])=>(
                <button className="ax-element" key={id} onClick={()=>setMenu(id)}>
                  <span className="ax-symbol">{icon}</span>{label}
                </button>
              ))}
            </div>
          </>}

          {menu==="colors"&&<>
            <h2>Display Farben</h2>
            <p style={{fontSize:11,color:"#9db1c4"}}>Wähle ein Displayelement und ändere nur dessen Farbe.</p>
            <div className="ax-elements">
              {ELEMENTS.slice(0,8).map(e=>(
                <button key={e.id} className={`ax-element ${selected===e.id?"active":""}`} onClick={()=>setSelected(e.id)}>
                  <span className="ax-symbol">{e.symbol}</span>
                  <span>{e.name}<small>Farbe bearbeiten</small></span>
                </button>
              ))}
            </div>
            <div className="ax-section">
              <div className="ax-title">{activeElement?.name} · Farbauswahl</div>
              <div className="ax-colors">
                {COLORS.map(([name,color])=>(
                  <button key={name} className={`ax-color ${design.colors[selected]===color?"active":""}`} onClick={()=>setColor(selected,color)}>
                    <span className="ax-swatch" style={{background:color==="rainbow"?"linear-gradient(135deg,red,orange,yellow,lime,cyan,blue,violet)":color}}/>
                    {name}
                  </button>
                ))}
              </div>
              <div className="ax-section">
                <div className="ax-title">Eigene Farbe</div>
                <input type="color" value={design.colors[selected]==="rainbow"?"#ffffff":design.colors[selected]} onChange={e=>setColor(selected,e.target.value)}/>
              </div>
            </div>
          </>}

          {menu==="background"&&<>
            <h2>Hintergrund Studio</h2>
            <div className="ax-textures">
              {TEXTURES.map(([name,id])=>(
                <button key={id} className={`ax-texture ${design.background===id&&!design.customBackground?"active":""}`} style={{background:BG[id]}} onClick={()=>setDesign(old=>({...old,background:id,customBackground:""}))}>{name}</button>
              ))}
            </div>
            <div className="ax-section">
              <div className="ax-title">Eigenes Galerie-Bild</div>
              <input ref={bgRef} hidden type="file" accept="image/*" onChange={e=>e.target.files[0]&&upload("customBackground",e.target.files[0])}/>
              <button className="ax-upload" onClick={()=>bgRef.current.click()}>▧ Hintergrund aus Galerie hochladen</button>
              <button className="ax-button secondary" onClick={()=>update("customBackground","")}>Eigenen Hintergrund entfernen</button>
            </div>
          </>}

          {menu==="start"&&<>
            <h2>Startbild Studio</h2>
            <p style={{fontSize:11,color:"#9db1c4"}}>Lade dein eigenes quadratisches Startlogo hoch. Die Vorschau zeigt es mittig auf schwarzem Hintergrund.</p>
            <input ref={startRef} hidden type="file" accept="image/*" onChange={e=>e.target.files[0]&&upload("startImage",e.target.files[0])}/>
            <button className="ax-upload" onClick={()=>startRef.current.click()}>✦ Eigenes Startbild hochladen</button>
            <label className="ax-row">Logo-Text<input className="ax-field" style={{width:"55%"}} value={design.logo} onChange={e=>update("logo",e.target.value)}/></label>
            <button className="ax-button" onClick={()=>update("startPreview",true)}>STARTBILD ANZEIGEN</button>
            <button className="ax-button secondary" onClick={()=>update("startPreview",false)}>DISPLAY ANZEIGEN</button>
            <button className="ax-button secondary" onClick={()=>update("startImage","")}>Startbild entfernen</button>
          </>}

          {menu==="other"&&<>
            <h2>Weitere Displayelemente</h2>
            <p style={{fontSize:11,color:"#9db1c4"}}>Hier findest du alle weiteren Symbole und Anzeigen des G3. Jedes Element hat eine eigene Farbe und kann separat ein- oder ausgeblendet werden.</p>
            <div className="ax-elements">
              {ELEMENTS.slice(8).map(e=>(
                <button className={`ax-element ${selected===e.id?"active":""}`} key={e.id} onClick={()=>setSelected(e.id)}>
                  <span className="ax-symbol">{e.symbol}</span>
                  <span>{e.name}<small>{design.enabled[e.id]?"Aktiv":"Ausgeblendet"}</small></span>
                </button>
              ))}
            </div>
            {activeElement&&ELEMENTS.slice(8).some(e=>e.id===selected)&&<>
              <div className="ax-section">
                <div className="ax-title">{activeElement.name}</div>
                <label className="ax-row">Im Display anzeigen
                  <input type="checkbox" checked={design.enabled[selected]} onChange={e=>update("enabled",{...design.enabled,[selected]:e.target.checked})}/>
                </label>
                <div className="ax-title">Symbolfarbe</div>
                <div className="ax-colors">
                  {COLORS.map(([name,color])=>(
                    <button className="ax-color" key={name} onClick={()=>setColor(selected,color)}>
                      <span className="ax-swatch" style={{background:color==="rainbow"?"linear-gradient(135deg,red,yellow,lime,cyan,blue,violet)":color}}/>{name}
                    </button>
                  ))}
                </div>
              </div>
            </>}
          </>}

          {menu==="files"&&<>
            <h2>Design Dateien</h2>
            <p style={{fontSize:11,color:"#9db1c4",lineHeight:1.7}}>Speichere deine Designs lokal, exportiere sie oder lade bestehende AERONIX-Designprofile wieder.</p>
            <button className="ax-button" onClick={download}>⇩ DATEI HERUNTERLADEN</button>
            <button className="ax-button secondary" onClick={save}>DESIGN SPEICHERN</button>
            <input ref={importRef} hidden type="file" accept=".aeronix,.json" onChange={e=>e.target.files[0]&&importFile(e.target.files[0])}/>
            <button className="ax-button secondary" onClick={()=>importRef.current.click()}>DATEI IMPORTIEREN</button>
            <div className="ax-section">
              <div className="ax-title">Gespeicherte Designs</div>
              {saved.map(item=>(
                <button key={item.id} className="ax-element" onClick={()=>setDesign(item.data)}>
                  <span className="ax-symbol">▣</span>Gespeichertes Design laden
                </button>
              ))}
            </div>
            <p style={{fontSize:10,color:"#849bb0",lineHeight:1.7}}>
              Exportierte Dateien sind AERONIX-Designprofile und keine originalen G3-Firmwaredateien.
            </p>
          </>}
        </section>
      </div>

      {message&&<div className="ax-message">{message}</div>}
      <footer className="ax-footer">AERONIX · G3 DISPLAY CUSTOM STUDIO · DESIGN YOUR OWN DISPLAY</footer>
    </main>
  );
}
