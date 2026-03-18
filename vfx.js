// ⚡ VISUAL EFFECTS ENGINE
// ═══════════════════════════════════════════════════════════

let vfxParticles = [];
let vfxScreenTimers = [];

// --- Screen-level effects ---
function screenFlash(color, duration=250, maxOpacity=0.55){
  const el = document.getElementById('vfx-screen');
  if(!el) return;
  // Reduce global flash intensity significantly — use 40% of requested opacity
  const reducedOp = Math.min(maxOpacity * 0.35, 0.18);
  el.style.background = color;
  el.style.opacity = String(reducedOp);
  const t = setTimeout(()=>{ el.style.transition=`opacity ${duration}ms`; el.style.opacity='0'; },30);
  vfxScreenTimers.push(t);
}

// Local flash: radial burst centered on a target element, not full screen
function localFlash(targetEl, color, duration=200, size=2.5){
  const env = document.getElementById('btl-env');
  if(!env || !targetEl) return;
  const er=env.getBoundingClientRect(), tr=targetEl.getBoundingClientRect();
  const cx=tr.left-er.left+tr.width*.5, cy=tr.top-er.top+tr.height*.4;
  const sz=Math.max(tr.width,tr.height)*size;
  const d=document.createElement('div');
  d.style.cssText=`position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;
    pointer-events:none;z-index:82;
    left:${cx-sz/2}px;top:${cy-sz/2}px;
    background:radial-gradient(circle,${color} 0%,transparent 65%);
    opacity:0.9;transition:opacity ${duration}ms ease-out, transform ${duration}ms ease-out;`;
  env.appendChild(d);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    d.style.opacity='0'; d.style.transform='scale(1.4)';
  }));
  setTimeout(()=>d.remove(), duration+50);
}

function screenVignette(color, duration=500){
  const el = document.getElementById('vfx-screen');
  if(!el) return;
  el.style.background = `radial-gradient(ellipse 80% 70% at 50% 50%, transparent 40%, ${color} 100%)`;
  el.style.opacity = '1';
  const t = setTimeout(()=>{ el.style.transition=`opacity ${duration}ms`; el.style.opacity='0'; },80);
  vfxScreenTimers.push(t);
}
function screenShake(intensity=4, duration=320){
  const env = document.getElementById('btl-env');
  if(!env) return;
  let t=0;
  const step=()=>{
    t+=16;
    const x=(Math.random()-0.5)*intensity*(1-t/duration);
    const y=(Math.random()-0.5)*intensity*0.6*(1-t/duration);
    env.style.transform=`translate(${x}px,${y}px)`;
    if(t<duration) requestAnimationFrame(step);
    else env.style.transform='';
  };
  requestAnimationFrame(step);
}

// --- Particle system ---
function emitParticles(x, y, count, color, opts={}){
  const {speed=4, size=5, gravity=0.08, life=40, spread=Math.PI*2, dir=0, glow=false} = opts;
  for(let i=0;i<count;i++){
    const ang = dir + (Math.random()-0.5)*spread;
    const spd = speed*(0.5+Math.random());
    vfxParticles.push({
      x, y,
      vx: Math.cos(ang)*spd,
      vy: Math.sin(ang)*spd,
      r: size*(0.5+Math.random()*0.8),
      color, glow,
      life: life*(0.7+Math.random()*0.6),
      maxLife: life,
      gravity,
    });
  }
}

// --- Element hit mark on DOM unit ---
// Helper: place a VFX div over targetEl but as a child of btl-env
// so it escapes the stacking context of btl-enemy
function envOverlay(targetEl, className, extraCSS, duration){
  const env = document.getElementById('btl-env');
  if(!env || !targetEl) return null;
  const er = env.getBoundingClientRect();
  const tr = targetEl.getBoundingClientRect();
  const d = document.createElement('div');
  d.className = className;
  // Position over the target element
  d.style.position = 'absolute';
  d.style.left  = (tr.left - er.left + tr.width  * 0.5) + 'px';
  d.style.top   = (tr.top  - er.top  + tr.height * 0.5) + 'px';
  d.style.transform = 'translate(-50%,-50%)';
  if(extraCSS) Object.assign(d.style, extraCSS);
  env.appendChild(d);
  if(duration) setTimeout(()=>d.remove(), duration);
  return d;
}

function spawnHitMark(el, icon, color, extraClass=''){
  if(!el) return;
  const m = document.createElement('div');
  m.className = 'vfx-mark' + (extraClass?' '+extraClass:'');
  m.style.color = color;
  m.textContent = icon;
  el.style.position = 'relative';
  el.appendChild(m);
  setTimeout(()=>m.remove(), 600);
}

function spawnSlash(el, color, count=2){
  if(!el) return;
  for(let i=0;i<count;i++){
    const s = document.createElement('div');
    s.className = 'vfx-slash';
    const ang = -15 - i*15 + (Math.random()*10-5);
    s.style.cssText = `--ang:${ang}deg;background:linear-gradient(90deg,transparent,${color},transparent);
      top:${30+i*18+Math.random()*10}%;animation-delay:${i*40}ms;`;
    el.appendChild(s);
    setTimeout(()=>s.remove(), 500);
  }
}

function spawnRing(el, color, delay=0){
  if(!el) return;
  setTimeout(()=>{
    const r = document.createElement('div');
    r.className = 'vfx-ring';
    r.style.setProperty('--rc', color);
    el.appendChild(r);
    setTimeout(()=>r.remove(), 700);
  }, delay);
}

function spawnArc(el, color){
  if(!el) return;
  const a = document.createElement('div');
  a.className = 'vfx-arc';
  a.style.background = `linear-gradient(to bottom,#eef,${color},${color}88)`;
  el.appendChild(a);
  setTimeout(()=>a.remove(), 500);
}

function spawnExplode(el, color){
  if(!el) return;
  const e2 = document.createElement('div');
  e2.className = 'vfx-explode';
  e2.style.background = `radial-gradient(circle,${color}cc 0%,${color}44 50%,transparent 70%)`;
  el.appendChild(e2);
  setTimeout(()=>e2.remove(), 600);
}

function spawnFrost(el){
  if(!el) return;
  const f = document.createElement('div');
  f.className = 'vfx-frost';
  el.appendChild(f);
  setTimeout(()=>f.remove(), 800);
}

function spawnVoid(el){
  if(!el) return;
  const v = document.createElement('div');
  v.className = 'vfx-void';
  el.appendChild(v);
  setTimeout(()=>v.remove(), 600);
}

function spawnWind(el){
  if(!el) return;
  const w = document.createElement('div');
  w.className = 'vfx-wind';
  el.appendChild(w);
  setTimeout(()=>w.remove(), 700);
}

// Helper: get screen center coords of an element for canvas particles
function getElemCenter(el){
  if(!el) return null;
  const r = el.getBoundingClientRect();
  const canvas = document.getElementById('btl-vfx-canvas');
  if(!canvas) return null;
  const cr = canvas.getBoundingClientRect();
  return {x:r.left-cr.left+r.width/2, y:r.top-cr.top+r.height*.35};
}

// ── Character VFX data ──
// Each skill: {particles:{count,color,speed,size,glow}, screen:'flash|vignette|shake', screenColor, marks, slashes, rings, extra}
const CHAR_VFX = {
  Kaiden:{
    basic:{
      prt:{count:14,color:'#ff7722',speed:5,size:5,glow:true},
      screen:'vignette',screenColor:'rgba(255,80,0,.3)',
      slashes:['#ff8844'],rings:[]
    },
    enhanced:{
      prt:{count:35,color:'#ffaa00',speed:8,size:8,glow:true},
      screen:'flash',screenColor:'rgba(255,180,0,.7)',shake:5,
      slashes:['#ffffff','#ffcc44'],rings:['#ff8800'],explode:'#ff6600'
    },
    skill:{
      prt:{count:22,color:'#ff5500',speed:6,size:6,glow:true},
      screen:'vignette',screenColor:'rgba(200,40,0,.35)',
      slashes:['#ff6600','#ff3300'],rings:['#ff7700']
    },
    ult:{
      prt:{count:45,color:'#ff3300',speed:10,size:9,glow:true},
      screen:'flash',screenColor:'rgba(255,80,0,.8)',shake:7,
      slashes:['#ffffff','#ffaa00','#ff4400'],rings:['#ff8800','#ffffff'],explode:'#ff5500'
    }
  },
  Lyra:{
    basic:{
      prt:{count:12,color:'#88ccff',speed:4,size:4},
      screen:'vignette',screenColor:'rgba(68,136,255,.2)',
      slashes:['#88ccff'],rings:[]
    },
    skill:{
      prt:{count:24,color:'#aaddff',speed:5,size:5},
      screen:'vignette',screenColor:'rgba(68,136,255,.3)',
      slashes:['#ccecff','#88aaff'],rings:['#88ccff'],frost:true
    },
    ult:{
      prt:{count:50,color:'#ffffff',speed:7,size:7,glow:true},
      screen:'flash',screenColor:'rgba(136,204,255,.65)',shake:4,
      slashes:['#ffffff','#88ccff','#4488ff'],rings:['#aaccff','#ffffff'],frost:true,explode:'#88ccff'
    }
  },
  Ariana:{
    basic:{
      prt:{count:14,color:'#aa66ff',speed:4,size:4},
      screen:'vignette',screenColor:'rgba(120,50,200,.2)',
      rings:['#aa66ff'],voidE:true
    },
    skill:{
      prt:{count:20,color:'#cc88ff',speed:5,size:5,glow:true},
      screen:'vignette',screenColor:'rgba(140,60,220,.25)',
      rings:['#cc88ff','#9944ff'],voidE:true
    },
    ult:{
      prt:{count:40,color:'#8833ff',speed:6,size:7,glow:true},
      screen:'flash',screenColor:'rgba(100,20,200,.6)',shake:3,
      rings:['#cc88ff','#7722ff'],voidE:true,explode:'#9944ff'
    }
  },
  Zephyr:{
    basic:{
      prt:{count:16,color:'#88ff44',speed:5,size:4},
      screen:'vignette',screenColor:'rgba(80,180,30,.2)',
      slashes:['#88ff44'],wind:true
    },
    skill:{
      prt:{count:22,color:'#aaff66',speed:5,size:5,glow:true},
      screen:'vignette',screenColor:'rgba(80,200,30,.25)',
      wind:true,rings:['#88ff44']
    },
    ult:{
      prt:{count:40,color:'#66ff22',speed:8,size:6,glow:true},
      screen:'vignette',screenColor:'rgba(60,200,0,.4)',shake:3,
      wind:true,rings:['#aaff66','#66ff22'],explode:'#88ff44'
    }
  },
  Gideon:{
    basic:{
      prt:{count:12,color:'#ffd700',speed:4,size:4,glow:true},
      screen:'vignette',screenColor:'rgba(200,160,0,.2)',
      slashes:['#ffd700']
    },
    skill:{
      prt:{count:18,color:'#ffee88',speed:4,size:5,glow:true},
      screen:'vignette',screenColor:'rgba(220,180,0,.2)',
      rings:['#ffd700','#ffee88']
    },
    ult:{
      prt:{count:35,color:'#ffd700',speed:7,size:7,glow:true},
      screen:'flash',screenColor:'rgba(200,160,0,.55)',shake:4,
      slashes:['#ffffff','#ffd700'],rings:['#ffd700','#fff8aa'],explode:'#ffd700'
    }
  },
  Seraphina:{
    basic:{
      prt:{count:14,color:'#cc44ff',speed:4,size:4},
      screen:'vignette',screenColor:'rgba(100,0,150,.25)',
      voidE:true
    },
    skill:{
      prt:{count:22,color:'#aa22dd',speed:5,size:5},
      screen:'vignette',screenColor:'rgba(120,0,180,.3)',
      voidE:true,rings:['#cc44ff']
    },
    ult:{
      prt:{count:45,color:'#7700cc',speed:7,size:8,glow:true},
      screen:'flash',screenColor:'rgba(80,0,140,.7)',shake:5,
      voidE:true,rings:['#cc44ff','#440066'],explode:'#9922cc'
    }
  },
  Malice:{
    basic:{
      prt:{count:16,color:'#88ff44',speed:5,size:4},
      screen:'vignette',screenColor:'rgba(50,150,0,.2)',
      slashes:['#88ff44'],wind:true
    },
    skill:{
      prt:{count:26,color:'#66dd22',speed:6,size:5},
      screen:'vignette',screenColor:'rgba(40,130,0,.3)',
      slashes:['#88ff44','#ccff88'],wind:true,rings:['#66dd22']
    },
    ult:{
      prt:{count:50,color:'#224400',speed:8,size:7,glow:false},
      screen:'vignette',screenColor:'rgba(10,40,0,.6)',shake:4,
      slashes:['#88ff44','#004400','#88ff44'],wind:true,rings:['#66dd22','#003300']
    }
  },
  Elias:{
    basic:{
      prt:{count:12,color:'#ffdd88',speed:3,size:4,glow:true},
      screen:'vignette',screenColor:'rgba(200,150,0,.15)',
      slashes:['#ffeebb']
    },
    skill:{
      prt:{count:18,color:'#ffd700',speed:4,size:5,glow:true},
      screen:'vignette',screenColor:'rgba(200,160,0,.2)',
      rings:['#ffd700']
    },
    ult:{
      prt:{count:35,color:'#ffaa00',speed:5,size:6,glow:true},
      screen:'flash',screenColor:'rgba(200,140,0,.5)',shake:3,
      slashes:['#ffffff','#ffdd88'],rings:['#ffd700','#ffffff'],explode:'#ffcc44'
    }
  },
  Ember:{
    basic:{
      prt:{count:18,color:'#ff4400',speed:5,size:5},
      screen:'vignette',screenColor:'rgba(180,30,0,.25)',
      slashes:['#ff6622']
    },
    skill:{
      prt:{count:30,color:'#ff6600',speed:6,size:6,glow:true},
      screen:'vignette',screenColor:'rgba(200,50,0,.35)',
      slashes:['#ff8844','#ff3300'],rings:['#ff6600'],explode:'#ff5500'
    },
    ult:{
      prt:{count:50,color:'#ff8800',speed:9,size:8,glow:true},
      screen:'flash',screenColor:'rgba(255,80,0,.75)',shake:6,
      slashes:['#ffffff','#ffcc00','#ff4400'],rings:['#ff8800','#ff4400','#ffffff'],explode:'#ff6600'
    }
  },
  Volt:{
    basic:{
      prt:{count:20,color:'#88aaff',speed:6,size:4},
      screen:'vignette',screenColor:'rgba(60,80,200,.25)',
      arc:true
    },
    skill:{
      prt:{count:30,color:'#aaccff',speed:7,size:5,glow:true},
      screen:'flash',screenColor:'rgba(80,100,255,.35)',shake:2,
      arc:true,rings:['#88aaff']
    },
    ult:{
      prt:{count:55,color:'#ffffff',speed:10,size:7,glow:true},
      screen:'flash',screenColor:'rgba(180,200,255,.8)',shake:6,
      arc:true,rings:['#88aaff','#ffffff','#ccddff'],explode:'#aaccff'
    }
  },
  Raiden:{
    basic:{
      prt:{count:18,color:'#cc44ff',speed:5,size:5},
      screen:'vignette',screenColor:'rgba(120,0,200,.25)',
      arc:true
    },
    skill:{
      prt:{count:28,color:'#ee66ff',speed:6,size:6,glow:true},
      screen:'flash',screenColor:'rgba(140,0,220,.4)',shake:3,
      arc:true,rings:['#cc44ff'],explode:'#aa22dd'
    },
    ult:{
      prt:{count:50,color:'#ffffff',speed:9,size:8,glow:true},
      screen:'flash',screenColor:'rgba(200,100,255,.7)',shake:6,
      arc:true,rings:['#cc44ff','#ffffff'],explode:'#cc44ff'
    }
  },
  Kael:{
    basic:{
      prt:{count:14,color:'#ffaa44',speed:4,size:5},
      screen:'vignette',screenColor:'rgba(200,80,0,.2)',
      slashes:['#ffaa44']
    },
    skill:{
      prt:{count:22,color:'#ff8822',speed:5,size:6},
      screen:'vignette',screenColor:'rgba(180,60,0,.3)',
      slashes:['#ffcc66','#ff8822'],rings:['#ffaa44']
    },
    ult:{
      prt:{count:40,color:'#ff5500',speed:7,size:7,glow:true},
      screen:'flash',screenColor:'rgba(200,60,0,.55)',shake:4,
      slashes:['#ffffff','#ff8844'],rings:['#ffaa44','#ff5500'],explode:'#ff7722'
    }
  },
  Frostbite:{
    basic:{
      prt:{count:14,color:'#88ccff',speed:4,size:4},
      screen:'vignette',screenColor:'rgba(68,136,255,.2)',
      slashes:['#aaddff'],frost:true
    },
    skill:{
      prt:{count:24,color:'#ccecff',speed:5,size:5},
      screen:'vignette',screenColor:'rgba(100,160,255,.3)',
      frost:true,rings:['#88ccff'],slashes:['#ccecff']
    },
    ult:{
      prt:{count:45,color:'#ffffff',speed:7,size:7,glow:true},
      screen:'flash',screenColor:'rgba(136,200,255,.65)',shake:4,
      frost:true,rings:['#aaddff','#ffffff'],explode:'#88ccff'
    }
  }
};

// Enemy attack VFX data keyed by enemy name/type
const ENEMY_VFX = {
  Wraith:  {icon:'👻',color:'#cc88ff',prt:{count:14,color:'#aa66cc',speed:4,size:4},screenColor:'rgba(100,0,150,.2)'},
  Golem:   {icon:'🪨',color:'#aa8844',prt:{count:20,color:'#cc9944',speed:3,size:7},screenColor:'rgba(100,60,0,.25)',shake:3},
  Specter: {icon:'🌀',color:'#44aacc',prt:{count:16,color:'#66ccee',speed:5,size:4},screenColor:'rgba(0,80,120,.2)'},
  Crawler: {icon:'🦂',color:'#cc4444',prt:{count:18,color:'#ee5555',speed:5,size:5},screenColor:'rgba(150,0,0,.25)',shake:2},
  Sentinel:{icon:'⚔',color:'#cc6622',prt:{count:25,color:'#ee8844',speed:6,size:7,glow:true},screenColor:'rgba(150,50,0,.35)',shake:4},
  Voidlord:{icon:'🌑',color:'#8844cc',prt:{count:30,color:'#aa55ee',speed:5,size:6,glow:true},screenColor:'rgba(50,0,120,.45)',shake:3},
};

