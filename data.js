// ═══════════════════════ STATE ═══════════════════════
const state = { theme:'dark', bgAnim:true, cursorGlow:true };
const keybinds = { settings:'P', terminal:'O' };

// ═══════════════════════ I18N ═══════════════════════
const i18n = {
  en:{
    battle:'Start Battle',simulated:'Simulated Universe',hall:'Forgotten Hall',
    browser:'Character Browser',team:'Team Setup',
    hintBattle:'Quick combat encounter',hintSimulated:'Roguelite endless mode',
    hintHall:'Challenge mode — wave survival',hintBrowser:'Inspect characters & artifacts',hintTeam:'Configure your party of four',
    subtitle:'Chronicles of the Fractured Sky',copyright:'© 2025 Aether Echoes Project',
    settingsBtn:'Settings',exitBtn:'Exit',terminalBtn:'Terminal',backMenu:'← Return to Menu',
    settingsTitle:'Settings',exitTitle:'Exit Game',exitQuestion:'Are you sure you want to exit?',exitWarning:'Unsaved progress will be lost.',
    cancel:'Cancel',exitConfirm:'Exit Game',
    tabGeneral:'General',tabDisplay:'Display',tabGraphics:'Graphics',tabAudio:'Audio',
    tabLanguage:'Language',tabControls:'Controls',tabTerminal:'Terminal',tabAccessibility:'Accessibility',
    sgAppearance:'Appearance',colorTheme:'Color Theme',colorThemeDesc:'Switch between dark and light themes',
    themeDark:'Dark',themeLight:'Light',accentColor:'Accent Color',accentColorDesc:'Primary highlight color',
    sgScale:'Interface Scale',uiScale:'UI Scale',uiScaleDesc:'Adjust overall interface size',
    sgBehavior:'Behavior',confirmExit:'Confirm before Exit',confirmExitDesc:'Show dialog when closing',
    cursorGlow:'Cursor Glow',cursorGlowDesc:'Ambient glow following the cursor',
    sgWindow:'Window',fullscreen:'Fullscreen',fullscreenDesc:'Toggle browser fullscreen',resolution:'Resolution',resolutionDesc:'Render resolution',
    sgHud:'HUD',showFps:'Show FPS Counter',damageNumbers:'Damage Numbers',battleLog:'Battle Log',turnOrder:'Turn Order Preview',
    sgPreset:'Quality Preset',preset:'Preset',presetLow:'Low',presetMedium:'Medium',presetHigh:'High',presetUltra:'Ultra',
    sgEffects:'Effects',particles:'Particle Effects',screenShake:'Screen Shake',motionBlur:'Motion Blur',bloom:'Bloom / Glow',bgAnim:'Background Animation',grain:'Film Grain',
    sgVolume:'Volume',masterVol:'Master Volume',musicVol:'Music',sfxVol:'Sound Effects',uiVol:'UI Sounds',voiceVol:'Voice Acting',sgAudioOpts:'Options',muteUnfocused:'Mute When Unfocused',
    sgLang:'Language',language:'Language',languageDesc:'Game interface language',sgTextOpts:'Text Options',fontSize:'Font Size',fontSmall:'Small',fontMedium:'Medium',fontLarge:'Large',voiceLang:'Voice Language',
    sgMenuKeys:'Menu Keybinds',kbSettings:'Open Settings',kbSettingsDesc:'Toggle the settings panel',kbTerminal:'Open Terminal',kbTerminalDesc:'Toggle the Aether Terminal',kbCloseModal:'Close / Cancel',kbCloseModalDesc:'Close modals',
    sgBattleKeys:'Battle Keybinds',kbBasicAtk:'Basic Attack',kbSkill:'Skill',kbUlt:'Ultimate (slot 1–4)',kbPause:'Pause',
    sgTermAccess:'Terminal Access',openTerminal:'Open Terminal',openTerminalDesc:'Launch the command interface',launch:'Launch',termFooter:'Show in Main Menu',termFooterDesc:'Quick-access in footer',
    sgTermAppear:'Terminal Appearance',termFontSize:'Font Size',termTimestamp:'Timestamp Lines',
    sgVisual:'Visual',reduceMotion:'Reduce Motion',reduceMotionDesc:'Minimize animations',highContrast:'High Contrast',colorblind:'Colorblind Mode',
    sgControlsA11y:'Controls',kbNav:'Keyboard Navigation',holdConfirm:'Hold to Confirm Attacks',
    tabCharacter:'Character',tabUpgrade:'Upgrade',tabSkills:'Skills',tabWeapon:'Weapon',tabGear:'Gear',
    selectChar:'Select a Character',selectCharSub:'Choose from the bar above',
    comingSoon:'Coming Soon',comingSoonSub:'This section is under development',
    allStats:'All Statistics',moreStats:'All stats  →',
    notifTheme:'Theme applied',notifLang:'Language changed',notifAccent:'Accent color updated',notifScale:'UI scale updated',notifPreset:'Quality preset applied',
    btlSp:'SP',btlWave:'WAVE',btlBasic:'Attack',btlSkill:'Skill',btlUlt:'Ultimate',
    btlPause:'PAUSE',btlResume:'Resume',btlExitBattle:'Exit Battle',
    btlBreak:'BREAK',btlLv:'Lv.',btlVictory:'VICTORY',btlDefeat:'DEFEAT',
    charKaiden:'Kaiden',charLyra:'Lyra',charZephyr:'Zephyr',charAriana:'Ariana',
    charGideon:'Gideon',charVolt:'Volt',charRaiden:'Raiden',charKael:'Kael',
    charMalice:'Malice',charSeraphina:'Seraphina',charEmber:'Ember',charFrostbite:'Frostbite',charElias:'Elias',
    elemFire:'Fire',elemIce:'Ice',elemLightning:'Lightning',elemWind:'Wind',
    elemQuantum:'Quantum',elemImaginary:'Imaginary',elemPhysical:'Physical',
    pathHunt:'Hunt',pathDestruction:'Destruction',pathErudition:'Erudition',
    pathHarmony:'Harmony',pathNihility:'Nihility',pathPreservation:'Preservation',pathAbundance:'Abundance',
    btlEnhanced:'Enhanced',btlConfirm:'CONFIRM',btlCancel:'CANCEL',
  },
  ru:{
    battle:'Начать Бой',simulated:'Симулированная Вселенная',hall:'Забытый Зал',
    browser:'Браузер Персонажей',team:'Состав Команды',
    hintBattle:'Быстрый боевой бой',hintSimulated:'Бесконечный режим',hintHall:'Выживание в волнах',hintBrowser:'Персонажи и артефакты',hintTeam:'Настройте отряд',
    subtitle:'Хроники Расколотого Неба',copyright:'© 2025 Aether Echoes Project',
    settingsBtn:'Настройки',exitBtn:'Выход',terminalBtn:'Терминал',backMenu:'← Назад в меню',
    settingsTitle:'Настройки',exitTitle:'Выход из игры',exitQuestion:'Выйти из игры?',exitWarning:'Несохранённый прогресс будет потерян.',
    cancel:'Отмена',exitConfirm:'Выйти',
    tabGeneral:'Основные',tabDisplay:'Экран',tabGraphics:'Графика',tabAudio:'Звук',
    tabLanguage:'Язык',tabControls:'Управление',tabTerminal:'Терминал',tabAccessibility:'Доступность',
    sgAppearance:'Внешний вид',colorTheme:'Тема оформления',colorThemeDesc:'Тёмная или светлая тема',
    themeDark:'Тёмная',themeLight:'Светлая',accentColor:'Акцентный цвет',accentColorDesc:'Основной цвет выделения',
    sgScale:'Масштаб интерфейса',uiScale:'Масштаб',uiScaleDesc:'Размер элементов интерфейса',
    sgBehavior:'Поведение',confirmExit:'Подтверждение выхода',confirmExitDesc:'Показывать диалог при закрытии',
    cursorGlow:'Свечение курсора',cursorGlowDesc:'Подсветка следует за курсором',
    sgWindow:'Окно',fullscreen:'Полный экран',fullscreenDesc:'Переключить полноэкранный режим',resolution:'Разрешение',resolutionDesc:'Разрешение отрисовки',
    sgHud:'Интерфейс',showFps:'Счётчик FPS',damageNumbers:'Числа урона',battleLog:'Журнал боя',turnOrder:'Порядок ходов',
    sgPreset:'Пресет качества',preset:'Пресет',presetLow:'Низкое',presetMedium:'Среднее',presetHigh:'Высокое',presetUltra:'Ультра',
    sgEffects:'Эффекты',particles:'Частицы',screenShake:'Тряска камеры',motionBlur:'Размытие движения',bloom:'Свечение / Блум',bgAnim:'Анимация фона',grain:'Зернистость плёнки',
    sgVolume:'Громкость',masterVol:'Общая',musicVol:'Музыка',sfxVol:'Звуковые эффекты',uiVol:'Звуки интерфейса',voiceVol:'Озвучка',sgAudioOpts:'Параметры',muteUnfocused:'Без звука в фоне',
    sgLang:'Язык',language:'Язык',languageDesc:'Язык интерфейса игры',sgTextOpts:'Параметры текста',fontSize:'Размер шрифта',fontSmall:'Маленький',fontMedium:'Средний',fontLarge:'Большой',voiceLang:'Язык озвучки',
    sgMenuKeys:'Клавиши меню',kbSettings:'Открыть настройки',kbSettingsDesc:'Переключить панель настроек',kbTerminal:'Открыть терминал',kbTerminalDesc:'Переключить терминал',kbCloseModal:'Закрыть',kbCloseModalDesc:'Закрыть окна',
    sgBattleKeys:'Клавиши боя',kbBasicAtk:'Обычная атака',kbSkill:'Навык',kbUlt:'Ультимейт (слот 1–4)',kbPause:'Пауза',
    sgTermAccess:'Доступ к терминалу',openTerminal:'Открыть терминал',openTerminalDesc:'Запустить командный интерфейс',launch:'Запустить',termFooter:'В главном меню',termFooterDesc:'Кнопка быстрого доступа',
    sgTermAppear:'Внешний вид терминала',termFontSize:'Размер шрифта',termTimestamp:'Метки времени',
    sgVisual:'Визуал',reduceMotion:'Уменьшить анимации',reduceMotionDesc:'Минимизировать эффекты',highContrast:'Высокий контраст',colorblind:'Дальтонизм',
    sgControlsA11y:'Управление',kbNav:'Клавишная навигация',holdConfirm:'Удержание для атаки',
    tabCharacter:'Персонаж',tabUpgrade:'Улучшение',tabSkills:'Навыки',tabWeapon:'Оружие',tabGear:'Снаряжение',
    selectChar:'Выберите персонажа',selectCharSub:'Выберите из ленты выше',
    comingSoon:'Скоро',comingSoonSub:'Этот раздел в разработке',
    allStats:'Все характеристики',moreStats:'Все статы →',

    accentColorDesc:'Основной цвет выделения',uiScaleDesc:'Размер элементов интерфейса',confirmExitDesc:'Показывать диалог при закрытии',cursorGlowDesc:'Подсветка следует за курсором',fullscreenDesc:'Переключить полноэкранный режим',resolutionDesc:'Разрешение отрисовки',colorThemeDesc:'Тёмная или светлая тема',reduceMotionDesc:'Минимизировать эффекты',languageDesc:'Язык интерфейса игры',kbSettingsDesc:'Переключить панель настроек',kbTerminalDesc:'Переключить терминал',kbCloseModalDesc:'Закрыть модальные окна',openTerminalDesc:'Запустить командный интерфейс',termFooterDesc:'Кнопка быстрого доступа',
    notifTheme:'Тема применена',notifLang:'Язык изменён',notifAccent:'Цвет акцента обновлён',notifScale:'Масштаб обновлён',notifPreset:'Пресет применён',
    btlSp:'ОД',btlWave:'ВОЛНА',btlBasic:'Атака',btlSkill:'Навык',btlUlt:'Ультимейт',
    btlPause:'ПАУЗА',btlResume:'Продолжить',btlExitBattle:'Выйти из боя',
    btlBreak:'СЛОМ',btlLv:'Ур.',btlVictory:'ПОБЕДА',btlDefeat:'ПОРАЖЕНИЕ',
    charKaiden:'Кайден',charLyra:'Лира',charZephyr:'Зефир',charAriana:'Ариана',
    charGideon:'Гидеон',charVolt:'Вольт',charRaiden:'Райден',charKael:'Каэль',
    charMalice:'Мэлис',charSeraphina:'Серафина',charEmber:'Эмбер',charFrostbite:'Фростбайт',charElias:'Элиас',
    elemFire:'Огонь',elemIce:'Лёд',elemLightning:'Молния',elemWind:'Ветер',
    elemQuantum:'Квантум',elemImaginary:'Мнимое',elemPhysical:'Физика',
    pathHunt:'Охота',pathDestruction:'Разрушение',pathErudition:'Знание',
    pathHarmony:'Гармония',pathNihility:'Ничто',pathPreservation:'Сохранение',pathAbundance:'Изобилие',
    btlEnhanced:'Усил.атака',btlConfirm:'ПОДТВ.',btlCancel:'ОТМЕНА',
  }
};


