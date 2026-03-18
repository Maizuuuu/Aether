// ═══════════════════════ CHARACTER BROWSER ═══════════════════════
let selectedChar=null;
let activeTab='character';
let allStatsOpen=false;

function renderCharBrowser(){
  const scroll=document.getElementById('cb-icon-scroll');
  scroll.innerHTML='';
  const sorted=[...CHARACTERS].sort((a,b)=>ELEM_ORDER.indexOf(a.element)-ELEM_ORDER.indexOf(b.element)||a.name.localeCompare(b.name));
  sorted.forEach((c,i)=>{
    const col=ELEM_COLORS[c.element]||'#888';
    const ic=document.createElement('div');
    ic.className='char-icon'+(selectedChar&&selectedChar.name===c.name?' selected':'');
    ic.innerHTML=`<div class="ci-avatar" style="color:${col};border-color:${col}">${c.name[0]}</div><div class="ci-name">${c.name}</div><div class="ci-elem-dot" style="background:${col}"></div>`;
    ic.addEventListener('click',()=>selectChar(c));
    scroll.appendChild(ic);
    if(i===0&&!selectedChar)setTimeout(()=>selectChar(c),80);
  });
}

function selectChar(c){
  selectedChar=c;
  document.querySelectorAll('.char-icon').forEach(el=>{
    el.classList.toggle('selected',el.querySelector('.ci-name').textContent===c.name);
  });
  document.getElementById('cb-nochar').style.display='none';
  switchCbTab(activeTab);
}

// Tab order for slide direction
const TAB_ORDER = ['character','upgrade','skills','weapon','gear'];

function switchCbTab(tab, skipAnim){
  const prevTab = activeTab;
  activeTab=tab;
  document.querySelectorAll('.cbn-btn').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));

  // Close skill popup if open
  document.getElementById('csk-popup').style.display='none';

  const panels = {
    character: document.getElementById('cb-tab-character'),
    upgrade: document.getElementById('cb-tab-upgrade'),
    skills: document.getElementById('cb-tab-skills'),
    weapon: document.getElementById('cb-tab-weapon'),
    other: document.getElementById('cb-tab-other'),
  };

  // Determine slide direction
  const prevIdx = TAB_ORDER.indexOf(prevTab);
  const nextIdx = TAB_ORDER.indexOf(tab);
  const goRight = nextIdx >= prevIdx;

  // Find currently visible panel and animate it out
  const outClass = goRight ? 'cb-tab-slide-out-left' : 'cb-tab-slide-out-right';
  const inClass  = goRight ? 'cb-tab-slide-in-left' : 'cb-tab-slide-in-right';
  const avatarInClass = goRight ? 'avatar-enter-right' : 'avatar-enter-left';

  // Hide all
  function showPanel(id){
    Object.values(panels).forEach(p=>{if(p)p.style.display='none';});
    document.getElementById('cb-nochar').style.display='none';
    if(!selectedChar){document.getElementById('cb-nochar').style.display='flex';return false;}
    const el = document.getElementById(id);
    if(!el) return false;
    el.style.display='flex';
    if(!skipAnim && prevTab !== tab){
      el.classList.remove('cb-tab-slide-in-left','cb-tab-slide-in-right','cb-tab-slide-out-left','cb-tab-slide-out-right');
      void el.offsetWidth;
      el.classList.add(inClass);
      el.addEventListener('animationend',()=>el.classList.remove(inClass),{once:true});
    }
    return true;
  }

  if(tab==='character'){
    if(showPanel('cb-tab-character')){
      renderCharDetails(selectedChar);
      const av = document.getElementById('cbv-avatar');
      av.classList.remove('avatar-enter-right','avatar-enter-left'); void av.offsetWidth;
      if(!skipAnim) av.classList.add(avatarInClass);
    }
  } else if(tab==='upgrade'){
    if(showPanel('cb-tab-upgrade')){
      renderUpgradePanel(selectedChar);
      const av = document.getElementById('cup-avatar');
      av.classList.remove('avatar-enter-right','avatar-enter-left'); void av.offsetWidth;
      if(!skipAnim) av.classList.add(avatarInClass);
    }
  } else if(tab==='skills'){
    if(showPanel('cb-tab-skills')){
      renderSkillsPanel(selectedChar);
      const av = document.getElementById('csk-avatar');
      av.classList.remove('avatar-enter-right','avatar-enter-left'); void av.offsetWidth;
      if(!skipAnim) av.classList.add(avatarInClass);
    }
  } else if(tab==='weapon'){
    if(showPanel('cb-tab-weapon')){
      renderWeaponPanel(selectedChar);
    }
  } else if(tab==='gear'){
    showPanel('cb-tab-other');
    const _o=document.getElementById('cb-tab-other');
    if(_o){ _o.innerHTML=`<div class="cb-nochar-icon" style="font-size:16px">🔒</div><div style="font-family:'Cinzel',serif;font-size:16px;letter-spacing:.2em;color:var(--text-secondary)">Coming Soon</div><div class="ph-sub">This section is under development</div>`; _o.style.display='flex'; }
  }
}

function renderCharDetails(c){
  const col=ELEM_COLORS[c.element]||'#888';
  const avatar=document.getElementById('cbv-avatar');
  avatar.textContent=c.name[0];
  avatar.style.color=col; avatar.style.borderColor=col;
  document.getElementById('cbv-name').textContent=c.name;
  document.getElementById('cbv-level-badge').textContent='Lv. '+c.level;
  // Element
  document.getElementById('cbv-elem-icon').style.borderColor=col;
  document.getElementById('cbv-elem-icon').style.color=col;
  document.getElementById('cbv-elem-icon').textContent=ELEM_ICONS[c.element]||'✦';
  document.getElementById('cbv-elem-label').textContent=c.element;
  // Path
  document.getElementById('cbv-path-icon').textContent=PATH_ICONS[c.path]||'◈';
  document.getElementById('cbv-path-label').textContent=c.path;
  // Main stats
  const statsDiv=document.getElementById('cbv-stats');
  const maxBars={hp:3000,atk:400,def:500,spd:160};
  const main=[['HP',c.hp,maxBars.hp],['ATK',c.atk,maxBars.atk],['DEF',c.def,maxBars.def],['SPD',c.spd,maxBars.spd]];
  statsDiv.innerHTML=main.map(([label,val,mx])=>`
    <div class="cbv-stat-row"><span class="cbv-stat-label">${label}</span><span class="cbv-stat-value">${val}</span></div>
    <div class="cbv-stat-bar"><div class="cbv-stat-fill" style="width:${Math.min(100,val/mx*100).toFixed(1)}%;background:${col}"></div></div>
  `).join('');
  // All stats
  const allStats=[
    ['Max HP',c.hp],['ATK',c.atk],['DEF',c.def],['SPD',c.spd],
    ['Crit Rate',(c.critRate*100).toFixed(1)+'%'],['Crit DMG',(c.critDmg*100).toFixed(1)+'%'],
    ['Element',c.element],['Path',c.path],['Energy','0 / '+c.maxEnergy],
    ['Break Effect',(c.breakEffect*100).toFixed(0)+'%'],['Level',c.level],
  ];
  document.getElementById('cbv-allstats-body').innerHTML=allStats.map(([l,v])=>`
    <div class="cbv-as-row"><span class="cbv-as-label">${l}</span><span class="cbv-as-value">${v}</span></div>
  `).join('');
}