// ── Per-character layered VFX dispatcher ──
function playCharVFX(c, skill, targetEl){
  if(!targetEl) return;
  const name = c.name;
  const pos  = getElemCenter(targetEl);

  // ─── Helpers called in each character block ───
  const flash = (col, dur=200, op=0.6) => localFlash(targetEl, col, dur, 2.6);
  const vign  = (col, dur=400) => screenVignette(col, dur);
  const shake = (n=4) => screenShake(n);
  // Layer-1 contact burst — placed in btl-env over target to escape stacking context
  const contact = (col) => {
    const env2=document.getElementById('btl-env'); if(!env2||!targetEl) return;
    const er=env2.getBoundingClientRect(), tr=targetEl.getBoundingClientRect();
    const cx=tr.left-er.left+tr.width*.5, cy=tr.top-er.top+tr.height*.45;
    const sz=Math.max(tr.width,tr.height)*2.2;
    const d=document.createElement('div');
    d.style.cssText=`position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;
      pointer-events:none;z-index:80;
      left:${cx-sz/2}px;top:${cy-sz/2}px;
      background:radial-gradient(circle,${col}ee 0%,${col}55 40%,transparent 70%);
      animation:vfxContact .3s ease-out forwards;`;
    env2.appendChild(d); setTimeout(()=>d.remove(),380);
  };
  // Layer-2 element aura
  const aura = (col) => {
    const env2=document.getElementById('btl-env'); if(!env2||!targetEl) return;
    const er=env2.getBoundingClientRect(), tr=targetEl.getBoundingClientRect();
    const cx=tr.left-er.left+tr.width*.5, cy=tr.top-er.top+tr.height*.45;
    const sz=Math.max(tr.width,tr.height)*3;
    const d=document.createElement('div');
    d.style.cssText=`position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;
      pointer-events:none;z-index:75;
      left:${cx-sz/2}px;top:${cy-sz/2}px;
      background:radial-gradient(circle,${col}77 0%,${col}22 55%,transparent 75%);
      animation:vfxElemAura .6s ease-out forwards;`;
    env2.appendChild(d); setTimeout(()=>d.remove(),680);
  };
  // Pillar from below
  const pillar = (col) => {
    const env2=document.getElementById('btl-env'); if(!env2||!targetEl) return;
    const er=env2.getBoundingClientRect(), tr=targetEl.getBoundingClientRect();
    const cx=tr.left-er.left+tr.width*.5, cy=tr.top-er.top+tr.height;
    const w=tr.width*1.1;
    const d=document.createElement('div');
    d.style.cssText=`position:absolute;width:${w}px;pointer-events:none;z-index:78;
      left:${cx-w/2}px;bottom:${er.height-cy}px;
      background:linear-gradient(to top,${col}ff 0%,${col}88 40%,transparent 100%);
      animation:vfxPillar .5s ease-out forwards;`;
    env2.appendChild(d); setTimeout(()=>d.remove(),620);
  };
  // Ice crystals
  const crystals = (col='#88ccff', n=6) => {
    const env2=document.getElementById('btl-env'); if(!env2||!targetEl) return;
    const er=env2.getBoundingClientRect(), tr=targetEl.getBoundingClientRect();
    const cx=tr.left-er.left+tr.width*.5, cy=tr.top-er.top+tr.height*.45;
    const spread=tr.width*.8;
    for(let i=0;i<n;i++){
      const d=document.createElement('div');
      d.className='vfx-crystal';
      d.style.cssText=`background:${col};position:absolute;
        left:${cx+(Math.random()-.5)*spread*2}px;
        top:${cy+(Math.random()-.5)*tr.height*.6}px;
        z-index:79;pointer-events:none;
        --cr:${Math.random()*360}deg;--cr2:${Math.random()*360}deg;
        --cy:${-20-Math.random()*50}px;--cy2:${-50-Math.random()*40}px;
        animation-delay:${i*50}ms;`;
      env2.appendChild(d); setTimeout(()=>d.remove(),900);
    }
  };
  // Fire embers
  const embers = (col='#ff8800', n=8) => {
    const env2=document.getElementById('btl-env'); if(!env2||!targetEl) return;
    const er=env2.getBoundingClientRect(), tr=targetEl.getBoundingClientRect();
    const cx=tr.left-er.left+tr.width*.5, cy=tr.top-er.top+tr.height*.45;
    for(let i=0;i<n;i++){
      const sz=4+Math.random()*6;
      const d=document.createElement('div');
      d.className='vfx-ember';
      d.style.cssText=`background:${col};width:${sz}px;height:${sz}px;
        position:absolute;z-index:79;pointer-events:none;
        left:${cx+(Math.random()-.5)*tr.width}px;
        top:${cy+(Math.random()-.5)*tr.height*.5}px;
        --ey:${-50-Math.random()*60}px;--ex:${(Math.random()-.5)*60}px;
        animation-delay:${i*40}ms;`;
      env2.appendChild(d); setTimeout(()=>d.remove(),1200);
    }
  };
  // Wind blades
  const windblades = (col='#88ff44', n=3) => {
    const env2=document.getElementById('btl-env'); if(!env2||!targetEl) return;
    const er=env2.getBoundingClientRect(), tr=targetEl.getBoundingClientRect();
    const cx=tr.left-er.left, cy=tr.top-er.top;
    for(let i=0;i<n;i++){
      const w=tr.width*(0.9+Math.random()*.5);
      const d=document.createElement('div');
      d.className='vfx-windblade';
      d.style.cssText=`background:linear-gradient(90deg,transparent,${col},transparent);
        position:absolute;z-index:79;pointer-events:none;
        width:${w}px;left:${cx-w*.1}px;
        top:${cy+tr.height*(.2+i*.2)}px;
        --wy:${(Math.random()-.5)*8}px;animation-delay:${i*60}ms;`;
      env2.appendChild(d); setTimeout(()=>d.remove(),650);
    }
  };
  // Imaginary golden shards
  const imagShards = (col='#ffd700', n=7) => {
    const env2=document.getElementById('btl-env'); if(!env2||!targetEl) return;
    const er=env2.getBoundingClientRect(), tr=targetEl.getBoundingClientRect();
    const cx=tr.left-er.left+tr.width*.5, cy=tr.top-er.top+tr.height*.45;
    const spread=tr.width*.7;
    for(let i=0;i<n;i++){
      const d=document.createElement('div');
      d.className='vfx-imag-shard';
      d.style.cssText=`background:${col};width:${3+Math.random()*4}px;height:${10+Math.random()*14}px;
        position:absolute;z-index:79;pointer-events:none;
        left:${cx+(Math.random()-.5)*spread*2}px;
        top:${cy+(Math.random()-.5)*tr.height*.6}px;
        --sr:${Math.random()*360}deg;--sr2:${Math.random()*360}deg;
        --sy:${-20-Math.random()*45}px;--sy2:${-50-Math.random()*35}px;
        animation-delay:${i*45}ms;`;
      env2.appendChild(d); setTimeout(()=>d.remove(),750);
    }
  };
  // Void distortion
  const voidFx = () => {
    const env2=document.getElementById('btl-env'); if(!env2||!targetEl) return;
    const er=env2.getBoundingClientRect(), tr=targetEl.getBoundingClientRect();
    const cx=tr.left-er.left+tr.width*.5, cy=tr.top-er.top+tr.height*.45;
    const sz=Math.max(tr.width,tr.height)*2.8;
    const d=document.createElement('div');
    d.style.cssText=`position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;
      pointer-events:none;z-index:77;
      left:${cx-sz/2}px;top:${cy-sz/2}px;
      background:radial-gradient(circle,rgba(150,50,255,.25) 0%,transparent 65%);
      animation:vfxDistort .7s ease-out forwards;`;
    env2.appendChild(d); setTimeout(()=>d.remove(),800);
  };

  // ═══════════════════════════════════════════════
  // PER-CHARACTER EFFECTS
  // ═══════════════════════════════════════════════

  // ── KAIDEN · Fire ──
  if(name==='Kaiden'){
    // Kaiden uses kaidenVFX for animated projectiles with onImpact timing
    // This branch is kept as fallback only; real calls go via kaidenVFX()
    if(skill==='basic'){
      contact('#ff6600'); aura('#ff4400');
      vign('rgba(200,80,0,.18)', 350); embers('#ff8800', 5);
      if(pos) emitParticles(pos.x,pos.y,16,'#ff8833',{speed:5,size:5,glow:true,life:35});
    } else if(skill==='skill'){
      contact('#ff3300'); aura('#ff2200');
      spawnSlash(targetEl,'#ff9944',2); embers('#ff6600', 10);
      vign('rgba(220,60,0,.25)', 400);
      if(pos) emitParticles(pos.x,pos.y,28,'#ff5500',{speed:6,size:6,glow:true,life:45});
    } else {
      contact('#ffffff'); aura('#ff4400'); pillar('#ff3300');
      spawnExplode(targetEl,'#ff6600');
      spawnRing(targetEl,'#ff8800',0); spawnRing(targetEl,'#ff4400',100);
      embers('#ffaa00', 18); flash('rgba(255,100,0,.55)', 180, 0.55); shake(5);
      if(pos){
        emitParticles(pos.x,pos.y,50,'#ff5500',{speed:8,size:7,glow:true,life:55});
        emitParticles(pos.x,pos.y,20,'#ffcc44',{speed:4,size:4,gravity:-0.04,life:65});
      }
    }
  }

  // ── VOLT · Lightning ──
  else if(name==='Volt'){
    if(skill==='basic'){
      contact('#cc44ff');
      spawnArc(targetEl,'#cc44ff');
      vign('rgba(160,0,255,.15)', 280);
      if(pos) emitParticles(pos.x,pos.y,14,'#cc44ff',{speed:6,size:4,glow:true,life:30});
    } else if(skill==='skill'){
      contact('#dd66ff');
      aura('#9922cc');
      spawnArc(targetEl,'#dd44ff');
      spawnArc(targetEl,'#ffffff');
      flash('rgba(180,60,255,.3)', 120);
      if(pos) emitParticles(pos.x,pos.y,25,'#dd44ff',{speed:7,size:5,glow:true,life:40});
    } else {
      contact('#ffffff');
      aura('#cc44ff');
      spawnArc(targetEl,'#ffffff');
      spawnArc(targetEl,'#cc44ff');
      spawnRing(targetEl,'#cc44ff',0);
      spawnRing(targetEl,'#ffffff',120);
      spawnExplode(targetEl,'#dd66ff');
      flash('rgba(200,100,255,.65)', 200, 0.65);
      shake(6);
      // 3 staggered flicker flashes
      setTimeout(()=>flash('rgba(255,255,255,.4)',80),100);
      setTimeout(()=>flash('rgba(200,100,255,.3)',80),200);
      if(pos){
        emitParticles(pos.x,pos.y,55,'#cc44ff',{speed:9,size:6,glow:true,life:50});
        emitParticles(pos.x,pos.y,15,'#ffffff',{speed:5,size:3,life:60});
      }
    }
  }

  // ── RAIDEN · Lightning ──
  else if(name==='Raiden'){
    if(skill==='basic'){
      contact('#aa22dd');
      spawnArc(targetEl,'#cc44ff');
      vign('rgba(120,0,200,.18)', 300);
      if(pos) emitParticles(pos.x,pos.y,12,'#aa22dd',{speed:5,size:4,glow:true,life:30});
    } else if(skill==='skill'){
      contact('#cc44ff');
      aura('#8800cc');
      spawnArc(targetEl,'#cc44ff');
      spawnRing(targetEl,'#cc44ff',0);
      flash('rgba(140,0,220,.4)', 140);
      shake(3);
      if(pos) emitParticles(pos.x,pos.y,30,'#cc44ff',{speed:7,size:5,glow:true,life:40});
    } else {
      contact('#ffffff');
      aura('#cc44ff');
      spawnArc(targetEl,'#ffffff');
      spawnExplode(targetEl,'#aa22dd');
      spawnRing(targetEl,'#cc44ff',0); spawnRing(targetEl,'#ffffff',100);
      flash('rgba(200,100,255,.7)', 200, 0.7); shake(6);
      if(pos) emitParticles(pos.x,pos.y,50,'#cc44ff',{speed:9,size:7,glow:true,life:55});
    }
  }

  // ── LYRA · Ice ──
  else if(name==='Lyra'){
    if(skill==='basic'){
      contact('#88ccff'); spawnFrost(targetEl); crystals('#88ccff', 4);
      vign('rgba(60,120,220,.18)', 350);
      if(pos) emitParticles(pos.x,pos.y,14,'#88ccff',{speed:4,size:4,gravity:-0.02,life:40});
    } else if(skill==='skill'){
      contact('#aaddff'); aura('#4488ff'); spawnFrost(targetEl); crystals('#aaddff', 7);
      spawnRing(targetEl,'#88ccff',0); vign('rgba(68,136,255,.25)', 400);
      if(pos) emitParticles(pos.x,pos.y,26,'#88ccff',{speed:5,size:5,gravity:-0.02,life:48});
    } else {
      contact('#ffffff'); aura('#4488ff'); pillar('#88ccff'); spawnFrost(targetEl);
      crystals('#88ccff', 12); spawnRing(targetEl,'#aaddff',0); spawnRing(targetEl,'#ffffff',130);
      spawnExplode(targetEl,'#88ccff'); flash('rgba(136,204,255,.65)', 200, 0.65); shake(4);
      if(pos){ emitParticles(pos.x,pos.y,50,'#88ccff',{speed:7,size:6,gravity:-0.03,glow:true,life:60}); emitParticles(pos.x,pos.y,15,'#ffffff',{speed:3,size:3,gravity:-0.05,life:70}); }
    }
  }

  // ── ARIANA · Quantum ──
  else if(name==='Ariana'){
    if(skill==='basic'){
      contact('#aa66ff'); spawnVoid(targetEl); vign('rgba(100,40,200,.18)', 300);
      if(pos) emitParticles(pos.x,pos.y,12,'#aa66ff',{speed:4,size:4,glow:true,life:35});
    } else if(skill==='skill'){
      contact('#cc88ff'); voidFx(); spawnRing(targetEl,'#aa66ff',0);
      vign('rgba(120,60,220,.2)', 350);
      if(pos) emitParticles(pos.x,pos.y,20,'#cc88ff',{speed:5,size:5,glow:true,life:45});
    } else {
      contact('#ffffff'); aura('#8833ff'); voidFx(); spawnVoid(targetEl);
      spawnRing(targetEl,'#cc88ff',0); spawnRing(targetEl,'#7722ff',150);
      spawnExplode(targetEl,'#9944ff'); flash('rgba(100,20,200,.6)', 200, 0.6); shake(3);
      if(pos) emitParticles(pos.x,pos.y,45,'#8833ff',{speed:7,size:6,glow:true,life:55});
    }
  }

  // ── SERAPHINA · Quantum ──
  else if(name==='Seraphina'){
    if(skill==='basic'){
      seraphinavFX('basic', null, targetEl, null);
    } else if(skill==='skill'){
      seraphinavFX('skill', null, targetEl, null);
    } else {
      seraphinavFX('ult', null, targetEl, null);
    }
  }

  // ── GIDEON · Imaginary ──
  else if(name==='Gideon'){
    if(skill==='basic'){
      gideonVFX('basic', null, targetEl, null);
    } else if(skill==='skill'){
      gideonVFX('skill', null, targetEl, null);
    } else {
      gideonVFX('ult', null, targetEl, null);
    }
  }

  // ── ELIAS · Imaginary ──
  else if(name==='Elias'){
    if(skill==='basic'){
      contact('#ffdd88');
      imagShards('#ffcc44', 3);
      vign('rgba(160,120,0,.15)', 280);
      if(pos) emitParticles(pos.x,pos.y,10,'#ffdd88',{speed:4,size:4,glow:true,life:32});
    } else if(skill==='skill'){
      contact('#ffeebb');
      aura('#cc9900');
      imagShards('#ffd700', 6);
      spawnRing(targetEl,'#ffd700',0);
      vign('rgba(180,140,0,.2)', 350);
      if(pos) emitParticles(pos.x,pos.y,20,'#ffcc44',{speed:5,size:5,glow:true,life:45});
    } else {
      contact('#ffffff');
      aura('#ffd700');
      imagShards('#ffffff', 8); imagShards('#ffd700', 5);
      spawnRing(targetEl,'#ffd700',0); spawnRing(targetEl,'#fffacc',130);
      spawnExplode(targetEl,'#ffcc44');
      flash('rgba(200,140,0,.5)', 180, 0.5); shake(3);
      if(pos) emitParticles(pos.x,pos.y,38,'#ffd700',{speed:6,size:6,glow:true,life:52});
    }
  }

  // ── ZEPHYR · Wind ──
  else if(name==='Zephyr'){
    if(skill==='basic'){
      contact('#88ff44'); spawnWind(targetEl); windblades('#88ff44', 2);
      vign('rgba(60,180,20,.15)', 300);
      if(pos) emitParticles(pos.x,pos.y,13,'#88ff44',{speed:5,size:4,life:35});
    } else if(skill==='skill'){
      contact('#aaff66'); aura('#55aa22'); spawnWind(targetEl); windblades('#88ff44', 3);
      spawnRing(targetEl,'#88ff44',0); vign('rgba(80,200,30,.22)', 380);
      if(pos) emitParticles(pos.x,pos.y,22,'#88ff44',{speed:6,size:5,glow:true,life:44});
    } else {
      contact('#ffffff'); aura('#66ff22'); spawnWind(targetEl); windblades('#66ff22', 5);
      spawnRing(targetEl,'#88ff44',0); spawnRing(targetEl,'#ccff88',130);
      spawnExplode(targetEl,'#88ff44'); flash('rgba(60,200,0,.4)', 180, 0.4); shake(4);
      if(pos) emitParticles(pos.x,pos.y,42,'#66ff22',{speed:8,size:5,glow:true,life:52});
    }
  }

  // ── MALICE · Wind ──
  else if(name==='Malice'){
    if(skill==='basic'){
      contact('#88ff44');
      windblades('#88ff44', 2);
      vign('rgba(40,160,10,.15)', 280);
      if(pos) emitParticles(pos.x,pos.y,12,'#88ff44',{speed:6,size:4,life:33});
    } else if(skill==='skill'){
      contact('#aaff66');
      aura('#33aa00');
      windblades('#88ff44', 4);
      spawnRing(targetEl,'#88ff44',0);
      flash('rgba(60,200,0,.3)', 120); shake(3);
      if(pos) emitParticles(pos.x,pos.y,28,'#88ff44',{speed:7,size:5,glow:true,life:42});
    } else {
      contact('#aaffaa');
      aura('#22aa00');
      windblades('#66ff22', 6);
      spawnRing(targetEl,'#88ff44',0); spawnRing(targetEl,'#004400',150);
      spawnExplode(targetEl,'#44aa00');
      flash('rgba(40,180,0,.45)', 180, 0.45); shake(5);
      if(pos) emitParticles(pos.x,pos.y,45,'#66ff22',{speed:9,size:5,glow:true,life:55});
    }
  }

  // ── EMBER · Fire ──
  else if(name==='Ember'){
    if(skill==='basic'){
      contact('#ff4400');
      embers('#ff8800', 5);
      vign('rgba(180,30,0,.2)', 320);
      if(pos) emitParticles(pos.x,pos.y,14,'#ff4400',{speed:5,size:5,glow:true,life:34});
    } else if(skill==='skill'){
      contact('#ff6600');
      aura('#cc2200');
      embers('#ff6600', 12);
      spawnRing(targetEl,'#ff6600',0);
      vign('rgba(200,50,0,.3)', 380);
      if(pos) emitParticles(pos.x,pos.y,28,'#ff6600',{speed:6,size:6,glow:true,life:44});
    } else {
      contact('#ffffff');
      aura('#ff3300');
      pillar('#ff4400');
      embers('#ffaa00', 20);
      spawnExplode(targetEl,'#ff5500');
      spawnRing(targetEl,'#ff8800',0); spawnRing(targetEl,'#ffffff',120);
      flash('rgba(200,60,0,.6)', 200, 0.6); shake(5);
      if(pos){
        emitParticles(pos.x,pos.y,50,'#ff5500',{speed:8,size:7,glow:true,life:58});
        emitParticles(pos.x,pos.y,16,'#ffcc44',{speed:4,size:3,gravity:-0.04,life:68});
      }
    }
  }

  // ── KAEL · Physical ──
  else if(name==='Kael'){
    if(skill==='basic'){
      contact('#ffaa44');
      spawnSlash(targetEl,'#ffaa44',2);
      vign('rgba(180,80,0,.18)', 300);
      if(pos) emitParticles(pos.x,pos.y,12,'#ffaa44',{speed:5,size:4,life:33});
    } else if(skill==='skill'){
      contact('#ffcc66');
      aura('#cc7700');
      spawnSlash(targetEl,'#ffcc66',3);
      spawnRing(targetEl,'#ffaa44',0);
      flash('rgba(180,80,0,.3)', 130); shake(3);
      if(pos) emitParticles(pos.x,pos.y,22,'#ffaa44',{speed:6,size:5,glow:true,life:40});
    } else {
      contact('#ffffff');
      aura('#ff8800');
      spawnSlash(targetEl,'#ffcc44',3);
      spawnExplode(targetEl,'#ffaa44');
      spawnRing(targetEl,'#ffcc44',0); spawnRing(targetEl,'#ffffff',120);
      flash('rgba(200,80,0,.5)', 180, 0.5); shake(4);
      if(pos) emitParticles(pos.x,pos.y,38,'#ffaa44',{speed:7,size:6,glow:true,life:50});
    }
  }

  // ── FROSTBITE · Ice ──
  else if(name==='Frostbite'){
    if(skill==='basic'){
      contact('#66aaff');
      spawnFrost(targetEl);
      crystals('#66aaff', 3);
      vign('rgba(40,80,200,.18)', 300);
      if(pos) emitParticles(pos.x,pos.y,12,'#66aaff',{speed:4,size:4,gravity:-0.02,life:36});
    } else if(skill==='skill'){
      contact('#88bbff');
      aura('#3366cc');
      spawnFrost(targetEl);
      crystals('#88ccff', 6);
      spawnRing(targetEl,'#66aaff',0);
      flash('rgba(60,100,220,.3)', 140); shake(3);
      if(pos) emitParticles(pos.x,pos.y,24,'#66aaff',{speed:5,size:5,gravity:-0.02,life:45});
    } else {
      contact('#ffffff');
      aura('#3366ff');
      pillar('#66aaff');
      spawnFrost(targetEl);
      crystals('#aaddff', 12);
      spawnRing(targetEl,'#88ccff',0); spawnRing(targetEl,'#ffffff',130);
      spawnExplode(targetEl,'#66aaff');
      flash('rgba(68,136,255,.6)', 200, 0.6); shake(5);
      if(pos) emitParticles(pos.x,pos.y,48,'#66aaff',{speed:7,size:6,gravity:-0.03,glow:true,life:58});
    }
  }

  // ── DEFAULT fallback ──
  else {
    contact('#aaaaff');
    aura('#8888cc');
    vign('rgba(100,100,200,.2)', 350);
    if(pos) emitParticles(pos.x,pos.y,16,'#aaaaff',{speed:5,size:5,glow:true,life:40});
  }
}