// ── Chinese (Simplified) ──
i18n.zh = {...i18n.en,
  battle:'开始战斗',simulated:'模拟宇宙',hall:'遗忘之廊',browser:'角色库',team:'队伍配置',
  hintBattle:'快速战斗遭遇',hintSimulated:'无尽肉鸽模式',hintHall:'波次生存挑战',hintBrowser:'查看角色与圣遗物',hintTeam:'配置你的四人队伍',
  subtitle:'碎裂苍穹编年史',copyright:'© 2025 Aether Echoes 项目',
  settingsBtn:'设置',exitBtn:'退出',terminalBtn:'终端',backMenu:'← 返回菜单',
  settingsTitle:'设置',exitTitle:'退出游戏',exitQuestion:'确定要退出吗？',exitWarning:'未保存的进度将丢失。',
  cancel:'取消',exitConfirm:'退出游戏',
  tabGeneral:'常规',tabDisplay:'显示',tabGraphics:'画质',tabAudio:'音频',
  tabLanguage:'语言',tabControls:'按键',tabTerminal:'终端',tabAccessibility:'辅助功能',
  sgAppearance:'外观',colorTheme:'颜色主题',colorThemeDesc:'切换深色与浅色主题',
  themeDark:'深色',themeLight:'浅色',accentColor:'强调色',accentColorDesc:'主要高亮颜色',
  sgScale:'界面缩放',uiScale:'界面缩放',uiScaleDesc:'调整整体界面大小',
  sgBehavior:'行为',confirmExit:'退出前确认',confirmExitDesc:'关闭时显示对话框',
  cursorGlow:'鼠标光晕',cursorGlowDesc:'跟随鼠标的环境光晕',
  sgWindow:'窗口',fullscreen:'全屏',fullscreenDesc:'切换浏览器全屏',resolution:'分辨率',resolutionDesc:'渲染分辨率',
  sgHud:'界面',showFps:'显示FPS',damageNumbers:'伤害数字',battleLog:'战斗日志',turnOrder:'行动顺序预览',
  sgPreset:'画质预设',preset:'预设',presetLow:'低',presetMedium:'中',presetHigh:'高',presetUltra:'极高',
  sgEffects:'特效',particles:'粒子特效',screenShake:'屏幕震动',motionBlur:'动态模糊',bloom:'泛光/辉光',bgAnim:'背景动画',grain:'胶片颗粒',
  sgVolume:'音量',masterVol:'总音量',musicVol:'音乐',sfxVol:'音效',uiVol:'界面音效',voiceVol:'语音',sgAudioOpts:'选项',muteUnfocused:'失焦静音',
  sgLang:'语言',language:'语言',languageDesc:'游戏界面语言',sgTextOpts:'文字选项',fontSize:'字体大小',fontSmall:'小',fontMedium:'中',fontLarge:'大',voiceLang:'语音语言',
  sgMenuKeys:'菜单按键',kbSettings:'打开设置',kbSettingsDesc:'切换设置面板',kbTerminal:'打开终端',kbTerminalDesc:'切换Aether终端',kbCloseModal:'关闭/取消',kbCloseModalDesc:'关闭模态框',
  sgBattleKeys:'战斗按键',kbBasicAtk:'普通攻击',kbSkill:'战技',kbUlt:'终结技(槽位1-4)',kbPause:'暂停',
  sgTermAccess:'终端访问',openTerminal:'打开终端',openTerminalDesc:'启动命令界面',launch:'启动',termFooter:'显示在主菜单',termFooterDesc:'页脚快捷访问',
  sgTermAppear:'终端外观',termFontSize:'字体大小',termTimestamp:'时间戳行',
  sgVisual:'视觉',reduceMotion:'减少动画',reduceMotionDesc:'最小化动画效果',highContrast:'高对比度',colorblind:'色盲模式',
  sgControlsA11y:'控制',kbNav:'键盘导航',holdConfirm:'长按确认攻击',
  tabCharacter:'角色',tabUpgrade:'强化',tabSkills:'技能',tabWeapon:'武器',tabGear:'装备',
  selectChar:'选择角色',selectCharSub:'从上方栏中选择',
  comingSoon:'敬请期待',comingSoonSub:'此功能正在开发中',
  allStats:'所有属性',moreStats:'所有属性 →',
  notifTheme:'主题已应用',notifLang:'语言已更改',notifAccent:'强调色已更新',notifScale:'界面缩放已更新',notifPreset:'画质预设已应用',
  accentColorDesc:'主要高亮颜色',
  uiScaleDesc:'调整整体界面大小',
  confirmExitDesc:'关闭时显示对话框',
  cursorGlowDesc:'跟随鼠标的环境光晕',
  fullscreenDesc:'切换浏览器全屏',
  resolutionDesc:'渲染分辨率',
  reduceMotionDesc:'最小化动画效果',
  kbSettingsDesc:'切换设置面板',
  kbTerminalDesc:'切换Aether终端',
  kbCloseModalDesc:'关闭模态框',
  openTerminalDesc:'启动命令界面',
  termFooterDesc:'页脚快捷访问',
  languageDesc:'游戏界面语言',
  colorThemeDesc:'切换深色与浅色主题',
  sgControlsA11y:'控制',
  kbNav:'键盘导航',
  holdConfirm:'长按确认攻击',
  sgVisual:'视觉',
  highContrast:'高对比度',
  colorblind:'色盲模式',
};