document.querySelectorAll('.cbn-btn').forEach(b=>b.addEventListener('click',()=>switchCbTab(b.dataset.tab)));

document.getElementById('cbv-more-btn').addEventListener('click',()=>{
  allStatsOpen=!allStatsOpen;
  document.getElementById('cbv-allstats').classList.toggle('open',allStatsOpen);
  document.getElementById('cbv-more-btn').textContent=allStatsOpen?'← Hide stats':'All stats  →';
});
document.getElementById('cbv-allstats-close').addEventListener('click',()=>{
  allStatsOpen=false;
  document.getElementById('cbv-allstats').classList.remove('open');
  document.getElementById('cbv-more-btn').textContent='All stats  →';
});

// Wheel scroll on icon bar
document.getElementById('cb-icon-scroll').addEventListener('wheel',e=>{e.preventDefault();e.currentTarget.scrollLeft+=e.deltaY*.6;},{passive:false});

// ═══════════════════════ SKILLS PANEL ═══════════════════════
// Skill levels per character (keyed by char name + skill type)
const skillLevels = {};
function getSkillLevel(charName, skillType){
  return skillLevels[charName+'_'+skillType] || 1;
}
function setSkillLevel(charName, skillType, val){
  skillLevels[charName+'_'+skillType] = val;
}

let activeSkillPopup = null; // 'basic' | 'skill' | 'ultimate' | 'talent'

function renderSkillsPanel(c){
  const col = ELEM_COLORS[c.element]||'#888';
  const av = document.getElementById('csk-avatar');
  av.textContent = c.name[0];
  av.style.color = col; av.style.borderColor = col;
  document.getElementById('csk-char-name').textContent = c.name;
  document.getElementById('csk-char-level').textContent = 'Lv. '+c.level;

  // Style center node with element color
  const cn = document.getElementById('csk-center-node');
  cn.style.borderColor = col; cn.style.color = col;
  cn.style.boxShadow = `0 0 12px ${col}44`;

  // Style each button with element color on hover via inline vars
  ['basic','skill','ultimate','talent'].forEach(type=>{
    const sk = c.skills[type];
    const lv = getSkillLevel(c.name, type);
    const btn = document.getElementById('csk-btn-'+mapSkillId(type));
    btn.style.setProperty('--el-col', col);
    btn.querySelector('.csk-btn-icon').textContent = sk.icon;
    btn.querySelector('.csk-btn-label').textContent = sk.name;
    btn.title = sk.name + ' (Lv.'+lv+')';
    // Add level indicator
    let lvDot = btn.querySelector('.csk-btn-lv');
    if(!lvDot){ lvDot = document.createElement('span'); lvDot.className='csk-btn-lv'; btn.appendChild(lvDot); }
    lvDot.textContent = 'Lv.'+lv;
    lvDot.style.cssText = `position:absolute;bottom:4px;right:6px;font-size:9px;font-family:'Cinzel',serif;color:${col};opacity:.8;`;
  });
}

function mapSkillId(type){
  return {basic:'basic',skill:'skill',ultimate:'ultimate',talent:'talent'}[type];
}
function mapSkillType(btnId){
  return {basic:'basic',skill:'skill',ultimate:'ultimate',talent:'talent'}[btnId];
}

function highlightNums(text){
  return text.replace(/\[([^\]]+)\]/g, '<span class="num">$1</span>');
}

function openSkillPopup(type){
  if(!selectedChar) return;
  activeSkillPopup = type;
  const sk = selectedChar.skills[type];
  const lv = getSkillLevel(selectedChar.name, type);
  const col = ELEM_COLORS[selectedChar.element]||'#888';
  const maxLv = 10;

  document.getElementById('csk-popup-icon').textContent = sk.icon;
  document.getElementById('csk-popup-icon').style.color = col;
  document.getElementById('csk-popup-title').textContent = sk.name;
  document.getElementById('csk-popup-lvbadge').textContent = 'Lv. '+lv;
  document.getElementById('csk-popup-lvbadge').style.borderColor = col;
  document.getElementById('csk-popup-lvbadge').style.color = col;
  document.getElementById('csk-popup-desc').innerHTML = highlightNums(sk.desc);

  // Style nums with element color
  document.querySelectorAll('#csk-popup-desc .num').forEach(el=>el.style.color=col);

  // Upgrade section
  document.getElementById('csk-pupg-cur').textContent = lv;
  const step = 1;
  const newLv = Math.min(maxLv, lv + step);
  document.getElementById('csk-pupg-next').textContent = newLv;
  const sl = document.getElementById('csk-pupg-slider');
  sl.max = Math.max(1, maxLv - lv);
  sl.value = 1;
  document.getElementById('csk-pupg-step-val').textContent = 1;
  updateSkillUpgradeCost(lv, 1);

  document.getElementById('csk-popup').style.display='flex';
}

function closeSkillPopup(e){
  if(e && e.target !== document.getElementById('csk-popup')) return;
  document.getElementById('csk-popup').style.display='none';
  activeSkillPopup = null;
}

function onSkillUpgradeSlider(val){
  const step = parseInt(val);
  document.getElementById('csk-pupg-step-val').textContent = step;
  if(!selectedChar || !activeSkillPopup) return;
  const lv = getSkillLevel(selectedChar.name, activeSkillPopup);
  const newLv = Math.min(10, lv + step);
  document.getElementById('csk-pupg-next').textContent = newLv;
  updateSkillUpgradeCost(lv, step);
}

function updateSkillUpgradeCost(lv, step){
  document.getElementById('csk-pupg-books').textContent = '×'+(step*3+lv);
  document.getElementById('csk-pupg-shards').textContent = '×'+(step*5);
  document.getElementById('csk-pupg-gold').textContent = ((lv * 400 + step * 300)).toLocaleString()+' gold';
}