// ═══════════════════════════════════════════════════════════
// KAIDEN ANIMATED PROJECTILE VFX
// casterEl — ally card element (source), targetEl — enemy element (destination)
// onImpact — called at the moment projectile hits (apply damage here)
// returns ms delay until impact (so caller can chain follow-up hits)
// ═══════════════════════════════════════════════════════════
// Helper: add a VFX child positioned over targetEl but in btl-env (escapes stacking context)
function envAppend(env, targetEl, el, dur){
  if(!env||!targetEl){ if(dur) setTimeout(()=>el.remove(),dur); return; }
  const er=env.getBoundingClientRect(), tr=targetEl.getBoundingClientRect();
  const cx=tr.left-er.left+tr.width*.5, cy=tr.top-er.top+tr.height*.45;
  const w=parseFloat(el.style.width)||Math.max(tr.width,tr.height)*2;
  el.style.position='absolute';
  el.style.left=(cx-w/2)+'px';
  el.style.top=(cy-w/2)+'px';
  el.style.zIndex='80';
  env.appendChild(el);
  if(dur) setTimeout(()=>el.remove(),dur);
}

function kaidenVFX(skill, casterEl, targetEl, onImpact){
  if(!targetEl){ if(onImpact) onImpact(); return 0; }
  const env = document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return 0; }

  function center(el){
    if(!el) return null;
    const er=env.getBoundingClientRect(), r=el.getBoundingClientRect();
    if(!er.width) return null;
    return {x:r.left-er.left+r.width*.5, y:r.top-er.top+r.height*.4};
  }
  const dst = center(targetEl);
  const src = casterEl ? center(casterEl) : {x:dst.x-290, y:dst.y+55};

  // ── shared helpers ──
  function fireBurst(x, y, n=14, col='#ff5500'){
    for(let i=0;i<n;i++){
      const p=document.createElement('div');
      const ang=(i/n)*Math.PI*2+(Math.random()-.5)*.35;
      const spd=36+Math.random()*55;
      p.style.cssText=`position:absolute;width:${4+Math.random()*4}px;height:${4+Math.random()*4}px;
        border-radius:50%;background:${col};pointer-events:none;z-index:62;
        left:${x}px;top:${y}px;`;
      env.appendChild(p);
      requestAnimationFrame(()=>{
        p.style.transition='transform .42s ease-out,opacity .35s ease-in .06s';
        p.style.transform=`translate(${Math.cos(ang)*spd}px,${Math.sin(ang)*spd}px) scale(0)`;
        p.style.opacity='0';
      });
      setTimeout(()=>p.remove(),500);
    }
  }
  function groundScorch(x, y, w=70){
    const s=document.createElement('div');
    s.style.cssText=`position:absolute;left:${x-w/2}px;top:${y+14}px;
      width:${w}px;height:12px;border-radius:50%;
      background:radial-gradient(ellipse,#ff220044 0%,transparent 75%);
      pointer-events:none;z-index:55;opacity:0;`;
    env.appendChild(s);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      s.style.transition='opacity .12s';s.style.opacity='1';
    }));
    setTimeout(()=>{s.style.transition='opacity .6s';s.style.opacity='0';},500);
    setTimeout(()=>s.remove(),1150);
  }
  function expandRing(x, y, col, delay=0, startSz=30){
    setTimeout(()=>{
      const r=document.createElement('div');
      r.style.cssText=`position:absolute;
        left:${x-startSz/2}px;top:${y-startSz/2}px;
        width:${startSz}px;height:${startSz}px;border-radius:50%;
        border:2px solid ${col};pointer-events:none;z-index:63;opacity:0.85;`;
      env.appendChild(r);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        r.style.transition='transform .4s ease-out,opacity .4s ease-out';
        r.style.transform='scale(4.5)';r.style.opacity='0';
      }));
      setTimeout(()=>r.remove(),460);
    },delay);
  }
  function casterKick(){
    if(!casterEl) return;
    casterEl.style.transition='transform .12s ease-out';
    casterEl.style.transform='scale(1.08) translateX(6px)';
    setTimeout(()=>{
      casterEl.style.transition='transform .22s cubic-bezier(.3,1.4,.5,1)';
      casterEl.style.transform='';
    },120);
  }

  // ══════════════════════════════════════════
  // BASIC — Огненный кулак (сжатый шар)
  // Замах кастера → сжатый шар с орбитальными осколками → взрыв
  // ══════════════════════════════════════════
  if(skill==='basic'){
    const IMPACT_MS = 420;
    casterKick();

    // Core fireball
    const ball=document.createElement('div');
    ball.style.cssText=`position:absolute;width:20px;height:20px;border-radius:50%;
      background:radial-gradient(circle,#ffe566 0%,#ff5500 50%,#cc220000 100%);
      pointer-events:none;z-index:65;opacity:0;
      left:${src.x-10}px;top:${src.y-10}px;`;
    env.appendChild(ball);

    // Two orbiting ember shards around the ball during flight
    const shards=[];
    for(let s=0;s<2;s++){
      const sh=document.createElement('div');
      sh.style.cssText=`position:absolute;width:5px;height:9px;border-radius:2px;
        background:linear-gradient(180deg,#ffcc44,#ff4400);
        pointer-events:none;z-index:64;opacity:0;`;
      env.appendChild(sh);
      shards.push(sh);
    }

    // Flight
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      ball.style.transition=`left ${IMPACT_MS}ms cubic-bezier(.25,0,.55,1),
        top ${IMPACT_MS}ms cubic-bezier(.25,0,.55,1),opacity 60ms`;
      ball.style.opacity='1';
      ball.style.left=(dst.x-10)+'px';
      ball.style.top=(dst.y-10)+'px';
    }));

    // Orbit shards animation loop
    let orbitAngle=0;
    const orbitStart=Date.now();
    const orbitRAF=()=>{
      if(!document.body.contains(ball)){ shards.forEach(s=>s.remove()); return; }
      const t=(Date.now()-orbitStart)/1000;
      const br=ball.getBoundingClientRect(), er=env.getBoundingClientRect();
      const bx=br.left-er.left+br.width/2, by=br.top-er.top+br.height/2;
      shards.forEach((sh,i)=>{
        const ang=t*6+i*Math.PI;
        const rx=10, ry=7;
        sh.style.left=(bx+Math.cos(ang)*rx-2.5)+'px';
        sh.style.top=(by+Math.sin(ang)*ry-4.5)+'px';
        sh.style.transform=`rotate(${ang*57.3+90}deg)`;
        sh.style.opacity='0.8';
      });
      requestAnimationFrame(orbitRAF);
    };
    requestAnimationFrame(orbitRAF);

    setTimeout(()=>{
      ball.remove(); shards.forEach(s=>{s.style.opacity='0';setTimeout(()=>s.remove(),100);});
      if(onImpact) onImpact();
      fireBurst(dst.x,dst.y,14,'#ff6600');
      fireBurst(dst.x,dst.y,8,'#ffcc44');
      expandRing(dst.x,dst.y,'#ff8800',0);
      groundScorch(dst.x,dst.y,65);
      emitParticles(dst.x,dst.y,16,'#ff7722',{speed:5,size:4,life:36});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#ff6600dd 0%,#ff330033 60%,transparent 100%)'}}),340);
    },IMPACT_MS);
    return IMPACT_MS;

  // ══════════════════════════════════════════
  // ENHANCED BASIC — Детонация двойным шаром
  // Два шара расходятся по дугам и сходятся → двойной взрыв
  // ══════════════════════════════════════════
  } else if(skill==='enhanced'){
    const IMPACT_MS = 460;
    casterKick();

    // Brief white flash on caster — Hellfire aura burst
    if(casterEl){
      const aura=document.createElement('div');
      aura.style.cssText=`position:absolute;inset:-12px;border-radius:inherit;
        background:radial-gradient(circle,#ff440044 0%,transparent 65%);
        pointer-events:none;z-index:60;opacity:0;transition:opacity .1s;`;
      casterEl.appendChild(aura);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{aura.style.opacity='1';}));
      setTimeout(()=>{aura.style.opacity='0';},200);
      setTimeout(()=>aura.remove(),350);
    }

    // Two balls, offset arcs
    [-14, 14].forEach((yOff,i)=>{
      const ball=document.createElement('div');
      const col = i===0 ? '#ff5500' : '#ffcc44';
      ball.style.cssText=`position:absolute;width:16px;height:16px;border-radius:50%;
        background:radial-gradient(circle,${i===0?'#ffe566,#ff5500':'#ffffff,#ff8800'} 0%,transparent 100%);
        pointer-events:none;z-index:65;opacity:0;
        left:${src.x-8}px;top:${src.y+yOff-8}px;`;
      env.appendChild(ball);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        ball.style.transition=`left ${IMPACT_MS}ms cubic-bezier(.2,0,.6,1),
          top ${IMPACT_MS}ms cubic-bezier(.2,${i===0?0.4:-0.4},1,1),
          opacity 60ms`;
        ball.style.opacity='0.9';
        ball.style.left=(dst.x-8)+'px';
        ball.style.top=(dst.y-8)+'px';
      }));
      // Trailing fire line
      const trail=document.createElement('div');
      trail.style.cssText=`position:absolute;height:2px;border-radius:1px;
        background:linear-gradient(90deg,${col}00,${col},${col}44);
        pointer-events:none;z-index:63;opacity:0;
        left:${src.x}px;top:${src.y+yOff-1}px;width:0px;`;
      env.appendChild(trail);
      const trailTimer=setInterval(()=>{
        if(!document.body.contains(ball)){clearInterval(trailTimer);trail.remove();return;}
        const br=ball.getBoundingClientRect(),er=env.getBoundingClientRect();
        const bx=br.left-er.left, by=br.top-er.top+br.height/2;
        const len=Math.hypot(bx-src.x, by-(src.y+yOff));
        const ang=Math.atan2(by-(src.y+yOff),bx-src.x);
        trail.style.width=len+'px';
        trail.style.transform=`rotate(${ang}rad)`;
        trail.style.opacity='0.5';
      },20);
      setTimeout(()=>{
        ball.remove();
        clearInterval(trailTimer);
        trail.style.transition='opacity .2s';trail.style.opacity='0';
        setTimeout(()=>trail.remove(),220);
      },IMPACT_MS);
    });

    setTimeout(()=>{
      if(onImpact) onImpact();
      // Double burst — bigger explosion
      fireBurst(dst.x,dst.y,20,'#ff5500');
      fireBurst(dst.x,dst.y,12,'#ffcc44');
      fireBurst(dst.x,dst.y,8,'#ffffff');
      expandRing(dst.x,dst.y,'#ff8800',0,20);
      expandRing(dst.x,dst.y,'#ffcc44',90,40);
      groundScorch(dst.x,dst.y,100);
      screenShake(3);
      emitParticles(dst.x,dst.y,26,'#ff6622',{speed:7,size:5,life:45});
      emitParticles(dst.x,dst.y,10,'#ffcc44',{speed:3,size:3,gravity:-0.03,life:52});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#ffffffcc 0%,#ff550044 55%,transparent 100%)'}}),380);
    },IMPACT_MS);
    return IMPACT_MS;

  // ══════════════════════════════════════════
  // SKILL — Огненный вихрь-конус
  // Спираль колец у кастера → сжимается → конус пламени к цели
  // ══════════════════════════════════════════
  } else if(skill==='skill'){
    const SPIN_MS   = 260;  // спираль нарастает
    const CONE_MS   = 200;  // конус летит
    const IMPACT_MS = SPIN_MS + CONE_MS;

    // L1: спираль — 4 кольца разного размера вокруг кастера
    for(let r=0;r<4;r++){
      setTimeout(()=>{
        const ring=document.createElement('div');
        const sz=12+r*10;
        ring.style.cssText=`position:absolute;
          left:${src.x-sz/2}px;top:${src.y-sz/2}px;
          width:${sz}px;height:${sz}px;border-radius:50%;
          border:2px solid ${r<2?'#ff6600':'#ffaa00'};
          pointer-events:none;z-index:63;opacity:0;`;
        env.appendChild(ring);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          ring.style.transition=`opacity .1s, transform ${SPIN_MS*.7}ms ease-out`;
          ring.style.opacity='0.85';
          ring.style.transform=`rotate(${r%2===0?-240:240}deg) scale(1.5)`;
        }));
        setTimeout(()=>{ring.style.transition='opacity .15s';ring.style.opacity='0';},SPIN_MS-50);
        setTimeout(()=>ring.remove(),SPIN_MS+80);
      },r*40);
    }

    // L2: конус пламени — широкий треугольный градиент летит к цели
    setTimeout(()=>{
      const ang=Math.atan2(dst.y-src.y,dst.x-src.x);
      const len=Math.hypot(dst.x-src.x,dst.y-src.y);
      const cone=document.createElement('div');
      cone.style.cssText=`position:absolute;
        width:0px;height:40px;
        background:linear-gradient(90deg,#ff660099,#ff330066,transparent);
        clip-path:polygon(0 50%,100% 0%,100% 100%);
        pointer-events:none;z-index:64;opacity:0;
        left:${src.x}px;top:${src.y-20}px;
        transform-origin:0 50%;
        transform:rotate(${ang}rad) scaleX(0);`;
      env.appendChild(cone);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        cone.style.transition=`width ${CONE_MS}ms ease-out,opacity 60ms,scaleX ${CONE_MS}ms`;
        cone.style.opacity='0.85';
        cone.style.transform=`rotate(${ang}rad) scaleX(1)`;
        cone.style.width=len+'px';
      }));
      setTimeout(()=>{cone.style.transition='opacity .2s';cone.style.opacity='0';},CONE_MS+20);
      setTimeout(()=>cone.remove(),CONE_MS+250);
    },SPIN_MS);

    // L3: IMPACT
    setTimeout(()=>{
      if(onImpact) onImpact();
      fireBurst(dst.x,dst.y,18,'#ff5500');
      fireBurst(dst.x,dst.y,10,'#ffaa00');
      expandRing(dst.x,dst.y,'#ff6600',0);
      expandRing(dst.x,dst.y,'#ff3300',100);
      groundScorch(dst.x,dst.y,80);
      screenShake(4);
      emitParticles(dst.x,dst.y,24,'#ff6622',{speed:6,size:5,life:44});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#ff4400dd 0%,#ff220033 55%,transparent 100%)'}}),360);
      const au=document.createElement('div');au.className='vfx-elem-aura';
      au.style.background='radial-gradient(circle,#ff440077 0%,#ff220011 60%,transparent 100%)';
      envAppend(env,targetEl,au,640);
    },IMPACT_MS);
    return IMPACT_MS;

  // ══════════════════════════════════════════
  // ULT — Огненный метеор
  // Три огненных кольца расходятся по земле → метеор падает с неба → апокалипсис
  // ══════════════════════════════════════════
  } else {
    const WAVE_MS   = 420;  // волны по земле
    const METEOR_MS = 280;  // метеор летит
    const IMPACT_MS = WAVE_MS + METEOR_MS;

    // L1: три кольца-волны расходятся по полу от кастера
    for(let w=0;w<3;w++){
      setTimeout(()=>{
        const ring=document.createElement('div');
        const rsz=20;
        ring.style.cssText=`position:absolute;
          left:${src.x-rsz/2}px;top:${src.y+20-rsz/2}px;
          width:${rsz}px;height:${rsz/3}px;border-radius:50%;
          border:2px solid ${w===0?'#ff8800':w===1?'#ff5500':'#ff2200'};
          pointer-events:none;z-index:58;opacity:0.9;`;
        env.appendChild(ring);
        const scaleX=4+w*2, scaleY=1.2;
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          ring.style.transition=`transform ${WAVE_MS*.7}ms ease-out,opacity ${WAVE_MS*.7}ms ease-out`;
          ring.style.transform=`scaleX(${scaleX}) scaleY(${scaleY})`;
          ring.style.opacity='0';
        }));
        setTimeout(()=>ring.remove(),WAVE_MS+100);
      },w*90);
    }

    // L2: body ignition on caster
    if(casterEl){
      const ign=document.createElement('div');
      ign.style.cssText=`position:absolute;inset:-10px;border-radius:inherit;
        background:radial-gradient(circle,#ff440033 0%,transparent 65%);
        pointer-events:none;z-index:60;opacity:0;transition:opacity .18s;`;
      casterEl.appendChild(ign);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{ign.style.opacity='1';}));
      setTimeout(()=>{ign.style.opacity='0';},WAVE_MS+100);
      setTimeout(()=>ign.remove(),WAVE_MS+350);
    }

    // L3: метеор появляется высоко над целью и падает
    setTimeout(()=>{
      const meteor=document.createElement('div');
      const mStartY = dst.y - 200;
      meteor.style.cssText=`position:absolute;width:28px;height:28px;border-radius:50%;
        background:radial-gradient(circle,#ffffff 0%,#ffcc44 30%,#ff5500 65%,#ff220000 100%);
        pointer-events:none;z-index:66;opacity:0;
        left:${dst.x+30-14}px;top:${mStartY}px;`;
      env.appendChild(meteor);

      // Meteor trail (vertical streak)
      const streak=document.createElement('div');
      streak.style.cssText=`position:absolute;width:6px;height:0px;border-radius:3px;
        background:linear-gradient(180deg,transparent,#ff6600,#ffcc4488);
        pointer-events:none;z-index:65;opacity:0;
        left:${dst.x+30-3}px;top:${mStartY}px;`;
      env.appendChild(streak);

      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        meteor.style.transition=`left ${METEOR_MS}ms cubic-bezier(.3,0,.8,1),
          top ${METEOR_MS}ms cubic-bezier(.1,0,.3,1),opacity 80ms`;
        meteor.style.opacity='1';
        meteor.style.left=(dst.x-14)+'px';
        meteor.style.top=(dst.y-14)+'px';
        streak.style.transition=`height ${METEOR_MS}ms ease-out,opacity 80ms,top ${METEOR_MS}ms cubic-bezier(.1,0,.3,1)`;
        streak.style.opacity='0.7';
        streak.style.height=(dst.y-mStartY)+'px';
      }));
      setTimeout(()=>{
        meteor.remove();streak.remove();
      },METEOR_MS);
    },WAVE_MS);

    // L4: IMPACT
    setTimeout(()=>{
      if(onImpact) onImpact();
      fireBurst(dst.x,dst.y,22,'#ff5500');
      fireBurst(dst.x,dst.y,14,'#ffcc44');
      fireBurst(dst.x,dst.y,8,'#ffffff');
      expandRing(dst.x,dst.y,'#ff8800',0,20);
      expandRing(dst.x,dst.y,'#ff5500',110,30);
      expandRing(dst.x,dst.y,'#ffcc44',220,40);
      groundScorch(dst.x,dst.y,120);
      screenShake(6);
      emitParticles(dst.x,dst.y,50,'#ff5500',{speed:9,size:6,life:55});
      emitParticles(dst.x,dst.y,20,'#ffcc44',{speed:4,size:3,gravity:-0.04,life:65});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#ffffffee 0%,#ff440055 55%,transparent 100%)'}}),400);
    },IMPACT_MS);
    return IMPACT_MS;
  }
}