// ── Japanese ──
i18n.ja = {...i18n.en,
  battle:'バトル開始',simulated:'模擬宇宙',hall:'忘却の回廊',browser:'キャラクター一覧',team:'チーム編成',
  hintBattle:'クイック戦闘',hintSimulated:'無限ローグライトモード',hintHall:'ウェーブサバイバル',hintBrowser:'キャラクターと聖遺物',hintTeam:'4人パーティを設定',
  subtitle:'裂かれた空の年代記',copyright:'© 2025 Aether Echoes プロジェクト',
  settingsBtn:'設定',exitBtn:'終了',terminalBtn:'ターミナル',backMenu:'← メニューに戻る',
  settingsTitle:'設定',exitTitle:'ゲーム終了',exitQuestion:'本当に終了しますか？',exitWarning:'保存されていない進行状況は失われます。',
  cancel:'キャンセル',exitConfirm:'終了する',
  tabGeneral:'一般',tabDisplay:'表示',tabGraphics:'グラフィック',tabAudio:'オーディオ',
  tabLanguage:'言語',tabControls:'操作',tabTerminal:'ターミナル',tabAccessibility:'アクセシビリティ',
  sgAppearance:'外観',colorTheme:'カラーテーマ',colorThemeDesc:'ダーク/ライトテーマ切替',
  themeDark:'ダーク',themeLight:'ライト',accentColor:'アクセントカラー',accentColorDesc:'メインハイライトカラー',
  sgScale:'UIスケール',uiScale:'UIスケール',uiScaleDesc:'インターフェースサイズ調整',
  sgBehavior:'動作',confirmExit:'終了前に確認',confirmExitDesc:'閉じる時にダイアログを表示',
  cursorGlow:'カーソルグロー',cursorGlowDesc:'カーソルに追従する光',
  sgWindow:'ウィンドウ',fullscreen:'フルスクリーン',fullscreenDesc:'ブラウザフルスクリーン切替',resolution:'解像度',resolutionDesc:'レンダリング解像度',
  sgHud:'HUD',showFps:'FPSカウンター',damageNumbers:'ダメージ表示',battleLog:'バトルログ',turnOrder:'行動順プレビュー',
  sgPreset:'品質プリセット',preset:'プリセット',presetLow:'低',presetMedium:'中',presetHigh:'高',presetUltra:'最高',
  sgEffects:'エフェクト',particles:'パーティクル',screenShake:'画面振動',motionBlur:'モーションブラー',bloom:'ブルーム/グロー',bgAnim:'背景アニメ',grain:'フィルムグレイン',
  sgVolume:'音量',masterVol:'マスター音量',musicVol:'音楽',sfxVol:'効果音',uiVol:'UI音',voiceVol:'ボイス',sgAudioOpts:'オプション',muteUnfocused:'フォーカス外でミュート',
  sgLang:'言語',language:'言語',languageDesc:'ゲームインターフェース言語',sgTextOpts:'テキスト設定',fontSize:'フォントサイズ',fontSmall:'小',fontMedium:'中',fontLarge:'大',voiceLang:'ボイス言語',
  sgMenuKeys:'メニューキー',kbSettings:'設定を開く',kbSettingsDesc:'設定パネルの切替',kbTerminal:'ターミナルを開く',kbTerminalDesc:'ターミナルの切替',kbCloseModal:'閉じる/キャンセル',kbCloseModalDesc:'ダイアログを閉じる',
  sgBattleKeys:'バトルキー',kbBasicAtk:'通常攻撃',kbSkill:'スキル',kbUlt:'奥義(スロット1-4)',kbPause:'一時停止',
  sgTermAccess:'ターミナルアクセス',openTerminal:'ターミナルを開く',openTerminalDesc:'コマンドインターフェース起動',launch:'起動',termFooter:'メインメニューに表示',termFooterDesc:'フッターのクイックアクセス',
  sgTermAppear:'ターミナル外観',termFontSize:'フォントサイズ',termTimestamp:'タイムスタンプ',
  sgVisual:'ビジュアル',reduceMotion:'モーション軽減',reduceMotionDesc:'アニメーションを最小化',highContrast:'ハイコントラスト',colorblind:'色覚サポート',
  sgControlsA11y:'操作',kbNav:'キーボード操作',holdConfirm:'長押しで攻撃確定',
  tabCharacter:'キャラクター',tabUpgrade:'強化',tabSkills:'スキル',tabWeapon:'武器',tabGear:'装備',
  selectChar:'キャラクターを選択',selectCharSub:'上のバーから選択してください',
  comingSoon:'近日公開',comingSoonSub:'このセクションは開発中です',
  allStats:'全ステータス',moreStats:'全ステータス →',
  notifTheme:'テーマ適用済み',notifLang:'言語変更済み',notifAccent:'アクセントカラー更新済み',notifScale:'UIスケール更新済み',notifPreset:'品質プリセット適用済み',
  accentColorDesc:'メインハイライトカラー',
  uiScaleDesc:'インターフェースサイズ調整',
  confirmExitDesc:'閉じる時にダイアログを表示',
  cursorGlowDesc:'カーソルに追従する光',
  fullscreenDesc:'ブラウザフルスクリーン切替',
  resolutionDesc:'レンダリング解像度',
  reduceMotionDesc:'アニメーションを最小化',
  kbSettingsDesc:'設定パネルの切替',
  kbTerminalDesc:'ターミナルの切替',
  kbCloseModalDesc:'ダイアログを閉じる',
  openTerminalDesc:'コマンドインターフェース起動',
  termFooterDesc:'フッターのクイックアクセス',
  languageDesc:'ゲームインターフェース言語',
  colorThemeDesc:'ダーク/ライトテーマ切替',
  sgControlsA11y:'操作',
  kbNav:'キーボード操作',
  holdConfirm:'長押しで攻撃確定',
  sgVisual:'ビジュアル',
  highContrast:'ハイコントラスト',
  colorblind:'色覚サポート',
};

// ── German ──
i18n.de = {...i18n.en,
  battle:'Kampf starten',simulated:'Simuliertes Universum',hall:'Vergessene Halle',browser:'Charakterbrowser',team:'Team-Aufstellung',
  hintBattle:'Schneller Kampf',hintSimulated:'Endloser Roguelite-Modus',hintHall:'Wellen-Überleben',hintBrowser:'Charaktere & Artefakte',hintTeam:'4er-Gruppe konfigurieren',
  subtitle:'Chroniken des zersplitterten Himmels',copyright:'© 2025 Aether Echoes Projekt',
  settingsBtn:'Einstellungen',exitBtn:'Beenden',terminalBtn:'Terminal',backMenu:'← Zurück zum Menü',
  settingsTitle:'Einstellungen',exitTitle:'Spiel beenden',exitQuestion:'Wirklich beenden?',exitWarning:'Nicht gespeicherter Fortschritt geht verloren.',
  cancel:'Abbrechen',exitConfirm:'Spiel beenden',
  tabGeneral:'Allgemein',tabDisplay:'Anzeige',tabGraphics:'Grafik',tabAudio:'Audio',
  tabLanguage:'Sprache',tabControls:'Steuerung',tabTerminal:'Terminal',tabAccessibility:'Barrierefreiheit',
  sgAppearance:'Erscheinungsbild',colorTheme:'Farbthema',colorThemeDesc:'Zwischen dunkel und hell wechseln',
  themeDark:'Dunkel',themeLight:'Hell',accentColor:'Akzentfarbe',accentColorDesc:'Primäre Hervorhebungsfarbe',
  sgScale:'Schnittstellenskalierung',uiScale:'UI-Skalierung',uiScaleDesc:'Gesamte Schnittstellengröße anpassen',
  sgBehavior:'Verhalten',confirmExit:'Vor Beenden bestätigen',confirmExitDesc:'Dialog beim Schließen anzeigen',
  cursorGlow:'Cursor-Leuchten',cursorGlowDesc:'Ambienter Schimmer am Cursor',
  sgWindow:'Fenster',fullscreen:'Vollbild',fullscreenDesc:'Browser-Vollbild umschalten',resolution:'Auflösung',resolutionDesc:'Renderauflösung',
  sgHud:'HUD',showFps:'FPS-Zähler anzeigen',damageNumbers:'Schadenszahlen',battleLog:'Kampfprotokoll',turnOrder:'Rundenreihenfolge',
  sgPreset:'Qualitätsprofil',preset:'Profil',presetLow:'Niedrig',presetMedium:'Mittel',presetHigh:'Hoch',presetUltra:'Ultra',
  sgEffects:'Effekte',particles:'Partikeleffekte',screenShake:'Bildschirmzittern',motionBlur:'Bewegungsunschärfe',bloom:'Bloom/Glühen',bgAnim:'Hintergrundanimation',grain:'Filmkorn',
  sgVolume:'Lautstärke',masterVol:'Hauptlautstärke',musicVol:'Musik',sfxVol:'Soundeffekte',uiVol:'UI-Töne',voiceVol:'Sprachausgabe',sgAudioOpts:'Optionen',muteUnfocused:'Stumm im Hintergrund',
  sgLang:'Sprache',language:'Sprache',languageDesc:'Spielschnittstellensprache',sgTextOpts:'Textoptionen',fontSize:'Schriftgröße',fontSmall:'Klein',fontMedium:'Mittel',fontLarge:'Groß',voiceLang:'Sprachausgabesprache',
  sgMenuKeys:'Menütasten',kbSettings:'Einstellungen öffnen',kbSettingsDesc:'Einstellungsbereich umschalten',kbTerminal:'Terminal öffnen',kbTerminalDesc:'Aether-Terminal umschalten',kbCloseModal:'Schließen/Abbrechen',kbCloseModalDesc:'Dialoge schließen',
  sgBattleKeys:'Kampftasten',kbBasicAtk:'Grundangriff',kbSkill:'Fähigkeit',kbUlt:'Ultimativ (Slot 1-4)',kbPause:'Pause',
  sgTermAccess:'Terminalzugang',openTerminal:'Terminal öffnen',openTerminalDesc:'Befehlsschnittstelle starten',launch:'Starten',termFooter:'Im Hauptmenü anzeigen',termFooterDesc:'Schnellzugriff in Fußzeile',
  sgTermAppear:'Terminal-Erscheinung',termFontSize:'Schriftgröße',termTimestamp:'Zeitstempelzeilen',
  sgVisual:'Visuell',reduceMotion:'Bewegung reduzieren',reduceMotionDesc:'Animationen minimieren',highContrast:'Hoher Kontrast',colorblind:'Farbenblindmodus',
  sgControlsA11y:'Steuerung',kbNav:'Tastaturnavigation',holdConfirm:'Gedrückt halten zum Bestätigen',
  tabCharacter:'Charakter',tabUpgrade:'Aufwerten',tabSkills:'Fähigkeiten',tabWeapon:'Waffe',tabGear:'Ausrüstung',
  selectChar:'Charakter wählen',selectCharSub:'Aus der Leiste oben wählen',
  comingSoon:'Demnächst',comingSoonSub:'Dieser Bereich ist in Entwicklung',
  allStats:'Alle Statistiken',moreStats:'Alle Stats →',
  notifTheme:'Thema angewendet',notifLang:'Sprache geändert',notifAccent:'Akzentfarbe aktualisiert',notifScale:'UI-Skalierung aktualisiert',notifPreset:'Qualitätsprofil angewendet',
  accentColorDesc:'Primäre Hervorhebungsfarbe',
  uiScaleDesc:'Gesamte Schnittstellengröße anpassen',
  confirmExitDesc:'Dialog beim Schließen anzeigen',
  cursorGlowDesc:'Ambienter Schimmer am Cursor',
  fullscreenDesc:'Browser-Vollbild umschalten',
  resolutionDesc:'Renderauflösung',
  reduceMotionDesc:'Animationen minimieren',
  kbSettingsDesc:'Einstellungsbereich umschalten',
  kbTerminalDesc:'Aether-Terminal umschalten',
  kbCloseModalDesc:'Dialoge schließen',
  openTerminalDesc:'Befehlsschnittstelle starten',
  termFooterDesc:'Schnellzugriff in Fußzeile',
  languageDesc:'Spielschnittstellensprache',
  colorThemeDesc:'Zwischen dunkel und hell wechseln',
  sgControlsA11y:'Steuerung',
  kbNav:'Tastaturnavigation',
  holdConfirm:'Gedrückt halten zum Bestätigen',
  sgVisual:'Visuell',
  highContrast:'Hoher Kontrast',
  colorblind:'Farbenblindmodus',
};