function doSkillUpgrade(){
  if(!selectedChar || !activeSkillPopup) return;
  const step = parseInt(document.getElementById('csk-pupg-slider').value);
  const curLv = getSkillLevel(selectedChar.name, activeSkillPopup);
  const newLv = Math.min(10, curLv + step);
  if(newLv === curLv){ showNotif('Max skill level!'); return; }
  setSkillLevel(selectedChar.name, activeSkillPopup, newLv);
  // Update popup
  document.getElementById('csk-pupg-cur').textContent = newLv;
  document.getElementById('csk-popup-lvbadge').textContent = 'Lv. '+newLv;
  const sl = document.getElementById('csk-pupg-slider');
  sl.max = Math.max(1, 10 - newLv);
  sl.value = 1;
  document.getElementById('csk-pupg-step-val').textContent = 1;
  document.getElementById('csk-pupg-next').textContent = Math.min(10, newLv+1);
  updateSkillUpgradeCost(newLv, 1);
  // Refresh btn level
  renderSkillsPanel(selectedChar);
  showNotif(selectedChar.skills[activeSkillPopup].name+' → Lv. '+newLv);
  scheduleSave();
}

// ═══════════════════════ SETTINGS FUNCTIONALITY ═══════════════════════

// -- HUD toggles --
const hudState = {fps:false, damageNumbers:true, battleLog:true, turnOrder:true};

function toggleFps(on){
  hudState.fps = on;
  let fpsEl = document.getElementById('hud-fps');
  if(on){
    if(!fpsEl){
      fpsEl = document.createElement('div');
      fpsEl.id='hud-fps';
      fpsEl.style.cssText=`position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:200;
        font-family:'Cinzel',serif;font-size:11px;letter-spacing:.18em;
        color:var(--accent);background:var(--bg-panel);border:1px solid var(--border-accent);
        padding:4px 14px;border-radius:4px;pointer-events:none;
        box-shadow:0 0 12px var(--accent-glow);`;
      document.body.appendChild(fpsEl);
      let last=performance.now(),frames=0;
      function tick(){
        if(!hudState.fps){fpsEl.remove();return;}
        frames++;
        const now=performance.now();
        if(now-last>=500){
          const fps=(frames/((now-last)/1000)).toFixed(0);
          fpsEl.textContent=fps+' FPS';
          // Color: green>=55, yellow>=30, red<30
          if(fps>=55) fpsEl.style.color='var(--success)';
          else if(fps>=30) fpsEl.style.color='#e0c050';
          else fpsEl.style.color='var(--danger)';
          frames=0; last=now;
        }
        requestAnimationFrame(tick);
      }
      tick();
    }
  } else { if(fpsEl) fpsEl.remove(); }
}

// -- Cursor glow --
let cursorGlowEl = null;
function toggleCursorGlow(on){
  if(on && !cursorGlowEl){
    cursorGlowEl = document.createElement('div');
    cursorGlowEl.id='cursor-glow';
    cursorGlowEl.style.cssText='position:fixed;width:180px;height:180px;border-radius:50%;pointer-events:none;z-index:5;transform:translate(-50%,-50%);transition:opacity .4s;';
    document.body.appendChild(cursorGlowEl);
    document.addEventListener('mousemove', moveCursorGlow);
    updateCursorGlowColor();
  } else if(!on && cursorGlowEl){
    cursorGlowEl.remove(); cursorGlowEl=null;
    document.removeEventListener('mousemove', moveCursorGlow);
  }
}
function moveCursorGlow(e){
  if(cursorGlowEl){ cursorGlowEl.style.left=e.clientX+'px'; cursorGlowEl.style.top=e.clientY+'px'; }
}
function updateCursorGlowColor(){
  if(cursorGlowEl){
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    const r=parseInt(accent.slice(1,3),16),g=parseInt(accent.slice(3,5),16),b=parseInt(accent.slice(5,7),16);
    cursorGlowEl.style.background=`radial-gradient(circle, rgba(${r},${g},${b},0.12) 0%, transparent 70%)`;
  }
}
// Init cursor glow (checkbox starts checked)
document.addEventListener('DOMContentLoaded', ()=>toggleCursorGlow(document.getElementById('opt-cursor-glow').checked));

// -- Background animation toggle --
function toggleBgAnim(on){
  bgEnabled=on;
  if(!on){cancelAnimationFrame(bgAnimFrame);ctx.clearRect(0,0,W,H);}
  else bgLoop();
}

// -- Fullscreen sync --
document.addEventListener('fullscreenchange',()=>{
  const cb=document.getElementById('opt-fullscreen');
  if(cb) cb.checked=!!document.fullscreenElement;
});

// -- Particles --
function setParticleCount(pct){
  const maxN = Math.floor(W*H/18000);
  const target = Math.max(0, Math.round(maxN * pct / 100));
  particles.length = 0;
  for(let i=0;i<target;i++) particles.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.2+.3,vx:(Math.random()-.5)*.15,vy:(Math.random()-.5)*.15,o:Math.random()*.35+.05});
}

// -- Motion blur --
function applyMotionBlur(on){
  bgCanvas.style.filter = on ? 'blur(0.5px)' : 'none';
}

// -- Bloom --
function applyBloom(on){
  document.documentElement.style.setProperty('--bloom', on ? '1' : '0');
  // Accent glows use CSS vars, so toggling a class is sufficient
  document.documentElement.classList.toggle('no-bloom', !on);
}

// -- Reduce Motion --
function applyReduceMotion(on){
  document.documentElement.style.setProperty('--anim-speed', on ? '0.01s' : '');
  if(on){
    document.documentElement.classList.add('reduce-motion');
  } else {
    document.documentElement.classList.remove('reduce-motion');
  }
}

// -- High contrast --
function applyHighContrast(on){
  if(on){
    document.documentElement.style.setProperty('--text-primary', on ? (state.theme==='dark'?'rgba(255,255,255,1)':'rgba(0,0,0,1)') : '');
    document.documentElement.style.setProperty('--border-main', on ? (state.theme==='dark'?'rgba(255,255,255,0.8)':'rgba(0,0,0,0.8)') : '');
  } else {
    document.documentElement.style.removeProperty('--text-primary');
    document.documentElement.style.removeProperty('--border-main');
  }
}

