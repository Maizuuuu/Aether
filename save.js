// ═══════════════════════════════════════════════════════════
// SAVE SYSTEM — localStorage автосохранение
// ═══════════════════════════════════════════════════════════

const SAVE_KEY     = 'aether_echoes_save';
const SAVE_VERSION = 1;

// ── Сохранение ──────────────────────────────────────────────
function saveGame(){
  try {
    // Персонажи: сохраняем только изменяемые поля
    const chars = {};
    CHARACTERS.forEach(c => {
      chars[c.name] = { level: c.level, hp: c.hp, atk: c.atk, def: c.def };
    });

    // Команда: массив имён (null = пустой слот)
    const teamNames = team.map(c => c ? c.name : null);

    // Настройки: тема, язык, масштаб, акцент
    const activeAccent = document.querySelector('#accent-swatches .swatch.active');
    const settings = {
      theme:    state.theme,
      lang:     currentLang,
      scale:    parseInt(document.getElementById('slider-scale')?.value || 100),
      accentDark:  activeAccent?.dataset.dark  || null,
      accentLight: activeAccent?.dataset.light || null,
    };

    const data = {
      version:    SAVE_VERSION,
      savedAt:    Date.now(),
      characters: chars,
      skillLevels: { ...skillLevels },
      team:       teamNames,
      weapons:    { ...equippedWeapons },
      settings,
    };

    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch(e) {
    console.warn('[Save] Ошибка записи:', e);
  }
}

// ── Загрузка ─────────────────────────────────────────────────
function loadGame(){
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw){
      // Нет сохранения — дефолтная команда первые 4 персонажа
      for(let i=0;i<4;i++) team[i] = CHARACTERS[i]||null;
      return false;
    }
    const data = JSON.parse(raw);
    if(!data || data.version !== SAVE_VERSION){
      for(let i=0;i<4;i++) team[i] = CHARACTERS[i]||null;
      return false;
    }

    // Персонажи
    if(data.characters){
      CHARACTERS.forEach(c => {
        const saved = data.characters[c.name];
        if(!saved) return;
        c.level = saved.level ?? c.level;
        c.hp    = saved.hp   ?? c.hp;
        c.atk   = saved.atk  ?? c.atk;
        c.def   = saved.def  ?? c.def;
        // maxHp синхронизируем с hp
        c.maxHp = c.hp;
      });
    }

    // Уровни навыков
    if(data.skillLevels){
      Object.assign(skillLevels, data.skillLevels);
    }

    // Команда
    if(Array.isArray(data.team)){
      data.team.forEach((name, i) => {
        if(i >= 4) return;
        team[i] = name ? (CHARACTERS.find(c => c.name === name) || null) : null;
      });
    }

    // Оружия
    if(data.weapons){
      Object.assign(equippedWeapons, data.weapons);
    }

    // Настройки
    if(data.settings){
      const s = data.settings;

      // Тема
      if(s.theme) setTheme(s.theme);

      // Язык
      if(s.lang && i18n[s.lang]){
        currentLang = s.lang;
        const langSel = document.getElementById('lang-select');
        if(langSel) langSel.value = s.lang;
        applyTranslations();
      }

      // Масштаб
      if(s.scale){
        const sl = document.getElementById('slider-scale');
        if(sl){ sl.value = s.scale; updateScale(s.scale); }
      }

      // Акцент-цвет
      if(s.accentDark){
        const swatch = document.querySelector(
          `#accent-swatches .swatch[data-dark="${s.accentDark}"]`
        );
        if(swatch) setAccent(swatch, false);
      }
    }

    return true;
  } catch(e) {
    console.warn('[Save] Ошибка загрузки:', e);
    return false;
  }
}

// ── Сброс ────────────────────────────────────────────────────
function resetSave(){
  localStorage.removeItem(SAVE_KEY);
  showNotif('Прогресс сброшен — перезагрузите страницу');
  // Кнопку можно сделать перезагрузкой
  setTimeout(() => location.reload(), 1200);
}

// ── Автосохранение: хук ──────────────────────────────────────
// Вызывается из ui.js после каждого изменяющего действия.
// Дебаунс 300мс чтобы не писать при каждом движении слайдера.
let _saveTimer = null;
function scheduleSave(){
  clearTimeout(_saveTimer);
  _saveTimer = setTimeout(saveGame, 300);
}

// ── Инфо о сохранении ────────────────────────────────────────
function getSaveInfo(){
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return null;
    const data = JSON.parse(raw);
    return {
      savedAt: data.savedAt ? new Date(data.savedAt) : null,
      version: data.version,
    };
  } catch(e){ return null; }
}

function renderSaveInfo(){
  const el = document.getElementById('save-info-label');
  if(!el) return;
  const info = getSaveInfo();
  if(!info){
    el.textContent = 'Нет сохранений';
    return;
  }
  const d = info.savedAt;
  const fmt = d
    ? `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}`
    : '—';
  el.textContent = `Последнее сохранение: ${fmt}`;
}

function confirmResetSave(){
  // Показываем встроенный диалог подтверждения
  let el = document.getElementById('save-reset-confirm');
  if(el){ el.remove(); return; }
  el = document.createElement('div');
  el.id = 'save-reset-confirm';
  el.style.cssText = `position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(.92);
    z-index:9999;min-width:280px;padding:24px 28px;border-radius:12px;
    backdrop-filter:blur(16px);background:rgba(20,10,30,.94);
    border:1.5px solid #e0555566;box-shadow:0 16px 60px rgba(0,0,0,.7);
    font-family:'Cinzel',serif;text-align:center;
    transition:opacity .2s,transform .2s;opacity:0;`;
  el.innerHTML = `
    <div style="font-size:22px;color:#e05555;margin-bottom:10px">⚠</div>
    <div style="font-size:12px;color:rgba(240,235,220,.9);letter-spacing:.06em;line-height:1.7;margin-bottom:16px">
      Сбросить весь прогресс?<br>
      <span style="color:rgba(180,170,200,.6);font-size:10px">Уровни персонажей, навыки и состав команды будут потеряны.</span>
    </div>
    <div style="display:flex;gap:10px;justify-content:center">
      <button id="save-reset-yes" style="padding:8px 22px;font-family:'Cinzel',serif;font-size:10px;
        letter-spacing:.12em;border-radius:7px;border:1.5px solid #e05555;
        background:#e0555522;color:#e05555;cursor:pointer">Сбросить</button>
      <button id="save-reset-no" style="padding:8px 22px;font-family:'Cinzel',serif;font-size:10px;
        letter-spacing:.12em;border-radius:7px;border:1.5px solid rgba(180,170,200,.35);
        background:rgba(180,170,200,.08);color:rgba(200,190,220,.75);cursor:pointer">Отмена</button>
    </div>`;
  document.body.appendChild(el);
  requestAnimationFrame(()=>{ el.style.opacity='1'; el.style.transform='translate(-50%,-50%) scale(1)'; });

  el.querySelector('#save-reset-yes').addEventListener('click', ()=>{ el.remove(); resetSave(); });
  el.querySelector('#save-reset-no').addEventListener('click',  ()=>{ el.remove(); });
}

// ── Инициализация вызывается из main.js после загрузки всех скриптов ────────
// loadGame() и renderSaveInfo() вызываются напрямую из main.js window.load