function lyraVFX(skill, casterEl, targetEl, onImpact){
  if(!targetEl){ if(onImpact) onImpact(); return 0; }
  const env = document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return 0; }
  function center(el){
    if(!el) return null;
    const er=env.getBoundingClientRect(), r=el.getBoundingClientRect();
    if(!er.width) return null;
    return {x:r.left-er.left+r.width*.5, y:r.top-er.top+r.height*.4};
  }
  const dst = center(targetEl);
  const src = casterEl ? center(casterEl) : {x:dst.x-270, y:dst.y+50};

  function iceShard(x, y, n=8){
    for(let i=0;i<n;i++){
      const sh=document.createElement('div');
      const ang=(i/n)*Math.PI*2+(Math.random()-.5)*.4, spd=24+Math.random()*36;
      sh.style.cssText=`position:absolute;width:${2+Math.random()*3}px;height:${6+Math.random()*10}px;
        border-radius:1px;background:linear-gradient(180deg,#eef6ff,#88ccff,#4488ff88);
        pointer-events:none;z-index:62;left:${x}px;top:${y}px;`;
      env.appendChild(sh);
      requestAnimationFrame(()=>{
        sh.style.transition='transform .4s ease-out,opacity .35s ease-in .06s';
        sh.style.transform=`translate(${Math.cos(ang)*spd}px,${Math.sin(ang)*spd}px) rotate(${Math.random()*300}deg) scale(0)`;
        sh.style.opacity='0';
      });
      setTimeout(()=>sh.remove(),460);
    }
  }
  function frostGround(x, y, w=60){
    const g=document.createElement('div');
    g.style.cssText=`position:absolute;left:${x-w/2}px;top:${y+12}px;
      width:${w}px;height:8px;border-radius:50%;
      background:radial-gradient(ellipse,#88ccff33 0%,transparent 75%);
      pointer-events:none;z-index:55;opacity:0;`;
    env.appendChild(g);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{g.style.transition='opacity .15s';g.style.opacity='1';}));
    setTimeout(()=>{g.style.transition='opacity .7s';g.style.opacity='0';},450);
    setTimeout(()=>g.remove(),1200);
  }
  function iceRipple(x, y, delay){
    setTimeout(()=>{
      const r=document.createElement('div');
      r.style.cssText=`position:absolute;left:${x-18}px;top:${y-18}px;
        width:36px;height:36px;border-radius:50%;
        border:1.5px solid #88ccff77;pointer-events:none;z-index:61;opacity:0.7;`;
      env.appendChild(r);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        r.style.transition='transform .38s ease-out,opacity .38s ease-out';
        r.style.transform='scale(3.5)';r.style.opacity='0';
      }));
      setTimeout(()=>r.remove(),420);
    },delay);
  }

  if(skill==='basic'){
    const IMPACT_MS=400;
    for(let ni=0;ni<3;ni++){
      const arcY=(ni-1)*20, delay=ni*55;
      setTimeout(()=>{
        const needle=document.createElement('div');
        const ang=Math.atan2(dst.y+arcY*.3-src.y, dst.x-src.x);
        const len=Math.hypot(dst.x-src.x, dst.y+arcY*.3-src.y)*.52;
        needle.style.cssText=`position:absolute;width:${len}px;height:3px;border-radius:0 2px 2px 0;
          background:linear-gradient(90deg,#88ccff00,#aaddff,#eef6ff,#4488ff44);
          pointer-events:none;z-index:65;opacity:0;
          left:${src.x}px;top:${src.y+arcY-1.5}px;
          transform-origin:0 50%;transform:rotate(${ang}rad) scaleX(0);`;
        env.appendChild(needle);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          needle.style.transition=`transform ${IMPACT_MS-delay}ms cubic-bezier(.2,0,.55,1),opacity 50ms`;
          needle.style.opacity='0.85';
          needle.style.transform=`rotate(${ang}rad) scaleX(1)`;
        }));
        setTimeout(()=>{needle.style.transition='opacity .12s';needle.style.opacity='0';},IMPACT_MS-delay);
        setTimeout(()=>needle.remove(),IMPACT_MS-delay+160);
      },delay);
    }
    setTimeout(()=>{
      if(onImpact) onImpact();
      iceShard(dst.x,dst.y,8);
      iceRipple(dst.x,dst.y,0);
      frostGround(dst.x,dst.y,55);
      emitParticles(dst.x,dst.y,12,'#88ccff',{speed:3,size:3,gravity:-0.02,life:38});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#aaddffcc 0%,#4488ff22 60%,transparent 100%)'}}),300);
    },IMPACT_MS+55);
    return IMPACT_MS+55;

  } else if(skill==='skill'){
    const FORM_MS=200, DROP_MS=260, IMPACT_MS=FORM_MS+DROP_MS;
    const shadow=document.createElement('div');
    shadow.style.cssText=`position:absolute;left:${dst.x-16}px;top:${dst.y+14}px;
      width:0px;height:8px;border-radius:50%;
      background:radial-gradient(ellipse,#4488ff44 0%,transparent 75%);
      pointer-events:none;z-index:55;`;
    env.appendChild(shadow);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      shadow.style.transition=`width ${FORM_MS}ms ease-out,left ${FORM_MS}ms ease-out`;
      shadow.style.width='32px'; shadow.style.left=(dst.x-16)+'px';
    }));
    setTimeout(()=>{shadow.style.transition='opacity .4s';shadow.style.opacity='0';},IMPACT_MS+100);
    setTimeout(()=>shadow.remove(),IMPACT_MS+550);
    const icicle=document.createElement('div'), iH=60;
    icicle.style.cssText=`position:absolute;left:${dst.x-10}px;top:${dst.y-iH-80}px;
      width:20px;height:${iH}px;
      background:linear-gradient(180deg,#eef6ff 0%,#aaddff 35%,#4488ff 70%,#aaddff44 100%);
      clip-path:polygon(38% 0%,62% 0%,100% 100%,0% 100%);
      pointer-events:none;z-index:65;opacity:0;`;
    env.appendChild(icicle);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{icicle.style.transition='opacity .14s';icicle.style.opacity='0.9';}));
    setTimeout(()=>{
      icicle.style.transition=`top ${DROP_MS}ms cubic-bezier(.4,0,.8,1),opacity .08s ease-in ${DROP_MS-50}ms`;
      icicle.style.top=(dst.y+14-iH)+'px';
    },FORM_MS);
    setTimeout(()=>{icicle.style.opacity='0';},IMPACT_MS);
    setTimeout(()=>icicle.remove(),IMPACT_MS+120);
    for(let c2=0;c2<4;c2++){
      setTimeout(()=>{
        const chip=document.createElement('div');
        chip.style.cssText=`position:absolute;width:4px;height:7px;border-radius:1px;
          background:#aaddff;pointer-events:none;z-index:64;
          left:${dst.x+(c2-1.5)*8}px;top:${dst.y-iH-60}px;opacity:0;`;
        env.appendChild(chip);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          chip.style.transition=`top ${DROP_MS*.8}ms ease-in,opacity .1s`;
          chip.style.opacity='0.7'; chip.style.top=(dst.y+10)+'px';
        }));
        setTimeout(()=>{chip.style.transition='opacity .15s';chip.style.opacity='0';},IMPACT_MS-40);
        setTimeout(()=>chip.remove(),IMPACT_MS+150);
      },FORM_MS+c2*18);
    }
    setTimeout(()=>{
      if(onImpact) onImpact();
      iceShard(dst.x,dst.y,12);
      iceRipple(dst.x,dst.y,0); iceRipple(dst.x,dst.y,80);
      frostGround(dst.x,dst.y,70);
      screenShake(3);
      emitParticles(dst.x,dst.y,16,'#88ccff',{speed:4,size:3,gravity:-0.02,life:44});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#aaddffbb 0%,#4488ff22 55%,transparent 100%)'}}),340);
    },IMPACT_MS);
    return IMPACT_MS;

  } else {
    const FROST_MS=180, IMPACT_MS=FROST_MS+240;
    const frostWave=document.createElement('div');
    frostWave.style.cssText=`position:absolute;left:${dst.x-6}px;top:${dst.y+18}px;
      width:12px;height:6px;border-radius:50%;
      background:radial-gradient(ellipse,#88ccff44 0%,transparent 70%);
      pointer-events:none;z-index:57;`;
    env.appendChild(frostWave);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      frostWave.style.transition=`width ${FROST_MS}ms ease-out,height ${FROST_MS}ms ease-out,left ${FROST_MS}ms ease-out,top ${FROST_MS}ms ease-out,opacity ${FROST_MS}ms`;
      frostWave.style.width='160px'; frostWave.style.height='20px';
      frostWave.style.left=(dst.x-80)+'px'; frostWave.style.top=(dst.y+12)+'px';
    }));
    setTimeout(()=>{frostWave.style.opacity='0';},FROST_MS);
    setTimeout(()=>frostWave.remove(),FROST_MS+200);
    setTimeout(()=>{
      if(onImpact) onImpact();
      for(let s=0;s<4;s++){
        setTimeout(()=>{
          const spike=document.createElement('div');
          const h=22+Math.random()*18;
          spike.style.cssText=`position:absolute;
            left:${dst.x-5+(s-1.5)*13}px;top:${dst.y+18}px;
            width:10px;height:0px;
            background:linear-gradient(180deg,#eef6ff 0%,#88ccff 45%,#4488ff 100%);
            clip-path:polygon(30% 0%,70% 0%,100% 100%,0% 100%);
            pointer-events:none;z-index:63;`;
          env.appendChild(spike);
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
            spike.style.transition='height .16s ease-out,top .16s ease-out';
            spike.style.height=h+'px'; spike.style.top=(dst.y+18-h)+'px';
          }));
          setTimeout(()=>{spike.style.transition='opacity .22s';spike.style.opacity='0';},280);
          setTimeout(()=>spike.remove(),520);
        },s*40);
      }
      iceShard(dst.x,dst.y,10);
      iceRipple(dst.x,dst.y,0); iceRipple(dst.x,dst.y,110);
      frostGround(dst.x,dst.y,80);
      screenShake(3);
      emitParticles(dst.x,dst.y,18,'#88ccff',{speed:4,size:3,gravity:-0.03,life:50});
      emitParticles(dst.x,dst.y,8,'#eef6ff',{speed:2,size:2,gravity:-0.04,life:58});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#eef6ffbb 0%,#88ccff22 55%,transparent 100%)'}}),360);
    },FROST_MS);
    return IMPACT_MS;
  }
}

// ═══════════════════════════════════════════════════════════
// ALLY SKILL EFFECT OVERLAY
// Shows green crosses (heal) or wind swirls (buff) on ally cards
// Called after skill/ult that affects allies
// type: 'heal' | 'wind_buff' | 'quantum_buff'
// ═══════════════════════════════════════════════════════════
function spawnAllySkillFX(type){
  if(!battleState) return;
  const env = document.getElementById('btl-env');
  if(!env) return;
  battleState.party.forEach((c,i)=>{
    if(!c||!c.isAlive) return;
    const cardEl = document.getElementById('btl-ally-card-'+i);
    if(!cardEl) return;
    const er=env.getBoundingClientRect(), cr=cardEl.getBoundingClientRect();
    const cx=cr.left-er.left+cr.width*.5, cy=cr.top-er.top+cr.height*.4;

    if(type==='heal'){
      // Green cross floats up
      const cross=document.createElement('div');
      cross.style.cssText=`position:absolute;pointer-events:none;z-index:80;
        font-size:18px;color:#44dd77;
        left:${cx-9}px;top:${cy-9}px;opacity:0;`;
      cross.textContent='+';
      env.appendChild(cross);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        cross.style.transition='transform .7s ease-out,opacity .6s ease-out';
        cross.style.transform='translateY(-28px)';
        cross.style.opacity='1';
      }));
      setTimeout(()=>{cross.style.opacity='0';cross.style.transition='opacity .3s';},600);
      setTimeout(()=>cross.remove(),950);
      // Small sparkles around card
      for(let s=0;s<4;s++){
        setTimeout(()=>{
          const sp=document.createElement('div');
          sp.style.cssText=`position:absolute;width:4px;height:4px;border-radius:50%;
            background:#44dd77;pointer-events:none;z-index:79;
            left:${cx+(Math.random()-.5)*cr.width*.8}px;
            top:${cy+(Math.random()-.5)*cr.height*.6}px;opacity:0;`;
          env.appendChild(sp);
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
            sp.style.transition='transform .5s ease-out,opacity .4s';
            sp.style.transform='translateY(-18px) scale(0)';
            sp.style.opacity='0.8';
          }));
          setTimeout(()=>sp.remove(),550);
        },s*60+Math.random()*80);
      }

    } else if(type==='wind_buff'){
      // Wind swirl lines sweep across card
      for(let w=0;w<3;w++){
        setTimeout(()=>{
          const line=document.createElement('div');
          const lw=20+Math.random()*24;
          line.style.cssText=`position:absolute;height:2px;border-radius:1px;
            background:linear-gradient(90deg,transparent,#88ff4499,transparent);
            pointer-events:none;z-index:79;opacity:0;
            left:${cx-cr.width*.4}px;
            top:${cy-8+w*9+(Math.random()-0.5)*4}px;
            width:0px;`;
          env.appendChild(line);
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
            line.style.transition='width .3s ease-out,opacity .15s,left .3s ease-out';
            line.style.opacity='0.75';
            line.style.width=(cr.width*.9)+'px';
          }));
          setTimeout(()=>{
            line.style.transition='opacity .2s,left .2s ease-in';
            line.style.opacity='0';
            line.style.left=(cx+cr.width*.5)+'px';
          },320);
          setTimeout(()=>line.remove(),560);
        },w*70);
      }
      // Wind dot particle floating up
      const wd=document.createElement('div');
      wd.style.cssText=`position:absolute;width:5px;height:5px;border-radius:50%;
        background:#aaff66;pointer-events:none;z-index:79;
        left:${cx+(Math.random()-.5)*20}px;top:${cy+8}px;opacity:0;`;
      env.appendChild(wd);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        wd.style.transition='transform .6s ease-out,opacity .5s';
        wd.style.transform='translateY(-24px) scale(0)';
        wd.style.opacity='0.7';
      }));
      setTimeout(()=>wd.remove(),680);

    } else if(type==='quantum_buff'){
      // Purple shimmer sweep
      const shimmer=document.createElement('div');
      shimmer.style.cssText=`position:absolute;pointer-events:none;z-index:79;
        left:${cr.left-er.left}px;top:${cr.top-er.top}px;
        width:${cr.width}px;height:${cr.height}px;border-radius:8px;
        background:linear-gradient(135deg,#cc88ff11,#9944ff33,transparent);
        opacity:0;`;
      env.appendChild(shimmer);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        shimmer.style.transition='opacity .2s';shimmer.style.opacity='1';
      }));
      setTimeout(()=>{shimmer.style.transition='opacity .4s';shimmer.style.opacity='0';},300);
      setTimeout(()=>shimmer.remove(),750);
      // Floating diamond
      const dia=document.createElement('div');
      dia.style.cssText=`position:absolute;width:8px;height:8px;
        background:#cc88ff;transform:rotate(45deg) scale(0);
        pointer-events:none;z-index:80;
        left:${cx-4}px;top:${cy-4}px;opacity:0;`;
      env.appendChild(dia);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        dia.style.transition='transform .25s cubic-bezier(.2,.9,.3,1),opacity .25s,top .5s ease-out';
        dia.style.transform='rotate(45deg) scale(1)';
        dia.style.opacity='0.85';
        dia.style.top=(cy-28)+'px';
      }));
      setTimeout(()=>{dia.style.transition='opacity .3s';dia.style.opacity='0';},380);
      setTimeout(()=>dia.remove(),720);
    }
  });
}