// -- Colorblind mode --
const colorblindFilters = {
  Off: 'none',
  Deuteranopia: 'url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\'><defs><filter id=\'cb\'><feColorMatrix type=\'matrix\' values=\'0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0\'/></filter></defs></svg>#cb")',
  Protanopia: 'url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\'><defs><filter id=\'cb\'><feColorMatrix type=\'matrix\' values=\'0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0\'/></filter></defs></svg>#cb")',
  Tritanopia: 'url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\'><defs><filter id=\'cb\'><feColorMatrix type=\'matrix\' values=\'0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0 0.475 0.525 0 0 0 0 1 0\'/></filter></defs></svg>#cb")',
};
function applyColorblind(mode){
  document.body.style.filter = colorblindFilters[mode] || 'none';
}

// -- Audio volumes (stored in state) --
function setVolume(type, val){
  state['vol_'+type] = parseInt(val);
  // Would connect to AudioContext here in full implementation
}

// Wire up settings controls that needed JS functions
window.addEventListener('load',()=>{
  // HUD checkboxes
  const chkFps = document.querySelector('[data-key="showFps"]')?.closest('.srow')?.querySelector('input[type=checkbox]');
  if(chkFps) chkFps.addEventListener('change', e=>toggleFps(e.target.checked));
  const chkReduceMotion = document.querySelector('[data-key="reduceMotion"]')?.closest('.srow')?.querySelector('input[type=checkbox]');
  if(chkReduceMotion) chkReduceMotion.addEventListener('change', e=>applyReduceMotion(e.target.checked));
  const chkHighContrast = document.querySelector('[data-key="highContrast"]')?.closest('.srow')?.querySelector('input[type=checkbox]');
  if(chkHighContrast) chkHighContrast.addEventListener('change', e=>applyHighContrast(e.target.checked));
  const selCb = document.querySelector('[data-key="colorblind"]')?.closest('.srow')?.querySelector('select');
  if(selCb) selCb.addEventListener('change', e=>applyColorblind(e.target.value));
  // Audio sliders
  document.querySelectorAll('.settings-panel#tab-audio .sslider').forEach((sl,i)=>{
    const types=['master','music','sfx','ui','voice'];
    sl.addEventListener('input', e=>setVolume(types[i]||'master', e.target.value));
  });
  // Cursor glow init
  const cgEl = document.getElementById('opt-cursor-glow');
  if(cgEl && cgEl.checked) toggleCursorGlow(true);
});

// cursor glow color update is called directly at end of setAccent below

// ═══════════════════════ UPGRADE PANEL ═══════════════════════
const MAX_LEVEL = 80;

function getStatScale(base, level){
  // Simple linear scaling: +2.5% per level above 1
  return Math.round(base * (1 + (level - 1) * 0.025));
}

function getGoldCost(curLevel, steps){
  return steps * (curLevel * 120 + 200);
}

function renderUpgradePanel(c){
  const col = ELEM_COLORS[c.element]||'#888';
  // Avatar
  const av = document.getElementById('cup-avatar');
  av.textContent = c.name[0];
  av.style.color = col; av.style.borderColor = col;
  document.getElementById('cup-char-name').textContent = c.name;
  document.getElementById('cup-char-meta').textContent = c.element + ' · ' + c.path;
  // Reset slider
  const slider = document.getElementById('cup-step-slider');
  const maxStep = Math.min(10, MAX_LEVEL - c.level);
  slider.max = Math.max(1, maxStep);
  slider.value = 1;
  document.getElementById('cup-step-val').textContent = 1;
  updateUpgradeDisplay(c, 1);
}

function updateUpgradeDisplay(c, step){
  const newLevel = Math.min(MAX_LEVEL, c.level + step);
  document.getElementById('cup-lv-cur').textContent = c.level;
  document.getElementById('cup-lv-next').textContent = newLevel;

  const col = ELEM_COLORS[c.element]||'#888';
  const stats = [
    {key:'HP', cur:c.hp, max:3000},
    {key:'ATK', cur:c.atk, max:400},
    {key:'DEF', cur:c.def, max:500},
    {key:'SPD', cur:c.spd, max:160},
  ];
  const maxBars = {HP:3000,ATK:400,DEF:500,SPD:160};

  document.getElementById('cup-stats-compare').innerHTML = stats.map(s=>{
    const nv = getStatScale(s.cur, newLevel) - getStatScale(s.cur, c.level) + s.cur;
    const curPct = Math.min(100, s.cur/s.max*100).toFixed(1);
    const newPct = Math.min(100, nv/s.max*100).toFixed(1);
    return `
      <div class="cup-stat-row">
        <span class="cup-stat-name">${s.key}</span>
        <span class="cup-stat-cur">${s.cur}</span>
        <span class="cup-stat-arrow">→</span>
        <span class="cup-stat-new" style="color:${col}">${nv}</span>
        <div class="cup-stat-bar-wrap">
          <div class="cup-stat-bar-cur" style="width:${curPct}%"></div>
          <div class="cup-stat-bar-new" style="width:${newPct}%;background:${col}"></div>
        </div>
      </div>`;
  }).join('');

  // Resources (decorative)
  const gold = getGoldCost(c.level, step);
  document.getElementById('cup-res-xp').textContent = '×' + (step * 12 + c.level * 2);
  document.getElementById('cup-res-crystals').textContent = '×' + (step * 4);
  document.getElementById('cup-res-frags').textContent = '×' + Math.max(1, Math.floor(step / 3));
  document.getElementById('cup-gold-val').textContent = gold.toLocaleString() + ' gold required';

  // Update slider fill
  const slider = document.getElementById('cup-step-slider');
  const pct = ((step - slider.min) / (slider.max - slider.min) * 100).toFixed(1);
  slider.style.background = `linear-gradient(90deg, var(--accent) ${pct}%, var(--border-subtle) ${pct}%)`;
}

function onUpgradeSlider(val){
  const step = parseInt(val);
  document.getElementById('cup-step-val').textContent = step;
  if(selectedChar) updateUpgradeDisplay(selectedChar, step);
}