// ── French ──
i18n.fr = {...i18n.en,
  battle:'Lancer le combat',simulated:'Univers simul\u00e9',hall:'Salle oubli\u00e9e',browser:'Galerie de personnages',team:'Composition d\u2019\u00e9quipe',
  hintBattle:'Combat rapide',hintSimulated:'Mode roguelite infini',hintHall:'Survie par vagues',hintBrowser:'Personnages et artefacts',hintTeam:'Configurer votre groupe de 4',
  subtitle:'Chroniques du Ciel Fractur\u00e9',copyright:'\u00a9 2025 Projet Aether Echoes',
  settingsBtn:'Param\u00e8tres',exitBtn:'Quitter',terminalBtn:'Terminal',backMenu:'\u2190 Retour au menu',
  settingsTitle:'Param\u00e8tres',exitTitle:'Quitter le jeu',exitQuestion:'Voulez-vous vraiment quitter ?',exitWarning:'La progression non sauvegard\u00e9e sera perdue.',
  cancel:'Annuler',exitConfirm:'Quitter',
  tabGeneral:'G\u00e9n\u00e9ral',tabDisplay:'Affichage',tabGraphics:'Graphismes',tabAudio:'Audio',
  tabLanguage:'Langue',tabControls:'Contr\u00f4les',tabTerminal:'Terminal',tabAccessibility:'Accessibilit\u00e9',
  sgAppearance:'Apparence',colorTheme:'Th\u00e8me de couleur',colorThemeDesc:'Basculer entre les th\u00e8mes sombre et clair',
  themeDark:'Sombre',themeLight:'Clair',accentColor:'Couleur d\u2019accentuation',accentColorDesc:'Couleur de mise en \u00e9vidence principale',
  sgScale:'\u00c9chelle de l\u2019interface',uiScale:'\u00c9chelle UI',uiScaleDesc:'Ajuster la taille globale de l\u2019interface',
  sgBehavior:'Comportement',confirmExit:'Confirmer avant de quitter',confirmExitDesc:'Afficher un dialogue lors de la fermeture',
  cursorGlow:'Lueur du curseur',cursorGlowDesc:'Halo ambiant suivant le curseur',
  sgWindow:'Fen\u00eatre',fullscreen:'Plein \u00e9cran',fullscreenDesc:'Basculer le plein \u00e9cran du navigateur',resolution:'R\u00e9solution',resolutionDesc:'R\u00e9solution de rendu',
  sgHud:'HUD',showFps:'Compteur FPS',damageNumbers:'Chiffres de d\u00e9g\u00e2ts',battleLog:'Journal de combat',turnOrder:'Aper\u00e7u de l\u2019ordre des tours',
  sgPreset:'Pr\u00e9r\u00e9glage qualit\u00e9',preset:'Pr\u00e9r\u00e9glage',presetLow:'Bas',presetMedium:'Moyen',presetHigh:'\u00c9lev\u00e9',presetUltra:'Ultra',
  sgEffects:'Effets',particles:'Effets de particules',screenShake:'Secousse d\u2019\u00e9cran',motionBlur:'Flou de mouvement',bloom:'Bloom/\u00c9clat',bgAnim:'Animation de fond',grain:'Grain de film',
  sgVolume:'Volume',masterVol:'Volume principal',musicVol:'Musique',sfxVol:'Effets sonores',uiVol:'Sons UI',voiceVol:'Voix',sgAudioOpts:'Options',muteUnfocused:'Muet en arri\u00e8re-plan',
  sgLang:'Langue',language:'Langue',languageDesc:'Langue de l\u2019interface du jeu',sgTextOpts:'Options de texte',fontSize:'Taille de police',fontSmall:'Petit',fontMedium:'Moyen',fontLarge:'Grand',voiceLang:'Langue des voix',
  sgMenuKeys:'Touches menu',kbSettings:'Ouvrir param\u00e8tres',kbSettingsDesc:'Basculer le panneau de param\u00e8tres',kbTerminal:'Ouvrir terminal',kbTerminalDesc:'Basculer le terminal Aether',kbCloseModal:'Fermer/Annuler',kbCloseModalDesc:'Fermer les dialogues',
  sgBattleKeys:'Touches combat',kbBasicAtk:'Attaque de base',kbSkill:'Comp\u00e9tence',kbUlt:'Ultime (slot 1-4)',kbPause:'Pause',
  sgTermAccess:'Acc\u00e8s terminal',openTerminal:'Ouvrir terminal',openTerminalDesc:'Lancer l\u2019interface de commande',launch:'Lancer',termFooter:'Afficher dans le menu principal',termFooterDesc:'Acc\u00e8s rapide dans le pied de page',
  sgTermAppear:'Apparence du terminal',termFontSize:'Taille de police',termTimestamp:'Lignes horodat\u00e9es',
  sgVisual:'Visuel',reduceMotion:'R\u00e9duire les animations',reduceMotionDesc:'Minimiser les effets',highContrast:'Contraste \u00e9lev\u00e9',colorblind:'Mode daltonien',
  sgControlsA11y:'Contr\u00f4les',kbNav:'Navigation clavier',holdConfirm:'Maintenir pour confirmer',
  tabCharacter:'Personnage',tabUpgrade:'Am\u00e9lioration',tabSkills:'Comp\u00e9tences',tabWeapon:'Arme',tabGear:'\u00c9quipement',
  selectChar:'Choisir un personnage',selectCharSub:'Choisir dans la barre ci-dessus',
  comingSoon:'Bient\u00f4t disponible',comingSoonSub:'Cette section est en d\u00e9veloppement',
  allStats:'Toutes les statistiques',moreStats:'Tous les stats \u2192',
  notifTheme:'Th\u00e8me appliqu\u00e9',notifLang:'Langue modifi\u00e9e',notifAccent:'Couleur d\u2019accentuation mise \u00e0 jour',notifScale:'\u00c9chelle UI mise \u00e0 jour',notifPreset:'Pr\u00e9r\u00e9glage qualit\u00e9 appliqu\u00e9',
  sgControlsA11y:'Contrôles',
  kbNav:'Navigation clavier',
  holdConfirm:'Maintenir pour confirmer',
  sgVisual:'Visuel',
  highContrast:'Contraste élevé',
  colorblind:'Mode daltonien',
  languageDesc:'Langue de l’interface du jeu',
  colorThemeDesc:'Basculer entre les thèmes sombre et clair',
};

// ── Korean ──
i18n.ko = {...i18n.en,
  battle:'전투 시작',simulated:'시뮬레이션 우주',hall:'잊혀진 회랑',browser:'캐릭터 브라우저',team:'팀 구성',
  hintBattle:'빠른 전투',hintSimulated:'무한 로그라이트 모드',hintHall:'웨이브 생존 도전',hintBrowser:'캐릭터와 유물 확인',hintTeam:'4인 파티 설정',
  subtitle:'균열된 하늘의 연대기',copyright:'© 2025 Aether Echoes 프로젝트',
  settingsBtn:'설정',exitBtn:'나가기',terminalBtn:'터미널',backMenu:'← 메뉴로 돌아가기',
  settingsTitle:'설정',exitTitle:'게임 나가기',exitQuestion:'정말 나가시겠습니까?',exitWarning:'저장되지 않은 진행 상황이 사라집니다.',
  cancel:'취소',exitConfirm:'나가기',
  tabGeneral:'일반',tabDisplay:'디스플레이',tabGraphics:'그래픽',tabAudio:'오디오',
  tabLanguage:'언어',tabControls:'조작',tabTerminal:'터미널',tabAccessibility:'접근성',
  sgAppearance:'외관',colorTheme:'색상 테마',colorThemeDesc:'다크/라이트 테마 전환',
  themeDark:'다크',themeLight:'라이트',accentColor:'강조색',accentColorDesc:'기본 하이라이트 색상',
  sgScale:'인터페이스 크기',uiScale:'UI 크기',uiScaleDesc:'전체 인터페이스 크기 조정',
  sgBehavior:'동작',confirmExit:'나가기 전 확인',confirmExitDesc:'닫을 때 대화상자 표시',
  cursorGlow:'커서 글로우',cursorGlowDesc:'커서를 따라다니는 빛',
  sgWindow:'창',fullscreen:'전체화면',fullscreenDesc:'브라우저 전체화면 전환',resolution:'해상도',resolutionDesc:'렌더링 해상도',
  sgHud:'HUD',showFps:'FPS 카운터 표시',damageNumbers:'데미지 숫자',battleLog:'전투 로그',turnOrder:'행동 순서 미리보기',
  sgPreset:'품질 프리셋',preset:'프리셋',presetLow:'낮음',presetMedium:'중간',presetHigh:'높음',presetUltra:'울트라',
  sgEffects:'효과',particles:'파티클 효과',screenShake:'화면 흔들림',motionBlur:'모션 블러',bloom:'블룸/빛',bgAnim:'배경 애니메이션',grain:'필름 그레인',
  sgVolume:'볼륨',masterVol:'마스터 볼륨',musicVol:'음악',sfxVol:'효과음',uiVol:'UI 소리',voiceVol:'음성',sgAudioOpts:'옵션',muteUnfocused:'비활성 시 음소거',
  sgLang:'언어',language:'언어',languageDesc:'게임 인터페이스 언어',sgTextOpts:'텍스트 옵션',fontSize:'글꼴 크기',fontSmall:'작게',fontMedium:'보통',fontLarge:'크게',voiceLang:'음성 언어',
  sgMenuKeys:'메뉴 키',kbSettings:'설정 열기',kbSettingsDesc:'설정 패널 전환',kbTerminal:'터미널 열기',kbTerminalDesc:'Aether 터미널 전환',kbCloseModal:'닫기/취소',kbCloseModalDesc:'대화상자 닫기',
  sgBattleKeys:'전투 키',kbBasicAtk:'기본 공격',kbSkill:'스킬',kbUlt:'궁극기(슬롯 1-4)',kbPause:'일시정지',
  sgTermAccess:'터미널 접속',openTerminal:'터미널 열기',openTerminalDesc:'커맨드 인터페이스 실행',launch:'실행',termFooter:'메인 메뉴에 표시',termFooterDesc:'하단바 빠른 접근',
  sgTermAppear:'터미널 외관',termFontSize:'글꼴 크기',termTimestamp:'타임스탬프 줄',
  sgVisual:'시각',reduceMotion:'모션 줄이기',reduceMotionDesc:'애니메이션 최소화',highContrast:'고대비',colorblind:'색맹 모드',
  sgControlsA11y:'조작',kbNav:'키보드 내비게이션',holdConfirm:'길게 눌러 공격 확정',
  tabCharacter:'캐릭터',tabUpgrade:'강화',tabSkills:'스킬',tabWeapon:'무기',tabGear:'장비',
  selectChar:'캐릭터 선택',selectCharSub:'위 목록에서 선택하세요',
  comingSoon:'출시 예정',comingSoonSub:'이 섹션은 개발 중입니다',
  allStats:'전체 스탯',moreStats:'전체 스탯 →',
  notifTheme:'테마 적용됨',notifLang:'언어 변경됨',notifAccent:'강조색 업데이트됨',notifScale:'UI 크기 업데이트됨',notifPreset:'품질 프리셋 적용됨',
  accentColorDesc:'기본 하이라이트 색상',
  uiScaleDesc:'전체 인터페이스 크기 조정',
  confirmExitDesc:'닫을 때 대화상자 표시',
  cursorGlowDesc:'커서를 따라다니는 빛',
  fullscreenDesc:'브라우저 전체화면 전환',
  resolutionDesc:'렌더링 해상도',
  reduceMotionDesc:'애니메이션 최소화',
  kbSettingsDesc:'설정 패널 전환',
  kbTerminalDesc:'Aether 터미널 전환',
  kbCloseModalDesc:'대화상자 닫기',
  openTerminalDesc:'커맨드 인터페이스 실행',
  termFooterDesc:'하단바 빠른 접근',
  languageDesc:'게임 인터페이스 언어',
  colorThemeDesc:'다크/라이트 테마 전환',
  sgControlsA11y:'조작',
  kbNav:'키보드 내비게이션',
  holdConfirm:'길게 눌러 공격 확정',
  sgVisual:'시각',
  highContrast:'고대비',
  colorblind:'색맹 모드',
};