// ═══════════════════════════════════════════════════════════
// ZEPHYR ANIMATED VFX  (Wind / Harmony)
// basic  — wind blade arc                      ~360ms
// skill  — spiral gust builds → turbine shot  ~500ms
// ult    — pressure ring expands, ally gusts   ~380ms
// ═══════════════════════════════════════════════════════════
function zephyrVFX(skill, casterEl, targetEl, onImpact){
  if(!targetEl && skill!=='ult'){ if(onImpact) onImpact(); return 0; }
  const env = document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return 0; }
  function center(el){
    if(!el) return null;
    const er=env.getBoundingClientRect(), r=el.getBoundingClientRect();
    if(!er.width) return null;
    return {x:r.left-er.left+r.width*.5, y:r.top-er.top+r.height*.4};
  }
  const dst = targetEl ? center(targetEl) : null;
  const src = casterEl ? center(casterEl) : (dst?{x:dst.x-270,y:dst.y+45}:null);

  // wind debris on impact
  function windDebris(x, y, n=8){
    for(let i=0;i<n;i++){
      const p=document.createElement('div');
      const ang=(i/n)*Math.PI*2+(Math.random()-.5)*.5, spd=22+Math.random()*32;
      p.style.cssText=`position:absolute;
        width:${1+Math.random()*2}px;height:${4+Math.random()*7}px;
        border-radius:1px;background:#aaff6688;
        pointer-events:none;z-index:61;
        left:${x}px;top:${y}px;`;
      env.appendChild(p);
      requestAnimationFrame(()=>{
        p.style.transition='transform .4s ease-out,opacity .35s ease-in .05s';
        p.style.transform=`translate(${Math.cos(ang)*spd}px,${Math.sin(ang)*spd}px) rotate(${Math.random()*180}deg) scale(0)`;
        p.style.opacity='0';
      });
      setTimeout(()=>p.remove(),460);
    }
  }
  // thin arc streak
  function windStreak(x, y){
    for(let s=0;s<3;s++){
      const st=document.createElement('div');
      st.style.cssText=`position:absolute;
        width:${28+s*12}px;height:1.5px;border-radius:1px;
        background:linear-gradient(90deg,transparent,#88ff4466,transparent);
        pointer-events:none;z-index:60;opacity:0;
        left:${x-14-s*6}px;top:${y-3+s*5}px;`;
      env.appendChild(st);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        st.style.transition='opacity .08s,transform .22s ease-out';
        st.style.opacity='0.8';st.style.transform='scaleX(1.3)';
      }));
      setTimeout(()=>{st.style.transition='opacity .15s';st.style.opacity='0';},130);
      setTimeout(()=>st.remove(),300);
    }
  }

  // ── BASIC: wind blade stretches from caster to target ──
  if(skill==='basic'){
    const IMPACT_MS = 360;
    const ang = Math.atan2(dst.y-src.y, dst.x-src.x);
    const len = Math.hypot(dst.x-src.x, dst.y-src.y);
    const blade=document.createElement('div');
    blade.style.cssText=`position:absolute;
      width:${len}px;height:5px;border-radius:0 3px 3px 0;
      background:linear-gradient(90deg,#88ff4400,#88ff4488 25%,#ccff88aa 65%,transparent);
      pointer-events:none;z-index:65;opacity:0;
      left:${src.x}px;top:${src.y-2.5}px;
      transform-origin:0 50%;
      transform:rotate(${ang}rad) scaleX(0);`;
    env.appendChild(blade);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      blade.style.transition=`transform ${IMPACT_MS}ms cubic-bezier(.2,0,.55,1),opacity 50ms`;
      blade.style.opacity='0.9';
      blade.style.transform=`rotate(${ang}rad) scaleX(1)`;
    }));
    // Small wind particles trail along the blade mid-flight
    let trailStop=false;
    const tInt=setInterval(()=>{
      if(trailStop){clearInterval(tInt);return;}
      const br=blade.getBoundingClientRect(), er=env.getBoundingClientRect();
      if(!br.width){clearInterval(tInt);return;}
      const tp=document.createElement('div');
      const tx=br.right-er.left, ty=br.top-er.top+br.height/2;
      tp.style.cssText=`position:absolute;width:3px;height:3px;border-radius:50%;
        background:#aaff66;pointer-events:none;z-index:63;opacity:0.5;
        left:${tx}px;top:${ty+(Math.random()-0.5)*6}px;`;
      env.appendChild(tp);
      requestAnimationFrame(()=>{tp.style.transition='opacity .18s,transform .18s';tp.style.opacity='0';tp.style.transform='scale(0)';});
      setTimeout(()=>tp.remove(),200);
    },30);
    setTimeout(()=>{
      trailStop=true;
      blade.style.transition='opacity .15s';blade.style.opacity='0';
    },IMPACT_MS);
    setTimeout(()=>blade.remove(),IMPACT_MS+200);
    setTimeout(()=>{
      if(onImpact) onImpact();
      windDebris(dst.x,dst.y,8);
      windStreak(dst.x,dst.y);
      emitParticles(dst.x,dst.y,10,'#88ff44',{speed:4,size:3,life:32});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#88ff4499 0%,#44aa2222 60%,transparent 100%)'}}),280);
    },IMPACT_MS);
    return IMPACT_MS;

  // ── SKILL: spiral gust at caster → compressed air-shot to target ──
  } else if(skill==='skill'){
    const SPIN_MS=250, SHOT_MS=220, IMPACT_MS=SPIN_MS+SHOT_MS;

    // Spiral: 5 curved wind lines orbit caster before launch
    for(let r=0;r<5;r++){
      setTimeout(()=>{
        const line=document.createElement('div');
        const lineLen=14+r*6;
        const startAng=(r/5)*Math.PI*2;
        const rx=12+r*3, ry=8+r*2;
        line.style.cssText=`position:absolute;
          width:${lineLen}px;height:1.5px;border-radius:1px;
          background:linear-gradient(90deg,transparent,#88ff4477,transparent);
          pointer-events:none;z-index:63;opacity:0;
          left:${src.x+Math.cos(startAng)*rx-lineLen/2}px;
          top:${src.y+Math.sin(startAng)*ry}px;
          transform:rotate(${startAng+Math.PI/2}rad);`;
        env.appendChild(line);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          line.style.transition=`opacity .1s, left ${SPIN_MS*.8}ms ease-out, top ${SPIN_MS*.8}ms ease-out, transform ${SPIN_MS*.8}ms ease-out`;
          line.style.opacity='0.7';
          // spiral in toward center
          line.style.left=(src.x-lineLen/2)+'px';
          line.style.top=(src.y-0.5)+'px';
          line.style.transform=`rotate(${startAng+Math.PI*2}rad) scaleX(0)`;
        }));
        setTimeout(()=>line.remove(),SPIN_MS+60);
      },r*35);
    }

    // Compressed air blob launches
    setTimeout(()=>{
      const blob=document.createElement('div');
      blob.style.cssText=`position:absolute;width:14px;height:14px;border-radius:50%;
        background:radial-gradient(circle,#ccff8866 0%,#88ff4422 60%,transparent 100%);
        pointer-events:none;z-index:65;opacity:0;
        left:${src.x-7}px;top:${src.y-7}px;`;
      env.appendChild(blob);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        blob.style.transition=`left ${SHOT_MS}ms cubic-bezier(.25,0,.6,1),
          top ${SHOT_MS}ms cubic-bezier(.25,0,.6,1),opacity 60ms`;
        blob.style.opacity='0.85';
        blob.style.left=(dst.x-7)+'px';
        blob.style.top=(dst.y-7)+'px';
      }));
      setTimeout(()=>{blob.style.opacity='0';blob.style.transition='opacity .1s';},SHOT_MS);
      setTimeout(()=>blob.remove(),SHOT_MS+130);
    },SPIN_MS);

    setTimeout(()=>{
      if(onImpact) onImpact();
      windDebris(dst.x,dst.y,12);
      windStreak(dst.x,dst.y);
      screenShake(3);
      emitParticles(dst.x,dst.y,16,'#88ff44',{speed:5,size:3,life:38});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#aaff6688 0%,#44aa2211 60%,transparent 100%)'}}),300);
    },IMPACT_MS);
    return IMPACT_MS;

  // ── ULT: pressure ring expands from caster, wind buff on each ally ──
  } else {
    const RING_MS=320;
    if(src){
      // Expanding pressure ring — thin, no glow
      const ring=document.createElement('div');
      const rsz=16;
      ring.style.cssText=`position:absolute;
        left:${src.x-rsz/2}px;top:${src.y-rsz/2}px;
        width:${rsz}px;height:${rsz}px;border-radius:50%;
        border:1.5px solid #88ff4466;
        pointer-events:none;z-index:64;opacity:0.7;`;
      env.appendChild(ring);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        ring.style.transition=`transform ${RING_MS}ms ease-out,opacity ${RING_MS}ms ease-out`;
        ring.style.transform='scale(14)';ring.style.opacity='0';
      }));
      setTimeout(()=>ring.remove(),RING_MS+80);

      // Wind streaks sweep across caster card
      if(casterEl){
        for(let w=0;w<4;w++){
          setTimeout(()=>{
            const ws=document.createElement('div');
            const er=env.getBoundingClientRect(), cr2=casterEl.getBoundingClientRect();
            ws.style.cssText=`position:absolute;height:1.5px;border-radius:1px;
              background:linear-gradient(90deg,transparent,#88ff4455,transparent);
              pointer-events:none;z-index:63;opacity:0;width:0px;
              left:${cr2.left-er.left}px;top:${cr2.top-er.top+cr2.height*.2+w*cr2.height*.18}px;`;
            env.appendChild(ws);
            requestAnimationFrame(()=>requestAnimationFrame(()=>{
              ws.style.transition='width .25s ease-out,opacity .12s,left .25s ease-out';
              ws.style.opacity='0.7';ws.style.width=cr2.width+'px';
            }));
            setTimeout(()=>{ws.style.transition='opacity .2s';ws.style.opacity='0';},260);
            setTimeout(()=>ws.remove(),480);
          },w*50);
        }
      }
    }
    setTimeout(()=>{
      if(onImpact) onImpact();
      // Wind buff effect on all ally cards
      spawnAllySkillFX('wind_buff');
    },RING_MS);
    return RING_MS;
  }
}

// ═══════════════════════════════════════════════════════════
// ARIANA ANIMATED VFX  (Quantum / Abundance)
// basic  — two quantum traces converge on target     ~420ms
// skill  — quantum lattice forms above caster,       ~480ms
//          beams heal allies (no enemy)
// ult    — space distorts, blink strike per enemy    ~500ms
// ═══════════════════════════════════════════════════════════
function arianaVFX(skill, casterEl, targetEl, onImpact){
  const env = document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return 0; }
  function center(el){
    if(!el) return null;
    const er=env.getBoundingClientRect(), r=el.getBoundingClientRect();
    if(!er.width) return null;
    return {x:r.left-er.left+r.width*.5, y:r.top-er.top+r.height*.4};
  }
  const src = casterEl ? center(casterEl) : null;

  // quantum dot burst — small, no glow
  function qBurst(x, y, n=8){
    for(let i=0;i<n;i++){
      const p=document.createElement('div');
      const ang=(i/n)*Math.PI*2+(Math.random()-.5)*.4, spd=20+Math.random()*30;
      p.style.cssText=`position:absolute;width:3px;height:3px;border-radius:50%;
        background:#cc88ff;pointer-events:none;z-index:61;
        left:${x}px;top:${y}px;`;
      env.appendChild(p);
      requestAnimationFrame(()=>{
        p.style.transition='transform .38s ease-out,opacity .32s ease-in .06s';
        p.style.transform=`translate(${Math.cos(ang)*spd}px,${Math.sin(ang)*spd}px) scale(0)`;
        p.style.opacity='0';
      });
      setTimeout(()=>p.remove(),450);
    }
  }
  // thin quantum trace line
  function qTrace(x1,y1,x2,y2){
    const len=Math.hypot(x2-x1,y2-y1);
    const ang=Math.atan2(y2-y1,x2-x1);
    const tr=document.createElement('div');
    tr.style.cssText=`position:absolute;
      width:${len}px;height:1px;
      background:linear-gradient(90deg,transparent,#aa66ff55,transparent);
      pointer-events:none;z-index:60;opacity:0;
      left:${x1}px;top:${y1}px;
      transform-origin:0 50%;transform:rotate(${ang}rad);`;
    env.appendChild(tr);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{tr.style.transition='opacity .15s';tr.style.opacity='1';}));
    setTimeout(()=>{tr.style.transition='opacity .25s';tr.style.opacity='0';},300);
    setTimeout(()=>tr.remove(),560);
  }

  // ── BASIC: two quantum traces converge ──
  if(skill==='basic'){
    if(!targetEl){ if(onImpact) onImpact(); return 0; }
    const IMPACT_MS=420;
    const dst=center(targetEl);
    const gsrc=src||{x:dst.x-250,y:dst.y+45};

    [-18,18].forEach((yOff,gi)=>{
      const ghost=document.createElement('div');
      ghost.style.cssText=`position:absolute;width:10px;height:10px;border-radius:50%;
        background:radial-gradient(circle,#cc88ffaa 0%,#8833ff22 70%,transparent 100%);
        pointer-events:none;z-index:65;opacity:0;
        left:${gsrc.x-5}px;top:${gsrc.y+yOff-5}px;`;
      env.appendChild(ghost);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        ghost.style.transition=`left ${IMPACT_MS}ms cubic-bezier(.3,0,.7,1),
          top ${IMPACT_MS}ms cubic-bezier(.3,${gi===0?.25:-.25},.7,1),opacity 60ms`;
        ghost.style.opacity='0.8';
        ghost.style.left=(dst.x-5)+'px';
        ghost.style.top=(dst.y-5)+'px';
      }));
      // Quantum trace behind each ghost
      setTimeout(()=>qTrace(gsrc.x,gsrc.y+yOff,dst.x,dst.y),40);
      setTimeout(()=>{ghost.style.opacity='0';ghost.style.transition='opacity .1s';},IMPACT_MS);
      setTimeout(()=>ghost.remove(),IMPACT_MS+140);
    });

    // Caster blink shimmer
    if(casterEl){
      const sh=document.createElement('div');
      sh.style.cssText=`position:absolute;inset:0;border-radius:inherit;
        background:#aa66ff18;pointer-events:none;z-index:60;opacity:0;transition:opacity .12s;`;
      casterEl.appendChild(sh);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{sh.style.opacity='1';}));
      setTimeout(()=>{sh.style.opacity='0';},180);
      setTimeout(()=>sh.remove(),330);
    }

    setTimeout(()=>{
      if(onImpact) onImpact();
      qBurst(dst.x,dst.y,9);
      emitParticles(dst.x,dst.y,10,'#aa66ff',{speed:3,size:3,life:32});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#cc88ffaa 0%,#8833ff22 60%,transparent 100%)'}}),280);
    },IMPACT_MS);
    return IMPACT_MS;

  // ── SKILL: quantum lattice forms, beams hit each ally ──
  } else if(skill==='skill'){
    const LATTICE_MS=280, BEAM_MS=180, TOTAL_MS=LATTICE_MS+BEAM_MS;
    if(!src){ if(onImpact) onImpact(); return 0; }

    // Lattice: 4 diamond-corner nodes appear around caster
    const nodePositions=[[-14,-14],[14,-14],[14,14],[-14,14]];
    nodePositions.forEach(([nx,ny],ni)=>{
      setTimeout(()=>{
        const node=document.createElement('div');
        node.style.cssText=`position:absolute;width:5px;height:5px;
          background:#cc88ff;transform:rotate(45deg) scale(0);
          pointer-events:none;z-index:65;opacity:0;
          left:${src.x+nx-2.5}px;top:${src.y+ny-2.5}px;`;
        env.appendChild(node);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          node.style.transition='transform .18s cubic-bezier(.2,.9,.3,1),opacity .12s';
          node.style.transform='rotate(45deg) scale(1)';node.style.opacity='0.8';
        }));
        // Connect adjacent nodes with trace lines
        if(ni>0){
          const prev=nodePositions[ni-1];
          setTimeout(()=>qTrace(src.x+prev[0],src.y+prev[1],src.x+nx,src.y+ny),80);
        }
        setTimeout(()=>{node.style.transition='opacity .2s';node.style.opacity='0';},LATTICE_MS+BEAM_MS);
        setTimeout(()=>node.remove(),LATTICE_MS+BEAM_MS+220);
      },ni*40);
    });
    // Close the lattice
    setTimeout(()=>{
      const fp=nodePositions[3], lp=nodePositions[0];
      qTrace(src.x+fp[0],src.y+fp[1],src.x+lp[0],src.y+lp[1]);
    },200);

    // Beams shoot to each ally
    setTimeout(()=>{
      if(onImpact) onImpact();
      spawnAllySkillFX('quantum_buff');
      if(battleState) battleState.party.forEach((a,ai)=>{
        if(!a||!a.isAlive) return;
        const ac=document.getElementById('btl-ally-card-'+ai);
        if(!ac) return;
        const er=env.getBoundingClientRect(), ar=ac.getBoundingClientRect();
        const ax=ar.left-er.left+ar.width*.5, ay=ar.top-er.top+ar.height*.4;
        qTrace(src.x,src.y,ax,ay);
        setTimeout(()=>{
          qBurst(ax,ay,5);
          emitParticles(ax,ay,6,'#cc88ff',{speed:2,size:2,life:28});
        },100);
      });
    },LATTICE_MS);
    return TOTAL_MS;

  // ── ULT: space folds, blink strike on each enemy ──
  } else {
    if(!targetEl){ if(onImpact) onImpact(); return 0; }
    const FOLD_MS=280, IMPACT_MS=FOLD_MS+160;

    // Space fold: thin grid lines briefly appear
    if(src){
      for(let g=0;g<3;g++){
        const gl=document.createElement('div');
        const er=env.getBoundingClientRect();
        gl.style.cssText=`position:absolute;pointer-events:none;z-index:68;opacity:0;
          left:0;top:${src.y-20+g*20}px;
          width:${er.width}px;height:1px;
          background:linear-gradient(90deg,transparent,#9944ff22,transparent);`;
        env.appendChild(gl);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          gl.style.transition='opacity .1s';gl.style.opacity='1';
        }));
        setTimeout(()=>{gl.style.transition='opacity .2s';gl.style.opacity='0';},FOLD_MS);
        setTimeout(()=>gl.remove(),FOLD_MS+250);
      }
      // Caster afterimage
      const after=document.createElement('div');
      after.style.cssText=`position:absolute;inset:0;border-radius:inherit;
        background:#9944ff14;pointer-events:none;z-index:60;opacity:0;transition:opacity .1s;`;
      casterEl&&casterEl.appendChild(after);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{if(after.parentNode) after.style.opacity='1';}));
      setTimeout(()=>{after.style.opacity='0';},FOLD_MS+60);
      setTimeout(()=>after.remove(),FOLD_MS+300);
    }

    // Quantum traces from caster to target
    if(src){
      const dc=center(targetEl);
      for(let t=0;t<2;t++){
        setTimeout(()=>qTrace(src.x,src.y+(t-0.5)*8,dc.x,dc.y),FOLD_MS+t*40);
      }
    }

    setTimeout(()=>{
      if(onImpact) onImpact();
      const dc2=center(targetEl);
      qBurst(dc2.x,dc2.y,12);
      screenShake(3);
      emitParticles(dc2.x,dc2.y,16,'#9944ff',{speed:5,size:3,life:40});
      envAppend(env,targetEl,Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#cc88ffbb 0%,#8833ff22 55%,transparent 100%)'}}),300);
    },IMPACT_MS);
    return IMPACT_MS;
  }
}