function doUpgrade(){
  if(!selectedChar) return;
  const step = parseInt(document.getElementById('cup-step-slider').value);
  const newLevel = Math.min(MAX_LEVEL, selectedChar.level + step);
  if(newLevel === selectedChar.level){showNotif('Max level reached!'); return;}

  // Scale stats
  selectedChar.hp = getStatScale(selectedChar.hp, newLevel) - getStatScale(selectedChar.hp, selectedChar.level) + selectedChar.hp;
  selectedChar.atk = getStatScale(selectedChar.atk, newLevel) - getStatScale(selectedChar.atk, selectedChar.level) + selectedChar.atk;
  selectedChar.def = getStatScale(selectedChar.def, newLevel) - getStatScale(selectedChar.def, selectedChar.level) + selectedChar.def;
  selectedChar.level = newLevel;

  const slider = document.getElementById('cup-step-slider');
  const maxStep = Math.min(10, MAX_LEVEL - selectedChar.level);
  slider.max = Math.max(1, maxStep);
  slider.value = 1;
  document.getElementById('cup-step-val').textContent = 1;
  updateUpgradeDisplay(selectedChar, 1);
  showNotif('Upgraded to Lv. ' + newLevel + '!');
  scheduleSave();

  // Update icon bar (level badge)
  if(activeTab==='character') renderCharDetails(selectedChar);
}

function doDowngrade(){
  if(!selectedChar || selectedChar.level <= 1) return;
  // Simple rollback (subtract one level worth of stats)
  const prevLevel = selectedChar.level - 1;
  selectedChar.hp = Math.round(selectedChar.hp / (1 + (selectedChar.level - 1)*0.025) * (1 + (prevLevel - 1)*0.025));
  selectedChar.atk = Math.round(selectedChar.atk / (1 + (selectedChar.level - 1)*0.025) * (1 + (prevLevel - 1)*0.025));
  selectedChar.def = Math.round(selectedChar.def / (1 + (selectedChar.level - 1)*0.025) * (1 + (prevLevel - 1)*0.025));
  selectedChar.level = prevLevel;

  const slider = document.getElementById('cup-step-slider');
  slider.max = Math.min(10, MAX_LEVEL - selectedChar.level);
  slider.value = 1;
  document.getElementById('cup-step-val').textContent = 1;
  updateUpgradeDisplay(selectedChar, 1);
  showNotif('Downgraded to Lv. ' + prevLevel);
}

// ═══════════════════════ TEAM SETUP ═══════════════════════
// Команда: по умолчанию пустая — заполняется из сохранения или дефолтами в loadGame
const team = [null, null, null, null];
let activeTeamSlot = null;

function renderTeamSetup(){
  // Build picker bar
  buildTeamPicker();
  // Re-render all slots
  for(let i=0;i<4;i++) updateSlotUI(i);
  updateTeamFooter();
}

function buildTeamPicker(){
  const scroll = document.getElementById('ts-picker-scroll');
  scroll.innerHTML = '';
  const sorted = [...CHARACTERS].sort((a,b)=>ELEM_ORDER.indexOf(a.element)-ELEM_ORDER.indexOf(b.element)||a.name.localeCompare(b.name));
  sorted.forEach(c=>{
    const col = ELEM_COLORS[c.element]||'#888';
    const taken = team.some(t=>t&&t.name===c.name);
    const el = document.createElement('div');
    el.className = 'ts-picker-icon' + (taken?' taken':'');
    el.innerHTML = `<div class="ts-pi-av" style="color:${col};border-color:${col};background:var(--bg-glass)">${c.name[0]}</div><div class="ts-pi-name">${c.name}</div>`;
    if(!taken) el.addEventListener('click',()=>assignTeamMember(activeTeamSlot, c));
    scroll.appendChild(el);
  });
}

function selectTeamSlot(idx){
  // Zoom animation on slot
  const slotEl = document.getElementById('ts-slot-'+idx);
  slotEl.classList.remove('zoom-in');
  void slotEl.offsetWidth;
  slotEl.classList.add('zoom-in','active');
  slotEl.addEventListener('animationend',()=>slotEl.classList.remove('zoom-in'),{once:true});

  // Deactivate others
  for(let i=0;i<4;i++){
    if(i!==idx) document.getElementById('ts-slot-'+i).classList.remove('active');
  }

  activeTeamSlot = idx;

  // Show picker bar
  const bar = document.getElementById('ts-picker-bar');
  bar.classList.add('open');
  buildTeamPicker();

  // Show detail panel if slot has char
  const c = team[idx];
  if(c){
    showTeamDetail(c);
  } else {
    hideTeamDetail();
  }
}

function assignTeamMember(idx, c){
  if(idx===null) return;
  team[idx] = c;
  updateSlotUI(idx);
  showTeamDetail(c);
  updateTeamFooter();
  buildTeamPicker(); // refresh taken state
  showNotif(c.name + ' added to slot ' + (idx+1));
  scheduleSave();
}

function removeTeamMember(idx, e){
  if(e) e.stopPropagation();
  team[idx] = null;
  updateSlotUI(idx);
  hideTeamDetail();
  updateTeamFooter();
  buildTeamPicker();
  scheduleSave();
}

function updateSlotUI(idx){
  const c = team[idx];
  const slotEl = document.getElementById('ts-slot-'+idx);
  const av = document.getElementById('ts-slot-av-'+idx);
  const nameEl = document.getElementById('ts-slot-name-'+idx);
  const metaEl = document.getElementById('ts-slot-meta-'+idx);
  const dotEl = document.getElementById('ts-slot-dot-'+idx);
  const rmEl = document.getElementById('ts-slot-rm-'+idx);
  const ptsEl = document.getElementById('ts-slot-pts-'+idx);

  if(c){
    const col = ELEM_COLORS[c.element]||'#888';
    slotEl.classList.add('has-char');
    av.textContent = c.name[0];
    av.style.color = col;
    av.style.borderColor = col;
    av.style.boxShadow = `0 0 10px ${col}55`;
    nameEl.textContent = c.name;
    nameEl.style.color = 'var(--text-primary)';
    metaEl.textContent = c.element + ' · ' + c.path;
    metaEl.style.color = col;
    dotEl.style.background = col;
    dotEl.style.boxShadow = `0 0 6px ${col}`;
    dotEl.style.color = col;
    rmEl.style.display='flex';
    // Particle orbs
    ptsEl.innerHTML='';
    for(let i=0;i<5;i++){
      const orb=document.createElement('div');
      orb.className='ts-orb';
      const size=6+Math.random()*12;
      orb.style.cssText=`width:${size}px;height:${size}px;background:${col};opacity:.18;
        left:${Math.random()*90}%;top:${Math.random()*90}%;
        --d:${3+Math.random()*3}s;animation-delay:${Math.random()*2}s;
        filter:blur(${size*.4}px);`;
      ptsEl.appendChild(orb);
    }
  } else {
    slotEl.classList.remove('has-char');
    av.textContent = '+';
    av.style.color = 'var(--text-muted)';
    av.style.borderColor = 'var(--border-subtle)';
    av.style.boxShadow = '';
    nameEl.textContent = 'Empty';
    nameEl.style.color = '';
    metaEl.textContent = 'Slot '+(idx+1);
    metaEl.style.color = '';
    dotEl.style.background = 'transparent';
    dotEl.style.boxShadow = '';
    rmEl.style.display='none';
    ptsEl.innerHTML='';
  }
}

