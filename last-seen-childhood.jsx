import { useState, useEffect, useRef, useCallback } from "react";

/* ─── GLOBAL CSS ─────────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
  @keyframes blink     { 0%,100%{opacity:1}      50%{opacity:0} }
  @keyframes float     { 0%,100%{transform:translateY(0)}   50%{transform:translateY(-8px)} }
  @keyframes swing     { 0%,100%{transform:rotate(-5deg)}   50%{transform:rotate(5deg)} }
  @keyframes shimmer   { 0%,100%{opacity:0.5}    50%{opacity:1} }
  @keyframes pulse     { 0%,100%{opacity:0.3}    50%{opacity:0.8} }
  @keyframes flicker   { 0%,100%{opacity:1} 93%{opacity:0.8} 95%{opacity:1} 97%{opacity:0.88} }
  @keyframes screenOn  { 0%{opacity:0;transform:scaleY(0.01)} 40%{opacity:1;transform:scaleY(1)} }
  @keyframes noti      { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }
  @keyframes spin      { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes fadeUp    { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
  @keyframes typeIn    { from{width:0} to{width:100%} }
  @keyframes waveBar   { 0%,100%{height:4px} 50%{height:18px} }
  @keyframes progressBar { from{width:0%} to{width:var(--w)} }
  @keyframes ripple    { 0%{transform:scale(0);opacity:1} 100%{transform:scale(4);opacity:0} }
  @keyframes glow      { 0%,100%{box-shadow:0 0 8px rgba(60,120,255,0.2)} 50%{box-shadow:0 0 24px rgba(60,120,255,0.5)} }
  @keyframes puddle    { 0%{transform:scale(0);opacity:0.6} 100%{transform:scale(3);opacity:0} }
  @keyframes slideIn   { from{opacity:0;transform:translateX(-20px)} to{opacity:1;transform:translateX(0)} }
  @keyframes ticker    { 0%{transform:translateX(100%)} 100%{transform:translateX(-100%)} }
  @keyframes breathe   { 0%,100%{transform:scale(1)} 50%{transform:scale(1.015)} }
  @keyframes scan      { 0%{top:-10%} 100%{top:110%} }
  @keyframes cardFlip  { 0%{transform:rotateY(0)} 100%{transform:rotateY(180deg)} }
  @keyframes letterOpen{ from{max-height:0;opacity:0} to{max-height:600px;opacity:1} }
  @keyframes starFloat { 0%{transform:translateY(0) rotate(0deg);opacity:1} 100%{transform:translateY(-120px) rotate(360deg);opacity:0} }

  *{box-sizing:border-box;margin:0;padding:0;}
  html{scroll-behavior:smooth;}
  body{background:#080c14;color:#b0bcd0;font-family:'Inter',system-ui,sans-serif;overflow-x:hidden;}
  ::selection{background:rgba(60,120,255,0.25);}
  ::-webkit-scrollbar{width:3px;}
  ::-webkit-scrollbar-track{background:#080c14;}
  ::-webkit-scrollbar-thumb{background:#1a2030;border-radius:2px;}
`;

/* ─── RAIN ───────────────────────────────────────────────────────────────── */
function RainCanvas({ intensity = 1 }) {
  const ref = useRef(null), anim = useRef(null), drops = useRef([]);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    const resize = () => { c.width = innerWidth; c.height = innerHeight; };
    resize(); addEventListener("resize", resize);
    drops.current = Array.from({ length: Math.floor(140 * intensity) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      len: Math.random() * 20 + 8, spd: Math.random() * 5 + 7,
      op: Math.random() * 0.35 + 0.07,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.strokeStyle = "rgba(140,170,215,0.55)"; ctx.lineWidth = 0.6;
      drops.current.forEach(d => {
        ctx.globalAlpha = d.op; ctx.beginPath(); ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 1.2, d.y + d.len); ctx.stroke();
        d.y += d.spd; if (d.y > c.height) { d.y = -d.len; d.x = Math.random() * c.width; }
      });
      ctx.globalAlpha = 1; anim.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(anim.current); removeEventListener("resize", resize); };
  }, [intensity]);
  return <canvas ref={ref} style={{ position:"fixed",top:0,left:0,pointerEvents:"none",zIndex:5,opacity:0.6 }} />;
}

/* ─── FILM GRAIN ─────────────────────────────────────────────────────────── */
function FilmGrain() {
  const ref = useRef(null), anim = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); c.width = 256; c.height = 256;
    const draw = () => {
      const img = ctx.createImageData(256,256);
      for (let i=0;i<img.data.length;i+=4){ const v=(Math.random()*55)|0; img.data[i]=img.data[i+1]=img.data[i+2]=v; img.data[i+3]=Math.random()*22; }
      ctx.putImageData(img,0,0); anim.current = requestAnimationFrame(draw);
    };
    draw(); return () => cancelAnimationFrame(anim.current);
  },[]);
  return <canvas ref={ref} style={{ position:"fixed",top:0,left:0,width:"100%",height:"100%",pointerEvents:"none",zIndex:6,opacity:0.13,mixBlendMode:"overlay" }} />;
}

/* ─── SCANLINES ──────────────────────────────────────────────────────────── */
const Scanlines = () => <div style={{ position:"fixed",top:0,left:0,width:"100%",height:"100%",pointerEvents:"none",zIndex:7,backgroundImage:"repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,0.04) 3px,rgba(0,0,0,0.04) 6px)" }} />;

/* ─── MOUSE LIGHT ────────────────────────────────────────────────────────── */
function MouseLight() {
  const [p,setP]=useState({x:-400,y:-400});
  useEffect(()=>{ const h=e=>setP({x:e.clientX,y:e.clientY}); addEventListener("mousemove",h); return()=>removeEventListener("mousemove",h); },[]);
  return <div style={{ position:"fixed",top:p.y-200,left:p.x-200,width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(80,140,255,0.045) 0%,transparent 70%)",pointerEvents:"none",zIndex:4,transition:"top 0.07s,left 0.07s" }} />;
}

/* ─── DUST ───────────────────────────────────────────────────────────────── */
function FloatingDust() {
  const pts = useRef(Array.from({length:28},(_,i)=>({ id:i,x:Math.random()*100,y:Math.random()*100,sz:Math.random()*2.5+0.7,spd:Math.random()*0.018+0.004,op:Math.random()*0.28+0.07 })));
  const [tick,setTick]=useState(0);
  useEffect(()=>{ const id=setInterval(()=>setTick(t=>t+1),85); return()=>clearInterval(id); },[]);
  pts.current.forEach(p=>{ p.y-=p.spd; p.x+=Math.sin(tick*0.011+p.id)*0.022; if(p.y<-2)p.y=102; });
  return <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:3,overflow:"hidden"}}>{pts.current.map(p=><div key={p.id} style={{position:"absolute",left:`${p.x}%`,top:`${p.y}%`,width:p.sz,height:p.sz,borderRadius:"50%",background:`rgba(160,200,255,${p.op})`}} />)}</div>;
}

/* ─── DIGITAL GLITCH ─────────────────────────────────────────────────────── */
function DigitalGlitch({ active }) {
  const [lines,setLines]=useState([]);
  useEffect(()=>{
    if(!active)return;
    const id=setInterval(()=>{
      if(Math.random()>0.68){ setLines(Array.from({length:Math.floor(Math.random()*3+1)},()=>({ top:Math.random()*100,h:Math.random()*3+1,op:Math.random()*0.35+0.1,dx:(Math.random()-0.5)*18,col:Math.random()>0.5?"rgba(80,160,255,0.45)":"rgba(255,80,180,0.3)" }))); setTimeout(()=>setLines([]),55+Math.random()*110); }
    },900);
    return()=>clearInterval(id);
  },[active]);
  return <div style={{position:"absolute",inset:0,pointerEvents:"none",zIndex:10,overflow:"hidden"}}>{lines.map((l,i)=><div key={i} style={{position:"absolute",left:0,right:0,top:`${l.top}%`,height:`${l.h}px`,background:l.col,transform:`translateX(${l.dx}px)`,mixBlendMode:"screen"}} />)}</div>;
}

/* ─── FADE SECTION ───────────────────────────────────────────────────────── */
function FadeSection({ children, delay=0, style={} }) {
  const ref=useRef(null); const [v,setV]=useState(false);
  useEffect(()=>{ const obs=new IntersectionObserver(([e])=>{ if(e.isIntersecting)setV(true); },{threshold:0.1}); if(ref.current)obs.observe(ref.current); return()=>obs.disconnect(); },[]);
  return <div ref={ref} style={{ opacity:v?1:0,transform:v?"translateY(0)":"translateY(38px)",transition:`opacity 1.2s ${delay}ms ease,transform 1.2s ${delay}ms ease`,...style }}>{children}</div>;
}

/* ─── FLAT SCREEN TV ─────────────────────────────────────────────────────── */
function FlatTV({ children, label="HDMI 1" }) {
  return (
    <div style={{position:"relative",maxWidth:480,margin:"0 auto"}}>
      <div style={{width:"26%",height:9,background:"linear-gradient(#1a1e24,#0d0f12)",margin:"0 auto",borderRadius:"0 0 4px 4px"}} />
      <div style={{width:"44%",height:5,background:"#0a0c0e",margin:"0 auto -1px",borderRadius:2}} />
      <div style={{background:"linear-gradient(135deg,#1c2028,#0e1016)",borderRadius:10,padding:"10px 10px 12px",boxShadow:"0 0 0 2px #22262e,0 20px 55px rgba(0,0,0,0.9),0 0 35px rgba(60,100,255,0.04)",border:"1px solid #22262e"}}>
        <div style={{position:"relative",borderRadius:5,overflow:"hidden",aspectRatio:"16/9",background:"#000"}}>
          {children}
          <DigitalGlitch active={true} />
          <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(255,255,255,0.025) 0%,transparent 50%)",pointerEvents:"none"}} />
        </div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:7,padding:"0 5px"}}>
          <div style={{width:5,height:5,borderRadius:"50%",background:"#1a6aff",boxShadow:"0 0 5px #1a6aff",animation:"shimmer 2s infinite"}} />
          <div style={{fontSize:7,color:"#4a7a9a",fontFamily:"monospace",letterSpacing:2}}>{label}</div>
          <div style={{display:"flex",gap:3}}>{[0,1,2].map(i=><div key={i} style={{width:12,height:3,background:"#141c28",borderRadius:1}} />)}</div>
        </div>
      </div>
    </div>
  );
}

/* ─── ANDROID PHONE ──────────────────────────────────────────────────────── */
function AndroidPhone({ children, notif }) {
  return (
    <div style={{width:190,margin:"0 auto"}}>
      <div style={{background:"linear-gradient(160deg,#1a1e26,#0e1018)",borderRadius:26,padding:"12px 7px 16px",boxShadow:"0 18px 45px rgba(0,0,0,0.82),0 0 0 1px #252932",border:"1px solid #252932"}}>
        <div style={{width:38,height:4,background:"#0a0c10",borderRadius:2,margin:"0 auto 10px"}} />
        <div style={{borderRadius:14,overflow:"hidden",aspectRatio:"9/16",background:"#050608",position:"relative"}}>
          {children}
          {notif&&<div style={{position:"absolute",top:8,left:8,right:8,background:"rgba(18,22,34,0.96)",borderRadius:8,padding:"8px 10px",border:"1px solid rgba(255,255,255,0.05)",animation:"noti 0.4s ease"}}>
            <div style={{fontSize:8,color:"#4a8aff",fontFamily:"sans-serif",fontWeight:700,marginBottom:2}}>{notif.app}</div>
            <div style={{fontSize:9,color:"#8090b0",fontFamily:"sans-serif",lineHeight:1.4}}>{notif.msg}</div>
          </div>}
        </div>
        <div style={{width:26,height:26,borderRadius:"50%",border:"1px solid #22293a",margin:"9px auto 0",display:"flex",alignItems:"center",justifyContent:"center"}}><div style={{width:9,height:9,borderRadius:2,border:"1px solid #32394a"}} /></div>
      </div>
    </div>
  );
}

