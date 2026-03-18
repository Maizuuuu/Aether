// ══════════════════════════════════════════════════════════
// BATTLE SYSTEM
// ══════════════════════════════════════════════════════════

// ── Enemy templates ──
const ENEMY_TYPES = [
  {name:'Wraith',   type:'Normal', color:'#9966cc', hp:1800, atk:120, def:60, spd:85,  toughness:100, breakDelay:0.10},
  {name:'Golem',    type:'Normal', color:'#aa8844', hp:2200, atk:100, def:120, spd:70, toughness:140, breakDelay:0.10},
  {name:'Specter',  type:'Normal', color:'#44aacc', hp:1400, atk:150, def:50,  spd:100,toughness:80,  breakDelay:0.10},
  {name:'Crawler',  type:'Normal', color:'#cc4444', hp:1600, atk:130, def:70,  spd:95, toughness:100, breakDelay:0.10},
  {name:'Sentinel', type:'Elite',  color:'#cc6622', hp:4000, atk:180, def:100, spd:80, toughness:200, breakDelay:0.10},
  {name:'Voidlord', type:'Elite',  color:'#8844cc', hp:3600, atk:200, def:90,  spd:90, toughness:180, breakDelay:0.10},
];

// Battle state
let battleState = null;
let battleRAF = null;
let battleSpeed = 1;
let battlePaused = false;
let battleLogs = [];

// ── BattleQueue: centralised async step sequencer ──
// Replaces scattered setTimeout calls with a pauseable, speed-aware queue.
// Usage: bq.delay(ms).then(cb)  OR  bq.run(async fn)
const bq = (() => {
  const _pending = [];
  let _running = false;

  // Core: wait ms (scaled by battleSpeed, pausing when battlePaused)
  function delay(ms) {
    return new Promise(resolve => {
      const scaled = () => Math.max(16, ms / battleSpeed);
      let timer = null;
      let elapsed = 0;
      let start = null;

      function tick() {
        if (!battleState) { resolve(); return; }
        if (battlePaused) { timer = setTimeout(tick, 100); return; }
        const now = Date.now();
        if (start === null) start = now;
        elapsed += now - start;
        start = now;
        if (elapsed >= scaled()) { resolve(); return; }
        timer = setTimeout(tick, Math.min(16, scaled() - elapsed));
      }
      timer = setTimeout(tick, 0);
    });
  }

  // Run an async function, queuing it so calls don't overlap
  function run(fn) {
    return new Promise((resolve, reject) => {
      _pending.push({ fn, resolve, reject });
      if (!_running) _drain();
    });
  }

  async function _drain() {
    _running = true;
    while (_pending.length) {
      const { fn, resolve, reject } = _pending.shift();
      try { resolve(await fn()); } catch(e) { reject(e); }
    }
    _running = false;
  }

  return { delay, run };
})();



function initBattle() {
  battleState = null;
  battlePaused = false;
  battleSpeed = 1;
  battleLogs = [];
  removeActionButtons();
  resetBattleStats();

  // Pick party: from team if any filled, else first 4 chars
  const rawParty = team.filter(Boolean).length >= 1
    ? team.filter(Boolean).slice(0,4)
    : CHARACTERS.slice(0,4);
  const party = rawParty.map(c => JSON.parse(JSON.stringify(c)));

  // Generate 3-5 enemies
  const count = 3 + Math.floor(Math.random()*3);
  const enemies = [];
  for(let i=0;i<count;i++){
    const tmpl = ENEMY_TYPES[Math.floor(Math.random()*ENEMY_TYPES.length)];
    const lv = 5 + Math.floor(Math.random()*3);
    const baseHp = Math.round(tmpl.hp + lv*200);
    const numWeak = 2 + Math.floor(Math.random()*2);
    const weakElems = [...ELEM_ORDER].sort(()=>Math.random()-.5).slice(0,numWeak);
    enemies.push({
      id: i, name: tmpl.name, type: tmpl.type, color: tmpl.color, level: lv,
      hp: baseHp, maxHp: baseHp,
      atk: Math.round(tmpl.atk + lv*10),
      def: Math.round(tmpl.def + lv*5),
      spd: tmpl.spd + Math.floor(Math.random()*10),
      toughness: tmpl.toughness, maxToughness: tmpl.toughness,
      broken: false, brokenTimer: 0, shield: 0, shieldData: null,
      breakDelay: tmpl.breakDelay || 0.10,
      weaknesses: weakElems, effects: [],
      actionGauge: 0, isAlive: true,
    });
  }

  // Init party members
  party.forEach((c,i) => {
    c.maxHp = c.hp;           // store max from base stat
    c.energy = 0;
    c.maxEnergy = c.maxEnergy || 100;
    c.shield = 0;
    c.effects = [];
    c.actionGauge = Math.floor(Math.random()*3000); // stagger starts
    c.isAlive = true;
    c.kaidenStacks   = 0;
    c.kaidenHellfire = false;
    c.arianaDiamonds = c.name==='Ariana' ? 1 : 0; // Ariana starts with 1 Replenishment stack
    c.gideonPrep     = 0;
    c.frostbiteChains= 0;
    c._frostbiteAttackCount = 0; // талант: каждые 3 атаки → +1 цепь
    c.raidenCharges  = 0;
    c._raidenChainReady = false;
    c._raidenGotChargeThisTurn = false; // флаг: заряд уже выдан за этот ход
    c.slot = i;
    // Применяем бонусы оружия
    applyWeaponStats(c);
    c.maxHp  = c.hp  + (c._weaponHp||0);
    c.hp     = c.maxHp;
    c.atk    = c.atk + (c._weaponAtk||0);
    c.def    = c.def + (c._weaponDef||0);
  });

  battleState = {
    party, enemies,
    sp: 3, maxSp: 5,
    currentUnit: null,
    phase: 'idle',
    targeting: false, targetIdx: 0,
    logs: [], wave: 1, maxWaves: 3,
  };

  // Таланты: Ember +2 maxSp, Frostbite +1 maxSp пока живы
  if(party.some(c=>c&&c.name==='Ember'))   battleState.maxSp += 2;
  if(party.some(c=>c&&c.name==='Frostbite')) battleState.maxSp += 1;

  // Update speed/pause button display
  const speedBtn = document.getElementById('btl-speed-btn');
  if(speedBtn) speedBtn.textContent = 'x1';
  const pauseBtn = document.getElementById('btl-pause-btn');
  if(pauseBtn) pauseBtn.textContent = '⏸';

  renderBattleUI();
  addBattleLog('Battle start!', 'buff');
  startBattleLoop();
  ensureWindbreaker();
  // Give first turn immediately
  bq.delay(200).then(()=>{ if(battleState) scheduleNextTurn(); });
}

// ── Turn order (action gauge sim, like Python) ──
function getBattleTurnOrder(count=10) {
  if(!battleState) return [];
  const units = [
    ...battleState.party.filter(c=>c&&c.isAlive),
    ...battleState.enemies.filter(e=>e.isAlive)
  ];
  if(!units.length) return [];
  const gauges = {};
  units.forEach(u => gauges[u.name+(u.slot||u.id)] = u.actionGauge);
  const order = [];
  for(let i=0;i<count;i++){
    let nextU=null, minAV=Infinity;
    units.forEach(u=>{
      const spd = u.spd || u.atk || 100;
      const av = (10000 - gauges[u.name+(u.slot||u.id)]) / spd;
      if(av < minAV){ minAV=av; nextU=u; }
    });
    if(!nextU) break;
    units.forEach(u=>{
      if(u!==nextU){
        const spd = u.spd || 100;
        gauges[u.name+(u.slot||u.id)] += minAV * spd;
      }
    });
    const key = nextU.name+(nextU.slot||nextU.id);
    gauges[key] -= 10000;
    order.push(nextU);
  }
  return order;
}

function scheduleNextTurn() {
  if(!battleState || battlePaused) return;
  if(battleState.inTargeting || battleState._ultInterrupt) return;
  if(battleState.phase==='player' || battleState.phase==='enemy' || battleState.phase==='wave_transition') return;

  const units = [
    ...battleState.party.filter(c=>c&&c.isAlive),
    ...battleState.enemies.filter(e=>e.isAlive)
  ];
  if(!units.length) return;

  let minAV = Infinity;
  units.forEach(u=>{
    const spd = u.spd || 100;
    const av = (10000 - u.actionGauge) / spd;
    if(av < minAV) minAV = av;
  });
  units.forEach(u=>{ u.actionGauge += minAV * (u.spd || 100); });

  let nextUnit = null, maxG = -1;
  units.forEach(u=>{ if(u.actionGauge > maxG){ maxG = u.actionGauge; nextUnit = u; } });
  if(!nextUnit) return;
  nextUnit.actionGauge -= 10000;

  battleState.currentUnit = nextUnit;
  const isEnemy = battleState.enemies.includes(nextUnit);

  // Tick DoTs and duration at turn start
  tickDotsForUnit(nextUnit);
  if(!nextUnit.isAlive){
    battleState.currentUnit = null;
    battleState.phase = 'idle';
    checkBattleEnd();
    bq.delay(300).then(()=>{ if(battleState) scheduleNextTurn(); });
    return;
  }

  if(isEnemy){
    battleState.phase = 'enemy';
    renderBattleUI();
    bq.delay(900).then(()=>{ if(battleState && !battlePaused) doEnemyTurn(nextUnit); });
  } else {
    battleState.phase = 'player';
    renderBattleUI();
    addBattleLog(`${nextUnit.name}'s turn`, 'buff');
  // Сброс счётчика ударов по Злодею (Гидеон)
  const _gd = battleState.party.find(p=>p&&p.name==='Gideon');
  if(_gd) _gd._villainHitsThisTurn = 0;
  const _sera = battleState.party.find(p=>p&&p.name==='Seraphina');
  if(_sera) _sera._seraResonanceUsed = {};
  }
  // Сброс флага заряда Райдена в начале каждого хода
  const _raiden = battleState.party.find(p=>p&&p.name==='Raiden');
  if(_raiden){
    _raiden._raidenGotChargeThisTurn = false;
    if((_raiden.raidenCharges||0)===0) _raiden._raidenChainReady = false;
  }
  // Frostbite пассив: при 3 цепях все враги получают -5% скорости (обновляем каждый ход)
  const _fb = battleState.party.find(p=>p&&p.name==='Frostbite'&&p.isAlive);
  if(_fb && (_fb.frostbiteChains||0)>=3){
    battleState.enemies.filter(e=>e.isAlive).forEach(e=>{
      if(!(e.effects||[]).some(ef=>ef.name==='Ледяное Поле')){
        addStatusEffect(e,'Ледяное Поле','spd',-0.05,'#aaddff',1,'-5% SPD (Frostbite)',_fb.name,false);
      }
    });
  }
}

function doEnemyTurn(enemy) {
  if(!battleState) return;
  // Don't fire if an anytime-ult interrupted or battle is paused or phase changed
  if(battleState._ultInterrupt) return;
  if(battlePaused) return;
  if(battleState.phase!=='enemy') return;
  enemy._shieldPrepThisTurn = false; // сброс флага щит→prep раз в ход
  const alive = battleState.party.filter(c=>c&&c.isAlive);
  if(!alive.length){ checkBattleEnd(); return; }
  // Elite enemies: special targeting
  let target;
  if(enemy.type==='Elite'){
    // Voidlord: targets ally with most HP
    if(enemy.name==='Voidlord'){
      target = alive.reduce((best,c)=>c.hp>best.hp?c:best, alive[0]);
    } else {
      target = alive[Math.floor(Math.random()*alive.length)];
    }
  } else {
    target = alive[Math.floor(Math.random()*alive.length)];
  }
  // Elite special attacks (every 3rd turn)
  enemy._turnCount = (enemy._turnCount||0)+1;
  if(enemy.type==='Elite' && enemy._turnCount%3===0){
    // Sentinel: AoE всем союзникам
    if(enemy.name==='Sentinel'){
      alive.forEach(a=>{
        let sAtkMult=1; (enemy.effects||[]).forEach(e=>{ if(e.type==='atk_debuff') sAtkMult+=(e.value||0); });
        const aDmg=Math.max(1,Math.round(enemy.atk*sAtkMult*0.7*(0.9+Math.random()*.2)-a.def*.3));
        let sAbsorb=0;
        if((a.shield||0)>0){ sAbsorb=absorbShield(a,aDmg); if(sAbsorb>0&&!enemy._shieldPrepThisTurn){ enemy._shieldPrepThisTurn=true; const gd=battleState.party.find(p=>p&&p.name==='Gideon'&&p.isAlive); if(gd) gideonAddPrep(gd,1,'щит поглотил удар'); } }
        const hpD=aDmg-sAbsorb; a.hp=Math.max(0,a.hp-hpD);
        if(a.hp>0){ a.energy=Math.min(a.maxEnergy,(a.energy||0)+Math.round(a.maxEnergy*0.05)); }
        if(a.hp<=0){a.hp=0;a.isAlive=false;}
        spawnDmgFloat(a.slot,aDmg,false);
      });
      addBattleLog(`⚔ Sentinel: Натиск Стражей — AoE по всем!`,'crit');
      spawnDmgFloat(target.slot,0,false);
      renderBattleUI(); checkBattleEnd();
      if(battleState){ battleState.currentUnit=null; battleState.phase='idle'; flushBonusAttacks(()=>{ if(battleState) bq.delay(400).then(()=>{ if(battleState) scheduleNextTurn(); }); }); }
      return;
    }
    // Voidlord: накладывает Пустота на цель с наибольшим HP
    if(enemy.name==='Voidlord'){
      addStatusEffect(target,'Пустота','debuff',0,'#8844cc',3,'Снижает ATK −20%, получает +15% урона','Voidlord',false);
      addStatusEffect(target,'Уязвимость','vuln',0.15,'#cc66ff',3,'+15% получаемого урона','Voidlord',false);
      let vAtkMult=1; (enemy.effects||[]).forEach(e=>{ if(e.type==='atk_debuff') vAtkMult+=(e.value||0); });
      const vDmg=Math.max(1,Math.round(enemy.atk*vAtkMult*1.2*(0.9+Math.random()*.2)-target.def*.3));
      let sAbsorb2=0; if((target.shield||0)>0){ sAbsorb2=absorbShield(target,vDmg); }
      const hpD2=vDmg-sAbsorb2; target.hp=Math.max(0,target.hp-hpD2);
      if(target.hp>0) target.energy=Math.min(target.maxEnergy,(target.energy||0)+Math.round(target.maxEnergy*0.05));
      if(target.hp<=0){target.hp=0;target.isAlive=false;}
      spawnDmgFloat(target.slot,vDmg,false);
      addBattleLog(`🌀 Voidlord: Пустота на ${tChar(target.name)}! ATK−20%`,'crit');
      renderBattleUI(); checkBattleEnd();
      if(battleState){ battleState.currentUnit=null; battleState.phase='idle'; flushBonusAttacks(()=>{ if(battleState) bq.delay(400).then(()=>{ if(battleState) scheduleNextTurn(); }); }); }
      return;
    }
  }
  // ATK debuff on enemy (Seraphina Разлом/Распад)
  let atkDebuffMult = 1;
  (enemy.effects||[]).forEach(e=>{ if(e.type==='atk_debuff') atkDebuffMult += (e.value||0); });
  const dmg = Math.max(1, Math.round(enemy.atk * atkDebuffMult * (0.9+Math.random()*.2) - target.def*.3));
  // Щит поглощает урон перед HP
  let shieldAbsorb = 0;
  if((target.shield||0) > 0){
    shieldAbsorb = absorbShield(target, dmg);
    if(shieldAbsorb > 0 && !enemy._shieldPrepThisTurn){
      enemy._shieldPrepThisTurn = true;
      const gideon = battleState.party.find(p=>p&&p.name==='Gideon'&&p.isAlive);
      if(gideon) gideonAddPrep(gideon, 1, 'щит поглотил урон');
    }
  }
  const hpDmg = dmg - shieldAbsorb;
  target.hp = Math.max(0, target.hp - hpDmg);
  // Восстановление энергии при получении урона (только если персонаж выжил)
  if(target.hp > 0){
    const energyGain = Math.min(target.maxEnergy, Math.round(target.maxEnergy * 0.05)); // 5% макс энергии
    target.energy = Math.min(target.maxEnergy, (target.energy||0) + energyGain);
  }
  if(target.hp<=0){ target.hp=0; target.isAlive=false; addBattleLog(`${target.name} was defeated!`,'crit'); }
  else {
    const shieldNote = shieldAbsorb>0 ? ` (щит -${shieldAbsorb})` : '';
    addBattleLog(`${enemy.name} → ${tChar(target.name)}: ${dmg} урона${shieldNote}`);
  }
  spawnDmgFloat(target.slot, dmg, false);

  // Enemy attack VFX on ally card
  const allyCardEl = document.getElementById('btl-ally-card-'+(target.slot!=null?target.slot:alive.indexOf(target)));
  if(allyCardEl) playEnemyAttackVFX(enemy, allyCardEl);

  renderBattleUI();
  checkBattleEnd();
  if(battleState){
    battleState.currentUnit = null;
    battleState.phase = 'idle';
    flushBonusAttacks(()=>{ if(battleState) bq.delay(400).then(()=>{ if(battleState) scheduleNextTurn(); }); });
  }
}

// ═══════════════════════════════════════════════════════════
// STATUS EFFECT & DOT SYSTEM
// ═══════════════════════════════════════════════════════════

// Per-effect metadata (icon emoji, colour, description, type label)
const EFFECT_META = {
  'Wind Shear':           {icon:'🌪',color:'#88ff44', type:'DoT',    desc:'Ветровой DoT. Стакается.'},
  'Shock':                {icon:'⚡',color:'#cc44ff', type:'DoT',    desc:'Молниевый DoT. Стакается.'},
  'Bleed':                {icon:'🩸',color:'#cc2222', type:'DoT',    desc:'Физический DoT. Стакается.'},
  'Quantum Mark':         {icon:'◈', color:'#9966ff', type:'DoT',    desc:'Квантовый DoT от Арианы.'},
  'Freeze':               {icon:'❄', color:'#88ccff', type:'Дебафф', desc:'Заморожен: +5% получаемого урона, задержка хода.'},
  'Burn':                 {icon:'🔥',color:'#ff6600', type:'Дебафф', desc:'Уменьшает Защиту на 10%.'},
  'Heat':                 {icon:'🌡',color:'#ff4400', type:'Дебафф', desc:'Уменьшает Защиту на 5%.'},
  'Chill':                {icon:'❄', color:'#88ccff', type:'Дебафф', desc:'Получаемый урон Льдом +15%.'},
  'Icicle':               {icon:'🧊',color:'#4488ff', type:'Дебафф', desc:'Получаемый урон +20%.'},
  'Vulnerability':        {icon:'⬇', color:'#ff8888', type:'Дебафф', desc:'Увеличивает получаемый урон.'},
  'Corrosion':            {icon:'☠', color:'#aa44ff', type:'Дебафф', desc:'Снижает Защиту на 20%.'},
  'Скверна':              {icon:'🌑',color:'#55ff88', type:'Дебафф', desc:'Счётчик скверны (макс 10). При 10 — Взрыв: AoE + Wind Shear всем. При смерти носителя переходит на следующего.'},
  'Quantum Entanglement': {icon:'◈', color:'#9966ff', type:'Дебафф', desc:'DEF снижена от Квантового излома.'},
  'Wind Speed':           {icon:'💨',color:'#88ff66', type:'Баф',    desc:'Скорость +5 (Ветровой излом).'},
  'Hero':                 {icon:'⚔', color:'#ffd700', type:'Баф',    desc:'Атаки дают Гедеону Подготовку.'},
  'Villain':              {icon:'🎭',color:'#ffd700', type:'Дебафф', desc:'Скиллы союзников дают Гедеону Подготовку.'},
  'Квантовая Метка':    {icon:'◈', color:'#cc88ff', type:'Дебафф', desc:'−5% DEF за стак (макс 3). Взрывается навыком Серафины.'},
  'Разлом':             {icon:'⚡', color:'#9944ff', type:'Дебафф', desc:'−20% DEF, −15% ATK, +15% получаемого урона. 2 хода.'},
  'Распад':             {icon:'💀', color:'#6600cc', type:'Дебафф', desc:'−30% DEF, −25% ATK, +25% получаемого урона. 3 хода. (Разлом + Приговор)'},
  'Приговор':           {icon:'⚖', color:'#aa55ff', type:'Дебафф', desc:'−25% ATK, +20% получаемого урона. 3 хода.'},
  'Gideon Shield':        {icon:'🛡', color:'#ffd700', type:'Щит',   desc:'Щит от Гедеона (50% DEF).'},
  'Shield':               {icon:'🛡', color:'#aaddff', type:'Щит',   desc:'Поглощает входящий урон.'},
  'Пепел':                {icon:'🔥', color:'#ff4400', type:'Дебафф', desc:'DEF −15%, повышает урон от огня на 2 хода (Kaiden R).'},
  'Адское Пламя':         {icon:'🔥', color:'#ff2200', type:'Баф',    desc:'Следующая базовая атака — Enhanced (без 5 стаков Ignition). Соседи цели получают Burn. Снимается при активации.'},
  'Пустота':              {icon:'🌀', color:'#8844cc', type:'Дебафф', desc:'ATK −20%, входящий урон +15% (Voidlord).'},
  'Уязвимость':           {icon:'💀', color:'#cc66ff', type:'Дебафф', desc:'Входящий урон +15% (Voidlord).'},
  'Горение':              {icon:'🔥', color:'#ff6600', type:'DoT Break', desc:'Огненный слом: 3% ATK/ход. Стакается до 25×, снимается 2/3 стаков каждый ход.'},
  'Выветривание':         {icon:'🌪', color:'#88ff44', type:'DoT Break', desc:'Ветровой слом: 3% ATK/ход. Стакается до 25×, снимается 2/3 стаков каждый ход.'},
  'Дробление':            {icon:'💢', color:'#cc9944', type:'DoT Break', desc:'Физический слом: 3% ATK/ход. Стакается до 25×, снимается 2/3 стаков каждый ход.'},
  'Шок':                  {icon:'⚡', color:'#cc44ff', type:'DoT Break', desc:'Электрический слом: 3% ATK/ход. Стакается до 25×, снимается 2/3 стаков каждый ход.'},
  'Удержание':            {icon:'◈', color:'#9966ff', type:'DoT Break', desc:'Квантовый слом: взрывается в ход врага — 15% ATK + 10% HP. До 1 стака.'},
  'Заключение':           {icon:'🔮', color:'#ddccff', type:'DoT Break', desc:'Мнимый слом: взрывается в ход врага — 15% ATK × (5% Break Effect). До 1 стака.'},
  'Fresh Start':          {icon:'🌱',color:'#88ff88', type:'Баф',    desc:'ATK +10%.'},
  'Brave Warrior':        {icon:'⚡',color:'#88ff44', type:'Баф',    desc:'ATK +10%.'},
  'Spirit Strength':      {icon:'💪',color:'#44ff88', type:'Баф',    desc:'ATK +20%.'},
  'Pushinka':             {icon:'🪶',color:'#88ff66', type:'Баф',    desc:'Скорость +15.'},
  'Serenity':             {icon:'☮', color:'#ffd700', type:'Баф',    desc:'ATK +20% на 1 ход.'},
  'Blessing':             {icon:'✦', color:'#ffee44', type:'Баф',    desc:'Шанс крит. удара +10%.'},
  'Благословение':        {icon:'✦', color:'#ffd700', type:'Баф',    desc:'ATK +3%, стакается до ×5.'},
  'Attack Boost':         {icon:'↑', color:'#ffcc44', type:'Баф',    desc:'ATK +80.'},
  'Gremuchiy Veter':      {icon:'🌬',color:'#88ff44', type:'Дебафф', desc:'Скиллы союзников накладывают Wind Shear.'},
};

function getEffectDisplay(e){
  const m = EFFECT_META[e.name]||{};
  return {
    icon:  m.icon  || (e.name[0]||'?'),
    color: e.color || m.color || '#888888',
    type:  m.type  || (e.type||'Эффект'),
    desc:  m.desc  || e.description || e.name,
  };
}

function buildStatusIconsHTML(effects){
  return effects.map((e,i)=>{
    const d = getEffectDisplay(e);
    const dur = (e.is_infinite || e.duration===-1 || e.duration==='infinite') ? '–'
              : (e.duration===undefined||e.duration===null ? '?' : e.duration);
    const canStack = e.stackable && (e.stacks||1)>1;
    return `<div class="btl-status-icon"
      style="background:${d.color}33;border-color:${d.color};color:#fff"
      data-eff-idx="${i}"
      title="${e.name}: ${d.desc}">
      <span style="font-size:12px;line-height:1">${d.icon}</span>
      <span class="btl-status-dur">${dur}</span>
      ${canStack?`<span class="btl-status-stacks">×${e.stacks}</span>`:''}
    </div>`;
  }).join('');
}

// Bind popup on every rendered status row
function bindStatusClicks(){
  if(!battleState) return;
  // Enemy status rows
  document.querySelectorAll('[data-enemy-id]').forEach(row=>{
    const eid = parseInt(row.dataset.enemyId);
    const enemy = battleState.enemies.find(e=>e.id===eid);
    if(!enemy) return;
    row.querySelectorAll('[data-eff-idx]').forEach(icon=>{
      icon.onclick = ev=>{ ev.stopPropagation(); openStatusPopup((enemy.effects||[])[+icon.dataset.effIdx]); };
    });
  });
  // Ally status rows
  document.querySelectorAll('[data-ally-idx]').forEach(row=>{
    const ai = parseInt(row.dataset.allyIdx);
    const ally = battleState.party[ai];
    if(!ally) return;
    row.querySelectorAll('[data-eff-idx]').forEach(icon=>{
      icon.onclick = ev=>{ ev.stopPropagation(); openStatusPopup((ally.effects||[])[+icon.dataset.effIdx]); };
    });
  });
}