function showTeamDetail(c){
  const col = ELEM_COLORS[c.element]||'#888';
  const detail = document.getElementById('ts-detail');
  const inner = document.getElementById('ts-detail-inner');
  const maxBars={hp:3000,atk:400,def:500,spd:160};
  const stats=[['HP',c.hp,maxBars.hp],['ATK',c.atk,maxBars.atk],['DEF',c.def,maxBars.def],['SPD',c.spd,maxBars.spd]];

  inner.innerHTML = `
    <div class="ts-detail-avatar" style="color:${col};border-color:${col};box-shadow:0 0 16px ${col}44">${c.name[0]}</div>
    <div class="ts-detail-name">${c.name}</div>
    <div class="ts-detail-lv">Lv. ${c.level}</div>
    <div class="ts-detail-elem-row">
      <div class="ts-detail-elem-icon" style="color:${col};border-color:${col}">${ELEM_ICONS[c.element]||'✦'}</div>
      <span class="ts-detail-elem-label">${c.element}</span>
    </div>
    <div class="ts-detail-path">${PATH_ICONS[c.path]||'◈'} ${c.path}</div>
    <div class="ts-detail-stats">
      ${stats.map(([l,v,mx])=>`
        <div class="ts-detail-stat-row"><span class="ts-detail-stat-label">${l}</span><span class="ts-detail-stat-val">${v}</span></div>
        <div class="ts-detail-stat-bar"><div class="ts-detail-stat-fill" style="width:${Math.min(100,v/mx*100).toFixed(1)}%;background:${col}"></div></div>
      `).join('')}
    </div>
    <div style="padding-top:8px;border-top:1px solid var(--border-subtle);display:flex;flex-direction:column;gap:4px;">
      <div style="display:flex;justify-content:space-between;font-size:11px;">
        <span style="color:var(--text-muted)">Crit Rate</span>
        <span style="color:var(--accent);font-family:'Cinzel',serif">${(c.critRate*100).toFixed(0)}%</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:11px;">
        <span style="color:var(--text-muted)">Crit DMG</span>
        <span style="color:var(--accent);font-family:'Cinzel',serif">${(c.critDmg*100).toFixed(0)}%</span>
      </div>
    </div>`;

  detail.classList.add('visible');
}

function hideTeamDetail(){
  document.getElementById('ts-detail').classList.remove('visible');
}

function updateTeamFooter(){
  const filled = team.filter(Boolean);
  const power = filled.reduce((s,c)=>s + c.hp*0.3 + c.atk*1.5 + c.def*0.8 + c.spd*2, 0);
  document.getElementById('ts-team-power').textContent = filled.length
    ? 'Team Power: ' + Math.round(power).toLocaleString()
    : 'Team Power: —';

  const summary = document.getElementById('ts-elem-summary');
  summary.innerHTML = '';
  filled.forEach(c=>{
    const col = ELEM_COLORS[c.element]||'#888';
    const pip = document.createElement('div');
    pip.className='ts-elem-pip';
    pip.style.borderColor = col;
    pip.style.color = col;
    pip.textContent = ELEM_ICONS[c.element]||'✦';
    pip.title = c.name + ' · ' + c.element;
    summary.appendChild(pip);
  });
}

// Team open hook: handled inside data-action listener below (see renderTeamSetup call)


// ═══════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════
// WEAPON PANEL — полностью переписанная версия
// ═══════════════════════════════════════════════════════════
const RARITY_COLORS = {
  3: { border:'#5aaeff', light:'#88ccff', bg:'rgba(88,170,255,.13)' },
  4: { border:'#a855f7', light:'#cc88ff', bg:'rgba(168,85,247,.13)' },
  5: { border:'#d97706', light:'#ffd700', bg:'rgba(217,119,6,.14)'  },
};
const PATH_ICON = {
  Destruction:'⚔', Hunt:'🏹', Erudition:'✦', Harmony:'♪',
  Nihility:'◌', Abundance:'✚', Preservation:'🛡',
};

let _wpChar  = null;  // текущий персонаж в weapon tab
let _wpSelId = null;  // выбранная карточка