/* ─── MUSIC PLAYER BAR ───────────────────────────────────────────────────── */
function MusicPlayerBar({ playing, onToggle, song }) {
  const [prog, setProg] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setProg(p => p >= 100 ? 0 : p + 0.15), 100);
    return () => clearInterval(id);
  }, [playing]);
  return (
    <div style={{ position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",zIndex:100,background:"rgba(8,12,20,0.95)",border:"1px solid rgba(60,120,255,0.18)",borderRadius:50,padding:"8px 16px 8px 12px",display:"flex",alignItems:"center",gap:12,backdropFilter:"blur(12px)",boxShadow:"0 8px 32px rgba(0,0,0,0.6),0 0 0 1px rgba(60,120,255,0.08)" }}>
      <button onClick={onToggle} style={{ width:32,height:32,borderRadius:"50%",background:playing?"rgba(60,120,255,0.2)":"rgba(30,40,60,0.8)",border:"1px solid rgba(60,120,255,0.3)",color:"#4a8aff",fontSize:12,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",animation:playing?"glow 2s infinite":"none" }}>
        {playing?"⏸":"▶"}
      </button>
      <div style={{display:"flex",flexDirection:"column",gap:3,minWidth:140}}>
        <div style={{fontSize:10,color:"#7090b8",fontFamily:"'JetBrains Mono',monospace",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{song}</div>
        <div style={{height:2,background:"rgba(60,120,255,0.1)",borderRadius:1,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${prog}%`,background:"linear-gradient(to right,#4a8aff,#7ab0ff)",borderRadius:1,transition:"width 0.1s linear"}} />
        </div>
      </div>
      {playing&&<div style={{display:"flex",gap:2,alignItems:"center"}}>
        {[0,1,2,3].map(i=><div key={i} style={{width:2,background:"#4a8aff",borderRadius:1,animation:`waveBar 0.8s ${i*0.15}s ease-in-out infinite`}} />)}
      </div>}
    </div>
  );
}

/* ─── STATIC SCREEN ──────────────────────────────────────────────────────── */
function StaticScreen({ children }) {
  const ref=useRef(null),anim=useRef(null);
  useEffect(()=>{
    const c=ref.current; if(!c)return;
    const ctx=c.getContext("2d"); c.width=320; c.height=180;
    const draw=()=>{ const img=ctx.createImageData(320,180); for(let i=0;i<img.data.length;i+=4){const v=(Math.random()*90+35)|0;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255;} ctx.putImageData(img,0,0); anim.current=requestAnimationFrame(draw); };
    draw(); return()=>cancelAnimationFrame(anim.current);
  },[]);
  return <div style={{position:"relative",width:"100%",height:"100%"}}><canvas ref={ref} style={{width:"100%",height:"100%",display:"block"}} /><div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>{children}</div></div>;
}

/* ─── TYPEWRITER ─────────────────────────────────────────────────────────── */
function Typewriter({ text, delay=0, speed=70, style={} }) {
  const [d,setD]=useState(""); const [started,setStarted]=useState(false);
  useEffect(()=>{ const t=setTimeout(()=>setStarted(true),delay); return()=>clearTimeout(t); },[delay]);
  useEffect(()=>{
    if(!started)return; let i=0;
    const id=setInterval(()=>{ setD(text.slice(0,i+1)); i++; if(i>=text.length)clearInterval(id); },speed);
    return()=>clearInterval(id);
  },[started,text,speed]);
  return <span style={style}>{d}{d.length<text.length&&<span style={{animation:"blink 1s step-end infinite",color:"#4a8aff"}}>|</span>}</span>;
}

/* ─── POLAROID ───────────────────────────────────────────────────────────── */
function Polaroid({ memory }) {
  const [h,setH]=useState(false);
  const rot=useRef((Math.random()-0.5)*11).current;
  return (
    <div onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{ background:"#eeecea",padding:"9px 9px 30px",boxShadow:h?"0 22px 55px rgba(0,0,0,0.88),0 0 20px rgba(60,120,255,0.18)":"0 7px 24px rgba(0,0,0,0.65)",transform:h?`rotate(0deg) scale(1.11) translateY(-14px)`:`rotate(${rot}deg)`,transition:"all 0.42s cubic-bezier(0.23,1,0.32,1)",cursor:"pointer",position:"relative",width:162,flexShrink:0 }}>
      <div style={{width:"100%",aspectRatio:"1",background:memory.bg,display:"flex",alignItems:"center",justifyContent:"center",position:"relative",overflow:"hidden"}}>
        <div style={{fontSize:36}}>{memory.emoji}</div>
        <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(0,0,0,0.08),rgba(60,80,130,0.18))",mixBlendMode:"multiply"}} />
        <div style={{position:"absolute",bottom:3,right:5,fontSize:7,color:"rgba(255,210,80,0.85)",fontFamily:"monospace"}}>{memory.date}</div>
      </div>
      <div style={{marginTop:7,textAlign:"center",fontSize:9,color:"#48525e",fontStyle:"italic",lineHeight:1.35,fontFamily:"sans-serif"}}>{memory.caption}</div>
      {h&&<div style={{position:"absolute",bottom:"106%",left:"50%",transform:"translateX(-50%)",marginBottom:8,background:"rgba(6,8,16,0.97)",color:"#6a9aff",fontSize:11,padding:"10px 13px",borderRadius:6,width:206,textAlign:"center",fontStyle:"italic",lineHeight:1.65,border:"1px solid rgba(60,100,255,0.18)",zIndex:30,fontFamily:"sans-serif",whiteSpace:"normal"}}>{memory.snippet}</div>}
    </div>
  );
}

/* ─── WHATSAPP CHAT ──────────────────────────────────────────────────────── */
function WAChat({ msgs, friend }) {
  return (
    <div style={{background:"#0b0e14",borderRadius:10,overflow:"hidden",border:"1px solid rgba(255,255,255,0.05)"}}>
      <div style={{background:"#128C7E",padding:"9px 14px",display:"flex",alignItems:"center",gap:10}}>
        <div style={{width:30,height:30,borderRadius:"50%",background:"#075E54",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13}}>{friend.avatar}</div>
        <div><div style={{fontSize:12,color:"#fff",fontWeight:700,fontFamily:"sans-serif"}}>{friend.name}</div><div style={{fontSize:8,color:"rgba(255,255,255,0.55)",fontFamily:"sans-serif"}}>{friend.status}</div></div>
      </div>
      <div style={{background:"#0d1117",padding:"10px 9px",display:"flex",flexDirection:"column",gap:5}}>
        {msgs.map((m,i)=>(
          <div key={i} style={{display:"flex",justifyContent:m.me?"flex-end":"flex-start"}}>
            <div style={{background:m.me?"#005c4b":"#1f2937",padding:"6px 10px",borderRadius:m.me?"10px 10px 2px 10px":"10px 10px 10px 2px",maxWidth:"78%"}}>
              <div style={{fontSize:11,color:m.me?"#d4f5dc":"#dde4f0",fontFamily:"sans-serif",lineHeight:1.4}}>{m.text}</div>
              <div style={{fontSize:7,color:"rgba(255,255,255,0.32)",textAlign:"right",marginTop:2,fontFamily:"sans-serif"}}>{m.time} {m.me&&"✓✓"}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── TV CONTENT ─────────────────────────────────────────────────────────── */
function TVContent({ ch }) {
  const map = {
    cn:   { label:"CARTOON NETWORK", col:"#ff6600", emoji:"👽", sub:"Ben 10 · Oggy · Generator Rex" },
    pogo: { label:"POGO TV",          col:"#ff2d78", emoji:"🤖", sub:"Doraemon · Shin-chan · Chhota Bheem" },
    star: { label:"STAR SPORTS",      col:"#4a8aff", emoji:"🏏", sub:"IND vs AUS · LIVE" },
    yt:   { label:"YOUTUBE",          col:"#ff0000", emoji:"▶",  sub:"Minecraft · PewDiePie · RealSteveJobs" },
    hd:   { label:"HUNGAMA TV",       col:"#ff9f00", emoji:"🎪", sub:"Fukrey · Kick · Power Rangers" },
  };
  const d = map[ch]||map.cn;
  return (
    <div style={{width:"100%",height:"100%",background:"linear-gradient(140deg,#04060c,#080d1a)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:9,padding:16,position:"relative"}}>
      <div style={{fontSize:8,letterSpacing:3,color:d.col,fontFamily:"monospace",border:`1px solid ${d.col}40`,padding:"2px 8px",borderRadius:2}}>{d.label}</div>
      <div style={{fontSize:32,animation:"float 3s ease infinite"}}>{d.emoji}</div>
      <div style={{fontSize:9,color:"#6a8aaa",fontFamily:"sans-serif",textAlign:"center"}}>{d.sub}</div>
      <div style={{position:"absolute",top:7,right:9,fontSize:7,color:"#90b8d0",fontFamily:"monospace",animation:"blink 1.2s step-end infinite"}}>● REC</div>
      <div style={{position:"absolute",bottom:6,left:8,fontSize:7,color:"#8ab8d8",fontFamily:"monospace"}}>21:04</div>
    </div>
  );
}

/* ─── SONG CARD ──────────────────────────────────────────────────────────── */
function SongCard({ song, active, onClick }) {
  return (
    <div onClick={onClick} style={{ background:active?"rgba(60,120,255,0.1)":"rgba(12,16,26,0.8)",border:`1px solid ${active?"rgba(60,120,255,0.35)":"rgba(60,120,255,0.07)"}`,borderRadius:8,padding:"12px 14px",cursor:"pointer",transition:"all 0.25s ease",display:"flex",alignItems:"center",gap:12 }}>
      <div style={{width:36,height:36,borderRadius:6,background:song.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{song.emoji}</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:12,color:active?"#7aaeff":"#5a7090",fontWeight:600,fontFamily:"'Inter',sans-serif",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{song.title}</div>
        <div style={{fontSize:10,color:"#8ab8d8",fontFamily:"monospace",marginTop:2}}>{song.artist} · {song.year}</div>
      </div>
      {active&&<div style={{display:"flex",gap:2,alignItems:"center"}}>{[0,1,2].map(i=><div key={i} style={{width:2,background:"#4a8aff",borderRadius:1,animation:`waveBar 0.7s ${i*0.18}s ease-in-out infinite`}} />)}</div>}
    </div>
  );
}

/* ─── MEMORY TIMELINE DOT ────────────────────────────────────────────────── */
function TimelineDot({ year, text, active, onClick }) {
  return (
    <div onClick={onClick} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,cursor:"pointer"}}>
      <div style={{width:active?14:8,height:active?14:8,borderRadius:"50%",background:active?"#4a8aff":"#8aaac8",border:`2px solid ${active?"#4a8aff":"#5a8aaa"}`,transition:"all 0.3s ease",boxShadow:active?"0 0 12px rgba(74,138,255,0.5)":"none"}} />
      <div style={{fontSize:9,fontFamily:"monospace",color:active?"#4a8aff":"#5a8aaa",letterSpacing:1,transition:"color 0.3s"}}>{year}</div>
      {active&&<div style={{fontSize:10,color:"#8ab8d8",fontStyle:"italic",fontFamily:"sans-serif",textAlign:"center",maxWidth:80,lineHeight:1.4,animation:"fadeUp 0.4s ease"}}>{text}</div>}
    </div>
  );
}

/* ─── GAME CARD ──────────────────────────────────────────────────────────── */
function GameCard({ game }) {
  const [h,setH]=useState(false);
  return (
    <div onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{background:h?"rgba(20,28,44,0.9)":"rgba(12,16,26,0.8)",border:`1px solid ${h?"rgba(60,120,255,0.22)":"rgba(60,120,255,0.07)"}`,borderRadius:8,padding:"16px 14px",transition:"all 0.3s ease",cursor:"pointer",transform:h?"translateY(-4px)":"none"}}>
      <div style={{fontSize:28,marginBottom:10}}>{game.emoji}</div>
      <div style={{fontSize:12,color:"#4a7adf",fontWeight:600,marginBottom:6,fontFamily:"'Inter',sans-serif"}}>{game.name}</div>
      <div style={{fontSize:11,color:"#80a0be",fontStyle:"italic",lineHeight:1.7}}>{game.memory}</div>
      <div style={{marginTop:10,fontSize:9,fontFamily:"monospace",color:"#8ab8d0",letterSpacing:1}}>{game.platform}</div>
    </div>
  );
}

/* ─── SCHOOL SUBJECT CARD ────────────────────────────────────────────────── */
function SubjectBar({ subject, score, color }) {
  const [show,setShow]=useState(false);
  const ref=useRef(null);
  useEffect(()=>{ const obs=new IntersectionObserver(([e])=>{ if(e.isIntersecting)setShow(true); },{threshold:0.5}); if(ref.current)obs.observe(ref.current); return()=>obs.disconnect(); },[]);
  return (
    <div ref={ref} style={{marginBottom:14}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
        <span style={{fontSize:11,fontFamily:"monospace",color:"#9ab8d0",letterSpacing:1}}>{subject}</span>
        <span style={{fontSize:11,fontFamily:"monospace",color:color}}>{score}/100</span>
      </div>
      <div style={{height:4,background:"rgba(255,255,255,0.04)",borderRadius:2,overflow:"hidden"}}>
        <div style={{ height:"100%",width:show?`${score}%`:"0%",background:`linear-gradient(to right,${color}88,${color})`,borderRadius:2,transition:"width 1.5s cubic-bezier(0.23,1,0.32,1)" }} />
      </div>
    </div>
  );
}

/* ─── PUDDLE CANVAS ──────────────────────────────────────────────────────── */
function PuddleCanvas() {
  const ref = useRef(null);
  const ripples = useRef([]);
  const anim = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize();
    const addRipple = () => {
      ripples.current.push({ x: Math.random() * c.width, y: Math.random() * c.height, r: 0, maxR: Math.random() * 40 + 20, op: 0.5, speed: Math.random() * 0.8 + 0.4 });
    };
    const dropInterval = setInterval(addRipple, 600);
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      ripples.current = ripples.current.filter(rp => rp.op > 0.01);
      ripples.current.forEach(rp => {
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(100,160,255,${rp.op})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        rp.r += rp.speed; rp.op *= 0.96;
      });
      anim.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(anim.current); clearInterval(dropInterval); };
  }, []);
  return <canvas ref={ref} style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }} />;
}

/* ─── MOOD METER ─────────────────────────────────────────────────────────── */
function MoodMeter() {
  const [mood, setMood] = useState(null);
  const moods = [
    { emoji:"😭", label:"Full tears",     color:"#4a8aff" },
    { emoji:"🥺", label:"Emotional",      color:"#7a6aff" },
    { emoji:"😔", label:"Bittersweet",    color:"#8a5aaf" },
    { emoji:"🙂", label:"Nostalgic",      color:"#5a8a6a" },
    { emoji:"😌", label:"At peace",       color:"#4a7a8a" },
  ];
  return (
    <div style={{ background:"rgba(8,12,20,0.9)", border:"1px solid rgba(60,120,255,0.08)", borderRadius:10, padding:"24px 22px" }}>
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, letterSpacing:3, color:"#8ab8d8", marginBottom:18 }}>HOW ARE YOU FEELING RIGHT NOW?</div>
      <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
        {moods.map((m,i) => (
          <button key={i} onClick={() => setMood(i)}
            style={{ flex:1, minWidth:80, padding:"12px 8px", background:mood===i?`${m.color}18`:"rgba(10,14,22,0.8)", border:`1px solid ${mood===i?m.color+"55":"rgba(60,120,255,0.07)"}`, borderRadius:8, cursor:"pointer", transition:"all 0.25s", display:"flex", flexDirection:"column", alignItems:"center", gap:5 }}>
            <div style={{ fontSize:22 }}>{m.emoji}</div>
            <div style={{ fontSize:9, fontFamily:"monospace", color:mood===i?m.color:"#5a8aaa", letterSpacing:0.5 }}>{m.label}</div>
          </button>
        ))}
      </div>
      {mood !== null && (
        <div style={{ marginTop:18, padding:"14px 16px", background:"rgba(6,10,18,0.95)", borderRadius:8, border:"1px solid rgba(60,120,255,0.07)", animation:"slideIn 0.4s ease" }}>
          <div style={{ fontSize:12, color:"#9ab8d0", fontStyle:"italic", lineHeight:1.8, fontFamily:"serif" }}>
            {mood===0 && "\"It's okay. These feelings mean you loved something real. Let it out.\""}
            {mood===1 && "\"That tightness in your chest? That's what it feels like to miss something beautiful.\""}
            {mood===2 && "\"Bittersweet is the honest emotion. You can't have the sweet without knowing it's gone.\""}
            {mood===3 && "\"Nostalgia is just love with nowhere to go right now.\""}
            {mood===4 && "\"Peace means you've made your peace with it. That takes courage.\""}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── LETTER WRITER ──────────────────────────────────────────────────────── */
function LetterWriter() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const prompts = [
    "Dear younger me,",
    "I wish I had told you...",
    "The thing I miss most is...",
    "What I'd do differently...",
    "One more day I'd want back:",
  ];
  const [promptIdx, setPromptIdx] = useState(0);

  return (
    <div style={{ background:"rgba(8,12,20,0.9)", border:"1px solid rgba(60,120,255,0.08)", borderRadius:10, overflow:"hidden" }}>
      <div onClick={() => setOpen(o => !o)}
        style={{ padding:"18px 22px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom: open?"1px solid rgba(60,120,255,0.07)":"none" }}>
        <div>
          <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, letterSpacing:3, color:"#8ab8d8", marginBottom:4 }}>WRITE A LETTER</div>
          <div style={{ fontFamily:"'DM Serif Display',serif", fontStyle:"italic", fontSize:14, color:"#9ab8d0" }}>To your younger self</div>
        </div>
        <div style={{ fontSize:16, color:"#8ab8d8", transition:"transform 0.3s", transform:open?"rotate(180deg)":"none" }}>⌄</div>
      </div>

      {open && !sent && (
        <div style={{ padding:"20px 22px", animation:"letterOpen 0.5s ease" }}>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:14 }}>
            {prompts.map((p,i) => (
              <button key={i} onClick={() => { setPromptIdx(i); setText(p + " "); }}
                style={{ padding:"4px 12px", background:promptIdx===i?"rgba(60,120,255,0.12)":"rgba(10,14,22,0.8)", border:`1px solid ${promptIdx===i?"rgba(60,120,255,0.3)":"rgba(60,120,255,0.15)"}`, borderRadius:20, fontSize:9, fontFamily:"monospace", color:promptIdx===i?"#4a8aff":"#6a9abc", cursor:"pointer", transition:"all 0.2s" }}>
                {p}
              </button>
            ))}
          </div>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Start writing… this stays with you."
            style={{ width:"100%", minHeight:140, background:"rgba(6,10,18,0.8)", border:"1px solid rgba(60,120,255,0.1)", borderRadius:8, padding:"14px 16px", color:"#8ab8d8", fontFamily:"'DM Serif Display',serif", fontStyle:"italic", fontSize:14, lineHeight:1.9, resize:"vertical", outline:"none" }}
          />
          <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12, gap:10 }}>
            <div style={{ fontSize:10, color:"#8ab8d0", fontFamily:"monospace", alignSelf:"center" }}>{text.length} chars</div>
            <button onClick={() => { if(text.trim()) setSent(true); }}
              style={{ padding:"8px 22px", background:"rgba(60,120,255,0.12)", border:"1px solid rgba(60,120,255,0.25)", borderRadius:6, fontSize:10, fontFamily:"monospace", letterSpacing:2, color:"#4a8aff", cursor:"pointer", transition:"all 0.2s" }}
              onMouseEnter={e => e.target.style.background="rgba(60,120,255,0.2)"}
              onMouseLeave={e => e.target.style.background="rgba(60,120,255,0.12)"}>
              SEAL & SEND ✉
            </button>
          </div>
        </div>
      )}

      {open && sent && (
        <div style={{ padding:"28px 22px", textAlign:"center", animation:"fadeUp 0.6s ease" }}>
          <div style={{ fontSize:32, marginBottom:14 }}>✉️</div>
          <p style={{ fontFamily:"'DM Serif Display',serif", fontStyle:"italic", fontSize:15, color:"#9ab8d0", lineHeight:1.85 }}>
            "Your letter has been sent to the past.<br/>Somewhere, a younger version of you<br/>just felt a little less alone."
          </p>
          <button onClick={() => { setSent(false); setText(""); }}
            style={{ marginTop:16, padding:"6px 18px", background:"transparent", border:"1px solid rgba(60,120,255,0.1)", borderRadius:20, fontSize:9, fontFamily:"monospace", color:"#8ab8d8", cursor:"pointer", letterSpacing:2 }}>
            WRITE ANOTHER
          </button>
        </div>
      )}
    </div>
  );
}

/* ─── WHERE ARE THEY NOW ─────────────────────────────────────────────────── */
function WhereAreTheyNow({ people }) {
  const [active, setActive] = useState(null);
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))", gap:12 }}>
      {people.map((p,i) => (
        <div key={i} onClick={() => setActive(active===i?null:i)}
          style={{ background:active===i?"rgba(16,24,38,0.95)":"rgba(10,14,22,0.8)", border:`1px solid ${active===i?"rgba(60,120,255,0.2)":"rgba(60,120,255,0.06)"}`, borderRadius:8, padding:"16px 14px", cursor:"pointer", transition:"all 0.3s" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom: active===i?12:0 }}>
            <div style={{ width:36, height:36, borderRadius:"50%", background:`rgba(${p.color},0.15)`, border:`1px solid rgba(${p.color},0.3)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{p.avatar}</div>
            <div>
              <div style={{ fontSize:12, color:"#8ab8d8", fontWeight:600, fontFamily:"'Inter',sans-serif" }}>{p.name}</div>
              <div style={{ fontSize:9, color:"#8ab8d8", fontFamily:"monospace", letterSpacing:0.5 }}>{p.then}</div>
            </div>
          </div>
          {active===i && (
            <div style={{ animation:"slideIn 0.35s ease" }}>
              <div style={{ fontSize:9, color:"#4a8aff", fontFamily:"monospace", letterSpacing:1, marginBottom:6 }}>NOW · {p.year}</div>
              <div style={{ fontSize:11, color:"#80a0be", fontStyle:"italic", lineHeight:1.75, fontFamily:"serif" }}>{p.now}</div>
              <div style={{ marginTop:10, fontSize:9, color:"#8ab8d0", fontFamily:"monospace" }}>{p.city}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── EASTER EGG KONAMI ──────────────────────────────────────────────────── */
function EasterEgg() {
  const [seq, setSeq] = useState([]);
  const [unlocked, setUnlocked] = useState(false);
  const code = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  useEffect(() => {
    const h = e => {
      setSeq(prev => {
        const next = [...prev, e.key].slice(-10);
        if (next.join(",") === code.join(",")) setUnlocked(true);
        return next;
      });
    };
    addEventListener("keydown", h);
    return () => removeEventListener("keydown", h);
  }, []);
  if (!unlocked) return null;
  return (
    <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,0.96)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", textAlign:"center", padding:32 }}
      onClick={() => setUnlocked(false)}>
      <div style={{ fontSize:48, marginBottom:24, animation:"float 2s ease infinite" }}>🎮</div>
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, letterSpacing:4, color:"#4a8aff", marginBottom:16 }}>◈ CHEAT CODE ACTIVATED ◈</div>
      <div style={{ fontFamily:"'DM Serif Display',serif", fontStyle:"italic", fontSize:"clamp(18px,4vw,32px)", color:"#8ab8d8", lineHeight:1.7, maxWidth:500 }}>
        "You still remember the Konami Code.<br/>
        <span style={{ fontSize:"0.7em", color:"#8ab8d8" }}>Some things never leave us.</span>"
      </div>
      <div style={{ marginTop:32, display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center" }}>
        {["↑","↑","↓","↓","←","→","←","→","B","A"].map((k,i) => (
          <div key={i} style={{ width:32, height:32, borderRadius:4, background:"rgba(60,120,255,0.15)", border:"1px solid rgba(60,120,255,0.3)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontFamily:"monospace", color:"#4a8aff" }}>{k}</div>
        ))}
      </div>
      <div style={{ marginTop:28, fontSize:9, color:"#8ab8d0", fontFamily:"monospace", letterSpacing:3 }}>CLICK ANYWHERE TO CLOSE</div>
    </div>
  );
}

/* ─── CREDITS ROLL ────────────────────────────────────────────────────────── */
function CreditsRoll() {
  const lines = [
    { type:"title", text:"Last Seen Childhood" },
    { type:"year",  text:"2012 — 2019" },
    { type:"gap" },
    { type:"role",  label:"DIRECTED BY",       text:"Your Memory" },
    { type:"role",  label:"PRODUCED BY",       text:"Every Rainy Evening" },
    { type:"role",  label:"SCREENPLAY",        text:"Moments You Can't Describe" },
    { type:"role",  label:"MUSIC",             text:"Arijit Singh & Rain" },
    { type:"role",  label:"CINEMATOGRAPHY",    text:"Your Eyes at 14" },
    { type:"gap" },
    { type:"section", text:"CAST" },
    { type:"cast",  name:"The Best Friend",    played:"Someone you grew apart from" },
    { type:"cast",  name:"The Classroom",      played:"A place that still smells like chalk" },
    { type:"cast",  name:"The TV Remote",      played:"The most fought-over object" },
    { type:"cast",  name:"The School Bag",     played:"35% textbooks, 65% feelings" },
    { type:"cast",  name:"The Colony Ground",  played:"A cricket pitch, a football field, everything" },
    { type:"cast",  name:"Maa's Voice",        played:"The most comforting sound ever made" },
    { type:"gap" },
    { type:"section", text:"SPECIAL THANKS" },
    { type:"text",  text:"To everyone who played Temple Run during recess" },
    { type:"text",  text:"To Jio, for changing everything in 2016" },
    { type:"text",  text:"To Cartoon Network India, for Saturday mornings" },
    { type:"text",  text:"To the class group chat that no one muted" },
    { type:"text",  text:"To every power cut during a crucial scene" },
    { type:"text",  text:"To Maa, for always calling out that dinner was ready" },
    { type:"gap" },
    { type:"quote", text:"\"No archive of feelings exists. You carry them yourself.\"" },
    { type:"gap" },
    { type:"end",   text:"Made with memory." },
  ];

  return (
    <div style={{ padding:"60px 20px", maxWidth:480, margin:"0 auto", textAlign:"center" }}>
      {lines.map((l, i) => {
        if (l.type === "gap") return <div key={i} style={{ height:32 }} />;
        if (l.type === "title") return <div key={i} style={{ fontFamily:"'DM Serif Display',serif", fontSize:"clamp(22px,4vw,36px)", color:"#6a9ab8", marginBottom:8, fontStyle:"italic" }}>{l.text}</div>;
        if (l.type === "year")  return <div key={i} style={{ fontFamily:"monospace", fontSize:10, letterSpacing:4, color:"#8ab8d8", marginBottom:4 }}>{l.text}</div>;
        if (l.type === "section") return <div key={i} style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, letterSpacing:5, color:"#8ab8d8", marginBottom:16, marginTop:8 }}>{l.text}</div>;
        if (l.type === "role")  return <div key={i} style={{ marginBottom:10, display:"flex", justifyContent:"space-between", gap:16, maxWidth:400, margin:"0 auto 10px" }}><div style={{ fontSize:8, fontFamily:"monospace", letterSpacing:2, color:"#8ab8d8" }}>{l.label}</div><div style={{ fontSize:12, color:"#9ab8d0", fontStyle:"italic", fontFamily:"serif" }}>{l.text}</div></div>;
        if (l.type === "cast")  return <div key={i} style={{ marginBottom:8, display:"flex", justifyContent:"space-between", gap:16, maxWidth:400, margin:"0 auto 8px" }}><div style={{ fontSize:11, color:"#9ab8d0", fontFamily:"serif", fontStyle:"italic" }}>{l.name}</div><div style={{ fontSize:9, color:"#8ab8d8", fontFamily:"monospace" }}>…{l.played}</div></div>;
        if (l.type === "text")  return <div key={i} style={{ fontSize:11, color:"#8ab8d8", fontStyle:"italic", fontFamily:"serif", lineHeight:2, marginBottom:2 }}>{l.text}</div>;
        if (l.type === "quote") return <div key={i} style={{ fontFamily:"'DM Serif Display',serif", fontStyle:"italic", fontSize:"clamp(14px,2.5vw,20px)", color:"#8ab8d8", lineHeight:1.7, padding:"24px 0", borderTop:"1px solid rgba(60,120,255,0.06)", borderBottom:"1px solid rgba(60,120,255,0.06)" }}>{l.text}</div>;
        if (l.type === "end")   return <div key={i} style={{ fontFamily:"monospace", fontSize:9, letterSpacing:4, color:"#8ab8d0", marginTop:8 }}>{l.text}</div>;
        return null;
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  MAIN APP                                                                   */
/* ═══════════════════════════════════════════════════════════════════════════ */
export default function LastSeenChildhood() {
  const [phase, setPhase]   = useState("boot");
  const [music, setMusic]   = useState(false);
  const [tvCh,  setTvCh]    = useState("cn");
  const [year,  setYear]    = useState(2012);
  const [song,  setSong]    = useState(null);
  const [scrollY,setScrollY]= useState(0);
  const [rain,  setRain]    = useState(0.7);
  const [tvOn,  setTvOn]    = useState(false);
  const [tvBr,  setTvBr]    = useState(0);
  const [overlay,setOverlay]= useState(null);
  const audioCtx = useRef(null);
  const gainNode = useRef(null);

  /* boot sequence */
  useEffect(()=>{
    const t1=setTimeout(()=>setTvOn(true),350);
    const t2=setTimeout(()=>setTvBr(1),650);
    const t3=setTimeout(()=>setPhase("static"),1050);
    const t4=setTimeout(()=>setPhase("title"),2900);
    return()=>[t1,t2,t3,t4].forEach(clearTimeout);
  },[]);

  /* scroll */
  useEffect(()=>{
    const h=()=>{ const max=document.body.scrollHeight-innerHeight||1; setScrollY(scrollY=>{ setRain(0.5+(window.scrollY/max)*1.7); return window.scrollY; }); };
    addEventListener("scroll",h,{passive:true});
    return()=>removeEventListener("scroll",h);
  },[]);

  /* audio */
  const audioCtxRef2 = useRef(null);
  const getCtx = useCallback(() => {
    if (!audioCtx.current) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtx.current = ctx;
      const g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination);
      gainNode.current = g;
      // ambient rain noise
      const buf = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.18;
      const ns = ctx.createBufferSource(); ns.buffer = buf; ns.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 800;
      ns.connect(lp); lp.connect(g); ns.start();
    }
    return audioCtx.current;
  }, []);

  const toggleMusic = useCallback(() => {
    const ctx = getCtx();
    if (music) gainNode.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
    else       gainNode.current.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.2);
    setMusic(p => !p);
  }, [music, getCtx]);

  // Song synthesis engine — each song gets a unique scale/melody
  const playSong = useCallback((songTitle) => {
    const ctx = getCtx();
    if (!music) {
      gainNode.current.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.5);
      setMusic(true);
    }

    // Cancel previous song notes by using a dedicated song gain
    if (audioCtxRef2.current) {
      try { audioCtxRef2.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3); } catch(e){}
    }
    const songGain = ctx.createGain(); songGain.gain.value = 0;
    songGain.connect(gainNode.current);
    audioCtxRef2.current = songGain;
    songGain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.4);

    // Song-specific scales and tempos
    const songDefs = {
      "Agar Tum Saath Ho":  { notes:[293.66,329.63,369.99,415.3,369.99,329.63,293.66,261.63], tempo:0.9,  type:"sine"    },
      "Tum Hi Ho":          { notes:[261.63,311.13,349.23,392,349.23,311.13,261.63,220],       tempo:0.85, type:"triangle"},
      "Jeene Laga Hoon":    { notes:[329.63,369.99,415.3,466.16,415.3,369.99,329.63,293.66],  tempo:0.7,  type:"sine"    },
      "Sooraj Dooba Hai":   { notes:[220,261.63,293.66,329.63,293.66,261.63,220,196],          tempo:1.0,  type:"sine"    },
      "Channa Mereya":      { notes:[349.23,392,440,493.88,440,392,349.23,311.13],             tempo:0.8,  type:"triangle"},
      "Galliyan":           { notes:[196,220,246.94,261.63,246.94,220,196,174.61],             tempo:0.95, type:"sine"    },
    };
    const def = songDefs[songTitle] || songDefs["Tum Hi Ho"];
    const now = ctx.currentTime + 0.5;

    const playNote = (freq, t, dur, vol=0.07) => {
      const o = ctx.createOscillator();
      const g2 = ctx.createGain();
      // Add slight vibrato
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 5; lfoGain.gain.value = freq * 0.01;
      lfo.connect(lfoGain); lfoGain.connect(o.frequency);
      lfo.start(t); lfo.stop(t + dur + 0.1);

      o.type = def.type; o.frequency.value = freq;
      g2.gain.setValueAtTime(0, t);
      g2.gain.linearRampToValueAtTime(vol, t + 0.04);
      g2.gain.setValueAtTime(vol, t + dur * 0.6);
      g2.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g2); g2.connect(songGain);
      o.start(t); o.stop(t + dur + 0.1);
    };

    // Play 4 loops of the melody
    for (let rep = 0; rep < 4; rep++) {
      def.notes.forEach((freq, i) => {
        playNote(freq,       now + rep * (def.notes.length * def.tempo) + i * def.tempo,       def.tempo * 0.85);
        playNote(freq / 2,   now + rep * (def.notes.length * def.tempo) + i * def.tempo,       def.tempo * 0.85, 0.03);
      });
    }
  }, [music, getCtx]);

  /* ─── data ─────────────────────────────────────────────────────────────── */
  const timeline = [
    { year:2012, text:"First smartphone" },
    { year:2013, text:"YouTube obsession" },
    { year:2014, text:"Minecraft era" },
    { year:2015, text:"WhatsApp groups" },
    { year:2016, text:"Instagram begins" },
    { year:2017, text:"Friends drift" },
    { year:2018, text:"Board exam panic" },
    { year:2019, text:"Last summer" },
  ];

  const polaroids = [
    { emoji:"📱", caption:"First Android", bg:"#141c2a", snippet:"Micromax A50. 2MP camera. Cracked screen in two weeks. Still the best phone ever owned.", date:"AUG 2013" },
    { emoji:"🎮", caption:"Minecraft nights", bg:"#1a2a18", snippet:"Family PC. 11pm. Maa sleeping. One more block. One more block. One more block.", date:"JUN 2014" },
    { emoji:"📷", caption:"First selfie", bg:"#221828", snippet:"The camera was terrible. The blur didn't matter. We posted it anyway.", date:"JAN 2015" },
    { emoji:"🏏", caption:"Colony cricket", bg:"#1e1c10", snippet:"Every evening until the streetlights came on. Nobody wanted to be the first to leave.", date:"APR 2016" },
    { emoji:"🎒", caption:"School picnic", bg:"#0e1c1a", snippet:"Steel tiffin packed by Maa. We traded food with everyone. The bus smelled of chips.", date:"SEP 2017" },
    { emoji:"🌧️", caption:"Rain holiday", bg:"#10101e", snippet:"School cancelled. Doraemon all morning. Nothing could have been more perfect.", date:"JUL 2018" },
  ];

  const songs = [
    { emoji:"🎵", title:"Agar Tum Saath Ho",  artist:"Arijit Singh",   year:"2015", color:"rgba(60,40,80,0.8)"  },
    { emoji:"🎸", title:"Tum Hi Ho",           artist:"Arijit Singh",   year:"2013", color:"rgba(40,30,70,0.8)"  },
    { emoji:"🎶", title:"Jeene Laga Hoon",     artist:"Atif Aslam",     year:"2013", color:"rgba(30,50,80,0.8)"  },
    { emoji:"🎤", title:"Sooraj Dooba Hai",    artist:"Arijit Singh",   year:"2015", color:"rgba(50,30,50,0.8)"  },
    { emoji:"🎼", title:"Channa Mereya",       artist:"Arijit Singh",   year:"2016", color:"rgba(30,45,65,0.8)"  },
    { emoji:"🎧", title:"Galliyan",            artist:"Ankit Tiwari",   year:"2014", color:"rgba(45,25,55,0.8)"  },
  ];

  const games = [
    { emoji:"🏃", name:"Temple Run 2",     memory:"Playing during lunch break on someone's phone. The bus ride was basically a tournament.", platform:"ANDROID · 2013" },
    { emoji:"🍬", name:"Candy Crush Saga", memory:"Your mum played it. You played it. Everyone played it. Nobody admitted it.", platform:"FACEBOOK + MOBILE · 2012" },
    { emoji:"⛏️", name:"Minecraft",        memory:"Entire weekends gone. Worlds built. Friends invited. Parents concerned.", platform:"PC / POCKET EDITION · 2014" },
    { emoji:"🐦", name:"Flappy Bird",      memory:"2 days. Deleted. Re-downloaded. Deleted again. A fever dream.", platform:"ANDROID · 2014" },
    { emoji:"🚗", name:"Subway Surfers",   memory:"Endless. The longest run ever. Nobody could ever beat your score. Maybe.", platform:"ANDROID · 2012-19" },
    { emoji:"⚔️", name:"Clash of Clans",  memory:"Waking up at 3am to collect resources. Villages raided. Friendships tested.", platform:"ANDROID · 2015" },
  ];

  const tvChannels = [
    { id:"cn",   label:"CN",      color:"#ff6600" },
    { id:"pogo", label:"POGO",    color:"#ff2d78" },
    { id:"star", label:"STAR",    color:"#4a8aff" },
    { id:"hd",   label:"HUNGAMA", color:"#ff9f00" },
    { id:"yt",   label:"YT",      color:"#ff0000" },
  ];

  const whereAreThey = [
    { avatar:"👦", name:"Rohan",   then:"Best friend, 2013-17", now:"Engineering in Pune. Posts gym photos. Still uses 'bhai' in every sentence.", city:"📍 Pune, Maharashtra", year:"2025", color:"80,140,255" },
    { avatar:"👧", name:"Priya",   then:"Class topper",         now:"CA final year in Mumbai. Still sends notes to everyone. Some things don't change.", city:"📍 Mumbai, Maharashtra", year:"2025", color:"255,100,180" },
    { avatar:"👦", name:"Amit",    then:"Colony cricket captain",now:"Software engineer in Bengaluru. Plays FIFA instead of cricket now. Battery always 3%.", city:"📍 Bengaluru, Karnataka", year:"2025", color:"100,200,140" },
    { avatar:"👧", name:"Sneha",   then:"Desk neighbour",       now:"Design student in Delhi. Her Instagram is beautiful. We last spoke in 2019.", city:"📍 Delhi", year:"2025", color:"200,140,255" },
    { avatar:"👦", name:"Karan",   then:"Funny guy of the class",now:"Nobody knows. He disappeared from all groups in 2020. Ghost emoji.", city:"📍 Unknown", year:"2025", color:"255,180,60" },
    { avatar:"👧", name:"Divya",   then:"School bus buddy",     now:"Married. Baby photos on WhatsApp status. Time moved faster for her.", city:"📍 Jaipur, Rajasthan", year:"2025", color:"255,120,100" },
  ];

  const waConvo = [
    { text:"bhai kal PT period hai, aayega?",         me:false, time:"14:18" },
    { text:"haan yaar pakka. uniform pehen ke aana",   me:true,  time:"14:20" },
    { text:"😂😂 sir ne bola kuch?",                  me:false, time:"14:21" },
    { text:"nahi yaar chill. homework tha kya?",       me:true,  time:"14:22" },
    { text:"science ka tha but kaun karta hai 😂",     me:false, time:"14:23" },
    { text:"haha sahi hai. kal milte hain",            me:true,  time:"14:24" },
    { text:"👍 okay bhai bye",                         me:false, time:"14:24" },
  ];

  const PY = f => `translateY(${scrollY*f}px)`;

  /* ─── BOOT ──────────────────────────────────────────────────────────────── */
  if(phase==="boot"||phase==="static") return (
    <>
      <style>{CSS}</style>
      <div style={{position:"fixed",inset:0,background:"#000",display:"flex",alignItems:"center",justifyContent:"center"}}>
        {tvOn&&<div style={{opacity:tvBr,transition:"opacity 0.6s",width:"min(90vw,500px)",animation:tvBr?"screenOn 0.55s ease forwards":"none"}}>
          <FlatTV label="HDMI 1">
            {phase==="static"
              ?<StaticScreen><div style={{textAlign:"center"}}><div style={{fontFamily:"monospace",fontSize:10,color:"#4a8aff",letterSpacing:3,animation:"blink 1s step-end infinite"}}>NO SIGNAL</div><div style={{fontSize:8,color:"#8ab8d8",fontFamily:"monospace",marginTop:6}}>CH 01 — SEARCHING…</div></div></StaticScreen>
              :<div style={{background:"#000",width:"100%",height:"100%",animation:"flicker 3s infinite"}} />
            }
          </FlatTV>
        </div>}
      </div>
      <Scanlines /><FilmGrain />
    </>
  );

  /* ─── TITLE ─────────────────────────────────────────────────────────────── */
  if(phase==="title") return (
    <>
      <style>{CSS}</style>
      <RainCanvas intensity={0.55}/><FilmGrain/><Scanlines/><FloatingDust/><MouseLight/>
      <div style={{position:"fixed",inset:0,background:"radial-gradient(ellipse at center,#0c1220 0%,#050810 100%)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",padding:24}}>
        <div style={{position:"absolute",top:"30%",left:"50%",transform:"translate(-50%,-50%)",width:480,height:480,borderRadius:"50%",background:"radial-gradient(circle,rgba(60,120,255,0.07) 0%,transparent 70%)",animation:"shimmer 4s infinite"}} />
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:7,color:"#8ab8d8",marginBottom:18,animation:"pulse 3s infinite"}}>◈ A MEMORY FILM ◈</div>
        <h1 style={{fontFamily:"'DM Serif Display',Georgia,serif",fontSize:"clamp(38px,8vw,92px)",fontWeight:400,color:"#c0d2ea",lineHeight:1.05,textShadow:"0 0 80px rgba(80,150,255,0.22)",marginBottom:12,animation:"flicker 7s infinite"}}>
          Last Seen<br/><span style={{fontStyle:"italic",color:"#5a8aff"}}>Childhood</span>
        </h1>
        <p style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"clamp(14px,2.5vw,20px)",color:"#6a8aaa",marginBottom:50}}>Some memories never really leave us.</p>
        <button onClick={()=>setPhase("explore")}
          style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,letterSpacing:5,color:"#4a8aff",background:"transparent",border:"1px solid rgba(60,120,255,0.38)",padding:"13px 44px",cursor:"pointer",animation:"blink 2.5s step-end infinite",borderRadius:2,transition:"all 0.3s"}}
          onMouseEnter={e=>{e.target.style.background="rgba(60,120,255,0.09)";e.target.style.boxShadow="0 0 30px rgba(60,120,255,0.22)"}}
          onMouseLeave={e=>{e.target.style.background="transparent";e.target.style.boxShadow="none"}}>
          ▶ PRESS START
        </button>
        <div style={{marginTop:14,fontSize:10,fontFamily:"monospace",color:"#8ab8d8",letterSpacing:2}}>2012 — 2019</div>
        <div style={{position:"absolute",bottom:22,display:"flex",gap:8}}>{[0,1,2,3,4].map(i=><div key={i} style={{width:4,height:4,borderRadius:"50%",background:"#162840",animation:`shimmer 2s ${i*0.22}s infinite`}} />)}</div>
      </div>
      <MusicPlayerBar playing={music} onToggle={toggleMusic} song="Rain Ambience · Soft Piano" />
    </>
  );

  /* ─── EXPLORE ───────────────────────────────────────────────────────────── */
  return (
    <>
      <style>{CSS}</style>
      <RainCanvas intensity={rain}/>
      <FilmGrain/><Scanlines/><FloatingDust/><MouseLight/>
      <MusicPlayerBar playing={music} onToggle={toggleMusic} song={song?songs.find(s=>s.title===song)?.title+" · playing":"Rain Ambience · Soft Piano"} />

      <EasterEgg />

      {/* Overlay */}
      {overlay&&<div onClick={()=>setOverlay(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.95)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:24,cursor:"pointer"}}>
        <div style={{maxWidth:460,textAlign:"center",animation:"fadeUp 0.4s ease"}}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"clamp(15px,3vw,22px)",color:"#6a9aff",lineHeight:1.85,padding:"28px 32px",border:"1px solid rgba(60,100,255,0.14)",background:"rgba(8,12,20,0.9)",borderRadius:10}}>"{overlay}"</div>
          <div style={{marginTop:14,fontSize:9,letterSpacing:4,color:"#8ab8d8",fontFamily:"monospace"}}>TAP ANYWHERE TO CLOSE</div>
        </div>
      </div>}

      <div style={{background:"#080c14"}}>

        {/* ══ HERO ══════════════════════════════════════════════════════════ */}
        <section style={{minHeight:"100vh",position:"relative",display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden"}}>
          <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 50% 55%,#0d1422 0%,#050810 100%)",transform:PY(-0.18)}} />
          <div style={{position:"absolute",bottom:0,left:0,right:0,height:"40%",background:"linear-gradient(to top,rgba(6,9,16,0.92),transparent)"}} />
          <div style={{position:"absolute",top:"18%",right:"14%",width:260,height:380,background:"radial-gradient(ellipse at top,rgba(60,120,255,0.09) 0%,transparent 65%)",animation:"shimmer 5s infinite"}} />
          <div style={{textAlign:"center",zIndex:2,padding:"0 20px",transform:PY(0.22)}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,letterSpacing:8,color:"#8ab8d8",marginBottom:22}}>◈ ◈ ◈</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(26px,6vw,64px)",color:"#a8c2de",fontWeight:400,lineHeight:1.18,textShadow:"0 0 50px rgba(80,140,255,0.14)"}}>
                Close your eyes.<br/><span style={{fontStyle:"italic",color:"#5a9adf"}}>Go back.</span>
              </h2>
              <p style={{marginTop:26,fontSize:"clamp(13px,2vw,15px)",color:"#8aaac8",fontStyle:"italic",maxWidth:360,margin:"26px auto 0",lineHeight:2}}>
                Scroll through the corridors of what once was.<br/>Every memory is still there. Waiting.
              </p>
              <div style={{marginTop:52,color:"#8ab8d8",fontSize:20,animation:"float 2.8s ease infinite"}}>↓</div>
            </FadeSection>
          </div>
        </section>

        <div style={{height:1,background:"linear-gradient(to right,transparent,rgba(60,120,255,0.14),transparent)",margin:"0 10%"}} />

        {/* ══ S1 · SCHOOL ═══════════════════════════════════════════════════ */}
        <section style={{minHeight:"100vh",position:"relative",padding:"100px 5% 80px",overflow:"hidden"}}>
          <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,#080c14,#0c1020,#080c14)"}} />
          <div style={{position:"relative",zIndex:2,maxWidth:940,margin:"0 auto"}}>

            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d8",marginBottom:14,textAlign:"center"}}>MEMORY I · 2012–2019</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(28px,5vw,56px)",color:"#a8c2de",textAlign:"center",marginBottom:14}}>The Old School Days</h2>
              <p style={{textAlign:"center",fontStyle:"italic",color:"#8aaac8",fontSize:"clamp(13px,2vw,16px)",maxWidth:480,margin:"0 auto 56px",lineHeight:2}}>"We never knew those days were the happiest."</p>
            </FadeSection>

            {/* Cards */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(238px,1fr))",gap:18,marginBottom:48}}>
              {[
                {icon:"📚",title:"NCERT & Notebooks",    text:"Dog-eared pages. Last-minute reading the night before. Ten highlighter colours. Zero difference."},
                {icon:"🪟",title:"Rainy Afternoon Class",  text:"Teacher's voice fading. Rain on the windows. Everyone somewhere else entirely."},
                {icon:"💬",title:"Class WhatsApp Group",   text:"Made for homework. Became 90% memes by day one. Teacher suspected nothing."},
                {icon:"🖊️",title:"Exam Day Morning",      text:"Syllabus revised at 6am. Forgot everything at 9am. Wrote anyway. It was fine."},
              ].map((c,i)=>(
                <FadeSection key={i} delay={i*80}>
                  <div style={{background:"rgba(10,14,22,0.85)",border:"1px solid rgba(60,120,255,0.07)",padding:"24px 20px",borderRadius:8,transition:"all 0.3s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(60,120,255,0.22)";e.currentTarget.style.background="rgba(14,20,32,0.85)"}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(60,120,255,0.07)";e.currentTarget.style.background="rgba(10,14,22,0.85)"}}>
                    <div style={{fontSize:26,marginBottom:12}}>{c.icon}</div>
                    <div style={{fontSize:11,color:"#5a9acf",fontWeight:600,letterSpacing:0.5,textTransform:"uppercase",marginBottom:8,fontFamily:"'Inter',sans-serif"}}>{c.title}</div>
                    <div style={{fontSize:12,color:"#8aaac8",lineHeight:1.85,fontStyle:"italic"}}>{c.text}</div>
                  </div>
                </FadeSection>
              ))}
            </div>

            {/* Report card bars */}
            <FadeSection>
              <div style={{background:"rgba(8,12,20,0.9)",border:"1px solid rgba(60,120,255,0.07)",borderRadius:10,padding:"26px 24px",marginBottom:40}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,letterSpacing:3,color:"#8ab8d8"}}>PROGRESS REPORT · CLASS IX</div>
                  <div style={{fontSize:9,color:"#8ab8d8",fontFamily:"monospace"}}>2015-16</div>
                </div>
                <SubjectBar subject="Mathematics"     score={68}  color="#4a8aff" />
                <SubjectBar subject="Science"         score={74}  color="#3abf7a" />
                <SubjectBar subject="English"         score={88}  color="#bf7a3a" />
                <SubjectBar subject="Social Studies"  score={81}  color="#8a4abf" />
                <SubjectBar subject="Hindi"           score={77}  color="#bf4a7a" />
                <div style={{marginTop:16,fontSize:10,color:"#8ab8d8",fontStyle:"italic",fontFamily:"serif",textAlign:"right"}}>
                  "Could do better if he stopped talking in class." — Class Teacher
                </div>
              </div>
            </FadeSection>

            {/* Notification wall */}
            <FadeSection>
              <div style={{background:"rgba(8,12,20,0.9)",border:"1px solid rgba(60,120,255,0.07)",borderRadius:10,padding:"24px 22px"}}>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,letterSpacing:3,color:"#8ab8d8",marginBottom:18}}>PHONE SCREEN — 2015 · 10:14 PM</div>
                {[
                  {app:"WhatsApp",     msg:"Class Group (74 msgs): 'kal pariksha hai???' + 🤣🤣🤣",               icon:"💬", time:"10:02 PM"},
                  {app:"YouTube",      msg:"'Minecraft: How to build a mansion' — 2.3M views",                    icon:"▶",  time:"10:07 PM"},
                  {app:"Temple Run 2", msg:"Rahul beat your high score of 8,432,100",                             icon:"🏃", time:"10:09 PM"},
                  {app:"Instagram",    msg:"Priya started following you",                                         icon:"📷", time:"10:11 PM"},
                  {app:"Candy Crush",  msg:"You have 5 lives! Come back and play!",                               icon:"🍬", time:"10:14 PM"},
                ].map((n,i)=>(
                  <div key={i} style={{display:"flex",gap:12,alignItems:"center",padding:"9px 0",borderBottom:i<4?"1px solid rgba(255,255,255,0.03)":"none"}}>
                    <div style={{width:34,height:34,borderRadius:8,background:"rgba(16,24,38,0.9)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0,border:"1px solid rgba(60,120,255,0.09)"}}>{n.icon}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:10,color:"#5a9acf",fontWeight:600,fontFamily:"monospace",letterSpacing:0.5}}>{n.app}</div>
                      <div style={{fontSize:10,color:"#80a0be",fontStyle:"italic",marginTop:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{n.msg}</div>
                    </div>
                    <div style={{fontSize:8,color:"#8ab8d0",fontFamily:"monospace",flexShrink:0}}>{n.time}</div>
                  </div>
                ))}
              </div>
            </FadeSection>

            <FadeSection>
              <div style={{textAlign:"center",padding:"54px 20px",borderTop:"1px solid rgba(60,120,255,0.06)",borderBottom:"1px solid rgba(60,120,255,0.06)",marginTop:40}}>
                <p style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"clamp(18px,3vw,30px)",color:"#8ab8d8",lineHeight:1.7,maxWidth:540,margin:"0 auto"}}>
                  "The school bag was heavy.<br/>The days were light.<br/>We didn't notice until both were gone."
                </p>
              </div>
            </FadeSection>
          </div>
        </section>

        {/* ══ S2 · TIMELINE ══════════════════════════════════════════════════ */}
        <section style={{padding:"90px 5% 80px",position:"relative",background:"linear-gradient(180deg,#080c14,#060a10,#080c14)"}}>
          <div style={{maxWidth:900,margin:"0 auto"}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d8",marginBottom:14,textAlign:"center"}}>THE YEARS</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(26px,5vw,50px)",color:"#a8c2de",textAlign:"center",marginBottom:52}}>A Timeline of Growing Up</h2>
            </FadeSection>
            <FadeSection>
              <div style={{position:"relative"}}>
                {/* horizontal line */}
                <div style={{position:"absolute",top:7,left:"6%",right:"6%",height:1,background:"linear-gradient(to right,transparent,rgba(60,120,255,0.18),transparent)"}} />
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:4,flexWrap:"wrap"}}>
                  {timeline.map(t=>(
                    <TimelineDot key={t.year} year={t.year} text={t.text} active={year===t.year} onClick={()=>setYear(t.year)} />
                  ))}
                </div>
              </div>
            </FadeSection>

            <FadeSection delay={200}>
              <div style={{marginTop:52,background:"rgba(8,12,20,0.9)",border:"1px solid rgba(60,120,255,0.1)",borderRadius:10,padding:"28px 26px",minHeight:160,position:"relative",overflow:"hidden",animation:"glow 4s infinite"}}>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,letterSpacing:3,color:"#8ab8d8",marginBottom:16}}>SNAPSHOT · {year}</div>
                {year===2012&&<>
                  <p style={{fontSize:13,color:"#9ab8d0",lineHeight:2,fontStyle:"italic",maxWidth:580}}>"Facebook was everything. BBM pins were shared like phone numbers. Gangnam Style played everywhere. The first Android phone felt like a spaceship. We had no idea what was coming."</p>
                  <div style={{marginTop:16,display:"flex",gap:8,flexWrap:"wrap"}}>{["📘 Facebook","🎵 Gangnam Style","📲 BBM Pin","🎮 Temple Run","🏏 IPL Season 5"].map(t=><span key={t} style={{fontSize:9,fontFamily:"monospace",color:"#8ab8d8",border:"1px solid rgba(60,120,255,0.1)",padding:"3px 9px",borderRadius:20}}>{t}</span>)}</div>
                </>}
                {year===2013&&<>
                  <p style={{fontSize:13,color:"#9ab8d0",lineHeight:2,fontStyle:"italic",maxWidth:580}}>"YouTube became the after-school ritual. Minecraft was a religion. WhatsApp finally replaced BBM. The Micromax era was in full swing — every kid had a different Android and none of them had good cameras."</p>
                  <div style={{marginTop:16,display:"flex",gap:8,flexWrap:"wrap"}}>{["▶ YouTube","⛏ Minecraft","💬 WhatsApp","📱 Micromax","🎶 Tum Hi Ho"].map(t=><span key={t} style={{fontSize:9,fontFamily:"monospace",color:"#8ab8d8",border:"1px solid rgba(60,120,255,0.1)",padding:"3px 9px",borderRadius:20}}>{t}</span>)}</div>
                </>}
                {year===2014&&<>
                  <p style={{fontSize:13,color:"#9ab8d0",lineHeight:2,fontStyle:"italic",maxWidth:580}}>"Flappy Bird destroyed and united us. Candy Crush was on every phone and no one admitted playing. Selfie became a word. World Cup nostalgia. Narendra Modi elected. The summer felt electric."</p>
                  <div style={{marginTop:16,display:"flex",gap:8,flexWrap:"wrap"}}>{["🐦 Flappy Bird","🍬 Candy Crush","📸 Selfie cam","🏆 FIFA WC","🎵 Galliyan"].map(t=><span key={t} style={{fontSize:9,fontFamily:"monospace",color:"#8ab8d8",border:"1px solid rgba(60,120,255,0.1)",padding:"3px 9px",borderRadius:20}}>{t}</span>)}</div>
                </>}
                {year===2015&&<>
                  <p style={{fontSize:13,color:"#9ab8d0",lineHeight:2,fontStyle:"italic",maxWidth:580}}>"Instagram filters changed how we saw ourselves. Reliance Jio was still a rumor but data packs were rationed carefully. Bahubali released. Arijit Singh played in every home. The class group chat had 47 unread messages every morning."</p>
                  <div style={{marginTop:16,display:"flex",gap:8,flexWrap:"wrap"}}>{["📷 Instagram","🎬 Bahubali","🎵 Arijit Singh","💬 Group chats","🏏 World Cup"].map(t=><span key={t} style={{fontSize:9,fontFamily:"monospace",color:"#8ab8d8",border:"1px solid rgba(60,120,255,0.1)",padding:"3px 9px",borderRadius:20}}>{t}</span>)}</div>
                </>}
                {year===2016&&<>
                  <p style={{fontSize:13,color:"#9ab8d0",lineHeight:2,fontStyle:"italic",maxWidth:580}}>"Jio happened and everything changed overnight. Free data meant YouTube without guilt. Clash of Clans at 3am. Demonetisation chaos in November. TikTok wasn't born yet but Dubsmash was. Life was simpler in ways we didn't appreciate."</p>
                  <div style={{marginTop:16,display:"flex",gap:8,flexWrap:"wrap"}}>{["📶 Jio Free Data","⚔️ Clash of Clans","💵 Demonetisation","🎬 Dangal","📲 Dubsmash"].map(t=><span key={t} style={{fontSize:9,fontFamily:"monospace",color:"#8ab8d8",border:"1px solid rgba(60,120,255,0.1)",padding:"3px 9px",borderRadius:20}}>{t}</span>)}</div>
                </>}
                {year===2017&&<>
                  <p style={{fontSize:13,color:"#9ab8d0",lineHeight:2,fontStyle:"italic",maxWidth:580}}>"PUBG Mobile didn't exist yet but its shadow was approaching. Friends started choosing different streams. Some moved schools. Some moved cities. The colony group began to thin out after 6pm. We didn't notice at first."</p>
                  <div style={{marginTop:16,display:"flex",gap:8,flexWrap:"wrap"}}>{["😂 PUBG whispers","🎵 Shape of You","🎬 Baahubali 2","📚 Board prep","👋 Colony dispersal"].map(t=><span key={t} style={{fontSize:9,fontFamily:"monospace",color:"#8ab8d8",border:"1px solid rgba(60,120,255,0.1)",padding:"3px 9px",borderRadius:20}}>{t}</span>)}</div>
                </>}
                {year===2018&&<>
                  <p style={{fontSize:13,color:"#9ab8d0",lineHeight:2,fontStyle:"italic",maxWidth:580}}>"Board exams consumed everything. PUBG Mobile launched and stole the other half. Memes became the primary language. The last summer holiday that felt genuinely free — before results, before choices, before it all split into different roads."</p>
                  <div style={{marginTop:16,display:"flex",gap:8,flexWrap:"wrap"}}>{["🎮 PUBG Mobile","📝 Board Exams","🎵 Arjun Reddy OST","😂 Meme era","📱 Reels incoming"].map(t=><span key={t} style={{fontSize:9,fontFamily:"monospace",color:"#8ab8d8",border:"1px solid rgba(60,120,255,0.1)",padding:"3px 9px",borderRadius:20}}>{t}</span>)}</div>
                </>}
                {year===2019&&<>
                  <p style={{fontSize:13,color:"#9ab8d0",lineHeight:2,fontStyle:"italic",maxWidth:580}}>"The last summer. Different colleges. Different cities. The WhatsApp group went quiet. Instagram stories replaced conversations. Nobody said it was ending. It just did. Quietly, politely, the way childhood always does."</p>
                  <div style={{marginTop:16,display:"flex",gap:8,flexWrap:"wrap"}}>{["🎓 Graduation","✈️ Different cities","📵 Quiet group","🌅 Last summer","💙 It ended here"].map(t=><span key={t} style={{fontSize:9,fontFamily:"monospace",color:"#8ab8d8",border:"1px solid rgba(60,120,255,0.1)",padding:"3px 9px",borderRadius:20}}>{t}</span>)}</div>
                </>}
              </div>
            </FadeSection>
          </div>
        </section>

        {/* ══ S3 · TV ROOM ════════════════════════════════════════════════════ */}
        <section style={{minHeight:"100vh",padding:"100px 5% 80px",position:"relative",background:"linear-gradient(180deg,#080c14,#0a0e18,#080c14)"}}>
          <div style={{maxWidth:960,margin:"0 auto"}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d8",marginBottom:14,textAlign:"center"}}>MEMORY II</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(28px,5vw,56px)",color:"#a8c2de",textAlign:"center",marginBottom:14}}>The TV Room</h2>
              <p style={{textAlign:"center",fontStyle:"italic",color:"#8aaac8",marginBottom:56,fontSize:"clamp(13px,2vw,16px)"}}>"4 pm. Cartoon Network. Non-negotiable."</p>
            </FadeSection>

            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:52,alignItems:"start"}}>
              <FadeSection>
                <div>
                  <FlatTV label="CARTOON NETWORK"><TVContent ch={tvCh} /></FlatTV>
                  <div style={{display:"flex",justifyContent:"center",gap:7,marginTop:14,flexWrap:"wrap"}}>
                    {tvChannels.map(c=>(
                      <button key={c.id} onClick={()=>setTvCh(c.id)}
                        style={{padding:"5px 13px",background:tvCh===c.id?`${c.color}20`:"rgba(10,14,22,0.9)",border:`1px solid ${tvCh===c.id?c.color+"55":"rgba(255,255,255,0.05)"}`,borderRadius:4,color:tvCh===c.id?c.color:"#8aaac8",fontFamily:"monospace",fontSize:9,letterSpacing:2,cursor:"pointer",transition:"all 0.2s"}}>
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <p style={{textAlign:"center",fontSize:9,color:"#8ab8d0",fontFamily:"monospace",marginTop:9,letterSpacing:1}}>click to switch channels</p>
                </div>
              </FadeSection>

              <FadeSection delay={150}>
                <div>
                  <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(16px,2.5vw,22px)",color:"#7aacce",marginBottom:18}}>Saturday Schedule</div>
                  {[
                    {t:"06:30",show:"Oggy and the Cockroaches", ch:"CN",   e:"🐱"},
                    {t:"07:00",show:"Doraemon",                  ch:"POGO", e:"🤖"},
                    {t:"08:00",show:"Ben 10",                    ch:"CN",   e:"👽"},
                    {t:"09:00",show:"Shin-chan",                  ch:"POGO", e:"👦"},
                    {t:"10:00",show:"Chhota Bheem",              ch:"POGO", e:"💪"},
                    {t:"11:00",show:"Dragon Ball Z",             ch:"CN",   e:"🌟"},
                    {t:"12:00",show:"Phineas and Ferb",          ch:"DISNEY",e:"🦆"},
                    {t:"13:00",show:"Tom and Jerry",             ch:"CN",   e:"🐭"},
                  ].map((s,i)=>(
                    <div key={i} style={{display:"flex",gap:12,alignItems:"center",padding:"9px 0",borderBottom:"1px solid rgba(255,255,255,0.03)"}}>
                      <div style={{fontFamily:"monospace",fontSize:9,color:"#8ab8d8",width:34,flexShrink:0}}>{s.t}</div>
                      <div style={{fontSize:14}}>{s.e}</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:12,color:"#4a7aa8",fontWeight:500}}>{s.show}</div>
                        <div style={{fontSize:8,color:"#8ab8d8",fontFamily:"monospace",letterSpacing:1}}>{s.ch}</div>
                      </div>
                    </div>
                  ))}
                  <div style={{marginTop:18,padding:"12px 14px",background:"rgba(6,10,18,0.9)",borderRadius:6,border:"1px solid rgba(60,120,255,0.06)"}}>
                    <div style={{fontSize:10,color:"#90b8d0",fontStyle:"italic",lineHeight:1.8}}>"Missing your cartoon because of a power cut felt like the end of the world. Genuinely."</div>
                  </div>
                </div>
              </FadeSection>
            </div>
          </div>
        </section>

        {/* ══ S4 · MUSIC ERA ══════════════════════════════════════════════════ */}
        <section style={{padding:"90px 5% 80px",position:"relative",background:"linear-gradient(180deg,#080c14,#07090f,#080c14)"}}>
          <div style={{maxWidth:900,margin:"0 auto"}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d8",marginBottom:14,textAlign:"center"}}>MEMORY III</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(26px,5vw,52px)",color:"#a8c2de",textAlign:"center",marginBottom:14}}>The Music We Can't Unhear</h2>
              <p style={{textAlign:"center",fontStyle:"italic",color:"#8aaac8",marginBottom:52,fontSize:"clamp(13px,2vw,15px)"}}>"Arijit Singh understood everything we couldn't say."</p>
            </FadeSection>
            <FadeSection>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:10}}>
                {songs.map(s=>(
                  <SongCard key={s.title} song={s} active={song===s.title} onClick={()=>{ const next = song===s.title?null:s.title; setSong(next); if(next) playSong(next); }} />
                ))}
              </div>
            </FadeSection>
            <FadeSection delay={200}>
              <div style={{marginTop:48,textAlign:"center",padding:"40px 20px",borderTop:"1px solid rgba(60,120,255,0.06)"}}>
                <p style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"clamp(17px,3vw,28px)",color:"#8ab8d8",lineHeight:1.7,maxWidth:520,margin:"0 auto"}}>
                  "A song comes on shuffle.<br/>Suddenly you're 14 again.<br/>Standing in a corridor that no longer exists."
                </p>
              </div>
            </FadeSection>
          </div>
        </section>

        {/* ══ S5 · PLAYGROUND ═════════════════════════════════════════════════ */}
        <section style={{minHeight:"100vh",padding:"100px 5% 80px",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,#080c14,#090d18,#080c14)"}} />
          <div style={{position:"absolute",bottom:"25%",left:"50%",transform:"translateX(-50%)",width:"85%",height:220,background:"radial-gradient(ellipse,rgba(60,100,200,0.04) 0%,transparent 70%)"}} />
          <div style={{position:"relative",zIndex:2,maxWidth:920,margin:"0 auto"}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d8",marginBottom:14,textAlign:"center"}}>MEMORY IV</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(28px,5vw,56px)",color:"#a8c2de",textAlign:"center",marginBottom:56}}>The Playground</h2>
            </FadeSection>

            <FadeSection>
              <div style={{textAlign:"center",marginBottom:48}}>
                <div style={{display:"inline-flex",gap:50,alignItems:"flex-start"}}>
                  {[0,1,2].map(i=>(
                    <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                      <div style={{width:1,height:96,background:"rgba(60,120,255,0.18)",animation:`swing ${2.2+i*0.38}s ease-in-out infinite`,transformOrigin:"top center"}} />
                      <div style={{width:46,height:10,background:"rgba(30,50,90,0.7)",borderRadius:2,marginTop:-2,animation:`swing ${2.2+i*0.38}s ease-in-out infinite`,transformOrigin:"top center"}} />
                    </div>
                  ))}
                </div>
                <p style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"clamp(13px,2vw,15px)",color:"#8aaac8",marginTop:18}}>The swings still move. No one pushed them.</p>
              </div>
            </FadeSection>

            <FadeSection>
              <div style={{textAlign:"center",padding:"44px 20px"}}>
                <p style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"clamp(22px,4vw,40px)",color:"#8ab8d8",lineHeight:1.55,maxWidth:600,margin:"0 auto"}}>
                  "One day, everyone played together<br/>
                  <span style={{color:"#5a8aae"}}>for the last time.</span><br/>
                  <span style={{fontSize:"0.58em",color:"#8ab8d8"}}>Nobody knew it was the last time.</span>
                  "
                </p>
              </div>
            </FadeSection>

            <FadeSection delay={100}>
              <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
                {["🏏 Tape-ball Cricket","⚽ Colony Football","🚲 Evening Cycle Races","🎯 Pittu Garam","🏸 Badminton on terrace","🃏 Teen Patti Lite","🌊 Water-balloon fights","🎈 Kite festivals"].map((s,i)=>(
                  <div key={i} style={{padding:"6px 16px",border:"1px solid rgba(60,120,255,0.09)",borderRadius:20,fontFamily:"monospace",fontSize:10,color:"#8aaac8",letterSpacing:0.5,animation:`float ${3+i*0.36}s ease infinite`,animationDelay:`${i*0.28}s`}}>{s}</div>
                ))}
              </div>
            </FadeSection>
          </div>
        </section>

        {/* ══ S6 · GAMES ══════════════════════════════════════════════════════ */}
        <section style={{padding:"90px 5% 80px",position:"relative",background:"linear-gradient(180deg,#080c14,#060910,#080c14)"}}>
          <div style={{maxWidth:960,margin:"0 auto"}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d8",marginBottom:14,textAlign:"center"}}>MEMORY V</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(26px,5vw,52px)",color:"#a8c2de",textAlign:"center",marginBottom:14}}>The Games We Played</h2>
              <p style={{textAlign:"center",fontStyle:"italic",color:"#8aaac8",marginBottom:52,fontSize:"clamp(13px,2vw,15px)"}}>"The phone battery died. The argument lasted a week."</p>
            </FadeSection>
            <FadeSection>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(242px,1fr))",gap:14}}>
                {games.map((g,i)=><GameCard key={i} game={g} />)}
              </div>
            </FadeSection>
          </div>
        </section>

        {/* ══ S7 · LOST FRIENDS ═══════════════════════════════════════════════ */}
        <section style={{minHeight:"100vh",padding:"100px 5% 80px",background:"linear-gradient(180deg,#080c14,#060810,#080c14)",position:"relative",overflow:"hidden"}}>
          <div style={{maxWidth:980,margin:"0 auto"}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d8",marginBottom:14,textAlign:"center"}}>MEMORY VI</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(28px,5vw,56px)",color:"#a8c2de",textAlign:"center",marginBottom:14}}>Lost Friends</h2>
              <p style={{textAlign:"center",fontStyle:"italic",color:"#8ab8d8",marginBottom:56,fontSize:12,fontFamily:"monospace",letterSpacing:1}}>hover · remember · feel it</p>
            </FadeSection>

            <FadeSection>
              <div style={{display:"flex",gap:18,flexWrap:"wrap",justifyContent:"center",padding:"16px 0 48px"}}>
                {polaroids.map((m,i)=><Polaroid key={i} memory={m} />)}
              </div>
            </FadeSection>

            {/* WhatsApp + Phone side by side */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:32}}>
              <FadeSection>
                <div>
                  <div style={{fontFamily:"monospace",fontSize:9,color:"#8ab8d8",marginBottom:10,letterSpacing:2,textAlign:"center"}}>◈ WhatsApp — September 2016</div>
                  <WAChat msgs={waConvo} friend={{name:"Rohan 📱",avatar:"👦",status:"last seen today at 14:32"}} />
                  <div style={{marginTop:12,fontSize:11,color:"#8ab8d8",fontStyle:"italic",textAlign:"center",fontFamily:"serif",lineHeight:1.7}}>Rohan moved to Pune in 2017.<br/>We never replied after that last message.</div>
                </div>
              </FadeSection>
              <FadeSection delay={150}>
                <div>
                  <div style={{fontFamily:"monospace",fontSize:9,color:"#8ab8d8",marginBottom:10,letterSpacing:2,textAlign:"center"}}>◈ Tonight · 02:17 AM</div>
                  <AndroidPhone notif={{app:"📸 Instagram",msg:"Priya tagged you in a memory — '5 years ago today'"}}>
                    <div style={{width:"100%",height:"100%",background:"linear-gradient(160deg,#0a0e18,#050810)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:7,padding:18,paddingTop:70}}>
                      <div style={{fontSize:9,fontFamily:"monospace",color:"#8ab8d8",letterSpacing:1}}>02:17 AM</div>
                      <div style={{fontSize:28,marginTop:10}}>🌧️</div>
                      <div style={{fontSize:9,color:"#8ab8d8",fontFamily:"sans-serif",textAlign:"center",lineHeight:1.7}}>Rainy night<br/>Battery 4%<br/>No sleep</div>
                    </div>
                  </AndroidPhone>
                  <div style={{marginTop:14,fontSize:10,color:"#8ab8d0",fontStyle:"italic",textAlign:"center",fontFamily:"serif",lineHeight:1.7}}>Sometimes Instagram brings them back<br/>for exactly 3 seconds.</div>
                </div>
              </FadeSection>
            </div>
          </div>
        </section>

        {/* ══ S8 · THE RAIN SECTION / FEELINGS ════════════════════════════ */}
        <section style={{padding:"90px 5% 80px",position:"relative",background:"linear-gradient(180deg,#080c14,#060a12,#080c14)",overflow:"hidden"}}>
          {/* Puddle layer */}
          <div style={{position:"absolute",bottom:0,left:0,right:0,height:180,overflow:"hidden"}}>
            <PuddleCanvas />
            <div style={{position:"absolute",bottom:0,left:0,right:0,height:80,background:"linear-gradient(to top,rgba(6,9,14,0.9),transparent)"}} />
          </div>

          <div style={{maxWidth:900,margin:"0 auto",position:"relative",zIndex:2}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d8",marginBottom:14,textAlign:"center"}}>MEMORY VII</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(26px,5vw,52px)",color:"#a8c2de",textAlign:"center",marginBottom:14}}>A Rainy Evening</h2>
              <p style={{textAlign:"center",fontStyle:"italic",color:"#8aaac8",marginBottom:52,fontSize:"clamp(13px,2vw,15px)",maxWidth:480,margin:"0 auto 52px",lineHeight:2}}>
                "The best days always smelled like petrichor and cancelled plans."
              </p>
            </FadeSection>

            {/* Rain memory cards */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:16,marginBottom:44}}>
              {[
                { icon:"🌧️", title:"School Holiday Rain", text:"The announcement came at 7am. You went back to sleep with the window open. The smell of wet earth. Nothing ever felt so free." },
                { icon:"⚡", title:"Power Cut During Rain", text:"Candles. Dark rooms. Family conversations that never happened on normal nights. Somehow, this was better." },
                { icon:"🌊", title:"Flooded Colony Lanes", text:"Paper boats in the gutter. Plastic slippers. Maa shouting from the balcony. You were already soaked. Worth it." },
                { icon:"📺", title:"Rainy Saturday Cartoons", text:"Blanket. Maggi. Cartoon Network. No WiFi needed. No plans. Just rain on the window and Oggy on screen." },
              ].map((c,i) => (
                <FadeSection key={i} delay={i*90}>
                  <div style={{background:"rgba(8,12,22,0.88)",border:"1px solid rgba(60,120,255,0.07)",padding:"22px 18px",borderRadius:8,transition:"all 0.3s",position:"relative",overflow:"hidden"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(60,120,255,0.2)";e.currentTarget.style.background="rgba(12,18,30,0.88)"}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(60,120,255,0.07)";e.currentTarget.style.background="rgba(8,12,22,0.88)"}}>
                    {/* rain streak decoration */}
                    <div style={{position:"absolute",top:0,right:12,width:1,height:"40%",background:"linear-gradient(to bottom,rgba(60,120,255,0.15),transparent)"}} />
                    <div style={{fontSize:24,marginBottom:12}}>{c.icon}</div>
                    <div style={{fontSize:11,color:"#8ab8d8",fontWeight:600,letterSpacing:0.5,textTransform:"uppercase",marginBottom:8,fontFamily:"'Inter',sans-serif"}}>{c.title}</div>
                    <div style={{fontSize:12,color:"#80a0be",lineHeight:1.85,fontStyle:"italic"}}>{c.text}</div>
                  </div>
                </FadeSection>
              ))}
            </div>

            {/* Mood meter */}
            <FadeSection delay={200}>
              <MoodMeter />
            </FadeSection>

            <FadeSection>
              <div style={{textAlign:"center",padding:"52px 20px 0"}}>
                <p style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"clamp(18px,3vw,28px)",color:"#8ab8d8",lineHeight:1.7,maxWidth:500,margin:"0 auto"}}>
                  "Rain never feels the same after childhood.<br/>
                  <span style={{fontSize:"0.75em",color:"#8ab8d8"}}>It just reminds you of when it did.</span>"
                </p>
              </div>
            </FadeSection>
          </div>
        </section>

        {/* ══ S9 · WHERE ARE THEY NOW ══════════════════════════════════════ */}
        <section style={{padding:"90px 5% 80px",position:"relative",background:"linear-gradient(180deg,#080c14,#07090e,#080c14)"}}>
          <div style={{maxWidth:940,margin:"0 auto"}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d8",marginBottom:14,textAlign:"center"}}>MEMORY VIII</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(26px,5vw,52px)",color:"#a8c2de",textAlign:"center",marginBottom:14}}>Where Are They Now</h2>
              <p style={{textAlign:"center",fontStyle:"italic",color:"#8aaac8",marginBottom:52,fontSize:"clamp(13px,2vw,15px)",lineHeight:2}}>
                "Everyone became a stranger slowly. Nobody noticed exactly when."
              </p>
            </FadeSection>

            <FadeSection>
              <WhereAreTheyNow people={whereAreThey} />
            </FadeSection>

            <FadeSection delay={150}>
              <div style={{marginTop:44,display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
                <div style={{background:"rgba(8,12,20,0.9)",border:"1px solid rgba(60,120,255,0.07)",borderRadius:8,padding:"20px 18px"}}>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,letterSpacing:2,color:"#8ab8d8",marginBottom:14}}>THE GROUP CHAT TIMELINE</div>
                  {[
                    {year:"2015",msg:"74 msgs/day. Memes. Chaos.",         active:true},
                    {year:"2016",msg:"52 msgs/day. Jio arrived.",           active:true},
                    {year:"2017",msg:"23 msgs/day. Different cities.",      active:true},
                    {year:"2018",msg:"6 msgs/day. Board prep.",             active:false},
                    {year:"2019",msg:"'Congrats everyone!' → Silence.",     active:false},
                    {year:"2023",msg:"Rahul added to group.",               active:false},
                    {year:"2024",msg:"1 msg/month. Birthday wishes only.",  active:false},
                  ].map((r,i)=>(
                    <div key={i} style={{display:"flex",gap:12,alignItems:"flex-start",marginBottom:12}}>
                      <div style={{fontFamily:"monospace",fontSize:9,color:r.active?"#6a9ab8":"#5a8aaa",width:32,flexShrink:0,paddingTop:2}}>{r.year}</div>
                      <div style={{flex:1,height:1,background:r.active?"rgba(60,120,255,0.2)":"rgba(60,120,255,0.06)",marginTop:6,flexShrink:0,width:16}} />
                      <div style={{fontSize:11,color:r.active?"#8aaabb":"#5a8aaa",fontStyle:"italic",lineHeight:1.6}}>{r.msg}</div>
                    </div>
                  ))}
                </div>
                <div style={{background:"rgba(8,12,20,0.9)",border:"1px solid rgba(60,120,255,0.07)",borderRadius:8,padding:"20px 18px",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
                  <div>
                    <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,letterSpacing:2,color:"#8ab8d8",marginBottom:14}}>WHAT THEY HAVE IN COMMON NOW</div>
                    {["The same memories","A few shared photos","Birthdays remembered once a year","A WhatsApp group no one leaves","The same songs on different playlists","Nostalgia they can't explain to anyone new"].map((t,i)=>(
                      <div key={i} style={{display:"flex",gap:10,alignItems:"center",marginBottom:10}}>
                        <div style={{width:4,height:4,borderRadius:"50%",background:"rgba(60,120,255,0.3)",flexShrink:0}} />
                        <div style={{fontSize:12,color:"#80a0be",fontStyle:"italic"}}>{t}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{marginTop:20,padding:"12px 14px",background:"rgba(6,10,18,0.9)",borderRadius:6,border:"1px solid rgba(60,120,255,0.06)"}}>
                    <div style={{fontSize:11,color:"#90b8d0",fontStyle:"italic",lineHeight:1.8,fontFamily:"serif"}}>"They'll always be your people, even if you've stopped talking. Some friendships don't end. They just… pause."</div>
                  </div>
                </div>
              </div>
            </FadeSection>
          </div>
        </section>

        {/* ══ S10 · WRITE A LETTER ═════════════════════════════════════════ */}
        <section style={{padding:"90px 5% 80px",position:"relative",background:"linear-gradient(180deg,#080c14,#060810,#080c14)"}}>
          <div style={{maxWidth:800,margin:"0 auto"}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d8",marginBottom:14,textAlign:"center"}}>BEFORE YOU GO</div>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(24px,5vw,50px)",color:"#a8c2de",textAlign:"center",marginBottom:14}}>One Last Thing</h2>
              <p style={{textAlign:"center",fontStyle:"italic",color:"#8aaac8",marginBottom:52,fontSize:"clamp(13px,2vw,15px)",lineHeight:2,maxWidth:480,margin:"0 auto 52px"}}>
                "What would you say, if you could go back for one minute?"
              </p>
            </FadeSection>

            <FadeSection>
              <LetterWriter />
            </FadeSection>

            <FadeSection delay={150}>
              <div style={{marginTop:44,background:"rgba(8,12,20,0.9)",border:"1px solid rgba(60,120,255,0.07)",borderRadius:10,padding:"24px 22px"}}>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,letterSpacing:3,color:"#8ab8d8",marginBottom:18}}>THINGS YOU WISH YOU SAID MORE</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:10}}>
                  {[
                    {emoji:"❤️", text:"\"Thank you, Maa, the food was amazing.\""},
                    {emoji:"🤝", text:"\"Let's stay in touch. For real this time.\""},
                    {emoji:"😊", text:"\"This is the best day. I want to remember it.\""},
                    {emoji:"🏠", text:"\"I'm happy here. Right now. I'm happy.\""},
                    {emoji:"👫", text:"\"You're my best friend and that matters to me.\""},
                    {emoji:"⏳", text:"\"I wish this moment would never end.\""},
                  ].map((t,i)=>(
                    <div key={i} style={{background:"rgba(6,10,18,0.8)",border:"1px solid rgba(60,120,255,0.05)",borderRadius:6,padding:"12px 14px",display:"flex",gap:10,alignItems:"flex-start"}}>
                      <div style={{fontSize:16,flexShrink:0}}>{t.emoji}</div>
                      <div style={{fontSize:11,color:"#90b8d0",fontStyle:"italic",lineHeight:1.7}}>{t.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            </FadeSection>
          </div>
        </section>

        {/* ══ S11 · FINAL MEMORY ════════════════════════════════════════════════ */}
        <section style={{minHeight:"100vh",padding:"100px 5% 80px",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,#080c14 0%,#030508 100%)"}} />
          <div style={{position:"absolute",top:"8%",left:"50%",transform:"translateX(-50%)",width:300,height:500,background:"radial-gradient(ellipse at top,rgba(40,80,200,0.1) 0%,transparent 60%)",animation:"shimmer 6s infinite"}} />
          <div style={{position:"absolute",bottom:0,left:0,right:0,height:"40%",background:"linear-gradient(180deg,transparent,rgba(3,5,8,0.98))"}} />

          <div style={{position:"relative",zIndex:2,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"80vh",textAlign:"center",padding:"0 20px"}}>
            <FadeSection>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:5,color:"#8ab8d0",marginBottom:40}}>THE FINAL MEMORY</div>
              <p style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"clamp(24px,4.5vw,46px)",color:"#8ab8d8",marginBottom:22,lineHeight:1.3}}>"We thought we had time."</p>
              <p style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"clamp(18px,3.5vw,34px)",color:"#6a9ab8",lineHeight:1.5,marginBottom:60}}>"Childhood left quietly."</p>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"clamp(11px,2vw,15px)",color:"#8ab8d8",letterSpacing:3}}>
                <Typewriter text="Without saying goodbye_" delay={800} speed={80} style={{color:"#8aaac8"}} />
              </div>
            </FadeSection>

            <FadeSection delay={400}>
              <div style={{marginTop:80,position:"relative",display:"inline-block"}}>
                <div style={{width:2,height:140,background:"linear-gradient(to bottom,rgba(60,120,255,0.22),rgba(20,40,100,0.04))",margin:"0 auto"}} />
                <div style={{width:46,height:2,background:"rgba(60,120,255,0.1)",position:"absolute",top:0,left:"50%",transform:"translateX(-50%)"}} />
                <div style={{position:"absolute",top:-5,left:"50%",transform:"translateX(-50%)",width:72,height:72,borderRadius:"50%",background:"radial-gradient(circle,rgba(60,120,255,0.18) 0%,transparent 70%)",animation:"shimmer 5s infinite"}} />
                <p style={{marginTop:16,fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:"#8ab8d0",letterSpacing:2}}>the last streetlight still burns.</p>
              </div>
            </FadeSection>

            {/* Last phone notification */}
            <FadeSection delay={600}>
              <div style={{marginTop:64,maxWidth:320,width:"100%"}}>
                <div style={{fontFamily:"monospace",fontSize:8,color:"#8ab8d0",marginBottom:10,letterSpacing:2,textAlign:"center"}}>◈ FINAL NOTIFICATION</div>
                <div style={{background:"rgba(6,8,14,0.95)",borderRadius:10,padding:"14px 16px",border:"1px solid rgba(60,120,255,0.07)"}}>
                  <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:10}}>
                    <div style={{fontSize:20}}>💬</div>
                    <div>
                      <div style={{fontSize:10,color:"#8ab8d8",fontWeight:700,fontFamily:"sans-serif"}}>WhatsApp</div>
                      <div style={{fontSize:8,color:"#8ab8d0",fontFamily:"monospace"}}>Class Group · 3 years ago</div>
                    </div>
                  </div>
                  <div style={{fontSize:11,color:"#90b8d0",fontStyle:"italic",lineHeight:1.75,fontFamily:"sans-serif"}}>
                    "Guys results aa gaye 🎉"<br/>
                    "Congrats everyone!! 🥳"<br/>
                    "Miss karenge sab ko 😭"<br/>
                    <span style={{color:"#8ab8d0"}}>… then silence.</span>
                  </div>
                </div>
              </div>
            </FadeSection>
          </div>
        </section>

        {/* ══ END SCREEN ══════════════════════════════════════════════════════ */}
        <section style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#020408",position:"relative",overflow:"hidden"}}>

          {/* Ambient star particles */}
          <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none"}}>
            {Array.from({length:18},(_,i)=>(
              <div key={i} style={{
                position:"absolute",
                left:`${Math.random()*100}%`,
                top:`${Math.random()*100}%`,
                width:2, height:2,
                borderRadius:"50%",
                background:"rgba(80,140,255,0.35)",
                animation:`shimmer ${2+Math.random()*3}s ${Math.random()*2}s infinite`
              }} />
            ))}
          </div>

          <FadeSection>
            <div style={{textAlign:"center",padding:"0 20px"}}>
              {/* TV off */}
              <div style={{width:"min(240px,72vw)",margin:"0 auto 40px",opacity:0.25}}>
                <FlatTV label="STANDBY">
                  <div style={{width:"100%",height:"100%",background:"#000",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <div style={{width:2,height:2,borderRadius:"50%",background:"rgba(60,120,255,0.75)",boxShadow:"0 0 8px rgba(60,120,255,0.9)",animation:"shimmer 2s infinite"}} />
                  </div>
                </FlatTV>
              </div>

              <p style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"clamp(17px,3vw,26px)",color:"#80a0be",marginBottom:14,lineHeight:1.9}}>Thank you for remembering.</p>
              <div style={{width:48,height:1,background:"rgba(60,120,255,0.12)",margin:"18px auto"}} />
              <p style={{fontFamily:"monospace",fontSize:9,letterSpacing:4,color:"#8ab8d0"}}>◈ LAST SEEN CHILDHOOD ◈</p>
              <p style={{fontFamily:"monospace",fontSize:8,letterSpacing:2,color:"#607898",marginTop:10}}>2012 — 2019 · A MEMORY FILM</p>

              <div style={{marginTop:40,display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
                <button onClick={()=>{ setPhase("title"); window.scrollTo({top:0,behavior:"smooth"}); }}
                  style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:4,color:"#8ab8d8",background:"transparent",border:"1px solid rgba(60,120,255,0.08)",padding:"10px 26px",cursor:"pointer",borderRadius:2,transition:"all 0.3s"}}
                  onMouseEnter={e=>{e.target.style.color="#4a8aff";e.target.style.borderColor="rgba(60,120,255,0.28)"}}
                  onMouseLeave={e=>{e.target.style.color="#5a8aaa";e.target.style.borderColor="rgba(60,120,255,0.08)"}}>
                  ⟲ REWIND
                </button>
                <button onClick={()=>setOverlay("You were here. It was real. These years happened, and they were beautiful, and they mattered more than you ever knew.")}
                  style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:3,color:"#8ab8d0",background:"transparent",border:"1px solid rgba(60,120,255,0.05)",padding:"10px 22px",cursor:"pointer",borderRadius:2,transition:"all 0.3s"}}
                  onMouseEnter={e=>{e.target.style.color="#5a9acf";e.target.style.borderColor="rgba(60,120,255,0.18)"}}
                  onMouseLeave={e=>{e.target.style.color="#4a7898";e.target.style.borderColor="rgba(60,120,255,0.05)"}}>
                  A FINAL WORD
                </button>
              </div>

              {/* Credits */}
              <div style={{marginTop:64,borderTop:"1px solid rgba(60,120,255,0.06)",paddingTop:52}}>
                <CreditsRoll />
              </div>

              {/* Easter egg hint */}
              <div style={{marginTop:48,paddingTop:32,borderTop:"1px solid rgba(60,120,255,0.04)"}}>
                <div style={{fontFamily:"monospace",fontSize:8,letterSpacing:3,color:"#607898"}}>
                  ↑ ↑ ↓ ↓ ← → ← → B A
                </div>
                <div style={{fontFamily:"monospace",fontSize:7,letterSpacing:2,color:"#4a7a98",marginTop:4}}>a secret waits</div>
              </div>

            </div>
          </FadeSection>
        </section>

      </div>
    </>
  );
}