let currentLang = 'en';
function t(k){ return (i18n[currentLang]||i18n.en)[k] || (i18n.en[k] || k); }
// ── Локализация: имя персонажа → i18n ключ ──
const _charNameKey = {
  'Kaiden':'charKaiden','Lyra':'charLyra','Zephyr':'charZephyr','Ariana':'charAriana',
  'Gideon':'charGideon','Volt':'charVolt','Raiden':'charRaiden','Kael':'charKael',
  'Malice':'charMalice','Seraphina':'charSeraphina','Ember':'charEmber',
  'Frostbite':'charFrostbite','Elias':'charElias'
};
const _elemKey = {
  'Fire':'elemFire','Ice':'elemIce','Lightning':'elemLightning','Wind':'elemWind',
  'Quantum':'elemQuantum','Imaginary':'elemImaginary','Physical':'elemPhysical'
};
const _pathKey = {
  'Hunt':'pathHunt','Destruction':'pathDestruction','Erudition':'pathErudition',
  'Harmony':'pathHarmony','Nihility':'pathNihility','Preservation':'pathPreservation','Abundance':'pathAbundance'
};
function tChar(name){ return t(_charNameKey[name]||'') || name; }
function tElem(el){ return t(_elemKey[el]||'') || el; }
function tPath(p){ return t(_pathKey[p]||'') || p; }


function applyTranslations(){
  document.querySelectorAll('[data-key]').forEach(el => {
    const k = el.dataset.key;
    if(!k) return;
    const val = t(k);
    // btn-text also needs data-text updated for the CSS after pseudoelement
    if(el.classList.contains('btn-text')){ el.textContent = val; el.dataset.text = val; }
    else el.textContent = val;
  });
}

// ═══════════════════════ BACKGROUND CANVAS ═══════════════════════
const bgCanvas = document.getElementById('bg-canvas');
const ctx = bgCanvas.getContext('2d');
let bgAnimFrame, bgEnabled=true;
let W,H;
function resizeBg(){ W=bgCanvas.width=window.innerWidth; H=bgCanvas.height=window.innerHeight; }
window.addEventListener('resize',resizeBg); resizeBg();

const particles=[];
function createParticles(){
  particles.length=0;
  const N=Math.min(60,Math.floor(W*H/18000));
  for(let i=0;i<N;i++) particles.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.2+.3,vx:(Math.random()-.5)*.15,vy:(Math.random()-.5)*.15,o:Math.random()*.35+.05});
}
createParticles(); window.addEventListener('resize',createParticles);

let bgT=0;
function drawBg(){
  if(!bgEnabled){ctx.clearRect(0,0,W,H);return;}
  ctx.clearRect(0,0,W,H); bgT+=.003;
  const dark=state.theme==='dark';
  const grd=ctx.createLinearGradient(0,0,W,H);
  grd.addColorStop(0,dark?'rgba(6,6,22,1)':'rgba(240,235,228,1)');
  grd.addColorStop(1,dark?'rgba(12,8,30,1)':'rgba(228,220,208,1)');
  ctx.fillStyle=grd; ctx.fillRect(0,0,W,H);
  const orbC=dark?'80,100,200':'180,150,80';
  for(let i=0;i<3;i++){
    const ox=W*(.2+i*.3)+Math.sin(bgT+i*1.2)*80;
    const oy=H*(.3+i*.2)+Math.cos(bgT*.8+i)*60;
    const or=Math.min(W,H)*(.18+i*.05);
    const g=ctx.createRadialGradient(ox,oy,0,ox,oy,or);
    g.addColorStop(0,`rgba(${orbC},${dark?.05:.07})`); g.addColorStop(1,`rgba(${orbC},0)`);
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  }
  const pC=dark?'160,180,255':'180,150,80';
  particles.forEach(p=>{
    p.x+=p.vx; p.y+=p.vy;
    if(p.x<0)p.x=W; if(p.x>W)p.x=0; if(p.y<0)p.y=H; if(p.y>H)p.y=0;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle=`rgba(${pC},${p.o})`; ctx.fill();
  });
  if(dark){
    ctx.strokeStyle='rgba(60,70,140,0.06)'; ctx.lineWidth=1;
    for(let y=0;y<H;y+=80){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  }
  bgAnimFrame=requestAnimationFrame(drawBg);
}
drawBg();

// ═══════════════════════ CURSOR GLOW ═══════════════════════
const cursorGlow=document.getElementById('cursor-glow');
let mX=0,mY=0,gX=0,gY=0;
document.addEventListener('mousemove',e=>{mX=e.clientX;mY=e.clientY;cursorGlow.style.opacity='1';});
document.addEventListener('mouseleave',()=>cursorGlow.style.opacity='0');
(function animGlow(){gX+=(mX-gX)*.08;gY+=(mY-gY)*.08;cursorGlow.style.left=gX+'px';cursorGlow.style.top=gY+'px';requestAnimationFrame(animGlow);})();
// toggleCursorGlow and toggleBgAnim defined below with full implementation

// ═══════════════════════ SCREENS ═══════════════════════
const screens={};
document.querySelectorAll('.screen').forEach(s=>screens[s.id.replace('screen-','')]=s);

function navigate(to){
  const cur=document.querySelector('.screen.active');
  if(cur){cur.classList.add('exit');setTimeout(()=>cur.classList.remove('active','exit'),320);}
  setTimeout(()=>{
    const nxt=screens[to];
    if(nxt)nxt.classList.add('active');
    const btm=document.getElementById('main-bottom');
    btm.style.opacity=to==='main'?'1':'0';
    btm.style.pointerEvents=to==='main'?'all':'none';
  },to==='main'?280:0);
}

document.querySelectorAll('[data-action]').forEach(btn=>btn.addEventListener('click',()=>{
  const a=btn.dataset.action;
  if(a==='browser'){navigate('browser');renderCharBrowser();}
  else if(a==='team'){navigate('team');setTimeout(()=>renderTeamSetup(),50);}
  else if(a==='battle'){
    const filled=team.filter(Boolean);
    if(filled.length===0){
      showBattleWarning('No characters in your team!\nGo to Team Setup and add at least one character.');
    } else {
      if(filled.length<4) showBattleWarning(`Starting with ${filled.length}/4 characters.`,true);
      navigate('battle');
      setTimeout(()=>initBattle(),60);
    }
  }
  else if(a==='simulated'){
    showBattleWarning('Simulated Universe\n\nThis mode is currently in development.\nCheck back in a future update!',false,'info');
  }
  else if(a==='hall')navigate(a);
}));
document.querySelectorAll('[data-back]').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.back)));
// ── Battle warning toast ──
function showBattleWarning(msg, autoDismiss=false, type='warn'){
  let el=document.getElementById('btl-warning-toast');
  if(!el){
    el=document.createElement('div');
    el.id='btl-warning-toast';
    el.style.cssText=`position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(.9);
      z-index:9999;min-width:300px;max-width:420px;padding:28px 32px;
      border-radius:14px;backdrop-filter:blur(16px);
      font-family:'Cinzel',serif;text-align:center;
      box-shadow:0 16px 60px rgba(0,0,0,.7);
      transition:opacity .25s,transform .25s;opacity:0;pointer-events:none;`;
    document.body.appendChild(el);
  }
  const isInfo = type==='info';
  const borderCol = isInfo ? 'rgba(30,144,255,.5)' : 'rgba(255,160,30,.5)';
  const iconCol   = isInfo ? '#3090ff' : '#ffaa20';
  const icon      = isInfo ? '◈' : '⚠';
  const bg        = isInfo ? 'rgba(10,20,50,.92)' : 'rgba(30,20,5,.92)';
  el.style.cssText = el.style.cssText.replace(/border:[^;]+;/,'');
  el.style.border  = `1.5px solid ${borderCol}`;
  el.style.background = bg;
  el.innerHTML=`
    <div style="font-size:28px;color:${iconCol};margin-bottom:10px">${icon}</div>
    <div style="color:rgba(240,235,220,.9);font-size:12px;line-height:1.7;white-space:pre-line;letter-spacing:.06em">${msg}</div>
    ${!autoDismiss?`<button onclick="this.parentElement.style.opacity=0;this.parentElement.style.pointerEvents='none'"
      style="margin-top:18px;padding:8px 28px;font-family:'Cinzel',serif;font-size:11px;letter-spacing:.15em;
      border-radius:7px;border:1px solid ${borderCol};background:transparent;color:${iconCol};cursor:pointer;">OK</button>`:''}`;
  el.style.opacity='0';el.style.pointerEvents='none';el.style.transform='translate(-50%,-50%) scale(.9)';
  requestAnimationFrame(()=>{
    el.style.opacity='1';el.style.pointerEvents='all';el.style.transform='translate(-50%,-50%) scale(1)';
  });
  if(autoDismiss) setTimeout(()=>{el.style.opacity='0';el.style.pointerEvents='none';},2200);
}



// ═══════════════════════ MODALS ═══════════════════════
function openModal(id){document.getElementById(id).classList.add('open');}
function closeModal(id){document.getElementById(id).classList.remove('open');}
document.querySelectorAll('[data-close]').forEach(btn=>btn.addEventListener('click',()=>closeModal(btn.dataset.close)));
document.querySelectorAll('.modal-overlay').forEach(o=>o.addEventListener('click',e=>{if(e.target===o)closeModal(o.id);}));

function openSettings(){openModal('modal-settings');}
function closeSettings(){closeModal('modal-settings');}
document.getElementById('btn-settings').addEventListener('click',openSettings);

document.querySelectorAll('.stab').forEach(tab=>tab.addEventListener('click',()=>{
  document.querySelectorAll('.stab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.settings-panel').forEach(p=>p.classList.remove('active'));
  tab.classList.add('active');
  document.getElementById('tab-'+tab.dataset.tab).classList.add('active');
}));