function renderWeaponPanel(c){
  const panel = document.getElementById('cb-tab-weapon');
  if(!panel){ console.warn('[Weapon] cb-tab-weapon не найден'); return; }
  if(!c){ console.warn('[Weapon] нет персонажа'); return; }

  _wpChar  = c;
  _wpSelId = equippedWeapons[c.name] || null;

  // Полностью очищаем и перестраиваем
  panel.innerHTML = '';
  panel.style.cssText = 'display:flex;flex-direction:column;flex:1;overflow:hidden;';

  const col     = ELEM_COLORS[c.element] || '#888';
  const eqId    = equippedWeapons[c.name] || null;
  const eqWeapon= WEAPONS.find(w=>w.id===eqId) || null;

  // ── Шапка ──────────────────────────────────────────────
  const head = _el('div', `display:flex;align-items:center;gap:12px;
    padding:12px 16px 10px;border-bottom:1px solid rgba(255,255,255,.07);flex-shrink:0;`);

  // Аватар
  head.appendChild(_el('div',
    `width:42px;height:50px;border-radius:8px 8px 50% 50%;
     border:2px solid ${col};background:${col}22;
     display:flex;align-items:center;justify-content:center;
     font-family:'Cinzel',serif;font-size:17px;font-weight:900;color:${col};flex-shrink:0;`,
    c.name[0]));

  // Инфо
  const info = _el('div','');
  info.appendChild(_el('div',
    `font-family:'Cinzel',serif;font-size:13px;font-weight:700;letter-spacing:.1em;`,
    c.name));
  info.appendChild(_el('div',
    `font-size:10px;color:rgba(180,180,220,.5);margin-top:2px;`,
    `${tElem(c.element)} · ${tPath(c.path)}`));
  const pathBadge = _el('div',
    `display:inline-block;margin-top:3px;padding:2px 8px;border-radius:10px;
     border:1px solid ${col}55;font-family:'Cinzel',serif;font-size:9px;
     letter-spacing:.1em;color:${col};`,
    `${PATH_ICON[c.path]||''} ${tPath(c.path)}`);
  info.appendChild(pathBadge);
  head.appendChild(info);

  // Слот экипировки
  const eqSlot = _el('div','margin-left:auto;');
  eqSlot.id = 'wp-eq-slot';
  head.appendChild(eqSlot);
  panel.appendChild(head);
  _buildEqSlot(eqWeapon);

  // ── Тело: сетка + детали ───────────────────────────────
  const body = _el('div',
    'display:flex;gap:12px;flex:1;overflow:hidden;padding:12px 16px;min-height:0;');

  // Левая колонка — сетка
  const leftCol = _el('div',
    'flex:1;min-width:0;display:flex;flex-direction:column;gap:0;overflow:hidden;');
  leftCol.appendChild(_el('div',
    'font-size:9px;letter-spacing:.16em;color:rgba(200,200,220,.35);'+
    'padding-bottom:8px;text-transform:uppercase;flex-shrink:0;',
    'Выбор оружия'));

  const grid = _el('div',
    'display:grid;grid-template-columns:repeat(4,1fr);gap:8px;overflow-y:auto;'+
    'align-content:start;padding-bottom:4px;');
  grid.id = 'wp-grid';

  WEAPONS.forEach(w => _buildWeaponCard(grid, w, eqId));

  // Кнопка "Снять"
  const unequipCard = _el('div',
    `border-radius:10px;border:1.5px dashed rgba(200,200,220,.2);
     cursor:pointer;display:flex;flex-direction:column;
     align-items:center;justify-content:center;gap:5px;
     padding:8px 4px;min-height:110px;transition:border-color .2s,background .2s;`);
  unequipCard.innerHTML =
    `<svg width="22" height="22" viewBox="0 0 22 22" style="opacity:.3;">
       <circle cx="11" cy="11" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/>
       <line x1="7" y1="11" x2="15" y2="11" stroke="currentColor" stroke-width="1.5"/>
     </svg>
     <div style="font-size:8px;color:rgba(200,200,220,.3);letter-spacing:.1em;
       font-family:'Cinzel',serif;">Снять</div>`;
  unequipCard.onmouseenter = ()=>{
    unequipCard.style.borderColor='rgba(200,200,220,.4)';
    unequipCard.style.background='rgba(255,255,255,.03)';
  };
  unequipCard.onmouseleave = ()=>{
    unequipCard.style.borderColor='rgba(200,200,220,.2)';
    unequipCard.style.background='';
  };
  unequipCard.onclick = ()=>_wpDoUnequip();
  grid.appendChild(unequipCard);

  leftCol.appendChild(grid);
  body.appendChild(leftCol);

  // Правая колонка — детали
  const rightCol = _el('div','width:192px;flex-shrink:0;display:flex;flex-direction:column;');
  rightCol.appendChild(_el('div',
    'font-size:9px;letter-spacing:.16em;color:rgba(200,200,220,.35);'+
    'padding-bottom:8px;text-transform:uppercase;flex-shrink:0;',
    'Детали'));
  const detPanel = _el('div','');
  detPanel.id = 'wp-detail';
  rightCol.appendChild(detPanel);
  body.appendChild(rightCol);

  panel.appendChild(body);

  // Показываем детали выбранного
  _buildWeaponDetail(_wpSelId ? WEAPONS.find(w=>w.id===_wpSelId) : null);
}

// Создаёт элемент с инлайн стилем и опциональным текстом
function _el(tag, style, text){
  const el = document.createElement(tag);
  if(style) el.style.cssText = style;
  if(text != null) el.textContent = text;
  return el;
}

function _buildWeaponCard(grid, w, eqId){
  const rc    = RARITY_COLORS[w.rarity] || RARITY_COLORS[3];
  const isEq  = w.id === eqId;
  const isSel = w.id === _wpSelId;

  const card = document.createElement('div');
  card.dataset.wid = w.id;
  card.style.cssText =
    `border-radius:10px;border:1.5px solid ${rc.border};background:${rc.bg};
     cursor:pointer;position:relative;overflow:hidden;padding:7px 6px 0;
     transition:transform .15s,box-shadow .15s;
     ${isSel?`box-shadow:0 0 0 1.5px ${rc.light},0 0 12px ${rc.border}55;`:''}`;

  // Полоска редкости сверху
  const stripe = _el('div',
    `position:absolute;top:0;left:0;right:0;height:2px;
     background:linear-gradient(90deg,transparent,${rc.light},transparent);opacity:.7;`);
  card.appendChild(stripe);

  // Бейдж "Экип."
  if(isEq){
    const badge = _el('div',
      `position:absolute;top:4px;left:4px;font-size:7px;
       background:${rc.border}44;color:${rc.light};
       padding:1px 4px;border-radius:3px;
       font-family:'Cinzel',serif;letter-spacing:.05em;`,
      'Экип.');
    card.appendChild(badge);
  }

  // Иконка
  const iconWrap = _el('div',
    `width:36px;height:42px;border-radius:6px;margin:0 auto 4px;
     display:flex;align-items:center;justify-content:center;
     border:1px solid ${rc.border};background:${rc.border}18;
     font-size:20px;`,
    _wpIcon(w.path));
  card.appendChild(iconWrap);

  // Нижняя полоса
  const bottom = _el('div',
    `background:${rc.border}22;margin:-1px -6px 0;
     padding:4px 5px 6px;border-radius:0 0 9px 9px;`);

  const name = _el('div',
    `font-family:'Cinzel',serif;font-size:9px;font-weight:700;
     text-align:center;color:${rc.light};line-height:1.3;min-height:22px;`,
    w.name);
  bottom.appendChild(name);

  const path = _el('div',
    `font-size:8px;text-align:center;color:${rc.border};opacity:.8;margin-top:1px;`,
    (PATH_ICON[w.path]||'')+' '+tPath(w.path));
  bottom.appendChild(path);

  // Звёзды
  const stars = _el('div','display:flex;justify-content:center;gap:1px;margin-top:3px;');
  for(let i=0;i<5;i++){
    const s = _el('div',
      `width:6px;height:6px;
       background:${i<w.rarity?rc.light:'rgba(255,215,0,.15)'};
       clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);`);
    stars.appendChild(s);
  }
  bottom.appendChild(stars);
  card.appendChild(bottom);

  card.addEventListener('mouseenter',()=>{
    if(_wpSelId!==w.id) card.style.transform='translateY(-2px)';
  });
  card.addEventListener('mouseleave',()=>{ card.style.transform=''; });
  card.addEventListener('click',()=>_wpClickCard(w.id));
  grid.appendChild(card);
}

function _wpIcon(path){
  return {Destruction:'⚔',Hunt:'🏹',Erudition:'✦',Harmony:'♪',
    Nihility:'◌',Abundance:'✚',Preservation:'🛡'}[path]||'⚔';
}

