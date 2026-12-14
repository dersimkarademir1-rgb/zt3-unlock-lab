import React, { useEffect, useState } from "react";

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
:root{color-scheme:dark}
.aeronix-app{min-height:100vh;background:#070a0f;color:#eef5fb;font-family:'DM Sans',sans-serif;position:relative;isolation:isolate;overflow:hidden}
.aeronix-app *{box-sizing:border-box}
.aeronix-app button{font:inherit}
.aeronix-snow{position:fixed;inset:0;pointer-events:none;z-index:-1;overflow:hidden}
.aeronix-snow i{position:absolute;top:-30px;color:#d9f1ff;opacity:.38;font-style:normal;animation:aeronix-fall linear infinite;text-shadow:0 0 10px #8fcdf4}
.aeronix-snow i:nth-child(1){left:5%;animation-duration:17s;font-size:12px}.aeronix-snow i:nth-child(2){left:16%;animation-duration:23s;animation-delay:-8s;font-size:18px}.aeronix-snow i:nth-child(3){left:28%;animation-duration:19s;animation-delay:-4s}.aeronix-snow i:nth-child(4){left:39%;animation-duration:25s;animation-delay:-14s;font-size:14px}.aeronix-snow i:nth-child(5){left:51%;animation-duration:18s;animation-delay:-5s;font-size:20px}.aeronix-snow i:nth-child(6){left:63%;animation-duration:22s;animation-delay:-11s}.aeronix-snow i:nth-child(7){left:74%;animation-duration:16s;animation-delay:-3s;font-size:17px}.aeronix-snow i:nth-child(8){left:86%;animation-duration:24s;animation-delay:-17s}.aeronix-snow i:nth-child(9){left:96%;animation-duration:20s;animation-delay:-7s;font-size:13px}
@keyframes aeronix-fall{0%{transform:translate3d(0,-5vh,0) rotate(0)}100%{transform:translate3d(35px,110vh,0) rotate(360deg)}}
.aeronix-notice{min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 50% 0%,#15304a 0%,#080d14 55%)}
.aeronix-notice-card{width:min(620px,100%);padding:clamp(24px,5vw,46px);border:1px solid #263b4e;border-radius:18px;background:rgba(12,19,28,.96);box-shadow:0 24px 90px #0008}
.aeronix-kicker{color:#8fcdf4;font-size:10px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
.aeronix-notice h1{font:700 clamp(30px,6vw,48px)/1.05 'Space Grotesk',sans-serif;margin:14px 0}
.aeronix-notice p,.aeronix-card p{color:#9eafbf;font-size:13px;line-height:1.75}
.aeronix-check{display:flex;align-items:flex-start;gap:12px;padding:14px 0;border-top:1px solid #1e2b38;color:#cbd7e2;font-size:13px;line-height:1.55}
.aeronix-check input{accent-color:#8fcdf4;width:17px;height:17px;flex:0 0 auto;margin-top:1px}
.aeronix-primary{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:44px;padding:0 18px;border:1px solid #b7e2ff;border-radius:7px;background:linear-gradient(110deg,#c8ebff,#8fc8ed);color:#07111a;font-weight:700;font-size:10px;letter-spacing:.13em;cursor:pointer}
.aeronix-primary:disabled{opacity:.35;cursor:not-allowed}
.aeronix-ghost{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 14px;border:1px solid #2a4053;border-radius:7px;background:#0c1722;color:#b8cddd;font-size:10px;font-weight:700;letter-spacing:.1em;cursor:pointer}
.aeronix-dashboard{max-width:1220px;margin:0 auto;padding:26px 24px 54px}
.aeronix-dash-head{display:flex;align-items:center;justify-content:space-between;gap:18px;padding-bottom:20px;border-bottom:1px solid #1b2936}
.aeronix-wordmark{font:700 17px 'Space Grotesk',sans-serif;letter-spacing:.2em}.aeronix-wordmark span{color:#8fcdf4}
.aeronix-device-tag{color:#8498aa;font-size:10px;letter-spacing:.14em}
.aeronix-head-right{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.aeronix-live-pill{display:flex;align-items:center;gap:7px;border:1px solid #244737;border-radius:30px;padding:7px 10px;color:#8ce0b8;font-size:9px;letter-spacing:.12em}
.aeronix-dot{width:7px;height:7px;border-radius:50%;background:#687b8b}.aeronix-dot.on{background:#62d5a5;box-shadow:0 0 12px #62d5a577}
.aeronix-welcome{padding:34px 0 24px;display:flex;align-items:flex-end;justify-content:space-between;gap:20px}
.aeronix-welcome h1{font:700 clamp(30px,5vw,48px)/1.02 'Space Grotesk',sans-serif;letter-spacing:-.05em;margin:12px 0 8px}
.aeronix-welcome h1 span{color:#9bdcff}.aeronix-welcome p{max-width:620px;color:#91a2b3;line-height:1.7;font-size:13px;margin:0}
.aeronix-nav{display:flex;gap:7px;overflow:auto;padding:0 0 18px;border-bottom:1px solid #1b2936}
.aeronix-nav button{white-space:nowrap;border:1px solid transparent;border-radius:6px;padding:10px 14px;background:transparent;color:#8195a8;font-size:10px;font-weight:700;letter-spacing:.1em;cursor:pointer}
.aeronix-nav button.active{border-color:#31516a;background:#102131;color:#c6eaff}
.aeronix-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding-top:18px}
.aeronix-card{border:1px solid #213344;border-radius:12px;background:linear-gradient(145deg,rgba(17,28,39,.96),rgba(12,19,28,.96));padding:20px;min-width:0}
.aeronix-card.wide{grid-column:1/-1}
.aeronix-card h2{font:600 15px 'Space Grotesk',sans-serif;margin:0 0 7px}
.aeronix-card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
.aeronix-eyebrow{color:#7890a5;font-size:9px;letter-spacing:.14em;text-transform:uppercase}
.aeronix-status{display:flex;align-items:center;gap:9px;color:#a9bac9;font-size:11px;margin:15px 0}
.aeronix-status-dot{width:8px;height:8px;border-radius:50%;background:#738294}.aeronix-status-dot.on{background:#62d5a5;box-shadow:0 0 12px #62d5a577}
.aeronix-message{margin-top:12px;padding:11px;border:1px solid #26394a;border-radius:8px;color:#a9bdce;background:#0a121a;font-size:11px;line-height:1.6;overflow-wrap:anywhere}
.aeronix-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:16px}
.aeronix-metric{padding:14px;border:1px solid #1d2c3a;border-radius:8px;background:#0b131c;min-width:0}
.aeronix-metric small{display:block;color:#71869a;font-size:9px;letter-spacing:.12em;text-transform:uppercase}
.aeronix-metric strong{display:block;color:#dceaf5;font:600 clamp(14px,2vw,20px) 'Space Grotesk',sans-serif;margin-top:8px;overflow-wrap:anywhere}
.aeronix-metric em{display:block;color:#71869a;font-size:9px;font-style:normal;margin-top:4px}
.aeronix-muted{color:#71869a!important;font-size:10px!important}
.aeronix-setting-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 0;border-top:1px solid #1b2b39}
.aeronix-setting-row strong{display:block;color:#dceaf5;font-size:12px}.aeronix-setting-row small{display:block;color:#71869a;font-size:10px;margin-top:4px}
.aeronix-lock{border:1px solid #354454;border-radius:5px;padding:6px 8px;color:#8da0b1;font-size:9px;letter-spacing:.1em;white-space:nowrap}
.aeronix-footerline{margin-top:26px;padding-top:18px;border-top:1px solid #1b2936;color:#66798b;font-size:9px;letter-spacing:.14em;display:flex;justify-content:space-between;gap:12px}
.aeronix-empty{padding:22px;border:1px dashed #2a4053;border-radius:8px;color:#8195a8;font-size:11px;line-height:1.7;text-align:center;margin-top:14px}
.aeronix-gauge-wrap{display:flex;align-items:center;justify-content:center;padding:20px 10px 10px}
.aeronix-gauge{width:min(310px,72vw);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;position:relative;background:conic-gradient(from 220deg,#8fcdf4 0deg,#315a78 105deg,#172b3c 220deg,#172b3c 280deg,transparent 280deg);box-shadow:0 0 45px #4da8df18,inset 0 0 25px #0008}
.aeronix-gauge:before{content:"";position:absolute;inset:10px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#172b3c,#080e15 70%);border:1px solid #38546b}
.aeronix-gauge-inner{position:relative;z-index:1;text-align:center}
.aeronix-gauge-value{font:600 clamp(54px,12vw,82px)/1 'Space Grotesk',sans-serif;letter-spacing:-.07em;color:#e8f6ff;text-shadow:0 0 24px #8fcdf455}
.aeronix-gauge-unit{font:700 12px 'DM Sans',sans-serif;letter-spacing:.25em;color:#8fcdf4;margin-top:8px}
.aeronix-gauge-caption{font-size:9px;letter-spacing:.18em;color:#7890a5;margin-top:16px}
.aeronix-gauge-note{max-width:340px;text-align:center;color:#71869a;font-size:10px;line-height:1.6;margin:0 auto}

/* AERONIX visual refresh */
.aeronix-app{background:radial-gradient(ellipse at 82% 4%,rgba(0,194,255,.16),transparent 34%),radial-gradient(ellipse at 5% 48%,rgba(111,77,255,.12),transparent 38%),#05070d}
.aeronix-snow i{opacity:.62;color:#b9f4ff;text-shadow:0 0 14px #32dfff,0 0 26px #6b63ff}
.aeronix-dash-head{border-bottom:1px solid rgba(75,210,255,.24);position:relative}
.aeronix-dash-head:after{content:"";position:absolute;left:0;bottom:-1px;width:34%;height:2px;background:linear-gradient(90deg,#35e5ff,#8b70ff,transparent);box-shadow:0 0 16px #35dfff88}
.aeronix-wordmark{font-size:21px;letter-spacing:.25em;text-shadow:0 0 22px #42cfff55}
.aeronix-wordmark span{color:#55e7ff}
.aeronix-device-tag{margin-top:5px;color:#7f9db5}
.aeronix-live-pill{border-color:#235b69;background:rgba(20,93,105,.16);box-shadow:0 0 22px #1bcfff12}
.aeronix-welcome{padding:42px 28px 34px;margin:22px 0 18px;border:1px solid #24445b;border-radius:18px;overflow:hidden;position:relative;background:linear-gradient(112deg,rgba(13,31,46,.97),rgba(17,17,42,.86) 62%,rgba(25,19,53,.72));box-shadow:0 22px 70px #0007,inset 0 1px #ffffff12}
.aeronix-welcome:before{content:"";position:absolute;width:300px;height:300px;right:-90px;top:-145px;border-radius:50%;background:radial-gradient(circle,#39dfff35,transparent 68%);pointer-events:none}
.aeronix-welcome:after{content:"A";position:absolute;right:5%;top:50%;transform:translateY(-55%);font:700 clamp(150px,25vw,270px)/1 'Space Grotesk',sans-serif;color:#b8efff08;pointer-events:none}
.aeronix-welcome h1{font-size:clamp(38px,7vw,68px);text-shadow:0 8px 35px #0008}
.aeronix-welcome h1 span{background:linear-gradient(90deg,#65efff,#8c9aff 65%,#c09aff);-webkit-background-clip:text;background-clip:text;color:transparent}
.aeronix-welcome p{max-width:560px}
.aeronix-kicker{color:#69e8ff}
.aeronix-nav{gap:9px;border-bottom-color:#24394b}
.aeronix-nav button{border:1px solid #23384a;background:rgba(9,18,29,.72);transition:all .2s ease}
.aeronix-nav button:hover{border-color:#55dfff;color:#d9f8ff;box-shadow:0 0 18px #3adfff20}
.aeronix-nav button.active{border-color:#48dfff;background:linear-gradient(120deg,#123b50,#25214c);color:#e4fbff;box-shadow:0 0 22px #30dfff25,inset 0 0 18px #43cfff12}
.aeronix-card{border-color:#294255;background:linear-gradient(145deg,rgba(15,29,43,.98),rgba(12,14,30,.97));box-shadow:0 12px 38px #0004;transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease}
.aeronix-card:hover{transform:translateY(-2px);border-color:#3a718b;box-shadow:0 18px 42px #0006,0 0 24px #31cfff12}
.aeronix-card h2{font-size:16px}
.aeronix-eyebrow{color:#70cde5}
.aeronix-primary{border:0;background:linear-gradient(105deg,#65efff,#8b9cff 62%,#bd8aff);box-shadow:0 8px 26px #3cbfff30;color:#07101b;transition:transform .18s ease,filter .18s ease}
.aeronix-primary:hover:not(:disabled){transform:translateY(-2px);filter:brightness(1.1)}
.aeronix-ghost{border-color:#3a637b;background:#102234}
.aeronix-metric{border-color:#294154;background:linear-gradient(145deg,#0d1b29,#0a101d)}
.aeronix-metric strong{color:#e7faff}
.aeronix-gauge-wrap{padding:28px 10px 18px}
.aeronix-gauge{width:min(350px,76vw);background:conic-gradient(from 220deg,#45edff 0deg,#638bff 115deg,#a06dff 210deg,#172b3c 280deg,transparent 280deg);box-shadow:0 0 65px #43dfff26,inset 0 0 25px #000a;animation:aeronix-pulse 4s ease-in-out infinite}
.aeronix-gauge:before{inset:12px;background:radial-gradient(circle at 50% 30%,#1a3550,#080e18 72%);border:1px solid #4d7894;box-shadow:inset 0 0 35px #36cfff12}
.aeronix-gauge-value{text-shadow:0 0 28px #56eaff77}
.aeronix-gauge-unit{color:#69eaff}
.aeronix-empty{border-color:#34546a;background:rgba(9,20,32,.62)}
.aeronix-footerline{border-top-color:#24394b}
@keyframes aeronix-pulse{0%,100%{filter:drop-shadow(0 0 0 #48dfff00)}50%{filter:drop-shadow(0 0 16px #48dfff35)}}


.aeronix-flash-card{position:relative;overflow:hidden;border-color:#68452b;background:radial-gradient(ellipse at 10% 10%,#492b1744,transparent 42%),linear-gradient(145deg,#1d1720,#111923)}
.aeronix-flash-layout{display:grid;grid-template-columns:220px minmax(0,1fr);align-items:center;gap:26px;margin:22px 0}
.aeronix-flash-orb{width:190px;max-width:100%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;margin:auto;background:conic-gradient(#ffbd69 var(--progress,0%),#3a2a2a 0);position:relative;box-shadow:0 0 42px #ff9f3a22}
.aeronix-flash-orb:before{content:"";position:absolute;inset:10px;border-radius:50%;background:radial-gradient(circle at 50% 30%,#302331,#0b1119 72%);border:1px solid #865b39}
.aeronix-flash-orb>div{position:relative;text-align:center}.aeronix-flash-orb strong{display:block;font:700 43px 'Space Grotesk',sans-serif;color:#ffe0b0}.aeronix-flash-orb small{display:block;color:#ffbd69;font-size:9px;letter-spacing:.16em;margin-top:6px}
.aeronix-flash-info select{display:block;width:100%;margin:9px 0 20px;padding:12px;border:1px solid #4b3b35;border-radius:7px;background:#0b1119;color:#f1d7ba;font:inherit;font-size:12px}
.aeronix-progress-track{height:9px;border-radius:10px;background:#30262a;overflow:hidden;border:1px solid #5b4035}.aeronix-progress-track span{display:block;height:100%;border-radius:10px;background:linear-gradient(90deg,#ff8a4c,#ffd17c);box-shadow:0 0 16px #ff9b4c88;transition:width .18s linear}
.aeronix-progress-label{display:flex;justify-content:space-between;gap:10px;margin-top:8px;color:#c5a98e;font-size:10px}.aeronix-progress-label b{color:#ffd18b}
@media(max-width:620px){.aeronix-flash-layout{grid-template-columns:1fr}.aeronix-flash-orb{width:160px}}

/* G3 side-view + demo presentation */
.aeronix-side-hero{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(280px,.95fr);align-items:center;gap:12px;margin:18px 0 22px;padding:20px;border:1px solid #28516a;border-radius:16px;background:radial-gradient(ellipse at 68% 50%,rgba(27,203,255,.16),transparent 52%),linear-gradient(120deg,#0b1723,#10112a);box-shadow:0 18px 55px #0007}
.aeronix-side-copy{position:relative;z-index:1}.aeronix-side-copy h2{font:700 clamp(23px,4vw,36px)/1.05 'Space Grotesk',sans-serif;margin:8px 0}.aeronix-side-copy p{color:#91a9bc;font-size:12px;line-height:1.65;max-width:420px}.aeronix-side-art{width:100%;filter:drop-shadow(0 0 20px #26dfff30);overflow:visible}.aeronix-demo-pill{display:inline-flex;align-items:center;gap:7px;padding:7px 10px;border:1px solid #8a5b24;border-radius:30px;background:#3a250d;color:#ffd18b;font-size:9px;font-weight:800;letter-spacing:.15em}.aeronix-demo-pill:before{content:'';width:6px;height:6px;border-radius:50%;background:#ffb84d;box-shadow:0 0 10px #ffb84d}.aeronix-demo-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px}.aeronix-demo-note{color:#d8b77d;font-size:10px;line-height:1.5}.aeronix-gauge.demo{background:conic-gradient(from 220deg,#ffbf69 0deg,#ff7d55 105deg,#513044 220deg,#172b3c 280deg,transparent 280deg)}.aeronix-gauge.demo .aeronix-gauge-unit{color:#ffc477}.aeronix-gauge.demo .aeronix-gauge-value{text-shadow:0 0 24px #ff9e5555}
@media(max-width:760px){.aeronix-side-hero{grid-template-columns:1fr;padding:17px}.aeronix-side-art{max-height:190px}}

/* Clearly visible horizontal, touch-friendly section menu */
.aeronix-nav-shell{position:relative;margin:4px 0 2px;padding:12px 12px 8px;border:1px solid rgba(67,211,255,.28);border-radius:12px;background:linear-gradient(110deg,rgba(8,24,37,.96),rgba(17,15,39,.94));box-shadow:0 10px 32px #0005,inset 0 1px #ffffff0b;}
.aeronix-nav-hint{display:flex;justify-content:space-between;gap:12px;padding:0 3px 9px;color:#65dff8;font-size:9px;font-weight:800;letter-spacing:.16em;}
.aeronix-nav-hint span:last-child{color:#8ba8bc;font-size:8px;letter-spacing:.1em;}
.aeronix-nav{display:flex;flex-wrap:nowrap;gap:9px;overflow-x:auto;overflow-y:hidden;padding:0 2px 11px;border:0;border-bottom:1px solid #24445a;scrollbar-width:thin;scrollbar-color:#38c9ec #10202d;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;touch-action:pan-x;scroll-snap-type:x proximity;}
.aeronix-nav::-webkit-scrollbar{height:5px}.aeronix-nav::-webkit-scrollbar-track{background:#10202d;border-radius:8px}.aeronix-nav::-webkit-scrollbar-thumb{background:linear-gradient(90deg,#35dfff,#8873ff);border-radius:8px;}
.aeronix-nav button{flex:0 0 auto;display:inline-flex;align-items:center;gap:9px;scroll-snap-align:start;min-height:42px;padding:0 15px;border:1px solid #29485d;border-radius:8px;background:rgba(9,20,32,.92);color:#9bb2c4;white-space:nowrap;}
.aeronix-nav button.active{border-color:#48dfff;background:linear-gradient(120deg,#123b50,#25214c);color:#e4fbff;box-shadow:0 0 22px #30dfff35,inset 0 0 18px #43cfff12;}
.aeronix-nav-arrow{color:#45dfff;font-size:12px;opacity:.7}.aeronix-nav button.active .aeronix-nav-arrow{opacity:1;}
@media(max-width:620px){.aeronix-nav-shell{margin-left:-2px;margin-right:-2px;padding:10px 9px 7px}.aeronix-nav-hint{font-size:8px}.aeronix-nav-hint span:last-child{font-size:7px}.aeronix-nav button{min-height:44px;padding:0 13px;font-size:9px;}}

@media(prefers-reduced-motion:reduce){.aeronix-gauge{animation:none}.aeronix-card,.aeronix-primary,.aeronix-nav button{transition:none}}

@media(max-width:760px){.aeronix-dashboard{padding:20px 16px 38px}.aeronix-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.aeronix-welcome{align-items:flex-start;flex-direction:column}.aeronix-grid{grid-template-columns:1fr}.aeronix-card.wide{grid-column:auto}.aeronix-dash-head{align-items:flex-start;flex-direction:column}.aeronix-footerline{flex-direction:column}}

/* AERONIX NIGHT-RUN EDITION — high-contrast visual pass */
.aeronix-app{background:radial-gradient(ellipse at 50% -18%,rgba(0,229,255,.23),transparent 42%),radial-gradient(ellipse at 100% 58%,rgba(255,73,157,.12),transparent 36%),radial-gradient(ellipse at 0% 80%,rgba(115,81,255,.16),transparent 38%),#04060b}
.aeronix-app:before{content:"";position:fixed;inset:0;pointer-events:none;z-index:-1;opacity:.19;background-image:linear-gradient(rgba(82,211,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(82,211,255,.12) 1px,transparent 1px);background-size:46px 46px;mask-image:linear-gradient(to bottom,black,transparent 82%)}
.aeronix-dash-head{padding:14px 16px 18px;margin:0 -4px 10px;border:1px solid rgba(64,222,255,.24);border-radius:0 0 16px 16px;background:linear-gradient(100deg,rgba(8,19,31,.94),rgba(17,12,34,.9));box-shadow:0 14px 45px #0008,inset 0 1px #ffffff12}
.aeronix-wordmark{font-size:25px;letter-spacing:.3em;text-shadow:0 0 12px #42dfff,0 0 32px #42dfff77}
.aeronix-wordmark span{color:#ff65b5}
.aeronix-device-tag{letter-spacing:.24em;color:#9bb4c9}
.aeronix-live-pill{font-weight:800;letter-spacing:.17em;box-shadow:0 0 18px #42f0b622}
.aeronix-welcome{min-height:220px;padding:36px clamp(20px,4vw,46px);border:1px solid #3c5976;background:linear-gradient(112deg,rgba(7,22,34,.98),rgba(22,16,48,.94) 56%,rgba(57,17,53,.72));box-shadow:0 22px 65px #0009,inset 0 1px #ffffff20;}
.aeronix-welcome:before{width:440px;height:440px;right:-110px;top:-210px;background:radial-gradient(circle,#27eaff55 0%,#8d63ff22 38%,transparent 68%);animation:aeronix-pulse 5s ease-in-out infinite alternate}
.aeronix-welcome:after{content:"G3";right:4%;font-size:clamp(110px,22vw,230px);font-style:italic;letter-spacing:-.12em;color:#bceeff0b;text-shadow:0 0 40px #42dfff15}
.aeronix-welcome h1{letter-spacing:-.065em;text-shadow:0 0 30px #29dfff35}
.aeronix-welcome h1 span{background:linear-gradient(90deg,#4deaff,#a58cff 55%,#ff72bd);-webkit-background-clip:text;background-clip:text;color:transparent}
.aeronix-side-hero{position:relative;isolation:isolate;min-height:250px;overflow:hidden;border:1px solid #39718a;background:linear-gradient(110deg,rgba(8,18,30,.98),rgba(13,22,46,.95) 48%,rgba(46,17,48,.9));box-shadow:0 18px 58px #0009,inset 0 1px #ffffff20}
.aeronix-side-hero:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(115deg,transparent 0 43%,rgba(52,220,255,.12) 44%,transparent 45% 100%),radial-gradient(ellipse at 77% 65%,rgba(255,77,166,.18),transparent 38%)}
.aeronix-side-copy h2{font-size:clamp(28px,5vw,43px);letter-spacing:-.055em;text-shadow:0 0 25px #30dfff35}
.aeronix-side-copy p{color:#afc3d6}
.aeronix-side-art{filter:drop-shadow(0 0 12px #35dfff66) drop-shadow(0 12px 20px #0009);transform:scale(1.04);animation:aeronix-float 5s ease-in-out infinite}
.aeronix-demo-pill{border-color:#ff9e4b;background:linear-gradient(100deg,#45220f,#291a28);color:#ffd39a;box-shadow:0 0 20px #ff9f3b2b}
.aeronix-nav-shell{border-color:#3a718b;background:linear-gradient(100deg,rgba(6,23,36,.98),rgba(22,13,42,.96));box-shadow:0 12px 34px #0008,0 0 26px #24dfff12,inset 0 1px #ffffff16}
.aeronix-nav-hint span:first-child{color:#ff78bb;text-shadow:0 0 12px #ff5ba7}
.aeronix-nav button{border-color:#35536b;background:linear-gradient(145deg,#101d2c,#111126);transition:transform .2s,border-color .2s,box-shadow .2s,color .2s}
.aeronix-nav button:active{transform:scale(.96)}
.aeronix-nav button.active{border-color:#5ceaff;background:linear-gradient(120deg,#0d5368,#302052);box-shadow:0 0 0 1px #53eaff33,0 0 24px #35dfff55;color:#fff;text-shadow:0 0 12px #70eaff}
.aeronix-card{border-color:#2b455b;background:linear-gradient(145deg,rgba(15,27,42,.97),rgba(13,12,29,.97));box-shadow:0 14px 35px #0005,inset 0 1px #ffffff0b;transition:transform .22s,border-color .22s,box-shadow .22s}
.aeronix-card:hover{border-color:#4b9ab2;box-shadow:0 18px 42px #0008,0 0 24px #24cfff16;transform:translateY(-2px)}
.aeronix-card h2{font-size:17px;letter-spacing:-.02em}
.aeronix-metric{border-color:#29445a;background:linear-gradient(145deg,#0c1a28,#101021);box-shadow:inset 0 1px #ffffff0a}
.aeronix-metric strong{color:#e8faff;text-shadow:0 0 14px #39cfff22}
.aeronix-primary{border:1px solid #b0f5ff;background:linear-gradient(105deg,#53eaff,#9d8aff 58%,#ff79bc);box-shadow:0 7px 22px #36cfff28;color:#07101a;transition:transform .18s,filter .18s,box-shadow .18s}
.aeronix-primary:hover:not(:disabled){transform:translateY(-2px);filter:saturate(1.2) brightness(1.08);box-shadow:0 10px 28px #40dfff55}
.aeronix-ghost{border-color:#3b5b75;background:linear-gradient(120deg,#102338,#1b1532);color:#d8f6ff}
.aeronix-gauge{box-shadow:0 0 55px #3ddfff25,inset 0 0 25px #0008,0 0 0 1px #4be7ff22}
.aeronix-flash-card{position:relative;overflow:hidden;border-color:#80536d;background:radial-gradient(ellipse at 80% 10%,#ff5b9c1e,transparent 42%),linear-gradient(145deg,#17172a,#101a2b 60%,#21132b)}
.aeronix-flash-card:after{content:"DEMO";position:absolute;right:18px;top:66px;font:700 clamp(42px,9vw,92px)/1 'Space Grotesk',sans-serif;letter-spacing:-.08em;color:#ff8fba0b;pointer-events:none}
.aeronix-footerline{color:#8296aa;border-color:#294357}
@keyframes aeronix-pulse{from{transform:scale(.92);opacity:.65}to{transform:scale(1.08);opacity:1}}
@keyframes aeronix-float{0%,100%{transform:translateY(0) scale(1.04)}50%{transform:translateY(-7px) scale(1.04)}}
@media(max-width:760px){.aeronix-dash-head{margin-left:-5px;margin-right:-5px;padding:14px 13px 17px}.aeronix-welcome{min-height:205px}.aeronix-side-hero{min-height:0}.aeronix-side-art{transform:scale(1.01);animation-duration:6s}.aeronix-card:hover{transform:none}}
@media(prefers-reduced-motion:reduce){.aeronix-side-art,.aeronix-welcome:before{animation:none}}


/* AERONIX APP EXPERIENCE — landing + animated section sheets */
.aeronix-dashboard{max-width:1120px;padding-top:18px}
.aeronix-dash-head{border:1px solid rgba(76,220,255,.25);border-radius:16px;padding:14px 16px;background:rgba(7,16,28,.82);backdrop-filter:blur(16px)}
.aeronix-home-hero{position:relative;min-height:410px;margin:22px 0 18px;padding:clamp(25px,5vw,58px);border:1px solid #3c6179;border-radius:24px;overflow:hidden;background:radial-gradient(ellipse at 82% 55%,rgba(0,218,255,.18),transparent 42%),linear-gradient(130deg,#091827 0%,#11152c 58%,#24152f 100%);box-shadow:0 28px 80px #0009,inset 0 1px #ffffff18}
.aeronix-home-hero:before{content:'G3';position:absolute;right:2%;top:3%;font:700 clamp(120px,24vw,260px)/1 'Space Grotesk';letter-spacing:-.12em;color:#d9f8ff08;pointer-events:none}
.aeronix-home-hero:after{content:'';position:absolute;inset:auto -10% -55% 25%;height:75%;background:radial-gradient(ellipse,#32dfff20,transparent 65%);pointer-events:none}
.aeronix-home-copy{position:relative;z-index:2;max-width:660px}
.aeronix-home-copy h1{font:700 clamp(44px,9vw,92px)/.91 'Space Grotesk',sans-serif;letter-spacing:-.075em;margin:20px 0 16px;color:#f4fbff}
.aeronix-home-copy h1 span{display:block;background:linear-gradient(90deg,#54efff,#a38cff 58%,#ff7dbb);background-clip:text;-webkit-background-clip:text;color:transparent}
.aeronix-home-copy p{max-width:470px;color:#a8bdce;font-size:14px;line-height:1.75}
.aeronix-home-connect{margin-top:20px;min-height:54px;padding:0 24px;font-size:11px;letter-spacing:.16em;border-radius:10px}
.aeronix-home-scooter{position:relative;z-index:1;margin:4px -10px -32px auto;width:min(680px,100%);opacity:.98}
.aeronix-home-scooter .aeronix-side-art{width:100%;height:auto;filter:drop-shadow(0 0 20px #35dfff66) drop-shadow(0 18px 22px #000b)}
.aeronix-home-shortcuts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:14px 0 22px}
.aeronix-shortcut{position:relative;text-align:left;min-height:126px;padding:19px;border:1px solid #29485f;border-radius:15px;background:linear-gradient(145deg,rgba(13,31,47,.97),rgba(17,14,37,.97));color:#edfaff;cursor:pointer;overflow:hidden;transition:transform .22s,border-color .22s,box-shadow .22s}
.aeronix-shortcut:hover{transform:translateY(-4px);border-color:#5ceaff;box-shadow:0 12px 35px #28dfff20}
.aeronix-shortcut small{display:block;color:#70e8ff;font-size:9px;font-weight:800;letter-spacing:.16em}
.aeronix-shortcut strong{display:block;margin-top:13px;font:600 clamp(17px,2.4vw,23px) 'Space Grotesk';letter-spacing:-.03em}
.aeronix-shortcut span{display:block;margin-top:7px;color:#8da7ba;font-size:10px;line-height:1.5}
.aeronix-content-home{animation:aeronix-home-in .5s ease both}
.aeronix-section-modal{position:fixed;z-index:20;inset:0;overflow-y:auto;padding:20px clamp(12px,4vw,48px) 42px;background:radial-gradient(ellipse at 50% 0%,rgba(25,112,150,.22),transparent 48%),rgba(3,6,13,.96);backdrop-filter:blur(22px);animation:aeronix-sheet-in .42s cubic-bezier(.18,.82,.22,1) both}
.aeronix-section-modal:before{content:'';position:fixed;inset:0;pointer-events:none;background:linear-gradient(135deg,rgba(53,224,255,.05),transparent 45%,rgba(175,89,255,.06))}
.aeronix-section-top{position:relative;z-index:1;max-width:1120px;margin:0 auto 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border:1px solid #31546b;border-radius:14px;background:rgba(9,20,33,.88)}
.aeronix-section-top strong{display:block;font:700 clamp(20px,4vw,30px) 'Space Grotesk';letter-spacing:-.04em}
.aeronix-section-top small{display:block;color:#69dff6;font-size:9px;letter-spacing:.17em;margin-bottom:5px}
.aeronix-section-modal>.aeronix-grid{position:relative;z-index:1;max-width:1120px;margin:0 auto;padding-top:0;animation:aeronix-content-in .48s .06s both}
.aeronix-section-modal .aeronix-footerline{position:relative;z-index:1;max-width:1120px;margin-left:auto;margin-right:auto}
.aeronix-back-button{min-width:44px;min-height:42px;border:1px solid #3d647c;border-radius:10px;background:linear-gradient(120deg,#103448,#251a3c);color:#e8fbff;font-weight:800;cursor:pointer}
@keyframes aeronix-sheet-in{from{opacity:0;transform:translateY(24px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes aeronix-content-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes aeronix-home-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:680px){.aeronix-home-hero{min-height:0;padding:27px 20px 12px}.aeronix-home-copy h1{font-size:clamp(43px,13vw,68px)}.aeronix-home-scooter{margin:0 -4px -15px;width:calc(100% + 8px)}.aeronix-home-shortcuts{grid-template-columns:1fr 1fr}.aeronix-shortcut{min-height:112px;padding:15px}.aeronix-section-modal{padding:10px 10px 30px}.aeronix-section-top{margin-bottom:12px}}
@media(max-width:420px){.aeronix-home-shortcuts{grid-template-columns:1fr}.aeronix-shortcut{min-height:94px}}
@media(prefers-reduced-motion:reduce){.aeronix-section-modal,.aeronix-section-modal>.aeronix-grid,.aeronix-content-home{animation:none}}

.aeronix-app{--accent:var(--custom-accent,#55e7ff)}
.aeronix-wordmark span,.aeronix-kicker,.aeronix-home-copy h1 span,.aeronix-custom-preview-top span span{color:var(--accent)!important}
.aeronix-custom-preview{padding:22px;border:1px solid color-mix(in srgb,var(--accent) 45%,#233447);border-radius:16px;background:radial-gradient(ellipse at 80% 0%,color-mix(in srgb,var(--accent) 15%,transparent),transparent 55%),#080f19;box-shadow:0 12px 35px #0005}
.aeronix-custom-preview-top{display:flex;justify-content:space-between;align-items:center;gap:12px;font:700 14px 'Space Grotesk';letter-spacing:.16em}.aeronix-custom-preview-top span span{color:var(--accent)}.aeronix-custom-preview-top small{color:#7f96a9;font:700 9px 'DM Sans';letter-spacing:.12em}
.aeronix-custom-preview-speed{font:700 clamp(58px,12vw,94px)/1 'Space Grotesk';letter-spacing:-.08em;margin:28px 0 18px}.aeronix-custom-preview-speed span{font:700 12px 'DM Sans';letter-spacing:.15em;color:var(--accent)}
.aeronix-custom-preview-line{height:5px;border-radius:8px;background:linear-gradient(90deg,var(--accent),#a78bfa 70%,#273548);box-shadow:0 0 20px color-mix(in srgb,var(--accent) 40%,transparent)}
.aeronix-custom-preview-bottom{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:18px}.aeronix-custom-preview-bottom span{font-size:9px;color:#8298aa;letter-spacing:.1em}.aeronix-custom-preview-bottom b{display:block;color:#e8f7ff;font:600 16px 'Space Grotesk';margin-top:5px}
.aeronix-color-options{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:18px}.aeronix-color-choice{display:flex;align-items:center;gap:9px;min-height:44px;padding:8px 10px;border:1px solid #293d50;border-radius:8px;background:#0a131e;color:#b9cbd9;font-size:10px;text-align:left;cursor:pointer}.aeronix-color-choice.selected{border-color:var(--accent);box-shadow:0 0 16px color-mix(in srgb,var(--accent) 18%,transparent);color:#fff}.aeronix-color-choice i{width:15px;height:15px;border-radius:50%;box-shadow:0 0 10px currentColor}.aeronix-color-choice b{margin-left:auto;color:var(--accent)}
.aeronix-app[data-compact="true"] .aeronix-card{padding:14px}.aeronix-app[data-compact="true"] .aeronix-grid{gap:9px}
@media(max-width:520px){.aeronix-custom-preview-bottom{grid-template-columns:1fr 1fr}.aeronix-custom-preview-top{align-items:flex-start;flex-direction:column}}
`;

const metricItems = [
  ["Speed", "—", "km/h"], ["Battery", "—", "%"],
  ["Motor temperature", "—", "°C"], ["Battery voltage", "—", "V"],
  ["Current", "—", "A"], ["Power", "—", "W"],
  ["Controller temperature", "—", "°C"], ["Distance", "—", "km"],
];

function G3SideView() {
  return (
    <svg className="aeronix-side-art" viewBox="0 0 720 300" role="img" aria-label="Seitliche Illustration eines Ninebot G3 Max E-Scooters">
      <defs>
        <linearGradient id="ztDeck" x1="0" x2="1"><stop stopColor="#172b3a"/><stop offset=".55" stopColor="#344b5c"/><stop offset="1" stopColor="#101b27"/></linearGradient>
        <linearGradient id="ztStem" x1="0" x2="1"><stop stopColor="#8da6b8"/><stop offset=".45" stopColor="#263d4e"/><stop offset="1" stopColor="#0d1822"/></linearGradient>
        <filter id="ztGlow"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <ellipse cx="350" cy="254" rx="285" ry="17" fill="#26cfff" opacity=".13" filter="url(#ztGlow)"/>
      <g strokeLinecap="round" strokeLinejoin="round">
        <circle cx="154" cy="224" r="58" fill="#070b10" stroke="#71899a" strokeWidth="7"/><circle cx="154" cy="224" r="37" fill="#172532" stroke="#2d4658" strokeWidth="8"/><circle cx="154" cy="224" r="9" fill="#8ba7b9"/>
        <circle cx="548" cy="224" r="58" fill="#070b10" stroke="#71899a" strokeWidth="7"/><circle cx="548" cy="224" r="37" fill="#172532" stroke="#2d4658" strokeWidth="8"/><circle cx="548" cy="224" r="9" fill="#8ba7b9"/>
        <path d="M104 198 Q111 151 158 151 Q205 151 211 198" fill="none" stroke="#354e60" strokeWidth="12"/><path d="M500 198 Q506 151 552 151 Q596 151 602 198" fill="none" stroke="#354e60" strokeWidth="12"/>
        <path d="M145 183 L203 181 L235 199 L472 199 L514 184 L569 187 L580 211 L547 218 L516 213 L225 213 L190 220 L151 214 Z" fill="url(#ztDeck)" stroke="#8aa5b7" strokeWidth="3"/>
        <path d="M231 196 L295 194 L321 204 L455 204 L478 195" fill="none" stroke="#45dcff" strokeWidth="4" opacity=".9"/>
        <path d="M480 196 L449 71 L465 62 L511 195" fill="url(#ztStem)" stroke="#9ab3c4" strokeWidth="3"/>
        <path d="M438 64 L480 56 L510 65 L507 76 L465 79 Z" fill="#263e50" stroke="#a0b7c7" strokeWidth="3"/>
        <path d="M450 59 L432 42 L410 42" fill="none" stroke="#9ab3c4" strokeWidth="8"/>
        <path d="M422 38 L406 38" stroke="#d7e8f4" strokeWidth="7"/>
        <path d="M185 178 L220 170 L245 183 L240 198 L200 199 Z" fill="#263e50" stroke="#6e899b" strokeWidth="3"/>
        <path d="M496 182 L531 174 L566 184 L568 198 L519 199 Z" fill="#263e50" stroke="#6e899b" strokeWidth="3"/>
        <path d="M221 210 L472 210" stroke="#45dfff" strokeWidth="3" opacity=".9"/>
        <path d="M526 191 L562 191" stroke="#ffb36b" strokeWidth="5"/>
        <path d="M147 224 L161 224 M541 224 L555 224" stroke="#8da9bb" strokeWidth="4"/>
      </g>
      <text x="344" y="180" fill="#d7efff" fontSize="16" fontWeight="700" letterSpacing="5" textAnchor="middle">G3 MAX</text>
    </svg>
  );
}

function SpeedGauge({ demoMode }) {
  return (
    <div>
      <div className="aeronix-gauge-wrap">
        <div className={`aeronix-gauge ${demoMode ? "demo" : ""}`} role="img" aria-label={demoMode ? "Demo-Geschwindigkeit: 25 km/h, kein echter Messwert" : "Geschwindigkeit: keine Messdaten verfügbar"}>
          <div className="aeronix-gauge-inner">
            <div className="aeronix-gauge-value">{demoMode ? "25" : "—"}</div>
            <div className="aeronix-gauge-unit">KM/H</div>
            <div className="aeronix-gauge-caption">{demoMode ? "SIMULATED DEMO" : "LIVE SPEED"}</div>
          </div>
        </div>
      </div>
      <p className="aeronix-gauge-note">{demoMode ? "Demo-Modus: Dieser Wert ist simuliert und stammt nicht vom Scooter." : "Noch keine bestätigten Geschwindigkeitsdaten verfügbar. Der Tacho zeigt erst einen Wert an, wenn eine unterstützte Messquelle ihn tatsächlich liefert."}</p>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("splash");
  const [tab, setTab] = useState("overview");
  const [acceptedRisk, setAcceptedRisk] = useState(false);
  const [acceptedLaw, setAcceptedLaw] = useState(false);
  const [bluetoothState, setBluetoothState] = useState("idle");
  const [bluetoothMessage, setBluetoothMessage] = useState("");
  const [device, setDevice] = useState(null);
  const [demoMode, setDemoMode] = useState(true);
  const [flashProgress, setFlashProgress] = useState(0);
  const [flashState, setFlashState] = useState("idle");
  const [selectedDemoFirmware, setSelectedDemoFirmware] = useState("G3 MAX DEMO v1.0");
  const [lightPreview, setLightPreview] = useState(false);
  const [customAccent, setCustomAccent] = useState("#55e7ff");
  const [customCompact, setCustomCompact] = useState(false);
  const [customSnow, setCustomSnow] = useState(true);
  const bluetoothSupport = { supported: true, message: "Diese G3-Max-Oberfläche ist eine visuelle Demo. Eine echte Geräteverbindung ist hier nicht aktiviert." };


  useEffect(() => {
    if (flashState !== "running") return undefined;
    const timer = window.setInterval(() => {
      setFlashProgress(value => {
        if (value >= 100) {
          window.clearInterval(timer);
          setFlashState("complete");
          return 100;
        }
        return Math.min(100, value + 4);
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [flashState]);

  function startDemoUnlock() {
    if (flashState === "running") return;
    setFlashProgress(0);
    setFlashState("running");
  }

  function resetDemoUnlock() {
    setFlashProgress(0);
    setFlashState("idle");
  }

  async function connectScooter() {
    setBluetoothState("unsupported");
    setBluetoothMessage("G3 Max Demo: Geräteverbindung ist nicht aktiviert. Alle angezeigten Funktionen bleiben lokal und simuliert.");
  }

  function disconnectScooter() {
    setDevice(null);
    setBluetoothState("idle");
    setBluetoothMessage("Demo-Verbindung zurückgesetzt.");
  }

  const isConnected = bluetoothState === "connected";

  return (
    <div className="aeronix-app" style={{"--custom-accent": customAccent}} data-compact={customCompact ? "true" : "false"}>
      <style>{css}</style>
      {customSnow && <div className="aeronix-snow" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <i key={i}>❄</i>)}
      </div>}
      {screen === "splash" && <main className="aeronix-notice"><section className="aeronix-notice-card"><div className="aeronix-kicker">AERONIX · G3 MAX EDITION</div><h1>THE NEXT<br/>RIDE EXPERIENCE.</h1><p>Ein eigenständiges G3-Max-Demo-Control-Center mit animierten Ansichten und simulierten Anzeigen.</p><button className="aeronix-primary" onClick={() => setScreen("notice")}>ENTER G3 MAX LAB →</button></section></main>}
      {screen === "notice" && (
        <main className="aeronix-notice">
          <section className="aeronix-notice-card">
            <div className="aeronix-kicker">AERONIX · SAFETY NOTICE</div>
            <h1>Bevor du fortfährst.</h1>
            <p>Aeronix ist ein unabhängiges Informations- und Diagnoseprojekt für den Ninebot G3 Max. Prüfe vor jeder Fahrt den Zustand deines Scooters und beachte die geltenden Vorschriften.</p>
            <label className="aeronix-check"><input type="checkbox" checked={acceptedRisk} onChange={e => setAcceptedRisk(e.target.checked)} /><span>Ich habe den Sicherheitshinweis gelesen und verstanden, dass Änderungen am Fahrzeug Risiken verursachen und Betriebserlaubnis sowie Versicherungsschutz beeinträchtigen können.</span></label>
            <label className="aeronix-check"><input type="checkbox" checked={acceptedLaw} onChange={e => setAcceptedLaw(e.target.checked)} /><span>Ich bestätige, dass ich das Fahrzeug nur im rechtlich zulässigen Rahmen nutze.</span></label>
            <button className="aeronix-primary" disabled={!acceptedRisk || !acceptedLaw} onClick={() => setScreen("dashboard")}>ICH STIMME ZU <span>→</span></button>
            <p className="aeronix-muted">Setze beide Häkchen, um fortzufahren.</p>
          </section>
        </main>
      )}
      {screen === "dashboard" && (
        <main className="aeronix-dashboard">
          <header className="aeronix-dash-head">
            <div><div className="aeronix-wordmark">AERO<span>NIX</span></div><div className="aeronix-device-tag">G3 MAX · VEHICLE LAB</div></div>
            <div className="aeronix-head-right">
              <div className="aeronix-live-pill"><span className={`aeronix-dot ${isConnected ? "on" : ""}`} />{isConnected ? "DEVICE CONNECTED" : "DEVICE OFFLINE"}</div>
              <button className="aeronix-ghost" onClick={() => setDemoMode(v => !v)}>{demoMode ? "DEMO: ON" : "DEMO: OFF"}</button>{isConnected ? <button className="aeronix-ghost" onClick={disconnectScooter}>DISCONNECT</button> : <button className="aeronix-primary" onClick={connectScooter} disabled={bluetoothState === "connecting" || !bluetoothSupport.supported}>{bluetoothState === "connecting" ? "CONNECTING…" : "CONNECT G3 MAX →"}</button>}
            </div>
          </header>
          <div className={tab === "overview" ? "aeronix-content-home" : "aeronix-section-modal"}>
            {tab !== "overview" && <div className="aeronix-section-top"><div><small>AERONIX CONTROL CENTER · G3 MAX</small><strong>{({live:"LIVE TELEMETRY",vehicle:"VEHICLE INFO",unlock:"FLASH / UNLOCK",settings:"SETTINGS",diagnostics:"DIAGNOSTICS",custom:"G3 CUSTOM STUDIO"})[tab] || "CONTROL CENTER"}</strong></div><button className="aeronix-back-button" onClick={() => setTab("overview")} aria-label="Zurück zum Hauptmenü">✕</button></div>}
            {tab === "overview" && <>
              <section className="aeronix-home-hero">
                <div className="aeronix-home-copy"><div className="aeronix-kicker">● AERONIX · G3 MAX INTERFACE</div><h1>CONNECT<br/><span>YOUR SCOOTER.</span></h1><p>Your ride. Your machine. One control center. Verbinde deinen G3 Max oder öffne einen Bereich, um die Demo-Oberfläche zu erkunden.</p>
                  {!isConnected ? <button className="aeronix-primary aeronix-home-connect" onClick={connectScooter} disabled={bluetoothState === "connecting" || !bluetoothSupport.supported}>{bluetoothState === "connecting" ? "CONNECTING…" : "CONNECT YOUR SCOOTER →"}</button> : <button className="aeronix-primary aeronix-home-connect" onClick={disconnectScooter}>SCOOTER CONNECTED · DISCONNECT</button>}
                  <div className="aeronix-status"><span className={`aeronix-status-dot ${isConnected ? "on" : ""}`} />{isConnected ? "G3 MAX LINK ESTABLISHED" : "WAITING FOR DEVICE CONNECTION"}</div>
                  {bluetoothMessage && <div className="aeronix-message" role="status">{bluetoothMessage}</div>}{!bluetoothSupport.supported && <div className="aeronix-message">{bluetoothSupport.message || "Web Bluetooth wird in diesem Browser nicht unterstützt."}</div>}
                </div>
                <div className="aeronix-home-scooter"><G3SideView /></div>
              </section>
              <div className="aeronix-home-shortcuts">
                {[["LIVE DATA","LIVE","Speed · battery · amps · watts","live"],["YOUR MACHINE","VEHICLE","G3 Max information","vehicle"],["LAB CENTER","FLASH / UNLOCK","Visual demo experience","unlock"],["PREFERENCES","SETTINGS","Interface & read-only options","settings"],["SYSTEM STATUS","DIAGNOSTICS","Connection & status overview","diagnostics"],["PERSONALIZE","CUSTOM STUDIO","Build your own G3 interface","custom"]].map(([eyebrow,title,desc,id])=><button className="aeronix-shortcut" key={id} onClick={() => setTab(id)}><small>{eyebrow} ↗</small><strong>{title}</strong><span>{desc}</span></button>)}
              </div>
            </>}

          {tab === "live" && <section className="aeronix-grid"><article className="aeronix-card wide"><div className="aeronix-card-head"><h2>Live telemetry</h2><span className="aeronix-eyebrow">STREAM STATUS · {isConnected ? "LINKED" : "OFFLINE"}</span></div><SpeedGauge demoMode={demoMode} /><div className="aeronix-metrics">{metricItems.slice(1).map(([name,value,unit])=><div className="aeronix-metric" key={name}><small>{name}</small><strong>{value}</strong><em>{unit} · no sensor data</em></div>)}</div><div className="aeronix-empty">{isConnected ? "Geräteverbindung erkannt – es werden noch keine Messwerte vom Controller geliefert." : "Keine Verbindung. Verbinde den G3 Max, um die verfügbare Telemetrie prüfen zu können."}</div></article></section>}

          {tab === "vehicle" && <section className="aeronix-grid"><article className="aeronix-card"><h2>Vehicle identity</h2><div className="aeronix-setting-row"><div><strong>Model</strong><small>Ninebot G3 Max</small></div><span className="aeronix-lock">PROJECT TARGET</span></div><div className="aeronix-setting-row"><div><strong>Bluetooth name</strong><small>{device?.name || "Not detected"}</small></div></div><div className="aeronix-setting-row"><div><strong>VCU firmware</strong><small>Not read from device</small></div></div><div className="aeronix-setting-row"><div><strong>MCU firmware</strong><small>Not read from device</small></div></div></article><article className="aeronix-card"><h2>Battery & motor</h2><p>Spannung, Strom, Temperatur und Leistungswerte erscheinen hier erst, wenn sie über eine bestätigte Telemetrie-Schnittstelle ausgelesen werden können.</p><div className="aeronix-empty">No verified sensor values available</div></article></section>}

          {tab === "unlock" && <section className="aeronix-grid">
            <article className="aeronix-card wide aeronix-flash-card">
              <div className="aeronix-card-head"><h2>Flash / Unlock Center</h2><span className="aeronix-demo-pill">SIMULATION ONLY</span></div>
              <p>Erlebe den Ablauf eines Firmware-Unlocks als reine Bildschirm-Demo. Es wird keine Firmware geladen, kein Scooter entsperrt und keine Bluetooth-Schreibfunktion ausgeführt.</p>
              <div className="aeronix-flash-layout">
                <div className="aeronix-flash-orb" style={{"--progress": `${flashProgress}%`}}><div><strong>{flashProgress}%</strong><small>{flashState === "running" ? "SIMULATION" : flashState === "complete" ? "DEMO COMPLETE" : "READY"}</small></div></div>
                <div className="aeronix-flash-info">
                  <label className="aeronix-eyebrow" htmlFor="demo-firmware">DEMO FIRMWARE PROFILE</label>
                  <select id="demo-firmware" value={selectedDemoFirmware} onChange={e => setSelectedDemoFirmware(e.target.value)} disabled={flashState === "running"}>
                    <option>G3 MAX DEMO v1.0</option><option>G3 MAX VISUAL TEST v2.0</option><option>LAB PREVIEW v0.9</option>
                  </select>
                  <div className="aeronix-progress-track"><span style={{width:`${flashProgress}%`}} /></div>
                  <div className="aeronix-progress-label"><span>{flashState === "running" ? "Simulierter Vorgang läuft …" : flashState === "complete" ? "Demo erfolgreich abgeschlossen" : "Warte auf Demo-Start"}</span><b>{flashProgress}/100</b></div>
                  <div className="aeronix-demo-controls">
                    <button className="aeronix-primary" onClick={startDemoUnlock} disabled={flashState === "running"}>{flashState === "complete" ? "DEMO ERNEUT STARTEN" : "START DEMO UNLOCK →"}</button>
                    <button className="aeronix-ghost" onClick={resetDemoUnlock}>RESET</button>
                  </div>
                </div>
              </div>
              <div className="aeronix-message">DEMO-SCHUTZ AKTIV: Diese Funktion verändert ausschließlich die angezeigte Animation. Keine Verbindung zum Controller, kein Flashen und kein echtes Unlocking.</div>
            </article>
            <article className="aeronix-card"><div className="aeronix-card-head"><h2>Unlock status</h2><span className="aeronix-eyebrow">VIRTUAL STATUS</span></div><div className="aeronix-status"><span className={`aeronix-status-dot ${flashState === "complete" ? "on" : ""}`} />{flashState === "complete" ? "Demo completed" : flashState === "running" ? "Demo in progress" : "Awaiting simulation"}</div><div className="aeronix-setting-row"><div><strong>Firmware profile</strong><small>{selectedDemoFirmware}</small></div><span className="aeronix-lock">VIRTUAL</span></div><div className="aeronix-setting-row"><div><strong>Controller write</strong><small>Disabled in this build</small></div><span className="aeronix-lock">LOCKED</span></div></article>
            <article className="aeronix-card"><div className="aeronix-card-head"><h2>Process log</h2><span className="aeronix-eyebrow">LOCAL DEMO</span></div><div className="aeronix-message">[00:00] AERONIX demo environment ready<br/>[ --:-- ] Selected: {selectedDemoFirmware}<br/>[ --:-- ] {flashState === "idle" ? "Waiting for user input" : flashState === "running" ? "Rendering simulated progress" : "Simulation finished · no device changes"}</div></article>
          </section>}

          {tab === "settings" && <section className="aeronix-grid"><article className="aeronix-card wide"><div className="aeronix-card-head"><h2>Vehicle settings</h2><span className="aeronix-eyebrow">PROJECT INTERFACE</span></div><p>Die Oberfläche ist für die Darstellung von Fahrzeugparametern vorbereitet. Werte werden nicht an den Controller geschrieben.</p>{[["Current / Ampere","Motorstrom- und Batteriestromwerte – nur Anzeige"],["Motor parameters","Verfügbare Motorinformationen – nur Anzeige"],["Speed profile","Geschwindigkeitsstatus – nur Anzeige"],["Controller configuration","Controller- und Firmwareinformationen – nur Anzeige"]].map(([title,desc])=><div className="aeronix-setting-row" key={title}><div><strong>{title}</strong><small>{desc}</small></div><span className="aeronix-lock">READ ONLY</span></div>)}<div className="aeronix-message">Schreibfunktionen und Änderungen an Stromgrenzen, Leistungs- oder Geschwindigkeitsparametern sind in dieser Version nicht aktiv.</div></article><article className="aeronix-card wide"><div className="aeronix-card-head"><h2>Light effects · preview</h2><span className="aeronix-demo-pill">SCREEN DEMO</span></div><p>Vorschau eines sanften Licht-Pulses innerhalb der App. Sie steuert keine Scooter-Beleuchtung. Schnelles Stroboskop-Flackern ist aus Sicherheitsgründen nicht enthalten.</p><div className="aeronix-light-preview"><div className={`aeronix-light-bar ${lightPreview ? "on" : ""}`} aria-label={lightPreview ? "Lichtvorschau aktiv" : "Lichtvorschau aus"}/><div className="aeronix-light-caption">{lightPreview ? "PULSE PREVIEW · ON" : "LIGHT PREVIEW · OFF"}</div></div><button className={lightPreview ? "aeronix-ghost" : "aeronix-primary"} onClick={() => setLightPreview(v => !v)}>{lightPreview ? "TURN PREVIEW OFF" : "START LIGHT PREVIEW →"}</button><div className="aeronix-message">Nur ein visueller Effekt auf dem Bildschirm – keine Verbindung zu LEDs oder zum Controller.</div></article></section>}

          {tab === "custom" && <section className="aeronix-grid aeronix-custom-grid">
            <article className="aeronix-card wide"><div className="aeronix-card-head"><h2>G3 Custom Studio</h2><span className="aeronix-demo-pill">YOUR INTERFACE</span></div><p>Gestalte dein persönliches AERONIX G3-Dashboard. Alle Anpassungen betreffen nur das Aussehen dieser Webseite.</p>
              <div className="aeronix-custom-preview"><div className="aeronix-custom-preview-top"><span>AERO<span>NIX</span></span><small>G3 MAX · CUSTOM BUILD</small></div><div className="aeronix-custom-preview-speed">28<span> km/h</span></div><div className="aeronix-custom-preview-line"/><div className="aeronix-custom-preview-bottom"><span>BATTERY <b>86%</b></span><span>POWER <b>— W</b></span><span>RANGE <b>— km</b></span></div></div>
            </article>
            <article className="aeronix-card"><div className="aeronix-card-head"><h2>Accent color</h2><span className="aeronix-eyebrow">COLOR LAB</span></div><p>Wähle die Hauptfarbe deiner Oberfläche.</p><div className="aeronix-color-options">{[["Ice Cyan","#55e7ff"],["Electric Violet","#a78bfa"],["Neon Green","#7cf7b0"],["Hot Pink","#ff82c8"],["Amber","#ffc36b"],["Arctic Blue","#78aaff"]].map(([name,color])=><button key={color} className={`aeronix-color-choice ${customAccent === color ? "selected" : ""}`} onClick={() => setCustomAccent(color)}><i style={{background:color}}/><span>{name}</span>{customAccent === color && <b>✓</b>}</button>)}</div></article>
            <article className="aeronix-card"><div className="aeronix-card-head"><h2>Interface options</h2><span className="aeronix-eyebrow">DISPLAY</span></div><div className="aeronix-setting-row"><div><strong>Compact dashboard</strong><small>Etwas engere Kartenabstände</small></div><button className={customCompact ? "aeronix-primary" : "aeronix-ghost"} onClick={() => setCustomCompact(v => !v)}>{customCompact ? "ON" : "OFF"}</button></div><div className="aeronix-setting-row"><div><strong>Snow particles</strong><small>Schneeflocken im Hintergrund</small></div><button className={customSnow ? "aeronix-primary" : "aeronix-ghost"} onClick={() => setCustomSnow(v => !v)}>{customSnow ? "ON" : "OFF"}</button></div><div className="aeronix-setting-row"><div><strong>Selected accent</strong><small>{customAccent.toUpperCase()}</small></div><span className="aeronix-lock">ACTIVE</span></div></article>
            <article className="aeronix-card wide"><div className="aeronix-card-head"><h2>Build information</h2><span className="aeronix-eyebrow">CUSTOM G3 EDITION</span></div><div className="aeronix-setting-row"><div><strong>Profile</strong><small>AERONIX G3 MAX · CUSTOM</small></div><span className="aeronix-lock">LOCAL</span></div><div className="aeronix-setting-row"><div><strong>Vehicle communication</strong><small>In dieser Edition nur Demo-Anzeige</small></div><span className="aeronix-lock">DISABLED</span></div><div className="aeronix-message">Deine Design-Auswahl wird sofort auf die Oberfläche angewendet. Es werden keine Fahrzeugdaten verändert.</div></article>
          </section>}

          {tab === "diagnostics" && <section className="aeronix-grid"><article className="aeronix-card wide"><div className="aeronix-card-head"><h2>Diagnostics</h2><span className="aeronix-eyebrow">HEALTH MONITOR</span></div><p>Diagnosewerte und Fehlercodes werden erst angezeigt, wenn der Scooter sie über eine unterstützte Schnittstelle bereitstellt.</p><div className="aeronix-status"><span className="aeronix-status-dot"/>No diagnostic data received</div><div className="aeronix-empty">Keine Fehlercodes oder Temperaturwarnungen ausgelesen. Das bedeutet nicht, dass der Scooter fehlerfrei ist.</div></article></section>}

          </div>
          <footer className="aeronix-footerline"><span>AERONIX © 2026</span><span>INDEPENDENT G3 MAX PROJECT · NOT AFFILIATED WITH SEGWAY</span></footer>
        </main>
      )}
    </div>
  );
}