// ═══════════════════════ THEME ═══════════════════════
function buildSwatchColors(){
  const dark=['#7a8fff','#9a6fff','#55c9a0','#e07a44','#c96060','#5ac0d8'];
  const light=['#b8902a','#9a6fa0','#2a8a6a','#c05a24','#a04040','#2a8aaa'];
  document.querySelectorAll('#accent-swatches .swatch').forEach((s,i)=>{
    s.style.background=state.theme==='dark'?dark[i]:light[i];
  });
}
buildSwatchColors();

function setTheme(theme){
  state.theme=theme;
  document.documentElement.setAttribute('data-theme',theme==='light'?'light':'');
  document.getElementById('theme-dark').classList.toggle('active',theme==='dark');
  document.getElementById('theme-light').classList.toggle('active',theme==='light');
  buildSwatchColors();
  // Re-apply active swatch accent
  const active=document.querySelector('#accent-swatches .swatch.active');
  if(active) setAccent(active,false);
  showNotif(t('notifTheme'));
  scheduleSave();
}

// ═══════════════════════ ACCENT ═══════════════════════
function setAccent(el,notify=true){
  document.querySelectorAll('.swatch').forEach(s=>s.classList.remove('active'));
  el.classList.add('active');
  const val=state.theme==='dark'?el.dataset.dark:el.dataset.light;
  const r=parseInt(val.slice(1,3),16),g=parseInt(val.slice(3,5),16),b=parseInt(val.slice(5,7),16);
  document.documentElement.style.setProperty('--accent',val);
  document.documentElement.style.setProperty('--accent-glow',`rgba(${r},${g},${b},0.18)`);
  document.documentElement.style.setProperty('--accent-glow2',`rgba(${r},${g},${b},0.08)`);
  if(notify) showNotif(t('notifAccent'));
  updateCursorGlowColor();
  scheduleSave();
}

// ═══════════════════════ SCALE ═══════════════════════
function updateScale(val){
  const pct=parseInt(val);
  document.getElementById('val-scale').textContent=pct+'%';
  document.documentElement.style.fontSize=(pct/100)*16+'px';
  showNotif(t('notifScale'));
  scheduleSave();
}

// ═══════════════════════ LANGUAGE ═══════════════════════
function setLanguage(lang){
  currentLang=lang;
  applyTranslations();
  showNotif(t('notifLang'));
  scheduleSave();
}

// ═══════════════════════ GRAPHICS PRESET ═══════════════════════
function applyPreset(p,el){
  document.querySelectorAll('#preset-btns .sbtn').forEach(b=>b.classList.remove('active'));
  if(el)el.classList.add('active');
  showNotif(t('notifPreset'));
}

// ═══════════════════════ FONT SIZE ═══════════════════════
function setFontSize(s,el){
  const map={small:'90%',medium:'100%',large:'112%'};
  document.documentElement.style.setProperty('--font-scale',map[s]);
  document.querySelectorAll('#font-size-btns .sbtn').forEach(b=>b.classList.remove('active'));
  if(el)el.classList.add('active');
}

// ═══════════════════════ FULLSCREEN ═══════════════════════
function toggleFullscreen(on){if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else document.exitFullscreen?.().catch(()=>{});}

// ═══════════════════════ EXIT ═══════════════════════
document.getElementById('btn-exit').addEventListener('click',()=>{
  if(document.getElementById('opt-confirm-exit').checked)openModal('modal-exit');else doExit();
});
function doExit(){window.close();showNotif('Closing...');}

// ═══════════════════════ KEYBINDS ═══════════════════════
let listeningFor=null,listeningEl=null;
function startListen(el,action){
  if(listeningEl){listeningEl.classList.remove('listening');listeningEl.textContent=keybinds[listeningFor];}
  listeningFor=action; listeningEl=el;
  el.classList.add('listening'); el.textContent='...';
}
document.addEventListener('keydown',e=>{
  if(listeningFor){
    if(e.key==='Escape'){listeningEl.classList.remove('listening');listeningEl.textContent=keybinds[listeningFor];listeningFor=null;listeningEl=null;return;}
    const label=e.key.length===1?e.key.toUpperCase():e.key;
    keybinds[listeningFor]=label;
    listeningEl.textContent=label; listeningEl.classList.remove('listening');
    listeningFor=null; listeningEl=null;
    showNotif('Keybind updated');
    return;
  }
  const key=e.key.toUpperCase();
  const anyModalOpen=document.querySelector('.modal-overlay.open');
  if(key===keybinds.settings.toUpperCase()&&!anyModalOpen){e.preventDefault();openSettings();return;}
  if(key===keybinds.terminal.toUpperCase()&&!anyModalOpen){e.preventDefault();openTerminal();return;}
  if(e.key==='Escape'){
    const open=document.querySelector('.modal-overlay.open');
    if(open)closeModal(open.id);
  }
});

// KB menu navigation
let kbIdx=-1;
const menuBtns=()=>Array.from(document.querySelectorAll('#main-menu-list .menu-btn'));
document.addEventListener('keydown',e=>{
  if(document.querySelector('.modal-overlay.open'))return;
  if(screens.main&&screens.main.classList.contains('active')){
    const btns=menuBtns();
    if(e.key==='ArrowDown'){e.preventDefault();btns.forEach(b=>b.classList.remove('kb-focus'));kbIdx=(kbIdx+1)%btns.length;btns[kbIdx].classList.add('kb-focus');}
    else if(e.key==='ArrowUp'){e.preventDefault();btns.forEach(b=>b.classList.remove('kb-focus'));kbIdx=(kbIdx-1+btns.length)%btns.length;btns[kbIdx].classList.add('kb-focus');}
    else if(e.key==='Enter'&&kbIdx>=0){btns[kbIdx].click();}
  }
});

// ═══════════════════════ TERMINAL ═══════════════════════
function openTerminal(){openModal('modal-terminal');document.getElementById('terminal-input').focus();if(!termInited)initTerminal();}
document.getElementById('btn-terminal-footer').addEventListener('click',openTerminal);
let termInited=false;
const termBody=document.getElementById('terminal-body');
const termInput=document.getElementById('terminal-input');
let termHist=[],termHistIdx=-1;
function printTerm(type,val){const l=document.createElement('span');l.className=`term-line ${type}`;l.textContent=val;termBody.appendChild(l);termBody.scrollTop=termBody.scrollHeight;}
function initTerminal(){termInited=true;printTerm('system','AETHER TERMINAL v0.2.7 — Gideon Rework');printTerm('system','─────────────────────────────────────────');printTerm('output','System initialized. Type /help for commands.');printTerm('system',' ');}
const CMDS={
  '/help':()=>[{t:'info',v:'Available commands:'},{t:'output',v:'  /help /version /clear /theme /scale /lang /echo /time /fullscreen /exit'}],
  '/version':()=>[{t:'info',v:'Aether Echoes v0.2.7 — Gideon Rework'}],
  '/clear':()=>{termBody.innerHTML='';return[];},
  '/theme':()=>{setTheme(state.theme==='dark'?'light':'dark');return[{t:'output',v:`Theme → ${state.theme}`}];},
  '/fullscreen':()=>{toggleFullscreen(!document.fullscreenElement);return[{t:'output',v:'Toggled fullscreen'}];},
  '/time':()=>[{t:'output',v:`Time: ${new Date().toLocaleString()}`}],
  '/exit':()=>{setTimeout(doExit,400);return[{t:'info',v:'Initiating shutdown...'}];},
};
termInput.addEventListener('keydown',e=>{
  if(e.key==='Enter'){
    const raw=termInput.value.trim(); if(!raw)return;
    printTerm('input','> '+raw); termHist.unshift(raw); termHistIdx=-1; termInput.value='';
    const parts=raw.split(' '),cmd=parts[0].toLowerCase(),args=parts.slice(1).join(' ');
    if(cmd==='/echo'){printTerm('output',args||'(empty)');}
    else if(cmd==='/scale'){const n=parseInt(args);if(!isNaN(n)&&n>=70&&n<=130){updateScale(n);document.getElementById('slider-scale').value=n;printTerm('output',`Scale → ${n}%`);}else printTerm('error','Usage: /scale [70–130]');}
    else if(cmd==='/lang'){if(i18n[args]){setLanguage(args);document.getElementById('lang-select').value=args;printTerm('output',`Language → ${args}`);}else printTerm('error',`Unknown: ${args}`);}
    else if(CMDS[cmd]){const out=CMDS[cmd]();if(out)out.forEach(l=>printTerm(l.t,l.v));}
    else printTerm('error',`Unknown command: ${cmd}`);
  }else if(e.key==='ArrowUp'){termHistIdx=Math.min(termHistIdx+1,termHist.length-1);termInput.value=termHist[termHistIdx]||'';e.preventDefault();}
  else if(e.key==='ArrowDown'){termHistIdx=Math.max(termHistIdx-1,-1);termInput.value=termHistIdx>=0?termHist[termHistIdx]:'';e.preventDefault();}
});

// ═══════════════════════ NOTIFICATION ═══════════════════════
let notifT;
function showNotif(msg){const n=document.getElementById('notif');n.textContent=msg;n.classList.add('show');clearTimeout(notifT);notifT=setTimeout(()=>n.classList.remove('show'),2200);}

// ═══════════════════════ CHARACTER DATA ═══════════════════════
const ELEM_COLORS={Physical:'#c0c0c0',Fire:'#ff4500',Ice:'#add8e6',Wind:'#90ee90',Lightning:'#c82bff',Quantum:'#8a2be2',Imaginary:'#ffd700'};
const ELEM_ICONS={Physical:'⚙',Fire:'🔥',Ice:'❄',Wind:'🌀',Lightning:'⚡',Quantum:'◈',Imaginary:'✦'};
const PATH_ICONS={Destruction:'⚔',Erudition:'📖',Harmony:'♪',Abundance:'✚',Hunt:'◎',Nihility:'◌',Preservation:'🛡'};
const ELEM_ORDER=['Physical','Fire','Ice','Wind','Lightning','Quantum','Imaginary'];