function openStatusPopup(e){
  if(!e) return;
  const d = getEffectDisplay(e);
  const box = document.getElementById('status-popup-box');
  box.style.borderColor = d.color;
  box.style.boxShadow = `0 12px 50px rgba(0,0,0,.7), 0 0 30px ${d.color}22`;

  document.getElementById('spu-icon').textContent = d.icon;
  document.getElementById('spu-icon').style.background = d.color+'33';
  document.getElementById('spu-icon').style.borderColor = d.color;
  document.getElementById('spu-name').textContent = e.name;
  document.getElementById('spu-name').style.color = d.color;
  document.getElementById('spu-type-lbl').textContent = d.type;

  const dur = (e.is_infinite||e.duration===-1) ? 'Бесконечно' : `${e.duration} ход(а)`;
  const badges = [];
  badges.push({label: d.type, col: d.color});
  badges.push({label: dur, col:'rgba(180,170,210,.8)'});
  if(e.stackable) badges.push({label:`×${e.stacks||1} стаков`, col:'#ffcc44'});
  document.getElementById('spu-badges').innerHTML = badges.map(b=>
    `<span class="spu-badge" style="color:${b.col};border-color:${b.col};background:${b.col}18">${b.label}</span>`
  ).join('');

  document.getElementById('spu-desc').textContent = d.desc;

  const rows = [];
  if(e.source) rows.push(['Источник', e.source]);
  if(e.element) rows.push(['Стихия', e.element]);
  if(e.type==='dot' && e.value){
    rows.push(['Урон/ход', `${Math.round(e.value*(e.stacks||1)).toLocaleString()}`]);
  }
  if(e.type==='shield' && e.value){
    rows.push(['Запас щита', Math.round(e.value).toLocaleString()]);
  }
  document.getElementById('spu-rows').innerHTML = rows.map(([k,v])=>
    `<div class="spu-row"><span class="spu-row-key">${k}</span><span class="spu-row-val" style="color:${d.color}">${v}</span></div>`
  ).join('');

  document.getElementById('status-popup-overlay').classList.add('visible');
}

function closeStatusPopup(){
  document.getElementById('status-popup-overlay').classList.remove('visible');
}

document.addEventListener('keydown', ev=>{
  if(ev.key==='Escape') closeStatusPopup();
},{passive:true});

// ═══════════════════════════════════════════════════════════
// BONUS ATTACK SYSTEM
// ═══════════════════════════════════════════════════════════

// Layer priority: higher = fires first
const BA_LAYER = {
  GideonTalent:       5,
  ArianaOtchuzhdenie: 4,
  LyraTalent:         3,
  RaidenCharge:       2,
  RaidenTalent:       2,
};
function getBaLayer(ba){ return BA_LAYER[ba.type] || 1; }

const bonusAttackQueue = [];
let bonusBannerTimer = null;
let _baProcessing = false;

function scheduleBonusAttack(ba){
  // ba = {name, icon, char, type}
  bonusAttackQueue.push(ba);
  // Sort by layer descending (higher layer fires first)
  bonusAttackQueue.sort((a,b) => getBaLayer(b) - getBaLayer(a));
  // Update dots under current tile immediately
  renderBaQueueDots();
}

// Called after a full turn cycle ends — drains the queue
function flushBonusAttacks(onDone){
  if(!bonusAttackQueue.length){
    if(onDone) onDone();
    return;
  }
  _baProcessing = true;
  processNextBonusAttack(onDone);
}

function processNextBonusAttack(onDone){
  if(!bonusAttackQueue.length){
    _baProcessing = false;
    renderBaQueueDots();
    if(onDone) onDone();
    return;
  }
  const ba = bonusAttackQueue.shift();
  renderBaQueueDots();
  // Show banner, then execute after short delay
  showBonusBanner(ba);
  setTimeout(()=>{ executeBonusAttack(ba); }, 350);
  bonusBannerTimer = setTimeout(()=>{
    hideBonusBanner(()=>{
      bonusBannerTimer = null;
      processNextBonusAttack(onDone);
    });
  }, 1800);
}

// Render small colored squares under the current-turn tile
function renderBaQueueDots(){
  // Find the current tile in the turn order bar
  const cont = document.getElementById('btl-turn-order');
  if(!cont) return;
  // Remove old dots row
  cont.querySelectorAll('.btl-ba-queue').forEach(el=>el.remove());
  if(!bonusAttackQueue.length) return;

  // Find the .current tile
  const currentTile = cont.querySelector('.btl-turn-tile.current');
  if(!currentTile) return;

  const row = document.createElement('div');
  row.className = 'btl-ba-queue';

  bonusAttackQueue.forEach((ba, i)=>{
    const c = ba.char;
    const col = c ? (ELEM_COLORS[c.element]||'#ffd700') : '#ffd700';
    const dot = document.createElement('div');
    dot.className = 'btl-ba-dot' + (i===0 ? ' active' : '');
    dot.style.background = col;
    dot.style.color = col;
    dot.style.animationDelay = (i * 0.07) + 's';
    dot.title = ba.name + (c ? ` (${c.name})` : '');
    row.appendChild(dot);
  });

  // Insert row after the current tile
  currentTile.appendChild(row);
}

function showBonusBanner(ba){
  let el = document.getElementById('btl-bonus-banner');
  if(el) el.remove();
  el = document.createElement('div');
  el.id = 'btl-bonus-banner';
  const c = ba.char;
  const col = c ? (ELEM_COLORS[c.element]||'#88ccff') : '#ffd700';
  el.style.background = `linear-gradient(90deg, ${col}cc 0%, ${col}99 60%, ${col}44 100%)`;
  el.style.boxShadow = `0 4px 30px ${col}66, inset 0 1px 0 rgba(255,255,255,.15)`;
  el.innerHTML = `
    <div class="btl-bonus-icon" style="color:${col}">${ba.icon||'⚡'}</div>
    <div class="btl-bonus-text">
      <div class="btl-bonus-label">Бонус-атака</div>
      <div class="btl-bonus-name">${ba.name}</div>
      <div class="btl-bonus-char">${c?c.name:''}</div>
    </div>`;
  document.body.appendChild(el);
}

function hideBonusBanner(cb){
  const el = document.getElementById('btl-bonus-banner');
  if(!el){ if(cb) cb(); return; }
  el.classList.add('leave');
  setTimeout(()=>{ el.remove(); if(cb) cb(); }, 320);
}

function executeBonusAttack(ba){
  if(!battleState) return;
  const c = ba.char;
  if(!c||!c.isAlive) return;
  const enemyAlive = battleState.enemies.filter(e=>e.isAlive);
  if(!enemyAlive.length) return;

  if(ba.type==='LyraTalent'){
    addBattleLog(`${c.name}: Glacial Resonator!`, 'buff');
    const _cElL = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    enemyAlive.forEach((t,_li)=>{
      const _tElL = document.getElementById('btl-enemy-'+t.id);
      setTimeout(()=>{
        if(!battleState) return;
        lyraVFX('basic', _cElL, _tElL, ()=>{
          if(!battleState) return;
          hitEnemy(c, t, 0.5, 'Glacial Resonator');
          t.effects = (t.effects||[]).filter(e=>e.name!=='Chill'&&e.name!=='Icicle');
          renderBattleUI(); checkBattleEnd();
        });
      }, _li*150);
    });

  } else if(ba.type==='GideonTalent'){
    const villain = battleState.enemies.find(e=>e.isAlive&&(e.effects||[]).some(ef=>ef.name==='Villain'));
    addBattleLog(`${c.name}: Стражья Клятва — 4 удара!`, 'buff');
    // 4 hits x25% ATK each — all target Villain if present
    for(let _i=0;_i<4;_i++){
      const _tgt = (villain&&villain.isAlive)
        ? villain
        : enemyAlive[Math.floor(Math.random()*enemyAlive.length)];
      if(_tgt&&_tgt.isAlive){
        const _casterEl = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
        const _tgtEl    = document.getElementById('btl-enemy-'+_tgt.id);
        const _hitIdx   = _i;
        const _tgtSnap  = _tgt;
        setTimeout(()=>{
          if(!battleState) return;
          gideonVFX('spear', _casterEl, _tgtEl, ()=>{
            if(!battleState) return;
            hitEnemy(c, _tgtSnap, 0.25, `Стражья Клятва #${_hitIdx+1}`);
            renderBattleUI(); checkBattleEnd();
          });
        }, _i * 220);
      }
    }
    // Blessing: +3% ATK stacking up to 5x for all allies
    if(battleState){
      const blessStacks = Math.min(5, ((c._blessStacks||0) + 1));
      c._blessStacks = blessStacks;
      battleState.party.filter(p=>p&&p.isAlive).forEach(a=>{
        const existing = (a.effects||[]).find(e=>e.name==='Gideon Blessing');
        if(existing){
          existing.value = 0.03 * blessStacks;
          existing.stacks = blessStacks;
          existing.description = `+${blessStacks*3}% ATK (×${blessStacks})`;
        } else {
          addStatusEffect(a,'Gideon Blessing','buff',0.03*blessStacks,'#ffd700',4,
            `+${blessStacks*3}% ATK (×${blessStacks})`,c.name,false);
        }
      });
      addBattleLog(`⚔ Blessing ×${blessStacks}: +${blessStacks*3}% ATK всем`,'buff');
    }
    renderBattleUI();
    checkBattleEnd();

  } else if(ba.type==='ArianaOtchuzhdenie'){
    const mainIdx = Math.floor(Math.random()*battleState.enemies.length);
    const main = battleState.enemies[mainIdx];
    if(!main||!main.isAlive) return;
    addBattleLog(`${c.name}: Отчуждение невежеств!`, 'buff');
    const _cElA = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    const _tElA = document.getElementById('btl-enemy-'+main.id);
    arianaVFX('ult', _cElA, _tElA, ()=>{
      if(!battleState) return;
      hitEnemy(c, main, 1.5, 'Отчуждение');
      if(mainIdx>0 && battleState.enemies[mainIdx-1].isAlive)
        hitEnemy(c, battleState.enemies[mainIdx-1], 0.75, 'Отчуждение(adj)');
      if(mainIdx<battleState.enemies.length-1 && battleState.enemies[mainIdx+1].isAlive)
        hitEnemy(c, battleState.enemies[mainIdx+1], 0.75, 'Отчуждение(adj)');
      if(main.isAlive)
        addDotEffect(main,'Quantum Mark',Math.round(c.atk*0.3),'#9966ff',2,c.name);
      c.arianaDiamonds=Math.min(4,(c.arianaDiamonds||0)-1);
      renderBattleUI(); checkBattleEnd();
    });

  } else if(ba.type==='RaidenCharge'){
    const tgt = ba.extra&&ba.extra.tgt&&ba.extra.tgt.isAlive
      ? ba.extra.tgt
      : enemyAlive[Math.floor(Math.random()*enemyAlive.length)];
    if(!tgt||!tgt.isAlive) return;

    const chainReady = c._raidenChainReady;
    c.raidenCharges = Math.max(0,(c.raidenCharges||0)-1);
    if(c.raidenCharges <= 0) c._raidenChainReady = false;

    const casterEl = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    const tgtEl    = document.getElementById('btl-enemy-'+tgt.id);

    if(chainReady && c.raidenCharges <= 0){
      // ── Цепная Гроза: прыгает по всем врагам с Shock ──
      addBattleLog(`⚡⚡ Цепная Гроза! Прыжок по всем врагам с Shock!`,'crit');
      const shockTargets = enemyAlive.filter(e=>(e.effects||[]).some(ef=>ef.name==='Shock'));
      const targets = shockTargets.length ? shockTargets : enemyAlive;
      targets.forEach((e,i)=>{
        const eEl = document.getElementById('btl-enemy-'+e.id);
        setTimeout(()=>{
          if(!battleState||!e.isAlive) return;
          raidenChainVFX(casterEl, eEl, ()=>{
            if(!battleState) return;
            hitEnemy(c, e, 0.8, 'Цепная Гроза');
            addDotEffect(e,'Shock',Math.round(c.atk*0.25),'#cc44ff',1,c.name);
            renderBattleUI(); checkBattleEnd();
          });
        }, i*180);
      });
    } else {
      // ── Обычный Молниеотклик: 120% + Shock ──
      addBattleLog(`⚡ Молниеотклик!`,'buff');
      raidenStrikeVFX(casterEl, tgtEl, ()=>{
        if(!battleState||!tgt.isAlive) return;
        hitEnemy(c, tgt, 1.2, 'Молниеотклик');
        addDotEffect(tgt,'Shock',Math.round(c.atk*0.3),'#cc44ff',1,c.name);
        // Heavens: союзник наносящий DoT получает +10% DMG
        _applyHeavens(c);
        renderBattleUI(); checkBattleEnd();
      });
    }
    renderBattleUI();
    checkBattleEnd();
  } else if(ba.type==='RaidenTalent'){
    // legacy fallback
    const tgt = ba.extra&&ba.extra.tgt&&ba.extra.tgt.isAlive ? ba.extra.tgt : enemyAlive[0];
    if(!tgt||!tgt.isAlive) return;
    addBattleLog(`${c.name}: Дополнительный удар!`, 'buff');
    hitEnemy(c, tgt, 1.2, 'Raiden — Бонус-удар');
    addDotEffect(tgt,'Shock',Math.round(c.atk*0.3),'#cc44ff',1,c.name);
    renderBattleUI();
    checkBattleEnd();
  }
  if(c && c.isAlive) c.energy = Math.min(c.maxEnergy, (c.energy||0) + 25);
}

// ── DoT tick at turn start ──
function tickDotsForUnit(unit){
  if(!unit) return;
  const effects = unit.effects||[];

  // Apply DoT damage
  effects.filter(e=>e.type==='dot').forEach(e=>{
    const perStack = e.value||0;
    const stacks   = e.stacks||1;
    const dmg      = Math.max(1,Math.round(perStack*stacks));
    unit.hp = Math.max(0, unit.hp - dmg);
    spawnDotFloat(unit, dmg, e);
    addBattleLog(`${unit.name} — ${e.name} ×${stacks}: −${dmg} урона`, 'crit');
    battleStats.dotTicks++;
    if(unit.hp<=0){ unit.hp=0; unit.isAlive=false; }
    // Break DoT: снимаем ceil(2/3) стаков каждый ход
    if(e.isBreakDot){
      const remove = Math.ceil(stacks * 2 / 3);
      e.stacks = Math.max(0, stacks - remove);
      if(e.stacks <= 0) e._expired = true;
    }
    // Quantum/Imaginary break DoT: взрывается в ход юнита
    if((e.name==='Удержание'||e.name==='Заключение') && battleState.enemies.includes(unit)){
      const attacker = e._sourceChar;
      const dmgExplosion = (e.name==='Удержание')
        ? Math.max(1, Math.round((attacker?attacker.atk:100)*0.15 + unit.maxHp*0.10))
        : Math.max(1, Math.round((attacker?attacker.atk:100)*0.15 * (attacker?attacker.breakEffect:1)*5));
      unit.hp = Math.max(0, unit.hp - dmgExplosion);
      spawnDmgFloat(unit.id, dmgExplosion, false);
      addBattleLog(`💥 ${unit.name} — ${e.name} взрыв: −${dmgExplosion}`, 'crit');
      if(unit.hp<=0){ unit.hp=0; unit.isAlive=false; }
      e.stacks = Math.max(0, (e.stacks||1)-1);
      if(e.stacks<=0) e._expired = true;
    }
  });

  // Tick shield duration
  tickShieldForUnit(unit);

  // Tick durations — decrement, then remove expired
  unit.effects = effects.filter(e=>{
    if(e._expired) return false;
    if(e.type==='dot' && e.isBreakDot && (e.stacks||0)<=0) return false;
    if(e.is_infinite || e.duration===-1 || e.duration==='infinite') return true;
    if(typeof e.duration==='number'){
      e.duration--;
      return e.duration>0;
    }
    return true;
  });
}

function spawnDotFloat(unit, dmg, effect){
  const d = getEffectDisplay(effect);
  let el = null;
  if(battleState.enemies.includes(unit)){
    el = document.getElementById('btl-enemy-'+unit.id);
  } else {
    const idx = battleState.party.indexOf(unit);
    el = document.getElementById('btl-ally-card-'+idx);
  }
  if(!el) return;
  const r = el.getBoundingClientRect();
  const span = document.createElement('div');
  span.className='btl-dot-float';
  span.style.left = (r.left + r.width/2 - 30 + (Math.random()*20-10)) + 'px';
  span.style.top  = (r.top + 10) + 'px';
  span.style.color = d.color;
  span.textContent = `${d.icon} −${dmg}`;
  document.body.appendChild(span);
  setTimeout(()=>span.remove(), 1200);
}

// Helper: add a DoT effect (stackable)
function addDotEffect(target, name, value, color, duration, source, maxStacks){
  target.effects = target.effects||[];
  maxStacks = maxStacks || 8;
  const ex = target.effects.find(e=>e.name===name&&e.type==='dot');
  if(ex){
    ex.stacks  = Math.min((ex.stacks||1)+1, maxStacks);
    ex.duration = Math.max(ex.duration, duration);
  } else {
    target.effects.push({name, type:'dot', value, color, duration,
      stackable:true, stacks:1, is_infinite:false, source, maxStacks});
  }
  // Скверна: каждый новый DoT на носителе = +1 к счётчику
  if((target.effects||[]).some(e=>e.name==='Скверна')){
    maliceTaintTick(`DoT:${name}`);
  }
  // Raiden Молниеотклик: любой DoT на враге (включая свой) = +1 к счётчику
  if(battleState && battleState.enemies.includes(target)){
    raidenAddCharge(source||'?');
    // Heavens: союзник-источник DoT получает +10% DMG
    if(source && source!=='Raiden' && source!=='Zephyr Talent'){
      const casterChar = battleState.party.find(p=>p&&p.name===source&&p.isAlive);
      if(casterChar) _applyHeavens(casterChar);
    }
  }
}

// Helper: add a status effect (non-stacking unless told)
function addStatusEffect(target, name, type, value, color, duration, desc, source, stackable=false){
  target.effects = target.effects||[];
  const ex = target.effects.find(e=>e.name===name);
  if(ex){
    if(stackable){
      ex.stacks = Math.min((ex.stacks||1)+1, 8);
      ex.duration = Math.max(ex.duration, duration);
    } else {
      // Нестакиваемый — только обновить длительность, не добавлять повторно
      if(duration !== -1) ex.duration = Math.max(ex.duration, duration);
    }
  } else {
    target.effects.push({name,type,value,color,duration,
      stackable,stacks:1,is_infinite:duration===-1,description:desc,source});
  }
}

// ── Player actions ──
// ── Ultimate cinematic flash ──
function playUltAnimation(c, onDone){
  const el    = document.getElementById('ult-flash-overlay');
  const bg    = document.getElementById('ult-flash-bg');
  const nameEl= document.getElementById('ult-flash-name');
  const skillEl=document.getElementById('ult-flash-skill');
  const col   = ELEM_COLORS[c.element]||'#ffd700';

  bg.style.background=`radial-gradient(ellipse 120% 60% at 50% 50%, ${col}22 0%, transparent 70%)`;
  nameEl.style.color  = col;
  nameEl.style.textShadow = `0 2px 4px rgba(0,0,0,.9)`;
  nameEl.textContent  = c.name;
  skillEl.textContent = `✦ Ultimate ✦`;

  // Clone nodes to retrigger animation
  const newBg   = bg.cloneNode(true);
  const newName = nameEl.cloneNode(true);
  const newSkill= skillEl.cloneNode(true);
  bg.replaceWith(newBg);
  nameEl.replaceWith(newName);
  skillEl.replaceWith(newSkill);

  el.classList.remove('hidden');
  setTimeout(()=>{
    el.classList.add('hidden');
    if(onDone) onDone();
  }, 850);
}

// ── Ult anytime: trigger ult of any ready ally ──
// Ультимейт — особый ход. Он не тратит обычный ход персонажа.
// После ульты состояние боя полностью восстанавливается.
function triggerAnyUlt(charIdx){
  if(!battleState) return;
  const c = battleState.party[charIdx];
  if(!c || !c.isAlive) return;
  if(c.energy < c.maxEnergy){ addBattleLog(`${c.name}: недостаточно энергии!`,'crit'); return; }
  // Нельзя использовать ульту если уже идёт чья-то ульта
  if(battleState._ultInterrupt) return;

  // Сохраняем полное состояние — включая chain_attack Frostbite
  const savedState = {
    currentUnit:   battleState.currentUnit,
    phase:         battleState.phase,
    inTargeting:   battleState.inTargeting,
    pendingSkill:  battleState.pendingSkill,
    pendingCfg:    battleState.pendingCfg,
    chainHits:     battleState._chainHits,
    chainMax:      battleState._chainMax,
    targetIdx:     battleState.targetIdx,
  };

  playUltAnimation(c, ()=>{
    if(!battleState) return;
    battleState.currentUnit = c;
    battleState.phase = 'player';
    battleState.inTargeting = true;
    battleState._ultInterrupt = savedState;

    const cfg = getCharCfg(c, 'ult');
    battleState.pendingSkill = 'ult';
    battleState.pendingCfg   = cfg;
    // Сбрасываем chain state на время ульты
    battleState._chainHits = 0;

    if(cfg.side==='ally'){
      battleState.allyTargetIdx=0;
    } else {
      battleState.targetIdx=0;
    }
    renderBattleUI();
    renderTargetingOverlay();
  });
}

// Stage 1: enter targeting mode
function doBattleAction(skill) {
  if(!battleState || battleState.phase!=='player') return;
  const c = battleState.currentUnit;
  if(!c || battleState.enemies.includes(c)) return;
  if(skill==='skill' && battleState.sp<=0){ addBattleLog('Not enough SP!','crit'); return; }
  if(skill==='ult' && c.energy<c.maxEnergy){ addBattleLog('Not enough energy!','crit'); return; }

  if(skill==='ult'){
    // Ульта активного персонажа — через triggerAnyUlt чтобы ход сохранился
    const idx = battleState.party.indexOf(c);
    triggerAnyUlt(idx);
  } else {
    _enterTargeting(c, skill);
  }
}

function _enterTargeting(c, skill){
  const cfg = getCharCfg(c, skill==='basic'?'basic':skill==='skill'?'skill':'ult');
  battleState.pendingSkill = skill;
  battleState.pendingCfg = cfg;
  battleState.inTargeting = true;
  // Raiden double_blast: сброс выбранных целей
  if(cfg.type==='double_blast') battleState._raidenTargets = [];
  // Frostbite chain_attack: сброс счётчика цепи
  if(cfg.type==='chain_attack'){
    battleState._chainHits = 0;   // сколько ударов уже нанесено
    battleState._chainMax  = 6;   // максимум цепочек
  }

  if(cfg.side==='ally'){
    const allyAlive=battleState.party.filter(p=>p&&p.isAlive);
    battleState.allyTargetIdx=Math.min(battleState.allyTargetIdx||0,allyAlive.length-1);
  } else {
    const enemyAlive=battleState.enemies.filter(e=>e.isAlive);
    battleState.targetIdx=Math.min(battleState.targetIdx||0,enemyAlive.length-1);
  }
  renderBattleUI();
  renderTargetingOverlay();
}