function gideonVFX(skill, casterEl, targetEl, onImpact){
  const env = document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return 0; }
  function center(el){
    const er=env.getBoundingClientRect(), r=el.getBoundingClientRect();
    return {x:r.left-er.left+r.width*.5, y:r.top-er.top+r.height*.4};
  }
  const src = casterEl ? center(casterEl) : null;
  const dst = targetEl ? center(targetEl) : null;

  // shared: golden particle burst at position
  function goldBurst(x, y, n=12){
    for(let i=0;i<n;i++){
      const p=document.createElement('div');
      const ang=(i/n)*Math.PI*2, spd=32+Math.random()*44;
      p.style.cssText=`position:absolute;width:5px;height:5px;border-radius:1px;
        background:#ffd700;pointer-events:none;z-index:62;
        left:${x}px;top:${y}px;`;
      env.appendChild(p);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        p.style.transition='transform .38s ease-out,opacity .3s ease-in .08s';
        p.style.transform=`translate(${Math.cos(ang)*spd}px,${Math.sin(ang)*spd}px) scale(0)`;
        p.style.opacity='0';
      }));
      setTimeout(()=>p.remove(),450);
    }
  }

  // ── BASIC: золотой шард летит к врагу ──
  if(skill==='basic'){
    if(!dst){ if(onImpact) onImpact(); return 0; }
    const IMPACT_MS = 370;
    const gsrc = src || {x:dst.x-280, y:dst.y+50};
    const ang = Math.atan2(dst.y-gsrc.y, dst.x-gsrc.x);
    const shard=document.createElement('div');
    shard.style.cssText=`position:absolute;width:22px;height:8px;
      background:linear-gradient(90deg,#ffd70000,#ffd700,#fffacc,#ffd700,#ffd70000);
      border-radius:50%;pointer-events:none;z-index:65;opacity:0;
      left:${gsrc.x-11}px;top:${gsrc.y-4}px;
      transform-origin:50% 50%;
      transform:rotate(${ang}rad) scaleX(0);`;
    env.appendChild(shard);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      shard.style.transition=`left ${IMPACT_MS}ms cubic-bezier(.3,0,.7,1),
        top ${IMPACT_MS}ms cubic-bezier(.3,0,.7,1), opacity 60ms, transform 80ms`;
      shard.style.opacity='1';
      shard.style.transform=`rotate(${ang}rad) scaleX(1)`;
      shard.style.left=(dst.x-11)+'px';
      shard.style.top=(dst.y-4)+'px';
    }));
    // trail particles
    let trailStop=false;
    const trailInt=setInterval(()=>{
      if(trailStop){ clearInterval(trailInt); return; }
      const cr=shard.getBoundingClientRect(), er2=env.getBoundingClientRect();
      const tp=document.createElement('div');
      tp.style.cssText=`position:absolute;width:4px;height:4px;border-radius:50%;
        background:#ffd700;pointer-events:none;z-index:63;opacity:0.7;
        left:${cr.left-er2.left+cr.width/2-2}px;top:${cr.top-er2.top+cr.height/2-2}px;`;
      env.appendChild(tp);
      requestAnimationFrame(()=>{ tp.style.transition='opacity .2s,transform .2s'; tp.style.opacity='0'; tp.style.transform='scale(0)'; });
      setTimeout(()=>tp.remove(),230);
    },38);
    setTimeout(()=>{
      trailStop=true;
      shard.style.transition='opacity .08s'; shard.style.opacity='0';
    },IMPACT_MS);
    setTimeout(()=>shard.remove(),IMPACT_MS+100);
    setTimeout(()=>{
      if(onImpact) onImpact();
      goldBurst(dst.x, dst.y, 12);
      localFlash(targetEl,'#ffd70066',160,2.2);
      const pos=getElemCenter(targetEl);
      if(pos) emitParticles(pos.x,pos.y,14,'#ffd700',{speed:5,size:4,glow:true,life:38});
      envAppend(env, targetEl, Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#ffd700dd 0%,#ffa50033 60%,transparent 100%)'}}), 340);
    }, IMPACT_MS);
    return IMPACT_MS;

  // ── SKILL: золотые щиты надеваются на союзников по очереди ──
  } else if(skill==='skill'){
    const IMPACT_MS = 380;
    const allyZone = document.getElementById('btl-ally-zone');
    if(!allyZone){ if(onImpact) onImpact(); return 0; }
    const allyCards = Array.from(allyZone.querySelectorAll('.btl-char-card,[id^="btl-ally-card-"]'));

    // Pulse ring from caster outward
    if(src){
      const ring=document.createElement('div');
      const rsz=28;
      ring.style.cssText=`position:absolute;left:${src.x-rsz/2}px;top:${src.y-rsz/2}px;
        width:${rsz}px;height:${rsz}px;border-radius:50%;
        border:3px solid #ffd700cc;pointer-events:none;z-index:64;opacity:0.9;
        transition:transform .35s ease-out,opacity .35s ease-out;`;
      env.appendChild(ring);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        ring.style.transform='scale(9)'; ring.style.opacity='0';
      }));
      setTimeout(()=>ring.remove(),400);
    }

    // Shield hexagon overlay on each ally card
    allyCards.forEach((card, i)=>{
      setTimeout(()=>{
        const er=env.getBoundingClientRect(), cr=card.getBoundingClientRect();
        const cx=cr.left-er.left+cr.width*.5, cy=cr.top-er.top+cr.height*.4;
        // hexagonal glow
        const hex=document.createElement('div');
        hex.style.cssText=`position:absolute;
          left:${cx-30}px;top:${cy-30}px;
          width:60px;height:60px;
          border:3px solid #ffd700;border-radius:4px;
          background:rgba(255,215,0,.08);
          pointer-events:none;z-index:66;opacity:0;
          transform:rotate(0deg) scale(0.4);
          transition:opacity .12s,transform .22s cubic-bezier(.2,.9,.3,1);`;
        env.appendChild(hex);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          hex.style.opacity='0.9'; hex.style.transform='rotate(45deg) scale(1)';
        }));
        setTimeout(()=>{ hex.style.transition='opacity .3s'; hex.style.opacity='0'; },300);
        setTimeout(()=>hex.remove(),640);
        goldBurst(cx, cy, 7);
      }, i*110);
    });

    setTimeout(()=>{ if(onImpact) onImpact(); }, IMPACT_MS);
    return IMPACT_MS;

  // ── ULT: затемнение → золотое кольцо-метка на враге ──
  } else if(skill==='ult'){
    if(!dst){ if(onImpact) onImpact(); return 0; }
    const BUILDUP_MS = 300;
    const IMPACT_MS  = BUILDUP_MS + 220;

    // Darkening
    const dark=document.createElement('div');
    dark.style.cssText=`position:fixed;inset:0;background:rgba(0,0,0,0);
      pointer-events:none;z-index:70;transition:background ${BUILDUP_MS*.6}ms ease-in;`;
    document.body.appendChild(dark);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ dark.style.background='rgba(0,0,0,0.38)'; }));
    setTimeout(()=>{ dark.style.background='rgba(0,0,0,0)'; dark.style.transition='background .3s'; }, IMPACT_MS);
    setTimeout(()=>dark.remove(), IMPACT_MS+350);

    // Golden aura on caster
    if(casterEl){
      const aura=document.createElement('div');
      aura.style.cssText=`position:absolute;inset:-10px;border-radius:inherit;
        background:radial-gradient(circle,#ffd70033 0%,transparent 70%);
        pointer-events:none;z-index:60;opacity:0;transition:opacity .2s;`;
      casterEl.appendChild(aura);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{ aura.style.opacity='1'; }));
      setTimeout(()=>{ aura.style.opacity='0'; },BUILDUP_MS+100);
      setTimeout(()=>aura.remove(),BUILDUP_MS+350);
    }

    // Villain mark ring animation on target
    setTimeout(()=>{
      if(onImpact) onImpact();
      // Three concentric rings closing in
      for(let r=0;r<3;r++){
        setTimeout(()=>{
          const ring2=document.createElement('div');
          const rsz2=80+r*20;
          ring2.style.cssText=`position:absolute;
            left:${dst.x-rsz2/2}px;top:${dst.y-rsz2/2}px;
            width:${rsz2}px;height:${rsz2}px;border-radius:50%;
            border:2px solid #ffd700${r===0?'ff':r===1?'aa':'66'};
            pointer-events:none;z-index:67;opacity:0.9;
            transition:transform .25s ease-in,opacity .25s ease-in;`;
          env.appendChild(ring2);
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
            ring2.style.transform=`scale(${0.3+r*.15})`; ring2.style.opacity='0';
          }));
          setTimeout(()=>ring2.remove(),300);
        }, r*70);
      }
      // Target flash
      goldBurst(dst.x, dst.y, 16);
      localFlash(targetEl,'#ffd70077',200,3);
      screenShake(4);
      const pos2=getElemCenter(targetEl);
      if(pos2) emitParticles(pos2.x,pos2.y,30,'#ffd700',{speed:6,size:5,glow:true,life:50});
      envAppend(env, targetEl, Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#ffffffdd 0%,#ffd70044 55%,transparent 100%)'}}), 380);
    }, IMPACT_MS);
    return IMPACT_MS;

  // ── SPEAR: одно золотое копьё (бонус-атака, вызывается ×4) ──
  } else if(skill==='spear'){
    if(!dst){ if(onImpact) onImpact(); return 0; }
    const IMPACT_MS = 300;
    const gsrc2 = src || {x:dst.x-260, y:dst.y+40};
    const ang2  = Math.atan2(dst.y-gsrc2.y, dst.x-gsrc2.x);
    const len2  = Math.hypot(dst.x-gsrc2.x, dst.y-gsrc2.y);
    const spear=document.createElement('div');
    spear.style.cssText=`position:absolute;width:${len2*.6}px;height:5px;
      border-radius:0 3px 3px 0;
      background:linear-gradient(90deg,#ffd70000,#ffd700,#fffacc 60%,#ffd70044);
      pointer-events:none;z-index:65;opacity:0;
      left:${gsrc2.x}px;top:${gsrc2.y-2}px;
      transform-origin:0 50%;transform:rotate(${ang2}rad) scaleX(0);`;
    env.appendChild(spear);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      spear.style.transition=`transform ${IMPACT_MS}ms cubic-bezier(.2,0,.6,1),opacity 50ms`;
      spear.style.opacity='1';
      spear.style.transform=`rotate(${ang2}rad) scaleX(1)`;
    }));
    setTimeout(()=>{ spear.style.transition='opacity .1s'; spear.style.opacity='0'; },IMPACT_MS);
    setTimeout(()=>spear.remove(),IMPACT_MS+130);
    setTimeout(()=>{
      if(onImpact) onImpact();
      goldBurst(dst.x, dst.y, 8);
      localFlash(targetEl,'#ffd70055',130,1.8);
      const pos3=getElemCenter(targetEl);
      if(pos3) emitParticles(pos3.x,pos3.y,10,'#ffd700',{speed:4,size:4,glow:true,life:30});
    }, IMPACT_MS);
    return IMPACT_MS;
  }

  if(onImpact) onImpact();
  return 0;
}

// ═══════════════════════════════════════════════════════════
// SERAPHINA ANIMATED VFX  (Quantum / Nihility)
// basic  — квантовый шип: тонкий кристалл летит к цели    ~360ms
// skill  — коллапс поля: разрыв ткани + взрыв меток       ~480ms
// ult    — квантовый приговор: вихрь осколков по всем     ~600ms
// ═══════════════════════════════════════════════════════════
function seraphinavFX(skill, casterEl, targetEl, onImpact){
  if(!targetEl && skill!=='ult'){ if(onImpact) onImpact(); return 0; }
  const env = document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return 0; }

  function center(el){
    if(!el) return null;
    const er=env.getBoundingClientRect(), r=el.getBoundingClientRect();
    if(!er.width) return null;
    return {x:r.left-er.left+r.width*.5, y:r.top-er.top+r.height*.4};
  }

  const dst = targetEl ? center(targetEl) : null;
  const src = casterEl ? center(casterEl) : (dst ? {x:dst.x-260, y:dst.y+60} : null);

  // ── shared helpers ──
  function quantumShard(x, y, n=10, col='#cc88ff'){
    for(let i=0;i<n;i++){
      const p=document.createElement('div');
      const ang=(i/n)*Math.PI*2+(Math.random()-.5)*.4;
      const spd=28+Math.random()*42;
      p.style.cssText=`position:absolute;
        width:${2+Math.random()*3}px;height:${6+Math.random()*10}px;
        border-radius:1px;background:${col};
        pointer-events:none;z-index:62;
        left:${x}px;top:${y}px;`;
      env.appendChild(p);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        p.style.transition='transform .42s ease-out,opacity .35s ease-in .08s';
        p.style.transform=`translate(${Math.cos(ang)*spd}px,${Math.sin(ang)*spd}px) rotate(${Math.random()*360}deg) scale(0)`;
        p.style.opacity='0';
      }));
      setTimeout(()=>p.remove(),500);
    }
  }

  function quantumRipple(x, y, col='#9944ff', delay=0){
    setTimeout(()=>{
      const r=document.createElement('div');
      const sz=44;
      r.style.cssText=`position:absolute;
        left:${x-sz/2}px;top:${y-sz/2}px;
        width:${sz}px;height:${sz}px;border-radius:50%;
        border:2px solid ${col};pointer-events:none;z-index:63;opacity:0.85;`;
      env.appendChild(r);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        r.style.transition='transform .38s ease-out,opacity .38s ease-out';
        r.style.transform='scale(3.2)';
        r.style.opacity='0';
      }));
      setTimeout(()=>r.remove(),420);
    }, delay);
  }

  function voidCrack(x, y){
    // jagged crack lines radiating from impact point
    for(let i=0;i<5;i++){
      const crack=document.createElement('div');
      const ang=(i/5)*Math.PI*2+(Math.random()-.5)*.6;
      const len=20+Math.random()*30;
      crack.style.cssText=`position:absolute;
        width:0px;height:2px;border-radius:1px;
        background:linear-gradient(90deg,#cc88ff,transparent);
        pointer-events:none;z-index:61;
        left:${x}px;top:${y+(Math.random()-0.5)*8}px;
        transform-origin:0 50%;
        transform:rotate(${ang}rad);`;
      env.appendChild(crack);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        crack.style.transition='width .18s ease-out, opacity .25s ease-in .1s';
        crack.style.width=len+'px';
      }));
      setTimeout(()=>{ crack.style.opacity='0'; },220);
      setTimeout(()=>crack.remove(),480);
    }
  }

  // ── BASIC: острый квантовый кристалл летит к цели ──
  if(skill==='basic'){
    if(!dst){ if(onImpact) onImpact(); return 0; }
    const IMPACT_MS = 360;
    const ang = Math.atan2(dst.y-(src||dst).y, dst.x-(src||dst).x);
    const len = src ? Math.hypot(dst.x-src.x, dst.y-src.y) : 200;

    // L1: тонкий кристалл-игла
    const needle=document.createElement('div');
    needle.style.cssText=`position:absolute;
      width:${len*.55}px;height:3px;
      background:linear-gradient(90deg,#cc88ff00,#cc88ff,#ffffff,#9944ff44);
      border-radius:0 2px 2px 0;pointer-events:none;z-index:65;opacity:0;
      left:${(src||dst).x}px;top:${(src||dst).y-1.5}px;
      transform-origin:0 50%;transform:rotate(${ang}rad) scaleX(0);`;
    env.appendChild(needle);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      needle.style.transition=`transform ${IMPACT_MS}ms cubic-bezier(.2,0,.55,1),opacity 50ms`;
      needle.style.opacity='0.9';
      needle.style.transform=`rotate(${ang}rad) scaleX(1)`;
    }));
    setTimeout(()=>{ needle.style.transition='opacity .12s'; needle.style.opacity='0'; },IMPACT_MS);
    setTimeout(()=>needle.remove(),IMPACT_MS+150);

    // L2: tiny quantum sparks trail every 30ms during flight
    let sparkStop=false;
    const sparkInt=setInterval(()=>{
      if(sparkStop){ clearInterval(sparkInt); return; }
      const nr=needle.getBoundingClientRect(), er=env.getBoundingClientRect();
      if(!nr.width){ clearInterval(sparkInt); return; }
      const tx=nr.right-er.left, ty=nr.top-er.top+nr.height/2;
      const sp=document.createElement('div');
      sp.style.cssText=`position:absolute;width:3px;height:3px;border-radius:50%;
        background:#cc88ff;pointer-events:none;z-index:63;opacity:0.6;
        left:${tx}px;top:${ty-1}px;`;
      env.appendChild(sp);
      requestAnimationFrame(()=>{ sp.style.transition='opacity .18s'; sp.style.opacity='0'; });
      setTimeout(()=>sp.remove(),200);
    },30);

    setTimeout(()=>{
      sparkStop=true;
      if(onImpact) onImpact();
      quantumShard(dst.x, dst.y, 9, '#cc88ff');
      quantumRipple(dst.x, dst.y, '#9944ff', 0);
      voidCrack(dst.x, dst.y);
      emitParticles(dst.x, dst.y, 10, '#cc88ff', {speed:4, size:3, life:32});
      envAppend(env, targetEl, Object.assign(document.createElement('div'),{className:'vfx-contact',
        style:{background:'radial-gradient(circle,#cc88ffcc 0%,#66009933 60%,transparent 100%)'}}), 300);
    }, IMPACT_MS);
    return IMPACT_MS;

  // ── SKILL: коллапс поля — разрыв ткани реальности ──
  } else if(skill==='skill'){
    if(!dst){ if(onImpact) onImpact(); return 0; }
    const RIFT_MS   = 200; // трещина формируется
    const IMPACT_MS = RIFT_MS + 280;

    // L1: квантовая "рябь" расходится от кастера к цели
    if(src){
      const wave=document.createElement('div');
      wave.style.cssText=`position:absolute;
        left:${src.x-4}px;top:${src.y-4}px;
        width:8px;height:8px;border-radius:50%;
        background:radial-gradient(circle,#9944ffaa 0%,transparent 70%);
        pointer-events:none;z-index:60;`;
      env.appendChild(wave);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        const dx=dst.x-src.x, dy=dst.y-src.y;
        const scl=Math.hypot(dx,dy)/4;
        wave.style.transition=`transform ${RIFT_MS}ms ease-in,opacity ${RIFT_MS}ms ease-in`;
        wave.style.transform=`translate(${dx}px,${dy}px) scale(${scl})`;
        wave.style.opacity='0';
      }));
      setTimeout(()=>wave.remove(),RIFT_MS+100);
    }

    // L2: разрыв — вертикальная трещина вырастает на цели
    setTimeout(()=>{
      const rift=document.createElement('div');
      const rh = targetEl ? targetEl.getBoundingClientRect().height*1.4 : 80;
      rift.style.cssText=`position:absolute;
        left:${dst.x-2}px;top:${dst.y-rh*.6}px;
        width:4px;height:0px;
        background:linear-gradient(180deg,transparent,#cc88ff,#9944ff,#660099,transparent);
        pointer-events:none;z-index:64;border-radius:2px;`;
      env.appendChild(rift);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        rift.style.transition=`height ${RIFT_MS}ms ease-out`;
        rift.style.height=rh+'px';
      }));
      // Glow edges on rift
      for(let s=0;s<6;s++){
        const sx=document.createElement('div');
        sx.style.cssText=`position:absolute;
          width:${3+Math.random()*5}px;height:2px;border-radius:1px;
          background:#cc88ff;pointer-events:none;z-index:63;
          left:${dst.x+(Math.random()-.5)*20}px;
          top:${dst.y-rh*.4+Math.random()*rh*.8}px;
          opacity:0;`;
        env.appendChild(sx);
        const delay=Math.random()*RIFT_MS;
        setTimeout(()=>{
          sx.style.transition='opacity .1s,transform .15s';
          sx.style.opacity='0.8';
          sx.style.transform=`translateX(${(Math.random()-.5)*14}px)`;
        },delay);
        setTimeout(()=>{ sx.style.opacity='0'; sx.style.transition='opacity .12s'; },RIFT_MS+50);
        setTimeout(()=>sx.remove(),RIFT_MS+200);
      }
      // Rift collapse + explosion at IMPACT
      setTimeout(()=>{
        rift.style.transition='transform .12s ease-in,opacity .12s';
        rift.style.transform='scaleX(8) scaleY(.1)';
        rift.style.opacity='0';
        setTimeout(()=>rift.remove(),150);

        if(onImpact) onImpact();
        quantumShard(dst.x, dst.y, 14, '#aa55ff');
        quantumRipple(dst.x, dst.y, '#9944ff', 0);
        quantumRipple(dst.x, dst.y, '#cc88ff', 90);
        voidCrack(dst.x, dst.y);
        // Void collapse circle
        const col=document.createElement('div');
        const csz=60;
        col.style.cssText=`position:absolute;
          left:${dst.x-csz/2}px;top:${dst.y-csz/2}px;
          width:${csz}px;height:${csz}px;border-radius:50%;
          background:radial-gradient(circle,#66009988 0%,#9944ff44 40%,transparent 70%);
          pointer-events:none;z-index:64;`;
        env.appendChild(col);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          col.style.transition='transform .3s ease-out,opacity .3s';
          col.style.transform='scale(2.8)'; col.style.opacity='0';
        }));
        setTimeout(()=>col.remove(),350);
        emitParticles(dst.x, dst.y, 20, '#9944ff', {speed:5, size:4, life:42});
        envAppend(env, targetEl, Object.assign(document.createElement('div'),{className:'vfx-contact',
          style:{background:'radial-gradient(circle,#aa55ffcc 0%,#66009933 60%,transparent 100%)'}}), 360);
        screenShake(3);
      }, RIFT_MS);
    }, 0);

    return IMPACT_MS;

  // ── ULT: квантовый приговор — осколки по всем врагам ──
  } else {
    const BUILDUP_MS = 350;
    const IMPACT_MS  = BUILDUP_MS + 200;

    // L1: тёмное квантовое поле расходится от кастера
    if(src){
      const field=document.createElement('div');
      const fsz=24;
      field.style.cssText=`position:fixed;
        left:${src.x + env.getBoundingClientRect().left - fsz/2}px;
        top:${src.y + env.getBoundingClientRect().top - fsz/2}px;
        width:${fsz}px;height:${fsz}px;border-radius:50%;
        background:radial-gradient(circle,#660099cc 0%,#33004488 50%,transparent 80%);
        pointer-events:none;z-index:70;opacity:0.9;`;
      document.body.appendChild(field);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        field.style.transition=`transform ${BUILDUP_MS}ms ease-out,opacity ${BUILDUP_MS}ms`;
        field.style.transform='scale(18)';
        field.style.opacity='0';
      }));
      setTimeout(()=>field.remove(),BUILDUP_MS+100);
    }

    // L2: dark overlay pulse (subtle)
    const dark=document.createElement('div');
    dark.style.cssText=`position:fixed;inset:0;
      background:rgba(30,0,50,0);pointer-events:none;z-index:69;
      transition:background ${BUILDUP_MS*.5}ms ease-in;`;
    document.body.appendChild(dark);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ dark.style.background='rgba(30,0,50,0.22)'; }));
    setTimeout(()=>{ dark.style.background='rgba(30,0,50,0)'; dark.style.transition='background .3s'; },BUILDUP_MS);
    setTimeout(()=>dark.remove(),BUILDUP_MS+350);

    // L3: вращающиеся осколки выстреливают по каждому врагу
    if(battleState){
      const enemies = battleState.enemies.filter(e=>e.isAlive);
      enemies.forEach((enemy,ei)=>{
        const tEl=document.getElementById('btl-enemy-'+enemy.id);
        if(!tEl) return;
        const tdst=center(tEl);
        if(!tdst) return;

        // 3 shards per enemy, staggered
        for(let s=0;s<3;s++){
          setTimeout(()=>{
            const ssrc = src || {x:tdst.x-240, y:tdst.y+50};
            const sang=Math.atan2(tdst.y-ssrc.y, tdst.x-ssrc.x)+(s-1)*0.15;
            const slen=Math.hypot(tdst.x-ssrc.x, tdst.y-ssrc.y);
            const shard=document.createElement('div');
            shard.style.cssText=`position:absolute;
              width:${slen*.5}px;height:2px;
              background:linear-gradient(90deg,#aa55ff00,#aa55ff,#ffffff88,#66009944);
              border-radius:0 1px 1px 0;pointer-events:none;z-index:65;opacity:0;
              left:${ssrc.x}px;top:${ssrc.y-1}px;
              transform-origin:0 50%;transform:rotate(${sang}rad) scaleX(0);`;
            env.appendChild(shard);
            const FLY=220;
            requestAnimationFrame(()=>requestAnimationFrame(()=>{
              shard.style.transition=`transform ${FLY}ms cubic-bezier(.2,0,.55,1),opacity 40ms`;
              shard.style.opacity='0.85';
              shard.style.transform=`rotate(${sang}rad) scaleX(1)`;
            }));
            setTimeout(()=>{ shard.style.transition='opacity .1s'; shard.style.opacity='0'; },FLY);
            setTimeout(()=>{
              shard.remove();
              quantumShard(tdst.x, tdst.y, 6, '#aa55ff');
              quantumRipple(tdst.x, tdst.y, '#9944ff', 0);
              voidCrack(tdst.x, tdst.y);
              emitParticles(tdst.x, tdst.y, 8, '#aa55ff', {speed:4, size:3, life:30});
              envAppend(env, tEl, Object.assign(document.createElement('div'),{className:'vfx-contact',
                style:{background:'radial-gradient(circle,#aa55ffbb 0%,#66009922 60%,transparent 100%)'}}), 320);
            }, FLY+50);
          }, BUILDUP_MS + ei*100 + s*55);
        }
      });
    }

    if(onImpact) onImpact();
    screenShake(4);
    return IMPACT_MS + (battleState ? battleState.enemies.filter(e=>e.isAlive).length*100 : 0);
  }
}