function _wpClickCard(wid){
  _wpSelId = wid;
  // Обновляем выделение без полной перерисовки
  document.querySelectorAll('#wp-grid [data-wid]').forEach(card=>{
    const w = WEAPONS.find(x=>x.id===card.dataset.wid);
    if(!w) return;
    const rc = RARITY_COLORS[w.rarity]||RARITY_COLORS[3];
    card.style.boxShadow = card.dataset.wid===wid
      ? `0 0 0 1.5px ${rc.light},0 0 12px ${rc.border}55`
      : '';
  });
  _buildWeaponDetail(WEAPONS.find(w=>w.id===wid)||null);
}

function _wpDoUnequip(){
  if(!_wpChar) return;
  equippedWeapons[_wpChar.name] = null;
  _wpSelId = null;
  scheduleSave();
  renderWeaponPanel(_wpChar);
}

function _buildEqSlot(equipped){
  const slot = document.getElementById('wp-eq-slot');
  if(!slot) return;
  slot.innerHTML = '';
  if(!equipped){
    slot.appendChild(_el('div',
      `padding:7px 12px;border-radius:10px;
       border:1.5px dashed rgba(200,200,220,.2);
       font-family:'Cinzel',serif;font-size:10px;
       color:rgba(200,200,220,.3);letter-spacing:.08em;`,
      'Нет оружия'));
    return;
  }
  const rc = RARITY_COLORS[equipped.rarity]||RARITY_COLORS[3];
  const wrap = _el('div',
    `display:flex;align-items:center;gap:8px;padding:7px 12px;
     border-radius:10px;border:1.5px solid ${rc.border};background:${rc.bg};`);
  const icon = _el('div',
    `width:36px;height:42px;border-radius:7px;
     background:${rc.border}22;border:1px solid ${rc.border}44;
     display:flex;align-items:center;justify-content:center;
     font-size:18px;flex-shrink:0;`,
    _wpIcon(equipped.path));
  wrap.appendChild(icon);
  const info = _el('div','');
  info.appendChild(_el('div','font-size:9px;color:rgba(200,200,220,.4);letter-spacing:.08em;','Экипировано'));
  info.appendChild(_el('div',
    `font-size:11px;color:${rc.light};font-weight:700;font-family:'Cinzel',serif;margin-top:1px;`,
    equipped.name));
  info.appendChild(_el('div',
    `font-size:9px;color:${rc.border};margin-top:2px;`,
    `+${equipped.atk} ATK · +${equipped.def} DEF · +${equipped.hp} HP`));
  wrap.appendChild(info);
  slot.appendChild(wrap);
}

function _buildWeaponDetail(w){
  const panel = document.getElementById('wp-detail');
  if(!panel) return;
  panel.innerHTML = '';

  if(!w){
    panel.appendChild(_el('div',
      `border-radius:12px;border:1px solid rgba(255,255,255,.08);
       background:rgba(255,255,255,.03);padding:16px;
       font-family:'Cinzel',serif;font-size:10px;
       color:rgba(200,200,220,.3);text-align:center;letter-spacing:.08em;`,
      'Выберите оружие'));
    return;
  }

  const rc = RARITY_COLORS[w.rarity]||RARITY_COLORS[3];
  const eqId = _wpChar ? (equippedWeapons[_wpChar.name]||null) : null;
  const isEq = w.id === eqId;

  const box = _el('div',
    `border-radius:12px;border:1.5px solid ${rc.border};
     background:${rc.bg};padding:12px;`);

  // Верх: иконка + инфо
  const top = _el('div','display:flex;gap:10px;margin-bottom:10px;');
  const icon = _el('div',
    `width:52px;height:64px;border-radius:8px;border:1.5px solid ${rc.border};
     background:${rc.border}22;display:flex;align-items:center;justify-content:center;
     font-size:28px;flex-shrink:0;`,
    _wpIcon(w.path));
  top.appendChild(icon);
  const info = _el('div','flex:1;min-width:0;');
  info.appendChild(_el('div',
    `font-family:'Cinzel',serif;font-size:12px;font-weight:700;
     letter-spacing:.08em;color:${rc.light};line-height:1.3;`,
    w.name));
  info.appendChild(_el('div',
    'font-size:8px;color:rgba(200,200,220,.4);letter-spacing:.1em;margin-top:3px;',
    (PATH_ICON[w.path]||'')+' '+tPath(w.path)));
  const stars = _el('div','display:flex;gap:2px;margin-top:4px;');
  for(let i=0;i<5;i++){
    stars.appendChild(_el('div',
      `width:8px;height:8px;
       background:${i<w.rarity?rc.light:'rgba(255,215,0,.15)'};
       clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);`));
  }
  info.appendChild(stars);
  top.appendChild(info);
  box.appendChild(top);

  // Статы
  const statsGrid = _el('div',
    'display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-bottom:8px;');
  [['ATK',w.atk,'#ff8844'],['DEF',w.def,'#88ccff'],['HP',w.hp,'#44dd77']].forEach(([lbl,val,col])=>{
    const sb = _el('div',
      'background:rgba(255,255,255,.05);border-radius:6px;padding:5px 4px;text-align:center;');
    sb.appendChild(_el('div',`font-size:12px;font-weight:700;color:${col};`,'+'+val));
    sb.appendChild(_el('div','font-size:7px;opacity:.4;margin-top:1px;letter-spacing:.05em;',lbl));
    statsGrid.appendChild(sb);
  });
  box.appendChild(statsGrid);

  // Пассив
  const desc = _el('div',
    `font-size:9px;color:rgba(200,200,220,.55);line-height:1.6;font-style:italic;
     border-top:1px solid rgba(255,255,255,.07);padding-top:8px;margin-bottom:8px;`,
    w.passive.desc);
  box.appendChild(desc);

  // Кнопка
  const btn = _el('button',
    `width:100%;padding:7px;border-radius:8px;
     border:1.5px solid ${rc.border};background:${isEq?rc.border+'44':rc.bg};
     font-family:'Cinzel',serif;font-size:9px;letter-spacing:.12em;cursor:pointer;
     color:${rc.light};transition:background .2s;`,
    isEq ? 'Снять' : 'Экипировать');
  btn.onclick = ()=>{
    if(!_wpChar) return;
    equippedWeapons[_wpChar.name] = isEq ? null : w.id;
    scheduleSave();
    renderWeaponPanel(_wpChar);
  };
  box.appendChild(btn);
  panel.appendChild(box);
}