// Stage 2: confirm and execute
function confirmBattleAction(targetIdx) {
  if(!battleState||!battleState.inTargeting) return;
  const c = battleState.currentUnit;
  const skill = battleState.pendingSkill;
  const cfg = battleState.pendingCfg;
  battleState.inTargeting = false;

  if(cfg.side==='ally'){
    const allyAlive=battleState.party.filter(p=>p&&p.isAlive);
    const allyIdx = (targetIdx!==undefined)?targetIdx:battleState.allyTargetIdx;
    executeAllyAction(c, skill, cfg, allyAlive, allyIdx);
  } else if(cfg.type==='chain_attack'){
    const enemyAlive=battleState.enemies.filter(e=>e.isAlive);
    if(!enemyAlive.length){ _finishChainAttack(c); return; }
    if((battleState.sp||0)<=0 && (battleState._chainHits||0)===0){ cancelTargeting(); return; }

    const eidx = Math.min(battleState.targetIdx||0, enemyAlive.length-1);
    const tgt  = enemyAlive[eidx];

    // Каждый удар серии стоит 1 SP
    if((battleState.sp||0)<=0){ _finishChainAttack(c); return; }
    battleState.sp = Math.max(0,(battleState.sp||0)-1);

    battleState._chainHits = (battleState._chainHits||0)+1;
    const hitNum = battleState._chainHits;
    const prevChains = c.frostbiteChains||0;
    const hitMult = 1.0 + prevChains*0.20;

    const casterElC = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    const tgtElC    = document.getElementById('btl-enemy-'+tgt.id);

    // VFX → урон → +1 цепь → проверка продолжения
    frostbiteVFX('skill', casterElC, tgtElC, ()=>{
      if(!battleState) return;
      if(tgt.isAlive){
        const allEn2 = battleState.enemies;
        const tIdx2  = allEn2.indexOf(tgt);
        hitEnemy(c, tgt, hitMult, 'Frostbite — Цепь '+hitNum+(prevChains>0?' (+'+Math.round(prevChains*20)+'%)':''));
        [allEn2[tIdx2-1],allEn2[tIdx2+1]].filter(Boolean).forEach(adj=>{
          if(adj.isAlive) hitEnemy(c, adj, hitMult*0.5, 'Frostbite Цепь(adj)');
        });
        // Энергия за каждый удар серии
        c.energy = Math.min(c.maxEnergy,(c.energy||0)+20);
        c.frostbiteChains = Math.min(3,(c.frostbiteChains||0)+1);
        // Талант: каждые 3 атаки +1 цепь
        c._frostbiteAttackCount = (c._frostbiteAttackCount||0)+1;
        if(c._frostbiteAttackCount % 3 === 0){
          c.frostbiteChains = Math.min(3,(c.frostbiteChains||0)+1);
          addBattleLog('❄ Ледяная Охота: 3 атаки → +1 цепь ('+c.frostbiteChains+'/3)','buff');
        }
        addBattleLog('❄ Цепь '+hitNum+'/'+battleState._chainMax+' · цепи: '+c.frostbiteChains+'/3 · SP: '+(battleState.sp||0),'buff');
      }

      const maxReached = hitNum >= (battleState._chainMax||6);
      const noSP       = (battleState.sp||0)<=0;
      const noTargets  = !battleState||battleState.enemies.filter(e=>e.isAlive).length===0;

      if(maxReached || noSP || noTargets){
        // Финальный удар — сначала checkBattleEnd, потом финал
        renderBattleUI();
        checkBattleEnd();
        if(battleState) _doFrostFinalHit(c, ()=>_finishChainAttack(c));
      } else {
        // Продолжаем серию — явно держим inTargeting и обновляем UI цепочки
        battleState.inTargeting = true;
        renderBattleUI();  // перерисует карточки с новыми цепями/энергией
        // renderBattleUI внутри вызовет renderActionButtons через inTargeting=true
        // но на всякий случай явно вызываем снова
        renderTargetingOverlay();
        renderActionButtons(c);
      }
    });

    return;

  } else if(cfg.type==='double_blast'){
    // Raiden: передаём массив выбранных целей
    const enemyAlive=battleState.enemies.filter(e=>e.isAlive);
    const picked = (battleState._raidenTargets||[]).filter(e=>e.isAlive);
    // Если ни одной не выбрано — берём текущую
    if(!picked.length) picked.push(enemyAlive[Math.min(battleState.targetIdx,enemyAlive.length-1)]);
    battleState._raidenTargets=[];
    executeEnemyAction(c, skill, cfg, enemyAlive, battleState.enemies.indexOf(picked[0]), picked);
    // Ariana бонус-атака — double_blast тоже атака по врагу
    if(c.name!=='Ariana'){
      const ariana = battleState.party.find(p=>p&&p.name==='Ariana'&&p.isAlive);
      if(ariana && (ariana.arianaDiamonds||0)>0){
        ariana.arianaDiamonds = Math.max(0, ariana.arianaDiamonds-1);
        scheduleBonusAttack({name:'Отчуждение невежеств', icon:'◈', char:ariana, type:'ArianaOtchuzhdenie'});
      }
    }
    // Gideon prep
    if(c.name!=='Gideon'){
      const gideon = battleState.party.find(p=>p&&p.name==='Gideon'&&p.isAlive);
      if(gideon && skill==='skill') gideonAddPrep(gideon, 1, `навык ${c.name}`);
    }
  } else {
    const enemyAlive=battleState.enemies.filter(e=>e.isAlive);
    const enemyIdx = (targetIdx!==undefined)?targetIdx:battleState.targetIdx;
    executeEnemyAction(c, skill, cfg, enemyAlive, enemyIdx);
  }
  clearTargetingOverlay();
  renderBattleUI();
  checkBattleEnd();
  if(battleState){
    // Trigger talent bonus attacks
    // Ariana: бонус-атака только если союзник нанёс урон по врагу
    if(c.name!=='Ariana' && cfg && cfg.side==='enemy'){
      const ariana = battleState.party.find(p=>p&&p.name==='Ariana'&&p.isAlive);
      if(ariana && (ariana.arianaDiamonds||0)>0){
        ariana.arianaDiamonds = Math.max(0, ariana.arianaDiamonds-1);
        scheduleBonusAttack({name:'Отчуждение невежеств', icon:'◈', char:ariana, type:'ArianaOtchuzhdenie'});
      }
    }
    // Gideon talent: +1 Подготовка когда любой союзник (кроме самого Гидеона) использует навык по врагу
    if(c.name!=='Gideon'){
      const gideon = battleState.party.find(p=>p&&p.name==='Gideon'&&p.isAlive);
      if(gideon && cfg && cfg.side==='enemy' && skill==='skill'){
        gideonAddPrep(gideon, 1, `навык ${c.name}`);
      }
    }

    // Restore interrupted state if this was an anytime ult
    const interrupt = battleState._ultInterrupt;
    battleState._ultInterrupt = null;
    battleState.pendingSkill=null;
    battleState.pendingCfg=null;
    battleState._skillContext=null;
    if(interrupt){
      // Восстанавливаем предыдущее состояние
      const prev = interrupt;
      if(prev.phase==='enemy' && prev.currentUnit && prev.currentUnit.isAlive){
        // Ульта прервала ход врага — возобновляем
        battleState.currentUnit = prev.currentUnit;
        battleState.phase = 'enemy';
        battleState.inTargeting = false;
        renderBattleUI();
        bq.delay(600).then(()=>{ if(battleState && !battlePaused) doEnemyTurn(prev.currentUnit); });
      } else if(prev.phase==='player' && prev.currentUnit && prev.currentUnit.isAlive){
        // Ульта прервала ход игрока — восстанавливаем его ход
        battleState.currentUnit = prev.currentUnit;
        battleState.phase = 'player';
        // Если прерывалась chain_attack — восстанавливаем её
        if(prev.inTargeting && prev.pendingCfg && prev.pendingCfg.type==='chain_attack'){
          battleState.inTargeting = true;
          battleState.pendingSkill = prev.pendingSkill;
          battleState.pendingCfg   = prev.pendingCfg;
          battleState._chainHits   = prev.chainHits;
          battleState._chainMax    = prev.chainMax;
          battleState.targetIdx    = prev.targetIdx;
          renderBattleUI();
          renderTargetingOverlay();
          renderActionButtons(prev.currentUnit);
        } else {
          // Обычный ход — просто возвращаем управление
          battleState.inTargeting = false;
          renderBattleUI();
        }
      } else {
        // Предыдущий юнит мёртв — двигаемся дальше
        battleState.currentUnit=null;
        battleState.phase='idle';
        battleState.inTargeting=false;
        flushBonusAttacks(()=>{ if(battleState) bq.delay(300).then(()=>{ if(battleState) scheduleNextTurn(); }); });
      }
    } else {
      battleState.currentUnit=null;
      battleState.phase='idle';
      flushBonusAttacks(()=>{ if(battleState) bq.delay(300).then(()=>{ if(battleState) scheduleNextTurn(); }); });
    }
  }
}

function cancelTargeting(){
  if(!battleState) return;
  battleState.inTargeting=false;
  battleState.pendingSkill=null;
  battleState.pendingCfg=null;
  battleState._raidenTargets=[];
  battleState._chainHits=0;
  clearTargetingOverlay();
  renderBattleUI();
}

// Финальный удар серии Frostbite с накопленными цепями
function _doFrostFinalHit(c, onDone){
  if(!battleState){ if(onDone) onDone(); return; }
  const enemyAlive = battleState.enemies.filter(e=>e.isAlive);
  if(!enemyAlive.length){ if(onDone) onDone(); return; }
  const eidx = Math.min(battleState.targetIdx||0, enemyAlive.length-1);
  const tgt  = enemyAlive[eidx];
  const chains = c.frostbiteChains||0;
  const finalMult = 1.2 + chains*0.25;
  const casterElF = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
  const tgtElF    = document.getElementById('btl-enemy-'+tgt.id);
  addBattleLog('❄ Финальный удар! ×'+finalMult.toFixed(2)+' (цепи: '+chains+'/3)','crit');
  frostbiteVFX('ult', casterElF, tgtElF, ()=>{
    if(!battleState) return;
    const allEn2 = battleState.enemies;
    const tIdx2  = allEn2.indexOf(tgt);
    hitEnemy(c, tgt, finalMult, 'Frostbite — Финал ('+chains+' цепи)');
    [allEn2[tIdx2-1],allEn2[tIdx2+1]].filter(Boolean).forEach(adj=>{
      if(adj.isAlive) hitEnemy(c, adj, finalMult*0.6, 'Frostbite Финал(adj)');
    });
    // Цепи НЕ сбрасываются после серии
    renderBattleUI();
    checkBattleEnd();
    if(onDone) onDone();
  });
}

// Завершает цепную атаку — передаёт ход (цепи не сбрасываются)
function _finishChainAttack(c){
  if(!battleState) return;
  addBattleLog('❄ Серия завершена · цепи: '+(c.frostbiteChains||0)+'/3','buff');
  battleState.inTargeting=false;
  battleState.pendingSkill=null;
  battleState.pendingCfg=null;
  battleState._chainHits=0;
  clearTargetingOverlay();
  renderBattleUI();
  checkBattleEnd();
  if(battleState){
    battleState.currentUnit=null;
    battleState.phase='idle';
    flushBonusAttacks(()=>{ if(battleState) bq.delay(400).then(()=>{ if(battleState) scheduleNextTurn(); }); });
  }
}

// Called when toughness hits 0 — applies break effects based on attacker element
function triggerBreak(c, tgt){
  // ── Base break damage: 100 × breakEffect ──
  const breakDmg = Math.max(1, Math.round(100 * (c.breakEffect||1.0)));
  tgt.hp = Math.max(0, tgt.hp - breakDmg);
  spawnDmgFloat(tgt.id, breakDmg, false);
  addBattleLog(`⚡ ${tgt.name} BREAK! −${breakDmg.toLocaleString()} (×${c.breakEffect||1}BE)`, 'crit');
  battleStats.breaksTriggered++;
  tgt._avFlash = 'delayed'; // trigger visual flash on AV bar
  if(tgt.hp<=0){tgt.hp=0;tgt.isAlive=false;addBattleLog(`${tgt.name} defeated!`,'crit');}

  // ── Base action delay: breakDelay % (default 10%) ──
  // 10000 gauge = full turn; so 10% = 1000 gauge penalty
  const baseDelayGauge = Math.round(10000 * (tgt.breakDelay||0.10));
  tgt.actionGauge = Math.max(0, (tgt.actionGauge||0) - baseDelayGauge);

  const elem = c.element||'Physical';

  // ── Вспомогательная функция: добавить break DoT (стак до 25, снимается 2/3/ход) ──
  function addBreakDot(name, value, color){
    tgt.effects = tgt.effects||[];
    const ex = tgt.effects.find(e=>e.name===name&&e.type==='dot');
    if(ex){
      ex.stacks = Math.min((ex.stacks||1)+1, 25);
      ex.duration = -1; // бесконечный (сам убывает через стаки)
      ex.is_infinite = true;
    } else {
      tgt.effects.push({name, type:'dot', value, color,
        duration:-1, is_infinite:true, stackable:true, stacks:1,
        maxStacks:25, isBreakDot:true, _sourceChar:c, source:c.name});
    }
  }

  switch(elem){
    // ── ОГОНЬ: +10% ATK доп. урон, Горение DoT ──
    case 'Fire': {
      const extraDmg = Math.max(1, Math.round(c.atk * 0.10));
      tgt.hp = Math.max(0, tgt.hp - extraDmg);
      spawnDmgFloat(tgt.id, extraDmg, false);
      addBreakDot('Горение', Math.round(c.atk*0.03), '#ff6600');
      addBattleLog(`🔥 ${tgt.name}: Горение×1! (+${extraDmg} доп.)`, 'crit'); break;
    }
    // ── ВЕТЕР: +10% ATK доп. урон, Выветривание DoT ──
    case 'Wind': {
      const extraDmg = Math.max(1, Math.round(c.atk * 0.10));
      tgt.hp = Math.max(0, tgt.hp - extraDmg);
      spawnDmgFloat(tgt.id, extraDmg, false);
      addBreakDot('Выветривание', Math.round(c.atk*0.03), '#88ff44');
      addBattleLog(`🌪 ${tgt.name}: Выветривание×1! (+${extraDmg} доп.)`, 'crit'); break;
    }
    // ── ФИЗИЧЕСКИЙ: +10% ATK доп. урон, Дробление DoT ──
    case 'Physical': {
      const extraDmg = Math.max(1, Math.round(c.atk * 0.10));
      tgt.hp = Math.max(0, tgt.hp - extraDmg);
      spawnDmgFloat(tgt.id, extraDmg, false);
      addBreakDot('Дробление', Math.round(c.atk*0.03), '#cc9944');
      addBattleLog(`💢 ${tgt.name}: Дробление×1! (+${extraDmg} доп.)`, 'crit'); break;
    }
    // ── ЭЛЕКТРИЧЕСКИЙ: +10% ATK доп. урон, Шок DoT ──
    case 'Lightning': {
      const extraDmg = Math.max(1, Math.round(c.atk * 0.10));
      tgt.hp = Math.max(0, tgt.hp - extraDmg);
      spawnDmgFloat(tgt.id, extraDmg, false);
      addBreakDot('Шок', Math.round(c.atk*0.03), '#cc44ff');
      addBattleLog(`⚡ ${tgt.name}: Шок×1! (+${extraDmg} доп.)`, 'crit'); break;
    }
    // ── КВАНТОВЫЙ: доп. задержка 15%, Удержание DoT (взрывается в ход врага) ──
    case 'Quantum': {
      tgt.actionGauge = Math.max(0, (tgt.actionGauge||0) - Math.round(10000*0.15));
      tgt.effects = tgt.effects||[];
      const exQ = tgt.effects.find(e=>e.name==='Удержание'&&e.type==='dot');
      if(!exQ){
        tgt.effects.push({name:'Удержание', type:'dot', value:0, color:'#9966ff',
          duration:-1, is_infinite:true, stackable:false, stacks:1,
          maxStacks:1, isBreakDot:false, _sourceChar:c, source:c.name});
      }
      addBattleLog(`◈ ${tgt.name}: Удержание! +15% задержка`, 'crit'); break;
    }
    // ── МНИМЫЙ: доп. задержка 15%, Заключение DoT (взрывается в ход врага) ──
    case 'Imaginary': {
      tgt.actionGauge = Math.max(0, (tgt.actionGauge||0) - Math.round(10000*0.15));
      tgt.effects = tgt.effects||[];
      const exI = tgt.effects.find(e=>e.name==='Заключение'&&e.type==='dot');
      if(!exI){
        tgt.effects.push({name:'Заключение', type:'dot', value:0, color:'#ddccff',
          duration:-1, is_infinite:true, stackable:false, stacks:1,
          maxStacks:1, isBreakDot:false, _sourceChar:c, source:c.name});
      }
      addBattleLog(`🔮 ${tgt.name}: Заключение! +15% задержка`, 'crit'); break;
    }
    // ── ЛЕДЯНОЙ: доп. задержка 35%, нет DoT ──
    case 'Ice': {
      tgt.actionGauge = Math.max(0, (tgt.actionGauge||0) - Math.round(10000*0.35));
      addBattleLog(`❄ ${tgt.name}: Ледяной слом! +35% задержка`, 'crit'); break;
    }
  }

  if(!tgt.isAlive) return;

  // ── Lyra talent: Glacial Resonator on any break ──
  const lyra = battleState.party.find(p=>p&&p.name==='Lyra'&&p.isAlive);
  if(lyra && lyra!==c){
    scheduleBonusAttack({name:'Glacial Resonator', icon:'🧊', char:lyra, type:'LyraTalent'});
    // Ice Break: все союзники получают +1 SPD на 2 хода
    if(elem==='Ice'){
      battleState.party.filter(p=>p&&p.isAlive).forEach(a=>{
        addStatusEffect(a,'Ледяной Поток','spd',1,'#88ccff',2,'+1 SPD (Lyra Талант)',lyra.name,false);
      });
      addBattleLog('🧊 Lyra Талант: Ice Break — все союзники +1 SPD','buff');
    }
  }
  // ── Frostbite талант: при Break (от любого союзника кроме себя) +1 цепь ──
  const frostbiteT = battleState.party.find(p=>p&&p.name==='Frostbite'&&p.isAlive);
  if(frostbiteT && c!==frostbiteT){
    frostbiteT.frostbiteChains = Math.min(3,(frostbiteT.frostbiteChains||0)+1);
    addBattleLog(`❄ Frostbite: Break → цепь ${frostbiteT.frostbiteChains}/3`,'buff');
  }
}

function calcDmg(c, tgt, mult){
  const isWeak = tgt.weaknesses && tgt.weaknesses.includes(c.element);
  const weakBonus = isWeak ? 1.15 : 1;
  // Пустота на атакующем: −20% ATK
  const voidDebuff = (c.effects||[]).some(e=>e.name==='Пустота') ? 0.80 : 1.0;

  // Toughness damage ONLY on weakness match
  if(isWeak && tgt.toughness>0 && !tgt.broken){
    const tDmg = Math.round(30 * mult);
    tgt.toughness = Math.max(0, tgt.toughness - tDmg);
    if(tgt.toughness<=0){
      tgt.broken=true;
      tgt.brokenTimer=3;
      // trigger break effects after damage is applied (deferred)
      tgt._pendingBreak = c;
    }
  }
  const brokenBonus = tgt.broken ? 1.5 : 1;
  const crit = Math.random() < (c.critRate||0.05);
  const critMult = crit ? (1+(c.critDmg||0.5)) : 1;

  // Vulnerability / dmg_taken bonus
  let vulnMult = 1;
  (tgt.effects||[]).forEach(e=>{
    if(e.type==='vuln'||e.type==='dmg_taken') vulnMult += (e.value||0)*(e.stacks||1);
    if(e.type==='freeze') vulnMult += 0.05;
    if(e.type==='dmg_taken_ice'&&c.element==='Ice') vulnMult += (e.value||0)*(e.stacks||1);
    // Разлом / Распад / Приговор embedded vuln bonus
    if(e._vulnBonus) vulnMult += e._vulnBonus;
  });
  // DEF reduction bonus
  let defMult = 1;
  (tgt.effects||[]).forEach(e=>{
    if(e.type==='heat'||e.type==='burn'||e.type==='def') defMult += (e.value||0)*(e.stacks||1);
    // Квантовая Метка: stacks * -5% DEF
    if(e.name==='Квантовая Метка') defMult += -0.05*(e.stacks||1);
  });

  const dmg = Math.max(1, Math.round(c.atk * voidDebuff * mult * weakBonus * brokenBonus * critMult * vulnMult * Math.max(0.5,defMult) * (0.95+Math.random()*.1)));
  // Статистика
  battleStats.totalDmg += dmg;
  battleStats.totalHits++;
  if(crit) battleStats.critHits++;
  return {dmg, crit, weak:isWeak};
}

// ── Гидеон: добавить Подготовку и проверить порог ──
function gideonAddPrep(gideon, amount, reason){
  if(!gideon||!gideon.isAlive) return;
  gideon.gideonPrep = (gideon.gideonPrep||0) + amount;
  addBattleLog(`⚔ Gideon Подготовка +${amount} (${reason}): ${gideon.gideonPrep}/8`,'buff');
  while(gideon.gideonPrep >= 8){
    gideon.gideonPrep -= 8;
    scheduleBonusAttack({name:'Стражья Клятва', icon:'⚔', char:gideon, type:'GideonTalent'});
  }
}
// ── Raiden: талант «Молниеотклик» ──────────────────────────────────────────
// Когда союзник (не Raiden) накладывает DoT → +1 заряд, один раз за ход.
// Флаг _raidenGotChargeThisTurn сбрасывается в scheduleNextTurn.
// Бонус-атаки не сбрасывают флаг → не дают дополнительный заряд.
function raidenAddCharge(source){
  if(!battleState) return;
  const raiden = battleState.party.find(p=>p&&p.name==='Raiden'&&p.isAlive);
  if(!raiden) return;
  if(source==='Raiden') return;
  if(raiden._raidenGotChargeThisTurn) return;
  if((raiden.raidenCharges||0) >= 2) return;

  raiden._raidenGotChargeThisTurn = true;
  raiden.raidenCharges = (raiden.raidenCharges||0) + 1;
  if(raiden.raidenCharges >= 2) raiden._raidenChainReady = true;
  addBattleLog(`⚡ Молниеотклик: заряд ${raiden.raidenCharges}/2`,'buff');
  scheduleBonusAttack({name:'Молниеотклик', icon:'⚡', char:raiden, type:'RaidenCharge'});
}
// ═══════════════════════════════════════════════════════════
// Each unit has c.shieldData = {value, stackable, maxValue, source, color, duration}
// c.shield = current absorbed value (kept for legacy damage calc compatibility)

// ── Raiden талант: Heavens — союзник получает +10% DMG при наложении DoT ──
function _applyHeavens(caster){
  if(!battleState||!caster||!caster.isAlive) return;
  const raiden = battleState.party.find(p=>p&&p.name==='Raiden'&&p.isAlive);
  if(!raiden||caster===raiden) return;
  addStatusEffect(caster,'Heavens','buff',0.10,'#cc44ff',1,'+10% урона (Raiden талант)',raiden.name,false);
  addBattleLog(`⚡ Heavens: ${caster.name} +10% урона`,'buff');
}

const SHIELD_MAX_PCT = 0.60; // max shield = 60% of unit maxHp

function getShieldMax(unit){
  return Math.round((unit.maxHp||1000) * SHIELD_MAX_PCT);
}

// Apply a shield to a unit.
// stackable: true = adds on top; false = non-stackable (Gideon-style)
// Non-stackable on stackable: becomes stackable, value replaces if higher + refresh
// Stackable on non-stackable: becomes stackable, add on top
// Non-stackable on non-stackable: replace only if higher value, no duration refresh otherwise
function applyShield(unit, amount, stackable, source, color, duration){
  if(!unit) return;
  const maxVal = getShieldMax(unit);
  const sd = unit.shieldData;

  if(!sd || sd.value <= 0){
    // Fresh shield
    unit.shieldData = {
      value: Math.min(amount, maxVal),
      stackable: stackable,
      maxValue: maxVal,
      source, color, duration
    };
  } else if(!sd.stackable && !stackable){
    // Non-stackable on non-stackable: replace only if strictly higher
    if(amount > sd.value){
      sd.value = Math.min(amount, maxVal);
      sd.source = source; sd.color = color; sd.duration = duration;
    }
    // else: nothing happens, duration NOT refreshed
  } else if(sd.stackable && !stackable){
    // Non-stackable applied on top of stackable:
    // replace value if higher, stay stackable
    if(amount > sd.value){
      sd.value = Math.min(amount, maxVal);
      sd.source = source; sd.color = color; sd.duration = duration;
    }
    sd.stackable = true;
  } else if(!sd.stackable && stackable){
    // Stackable on non-stackable: add on top, become stackable
    sd.value = Math.min(sd.value + amount, maxVal);
    sd.stackable = true;
    // Keep longer duration
    if(duration > sd.duration) { sd.source = source; sd.color = color; sd.duration = duration; }
  } else {
    // Stackable on stackable: add, cap at max
    sd.value = Math.min(sd.value + amount, maxVal);
    if(duration > sd.duration) { sd.source = source; sd.color = color; sd.duration = duration; }
  }
  unit.shield = unit.shieldData.value; // sync legacy field
  // Sync effects array for UI display
  _syncShieldEffect(unit);
}

function _syncShieldEffect(unit){
  const sd = unit.shieldData;
  unit.effects = (unit.effects||[]).filter(e=>e.type!=='shield');
  if(sd && sd.value > 0){
    unit.effects.push({
      name: 'Щит',
      type: 'shield',
      color: sd.color||'#aaddff',
      duration: sd.duration||-1,
      is_infinite: sd.duration===-1,
      value: sd.value,
      stacks: 1,
      stackable: sd.stackable,
      source: sd.source||'',
      description: `${sd.stackable?'Складываемый':'Нескладываемый'} щит: ${Math.round(sd.value).toLocaleString()} / ${Math.round(sd.maxValue||0).toLocaleString()}`
    });
  }
}

function absorbShield(unit, dmg){
  if(!unit.shieldData || unit.shieldData.value <= 0) return 0;
  const absorbed = Math.min(unit.shieldData.value, dmg);
  unit.shieldData.value -= absorbed;
  unit.shield = unit.shieldData.value;
  if(unit.shieldData.value <= 0){
    unit.shieldData = null;
    unit.shield = 0;
    unit.effects = (unit.effects||[]).filter(e=>e.type!=='shield');
  } else {
    _syncShieldEffect(unit);
  }
  return absorbed;
}

function tickShieldForUnit(unit){
  if(!unit.shieldData) return;
  const sd = unit.shieldData;
  if(sd.duration === -1 || sd.duration === 'infinite') return;
  if(typeof sd.duration === 'number'){
    sd.duration--;
    if(sd.duration <= 0){
      unit.shieldData = null;
      unit.shield = 0;
      unit.effects = (unit.effects||[]).filter(e=>e.type!=='shield');
    } else {
      _syncShieldEffect(unit);
    }
  }
}

// ── Villain transfer: when Villain dies, move mark to enemy with highest maxHp ──
function transferVillainIfNeeded(deadUnit){
  if(!battleState) return;
  const hadVillain = (deadUnit.effects||[]).some(e=>e.name==='Villain');
  if(!hadVillain) return;
  const gideon = battleState.party.find(p=>p&&p.name==='Gideon'&&p.isAlive);
  if(!gideon) return;
  const alive = battleState.enemies.filter(e=>e.isAlive && e!==deadUnit);
  if(!alive.length) return;
  const next = alive.reduce((best,e)=>e.maxHp>best.maxHp?e:best, alive[0]);
  // Remove villain from all
  battleState.enemies.forEach(e=>{ e.effects=(e.effects||[]).filter(ef=>ef.name!=='Villain'); });
  addStatusEffect(next,'Villain','special',0,'#ffd700',-1,'Удары союзников дают Гедеону +1 Подготовку',gideon.name);
  next.effects[next.effects.length-1].is_infinite=true;
  addBattleLog(`⚔ Злодей переходит → ${next.name}!`,'buff');
}



// ── Malice: перенос Скверны при смерти носителя ──
function transferTaintIfNeeded(deadUnit){
  if(!battleState) return;
  const taintEff = (deadUnit.effects||[]).find(e=>e.name==='Скверна');
  if(!taintEff) return;
  const malice = battleState.party.find(p=>p&&p.name==='Malice'&&p.isAlive);
  if(!malice) return;
  const alive = battleState.enemies.filter(e=>e.isAlive && e!==deadUnit);
  if(!alive.length){ addBattleLog('🌑 Скверна: носитель мёртв, новых целей нет.','crit'); return; }
  const next = alive.reduce((best,e)=>e.maxHp>best.maxHp?e:best, alive[0]);
  battleState.enemies.forEach(e=>{ e.effects=(e.effects||[]).filter(ef=>ef.name!=='Скверна'); });
  const stacks = taintEff._taintCount||0;
  addStatusEffect(next,'Скверна','taint',0,'#55ff88',3,`Скверна ×${stacks}/10 (перешла)`,malice.name,false);
  const newEff = next.effects.find(e=>e.name==='Скверна');
  if(newEff){ newEff.stacks=stacks; newEff._taintCount=stacks; }
  addBattleLog(`🌑 Скверна переходит → ${next.name} (×${stacks})!`,'crit');
}

// ── Malice: добавить стак Скверны на носителя и проверить взрыв ──
function maliceTaintTick(source){
  if(!battleState) return;
  const malice = battleState.party.find(p=>p&&p.name==='Malice'&&p.isAlive);
  if(!malice) return;
  const bearer = battleState.enemies.find(e=>e.isAlive&&(e.effects||[]).some(ef=>ef.name==='Скверна'));
  if(!bearer) return;
  const eff = bearer.effects.find(e=>e.name==='Скверна');
  if(!eff) return;
  eff._taintCount = (eff._taintCount||0)+1;
  eff.stacks = eff._taintCount;
  eff.description = `Скверна ×${eff._taintCount}/10`;
  addBattleLog(`🌑 Скверна +1 → ${eff._taintCount}/10 (${bearer.name}) [${source}]`,'buff');
  if(eff._taintCount>=10) maliceTaintExplode(malice, bearer, eff);
}