// ═══════════════════════════════════════════════════════════
// SERAPHINA DEBUFF AURA SYSTEM
// Overlays persistent animated auras on enemies based on active debuffs
// Called from renderEnemies after DOM is built
// ═══════════════════════════════════════════════════════════
function updateSeraphDebuffAuras(){
  if(!battleState) return;
  battleState.enemies.forEach(enemy=>{
    const el = document.getElementById('btl-enemy-'+enemy.id);
    if(!el) return;
    const avatar = el.querySelector('.btl-enemy-avatar');
    if(!avatar) return;

    // Remove old aura layers
    avatar.querySelectorAll('.sera-debuff-aura').forEach(a=>a.remove());

    const effects = enemy.effects||[];
    const hasMark   = effects.some(e=>e.name==='Квантовая Метка');
    const hasRazlom = effects.some(e=>e.name==='Разлом');
    const hasRaspad  = effects.some(e=>e.name==='Распад');
    const hasPrigovor= effects.some(e=>e.name==='Приговор');
    const markStacks = (effects.find(e=>e.name==='Квантовая Метка')||{}).stacks||0;

    // Квантовая Метка: мерцающие фиолетовые кристаллы по углам
    if(hasMark && !hasRazlom && !hasRaspad){
      const markAura=document.createElement('div');
      markAura.className='sera-debuff-aura sera-aura-mark';
      markAura.dataset.stacks=markStacks;
      // Create crystal dots in corners based on stack count
      for(let i=0;i<markStacks;i++){
        const dot=document.createElement('div');
        dot.className='sera-mark-crystal';
        dot.style.setProperty('--ci', i);
        markAura.appendChild(dot);
      }
      avatar.appendChild(markAura);
    }

    // Разлом: пульсирующая фиолетовая трещина-рамка
    if(hasRazlom && !hasRaspad){
      const razAura=document.createElement('div');
      razAura.className='sera-debuff-aura sera-aura-razlom';
      avatar.appendChild(razAura);
      // Crack lines
      for(let i=0;i<4;i++){
        const ck=document.createElement('div');
        ck.className='sera-razlom-crack';
        ck.style.setProperty('--ci',i);
        razAura.appendChild(ck);
      }
    }

    // Распад: тёмный разлагающийся оверлей с плавающими частицами
    if(hasRaspad){
      const rasAura=document.createElement('div');
      rasAura.className='sera-debuff-aura sera-aura-raspad';
      avatar.appendChild(rasAura);
      for(let i=0;i<6;i++){
        const p=document.createElement('div');
        p.className='sera-raspad-particle';
        p.style.setProperty('--pi',i);
        rasAura.appendChild(p);
      }
    }

    // Приговор (без Разлома): сверкающие цепи по краям
    if(hasPrigovor && !hasRazlom && !hasRaspad){
      const priAura=document.createElement('div');
      priAura.className='sera-debuff-aura sera-aura-prigovor';
      avatar.appendChild(priAura);
    }
  });
}

function playEnemyAttackVFX(enemy, allyEl){
  const ev = ENEMY_VFX[enemy.name] || {
    icon:'💥', color:enemy.color||'#cc4444',
    prt:{count:15,color:enemy.color||'#cc4444',speed:4,size:5},
    screenColor:'rgba(150,0,0,.2)'
  };
  const col = ev.color;

  // ── LAYER 1: Projectile flies enemy → ally card ──
  const enemyEl = document.getElementById('btl-enemy-'+enemy.id);
  if(enemyEl && allyEl){
    const er = enemyEl.getBoundingClientRect();
    const ar = allyEl.getBoundingClientRect();
    const proj = document.createElement('div');
    proj.style.cssText = `position:fixed;
      left:${er.left+er.width/2}px;top:${er.top+er.height/2}px;
      width:14px;height:14px;border-radius:50%;pointer-events:none;
      background:${col};box-shadow:0 0 12px ${col},0 0 24px ${col}88;
      z-index:400;transform:translate(-50%,-50%);
      transition:left .22s cubic-bezier(.3,.1,.5,.9),top .22s cubic-bezier(.3,.1,.5,.9),
                 transform .22s,opacity .15s;
      font-size:14px;display:flex;align-items:center;justify-content:center;color:white;`;
    document.body.appendChild(proj);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      proj.style.left = (ar.left+ar.width/2)+'px';
      proj.style.top  = (ar.top+ar.height/2)+'px';
      proj.style.transform='translate(-50%,-50%) scale(2.2)';
    }));
    setTimeout(()=>{ proj.style.opacity='0'; proj.style.transform='translate(-50%,-50%) scale(3.5)'; setTimeout(()=>proj.remove(),200); }, 210);
  }

  // ── LAYER 2+3: On impact — shake, flash, shatter, crack, red vignette ──
  setTimeout(()=>{
    // Shake
    allyEl.classList.remove('ally-hit-anim');
    void allyEl.offsetWidth;
    allyEl.classList.add('ally-hit-anim');
    setTimeout(()=>allyEl.classList.remove('ally-hit-anim'), 520);

    allyEl.style.position='relative';

    // Shatter glow (layer 2)
    const sh = document.createElement('div');
    sh.className='vfx-ally-shatter';
    allyEl.appendChild(sh);
    setTimeout(()=>sh.remove(),560);

    // Crack sweep (layer 3a)
    const cr = document.createElement('div');
    cr.className='vfx-ally-crack';
    allyEl.appendChild(cr);
    setTimeout(()=>cr.remove(),500);

    // Red vignette overlay (layer 3b)
    const rv = document.createElement('div');
    rv.className='vfx-ally-redvign';
    allyEl.appendChild(rv);
    setTimeout(()=>rv.remove(),650);

    // Hit icon (layer 3c)
    const mark = document.createElement('div');
    mark.className='vfx-ally-mark';
    mark.style.cssText=`background:${col}18;border:2px solid ${col}66;box-shadow:0 0 18px ${col}44;`;
    mark.textContent = ev.icon;
    allyEl.appendChild(mark);
    setTimeout(()=>mark.remove(),680);

    // Canvas particles burst
    const pos = getElemCenter(allyEl);
    if(pos && ev.prt){
      emitParticles(pos.x,pos.y,ev.prt.count,ev.prt.color,{speed:ev.prt.speed||4,size:ev.prt.size||5,glow:ev.prt.glow||false,life:40});
      emitParticles(pos.x,pos.y,Math.floor(ev.prt.count*.4),'#ffffff',{speed:(ev.prt.speed||4)*.5,size:2,life:25});
    }

    // Screen hit flash (red vignette edge)
    screenVignette(ev.screenColor||'rgba(150,0,0,.2)', 400);
    if(ev.shake) screenShake(ev.shake);
  }, 210);
}

function startBattleLoop(){
  const canvas=document.getElementById('btl-vfx-canvas');
  if(!canvas) return;
  const ctx=canvas.getContext('2d');
  let t=0;
  function loop(){
    if(!battleState){ ctx.clearRect(0,0,canvas.width,canvas.height); battleRAF=requestAnimationFrame(loop); return; }
    canvas.width=canvas.offsetWidth; canvas.height=canvas.offsetHeight;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    t+=.06;

    // ── Draw VFX particles ──
    vfxParticles = vfxParticles.filter(p=>{
      p.x+=p.vx; p.y+=p.vy; p.vy+=p.gravity||0.08; p.life--;
      if(p.life<=0) return false;
      const alpha=Math.min(1,p.life/p.maxLife*1.4);
      ctx.save();
      if(p.glow){ctx.shadowBlur=4;ctx.shadowColor=p.color;}
      ctx.globalAlpha=alpha;
      ctx.fillStyle=p.color;
      ctx.beginPath();
      ctx.arc(p.x,p.y,Math.max(.5,p.r*(p.life/p.maxLife)),0,Math.PI*2);
      ctx.fill();
      ctx.restore();
      return true;
    });

    // Target pulse
    if(!battleState.inTargeting && battleState.phase==='player'){
      const alive=battleState.enemies.filter(e=>e.isAlive);
      const tgt=alive[battleState.targetIdx];
      if(tgt){
        const el=document.getElementById('btl-enemy-'+tgt.id);
        if(el){
          const er=el.getBoundingClientRect();
          const cr=canvas.getBoundingClientRect();
          const cx=er.left-cr.left+er.width/2;
          const cy=er.top-cr.top+er.height*.3;
          const alpha=.10+Math.sin(t)*.06;
          ctx.beginPath();
          ctx.arc(cx,cy,er.width*.55+Math.sin(t)*4,0,Math.PI*2);
          ctx.strokeStyle=`rgba(255,220,80,${alpha})`;
          ctx.lineWidth=1.5; ctx.stroke();
        }
      }
    }

    // Active char glow
    const activeChar=battleState.currentUnit;
    if(activeChar&&battleState.party.includes(activeChar)){
      const aliveP=battleState.party.filter(c=>c&&c.isAlive);
      const idx=aliveP.indexOf(activeChar);
      const allyEls=document.querySelectorAll('.btl-ally');
      if(allyEls[idx]){
        const ar=allyEls[idx].getBoundingClientRect();
        const cr=canvas.getBoundingClientRect();
        const cx=ar.left-cr.left+ar.width/2;
        const cy=ar.top-cr.top+ar.height*.5;
        const col=ELEM_COLORS[activeChar.element]||'#888';
        const r=parseInt(col.slice(1,3),16),g=parseInt(col.slice(3,5),16),b=parseInt(col.slice(5,7),16);
        const alpha=.06+Math.sin(t*.8)*.04;
        const grad=ctx.createRadialGradient(cx,cy,0,cx,cy,ar.width*.8);
        grad.addColorStop(0,`rgba(${r},${g},${b},${alpha})`);
        grad.addColorStop(1,'transparent');
        ctx.fillStyle=grad; ctx.beginPath(); ctx.arc(cx,cy,ar.width*.8,0,Math.PI*2); ctx.fill();
      }
    }
    battleRAF=requestAnimationFrame(loop);
  }
  vfxParticles=[];
  if(battleRAF) cancelAnimationFrame(battleRAF);
  loop();
}

// Hook navigate to init battle
// battle init hook is inside data-action handler

// ═══════════════════════════════════════════════════════════
// RAIDEN VFX — Lightning · Erudition
// raidenStrikeVFX  — базовая: молниевый укол ~320ms
// raidenBlastVFX   — навык: двойной разряд ~420ms
// raidenUltVFX     — ульта: гром по всему полю ~600ms
// raidenChainVFX   — цепная гроза: прыжок молнии ~280ms
// ═══════════════════════════════════════════════════════════
function _raidenEnvCenter(env, el){
  if(!env||!el) return null;
  const er=env.getBoundingClientRect(), r=el.getBoundingClientRect();
  if(!er.width) return null;
  return {x:r.left-er.left+r.width*.5, y:r.top-er.top+r.height*.4};
}

// Молния-зигзаг между двумя точками
function _raidenBolt(env, x1, y1, x2, y2, col, width, dur, delay=0){
  setTimeout(()=>{
    const segs = 7 + Math.floor(Math.random()*4);
    const points = [[x1,y1]];
    const dx=(x2-x1)/(segs), dy=(y2-y1)/(segs);
    const perp = Math.sqrt(dx*dx+dy*dy)*0.35;
    for(let i=1;i<segs;i++){
      const bx = x1+dx*i + (Math.random()-.5)*perp*2;
      const by = y1+dy*i + (Math.random()-.5)*perp*1.2;
      points.push([bx,by]);
    }
    points.push([x2,y2]);
    // SVG наложение
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const er=env.getBoundingClientRect();
    svg.style.cssText=`position:absolute;left:0;top:0;width:${er.width}px;height:${er.height}px;pointer-events:none;z-index:82;opacity:0;`;
    const path=document.createElementNS('http://www.w3.org/2000/svg','polyline');
    path.setAttribute('points', points.map(p=>p.join(',')).join(' '));
    path.setAttribute('fill','none');
    path.setAttribute('stroke',col);
    path.setAttribute('stroke-width', width||2);
    path.setAttribute('stroke-linecap','round');
    path.setAttribute('stroke-linejoin','round');
    path.setAttribute('filter',`drop-shadow(0 0 3px ${col})`);
    svg.appendChild(path);
    // Вторая более тонкая белая копия
    const path2=path.cloneNode();
    path2.setAttribute('stroke','#ffffff');
    path2.setAttribute('stroke-width',(width||2)*0.4);
    path2.setAttribute('opacity','0.7');
    svg.appendChild(path2);
    env.appendChild(svg);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ svg.style.opacity='1'; }));
    setTimeout(()=>{ svg.style.transition='opacity .12s'; svg.style.opacity='0'; }, dur*0.55);
    setTimeout(()=>svg.remove(), dur+100);
  }, delay);
}

// Электрический контакт-взрыв
function _raidenContact(env, x, y, col, sz=1.8){
  const size = 60*sz;
  const d=document.createElement('div');
  d.style.cssText=`position:absolute;width:${size}px;height:${size}px;border-radius:50%;
    pointer-events:none;z-index:83;
    left:${x-size/2}px;top:${y-size/2}px;
    background:radial-gradient(circle,#ffffff 0%,${col} 30%,${col}44 60%,transparent 80%);
    opacity:0;`;
  env.appendChild(d);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    d.style.transition='opacity .06s,transform .18s ease-out';
    d.style.opacity='0.95';
    d.style.transform='scale(1.5)';
  }));
  setTimeout(()=>{ d.style.opacity='0'; d.style.transition='opacity .14s'; },90);
  setTimeout(()=>d.remove(),250);
}

// Электрические искры разлетаются от точки
function _raidenSparks(env, x, y, col, n=12){
  for(let i=0;i<n;i++){
    const ang=(i/n)*Math.PI*2+(Math.random()-.5)*.5;
    const spd=30+Math.random()*50;
    const p=document.createElement('div');
    p.style.cssText=`position:absolute;width:2px;height:${4+Math.random()*5}px;
      border-radius:1px;background:${col};pointer-events:none;z-index:81;
      left:${x}px;top:${y}px;`;
    env.appendChild(p);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      p.style.transition='transform .35s ease-out,opacity .28s ease-in .07s';
      p.style.transform=`translate(${Math.cos(ang)*spd}px,${Math.sin(ang)*spd}px) rotate(${ang*57}deg) scale(0)`;
      p.style.opacity='0';
    }));
    setTimeout(()=>p.remove(),420);
  }
}

// ── БАЗОВАЯ: молниевый укол ──────────────────────────────────
function raidenStrikeVFX(casterEl, targetEl, onImpact){
  if(!targetEl){ if(onImpact) onImpact(); return; }
  const env=document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return; }
  const src=_raidenEnvCenter(env,casterEl);
  const dst=_raidenEnvCenter(env,targetEl);
  if(!dst){ if(onImpact) onImpact(); return; }
  const s=src||{x:dst.x-280,y:dst.y+50};
  const IMPACT=320;

  // Один зигзаг-болт
  _raidenBolt(env,s.x,s.y,dst.x,dst.y,'#cc44ff',2.5,IMPACT);
  // Второй тонкий чуть смещённый
  setTimeout(()=>_raidenBolt(env,s.x,s.y+6,dst.x,dst.y+4,'#ee88ff',1.2,240),60);

  setTimeout(()=>{
    _raidenContact(env,dst.x,dst.y,'#cc44ff',1.6);
    _raidenSparks(env,dst.x,dst.y,'#cc44ff',10);
    emitParticles(dst.x,dst.y,12,'#cc44ff',{speed:5,size:4,glow:true,life:30});
    screenVignette('rgba(120,0,200,.15)',280);
    if(onImpact) onImpact();
  },IMPACT);
}

// ── НАВЫК: двойной разряд — широкий blast ───────────────────
function raidenBlastVFX(casterEl, targetEl, onImpact){
  if(!targetEl){ if(onImpact) onImpact(); return; }
  const env=document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return; }
  const src=_raidenEnvCenter(env,casterEl);
  const dst=_raidenEnvCenter(env,targetEl);
  if(!dst){ if(onImpact) onImpact(); return; }
  const s=src||{x:dst.x-280,y:dst.y+50};
  const IMPACT=420;

  // Три болта веером
  const spread=[-14,0,14];
  spread.forEach((off,i)=>{
    setTimeout(()=>{
      _raidenBolt(env,s.x,s.y+off,dst.x,dst.y+off*0.3,'#cc44ff',i===1?3:1.5,IMPACT-i*40,0);
    },i*45);
  });

  // Нарастающая аура на кастере
  if(casterEl){
    const aura=document.createElement('div');
    aura.style.cssText=`position:absolute;inset:-8px;border-radius:inherit;
      background:radial-gradient(circle,#cc44ff22 0%,transparent 70%);
      pointer-events:none;z-index:60;opacity:0;transition:opacity .15s;`;
    casterEl.appendChild(aura);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ aura.style.opacity='1'; }));
    setTimeout(()=>{ aura.style.opacity='0'; },IMPACT-80);
    setTimeout(()=>aura.remove(),IMPACT+120);
  }

  setTimeout(()=>{
    _raidenContact(env,dst.x,dst.y,'#cc44ff',2.2);
    _raidenSparks(env,dst.x,dst.y,'#ee66ff',16);
    // Кольцо электрического взрыва
    const ring=document.createElement('div');
    const rsz=24;
    ring.style.cssText=`position:absolute;left:${dst.x-rsz/2}px;top:${dst.y-rsz/2}px;
      width:${rsz}px;height:${rsz}px;border-radius:50%;
      border:2.5px solid #cc44ff;pointer-events:none;z-index:82;opacity:0.9;`;
    env.appendChild(ring);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      ring.style.transition='transform .35s ease-out,opacity .35s ease-out';
      ring.style.transform='scale(5)'; ring.style.opacity='0';
    }));
    setTimeout(()=>ring.remove(),400);

    emitParticles(dst.x,dst.y,22,'#cc44ff',{speed:7,size:5,glow:true,life:40});
    emitParticles(dst.x,dst.y,8,'#ffffff',{speed:4,size:2,life:28});
    screenFlash('rgba(180,60,255,.3)',140);
    screenShake(3);
    if(onImpact) onImpact();
  },IMPACT);
}

