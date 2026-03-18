// ═══════════════════════ STARTUP ═══════════════════════
window.addEventListener('load',()=>{
  // Загружаем сохранение первым — до applyTranslations и любых рендеров
  const saveLoaded = loadGame();
  renderSaveInfo();

  applyTranslations();
  if(saveLoaded) showNotif('Прогресс загружен');
  _setupBattleLongPress();
  // Close battle info on overlay click
  const btiOverlay = document.getElementById('modal-btl-info');
  if(btiOverlay) btiOverlay.addEventListener('click', e=>{ if(e.target===btiOverlay) closeBattleInfo(); });
  document.querySelectorAll('#main-menu-list .menu-btn').forEach((btn,i)=>{
    btn.style.opacity='0'; btn.style.transform='translateX(-18px)';
    btn.style.transition=`opacity .5s ease ${.15+i*.08}s,transform .5s cubic-bezier(.4,0,.2,1) ${.15+i*.08}s`;
    setTimeout(()=>{btn.style.opacity='1';btn.style.transform='';},50);
  });
  const logo=document.querySelector('.main-logo');
  logo.style.opacity='0'; logo.style.transform='translateY(-12px)';
  logo.style.transition='opacity .7s ease,transform .7s ease';
  setTimeout(()=>{logo.style.opacity='1';logo.style.transform='';},20);
});