// ── Malice: взрыв Скверны ──
function maliceTaintExplode(malice, bearer, eff){
  if(!battleState) return;
  eff._taintCount = 0;
  eff.stacks = 0;
  eff.duration = 3;
  eff.description = 'Скверна ×0/10';
  const enemyAlive = battleState.enemies.filter(e=>e.isAlive);
  addBattleLog('💥 ВЗРЫВ СКВЕРНЫ! AoE по всем!','crit');
  battleStats.taintExplosions++;
  // Урон считается как урон навыка — активируем контекст skill
  const prevSkill = battleState.pendingSkill;
  const prevCtx = battleState._skillContext;
  battleState.pendingSkill = 'skill';
  battleState._skillContext = 'skill';
  enemyAlive.forEach(e=>{
    hitEnemy(malice, e, 0.8, 'Скверна — Взрыв');
    addDotEffect(e,'Wind Shear',Math.round(malice.atk*0.5),'#88ff44',2,malice.name,25);
  });
  battleState.pendingSkill = prevSkill;
  battleState._skillContext = prevCtx;
  // Талант: +15 энергии Мэлис + +1 SP команде
  malice.energy = Math.min(malice.maxEnergy,(malice.energy||0)+15);
  if(battleState.sp<battleState.maxSp){ battleState.sp++; addBattleLog('🌑 Нечистая Жатва: +1 SP','buff'); }
  renderBattleUI();
  checkBattleEnd();
}

// ── Зефир: наложить Windbreaker на всех живых врагов ──
function ensureWindbreaker(){
  const zephyr = battleState&&battleState.party.find(p=>p&&p.name==='Zephyr'&&p.isAlive);
  if(!zephyr) return;
  (battleState.enemies||[]).filter(e=>e.isAlive).forEach(e=>{
    addStatusEffect(e,'Windbreaker','debuff',0,'#88ff44',-1,'Ветер Зефира: при ударе навыком — Wind Shear','Zephyr',false);
  });
}

function hitEnemy(c, tgt, mult, logLabel){
  if(!tgt||!tgt.isAlive) return;
  const{dmg,crit,weak}=calcDmg(c,tgt,mult);
  tgt.hp=Math.max(0,tgt.hp-dmg);
  const elemCol = c && c.element ? (ELEM_COLORS[c.element]||null) : null;
  spawnDmgFloat(tgt.id,dmg,crit,elemCol);
  addBattleLog(`${logLabel||c.name}→${tgt.name}: ${dmg.toLocaleString()}${crit?' ✦CRIT':''}${weak?' ⚡WEAK':''}`,crit?'crit':'');

  // Play character VFX on enemy element
  const tgtEl = document.getElementById('btl-enemy-'+tgt.id);
  if(tgtEl && battleState.party.includes(c)){
    const skillNow = battleState.pendingSkill||'basic';
    playCharVFX(c, skillNow, tgtEl);
  }

  // Process pending break AFTER damage
  if(tgt._pendingBreak){
    const breaker=tgt._pendingBreak;
    tgt._pendingBreak=null;
    triggerBreak(breaker,tgt);
  }
  // Zephyr Talent: когда по врагу с Windbreaker проходит урон навыка любого союзника — +1 Wind Shear
  if(battleState && battleState.party.includes(c) && tgt.isAlive){
    const skillCtx = battleState._skillContext || battleState.pendingSkill;
    const hasWindbreaker = (tgt.effects||[]).some(e=>e.name==='Windbreaker');
    if(skillCtx==='skill' && hasWindbreaker){
      const zephyr = battleState.party.find(p=>p&&p.name==='Zephyr'&&p.isAlive);
      if(zephyr){
        addDotEffect(tgt,'Wind Shear',Math.round(zephyr.atk*0.5),'#88ff44',2,'Zephyr Talent',25);
        addBattleLog(`🌪 Zephyr Талант: Wind Shear на ${tgt.name} (навык ${c.name})`,'buff');
      }
    }
  }
  // Gideon talent: удар по Злодею (+1 Подготовка, до 3 за ход)
  if(battleState && battleState.party.includes(c)){
    const hasVillain = (tgt.effects||[]).some(e=>e.name==='Villain');
    if(hasVillain){
      const gideon = battleState.party.find(p=>p&&p.name==='Gideon'&&p.isAlive);
      if(gideon){
        gideon._villainHitsThisTurn = (gideon._villainHitsThisTurn||0);
        if(gideon._villainHitsThisTurn < 3){
          gideon._villainHitsThisTurn++;
          gideonAddPrep(gideon, 1, 'удар по Злодею');
        }
      }
    }
  }
  // Seraphina talent: when ally hits enemy with Разлом/Распад → add 1 Метка (once per ally turn)
  if(battleState && battleState.party.includes(c) && c.name!=='Seraphina'){
    const seraphina = battleState.party.find(p=>p&&p.name==='Seraphina'&&p.isAlive);
    if(seraphina){
      const hasRift = (tgt.effects||[]).some(e=>e.name==='Разлом'||e.name==='Распад');
      if(hasRift){
        seraphina._seraResonanceUsed = seraphina._seraResonanceUsed||{};
        const key = `${c.name}_${battleState._turnCount||0}`;
        if(!seraphina._seraResonanceUsed[key]){
          seraphina._seraResonanceUsed[key] = true;
          const mark=(tgt.effects||[]).find(e=>e.name==='Квантовая Метка');
          if(mark){
            if((mark.stacks||1)<3){ mark.stacks=(mark.stacks||1)+1; mark.duration=3; }
          } else {
            addStatusEffect(tgt,'Квантовая Метка','def',-0.05,'#cc88ff',3,'−5% DEF (Резонанс)',seraphina.name,false);
            const newM=tgt.effects[tgt.effects.length-1]; if(newM) newM.stacks=1;
          }
          addBattleLog(`◈ Резонанс Серафины: Метка на ${tgt.name}`,'buff');
        }
      }
    }
  }

  if(tgt.hp<=0){
    tgt.hp=0; tgt.isAlive=false;
    addBattleLog(`${tgt.name} defeated!`,'crit');
    battleStats.enemiesDefeated++;
    // ── Ember талант: враг умирает с Burn → +20 энергии ──
    const ember = battleState.party.find(p=>p&&p.name==='Ember'&&p.isAlive);
    if(ember && (tgt.effects||[]).some(e=>e.name==='Burn')){
      ember.energy = Math.min(ember.maxEnergy,(ember.energy||0)+20);
      addBattleLog(`🔥 Ember талант: Burn-смерть → +20 энергии`,'buff');
    }
    transferVillainIfNeeded(tgt);
    transferTaintIfNeeded(tgt);
  }
}

function executeEnemyAction(c, skill, cfg, enemyAlive, targetIdx, pickedTargets){
  if(!enemyAlive.length) return;
  targetIdx = Math.min(targetIdx, enemyAlive.length-1);
  const tgt = enemyAlive[targetIdx];
  const allEn = battleState.enemies;
  const mainIdx = allEn.indexOf(tgt);

  // _skillContext сохраняется через VFX-колбэки (pendingSkill обнуляется раньше)
  battleState._skillContext = skill;
  if(skill==='ult') battleStats.ultimatesUsed++;
  if(skill==='skill') battleStats.skillsUsed++;

  let baseMult = 1;
  if(skill==='basic'){ baseMult=1; battleState.sp=Math.min(battleState.maxSp,battleState.sp+1); c.energy=Math.min(c.maxEnergy,c.energy+25); }
  else if(skill==='skill'){ baseMult=2.5; battleState.sp=Math.max(0,battleState.sp-1); c.energy=Math.min(c.maxEnergy,c.energy+30); }
  else if(skill==='ult'){ baseMult=4; c.energy=0; }

  const type = cfg.type;
  const addEff = (t,n,tp,v,col,dur,desc) => addStatusEffect(t,n,tp,v,col,dur,desc,c.name);
  const addDot = (t,n,v,col,dur) => addDotEffect(t,n,v,col,dur,c.name);

  // ═══════════════ KAIDEN — Fire · Destruction ═══════════════
  if(c.name==='Kaiden'){
    // Helper: get DOM elements for animation
    const tgtEl    = document.getElementById('btl-enemy-'+tgt.id);
    const casterEl = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));

    if(skill==='basic'){
      const hellfire = c.kaidenHellfire;
      const isEnhanced = c.kaidenStacks>=5 || hellfire;
      const vfxSkill = isEnhanced ? 'enhanced' : 'basic';

      // State changes immediately (before animation)
      if(isEnhanced){
        const label = hellfire && c.kaidenStacks<5 ? '🔥 Kaiden — Адское Пламя' : '🔥 Kaiden — Взрыв Гнева';
        c.kaidenStacks = 0;
        c.kaidenHellfire = false;
        c.effects = (c.effects||[]).filter(e=>e.name!=='Адское Пламя');
        // Capture burn state before animation
        const isBurning = (tgt.effects||[]).some(e=>['Burn','Горение','Inferno'].includes(e.name));
        const hellSnap = hellfire;
        kaidenVFX(vfxSkill, casterEl, tgtEl, ()=>{
          if(!battleState) return;
          hitEnemy(c, tgt, 4.5, label);
          if(tgt.isAlive && isBurning){
            [allEn[mainIdx-1], allEn[mainIdx+1]].filter(Boolean).forEach(adj=>{ if(adj.isAlive) hitEnemy(c, adj, 1.2, 'Детонация'); });
            const burnEff = (tgt.effects||[]).find(e=>e.name==='Горение');
            if(burnEff) burnEff.stacks = Math.max(1, Math.ceil((burnEff.stacks||1)*0.5));
            addBattleLog(`💥 Kaiden: Детонация! Горение×${burnEff?burnEff.stacks:'?'} уцелело`,'crit');
          }
          if(hellSnap){
            [allEn[mainIdx-1], allEn[mainIdx+1]].filter(Boolean).forEach(adj=>{
              if(adj.isAlive) addDot(adj,'Burn',Math.round(c.atk*0.4),'#ff6600',2);
            });
            addBattleLog('🔥 Адское Пламя: Burn на соседей!','crit');
          }
          renderBattleUI(); checkBattleEnd();
        });
      } else {
        kaidenVFX(vfxSkill, casterEl, tgtEl, ()=>{
          if(!battleState) return;
          hitEnemy(c, tgt, 1, 'Kaiden');
          const tgtOnFire = (tgt.effects||[]).some(e=>['Burn','Горение','Пепел','Inferno','Heat'].includes(e.name));
          const basicGain = tgtOnFire ? 2 : 1;
          c.kaidenStacks = Math.min(5, c.kaidenStacks + basicGain);
          if(tgtOnFire) addBattleLog(`🔥 Жар поля: +2 Ignition → ${c.kaidenStacks}/5`,'crit');
          renderBattleUI(); checkBattleEnd();
        });
      }
    } else if(skill==='skill'){
      const skillOnFire = (tgt.effects||[]).some(e=>['Burn','Горение','Пепел','Inferno','Heat'].includes(e.name));
      const skillGain = skillOnFire ? 2 : 1;
      kaidenVFX('skill', casterEl, tgtEl, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, 2.0, 'Kaiden — Огненный Натиск');
        [allEn[mainIdx-1], allEn[mainIdx+1]].filter(Boolean)
          .forEach(adj=>{ if(adj.isAlive) hitEnemy(c, adj, 0.7, 'Kaiden E(adj)'); });
        c.kaidenStacks = Math.min(5, c.kaidenStacks + skillGain);
        addBattleLog(`🔥 Kaiden E: +${skillGain} Ignition${skillOnFire?' (Жар!)':''} → ${c.kaidenStacks}/5`,'crit');
        renderBattleUI(); checkBattleEnd();
      });
    } else if(skill==='ult'){
      const mult = c.kaidenStacks>=5 ? 7 : 3.5;
      kaidenVFX('ult', casterEl, tgtEl, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, mult, 'Kaiden — Апокалиптическое Пламя');
        [allEn[mainIdx-1], allEn[mainIdx+1]].filter(Boolean)
          .forEach(adj=>{ if(adj.isAlive) hitEnemy(c, adj, 1.2, 'Kaiden R(adj)'); });
        c.kaidenHellfire = true;
        c.effects = c.effects||[];
        addStatusEffect(c,'Адское Пламя','buff',0,'#ff4400',-1,'Следующая базовая атака — Enhanced, соседи получают Burn',c.name,false);
        c.effects[c.effects.length-1].is_infinite = true;
        c.kaidenStacks = Math.min(5, c.kaidenStacks+2);
        addBattleLog(`🔥 Kaiden R: Адское Пламя! → ${c.kaidenStacks}/5`,'crit');
        renderBattleUI(); checkBattleEnd();
      });
    }

  // ═══════════════ VOLT — Lightning · Hunt ═══════════════
  } else if(c.name==='Volt'){
    if(skill==='basic'){
      hitEnemy(c, tgt, 1, 'Volt — Разряд');
      addDot(tgt,'Shock',Math.round(c.atk*0.3),'#cc44ff',1);
      // Chain to neighbor if already has Shock
      if((tgt.effects||[]).some(e=>e.name==='Shock')){
        [allEn[mainIdx-1], allEn[mainIdx+1]].filter(Boolean).forEach(adj=>{ if(adj&&adj.isAlive) hitEnemy(c, adj, 0.5, 'Цепь'); });
      }
    } else if(skill==='skill'){
      // Bounce: main + 2 random
      hitEnemy(c, tgt, 1.5, 'Volt — Цепная Молния');
      addDot(tgt,'Shock',Math.round(c.atk*0.4),'#cc44ff',2);
      for(let i=0;i<2;i++){
        const rnd = enemyAlive[Math.floor(Math.random()*enemyAlive.length)];
        if(rnd&&rnd.isAlive){ hitEnemy(c,rnd,0.75,'Bounce'); addDot(rnd,'Shock',Math.round(c.atk*0.4),'#cc44ff',2); }
      }
    } else if(skill==='ult'){
      // Consume all Shock stacks for bonus damage
      const shockStacks = (tgt.effects||[]).filter(e=>e.name==='Shock').reduce((a,e)=>a+(e.stacks||1),0);
      const ultMult = 5 + shockStacks;
      tgt.effects = (tgt.effects||[]).filter(e=>e.name!=='Shock');
      hitEnemy(c, tgt, ultMult, `Volt — Абсолютный Разряд (×${ultMult})`);
      addEff(c,'Перегрузка','buff',0,'#ccaaff',2,'+30 SPD +10% Crit');
      c.effects = c.effects||[];
      c.effects.push({name:'Перегрузка',type:'spd',value:30,color:'#ccaaff',duration:2,description:'+30 SPD'});
    }

  // ═══════════════ RAIDEN — Lightning · Erudition ═══════════════
  } else if(c.name==='Raiden'){
    const casterElR = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    const tgtElR    = document.getElementById('btl-enemy-'+tgt.id);

    if(skill==='basic'){
      raidenStrikeVFX(casterElR, tgtElR, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, 1, 'Raiden — Удар Молнии');
        addDotEffect(tgt,'Shock',Math.round(c.atk*0.25),'#cc44ff',2,c.name);
        if((tgt.effects||[]).some(e=>e.name==='Shock')){
          const rndAdj = [allEn[mainIdx-1],allEn[mainIdx+1]].filter(Boolean).find(e=>e.isAlive);
          if(rndAdj){
            const adjEl = document.getElementById('btl-enemy-'+rndAdj.id);
            raidenChainVFX(casterElR, adjEl, ()=>{
              if(!battleState) return;
              hitEnemy(c, rndAdj, 0.5, 'Raiden — Цепь');
              renderBattleUI(); checkBattleEnd();
            });
          }
        }
        renderBattleUI(); checkBattleEnd();
      });

    } else if(skill==='skill'){
      // ── Двойной Разряд: используем pickedTargets ──
      const targets = (pickedTargets&&pickedTargets.length)
        ? pickedTargets.slice(0,2)
        : [tgt]; // фолбэк если выбрана только одна

      const doBlast = (target, label, delay, onDone)=>{
        const tIdx = allEn.indexOf(target);
        const tEl  = document.getElementById('btl-enemy-'+target.id);
        setTimeout(()=>{
          if(!battleState||!target.isAlive){ if(onDone) onDone(); return; }
          raidenBlastVFX(casterElR, tEl, ()=>{
            if(!battleState) return;
            hitEnemy(c, target, 1.2, label);
            [allEn[tIdx-1],allEn[tIdx+1]].filter(Boolean).forEach(adj=>{
              if(adj.isAlive) hitEnemy(c,adj,0.6,label+'(adj)');
            });
            addDotEffect(target,'Shock',Math.round(c.atk*0.4),'#cc44ff',2,c.name);
            addDotEffect(target,'Shock',Math.round(c.atk*0.4),'#cc44ff',2,c.name);
            renderBattleUI(); checkBattleEnd();
            if(onDone) onDone();
          });
        }, delay);
      };

      doBlast(targets[0],'Raiden — Первый Разряд', 0, ()=>{
        if(targets[1] && targets[1]!==targets[0] && targets[1].isAlive){
          doBlast(targets[1],'Raiden — Второй Разряд', 300, null);
        }
      });

    } else if(skill==='ult'){
      // ── Громовой Приговор: AoE + бонус за каждый DoT-стак ──
      raidenUltVFX(casterElR, ()=>{
        if(!battleState) return;
        let totalBonus = 0;
        battleState.enemies.filter(e=>e.isAlive).forEach(e=>{
          hitEnemy(c, e, 2.0, 'Raiden — Громовой Приговор');
          // Считаем DoT-стаки для бонуса
          const dots = (e.effects||[]).filter(ef=>ef.type==='dot');
          dots.forEach(dot=>{
            const stacks = dot.stacks||1;
            const bonus  = dot.name==='Shock' ? 75*stacks : 50*stacks;
            totalBonus += bonus;
            if(e.isAlive){ e.hp=Math.max(0,e.hp-bonus); spawnDmgFloat(e.id,bonus,false,'#cc44ff'); battleStats.totalDmg+=bonus; }
            if(e.hp<=0){ e.hp=0; e.isAlive=false; addBattleLog(`${e.name} defeated!`,'crit'); battleStats.enemiesDefeated++; transferVillainIfNeeded(e); transferTaintIfNeeded(e); }
          });
        });
        if(totalBonus>0) addBattleLog(`⚡ Приговор: +${totalBonus.toLocaleString()} бонусного урона от DoT!`,'crit');
        renderBattleUI(); checkBattleEnd();
      });
    }

  // ═══════════════ KAEL — Physical · Hunt ═══════════════
  } else if(c.name==='Kael'){
    if(skill==='basic'){
      hitEnemy(c, tgt, 1, 'Kael — Удар');
      if(Math.random()<(c.critRate||0.05)*2){ // extra hit on crit
        hitEnemy(c, tgt, 0.5, 'Kael — Крит-удар');
      }
    } else if(skill==='skill'){
      hitEnemy(c, tgt, 2.5, 'Kael — Скилл');
    } else if(skill==='ult'){
      hitEnemy(c, tgt, 4, 'Kael — Ульта');
      addEff(tgt,'Vulnerability','vuln',0.10,'#ff8888',2,'+10% Physical DMG taken');
      addBattleLog(`${tgt.name}: Физическая Уязвимость!`,'crit');
    }

  // ═══════════════ MALICE — Wind · Nihility ═══════════════
  } else if(c.name==='Malice'){
    if(skill==='basic'){
      hitEnemy(c, tgt, 1, 'Malice — Ветровой Порез');
      addDotEffect(tgt,'Wind Shear',Math.round(c.atk*0.5),'#88ff44',2,c.name,25);
      // Если цель — носитель Скверны, Wind Shear выше уже добавил +1.
      // Если нет — проверяем отдельно (базовая атака по носителю тоже даёт +1)
      // (tick уже вызван внутри addDotEffect)
    } else if(skill==='skill'){
      // Blast-урон
      hitEnemy(c, tgt, 1.6, 'Malice — Метка Скверны');
      [allEn[mainIdx-1], allEn[mainIdx+1]].filter(Boolean).forEach(adj=>{
        if(adj.isAlive) hitEnemy(c, adj, 0.8, 'Malice Е(adj)');
      });
      // Wind Shear: ×5 центральной цели, ×2 соседям
      if(tgt.isAlive){
        for(let i=0;i<5;i++) addDotEffect(tgt,'Wind Shear',Math.round(c.atk*0.5),'#88ff44',2,c.name,25);
      }
      [allEn[mainIdx-1], allEn[mainIdx+1]].filter(Boolean).forEach(adj=>{
        if(adj.isAlive){
          for(let i=0;i<2;i++) addDotEffect(adj,'Wind Shear',Math.round(c.atk*0.5),'#88ff44',2,c.name,25);
        }
      });
      addBattleLog(`🌑 Malice Е: Wind Shear ×5 на ${tgt.name}, ×2 соседям`,'crit');
      // Скверна: вешаем на tgt / переносим если на другом / продлеваем если уже на tgt
      const existingBearer = battleState.enemies.find(e=>e.isAlive&&(e.effects||[]).some(ef=>ef.name==='Скверна'));
      if(existingBearer){
        if(existingBearer === tgt){
          // Уже на нужном враге — просто продлеваем
          const existEff = existingBearer.effects.find(e=>e.name==='Скверна');
          if(existEff){ existEff.duration=3; }
          addBattleLog(`🌑 Скверна продлена на ${tgt.name} (×${existEff?existEff._taintCount:0}/10)`,'buff');
        } else {
          // На другом враге — переносим на tgt, стаки сохраняем
          const existEff = existingBearer.effects.find(e=>e.name==='Скверна');
          const savedStacks = existEff ? (existEff._taintCount||0) : 0;
          battleState.enemies.forEach(e=>{ e.effects=(e.effects||[]).filter(ef=>ef.name!=='Скверна'); });
          if(tgt.isAlive){
            addStatusEffect(tgt,'Скверна','taint',0,'#55ff88',3,`Скверна ×${savedStacks}/10`,c.name,false);
            const newEff = tgt.effects.find(e=>e.name==='Скверна');
            if(newEff){ newEff._taintCount=savedStacks; newEff.stacks=savedStacks; }
            addBattleLog(`🌑 Скверна перенесена: ${existingBearer.name} → ${tgt.name} (×${savedStacks})!`,'crit');
          }
        }
      } else {
        // Скверны нет — накладываем на tgt
        if(tgt.isAlive){
          battleState.enemies.forEach(e=>{ e.effects=(e.effects||[]).filter(ef=>ef.name!=='Скверна'); });
          addStatusEffect(tgt,'Скверна','taint',0,'#55ff88',3,'Скверна ×0/10',c.name,false);
          const newEff = tgt.effects.find(e=>e.name==='Скверна');
          if(newEff){ newEff._taintCount=0; newEff.stacks=0; }
          addBattleLog(`🌑 Скверна наложена на ${tgt.name}!`,'crit');
        }
      }
    } else if(skill==='ult'){
      // AoE урон
      enemyAlive.forEach(e=>{ hitEnemy(c, e, baseMult*0.7, 'Malice — Буря Ничто'); });
      addBattleLog('🌑 Malice: Буря Ничто!','crit');
      // +3 к счётчику Скверны на носителе
      const bearer2 = battleState.enemies.find(e=>e.isAlive&&(e.effects||[]).some(ef=>ef.name==='Скверна'));
      if(bearer2){
        const bEff = bearer2.effects.find(e=>e.name==='Скверна');
        if(bEff){
          const add = Math.min(3, 10 - (bEff._taintCount||0));
          for(let i=0;i<add;i++) maliceTaintTick('Буря Ничто');
          addBattleLog(`🌑 Скверна +${add} от ульты → ${bEff._taintCount}/10`,'crit');
        }
      }
    }

  // ═══════════════ GIDEON — Imaginary · Preservation ═══════════════
  } else if(c.name==='Gideon'){
    const tgtElG    = document.getElementById('btl-enemy-'+tgt.id);
    const casterElG = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    if(skill==='basic'){
      gideonVFX('basic', casterElG, tgtElG, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, 1, 'Gideon — Мнимый Разрез');
        renderBattleUI(); checkBattleEnd();
      });
    } else if(skill==='skill'){
      // Shield 65% DEF to all allies (no hero mark)
      const shieldAmt = Math.round(c.def * 0.65);
      gideonVFX('skill', casterElG, null, ()=>{
        if(!battleState) return;
        battleState.party.filter(p=>p&&p.isAlive).forEach(a=>{
          applyShield(a, shieldAmt, false, 'Gideon', '#ffd700', 3);
          spawnHealFloat(a.slot,shieldAmt,'shield');
        });
        renderBattleUI();
      });
      addBattleLog(`⚔ Gideon: Щит всем +${shieldAmt} (65% DEF)`,'buff');
    } else if(skill==='ult'){
      gideonVFX('ult', casterElG, tgtElG, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, 4, 'Gideon — Вечный Страж');
        allEn.forEach(e=>{ e.effects=(e.effects||[]).filter(ef=>ef.name!=='Villain'); });
        addStatusEffect(tgt,'Villain','special',0,'#ffd700',-1,'Удары союзников дают Гедеону +1 Подготовку',c.name);
        tgt.effects[tgt.effects.length-1].is_infinite=true;
        gideonAddPrep(c, 3, 'ульта');
        addBattleLog(`⚔ Гедеон метит ${tgt.name} — Злодей! +3 Подготовка`,'buff');
        renderBattleUI(); checkBattleEnd();
      });
    }

  // ═══════════════ SERAPHINA — Quantum · Nihility ═══════════════
  } else if(c.name==='Seraphina'){

    // Helper: apply Разлом (rift) — combined DEF/ATK/vuln debuff
    const applyRazlom = (target, dur=2) => {
      target.effects=(target.effects||[]).filter(e=>e.name!=='Разлом'&&e.name!=='Распад'&&e.name!=='Приговор');
      addStatusEffect(target,'Разлом','def',-0.20,'#9944ff',dur,'−20% DEF, −15% ATK, +15% урон',c.name,false);
      const ef=target.effects.find(e=>e.name==='Разлом');
      if(ef){ ef._atkDebuff=-0.15; ef._vulnBonus=0.15; }
    };

    // Helper: apply Распад (decay) — stronger combined debuff
    const applyRaspad = (target, dur=3) => {
      target.effects=(target.effects||[]).filter(e=>e.name!=='Разлом'&&e.name!=='Распад'&&e.name!=='Приговор');
      addStatusEffect(target,'Распад','def',-0.30,'#6600cc',dur,'−30% DEF, −25% ATK, +25% урон',c.name,false);
      const ef=target.effects.find(e=>e.name==='Распад');
      if(ef){ ef._atkDebuff=-0.25; ef._vulnBonus=0.25; }
    };

    // Helper: apply Приговор (verdict) — ATK+vuln only
    const applyPrigovor = (target, dur=3) => {
      // If Разлом present → merge into Распад
      const hasRazlom = (target.effects||[]).some(e=>e.name==='Разлом');
      if(hasRazlom){
        applyRaspad(target, dur);
        addBattleLog(`${target.name}: Разлом + Приговор → ☠ Распад!`,'crit');
      } else {
        target.effects=(target.effects||[]).filter(e=>e.name!=='Приговор');
        addStatusEffect(target,'Приговор','atk_debuff',-0.25,'#aa55ff',dur,'−25% ATK, +20% урон',c.name,false);
        const ef=target.effects.find(e=>e.name==='Приговор');
        if(ef){ ef._vulnBonus=0.20; }
      }
    };

    if(skill==='basic'){
      // Basic: 80% ATK + add 1 Квантовая Метка (max 3 stacks, each -5% DEF)
      hitEnemy(c, tgt, 0.8, 'Seraphina — Квантовый Шип');
      const mark=(tgt.effects||[]).find(e=>e.name==='Квантовая Метка');
      if(mark){
        if((mark.stacks||1)<3){ mark.stacks=(mark.stacks||1)+1; mark.duration=3; mark.description=`−${(mark.stacks)*5}% DEF (×${mark.stacks})`; }
      } else {
        addStatusEffect(tgt,'Квантовая Метка','def',-0.05,'#cc88ff',3,'−5% DEF (×1)',c.name,false);
        tgt.effects[tgt.effects.length-1].stacks=1;
      }
      const m=(tgt.effects||[]).find(e=>e.name==='Квантовая Метка');
      if(m) m.value=-0.05;
      addBattleLog(`◈ Серафина: Метка ×${(m&&m.stacks)||1} на ${tgt.name}`,'buff');

    } else if(skill==='skill'){
      // Skill: 130% main + 60% adjacent
      // Count marks, then detonate them for bonus damage
      const mark=(tgt.effects||[]).find(e=>e.name==='Квантовая Метка');
      const markStacks=mark?(mark.stacks||1):0;
      const bonusMult = markStacks * 0.40; // +40% per mark
      const skillMult = 1.30 + bonusMult;
      hitEnemy(c, tgt, skillMult, `Seraphina — Коллапс Поля${markStacks>0?` (×${markStacks} Метки)`:''}`);
      // Adjacent blast
      [allEn[mainIdx-1], allEn[mainIdx+1]].filter(Boolean).forEach(adj=>{
        if(adj.isAlive) hitEnemy(c, adj, 0.60, 'Seraphina E(adj)');
      });
      // Detonate marks → apply Разлом
      if(markStacks>0){
        tgt.effects=(tgt.effects||[]).filter(e=>e.name!=='Квантовая Метка');
        applyRazlom(tgt, 2);
        addBattleLog(`⚡ Серафина: Метки взорваны → Разлом на ${tgt.name}!`,'crit');
      } else {
        // No marks: apply weak version (-10% DEF only)
        addEff(tgt,'Разлом','def',-0.10,'#9944ff',2,'−10% DEF');
      }

    } else if(skill==='ult'){
      // Ult: 100% AoE + Приговор on all (merges with Разлом → Распад)
      enemyAlive.forEach(t=>{
        hitEnemy(c, t, 1.0, 'Seraphina — Квантовый Приговор');
        applyPrigovor(t, 3);
      });
      battleState.sp=Math.min(battleState.maxSp,battleState.sp+1);
      addBattleLog('⚖ Серафина: Квантовый Приговор! +1 SP','buff');
    }

  // ═══════════════ EMBER — Fire · Nihility ═══════════════
  } else if(c.name==='Ember'){
    const casterElE = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    const tgtElE    = document.getElementById('btl-enemy-'+tgt.id);

    if(skill==='basic'){
      emberVFX('basic', casterElE, tgtElE, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, 1, 'Ember — Расплавленный Удар');
        renderBattleUI(); checkBattleEnd();
      });

    } else if(skill==='skill'){
      // AoE огонь + Burn на всех + Жаровня на Эмбер (без SP)
      const aliveTargets = battleState.enemies.filter(e=>e.isAlive);
      aliveTargets.forEach((t, i)=>{
        const tEl = document.getElementById('btl-enemy-'+t.id);
        setTimeout(()=>{
          emberVFX('skill', casterElE, tEl, ()=>{
            if(!battleState||!t.isAlive) return;
            hitEnemy(c, t, baseMult*0.9, 'Ember — Море Огня');
            addEff(t,'Burn','burn',0.10,'#ff6600',3,'-10% DEF');
            renderBattleUI(); checkBattleEnd();
          });
        }, i*120);
      });
      // Жаровня на Эмбер — через addStatusEffect чтобы не стакалась
      addStatusEffect(c,'Жаровня','buff',0.10,'#ff8844',2,'+10% урона огнём',c.name,false);
      addBattleLog('🔥 Ember: Море Огня! Жаровня +10% Fire','buff');

    } else if(skill==='ult'){
      // Феникс: главная цель + 4 баунса + взрывы по горящим + 4 SP
      emberVFX('ult', casterElE, tgtElE, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, baseMult*0.5, 'Ember — Феникс');
        addEff(tgt,'Heat','heat',0.05,'#ff4400',2,'-5% DEF');
        const aliveE = battleState.enemies.filter(e=>e.isAlive);
        for(let i=0;i<4;i++){
          const rnd = aliveE[Math.floor(Math.random()*aliveE.length)];
          if(!rnd||!rnd.isAlive) continue;
          const rEl = document.getElementById('btl-enemy-'+rnd.id);
          setTimeout(()=>{
            if(!battleState||!rnd.isAlive) return;
            emberVFX('bounce', casterElE, rEl, ()=>{
              if(!battleState) return;
              hitEnemy(c, rnd, baseMult*0.4, 'Феникс Баунс');
              addEff(rnd,'Heat','heat',0.05,'#ff4400',2,'-5% DEF');
              // Взрыв соседей если горит
              if((rnd.effects||[]).some(e=>e.name==='Burn')){
                const ri = battleState.enemies.indexOf(rnd);
                [battleState.enemies[ri-1],battleState.enemies[ri+1]].filter(Boolean).forEach(a=>{
                  if(a.isAlive) hitEnemy(c,a,0.8,'Феникс Взрыв');
                });
              }
              renderBattleUI(); checkBattleEnd();
            });
          }, (i+1)*200);
        }
        battleState.sp = Math.min(battleState.maxSp, battleState.sp+4);
        addBattleLog('🔥 Ember: Феникс! +4 SP','buff');
        renderBattleUI(); checkBattleEnd();
      });
    }

  // ═══════════════ FROSTBITE — Ice · Destruction ═══════════════
  // ═══════════════ FROSTBITE — Ice · Destruction ═══════════════
  } else if(c.name==='Frostbite'){
    const casterElF = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    const tgtElF    = document.getElementById('btl-enemy-'+tgt.id);

    // Хелпер: считаем атаку для таланта (каждые 3 → +1 цепь)
    function frostTalentTick(){
      c._frostbiteAttackCount = (c._frostbiteAttackCount||0)+1;
      if(c._frostbiteAttackCount % 3 === 0){
        c.frostbiteChains = Math.min(3,(c.frostbiteChains||0)+1);
        addBattleLog('❄ Ледяная Охота: 3 атаки → +1 цепь ('+c.frostbiteChains+'/3)','buff');
      }
    }

    if(skill==='basic'){
      frostbiteVFX('basic', casterElF, tgtElF, ()=>{
        if(!battleState) return;
        const chains = c.frostbiteChains||0;
        const bonusMult = 1 + chains*0.15;
        hitEnemy(c, tgt, bonusMult, 'Frostbite — Удар Льда'+(chains>0?' (×'+chains+' цепи)':''));
        if(chains===3){
          // Сброс цепей + возврат 1 SP
          c.frostbiteChains = 0;
          battleState.sp = Math.min(battleState.maxSp,(battleState.sp||0)+1);
          addBattleLog('❄ Цепи сброшены! +1 SP','buff');
        } else {
          c.frostbiteChains = Math.min(3, chains+1);
        }
        frostTalentTick();
        renderBattleUI(); checkBattleEnd();
      });

    } else if(skill==='skill'){
      // Навык целиком обрабатывается через chain_attack в confirmBattleAction
      renderBattleUI(); checkBattleEnd();

    } else if(skill==='ult'){
      const chains = c.frostbiteChains||0;
      const ultMult = chains>=3 ? 6 : 4;
      frostbiteVFX('ult', casterElF, tgtElF, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, ultMult, 'Frostbite — Абсолютный Слом'+(chains>=3?' (600%!)':''));
        if(chains>=3) addBattleLog('❄ Абсолютный Слом! 600% урона!','crit');
        // Цепи НЕ сбрасываются
        battleState.sp = Math.min(battleState.maxSp,(battleState.sp||0)+1);
        addBattleLog('❄ Frostbite: +1 SP','buff');
        // Убийство ультой — Action Gauge +20%
        if(tgt && !tgt.isAlive){
          const gauge20 = Math.round(10000*0.2);
          c.actionGauge = Math.min(10000,(c.actionGauge||0)+gauge20);
          addBattleLog('❄ Убийство! Action Gauge +20%','crit');
        }
        frostTalentTick();
        renderBattleUI(); checkBattleEnd();
      });
    }

  // ═══════════════ LYRA — Ice · Erudition ═══════════════
  } else if(c.name==='Lyra'){
    const tgtEl    = document.getElementById('btl-enemy-'+tgt.id);
    const casterEl = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));

    if(skill==='basic'){
      lyraVFX('basic', casterEl, tgtEl, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, 1, 'Lyra — Ледяная Звезда');
        c._lyraRes = Math.min(3, (c._lyraRes||0)+1);
        if(c._lyraRes>=3){
          c._lyraRes = 0;
          const alive2 = battleState.enemies.filter(e=>e.isAlive);
          alive2.forEach((t2,i)=>{
            const tEl2=document.getElementById('btl-enemy-'+t2.id);
            setTimeout(()=>{
              lyraVFX('basic', casterEl, tEl2, ()=>{
                if(!battleState) return;
                hitEnemy(c,t2,0.8,'Lyra — Резонансный Взрыв');
                renderBattleUI(); checkBattleEnd();
              });
            }, i*120);
          });
          addBattleLog('🧊 Lyra: Резонансный Взрыв! AoE×3','crit');
        }
        renderBattleUI(); checkBattleEnd();
      });
    } else if(skill==='skill'){
      const alive3 = battleState.enemies.filter(e=>e.isAlive);
      alive3.forEach((t3,i)=>{
        const tEl3=document.getElementById('btl-enemy-'+t3.id);
        setTimeout(()=>{
          lyraVFX('skill', casterEl, tEl3, ()=>{
            if(!battleState) return;
            hitEnemy(c, t3, 1.6, 'Lyra — Морозный Шквал');
            const icicle=(t3.effects||[]).find(e=>e.name==='Icicle');
            if(icicle){
              const detDmg = Math.max(1, Math.round(c.atk * 1.5 * (icicle.stacks||1)));
              battleState.enemies.filter(e=>e.isAlive).forEach(adj=>{ adj.hp=Math.max(0,adj.hp-detDmg); spawnDmgFloat(adj.id,detDmg,true); });
              t3.effects=t3.effects.filter(e=>e.name!=='Icicle');
              addBattleLog(`💎 Lyra: Детонация Icicle! AoE −${detDmg}`,'crit');
            } else if((t3.weaknesses||[]).includes('Ice')){
              addEff(t3,'Chill','chill',0.15,'#88ccff',2,'+15% Ice DMG');
            }
            renderBattleUI(); checkBattleEnd();
          });
        }, i*150);
      });
    } else if(skill==='ult'){
      const alive4 = battleState.enemies.filter(e=>e.isAlive);
      alive4.forEach((t4,i)=>{
        const tEl4=document.getElementById('btl-enemy-'+t4.id);
        setTimeout(()=>{
          lyraVFX('ult', casterEl, tEl4, ()=>{
            if(!battleState) return;
            hitEnemy(c, t4, 2.0, 'Lyra — Glacial Resonator Ult');
            const chill=(t4.effects||[]).find(e=>e.name==='Chill');
            if(chill){ t4.effects=t4.effects.filter(e=>e.name!=='Chill'); addEff(t4,'Icicle','dmg_taken',0.20,'#4488ff',2,'+20% DMG taken'); addBattleLog(`${t4.name}: Chill → Icicle!`,'crit'); }
            else if((t4.weaknesses||[]).includes('Ice')){ addEff(t4,'Chill','chill',0.15,'#88ccff',2,'+15% Ice DMG'); }
            renderBattleUI(); checkBattleEnd();
          });
        }, i*120);
      });
      // Detonate all Icicle immediately
      let icicleBonus=false;
      alive4.forEach(t4=>{ const ic=(t4.effects||[]).find(e=>e.name==='Icicle'); if(ic){ const bd=Math.max(1,Math.round(c.atk*0.8*(ic.stacks||1))); t4.hp=Math.max(0,t4.hp-bd); spawnDmgFloat(t4.id,bd,true); t4.effects=t4.effects.filter(e=>e.name!=='Icicle'); icicleBonus=true; } });
      if(icicleBonus) addBattleLog('💎 Lyra: Icicle Взрыв на всех!','crit');
      if((c._lyraRes||0)>=3){ for(let r=0;r<3;r++) alive4.forEach(t4=>hitEnemy(c,t4,0.5,'Lyra — Резонанс×3')); c._lyraRes=0; addBattleLog('🧊 Lyra: Тройной Резонансный Разрыв!','crit'); }
      battleState.party.filter(p=>p&&p.isAlive).forEach(a=>{ addStatusEffect(a,'Ледяной Поток','spd',1,'#88ccff',2,'+1 SPD (Lyra R)',c.name,false); });
    }

  // ═══════════════ ARIANA — Quantum · Abundance ═══════════════
  } else if(c.name==='Ariana'){
    const tgtElA    = document.getElementById('btl-enemy-'+tgt.id);
    const casterElA = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));

    if(skill==='basic'){
      arianaVFX('basic', casterElA, tgtElA, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, 1, 'Ariana — Квантовый Импульс');
        renderBattleUI(); checkBattleEnd();
      });
    } else if(skill==='ult'){
      arianaVFX('ult', casterElA, tgtElA, ()=>{
        if(!battleState) return;
        const alive5=battleState.enemies.filter(e=>e.isAlive);
        alive5.forEach((t5,i)=>{
          const tEl5=document.getElementById('btl-enemy-'+t5.id);
          setTimeout(()=>{
            arianaVFX('ult', casterElA, tEl5, ()=>{
              if(!battleState) return;
              hitEnemy(c, t5, baseMult*0.8, 'Ariana — Квантовый Апокалипсис');
              renderBattleUI(); checkBattleEnd();
            });
          }, i*140);
        });
        addDotEffect(tgt,'Quantum Mark',Math.round(c.atk*0.3),'#9966ff',2,c.name);
        c.arianaDiamonds = Math.min(4, (c.arianaDiamonds||0) + 3);
        addBattleLog(`✨ Ariana R: +3 алмаза → ${c.arianaDiamonds}/4`,'buff');
      });
    }

  // ═══════════════ ZEPHYR — Wind / Harmony ═══════════════
  } else if(c.name==='Zephyr'){
    const tgtElZ    = document.getElementById('btl-enemy-'+tgt.id);
    const casterElZ = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));

    if(skill==='basic'){
      zephyrVFX('basic', casterElZ, tgtElZ, ()=>{
        if(!battleState) return;
        hitEnemy(c, tgt, 1, 'Zephyr — Сквозной Порыв');
        if((tgt.effects||[]).some(e=>e.name==='Windbreaker')){
          addDotEffect(tgt,'Wind Shear',Math.round(c.atk*0.5),'#88ff44',2,c.name,25);
          addBattleLog('🌪 Zephyr: Ветровой Порез (Windbreaker)!','buff');
        }
        renderBattleUI(); checkBattleEnd();
      });
    } else if(skill==='skill'){
      zephyrVFX('skill', casterElZ, tgtElZ, ()=>{
        if(!battleState) return;
        // skill damage handled by default hitEnemy for Zephyr (Wind Shear via hitEnemy talent check)
        hitEnemy(c, tgt, 1.5, 'Zephyr — Ветровой Удар');
        renderBattleUI(); checkBattleEnd();
      });
    } else if(skill==='ult'){
      zephyrVFX('ult', casterElZ, tgtElZ, ()=>{
        if(!battleState) return;
        let totalStacks=0;
        battleState.enemies.filter(e=>e.isAlive).forEach(e=>{ const ws=(e.effects||[]).find(ef=>ef.name==='Wind Shear'); if(ws) totalStacks+=(ws.stacks||1); });
        if(totalStacks>0){
          const detMult=Math.max(0.1,0.05*totalStacks);
          battleState.enemies.filter(e=>e.isAlive).forEach((e,i)=>{
            const tElZ2=document.getElementById('btl-enemy-'+e.id);
            setTimeout(()=>{
              zephyrVFX('basic', casterElZ, tElZ2, ()=>{
                if(!battleState) return;
                hitEnemy(c, e, detMult, `Zephyr R — Вихревой Катализатор ×${totalStacks}`);
                renderBattleUI(); checkBattleEnd();
              });
            }, i*130);
          });
          addBattleLog(`🌪 Zephyr R: Ветровой удар (${totalStacks} стаков, сохранены)`,'crit');
        }
      });
    }

  // ═══════════════ DEFAULT ═══════════════
  } else {
    if(type==='single') hitEnemy(c, tgt, baseMult, c.name);
    else if(type==='blast'){
      hitEnemy(c, tgt, baseMult, c.name);
      [allEn[mainIdx-1], allEn[mainIdx+1]].filter(Boolean).forEach(adj=>{ if(adj.isAlive) hitEnemy(c,adj,baseMult*0.4,c.name+'(adj)'); });
    } else if(type==='aoe'){
      enemyAlive.forEach(e=>hitEnemy(c,e,baseMult*0.7,c.name));
    } else if(type==='bounce'){
      hitEnemy(c, tgt, baseMult, c.name);
      for(let i=0;i<3;i++){ const r=enemyAlive[Math.floor(Math.random()*enemyAlive.length)]; if(r&&r.isAlive) hitEnemy(c,r,baseMult*0.5,c.name+'(bounce)'); }
    }
  }
}