const CHARACTERS=[
  {name:'Kaiden',element:'Fire',path:'Destruction',level:1,hp:1800,atk:250,def:60,spd:110,critRate:.15,critDmg:.80,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Basic Attack',icon:'⚔',desc:'Deals [100%] ATK as Fire DMG to single target. Gains [+1] Ignition. \'Жар поля\': if target is Burning — gains [+2] Ignition instead. Enhanced at [5] stacks or after Ultimate (\'Hellfire\').'},skill:{name:'Skill',icon:'⚡',desc:'Deals [200%] ATK to main target + [70%] to [2] adjacent. Gains [+1] Ignition (or [+2] if target is Burning — \'Жар поля\').'},ultimate:{name:'Ultimate',icon:'✦',desc:'Deals [350%] ATK (or [700%] at [5] Ignition) to main target + [120%] to adjacent. Enters Hellfire mode (buff on Kaiden): next Basic Attack is automatically Enhanced. If target is Burning, adjacent enemies also receive Burn. +[2] Ignition stacks.'},talent:{name:'Talent',icon:'◎',desc:'Ignition stacks up to [5]. Enhanced Basic: [450%] ATK + Detonation on adjacent enemies if target is Burning (consumes 50% of Burn stacks). \'Hellfire\' mode also triggers Enhanced without [5] stacks.'}}},
  {name:'Lyra',element:'Ice',path:'Erudition',level:1,hp:1400,atk:180,def:50,spd:115,critRate:.10,critDmg:.60,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Basic Attack',icon:'⚔',desc:'Deals [100%] ATK as Ice DMG. Gains [1] Resonance (max [3]). At [3] Resonance, automatically deals AoE Ice DMG ([80%] ATK) to all enemies and resets counter.'},skill:{name:'Skill',icon:'⚡',desc:'Deals [160%] ATK as AoE Ice DMG to all. Applies \'Chill\' (+[15%] Ice DMG taken) to Ice-Weak enemies. If target already has \'Icicle\', detonates it: instant [150%×Icicle stacks] AoE DMG and removes it.'},ultimate:{name:'Ultimate',icon:'✦',desc:'Deals [200%] ATK as AoE Ice DMG. Upgrades all \'Chill\' to \'Icicle\' (+[20%] DMG taken). Explodes all existing \'Icicle\' effects for bonus AoE DMG. If [3] Resonance stacks, performs triple-hit Resonance Burst.'},talent:{name:'Talent',icon:'◎',desc:'On Weakness Break: Performs Glacial Resonator Bonus Attack ([100%] ATK). On any Ice Break, all allies gain +[1] SPD for [2] turns.'}}},
  {name:'Zephyr',element:'Wind',path:'Harmony',level:1,hp:1200,atk:120,def:55,spd:135,critRate:.05,critDmg:.50,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Basic Attack',icon:'⚔',desc:'Deals [100%] Wind DMG to single target. If target has Windbreaker, also applies [1] stack of Wind Shear DoT ([50%] ATK/turn).'},skill:{name:'Skill',icon:'⚡',desc:'Grants \'Brave Warrior\' (+[10%] ATK, [3] turns) to all allies. Grants \'Spirit Strength\' (+[20%] ATK) to selected ally. Selected ally\'s next turn is advanced by [15%] (action gauge boost).'},ultimate:{name:'Ultimate',icon:'✦',desc:'Detonates all Wind Shear stacks on all enemies: deals bonus AoE DMG equal to [20%×total stacks] ATK. Removes Wind Shear. Grants all allies \'Feather\'s Bless\' (+[15] SPD, [4] turns). Re-applies Windbreaker to all enemies.'},talent:{name:'Talent',icon:'◎',desc:'All enemies have permanent Windbreaker. Ally Skill hits on Windbreaker targets apply Wind Shear ([50%] ATK/turn, stacks up to [25×]).'}}},
  {name:'Ariana',element:'Quantum',path:'Abundance',level:1,hp:1500,atk:100,def:70,spd:105,critRate:.05,critDmg:.50,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Basic Attack',icon:'⚔',desc:'Deals [100%] ATK as Quantum DMG to single target.'},skill:{name:'Skill',icon:'⚡',desc:'Restores HP to all allies ([20%] of Ariana\'s max HP). Selected ally gains \'Fresh Start\' (+[10%] ATK, [2] turns). Grants [1] Replenishment stack.'},ultimate:{name:'Ultimate',icon:'✦',desc:'Deals [250%] ATK Quantum DMG to all enemies. Grants Ariana [3] Replenishment stacks.'},talent:{name:'Talent',icon:'◎',desc:'Starts with [1] Replenishment stack (max [4]). When any ally attacks, spends [1] stack for bonus attack: [150%] ATK to main + [75%] to [2] adjacent + Quantum DoT.'}}},
  {name:'Volt',element:'Lightning',path:'Hunt',level:1,hp:1300,atk:220,def:45,spd:140,critRate:.20,critDmg:1.00,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Basic Attack',icon:'⚔',desc:'Deals [100%] ATK as Lightning DMG to single target. Generates [25] Energy.'},skill:{name:'Skill',icon:'⚡',desc:'Deals [100%] ATK to main target + [3] bounces to random enemies at [50%] damage each.'},ultimate:{name:'Ultimate',icon:'✦',desc:'Deals [600%] ATK to single target. High single-target burst.'},talent:{name:'Talent',icon:'◎',desc:'Single-target specialist. Lightning element applies Shock DoT on break. High crit rate/damage for consistent crits.'}}},
  {name:'Gideon',element:'Imaginary',path:'Preservation',level:1,hp:2200,atk:110,def:400,spd:95,critRate:.05,critDmg:.50,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Мнимый Разрез',icon:'⚔',desc:'Наносит [100%] ATK Воображаемого урона одному врагу.'},skill:{name:'Щит Стража',icon:'🛡',desc:'Даёт всем союзникам щит равный [65%] DEF Гедеона на [3] хода.'},ultimate:{name:'Вечный Страж',icon:'✦',desc:'Наносит [400%] ATK одному врагу. Ставит метку \'Злодей\' (бесконечно, только один). Удары союзников по Злодею дают Гедеону +1 Подготовку (до 3 за ход). +3 Подготовки при применении.'},talent:{name:'Стражья Клятва',icon:'◎',desc:'Копит Подготовку: +1 когда союзник использует навык по врагу, +1 когда щит поглощает удар, +2 за удар по Злодею (до 3/ход). При ≥8 тратит 8 для \'Стражьей Клятвы\': 4 удара × [25%] ATK, все в Злодея если есть. Даёт всем союзникам \'Gideon Blessing\' (+3% ATK, стакается до 5×).'}}},
  {name:'Seraphina',element:'Quantum',path:'Nihility',level:1,hp:1300,atk:200,def:50,spd:120,critRate:.10,critDmg:.70,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Квантовый Шип',icon:'◈',desc:'Наносит [80%] ATK Квантового урона. Накладывает [Квантовую Метку] (макс 3 стака, каждый −5% DEF цели).'},skill:{name:'Коллапс Поля',icon:'⚡',desc:'Наносит [130%] ATK главной цели + [60%] соседям. Если есть Метки — взрывает их (+40% ATK за стак) и накладывает [Разлом]: −20% DEF, −15% ATK, +15% входящего урона на 2 хода.'},ultimate:{name:'Квантовый Приговор',icon:'✦',desc:'AoE [100%] ATK. Накладывает [Приговор] на всех: −25% ATK, +20% входящего урона. Если цель уже имеет [Разлом] — сливается в [Распад]: −30% DEF, −25% ATK, +25% урон. +1 SP команде.'},talent:{name:'Квантовый Резонанс',icon:'◎',desc:'Когда союзник бьёт врага с [Разломом] или [Распадом] — Серафина добавляет 1 [Квантовую Метку] на цель (1 раз за ход союзника).'}}},
  {name:'Malice',element:'Wind',path:'Nihility',level:1,hp:1400,atk:230,def:45,spd:125,critRate:.05,critDmg:.50,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Ветровой Порез',icon:'⚔',desc:'Наносит [100%] ATK ветрового урона одной цели. Накладывает [1] стак Wind Shear DoT ([50%] ATK/ход). Если цель несёт [Скверну] — счётчик +1 (через DoT).'},skill:{name:'Метка Скверны',icon:'🌑',desc:'Наносит [160%] ATK главной цели + [80%] соседям. Накладывает [5] стаков Wind Shear на главную цель и [2] стака соседям. Если на поле нет [Скверны] — вешает её на цель (таймер [3] хода). Если уже есть — продлевает до [3] ходов. Каждый новый DoT на носителе Скверны добавляет [+1] к счётчику (макс [10]). При [10] — Взрыв Скверны: урон навыка [80%] AoE + Wind Shear ×1 всем, счётчик сбрасывается.'},ultimate:{name:'Буря Ничто',icon:'✦',desc:'Наносит [200%]×0.7 ATK всем врагам. Добавляет [+3] к счётчику Скверны на текущем носителе (может мгновенно вызвать Взрыв).'},talent:{name:'Нечистая Жатва',icon:'◎',desc:'При каждом Взрыве Скверны: Мэлис получает [+15] энергии, команда получает [+1] SP. Скверна существует в единственном экземпляре; при смерти носителя переходит на врага с наибольшим maxHP, счётчик сохраняется.'}}},
  {name:'Elias',element:'Imaginary',path:'Harmony',level:1,hp:1100,atk:110,def:60,spd:140,critRate:.05,critDmg:.50,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Basic Attack',icon:'⚔',desc:'Deals [100%] ATK as Imaginary DMG to single target. Generates [25] Energy.'},skill:{name:'Skill',icon:'⚡',desc:'Applies \'Blessing\' to all allies: +[10%] Crit Rate for [2] turns. Selected ally gains immediate action + \'Serenity\' (+[20%] ATK for [1] turn).'},ultimate:{name:'Ultimate',icon:'✦',desc:'Restores [25%] Energy to single ally. Energy battery support.'},talent:{name:'Talent',icon:'◎',desc:'Buff specialist. Imaginary element delays enemies. Skill provides team-wide crit rate and selected ally immediate turn with attack boost.'}}},
  {name:'Kael',element:'Physical',path:'Hunt',level:1,hp:1600,atk:220,def:65,spd:108,critRate:.12,critDmg:.70,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Basic Attack',icon:'⚔',desc:'Deals [100%] ATK as Physical DMG to single target. Generates [25] Energy.'},skill:{name:'Skill',icon:'⚡',desc:'Deals [250%] ATK to single target. Deals +[50%] damage to broken targets.'},ultimate:{name:'Ultimate',icon:'✦',desc:'Deals [300%] ATK to single target + [10%] Physical Vulnerability. Massive damage if target is broken.'},talent:{name:'Talent',icon:'◎',desc:'Single-target specialist. If attacking non-weakness, deals only [25%] toughness damage. Deals +[50%] damage to broken targets.'}}},
  {name:'Ember',element:'Fire',path:'Nihility',level:1,hp:1300,atk:160,def:55,spd:120,critRate:.08,critDmg:.65,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Расплавленный Удар',icon:'⚔',desc:'Наносит [100%] ATK огнём одной цели.'},skill:{name:'Море Огня',icon:'⚡',desc:'Наносит [~120%] ATK огнём всем врагам. Накладывает Burn (-[10%] DEF, 3 хода) на всех. Эмбер получает Жаровня (+[10%] урона огнём, 2 хода).'},ultimate:{name:'Феникс',icon:'✦',desc:'Наносит [200%] ATK главной цели. Затем [4] баунса по случайным врагам ([80%] ATK каждый). Баунс по горящему врагу взрывает соседей ([80%] ATK). Heat (-[5%] DEF) на всех задетых. +[4] SP команде.'},talent:{name:'Испепеляющий Рок',icon:'◎',desc:'Пока жива — максимум SP команды +[2]. Когда враг умирает с активным Burn — Ember получает +[20] энергии.'}}},
  {name:'Frostbite',element:'Ice',path:'Destruction',level:1,hp:1900,atk:210,def:70,spd:100,critRate:.12,critDmg:.75,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Удар Льда',icon:'⚔',desc:'Наносит [100%+15%×цепи] ATK льдом одной цели. +[1] цепь (макс [3]). При [3] цепях — сбрасывает все цепи и восстанавливает [1] SP.'},skill:{name:'Цепной Удар',icon:'⚡',desc:'Серия до [6] атак: каждая [100%+20%×цепи] ATK центру + [50%] соседям, стоит [1] SP, даёт [+1] цепь (макс [3]). Серия прерывается при SP=0 или вручную. Финальный удар: [120%+25%×цепи] ATK центру + [60%] соседям. Цепи не сбрасываются.'},ultimate:{name:'Абсолютный Слом',icon:'✦',desc:'Наносит [400%] ATK одной цели. При [3] цепях — [600%] ATK. Цепи не сбрасываются. +[1] SP. При убийстве — Action Gauge +[20%].'},talent:{name:'Ледяная Охота',icon:'◎',desc:'Пока жив — максимум SP команды +[1]. Каждые [3] атаки Frostbite — +[1] цепь. При Break на поле — +[1] цепь. При [3] цепях — все враги -[5%] SPD.'}}},
  {name:'Raiden',element:'Lightning',path:'Erudition',level:1,hp:1400,atk:240,def:50,spd:115,critRate:.15,critDmg:.80,energy:0,maxEnergy:100,breakEffect:1.0,
   skills:{basic:{name:'Удар Молнии',icon:'⚔',desc:'Наносит [100%] ATK молниевого урона одной цели. Накладывает [1] стак Shock. Если цель уже имеет Shock — цепочка на случайного соседа ([50%] ATK).'},skill:{name:'Двойной Разряд',icon:'⚡',desc:'Два отдельных Blast-удара по двум разным целям. Каждый: [120%] ATK центру + [60%] соседям + [2] стака Shock на центр. Итого за навык: два врага получают по [2] стака Shock.'},ultimate:{name:'Громовой Приговор',icon:'✦',desc:'[200%] ATK AoE по всем врагам. Бонусный урон за DoT на каждом враге: [+50] за стак любого DoT, [+75] за стак Shock. Стаки не снимаются.'},talent:{name:'Молниеотклик',icon:'◎',desc:'Когда союзник (кроме Райдена) накладывает DoT на врага — Райден получает [+1] заряд Молниеотклика (макс [2]). При заряде: бонус-атака [120%] ATK + [1] Shock. При [2] зарядах подряд от разных союзников — Цепная Гроза: молния прыгает по всем врагам с Shock ([80%] ATK каждому). Пассив: союзник, наложивший DoT, получает Heavens (+[10%] урона, 1 ход).'}}},
];

// ═══════════════════════ CHARACTER TARGETING CONFIG ═══════════════════════
// targetType: 'single'|'blast'|'aoe'|'bounce'|'single_ally'|'aoe_ally'|'aoe_ally_select'|'double_blast'
// side: 'enemy'|'ally'
// frameType: 'attack'|'blast'|'aoe'|'bounce'|'heal'|'shield'|'buff'|'buff_select'|'heal_select'
const CHAR_CONFIG = {
  Kaiden:    { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'enemy',type:'blast',frame:'blast'}, ult:{side:'enemy',type:'blast',frame:'blast'} },
  Lyra:      { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'enemy',type:'aoe',frame:'aoe'},     ult:{side:'enemy',type:'aoe',frame:'aoe'} },
  Zephyr:    { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'ally',type:'aoe_ally_select',frame:'buff_select'}, ult:{side:'ally',type:'aoe_ally',frame:'buff'} },
  Ariana:    { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'ally',type:'aoe_ally_select',frame:'heal_select'}, ult:{side:'enemy',type:'aoe',frame:'aoe'} },
  Volt:      { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'enemy',type:'bounce',frame:'bounce'}, ult:{side:'enemy',type:'single',frame:'attack'} },
  Gideon:    { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'ally',type:'aoe_ally',frame:'shield'}, ult:{side:'enemy',type:'single',frame:'attack'} },
  Seraphina: { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'enemy',type:'blast',frame:'blast'},  ult:{side:'enemy',type:'aoe',frame:'aoe'} },
  Malice:    { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'enemy',type:'blast',frame:'blast'},  ult:{side:'enemy',type:'aoe',frame:'aoe'} },
  Elias:     { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'ally',type:'aoe_ally_select',frame:'buff_select'}, ult:{side:'ally',type:'single_ally',frame:'buff'} },
  Kael:      { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'enemy',type:'single',frame:'attack'}, ult:{side:'enemy',type:'single',frame:'attack'} },
  Ember:     { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'enemy',type:'aoe',frame:'aoe'},       ult:{side:'enemy',type:'bounce',frame:'bounce'} },
  Frostbite: { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'enemy',type:'chain_attack',frame:'blast'},   ult:{side:'enemy',type:'single',frame:'attack'} },
  Raiden:    { basic:{side:'enemy',type:'single',frame:'attack'}, skill:{side:'enemy',type:'double_blast',frame:'blast'},   ult:{side:'enemy',type:'aoe',frame:'aoe'} },
};
function getCharCfg(c,skill){
  const cfg=(CHAR_CONFIG[c.name]||{})[skill];
  return cfg||{side:'enemy',type:'single',frame:'attack'};
}