// ── УЛЬТА: гром по всему полю ────────────────────────────────
function raidenUltVFX(casterEl, onImpact){
  const env=document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return; }
  const src=_raidenEnvCenter(env,casterEl);
  const BUILDUP=380;

  // Кастер светится пурпурным
  if(casterEl){
    const glow=document.createElement('div');
    glow.style.cssText=`position:absolute;inset:-16px;border-radius:inherit;
      background:radial-gradient(circle,#cc44ff44 0%,transparent 70%);
      pointer-events:none;z-index:60;opacity:0;transition:opacity .2s;`;
    casterEl.appendChild(glow);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ glow.style.opacity='1'; }));
    setTimeout(()=>{ glow.style.opacity='0'; },BUILDUP+200);
    setTimeout(()=>glow.remove(),BUILDUP+450);
  }

  // Вертикальные молнии падают на каждого врага
  if(battleState){
    const enemies=battleState.enemies.filter(e=>e.isAlive);
    enemies.forEach((enemy,ei)=>{
      const tEl=document.getElementById('btl-enemy-'+enemy.id);
      if(!tEl) return;
      const dst=_raidenEnvCenter(env,tEl);
      if(!dst) return;

      setTimeout(()=>{
        // Падающая молния сверху
        const topY=-30;
        _raidenBolt(env,dst.x+(Math.random()-0.5)*20,topY,dst.x,dst.y,'#dd55ff',3,220);
        setTimeout(()=>_raidenBolt(env,dst.x+(Math.random()-0.5)*15,topY,dst.x,dst.y,'#ffffff',1.2,180),40);

        setTimeout(()=>{
          _raidenContact(env,dst.x,dst.y,'#cc44ff',2.5);
          _raidenSparks(env,dst.x,dst.y,'#ee66ff',14);
          emitParticles(dst.x,dst.y,16,'#cc44ff',{speed:6,size:5,glow:true,life:38});
        },220);
      }, BUILDUP + ei*120);
    });
  }

  // Финальная вспышка + тряска
  setTimeout(()=>{
    screenFlash('rgba(200,100,255,.65)',200,0.65);
    screenShake(6);
    setTimeout(()=>screenFlash('rgba(255,255,255,.35)',80),120);
    if(onImpact) onImpact();
  }, BUILDUP+60);
}

// ── ЦЕПНАЯ ГРОЗА: молния прыгает к цели ─────────────────────
function raidenChainVFX(casterEl, targetEl, onImpact){
  if(!targetEl){ if(onImpact) onImpact(); return; }
  const env=document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return; }
  const src=_raidenEnvCenter(env,casterEl);
  const dst=_raidenEnvCenter(env,targetEl);
  if(!dst){ if(onImpact) onImpact(); return; }
  const s=src||{x:dst.x-260,y:dst.y+40};
  const IMPACT=260;

  // Два быстрых болта
  _raidenBolt(env,s.x,s.y,dst.x,dst.y,'#ffaa33',2,IMPACT);
  setTimeout(()=>_raidenBolt(env,s.x,s.y+8,dst.x,dst.y+5,'#ffffff',1,180),30);

  setTimeout(()=>{
    _raidenContact(env,dst.x,dst.y,'#ffaa33',1.4);
    _raidenSparks(env,dst.x,dst.y,'#ffcc55',8);
    emitParticles(dst.x,dst.y,10,'#ffaa33',{speed:5,size:4,glow:true,life:28});
    if(onImpact) onImpact();
  },IMPACT);
}

// ═══════════════════════════════════════════════════════════
// EMBER VFX — Fire · Nihility
// basic  — огненный шар летит к цели            ~360ms
// skill  — волна огня расходится по полю        ~400ms
// ult    — феникс взлетает и падает баунсом     ~500ms
// bounce — маленький огненный искровой снаряд   ~220ms
// ═══════════════════════════════════════════════════════════
function emberVFX(skill, casterEl, targetEl, onImpact){
  if(!targetEl){ if(onImpact) onImpact(); return; }
  const env=document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return; }
  function center(el){
    if(!el) return null;
    const er=env.getBoundingClientRect(),r=el.getBoundingClientRect();
    if(!er.width) return null;
    return {x:r.left-er.left+r.width*.5,y:r.top-er.top+r.height*.4};
  }
  const dst=center(targetEl);
  const src=casterEl?center(casterEl):{x:dst.x-270,y:dst.y+50};
  if(!dst){ if(onImpact) onImpact(); return; }

  function fireBall(x1,y1,x2,y2,sz,col,dur,cb){
    const ball=document.createElement('div');
    ball.style.cssText=`position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;
      background:radial-gradient(circle,#ffe566 0%,${col} 50%,${col}00 100%);
      pointer-events:none;z-index:65;opacity:0;
      left:${x1-sz/2}px;top:${y1-sz/2}px;`;
    env.appendChild(ball);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      ball.style.transition=`left ${dur}ms cubic-bezier(.25,0,.55,1),top ${dur}ms cubic-bezier(.25,0,.55,1),opacity 60ms`;
      ball.style.opacity='1';
      ball.style.left=(x2-sz/2)+'px';
      ball.style.top=(y2-sz/2)+'px';
    }));
    setTimeout(()=>{ ball.style.opacity='0'; ball.style.transition='opacity .1s'; },dur);
    setTimeout(()=>{ ball.remove(); if(cb) cb(); },dur+50);
  }

  function fireImpact(x,y,big){
    const sz=big?90:55;
    const d=document.createElement('div');
    d.style.cssText=`position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;
      pointer-events:none;z-index:83;
      left:${x-sz/2}px;top:${y-sz/2}px;
      background:radial-gradient(circle,#fff9e0 0%,#ff6600 35%,#ff220055 70%,transparent 100%);
      opacity:0;`;
    env.appendChild(d);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      d.style.transition='opacity .07s,transform .22s ease-out';
      d.style.opacity='0.95';d.style.transform='scale(1.4)';
    }));
    setTimeout(()=>{d.style.opacity='0';d.style.transition='opacity .18s';},100);
    setTimeout(()=>d.remove(),280);
    emitParticles(x,y,big?18:10,'#ff6600',{speed:big?7:4,size:big?5:3,glow:true,life:big?40:25});
    if(big){
      screenFlash('rgba(255,100,0,.3)',150);
      screenShake(3);
    }
  }

  if(skill==='basic'){
    const IMPACT=360;
    fireBall(src.x,src.y,dst.x,dst.y,18,'#ff5500',IMPACT,null);
    setTimeout(()=>{ fireImpact(dst.x,dst.y,false); if(onImpact) onImpact(); },IMPACT);

  } else if(skill==='skill'){
    // Волна огня с кастера расходится по всем врагам
    if(casterEl){
      const aura=document.createElement('div');
      aura.style.cssText=`position:absolute;inset:-10px;border-radius:inherit;
        background:radial-gradient(circle,#ff440033 0%,transparent 70%);
        pointer-events:none;z-index:60;opacity:0;transition:opacity .18s;`;
      casterEl.appendChild(aura);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{aura.style.opacity='1';}));
      setTimeout(()=>{aura.style.opacity='0';},320);
      setTimeout(()=>aura.remove(),520);
    }
    const IMPACT=320;
    // Волна-кольцо
    const ring=document.createElement('div');
    const rs=20;
    ring.style.cssText=`position:absolute;left:${src.x-rs/2}px;top:${src.y-rs/2}px;
      width:${rs}px;height:${rs}px;border-radius:50%;
      border:3px solid #ff6600;pointer-events:none;z-index:64;opacity:0.9;`;
    env.appendChild(ring);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      ring.style.transition=`transform ${IMPACT}ms ease-out,opacity ${IMPACT}ms ease-out`;
      ring.style.transform='scale(18)';ring.style.opacity='0';
    }));
    setTimeout(()=>ring.remove(),IMPACT+100);
    setTimeout(()=>{ fireImpact(dst.x,dst.y,true); if(onImpact) onImpact(); },IMPACT);

  } else if(skill==='ult'){
    // Феникс: кастер вспыхивает, шар летит вверх и падает
    const RISE=280, FALL=220, IMPACT=RISE+FALL;
    if(casterEl){
      const fl=document.createElement('div');
      fl.style.cssText=`position:absolute;inset:-14px;border-radius:inherit;
        background:radial-gradient(circle,#ff880044 0%,transparent 65%);
        pointer-events:none;z-index:60;opacity:0;transition:opacity .18s;`;
      casterEl.appendChild(fl);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{fl.style.opacity='1';}));
      setTimeout(()=>{fl.style.opacity='0';},RISE);
      setTimeout(()=>fl.remove(),RISE+250);
    }
    const ball=document.createElement('div');
    ball.style.cssText=`position:absolute;width:24px;height:24px;border-radius:50%;
      background:radial-gradient(circle,#fffacc 0%,#ff8800 45%,#ff330000 100%);
      pointer-events:none;z-index:66;opacity:0;
      left:${src.x-12}px;top:${src.y-12}px;`;
    env.appendChild(ball);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      ball.style.transition=`left ${RISE}ms ease-out,top ${RISE}ms ease-out,opacity 80ms`;
      ball.style.opacity='1';
      ball.style.left=(dst.x-12)+'px';
      ball.style.top=(dst.y-80)+'px'; // летит чуть выше цели
    }));
    setTimeout(()=>{
      ball.style.transition=`top ${FALL}ms cubic-bezier(.4,0,.8,1),opacity .08s ease-in ${FALL-40}ms`;
      ball.style.top=(dst.y-12)+'px';
    },RISE);
    setTimeout(()=>{ball.style.opacity='0';},IMPACT-30);
    setTimeout(()=>ball.remove(),IMPACT+80);
    setTimeout(()=>{ fireImpact(dst.x,dst.y,true); if(onImpact) onImpact(); },IMPACT);

  } else if(skill==='bounce'){
    const IMPACT=220;
    fireBall(src.x,src.y,dst.x,dst.y,12,'#ff4400',IMPACT,null);
    setTimeout(()=>{ fireImpact(dst.x,dst.y,false); if(onImpact) onImpact(); },IMPACT);
  }
}

// ═══════════════════════════════════════════════════════════
// FROSTBITE VFX — Ice · Destruction
// basic  — ледяной шип летит к цели             ~360ms
// skill  — цепная вспышка льда на цель          ~420ms
// ult    — ледяной столп рушится сверху         ~520ms
// ═══════════════════════════════════════════════════════════
function frostbiteVFX(skill, casterEl, targetEl, onImpact){
  if(!targetEl){ if(onImpact) onImpact(); return; }
  const env=document.getElementById('btl-env');
  if(!env){ if(onImpact) onImpact(); return; }
  function center(el){
    if(!el) return null;
    const er=env.getBoundingClientRect(),r=el.getBoundingClientRect();
    if(!er.width) return null;
    return {x:r.left-er.left+r.width*.5,y:r.top-er.top+r.height*.4};
  }
  const dst=center(targetEl);
  const src=casterEl?center(casterEl):{x:dst.x-270,y:dst.y+50};
  if(!dst){ if(onImpact) onImpact(); return; }

  function iceImpact(x,y,big){
    // Ледяные осколки
    for(let i=0;i<(big?12:7);i++){
      const sh=document.createElement('div');
      const ang=(i/(big?12:7))*Math.PI*2+(Math.random()-.5)*.5;
      const spd=20+Math.random()*(big?40:25);
      sh.style.cssText=`position:absolute;width:${2+Math.random()*3}px;height:${5+Math.random()*9}px;
        border-radius:1px;background:linear-gradient(180deg,#eef6ff,#88ccff,#4488ff88);
        pointer-events:none;z-index:62;left:${x}px;top:${y}px;`;
      env.appendChild(sh);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        sh.style.transition='transform .4s ease-out,opacity .35s ease-in .06s';
        sh.style.transform=`translate(${Math.cos(ang)*spd}px,${Math.sin(ang)*spd}px) rotate(${Math.random()*300}deg) scale(0)`;
        sh.style.opacity='0';
      }));
      setTimeout(()=>sh.remove(),460);
    }
    // Контакт
    const d=document.createElement('div');
    const sz=big?85:50;
    d.style.cssText=`position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;
      pointer-events:none;z-index:83;
      left:${x-sz/2}px;top:${y-sz/2}px;
      background:radial-gradient(circle,#eef6ff 0%,#88ccff 40%,#4488ff22 70%,transparent 100%);
      opacity:0;`;
    env.appendChild(d);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      d.style.transition='opacity .07s,transform .2s ease-out';
      d.style.opacity='0.9';d.style.transform='scale(1.4)';
    }));
    setTimeout(()=>{d.style.opacity='0';d.style.transition='opacity .18s';},100);
    setTimeout(()=>d.remove(),280);
    emitParticles(x,y,big?16:9,'#88ccff',{speed:big?6:4,size:big?4:3,gravity:-0.02,life:big?38:24});
    if(big){ screenFlash('rgba(136,204,255,.35)',150); screenShake(3); }
  }

  if(skill==='basic'){
    const IMPACT=360;
    const ang=Math.atan2(dst.y-src.y,dst.x-src.x);
    const len=Math.hypot(dst.x-src.x,dst.y-src.y);
    const spike=document.createElement('div');
    spike.style.cssText=`position:absolute;width:${len*.55}px;height:4px;
      background:linear-gradient(90deg,#88ccff00,#aaddff,#eef6ff,#4488ff44);
      border-radius:0 2px 2px 0;pointer-events:none;z-index:65;opacity:0;
      left:${src.x}px;top:${src.y-2}px;
      transform-origin:0 50%;transform:rotate(${ang}rad) scaleX(0);`;
    env.appendChild(spike);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      spike.style.transition=`transform ${IMPACT}ms cubic-bezier(.2,0,.55,1),opacity 50ms`;
      spike.style.opacity='0.9';spike.style.transform=`rotate(${ang}rad) scaleX(1)`;
    }));
    setTimeout(()=>{spike.style.opacity='0';spike.style.transition='opacity .12s';},IMPACT);
    setTimeout(()=>spike.remove(),IMPACT+150);
    setTimeout(()=>{ iceImpact(dst.x,dst.y,false); if(onImpact) onImpact(); },IMPACT);

  } else if(skill==='skill'){
    // Цепная вспышка: кольца льда расходятся
    const IMPACT=420;
    for(let r=0;r<3;r++){
      setTimeout(()=>{
        const ring=document.createElement('div');
        const rs=14+r*10;
        ring.style.cssText=`position:absolute;left:${src.x-rs/2}px;top:${src.y-rs/2}px;
          width:${rs}px;height:${rs}px;border-radius:50%;
          border:2px solid ${r===0?'#eef6ff':'#88ccff'};pointer-events:none;z-index:63;opacity:0.85;`;
        env.appendChild(ring);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          ring.style.transition=`transform ${IMPACT*.7}ms ease-out,opacity ${IMPACT*.7}ms ease-out`;
          ring.style.transform='scale(5.5)';ring.style.opacity='0';
        }));
        setTimeout(()=>ring.remove(),IMPACT+80);
      },r*60);
    }
    // Шип летит к цели
    const ang2=Math.atan2(dst.y-src.y,dst.x-src.x);
    const len2=Math.hypot(dst.x-src.x,dst.y-src.y);
    setTimeout(()=>{
      const sp2=document.createElement('div');
      sp2.style.cssText=`position:absolute;width:${len2*.6}px;height:5px;
        background:linear-gradient(90deg,#aaddff00,#ccecff,#eef6ff 60%,#4488ff44);
        border-radius:0 2px 2px 0;pointer-events:none;z-index:65;opacity:0;
        left:${src.x}px;top:${src.y-2.5}px;
        transform-origin:0 50%;transform:rotate(${ang2}rad) scaleX(0);`;
      env.appendChild(sp2);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        sp2.style.transition=`transform ${IMPACT*.6}ms cubic-bezier(.2,0,.6,1),opacity 50ms`;
        sp2.style.opacity='0.9';sp2.style.transform=`rotate(${ang2}rad) scaleX(1)`;
      }));
      setTimeout(()=>{sp2.style.opacity='0';sp2.style.transition='opacity .12s';},IMPACT*.6);
      setTimeout(()=>sp2.remove(),IMPACT);
    },120);
    setTimeout(()=>{ iceImpact(dst.x,dst.y,true); if(onImpact) onImpact(); },IMPACT);

  } else if(skill==='ult'){
    // Столп льда падает сверху
    const BUILDUP=300, FALL=220, IMPACT=BUILDUP+FALL;
    if(casterEl){
      const gl=document.createElement('div');
      gl.style.cssText=`position:absolute;inset:-12px;border-radius:inherit;
        background:radial-gradient(circle,#88ccff22 0%,transparent 65%);
        pointer-events:none;z-index:60;opacity:0;transition:opacity .2s;`;
      casterEl.appendChild(gl);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{gl.style.opacity='1';}));
      setTimeout(()=>{gl.style.opacity='0';},BUILDUP);
      setTimeout(()=>gl.remove(),BUILDUP+280);
    }
    // Тень под целью нарастает
    const shadow=document.createElement('div');
    shadow.style.cssText=`position:absolute;left:${dst.x-20}px;top:${dst.y+16}px;
      width:40px;height:8px;border-radius:50%;
      background:radial-gradient(ellipse,#4488ff44 0%,transparent 75%);
      pointer-events:none;z-index:55;opacity:0;`;
    env.appendChild(shadow);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      shadow.style.transition=`opacity ${BUILDUP}ms ease-out,width ${BUILDUP}ms ease-out,left ${BUILDUP}ms ease-out`;
      shadow.style.opacity='1';shadow.style.width='70px';shadow.style.left=(dst.x-35)+'px';
    }));
    setTimeout(()=>{shadow.style.opacity='0';shadow.style.transition='opacity .3s';},IMPACT+100);
    setTimeout(()=>shadow.remove(),IMPACT+420);
    // Ледяной столп падает
    const pillar=document.createElement('div');
    const pH=70;
    pillar.style.cssText=`position:absolute;left:${dst.x-12}px;top:${dst.y-pH-90}px;
      width:24px;height:${pH}px;
      background:linear-gradient(180deg,#eef6ff 0%,#aaddff 35%,#4488ff 70%,#aaddff44 100%);
      clip-path:polygon(30% 0%,70% 0%,100% 100%,0% 100%);
      pointer-events:none;z-index:66;opacity:0;`;
    env.appendChild(pillar);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{pillar.style.transition='opacity .14s';pillar.style.opacity='0.9';}));
    setTimeout(()=>{
      pillar.style.transition=`top ${FALL}ms cubic-bezier(.4,0,.8,1),opacity .08s ease-in ${FALL-40}ms`;
      pillar.style.top=(dst.y-pH+16)+'px';
    },BUILDUP);
    setTimeout(()=>{pillar.style.opacity='0';},IMPACT-20);
    setTimeout(()=>pillar.remove(),IMPACT+100);
    setTimeout(()=>{ iceImpact(dst.x,dst.y,true); if(onImpact) onImpact(); },IMPACT);
  }
}