function executeAllyAction(c, skill, cfg, allyAlive, allyIdx){
  if(!allyAlive.length) return;
  allyIdx=Math.min(allyIdx,allyAlive.length-1);
  const selAlly=allyAlive[allyIdx];
  const type=cfg.type;
  const frame=cfg.frame;

  if(skill==='skill') battleState.sp--;
  if(skill==='ult') c.energy=0;
  c.energy=Math.min(c.maxEnergy,c.energy+(skill==='basic'?25:skill==='skill'?30:40));

  // ── Ariana skill: heal all + selected ally buff ──
  if(c.name==='Ariana'&&skill==='skill'){
    const casterElAS = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    // Play diamond VFX on caster (no enemy target)
    arianaVFX('skill', casterElAS, null, ()=>{ spawnAllySkillFX('quantum_buff'); });
    const healAmt=Math.round(c.hp*0.20);
    allyAlive.forEach(a=>{
      a.hp=Math.min(a.maxHp,a.hp+healAmt);
      spawnHealFloat(a.slot!=null?a.slot:allyAlive.indexOf(a),healAmt,'heal');
    });
    selAlly.effects=(selAlly.effects||[]);
    addStatusEffect(selAlly,'Fresh Start','buff',0.10,'#88ff88',2,'+10% ATK',c.name,false);
    addBattleLog(`Ariana heals all +${healAmt}. ${selAlly.name} gets Fresh Start`,'heal');
    c.arianaDiamonds=Math.min(4,c.arianaDiamonds+1);

  // ── Gideon skill: shield all + mark Hero ──
  } else if(c.name==='Gideon'&&skill==='skill'){
    const shieldAmt=Math.round(c.def*0.65);
    const casterElGS=document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    gideonVFX('skill', casterElGS, null, ()=>{
      if(!battleState) return;
      allyAlive.forEach(a=>{
        applyShield(a, shieldAmt, false, 'Gideon', '#ffd700', 3);
        spawnHealFloat(a.slot!=null?a.slot:allyAlive.indexOf(a),shieldAmt,'shield');
      });
      renderBattleUI();
    });
    addBattleLog(`⚔ Gideon: Щит всем +${shieldAmt} (65% DEF)`,'buff');

  // ── Zephyr skill: buff all + Spirit Strength on selected + ускорение хода ──
  } else if(c.name==='Zephyr'&&skill==='skill'){
    zephyrVFX('ult', document.getElementById('btl-ally-card-'+battleState.party.indexOf(c)), null, null);
    allyAlive.forEach(a=>{
      addStatusEffect(a,'Brave Warrior','buff',0.10,'#88ff44',3,'+10% ATK',c.name,false);
    });
    addStatusEffect(selAlly,'Spirit Strength','buff',0.20,'#44ff88',3,'+20% ATK',c.name,false);
    // Попутный Ветер: приближаем ход выбранного союзника на 15%
    selAlly.actionGauge = Math.min(9999, (selAlly.actionGauge||0) + 1500);
    selAlly._avFlash = 'speed-changed';
    addBattleLog(`Zephyr усиляет всех. ${tChar(selAlly.name)} — Попутный Ветер (+15% ход)`,'buff');

  // ── Zephyr ult: Wind Shear детонация + SPD бафф + Windbreaker ──
  } else if(c.name==='Zephyr'&&skill==='ult'){
    const casterElZU = document.getElementById('btl-ally-card-'+battleState.party.indexOf(c));
    // Expanding wind ring VFX first
    if(document.getElementById('btl-enemy-0')||battleState.enemies.length) zephyrVFX('ult', casterElZU, null, null);
    // Детонация всех Wind Shear
    let totalWS = 0;
    battleState.enemies.filter(e=>e.isAlive).forEach(e=>{
      const ws=(e.effects||[]).find(ef=>ef.name==='Wind Shear');
      if(ws) totalWS += (ws.stacks||1);
    });
    if(totalWS>0){
      const detMult = Math.max(0.1, 0.05 * totalWS);
      battleState.enemies.filter(e=>e.isAlive).forEach((e,i)=>{
        const tElZU=document.getElementById('btl-enemy-'+e.id);
        setTimeout(()=>{
          zephyrVFX('basic', casterElZU, tElZU, ()=>{
            if(!battleState) return;
            hitEnemy(c, e, detMult, `Zephyr R — Катализатор ×${totalWS}`);
            renderBattleUI(); checkBattleEnd();
          });
        }, 380 + i*130);
      });
      addBattleLog(`🌪 Zephyr R: Ветровой удар (${totalWS} Wind Shear стаков, стаки сохранены)`,'crit');
    }
    // SPD бафф всем союзникам
    allyAlive.forEach(a=>{
      addStatusEffect(a,"Feather's Bless",'spd',15,'#88ff66',4,'+15 СКР',c.name,false);
    });
    // Переналожить Windbreaker на всех врагов
    ensureWindbreaker();
    addBattleLog("🌪 Zephyr R: +15 СКР всем, Windbreaker обновлён",'buff');

  // ── Elias skill: crit buff all + selected gets bonus turn ──
  } else if(c.name==='Elias'&&skill==='skill'){
    allyAlive.forEach(a=>{
      addStatusEffect(a,'Blessing','buff',0.10,'#ffee44',2,'+10% Crit Rate',c.name,false);
    });
    addStatusEffect(selAlly,'Serenity','buff',0.20,'#ffd700',1,'+20% ATK',c.name,false);
    addBattleLog(`Elias усиляет Crit Rate всем. ${tChar(selAlly.name)} — Безмятежность`,'buff');

  // ── Elias ult: restore energy to ally ──
  } else if(c.name==='Elias'&&skill==='ult'){
    selAlly.energy=Math.min(selAlly.maxEnergy,(selAlly.energy||0)+selAlly.maxEnergy*0.25);
    addBattleLog(`Elias restores 25% energy to ${selAlly.name}`,'buff');

  // ── Generic: single ally buff ──
  } else {
    addBattleLog(`${c.name} buffs ${selAlly.name}`,'buff');
  }

  // Gideon prep from skill when Hero takes action (simplified: just increment)
  // Подготовка за навык Гидеона уже добавляется в executeEnemyAction
}