// ═══════════════════════════════════════════════════════════
// WEAPON DATA
// Каждое оружие: id, name, rarity (3/4/5), path, atk, def, hp,
// passive {stat, value, desc} — стат: 'critRate','critDmg','breakEffect','spd','energyRegen'
// ═══════════════════════════════════════════════════════════
const WEAPONS = [
  // ── Разрушение ──
  { id:'destruction_3', name:'Ледяной Клинок',   rarity:3, path:'Destruction', atk:160, def:80,  hp:200,  passive:{stat:'breakEffect', value:0.10, desc:'Break Effect +10%'} },
  { id:'destruction_4', name:'Вечная Мерзлота',  rarity:4, path:'Destruction', atk:240, def:140, hp:400,  passive:{stat:'breakEffect', value:0.20, desc:'Break Effect +20%'} },
  // ── Охота ──
  { id:'hunt_3',        name:'Острый Охотник',   rarity:3, path:'Hunt',        atk:200, def:50,  hp:100,  passive:{stat:'critRate',    value:0.06, desc:'Crit Rate +6%'} },
  { id:'hunt_4',        name:'Арбалет Судьбы',   rarity:4, path:'Hunt',        atk:280, def:70,  hp:150,  passive:{stat:'critDmg',     value:0.20, desc:'Crit DMG +20%'} },
  // ── Знание ──
  { id:'erudition_3',   name:'Свиток Разума',    rarity:3, path:'Erudition',   atk:140, def:60,  hp:180,  passive:{stat:'critRate',    value:0.05, desc:'Crit Rate +5%'} },
  { id:'erudition_4',   name:'Посох Молний',     rarity:4, path:'Erudition',   atk:200, def:80,  hp:250,  passive:{stat:'critDmg',     value:0.18, desc:'Crit DMG +18%'} },
  // ── Гармония ──
  { id:'harmony_3',     name:'Флейта Ветра',     rarity:3, path:'Harmony',     atk:100, def:100, hp:300,  passive:{stat:'spd',         value:4,    desc:'SPD +4'} },
  { id:'harmony_4',     name:'Лира Судьбы',      rarity:4, path:'Harmony',     atk:140, def:140, hp:500,  passive:{stat:'spd',         value:8,    desc:'SPD +8'} },
  // ── Ничто ──
  { id:'nihility_3',    name:'Факел Гнева',      rarity:3, path:'Nihility',    atk:160, def:60,  hp:150,  passive:{stat:'breakEffect', value:0.08, desc:'Break Effect +8%'} },
  { id:'nihility_4',    name:'Посох Пустоты',    rarity:4, path:'Nihility',    atk:220, def:80,  hp:200,  passive:{stat:'critRate',    value:0.06, desc:'Crit Rate +6%'} },
  // ── Изобилие ──
  { id:'abundance_3',   name:'Посох Изобилия',   rarity:3, path:'Abundance',   atk:80,  def:100, hp:400,  passive:{stat:'spd',         value:3,    desc:'SPD +3'} },
  { id:'abundance_4',   name:'Сосуд Жизни',      rarity:4, path:'Abundance',   atk:100, def:140, hp:700,  passive:{stat:'spd',         value:6,    desc:'SPD +6'} },
  // ── Сохранение ──
  { id:'preservation_3',name:'Золотой Щит',      rarity:3, path:'Preservation',atk:60,  def:220, hp:400,  passive:{stat:'breakEffect', value:0.08, desc:'Break Effect +8%'} },
  { id:'preservation_4',name:'Несокрушимый',     rarity:4, path:'Preservation',atk:80,  def:320, hp:700,  passive:{stat:'spd',         value:4,    desc:'SPD +4'} },
];

// Экипированные оружия: {charName: weaponId | null}
const equippedWeapons = {};

function getEquippedWeapon(charName){
  const id = equippedWeapons[charName];
  if(!id) return null;
  return WEAPONS.find(w=>w.id===id)||null;
}

// Применить бонусы оружия к персонажу (базовые стат поля)
// Вызывается при инициализации боя
function applyWeaponStats(c){
  const w = getEquippedWeapon(c.name);
  c._weaponAtk = w ? w.atk : 0;
  c._weaponDef = w ? w.def : 0;
  c._weaponHp  = w ? w.hp  : 0;
  if(w && w.passive){
    const p = w.passive;
    if(p.stat==='critRate')    c.critRate    = (c.critRate||0)   + p.value;
    if(p.stat==='critDmg')     c.critDmg     = (c.critDmg||0)    + p.value;
    if(p.stat==='breakEffect') c.breakEffect = (c.breakEffect||1) + p.value;
    if(p.stat==='spd')         c.spd         = (c.spd||100)       + p.value;
    if(p.stat==='energyRegen') c._energyRegen= (c._energyRegen||0)+ p.value;
  }
}