// ── Targeting overlay rendering ──
function renderTargetingOverlay(){
  clearTargetingOverlay();
  if(!battleState||!battleState.inTargeting) return;
  const cfg=battleState.pendingCfg;
  if(!cfg) return;
  const c=battleState.currentUnit;

  if(cfg.side==='enemy'){
    const enemyAlive=battleState.enemies.filter(e=>e.isAlive);
    if(!enemyAlive.length) return;
    const tidx=Math.min(battleState.targetIdx,enemyAlive.length-1);
    const mainTgt=enemyAlive[tidx];

    enemyAlive.forEach((e,i)=>{
      const el=document.getElementById('btl-enemy-'+e.id);
      if(!el) return;
      el.style.position='relative';

      let frameClass='';
      if(cfg.type==='single'){
        if(e===mainTgt) frameClass='frame-attack';
        else{el.classList.add('targeting-dim');return;}
      } else if(cfg.type==='double_blast'){
        const picked = battleState._raidenTargets||[];
        const isPicked = picked.includes(e);
        const allEn2 = battleState.enemies;
        const eIdx2  = allEn2.indexOf(e);
        if(isPicked){
          frameClass='frame-blast-main';
          const flag=document.createElement('div');
          flag.dataset.targetFrame='1';
          const pickNum = picked.indexOf(e)+1;
          flag.style.cssText=`position:absolute;top:-22px;left:50%;transform:translateX(-50%);
            font-family:'Cinzel',serif;font-size:10px;letter-spacing:.08em;
            color:#ee66ff;background:rgba(10,0,20,.88);
            border:1.5px solid #cc44ff;border-radius:5px;
            padding:2px 7px;pointer-events:none;z-index:92;white-space:nowrap;`;
          flag.textContent=`Цель ${pickNum}`;
          el.appendChild(flag);
          // соседи — тоже кликабельны (можно выбрать соседа как 2ю цель)
          [allEn2[eIdx2-1],allEn2[eIdx2+1]].filter(Boolean).forEach(adj=>{
            if(!picked.includes(adj) && adj.isAlive){
              const adjEl=document.getElementById('btl-enemy-'+adj.id);
              if(adjEl){
                const f2=document.createElement('div');
                f2.className='btl-target-frame frame-blast-adj';
                f2.dataset.targetFrame='1';
                adjEl.appendChild(f2);
                // Делаем соседа кликабельным если ещё есть слот
                if(picked.length<2){
                  adjEl.style.cursor='pointer';
                  adjEl.dataset.targetable='raiden-pick';
                  adjEl.dataset.targetIdx=String(allEn2.indexOf(adj));
                }
              }
            }
          });
        } else if(picked.length<2){
          frameClass='';
          el.classList.remove('targeting-dim');
        } else {
          el.classList.add('targeting-dim');
          return;
        }
        el.style.cursor='pointer';
        el.dataset.targetable='raiden-pick';
        el.dataset.targetIdx=String(eIdx2);
      } else if(cfg.type==='blast'){
        const allEn=battleState.enemies;
        const mainAllIdx=allEn.indexOf(mainTgt);
        const eAllIdx=allEn.indexOf(e);
        if(e===mainTgt) frameClass='frame-blast-main';
        else if(Math.abs(eAllIdx-mainAllIdx)===1) frameClass='frame-blast-adj';
        else{el.classList.add('targeting-dim');return;}
      } else if(cfg.type==='aoe'){
        frameClass='frame-aoe';
      } else if(cfg.type==='bounce'){
        if(e===mainTgt) frameClass='frame-bounce';
        else{el.classList.add('targeting-dim');return;}
      }

      if(frameClass){
        const frame=document.createElement('div');
        frame.className='btl-target-frame '+frameClass;
        frame.dataset.targetFrame='1';
        el.appendChild(frame);
        if(e===mainTgt&&cfg.type!=='aoe'){
          const arrow=document.createElement('div');
          arrow.className='btl-target-arrow';
          const col=cfg.type==='blast'?'#ff8822':cfg.type==='bounce'?'#44ccff':'#ffd700';
          arrow.style.borderTopColor=col;
          arrow.dataset.targetFrame='1';
          el.appendChild(arrow);
        }
        // Click to re-select target
        if(cfg.type==='single'||cfg.type==='blast'||cfg.type==='bounce'){
          el.style.cursor='pointer';
          el.dataset.targetable='enemy';
          el.dataset.targetIdx=i;
        }
      }
    });

    // AoE: click any to confirm
    if(cfg.type==='aoe'){
      enemyAlive.forEach((_,i)=>{
        const el=document.getElementById('btl-enemy-'+battleState.enemies.filter(e=>e.isAlive)[i].id);
        if(el){el.dataset.targetable='confirm';el.style.cursor='pointer';}
      });
    }

  } else {
    // Ally targeting
    const allyAlive=battleState.party.filter(p=>p&&p.isAlive);
    if(!allyAlive.length) return;
    const aidx=Math.min(battleState.allyTargetIdx||0,allyAlive.length-1);
    const selAlly=allyAlive[aidx];

    allyAlive.forEach((a,i)=>{
      const partyIdx=battleState.party.indexOf(a);
      const el=document.getElementById('btl-ally-card-'+partyIdx);
      if(!el) return;
      el.style.position='relative';

      let frameClass='';
      const f=cfg.frame;

      if(cfg.type==='aoe_ally'){
        // all allies same frame (no selection)
        frameClass=f==='buff'?'frame-buff-all':f==='heal'?'frame-heal-all':'frame-shield-all';
        el.dataset.targetable='confirm';
        el.style.cursor='pointer';
      } else if(cfg.type==='aoe_ally_select'){
        // all get base, selected gets bright
        if(a===selAlly){
          frameClass=f==='buff_select'?'frame-buff-selected':f==='heal_select'?'frame-heal-selected':'frame-shield-selected';
        } else {
          frameClass=f==='buff_select'?'frame-buff-all':f==='heal_select'?'frame-heal-all':'frame-shield-all';
        }
        el.dataset.targetable='ally';
        el.dataset.allyIdx=i;
        el.style.cursor='pointer';
      } else if(cfg.type==='single_ally'){
        if(a===selAlly) frameClass='frame-ally-single';
        else{el.classList.add('targeting-dim');el.dataset.targetable='ally';el.dataset.allyIdx=i;el.style.cursor='pointer';return;}
        el.dataset.targetable='ally';
        el.dataset.allyIdx=i;
        el.style.cursor='pointer';
      }

      if(frameClass){
        const frame=document.createElement('div');
        frame.className='btl-target-frame '+frameClass;
        frame.dataset.targetFrame='1';
        el.appendChild(frame);
        if(a===selAlly&&cfg.type!=='aoe_ally'){
          const arrow=document.createElement('div');
          arrow.className='btl-target-arrow';
          const col=f==='buff_select'?'#ff9900':f==='heal_select'?'#00ff55':'#ffee00';
          arrow.style.borderTopColor=col;
          arrow.style.top='-24px';
          arrow.dataset.targetFrame='1';
          el.appendChild(arrow);
        }
      }
    });
  }

  // Add targeting click handlers (delegated on btl-env)
  const env=document.getElementById('btl-env');
  if(env) env.dataset.targeting='1';
}

function clearTargetingOverlay(){
  document.querySelectorAll('[data-target-frame]').forEach(el=>el.remove());
  document.querySelectorAll('.targeting-dim').forEach(el=>{el.classList.remove('targeting-dim');});
  document.querySelectorAll('[data-targetable]').forEach(el=>{
    delete el.dataset.targetable; delete el.dataset.targetIdx; delete el.dataset.allyIdx;
    el.style.cursor='';
  });
  const env=document.getElementById('btl-env');
  if(env) delete env.dataset.targeting;
}

// ── Targeting click handler on btl-env ──
document.addEventListener('click',function(ev){
  if(!battleState||!battleState.inTargeting) return;
  const cfg=battleState.pendingCfg;
  if(!cfg) return;
  // walk up dom to find targetable
  let el=ev.target;
  while(el&&el.id!=='btl-env'){
    if(el.dataset&&el.dataset.targetable){
      const tt=el.dataset.targetable;
      if(tt==='enemy'){
        battleState.targetIdx=parseInt(el.dataset.targetIdx)||0;
        renderTargetingOverlay();
      } else if(tt==='raiden-pick'){
        // Raiden double_blast: toggle pick
        const eidx=parseInt(el.dataset.targetIdx);
        const enemy=battleState.enemies[eidx];
        if(!enemy||!enemy.isAlive) return;
        const picks=battleState._raidenTargets||[];
        const already=picks.indexOf(enemy);
        if(already>=0){
          picks.splice(already,1); // снять выбор
        } else if(picks.length<2){
          picks.push(enemy);
        }
        battleState._raidenTargets=picks;
        renderTargetingOverlay();
        const active=battleState.currentUnit;
        if(active) renderActionButtons(active);
      } else if(tt==='confirm'){
        confirmBattleAction();
      } else if(tt==='ally'){
        const idx=parseInt(el.dataset.allyIdx)||0;
        if(cfg.type==='aoe_ally_select'){
          battleState.allyTargetIdx=idx;
          renderTargetingOverlay();
        } else if(cfg.type==='single_ally'){
          battleState.allyTargetIdx=idx;
          confirmBattleAction(idx);
        }
      }
      ev.stopPropagation();
      return;
    }
    el=el.parentElement;
  }
  // Click confirm button equivalent
  if(cfg.side==='enemy'&&(cfg.type==='single'||cfg.type==='blast'||cfg.type==='bounce')){
    // clicking enemy itself confirms (handled above)
  }
});

// Double-click or ENTER to confirm selection
document.addEventListener('keydown',function(ev){
  if(!battleState||!battleState.inTargeting) return;
  if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();confirmBattleAction();}
  if(ev.key==='Escape'){cancelTargeting();return;}
  if(ev.key.toUpperCase()==='X'){
    // Сброс флажков Райдена без отмены навыка
    if((battleState.pendingCfg||{}).type==='double_blast'){
      battleState._raidenTargets=[];
      renderTargetingOverlay();
      const active=battleState.currentUnit;
      if(active) renderActionButtons(active);
      return;
    }
  }
  if(ev.key.toUpperCase()==='F'){
    // Завершить цепную атаку Frostbite
    if((battleState.pendingCfg||{}).type==='chain_attack' && (battleState._chainHits||0)>0){
      _finishChainAttack(battleState.currentUnit);
      return;
    }
  }
  const cfg=battleState.pendingCfg;
  if(!cfg) return;
  if(cfg.side==='enemy'){
    const al=battleState.enemies.filter(e=>e.isAlive);
    if(ev.key==='ArrowLeft'){battleState.targetIdx=Math.max(0,battleState.targetIdx-1);renderTargetingOverlay();}
    if(ev.key==='ArrowRight'){battleState.targetIdx=Math.min(al.length-1,battleState.targetIdx+1);renderTargetingOverlay();}
  } else {
    const al=battleState.party.filter(p=>p&&p.isAlive);
    if(ev.key==='ArrowLeft'){battleState.allyTargetIdx=Math.max(0,(battleState.allyTargetIdx||0)-1);renderTargetingOverlay();}
    if(ev.key==='ArrowRight'){battleState.allyTargetIdx=Math.min(al.length-1,(battleState.allyTargetIdx||0)+1);renderTargetingOverlay();}
  }
},{capture:false});

function spawnHealFloat(slotOrId,amt,type){
  const el=document.getElementById('btl-ally-card-'+slotOrId);
  if(!el) return;
  const rect=el.getBoundingClientRect();
  const envRect=document.getElementById('btl-env').getBoundingClientRect();
  const span=document.createElement('div');
  span.className='btl-dmg-float';
  span.style.color=type==='shield'?'#ffd700':'#55cc7a';
  span.style.textShadow=type==='shield'?'0 0 8px #ffd700':'0 0 8px #22aa55';
  span.textContent=(type==='shield'?'🛡 ':'+♥ ')+amt.toLocaleString();
  span.style.left=(rect.left-envRect.left+Math.random()*40-20)+'px';
  span.style.top=(rect.top-envRect.top+20)+'px';
  document.getElementById('btl-env').appendChild(span);
  setTimeout(()=>span.remove(),1400);
}

function spawnDmgFloat(targetId, dmg, crit, elemColor) {
  const el = document.getElementById('btl-enemy-'+targetId)
           || document.getElementById('btl-ally-card-'+targetId);
  if(!el) return;
  const rect = el.getBoundingClientRect();
  const envRect = document.getElementById('btl-env').getBoundingClientRect();
  const span = document.createElement('div');
  span.className = 'btl-dmg-float '+(crit?'crit':'normal');
  span.textContent = (crit?'✦ ':'')+dmg.toLocaleString();
  // Element color overrides default
  if(elemColor) span.style.color = elemColor;
  span.style.left = (rect.left - envRect.left + Math.random()*40-20) + 'px';
  span.style.top  = (rect.top  - envRect.top  + 20) + 'px';
  document.getElementById('btl-env').appendChild(span);
  setTimeout(()=>span.remove(), 1400);
}

function addBattleLog(msg, type='') {
  battleLogs.unshift({msg,type});
  if(battleLogs.length>12) battleLogs.pop();
  const log = document.getElementById('btl-log');
  if(!log) return;
  log.innerHTML = battleLogs.slice(0,6).map(l=>
    `<div class="btl-log-line ${l.type}">${l.msg}</div>`
  ).join('');
}

function checkBattleEnd() {
  if(!battleState) return;
  if(battleState.phase==='end' || battleState.phase==='wave_transition') return;
  const aliveEnemies = battleState.enemies.filter(e=>e.isAlive);
  const aliveParty   = battleState.party.filter(c=>c&&c.isAlive);
  if(!aliveParty.length){ showBattleResult('defeat'); return; }
  if(!aliveEnemies.length){
    const maxWaves = battleState.maxWaves || 3;
    battleStats.wavesCleared = battleState.wave;
    if(battleState.wave < maxWaves){
      battleState.wave++;
      battleState.phase = 'wave_transition'; // блокируем повторный вызов
      setTimeout(()=>spawnNextWave(), 600);
    } else {
      showBattleResult('victory');
    }
  }
}

function spawnNextWave(){
  if(!battleState) return;
  battleState.phase = 'wave_transition';

  // ── Wave announcement animation ──
  const env = document.getElementById('btl-env');
  const ann = document.createElement('div');
  ann.id = 'btl-wave-announce';
  ann.innerHTML = `
    <div class="wave-bg"></div>
    <div class="wave-line"></div>
    <div class="wave-label">— Волна ${battleState.wave} —</div>
    <div class="wave-title">WAVE ${battleState.wave}</div>
    <div class="wave-sub">${_waveSubtitle(battleState.wave, battleState.maxWaves)}</div>
    <div class="wave-line" style="animation-delay:.55s"></div>`;
  env.appendChild(ann);

  // Generate new enemies (scale with wave)
  const waveMult = 1 + (battleState.wave-1)*0.25;
  const count = 3 + Math.floor(Math.random()*3);
  const newEnemies = [];
  for(let i=0;i<count;i++){
    const tmpl = ENEMY_TYPES[Math.floor(Math.random()*ENEMY_TYPES.length)];
    const lv   = 5 + Math.floor(Math.random()*3) + (battleState.wave-1)*2;
    const baseHp = Math.round((tmpl.hp + lv*200) * waveMult);
    const numWeak = 2 + Math.floor(Math.random()*2);
    const weakElems = [...ELEM_ORDER].sort(()=>Math.random()-.5).slice(0,numWeak);
    newEnemies.push({
      id: i, name: tmpl.name, type: tmpl.type, color: tmpl.color, level: lv,
      hp: baseHp, maxHp: baseHp,
      atk: Math.round((tmpl.atk + lv*10) * waveMult),
      def: Math.round((tmpl.def + lv*5) * waveMult),
      spd: tmpl.spd + Math.floor(Math.random()*10),
      toughness: tmpl.toughness, maxToughness: tmpl.toughness,
      broken: false, brokenTimer: 0, shield: 0, shieldData: null,
      breakDelay: tmpl.breakDelay || 0.10,
      weaknesses: weakElems, effects: [],
      actionGauge: 0, isAlive: true,
    });
  }

  // After announce: swap enemies in, animate spawn
  setTimeout(()=>{
    ann.remove();

    // Скверна: сохраняем стаки перед заменой врагов
    let savedTaintCount = 0;
    let hasSavedTaint = false;
    const oldBearer = battleState.enemies.find(e=>(e.effects||[]).some(ef=>ef.name==='Скверна'));
    if(oldBearer){
      const oldEff = oldBearer.effects.find(e=>e.name==='Скверна');
      if(oldEff){ savedTaintCount = oldEff._taintCount||0; hasSavedTaint=true; }
    }

    battleState.enemies = newEnemies;
    battleState.phase = 'idle';
    addBattleLog(`⚔ Волна ${battleState.wave} начинается!`, 'buff');

    // Перенести Скверну на нового носителя (макс HP) если была
    if(hasSavedTaint){
      const malice = battleState.party.find(p=>p&&p.name==='Malice'&&p.isAlive);
      if(malice){
        const next = newEnemies.reduce((best,e)=>e.maxHp>best.maxHp?e:best, newEnemies[0]);
        addStatusEffect(next,'Скверна','taint',0,'#55ff88',3,`Скверна ×${savedTaintCount}/10 (новая волна)`,malice.name,false);
        const newEff = next.effects.find(e=>e.name==='Скверна');
        if(newEff){ newEff._taintCount=savedTaintCount; newEff.stacks=savedTaintCount; }
        addBattleLog(`🌑 Скверна переходит на новую волну → ${next.name} (×${savedTaintCount})!`,'crit');
      }
    }

    renderBattleUI();

    // Stagger enemy spawn animations
    setTimeout(()=>{
      newEnemies.forEach((e,i)=>{
        const el = document.getElementById('btl-enemy-'+e.id);
        if(el){
          el.style.animationDelay = `${i*120}ms`;
          el.classList.add('wave-enemy-spawn');
          setTimeout(()=>el.classList.remove('wave-enemy-spawn'), 700+i*120);
        }
      });
    }, 50);

    bq.delay(400).then(()=>{ if(battleState){ ensureWindbreaker(); scheduleNextTurn(); } });
  }, 2200);
}

function _waveSubtitle(wave, max){
  if(wave===max) return 'Последняя волна · Финальный бой';
  const subs=['Они не остановятся','Враги становятся сильнее','Держитесь','Не отступайте'];
  return subs[(wave-2) % subs.length] || '';
}

// ═══════════════════════════════════════════════════════════
// BATTLE STATS TRACKING
// ═══════════════════════════════════════════════════════════
let battleStats = {
  totalDmg:0, totalHealing:0, dotTicks:0, critHits:0,
  totalHits:0, breaksTriggered:0, taintExplosions:0,
  ultimatesUsed:0, skillsUsed:0, wavesCleared:0, enemiesDefeated:0,
};

function resetBattleStats(){
  battleStats = {
    totalDmg:0, totalHealing:0, dotTicks:0, critHits:0,
    totalHits:0, breaksTriggered:0, taintExplosions:0,
    ultimatesUsed:0, skillsUsed:0, wavesCleared:0, enemiesDefeated:0,
  };
}

// ─── полная очистка боевого состояния ───────────────────────────────────────
function cleanupBattle(){
  battleState = null;
  battlePaused = false;
  battleSpeed = 1;
  battleLogs = [];
  _baProcessing = false;
  _lastTurnOrderIds = [];
  bonusAttackQueue.length = 0;
  if(bonusBannerTimer){ clearTimeout(bonusBannerTimer); bonusBannerTimer = null; }
  removeActionButtons();
  clearTargetingOverlay();
  const banner = document.getElementById('btl-bonus-banner');
  if(banner) banner.remove();
  const waveAnn = document.getElementById('btl-wave-announce');
  if(waveAnn) waveAnn.remove();
  const ultFlash = document.getElementById('ult-flash-overlay');
  if(ultFlash) ultFlash.classList.add('hidden');
  const pauseOverlay = document.getElementById('btl-pause-overlay');
  if(pauseOverlay) pauseOverlay.style.display = 'none';
  const resultOverlay = document.getElementById('btl-result-overlay');
  if(resultOverlay) resultOverlay.remove();
  document.querySelectorAll('.btl-dmg-float,.btl-dot-float').forEach(e=>e.remove());
  const ez = document.getElementById('btl-enemy-zone'); if(ez) ez.innerHTML='';
  const az = document.getElementById('btl-ally-zone');  if(az) az.innerHTML='';
  const bb = document.getElementById('btl-bottom-bar'); if(bb) bb.innerHTML='';
  const to = document.getElementById('btl-turn-order'); if(to) to.innerHTML='';
  const lg = document.getElementById('btl-log');        if(lg) lg.innerHTML='';
}

// ─── советы при поражении ────────────────────────────────────────────────────
function _defeatTips(party){
  const tips = [];
  const alive = (party||[]).filter(Boolean);
  if(!alive.some(c=>c.path==='Abundance'))
    tips.push('В команде нет персонажа с путём Изобилие — добавь Ариану для лечения.');
  if(!alive.some(c=>c.path==='Preservation'))
    tips.push('Без персонажа Сохранения (Гидеон) команда уязвима к AoE урону.');
  const elems = new Set(alive.map(c=>c.element));
  if(elems.size <= 1)
    tips.push('Все персонажи одного элемента — враги с иммунитетом к нему не получат тяжесть-урон.');
  const hasZephyr = alive.some(c=>c.name==='Zephyr');
  const dotCount = alive.filter(c=>['Raiden','Malice','Volt','Ember'].includes(c.name)).length;
  if(hasZephyr && dotCount === 0)
    tips.push('Зефир в команде — но нет DoT-персонажей. Добавь Райдена или Мэлис.');
  const avgAtk = alive.reduce((s,c)=>s+c.atk,0)/(alive.length||1);
  if(avgAtk < 150)
    tips.push('Средний ATK команды очень низкий — прокачай персонажей в Браузере.');
  const maxSpd = alive.length ? Math.max(...alive.map(c=>c.spd)) : 0;
  if(maxSpd < 110)
    tips.push('Никто не ходит быстро — добавь Зефира (135) или Вольта (140 SPD).');
  if(battleStats.ultimatesUsed === 0)
    tips.push('Ультимейты не использовались — следи за энергией и жми 1/2/3/4.');
  if(battleStats.totalHits > 0 && battleStats.critHits/battleStats.totalHits < 0.08)
    tips.push('Менее 8% критов за бой — ищи персонажей с высоким critRate.');
  for(let i=tips.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [tips[i],tips[j]]=[tips[j],tips[i]]; }
  return tips.slice(0,3);
}

function showBattleResult(result) {
  if(!battleState) return;
  if(battleState.phase==='end') return;
  battleState.phase = 'end';

  bonusAttackQueue.length = 0;
  if(bonusBannerTimer){ clearTimeout(bonusBannerTimer); bonusBannerTimer = null; }
  const oldBanner = document.getElementById('btl-bonus-banner');
  if(oldBanner) oldBanner.remove();

  const isVictory = result === 'victory';
  const col  = isVictory ? '#55cc7a' : '#e05555';
  const glow = isVictory ? 'rgba(85,200,122,.5)' : 'rgba(220,80,80,.5)';
  const party = battleState.party;
  const waveNum = battleState.wave;
  const maxWaves = battleState.maxWaves||3;

  const dmgK = battleStats.totalDmg>=1000
    ? (battleStats.totalDmg/1000).toFixed(1)+'k' : String(battleStats.totalDmg);
  const critPct = battleStats.totalHits>0
    ? (battleStats.critHits/battleStats.totalHits*100).toFixed(0)+'%' : '—';

  const statsRows = [
    ['Урон нанесён', dmgK],
    ['Критических ударов', critPct],
    ['DoT-тиков', battleStats.dotTicks],
    ['Врагов побеждено', battleStats.enemiesDefeated],
    ['Волн пройдено', waveNum+' / '+maxWaves],
    ['Ультимейтов', battleStats.ultimatesUsed],
  ];
  const statsHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 24px;margin:8px 0;max-width:320px;width:100%">
      ${statsRows.map(([l,v])=>`
        <div style="font-size:10px;color:rgba(180,170,200,.55);letter-spacing:.05em">${l}</div>
        <div style="font-size:11px;color:rgba(240,235,220,.9);font-family:'Cinzel',serif;text-align:right">${v}</div>
      `).join('')}
    </div>`;

  const tips = !isVictory ? _defeatTips(party) : [];
  const tipsHTML = tips.length ? `
    <div style="margin-top:10px;text-align:left;max-width:340px;width:100%;
      border-top:1px solid rgba(${isVictory?'85,200,122':'220,80,80'},.25);padding-top:10px">
      <div style="font-family:'Cinzel',serif;font-size:9px;letter-spacing:.2em;
        color:${col};margin-bottom:8px;text-align:center">СОВЕТЫ</div>
      ${tips.map(t=>`
        <div style="display:flex;gap:8px;margin-bottom:6px;font-size:11px;
          color:rgba(220,210,200,.8);line-height:1.5">
          <span style="color:${col};flex-shrink:0">▸</span><span>${t}</span>
        </div>`).join('')}
    </div>` : '';

  const env = document.getElementById('btl-env');
  const overlay = document.createElement('div');
  overlay.id = 'btl-result-overlay';
  overlay.style.cssText = `position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;
    align-items:center;justify-content:center;gap:8px;backdrop-filter:blur(10px);
    overflow-y:auto;padding:24px 16px;
    background:rgba(0,0,0,${isVictory?.42:.62});animation:fadeInPop .5s ease;`;

  overlay.innerHTML = `
    <div style="font-family:'Cinzel',serif;font-size:clamp(30px,5vw,58px);font-weight:900;
      letter-spacing:.3em;color:${col};text-shadow:0 0 28px ${glow}">
      ${isVictory?'VICTORY':'DEFEAT'}
    </div>
    <div style="font-size:10px;letter-spacing:.15em;color:rgba(200,190,220,.55);margin-top:-4px">
      ${isVictory?`Все ${maxWaves} волны пройдены`:`Пали на волне ${waveNum}`}
    </div>
    ${statsHTML}
    ${tipsHTML}
    <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap;justify-content:center">
      <button id="btl-result-retry" style="padding:10px 26px;font-family:'Cinzel',serif;font-size:11px;
        letter-spacing:.14em;border-radius:8px;border:1.5px solid ${col};
        background:${col}22;color:${col};cursor:pointer">↺ Ещё раз</button>
      <button id="btl-result-exit" style="padding:10px 26px;font-family:'Cinzel',serif;font-size:11px;
        letter-spacing:.14em;border-radius:8px;border:1.5px solid rgba(180,170,200,.35);
        background:rgba(180,170,200,.08);color:rgba(200,190,220,.75);cursor:pointer">← В меню</button>
    </div>`;

  env.appendChild(overlay);

  overlay.querySelector('#btl-result-retry').addEventListener('click', ()=>{
    cleanupBattle();
    resetBattleStats();
    setTimeout(()=>{ if(document.getElementById('screen-battle').classList.contains('active')) initBattle(); }, 80);
  });
  overlay.querySelector('#btl-result-exit').addEventListener('click', ()=>exitBattle());
}

// ── Render battle UI ──
function renderBattleUI() {
  if(!battleState) return;
  renderTurnOrder();
  renderSpPanel();
  renderEnemies();
  renderAllies();
  renderAllyCards();
  // Bind status icon click popups
  setTimeout(bindStatusClicks, 0);
  // Re-apply targeting overlay and action buttons after full redraw
  if(battleState.inTargeting){
    renderTargetingOverlay();
    const active=battleState.currentUnit;
    if(active&&battleState.party.includes(active)) renderActionButtons(active);
  }
}



let _lastTurnOrderIds = [];

function renderTurnOrder() {
  const rawOrder = getBattleTurnOrder(10);
  const cont = document.getElementById('btl-turn-order');
  if(!cont) return;

  const current = battleState.currentUnit;
  let order = [...rawOrder];
  if(current){
    order = order.filter(u=>u!==current);
    order.unshift(current);
  }
  const seen = new Set();
  order = order.filter(u=>{ if(seen.has(u)) return false; seen.add(u); return true; }).slice(0,10);

  const newIds = order.map(u=>u.name+(u.id||''));
  const orderChanged = newIds.join(',') !== _lastTurnOrderIds.join(',');
  _lastTurnOrderIds = newIds;

  cont.innerHTML = '';
  order.forEach((unit, i) => {
    const isChar = battleState.party.includes(unit);
    const col = isChar ? (ELEM_COLORS[unit.element]||'#888') : (unit.color||'#cc4444');
    const isCurrent = (i===0 && current===unit);
    const tile = document.createElement('div');
    tile.className = 'btl-turn-tile'+(isCurrent?' current':'')+(orderChanged&&i>0?' entering':'');
    if(orderChanged && i>0) tile.style.animationDelay = (i*0.04)+'s';
    const spd = unit.spd||100;
    const av = isCurrent ? '▶' : Math.ceil((10000-(unit.actionGauge||0))/spd);
    tile.innerHTML=`
      <div class="btl-turn-tile-inner" style="border-color:${col};color:${col};${isCurrent?`box-shadow:0 0 20px ${col}88,0 0 40px ${col}44;border-width:3px;transform:scale(1.12);`:''}">
        ${unit.name[0]}
      </div>
      <div class="btl-turn-av" style="${isCurrent?`color:${col};font-size:10px;`:''}">${av}</div>
      <div class="btl-turn-name" style="${isCurrent?`color:${col}99;`:''}">${tChar(unit.name)}</div>`;
    cont.appendChild(tile);
    if(i===0 && order.length>1){
      const sep=document.createElement('div');
      sep.className='btl-cycle-sep';
      cont.appendChild(sep);
    }
  });
}
function renderSpPanel() {
  if(!battleState) return;
  const spLbl=document.querySelector('.btl-sp-label'); if(spLbl) spLbl.textContent=t('btlSp');
  document.getElementById('btl-sp-num').textContent = battleState.sp;
  const dots = document.getElementById('btl-sp-dots');
  dots.innerHTML='';
  for(let i=0;i<battleState.maxSp;i++){
    const d=document.createElement('div');
    d.className='btl-sp-dot'+(i<battleState.sp?' on':'');
    dots.appendChild(d);
  }
  // Update wave badge
  const wb = document.getElementById('btl-wave-badge');
  if(wb && battleState.maxWaves) wb.textContent = `${t('btlWave')} ${battleState.wave}/${battleState.maxWaves}`;
}

function renderEnemies() {
  if(!battleState) return;
  const zone = document.getElementById('btl-enemy-zone');
  zone.innerHTML='';
  const alive = battleState.enemies.filter(e=>e.isAlive);
  const total = alive.length;
  if(!total) return;

  // Center spread: wider gap for fewer enemies
  const BASE_GAP = Math.max(20, 120-total*12);
  alive.forEach((enemy, idx) => {
    // Perspective: enemies closer to center are slightly larger
    const centerDist = Math.abs(idx - (total-1)/2);
    const scale = 1 - centerDist*0.06;
    const vertOffset = centerDist * 12; // center slightly lower

    const el = document.createElement('div');
    el.className='btl-enemy'+(enemy.broken?' broken':'')+(enemy===battleState.enemies[battleState.targetIdx&&battleState.targetIdx]?' targeted':'');
    el.id='btl-enemy-'+enemy.id;
    el.style.cssText=`transform:scale(${scale}) translateY(${vertOffset}px);margin:0 ${BASE_GAP/2}px;`;
    el.addEventListener('click',()=>{
      if(battleState.inTargeting&&battleState.pendingCfg&&battleState.pendingCfg.side==='enemy'){
        const cfg=battleState.pendingCfg;
        battleState.targetIdx=idx;
        if(cfg.type==='aoe'){
          confirmBattleAction();
        } else {
          // single/blast/bounce: first click selects, double-click or confirm button executes
          // Check if this is already selected target → confirm on second click
          if(battleState._lastClickedIdx===idx){
            confirmBattleAction();
            battleState._lastClickedIdx=undefined;
          } else {
            battleState._lastClickedIdx=idx;
            renderTargetingOverlay();
            const active=battleState.currentUnit;
            if(active) renderActionButtons(active);
          }
        }
      } else {
        battleState.targetIdx=idx;
        renderBattleUI();
      }
    });

    const hpPct = (enemy.hp/enemy.maxHp*100).toFixed(1);
    const tPct  = enemy.maxToughness>0 ? (enemy.toughness/enemy.maxToughness*100).toFixed(1) : 0;
    const weakHTML = enemy.weaknesses.map(w=>{
      const wCol=ELEM_COLORS[w]||'#888';
      const wIcon=ELEM_ICONS[w]||'?';
      const isWeak=battleState.currentUnit&&battleState.currentUnit.element===w;
      return `<div class="btl-weak-pip${isWeak?' active-weak':''}" style="background:${wCol}22;border-color:${wCol};color:${wCol}" title="${w}">${wIcon}</div>`;
    }).join('');
    const statusHTML = buildStatusIconsHTML(enemy.effects||[]);

    el.innerHTML=`
      <div class="btl-enemy-sprite">
        <div class="btl-enemy-avatar" style="color:${enemy.color};border-color:${enemy.color};background:${enemy.color}22;width:clamp(70px,7vw,110px);height:clamp(88px,8.5vw,135px)">
          ${enemy.name[0]}
        </div>
      </div>
      <div class="btl-enemy-shadow"></div>
      <div class="btl-enemy-hp-wrap" style="border-color:${enemy.color}44">
        <div class="btl-enemy-name-row">
          <span class="btl-enemy-name">${enemy.name}</span>
          <span class="btl-enemy-lv">${t('btlLv')}${enemy.level}</span>
        </div>
        <div class="btl-enemy-hpbar-outer">
          <div class="btl-enemy-hpbar-fill" style="width:${hpPct}%"></div>
        </div>
        <div class="btl-enemy-vulnbar-wrap" title="Тяжесть / Stagger Bar">
          <div class="btl-enemy-vulnbar-fill" style="width:${enemy.broken?0:tPct}%;opacity:${enemy.broken?0.3:1}"></div>
        </div>
        ${enemy.broken?`<div class="btl-enemy-broken-text">✦ ${t('btlBreak')} ✦</div>`:''}
        <div class="btl-enemy-hptext">${enemy.hp.toLocaleString()} / ${enemy.maxHp.toLocaleString()}</div>
        <div class="btl-enemy-weaknesses">${weakHTML}</div>
        ${statusHTML?`<div class="btl-enemy-statuses" data-enemy-id="${enemy.id}">${statusHTML}</div>`:''}
      </div>`;
    zone.appendChild(el);
  });
  // Update Seraphina debuff auras after DOM is ready
  requestAnimationFrame(()=>updateSeraphDebuffAuras());
}

function renderAllies() {
  if(!battleState) return;
  const zone = document.getElementById('btl-ally-zone');
  zone.innerHTML='';
  battleState.party.forEach((c,i)=>{
    if(!c||!c.isAlive) return;
    const col=ELEM_COLORS[c.element]||'#888';
    const isActive=c===battleState.currentUnit;
    const dur=2.5+i*.4;
    const el=document.createElement('div');
    el.className='btl-ally'+(isActive?' active-turn':'');
    el.style.setProperty('--idle-dur',dur+'s');
    // Kaiden aura classes on avatar
    const kaidenHF = c.name==='Kaiden' && c.kaidenHellfire;
    const kaidenMax = c.name==='Kaiden' && c.kaidenStacks>=5;
    const avatarExtra = kaidenHF ? ' kaiden-hf-aura' : kaidenMax ? ' kaiden-max-aura' : '';
    el.innerHTML=`
      <div class="btl-ally-avatar${avatarExtra}" style="color:${col};border-color:${col};background:${col}22;
        ${isActive?`box-shadow:0 0 20px ${col}66;`:''}">
        ${c.name[0]}
      </div>
      <div class="btl-ally-shadow"></div>`;
    zone.appendChild(el);
  });
}

function renderAllyCards() {
  if(!battleState) return;
  const bar = document.getElementById('btl-bottom-bar');
  bar.innerHTML='';
  battleState.party.forEach((c,i)=>{
    if(!c) return;
    const col=ELEM_COLORS[c.element]||'#888';
    const energyPct=(c.energy/c.maxEnergy*100).toFixed(1);
    const isActive=c===battleState.currentUnit;
    const hpPct=(c.hp/c.maxHp*100).toFixed(1);
    const shieldVal=c.shieldData?c.shieldData.value:c.shield||0;
    const shieldMax=c.shieldData?c.shieldData.maxValue:Math.round(c.maxHp*0.6);
    const shieldPct=shieldVal?Math.min(100,(shieldVal/shieldMax*100)).toFixed(1):0;
    const shieldColor=c.shieldData?c.shieldData.color:'#ffd700';
    const shieldStack=c.shieldData?c.shieldData.stackable:false;

    // Char-specific mechanics HTML
    let mechHTML='';
    if(c.name==='Kaiden'){
      // Сегментированная полоска 5 стаков
      const _ks=c.kaidenStacks||0, _fc=ELEM_COLORS.Fire;
      mechHTML='<div style="display:flex;align-items:center;gap:2px;">'
        +Array.from({length:5},(_,k)=>{const on=k<_ks;return '<div style="width:9px;height:5px;border-radius:2px;border:1px solid '+(on?_fc:'rgba(255,69,0,.25)')+';background:'+(on?_fc:'rgba(255,69,0,.06)')+(on?';box-shadow:0 0 5px '+_fc:'')+';">'+'</div>';}).join('')
        +'<span style="font-size:9px;color:'+(_ks>=5?_fc:'rgba(255,100,0,.5)')+';margin-left:2px;font-family:Cinzel,serif;font-weight:700;">'+_ks+'</span></div>';
    } else if(c.name==='Ariana'){
      // Ромбы: пустые полупрозрачны, заполненные светятся
      const _ad=c.arianaDiamonds||0, _qc=ELEM_COLORS.Quantum;
      mechHTML=Array.from({length:4},(_,k)=>{const on=k<_ad;return '<div style="width:11px;height:11px;transform:rotate(45deg);border:1.5px solid '+(on?_qc:'rgba(138,43,226,.3)')+';background:'+(on?_qc:'rgba(138,43,226,.07)')+(on?';box-shadow:0 0 7px '+_qc+',inset 0 0 4px rgba(255,255,255,.25)':'')+';">'+'</div>';}).join('');
    } else if(c.name==='Gideon'){
      // SVG-кольцо с цифрой
      const _gp=c.gideonPrep||0,_gc=_gp>=7?'#ffd700':ELEM_COLORS.Imaginary;
      const _R=11,_CX=13,_CY=13,_SW=3.5,_circ=2*Math.PI*_R;
      const _dash=(_gp/8)*_circ;
      mechHTML='<div style="display:flex;align-items:center;gap:3px;">'
        +'<svg width="26" height="26" style="overflow:visible;flex-shrink:0;">'
        +'<circle cx="'+_CX+'" cy="'+_CY+'" r="'+_R+'" fill="none" stroke="rgba(255,215,0,.12)" stroke-width="'+_SW+'"/>'
        +'<circle cx="'+_CX+'" cy="'+_CY+'" r="'+_R+'" fill="none" stroke="'+_gc+'" stroke-width="'+_SW+'" stroke-dasharray="'+_dash.toFixed(2)+' '+_circ.toFixed(2)+'" stroke-dashoffset="'+(_circ/4).toFixed(2)+'" stroke-linecap="round" style="transition:stroke-dasharray .3s;"/>'
        +'<text x="'+_CX+'" y="'+(_CY+1)+'" text-anchor="middle" dominant-baseline="central" fill="'+_gc+'" font-size="9" font-family="Cinzel,serif" font-weight="700">'+_gp+'</text>'
        +'</svg>'
        +'<span style="font-size:8px;color:rgba(255,215,0,.4);font-family:Cinzel,serif">/8</span></div>';
    } else if(c.name==='Frostbite'){
      // Цепочка 3 звеньев
      const _fc2=Math.min(c.frostbiteChains||0,3), _ic=ELEM_COLORS.Ice;
      mechHTML='<div style="display:flex;align-items:center;gap:1px;">'
        +Array.from({length:3},(_,k)=>{const on=k<_fc2;return '<div style="width:8px;height:8px;border-radius:1.5px;border:1.5px solid '+(on?_ic:'rgba(173,216,230,.25)')+';background:'+(on?_ic:'transparent')+(on?';box-shadow:0 0 5px '+_ic:'')+';">'+'</div>'+(k<2?'<div style="width:3px;height:1.5px;background:'+(on&&k<_fc2-1?_ic+'66':'rgba(173,216,230,.15)')+'"></div>':'');}).join('')
        +'</div>';
    } else if(c.name==='Raiden'){
      // Два кружка в рамке
      const _rc2=c.raidenCharges||0, _rch=c._raidenChainReady, _rcol=_rch?'#ffd700':'#cc44ff';
      mechHTML='<div style="display:flex;align-items:center;gap:3px;padding:2px 5px;border-radius:5px;border:1px solid '+(_rc2>0?_rcol+'44':'rgba(80,60,100,.3)')+';background:'+(_rc2>0?'rgba(30,0,40,.6)':'rgba(15,10,25,.4)')+';">'
        +Array.from({length:2},(_,k)=>{const on=k<_rc2;return '<div style="width:11px;height:11px;border-radius:50%;border:1.5px solid '+(on?_rcol:'rgba(204,68,255,.3)')+';background:'+(on?_rcol:'transparent')+(on?';box-shadow:0 0 6px '+_rcol:'')+';">'+'</div>';}).join('')
        +'</div>';
    } else if(c.name==='Malice'){
      const taintBearer = battleState&&battleState.enemies.find(e=>e.isAlive&&(e.effects||[]).some(ef=>ef.name==='Скверна'));
      const taintEff = taintBearer&&(taintBearer.effects||[]).find(e=>e.name==='Скверна');
      const taintCount = taintEff ? (taintEff._taintCount||0) : 0;
      const taintActive = !!taintBearer;
      const taintCol = taintCount>=8 ? '#ff4444' : taintCount>=5 ? '#ffaa00' : '#55ff88';
      const barPct = (taintCount/10*100).toFixed(1);

      // Индикатор-круг: активна Скверна или нет
      const indicatorCircle = taintActive
        ? `<div style="width:14px;height:14px;border-radius:50%;flex-shrink:0;
            background:${taintCol};border:1.5px solid ${taintCol};
            box-shadow:0 0 6px ${taintCol};
            transition:background .3s,box-shadow .3s;"></div>`
        : `<div style="width:14px;height:14px;border-radius:50%;flex-shrink:0;
            background:rgba(60,60,60,.5);border:1.5px solid #555;
            display:flex;align-items:center;justify-content:center;">
            <svg width="8" height="8" viewBox="0 0 8 8">
              <line x1="2" y1="2" x2="6" y2="6" stroke="#888" stroke-width="1.5" stroke-linecap="round"/>
              <line x1="6" y1="2" x2="2" y2="6" stroke="#888" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
           </div>`;

      mechHTML = `<div style="display:flex;align-items:center;gap:4px;padding:2px 5px;
        border:1px solid ${taintActive?taintCol+'44':'rgba(80,80,80,.3)'};
        border-radius:5px;background:${taintActive?'rgba(0,20,10,.6)':'rgba(20,20,20,.4)'};
        min-width:78px;transition:border-color .3s,background .3s;">
        ${indicatorCircle}
        <div style="flex:1;height:4px;border-radius:2px;background:rgba(255,255,255,.1);overflow:hidden;">
          <div style="height:100%;width:${barPct}%;border-radius:2px;
            background:${taintActive?`linear-gradient(90deg,${taintCol}aa,${taintCol})`:'transparent'};
            transition:width .3s,background .3s;"></div>
        </div>
        <span style="font-size:9px;font-weight:700;color:${taintActive?taintCol:'#555'};
          min-width:22px;text-align:right;font-family:'Cinzel',serif;
          transition:color .3s;">${taintActive?`${taintCount}/10`:'—'}</span>
      </div>`;
    }

    const statusHTML=buildStatusIconsHTML((c.effects||[]).slice(0,8));

    const card=document.createElement('div');
    const hellfireActive = c.name==='Kaiden' && c.kaidenHellfire;
    card.className='btl-char-card'+(isActive?' active':'')+(c.isAlive?'':' dead')+(hellfireActive?' kaiden-hellfire':'');
    card.id='btl-ally-card-'+i;
    card.style.position='relative';
    card.onclick=()=>{ if(isActive) showCharActions(c,i); };
    // Ult-anytime button if energy is full and not active turn
    const ultReady = c.isAlive && c.energy>=c.maxEnergy;
    card.innerHTML=`
      ${ultReady?`<button class="btl-ult-now-btn" title="${tChar(c.name)}: ${t('btlUlt')}" data-ult-idx="${i}">✦</button>`:''}
      <div class="btl-card-top">
        <div class="btl-card-avatar" style="color:${col};border-color:${col};background:${col}22">${c.name[0]}</div>
        <div class="btl-energy-wrap">
          <div class="btl-energy-bg${c.energy>=c.maxEnergy?' btl-energy-ready':''}">
            <div class="btl-energy-liquid" style="height:${energyPct}%"></div>
          </div>
          <div class="btl-energy-text">${i+1}</div>
        </div>
        <div class="btl-card-name-col">
          <div class="btl-card-charname" style="color:${col}">${tChar(c.name)}</div>
          <div class="btl-card-number">${tElem(c.element)} · ${tPath(c.path)}</div>
        </div>
      </div>
      <div class="btl-char-mechanics">${mechHTML}</div>
      <div class="btl-card-hp-wrap">
        <div class="btl-card-hp-bar-outer">
          <div class="btl-card-hp-fill" style="width:${hpPct}%"></div>
          ${shieldPct?`<div class="btl-card-shield-fill" style="width:${shieldPct}%;background:${shieldColor};opacity:.7;"></div>`:''}
        </div>
        <div class="btl-card-hp-text" style="color:${col}88">${c.hp.toLocaleString()} / ${c.maxHp.toLocaleString()}${shieldVal?` + ${Math.round(shieldVal).toLocaleString()}${shieldStack?'🔶':'🛡'}`:''}</div>
      </div>
      <div class="btl-card-statuses" data-ally-idx="${i}">${statusHTML}</div>`;
    bar.appendChild(card);

    // Bind ult-anytime button for all ready chars
    if(ultReady){
      const ultBtn=card.querySelector('.btl-ult-now-btn');
      if(ultBtn) ultBtn.addEventListener('click',ev=>{
        ev.stopPropagation();
        triggerAnyUlt(i);
      });
    }
  });

  // Show action buttons if there's an active player unit
  const active = battleState.currentUnit;
  if(active && battleState.party.includes(active) && battleState.phase==='player'){
    renderActionButtons(active);
  } else {
    removeActionButtons();
  }
}

let actionBtnsEl = null;
function renderActionButtons(c) {
  removeActionButtons();
  actionBtnsEl = document.createElement('div');
  actionBtnsEl.id='btl-action-btns';
  const btmBarH = document.getElementById('btl-bottom-bar').offsetHeight || 170;

  if(battleState.inTargeting){
    // Show CONFIRM + CANCEL buttons
    const cfg=battleState.pendingCfg||{};
    actionBtnsEl.style.cssText=`position:fixed;bottom:${btmBarH + 10}px;right:clamp(12px,3vw,40px);
      display:flex;gap:8px;padding:0;z-index:200;align-items:center;`;

    // ── Frostbite chain_attack: особый интерфейс ──
    if(cfg.type==='chain_attack'){
      const hits    = battleState._chainHits||0;
      const maxHits = battleState._chainMax||6;
      const chains  = c.frostbiteChains||0;
      const ic      = '#88ccff';

      // Метка прогресса
      const label=document.createElement('div');
      label.style.cssText=`font-family:'Cinzel',serif;font-size:10px;letter-spacing:.08em;
        color:${ic};padding:6px 12px;background:rgba(0,10,30,.85);
        border:1px solid ${ic}55;border-radius:6px;backdrop-filter:blur(4px);
        min-width:150px;text-align:center;`;
      // Цепочки-иконки
      const chainDots = Array.from({length:maxHits},(_,k)=>
        `<span style="color:${k<hits?ic:'rgba(136,204,255,.2)'};font-size:12px;">❄</span>`
      ).join('');
      label.innerHTML=`${chainDots}<br><span style="font-size:9px;opacity:.7;">цепи: ${chains}/3 · +${Math.round(chains*20)}% урон</span>`;
      actionBtnsEl.appendChild(label);

      // Кнопка удара
      const strikeBtn=document.createElement('button');
      strikeBtn.style.cssText=`padding:8px 18px;font-family:'Cinzel',serif;font-size:11px;letter-spacing:.12em;
        border-radius:8px;border:1.5px solid ${ic};background:${ic}22;color:${ic};
        cursor:pointer;transition:background .2s;backdrop-filter:blur(4px);`;
      strikeBtn.innerHTML=`<div>УДАР (${hits+1}/${maxHits})</div><div style="font-size:9px;opacity:.6">[Enter]</div>`;
      strikeBtn.addEventListener('click',()=>confirmBattleAction());
      strikeBtn.addEventListener('mouseenter',()=>strikeBtn.style.background=ic+'44');
      strikeBtn.addEventListener('mouseleave',()=>strikeBtn.style.background=ic+'22');
      actionBtnsEl.appendChild(strikeBtn);

      // Кнопка завершить цепь
      const finishBtn=document.createElement('button');
      const canFinish = hits>0;
      finishBtn.style.cssText=`padding:8px 14px;font-family:'Cinzel',serif;font-size:10px;letter-spacing:.08em;
        border-radius:8px;border:1.5px solid ${canFinish?'#55cc7a':'#336644'};
        background:${canFinish?'#55cc7a22':'#22332222'};color:${canFinish?'#55cc7a':'#446644'};
        cursor:${canFinish?'pointer':'default'};transition:background .2s;backdrop-filter:blur(4px);`;
      finishBtn.innerHTML=`<div>ЗАВЕРШИТЬ</div><div style="font-size:9px;opacity:.6">[F]</div>`;
      if(canFinish){
        finishBtn.addEventListener('click',()=>_finishChainAttack(c));
        finishBtn.addEventListener('mouseenter',()=>finishBtn.style.background='#55cc7a44');
        finishBtn.addEventListener('mouseleave',()=>finishBtn.style.background='#55cc7a22');
      }
      actionBtnsEl.appendChild(finishBtn);

      // Отмена навыка полностью
      const cancelBtn=document.createElement('button');
      cancelBtn.style.cssText=`padding:8px 14px;font-family:'Cinzel',serif;font-size:11px;letter-spacing:.1em;
        border-radius:8px;border:1.5px solid #e05555;background:#e0555522;color:#e05555;
        cursor:pointer;transition:background .2s;backdrop-filter:blur(4px);`;
      cancelBtn.innerHTML=`<div>ОТМЕНА</div><div style="font-size:9px;opacity:.6">[Esc]</div>`;
      cancelBtn.addEventListener('click',()=>cancelTargeting());
      cancelBtn.addEventListener('mouseenter',()=>cancelBtn.style.background='#e0555544');
      cancelBtn.addEventListener('mouseleave',()=>cancelBtn.style.background='#e0555522');
      actionBtnsEl.appendChild(cancelBtn);

    } else
    // ── Raiden double_blast: особый интерфейс ──
    if(cfg.type==='double_blast'){
      const picked = battleState._raidenTargets||[];
      const label=document.createElement('div');
      label.id='raiden-pick-label';
      label.style.cssText=`font-family:'Cinzel',serif;font-size:10px;letter-spacing:.08em;
        color:#ee66ff;padding:6px 12px;background:rgba(20,0,30,.85);
        border:1px solid #cc44ff66;border-radius:6px;backdrop-filter:blur(4px);min-width:140px;text-align:center;`;
      label.textContent=picked.length===0
        ? '⚡ Выберите 1–2 цели'
        : picked.length===1
          ? '⚡ Цель 1 выбрана · выберите цель 2'
          : `⚡ Обе цели выбраны`;
      actionBtnsEl.appendChild(label);

      // Кнопка сброса флажков (не отмены навыка)
      const clearBtn=document.createElement('button');
      clearBtn.style.cssText=`padding:8px 14px;font-family:'Cinzel',serif;font-size:10px;letter-spacing:.1em;
        border-radius:8px;border:1.5px solid #cc44ff88;background:#cc44ff18;color:#cc44ff;
        cursor:pointer;transition:background .2s;backdrop-filter:blur(4px);
        opacity:${picked.length?1:0.4};`;
      clearBtn.innerHTML=`<div>Сбросить цели</div><div style="font-size:9px;opacity:.6">[X]</div>`;
      clearBtn.addEventListener('click',()=>{
        battleState._raidenTargets=[];
        renderTargetingOverlay();
        const active=battleState.currentUnit;
        if(active) renderActionButtons(active);
      });
      clearBtn.addEventListener('mouseenter',()=>{ if((battleState._raidenTargets||[]).length) clearBtn.style.background='#cc44ff33'; });
      clearBtn.addEventListener('mouseleave',()=>clearBtn.style.background='#cc44ff18');
      actionBtnsEl.appendChild(clearBtn);

      // Подтвердить (активна если хотя бы 1 цель)
      const confirmBtn=document.createElement('button');
      const canConfirm=(battleState._raidenTargets||[]).length>0;
      confirmBtn.style.cssText=`padding:8px 18px;font-family:'Cinzel',serif;font-size:11px;letter-spacing:.12em;
        border-radius:8px;border:1.5px solid ${canConfirm?'#55cc7a':'#446644'};
        background:${canConfirm?'#55cc7a22':'#22332222'};color:${canConfirm?'#55cc7a':'#668866'};
        cursor:${canConfirm?'pointer':'default'};transition:background .2s;backdrop-filter:blur(4px);`;
      confirmBtn.innerHTML=`<div>ПОДТВ.</div><div style="font-size:9px;opacity:.6">[Enter]</div>`;
      if(canConfirm){
        confirmBtn.addEventListener('click',()=>confirmBattleAction());
        confirmBtn.addEventListener('mouseenter',()=>confirmBtn.style.background='#55cc7a44');
        confirmBtn.addEventListener('mouseleave',()=>confirmBtn.style.background='#55cc7a22');
      }
      actionBtnsEl.appendChild(confirmBtn);

      // Отмена навыка полностью
      const cancelBtn=document.createElement('button');
      cancelBtn.style.cssText=`padding:8px 14px;font-family:'Cinzel',serif;font-size:11px;letter-spacing:.1em;
        border-radius:8px;border:1.5px solid #e05555;background:#e0555522;color:#e05555;
        cursor:pointer;transition:background .2s;backdrop-filter:blur(4px);`;
      cancelBtn.innerHTML=`<div>ОТМЕНА</div><div style="font-size:9px;opacity:.6">[Esc]</div>`;
      cancelBtn.addEventListener('click',()=>cancelTargeting());
      cancelBtn.addEventListener('mouseenter',()=>cancelBtn.style.background='#e0555544');
      cancelBtn.addEventListener('mouseleave',()=>cancelBtn.style.background='#e0555522');
      actionBtnsEl.appendChild(cancelBtn);

    } else {
    // Target type label
    const label=document.createElement('div');
    const typeLabel={'single':'Single Target','blast':'Blast','aoe':'All Enemies','bounce':'Bounce',
      'aoe_ally':'All Allies','aoe_ally_select':'All + Select','single_ally':'Single Ally'}[cfg.type]||cfg.type||'';
    const sideIcon=cfg.side==='ally'?'🛡':'⚔';
    label.style.cssText=`font-family:'Cinzel',serif;font-size:10px;letter-spacing:.08em;
      color:rgba(200,200,220,.7);padding:6px 10px;background:rgba(5,3,15,.7);
      border:1px solid rgba(100,100,180,.3);border-radius:6px;backdrop-filter:blur(4px);`;
    label.textContent=`${sideIcon} ${typeLabel}`;
    actionBtnsEl.appendChild(label);

    // Navigation hint
    const hint=document.createElement('div');
    hint.style.cssText=`font-family:'Crimson Pro',serif;font-size:11px;font-style:italic;
      color:rgba(160,160,200,.6);padding:4px 8px;`;
    hint.textContent='←→ navigate · Enter/Click confirm · Esc cancel';
    actionBtnsEl.appendChild(hint);

    // Confirm button
    const confirmBtn=document.createElement('button');
    confirmBtn.style.cssText=`padding:8px 18px;font-family:'Cinzel',serif;font-size:11px;letter-spacing:.12em;
      border-radius:8px;border:1.5px solid #55cc7a;background:#55cc7a22;color:#55cc7a;
      cursor:pointer;transition:background .2s,transform .15s;backdrop-filter:blur(4px);`;
    confirmBtn.innerHTML=`<div>${t('btlConfirm')||'CONFIRM'}</div><div style="font-size:9px;opacity:.6">[Enter]</div>`;
    confirmBtn.addEventListener('click',()=>confirmBattleAction());
    confirmBtn.addEventListener('mouseenter',()=>confirmBtn.style.background='#55cc7a44');
    confirmBtn.addEventListener('mouseleave',()=>confirmBtn.style.background='#55cc7a22');
    actionBtnsEl.appendChild(confirmBtn);

    // Cancel button
    const cancelBtn=document.createElement('button');
    cancelBtn.style.cssText=`padding:8px 14px;font-family:'Cinzel',serif;font-size:11px;letter-spacing:.1em;
      border-radius:8px;border:1.5px solid #e05555;background:#e0555522;color:#e05555;
      cursor:pointer;transition:background .2s;backdrop-filter:blur(4px);`;
    cancelBtn.innerHTML=`<div>${t('btlCancel')||'CANCEL'}</div><div style="font-size:9px;opacity:.6">[Esc]</div>`;
    cancelBtn.addEventListener('click',()=>cancelTargeting());
    cancelBtn.addEventListener('mouseenter',()=>cancelBtn.style.background='#e0555544');
    cancelBtn.addEventListener('mouseleave',()=>cancelBtn.style.background='#e0555522');
    actionBtnsEl.appendChild(cancelBtn);
    } // end double_blast else

  } else {
    // Normal action buttons
    actionBtnsEl.style.cssText=`position:fixed;bottom:${btmBarH + 10}px;right:clamp(12px,3vw,40px);
      display:flex;gap:8px;padding:0;z-index:200;`;
    const canSkill = battleState.sp>0;
    const canUlt = c.energy>=c.maxEnergy;

    // Build descriptive skill labels based on char config
    const basicCfg=getCharCfg(c,'basic');
    const skillCfg=getCharCfg(c,'skill');
    const ultCfg=getCharCfg(c,'ult');
    const typeShort={'single':'Single','blast':'Blast','aoe':'AoE','bounce':'Bounce',
      'aoe_ally':'All Allies','aoe_ally_select':'All+Select','single_ally':'Ally'}[skillCfg.type]||'';
    const ultShort={'single':'Single','blast':'Blast','aoe':'AoE','bounce':'Bounce',
      'aoe_ally':'All Allies','aoe_ally_select':'All+Select','single_ally':'Ally'}[ultCfg.type]||'';

    const kaidenEnhanced=c.name==='Kaiden'&&c.kaidenStacks>=5;
    const actions=[
      {id:'basic',label:kaidenEnhanced?t('btlEnhanced')||'Enhanced':t('btlBasic'),sub:'Q',enabled:true,col:kaidenEnhanced?'#ff8822':'#55cc7a',type:'Single'},
      {id:'skill',label:t('btlSkill'),sub:'E',enabled:canSkill,col:canSkill?'#3090ff':'#555',type:typeShort},
      {id:'ult',  label:t('btlUlt'),sub:'R',enabled:canUlt, col:canUlt?'#ffd700':'#555',type:ultShort},
    ];
    actions.forEach(a=>{
      const btn=document.createElement('button');
      btn.style.cssText=`padding:8px 16px;font-family:'Cinzel',serif;font-size:11px;letter-spacing:.1em;
        border-radius:8px;border:1.5px solid ${a.col};background:${a.col}22;color:${a.enabled?a.col:'#555'};
        cursor:${a.enabled?'pointer':'not-allowed'};opacity:${a.enabled?1:.5};
        transition:background .2s,transform .15s;backdrop-filter:blur(4px);`;
      btn.innerHTML=`<div>${a.label}</div><div style="font-size:9px;opacity:.6">[${a.sub}] ${a.type}</div>`;
      if(a.enabled) btn.addEventListener('click',()=>doBattleAction(a.id));
      btn.addEventListener('mouseenter',()=>{ if(a.enabled) btn.style.background=a.col+'44'; });
      btn.addEventListener('mouseleave',()=>{ btn.style.background=a.col+'22'; });
      actionBtnsEl.appendChild(btn);
    });
  }
  document.getElementById('screen-battle').appendChild(actionBtnsEl);
}
function removeActionButtons(){ if(actionBtnsEl){ actionBtnsEl.remove(); actionBtnsEl=null; } }
function showCharActions(c,i){ /* already handled by renderActionButtons */ }

// Keyboard shortcuts in battle
document.addEventListener('keydown',e=>{
  if(!document.getElementById('screen-battle').classList.contains('active')) return;
  // Q/E — только вне таргетинга
  if(battleState && battleState.phase==='player' && !battleState.inTargeting){
    if(e.key.toUpperCase()==='Q') doBattleAction('basic');
    if(e.key.toUpperCase()==='E') doBattleAction('skill');
  }
  // R — ульта активного персонажа всегда доступна (не тратит ход)
  if(battleState && battleState.phase==='player'){
    if(e.key.toUpperCase()==='R'){
      const active=battleState.currentUnit;
      if(active&&active.energy>=active.maxEnergy) doBattleAction('ult');
    }
  }
  // 1/2/3/4 — ульта любого союзника всегда доступна
  if(battleState){
    const slotKey = {'1':0,'2':1,'3':2,'4':3}[e.key];
    if(slotKey!==undefined){
      const cu=battleState.party[slotKey];
      if(cu&&cu.isAlive&&cu.energy>=cu.maxEnergy){
        e.preventDefault();
        triggerAnyUlt(slotKey);
      }
    }
  }
  if(e.key==='Escape' && document.getElementById('screen-battle').classList.contains('active')){
    if(battleState&&battleState.inTargeting){cancelTargeting();} else toggleBattlePause();
  }
});


// ═══════════════════════════════════════════════════════════
// BATTLE INFO PANEL
// ═══════════════════════════════════════════════════════════
let _btiTab = 'allies';
let _btiAllyIdx = 0;
let _btiAllySubtab = 'stats'; // 'stats' | 'skills'
let _btiEnemyIdx = 0;
let _btiEnemySubtab = 'stats';

function openBattleInfo(focusTab, focusIdx){
  if(!battleState) return;
  const wasPaused = battlePaused;
  if(!wasPaused) toggleBattlePause();
  document.getElementById('modal-btl-info')._wasAutoPaused = !wasPaused;
  openModal('modal-btl-info');
  if(focusTab) _btiTab = focusTab;
  if(focusIdx !== undefined){
    if(_btiTab==='allies') _btiAllyIdx = focusIdx;
    else _btiEnemyIdx = focusIdx;
  }
  switchBtiTab(_btiTab, true);
}

function closeBattleInfo(){
  const modal = document.getElementById('modal-btl-info');
  if(modal._wasAutoPaused && battlePaused) toggleBattlePause();
  closeModal('modal-btl-info');
}

function switchBtiTab(tab, skipListRebuild){
  _btiTab = tab;
  document.querySelectorAll('.bti-tab').forEach(t=>t.classList.toggle('active', t.dataset.bti===tab));
  document.querySelectorAll('.bti-panel').forEach(p=>p.classList.toggle('active', p.id==='bti-'+tab));
  if(tab==='allies') renderBtiAllyList();
  else renderBtiEnemyList();
}

// ── ALLIES ──
function renderBtiAllyList(){
  if(!battleState) return;
  const list = document.getElementById('bti-ally-list');
  list.innerHTML='';
  battleState.party.forEach((c,i)=>{
    if(!c) return;
    const col = ELEM_COLORS[c.element]||'#888';
    const dead = !c.isAlive;
    const item = document.createElement('div');
    item.className='bti-list-item'+(dead?' bti-list-dead':'')+(_btiAllyIdx===i?' active':'');
    item.innerHTML=`
      <div class="bti-list-avatar" style="color:${col};border-color:${col};background:${col}15">${c.name[0]}</div>
      <div>
        <div class="bti-list-name">${c.name}</div>
        <div class="bti-list-sub">${c.element} · ${c.path}</div>
      </div>`;
    item.onclick = ()=>{ _btiAllyIdx=i; renderBtiAllyList(); renderBtiAllyDetail(); };
    list.appendChild(item);
  });
  renderBtiAllyDetail();
}

function renderBtiAllyDetail(){
  if(!battleState) return;
  const c = battleState.party[_btiAllyIdx];
  const detail = document.getElementById('bti-ally-detail');
  if(!c){ detail.innerHTML='<div class="bti-placeholder">Выбери персонажа</div>'; return; }
  const col = ELEM_COLORS[c.element]||'#888';
  const hpPct = Math.min(100, c.hp/c.maxHp*100).toFixed(1);
  const shieldVal = c.shieldData ? c.shieldData.value : 0;
  const shieldPct = shieldVal ? Math.min(100, shieldVal/(c.shieldData.maxValue||1)*100).toFixed(1) : 0;
  const enPct = Math.min(100, (c.energy||0)/c.maxEnergy*100).toFixed(1);

  detail.innerHTML=`
    <div class="bti-dh">
      <div class="bti-dh-avatar" style="color:${col};border-color:${col};background:${col}18">${c.name[0]}</div>
      <div>
        <div class="bti-dh-name">${c.name}</div>
        <div class="bti-dh-badges">
          <span class="bti-badge" style="color:${col};border-color:${col};background:${col}18">${c.element}</span>
          <span class="bti-badge" style="color:var(--text-muted);border-color:var(--border-subtle)">${c.path}</span>
          <span class="bti-badge" style="color:var(--text-muted);border-color:var(--border-subtle)">Lv.${c.level}</span>
          ${!c.isAlive?'<span class="bti-badge" style="color:#e05555;border-color:#e05555">Побеждён</span>':''}
        </div>
      </div>
    </div>
    <div class="bti-subtabs">
      <button class="bti-subtab${_btiAllySubtab==='stats'?' active':''}" onclick="setBtiAllySubtab('stats')">Характеристики</button>
      <button class="bti-subtab${_btiAllySubtab==='skills'?' active':''}" onclick="setBtiAllySubtab('skills')">Навыки</button>
    </div>
    <div id="bti-ally-subtab-body"></div>`;
  renderBtiAllySubtab(c, col);
}

function setBtiAllySubtab(tab){
  _btiAllySubtab = tab;
  const c = battleState && battleState.party[_btiAllyIdx];
  if(!c) return;
  const col = ELEM_COLORS[c.element]||'#888';
  // update buttons
  document.querySelectorAll('#bti-ally-detail .bti-subtab').forEach(b=>b.classList.toggle('active',b.textContent.includes(tab==='stats'?'Харак':'Навык')));
  renderBtiAllySubtab(c, col);
}

function renderBtiAllySubtab(c, col){
  const body = document.getElementById('bti-ally-subtab-body');
  if(!body) return;
  if(_btiAllySubtab==='stats'){
    const hpPct = Math.min(100, c.hp/c.maxHp*100).toFixed(1);
    const shieldVal = c.shieldData ? c.shieldData.value : 0;
    const enPct = Math.min(100, (c.energy||0)/c.maxEnergy*100).toFixed(1);
    const maxBars = {hp:3000,atk:400,def:500,spd:160};
    const stats = [
      ['HP', c.hp, maxBars.hp], ['ATK', c.atk, maxBars.atk],
      ['DEF', c.def, maxBars.def], ['SPD', c.spd, maxBars.spd]
    ];
    body.innerHTML=`
      <div class="bti-hpbar-wrap">
        <div class="bti-hpbar-label"><span>HP</span><span>${c.hp.toLocaleString()} / ${c.maxHp.toLocaleString()}</span></div>
        <div class="bti-hpbar-outer"><div class="bti-hpbar-fill" style="width:${hpPct}%;background:${col}"></div></div>
        ${shieldVal?`<div style="margin-top:4px">
          <div class="bti-hpbar-label"><span>Щит ${c.shieldData.stackable?'(складываемый)':'(нескладываемый)'}</span><span>${Math.round(shieldVal).toLocaleString()}</span></div>
          <div class="bti-hpbar-outer"><div class="bti-hpbar-fill" style="width:${Math.min(100,shieldVal/(c.shieldData.maxValue||1)*100).toFixed(1)}%;background:${c.shieldData.color||'#ffd700'}"></div></div>
        </div>`:''}
        <div style="margin-top:4px">
          <div class="bti-hpbar-label"><span>Энергия</span><span>${Math.round(c.energy||0)} / ${c.maxEnergy}</span></div>
          <div class="bti-hpbar-outer"><div class="bti-hpbar-fill" style="width:${enPct}%;background:#88aaff"></div></div>
        </div>
      </div>
      <div class="bti-section">Базовые статы</div>
      <div class="bti-stats-grid">
        ${stats.map(([l,v,mx])=>`
          <div class="bti-stat-row">
            <span class="bti-stat-label">${l}</span>
            <div class="bti-stat-bar-wrap"><div class="bti-stat-bar-fill" style="width:${Math.min(100,v/mx*100).toFixed(1)}%;background:${col}"></div></div>
            <span class="bti-stat-val">${v}</span>
          </div>`).join('')}
      </div>
      <div class="bti-section">Прочие характеристики</div>
      <div class="bti-stats-grid">
        ${[
          ['Крит. шанс', (c.critRate*100).toFixed(1)+'%'],
          ['Крит. урон', (c.critDmg*100).toFixed(1)+'%'],
          ['Break Effect', (c.breakEffect*100).toFixed(0)+'%'],
          ['Подготовка', c.gideonPrep!=null ? c.gideonPrep+'/8' : '—'],
        ].map(([l,v])=>`
          <div class="bti-stat-row">
            <span class="bti-stat-label">${l}</span>
            <span class="bti-stat-val">${v}</span>
          </div>`).join('')}
      </div>
      ${(c.effects||[]).length?`
        <div class="bti-section">Активные эффекты</div>
        <div class="bti-effects">${_buildEffectPills(c.effects)}</div>`:''}`;
  } else {
    // Skills tab — reuse existing character skills data
    const sk = c.skills||{};
    const skillOrder = ['basic','skill','ultimate','talent'];
    body.innerHTML=`
      <div class="bti-skill-list">
        ${skillOrder.filter(t=>sk[t]).map(t=>{
          const s=sk[t]; const col2=col;
          return `<div class="bti-skill-row">
            <div class="bti-skill-icon" style="color:${col2};border-color:${col2};background:${col2}15">${s.icon||'⚔'}</div>
            <div>
              <div class="bti-skill-name">${s.name}</div>
              <div class="bti-skill-desc">${_highlightNums(s.desc,col2)}</div>
            </div>
          </div>`;
        }).join('')}
      </div>`;
  }
}

// ── ENEMIES ──
function renderBtiEnemyList(){
  if(!battleState) return;
  const list = document.getElementById('bti-enemy-list');
  list.innerHTML='';
  battleState.enemies.forEach((e,i)=>{
    const dead = !e.isAlive;
    const item = document.createElement('div');
    item.className='bti-list-item'+(dead?' bti-list-dead':'')+(_btiEnemyIdx===i?' active':'');
    item.innerHTML=`
      <div class="bti-list-avatar" style="color:${e.color};border-color:${e.color};background:${e.color}15">${e.name[0]}</div>
      <div>
        <div class="bti-list-name">${e.name}</div>
        <div class="bti-list-sub">${e.type}${dead?' · Побеждён':''}</div>
      </div>`;
    item.onclick = ()=>{ _btiEnemyIdx=i; renderBtiEnemyList(); renderBtiEnemyDetail(); };
    list.appendChild(item);
  });
  renderBtiEnemyDetail();
}

function renderBtiEnemyDetail(){
  if(!battleState) return;
  const e = battleState.enemies[_btiEnemyIdx];
  const detail = document.getElementById('bti-enemy-detail');
  if(!e){ detail.innerHTML='<div class="bti-placeholder">Выбери противника</div>'; return; }
  const col = e.color||'#cc4444';
  const hpPct = Math.min(100, e.hp/e.maxHp*100).toFixed(1);
  const tPct  = e.maxToughness>0 ? Math.min(100, e.toughness/e.maxToughness*100).toFixed(1) : 0;

  detail.innerHTML=`
    <div class="bti-dh">
      <div class="bti-dh-avatar" style="color:${col};border-color:${col};background:${col}18">${e.name[0]}</div>
      <div>
        <div class="bti-dh-name">${e.name}</div>
        <div class="bti-dh-badges">
          <span class="bti-badge" style="color:${col};border-color:${col};background:${col}15">${e.type}</span>
          <span class="bti-badge" style="color:var(--text-muted);border-color:var(--border-subtle)">Lv.${e.level||1}</span>
          ${e.broken?'<span class="bti-badge" style="color:#ff8844;border-color:#ff8844">BREAK</span>':''}
          ${!e.isAlive?'<span class="bti-badge" style="color:#e05555;border-color:#e05555">Побеждён</span>':''}
        </div>
      </div>
    </div>
    <div class="bti-subtabs">
      <button class="bti-subtab${_btiEnemySubtab==='stats'?' active':''}" onclick="setBtiEnemySubtab('stats')">Характеристики</button>
      <button class="bti-subtab${_btiEnemySubtab==='skills'?' active':''}" onclick="setBtiEnemySubtab('skills')">Навыки</button>
    </div>
    <div id="bti-enemy-subtab-body"></div>`;
  renderBtiEnemySubtab(e, col);
}

function setBtiEnemySubtab(tab){
  _btiEnemySubtab = tab;
  const e = battleState && battleState.enemies[_btiEnemyIdx];
  if(!e) return;
  document.querySelectorAll('#bti-enemy-detail .bti-subtab').forEach(b=>b.classList.toggle('active',b.textContent.includes(tab==='stats'?'Харак':'Навык')));
  renderBtiEnemySubtab(e, e.color||'#cc4444');
}

function renderBtiEnemySubtab(e, col){
  const body = document.getElementById('bti-enemy-subtab-body');
  if(!body) return;
  if(_btiEnemySubtab==='stats'){
    const hpPct = Math.min(100, e.hp/e.maxHp*100).toFixed(1);
    const tPct  = e.maxToughness>0 ? Math.min(100,e.toughness/e.maxToughness*100).toFixed(1) : 0;
    const maxBars = {hp:6000,atk:300,def:200,spd:150};
    const weakHTML = (e.weaknesses||[]).map(w=>{
      const wc=ELEM_COLORS[w]||'#888';
      return `<span class="bti-badge" style="color:${wc};border-color:${wc};background:${wc}15">${ELEM_ICONS[w]||'?'} ${w}</span>`;
    }).join('');
    body.innerHTML=`
      <div class="bti-hpbar-wrap">
        <div class="bti-hpbar-label"><span>HP</span><span>${e.hp.toLocaleString()} / ${e.maxHp.toLocaleString()}</span></div>
        <div class="bti-hpbar-outer"><div class="bti-hpbar-fill" style="width:${hpPct}%;background:${col}"></div></div>
        ${e.maxToughness>0?`<div style="margin-top:4px">
          <div class="bti-hpbar-label"><span>Стойкость</span><span>${e.broken?'BREAK':Math.round(e.toughness)+'/'+e.maxToughness}</span></div>
          <div class="bti-hpbar-outer"><div class="bti-hpbar-fill" style="width:${e.broken?0:tPct}%;background:#ffcc44;opacity:${e.broken?0.3:1}"></div></div>
        </div>`:''}
      </div>
      <div class="bti-section">Характеристики</div>
      <div class="bti-stats-grid">
        ${[['HP',e.maxHp,maxBars.hp],['ATK',e.atk,maxBars.atk],['DEF',e.def,maxBars.def],['SPD',e.spd,maxBars.spd]].map(([l,v,mx])=>`
          <div class="bti-stat-row">
            <span class="bti-stat-label">${l}</span>
            <div class="bti-stat-bar-wrap"><div class="bti-stat-bar-fill" style="width:${Math.min(100,v/mx*100).toFixed(1)}%;background:${col}"></div></div>
            <span class="bti-stat-val">${v}</span>
          </div>`).join('')}
      </div>
      ${weakHTML?`<div class="bti-section">Слабости</div><div class="bti-effects">${weakHTML}</div>`:''}
      ${(e.effects||[]).length?`<div class="bti-section">Активные эффекты</div><div class="bti-effects">${_buildEffectPills(e.effects)}</div>`:''}`;
  } else {
    // Enemy skills description
    const skillsDesc = _getEnemySkillsDesc(e);
    body.innerHTML=`<div class="bti-skill-list">${skillsDesc}</div>`;
  }
}

function _getEnemySkillsDesc(e){
  const col = e.color||'#cc4444';
  const base = [
    {icon:'⚔', name:'Атака', desc:`Наносит урон одному союзнику. Базовый урон: ${e.atk} ATK.`}
  ];
  if(e.type==='Elite'){
    if(e.name==='Sentinel') base.push(
      {icon:'🌀', name:'Натиск Стражей', desc:'Каждые 3 хода — AoE удар 70% ATK по всем союзникам.'}
    );
    if(e.name==='Voidlord') base.push(
      {icon:'🌑', name:'Пустота', desc:'Каждые 3 хода — накладывает Пустота на союзника с наибольшим HP: −20% ATK, +15% получаемого урона. Усиленный удар 120% ATK.'}
    );
  }
  return base.map(s=>`
    <div class="bti-skill-row">
      <div class="bti-skill-icon" style="color:${col};border-color:${col};background:${col}15">${s.icon}</div>
      <div>
        <div class="bti-skill-name">${s.name}</div>
        <div class="bti-skill-desc">${s.desc}</div>
      </div>
    </div>`).join('');
}

function _buildEffectPills(effects){
  return effects.map(e=>{
    const d = getEffectDisplay(e);
    const dur = (e.is_infinite||e.duration===-1)?'∞':(e.duration||'?');
    return `<div class="bti-effect-pill" style="background:${d.color}18;border-color:${d.color}66">
      <span class="bti-effect-pill-icon">${d.icon}</span>
      <span class="bti-effect-pill-name">${e.name}</span>
      <span class="bti-effect-pill-dur">${dur}</span>
    </div>`;
  }).join('');
}

function _highlightNums(text, col){
  return (text||'').replace(/\[([^\]]+)\]/g,`<span class="num" style="color:${col};font-family:'Cinzel',serif;font-weight:700">$1</span>`);
}

// ── Long press on ally/enemy to open info ──
function _setupBattleLongPress(){
  let pressTimer = null;
  const LONG_MS = 500;

  function onDown(ev, tab, idx){
    pressTimer = setTimeout(()=>{
      pressTimer = null;
      openBattleInfo(tab, idx);
    }, LONG_MS);
  }
  function onUp(){ if(pressTimer){ clearTimeout(pressTimer); pressTimer=null; } }

  // Ally cards
  document.addEventListener('pointerdown', ev=>{
    const card = ev.target.closest('[id^="btl-ally-card-"]');
    if(!card) return;
    const idx = parseInt(card.id.replace('btl-ally-card-',''));
    onDown(ev,'allies',idx);
  });
  // Enemy elements
  document.addEventListener('pointerdown', ev=>{
    const enemy = ev.target.closest('[id^="btl-enemy-"]');
    if(!enemy) return;
    const id = parseInt(enemy.id.replace('btl-enemy-',''));
    if(!battleState) return;
    const idx = battleState.enemies.findIndex(e=>e.id===id);
    if(idx>=0) onDown(ev,'enemies',idx);
  });
  document.addEventListener('pointerup', onUp);
  document.addEventListener('pointercancel', onUp);
}

function toggleBattleSpeed(){
  battleSpeed = battleSpeed===1 ? 2 : 1;
  const btn=document.getElementById('btl-speed-btn');
  if(btn){ btn.textContent='x'+battleSpeed; btn.classList.toggle('speed-on',battleSpeed>1); }
}

function toggleBattlePause(){
  battlePaused=!battlePaused;
  const btn=document.getElementById('btl-pause-btn');
  if(btn) btn.textContent=battlePaused?'▶':'⏸';
  const overlay=document.getElementById('btl-pause-overlay');
  if(overlay) overlay.style.display=battlePaused?'flex':'none';
  // Локализовать текст паузы
  const pt=document.getElementById('pause-title-txt'); if(pt) pt.textContent=t('btlPause');
  const pr=document.getElementById('pause-resume-txt'); if(pr) pr.textContent=t('btlResume');
  const pe=document.getElementById('pause-exit-txt'); if(pe) pe.textContent=t('btlExitBattle');
  if(!battlePaused && battleState && !battleState.currentUnit) scheduleNextTurn();
}

function exitBattle(){
  cleanupBattle();
  resetBattleStats();
  navigate('main');
}

// Animate vfx canvas (target highlight pulse + active char glow only)
// ═══════════════════════════════════════════════════════════
