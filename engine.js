/* ==========================================================================
   KHARVEN — IL TRONO D'OSSIDIANA (V9 RPG HUB ENGINE)
   Modular, 100% Offline-Ready, Unified 13-Slot Character Customization
   ========================================================================== */
(() => {
  'use strict';

  const SAVE_AUTO = 'kharven_v9_auto';
  const SAVE_SLOTS = 'kharven_v9_slots';
  const SAVE_COLL = 'kharven_v9_coll';
  const SAVE_SETTINGS = 'kharven_v9_settings';
  const DEFAULT_SETTINGS = {
    master: 75,
    bgm: 55,
    sfx: 70,
    muted: false,
    res: 'full',   // 'full' | '960' | '1120' | '1440'
    scale: 100,    // 90 | 100 | 110 | 120
    font: 'norm',  // 'norm' | 'lg' | 'xl'
    fx: true
  };
  let settings = Object.assign({}, DEFAULT_SETTINGS);

  function loadSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_SETTINGS) || '{}');
      settings = Object.assign({}, DEFAULT_SETTINGS, raw || {});
    } catch (_) { settings = Object.assign({}, DEFAULT_SETTINGS); }
    applySettings();
  }

  function saveSettings() {
    try { localStorage.setItem(SAVE_SETTINGS, JSON.stringify(settings)); } catch (_) {}
    applySettings();
  }

  function applySettings() {
    document.body.classList.remove('res-full', 'res-960', 'res-1120', 'res-1440', 'font-lg', 'font-xl', 'fx-off');
    document.body.classList.add('res-' + (settings.res || 'full'));
    if (settings.font === 'lg') document.body.classList.add('font-lg');
    if (settings.font === 'xl') document.body.classList.add('font-xl');
    if (!settings.fx) document.body.classList.add('fx-off');
    document.documentElement.style.fontSize = Math.round(14.5 * ((settings.scale || 100) / 100) * 10) / 10 + 'px';

    if (window.KharvenAudio) {
      window.KharvenAudio.setConfig({
        master: (settings.master || 0) / 100,
        bgm: (settings.bgm || 0) / 100,
        sfx: (settings.sfx || 0) / 100,
        muted: !!settings.muted
      });
    }
    const ico = $('title-audio-ico');
    const lbl = $('title-audio-lbl');
    if (ico) ico.textContent = settings.muted ? '🔇' : '🔊';
    if (lbl) lbl.textContent = settings.muted ? 'Audio: Muto' : 'Audio: ' + (window.KharvenAudio ? window.KharvenAudio.getTrackName() : 'Attivo');
  }

  function setMusic(trackId) {
    if (window.KharvenAudio) {
      window.KharvenAudio.setTrack(trackId);
      const lbl = $('title-audio-lbl');
      if (lbl && !settings.muted) lbl.textContent = 'Audio: ' + window.KharvenAudio.getTrackName();
    }
  }
  function sfx(kind) { if (window.KharvenAudio) window.KharvenAudio.playSfx(kind); }

  function openSettingsModal() {
    const isFs = !!document.fullscreenElement;
    const html =
      '<div class="m-card">' +
        '<strong>Audio &amp; Colonna Sonora Gotica</strong>' +
        '<div class="set-row"><span>Volume Generale (Master)</span><div class="set-slider-wrap"><input type="range" class="set-slider" id="set-master" min="0" max="100" value="' + settings.master + '"><span class="set-val" id="val-master">' + settings.master + '%</span></div></div>' +
        '<div class="set-row"><span>Volume Musica (BGM)</span><div class="set-slider-wrap"><input type="range" class="set-slider" id="set-bgm" min="0" max="100" value="' + settings.bgm + '"><span class="set-val" id="val-bgm">' + settings.bgm + '%</span></div></div>' +
        '<div class="set-row"><span>Volume Effetti (SFX)</span><div class="set-slider-wrap"><input type="range" class="set-slider" id="set-sfx" min="0" max="100" value="' + settings.sfx + '"><span class="set-val" id="val-sfx">' + settings.sfx + '%</span></div></div>' +
        '<div class="set-row"><span>Tema Musicale Attivo</span><div class="chip-row">' +
          [['title', 'Cattedrale'], ['hub', 'Bassifondi'], ['combat', 'Scontro'], ['intimate', 'Velluto']].map(([tk, tl]) =>
            '<button type="button" class="chip' + (window.KharvenAudio && window.KharvenAudio.getTrackId() === tk ? ' active' : '') + '" data-trk="' + tk + '">' + tl + '</button>'
          ).join('') +
          '<button type="button" class="btn-sm' + (settings.muted ? ' danger' : ' ok') + '" id="set-mute">' + (settings.muted ? '🔇 Muto (Attiva)' : '🔊 Attivo (Silenzia)') + '</button>' +
        '</div></div>' +
      '</div>' +
      '<div class="m-card">' +
        '<strong>Risoluzione, Scala &amp; Grafica</strong>' +
        '<div class="set-row"><span>Schermo Intero</span><button type="button" class="btn-sm" id="set-fs">' + (isFs ? 'Esci da Schermo Intero' : 'Attiva Schermo Intero ⛶') + '</button></div>' +
        '<div class="set-row"><span>Risoluzione / Larghezza Hub</span><div class="chip-row">' +
          [['960', 'Compatta (960px)'], ['1120', 'Standard (1120px)'], ['1440', 'Ampia (1440px)'], ['full', 'Pieno Schermo (100%)']].map(([rk, rl]) =>
            '<button type="button" class="chip' + (settings.res === rk ? ' active' : '') + '" data-res="' + rk + '">' + rl + '</button>'
          ).join('') +
        '</div></div>' +
        '<div class="set-row"><span>Scala Interfaccia</span><div class="chip-row">' +
          [90, 100, 110, 120].map(sc =>
            '<button type="button" class="chip' + (settings.scale === sc ? ' active' : '') + '" data-scale="' + sc + '">' + sc + '%</button>'
          ).join('') +
        '</div></div>' +
        '<div class="set-row"><span>Dimensione Testo Narrativo</span><div class="chip-row">' +
          [['norm', 'Normale'], ['lg', 'Grande'], ['xl', 'Molto Grande']].map(([fk, fl]) =>
            '<button type="button" class="chip' + (settings.font === fk ? ' active' : '') + '" data-font="' + fk + '">' + fl + '</button>'
          ).join('') +
        '</div></div>' +
        '<div class="set-row"><span>Animazioni &amp; Braci Gotiche</span><button type="button" class="btn-sm" id="set-fx">' + (settings.fx ? 'Attive (ON)' : 'Disattivate (OFF)') + '</button></div>' +
      '</div>' +
      (state ? '<div class="m-card">' +
        '<strong>Preferenze Identità, Orientamento &amp; CNC (Partita Attiva)</strong>' +
        '<div class="set-row"><span>Attrazione</span><div class="chip-row">' +
          [['etero', 'Etero'], ['bisex', 'Bisex'], ['gay', 'Gay']].map(([ak, al]) => '<button type="button" class="chip' + ((state.attrazione || 'etero') === ak ? ' active' : '') + '" data-pref-attr="' + ak + '">' + al + '</button>').join('') +
        '</div></div>' +
        '<div class="set-row"><span>Consenso CNC (entrambi i generi)</span><button type="button" class="btn-sm' + (state.cnc ? ' pink' : '') + '" id="set-cnc">' + (state.cnc ? 'ON (Forzato)' : 'OFF (No Atti Sessuali)') + '</button></div>' +
        '<div class="set-row"><span>Includi Femboy / Sissy</span><button type="button" class="btn-sm' + (state.allowFemboy ? ' ok' : '') + '" id="set-femboy">' + (state.allowFemboy ? 'Attivo (ON)' : 'Disattivato (OFF)') + '</button></div>' +
        '<div class="set-row"><span>Includi Futa (Seno + Pene, no vagina)</span><button type="button" class="btn-sm' + (state.allowFuta ? ' ok' : '') + '" id="set-futa">' + (state.allowFuta ? 'Attivo (ON)' : 'Disattivato (OFF)') + '</button></div>' +
      '</div>' : '');

    openModal('⚙ Impostazioni — Video, Risoluzione & Audio', html);

    const bindSlider = (id, key, valId) => {
      $(id).oninput = (e) => {
        settings[key] = Number(e.target.value);
        $(valId).textContent = settings[key] + '%';
        saveSettings();
      };
    };
    bindSlider('set-master', 'master', 'val-master');
    bindSlider('set-bgm', 'bgm', 'val-bgm');
    bindSlider('set-sfx', 'sfx', 'val-sfx');

    $('set-mute').onclick = () => {
      settings.muted = !settings.muted;
      saveSettings();
      openSettingsModal();
    };
    $('modal-body').querySelectorAll('[data-trk]').forEach(b => b.onclick = () => {
      if (window.KharvenAudio) window.KharvenAudio.unlock();
      setMusic(b.dataset.trk);
      sfx('click');
      openSettingsModal();
    });
    $('set-fs').onclick = () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => toast('Schermo intero non supportato da questo browser'));
      } else {
        document.exitFullscreen().catch(() => {});
      }
      setTimeout(() => openSettingsModal(), 200);
    };
    $('modal-body').querySelectorAll('[data-res]').forEach(b => b.onclick = () => {
      settings.res = b.dataset.res; saveSettings(); sfx('click'); openSettingsModal();
    });
    $('modal-body').querySelectorAll('[data-scale]').forEach(b => b.onclick = () => {
      settings.scale = Number(b.dataset.scale); saveSettings(); sfx('click'); openSettingsModal();
    });
    $('modal-body').querySelectorAll('[data-font]').forEach(b => b.onclick = () => {
      settings.font = b.dataset.font; saveSettings(); sfx('click'); openSettingsModal();
    });
    $('set-fx').onclick = () => {
      settings.fx = !settings.fx; saveSettings(); sfx('click'); openSettingsModal();
    };
    $('modal-body').querySelectorAll('[data-pref-attr]').forEach(b => b.onclick = () => {
      state.attrazione = b.dataset.prefAttr;
      ensureSeraDemonForm();
      syncSkillTreeMutations(false);
      autoSave(); renderHud(); if (!state.combat) renderHub(); openSettingsModal();
    });
    if ($('set-cnc')) $('set-cnc').onclick = () => { state.cnc = !state.cnc; syncSkillTreeMutations(false); autoSave(); openSettingsModal(); };
    if ($('set-femboy')) $('set-femboy').onclick = () => { state.allowFemboy = !state.allowFemboy; syncSkillTreeMutations(false); autoSave(); openSettingsModal(); };
    if ($('set-futa')) $('set-futa').onclick = () => { state.allowFuta = !state.allowFuta; ensureSeraDemonForm(); syncSkillTreeMutations(false); autoSave(); openSettingsModal(); };
  }


  const CLASSES = {
    ombra:       { nome: 'Ombra dei Canali',      hp: 95,  mp: 35, atk: 10, def: 7,  mag: 7,  res: 8,  spd: 13, ep: 12,
                   desc: 'Rapido, sfuggente e seducente. Alta Agilità (SPD) per fuggire dagli scontri multipli e spezzare le prese, con ottimo Erotic Power.' },
    cavaliere:   { nome: 'Cavaliere d\'Ossidiana', hp: 125, mp: 25, atk: 14, def: 11, mag: 5,  res: 8,  spd: 7,  ep: 8,
                   desc: 'Guerriero corazzato per reggere scontri 1 vs 2 e 1 vs 3. Massimi HP, Attacco e Difesa fin dal primo giorno.' },
    arcanista:   { nome: 'Arcanista del Marchio', hp: 88,  mp: 60, atk: 6,  def: 6,  mag: 15, res: 11, spd: 8,  ep: 10,
                   desc: 'Padrone del Marchio Spezzato: enorme riserva di Mana (MP) e Magia per incatenare i nemici prima che colpiscano.' },
    devoto:      { nome: 'Devoto delle Catene',   hp: 105, mp: 45, atk: 8,  def: 8,  mag: 9,  res: 12, spd: 7,  ep: 16,
                   desc: 'Specialista di BDSM, vincoli e resistenza alla Voglia. Alto Erotic Power (EP 16) e RES 12.' },
    inquisitore: { nome: 'Inquisitore del Ferro', hp: 112, mp: 38, atk: 13, def: 10, mag: 8,  res: 10, spd: 8,  ep: 13,
                   desc: 'Dominatore implacabile: eccelle in Fruste, Bavagli, Vincoli e intimidazione. Parte con +3 Dom nei preludi e +20% Timore.' },
    cortigiano:  { nome: 'Cortigiano / Sissy',    hp: 90,  mp: 48, atk: 7,  def: 6,  mag: 11, res: 10, spd: 12, ep: 18,
                   desc: 'Maestro di seduzione, mance e provocazione. Il nome e lo stile si adattano al genere e alla spunta Femboy (Sissy / Seduttrice / Libertino).' }
  };

  function getCortigianoLabel(genere, allowFemboy) {
    if (genere === 'donna') return { nome: 'Cortigiana / Seduttrice', sub: 'Fascino & Mance' };
    if (genere === 'futa') return { nome: 'Cortigiana Futa', sub: 'Dualità & EP Max' };
    if (allowFemboy) return { nome: 'Cortigiano / Sissy', sub: 'Femboy, Tacchi & EP' };
    return { nome: 'Cortigiano / Libertino', sub: 'Carisma & Mance' };
  }

  function getClassDisplayInfo(clsKey, genere, allowFemboy) {
    const c = CLASSES[clsKey] || CLASSES.ombra;
    if (clsKey === 'cortigiano') {
      const lbl = getCortigianoLabel(genere, allowFemboy);
      return Object.assign({}, c, { nome: lbl.nome, sub: lbl.sub });
    }
    return c;
  }

  const SLOTS_DEF = [
    { key: 'arma',       tab: 'armi',      label: 'Arma Corpo a Corpo' },
    { key: 'torace',     tab: 'vestiario', label: 'Torace / Abito' },
    { key: 'intimo',     tab: 'vestiario', label: 'Intimo' },
    { key: 'gambe',      tab: 'vestiario', label: 'Gambe & Calze' },
    { key: 'calzature',  tab: 'vestiario', label: 'Calzature' },
    { key: 'viso',       tab: 'accessori', label: 'Viso / Occhi' },
    { key: 'bocca',      tab: 'accessori', label: 'Bocca' },
    { key: 'collo',      tab: 'accessori', label: 'Collo' },
    { key: 'polsi',      tab: 'accessori', label: 'Polsi / Mani' },
    { key: 'caviglie',   tab: 'accessori', label: 'Caviglie / Piedi' },
    { key: 'seni',       tab: 'giochi',    label: 'Seni / Capezzoli' },
    { key: 'castita',    tab: 'giochi',    label: 'Castità & Chiusura' },
    { key: 'giochi',     tab: 'giochi',    label: 'Giochi Intimi & Sounding' },
    { key: 'posteriore', tab: 'giochi',    label: 'Posteriore (Plug & Code)' },
    { key: 'strapon',    tab: 'giochi',    label: 'Cintura / Strap-on' }
  ];

  const PHASES = ['Mattina', 'Giorno', 'Sera', 'Notte'];

  let CATALOG = [];
  let CAT_MAP = {};
  let STORY = null;
  let SCENES = null;
  let NODES = {};
  let ENEMY_MOVES = null;
  let ENCOUNTERS = null;
  let TRAINING = null;
  let SUB_MOVES = null;
  let DOM_MOVES = null;
  let DOM_MOVES_MAP = {};
  let PRELUDES = {};
  let COMBAT_LAYERS = {};
  let SLAVES_POOL = [];
  let DAILY_CONTRACTS = [];
  let COMMISSIONS = [];
  let SKILLS_TREE = null;
  let SERA_DEMON = null;
  let NONSEX_ENEMY_MOVES = null;
  let CNC_DEFEATS = null;
  let PIERCINGS = null;
  let CLINIC_SUB_VISITS = null;
  let CLINIC_SERVICES = null;
  let PROPERTIES = null;
  let DUNGEONS_WORLD = null;
  let PRIVATE_SESSIONS = null;
  let psState = null;
  let activeDungeon = null;
  let showMasteredTrain = false;
  let pierceTargetType = 'pg';
  let pierceTargetId = null;
  let domMoveFilter = 'tutti';
  let BOUNTIES = null;
  let CLINIC = null;
  let NIGHTLIFE = null;
  let SUB_MOVES_MAP = {};
  let subMoveFilter = 'tutti';
  let mobCombatTab = 'arena';
  let state = null;
  let formGenere = 'uomo';
  let formOrient = 'switch';
  let formAttr = 'etero';
  let formCls = 'ombra';
  let equipTab = 'vestiario';
  let tendaSelected = ['sera'];
  let combatTab = 'fisico';
  let activeEvent = null;

  const $ = (id) => document.getElementById(id);

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtText(s) {
    return esc(adaptNpcText(s))
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }
  function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function emptyEquip() {
    const e = {};
    SLOTS_DEF.forEach(s => { e[s.key] = null; });
    return e;
  }

  // ================= KHARVEN V2.0 CORE HELPERS (STEP 1) =================
  function wantsWomen(st) {
    const s = st || state;
    if (!s) return true;
    const g = s.genere || 'uomo';
    const a = s.attrazione || 'etero';
    if (a === 'bisex') return true;
    if (g === 'uomo') return a === 'etero';
    return a === 'gay'; // donna/futa gay -> attratta da donne
  }

  function wantsMen(st) {
    const s = st || state;
    if (!s) return false;
    const g = s.genere || 'uomo';
    const a = s.attrazione || 'etero';
    if (a === 'bisex') return true;
    if (g === 'uomo') return a === 'gay';
    return a === 'etero'; // donna/futa etero -> attratta da uomini
  }

  function preferMaleNpcs(st) {
    return wantsMen(st) && !wantsWomen(st);
  }

  function adaptNpcText(txt) {
    if (!txt || !state || !preferMaleNpcs(state)) return txt || '';
    return String(txt)
      .replace(/\bOttavia\b/g, 'Ottavio')
      .replace(/\bVespera\b/g, 'Vespero')
      .replace(/\bla locandiera\b/gi, m => m[0] === 'L' ? 'Il locandiere' : 'il locandiere')
      .replace(/\bdella Cerusica\b/g, 'del Cerusico')
      .replace(/\bla Cerusica\b/gi, m => m[0] === 'L' ? 'Il Cerusico' : 'il Cerusico')
      .replace(/\bDottoressa Vespero\b/g, 'Dottor Vespero');
  }

  function isSexualTargetAllowed(entityGender) {
    if (!state) return true;
    const eg = entityGender || 'donna';
    if (eg === 'futa') return !!state.allowFuta || !!state.cnc;
    if (eg === 'uomo') return wantsMen(state);
    return wantsWomen(state);
  }

  function isCncForcedForEnemy(enemyGender) {
    if (!state) return false;
    const eg = enemyGender || 'donna';
    if (isSexualTargetAllowed(eg)) return false;
    return !!state.cnc;
  }

  function isNonSexEnemy(enemyGender) {
    if (!state) return false;
    return !isSexualTargetAllowed(enemyGender) && !state.cnc;
  }

  function isItemCompatible(item, entity) {
    if (!item || !entity) return true;
    const g = entity.genere || 'uomo';
    const id = item.id || '';
    const nm = (item.nome || '').toLowerCase();
    // Futa = seno + pene + palle (NO vagina). Uomo = pene + palle (NO vagina). Donna = vagina (NO pene/palle).
    const maleOnlyRe = /(gabbia|cage|ball\s*stretcher|palle|testicol|scrot|reverse\s*pa|\bpa\b|frenum|ampallang|apadravya|dydoe|hafada|lorum)/i;
    const femaleOnlyRe = /(speculum_vaginale|vaginale|clitor|labia|vch|hch|christina|fourchette|albertina|isabella|scudo_castita)/i;
    if (g === 'donna' && (item.anat === 'male' || maleOnlyRe.test(id + ' ' + nm))) {
      // Allow unisex cintura_castita on women
      if (id === 'cintura_castita') return true;
      return false;
    }
    if ((g === 'uomo' || g === 'futa') && (item.anat === 'female' || femaleOnlyRe.test(id + ' ' + nm))) {
      return false;
    }
    return true;
  }

  // ---- SERA DEMON (SUCCUBUS / INCUBUS / FUTA) ----
  function seraAllowedForms() {
    const out = [];
    if (!state) return ['succubus'];
    if (wantsWomen(state)) out.push('succubus');
    if (wantsMen(state)) out.push('incubus');
    if (state.allowFuta) out.push('futa');
    if (!out.length) out.push(wantsMen(state) ? 'incubus' : 'succubus');
    return out;
  }

  function ensureSeraDemonForm() {
    if (!state || !state.sera) return 'succubus';
    const allowed = seraAllowedForms();
    if (!state.sera.demonForm || !allowed.includes(state.sera.demonForm)) {
      state.sera.demonForm = allowed[0];
    }
    return state.sera.demonForm;
  }

  function getSeraFormDef(formKey) {
    const k = formKey || ensureSeraDemonForm();
    const forms = (SERA_DEMON && SERA_DEMON.forms) ? SERA_DEMON.forms : {};
    return forms[k] || {
      smallLabel: k === 'incubus' ? 'Piccolo Incubus' : (k === 'futa' ? 'Piccola Succubus Futa' : 'Piccola Succubus'),
      bigLabel: k === 'incubus' ? 'Incubus Demoniaco' : (k === 'futa' ? 'Demonessa Futa' : 'Succubus Demoniaca'),
      ico: '🦇', genere: k === 'incubus' ? 'uomo' : (k === 'futa' ? 'futa' : 'donna'),
      smallDesc: 'Un piccolo demone scarlatto posato sul tuo collare spezzato.',
      bigDesc: 'Forma demoniaca a grandezza naturale con corna ricurve, ali membranose, artigli e coda prensile.',
      tailProse: ['La coda prensile di **Sera** ti cinge il polso con calore demoniaco.']
    };
  }

  function maybeSeraAutonomousShift(silent) {
    if (!state || !state.sera || !state.sera.sveglia) return false;
    const allowed = seraAllowedForms();
    if (allowed.length <= 1) { ensureSeraDemonForm(); return false; }
    if (Math.random() > 0.24) return false;
    const others = allowed.filter(f => f !== state.sera.demonForm);
    if (!others.length) return false;
    const nextF = others[Math.floor(Math.random() * others.length)];
    state.sera.demonForm = nextF;
    if (!silent && SERA_DEMON && SERA_DEMON.shift_prose && SERA_DEMON.shift_prose[nextF]) {
      pushFeed({ kind: 'sera', title: '🦇 Mutazione Demoniaca di Sera', tag: getSeraFormDef(nextF).smallLabel, text: SERA_DEMON.shift_prose[nextF] });
    }
    return true;
  }

  // ---- PROGRESSIVE LV.50 XP CURVE ----
  function xpForNextLevel(lv) {
    return Math.round(90 + (lv - 1) * 45 + Math.pow(lv - 1, 1.35) * 18);
  }

  // ---- DYNAMIC MORPHING SKILL TREE ENGINE ----
  function activeSkillBranchForSlot(slotKey) {
    if (!state) {
      if (slotKey === 'b1') return 'acciaio';
      if (slotKey === 'b2') return 'stile_dom';
      if (slotKey === 'b3') return 'seduzione_std';
      if (slotKey === 'b4') return 'marchio';
      if (slotKey === 'b5') return 'covo';
      return 'presenza_volonta';
    }
    if (slotKey === 'b1') return 'acciaio';
    if (slotKey === 'b2') return currentStance() === 'sub' ? 'stile_sub' : 'stile_dom';
    if (slotKey === 'b3') {
      if (state.genere === 'futa') return 'seduzione_futa';
      if (state.genere === 'uomo' && (state.allowFemboy && ((state.fem || 0) >= 25 || state.classe === 'cortigiano'))) return 'seduzione_sissy';
      return 'seduzione_std';
    }
    if (slotKey === 'b4') return 'marchio';
    if (slotKey === 'b5') return 'covo';
    if (slotKey === 'b6') return (state.cnc || currentStance() === 'switch' || currentStance() === 'sub') ? 'sopravvivenza_cnc' : 'presenza_volonta';
    return 'acciaio';
  }

  function findSkillNode(nodeId) {
    if (!SKILLS_TREE || !SKILLS_TREE.branches) return null;
    for (const br of SKILLS_TREE.branches) {
      for (const [vk, vv] of Object.entries(br.variants || {})) {
        const nd = (vv.nodes || []).find(n => n.id === nodeId);
        if (nd) return { node: nd, slot: br.slot, variant: vk, branchName: vv.nome };
      }
    }
    return null;
  }

  function syncSkillTreeMutations(silent) {
    if (!state || !SKILLS_TREE || !SKILLS_TREE.branches) return 0;
    if (!state.skills) state.skills = { pa: 0, unlocked: [], bonusAwarded: [] };
    if (!Array.isArray(state.skills.unlocked)) state.skills.unlocked = [];
    let refunded = 0;
    const refundedBranches = new Set();
    const keep = [];
    for (const nid of state.skills.unlocked) {
      const info = findSkillNode(nid);
      if (!info) continue;
      const expected = activeSkillBranchForSlot(info.slot);
      if (info.variant !== expected) {
        refunded += info.node.cost || 1;
        refundedBranches.add(info.branchName);
      } else {
        keep.push(nid);
      }
    }
    if (refunded > 0) {
      state.skills.unlocked = keep;
      state.skills.pa = (state.skills.pa || 0) + refunded;
      if (!silent) {
        const msg = '⚡ Ramo Abilità mutato! Rimborsati +' + refunded + ' PA da: ' + Array.from(refundedBranches).join(', ') + '.';
        toast(msg);
        pushFeed({ kind: 'sera', title: '⚡ Mutazione Ramo Abilità', text: 'Il tuo stile è cambiato e il tuo albero si è adattato automaticamente: ti sono stati **rimborsati +' + refunded + ' PA** da **' + Array.from(refundedBranches).join(', ') + '** per ridistribuirli nel nuovo ramo!' });
      }
    }
    return refunded;
  }

  function getSkillBonuses() {
    const out = {
      atk: 0, def: 0, mag: 0, res: 0, spd: 0, ep: 0, hpMax: 0, mpMax: 0, dom: 0,
      atkPct: 0, defPct: 0, magPct: 0, epPct: 0, dmgTakenPct: 0,
      weaponDmgPct: 0, domDmgPct: 0, whipStraponPct: 0, eroticPct: 0, subMovePct: 0,
      ripBonus: 0, breakFree: 0, guardMp: 0, bindExtend: 0, timorePct: 0, shopDisc: 0,
      earlySub: 0, subRegenHp: 0, subRegenMp: 0, chastityDayEp: 0, subXpPct: 0,
      subEpPct: 0, coldDmgTaken: 0, subPenalty: 0, tipsPct: 0, exposedEpPct: 0,
      cageEp: 0, sissySpd: 0, sissyWalkPct: 0, sissyMovePct: 0, seduceEscape: 0,
      seraBondPct: 0, seraEp: 0, seraHeal: 0, seraMp: 0, seraFast: 0, seraCostMp: 0,
      trapRes: 0, trapEsc: 0, bagBonus: 0, wardBonus: 0, covoYieldPct: 0, fluidValPct: 0,
      trainPct: 0, dryStressRed: 0, alchemyBonus: 0, yardYieldPct: 0, combatEneAdd: 0,
      defeatLossRed: 0, vsBoundPct: 0, nonSexDmgPct: 0, weatherRed: 0, travelEneRed: 0,
      lowHpSurge: 0, selfLibTaken: 0, commDomPct: 0, commSubPct: 0, pierceEp: 0
    };
    if (!state || !state.skills || !Array.isArray(state.skills.unlocked)) return out;
    for (const nid of state.skills.unlocked) {
      const info = findSkillNode(nid);
      if (!info || !info.node.fx) continue;
      for (const [k, v] of Object.entries(info.node.fx)) {
        if (typeof out[k] === 'number') out[k] += v;
      }
    }
    // Class passives quick bonuses
    if (state.classe === 'devoto') out.ep += 3;
    if (state.classe === 'cortigiano') { out.ep += 3; out.tipsPct += 25; }
    if (state.classe === 'ombra') { out.spd += 2; }
    if (state.classe === 'inquisitore') { out.timorePct += 20; }
    return out;
  }

  function grantBonusPaOnce(flagKey, amount, reason) {
    ensureV1State();
    if (!state.skills.bonusAwarded) state.skills.bonusAwarded = [];
    if (state.skills.bonusAwarded.includes(flagKey)) return false;
    state.skills.bonusAwarded.push(flagKey);
    state.skills.pa = (state.skills.pa || 0) + (amount || 1);
    toast('⚡ +' + (amount || 1) + ' Punto Abilità Bonus (' + (reason || 'Impresa') + ')!');
    return true;
  }

  function openSkillTreeModal() {
    ensureV1State();
    syncSkillTreeMutations(false);
    if (!SKILLS_TREE || !SKILLS_TREE.branches) {
      openModal('Ramo Abilità', '<div class="m-card">Dati abilità non caricati.</div>');
      return;
    }
    const sk = state.skills;
    const clsPass = (SKILLS_TREE.class_passives && SKILLS_TREE.class_passives[state.classe]) || null;
    const respecCost = Math.max(40, (state.stats.lv || 1) * 20);
    const spentPa = (sk.unlocked || []).reduce((acc, nid) => {
      const info = findSkillNode(nid);
      return acc + (info ? (info.node.cost || 1) : 0);
    }, 0);

    const head =
      '<div class="m-card">' +
        '<div class="m-row"><strong>⚡ Ramo Abilità Dinamico — Lv.' + state.stats.lv + '/50</strong><span class="pill-gold">PA Disponibili: ' + (sk.pa || 0) + ' (Spesi: ' + spentPa + ')</span></div>' +
        '<div class="muted" style="font-size:11.5px">Stance: <b>' + esc(stanceLabel(currentStance())) + '</b> · Genere: <b>' + esc(state.genere.toUpperCase()) + '</b> · Attrazione: <b>' + esc((state.attrazione || 'etero').toUpperCase()) + '</b> · Femminilizzazione: <b>' + (state.fem || 0) + '%</b></div>' +
        '<div class="muted" style="font-size:11px">I rami mutano automaticamente se cambi Stance (Dom ↔ Sub), CNC o Femminilizzazione — con <b>rimborso automatico dei PA spesi</b>!</div>' +
        (clsPass ? '<div class="owned-pill" style="align-self:flex-start">★ Passiva di Classe (' + esc(state.classe_nome) + '): ' + esc(clsPass.nome) + ' — ' + esc(clsPass.desc) + '</div>' : '') +
        '<div class="chip-row"><button type="button" class="btn-sm danger" id="sk-respec"' + (spentPa === 0 || state.stats.oro < respecCost ? ' disabled' : '') + '>↺ Respec Completo da ' + esc(adaptNpcText('Vespera')) + ' (' + respecCost + ' Oro)</button></div>' +
      '</div>';

    const branchesHtml = SKILLS_TREE.branches.map(br => {
      const varKey = activeSkillBranchForSlot(br.slot);
      const bv = br.variants[varKey];
      if (!bv) return '';
      const nodesHtml = (bv.nodes || []).map(nd => {
        const unlocked = sk.unlocked.includes(nd.id);
        const reqOk = !nd.req || sk.unlocked.includes(nd.req);
        const canBuy = !unlocked && reqOk && (sk.pa || 0) >= (nd.cost || 1);
        return '<div class="skill-node' + (unlocked ? ' is-unlocked' : '') + (nd.keystone ? ' is-keystone' : '') + (!unlocked && !reqOk ? ' is-locked' : '') + '">' +
          '<div><strong>' + esc(nd.nome) + '</strong> <span class="pill-muted">T' + nd.tier + ' · ' + nd.cost + ' PA</span><div class="muted" style="font-size:11px">' + esc(nd.desc) + '</div></div>' +
          (unlocked
            ? '<span class="owned-pill">✓ Attiva</span>'
            : '<button type="button" class="btn-sm ok" data-buy-sk="' + nd.id + '"' + (canBuy ? '' : ' disabled') + '>Sblocca (' + nd.cost + ' PA)</button>') +
        '</div>';
      }).join('');
      return '<div class="skill-branch-card">' +
        '<div class="m-row"><strong>' + bv.ico + ' ' + esc(bv.nome) + '</strong><span class="pill-gold">Ramo Attivo</span></div>' +
        '<div class="muted" style="font-size:11px">' + esc(bv.desc) + '</div>' +
        nodesHtml +
      '</div>';
    }).join('');

    openModal('⚡ Abilità & Build Dinamica (Lv.50)', head + branchesHtml);

    $('modal-body').querySelectorAll('[data-buy-sk]').forEach(b => b.onclick = () => {
      const info = findSkillNode(b.dataset.buySk);
      if (!info) return;
      const nd = info.node;
      if (sk.unlocked.includes(nd.id)) return;
      if (nd.req && !sk.unlocked.includes(nd.req)) return;
      if ((sk.pa || 0) < (nd.cost || 1)) return;
      sk.pa -= (nd.cost || 1);
      sk.unlocked.push(nd.id);
      if (nd.fx && nd.fx.hpMax) { state.stats.hp_max += nd.fx.hpMax; state.stats.hp += nd.fx.hpMax; }
      if (nd.fx && nd.fx.mpMax) { state.stats.mp_max += nd.fx.mpMax; state.stats.mp += nd.fx.mpMax; }
      sfx('win'); toast('⚡ Abilità sbloccata: ' + nd.nome + '!');
      autoSave(); renderHud(); openSkillTreeModal();
    });
    if ($('sk-respec')) $('sk-respec').onclick = () => {
      if (spentPa === 0 || state.stats.oro < respecCost) return;
      if (!confirm('Vuoi resettare tutte le abilità spendendo ' + respecCost + ' Oro? Riavrai indietro tutti i ' + spentPa + ' PA.')) return;
      state.stats.oro -= respecCost;
      // Undo flat hpMax/mpMax node additions safely
      for (const nid of sk.unlocked) {
        const info = findSkillNode(nid);
        if (info && info.node.fx && info.node.fx.hpMax) { state.stats.hp_max = Math.max(60, state.stats.hp_max - info.node.fx.hpMax); state.stats.hp = Math.min(state.stats.hp, state.stats.hp_max); }
        if (info && info.node.fx && info.node.fx.mpMax) { state.stats.mp_max = Math.max(20, state.stats.mp_max - info.node.fx.mpMax); state.stats.mp = Math.min(state.stats.mp, state.stats.mp_max); }
      }
      sk.pa = (sk.pa || 0) + spentPa;
      sk.unlocked = [];
      sfx('magic'); toast('↺ Respec completato: +' + spentPa + ' PA rimborsati!');
      autoSave(); renderHud(); openSkillTreeModal();
    };
  }

  // ================= KHARVEN V2.0 STEP 2: PIERCINGS, KEYHOLDER, LUBE & FABBRO =================
  function ensurePiercingState(entity) {
    if (!entity) return;
    if (!entity.piercings || typeof entity.piercings !== 'object') entity.piercings = {};
    if (!Array.isArray(entity.piercingLinks)) entity.piercingLinks = [];
    if (typeof entity.piercingPadlockHolder === 'undefined') entity.piercingPadlockHolder = null;
  }

  function isPiercingCompatible(pDef, entity) {
    if (!pDef || !entity) return false;
    const g = entity.genere || 'uomo';
    if (pDef.anat === 'unisex') return true;
    if (pDef.anat === 'male') return g === 'uomo' || g === 'futa';
    if (pDef.anat === 'female') return g === 'donna';
    return true;
  }

  function getPiercingDef(pId) {
    return (PIERCINGS && PIERCINGS.items) ? (PIERCINGS.items.find(x => x.id === pId) || null) : null;
  }

  function hasPiercing(entity, pId) {
    return !!(entity && entity.piercings && entity.piercings[pId]);
  }

  function isPiercingFresh(entity, pId) {
    if (!hasPiercing(entity, pId)) return false;
    const now = (state && typeof state.totalMin === 'number') ? state.totalMin : 0;
    return (entity.piercings[pId].freshUntil || 0) > now;
  }

  function hasHealedPiercing(entity, pId) {
    return hasPiercing(entity, pId) && !isPiercingFresh(entity, pId);
  }

  function piercingFreshRemainingTxt(entity, pId) {
    if (!isPiercingFresh(entity, pId)) return '';
    const now = (state && typeof state.totalMin === 'number') ? state.totalMin : 0;
    const rem = Math.max(1, Math.ceil((entity.piercings[pId].freshUntil || 0) - now));
    const h = Math.floor(rem / 60), m = rem % 60;
    return h > 0 ? (h + 'h ' + m + 'm') : (m + ' min');
  }

  function canEquipItemWithPiercings(item, entity) {
    if (!item || !item.reqPiercing || !item.reqPiercing.length) return { ok: true };
    ensurePiercingState(entity);
    const missing = [];
    const fresh = [];
    for (const pid of item.reqPiercing) {
      const pd = getPiercingDef(pid);
      const pName = pd ? pd.nome.split(' (')[0] : pid;
      if (!hasPiercing(entity, pid)) missing.push(pName);
      else if (isPiercingFresh(entity, pid)) fresh.push(pName + ' (' + piercingFreshRemainingTxt(entity, pid) + ')');
    }
    if (missing.length) return { ok: false, reason: 'Richiede piercing: ' + missing.join(', ') + ' (vai in Ambulatorio!)' };
    if (fresh.length) return { ok: false, reason: 'Piercing ancora Freschi (impossibile agganciare): ' + fresh.join(', ') };
    return { ok: true };
  }

  function canApplyPiercingLink(linkDef, entity) {
    if (!linkDef || !entity) return { ok: false, reason: 'Dati non validi.' };
    ensurePiercingState(entity);
    const g = entity.genere || 'uomo';
    if (linkDef.anat === 'male' && g === 'donna') return { ok: false, reason: 'Incompatibile con anatomia femminile.' };
    if (linkDef.anat === 'female' && (g === 'uomo' || g === 'futa')) return { ok: false, reason: 'Richiede anatomia femminile (no uomo/futa).' };
    if (linkDef.reqCollar && !(entity.equip && entity.equip.collo)) return { ok: false, reason: 'Richiede un Collare indossato.' };
    for (const pid of (linkDef.req || [])) {
      const pd = getPiercingDef(pid);
      const pName = pd ? pd.nome.split(' (')[0] : pid;
      if (!hasPiercing(entity, pid)) return { ok: false, reason: 'Manca piercing: ' + pName };
      if (isPiercingFresh(entity, pid)) return { ok: false, reason: pName + ' ancora Fresco (' + piercingFreshRemainingTxt(entity, pid) + ')!' };
    }
    if (linkDef.reqAny && linkDef.reqAny.length) {
      const anyHealed = linkDef.reqAny.some(pid => hasHealedPiercing(entity, pid));
      const anyFresh = linkDef.reqAny.some(pid => isPiercingFresh(entity, pid));
      if (!anyHealed) {
        const names = linkDef.reqAny.map(pid => (getPiercingDef(pid)?.nome || pid).split(' (')[0]).join(' / ');
        return { ok: false, reason: anyFresh ? ('Uno dei piercing (' + names + ') è ancora Fresco!') : ('Serve almeno uno tra: ' + names) };
      }
    }
    return { ok: true };
  }

  function calcPiercingMods(entity) {
    const m = { ep: 0, res: 0, ctrl: 0, lib_gen: 0, stress: 0, freshCount: 0 };
    if (!entity || !PIERCINGS) return m;
    ensurePiercingState(entity);
    for (const pid of Object.keys(entity.piercings)) {
      const pd = getPiercingDef(pid);
      if (!pd) continue;
      m.ep += pd.ep || 0;
      m.res += pd.res || 0;
      if (isPiercingFresh(entity, pid)) {
        m.freshCount += 1;
        m.lib_gen += 12;
        m.stress += 4;
      }
    }
    for (const lid of (entity.piercingLinks || [])) {
      const ld = (PIERCINGS.links || []).find(x => x.id === lid);
      if (!ld) continue;
      m.ep += ld.ep || 0;
      m.ctrl += ld.ctrl || 0;
      m.lib_gen += ld.lib_gen || 0;
    }
    return m;
  }

  function getLubeInventoryCount() {
    if (!state) return 0;
    const sources = [state.bag || []];
    // Baule linked automatically when at Covo (full tie-in ready for Step 4 too!)
    if (state.hub === 'covo_sotterraneo') sources.push(state.baule || []);
    let tot = 0;
    for (const src of sources) {
      for (const b of src) {
        const it = CAT_MAP[b.id];
        if (it && it.lube_doses && b.qty > 0) tot += b.qty * it.lube_doses;
      }
    }
    return tot;
  }

  function keyholderDisplayName(kh) {
    if (!kh) return 'Tu (Chiave Libera)';
    if (kh === 'sera') return 'Sera (Demone del Marchio)';
    if (kh === 'ottavia') return adaptNpcText('Ottavia');
    if (kh === 'vespera') return adaptNpcText('Vespera');
    if (String(kh).startsWith('enemy:')) {
      const eid = String(kh).slice(6);
      const sd = STORY && STORY.scontri ? STORY.scontri[eid] : null;
      return sd ? ('Nemico (' + sd.nome.split('—')[0].trim() + ')') : 'Nemico';
    }
    return String(kh);
  }

  function openKeyholderChoiceModal(item, onChoose) {
    const html =
      '<div class="m-card">' +
        '<div class="m-row"><strong>🔒 Chi detiene la Chiave di ' + esc(item.nome) + '?</strong><span class="pill-gold">Keyholder</span></div>' +
        '<div class="muted" style="font-size:12px">Se consegni la chiave a qualcuno, non potrai togliere la castità da solo finché non superi la sua <b>via obbediente</b> (o non paghi il <b>Fabbro Clandestino</b> di notte — con rischio!).</div>' +
      '</div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-sm ok" data-kh="self">🔑 La tengo io (Libera)</button>' +
        (state.sera.sveglia ? '<button type="button" class="btn-crimson" data-kh="sera">🦇 Consegna a Sera</button>' : '') +
        '<button type="button" class="btn-sm pink" data-kh="ottavia">🍺 Consegna a ' + esc(adaptNpcText('Ottavia')) + '</button>' +
        '<button type="button" class="btn-sm pink" data-kh="vespera">🩺 Consegna a ' + esc(adaptNpcText('Vespera')) + '</button>' +
      '</div>';
    openModal('🔑 Scelta del Keyholder', html);
    $('modal-body').querySelectorAll('[data-kh]').forEach(b => b.onclick = () => {
      const v = b.dataset.kh;
      if (onChoose) onChoose(v === 'self' ? null : v);
    });
  }

  function openPiercingStudioModal(targetType, targetId) {
    ensureV1State();
    if (!PIERCINGS || !PIERCINGS.items) { openModal('Studio Piercing', '<div class="m-card">Dati piercing non caricati.</div>'); return; }
    pierceTargetType = targetType || pierceTargetType || 'pg';
    pierceTargetId = pierceTargetType === 'pg' ? null : (targetId || pierceTargetId || (state.prigioniere[0] && state.prigioniere[0].id));
    const isPg = pierceTargetType === 'pg';
    const target = isPg ? state : (state.prigioniere || []).find(p => p.id === pierceTargetId);
    if (!target) { pierceTargetType = 'pg'; return openPiercingStudioModal('pg', null); }
    ensurePiercingState(target);

    const whoRow = '<div class="m-card">' +
      '<div class="m-row"><strong>💎 Studio Piercing Intimi — ' + esc(adaptNpcText('Vespera')) + '</strong><span class="pill-gold">Oro: ' + state.stats.oro + '</span></div>' +
      '<div class="muted" style="font-size:11.5px">Scegli su chi eseguire il piercing. Ogni foro resta <b>Fresco (12–24h)</b>: niente pesi, catene, lucchetti o gabbia PA / Scudo di Castità finché non guarisce!</div>' +
      '<div class="chip-row">' +
        '<button type="button" class="chip' + (isPg ? ' active' : '') + '" data-pt="pg">✦ Protagonista (' + esc(state.nome) + ' · ' + esc(state.genere) + ')</button>' +
        (state.prigioniere || []).map(p => '<button type="button" class="chip' + (!isPg && p.id === target.id ? ' active' : '') + '" data-pt="sub" data-pid="' + p.id + '">⛓ ' + esc(p.nome.split(',')[0]) + ' (' + esc(p.genere || 'donna') + ')</button>').join('') +
      '</div></div>';

    const compatible = PIERCINGS.items.filter(pd => isPiercingCompatible(pd, target));
    const cardsHtml = '<div class="pierce-grid">' + compatible.map(pd => {
      const has = hasPiercing(target, pd.id);
      const fresh = isPiercingFresh(target, pd.id);
      const price = effectivePrice(pd.costo);
      const badge = fresh
        ? '<span class="fresh-pill">⏳ Fresco ' + piercingFreshRemainingTxt(target, pd.id) + '</span>'
        : (has ? '<span class="owned-pill">✓ Guarito</span>' : '<span class="pill-gold">' + price + ' Oro</span>');
      return '<div class="pierce-card' + (fresh ? ' is-fresh' : (has ? ' is-healed' : '')) + (pd.estremo ? ' is-extreme' : '') + '">' +
        '<div class="m-row"><strong>' + esc(pd.nome) + '</strong>' + badge + '</div>' +
        '<div class="buff-txt">+' + pd.ep + ' EP' + (pd.res ? ', +' + pd.res + ' RES' : '') + ' · Dolore: ' + pd.dolore + ' · Guarigione: ' + pd.healHours + 'h' + (pd.estremo ? ' · <b style="color:#fda4af">ESTREMO</b>' : '') + '</div>' +
        '<div class="muted" style="font-size:11px">' + esc(pd.desc) + '</div>' +
        (has
          ? '<span class="muted" style="font-size:10.5px">Già presente su ' + esc(isPg ? state.nome : target.nome.split(',')[0]) + '</span>'
          : '<button type="button" class="btn-crimson" data-do-pierce="' + pd.id + '"' + (state.stats.oro < price ? ' disabled' : '') + '>Esegui Piercing (' + price + ' Oro)</button>') +
      '</div>';
    }).join('') + '</div>';

    openModal('💎 Studio Piercing Intimi (24 Tipi)', whoRow + cardsHtml);
    $('modal-body').querySelectorAll('[data-pt]').forEach(b => b.onclick = () => openPiercingStudioModal(b.dataset.pt, b.dataset.pid || null));
    $('modal-body').querySelectorAll('[data-do-pierce]').forEach(b => b.onclick = () => {
      const pd = getPiercingDef(b.dataset.doPierce);
      if (!pd) return;
      const price = effectivePrice(pd.costo);
      if (state.stats.oro < price || hasPiercing(target, pd.id)) return;
      state.stats.oro -= price;
      startPiercingPainScene(pd, target, isPg);
    });
  }

  function startPiercingPainScene(pd, target, isPg) {
    const V = adaptNpcText('Vespera');
    const T = isPg ? state.nome : target.nome.split(',')[0];
    const steps = (pd.scene && pd.scene.length) ? pd.scene : [
      V + ' prepara lo strumento sterile davanti a ' + T + '.',
      'L\'ago attraversa la pelle con un bruciore secco che strappa un gemito a ' + T + '!',
      'Il gioiello è inserito: stato **Fresco (' + pd.healHours + 'h)**.'
    ];
    let idx = 0;
    const renderStep = () => {
      const raw = steps[idx].replace(/\{V\}/g, V).replace(/\{T\}/g, T);
      const isLast = idx >= steps.length - 1;
      openModal('💎 Perforazione: ' + pd.nome + ' (' + (idx + 1) + '/' + steps.length + ')',
        '<div class="defeat-phase-box">' +
          '<div class="m-row"><strong>' + esc(idx === 0 ? 'Fase 1 · Preparazione & Pinza' : (idx === 1 ? 'Fase 2 · Perforazione & Dolore' : 'Fase 3 · Gioiello & Stato Fresco')) + '</strong><span class="fresh-pill">Dolore: ' + pd.dolore + ' · ' + pd.healHours + 'h Fresco</span></div>' +
          '<div class="scene-desc" style="font-size:15px">' + fmtProse(raw, target.genere || 'uomo') + '</div>' +
        '</div>' +
        '<div class="chip-row">' +
          (isLast
            ? '<button type="button" class="btn-crimson" id="prc-done">Concludi &amp; Torna allo Studio</button>'
            : '<button type="button" class="btn-crimson" id="prc-next">' + (idx === 0 ? 'Stringi i denti (Fora!) →' : 'Chiudi il gioiello →') + '</button>') +
        '</div>'
      );
      if ($('prc-next')) $('prc-next').onclick = () => { sfx('hit'); idx += 1; renderStep(); };
      if ($('prc-done')) $('prc-done').onclick = () => {
        ensurePiercingState(target);
        target.piercings[pd.id] = { freshUntil: (state.totalMin || 0) + (pd.healHours || 14) * 60, estremo: !!pd.estremo };
        advanceMinutes(25, true);
        if (isPg) {
          state.stats.hp = Math.max(10, state.stats.hp - Math.round((pd.dolore || 18) * 0.45));
          state.stats.libido = clamp(state.stats.libido + (pd.estremo ? 18 : 10), 0, state.stats.libido_max);
          awardPgSubTrain('dolore', pd.estremo ? 55 : 30);
        } else {
          target.stress = clamp((target.stress || 0) + Math.round((pd.dolore || 18) * 0.6), 0, 100);
          target.obbedienza = clamp((target.obbedienza || 40) + (pd.estremo ? 6 : 3), 0, 100);
          target.trainBonusVal = Math.min(350, (target.trainBonusVal || 0) + (pd.estremo ? 45 : 22));
        }
        sfx('win');
        toast('💎 Eseguito ' + pd.nome + ' su ' + T + '! (Fresco per ' + pd.healHours + 'h)');
        autoSave(); renderHud();
        openPiercingStudioModal(isPg ? 'pg' : 'sub', isPg ? null : target.id);
      };
    };
    renderStep();
  }

  function openFabbroModal() {
    ensureV1State();
    if (!isNightTime()) {
      openActivityBlockedModal('Fabbro Clandestino Chiuso', 'Il **Fabbro & Serraturiere dei Vicoli** lavora solo col favore del buio (**18:00–05:59**).', { needNight: true, retryFn: openFabbroModal });
      return;
    }
    const lockedCast = state.equip && state.equip.castita && state.chastityKeyHolder;
    const lockedLabia = (state.piercingLinks || []).includes('link_labia_padlock') && state.piercingPadlockHolder;
    const fabItems = CATALOG.filter(it => it.shop === 'fabbro');

    const cutHtml =
      '<div class="fabbro-card">' +
        '<div class="m-row"><strong>🔨 Taglio Lucchetti senza Chiave</strong><span class="fresh-pill">25% Rischio Fallimento!</span></div>' +
        '<div class="muted" style="font-size:12px">Il vecchio fabbro taglia gabbie, cinture, scudi o lucchetti labiali senza fare domande — ma la tenaglia può scivolare (<b>25% danno HP e denaro perso</b>) e <b>chi detiene la chiave si infurierà!</b></div>' +
        (lockedCast
          ? '<div class="set-row"><div><b>' + esc(CAT_MAP[state.equip.castita] ? CAT_MAP[state.equip.castita].nome : state.equip.castita) + '</b><div class="muted" style="font-size:11px">Chiave in mano a: ' + esc(keyholderDisplayName(state.chastityKeyHolder)) + '</div></div><button type="button" class="btn-crimson" id="fb-cut-cast"' + (state.stats.oro < 75 ? ' disabled' : '') + '>Taglia (75 Oro)</button></div>'
          : '<div class="muted" style="font-size:11.5px">Nessuna castità bloccata da terzi al momento.</div>') +
        (lockedLabia
          ? '<div class="set-row"><div><b>Lucchetto Labiale Diretto</b><div class="muted" style="font-size:11px">Chiave in mano a: ' + esc(keyholderDisplayName(state.piercingPadlockHolder)) + '</div></div><button type="button" class="btn-crimson" id="fb-cut-labia"' + (state.stats.oro < 65 ? ' disabled' : '') + '>Taglia (65 Oro)</button></div>'
          : '') +
      '</div>';

    const shopHtml = '<div class="m-card"><strong>Lucchetti &amp; Rinforzi del Fabbro</strong>' +
      fabItems.map(it => {
        const pr = effectivePrice(it.prezzo);
        return '<div class="set-row"><div><b>' + esc(it.nome) + '</b><div class="muted" style="font-size:11px">' + esc(it.desc) + '</div></div>' +
          '<button type="button" class="btn-sm ok" data-fb-buy="' + it.id + '"' + (state.stats.oro < pr ? ' disabled' : '') + '>Compra (' + pr + ' Oro)</button></div>';
      }).join('') + '</div>';

    openModal('🔨 Fabbro & Serraturiere Clandestino', cutHtml + shopHtml);

    const doCut = (cost, holder, onSuccess) => {
      if (state.stats.oro < cost) return;
      state.stats.oro -= cost;
      advanceMinutes(25, true);
      if (Math.random() < 0.25) {
        state.stats.hp = Math.max(8, state.stats.hp - 16);
        sfx('hit');
        toast('⚠ La tenaglia è scivolata! (-16 HP, -' + cost + ' Oro) — il lucchetto regge ancora!');
        pushFeed({ kind: 'enemy', title: '🔨 Fallimento dal Fabbro!', text: 'Le cesoie scivolano sul metallo lucido lasciandoti un taglio bruciante (**-16 HP**). Il fabbro sputa per terra: «Troppo duro… se vuoi ci riprovo, ma ripaghi.»' });
      } else {
        onSuccess();
        if (holder === 'sera') {
          state.sera.fiducia = Math.max(0, state.sera.fiducia - 18);
          state.sera.pendingRevenge = state.genere === 'donna' ? 'cintura_castita' : 'gabbia_castita';
          toast('⚠ Sera ha sentito spezzarsi il suo lucchetto! (-18 Fiducia, vendetta in arrivo!)');
        } else if (holder === 'ottavia' && state.ottavia) {
          state.ottavia.affetto = Math.max(0, (state.ottavia.affetto || 0) - 15);
          toast('⚠ ' + adaptNpcText('Ottavia') + ' non prenderà bene il taglio del lucchetto (-15 Affetto)!');
        }
        sfx('win');
      }
      autoSave(); renderHud(); openFabbroModal();
    };

    if ($('fb-cut-cast')) $('fb-cut-cast').onclick = () => doCut(75, state.chastityKeyHolder, () => {
      const old = state.equip.castita;
      state.equip.castita = null;
      state.chastityKeyHolder = null;
      state.chastityDays = 0;
      if (old) addBag(old, 1);
      toast('🔓 Castità tagliata dal Fabbro!');
    });
    if ($('fb-cut-labia')) $('fb-cut-labia').onclick = () => doCut(65, state.piercingPadlockHolder, () => {
      state.piercingLinks = (state.piercingLinks || []).filter(x => x !== 'link_labia_padlock');
      state.piercingPadlockHolder = null;
      toast('🔓 Lucchetto Labiale tagliato dal Fabbro!');
    });
    $('modal-body').querySelectorAll('[data-fb-buy]').forEach(b => b.onclick = () => {
      const it = CAT_MAP[b.dataset.fbBuy];
      if (!it) return;
      const pr = effectivePrice(it.prezzo);
      if (state.stats.oro < pr) return;
      state.stats.oro -= pr;
      addBag(it.id, 1);
      sfx('equip'); toast('Acquistato dal Fabbro: ' + it.nome);
      autoSave(); renderHud(); openFabbroModal();
    });
  }

  // ================= KHARVEN V2.0 STEP 3: DAMAGED CLOTHES, TAILOR & GENDER FILTER =================
  function ensureDamageState() {
    if (!state) return;
    if (!state.damagedEquip || typeof state.damagedEquip !== 'object') state.damagedEquip = {};
    if (!state.damagedWardrobe || typeof state.damagedWardrobe !== 'object') state.damagedWardrobe = {};
  }

  function isEquipSlotDamaged(sl) {
    return !!(state && state.damagedEquip && state.damagedEquip[sl] && state.equip && state.equip[sl]);
  }

  function hasAnyDamagedWorn() {
    return ['torace', 'intimo', 'gambe', 'calzature'].some(sl => isEquipSlotDamaged(sl));
  }

  function repairCostFor(itemId) {
    const it = CAT_MAP[itemId];
    return Math.max(5, Math.round(((it && it.prezzo) || 25) * 0.20));
  }

  function hasFreeTailorAtCovo() {
    if (!state || state.hub !== 'covo_sotterraneo') return false;
    const hasGreta = (state.prigioniere || []).some(p => p.id === 'sch_greta');
    const hasSpecchi = state.covo && Array.isArray(state.covo.stanze) && state.covo.stanze.includes('sala_specchi');
    return hasGreta || hasSpecchi;
  }

  function getDamagedList() {
    ensureDamageState();
    ensureStep5State();
    const out = [];
    for (const [sl, isDmg] of Object.entries(state.damagedEquip)) {
      if (isDmg && state.equip && state.equip[sl]) {
        const id = state.equip[sl];
        out.push({ where: 'worn', slot: sl, id, qty: 1, cost: repairCostFor(id) });
      }
    }
    for (const [id, qty] of Object.entries(state.damagedWardrobe)) {
      if (qty > 0 && wardrobeQty(id) > 0) {
        out.push({ where: 'wardrobe', slot: null, id, qty: Math.min(qty, wardrobeQty(id)), cost: repairCostFor(id) });
      }
    }
    return out;
  }

  function openTailorModal(freeMode) {
    ensureV1State();
    const isFree = !!freeMode || hasFreeTailorAtCovo();
    const list = getDamagedList();
    const totCost = isFree ? 0 : list.reduce((acc, x) => acc + x.cost * x.qty, 0);

    const head =
      '<div class="tailor-card">' +
        '<div class="m-row"><strong>🧵 ' + (isFree ? 'Tavolo da Cucito del Covo (Riparazione GRATIS!)' : 'Sarto dei Canali — Riparazione Abiti Strappati') + '</strong><span class="pill-gold">Oro: ' + state.stats.oro + '</span></div>' +
        '<div class="muted" style="font-size:12px">' +
          (isFree
            ? 'Grazie a <b>Greta</b> o alla <b>Sala Specchi &amp; Camerino</b> puoi ricucire gratis ogni capo danneggiato!'
            : 'Gli abiti strappati in una lotta vinta non sono persi: finché sono <b>⚠ Strappati</b> contano come <b>Scomposti</b> e dimezzano la DEF. Il sarto li ripara al 20% del prezzo.') +
        '</div>' +
        (list.length
          ? '<div><button type="button" class="btn-crimson" id="tl-rep-all"' + (!isFree && state.stats.oro < totCost ? ' disabled' : '') + '>' + (isFree ? '🧵 Ripara Tutto GRATIS (' + list.length + ' tipi)' : '🧵 Ripara Tutto (' + totCost + ' Oro)') + '</button></div>'
          : '') +
      '</div>';

    const rows = list.length ? list.map((x, idx) => {
      const it = CAT_MAP[x.id];
      const c = isFree ? 0 : x.cost;
      return '<div class="set-row"><div><b>' + esc(it ? it.nome : x.id) + (x.qty > 1 ? ' ×' + x.qty : '') + '</b> <span class="dmg-pill">⚠ Strappato' + (x.where === 'worn' ? ' · Indosso' : ' · Scorta') + '</span>' +
        '<div class="muted" style="font-size:11px">' + (isFree ? 'Riparazione gratuita nel Covo' : ('Costo sarto: ' + c + ' Oro per capo')) + '</div></div>' +
        '<button type="button" class="btn-sm ok" data-tl-fix="' + idx + '"' + (!isFree && state.stats.oro < c ? ' disabled' : '') + '>' + (isFree ? 'Ripara Gratis' : 'Ripara (' + c + 'g)') + '</button></div>';
    }).join('') : '<div class="m-card">Tutti i tuoi vestiti sono integri e perfetti!</div>';

    openModal('🧵 Sarto & Riparazione Vestiti', head + rows);
    if ($('tl-rep-all')) $('tl-rep-all').onclick = () => {
      if (!isFree && state.stats.oro < totCost) return;
      state.stats.oro -= totCost;
      state.damagedEquip = {};
      state.damagedWardrobe = {};
      sfx('win'); toast('🧵 Tutti gli abiti strappati sono stati riparati!');
      autoSave(); renderHud(); openTailorModal(freeMode);
    };
    $('modal-body').querySelectorAll('[data-tl-fix]').forEach(b => b.onclick = () => {
      const x = list[parseInt(b.dataset.tlFix, 10)];
      if (!x) return;
      const c = isFree ? 0 : x.cost;
      if (!isFree && state.stats.oro < c) return;
      state.stats.oro -= c;
      if (x.where === 'worn') {
        delete state.damagedEquip[x.slot];
      } else {
        const cur = state.damagedWardrobe[x.id] || 0;
        if (cur <= 1) delete state.damagedWardrobe[x.id];
        else state.damagedWardrobe[x.id] = cur - 1;
      }
      sfx('equip'); toast('🧵 Riparato: ' + (CAT_MAP[x.id] ? CAT_MAP[x.id].nome : x.id));
      autoSave(); renderHud(); openTailorModal(freeMode);
    });
  }

  function wardrobeQty(id) {
    const f = (state && state.wardrobe ? state.wardrobe : []).find(w => w.id === id);
    return f ? f.qty : 0;
  }

  function itemMatchesGenderFilter(it, gf) {
    if (!it) return false;
    const gt = it.gender_tag || 'unisex';
    if (gf === 'all') return true;
    if (gf === 'auto') {
      if (!state || state.genere === 'futa') return true;
      if (state.genere === 'uomo' && state.allowFemboy && it.femboy) return true;
      return gt === state.genere || gt === 'unisex';
    }
    return gt === gf;
  }

  function genderTagPill(gt) {
    if (gt === 'uomo') return '<span class="g-pill g-uomo">♂ Uomo</span>';
    if (gt === 'donna') return '<span class="g-pill g-donna">♀ Donna</span>';
    return '<span class="g-pill g-unisex">⚧ Unisex</span>';
  }

  // ================= KHARVEN V2.0 STEP 4: BAULE AUTO-LINK, 5 CHARACTERS, AUTO SUB CLINIC & SERVICES =================
  const SUB_CHAR_KEYS = ['Ribelle', 'Timida', 'Masochista', 'Provocante', 'Stoica'];
  const SUB_CHAR_MAP = {
    prig_nira: 'Provocante', prig_vex: 'Ribelle', prig_rossa: 'Masochista', prig_kora: 'Provocante',
    prig_leda: 'Stoica', prig_vael: 'Ribelle', sch_loren: 'Timida', sch_kuro: 'Masochista',
    sch_elena: 'Stoica', sch_mira: 'Ribelle', sch_selene: 'Timida', sch_dante: 'Stoica',
    sch_kiara: 'Provocante', sch_milo: 'Timida', sch_iris: 'Timida', sch_branko: 'Stoica',
    sch_nina: 'Masochista', sch_valerio: 'Timida', sch_vera: 'Ribelle', sch_tobia: 'Masochista',
    sch_clelia: 'Provocante', sch_soren: 'Stoica', sch_gaia: 'Ribelle', sch_nico: 'Provocante',
    sch_greta: 'Timida', sch_alessio: 'Ribelle', sch_noemi: 'Stoica', sch_yuri: 'Masochista',
    sch_amara: 'Stoica', sch_rocco: 'Stoica', sch_bianca: 'Provocante', sch_liam: 'Timida',
    sch_sasha: 'Ribelle', sch_matteo: 'Ribelle', sch_morgana: 'Provocante', sch_elias: 'Provocante'
  };

  function getSubCharacter(p) {
    if (!p) return 'Ribelle';
    if (p.carattere && SUB_CHAR_KEYS.includes(p.carattere)) return p.carattere;
    if (p.id && SUB_CHAR_MAP[p.id]) { p.carattere = SUB_CHAR_MAP[p.id]; return p.carattere; }
    let h = 0;
    const s = String(p.id || p.nome || 'sub');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    p.carattere = SUB_CHAR_KEYS[h % SUB_CHAR_KEYS.length];
    return p.carattere;
  }

  function isAtCovo() {
    if (!state) return false;
    return state.hub === 'covo_sotterraneo' || String(state.hub || '').startsWith('covo_');
  }

  function bauleQty(id) {
    if (!state || !Array.isArray(state.baule)) return 0;
    const f = state.baule.find(x => x.id === id);
    return f ? f.qty : 0;
  }

  function addToBaule(id, qty) {
    if (!state) return;
    if (!Array.isArray(state.baule)) state.baule = [];
    const add = qty || 1;
    const ex = state.baule.find(x => x.id === id);
    if (ex) ex.qty += add; else state.baule.push({ id, qty: add });
  }

  function removeFromBaule(id, qty) {
    if (!state || !Array.isArray(state.baule)) return false;
    const n = qty || 1;
    const ex = state.baule.find(x => x.id === id);
    if (!ex || ex.qty < n) return false;
    ex.qty -= n;
    if (ex.qty <= 0) state.baule = state.baule.filter(x => x.id !== id);
    return true;
  }

  // Unified available qty & take/return that seamlessly uses Baule when inside Covo!
  function availEquipQty(id) {
    return bagQty(id) + (isAtCovo() ? bauleQty(id) : 0);
  }

  function takeEquipItem(id, qty) {
    const n = qty || 1;
    if (bagQty(id) >= n) return removeBag(id, n);
    if (isAtCovo() && bauleQty(id) >= n) return removeFromBaule(id, n);
    return false;
  }

  function returnUnequipItem(id, isPgTarget) {
    if (!id) return;
    // Unequipping a Sub while at Covo stores neatly into Baule so travel bag never overflows!
    if (!isPgTarget && isAtCovo()) addToBaule(id, 1);
    else addBag(id, 1);
  }

  function mergedEquipSourceList(slotTab) {
    const map = {};
    const primary = slotTab === 'vestiario' ? (state.wardrobe || []) : (state.bag || []);
    for (const b of primary) {
      if (b.qty > 0) map[b.id] = { id: b.id, qty: b.qty, fromBaule: false };
    }
    if (isAtCovo()) {
      for (const b of (state.baule || [])) {
        if (b.qty <= 0) continue;
        if (map[b.id]) map[b.id].qty += b.qty;
        else map[b.id] = { id: b.id, qty: b.qty, fromBaule: true };
      }
    }
    return Object.values(map);
  }

  // ---- AUTONOMOUS SUB CLINICAL VISIT (ZERO PLAYER CHOICE ON PROCEDURES!) ----
  function startAutoSubClinicVisit(location) {
    ensureV1State();
    if (!CLINIC_SUB_VISITS || !CLINIC_SUB_VISITS.scenarios) {
      toast('Archivio visite Sub non caricato!');
      return;
    }
    setMusic('intimate');
    const g = state.genere || 'uomo';
    const eligible = CLINIC_SUB_VISITS.scenarios.filter(sc => {
      if (sc.anat === 'female' && g !== 'donna') return false;
      if (sc.anat === 'male' && g === 'donna') return false;
      if (sc.who === 'both' && !state.sera.sveglia) return false;
      return true;
    });
    const sc = eligible[Math.floor(Math.random() * eligible.length)] || CLINIC_SUB_VISITS.scenarios[0];
    const V = adaptNpcText('Vespera');
    let phaseIdx = 0;
    const logParas = [];
    let extraLib = 0;
    let extraDs = 0;

    // If Sera intrudes, she can also autonomously shift demon form!
    if (sc.who === 'both' && state.sera.sveglia) maybeSeraAutonomousShift(true);
    const seraFd = getSeraFormDef();

    const pushPhase = () => {
      const raw = (sc.phases[phaseIdx] || '').replace(/\{V\}/g, V);
      logParas.push(resolveGen(raw, g));
    };
    pushPhase();

    const renderAutoVisit = () => {
      const isLast = phaseIdx >= sc.phases.length - 1;
      const bodyLog = '<div class="clinic-auto-box" style="max-height:44dvh;overflow-y:auto">' +
        '<div class="m-row"><strong>🔒 ' + esc(sc.title) + '</strong><span class="pill-gold">Fase ' + (phaseIdx + 1) + '/' + sc.phases.length + ' · ' + esc(sc.tag) + '</span></div>' +
        (sc.who === 'both' ? '<div class="muted" style="font-size:11px">Operatori: <b>' + esc(V) + '</b> + <b>Sera (' + esc(seraFd.bigLabel) + ')</b> · Nessun controllo da parte tua!</div>' : '<div class="muted" style="font-size:11px">Operatore: <b>' + esc(V) + '</b> · Sei legato sulle staffe e decidi solo come reagire emotivamente!</div>') +
        logParas.map(p => '<div class="scene-desc" style="font-size:14.5px;margin:0">' + fmtProse(p, g) + '</div>').join('') +
      '</div>';

      const ctrl = isLast
        ? '<button type="button" class="btn-crimson w-full" id="asv-finish">Concludi Visita &amp; Scendi dalle Staffe →</button>'
        : '<div class="m-card"><strong>Sei legato — Scegli solo la tua reazione emotiva (non controlli gli strumenti!)</strong><div class="chip-row">' +
            (CLINIC_SUB_VISITS.reactions || []).map(rx => '<button type="button" class="btn-sm pink" data-asv-rx="' + rx.id + '">' + esc(rx.lbl) + '</button>').join('') +
          '</div></div>';

      openModal('🩺 Visita Clinica da Sub (A Sorpresa)', bodyLog + ctrl);
      $('modal-body').querySelectorAll('[data-asv-rx]').forEach(b => b.onclick = () => {
        const rx = (CLINIC_SUB_VISITS.reactions || []).find(x => x.id === b.dataset.asvRx);
        if (rx) {
          extraLib += rx.lib || 0;
          extraDs += rx.ds || 0;
          logParas.push('*' + rx.note + '*');
        }
        sfx('click');
        phaseIdx += 1;
        pushPhase();
        renderAutoVisit();
      });
      if ($('asv-finish')) $('asv-finish').onclick = () => {
        const fx = sc.effects || {};
        advanceMinutes(45, true);
        const badges = [];
        if (location === 'ambulatorio' && fx.oro) { state.stats.oro += fx.oro; badges.push('+' + fx.oro + ' Oro'); }
        if (fx.hp) { state.stats.hp = clamp(state.stats.hp + fx.hp, 1, state.stats.hp_max); badges.push('+' + fx.hp + ' HP'); }
        if (fx.igiene) { state.survival.igiene = 100; badges.push('Igiene 100%'); }
        const totLib = (fx.libido || 25) + extraLib;
        state.stats.libido = clamp(state.stats.libido + totLib, 0, state.stats.libido_max);
        badges.push('+' + totLib + ' Voglia');
        state.stats.dom_sub = clamp(state.stats.dom_sub - 4 + extraDs, -50, 50);
        if (fx.subArea && fx.subXp) awardPgSubTrain(fx.subArea, fx.subXp, badges);
        if (fx.seraFid && state.sera.sveglia) { state.sera.fiducia = clamp(state.sera.fiducia + fx.seraFid, 0, 100); state.sera.dominio = clamp((state.sera.dominio || 25) + (fx.seraDom || 4), 0, 100); badges.push('+' + fx.seraFid + ' Fiducia Sera'); }
        // Surprise chastity lock by Vespera/Vespero or Sera!
        if (fx.canLockChastity && !state.equip.castita && Math.random() < 0.38) {
          const cid = g === 'donna' ? 'cintura_castita' : 'gabbia_castita';
          if (CAT_MAP[cid] && isItemCompatible(CAT_MAP[cid], state)) {
            state.equip.castita = cid;
            state.chastityKeyHolder = (sc.who === 'both' && Math.random() < 0.5) ? 'sera' : 'vespera';
            state.chastityDays = 0;
            state.chastityLastDay = currentDayNumber();
            badges.push('🔒 Chiuso in Castità (Chiave: ' + keyholderDisplayName(state.chastityKeyHolder) + '!)');
          }
        }
        state.vesperaAff = clamp((state.vesperaAff || 0) + 12, 0, 100);
        syncSkillTreeMutations(false);
        closeModal(); setMusic('hub'); sfx('win');
        setEvent('Referto Visita Sub — ' + sc.title, 'Sei stato esaminato e usato senza scelta sulle staffe di **' + V + '**. Il corpo freme ancora del ricordo clinico.', badges);
        autoSave(); renderHud();
      };
    };
    renderAutoVisit();
  }

  // ---- LACTATION SERUM, VACUUM PUMPS & FEMINIZATION STUDIO ----
  function openClinicServicesModal(targetType, targetId) {
    ensureV1State();
    if (!CLINIC_SERVICES) { toast('Servizi clinici non caricati.'); return; }
    const isPg = (targetType || 'pg') === 'pg';
    const target = isPg ? state : (state.prigioniere || []).find(p => p.id === targetId);
    if (!target) return openClinicServicesModal('pg', null);
    if (!target.pumps) target.pumps = [];
    const V = adaptNpcText('Vespera');
    const T = isPg ? state.nome : target.nome.split(',')[0];
    const disc = state.hub === 'covo_sotterraneo' ? 0.65 : 1.0;
    const pCost = (baseP) => Math.max(15, Math.round(effectivePrice(baseP) * disc));

    const whoHtml = '<div class="m-card">' +
      '<div class="m-row"><strong>🥛🎀 Siero Lattazione, Pompe &amp; Femminilizzazione</strong><span class="pill-gold">Oro: ' + state.stats.oro + '</span></div>' +
      '<div class="muted" style="font-size:11px">Soggetto: <b>' + esc(T) + '</b> (' + esc(target.genere || 'uomo') + ') · Lattazione: <b>' + (target.lactating ? '✓ ATTIVA' : 'No') + '</b> · Femminilizzazione: <b>' + (target.fem || 0) + '%</b></div>' +
      '<div class="chip-row">' +
        '<button type="button" class="chip' + (isPg ? ' active' : '') + '" data-cs-t="pg">✦ Protagonista (' + esc(state.nome) + ')</button>' +
        (state.prigioniere || []).map(p => '<button type="button" class="chip' + (!isPg && p.id === target.id ? ' active' : '') + '" data-cs-t="sub" data-cs-id="' + p.id + '">⛓ ' + esc(p.nome.split(',')[0]) + '</button>').join('') +
      '</div></div>';

    const lac = CLINIC_SERVICES.lactation;
    const lacPrice = pCost(lac.costo);
    const lacHtml = '<div class="m-card">' +
      '<div class="m-row"><strong>🥛 ' + esc(lac.nome) + '</strong>' + (target.lactating ? '<span class="owned-pill">✓ Attivo</span>' : '<span class="pill-gold">' + lacPrice + ' Oro</span>') + '</div>' +
      '<div class="muted" style="font-size:11.5px">' + fmtText(lac.desc) + '</div>' +
      (!target.lactating ? '<button type="button" class="btn-crimson" id="cs-do-lac"' + (state.stats.oro < lacPrice ? ' disabled' : '') + '>Inietta Siero di Lattazione (' + lacPrice + ' Oro)</button>' : '') +
    '</div>';

    const pumpsCompat = (CLINIC_SERVICES.pumps || []).filter(pm => pm.anat === 'unisex' || (pm.anat === 'female' && target.genere === 'donna') || (pm.anat === 'male' && target.genere !== 'donna'));
    const pumpsHtml = '<div class="m-card"><strong>⚙ Pompe a Vuoto Cliniche (Rigonfiamento &amp; Resa Fluidi)</strong>' +
      pumpsCompat.map(pm => {
        const own = target.pumps.includes(pm.id);
        const pr = pCost(pm.costo);
        return '<div class="set-row"><div><b>' + esc(pm.nome) + '</b><div class="muted" style="font-size:11px">' + esc(pm.desc) + '</div></div>' +
          (own ? '<span class="owned-pill">✓ Applicata</span>' : '<button type="button" class="btn-sm ok" data-cs-pump="' + pm.id + '"' + (state.stats.oro < pr ? ' disabled' : '') + '>Esegui (' + pr + 'g)</button>') +
        '</div>';
      }).join('') + '</div>';

    const canFem = target.genere !== 'donna';
    const femHtml = canFem ? '<div class="m-card">' +
      '<div class="m-row"><strong>🎀 Studio Femminilizzazione &amp; Sissy (' + (target.fem || 0) + '/100%)</strong>' +
        ((target.fem || 0) > 0 ? '<button type="button" class="btn-sm" id="cs-fem-rev">↺ Inverti Siero (-20%)</button>' : '') +
      '</div>' +
      '<div class="muted" style="font-size:11px">Raggiungendo il 25% sul PG uomo il tuo Ramo Abilità muta automaticamente in <b>Seduzione, Sissy &amp; Palco</b> (con rimborso PA!).</div>' +
      (CLINIC_SERVICES.feminization || []).map(fm => {
        const pr = pCost(fm.costo);
        return '<div class="set-row"><div><b>' + esc(fm.nome) + '</b><div class="muted" style="font-size:11px">' + esc(fm.desc) + '</div></div>' +
          '<button type="button" class="btn-sm pink" data-cs-fem="' + fm.id + '"' + (state.stats.oro < pr ? ' disabled' : '') + '>Fai (' + pr + 'g)</button></div>';
      }).join('') + '</div>' : '';

    openModal('🥛🎀 Siero Lattazione, Pompe & Femminilizzazione', whoHtml + lacHtml + pumpsHtml + femHtml);
    $('modal-body').querySelectorAll('[data-cs-t]').forEach(b => b.onclick = () => openClinicServicesModal(b.dataset.csT, b.dataset.csId || null));
    if ($('cs-do-lac')) $('cs-do-lac').onclick = () => {
      if (state.stats.oro < lacPrice) return;
      state.stats.oro -= lacPrice;
      target.lactating = true;
      state.vesperaAff = clamp((state.vesperaAff || 0) + 10, 0, 100);
      advanceMinutes(30, true);
      sfx('win');
      const fullTxt = (lac.scene || []).map(s => s.replace(/\{V\}/g, V).replace(/\{T\}/g, T)).join('\n\n');
      closeModal();
      setEvent('🥛 Siero di Lattazione — ' + T, fullTxt, ['Lattazione Attiva (Hucow!)', '-' + lacPrice + ' Oro']);
      autoSave(); renderHud();
    };
    $('modal-body').querySelectorAll('[data-cs-pump]').forEach(b => b.onclick = () => {
      const pm = (CLINIC_SERVICES.pumps || []).find(x => x.id === b.dataset.csPump);
      if (!pm || target.pumps.includes(pm.id)) return;
      const pr = pCost(pm.costo);
      if (state.stats.oro < pr) return;
      state.stats.oro -= pr;
      target.pumps.push(pm.id);
      if (isPg) state.stats.ep += pm.ep || 2;
      else target.trainBonusVal = Math.min(400, (target.trainBonusVal || 0) + 35);
      state.vesperaAff = clamp((state.vesperaAff || 0) + 8, 0, 100);
      advanceMinutes(25, true);
      sfx('magic');
      toast('⚙ ' + pm.nome + ' completata su ' + T + '!');
      pushFeed({ kind: 'sera', title: '⚙ ' + pm.nome, text: pm.prose.replace(/\{V\}/g, V).replace(/\{T\}/g, T) });
      autoSave(); renderHud(); openClinicServicesModal(isPg ? 'pg' : 'sub', isPg ? null : target.id);
    });
    $('modal-body').querySelectorAll('[data-cs-fem]').forEach(b => b.onclick = () => {
      const fm = (CLINIC_SERVICES.feminization || []).find(x => x.id === b.dataset.csFem);
      if (!fm) return;
      const pr = pCost(fm.costo);
      if (state.stats.oro < pr) return;
      state.stats.oro -= pr;
      target.fem = clamp((target.fem || 0) + (fm.femGain || 12), 0, 100);
      if (isPg) {
        if (fm.id === 'fem_tacchi') state.stats.spd += 1;
        syncSkillTreeMutations(false);
      } else {
        target.trainBonusVal = Math.min(400, (target.trainBonusVal || 0) + 25);
      }
      advanceMinutes(25, true);
      sfx('magic');
      toast('🎀 ' + fm.nome + ' → Fem ' + target.fem + '%!');
      pushFeed({ kind: 'sera', title: '🎀 ' + fm.nome, text: fm.prose.replace(/\{V\}/g, V).replace(/\{T\}/g, T) });
      autoSave(); renderHud(); openClinicServicesModal(isPg ? 'pg' : 'sub', isPg ? null : target.id);
    });
    if ($('cs-fem-rev')) $('cs-fem-rev').onclick = () => {
      target.fem = Math.max(0, (target.fem || 0) - 20);
      if (isPg) syncSkillTreeMutations(false);
      toast('↺ Siero attenuato: Fem ' + target.fem + '%');
      autoSave(); renderHud(); openClinicServicesModal(isPg ? 'pg' : 'sub', isPg ? null : target.id);
    };
  }

  // ---- PROGRESSIVE 3-STAGE RELATIONS WITH OTTAVIA/OTTAVIO & VESPERA/VESPERO ----
  function openNpcRelationModal(npcKey) {
    ensureV1State();
    const isVesp = npcKey === 'vespera';
    const rels = (CLINIC_SERVICES && CLINIC_SERVICES.relations && CLINIC_SERVICES.relations[npcKey]) || [];
    const curStage = isVesp ? (state.vesperaStage || 0) : ((state.ottavia && state.ottavia.relStage) || 0);
    const aff = isVesp ? (state.vesperaAff || 0) : ((state.ottavia && state.ottavia.affetto) || 0);
    const npcName = adaptNpcText(isVesp ? 'Vespera' : 'Ottavia');
    if (curStage >= rels.length) {
      openModal('💋 Legame Massimo con ' + npcName, '<div class="m-card"><strong>★ Legame Intimo al Massimo (Grado 3/3)</strong><div class="muted" style="font-size:12px">Hai già sbloccato tutte le scene progressive e i bonus permanenti con <b>' + esc(npcName) + '</b>!</div></div>');
      return;
    }
    const nextRel = rels[curStage];
    const reqAff = (curStage + 1) * 15;
    if (aff < reqAff) {
      openModal('💋 Relazione con ' + npcName + ' (Grado ' + curStage + '/3)',
        '<div class="m-card"><strong>Prossima Scena: ' + esc(nextRel.titolo) + '</strong>' +
        '<div class="muted" style="font-size:12px">Serve almeno <b>' + reqAff + ' Affetto/Intesa</b> con <b>' + esc(npcName) + '</b> (attuale: <b>' + aff + '</b>). ' +
        (isVesp ? 'Esegui visite, piercing o servizi in Ambulatorio per aumentare l\'intesa!' : 'Parla, lavora in Taverna o passa del tempo con ' + esc(npcName) + ' per alzare l\'affetto!') + '</div></div>'
      );
      return;
    }
    let idx = 0;
    const renderStep = () => {
      const txt = nextRel.steps[idx].replace(/\{V\}/g, adaptNpcText('Vespera')).replace(/\{O\}/g, adaptNpcText('Ottavia'));
      const isLast = idx >= nextRel.steps.length - 1;
      openModal('💋 ' + npcName + ' · ' + nextRel.titolo + ' (' + (idx + 1) + '/' + nextRel.steps.length + ')',
        '<div class="defeat-phase-box"><div class="scene-desc" style="font-size:15px">' + fmtProse(txt, state.genere) + '</div></div>' +
        '<div class="chip-row"><button type="button" class="btn-crimson" id="rel-next">' + (isLast ? 'Concludi &amp; Registra Legame →' : 'Continua Scena →') + '</button></div>'
      );
      $('rel-next').onclick = () => {
        if (!isLast) { sfx('click'); idx += 1; renderStep(); return; }
        advanceMinutes(40, true);
        if (isVesp) {
          state.vesperaStage = curStage + 1;
          if (state.vesperaStage === 3) { state.stats.mag += 3; state.stats.ep += 3; }
        } else {
          if (!state.ottavia) state.ottavia = { affetto: 0, dom_rel: 0, stage: 0 };
          state.ottavia.relStage = curStage + 1;
          if (state.ottavia.relStage === 3) state.stats.ep += 3;
        }
        state.stats.libido = 0;
        closeModal(); sfx('win');
        toast('💋 Relazione con ' + npcName + ' salita al Grado ' + (curStage + 1) + '/3!');
        autoSave(); renderHud(); renderHub();
      };
    };
    renderStep();
  }

  // ================= KHARVEN V2.0 STEP 5: 5 PROPERTIES, ROOMS, FLUIDS, COURTYARD #5, WEATHER, AUCTION & 4 DUNGEONS =================
  function ensureStep5State() {
    if (!state) return;
    if (!state.covo) state.covo = { tier: 'sotterraneo', stanze: ['celle'], forniture: [], livello: 1 };
    if (state.covo.tier === 'palazzetto_velluto') state.covo.tier = 'villa_lanterne';
    if (typeof state.covo.totalPaid !== 'number') {
      const t = currentCovoTier();
      state.covo.totalPaid = (t && t.costo) || 0;
    }
    if (!state.fluids || typeof state.fluids !== 'object') {
      state.fluids = { essenza_prostatica: 0, essenza_sperma: 0, latte_hucow: 0, squirt_nettare: 0 };
    }
    if (!state.mannequins || !Array.isArray(state.mannequins)) state.mannequins = [null, null, null];
    if (!state.isolationCells || typeof state.isolationCells !== 'object') state.isolationCells = {};
    if (!state.vipFurniture || typeof state.vipFurniture !== 'object') state.vipFurniture = {};
    if (!state.courtyard || typeof state.courtyard !== 'object') {
      state.courtyard = { built: [], slots: {}, bankOro: 0, lastDay: currentDayNumber(), pendingOffer: null };
    }
    if (!Array.isArray(state.courtyard.built)) state.courtyard.built = [];
    if (!state.courtyard.slots) state.courtyard.slots = {};
    if (!state.weather) state.weather = 'limpido';
    if (typeof state.weatherLastDay !== 'number') state.weatherLastDay = currentDayNumber();
    if (!Array.isArray(state.clearedDungeons)) state.clearedDungeons = [];
    if (!Array.isArray(state.boughtAuctionIds)) state.boughtAuctionIds = [];
    if (typeof state.lastBathMin !== 'number') state.lastBathMin = -9999;
    if (typeof state.lastSissyWalkMin !== 'number') state.lastSissyWalkMin = -9999;
    if (typeof state.auctionForceOpen !== 'boolean') state.auctionForceOpen = false;
  }

  function currentWeatherObj() {
    const list = (DUNGEONS_WORLD && DUNGEONS_WORLD.weather_types) || [{ id: 'limpido', nome: 'Cielo Limpido', ico: '🌙', dayIco: '☀', spdPen: 0, eneExtra: 0, libTurn: 0, accPen: 0, desc: '' }];
    const wid = (state && state.weather) || 'limpido';
    return list.find(w => w.id === wid) || list[0];
  }

  function weatherHudBadge() {
    const w = currentWeatherObj();
    return (isNightTime() ? w.ico : (w.dayIco || w.ico)) + ' ' + w.nome.split(' ')[0];
  }

  function rollDailyWeather() {
    if (!state || !DUNGEONS_WORLD || !DUNGEONS_WORLD.weather_types) return;
    const today = currentDayNumber();
    if (state.weatherLastDay === today) return;
    state.weatherLastDay = today;
    const pool = ['limpido', 'limpido', 'pioggia', 'nebbia', 'caldo'];
    state.weather = pool[Math.floor(Math.random() * pool.length)];
  }

  function weatherMitigationMult() {
    const sk = getSkillBonuses();
    let red = (sk.weatherRed || 0) / 100;
    if (state && state.equip && state.equip.torace === 'ext_mantello_notte') red += 0.35;
    return Math.max(0.25, 1 - red);
  }

  function getPropertyTier(tierId) {
    const list = (PROPERTIES && PROPERTIES.tiers) || (STORY && STORY.covi_tiers) || [];
    return list.find(t => t.id === tierId) || list[0];
  }

  function currentPropertyRank() {
    const t = getPropertyTier(state && state.covo ? state.covo.tier : 'sotterraneo');
    return (t && typeof t.rank === 'number') ? t.rank : 0;
  }

  function hasRoomUnlocked(roomId) {
    if (!state || !state.covo) return false;
    if (roomId === 'cortile_esposizione') return currentPropertyRank() >= 4;
    return (state.covo.stanze || []).includes(roomId);
  }

  function canBuyPropertyTier(tierDef) {
    if (!tierDef) return { ok: false, reason: 'Non trovato' };
    const curR = currentPropertyRank();
    if (curR >= tierDef.rank) return { ok: false, owned: true, reason: 'Già posseduta o superata!' };
    const req = tierDef.req;
    if (req) {
      let met = false;
      const totRep = ((state.rep && state.rep.timore) || 0) + ((state.rep && state.rep.preda) || 0);
      if (req.lv_or_rep && ((state.stats.lv || 1) >= req.lv_or_rep[0] || totRep >= req.lv_or_rep[1])) met = true;
      if (req.or_flag && hasFlag(req.or_flag)) met = true;
      if (!met) return { ok: false, reason: 'Requisito: ' + tierDef.req_txt };
    }
    const netCost = Math.max(0, tierDef.costo - (state.covo.totalPaid || 0));
    return { ok: true, netCost, tradeIn: state.covo.totalPaid || 0 };
  }

  function openBuyPropertyNpcModal(tierId) {
    ensureStep5State();
    const td = getPropertyTier(tierId);
    if (!td) return;
    if (tierId === 'tenuta_ossidiana' && !isNightTime()) {
      openActivityBlockedModal('Emissario della Corte Assente', 'L\'**Emissario della Corte di Velluto** riceve solo di notte (**18:00–05:59**) per negoziare **La Tenuta d\'Ossidiana (#5)**.', { needNight: true, retryFn: () => openBuyPropertyNpcModal(tierId) });
      return;
    }
    const chk = canBuyPropertyTier(td);
    const html =
      '<div class="m-card">' +
        '<div class="m-row"><strong>🏠 ' + esc(td.nome) + '</strong><span class="pill-gold">Max ' + td.cap + ' Sub · +' + td.ep_bonus + ' EP</span></div>' +
        '<div class="muted" style="font-size:11.5px">Venditore PNG: <b>' + esc(adaptNpcText(td.npc)) + '</b> (' + esc(td.npc_where) + ')</div>' +
        '<div class="scene-desc" style="font-size:14.5px">' + fmtProse(td.desc) + '</div>' +
        '<div class="buff-txt">Prezzo listino: ' + td.costo + ' Oro · Permuta 100% sede precedente: -' + (state.covo.totalPaid || 0) + ' Oro → <b>Prezzo Netto: ' + (chk.netCost || 0) + ' Oro</b></div>' +
        '<div class="muted" style="font-size:11px">Tutte le Sub, il Baule, i mobili e le stanze già comprate si trasferiscono automaticamente gratis!</div>' +
      '</div>' +
      (chk.owned
        ? '<span class="owned-pill">✓ Possiedi già questa sede o una superiore!</span>'
        : (!chk.ok
          ? '<div class="debuff-txt">🔒 ' + esc(chk.reason) + '</div>'
          : '<button type="button" class="btn-crimson w-full" id="npc-buy-prop"' + (state.stats.oro < chk.netCost ? ' disabled' : '') + '>Firma l\'Atto &amp; Trasferisciti (' + chk.netCost + ' Oro netti)</button>'));

    openModal('🏠 Trattativa Immobiliare · ' + adaptNpcText(td.npc), html);
    if ($('npc-buy-prop')) $('npc-buy-prop').onclick = () => {
      if (state.stats.oro < chk.netCost) return;
      state.stats.oro -= chk.netCost;
      state.covo.tier = td.id;
      state.covo.totalPaid = Math.max(state.covo.totalPaid || 0, td.costo);
      // Automatically unlock base rooms included in tier!
      if (td.rank >= 4 && !state.covo.stanze.includes('cortile_esposizione')) state.covo.stanze.push('cortile_esposizione');
      if (td.rank >= 1 && !state.covo.stanze.includes('alcova')) state.covo.stanze.push('alcova');
      sfx('win');
      closeModal();
      setEvent('🏠 Nuova Proprietà Acquisita: ' + td.nome, 'Firmi il contratto con **' + adaptNpcText(td.npc) + '** versando solo la differenza permutata (**' + chk.netCost + ' Oro**). Tutte le tue Sub, le strutture, le stanze già costruite e il Baule sono stati trasferiti senza costi nella tua nuova base!', ['Capienza: ' + td.cap + ' Sub', '+' + td.ep_bonus + ' EP']);
      autoSave(); renderHud(); renderHub();
    };
  }

  // ---- FLUID ECONOMY & HUCOW MILKING STATION (CAVALLINA A 4 ZAMPE!) ----
  function fluidSellPrice(fKey) {
    const fd = PROPERTIES && PROPERTIES.fluids ? PROPERTIES.fluids[fKey] : null;
    if (!fd) return 40;
    const sk = getSkillBonuses();
    const mult = 1 + ((sk.fluidValPct || 0) / 100);
    return Math.round(fd.baseVal * mult);
  }

  function hasAnyPortableFm() {
    return ['fm_doppia', 'fm_pesante', 'fm_compatta'].some(id => countToolInCovoOrBag(id) > 0);
  }

  function openStallaHucowModal(selId) {
    ensureStep5State();
    const targetId = selId || 'pg';
    const isPg = targetId === 'pg';
    const target = isPg ? state : (state.prigioniere || []).find(p => p.id === targetId);
    if (!target) return openStallaHucowModal('pg');
    const g = target.genere || 'uomo';
    const T = isPg ? state.nome : target.nome.split(',')[0];
    const hasFm = hasAnyPortableFm();
    const hasSucker = countToolInCovoOrBag('sucker_portatile') > 0 || countToolInCovoOrBag('pompa_cazzo') > 0;
    const hasMilkPump = countToolInCovoOrBag('pompa_seno') > 0;
    const lockedCage = !!(target.equip && target.equip.castita && g !== 'donna');
    const aSet = activeSetOn(target);
    const hasHucowSet = aSet && (aSet.def.id === 'hucow_vacca' || aSet.def.id === 'hucow_toro');

    const head =
      '<div class="m-card">' +
        '<div class="m-row"><strong>🐄 Stalla Hucow &amp; Cavallina a 4 Zampe</strong><span class="pill-gold">' + (hasFm ? '⚙ Fuck Machine Pronta!' : 'Senza Fuck Machine') + '</span></div>' +
        '<div class="muted" style="font-size:11.5px">Lega una Sub (donna, uomo o Futa) o te stesso sulla <b>cavallina a 4 zampe</b>: la <b>Fuck Machine</b> dietro potenzia la mungitura! Valore: <b>Essenza Prostatica (in gabbietta/Futa) &gt; Sperma &gt; Latte Hucow &gt; Squirt (coppa di vetro)</b>.</div>' +
        '<div class="chip-row">' +
          '<button type="button" class="chip' + (isPg ? ' active' : '') + '" data-hc-who="pg">✦ Protagonista (' + esc(state.nome) + ' · ' + esc(g) + ')</button>' +
          (state.prigioniere || []).map(p => '<button type="button" class="chip' + (!isPg && p.id === target.id ? ' active' : '') + '" data-hc-who="' + p.id + '">⛓ ' + esc(p.nome.split(',')[0]) + ' (' + esc(p.genere || 'donna') + (p.lactating ? ' 🥛' : '') + ')</button>').join('') +
        '</div>' +
      '</div>';

    const info =
      '<div class="m-card">' +
        '<strong>Soggetto sulla Cavallina: ' + esc(T) + ' (' + esc(g.toUpperCase()) + ')</strong>' +
        '<div class="muted" style="font-size:11.5px">Lattazione: <b>' + (target.lactating ? '✓ Attiva (produce Latte!)' : 'No — fai il Siero in Clinica') + '</b> · Gabbietta: <b>' + (lockedCage ? '🔒 Chiusa (Essenza Prostatica ×2!)' : 'Aperta') + '</b>' + (hasHucowSet ? ' · <b style="color:#fde68a">★ Set Hucow/Toro +35%!</b>' : '') + '</div>' +
        '<div class="chip-row">' +
          (g !== 'donna' ? '<button type="button" class="btn-crimson" data-hc-act="sperma">🧪 Mungi ' + (lockedCage || g === 'futa' ? 'Essenza Prostatica Pregiata' : 'Sperma / Essenza') + (hasFm ? ' (+Fuck Machine!)' : '') + '</button>' : '') +
          (target.lactating ? '<button type="button" class="btn-sm ok" data-hc-act="latte">🥛 Mungi Latte Caldo Hucow' + (hasMilkPump ? ' (+Pompa Seno)' : '') + '</button>' : '') +
          (g === 'donna' ? '<button type="button" class="btn-sm pink" data-hc-act="squirt">💧 Raccogli Squirt in Coppa di Vetro' + (hasFm ? ' (+Fuck Machine!)' : '') + '</button>' : '') +
          '<button type="button" class="btn-sm" id="hc-go-lab">⚗ Apri Laboratorio &amp; Vendi Fluidi</button>' +
        '</div>' +
      '</div>';

    openModal('🐄 Stalla Hucow & Cavallina a 4 Zampe', head + info);
    $('modal-body').querySelectorAll('[data-hc-who]').forEach(b => b.onclick = () => openStallaHucowModal(b.dataset.hcWho));
    if ($('hc-go-lab')) $('hc-go-lab').onclick = () => openLabAlchemicoModal();
    $('modal-body').querySelectorAll('[data-hc-act]').forEach(b => b.onclick = () => {
      const act = b.dataset.hcAct;
      if ((state.stats.ene || 0) < 8) { toast('💤 Troppo esausto (servono 8% ENE)!'); return; }
      spendEnergy(6, false);
      advanceMinutes(35, true);
      let fKey = 'squirt_nettare', qty = 1, prose = '';
      const bonusQty = (hasFm ? 1 : 0) + (hasHucowSet && Math.random() < 0.5 ? 1 : 0);
      if (act === 'sperma') {
        const isHigh = lockedCage || g === 'futa';
        fKey = isHigh ? 'essenza_prostatica' : 'essenza_sperma';
        qty = 1 + bonusQty;
        prose = 'Leghi **' + T + '** a quattro zampe sulla **cavallina imbottita**, fissando polsi e caviglie agli anelli d\'acciaio' +
          (hasFm ? ' e allineando dietro il pistone oliato della **Fuck Machine**!' : '.') +
          (isHigh
            ? ' Con il davanti negato (o la doppia natura Futa) e la spinta ritmata dritta sulla prostata, **' + T + '** crolla in spasmi profondi riempiendo la fiala graduata di **Essenza Prostatica Pregiata**!'
            : ' Il **Sucker / Milker** avvolge ritmico l\'asta mentre le spinte posteriori portano **' + T + '** a un rilascio copioso nella fiala di raccolta!');
      } else if (act === 'latte') {
        fKey = 'latte_hucow';
        qty = 1 + (hasMilkPump ? 1 : 0) + (hasHucowSet ? 1 : 0);
        prose = 'Fissi **' + T + '** sulla cavallina a petto esposto e agganci le coppe trasparenti a vuoto sui capezzoli gonfi. ' +
          (hasFm ? 'La **Fuck Machine** dietro tiene un ritmo basso e costante che fa scorrere un flusso continuo di **Latte Caldo Hucow** nelle bottiglie!' : 'Ad ogni ciclo di suzione il **Latte Caldo Hucow** scende copioso e tiepido nelle bottiglie di vetro!');
      } else {
        fKey = 'squirt_nettare';
        qty = 1 + bonusQty;
        prose = 'Posizioni la **coppa graduata di raccolta in vetro** sotto la cavallina e leghi **' + T + '** a quattro zampe, accendendo ' +
          (hasFm ? 'la **Fuck Machine** a ritmo serrato insieme alla stimolazione clitoridea!' : 'la stimolazione intensa con il Wand e le dita!') +
          ' Tra schiocchi bagnati e tremiti violenti, **' + T + '** esplode in uno spruzzo limpido che l\'imbuto di vetro convoglia pulito nella fiala!';
      }
      state.fluids[fKey] = (state.fluids[fKey] || 0) + qty;
      if (!isPg) {
        target.voglia = clamp((target.voglia || 25) + 25, 0, 100);
        target.obbedienza = clamp((target.obbedienza || 40) + 3, 0, 100);
        target.stress = clamp((target.stress || 0) + 8, 0, 100);
      } else {
        state.stats.libido = lockedCage ? clamp(state.stats.libido + 15, 0, state.stats.libido_max) : 0;
        awardPgSubTrain('anale', 28);
      }
      const fName = (PROPERTIES.fluids[fKey] && PROPERTIES.fluids[fKey].nome) || fKey;
      sfx('win');
      closeModal();
      setEvent('🐄 Mungitura sulla Cavallina — ' + T, prose, ['+' + qty + ' ' + fName]);
      autoSave(); renderHud();
    });
  }

  // ---- ALCHEMY LAB & FLUID VAULT (SELL OR DISTILL ONLY — NEVER DRINKABLE!) ----
  function openLabAlchemicoModal() {
    ensureStep5State();
    const fl = state.fluids;
    const fDef = (PROPERTIES && PROPERTIES.fluids) || {};
    const sk = getSkillBonuses();

    const sellRows = Object.entries(fDef).map(([fk, fv]) => {
      const cnt = fl[fk] || 0;
      const pr = fluidSellPrice(fk);
      return '<div class="fluid-row"><div><b>' + fv.ico + ' ' + esc(fv.nome) + '</b><div class="muted" style="font-size:11px">In cantina: <b>×' + cnt + '</b> · Valore unitario: <b>' + pr + ' Oro</b></div></div>' +
        '<div class="chip-row"><button type="button" class="btn-sm ok" data-sell-fl="' + fk + '"' + (cnt <= 0 ? ' disabled' : '') + '>Vendi 1 (+' + pr + 'g)</button>' +
        (cnt > 1 ? '<button type="button" class="btn-crimson" data-sell-fl-all="' + fk + '">Vendi Tutti (+' + (pr * cnt) + 'g)</button>' : '') + '</div></div>';
    }).join('');

    const recRows = ((PROPERTIES && PROPERTIES.alchemy_recipes) || []).map(rec => {
      const can = Object.entries(rec.req || {}).every(([k, q]) => (fl[k] || 0) >= q);
      const bonus = sk.alchemyBonus || 0;
      return '<div class="set-row"><div><b>⚗ ' + esc(rec.nome) + (bonus ? ' (+' + bonus + ' bonus Maestro!)' : '') + '</b><div class="muted" style="font-size:11px">' + esc(rec.desc) + '</div></div>' +
        '<button type="button" class="btn-sm pink" data-alc-craft="' + rec.id + '"' + (can ? '' : ' disabled') + '>Distilla</button></div>';
    }).join('');

    openModal('⚗ Laboratorio Alchemico & Cantina Fluidi',
      '<div class="m-card"><strong>🧪 Vendita Fluidi Pregiati (Non consumabili direttamente)</strong><div class="muted" style="font-size:11.5px">I fluidi raccolti nella Stalla Hucow o col Sucker portatile possono essere venduti a peso d\'oro oppure distillati qui sotto.</div>' + sellRows + '</div>' +
      '<div class="m-card"><strong>⚗ Distillazione Alchemica</strong>' + recRows + '</div>'
    );
    $('modal-body').querySelectorAll('[data-sell-fl]').forEach(b => b.onclick = () => {
      const fk = b.dataset.sellFl;
      if ((state.fluids[fk] || 0) <= 0) return;
      const pr = fluidSellPrice(fk);
      state.fluids[fk] -= 1;
      state.stats.oro += pr;
      sfx('win'); toast('💰 Venduto 1 fluido per +' + pr + ' Oro!');
      autoSave(); renderHud(); openLabAlchemicoModal();
    });
    $('modal-body').querySelectorAll('[data-sell-fl-all]').forEach(b => b.onclick = () => {
      const fk = b.dataset.sellFlAll;
      const cnt = state.fluids[fk] || 0;
      if (cnt <= 0) return;
      const tot = fluidSellPrice(fk) * cnt;
      state.fluids[fk] = 0;
      state.stats.oro += tot;
      sfx('win'); toast('💰 Venduti ' + cnt + ' fluidi per +' + tot + ' Oro!');
      autoSave(); renderHud(); openLabAlchemicoModal();
    });
    $('modal-body').querySelectorAll('[data-alc-craft]').forEach(b => b.onclick = () => {
      const rec = (PROPERTIES.alchemy_recipes || []).find(r => r.id === b.dataset.alcCraft);
      if (!rec) return;
      if (!Object.entries(rec.req || {}).every(([k, q]) => (state.fluids[k] || 0) >= q)) return;
      for (const [k, q] of Object.entries(rec.req || {})) state.fluids[k] -= q;
      const outN = (rec.outQty || 1) + (sk.alchemyBonus || 0);
      addToBaule(rec.outId, outN);
      if (rec.bonusGold) state.stats.oro += rec.bonusGold;
      sfx('magic');
      toast('⚗ Distillato: ' + outN + '× ' + (CAT_MAP[rec.outId] ? CAT_MAP[rec.outId].nome : rec.outId) + ' (nel Baule!)');
      autoSave(); renderHud(); openLabAlchemicoModal();
    });
  }

  // ---- BAGNO TURCO / SALA VAPORE ----
  function openBagnoTurcoModal() {
    ensureStep5State();
    const elap = (state.totalMin || 0) - (state.lastBathMin || -9999);
    const cd = elap < 120;
    const html =
      '<div class="m-card">' +
        '<div class="m-row"><strong>♨ Bagno Turco &amp; Sala Vapore Privata</strong><span class="pill-gold">' + (cd ? '⏳ ' + (120 - elap) + ' min' : 'Pronto') + '</span></div>' +
        '<div class="scene-desc" style="font-size:14.5px">Vapore denso profumato di lavanda scura e oli caldi avvolge le panche in pietra. Perfetto per lavare e oliare sia te che le tue Sub prima degli allenamenti anali o di una Sessione Privata!</div>' +
        '<button type="button" class="btn-crimson" id="bt-use"' + (cd ? ' disabled' : '') + '>' + (cd ? '⏳ Attendi ' + (120 - elap) + ' min' : '♨ Bagno & Oliatura Completa (Igiene 100%, -25 Stress, +15% Elasticità)') + '</button>' +
      '</div>';
    openModal('♨ Bagno Turco / Sala Vapore', html);
    if ($('bt-use')) $('bt-use').onclick = () => {
      state.lastBathMin = state.totalMin || 0;
      advanceMinutes(35, true);
      state.survival.igiene = 100;
      state.stats.ene = clamp((state.stats.ene || 0) + 12, 0, state.stats.ene_max || 100);
      for (const p of (state.prigioniere || [])) {
        ensureSubStats(p);
        p.stress = Math.max(0, (p.stress || 0) - 25);
        p.elasticity.anale = clamp((p.elasticity.anale || 0) + 15, 0, 100);
      }
      sfx('win'); closeModal();
      setEvent('♨ Vapore Caldo & Oliatura', 'Tra il vapore caldo della sala privata lavi via sudore, fatica e tensione da te e dalle tue Sub, oliando la pelle finché non è morbida e pronta per qualsiasi sessione.', ['Igiene 100%', '+12% ENE', '-25 Stress Sub', '+15% Elasticità Anale']);
      autoSave(); renderHud();
    };
  }

  // ---- SALA SPECCHI, 3 MANICHINI 1-CLIC & TAVOLO DA CUCITO GRATIS ----
  function openSalaSpecchiModal() {
    ensureStep5State();
    const worn = state.equip || {};
    const pCnt = Object.keys(state.piercings || {}).length;
    const mirrorLines = [];
    mirrorLines.push('Ti osservi nello specchio alto a figura intera con luce calda laterale.');
    if (worn.torace) mirrorLines.push('Indossi **' + (CAT_MAP[worn.torace] ? CAT_MAP[worn.torace].nome : worn.torace) + '**' + (isEquipSlotDamaged('torace') ? ' *(⚠ strappato!)*' : '') + '.');
    else mirrorLines.push('Hai il **torace completamente nudo** davanti al vetro lucido.');
    if (worn.castita) mirrorLines.push('Tra le gambe brilla **' + (CAT_MAP[worn.castita] ? CAT_MAP[worn.castita].nome : worn.castita) + '** *(chiuso da ' + (state.chastityDays || 0) + ' giorni)*.');
    if (pCnt > 0) mirrorLines.push('Conti **' + pCnt + ' piercing** scintillanti sulla pelle.');
    if ((state.fem || 0) >= 25) mirrorLines.push('Il tuo portamento e i tuoi tratti mostrano chiaramente il tuo grado di **Femminilizzazione (' + state.fem + '%)**.');

    const mannHtml = [0, 1, 2].map(idx => {
      const m = state.mannequins[idx];
      const lbl = m ? (m.nome + ' (' + Object.values(m.slots || {}).filter(Boolean).length + ' pezzi)') : 'Manichino Vuoto';
      return '<div class="set-row"><div><b>Manichino #' + (idx + 1) + '</b><div class="muted" style="font-size:11px">' + esc(lbl) + '</div></div>' +
        '<div class="chip-row"><button type="button" class="btn-sm" data-mn-save="' + idx + '">Salva Attuale</button>' +
        (m ? '<button type="button" class="btn-sm ok" data-mn-load="' + idx + '">Indossa 1-Clic</button>' : '') + '</div></div>';
    }).join('');

    openModal('🪞 Sala Specchi, Manichini & Cucito Gratis',
      '<div class="m-card"><strong>🪞 Riflesso allo Specchio</strong><div class="scene-desc" style="font-size:14px">' + fmtProse(mirrorLines.join(' ')) + '</div></div>' +
      '<div class="m-card"><strong>👗 3 Manichini Rapidi (Cambio Outfit 1-Clic)</strong>' + mannHtml + '</div>' +
      '<div class="m-card"><div class="m-row"><strong>🧵 Tavolo da Cucito Gratuito</strong><span class="pill-gold">' + getDamagedList().length + ' strappati</span></div>' +
      '<button type="button" class="btn-crimson" id="ss-tailor">Apri Riparazione Abiti GRATIS</button></div>'
    );
    if ($('ss-tailor')) $('ss-tailor').onclick = () => openTailorModal(true);
    $('modal-body').querySelectorAll('[data-mn-save]').forEach(b => b.onclick = () => {
      const idx = parseInt(b.dataset.mnSave, 10);
      const aSet = activeSetOn(state);
      const snap = {};
      ['torace', 'intimo', 'gambe', 'calzature', 'viso', 'collo'].forEach(sl => { if (state.equip[sl]) snap[sl] = state.equip[sl]; });
      state.mannequins[idx] = { nome: aSet ? aSet.def.nome : ('Outfit #' + (idx + 1)), slots: snap };
      sfx('equip'); toast('🪞 Salvato su Manichino #' + (idx + 1) + '!');
      autoSave(); openSalaSpecchiModal();
    });
    $('modal-body').querySelectorAll('[data-mn-load]').forEach(b => b.onclick = () => {
      const idx = parseInt(b.dataset.mnLoad, 10);
      const m = state.mannequins[idx];
      if (!m || !m.slots) return;
      let eqN = 0;
      for (const [sl, pid] of Object.entries(m.slots)) {
        if (state.equip[sl] === pid) { eqN++; continue; }
        if (availEquipQty(pid) > 0 && takeEquipItem(pid, 1)) {
          if (state.equip[sl]) returnUnequipItem(state.equip[sl], true);
          state.equip[sl] = pid;
          eqN++;
        }
      }
      sfx('win'); toast('🪞 Indossato Manichino #' + (idx + 1) + ' (' + eqN + ' pezzi)!');
      autoSave(); renderHud(); openSalaSpecchiModal();
    });
  }

  // ---- CELLE D'ISOLAMENTO (QUICK COMMAND 6h / 12h — NO MICRO-MANAGEMENT!) ----
  function checkIsolationCompletions() {
    if (!state || !state.isolationCells) return;
    const now = state.totalMin || 0;
    for (const [pid, info] of Object.entries(state.isolationCells)) {
      if (info && now >= info.until) {
        const p = (state.prigioniere || []).find(x => x.id === pid);
        delete state.isolationCells[pid];
        if (p) {
          p.obbedienza = clamp((p.obbedienza || 40) + info.obGain, 0, 100);
          p.stress = clamp((p.stress || 0) + 10, 0, 100);
          pushFeed({ kind: 'sera', title: '🔒 Fine Isolamento: ' + p.nome.split(',')[0], text: 'Riapri lo sportello della cella buia dopo **' + info.hours + ' ore**: **' + p.nome.split(',')[0] + '** esce tremante e molto più mansueta, con l\'orgoglio visibilmente spezzato (**+' + info.obGain + '% Obbedienza**).' });
        }
      }
    }
  }

  function openCelleIsolamentoModal() {
    ensureStep5State();
    checkIsolationCompletions();
    const now = state.totalMin || 0;
    const rows = (state.prigioniere || []).map(p => {
      const iso = state.isolationCells[p.id];
      const rem = iso ? Math.max(1, Math.ceil((iso.until - now) / 60)) : 0;
      return '<div class="set-row"><div><b>' + esc(p.nome.split(',')[0]) + '</b> <span class="char-pill">' + esc(getSubCharacter(p)) + '</span> <span class="pill-muted">Obb. ' + (p.obbedienza || 40) + '%</span>' +
        (iso ? '<div class="fresh-pill">🔒 In isolamento: mancano ' + rem + 'h</div>' : '') + '</div>' +
        (iso
          ? '<button type="button" class="btn-sm" data-iso-free="' + p.id + '">Libera prima</button>'
          : '<div class="chip-row"><button type="button" class="btn-sm pink" data-iso-put="' + p.id + '" data-iso-h="6">Chiudi 6h (+12% Obb.)</button><button type="button" class="btn-crimson" data-iso-put="' + p.id + '" data-iso-h="12">Chiudi 12h (+18% Obb.)</button></div>') +
      '</div>';
    }).join('');
    openModal('🔒 Celle d\'Isolamento & Gabbie', '<div class="m-card"><strong>Spezza l\'Orgoglio delle Sub Ribelli</strong><div class="muted" style="font-size:11.5px">Comando rapido: chiudi una Sub al buio per 6h o 12h e ricevi il resoconto automatico allo scadere.</div>' + (rows || '<div class="muted">Nessuna Sub disponibile.</div>') + '</div>');
    $('modal-body').querySelectorAll('[data-iso-put]').forEach(b => b.onclick = () => {
      const pid = b.dataset.isoPut, h = parseInt(b.dataset.isoH, 10) || 6;
      state.isolationCells[pid] = { hours: h, until: (state.totalMin || 0) + h * 60, obGain: h >= 12 ? 18 : 12 };
      sfx('equip'); toast('🔒 Chiusa in cella d\'isolamento per ' + h + ' ore!');
      autoSave(); openCelleIsolamentoModal();
    });
    $('modal-body').querySelectorAll('[data-iso-free]').forEach(b => b.onclick = () => {
      delete state.isolationCells[b.dataset.isoFree];
      toast('🔓 Liberata in anticipo dalla cella.');
      autoSave(); openCelleIsolamentoModal();
    });
  }

  // ---- SALONE PRIVÉ VIP — MOBILI UMANI (NO THEME PARTIES!) ----
  function openSaloneVipModal() {
    ensureStep5State();
    const roles = ['sgabello', 'poggiapiedi', 'tavolino'];
    const rows = (state.prigioniere || []).map(p => {
      const cur = state.vipFurniture[p.id] || '';
      const aSet = activeSetOn(p);
      const bonus = aSet && (aSet.def.id === 'human_furniture' || aSet.def.id === 'doll_vivente');
      return '<div class="set-row"><div><b>' + esc(p.nome.split(',')[0]) + '</b>' + (bonus ? ' <span class="owned-pill">★ +40% Set VIP!</span>' : '') +
        '<div class="muted" style="font-size:11px">' + (cur ? ('Assegnata come: <b>' + cur.toUpperCase() + ' VIVO</b> (+' + (bonus ? 78 : 55) + ' Oro/g)') : 'Non assegnata al Salone VIP') + '</div></div>' +
        '<div class="chip-row">' + roles.map(r => '<button type="button" class="chip' + (cur === r ? ' active' : '') + '" data-vip-sub="' + p.id + '" data-vip-role="' + r + '">' + r + '</button>').join('') +
        (cur ? '<button type="button" class="btn-sm danger" data-vip-sub="' + p.id + '" data-vip-role="">✕</button>' : '') + '</div></div>';
    }).join('');
    openModal('🛋 Salone Privé VIP — Mobili Umani', '<div class="m-card"><strong>Esposizione Mobili Umani per Clienti VIP</strong><div class="muted" style="font-size:11.5px">Assegna le tue Sub come sgabelli, poggiapiedi o tavolini vivi (+40% incassi con Set <b>Mobili Umani</b> o <b>Bambola Vivente</b>!). Gli introiti finiscono ogni giorno nella Cassa del Covo.</div>' + (rows || '<div class="muted">Nessuna Sub disponibile.</div>') + '</div>');
    $('modal-body').querySelectorAll('[data-vip-sub]').forEach(b => b.onclick = () => {
      const pid = b.dataset.vipSub, r = b.dataset.vipRole;
      if (!r) delete state.vipFurniture[pid]; else state.vipFurniture[pid] = r;
      sfx('equip'); autoSave(); openSaloneVipModal();
    });
  }

  // ---- GIARDINO & CORTILE D'ESPOSIZIONE (PROPRIETÀ #5 — 6 STRUTTURE, OFFERTE NOBILI, INGRESSO PG!) ----
  function accrueCourtyardDaily() {
    ensureStep5State();
    if (!hasRoomUnlocked('cortile_esposizione')) return;
    const today = currentDayNumber();
    const last = state.courtyard.lastDay || today;
    if (today <= last) return;
    const days = Math.min(7, today - last);
    state.courtyard.lastDay = today;
    const sk = getSkillBonuses();
    const yMult = 1 + ((sk.yardYieldPct || 0) / 100);
    let earned = 0;
    const reports = [];
    for (const [stId, assign] of Object.entries(state.courtyard.slots || {})) {
      if (!assign || !assign.subId) continue;
      const p = (state.prigioniere || []).find(x => x.id === assign.subId);
      const stDef = (PROPERTIES.courtyard_structures || []).find(x => x.id === stId);
      if (!p || !stDef) continue;
      const basePay = assign.mode === 'use' ? stDef.useOro : stDef.viewOro;
      const got = Math.round(basePay * days * yMult);
      earned += got;
      if (assign.mode === 'use') {
        ensureSubStats(p);
        p.stress = clamp((p.stress || 0) + 12 * days, 0, 100);
        p.elasticity.anale = clamp((p.elasticity.anale || 0) + 10 * days, 0, 100);
      } else {
        p.stress = clamp((p.stress || 0) + 4 * days, 0, 100);
      }
      const rPool = (PROPERTIES.courtyard_reports && PROPERTIES.courtyard_reports[assign.mode]) || [];
      if (rPool.length) {
        const line = resolveGen(rPool[Math.floor(Math.random() * rPool.length)].replace(/\{P\}/g, p.nome.split(',')[0]).replace(/\{ST\}/g, stDef.nome), p.genere);
        reports.push(line + ' *(+' + got + ' Oro)*');
      }
    }
    if (earned > 0) {
      state.courtyard.bankOro = (state.courtyard.bankOro || 0) + earned;
      state.courtyard.lastReport = reports.join('\n\n');
      // 45% chance of a Noble Special Offer!
      const assignedSubs = Object.values(state.courtyard.slots || {}).filter(a => a && a.subId);
      if (assignedSubs.length && !state.courtyard.pendingOffer && Math.random() < 0.55) {
        const pickA = assignedSubs[Math.floor(Math.random() * assignedSubs.length)];
        const offers = PROPERTIES.noble_offers || [];
        const of = offers[Math.floor(Math.random() * offers.length)];
        if (of) state.courtyard.pendingOffer = { offerId: of.id, subId: pickA.subId };
      }
    }
  }

  function openCortile5Modal() {
    ensureStep5State();
    accrueCourtyardDaily();
    if (!hasRoomUnlocked('cortile_esposizione')) {
      openModal('🏛 Giardino & Cortile Bloccato', '<div class="m-card">Acquista **La Tenuta d\'Ossidiana (#5)** dall\'**Emissario della Corte di Velluto** in Piazza (di notte) per sbloccare il Giardino & Cortile d\'Esposizione!</div>');
      return;
    }
    const cy = state.courtyard;
    const bank = cy.bankOro || 0;
    const structs = (PROPERTIES && PROPERTIES.courtyard_structures) || [];
    const pend = cy.pendingOffer;
    const pendOffer = pend ? (PROPERTIES.noble_offers || []).find(o => o.id === pend.offerId) : null;
    const pendSub = pend ? (state.prigioniere || []).find(p => p.id === pend.subId) : null;

    const head =
      '<div class="covo-income-box">' +
        '<div class="m-row"><strong>🏛 Giardino &amp; Cortile d\'Esposizione (Tenuta #5)</strong><span class="pill-gold">Cassa Cortile: ' + bank + ' Oro</span></div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="cy-collect"' + (bank <= 0 ? ' disabled' : '') + '>💰 Ritira ' + bank + ' Oro &amp; Leggi Resoconto</button>' +
          '<button type="button" class="btn-sm ok" id="cy-enter-dom">👑 Entra nel Cortile (Guarda / Unisciti)</button>' +
          '<button type="button" class="btn-sm pink" id="cy-self-sub">⛓ Fatti Legare Tu alla Gogna (+Oro &amp; Preda!)</button>' +
        '</div>' +
      '</div>';

    const offerHtml = (pendOffer && pendSub)
      ? '<div class="defeat-phase-box">' +
          '<div class="m-row"><strong>💎 Offerta Speciale di un Nobile: ' + esc(pendOffer.titolo) + '</strong><span class="pill-gold">+' + pendOffer.pay + ' Oro!</span></div>' +
          '<div style="font-size:13px">' + fmtText(pendOffer.desc.replace(/\{P\}/g, pendSub.nome.split(',')[0])) + '</div>' +
          '<div class="chip-row"><button type="button" class="btn-crimson" id="cy-acc-offer">Accetta (+' + pendOffer.pay + ' Oro)</button><button type="button" class="btn-sm" id="cy-ref-offer">Rifiuta</button></div>' +
        '</div>'
      : '';

    const cards = '<div class="yard-grid">' + structs.map(st => {
      const built = cy.built.includes(st.id);
      const asg = cy.slots[st.id] || null;
      const subP = asg ? (state.prigioniere || []).find(p => p.id === asg.subId) : null;
      return '<div class="yard-card' + (asg && asg.mode === 'use' ? ' is-public-use' : '') + '">' +
        '<div class="m-row"><strong>' + esc(st.nome) + '</strong>' + (built ? '<span class="owned-pill">✓ Installata</span>' : '<span class="pill-gold">' + st.costo + ' Oro</span>') + '</div>' +
        '<div class="muted" style="font-size:11px">' + esc(st.desc) + ' · Sguardi: <b>+' + st.viewOro + 'g/g</b> · Uso Pubblico: <b>+' + st.useOro + 'g/g</b></div>' +
        (!built
          ? '<button type="button" class="btn-crimson" data-cy-build="' + st.id + '"' + (state.stats.oro < st.costo ? ' disabled' : '') + '>Installa Struttura (' + st.costo + ' Oro)</button>'
          : (subP
            ? '<div><b>Esposta: ' + esc(subP.nome.split(',')[0]) + '</b> (' + (asg.mode === 'use' ? '🔥 Uso Pubblico' : '👁 Solo Sguardi') + ')</div>' +
              '<div class="chip-row"><button type="button" class="btn-sm pink" data-cy-tog="' + st.id + '">Cambia Regime</button><button type="button" class="btn-sm danger" data-cy-rem="' + st.id + '">Slega</button></div>'
            : ((state.prigioniere || []).length
              ? '<div class="chip-row"><select class="job-sel" id="cy-sel-' + st.id + '">' + state.prigioniere.map(p => '<option value="' + p.id + '">' + esc(p.nome.split(',')[0]) + '</option>').join('') + '</select>' +
                '<button type="button" class="btn-sm ok" data-cy-asg="' + st.id + '" data-cy-m="view">👁 Sguardi</button>' +
                '<button type="button" class="btn-crimson" data-cy-asg="' + st.id + '" data-cy-m="use">🔥 Uso Pubblico</button></div>'
              : '<span class="muted" style="font-size:11px">Servono Sub da esporre.</span>'))) +
      '</div>';
    }).join('') + '</div>';

    openModal('🏛 Giardino & Cortile d\'Esposizione (Tenuta #5)', head + offerHtml + cards);

    if ($('cy-collect')) $('cy-collect').onclick = () => {
      if ((cy.bankOro || 0) <= 0) return;
      const got = cy.bankOro;
      cy.bankOro = 0;
      state.stats.oro += got;
      const repTxt = cy.lastReport || 'Hai ritirato gli incassi dei biglietti dal giardino privato.';
      cy.lastReport = '';
      sfx('win'); closeModal();
      setEvent('🏛 Resoconto del Cortile d\'Esposizione', repTxt, ['+' + got + ' Oro']);
      autoSave(); renderHud();
    };
    if ($('cy-acc-offer') && pendOffer && pendSub) $('cy-acc-offer').onclick = () => {
      state.stats.oro += pendOffer.pay;
      pendSub.stress = clamp((pendSub.stress || 0) + (pendOffer.stress || 18), 0, 100);
      pendSub.obbedienza = clamp((pendSub.obbedienza || 40) + (pendOffer.ob || 5), 0, 100);
      if (pendOffer.id === 'no_milking_show') state.fluids.essenza_sperma = (state.fluids.essenza_sperma || 0) + 1;
      cy.pendingOffer = null;
      sfx('win'); closeModal();
      setEvent('💎 ' + pendOffer.titolo, pendOffer.prose.replace(/\{P\}/g, pendSub.nome.split(',')[0]), ['+' + pendOffer.pay + ' Oro']);
      autoSave(); renderHud();
    };
    if ($('cy-ref-offer')) $('cy-ref-offer').onclick = () => { cy.pendingOffer = null; toast('Offerta rifiutata.'); autoSave(); openCortile5Modal(); };
    if ($('cy-enter-dom')) $('cy-enter-dom').onclick = () => {
      const assigned = Object.entries(cy.slots || {}).filter(([,a]) => a && a.subId);
      if (!assigned.length) { toast('Lega prima almeno una Sub su una struttura del cortile!'); return; }
      const [stId, a] = assigned[0];
      const sp = (state.prigioniere || []).find(x => x.id === a.subId);
      const stD = structs.find(x => x.id === stId);
      if (!sp || !stD) return;
      advanceMinutes(40, true);
      state.stats.oro += 85; state.stats.libido = 0; addRep(4, 0);
      closeModal(); sfx('win');
      setEvent('👑 Ingresso nel Cortile d\'Esposizione', 'Scendi personalmente nel giardino illuminato dalle lanterne mentre due ospiti osservano **' + sp.nome.split(',')[0] + '** bloccata su **' + stD.nome + '**. Prendi il comando della scena unendoti agli ospiti in un\'esibizione di dominio e possesso totale che strappa applausi e mance extra!', ['+85 Oro', '+4 Timore', 'Libido 0']);
      autoSave(); renderHud();
    };
    if ($('cy-self-sub')) $('cy-self-sub').onclick = () => {
      if ((state.stats.ene || 0) < 12) { toast('💤 Servono almeno 12% ENE!'); return; }
      spendEnergy(10, false); advanceMinutes(60, true);
      const pay = 140 + (state.stats.lv || 1) * 10;
      state.stats.oro += pay; addRep(0, 8);
      state.stats.dom_sub = clamp(state.stats.dom_sub - 6, -50, 50);
      state.stats.libido = clamp(state.stats.libido + 40, 0, state.stats.libido_max);
      const badges = ['+' + pay + ' Oro', '+8 Fama da Preda'];
      awardPgSubTrain('bondage', 45, badges);
      closeModal(); sfx('win');
      setEvent('⛓ Esposto alla Gogna del tuo Cortile!', 'Fai chiudere i tuoi stessi polsi e il collo nella **Gogna del Giardino** aprendo i cancelli agli ospiti paganti della notte. Per un\'ora intera mani avide, commenti osceni, spanking e bocche affamate si alternano sul tuo corpo indifeso mentre il vassoio d\'oro si riempie davanti ai tuoi occhi lucidi di Subspace!', badges);
      autoSave(); renderHud();
    };
    $('modal-body').querySelectorAll('[data-cy-build]').forEach(b => b.onclick = () => {
      const st = structs.find(x => x.id === b.dataset.cyBuild);
      if (!st || state.stats.oro < st.costo || cy.built.includes(st.id)) return;
      state.stats.oro -= st.costo; cy.built.push(st.id);
      sfx('win'); toast('🏛 Installata: ' + st.nome + '!');
      autoSave(); renderHud(); openCortile5Modal();
    });
    $('modal-body').querySelectorAll('[data-cy-asg]').forEach(b => b.onclick = () => {
      const sid = b.dataset.cyAsg, mode = b.dataset.cyM;
      const sel = $('cy-sel-' + sid);
      if (!sel || !sel.value) return;
      cy.slots[sid] = { subId: sel.value, mode };
      sfx('equip'); toast('⛓ Sub legata in cortile (' + (mode === 'use' ? 'Uso Pubblico' : 'Solo Sguardi') + ')!');
      autoSave(); openCortile5Modal();
    });
    $('modal-body').querySelectorAll('[data-cy-tog]').forEach(b => b.onclick = () => {
      const sid = b.dataset.cyTog;
      if (cy.slots[sid]) cy.slots[sid].mode = cy.slots[sid].mode === 'use' ? 'view' : 'use';
      autoSave(); openCortile5Modal();
    });
    $('modal-body').querySelectorAll('[data-cy-rem]').forEach(b => b.onclick = () => {
      delete cy.slots[b.dataset.cyRem];
      toast('Sub slegata dal cortile.');
      autoSave(); openCortile5Modal();
    });
  }

  // ---- ASTA CLANDESTINA (OGNI 4 GIORNI: COMPRA RELIQUIE/SCHIAVI RARI + METTI ALL'ASTA UNA SUB!) ----
  function isAuctionOpenToday() {
    ensureStep5State();
    return state.auctionForceOpen || (currentDayNumber() % 4 === 0);
  }

  function openAstaModal() {
    ensureStep5State();
    if (!isAuctionOpenToday()) {
      const rem = 4 - (currentDayNumber() % 4);
      openActivityBlockedModal('Asta Clandestina Non Attiva Oggi', 'L\'**Asta Clandestina dei Bassifondi** si tiene ogni **4 giorni di gioco** (prossima asta tra **' + rem + ' giorni**, Giorno ' + (currentDayNumber() + rem) + ').', {});
      return;
    }
    const relics = (DUNGEONS_WORLD && DUNGEONS_WORLD.auction_relics) || [];
    const slvs = (DUNGEONS_WORLD && DUNGEONS_WORLD.auction_slaves) || [];

    const relHtml = relics.map(r => {
      const bought = state.boughtAuctionIds.includes(r.id);
      const it = CAT_MAP[r.id];
      return '<div class="set-row"><div><b>★ ' + esc(r.nome) + '</b><div class="buff-txt">' + esc(it ? it.buff_txt : '') + '</div></div>' +
        (bought ? '<span class="owned-pill">✓ Aggiudicata</span>' : '<button type="button" class="btn-crimson" data-auc-rel="' + r.id + '"' + (state.stats.oro < r.baseBid ? ' disabled' : '') + '>Aggiudica (' + r.baseBid + ' Oro)</button>') + '</div>';
    }).join('');

    const slvHtml = slvs.filter(s => !(s.genere === 'futa' && !state.allowFuta) && !(/femboy/i.test(s.archetipo) && !state.allowFemboy)).map(s => {
      const bought = state.boughtAuctionIds.includes(s.id) || (state.prigioniere || []).some(p => p.id === s.id);
      const full = (state.prigioniere || []).length >= currentCovoTier().cap;
      return '<div class="set-row"><div><b>⛓ ' + esc(s.nome) + '</b> <span class="char-pill">' + esc(s.carattere) + '</span><div class="muted" style="font-size:11px">' + esc(s.note) + '</div></div>' +
        (bought ? '<span class="owned-pill">✓ Tua</span>' : '<button type="button" class="btn-crimson" data-auc-slv="' + s.id + '"' + (full || state.stats.oro < s.baseBid ? ' disabled' : '') + '>' + (full ? 'Covo pieno' : 'Offri (' + s.baseBid + 'g)') + '</button>') + '</div>';
    }).join('');

    const sellSubHtml = (state.prigioniere || []).length
      ? state.prigioniere.map(p => {
          const baseV = calcSlaveResaleValue(p);
          return '<div class="set-row"><div><b>' + esc(p.nome) + '</b> <span class="pill-muted">Base ' + baseV + 'g → Rilanci fino a ~' + Math.round(baseV * 2.2) + 'g!</span></div>' +
            '<button type="button" class="btn-sm pink" data-auc-sell="' + p.id + '">Metti all\'Asta!</button></div>';
        }).join('')
      : '<div class="muted" style="font-size:12px">Nessuna Sub da mettere all\'asta.</div>';

    openModal('🔨 Asta Clandestina — Giorno ' + currentDayNumber() + ' (Oro: ' + state.stats.oro + ')',
      '<div class="m-card"><strong>★ Reliquie Esclusive (Non comprabili nei negozi!)</strong>' + relHtml + '</div>' +
      '<div class="m-card"><strong>⛓ Schiavi Rari da Collezione</strong>' + (slvHtml || '<div class="muted">Nessun lotto compatibile coi tuoi filtri.</div>') + '</div>' +
      '<div class="m-card"><strong>💰 Metti all\'Asta una Tua Sub (Rilanci dal Vivo!)</strong>' + sellSubHtml + '</div>'
    );

    $('modal-body').querySelectorAll('[data-auc-rel]').forEach(b => b.onclick = () => {
      const r = relics.find(x => x.id === b.dataset.aucRel);
      if (!r || state.stats.oro < r.baseBid || state.boughtAuctionIds.includes(r.id)) return;
      state.stats.oro -= r.baseBid;
      state.boughtAuctionIds.push(r.id);
      addBag(r.id, 1);
      sfx('win'); toast('★ Reliquia aggiudicata all\'Asta: ' + r.nome + '!');
      autoSave(); renderHud(); openAstaModal();
    });
    $('modal-body').querySelectorAll('[data-auc-slv]').forEach(b => b.onclick = () => {
      const s = slvs.find(x => x.id === b.dataset.aucSlv);
      if (!s || state.stats.oro < s.baseBid || state.prigioniere.length >= currentCovoTier().cap) return;
      state.stats.oro -= s.baseBid;
      state.boughtAuctionIds.push(s.id);
      state.prigioniere.push(Object.assign({}, s, { equip: emptyEquip(), mansione: 'taverna', trainBonusVal: 60 }));
      sfx('win'); toast('⛓ Aggiudicato all\'Asta: ' + s.nome + '!');
      autoSave(); renderHud(); openAstaModal();
    });
    $('modal-body').querySelectorAll('[data-auc-sell]').forEach(b => b.onclick = () => {
      const p = (state.prigioniere || []).find(x => x.id === b.dataset.aucSell);
      if (!p) return;
      let curBid = Math.round(calcSlaveResaleValue(p) * 1.15);
      let round = 1;
      const runBid = () => {
        openModal('🔨 Asta dal Vivo — ' + p.nome.split(',')[0],
          '<div class="defeat-phase-box">' +
            '<div class="m-row"><strong>Round ' + round + '/3 · Offerta Corrente</strong><span class="pill-gold">' + curBid + ' Oro!</span></div>' +
            '<div class="scene-desc" style="font-size:14.5px">Sul palco illuminato i mercanti e i nobili della Corte alzano le palette per **' + esc(p.nome) + '** (Obbedienza ' + p.obbedienza + '%). Puoi battere il martello ora o spingere un altro rilancio (rischio che l\'offerente si ritiri al 25%)!</div>' +
          '</div>' +
          '<div class="chip-row">' +
            '<button type="button" class="btn-crimson" id="auc-accept">🔨 Aggiudica Ora (+' + curBid + ' Oro)</button>' +
            (round < 3 ? '<button type="button" class="btn-sm pink" id="auc-push">🔥 Spingi Rilancio (+35% Oro · 25% rischio ritiro)</button>' : '') +
            '<button type="button" class="btn-sm" id="auc-cancel">Ritira dal Palco</button>' +
          '</div>'
        );
        $('auc-cancel').onclick = () => openAstaModal();
        $('auc-accept').onclick = () => {
          const idx = state.prigioniere.findIndex(x => x.id === p.id);
          if (idx >= 0) {
            state.prigioniere.splice(idx, 1);
            state.party = (state.party || []).filter(id => id !== p.id);
            if (p.equip) Object.values(p.equip).filter(Boolean).forEach(iid => addToBaule(iid, 1));
            state.stats.oro += curBid;
            sfx('win'); closeModal();
            setEvent('🔨 Vendita Record all\'Asta!', 'Il martello batte tre volte: **' + p.nome + '** è stata aggiudicata per **' + curBid + ' Oro**! Tutti gli oggetti che indossava sono stati riposti nel Baule.', ['+' + curBid + ' Oro']);
            autoSave(); renderHud();
          }
        };
        if ($('auc-push')) $('auc-push').onclick = () => {
          round += 1;
          if (Math.random() < 0.25) {
            curBid = Math.round(curBid * 0.85);
            toast('⚠ Un compratore si è ritirato! Offerta scesa a ' + curBid + ' Oro.');
          } else {
            curBid = Math.round(curBid * 1.35);
            sfx('win'); toast('🔥 Nuovo rilancio! ' + curBid + ' Oro!');
          }
          runBid();
        };
      };
      runBid();
    });
  }

  // ---- SISSY WALK (PASSEGGIATA ESPOSTA COL TELECOMANDO!) ----
  function openSissyWalkModal() {
    ensureStep5State();
    const elap = (state.totalMin || 0) - (state.lastSissyWalkMin || -9999);
    if (elap < 90) {
      openActivityBlockedModal('Sissy Walk in Cooldown', 'Hai appena attraversato la Piazza esposta! Attendi ancora **' + (90 - elap) + ' minuti** prima della prossima Sissy Walk.', {});
      return;
    }
    if ((state.stats.ene || 0) < 10) {
      openActivityBlockedModal('Troppo Esausto per la Sissy Walk', 'Servono almeno **10% ENE** per reggere i tacchi e il telecomando in pubblico.', { needEne: true, retryFn: openSissyWalkModal });
      return;
    }
    const steps = (DUNGEONS_WORLD && DUNGEONS_WORLD.sissy_walk_steps) || [];
    let idx = 0;
    const sk = getSkillBonuses();
    const hasRemote = state.equip && (state.equip.giochi === 'vibratore_remoto' || state.equip.castita);
    const renderWalk = () => {
      const st = steps[idx];
      const isLast = idx >= steps.length - 1;
      openModal('🎀 Sissy Walk — Passeggiata Esposta (' + (idx + 1) + '/' + steps.length + ')',
        '<div class="defeat-phase-box"><div class="m-row"><strong>' + esc(st.head) + '</strong><span class="pill-gold">' + (hasRemote ? '🔥 Bonus Gabbietta/Remoto!' : 'Passeggiata Base') + '</span></div>' +
        '<div class="scene-desc" style="font-size:15px">' + fmtProse(st.text, state.genere) + '</div></div>' +
        '<div class="chip-row"><button type="button" class="btn-crimson" id="sw-next">' + (isLast ? 'Arriva alla Lanterna &amp; Incassa Mance →' : 'Continua sui Tacchi →') + '</button></div>'
      );
      $('sw-next').onclick = () => {
        if (!isLast) { sfx('click'); idx += 1; renderWalk(); return; }
        state.lastSissyWalkMin = state.totalMin || 0;
        advanceMinutes(35); spendEnergy(8, false);
        const pay = Math.round((85 + (state.stats.lv || 1) * 14 + (hasRemote ? 35 : 0)) * (1 + ((sk.sissyWalkPct || 0) + (sk.tipsPct || 0)) / 100));
        state.stats.oro += pay;
        state.fem = clamp((state.fem || 0) + 10, 0, 100);
        state.stats.libido = clamp(state.stats.libido + 32, 0, state.stats.libido_max);
        addRep(0, 5);
        const b = ['+' + pay + ' Oro', '+10% Fem', '+5 Preda'];
        awardXp(65, b);
        awardPgSubTrain('edging', 38, b);
        syncSkillTreeMutations(false);
        closeModal(); sfx('win');
        setEvent('🎀 Sissy Walk Completata!', 'Arrivi fino in fondo al quartiere tra fischi, mance infilate nello scollo e gambe tremanti di Subspace!', b);
        autoSave(); renderHud(); renderHub();
      };
    };
    renderWalk();
  }

  // ---- 4 DUNGEON MULTI-STANZA NON RIPETIBILI (ONE-SHOT!) + FUGA DALLA CELLA ----
  function openDungeonsModal() {
    ensureStep5State();
    const list = ((DUNGEONS_WORLD && DUNGEONS_WORLD.dungeons) || []).filter(d => !state.clearedDungeons.includes(d.id));
    if (!list.length) {
      openModal('🗝 Tutti i Dungeon Ripuliti!', '<div class="m-card">Hai già conquistato tutti e 4 i Dungeon Unici dei Bassifondi! Nuovi capitoli della storia aggiungeranno nuovi dungeon.</div>');
      return;
    }
    const cards = list.map(d => {
      const rel = CAT_MAP[d.relicDrop];
      return '<div class="dg-card">' +
        '<div class="m-row"><strong>🗝 ' + esc(d.nome) + '</strong><span class="pill-gold">' + esc(d.lvRec) + ' · ' + d.rooms.length + ' Stanze (One-Shot)</span></div>' +
        '<div style="font-size:12.5px">' + esc(d.desc) + '</div>' +
        '<div class="buff-txt">Ricompensa Boss: +' + d.goldWin + ' Oro · +' + d.xpWin + ' XP · +1 PA · ★ ' + esc(rel ? rel.nome : d.relicDrop) + '</div>' +
        '<button type="button" class="btn-crimson" data-dg-start="' + d.id + '">⚔ Entra nel Dungeon</button>' +
      '</div>';
    }).join('');
    openModal('🗝 Dungeon Multi-Stanza (Non Ripetibili · Lv.1–50)', cards);
    $('modal-body').querySelectorAll('[data-dg-start]').forEach(b => b.onclick = () => {
      if ((state.stats.ene || 0) < 15) {
        openActivityBlockedModal('Energia Bassa per il Dungeon', 'Servono almeno **15% ENE** per scendere in un Dungeon.', { needEne: true, retryFn: openDungeonsModal });
        return;
      }
      const dg = list.find(x => x.id === b.dataset.dgStart);
      if (!dg) return;
      activeDungeon = { id: dg.id, roomIdx: 0, lootGold: 0, lootItems: [] };
      renderDungeonRoom();
    });
  }

  function renderDungeonRoom() {
    if (!activeDungeon) return;
    const dg = (DUNGEONS_WORLD.dungeons || []).find(x => x.id === activeDungeon.id);
    if (!dg) { activeDungeon = null; return; }
    if (activeDungeon.roomIdx >= dg.rooms.length) {
      // DUNGEON CLEARED PERMANENTLY (ONE-SHOT!)
      if (!state.clearedDungeons.includes(dg.id)) state.clearedDungeons.push(dg.id);
      const totGold = dg.goldWin + (activeDungeon.lootGold || 0);
      state.stats.oro += totGold;
      const b = ['+' + totGold + ' Oro'];
      awardXp(dg.xpWin, b);
      grantBonusPaOnce('pa_dg_' + dg.id, dg.id === 'dg_sotterranei_velluto' ? 2 : 1, dg.nome);
      if (dg.relicDrop && CAT_MAP[dg.relicDrop]) { addBag(dg.relicDrop, 1); b.push('★ ' + CAT_MAP[dg.relicDrop].nome); }
      (activeDungeon.lootItems || []).forEach(iid => addBag(iid, 1));
      activeDungeon = null;
      closeModal(); sfx('win');
      setEvent('🏆 DUNGEON CONQUISTATO — ' + dg.nome, 'Hai superato ogni stanza, trappola e il Boss finale di **' + dg.nome + '**! Questo dungeon è ora ripulito definitivamente e scompare dalla lista.', b);
      autoSave(); renderHud(); renderHub();
      return;
    }

    const r = dg.rooms[activeDungeon.roomIdx];
    const dots = '<div class="dg-progress-dots">' + dg.rooms.map((rm, i) =>
      '<span class="dg-dot' + (i < activeDungeon.roomIdx ? ' is-done' : (i === activeDungeon.roomIdx ? ' is-cur' : '')) + '">S' + (i + 1) + '</span>'
    ).join('') + '</div>';

    let body = '<div class="dg-card">' + dots +
      '<div class="m-row"><strong>Stanza ' + (activeDungeon.roomIdx + 1) + '/' + dg.rooms.length + ' · ' + esc(r.titolo) + '</strong><span class="pill-gold">Bottino accumulato: ' + activeDungeon.lootGold + 'g</span></div>' +
      '<div class="scene-desc" style="font-size:14.5px">' + fmtProse(r.text, state.genere) + '</div></div>';

    let btns = '';
    if (r.type === 'fight' || r.type === 'boss') {
      btns = '<button type="button" class="btn-crimson" id="dg-fight">⚔ ' + (r.type === 'boss' ? 'Affronta il BOSS Finale!' : 'Combatti nella Stanza') + '</button>';
    } else if (r.type === 'trap') {
      btns = '<button type="button" class="btn-crimson" id="dg-trap-go">⚡ Prova a Disinnescare / Schivare la Trappola (' + (r.trapKind === 'gas' ? 'Gas Afrodisiaco' : 'Vincoli & Gabbia') + ')</button>';
    } else if (r.type === 'cell') {
      btns = '<button type="button" class="btn-crimson" id="dg-cell-cap">⛓ Cattura &amp; Porta al Covo (' + esc(r.slaveReward.nome.split(',')[0]) + ')</button>' +
             '<button type="button" class="btn-sm ok" id="dg-cell-free">🔓 Libera in Cambio di Bottino (+120 Oro)</button>';
    } else if (r.type === 'chest') {
      btns = '<button type="button" class="btn-crimson" id="dg-chest-open">💰 Apri Forziere (+' + r.gold + ' Oro &amp; Oggetto)</button>';
    } else if (r.type === 'camp') {
      const hasFm = hasAnyPortableFm();
      const hasSuck = countToolInCovoOrBag('sucker_portatile') > 0;
      btns = '<button type="button" class="btn-sm ok" id="dg-camp-rest">⛺ Riposa sul Posto (+50% HP/MP/ENE)</button>' +
             (hasFm || hasSuck ? '<button type="button" class="btn-sm pink" id="dg-camp-mach">⚙ Monta Macchinari Portatili (+Fluido &amp; XP!)</button>' : '') +
             '<button type="button" class="btn-crimson" id="dg-next">Prosegui alla Stanza Successiva →</button>';
    }
    btns += '<button type="button" class="btn-sm" id="dg-retreat">🚪 Ritirati in Piazza</button>';

    openModal('🗝 ' + dg.nome, body + '<div class="chip-row">' + btns + '</div>');

    if ($('dg-retreat')) $('dg-retreat').onclick = () => { activeDungeon = null; closeModal(); toast('Sei uscito dal Dungeon (potrai riprovarlo!).'); };
    if ($('dg-next')) $('dg-next').onclick = () => { activeDungeon.roomIdx += 1; renderDungeonRoom(); };
    if ($('dg-camp-rest')) $('dg-camp-rest').onclick = () => {
      state.stats.hp = clamp(state.stats.hp + Math.round(state.stats.hp_max * 0.5), 1, state.stats.hp_max);
      state.stats.mp = clamp(state.stats.mp + Math.round(state.stats.mp_max * 0.5), 0, state.stats.mp_max);
      state.stats.ene = clamp((state.stats.ene || 0) + 45, 0, state.stats.ene_max || 100);
      advanceMinutes(45, true); sfx('win'); toast('⛺ Riposo nel dungeon completato!');
      activeDungeon.roomIdx += 1; renderHud(); renderDungeonRoom();
    };
    if ($('dg-camp-mach')) $('dg-camp-mach').onclick = () => {
      const fk = state.genere === 'donna' ? 'squirt_nettare' : 'essenza_sperma';
      state.fluids[fk] = (state.fluids[fk] || 0) + 1;
      awardXp(45); sfx('magic'); toast('⚙ Macchinari portatili usati nell\'accampamento: +1 Fluido & +45 XP!');
      activeDungeon.roomIdx += 1; renderHud(); renderDungeonRoom();
    };
    if ($('dg-chest-open')) $('dg-chest-open').onclick = () => {
      activeDungeon.lootGold += r.gold || 150;
      if (r.item) activeDungeon.lootItems.push(r.item);
      sfx('win'); toast('💰 Trovati +' + r.gold + ' Oro!');
      activeDungeon.roomIdx += 1; renderDungeonRoom();
    };
    if ($('dg-cell-cap')) $('dg-cell-cap').onclick = () => {
      const s = r.slaveReward;
      if (state.prigioniere.length >= currentCovoTier().cap) { toast('Covo pieno! Libera in cambio di oro.'); return; }
      if (!state.prigioniere.some(p => p.id === s.id)) state.prigioniere.push(Object.assign({}, s, { equip: emptyEquip(), mansione: 'taverna' }));
      sfx('win'); toast('⛓ ' + s.nome + ' inviata al tuo Covo!');
      activeDungeon.roomIdx += 1; renderDungeonRoom();
    };
    if ($('dg-cell-free')) $('dg-cell-free').onclick = () => {
      activeDungeon.lootGold += 120; sfx('win'); toast('🔓 Liberata: +120 Oro di ricompensa!');
      activeDungeon.roomIdx += 1; renderDungeonRoom();
    };
    if ($('dg-trap-go')) $('dg-trap-go').onclick = () => {
      const sk = getSkillBonuses();
      const maskRed = (state.equip && (state.equip.viso === 'ext_maschera_antigas' || state.equip.viso === 'gmp_cappuccio')) ? 0.35 : 0;
      const okChance = clamp(0.42 + (effStat('spd') * 0.015) + ((sk.trapEsc || 0) / 100) + (r.trapKind === 'gas' ? ((sk.trapRes || 0) / 100 + maskRed) : 0), 0.25, 0.92);
      if (Math.random() < okChance) {
        sfx('win'); toast('✓ Trappola schivata alla perfezione!');
      } else if (r.trapKind === 'gas') {
        state.stats.libido = clamp(state.stats.libido + 45, 0, state.stats.libido_max);
        sfx('hit'); toast('💨 Gas Afrodisiaco inalato (+45 Voglia prima del prossimo scontro)!');
      } else {
        // Vincoli / Gabbia trap (NO patrol capture!)
        const cid = state.genere === 'donna' ? 'cintura_castita' : 'gabbia_castita';
        if (!state.equip.castita && CAT_MAP[cid] && isItemCompatible(CAT_MAP[cid], state)) {
          state.equip.castita = cid; state.chastityKeyHolder = 'enemy:trap_' + dg.id;
          toast('🔒 La trappola ti ha chiuso in castità! (-14 HP)');
        } else {
          toast('⛓ Vincoli a scatto ti feriscono (-16 HP)!');
        }
        state.stats.hp = Math.max(12, state.stats.hp - 15);
        sfx('hit');
      }
      activeDungeon.roomIdx += 1; renderHud(); renderDungeonRoom();
    };
    if ($('dg-fight')) $('dg-fight').onclick = () => {
      const lv = Math.max(dg.lvNum, state.stats.lv || 1);
      const dynId = 'dg_sc_' + dg.id + '_' + activeDungeon.roomIdx;
      STORY.scontri[dynId] = {
        id: dynId, nome: dg.nome + ' — ' + r.titolo, descrizione: r.text,
        nemici: (r.nemici || []).map(e => ({
          nome: e.nome, livello: lv, genere: e.genere || 'donna', ruolo: e.ruolo || 'Combattente',
          arma: e.arma || 'arma_spada_mercenario', abiti: e.abiti || 'Coperto',
          hp_max: Math.round((r.type === 'boss' ? 58 : 38) + lv * 13),
          libido_max: Math.round((r.type === 'boss' ? 68 : 48) + lv * 9),
          atk: 9 + lv * 2, def: 5 + lv, erotic_pwr: 11 + lv * 2,
          debolezze: ['Piacere', 'Vincolo'], resistenze: []
        }))
      };
      closeModal();
      startCombat(dynId, { dungeonMeta: { dgId: dg.id, roomIdx: activeDungeon.roomIdx } });
    };
  }

  function openDungeonCellEscape(dgMeta) {
    ensureStep5State();
    const lostCarry = Math.round(state.stats.oro * 0.15);
    state.stats.oro = Math.max(0, state.stats.oro - lostCarry);
    if (activeDungeon) activeDungeon.lootGold = Math.round((activeDungeon.lootGold || 0) * 0.4);
    const hasSub = getActivePartyMembers().length > 0;
    const sk = getSkillBonuses();

    openModal('⛓ Prigionia Temporanea nel Dungeon — Fuga dalla Cella',
      '<div class="defeat-phase-box">' +
        '<div class="scene-desc" style="font-size:15px">Ti risvegli con i polsi indolenziti dentro una cella umida del dungeon: i nemici ti hanno preso **' + lostCarry + ' Oro** dalla borsa personale *(la cassa nel tuo Covo è 100% al sicuro!)* e una guardia sorveglia il corridoio fuori dalle sbarre. Come esci di qui?</div>' +
      '</div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="esc-lock">🔓 Scassina la Serratura (Agilità &amp; Abilità)</button>' +
        '<button type="button" class="btn-sm pink" id="esc-sed">💋 Seduci la Guardia attraverso le Sbarre</button>' +
        (state.sera.sveglia ? '<button type="button" class="btn-sm ok" id="esc-sera">🦇 Chiama Sera (Forma Demoniaca)</button>' : '') +
        (hasSub ? '<button type="button" class="btn-sm ok" id="esc-sub">⛓ Fatti Liberare dalla tua Sub in Scorta</button>' : '') +
      '</div>'
    );
    const finishEsc = (msg) => {
      activeDungeon = null;
      state.stats.hp = Math.max(30, Math.round(state.stats.hp_max * 0.55));
      closeModal(); sfx('win');
      setEvent('🔓 Fuga dalla Cella del Dungeon', msg, ['Rientrato in Piazza', 'Cassa Covo al Sicuro']);
      autoSave(); renderHud(); renderHub();
    };
    $('esc-lock').onclick = () => finishEsc('Con un ferro piegato e sangue freddo fai scattare la vecchia serratura della cella prima del cambio turno, sgattaiolando fuori nei canali!');
    $('esc-sed').onclick = () => {
      state.stats.libido = clamp(state.stats.libido + 25, 0, state.stats.libido_max);
      finishEsc('Attiri la guardia contro le sbarre con voce bassa e mani bollenti: appena apre la porta per prenderti, le sfili le chiavi e la lasci ansimante sul pavimento!');
    };
    if ($('esc-sera')) $('esc-sera').onclick = () => finishEsc('**Sera** cresce in forma demoniaca tra le sbarre, mette fuori gioco il carceriere con un colpo d\'ala e ti trascina via nel buio ridendo.');
    if ($('esc-sub')) $('esc-sub').onclick = () => finishEsc('La tua Sub di scorta si infiltra silenziosa nel corridoio, distrae la guardia e ti apre la porta della cella prima di tornare insieme alla base!');
  }

  // ---- BRIDGE GUARD CHECKPOINT IN FOG / INDECENT ATTIRE ----
  function maybeTriggerBridgeCheckpoint() {
    ensureStep5State();
    const w = currentWeatherObj();
    const indecent = isPlayerNakedOrHalf() || hasAnyDamagedWorn() || (state.equip && state.equip.bocca);
    const chance = (w.id === 'nebbia' ? 0.24 : 0.08) + (indecent ? 0.14 : 0);
    if (Math.random() > chance) return false;
    openModal('🛡 Posto di Blocco delle Guardie al Ponte',
      '<div class="m-card"><div class="scene-desc" style="font-size:14.5px">Nella ' + esc(w.nome.toLowerCase()) + ' due guardie del ponte alzano le lanterne bloccandoti il passo per una perquisizione!' + (indecent ? ' Squadrano subito il tuo aspetto provocante o gli abiti strappati con sorrisi pieni di malizia.' : '') + '</div></div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-sm ok" id="bg-bribe"' + (state.stats.oro < 20 ? ' disabled' : '') + '>💰 Paga Pedaggio (20 Oro)</button>' +
        '<button type="button" class="btn-sm pink" id="bg-flirt">💋 Seduci / Esibisciti (+Preda, Passi Gratis)</button>' +
        '<button type="button" class="btn-crimson" id="bg-intimidate">👑 Intimidisci (Timore / Forza)</button>' +
      '</div>'
    );
    $('bg-bribe').onclick = () => { state.stats.oro -= 20; closeModal(); toast('🛡 Pedaggio pagato: passi senza problemi.'); autoSave(); renderHud(); };
    $('bg-flirt').onclick = () => { addRep(0, 3); state.stats.libido = clamp(state.stats.libido + 12, 0, state.stats.libido_max); closeModal(); toast('💋 Le guardie ti lasciano passare con fischi e +3 Preda!'); autoSave(); renderHud(); };
    $('bg-intimidate').onclick = () => { addRep(2, 0); closeModal(); toast('👑 Abbassano le picche e ti fanno largo (+2 Timore)!'); autoSave(); renderHud(); };
    return true;
  }

  // ================= KHARVEN V2.0 STEP 6: SUB NICKNAMES, DRAMA, SANDBOX (3-4 STEP) & PORTABLE MACHINES =================
  function subShortName(p) {
    if (!p) return 'Sub';
    return p.soprannome ? p.soprannome : (p.nome || 'Sub').split(',')[0];
  }

  function subDisplayName(p) {
    if (!p) return 'Sub';
    return p.soprannome ? (p.nome + ' «' + p.soprannome + '»') : p.nome;
  }

  function areSubsComplici(p1, p2) {
    if (!p1 || !p2) return false;
    return Array.isArray(p1.complici) && p1.complici.includes(p2.id);
  }

  function linkSubsComplici(p1, p2) {
    if (!p1 || !p2 || p1.id === p2.id) return;
    if (!Array.isArray(p1.complici)) p1.complici = [];
    if (!Array.isArray(p2.complici)) p2.complici = [];
    if (!p1.complici.includes(p2.id)) p1.complici.push(p2.id);
    if (!p2.complici.includes(p1.id)) p2.complici.push(p1.id);
  }

  function openRenameSubModal(subId) {
    const p = (state.prigioniere || []).find(x => x.id === subId);
    if (!p) return;
    const presets = ['Principessa', 'Toro #1', 'Vacca', 'Cagnolina', 'Sissy', 'Bambola', 'Mobile Vivo', 'Gattina'];
    const html =
      '<div class="m-card">' +
        '<strong>✏ Rinomina &amp; Soprannome — ' + esc(p.nome) + '</strong>' +
        '<div class="form-row"><label>Nome Completo</label><input type="text" id="rn-name" maxlength="38" value="' + esc(p.nome) + '"></div>' +
        '<div class="form-row"><label>Soprannome / Titolo (usato nei testi!)</label><input type="text" id="rn-nick" maxlength="24" placeholder="es. Principessa, Vacca, Toro #1..." value="' + esc(p.soprannome || '') + '"></div>' +
        '<div class="chip-row">' + presets.map(pr => '<button type="button" class="chip" data-rn-pre="' + esc(pr) + '">' + esc(pr) + '</button>').join('') + '</div>' +
        '<div class="chip-row" style="margin-top:8px"><button type="button" class="btn-crimson" id="rn-save">✓ Salva Nome &amp; Titolo</button><button type="button" class="btn-sm" id="rn-back">← Indietro</button></div>' +
      '</div>';
    openModal('✏ Rinomina Sub & Soprannome', html);
    $('modal-body').querySelectorAll('[data-rn-pre]').forEach(b => b.onclick = () => { if ($('rn-nick')) $('rn-nick').value = b.dataset.rnPre; });
    $('rn-back').onclick = () => openPrisonersModal();
    $('rn-save').onclick = () => {
      const nn = ($('rn-name').value || '').trim();
      const nk = ($('rn-nick').value || '').trim();
      if (nn) p.nome = nn;
      p.soprannome = nk || '';
      sfx('win'); toast('✏ Salvato: ' + subDisplayName(p));
      autoSave(); openPrisonersModal();
    };
  }

  // ---- GELOSIA, COMPLICITÀ & RIVOLTE TRA SUB ----
  function maybeTriggerSubDrama() {
    ensureStep5State();
    if (!state || !isAtCovo() || !PRIVATE_SESSIONS || !PRIVATE_SESSIONS.sub_drama) return false;
    const subs = state.prigioniere || [];
    if (subs.length < 2) return false;
    const now = state.totalMin || 0;
    if (now - (state.lastSubDramaMin || -9999) < 360) return false;
    if (Math.random() > 0.35) return false;
    state.lastSubDramaMin = now;

    const rebel = subs.find(p => getSubCharacter(p) === 'Ribelle' && (p.stress || 0) >= 50 && (p.obbedienza || 40) < 68);
    if (rebel) {
      const dr = PRIVATE_SESSIONS.sub_drama.rivolta;
      openModal(dr.titolo,
        '<div class="defeat-phase-box"><div class="scene-desc" style="font-size:15px">' + fmtProse(dr.prose.replace(/\{A\}/g, subShortName(rebel)), rebel.genere) + '</div></div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="dr-whip">⛓ Disciplina Subito col Frustino (+12% Obb., +Timore)</button>' +
          (hasRoomUnlocked('celle_isolamento') ? '<button type="button" class="btn-sm pink" id="dr-iso">🔒 Chiudi in Cella d\'Isolamento (6h)</button>' : '') +
          (state.sera.sveglia ? '<button type="button" class="btn-sm ok" id="dr-sera">🦇 Lascia che Sera Demoniaca la Pieghi</button>' : '') +
        '</div>'
      );
      $('dr-whip').onclick = () => { rebel.obbedienza = clamp((rebel.obbedienza || 40) + 12, 0, 100); rebel.stress = Math.max(0, (rebel.stress || 0) - 10); addRep(3, 0); closeModal(); sfx('win'); toast('⛓ Rivolta sedata con la disciplina!'); autoSave(); };
      if ($('dr-iso')) $('dr-iso').onclick = () => { state.isolationCells[rebel.id] = { hours: 6, until: now + 360, obGain: 14 }; closeModal(); sfx('equip'); toast('🔒 ' + subShortName(rebel) + ' chiusa in isolamento per 6h!'); autoSave(); };
      if ($('dr-sera')) $('dr-sera').onclick = () => { rebel.obbedienza = clamp((rebel.obbedienza || 40) + 15, 0, 100); rebel.stress = Math.max(0, (rebel.stress || 0) - 18); closeModal(); sfx('magic'); toast('🦇 Sera ha messo in riga ' + subShortName(rebel) + '!'); autoSave(); };
      return true;
    }

    const sortedAtt = subs.slice().sort((a, b) => (b.attentionCount || 0) - (a.attentionCount || 0));
    const fav = sortedAtt[0], neg = sortedAtt[sortedAtt.length - 1];
    if (fav && neg && fav.id !== neg.id && ((fav.attentionCount || 0) - (neg.attentionCount || 0) >= 2) && Math.random() < 0.55) {
      const dr = PRIVATE_SESSIONS.sub_drama.gelosia;
      openModal(dr.titolo,
        '<div class="defeat-phase-box"><div class="scene-desc" style="font-size:15px">' + fmtProse(dr.prose.replace(/\{A\}/g, subShortName(neg)).replace(/\{B\}/g, subShortName(fav)), neg.genere) + '</div></div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="jg-pair">💞 Mettile Insieme in Coppia (Forza Complicità!)</button>' +
          '<button type="button" class="btn-sm ok" id="jg-rew">💋 Dedica Attenzioni a ' + esc(subShortName(neg)) + ' (-18 Stress)</button>' +
          '<button type="button" class="btn-sm pink" id="jg-disc">⛓ Disciplinala (+8% Obb.)</button>' +
        '</div>'
      );
      $('jg-pair').onclick = () => { linkSubsComplici(fav, neg); neg.attentionCount = (neg.attentionCount || 0) + 1; closeModal(); sfx('win'); toast('💞 ' + subShortName(fav) + ' e ' + subShortName(neg) + ' sono diventate Complici!'); autoSave(); };
      $('jg-rew').onclick = () => { neg.stress = Math.max(0, (neg.stress || 0) - 18); neg.attentionCount = (neg.attentionCount || 0) + 2; neg.obbedienza = clamp((neg.obbedienza || 40) + 5, 0, 100); closeModal(); sfx('win'); toast('💋 ' + subShortName(neg) + ' rasserenata!'); autoSave(); };
      $('jg-disc').onclick = () => { neg.obbedienza = clamp((neg.obbedienza || 40) + 8, 0, 100); neg.stress = clamp((neg.stress || 0) + 6, 0, 100); closeModal(); sfx('hit'); toast('⛓ ' + subShortName(neg) + ' disciplinata (+8% Obb.)!'); autoSave(); };
      return true;
    }

    const pairCandidates = subs.filter(p => !Array.isArray(p.complici) || !p.complici.length);
    if (pairCandidates.length >= 2) {
      const a = pairCandidates[0], b = pairCandidates[1];
      linkSubsComplici(a, b);
      const dr = PRIVATE_SESSIONS.sub_drama.complici;
      openModal(dr.titolo,
        '<div class="ps-box"><div class="scene-desc" style="font-size:15px">' + fmtProse(dr.prose.replace(/\{A\}/g, subShortName(a)).replace(/\{B\}/g, subShortName(b))) + '</div></div>' +
        '<div class="chip-row"><button type="button" class="btn-crimson" id="cp-ok">Fantastico! (+25% Bonus di Coppia)</button></div>'
      );
      $('cp-ok').onclick = () => { closeModal(); autoSave(); };
      sfx('win');
      return true;
    }
    return false;
  }

  // ---- NEW INTERACTIVE MULTI-TURN PRIVATE SESSION SANDBOX (DOM / SUB / GRUPPO / 3-4 STEP!) ----
  function getAvailableSandboxStations() {
    const all = (PRIVATE_SESSIONS && PRIVATE_SESSIONS.stations) || [];
    if (!isAtCovo()) return all.filter(s => s.id === 'tenda' || s.id === 'alcova');
    return all.filter(s => s.reqRoom !== 'OUTDOOR' && (!s.reqRoom || hasRoomUnlocked(s.reqRoom)));
  }

  function openPrivateSessionSetup(preMode) {
    ensureStep5State();
    if (!PRIVATE_SESSIONS) { toast('Modulo Sessione Privata non caricato.'); return; }
    const atBase = isAtCovo() || state.hub === 'stanza_ottavia';
    const availSubs = atBase ? (state.prigioniere || []) : getActivePartyMembers();
    const stations = getAvailableSandboxStations();

    if (!psState || psState.closed) {
      psState = {
        mode: preMode || (currentStance() === 'sub' ? 'sub' : 'dom'),
        stationId: stations[0] ? stations[0].id : 'alcova',
        selected: availSubs.length ? [availSubs[0].id] : (state.sera.sveglia ? ['sera'] : []),
        fmSpeed: 'Ritmata',
        fmDildo: 'XL',
        lubeTurns: 0,
        lubeQuality: 0,
        turns: 0,
        log: [],
        activeMini: null,
        closed: false
      };
    }
    if (preMode) psState.mode = preMode;

    const validIds = new Set(state.sera.sveglia ? ['sera'] : []);
    availSubs.forEach(p => validIds.add(p.id));
    psState.selected = (psState.selected || []).filter(id => validIds.has(id));
    if (!psState.selected.length && validIds.size) psState.selected = [Array.from(validIds)[0]];

    const modeTabs = '<div class="m-tabs">' +
      '<button type="button" class="m-tab' + (psState.mode === 'dom' ? ' active' : '') + '" data-psm="dom">👑 Modalità DOM (Tu Comandi)</button>' +
      '<button type="button" class="m-tab' + (psState.mode === 'sub' ? ' active' : '') + '" data-psm="sub">🔥 Modalità SUB (Subisci da Sera / Sub)</button>' +
    '</div>';

    const stChips = '<div class="m-card"><strong>1 · Scegli la Stanza / Postazione</strong><div class="chip-row">' +
      stations.map(st => '<button type="button" class="chip' + (psState.stationId === st.id ? ' active' : '') + '" data-ps-st="' + st.id + '">' + esc(st.nome) + '</button>').join('') +
    '</div></div>';

    const partChips = '<div class="m-card"><strong>2 · Scegli i Partecipanti (Singolo, Gruppo o Sera Demoniaca!)</strong>' +
      (validIds.size
        ? '<div class="chip-row">' +
            (state.sera.sveglia ? '<button type="button" class="chip' + (psState.selected.includes('sera') ? ' active' : '') + '" data-ps-p="sera">🦇 Sera (' + esc(getSeraFormDef().bigLabel) + ')</button>' : '') +
            availSubs.map(p => '<button type="button" class="chip' + (psState.selected.includes(p.id) ? ' active' : '') + '" data-ps-p="' + p.id + '">⛓ ' + esc(subShortName(p)) + ' (' + esc(p.genere || 'donna') + ')</button>').join('') +
          '</div>'
        : '<div class="muted" style="font-size:12px">Risveglia Sera nella Stanza 3 o porta una Sub con te per iniziare!</div>') +
    '</div>';

    openModal('🔥 Sessione Privata Sandbox — Configurazione',
      modeTabs + stChips + partChips +
      '<div class="chip-row"><button type="button" class="btn-crimson w-full" id="ps-launch"' + (!psState.selected.length ? ' disabled' : '') + '>🔥 Inizia Sessione Privata Interattiva →</button></div>'
    );
    $('modal-body').querySelectorAll('[data-psm]').forEach(b => b.onclick = () => { psState.mode = b.dataset.psm; openPrivateSessionSetup(); });
    $('modal-body').querySelectorAll('[data-ps-st]').forEach(b => b.onclick = () => { psState.stationId = b.dataset.psSt; openPrivateSessionSetup(); });
    $('modal-body').querySelectorAll('[data-ps-p]').forEach(b => b.onclick = () => {
      const id = b.dataset.psP;
      if (psState.selected.includes(id)) psState.selected = psState.selected.filter(x => x !== id);
      else psState.selected.push(id);
      openPrivateSessionSetup();
    });
    if ($('ps-launch')) $('ps-launch').onclick = () => {
      setMusic('intimate');
      psState.turns = 0;
      psState.activeMini = null;
      const stObj = getAvailableSandboxStations().find(s => s.id === psState.stationId) || { nome: 'Alcova' };
      if (psState.selected.includes('sera')) maybeSeraAutonomousShift(true);
      psState.log = ['Chiudi la porta di **' + stObj.nome + '** entrando in **Modalità ' + psState.mode.toUpperCase() + '** con: **' + psState.selected.map(id => id === 'sera' ? ('Sera (' + getSeraFormDef().bigLabel + ')') : subShortName(state.prigioniere.find(p => p.id === id))).join(', ') + '**. Qui hai controllo libero a turni multipli finché non decidi di chiudere!'];
      renderPrivateSessionSandbox();
    };
  }

  function renderPrivateSessionSandbox() {
    if (!psState) return;
    const ps = psState;
    const stObj = getAvailableSandboxStations().find(s => s.id === ps.stationId) || { nome: 'Alcova' };
    const subObjs = ps.selected.filter(id => id !== 'sera').map(id => (state.prigioniere || []).find(p => p.id === id)).filter(Boolean);
    const hasSera = ps.selected.includes('sera') && state.sera.sveglia;
    const leadSub = subObjs[0] || null;
    const isComplici = subObjs.length >= 2 && areSubsComplici(subObjs[0], subObjs[1]);
    const hasFm = hasAnyPortableFm() || hasRoomUnlocked('stalla_hucow');
    const lubeBase = countToolInCovoOrBag('lub_olio_base') + countToolInCovoOrBag('olio_caldo');
    const lubeAlc = countToolInCovoOrBag('lubrificante_alchemico');
    const lubeGel = countToolInCovoOrBag('lub_gel_afrodisiaco');

    const statusBar = '<div class="ps-box">' +
      '<div class="m-row"><strong>🔥 ' + esc(stObj.nome) + ' · Turno ' + ps.turns + '</strong><span class="pill-gold">' + (ps.mode === 'dom' ? '👑 DOM' : '🔥 SUB') + ' · Lube: ' + (ps.lubeTurns > 0 ? ps.lubeTurns + 't' : 'A SECCO') + '</span></div>' +
      (isComplici ? '<span class="complici-pill" style="align-self:flex-start">💞 Coppia Complice Attiva (+25% resa &amp; scene speciali!)</span>' : '') +
      '<div class="ps-log" id="ps-log-box">' + ps.log.slice(-10).map(p => '<div class="scene-desc" style="font-size:14px;margin:0">' + fmtProse(p, leadSub ? leadSub.genere : state.genere) + '</div>').join('') + '</div>' +
    '</div>';

    // If a 3-4 step progressive mini-scene is currently running:
    if (ps.activeMini) {
      const mn = ps.activeMini;
      const isLast = mn.stepIdx >= mn.steps.length - 1;
      const ctrl = '<div class="m-card">' +
        '<div class="m-row"><strong>' + esc(mn.title) + '</strong><span class="pill-gold">Step ' + (mn.stepIdx + 1) + ' / ' + mn.steps.length + '</span></div>' +
        '<div class="chip-row">' +
          (!isLast
            ? '<button type="button" class="btn-crimson" data-ps-step="soft">🔥 Prosegui Calibrato (Step ' + (mn.stepIdx + 2) + ')</button>' +
              '<button type="button" class="btn-sm pink" data-ps-step="hard">⚡ Spingi Più Duro (+Voglia &amp; Intensità)</button>'
            : '<button type="button" class="btn-crimson" id="ps-mini-done">★ Concludi Azione &amp; Torna al Sandbox →</button>') +
        '</div>' +
      '</div>';
      openModal('🔥 Sessione Privata Sandbox', statusBar + ctrl);
      const lb = $('ps-log-box'); if (lb) lb.scrollTop = lb.scrollHeight;
      $('modal-body').querySelectorAll('[data-ps-step]').forEach(b => b.onclick = () => {
        const hard = b.dataset.psStep === 'hard';
        mn.stepIdx += 1;
        ps.log.push((hard ? '⚡ *(Ritmo intenso!)* ' : '') + mn.steps[mn.stepIdx]);
        if (leadSub) leadSub.voglia = clamp((leadSub.voglia || 25) + (hard ? 16 : 10), 0, 100);
        sfx('click');
        renderPrivateSessionSandbox();
      });
      if ($('ps-mini-done')) $('ps-mini-done').onclick = () => {
        if (mn.onComplete) mn.onComplete();
        ps.activeMini = null;
        ps.turns += 1;
        sfx('win');
        renderPrivateSessionSandbox();
      };
      return;
    }

    // Main Sandbox Action Panel
    const lubeBar = '<div class="m-card"><strong>💧 Lubrificante &amp; Cambio Toys dal Baule in Diretta</strong><div class="chip-row">' +
      (lubeGel > 0 ? '<button type="button" class="btn-sm pink" data-ps-lube="gel">🔥 Gel Afrodisiaco (+4t · ×' + lubeGel + ')</button>' : '') +
      (lubeAlc > 0 ? '<button type="button" class="btn-sm ok" data-ps-lube="alc">💧 Lub. Alchemico (+6t · ×' + lubeAlc + ')</button>' : '') +
      (lubeBase > 0 ? '<button type="button" class="btn-sm" data-ps-lube="base">💧 Olio Base (+2t · ×' + lubeBase + ')</button>' : '') +
      (leadSub ? '<button type="button" class="btn-sm" id="ps-live-toys">⛓ Metti/Togli Toys dal Baule su ' + esc(subShortName(leadSub)) + '</button>' : '') +
      '<button type="button" class="btn-sm" id="ps-live-pg">✦ Modifica PG (Baule)</button>' +
    '</div></div>';

    let actsHtml = '';
    if (ps.mode === 'dom') {
      const dActs = PRIVATE_SESSIONS.actions_dom || {};
      actsHtml = '<div class="m-card"><strong>👑 Azioni Libere DOM (Mini-Scene Progressive da 4 Step)</strong>' +
        '<div class="chip-row" style="margin-bottom:6px">' +
          '<span class="muted" style="font-size:11px">Fuck Machine:</span>' +
          ['Lenta', 'Ritmata', 'Estrema'].map(sp => '<button type="button" class="chip' + (ps.fmSpeed === sp ? ' active' : '') + '" data-ps-fmsp="' + sp + '">' + sp + '</button>').join('') +
          ['Base', 'XL', 'Doppio'].map(dl => '<button type="button" class="chip' + (ps.fmDildo === dl ? ' active' : '') + '" data-ps-fmdl="' + dl + '">Dildo ' + dl + '</button>').join('') +
        '</div>' +
        '<div class="chip-row">' +
          Object.entries(dActs).map(([ak, av]) => {
            if (av.needsGroup && ps.selected.length < 2) return '';
            if (av.needsFm && !hasFm) return '<button type="button" class="btn-sm" disabled>⚙ Serve Fuck Machine o Stalla Hucow</button>';
            return '<button type="button" class="btn-crimson" data-ps-act="' + ak + '">' + esc(av.nome) + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    } else {
      const sActs = PRIVATE_SESSIONS.actions_sub || {};
      const domName = hasSera ? ('Sera (' + getSeraFormDef().bigLabel + ')') : (leadSub ? subShortName(leadSub) : 'Sera');
      actsHtml = '<div class="m-card"><strong>🔥 Modalità SUB — ' + esc(domName) + ' Prende il Comando (4 Step)</strong><div class="chip-row">' +
        Object.entries(sActs).map(([ak, av]) => '<button type="button" class="btn-crimson" data-ps-subact="' + ak + '">' + esc(av.nome.replace(/\{DOM\}/g, domName)) + '</button>').join('') +
      '</div></div>';
    }

    const closeBar = '<div class="m-card"><strong>Chiusura Sessione Privata</strong><div class="chip-row">' +
      '<button type="button" class="btn-sm ok" id="ps-end-after">💞 Chiudi con Aftercare (-28 Stress Sub, +8% Obb., +Fiducia)</button>' +
      (ps.mode === 'dom' && leadSub ? '<button type="button" class="btn-sm pink" id="ps-end-tied">⛓ Lascia ' + esc(subShortName(leadSub)) + ' Legata su ' + esc(stObj.nome.split(' ')[1] || 'Postazione') + ' (+12% Asserv.)</button>' : '') +
      '<button type="button" class="btn-sm" id="ps-end-plain">Chiudi Semplicemente</button>' +
    '</div></div>';

    openModal('🔥 Sessione Privata Sandbox', statusBar + lubeBar + actsHtml + closeBar);
    const lb = $('ps-log-box'); if (lb) lb.scrollTop = lb.scrollHeight;

    $('modal-body').querySelectorAll('[data-ps-fmsp]').forEach(b => b.onclick = () => { ps.fmSpeed = b.dataset.psFmsp; renderPrivateSessionSandbox(); });
    $('modal-body').querySelectorAll('[data-ps-fmdl]').forEach(b => b.onclick = () => { ps.fmDildo = b.dataset.psFmdl; renderPrivateSessionSandbox(); });
    if ($('ps-live-toys') && leadSub) $('ps-live-toys').onclick = () => openEquipModal('prig', leadSub.id);
    if ($('ps-live-pg')) $('ps-live-pg').onclick = () => openEquipModal('pg', null);

    $('modal-body').querySelectorAll('[data-ps-lube]').forEach(b => b.onclick = () => {
      const lk = b.dataset.psLube;
      if (lk === 'gel' && consumeFromBagOrBaule('lub_gel_afrodisiaco', 1)) { ps.lubeTurns = 4; ps.lubeQuality = 3; ps.log.push('🔥 Applicato **Gel Afrodisiaco Caldo (+4 turni)** direttamente dal Baule/Borsa!'); }
      else if (lk === 'alc' && consumeFromBagOrBaule('lubrificante_alchemico', 1)) { ps.lubeTurns = 6; ps.lubeQuality = 2; ps.log.push('💧 Applicato **Lubrificante Alchemico (+6 turni)**!'); }
      else if (consumeFromBagOrBaule('lub_olio_base', 1) || consumeFromBagOrBaule('olio_caldo', 1)) { ps.lubeTurns = 2; ps.lubeQuality = 1; ps.log.push('💧 Applicato **Olio Base (+2 turni)**!'); }
      sfx('equip'); renderPrivateSessionSandbox();
    });

    const buildWornNote = (ent) => {
      if (!ent || !ent.equip) return '';
      const notes = [];
      if (ent.equip.bocca) notes.push('Il bavaglio stretto trasforma ogni sua protesta in mugolii umidi.');
      if (ent.equip.castita) notes.push('La chiusura di castità impedisce qualsiasi sfogo sul davanti moltiplicando la sua febbre.');
      if (ent.equip.posteriore) notes.push('Sfili un attimo il plug già tiepido trovando il passaggio pronto.');
      if (ent.equip.seni) notes.push('Le catene ai capezzoli tintinnano ad ogni sussulto.');
      return notes.length ? (' ' + notes.join(' ')) : '';
    };

    $('modal-body').querySelectorAll('[data-ps-act]').forEach(b => b.onclick = () => {
      const ak = b.dataset.psAct;
      const av = PRIVATE_SESSIONS.actions_dom[ak];
      if (!av) return;
      const tgt = leadSub || { nome: 'Sera', genere: getSeraFormDef().genere, equip: {} };
      const T = leadSub ? subShortName(leadSub) : ('Sera (' + getSeraFormDef().bigLabel + ')');
      const T2 = subObjs[1] ? subShortName(subObjs[1]) : (hasSera && leadSub ? 'Sera' : 'la compagna');
      // 3-out-of-5 (60%) DRY BLOCK on anal/FM actions when no lube!
      if (av.needsLube && ps.lubeTurns <= 0 && Math.random() < 0.60) {
        const ch = TRAINING && TRAINING.characters ? TRAINING.characters[leadSub ? getSubCharacter(leadSub) : 'Provocante'] : null;
        const bLine = ch && ch.dry_block ? ch.dry_block[Math.floor(Math.random() * ch.dry_block.length)].replace(/\{P\}/g, T) : ('Senza lubrificante **' + T + '** si contrae per l\'attrito bloccando l\'azione!');
        ps.log.push('🚫 **BLOCCO A SECCO (3 su 5)!** ' + resolveGen(bLine, tgt.genere) + ' *(Applica un Lubrificante qui sopra o riprova!)*');
        if (leadSub) leadSub.stress = clamp((leadSub.stress || 0) + 6, 0, 100);
        sfx('hit'); renderPrivateSessionSandbox(); return;
      }
      if (av.needsLube && ps.lubeTurns > 0) ps.lubeTurns = Math.max(0, ps.lubeTurns - 1);
      const wn = buildWornNote(tgt);
      const cn = isComplici ? ' Essendo **Complici**, si cercano subito con una sintonia spudorata!' : '';
      const steps = av.steps.map(s => resolveGen(
        s.replace(/\{T\}/g, T).replace(/\{T2\}/g, T2).replace(/\{ST\}/g, stObj.nome + (ak === 'fm_cavallina' ? ' [FM ' + ps.fmSpeed + ' · Dildo ' + ps.fmDildo + ']' : '')).replace(/\{WORN_NOTE\}/g, wn).replace(/\{COMPLICI_NOTE\}/g, cn),
        tgt.genere
      ));
      ps.log.push('**▶ ' + av.nome + '**\n' + steps[0]);
      ps.activeMini = {
        title: av.nome, steps, stepIdx: 0,
        onComplete: () => {
          subObjs.forEach(p => {
            p.obbedienza = clamp((p.obbedienza || 40) + (isComplici ? 6 : 4), 0, 100);
            p.voglia = clamp((p.voglia || 25) + 18, 0, 100);
            p.attentionCount = (p.attentionCount || 0) + 1;
          });
          if (hasSera) { state.sera.fiducia = clamp(state.sera.fiducia + 5, 0, 100); }
          if (ak === 'fm_cavallina') {
            const g = tgt.genere || 'donna';
            const fk = g === 'donna' ? 'squirt_nettare' : ((tgt.equip && tgt.equip.castita) || g === 'futa' ? 'essenza_prostatica' : 'essenza_sperma');
            state.fluids[fk] = (state.fluids[fk] || 0) + 1;
            toast('🧪 Raccolta +1 fiala in Cantina Fluidi!');
          }
          state.stats.libido = ak === 'orgasmo' ? 0 : Math.max(0, state.stats.libido - 25);
          awardXp(28);
        }
      };
      renderPrivateSessionSandbox();
    });

    $('modal-body').querySelectorAll('[data-ps-subact]').forEach(b => b.onclick = () => {
      const ak = b.dataset.psSubact;
      const av = PRIVATE_SESSIONS.actions_sub[ak];
      if (!av) return;
      const domName = hasSera ? ('Sera (' + getSeraFormDef().bigLabel + ')') : (leadSub ? subShortName(leadSub) : 'Sera');
      const tailArr = getSeraFormDef().tailProse || [];
      const seraTail = hasSera && tailArr.length ? (' ' + tailArr[Math.floor(Math.random() * tailArr.length)]) : '';
      const steps = av.steps.map(s => resolveGen(s.replace(/\{DOM\}/g, domName).replace(/\{ST\}/g, stObj.nome).replace(/\{SERA_TAIL\}/g, seraTail), state.genere));
      ps.log.push('**▶ ' + av.nome.replace(/\{DOM\}/g, domName) + '**\n' + steps[0]);
      ps.activeMini = {
        title: av.nome.replace(/\{DOM\}/g, domName), steps, stepIdx: 0,
        onComplete: () => {
          state.stats.dom_sub = clamp(state.stats.dom_sub - 4, -50, 50);
          state.stats.libido = clamp(state.stats.libido + 28, 0, state.stats.libido_max);
          awardPgSubTrain(ak === 'sub_fm' ? 'anale' : (ak === 'sub_edging' ? 'edging' : 'bondage'), 35);
          if (ak === 'sub_fm') {
            const fk = state.genere === 'donna' ? 'squirt_nettare' : ((state.equip && state.equip.castita) || state.genere === 'futa' ? 'essenza_prostatica' : 'essenza_sperma');
            state.fluids[fk] = (state.fluids[fk] || 0) + 1;
            toast('🧪 Fluido raccolto nella fiala!');
          }
          if (hasSera) { state.sera.fiducia = clamp(state.sera.fiducia + 6, 0, 100); state.sera.dominio = clamp((state.sera.dominio || 25) + 4, 0, 100); }
          syncSkillTreeMutations(false);
        }
      };
      renderPrivateSessionSandbox();
    });

    const finishSandbox = (kind) => {
      advanceMinutes(25 + ps.turns * 12, true);
      const badges = ['Turni Sandbox: ' + ps.turns];
      let msg = 'Concludi la Sessione Privata in **' + stObj.nome + '**.';
      if (kind === 'aftercare') {
        subObjs.forEach(p => { p.stress = Math.max(0, (p.stress || 0) - 28); p.obbedienza = clamp((p.obbedienza || 40) + 8, 0, 100); p.tiedOnStation = null; });
        if (hasSera) state.sera.fiducia = clamp(state.sera.fiducia + 6, 0, 100);
        badges.push('💞 Aftercare', '-28 Stress Sub', '+8% Obbedienza');
        msg = 'Sciogli con calma ogni vincolo in **' + stObj.nome + '**, portando acqua fresca, carezze lente e coperte calde: la tensione scivola via lasciando devozione profonda.';
      } else if (kind === 'tied' && leadSub) {
        leadSub.tiedOnStation = stObj.nome;
        leadSub.obbedienza = clamp((leadSub.obbedienza || 40) + 12, 0, 100);
        leadSub.stress = clamp((leadSub.stress || 0) + 12, 0, 100);
        badges.push('⛓ Lasciata Legata', '+12% Asservimento');
        msg = 'Lasci **' + subShortName(leadSub) + '** bloccata su **' + stObj.nome + '** a ripensare a ogni singolo brivido della sessione finché non deciderai di tornare a slegarla!';
      }
      psState.closed = true;
      closeModal(); setMusic('hub'); sfx('win');
      setEvent('🔥 Sessione Privata Completata', msg, badges);
      autoSave(); renderHud();
    };
    $('ps-end-after').onclick = () => finishSandbox('aftercare');
    if ($('ps-end-tied')) $('ps-end-tied').onclick = () => finishSandbox('tied');
    $('ps-end-plain').onclick = () => finishSandbox('plain');
  }

  // ---- PORTABLE FUCK MACHINE / SUCKER POST-COMBAT ACTION! ----
  function openPostCombatMachineModal(def, enemies, onDone) {
    ensureStep5State();
    const tgt = (enemies && enemies[0]) || { nome: 'Nemico', genere: 'donna' };
    const hasFm = ['fm_doppia', 'fm_pesante', 'fm_compatta'].some(id => bagQty(id) > 0);
    const hasSuck = bagQty('sucker_portatile') > 0 || bagQty('pompa_cazzo') > 0 || bagQty('pompa_seno') > 0;
    if ((!hasFm && !hasSuck) || isNonSexEnemy(tgt.genere)) {
      if (onDone) onDone();
      return;
    }
    const N = (tgt.nome || 'Avversario').split(',')[0];
    openModal('⚙ Macchinari Portatili sul Campo — ' + N,
      '<div class="ps-box">' +
        '<div class="m-row"><strong>Hai ' + (hasFm ? 'Fuck Machine Portatile' : 'Sucker Portatile') + ' nello Zaino!</strong><span class="pill-gold">Post-Vittoria</span></div>' +
        '<div class="scene-desc" style="font-size:14.5px">**' + esc(N) + '** giace ancora ansimante e disarmat' + (tgt.genere === 'donna' ? 'a' : 'o') + ' ai tuoi piedi. Puoi montare subito i tuoi macchinari portatili sul posto per mungere un fluido pregiato prima di ripartire!</div>' +
      '</div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="pcm-use">⚙ Monta &amp; Mungi ' + esc(N) + ' (+1 Fluido, +45 XP, +15 Oro!)</button>' +
        '<button type="button" class="btn-sm" id="pcm-skip">Lascia Stare &amp; Prosegui →</button>' +
      '</div>'
    );
    $('pcm-skip').onclick = () => { closeModal(); if (onDone) onDone(); };
    $('pcm-use').onclick = () => {
      const fk = tgt.genere === 'donna' ? 'squirt_nettare' : (tgt.genere === 'futa' ? 'essenza_prostatica' : 'essenza_sperma');
      state.fluids[fk] = (state.fluids[fk] || 0) + 1;
      state.stats.oro += 15;
      awardXp(45);
      addRep(3, 0);
      closeModal(); sfx('win');
      toast('⚙ ' + N + ' munto/a sul posto: +1 Fluido in Cantina & +45 XP!');
      pushFeed({ kind: 'player', title: '⚙ Mungitura Post-Lotta: ' + N, text: 'Leghi **' + N + '** sul posto e azioni il tuo macchinario portatile raccogliendo una fiala calda e pregiata prima di rimetterlo nello zaino!' });
      autoSave(); renderHud();
      if (onDone) onDone();
    };
  }

  function fixGender(txt, genere) {
    if (!txt || genere !== 'uomo') return txt || '';
    return String(txt)
      .replace(/\bLegata\b/g, 'Legato').replace(/\bStordita\b/g, 'Stordito')
      .replace(/\bImbavagliata\b/g, 'Imbavagliato').replace(/\bFalla venire\b/g, 'Fallo venire')
      .replace(/\blei\b/g, 'lui').replace(/\bLei\b/g, 'Lui');
  }

  // ---------------- COLLECTIBLES ----------------
  function loadColl() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_COLL) || '{}');
      return { galleria: d.galleria || [], bestiario: d.bestiario || {}, trofei: d.trofei || [], reliquie: d.reliquie || [] };
    } catch (_) { return { galleria: [], bestiario: {}, trofei: [], reliquie: [] }; }
  }
  function saveColl(c) { try { localStorage.setItem(SAVE_COLL, JSON.stringify(c)); } catch (_) {} }
  function unlockColl(type, id) {
    if (!id) return;
    const c = loadColl();
    if (type === 'bestiario') c.bestiario[id] = (c.bestiario[id] || 0) + 1;
    else if (Array.isArray(c[type]) && !c[type].includes(id)) c[type].push(id);
    saveColl(c);
  }

  // ---------------- STATE & INVENTORY ----------------
  function freshState(opts) {
    const clsBase = CLASSES[opts.classe] || CLASSES.ombra;
    const clsInfo = getClassDisplayInfo(opts.classe || 'ombra', opts.genere || 'uomo', opts.allowFemboy !== false);
    const isSubStart = opts.orient === 'sub';
    const isDomStart = opts.orient === 'dom' || opts.classe === 'inquisitore';
    const dsStart = isDomStart ? (opts.classe === 'inquisitore' ? 24 : 18) : isSubStart ? -18 : 0;
    const startHp = clsBase.hp + (isSubStart ? 20 : 0);
    const startEp = clsBase.ep + (isSubStart ? 4 : 0);
    const startFem = (opts.classe === 'cortigiano' && opts.genere === 'uomo' && opts.allowFemboy !== false) ? 30 : 0;
    const eq = emptyEquip();
    eq.collo = 'collare_spezzato';
    unlockColl('reliquie', 'rel_collare');
    const initAttr = opts.attrazione || 'etero';
    const initSeraForm = initAttr === 'gay' && (opts.genere === 'uomo') ? 'incubus'
      : initAttr === 'etero' && (opts.genere === 'donna' || opts.genere === 'futa') ? 'incubus'
      : (opts.allowFuta && initAttr === 'bisex' && Math.random() < 0.34 ? 'futa' : 'succubus');
    return {
      v: 9,
      nome: (opts.nome || 'Vesper').trim(),
      genere: opts.genere || 'uomo',
      attrazione: initAttr,
      cnc: !!opts.cnc,
      allowFemboy: opts.allowFemboy !== false,
      allowFuta: !!opts.allowFuta || opts.genere === 'futa',
      fem: startFem,
      orientamento: opts.orient || 'switch',
      classe: opts.classe || 'ombra',
      classe_nome: clsInfo.nome,
      skills: { pa: 1, unlocked: [], bonusAwarded: [] },
      chastityDays: 0,
      chastityLastDay: 1,
      hub: STORY.meta.hub_iniziale,
      discoveredHubs: [STORY.meta.hub_iniziale],
      phaseIdx: 3, // Notte
      stats: {
        lv: 1, xp: 0, xpNext: 100,
        hp: startHp, hp_max: startHp,
        mp: cls.mp, mp_max: cls.mp,
        libido: 0, libido_max: 100,
        ene: 100, ene_max: 100,
        atk: cls.atk, def: cls.def, mag: cls.mag, res: cls.res, spd: cls.spd, ep: startEp,
        dom_sub: dsStart, oro: 35
      },
      survival: { stanchezza: 0, sazieta: 100, igiene: 95 },
      clockMin: 22 * 60 + 30, cycleAccum: 0, chastityKeyHolder: null,
      sera: { sveglia: false, fiducia: 15, dominio: 25, forma: 'piccola', demonForm: initSeraForm, mood: 'Giocosa', lastEventTurn: 0, clothesLock: null, restraints: {}, pendingRevenge: null },
      equip: eq,
      bag: [
        { id: 'pozione_cura', qty: 1 },
        { id: 'razioni_viaggio', qty: 1 }
      ],
      baule: [],
      mosse: STORY.mosse_base.map(m => m.id),
      pgSubTrain: { gola: 0, anale: 0, dolore: 0, bondage: 0, edging: 0, servizio: 0 },
      pgDomTrain: { frusta: 0, strappo: 0, vincoli: 0, comando: 0, negazione: 0, possesso: 0 },
      domMovesUnlocked: (DOM_MOVES && DOM_MOVES.moves) ? DOM_MOVES.moves.filter(m => m.reqLv === 0).map(m => m.id) : [],
      hasSteppedOutside: false,
      subMovesUnlocked: (SUB_MOVES && SUB_MOVES.moves) ? SUB_MOVES.moves.filter(m => m.reqLv === 0).map(m => m.id) : [],
      seraSubSlipWarned: false,
      lastCombatWonAsSub: false,
      prigioniere: [],
      party: [],
      capturedCompanions: [],
      ottavia: { affetto: 0, dom_rel: 0, stage: 0 },
      covo: { tier: 'sotterraneo', stanze: ['celle'], forniture: [], livello: 1 },
      flags: [],
      donePoints: [],
      cronaca: ['Ti sei risvegliato senza memoria nella Stanza 3 sopra la taverna di Ottavia.'],
      storyFeed: [],
      usedScenes: {},
      rep: { timore: 0, preda: 0 },
      escorting: null,
      returnJourney: null,
      activeEncounter: null,
      activeNode: null,
      combat: null,
      updatedAt: new Date().toISOString()
    };
  }

  function hasFlag(f) { return state && state.flags.includes(f); }
  function addFlag(f) { if (state && f && !state.flags.includes(f)) state.flags.push(f); }

  function isWardrobeItem(id) {
    const it = CAT_MAP[id];
    return !!(it && it.tab === 'vestiario');
  }

  function wardrobeCapacityInfo() {
    ensureV1State();
    let cap = 10;
    let src = 'Base (10)';
    if (bagQty('borsa_cuoio') > 0) { cap = Math.max(cap, 15); src = 'Borsa di Cuoio (15)'; }
    if (bagQty('zaino_rinforzato') > 0 || (hasAnyPonyHarness() && (bagQty('bisacce_pony') > 0 || bagQty('basto_pony_grande') > 0))) {
      cap = 20; src = 'Zaino / Soma Pony (20)';
    }
    const skWard = (typeof getSkillBonuses === 'function') ? (getSkillBonuses().wardBonus || 0) : 0;
    return { total: cap + skWard, source: src };
  }

  function wardrobeUsedCount() {
    if (!state || !Array.isArray(state.wardrobe)) return 0;
    return state.wardrobe.reduce((acc, x) => acc + (x.qty || 0), 0);
  }

  function bagQty(id) {
    if (!state) return 0;
    if (isWardrobeItem(id)) {
      const w = (state.wardrobe || []).find(x => x.id === id);
      return w ? w.qty : 0;
    }
    const b = (state.bag || []).find(x => x.id === id);
    return b ? b.qty : 0;
  }

  function addBag(id, qty) {
    const add = qty || 1;
    const it = CAT_MAP[id];
    if (it && it.tent_tier) {
      state.tentTier = Math.max(state.tentTier || 0, it.tent_tier);
      return;
    }
    if (isWardrobeItem(id)) {
      if (!Array.isArray(state.wardrobe)) state.wardrobe = [];
      const w = state.wardrobe.find(x => x.id === id);
      if (w) w.qty += add; else state.wardrobe.push({ id, qty: add });
      return;
    }
    const b = state.bag.find(x => x.id === id);
    if (b) b.qty += add; else state.bag.push({ id, qty: add });
  }

  function removeBag(id, qty) {
    const n = qty || 1;
    if (isWardrobeItem(id)) {
      const w = (state.wardrobe || []).find(x => x.id === id);
      if (!w || w.qty < n) return false;
      w.qty -= n;
      if (w.qty <= 0) state.wardrobe = state.wardrobe.filter(x => x.id !== id);
      return true;
    }
    const b = state.bag.find(x => x.id === id);
    if (!b || b.qty < n) return false;
    b.qty -= n;
    if (b.qty <= 0) state.bag = state.bag.filter(x => x.id !== id);
    return true;
  }


  function ensureV92State() {
    if (!state) return;
    if (!Array.isArray(state.baule)) state.baule = [];
    if (state.sera && typeof state.sera.lastEventTurn !== 'number') state.sera.lastEventTurn = 0;
  }

  function itemWeight(id) {
    const it = CAT_MAP[id];
    if (!it) return 1;
    if (typeof it.slots === 'number') return it.slots;
    return 1;
  }

  function prisonerSetInfo(p) {
    const eq = (p && p.equip) ? Object.values(p.equip).filter(Boolean) : [];
    let pet = 0, pony = 0, hasHarness = false;
    for (const id of eq) {
      const it = CAT_MAP[id];
      if (!it) continue;
      if (it.set === 'pet' || id === 'plug_coda_volpe') pet += 1;
      if (it.set === 'pony') pony += 1;
      if (id === 'finimenti_pony') hasHarness = true;
    }
    return { pet, pony, hasHarness };
  }

  function hasAnyPonyHarness() {
    if (!state) return false;
    if (state.equip && state.equip.torace === 'finimenti_pony') return true;
    return getActivePartyMembers().some(p => p.equip && p.equip.torace === 'finimenti_pony');
  }

  function bagCapacityInfo() {
    ensureV92State();
    let cap = 24;
    let source = 'Base (24)';
    if (bagQty('zaino_rinforzato') > 0) { cap = Math.max(cap, 44); source = 'Zaino Rinforzato (44)'; }
    else if (bagQty('borsa_cuoio') > 0) { cap = Math.max(cap, 34); source = 'Borsa Cuoio (34)'; }
    let ponyBonus = 0;
    if (hasAnyPonyHarness()) {
      if (bagQty('basto_pony_grande') > 0) ponyBonus = 30;
      else if (bagQty('bisacce_pony') > 0) ponyBonus = 16;
    }
    const skBag = (typeof getSkillBonuses === 'function') ? (getSkillBonuses().bagBonus || 0) : 0;
    return { base: cap, ponyBonus, skBag, total: cap + ponyBonus + skBag, source };
  }

  function bagUsedSlots() {
    return (state.bag || []).reduce((acc, b) => acc + itemWeight(b.id) * (b.qty || 1), 0);
  }


  const SERA_MOODS = ['Complice', 'Giocosa', 'Affamata', 'Sadica'];

  function ensureV1State() {
    ensureV92State();
    if (!state) return;
    if (typeof state.clockMin !== 'number') state.clockMin = 22 * 60 + 30; // 22:30 Notte
    if (typeof state.cycleAccum !== 'number') state.cycleAccum = 0;
    if (!state.covo.tier) state.covo.tier = 'sotterraneo';
    if (typeof state.chastityKeyHolder === 'undefined') state.chastityKeyHolder = null;
    if (!state.attrazione) state.attrazione = 'etero';
    if (typeof state.cnc !== 'boolean') state.cnc = false;
    if (typeof state.allowFemboy !== 'boolean') state.allowFemboy = true;
    if (typeof state.allowFuta !== 'boolean') state.allowFuta = (state.genere === 'futa');
    if (typeof state.fem !== 'number') state.fem = 0;
    if (!state.skills || typeof state.skills !== 'object') {
      state.skills = { pa: Math.max(0, (state.stats && state.stats.lv ? state.stats.lv : 1)), unlocked: [], bonusAwarded: [] };
    }
    if (!Array.isArray(state.skills.unlocked)) state.skills.unlocked = [];
    if (!Array.isArray(state.skills.bonusAwarded)) state.skills.bonusAwarded = [];
    ensurePiercingState(state);
    ensureDamageState();
    if (typeof state.chastityDays !== 'number') state.chastityDays = 0;
    if (typeof state.chastityLastDay !== 'number') state.chastityLastDay = 1;
    if (state.sera) {
      if (!state.sera.mood) state.sera.mood = 'Giocosa';
      if (state.sera.forma === 'fata') state.sera.forma = 'piccola';
      ensureSeraDemonForm();
    }
    if (!Array.isArray(state.storyFeed)) state.storyFeed = [];
    if (!state.usedScenes || typeof state.usedScenes !== 'object') state.usedScenes = {};
    if (typeof state.activeNode === 'undefined') state.activeNode = null;
    if (!state.rep) state.rep = { timore: 0, preda: 0 };
    if (typeof state.escorting === 'undefined') state.escorting = null;
    if (typeof state.returnJourney === 'undefined') state.returnJourney = null;
    if (typeof state.activeEncounter === 'undefined') state.activeEncounter = null;
    if (state.sera && typeof state.sera.clothesLock === 'undefined') state.sera.clothesLock = null;
    if (state.sera && typeof state.sera.dominio !== 'number') state.sera.dominio = 25;
    if (state.sera && !state.sera.restraints) state.sera.restraints = {};
    if (state.sera && typeof state.sera.pendingRevenge === 'undefined') state.sera.pendingRevenge = null;
    if (!Array.isArray(state.party)) state.party = [];
    if (!Array.isArray(state.capturedCompanions)) state.capturedCompanions = [];
    if (state.covo && !Array.isArray(state.covo.forniture)) state.covo.forniture = [];
    if (!state.ottavia) state.ottavia = { affetto: 0, dom_rel: 0, stage: 0 };
    if (typeof state.totalMin !== 'number') state.totalMin = 0;
    if (typeof state.stats.ene !== 'number') state.stats.ene = 100;
    if (typeof state.stats.ene_max !== 'number') state.stats.ene_max = 100;
    if (!Array.isArray(state.wardrobe)) state.wardrobe = [];
    if (typeof state.tentTier !== 'number') state.tentTier = 0;
    if (typeof state.lastTavernWorkMin !== 'number') state.lastTavernWorkMin = -999;
    if (typeof state.lastOttaviaPrivMin !== 'number') state.lastOttaviaPrivMin = -999;
    if (typeof state.lastCoffeeMin !== 'number') state.lastCoffeeMin = -999;
    if (typeof state.lastClinicPayMin !== 'number') state.lastClinicPayMin = -999;
    if (!Array.isArray(state.pgClinicDone)) state.pgClinicDone = [];
    if (typeof state.lastNightHuntMin !== 'number') state.lastNightHuntMin = -999;
    if (typeof state.lastClubMin !== 'number') state.lastClubMin = -999;
    if (typeof state.lastPonyRaceMin !== 'number') state.lastPonyRaceMin = -999;
    if (typeof state.lastDayFairWorkMin !== 'number') state.lastDayFairWorkMin = -999;
    if (typeof state.pitWins !== 'number') state.pitWins = 0;
    if (Object.keys(CAT_MAP).length && Array.isArray(state.bag)) {
      const keepBag = [];
      for (const b of state.bag) {
        const it = CAT_MAP[b.id];
        if (it && it.tab === 'vestiario') {
          const ex = state.wardrobe.find(w => w.id === b.id);
          if (ex) ex.qty += b.qty; else state.wardrobe.push({ id: b.id, qty: b.qty });
        } else if (it && it.tent_tier) {
          state.tentTier = Math.max(state.tentTier, it.tent_tier);
        } else {
          keepBag.push(b);
        }
      }
      state.bag = keepBag;
    }
    if (!state.pgSubTrain || typeof state.pgSubTrain !== 'object') {
      state.pgSubTrain = { gola: 0, anale: 0, dolore: 0, bondage: 0, edging: 0, servizio: 0 };
    }
    ['gola', 'anale', 'dolore', 'bondage', 'edging', 'servizio'].forEach(k => {
      if (typeof state.pgSubTrain[k] !== 'number') state.pgSubTrain[k] = 0;
    });
    if (!Array.isArray(state.subMovesUnlocked)) state.subMovesUnlocked = [];
    if (!state.pgDomTrain || typeof state.pgDomTrain !== 'object') {
      state.pgDomTrain = { frusta: 0, strappo: 0, vincoli: 0, comando: 0, negazione: 0, possesso: 0 };
    }
    ['frusta', 'strappo', 'vincoli', 'comando', 'negazione', 'possesso'].forEach(k => {
      if (typeof state.pgDomTrain[k] !== 'number') state.pgDomTrain[k] = 0;
    });
    if (!Array.isArray(state.domMovesUnlocked)) state.domMovesUnlocked = [];
    if (DOM_MOVES && DOM_MOVES.moves && !state.domMovesUnlocked.length) {
      DOM_MOVES.moves.filter(m => m.reqLv === 0).forEach(m => {
        if (!state.domMovesUnlocked.includes(m.id)) state.domMovesUnlocked.push(m.id);
      });
    }
    if (state.equip && typeof state.equip.arma === 'undefined') state.equip.arma = null;
    if (!Array.isArray(state.boughtSlaves)) {
      state.boughtSlaves = (state.prigioniere || []).filter(p => p.id && p.id.startsWith('sch_')).map(p => p.id);
    }
    if (!state.dailyContractsState || typeof state.dailyContractsState !== 'object') {
      state.dailyContractsState = { day: 1, done: [], bonusClaimed: false };
    }
    if (!state.commissionsState || typeof state.commissionsState !== 'object') {
      state.commissionsState = { day: 1, done: [] };
    }
    if (!state.coffeeState || typeof state.coffeeState !== 'object') {
      state.coffeeState = { day: 1, count: 0 };
    }
    if (state.covo) {
      if (typeof state.covo.bankOro !== 'number') state.covo.bankOro = 0;
      if (typeof state.covo.lastIncomeDay !== 'number') state.covo.lastIncomeDay = Math.floor((state.totalMin || 0) / 1440) + 1;
    }
    if (typeof state.hasSteppedOutside !== 'boolean') {
      state.hasSteppedOutside = (state.discoveredHubs || []).some(h => ['piazza_canali', 'magazzino_sale', 'bagni_cenere', 'ponte_chiuse', 'darsena_mastini'].includes(h));
    }
    if (typeof state.seraSubSlipWarned !== 'boolean') state.seraSubSlipWarned = false;
    if (typeof state.lastCombatWonAsSub !== 'boolean') state.lastCombatWonAsSub = false;
    if (SUB_MOVES && SUB_MOVES.moves && !state.subMovesUnlocked.length) {
      SUB_MOVES.moves.filter(m => m.reqLv === 0).forEach(m => {
        if (!state.subMovesUnlocked.includes(m.id)) state.subMovesUnlocked.push(m.id);
      });
    }
    state.party = state.party.filter(id => state.prigioniere.some(p => p.id === id)).slice(0, 2);
    state.prigioniere.forEach(ensureSubStats);
  }

  function formatClock() {
    ensureV1State();
    const m = ((state.clockMin % 1440) + 1440) % 1440;
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    return hh + ':' + mm;
  }

  function currentPhaseName() {
    ensureV1State();
    const h = Math.floor((((state.clockMin % 1440) + 1440) % 1440) / 60);
    if (h >= 6 && h < 12) return 'Mattina';
    if (h >= 12 && h < 18) return 'Giorno';
    if (h >= 18 && h < 22) return 'Sera';
    return 'Notte';
  }

  function isNightTime() {
    ensureV1State();
    const h = Math.floor((((state.clockMin % 1440) + 1440) % 1440) / 60);
    return h >= 18 || h < 6;
  }

  function currentCovoTier() {
    ensureV1State();
    const list = (STORY && STORY.covi_tiers) ? STORY.covi_tiers : [{ id: 'sotterraneo', nome: 'Il Sotterraneo', cap: 3, bonus_oro: 1, stress_red: 10, ep_bonus: 0 }];
    return list.find(t => t.id === state.covo.tier) || list[0];
  }

  function advanceMinutes(mins, isSleeping) {
    ensureV1State();
    const add = mins || 30;
    state.totalMin = (state.totalMin || 0) + add;
    if (!isSleeping && add > 0) {
      const awakeDrain = Math.floor((add / 60) * 1);
      if (awakeDrain > 0) {
        state.stats.ene = clamp((state.stats.ene || 100) - awakeDrain, 0, state.stats.ene_max || 100);
        state.survival.stanchezza = 100 - state.stats.ene;
      }
    }
    accrueCovoDailyIncome();
    accrueCourtyardDaily();
    rollDailyWeather();
    checkIsolationCompletions();
    const curDCh = currentDayNumber();
    if (state.equip && state.equip.castita && curDCh > (state.chastityLastDay || curDCh)) {
      state.chastityDays = (state.chastityDays || 0) + (curDCh - (state.chastityLastDay || curDCh));
      state.chastityLastDay = curDCh;
    } else if (!state.equip || !state.equip.castita) {
      state.chastityLastDay = curDCh;
    }
    state.clockMin = (state.clockMin + add) % 1440;
    state.cycleAccum += add;
    isClothesLockedBySera();

    const ph = currentPhaseName();
    state.phaseIdx = Math.max(0, PHASES.indexOf(ph));

    const hrs = add / 60;
    const decayAmt = (add / 2880) * 100; // Elasticita torna a 0 in 2 giorni (48 ore)!
    for (const p of state.prigioniere) {
      ensureSubStats(p);
      const resting = !isInParty(p.id) && p.mansione === 'covo';
      const cm = p.clinicMods || {};
      const eneRec = Math.round(hrs * (resting ? 20 : 11) * (cm.eneRecMult || 1.0));
      if (eneRec > 0) p.energy = clamp(p.energy + eneRec, 0, 100);
      const minAn = cm.minElAnale || 0;
      const minGo = cm.minElGola || 0;
      if (p.elasticity.anale > minAn) p.elasticity.anale = Math.max(minAn, Math.round((p.elasticity.anale - decayAmt) * 10) / 10);
      if (p.elasticity.gola > minGo) p.elasticity.gola = Math.max(minGo, Math.round((p.elasticity.gola - decayAmt) * 10) / 10);
      const pm = calcEquipMods(p.equip);
      if (pm.lib_gen > 0) p.voglia = clamp(p.voglia + Math.round(hrs * Math.max(3, pm.lib_gen / 4)), 0, 100);
      else if (p.voglia > 20) p.voglia = Math.max(20, p.voglia - Math.round(hrs * 3));
    }

    if (state.sera && state.sera.sveglia && state.sera.restraints) {
      const rKeys = Object.keys(state.sera.restraints).filter(k => state.sera.restraints[k]);
      if (rKeys.length && !state.sera.pendingRevenge && Math.random() < (hrs * 0.14)) {
        const k = rKeys[Math.floor(Math.random() * rKeys.length)];
        const itemId = state.sera.restraints[k];
        const str = RESTRAINT_STRENGTH[itemId] || 40;
        const resistScore = (state.sera.dominio || 25) * 0.55 + str * 0.55;
        if (Math.random() * 100 > resistScore) {
          delete state.sera.restraints[k];
          state.sera.pendingRevenge = itemId;
          toast('✦ Sera è riuscita a sfilarsi ' + (CAT_MAP[itemId] ? CAT_MAP[itemId].nome : 'un vincolo') + '… stai in guardia!');
          addLog('Sera si è liberata da ' + (CAT_MAP[itemId] ? CAT_MAP[itemId].nome : itemId) + ' e trama vendetta!');
        }
      }
    }

    while (state.cycleAccum >= 360) {
      state.cycleAccum -= 360;
      runCovoPassiveCycle();
      if (state.sera && state.sera.sveglia) {
        state.sera.mood = SERA_MOODS[Math.floor(Math.random() * SERA_MOODS.length)];
      }
    }
  }

  function runCovoPassiveCycle() {
    const tier = currentCovoTier();
    let goldEarned = 0;
    for (const p of state.prigioniere) {
      ensureSubStats(p);
      if (isInParty(p.id)) continue;
      if (isSubSfinita(p)) {
        p.stress = clamp((p.stress || 0) - 8, 0, 100);
        continue;
      }
      const m = calcEquipMods(p.equip);
      const sInfo = prisonerSetInfo(p);
      if (p.rango === 'sottomessa') {
        if (p.mansione === 'taverna') goldEarned += Math.round((22 + (sInfo.pet >= 2 ? 14 : 0)) * tier.bonus_oro);
        else if (p.mansione === 'bottega') goldEarned += Math.round((28 + (sInfo.pony >= 2 ? 18 : 0)) * tier.bonus_oro * (state.covo.stanze.includes('stalla_pony') ? 1.15 : 1));
        else if (p.mansione === 'covo') p.stress = clamp((p.stress || 0) - (tier.stress_red + (state.covo.stanze.includes('alcova') ? 10 : 0)), 0, 100);
      } else {
        const obGain = Math.min(6, Math.floor(m.ctrl / 12));
        if (obGain > 0) { p.obbedienza = clamp((p.obbedienza || 0) + obGain, 0, 100); p.asservimento = Math.max(p.asservimento, p.obbedienza); }
        if (m.stress > 0) p.stress = clamp((p.stress || 0) + Math.floor(m.stress / 3), 0, 100);
      }
    }
    if (goldEarned > 0) {
      state.stats.oro += goldEarned;
      toast('Ciclo Covo (' + tier.nome + '): +' + goldEarned + ' Oro');
      addLog('Ciclo ' + tier.nome + ': +' + goldEarned + ' Oro dalle Sottomesse.');
    }
  }

  function areHandsBound() {
    if (!state || !state.equip) return false;
    return ['polsiere_cuoio', 'manette_acciaio', 'guanti_zampa'].includes(state.equip.polsi);
  }

  function countOwnedEverywhere(itemId) {
    if (!state) return 0;
    const it = CAT_MAP[itemId];
    if (it && it.tent_tier && (state.tentTier || 0) >= it.tent_tier) return 1;
    let tot = bagQty(itemId);
    const bauleIt = (state.baule || []).find(x => x.id === itemId);
    if (bauleIt) tot += bauleIt.qty;
    if (state.equip && Object.values(state.equip).includes(itemId)) tot += 1;
    for (const p of (state.prigioniere || [])) {
      if (p.equip && Object.values(p.equip).includes(itemId)) tot += 1;
    }
    return tot;
  }


  // ---------------- V1.3 REPUTATION, CAPTURE TOOLS, CLOTHES LOCK & RANDOM ENCOUNTERS ----------------
  function addRep(timoreDelta, predaDelta) {
    ensureV1State();
    if (timoreDelta) state.rep.timore = clamp((state.rep.timore || 0) + timoreDelta, 0, 100);
    if (predaDelta) state.rep.preda = clamp((state.rep.preda || 0) + predaDelta, 0, 100);
  }

  function shopDiscountMult() {
    ensureV1State();
    const skDisc = (getSkillBonuses().shopDisc || 0) / 100;
    const disc = Math.min(0.32, Math.floor((state.rep.timore || 0) / 10) * 0.02 + skDisc);
    return 1 - disc;
  }

  function effectivePrice(basePrice) {
    return Math.max(5, Math.round(basePrice * shopDiscountMult()));
  }

  function getAvailableCaptureTool() {
    const priority = ['corda_guinzaglio', 'collare_ferro', 'guinzaglio_corto_pet', 'corde_shibari', 'manette_acciaio', 'collare_estim'];
    for (const id of priority) {
      if (bagQty(id) > 0) return CAT_MAP[id];
    }
    for (const b of (state.bag || [])) {
      const it = CAT_MAP[b.id];
      if (b.qty > 0 && it && it.capture_tool) return it;
    }
    return null;
  }

  function consumeCaptureToolForPrisoner(p) {
    const tool = getAvailableCaptureTool();
    if (!tool) return null;
    removeBag(tool.id, 1);
    if (!p.equip) p.equip = emptyEquip();
    p.equip[tool.slot] = tool.id;
    return tool;
  }

  function isPlayerNakedOrHalf() {
    if (!state || !state.equip) return false;
    return !state.equip.torace || !state.equip.gambe;
  }

  function isClothesLockedBySera() {
    ensureV1State();
    const lk = state.sera ? state.sera.clothesLock : null;
    if (!lk) return false;
    if (lk.mode === 'timer' && typeof lk.untilTotalMin === 'number') {
      if ((state.totalMin || 0) >= lk.untilTotalMin) {
        state.sera.clothesLock = null;
        toast('Il Sigillo di Nudità di Sera è svanito!');
        return false;
      }
      return true;
    }
    if (lk.mode === 'challenge') {
      if ((lk.movesLeft || 0) <= 0) {
        state.sera.clothesLock = null;
        toast('Hai completato la sfida: il Sigillo di Nudità di Sera si è sciolto!');
        return false;
      }
      return true;
    }
    return false;
  }

  function applySeraClothesLock(mode) {
    ensureV1State();
    if (!state.sera.sveglia) return;
    if (mode === 'challenge') {
      state.sera.clothesLock = { mode: 'challenge', movesLeft: 2, desc: 'Cammina nudo in 2 luoghi/spostamenti (o entra così da Ottavia) per sciogliere il Sigillo!' };
    } else {
      const dur = 150; // 2.5 ore di gioco
      state.sera.clothesLock = { mode: 'timer', untilTotalMin: (state.totalMin || 0) + dur, desc: 'Sera ti impedisce di rivestirti per 2 ore e mezza!' };
    }
    toast('✦ Sera ha lanciato il Sigillo di Nudità sui tuoi vestiti!');
  }

  function openRepModal() {
    ensureV1State();
    const discPct = Math.round((1 - shopDiscountMult()) * 100);
    const html =
      '<div class="m-card">' +
        '<div class="m-row"><strong>⚔ Timore nei Bassifondi: ' + state.rep.timore + '/100</strong><span class="pill-gold">Sconto Negozi: -' + discPct + '%</span></div>' +
        '<div class="s-bar"><i class="b-ds" style="width:' + state.rep.timore + '%"></i></div>' +
        '<div class="muted" style="font-size:12px">Sale quando vinci scontri, domini, catturi e porti prigionieri al guinzaglio in città. Più è alto, più ottieni sconti dai mercanti, omaggi per strada e rispetto dagli sgherri.</div>' +
      '</div>' +
      '<div class="m-card">' +
        '<div class="m-row"><strong>🔥 Fama da Preda: ' + state.rep.preda + '/100</strong><span class="pill-muted">' + (state.rep.preda >= 35 ? 'Passanti molto sfrontati!' : 'Contenuta') + '</span></div>' +
        '<div class="s-bar"><i class="b-lib" style="width:' + state.rep.preda + '%"></i></div>' +
        '<div class="muted" style="font-size:12px">Sale quando giri nudo o legato in pubblico, accetti perquisizioni/umiliazioni o perdi scontri. Più è alta, più mercanti, guardie e bulli osano metterti le mani addosso o farti proposte sporche!</div>' +
      '</div>';
    openModal('⚖ Reputazione nei Bassifondi di Kharven', html);
  }

  // ---------------- RETURN JOURNEY (ESCAPE ON FOOT OR PHYSICAL PRISONER ESCORT) ----------------
  function startReturnJourney(cfg) {
    ensureV1State();
    state.activeNode = null;
    state.activeEncounter = null;
    state.returnJourney = {
      mode: cfg.mode || 'flee', // 'flee' | 'escort'
      from: cfg.from || 'Bassifondi',
      stepsLeft: cfg.steps || 2,
      totalSteps: cfg.steps || 2,
      dest: cfg.dest || 'piazza_canali'
    };
    pushFeed({
      kind: 'divider',
      text: (cfg.mode === 'escort' ? '⛓ SCORTA AL GUINZAGLIO · RIENTRO A PIEDI' : cfg.mode === 'bounty_return' ? '📜 TAGLIA COMPLETATA · RIENTRO A PIEDI' : '🏃 FUGA A PIEDI · VIAGGIO DI RITORNO')
    });
    const intro = cfg.mode === 'escort'
      ? 'Stringi bene la corda attorno al collo di **' + (state.escorting ? state.escorting.nome.split(',')[0] : 'la tua preda') + '** e imbocchi i vicoli nebbiosi del ritorno verso la Piazza. Devi percorrere **' + (cfg.steps || 2) + ' tratti a piedi** tenendola al guinzaglio tra gli sguardi di Kharven prima di chiuderla al sicuro nel tuo Covo!'
      : cfg.mode === 'bounty_return'
        ? 'Con il bottino e le prove della taglia ben strette in tasca, lasci alle spalle **' + (cfg.from || 'il covo') + '** e imbocchi i vicoli nebbiosi del ritorno. Devi coprire **' + (cfg.steps || 2) + ' tratti a piedi** prima di rimettere piede in Piazza dei Canali!'
        : 'Riesci a sgusciare fuori dalla prigionia, ma sei ancora lontano dalla Piazza: devi ripercorrere **' + (cfg.steps || 2) + ' tratti a piedi** nei vicoli esattamente nello stato in cui sei ridott{o/a} — senza teletrasporto e col rischio di incontrare chiunque lungo la strada!';
    pushFeed({ kind: cfg.mode === 'flee' ? 'enemy' : 'player', title: 'Rientro da ' + (cfg.from || 'Spedizione'), text: intro });
    autoSave();
    renderHub();
  }

  function renderReturnJourneyPanel() {
    const rj = state.returnJourney;
    if (!rj) return;
    $('loc-zone').textContent = rj.mode === 'escort' ? 'SCORTA AL GUINZAGLIO' : (rj.mode === 'bounty_return' ? 'RIENTRO DA TAGLIA' : 'FUGA A PIEDI');
    $('loc-title').textContent = 'Rientro da ' + rj.from + ' (' + (rj.totalSteps - rj.stepsLeft + 1) + '/' + rj.totalSteps + ')';
    $('loc-sub').textContent = rj.mode === 'escort'
      ? 'Stai trascinando ' + (state.escorting ? state.escorting.nome : 'una prigioniera') + ' verso la Piazza'
      : (rj.mode === 'bounty_return' ? 'Rientra a piedi verso la Piazza dei Canali' : 'Ripercorri i vicoli nello stato in cui sei — nessun teletrasporto!');
    $('node-choices-lbl').textContent = rj.mode === 'escort' ? 'Scorta Prigioniera' : 'Viaggio di Ritorno';
    $('node-step-badge').textContent = rj.stepsLeft + ' tratti rimasti';

    const grid = $('node-choices-grid');
    grid.innerHTML = '';
    const opts = [
      {
        letter: 'A',
        title: 'Avanza nel tratto successivo verso la Piazza (' + rj.stepsLeft + ' tratti rimasti)',
        sub: rj.mode === 'escort' ? 'Tieni stretto il guinzaglio e attraversa i vicoli' : 'Rischio incontri lungo i vicoli nel tuo stato attuale',
        spicy: rj.mode === 'flee',
        fn: () => stepReturnJourney(false)
      },
      {
        letter: 'B',
        title: 'Procedi cauto rasente i muri nell\'ombra (+25 min, riduce il rischio di incontri)',
        sub: 'Più lento ma più prudente',
        spicy: false,
        fn: () => stepReturnJourney(true)
      }
    ];
    opts.forEach(o => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'node-choice-card' + (o.spicy ? ' is-spicy' : '');
      btn.innerHTML = '<span class="nc-letter">' + o.letter + '</span><span class="nc-body"><span class="nc-title">' + esc(o.title) + '</span><span class="nc-sub">' + esc(o.sub) + '</span></span>';
      btn.onclick = () => { sfx('click'); o.fn(); };
      grid.appendChild(btn);
    });
    renderStoryFeed(true);
  }

  function stepReturnJourney(cautious) {
    const rj = state.returnJourney;
    if (!rj) return;
    advanceMinutes(cautious ? 35 : 20);
    rj.stepsLeft -= 1;

    // Roll rich random encounter along the return route!
    const vuln = isPlayerNakedOrHalf() || areHandsBound() || !!state.equip.bocca || !!state.equip.castita || !!state.equip.posteriore;
    const encChance = rj.mode === 'escort' ? (cautious ? 0.55 : 0.80) : (vuln ? (cautious ? 0.65 : 0.90) : 0.45);
    if (ENCOUNTERS && Math.random() < encChance) {
      const pool = rj.mode === 'escort' ? ENCOUNTERS.escort_prisoner : (vuln ? ENCOUNTERS.return_vulnerable : (rj.mode === 'bounty_return' && BOUNTIES && BOUNTIES.road_events ? BOUNTIES.road_events.concat(ENCOUNTERS.general_travel) : ENCOUNTERS.general_travel));
      if (pool && pool.length) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        startRandomEncounter(pick);
        return;
      }
    }
    continueAfterReturnStep();
  }

  function continueAfterReturnStep() {
    const rj = state.returnJourney;
    if (!rj) { renderHub(); return; }
    if (rj.stepsLeft <= 0) {
      const dest = rj.dest || 'piazza_canali';
      const wasEscort = rj.mode === 'escort';
      state.returnJourney = null;
      if (wasEscort && state.escorting) {
        const p = state.escorting;
        state.escorting = null;
        if (!state.prigioniere.some(x => x.id === p.id)) state.prigioniere.push(p);
        addRep(6, 0);
        sfx('win');
        pushFeed({ kind: 'player', title: 'Prigioniera Consegnata al Sicuro!', text: 'Arrivi finalmente nei Bassifondi centrali trascinando **' + p.nome + '** al guinzaglio sotto gli sguardi ammirati della strada: ora è ufficialmente custodita tra le tue Prigioniere!', badges: ['+6 Timore', 'Nuova Prigioniera: ' + p.nome.split(',')[0]] });
      } else {
        pushFeed({ kind: 'story', title: 'Rientro Riuscito', text: 'Finalmente intravedi le lanterne calde della Piazza dei Canali davanti a te: sei riuscito a riportare a casa la pelle lungo tutti i vicoli!' });
      }
      travelTo(dest, true);
      return;
    }
    pushFeed({ kind: 'story', title: 'Lungo i Vicoli del Ritorno', text: 'Superi un altro pontile nebbioso senza che nessuno ti sbarri il passo. Manca sempre meno alla Piazza.' });
    autoSave();
    renderHub();
  }

  // ---------------- RANDOM ENCOUNTER RENDERER (MULTI-CHOICE IN STORY FEED) ----------------
  function startRandomEncounter(enc) {
    if (!enc) return;
    state.activeEncounter = clone(enc);
    const pName = state.escorting ? state.escorting.nome.split(',')[0] : 'la tua preda';
    const txt = resolveGen((enc.testo || '').replace(/\{P\}/g, pName));
    pushFeed({ kind: 'divider', text: '✦ INCONTRO LUNGO IL CAMMINO ✦' });
    pushFeed({ kind: 'sera', title: enc.titolo, tag: 'Evento Casuale', text: txt });
    autoSave();
    renderHub();
  }

  function renderActiveEncounterPanel() {
    const enc = state.activeEncounter;
    if (!enc) return;
    const pName = state.escorting ? state.escorting.nome.split(',')[0] : 'la tua preda';
    $('node-choices-lbl').textContent = enc.titolo || 'Incontro Casuale';
    $('node-step-badge').textContent = 'Evento';
    const grid = $('node-choices-grid');
    grid.innerHTML = '';
    (enc.scelte || []).forEach((ch, idx) => {
      const missingGold = ch.cond && ch.cond.oro && state.stats.oro < ch.cond.oro;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'node-choice-card is-spicy' + (missingGold ? ' is-locked' : '');
      btn.disabled = !!missingGold;
      btn.innerHTML =
        '<span class="nc-letter">' + (LETTERS[idx] || (idx + 1)) + '</span>' +
        '<span class="nc-body">' +
          '<span class="nc-title">' + esc(resolveGen((ch.titolo || '').replace(/\{P\}/g, pName))) + '</span>' +
          '<span class="nc-sub">' + esc(missingGold ? '🔒 Oro insufficiente (' + ch.cond.oro + ' Oro)' : resolveGen((ch.sub || '').replace(/\{P\}/g, pName))) + '</span>' +
        '</span>';
      btn.onclick = () => { sfx('click'); resolveRandomEncounterChoice(ch); };
      grid.appendChild(btn);
    });
    renderStoryFeed(true);
  }

  function applyEncounterEff(eff, badges) {
    if (!eff) return;
    if (eff.oro) { state.stats.oro = Math.max(0, state.stats.oro + eff.oro); badges.push((eff.oro > 0 ? '+' : '') + eff.oro + ' Oro'); }
    if (eff.hp) { state.stats.hp = clamp(state.stats.hp + eff.hp, 1, state.stats.hp_max); badges.push((eff.hp > 0 ? '+' : '') + eff.hp + ' HP'); }
    if (eff.mp) { state.stats.mp = clamp(state.stats.mp + eff.mp, 0, state.stats.mp_max); badges.push((eff.mp > 0 ? '+' : '') + eff.mp + ' MP'); }
    if (eff.xp) awardXp(eff.xp, badges);
    if (eff.libido) { state.stats.libido = clamp(state.stats.libido + eff.libido, 0, state.stats.libido_max); badges.push(eff.libido < 0 ? 'Libido Azzerata' : '+' + eff.libido + ' Voglia'); }
    if (eff.dom_sub) { state.stats.dom_sub = clamp(state.stats.dom_sub + eff.dom_sub, -50, 50); badges.push((eff.dom_sub > 0 ? '+' : '') + eff.dom_sub + ' Dom/Sub'); }
    if (eff.timore) { addRep(eff.timore, 0); badges.push((eff.timore > 0 ? '+' : '') + eff.timore + ' Timore'); }
    if (eff.preda) { addRep(0, eff.preda); badges.push((eff.preda > 0 ? '+' : '') + eff.preda + ' Preda'); }
    if (eff.sera_fiducia) { state.sera.fiducia = clamp(state.sera.fiducia + eff.sera_fiducia, 0, 100); badges.push('+' + eff.sera_fiducia + ' Fiducia Sera'); }
    if (eff.sera_dom) { state.sera.dominio = clamp((state.sera.dominio || 25) + eff.sera_dom, 0, 100); badges.push('+' + eff.sera_dom + ' Dominio Sera'); }
    if (eff.item) { addBag(eff.item, 1); badges.push('+1 ' + (CAT_MAP[eff.item] ? CAT_MAP[eff.item].nome : eff.item)); }
    if (eff.items) eff.items.forEach(id => { addBag(id, 1); badges.push('+1 ' + (CAT_MAP[id] ? CAT_MAP[id].nome : id)); });
    if (eff.free_hands && areHandsBound()) {
      const id = state.equip.polsi;
      if (id) { addBag(id, 1); state.equip.polsi = null; badges.push('Mani Liberate!'); }
    }
    if (eff.equip_if_empty && !state.equip[eff.equip_if_empty.slot]) {
      if (isClothesLockedBySera()) addBag(eff.equip_if_empty.id, 1);
      else state.equip[eff.equip_if_empty.slot] = eff.equip_if_empty.id;
      badges.push('Ottenuto: ' + (CAT_MAP[eff.equip_if_empty.id] ? CAT_MAP[eff.equip_if_empty.id].nome : eff.equip_if_empty.id));
    }
    if (eff.strip_clothes) {
      ['torace', 'gambe'].forEach(sl => { if (state.equip[sl]) state.equip[sl] = null; });
      badges.push('Abiti Strappati!');
    }
    if (eff.sera_clothes_lock) { applySeraClothesLock(eff.sera_clothes_lock); badges.push('Sigillo Nudità Sera!'); }
    if (eff.prig_ob && state.escorting) { state.escorting.obbedienza = clamp((state.escorting.obbedienza || 40) + eff.prig_ob, 0, 100); badges.push('+' + eff.prig_ob + '% Obb. Prig.'); }
    if (eff.prig_stress && state.escorting) { state.escorting.stress = clamp((state.escorting.stress || 0) + eff.prig_stress, 0, 100); }
  }

  function resolveRandomEncounterChoice(ch) {
    const pName = state.escorting ? state.escorting.nome.split(',')[0] : 'la tua preda';
    pushFeed({ kind: 'choice', text: resolveGen((ch.titolo || '').replace(/\{P\}/g, pName)) });
    const badges = [];
    let outTxt = '';
    if (ch.test) {
      let val = 0;
      if (ch.test.stat === 'luck') val = Math.floor(Math.random() * 100);
      else if (ch.test.stat === 'timore_atk') val = Math.round((state.rep.timore || 0) * 0.4 + effStat('atk')) + Math.floor(Math.random() * 7);
      else val = effStat(ch.test.stat) + Math.floor(Math.random() * 6) - (areHandsBound() ? 4 : 0);
      const ok = val >= ch.test.dc;
      outTxt = ok ? ch.esito_ok : ch.esito_fail;
      applyEncounterEff(ok ? ch.eff_ok : ch.eff_fail, badges);
    } else {
      outTxt = ch.esito;
      applyEncounterEff(ch.eff, badges);
    }
    pushFeed({ kind: 'player', title: 'Esito Incontro', text: resolveGen((outTxt || '').replace(/\{P\}/g, pName)), badges });
    state.activeEncounter = null;
    autoSave();
    if (state.pendingNextNode && NODES[state.pendingNextNode]) {
      const nxt = state.pendingNextNode;
      state.pendingNextNode = null;
      enterStoryNode(nxt);
    } else if (state.returnJourney) continueAfterReturnStep();
    else renderHub();
  }

  // ---------------- HARD CAPTURE ESCAPE ENGINE ----------------
  function handleHardEscape(cfg) {
    ensureV1State();
    const badges = [];
    if (cfg.kind === 'force') {
      const roll = Math.round((effStat('atk') + effStat('spd')) / 2) + Math.floor(Math.random() * 8) - (areHandsBound() ? 3 : 0);
      if (roll >= (cfg.dc || 10)) {
        if (cfg.force_equip && CAT_MAP[cfg.force_equip] && !state.equip[CAT_MAP[cfg.force_equip].slot]) {
          state.equip[CAT_MAP[cfg.force_equip].slot] = cfg.force_equip;
          badges.push('Addosso: ' + CAT_MAP[cfg.force_equip].nome);
        }
        if (cfg.force_castita_enemy) {
          const cid = state.genere === 'donna' ? 'cintura_castita' : 'gabbia_castita';
          state.equip.castita = cid;
          state.chastityKeyHolder = 'enemy:' + cfg.force_castita_enemy;
          badges.push('Castità Chiusa (Chiave al Nemico)');
        }
        state.stats.hp = Math.max(25, Math.round(state.stats.hp_max * 0.40));
        state.stats.libido = 0;
        addRep(2, 4);
        pushFeed({ kind: 'player', title: 'Fuga Riuscita!', text: 'Con uno sforzo feroce fai saltare la serratura arrugginita e sgusci fuori dalla cella nel buio — ma sei ancora lontano da casa e dovrai fare tutto il percorso di ritorno a piedi così come sei!', badges });
        startReturnJourney({ mode: 'flee', from: cfg.from, steps: cfg.steps || 2, dest: cfg.dest || 'piazza_canali' });
      } else {
        state.stats.hp = Math.max(10, state.stats.hp - 12);
        state.stats.libido = clamp(state.stats.libido + 20, 0, state.stats.libido_max);
        addRep(0, 5);
        pushFeed({ kind: 'enemy', title: 'Tentativo di Fuga Fallito!', text: 'Il ferro scricchiola troppo forte: uno dei tuoi carcerieri sente il rumore, spalanca la porta ridendo cattivo e ti punisce con schiaffi e palpate umilianti prima di richiuderti dentro (-12 HP, +20 Voglia)! Riprova o implora Sera!', badges: ['-12 HP', '+20 Voglia', '+5 Preda'] });
        autoSave();
        renderHub();
      }
      return;
    }

    // Kind === 'sera'
    if (!state.sera.sveglia) {
      toast('Non hai ancora risvegliato Sera nella Stanza 3! Devi forzare la fuga da solo!');
      return;
    }
    const mood = state.sera.mood || 'Giocosa';
    if (mood === 'Sadica' && Math.random() < 0.42) {
      state.stats.libido = clamp(state.stats.libido + 25, 0, state.stats.libido_max);
      state.stats.dom_sub = clamp(state.stats.dom_sub - 5, -50, 50);
      addRep(0, 4);
      state.sera.mood = 'Giocosa'; // next attempt works so player never soft-locks!
      pushFeed({ kind: 'sera', title: 'Sera si Rifiuta (Mood Sadica!)', text: '**Sera** compare seduta sulle sbarre della cella ridendo crudele mentre dondola i piedi nudi: «Liberarti subito? Ma se stai così bene legato lì dentro! Prima lasciami guardare quanto soffri per altri dieci minuti… poi riprovaci a chiedermelo per favore!» (+25 Voglia, ora il suo Mood è cambiato).', badges: ['Sera rifiuta!', '+25 Voglia', '-5 Dom'] });
      autoSave();
      renderHub();
      return;
    }

    // Sera frees you, but demands a price / clothes seal if Giocosa/Sadica!
    if (cfg.force_equip && CAT_MAP[cfg.force_equip] && !state.equip[CAT_MAP[cfg.force_equip].slot]) {
      state.equip[CAT_MAP[cfg.force_equip].slot] = cfg.force_equip;
      badges.push('Rimasto addosso: ' + CAT_MAP[cfg.force_equip].nome);
    }
    if (cfg.force_castita_enemy) {
      const cid = state.genere === 'donna' ? 'cintura_castita' : 'gabbia_castita';
      state.equip.castita = cid;
      state.chastityKeyHolder = 'enemy:' + cfg.force_castita_enemy;
      badges.push('Castità Chiusa');
    }
    let priceTxt = '';
    if (isPlayerNakedOrHalf() && (mood === 'Giocosa' || mood === 'Sadica')) {
      applySeraClothesLock('challenge');
      priceTxt = ' «Però come prezzo per il salvataggio, niente vestiti finché non arrivi a casa — voglio vedere la faccia di chi ti incontra!» (Sigillo di Nudità attivo!).';
      badges.push('Sigillo Nudità Sera!');
    } else {
      state.stats.dom_sub = clamp(state.stats.dom_sub - 4, -50, 50);
      priceTxt = ' Prima di aprire la porta pretende un bacio lungo e sottomesso tra le sbarre, poi scioglie il catenaccio in un lampo cremisi.';
    }
    state.stats.hp = Math.max(25, Math.round(state.stats.hp_max * 0.45));
    state.stats.libido = 0;
    addRep(0, 4);
    pushFeed({ kind: 'sera', title: 'Sera Apre la Cella — A un Prezzo!', text: '**Sera** scivola attraverso le sbarre ridacchiando del tuo stato.' + priceTxt + ' Ora però devi attraversare a piedi i vicoli del ritorno!', badges });
    startReturnJourney({ mode: 'flee', from: cfg.from, steps: cfg.steps || 2, dest: cfg.dest || 'piazza_canali' });
  }


  // ---------------- V1.5 SUB REALISTIC STATS, ELASTICITY (48h DECAY), PARTY & FURNITURES ----------------
  const RESTRAINT_STRENGTH = {
    polsiere_cuoio: 25, benda_stoffa: 20, bavaglio_sfera: 35, collare_ferro: 55,
    corde_shibari: 50, cavigliere_catena: 60, manette_acciaio: 78, collare_estim: 88,
    plug_piccolo: 30, morsetti_capezzoli: 25, cintura_castita: 82, gabbia_castita: 82
  };

  function ensureSubStats(p) {
    if (!p) return;
    if (typeof p.energy !== 'number') p.energy = 100;
    if (typeof p.voglia !== 'number') p.voglia = 25;
    if (typeof p.asservimento !== 'number') p.asservimento = p.obbedienza || 45;
    if (!p.areaLv) p.areaLv = { gola: 0, anale: 0, bondage: 0, impatto: 0, edging: 0, pet: 0, medical: 0, sissy: 0 };
    if (typeof p.areaLv.sissy !== 'number') p.areaLv.sissy = 0;
    if (!Array.isArray(p.masteredDisciplines)) p.masteredDisciplines = [];
    if (!Array.isArray(p.pumps)) p.pumps = [];
    if (typeof p.lactating !== 'boolean') p.lactating = false;
    if (typeof p.fem !== 'number') p.fem = /femboy/i.test(p.archetipo || '') ? 60 : 0;
    getSubCharacter(p);
    if (!p.elasticity) p.elasticity = { gola: 0, anale: 0 };
    if (typeof p.sfinitaUntil !== 'number') p.sfinitaUntil = 0;
    if (!p.soreUntil) p.soreUntil = {};
    if (!p.equip) p.equip = emptyEquip();
    const prof = (TRAINING && TRAINING.sub_profiles && TRAINING.sub_profiles[p.id]) ? TRAINING.sub_profiles[p.id] : null;
    if (!p.affinities) p.affinities = prof ? prof.aff.slice() : ['gola', 'edging', 'impatto'];
    if (!p.limits) p.limits = prof ? prof.lim.slice() : ['anale', 'medical', 'pet'];
    if (!Array.isArray(p.clinicDone)) p.clinicDone = [];
    if (!p.clinicMods) p.clinicMods = { minElAnale: 0, minElGola: 0, painRed: {}, eneRecMult: 1.0, soreMult: 1.0, bonusHp: 0 };
    if (!p.clinicMods.painRed) p.clinicMods.painRed = {};
    if (typeof p.clinicMods.minElAnale !== 'number') p.clinicMods.minElAnale = 0;
    if (typeof p.clinicMods.minElGola !== 'number') p.clinicMods.minElGola = 0;
    if (typeof p.clinicMods.eneRecMult !== 'number') p.clinicMods.eneRecMult = 1.0;
    if (typeof p.clinicMods.soreMult !== 'number') p.clinicMods.soreMult = 1.0;
    if (typeof p.clinicMods.bonusHp !== 'number') p.clinicMods.bonusHp = 0;
    if ((p.elasticity.anale || 0) < p.clinicMods.minElAnale) p.elasticity.anale = p.clinicMods.minElAnale;
    if ((p.elasticity.gola || 0) < p.clinicMods.minElGola) p.elasticity.gola = p.clinicMods.minElGola;
  }

  function isSubSfinita(p) {
    ensureSubStats(p);
    return (p.sfinitaUntil || 0) > (state.totalMin || 0);
  }

  function isSubSore(p, area) {
    ensureSubStats(p);
    return area && (p.soreUntil[area] || 0) > (state.totalMin || 0);
  }

  function hoursLeft(untilMin) {
    const rem = Math.max(0, (untilMin || 0) - (state.totalMin || 0));
    return Math.ceil(rem / 60);
  }

  function countToolInCovoOrBag(itemId) {
    let n = bagQty(itemId);
    const b = (state.baule || []).find(x => x.id === itemId);
    if (b) n += b.qty;
    if (state.equip && Object.values(state.equip).includes(itemId)) n += 1;
    return n;
  }

  function consumeFromBagOrBaule(itemId, qty) {
    let rem = qty || 1;
    const inBag = bagQty(itemId);
    if (inBag > 0) {
      const take = Math.min(inBag, rem);
      removeBag(itemId, take);
      rem -= take;
    }
    if (rem > 0) {
      const b = (state.baule || []).find(x => x.id === itemId);
      if (b && b.qty >= rem) {
        b.qty -= rem;
        state.baule = state.baule.filter(x => x.qty > 0);
        rem = 0;
      }
    }
    return rem === 0;
  }

  function hasAnyToolFromList(ids) {
    if (!ids || !ids.length) return true;
    return ids.some(id => countToolInCovoOrBag(id) > 0);
  }

  function covoHasFurnitureFor(area) {
    const list = (STORY && STORY.forniture_bdsm) ? STORY.forniture_bdsm : [];
    const owned = (state.covo && state.covo.forniture) ? state.covo.forniture : [];
    return list.find(f => owned.includes(f.id) && (f.holds || []).includes(area)) || null;
  }

  function getActivePartyMembers() {
    ensureV1State();
    return (state.party || []).map(id => state.prigioniere.find(p => p.id === id)).filter(Boolean);
  }

  function isInParty(prigId) {
    return (state.party || []).includes(prigId);
  }

  function isPenetrationMove(moveId) {
    return ['sub_facefuck', 'sub_doggy_brutal', 'sub_doppia_pen', 'sub_gola_profonda_max', 'sub_double_anal'].includes(moveId);
  }

  function moveLockReason(m) {
    if (!m) return null;
    if (isPenetrationMove(m.id)) {
      if (state.genere === 'uomo' && state.equip && state.equip.castita) {
        return '🔒 Bloccata dalla Castità!';
      }
      if (state.genere === 'donna' && !(state.equip && state.equip.strapon)) {
        return '🔒 Richiede Strap-on indossato nello slot Strap-on!';
      }
      if (m.id === 'sub_double_anal' && state.genere === 'donna' && state.equip.strapon !== 'strapon_doppio_xl' && countToolInCovoOrBag('dildo_xl') <= 0) {
        return '🔒 Richiede Strap-on Doppio XL o Fallo XL!';
      }
    }
    return null;
  }


  // ---------------- V1.6.1 SONNO/ENERGIE (ENE), SET COMPLETI & REAZIONI VISIBILI ----------------
  const SET_DEFS = [
    // 16 SET ORIGINALI / CLASSICI
    { id: 'bunny',            shop: 'clandestino', kind: 'sub', gender_tag: 'donna',  nome: 'Set Coniglietta (Bunny)',              minFull: 4, pieces: ['bunny_orecchie', 'bunny_body', 'bunny_intimo', 'bunny_calze', 'bunny_tacchi', 'bunny_coda_plug'], stats: { ep: 4 }, bonusTxt: '+4 EP · Mance altissime in Taverna/Club (+Preda)' },
    { id: 'rigger',           shop: 'bottega',     kind: 'dom', gender_tag: 'unisex', nome: 'Set Rigger / Shibari',                 minFull: 4, pieces: ['rigger_kimono', 'rigger_intimo', 'rigger_cosce', 'rigger_sandali', 'rigger_collo'], stats: { ep: 4, atk: 2 }, bonusTxt: '+4 EP, +2 ATK · Rispetto nei Bassifondi (+Timore)' },
    { id: 'mistress',         shop: 'clandestino', kind: 'dom', gender_tag: 'donna',  nome: 'Set Dom / Mistress',                   minFull: 4, pieces: ['mistress_corsetto', 'mistress_intimo', 'mistress_pantaloni', 'mistress_stivali', 'mistress_guanti'], stats: { ep: 5, atk: 3 }, bonusTxt: '+5 EP, +3 ATK · Sottomette clienti & passanti (+Timore)' },
    { id: 'maid',             shop: 'bottega',     kind: 'sub', gender_tag: 'donna',  nome: 'Set Maid Gotica',                      minFull: 4, pieces: ['maid_abito', 'maid_intimo', 'maid_calze', 'maid_scarpe', 'maid_cerchietto'], stats: { ep: 4, spd: 2 }, bonusTxt: '+4 EP, +2 SPD · Servizio speciale & mance extra da Ottavia' },
    { id: 'suora',            shop: 'clandestino', kind: 'sub', gender_tag: 'donna',  nome: 'Set Suora Oscura',                     minFull: 4, pieces: ['suora_tunica', 'suora_intimo', 'suora_calze', 'suora_stivaletti', 'suora_velo'], stats: { ep: 4, mag: 3 }, bonusTxt: '+4 EP, +3 MAG · Sguardi scandalizzati in tutta Kharven' },
    { id: 'pet',              shop: 'bottega',     kind: 'sub', gender_tag: 'unisex', nome: 'Set Petplay Completo',                 minFull: 3, pieces: ['maschera_pet', 'guanti_zampa', 'guinzaglio_corto_pet', 'plug_coda_volpe'], stats: { ep: 4, def: 2 }, bonusTxt: '+4 EP, +2 DEF, +30% Ctrl · Reazioni Petplay ovunque' },
    { id: 'pony',             shop: 'bottega',     kind: 'sub', gender_tag: 'unisex', nome: 'Set Ponyplay Completo',                minFull: 3, pieces: ['finimenti_pony', 'briglia_morso_pony', 'paraocchi_pony', 'stivali_zoccolo_pony', 'plug_coda_equina'], stats: { ep: 4, def: 3 }, bonusTxt: '+4 EP, +3 DEF · Abilita Bisacce/Basto Soma Ponyplay' },
    { id: 'latex',            shop: 'clandestino', kind: 'sub', gender_tag: 'unisex', nome: 'Set Latex & Cerniere',                 minFull: 4, pieces: ['catsuit_latex', 'latex_intimo', 'latex_calze', 'latex_stivali', 'cappuccio_latex'], stats: { ep: 6, def: 3 }, bonusTxt: '+6 EP, +3 DEF · Pelle lucida che accende Club & Commissioni' },
    { id: 'harem',            shop: 'bottega',     kind: 'sub', gender_tag: 'donna',  nome: 'Set Cortigiana dell\'Harem',           minFull: 4, pieces: ['harem_velo_torace', 'harem_intimo', 'harem_veli_gambe', 'harem_sandali', 'harem_velo_viso'], stats: { ep: 5, spd: 3 }, bonusTxt: '+5 EP, +3 SPD · Danzatrice ipnotica (+Mance Club)' },
    { id: 'infermiera',       shop: 'ambulatorio', kind: 'sub', gender_tag: 'donna',  nome: 'Set Infermiera della Clinica',         minFull: 4, pieces: ['camice_aperto', 'inf_intimo', 'inf_calze', 'inf_tacchi', 'inf_cuffia'], stats: { ep: 4, res: 3, mag: 2 }, bonusTxt: '+4 EP, +3 RES, +2 MAG · Clinica & Servizi Sub' },
    { id: 'sacerdotessa',     shop: 'clandestino', kind: 'dom', gender_tag: 'donna',  nome: 'Set Sacerdotessa Cremisi',             minFull: 4, pieces: ['sac_veste', 'sac_intimo', 'sac_calze', 'sac_stivali', 'sac_corona'], stats: { ep: 6, mag: 5 }, bonusTxt: '+6 EP, +5 MAG · Potenzia magie d\'Ombra e Rituali' },
    { id: 'corsara',          shop: 'bottega',     kind: 'dom', gender_tag: 'donna',  nome: 'Set Corsara dei Canali',               minFull: 4, pieces: ['cors_giubba', 'cors_intimo', 'cors_pantaloni', 'cors_stivali', 'cors_cappello'], stats: { atk: 4, spd: 4, ep: 3 }, bonusTxt: '+4 ATK, +4 SPD, +3 EP · Ideale per Lame e Spade' },
    { id: 'schiava',          shop: 'clandestino', kind: 'sub', gender_tag: 'donna',  nome: 'Set Schiava in Catene',                minFull: 4, pieces: ['sch_catene_torace', 'perizoma_catene', 'sch_catene_cosce', 'sch_sandali_catena', 'sch_collare_catena'], stats: { ep: 6 }, bonusTxt: '+6 EP, +25% Ctrl · Resa massima in Subspace' },
    { id: 'assassina',        shop: 'clandestino', kind: 'dom', gender_tag: 'donna',  nome: 'Set Assassina d\'Ombra',               minFull: 4, pieces: ['ass_corpetto', 'ass_intimo', 'ass_gambali', 'ass_stivali', 'ass_maschera'], stats: { atk: 6, spd: 6, ep: 3 }, bonusTxt: '+6 ATK, +6 SPD, +3 EP · Colpi rapidi e letali' },
    { id: 'collegiale',       shop: 'bottega',     kind: 'sub', gender_tag: 'donna',  nome: 'Set Collegiale Gotica',                minFull: 4, pieces: ['coll_camicetta', 'coll_intimo', 'coll_gonna_calze', 'coll_scarpe', 'coll_fiocco'], stats: { ep: 4, spd: 2 }, bonusTxt: '+4 EP, +2 SPD · Provocazione (+Mance Taverna)' },
    { id: 'reggente',         shop: 'clandestino', kind: 'dom', gender_tag: 'unisex', nome: 'Set Reggente d\'Ossidiana',            minFull: 4, pieces: ['reg_mantello_corazza', 'reg_intimo', 'reg_pantaloni', 'reg_stivali', 'reg_diadema'], stats: { atk: 6, def: 5, mag: 4, ep: 7 }, bonusTxt: '+6 ATK, +5 DEF, +4 MAG, +7 EP · Armatura del Trono' },

    // 12 NUOVI SET MASCHILI (DOM & SUB)
    { id: 'leather_master',   shop: 'clandestino', kind: 'dom', gender_tag: 'uomo',   nome: 'Set Signore del Cuoio (Leather)',      minFull: 4, pieces: ['lm_giacca', 'lm_jock', 'lm_chaps', 'lm_stivali', 'lm_guanti'], stats: { atk: 5, def: 4, ep: 6 }, bonusTxt: '+5 ATK, +4 DEF, +6 EP · Icona Dom maschile (+Timore & +Commissioni)' },
    { id: 'inquisitore',      shop: 'clandestino', kind: 'dom', gender_tag: 'uomo',   nome: 'Set Inquisitore d\'Ossidiana',         minFull: 4, pieces: ['inq_soprabito', 'inq_intimo', 'inq_pantaloni', 'inq_stivali', 'inq_gorgiera'], stats: { atk: 5, def: 6, mag: 4, ep: 5 }, bonusTxt: '+5 ATK, +6 DEF, +4 MAG, +5 EP · Comando implacabile & Keyholder' },
    { id: 'nobile_velluto',   shop: 'clandestino', kind: 'dom', gender_tag: 'uomo',   nome: 'Set Nobile della Corte di Velluto',    minFull: 4, pieces: ['nob_redingote', 'nob_intimo', 'nob_pantaloni', 'nob_stivali', 'nob_guanti'], stats: { ep: 7, mag: 3, spd: 3 }, bonusTxt: '+7 EP, +3 MAG, +3 SPD · Aristocratico decadente (+Mance VIP)' },
    { id: 'capitano_canali',  shop: 'bottega',     kind: 'dom', gender_tag: 'uomo',   nome: 'Set Capitano dei Canali',              minFull: 4, pieces: ['cap_giubba', 'cap_intimo', 'cap_pantaloni', 'cap_stivali', 'cap_bandana'], stats: { atk: 4, def: 3, spd: 3, ep: 3 }, bonusTxt: '+4 ATK, +3 DEF, +3 SPD, +3 EP · Padrone dei moli e sciabole' },
    { id: 'gladiatore_fossa', shop: 'bottega',     kind: 'dom', gender_tag: 'uomo',   nome: 'Set Gladiatore della Fossa',           minFull: 4, pieces: ['gla_spallaccio', 'gla_intimo', 'gla_schinieri', 'gla_stivali', 'gla_polsi'], stats: { atk: 6, def: 4, ep: 4 }, bonusTxt: '+6 ATK, +4 DEF, +4 EP · Dominio brutale nell\'arena' },
    { id: 'rigger_uomo',      shop: 'bottega',     kind: 'dom', gender_tag: 'uomo',   nome: 'Set Rigger Maschile',                  minFull: 4, pieces: ['rgm_haori', 'rgm_obi', 'rgm_pantaloni', 'rgm_sandali', 'rgm_polsiere'], stats: { ep: 5, spd: 3, atk: 2 }, bonusTxt: '+5 EP, +3 SPD, +2 ATK · +25% efficacia vincoli Shibari' },
    { id: 'pup_uomo',         shop: 'bottega',     kind: 'sub', gender_tag: 'uomo',   nome: 'Set Pup / Sub Maschile',               minFull: 4, pieces: ['pup_harness', 'pup_jock', 'pup_chaps', 'pup_collare', 'pup_stivali'], stats: { ep: 5, spd: 2 }, bonusTxt: '+5 EP, +2 SPD, +20% Ctrl · Perfetto per sottomissione e guinzaglio' },
    { id: 'militare',         shop: 'bottega',     kind: 'dom', gender_tag: 'uomo',   nome: 'Set Militare / Ufficiale',             minFull: 4, pieces: ['mil_giacca', 'mil_intimo', 'mil_pantaloni', 'mil_stivali', 'mil_berretto'], stats: { atk: 4, def: 5, res: 3, ep: 3 }, bonusTxt: '+4 ATK, +5 DEF, +3 RES, +3 EP · Disciplina rigida & autorità' },
    { id: 'sacerdote',        shop: 'clandestino', kind: 'dom', gender_tag: 'uomo',   nome: 'Set Sacerdote Oscuro',                 minFull: 4, pieces: ['sao_tonaca', 'sao_intimo', 'sao_pantaloni', 'sao_stivali', 'sao_collare'], stats: { mag: 6, res: 4, ep: 5 }, bonusTxt: '+6 MAG, +4 RES, +5 EP · Confessionale proibito' },
    { id: 'cultista',         shop: 'clandestino', kind: 'dom', gender_tag: 'uomo',   nome: 'Set Cultista dell\'Eclissi',           minFull: 4, pieces: ['cul_veste', 'cul_intimo', 'cul_gambali', 'cul_calzari', 'cul_maschera'], stats: { mag: 7, ep: 5, res: 3 }, bonusTxt: '+7 MAG, +5 EP, +3 RES · Potenzia magie d\'Ombra & vincoli' },
    { id: 'carceriere',       shop: 'bottega',     kind: 'dom', gender_tag: 'uomo',   nome: 'Set Carceriere dei Sotterranei',       minFull: 4, pieces: ['car_pettorina', 'car_intimo', 'car_pantaloni', 'car_stivali', 'car_polsi'], stats: { atk: 4, def: 5, ep: 4 }, bonusTxt: '+4 ATK, +5 DEF, +4 EP · +25% controllo prigionieri' },
    { id: 'prigioniero',      shop: 'bottega',     kind: 'sub', gender_tag: 'uomo',   nome: 'Set Prigioniero in Catene',            minFull: 4, pieces: ['prg_stracci', 'prg_intimo', 'prg_braghe', 'prg_caviglie', 'prg_collare'], stats: { ep: 5, spd: 2 }, bonusTxt: '+5 EP, +2 SPD · Accelera crescita Subspace & dolore' },

    // 7 NUOVI SET FEMBOY / SISSY
    { id: 'fb_principessa',   shop: 'clandestino', kind: 'sub', gender_tag: 'uomo',   femboy: true, nome: 'Set Sissy Principessa in Pizzo',     minFull: 4, pieces: ['fbp_abito', 'fbp_intimo', 'fbp_calze', 'fbp_scarpe', 'fbp_diadema'], stats: { ep: 7, spd: 3 }, bonusTxt: '+7 EP, +3 SPD · +35% mance Femboy & Club' },
    { id: 'fb_goth',          shop: 'bottega',     kind: 'sub', gender_tag: 'uomo',   femboy: true, nome: 'Set Femboy Gotico & Rete',           minFull: 4, pieces: ['fbg_top', 'fbg_intimo', 'fbg_calze', 'fbg_stivali', 'fbg_choker'], stats: { ep: 5, spd: 3 }, bonusTxt: '+5 EP, +3 SPD · Look dark provocante (+Preda)' },
    { id: 'fb_maid',          shop: 'bottega',     kind: 'sub', gender_tag: 'uomo',   femboy: true, nome: 'Set Camerierina / Maid Sissy',       minFull: 4, pieces: ['fbm_abito', 'fbm_intimo', 'fbm_calze', 'fbm_scarpe', 'fbm_cerchietto'], stats: { ep: 6, spd: 2 }, bonusTxt: '+6 EP, +2 SPD · Mance altissime in Taverna & Privé' },
    { id: 'fb_bunny',         shop: 'clandestino', kind: 'sub', gender_tag: 'uomo',   femboy: true, nome: 'Set Coniglietto da Privé',           minFull: 4, pieces: ['fbb_body', 'fbb_intimo', 'fbb_calze', 'fbb_tacchi', 'fbb_orecchie'], stats: { ep: 7, spd: 2 }, bonusTxt: '+7 EP, +2 SPD · Stella del Palco del Vizio' },
    { id: 'fb_collegiale',    shop: 'bottega',     kind: 'sub', gender_tag: 'uomo',   femboy: true, nome: 'Set Collegiale Sissy',               minFull: 4, pieces: ['fbc_camicia', 'fbc_intimo', 'fbc_gonna', 'fbc_scarpe', 'fbc_cravatta'], stats: { ep: 5, spd: 3 }, bonusTxt: '+5 EP, +3 SPD · Perfetto per Sissy Walk' },
    { id: 'fb_latex',         shop: 'clandestino', kind: 'sub', gender_tag: 'uomo',   femboy: true, nome: 'Set Femboy in Latex & Cerniere',     minFull: 4, pieces: ['fbl_catsuit', 'fbl_intimo', 'fbl_calze', 'fbl_stivali', 'fbl_collare'], stats: { ep: 7, def: 3 }, bonusTxt: '+7 EP, +3 DEF · Esposizione estrema con gabbietta' },
    { id: 'fb_novizio',       shop: 'clandestino', kind: 'sub', gender_tag: 'uomo',   femboy: true, nome: 'Set Novizio Sconsacrato',            minFull: 4, pieces: ['fbn_tunica', 'fbn_intimo', 'fbn_calze', 'fbn_scarpe', 'fbn_velo'], stats: { ep: 6, mag: 4 }, bonusTxt: '+6 EP, +4 MAG · Scandalo e incantesimi sensuali' },

    // 5 NUOVI STILI FETISH SUB (VACCA, TORO, GIMP, DOLL, HUMAN FURNITURE)
    { id: 'hucow_vacca',      shop: 'bottega',     kind: 'sub', gender_tag: 'donna',  nome: 'Set Vacca da Mungitura (Hucow)',       minFull: 4, pieces: ['hcw_imbrac', 'hcw_intimo', 'hcw_corna', 'hcw_campanaccio', 'hcw_coda'], stats: { ep: 6 }, bonusTxt: '+6 EP · +35% Resa Latte Hucow in mungitura!' },
    { id: 'hucow_toro',       shop: 'bottega',     kind: 'sub', gender_tag: 'uomo',   nome: 'Set Toro da Mungitura (Bull)',         minFull: 4, pieces: ['hcb_harness', 'hcb_jock', 'hcb_corna', 'hcb_campanaccio', 'hcb_coda'], stats: { ep: 6, atk: 2 }, bonusTxt: '+6 EP, +2 ATK · +35% Resa Sperma/Essenza!' },
    { id: 'gimp_enclosure',   shop: 'clandestino', kind: 'sub', gender_tag: 'unisex', nome: 'Set Gimp / Total Enclosure',           minFull: 4, pieces: ['gmp_tuta', 'gmp_cappuccio', 'gmp_guanti', 'gmp_gambe', 'gmp_stivali'], stats: { ep: 7, def: 4, res: 3 }, bonusTxt: '+7 EP, +4 DEF, +3 RES · Riduce gas nei Dungeon' },
    { id: 'doll_vivente',     shop: 'clandestino', kind: 'sub', gender_tag: 'unisex', nome: 'Set Bambola Vivente (Doll)',           minFull: 4, pieces: ['dll_corsetto', 'dll_maschera', 'dll_intimo', 'dll_calze', 'dll_ballet'], stats: { ep: 8 }, bonusTxt: '+8 EP · Oggetto vivente d\'élite (+Mance VIP)' },
    { id: 'human_furniture',  shop: 'clandestino', kind: 'sub', gender_tag: 'unisex', nome: 'Set Mobili Umani (Human Furniture)',   minFull: 3, pieces: ['hf_imbrac', 'hf_ginocch', 'hf_polsi', 'hf_bavaglio'], stats: { ep: 6, def: 4 }, bonusTxt: '+6 EP, +4 DEF · +40% incassi Salone VIP' }
  ];

  // 6 SET GIOCATTOLI COMPLETI (CUMULABILI COI SET VESTIARIO!)
  const TOY_SET_DEFS = [
    { id: 'toy_castita',    shop: 'clandestino', nome: 'Set Castità & Negazione',           minFull: 3, pieces: ['gabbia_castita', 'pesi_capezzoli', 'plug_negazione_blocco', 'toy_anello_negazione'], stats: { ep: 5 }, bonusTxt: '+5 EP, +30% Sens. · Alimenta Subspace ed Edging a ogni turno!' },
    { id: 'toy_clinica',    shop: 'ambulatorio', nome: 'Set Clinica & Sounding',            minFull: 3, pieces: ['sonda_estim_bipolare', 'speculum_anale', 'apribocca_metallo', 'guanti_lattice'], stats: { ep: 5, mag: 4 }, bonusTxt: '+5 EP, +4 MAG · Potenzia scariche cliniche e magie erotiche!' },
    { id: 'toy_pet_code',   shop: 'bottega',     nome: 'Set Pet & Code',                    minFull: 3, pieces: ['plug_coda_volpe', 'guinzaglio_corto_pet', 'cavigliere_campanelli', 'toy_campanelli_seni'], stats: { ep: 4, spd: 2 }, bonusTxt: '+4 EP, +2 SPD, +25% Ctrl · Tintinnio provocante & resa Petplay' },
    { id: 'toy_privazione', shop: 'clandestino', nome: 'Set Silenzio & Privazione',         minFull: 3, pieces: ['cappuccio_latex', 'bavaglio_oring', 'toy_manette_silenzio', 'toy_cavigliere_silenzio'], stats: { ep: 6, res: 3 }, bonusTxt: '+6 EP, +3 RES, +35% Ctrl · Ipersensibilità totale al buio!' },
    { id: 'toy_vincoli',    shop: 'bottega',     nome: 'Set Vincoli Pesanti',               minFull: 3, pieces: ['collare_ferro', 'corde_shibari', 'cavigliere_catena', 'morsetti_capezzoli'], stats: { ep: 5, def: 4 }, bonusTxt: '+5 EP, +4 DEF, +30% Ctrl · Disciplina pesante & resistenza masochista' },
    { id: 'toy_strapon',    shop: 'clandestino', nome: 'Set Strap-on & Dominio',            minFull: 3, pieces: ['strapon_doppio_xl', 'vibratore_farfalla', 'toy_polsiere_dom', 'toy_collare_padrone'], stats: { atk: 5, ep: 6 }, domMult: 1.18, bonusTxt: '+5 ATK, +6 EP, +18% Danni/Libido Mosse Dom!' }
  ];

  function activeSetOn(entity) {
    if (!entity || !entity.equip) return null;
    const worn = new Set(Object.values(entity.equip).filter(Boolean));
    for (const sd of SET_DEFS) {
      const cnt = sd.pieces.filter(id => worn.has(id)).length;
      if (cnt >= sd.minFull) return { def: sd, count: cnt };
    }
    return null;
  }

  function activeToySetOn(entity) {
    if (!entity || !entity.equip) return null;
    const worn = new Set(Object.values(entity.equip).filter(Boolean));
    for (const td of TOY_SET_DEFS) {
      const cnt = td.pieces.filter(id => worn.has(id)).length;
      if (cnt >= td.minFull) return { def: td, count: cnt };
    }
    return null;
  }

  function energyTier(val) {
    const v = typeof val === 'number' ? val : (state && state.stats ? state.stats.ene : 100);
    if (v >= 60) return { id: 'fresco', label: 'Fresco', mult: 1.0, cls: '' };
    if (v >= 30) return { id: 'stanco', label: 'Stanco (-15% ATK/SPD)', mult: 0.85, cls: 'is-tired' };
    if (v >= 10) return { id: 'esausto', label: 'Esausto (-30% · No Lavoro/Training)', mult: 0.70, cls: 'is-exhausted' };
    return { id: 'collasso', label: 'Collasso Imminente!', mult: 0.55, cls: 'is-exhausted' };
  }

  function spendEnergy(amt, allowCollapse) {
    ensureV1State();
    state.stats.ene = clamp((state.stats.ene || 0) - (amt || 0), 0, state.stats.ene_max || 100);
    state.survival.stanchezza = 100 - state.stats.ene;
    if (allowCollapse && state.stats.ene <= 0 && !state.combat && !state.activeEncounter && state.hub !== 'covo_sotterraneo' && state.hub !== 'stanza_ottavia') {
      triggerCollapseInAlley();
      return true;
    }
    return false;
  }

  function triggerCollapseInAlley() {
    ensureV1State();
    const lostGold = Math.min(state.stats.oro, 12 + Math.floor(Math.random() * 16));
    state.stats.oro = Math.max(0, state.stats.oro - lostGold);
    state.stats.ene = 42;
    state.survival.stanchezza = 58;
    advanceMinutes(300, true);
    addRep(0, 8);
    let extra = '';
    const badges = ['Collasso da Sonno!', '+5 Ore', 'ENE → 42%', '+8 Preda'];
    if (lostGold > 0) badges.push('-' + lostGold + ' Oro');
    if (state.equip.torace && Math.random() < 0.55) {
      const stripped = CAT_MAP[state.equip.torace];
      state.equip.torace = null;
      extra = ' Quando riprendi conoscenza sul selciato umido scopri che ti hanno persino sfilato e rubato **' + (stripped ? stripped.nome : 'gli abiti') + '**, lasciandoti mezzo nudo al freddo!';
      badges.push('Abiti Rubati!');
    } else if (!state.equip.polsi && Math.random() < 0.45) {
      state.equip.polsi = 'polsiere_cuoio';
      extra = ' Come se non bastasse, prima di andarsene ti hanno chiuso delle **Polsiere in Cuoio** dietro la schiena per puro sfregio!';
      badges.push('Legato nel sonno!');
    }
    pushFeed({ kind: 'divider', text: '💤 COLLASSO DA ESAURIMENTO · ' + formatClock() });
    pushFeed({
      kind: 'enemy',
      title: 'Crollo nei Vicoli di Kharven!',
      text: 'Hai tirato troppo la corda senza dormire: la vista si annerisce all\'improvviso, le ginocchia cedono e crolli addormentat' + (state.genere === 'donna' ? 'a' : 'o') + ' in un portone buio!\n\nTi risvegli cinque ore più tardi col corpo indolenzito, l\'aria gelida addosso e il borsello più leggero' + (lostGold ? ' (-' + lostGold + ' Oro)' : '') + '.' + extra + ' Raggiungi il Covo o usa la Tenda prima di svenire di nuovo!',
      badges
    });
    addLog('Sei crollato per mancanza di sonno nei vicoli (-' + lostGold + ' Oro).');
    autoSave();
    renderHud();
  }

  function hasVisibleTailOrToy() {
    if (!state || !state.equip) return null;
    const tailIds = ['plug_coda_volpe', 'plug_coda_equina', 'bunny_coda_plug'];
    if (tailIds.includes(state.equip.posteriore)) return CAT_MAP[state.equip.posteriore];
    if (isPlayerNakedOrHalf() && state.equip.castita) return CAT_MAP[state.equip.castita];
    if (state.equip.collo === 'collare_ferro' || state.equip.collo === 'collare_estim') return CAT_MAP[state.equip.collo];
    return null;
  }

  function performSleep(hours, recoverPct, whereName) {
    ensureV1State();
    const mins = (hours || 7) * 60;
    advanceMinutes(mins, true);
    state.stats.ene = clamp(state.stats.ene + (recoverPct || 100), 0, state.stats.ene_max || 100);
    state.survival.stanchezza = 100 - state.stats.ene;
    state.stats.hp = state.stats.hp_max;
    state.stats.mp = state.stats.mp_max;
    const badges = ['Sonno: ' + hours + 'h', 'ENE ' + state.stats.ene + '%', 'HP/MP 100%'];
    pushFeed({ kind: 'divider', text: '🌙 RIPOSO · ' + whereName + ' · ' + formatClock() });
    pushFeed({
      kind: 'story',
      title: 'Risveglio — ' + whereName,
      text: 'Dormi profondamente per **' + hours + ' ore** fino alle **' + formatClock() + ' (' + currentPhaseName() + ')**. I muscoli si sciolgono, il Marchio torna calmo e le tue compagne nel Covo recuperano forze mentre la città cambia turno.',
      badges
    });
    addLog('Hai dormito ' + hours + ' ore (' + whereName + ').');
    autoSave();
    renderHub();
    if (state.sera && state.sera.sveglia) maybeTriggerSeraRandom('rest');
  }


  // ---------------- V1.6.3 DYNAMIC SUB STANCE, 6 PG TRAINING BARS (50 MOVES) & SERA WARNING ----------------
  function currentStance() {
    if (!state || !state.stats) return 'switch';
    const ds = state.stats.dom_sub || 0;
    if (ds <= -10) return 'sub';
    if (ds >= 10) return 'dom';
    return 'switch';
  }

  function stanceLabel(st) {
    const s = st || currentStance();
    if (s === 'sub') return 'SUB (Curva Inversa)';
    if (s === 'dom') return 'DOM (Padrone)';
    return 'SWITCH (Bilanciato)';
  }

  function pgSubLevel(area) {
    if (!state || !state.pgSubTrain) return 0;
    return clamp(Math.floor((state.pgSubTrain[area] || 0) / 100), 0, 10);
  }

  function pgDomLevel(area) {
    if (!state || !state.pgDomTrain) return 0;
    return clamp(Math.floor((state.pgDomTrain[area] || 0) / 100), 0, 10);
  }

  function playerWeaponItem() {
    if (!state || !state.equip || !state.equip.arma) return null;
    return CAT_MAP[state.equip.arma] || null;
  }

  function playerWeaponLabel() {
    const w = playerWeaponItem();
    return w ? w.nome : 'le mani nude';
  }

  function enemyWeaponItem(en) {
    if (!en || !en.arma) return null;
    return CAT_MAP[en.arma] || null;
  }

  function enemyWeaponLabel(en) {
    const w = enemyWeaponItem(en);
    return w ? w.nome : 'le mani nude';
  }

  function currentDayNumber() {
    return Math.floor((state && state.totalMin ? state.totalMin : 0) / 1440) + 1;
  }

  // ---- PART 2: DYNAMIC COMPOSITIONAL COMBAT NARRATION ENGINE ----
  function composePlayerProse(baseText, en, mode) {
    const paras = [];
    if (baseText) paras.push(baseText);
    const L = COMBAT_LAYERS || {};
    const N = en.nome.split(',')[0];
    const wItem = playerWeaponItem();
    const wCat = wItem ? (wItem.weapon_cat || 'nude') : 'nude';
    const wName = wItem ? wItem.nome : 'le mani nude';

    // 1. Weapon sensory flavor (for fisico / dom moves when weapon is relevant)
    if ((mode === 'fisico' || mode === 'dom') && L.weapon_player && L.weapon_player[wCat] && Math.random() < 0.72) {
      const wp = pickFreshScene(L.weapon_player[wCat], 'wp_' + wCat, { N, W: wName }, en.genere);
      if (wp && !baseText.includes(wName)) paras.push(wp);
    }

    // 2. Dynamic target state reaction (Culmine > Legato > Esposto > Scomposto > Sbilanciato)
    const isBound = (en.statuses || []).some(s => /Legat/i.test(s.nome));
    let stKey = null;
    if (en.culmine && L.target_state && L.target_state.Culmine) stKey = 'Culmine';
    else if (isBound && L.target_state && L.target_state.Legato) stKey = 'Legato';
    else if (en.abiti === 'Esposto' && L.target_state && L.target_state.Esposto) stKey = 'Esposto';
    else if (en.postura === 'Sbilanciato' && L.target_state && L.target_state.Sbilanciato && Math.random() < 0.6) stKey = 'Sbilanciato';
    else if (en.abiti === 'Scomposto' && L.target_state && L.target_state.Scomposto && Math.random() < 0.55) stKey = 'Scomposto';
    if (stKey) {
      const sp = pickFreshScene(L.target_state[stKey], 'ts_' + stKey, { N, W: wName }, en.genere);
      if (sp) paras.push(sp);
    }

    // 3. Player physical condition flavor (Subspace / Nudity / Gag / Chastity)
    const vt = vogliaTier(state.stats.libido, state.stats.libido_max);
    let psKey = null;
    if (vt.id === 'subspace' && L.player_state && L.player_state.Subspace && Math.random() < 0.55) psKey = 'Subspace';
    else if (state.equip && state.equip.bocca && L.player_state && L.player_state.Gagged && Math.random() < 0.50) psKey = 'Gagged';
    else if (state.equip && state.equip.castita && L.player_state && L.player_state.Castita && Math.random() < 0.45) psKey = 'Castita';
    else if (state.combat && state.combat.playerClothes === 'Esposto' && L.player_state && L.player_state.Esposto && Math.random() < 0.45) psKey = 'Esposto';
    if (psKey) {
      const pp = pickFreshScene(L.player_state[psKey], 'ps_' + psKey, { N }, state.genere);
      if (pp) paras.push(pp);
    }
    return paras.join('\n');
  }

  function composeEnemyProse(em, en, extraLines) {
    const L = COMBAT_LAYERS || {};
    const N = en.nome.split(',')[0];
    const ewItem = enemyWeaponItem(en);
    const ewCat = ewItem ? (ewItem.weapon_cat || 'nude') : 'nude';
    const ewName = ewItem ? ewItem.nome : 'le mani nude';

    let main = '';
    if (Array.isArray(em.descs) && em.descs.length) {
      main = pickFreshScene(em.descs, 'em_' + (em.nome || 'mv'), { N, EW: ewName }, state.genere);
    } else {
      main = resolveGen((em.desc || '').replace(/\{N\}/g, N).replace(/\{EW\}/g, ewName), state.genere);
    }
    const paras = [main];

    // Add enemy weapon flavor when it's a physical/bdsm move and weapon wasn't already mentioned
    if ((em.tipo === 'Fisico' || em.tipo === 'Vincolo') && L.weapon_enemy && L.weapon_enemy[ewCat] && !main.includes(ewName) && Math.random() < 0.65) {
      const ewp = pickFreshScene(L.weapon_enemy[ewCat], 'ew_' + ewCat, { N, EW: ewName }, state.genere);
      if (ewp) paras.push(ewp);
    }

    // Add player posture/nudity/subspace flavor
    const c = state.combat;
    let psKey = null;
    if (c && c.playerPosture === 'Bloccato' && L.player_state && L.player_state.Bloccato && Math.random() < 0.55) psKey = 'Bloccato';
    else if (c && c.playerPosture === 'In ginocchio' && L.player_state && L.player_state['In ginocchio'] && Math.random() < 0.55) psKey = 'In ginocchio';
    else if (c && c.playerClothes === 'Esposto' && L.player_state && L.player_state.Esposto && Math.random() < 0.55) psKey = 'Esposto';
    if (psKey) {
      const pp = pickFreshScene(L.player_state[psKey], 'eps_' + psKey, { N }, state.genere);
      if (pp) paras.push(pp);
    }

    if (extraLines && extraLines.length) paras.push(...extraLines);
    return paras.join('\n');
  }

  // ---- PART 3: ENERGY / ACTIVITY BLOCKED HELPER & COVO PASSIVE INCOME ----
  const COVO_JOBS = {
    covo:      { nome: 'Riposo nel Covo (Recupero ENE)', dailyOro: 0 },
    taverna:   { nome: 'Servizio in Taverna (+Oro/g)',    dailyOro: 32 },
    club:      { nome: 'Spettacoli Palco Vizio (+Oro/g)', dailyOro: 46 },
    pony:      { nome: 'Consegne Ponyplay (+Oro/g)',      dailyOro: 40 },
    clinica:   { nome: 'Assistente Clinica (+Oro/g)',     dailyOro: 38 },
    valore:    { nome: 'Addestramento Valore (+Obb/+Prezzo)', dailyOro: 12 }
  };

  function calcSlaveDailyYield(p) {
    const job = COVO_JOBS[p.mansione || 'covo'] || COVO_JOBS.covo;
    if (!job.dailyOro) return 0;
    const obMult = 0.6 + ((p.obbedienza || 40) / 100) * 0.9;
    const rankBonus = p.rango === 'sottomessa' ? 1.25 : 1.0;
    const si = prisonerSetInfo(p);
    let setBonus = 1.0;
    if ((p.mansione === 'pony' && si.pony >= 2) || (p.mansione === 'taverna' && si.pet >= 2)) setBonus = 1.3;
    const roomBonus = (state.covo && state.covo.stanze && state.covo.stanze.includes('stalla_pony') && p.mansione === 'pony') ? 1.2 : 1.0;
    return Math.round(job.dailyOro * obMult * rankBonus * setBonus * roomBonus);
  }

  function calcSlaveResaleValue(p) {
    const si = prisonerSetInfo(p);
    const trainVal = p.trainBonusVal || 0;
    return Math.round(100 + (p.obbedienza || 40) * 2.8 + (p.rango === 'sottomessa' ? 95 : 0) + (si.pony >= 2 ? 45 : 0) + (si.pet >= 2 ? 35 : 0) + trainVal);
  }

  function accrueCovoDailyIncome() {
    ensureV1State();
    if (!state.covo) return;
    const today = currentDayNumber();
    const lastDay = state.covo.lastIncomeDay || today;
    if (today <= lastDay) return;
    const daysPassed = Math.min(7, today - lastDay);
    state.covo.lastIncomeDay = today;
    let totalEarned = 0;
    for (const p of (state.prigioniere || [])) {
      const y = calcSlaveDailyYield(p);
      if (y > 0) totalEarned += y * daysPassed;
      if (p.mansione === 'valore') {
        p.obbedienza = clamp((p.obbedienza || 40) + 6 * daysPassed, 0, 100);
        p.trainBonusVal = Math.min(260, (p.trainBonusVal || 0) + 28 * daysPassed);
      }
    }
    for (const [vpid, vrole] of Object.entries((state && state.vipFurniture) || {})) {
      const vp = (state.prigioniere || []).find(x => x.id === vpid);
      if (!vp || !vrole) continue;
      const asv = activeSetOn(vp);
      const bVip = asv && (asv.def.id === 'human_furniture' || asv.def.id === 'doll_vivente');
      totalEarned += (bVip ? 78 : 55) * daysPassed;
    }
    const skCovo = getSkillBonuses();
    if (totalEarned > 0 && skCovo.covoYieldPct) totalEarned = Math.round(totalEarned * (1 + skCovo.covoYieldPct / 100));
    if (totalEarned > 0) {
      state.covo.bankOro = (state.covo.bankOro || 0) + totalEarned;
      toast('💰 Rendita Covo maturata: +' + totalEarned + ' Oro (ritira in Gestione Covo)!');
    }
  }

  function openActivityBlockedModal(title, reason, opts) {
    const o = opts || {};
    const hasFood = bagQty('razioni_viaggio') > 0;
    const canCoffee = state.stats.oro >= 12 && ((state.coffeeState && state.coffeeState.day === currentDayNumber() ? state.coffeeState.count : 0) < 3);
    const btns = [];
    if (o.needNight && !isNightTime()) {
      btns.push('<button type="button" class="btn-crimson" id="ab-wait-night">🌙 Passa subito alla Sera (19:00 · 0 ENE)</button>');
    }
    if (o.needDay && isNightTime()) {
      btns.push('<button type="button" class="btn-crimson" id="ab-wait-day">☀ Passa subito al Giorno (09:00 · 0 ENE)</button>');
    }
    if (o.needEne) {
      if (hasFood) btns.push('<button type="button" class="btn-sm ok" id="ab-eat">🍖 Mangia Razioni (+35 ENE)</button>');
      if (canCoffee) btns.push('<button type="button" class="btn-sm ok" id="ab-coffee">☕ Caffè Speziato (12 Oro · +35 ENE)</button>');
      btns.push('<button type="button" class="btn-crimson" id="ab-rest">🛏 Dormi subito (+100% ENE · Gratis)</button>');
    }
    btns.push('<button type="button" class="btn-sm" id="ab-close">Chiudi</button>');

    openModal('⚠ ' + title,
      '<div class="m-card">' +
        '<div class="scene-desc" style="font-size:14.5px">' + fmtProse(reason) + '</div>' +
        '<div class="muted" style="font-size:12px">Energia attuale: <b>' + (state.stats.ene || 0) + '%</b> · Ora: <b>' + formatClock() + ' (' + currentPhaseName() + ')</b></div>' +
      '</div>' +
      '<div class="chip-row">' + btns.join('') + '</div>'
    );
    if ($('ab-close')) $('ab-close').onclick = () => closeModal();
    if ($('ab-wait-night')) $('ab-wait-night').onclick = () => {
      state.clockMin = 19 * 60;
      state.phaseIdx = 2;
      closeModal(); autoSave(); renderHud();
      toast('🌙 È calata la sera (19:00): Sottobosco Notturno aperto!');
      if (o.retryFn) o.retryFn();
    };
    if ($('ab-wait-day')) $('ab-wait-day').onclick = () => {
      state.clockMin = 9 * 60;
      state.phaseIdx = 0;
      closeModal(); autoSave(); renderHud();
      toast('☀ È spuntato il giorno (09:00): botteghe aperte!');
      if (o.retryFn) o.retryFn();
    };
    if ($('ab-eat')) $('ab-eat').onclick = () => {
      if (removeBag('razioni_viaggio', 1)) {
        state.stats.ene = clamp((state.stats.ene || 0) + 35, 0, state.stats.ene_max || 100);
        state.stats.hp = clamp(state.stats.hp + 25, 1, state.stats.hp_max);
        state.survival.stanchezza = 100 - state.stats.ene;
        closeModal(); autoSave(); renderHud();
        toast('🍖 Energia recuperata (+35 ENE)!');
        if (o.retryFn) o.retryFn();
      }
    };
    if ($('ab-coffee')) $('ab-coffee').onclick = () => {
      const today = currentDayNumber();
      if (state.coffeeState.day !== today) state.coffeeState = { day: today, count: 0 };
      if (state.stats.oro < 12 || state.coffeeState.count >= 3) return;
      state.stats.oro -= 12;
      state.coffeeState.count += 1;
      state.stats.ene = clamp((state.stats.ene || 0) + 35, 0, state.stats.ene_max || 100);
      state.survival.stanchezza = 100 - state.stats.ene;
      closeModal(); autoSave(); renderHud();
      toast('☕ Caffè Speziato bevuto (+35 ENE · ' + state.coffeeState.count + '/3 oggi)!');
      if (o.retryFn) o.retryFn();
    };
    if ($('ab-rest')) $('ab-rest').onclick = () => {
      advanceMinutes(420, true);
      state.stats.hp = state.stats.hp_max;
      state.stats.mp = state.stats.mp_max;
      state.stats.ene = state.stats.ene_max || 100;
      if (state.survival) state.survival.stanchezza = 0;
      closeModal(); autoSave(); renderHud();
      toast('🛏 Riposo completato: HP, MP ed ENE al 100%!');
    };
  }

  function awardPgDomTrain(area, xpAmt, badges) {
    ensureV1State();
    if (!area || !xpAmt || typeof state.pgDomTrain[area] !== 'number') return [];
    const prevXp = state.pgDomTrain[area] || 0;
    const prevLv = Math.floor(prevXp / 100);
    const nextXp = clamp(prevXp + xpAmt, 0, 1000);
    state.pgDomTrain[area] = nextXp;
    const nextLv = Math.floor(nextXp / 100);
    const unlocked = [];

    if (DOM_MOVES && DOM_MOVES.moves) {
      for (const m of DOM_MOVES.moves) {
        if (m.area === area && m.reqLv <= nextLv && !state.domMovesUnlocked.includes(m.id)) {
          state.domMovesUnlocked.push(m.id);
          unlocked.push(m.nome);
        }
      }
    }
    const aName = (DOM_MOVES && DOM_MOVES.areas && DOM_MOVES.areas[area]) ? DOM_MOVES.areas[area].nome : area;
    if (nextLv > prevLv) {
      if (badges) badges.push('👑 ' + aName.split(' ')[0] + ' Lv.' + nextLv + '!');
      toast('👑 Maestria Dom: ' + aName + ' → Lv.' + nextLv + '!');
    }
    if (unlocked.length) {
      sfx('win');
      unlocked.forEach(nm => {
        if (badges) badges.push('✦ Imparata Dom: ' + nm);
      });
      pushFeed({
        kind: 'player',
        title: '✦ Istinto Dom Affinato — ' + aName + ' Lv.' + nextLv,
        text: 'Il tuo controllo sul corpo e sul respiro dell\'avversario si fa sempre più spietato. Hai sbloccato nel tab **👑 Dom / Dominio**: **' + unlocked.join(', ') + '**!',
        badges: unlocked.map(nm => '✦ ' + nm)
      });
    }
    return unlocked;
  }

  function awardPgSubTrain(area, xpAmt, badges) {
    ensureV1State();
    if (!area || !xpAmt || typeof state.pgSubTrain[area] !== 'number') return [];
    const prevXp = state.pgSubTrain[area] || 0;
    const prevLv = Math.floor(prevXp / 100);
    const nextXp = clamp(prevXp + xpAmt, 0, 1000);
    state.pgSubTrain[area] = nextXp;
    const nextLv = Math.floor(nextXp / 100);
    const unlocked = [];

    if (SUB_MOVES && SUB_MOVES.moves) {
      for (const m of SUB_MOVES.moves) {
        if (m.area === area && m.reqLv <= nextLv && !state.subMovesUnlocked.includes(m.id)) {
          state.subMovesUnlocked.push(m.id);
          unlocked.push(m.nome);
        }
      }
    }
    const aName = (SUB_MOVES && SUB_MOVES.areas && SUB_MOVES.areas[area]) ? SUB_MOVES.areas[area].nome : area;
    if (nextLv > prevLv) {
      if (badges) badges.push('★ ' + aName.split(' ')[0] + ' Lv.' + nextLv + '!');
      toast('🔥 Allenamento Sub: ' + aName + ' → Lv.' + nextLv + '!');
    }
    if (unlocked.length) {
      sfx('win');
      unlocked.forEach(nm => {
        if (badges) badges.push('✦ Imparata: ' + nm);
        toast('✦ Nuova Mossa Sub Imparata: ' + nm + '!');
      });
      pushFeed({
        kind: 'flashback',
        title: '✦ Istinto Sub Affinato — ' + aName + ' Lv.' + nextLv,
        text: 'Il tuo corpo ha ormai inciso nella memoria la sensazione di ciò che hai appena subito e praticato. Hai sbloccato automaticamente nel tab **🔥 Sub / Servizio**: **' + unlocked.join('**, **') + '**!',
        badges: unlocked.map(n => '✦ ' + n)
      });
    }
    return unlocked;
  }

  function maybeTriggerSeraSubSlipWarning() {
    ensureV1State();
    if (!state || !state.sera || !state.sera.sveglia) return false;
    if (state.orientamento !== 'dom' || state.seraSubSlipWarned) return false;
    if ((state.stats.dom_sub || 0) > -6) return false;
    if (state.combat || state.activeNode || state.activeEncounter) return false;

    state.seraSubSlipWarned = true;
    state.sera.forma = 'umana';
    setMusic('intimate');
    sfx('magic');
    openModal('✦ Avviso di Sera — Stai Scivolando verso il Lato SUB!',
      '<div class="fairy-card">' + fmtProse(
        'Un brivido gelido ti ferma di colpo lungo il passaggio. **Sera** scende dalla tua spalla in piena **forma umana**, posandoti due dita fredde sotto il mento per costringerti a guardarla nei suoi occhi d\'ambra accesi.\n\n«Fermo un secondo, padrone… o dovrei iniziare a chiamarti in un altro modo?» sussurra con un sorriso misto a stupore e malizia. «Ti sei accorto di dove sta andando il tuo **D/S (' + state.stats.dom_sub + ')**? Eri partito da **Dominante**, ma ogni volta che cedi, subisci o lasci agli altri il controllo il tuo corpo impara a goderselo.\n\nTe lo dico chiaro prima che superi la soglia (**-10 D/S**): se scivoli del tutto nel **Percorso SUB**, il tuo modo di combattere si capovolgerà completamente — sarai più fragile quando sei *Freddo (0–25% Voglia)* ma diventerai quasi inarrestabile in **Subspace (66–99%)**, non perderai più per l\'orgasmo al 100% e vincerai svuotando gli avversari! Dimmi adesso cosa vuoi fare.»'
      ) + '</div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="ssw-dom">«Hai ragione: riprendo il comando subito!» (+14 Dom · Resti sul lato Dom/Switch)</button>' +
        '<button type="button" class="btn-sm pink" id="ssw-sub">«Mi piace cedere… lasciami scivolare fino in fondo.» (-8 Dom → Attiva SUB subito + Bonus HP/EP!)</button>' +
        '<button type="button" class="btn-sm" id="ssw-sw">«Resto libero di oscillare da Switch.» (Nessuna correzione forzata)</button>' +
      '</div>');

    $('ssw-dom').onclick = () => {
      state.stats.dom_sub = clamp(state.stats.dom_sub + 14, -50, 50);
      addRep(3, 0);
      closeModal(); setMusic('hub');
      setEvent('Volontà da Padrone Ritrovata', 'Scosti le dita di Sera con uno scatto fermo e torni a raddrizzare le spalle: «Nessuno mi piega, fata.» Sera sorride appena tornando sulla tua spalla (+14 Dom, +3 Timore).', ['+14 Dom', '+3 Timore', 'Stance: ' + stanceLabel()]);
      autoSave();
    };
    $('ssw-sub').onclick = () => {
      state.stats.dom_sub = clamp(state.stats.dom_sub - 8, -50, 50);
      state.stats.hp_max += 20; state.stats.hp = clamp(state.stats.hp + 20, 1, state.stats.hp_max);
      state.stats.ep += 4;
      state.sera.fiducia = clamp(state.sera.fiducia + 5, 0, 100);
      closeModal(); setMusic('hub');
      setEvent('✦ Risveglio del Percorso SUB!', 'Sera spalanca un sorriso predatorio baciandoti il collo sopra il Collare Spezzato: «Benvenuto dall\'altra parte… adesso vediamo quanti avversari riesci a svuotare sulle ginocchia!» Hai attivato la **Curva Inversa SUB**, il **Subspace** e le **6 Barre di Allenamento Sub** (+20 HP Max, +4 EP)!', ['Stance: SUB Attiva!', '+20 HP Max', '+4 EP', '+5 Fiducia Sera']);
      autoSave();
    };
    $('ssw-sw').onclick = () => {
      closeModal(); setMusic('hub');
      setEvent('In Bilico tra Dom e Sub', 'Sera ridacchia sfiorandoti le labbra: «Allora goditi entrambi i mondi… ma non dire che non ti avevo avvertito quando le ginocchia ti cederanno da sole.»', ['Stance: ' + stanceLabel()]);
      autoSave();
    };
    return true;
  }

  function calcEquipMods(eq) {
    const m = { atk: 0, def: 0, mag: 0, res: 0, spd: 0, ep: 0, dom: 0, ctrl: 0, fuga: 0, stress: 0, lib_gen: 0, castita: 0, silenzio: 0 };
    if (!eq) return m;
    for (const id of Object.values(eq)) {
      if (!id) continue;
      const it = CAT_MAP[id];
      if (!it) continue;
      for (const [k, v] of Object.entries(it.buff || {})) if (typeof m[k] === 'number') m[k] += v;
      for (const [k, v] of Object.entries(it.debuff || {})) if (typeof m[k] === 'number') m[k] += v;
    }
    return m;
  }

  function effStat(k) {
    const baseVal = state.stats[k] || 0;
    const eqM = calcEquipMods(state.equip);
    let extra = eqM[k] || 0;
    const aSet = activeSetOn(state);
    const aToySet = activeToySetOn(state);
    if (aSet && aSet.def.stats && typeof aSet.def.stats[k] === 'number') extra += aSet.def.stats[k];
    if (aToySet && aToySet.def.stats && typeof aToySet.def.stats[k] === 'number') extra += aToySet.def.stats[k];
    if (k === 'def' && state.damagedEquip) {
      for (const [sl, isDmg] of Object.entries(state.damagedEquip)) {
        if (isDmg && state.equip && state.equip[sl] && CAT_MAP[state.equip[sl]] && CAT_MAP[state.equip[sl]].buff && CAT_MAP[state.equip[sl]].buff.def) {
          extra -= Math.ceil(CAT_MAP[state.equip[sl]].buff.def * 0.5);
        }
      }
    }
    const pMods = calcPiercingMods(state);
    if (typeof pMods[k] === 'number') extra += pMods[k];
    const skB = getSkillBonuses();
    if (typeof skB[k] === 'number') extra += skB[k];
    if (k === 'ep') {
      if (state.sera.sveglia) extra += (state.sera.fiducia >= 50 ? 3 : 1) + (skB.seraEp || 0);
      extra += (currentCovoTier().ep_bonus || 0);
      if (currentStance() === 'sub') extra += 4;
      if (state.equip && state.equip.castita && skB.chastityDayEp) extra += Math.min(12, (state.chastityDays || 0) * skB.chastityDayEp);
      if (state.equip && state.equip.castita && skB.cageEp) extra += skB.cageEp;
      if (skB.exposedEpPct && isPlayerNakedOrHalf()) extra += Math.round((baseVal + extra) * (skB.exposedEpPct / 100));
    }
    if (k === 'spd' && skB.sissySpd && ((state.fem || 0) >= 25 || (state.equip && state.equip.calzature && /tacch|scarpe|ballet|stival/i.test(state.equip.calzature)))) {
      extra += skB.sissySpd;
    }
    let total = Math.max(1, baseVal + extra);
    const pctKey = k + 'Pct';
    if (skB[pctKey]) total = Math.max(1, Math.round(total * (1 + skB[pctKey] / 100)));
    if (k === 'spd') {
      const wPen = Math.round((currentWeatherObj().spdPen || 0) * weatherMitigationMult());
      total = Math.max(1, total - wPen);
    }
    if (k === 'atk' || k === 'spd') {
      total = Math.max(1, Math.round(total * energyTier(state.stats.ene).mult));
    }
    return total;
  }

  function addLog(txt) {
    if (!txt) return;
    state.cronaca.unshift('[' + PHASES[state.phaseIdx] + '] ' + txt);
    if (state.cronaca.length > 80) state.cronaca.pop();
  }

  function awardXp(n, badges) {
    if (!n) return;
    ensureV1State();
    if (state.stats.lv >= 50) {
      state.stats.xp = 0;
      return;
    }
    state.stats.xp += n;
    if (badges) badges.push('+' + n + ' XP');
    while (state.stats.lv < 50 && state.stats.xp >= state.stats.xpNext) {
      state.stats.xp -= state.stats.xpNext;
      state.stats.lv += 1;
      state.stats.xpNext = xpForNextLevel(state.stats.lv);
      state.stats.hp_max += 10; state.stats.mp_max += 5;
      state.stats.hp = state.stats.hp_max; state.stats.mp = state.stats.mp_max;
      state.stats.atk += 2; state.stats.mag += 1; state.stats.ep += 2;
      if (state.stats.lv % 2 === 0) state.stats.def += 1;
      state.skills.pa = (state.skills.pa || 0) + 1;
      if (badges) badges.push('LIVELLO ' + state.stats.lv + '! (+1 PA)');
      toast('⭐ Livello ' + state.stats.lv + '! (+1 Punto Abilità ⚡)');
    }
    if (state.stats.lv >= 50) state.stats.xp = 0;
  }

  function advanceTime(steps) { advanceMinutes((steps || 1) * 180); }


  // ---------------- V1.7.1 SUPABASE CLOUD SYNC (EMAIL + PASSWORD + RLS) ----------------
  const SUPABASE_URL = 'https://oqzngaqorrzltpslmqyd.supabase.co';
  const SUPABASE_PUB_KEY = 'sb_publishable_ao3Ayu3wTQGcqEzxYiMS8A_QlSIJ3_u';
  const SAVE_SB_SESSION = 'kharven_sb_session';
  let cloudSyncTimer = null;
  let cloudStatusText = 'Non connesso';

  function sbGetSession() {
    try { return JSON.parse(localStorage.getItem(SAVE_SB_SESSION) || 'null'); } catch (_) { return null; }
  }
  function sbSetSession(sess) {
    try {
      if (sess) localStorage.setItem(SAVE_SB_SESSION, JSON.stringify(sess));
      else localStorage.removeItem(SAVE_SB_SESSION);
    } catch (_) {}
  }
  function sbHeaders(token) {
    const h = {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_PUB_KEY
    };
    if (token) h['Authorization'] = 'Bearer ' + token;
    return h;
  }

  async function sbRefreshIfNeeded() {
    const sess = sbGetSession();
    if (!sess || !sess.refresh_token) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    if (sess.expires_at && sess.expires_at > nowSec + 60) return sess;
    try {
      const r = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        headers: sbHeaders(null),
        body: JSON.stringify({ refresh_token: sess.refresh_token })
      });
      if (!r.ok) { sbSetSession(null); return null; }
      const d = await r.json();
      const next = {
        access_token: d.access_token,
        refresh_token: d.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + (d.expires_in || 3600),
        user: d.user || sess.user
      };
      sbSetSession(next);
      return next;
    } catch (_) {
      return sess;
    }
  }

  async function sbAuthRequest(path, email, password) {
    const r = await fetch(SUPABASE_URL + path, {
      method: 'POST',
      headers: sbHeaders(null),
      body: JSON.stringify({ email: email.trim(), password })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      throw new Error(d.msg || d.error_description || d.error || ('Errore auth ' + r.status));
    }
    if (!d.access_token) {
      throw new Error('Account creato! Verifica email se richiesto oppure accedi.');
    }
    const sess = {
      access_token: d.access_token,
      refresh_token: d.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (d.expires_in || 3600),
      user: d.user
    };
    sbSetSession(sess);
    cloudStatusText = 'Connesso: ' + (sess.user && sess.user.email ? sess.user.email : 'Utente');
    return sess;
  }

  function buildCloudBundle() {
    let slots = {}, coll = {}, sett = {};
    try { slots = JSON.parse(localStorage.getItem(SAVE_SLOTS) || '{}'); } catch (_) {}
    try { coll = JSON.parse(localStorage.getItem(SAVE_COLL) || '{}'); } catch (_) {}
    try { sett = JSON.parse(localStorage.getItem(SAVE_SETTINGS) || '{}'); } catch (_) {}
    return {
      auto: state || (function() { try { return JSON.parse(localStorage.getItem(SAVE_AUTO) || 'null'); } catch (_) { return null; } })(),
      slots,
      coll,
      settings: sett,
      updatedAt: new Date().toISOString()
    };
  }

  function applyCloudBundle(bundle) {
    if (!bundle || typeof bundle !== 'object') return false;
    if (bundle.slots) try { localStorage.setItem(SAVE_SLOTS, JSON.stringify(bundle.slots)); } catch (_) {}
    if (bundle.coll) try { localStorage.setItem(SAVE_COLL, JSON.stringify(bundle.coll)); } catch (_) {}
    if (bundle.settings) try { localStorage.setItem(SAVE_SETTINGS, JSON.stringify(bundle.settings)); } catch (_) {}
    if (bundle.auto) {
      try { localStorage.setItem(SAVE_AUTO, JSON.stringify(bundle.auto)); } catch (_) {}
      state = bundle.auto;
      ensureV1State();
      enterGame();
      return true;
    }
    return false;
  }

  async function cloudPush(silent) {
    const sess = await sbRefreshIfNeeded();
    if (!sess || !sess.user || !sess.user.id) {
      if (!silent) toast('Accedi prima al Cloud Sync nel Menu!');
      return false;
    }
    try {
      const bundle = buildCloudBundle();
      const payload = {
        user_id: sess.user.id,
        save_data: bundle,
        updated_at: bundle.updatedAt
      };
      const r = await fetch(SUPABASE_URL + '/rest/v1/kharven_saves?on_conflict=user_id', {
        method: 'POST',
        headers: Object.assign(sbHeaders(sess.access_token), { 'Prefer': 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify(payload)
      });
      if (!r.ok) {
        const errTxt = await r.text().catch(() => '');
        throw new Error('HTTP ' + r.status + ' ' + errTxt.slice(0, 80));
      }
      cloudStatusText = 'Sincronizzato ' + new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
      if (!silent) toast('☁ Salvataggio caricato su Cloud!');
      return true;
    } catch (e) {
      cloudStatusText = 'Errore sync: ' + (e.message || e);
      if (!silent) toast('Errore Cloud Sync: ' + (e.message || e));
      return false;
    }
  }

  async function cloudPull(silent) {
    const sess = await sbRefreshIfNeeded();
    if (!sess || !sess.user || !sess.user.id) {
      if (!silent) toast('Accedi prima al Cloud Sync nel Menu!');
      return null;
    }
    try {
      const r = await fetch(SUPABASE_URL + '/rest/v1/kharven_saves?user_id=eq.' + encodeURIComponent(sess.user.id) + '&select=save_data,updated_at', {
        method: 'GET',
        headers: sbHeaders(sess.access_token)
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const rows = await r.json();
      if (!rows || !rows.length || !rows[0].save_data) {
        if (!silent) toast('Nessun salvataggio trovato sul Cloud per questo account.');
        return null;
      }
      const row = rows[0];
      if (!silent) {
        applyCloudBundle(row.save_data);
        cloudStatusText = 'Scaricato da Cloud (' + new Date(row.updated_at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) + ')';
        toast('☁ Salvataggio scaricato dal Cloud!');
      }
      return row;
    } catch (e) {
      cloudStatusText = 'Errore download: ' + (e.message || e);
      if (!silent) toast('Errore download Cloud: ' + (e.message || e));
      return null;
    }
  }

  function scheduleCloudPush() {
    if (!sbGetSession()) return;
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => { cloudPush(true); }, 3000);
  }


  // ---------------- V1.7.2 DEDICATED ACCOUNT / RECOVERY / RESET SCREEN ----------------
  let recoveryAccessToken = null;

  function setAccMsg(text, kind) {
    const el = $('acc-msg');
    if (!el) return;
    if (!text) { el.classList.add('hidden'); el.textContent = ''; return; }
    el.classList.remove('hidden', 'is-err', 'is-ok');
    if (kind === 'err') el.classList.add('is-err');
    else if (kind === 'ok') el.classList.add('is-ok');
    el.textContent = text;
  }

  function updateTitleAccountLabel() {
    const lbl = $('title-account-lbl');
    if (!lbl) return;
    const sess = sbGetSession();
    lbl.textContent = (sess && sess.user && sess.user.email)
      ? 'Cloud: ' + sess.user.email.split('@')[0]
      : 'Account / Cloud';
  }

  function setAccountView(view) {
    const views = ['login', 'signup', 'recover', 'reset', 'profile'];
    views.forEach(v => {
      const el = $('acc-view-' + v);
      if (el) el.classList.toggle('hidden', v !== view);
    });
    const tabs = $('account-tabs');
    if (tabs) {
      tabs.classList.toggle('hidden', view === 'reset' || view === 'profile');
      tabs.querySelectorAll('.acc-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.accTab === view);
      });
    }
    const img = $('account-hero-img');
    const title = $('account-title');
    const sub = $('account-subtitle');
    if (view === 'recover' || view === 'reset') {
      if (img) { img.src = 'assets/recovery_key.png'; img.style.display = ''; }
      if (title) title.textContent = view === 'reset' ? 'Nuova Password' : 'Recupero Password';
      if (sub) sub.textContent = view === 'reset'
        ? 'Imposta la nuova chiave d\'accesso per il tuo archivio Cloud.'
        : 'Ripristina l\'accesso al tuo profilo Kharven tramite email.';
    } else if (view === 'signup') {
      if (img) { img.src = 'assets/account_crest.png'; img.style.display = ''; }
      if (title) title.textContent = 'Crea Profilo Cloud';
      if (sub) sub.textContent = 'Salva automaticamente partite, slot e galleria su PC e telefono.';
    } else if (view === 'profile') {
      if (img) { img.src = 'assets/account_crest.png'; img.style.display = ''; }
      const sess = sbGetSession();
      if (title) title.textContent = 'Profilo Connesso';
      if (sub) sub.textContent = 'Sincronizzazione Cloud attiva con Supabase.';
      if ($('acc-profile-email')) $('acc-profile-email').textContent = (sess && sess.user && sess.user.email) ? sess.user.email : 'Utente';
      if ($('acc-profile-status')) $('acc-profile-status').textContent = 'Stato: ' + cloudStatusText;
    } else {
      if (img) { img.src = 'assets/account_crest.png'; img.style.display = ''; }
      if (title) title.textContent = 'Accedi al Cloud';
      if (sub) sub.textContent = 'Riprendi la tua partita da qualsiasi dispositivo.';
    }
    setAccMsg('', '');
  }

  function openAccountScreen(preferredView) {
    const scr = $('screen-account');
    if (!scr) return;
    scr.classList.remove('hidden');
    if (preferredView) {
      setAccountView(preferredView);
    } else if (recoveryAccessToken) {
      setAccountView('reset');
    } else if (sbGetSession() && sbGetSession().user) {
      setAccountView('profile');
    } else {
      setAccountView('login');
    }
    updateTitleAccountLabel();
  }

  function closeAccountScreen() {
    const scr = $('screen-account');
    if (scr) scr.classList.add('hidden');
    updateTitleAccountLabel();
  }

  async function sbRecoverPassword(email) {
    const redirectTo = window.location.origin + window.location.pathname;
    const r = await fetch(SUPABASE_URL + '/auth/v1/recover', {
      method: 'POST',
      headers: sbHeaders(null),
      body: JSON.stringify({ email: email.trim(), redirect_to: redirectTo })
    });
    if (!r.ok) {
      const d = await r.json().catch(() => ({}));
      throw new Error(d.msg || d.error_description || d.error || ('Errore invio (' + r.status + ')'));
    }
    return true;
  }

  async function sbUpdatePassword(newPassword, accessToken) {
    const r = await fetch(SUPABASE_URL + '/auth/v1/user', {
      method: 'PUT',
      headers: sbHeaders(accessToken),
      body: JSON.stringify({ password: newPassword })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      throw new Error(d.msg || d.error_description || d.error || ('Errore aggiornamento (' + r.status + ')'));
    }
    return d;
  }

  function checkRecoveryHashOnLoad() {
    const h = window.location.hash || '';
    if (!h.includes('type=recovery') || !h.includes('access_token=')) return;
    const params = new URLSearchParams(h.replace(/^#/, ''));
    const tok = params.get('access_token');
    if (tok) {
      recoveryAccessToken = tok;
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
      setTimeout(() => openAccountScreen('reset'), 120);
    }
  }

  function autoSave() {
    if (!state) return;
    state.updatedAt = new Date().toISOString();
    try { localStorage.setItem(SAVE_AUTO, JSON.stringify(state)); } catch (_) {}
    scheduleCloudPush();
  }


  // ---------------- V1.1 NARRATIVE PROSE ENGINE & ANTI-REPETITION ----------------
  function resolveGen(txt, genere) {
    if (!txt) return '';
    const g = genere || (state ? state.genere : 'uomo');
    return adaptNpcText(String(txt).replace(/\{([^{}\/]+)\/([^{}\/]+)\}/g, (_, m, f) => (g === 'donna' ? f : m)));
  }

  function fmtProse(raw, genere) {
    const clean = resolveGen(raw, genere);
    const paras = clean.split(/\n+/).map(s => s.trim()).filter(Boolean);
    return paras.map(p => {
      let h = esc(p)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/«([^»]+)»/g, '<span class="dlg-q">«$1»</span>');
      return '<p>' + h + '</p>';
    }).join('');
  }

  function pickFreshScene(pool, key, vars, genere) {
    if (!Array.isArray(pool) || !pool.length) return '';
    ensureV1State();
    const used = state.usedScenes[key] || (state.usedScenes[key] = []);
    let cands = pool.filter((_, idx) => !used.includes(idx));
    if (!cands.length) {
      state.usedScenes[key] = [];
      cands = pool.slice();
    }
    const chosen = cands[Math.floor(Math.random() * cands.length)];
    const origIdx = pool.indexOf(chosen);
    if (origIdx >= 0) state.usedScenes[key].push(origIdx);
    let out = chosen;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        out = out.replace(new RegExp('\\{' + k + '\\}', 'g'), v);
      }
    }
    return resolveGen(out, genere);
  }

  function pushFeed(entry) {
    ensureV1State();
    state.storyFeed.push(entry);
    if (state.storyFeed.length > 48) state.storyFeed.shift();
    renderStoryFeed(true);
  }

  function badgeCls(lbl) {
    const s = String(lbl || '');
    if (/^\+|Vittoria|Sbloccata|Sbloccato|Riposo|Recuperato|Attiva|Permanente|LIVELLO/i.test(s) && !/Libido|Voglia|Stress/i.test(s)) return 'pos';
    if (/^-|Sconfitta|Perso|Bloccata|Chiuso/i.test(s) && !/Dom/i.test(s)) return 'neg';
    if (/Libido|Voglia|Culmine|Sera|Castità/i.test(s)) return 'lib';
    return '';
  }

  function renderStoryFeed(scrollBottom) {
    const el = $('story-feed');
    if (!el || !state) return;
    ensureV1State();
    el.innerHTML = state.storyFeed.map(e => {
      if (e.kind === 'divider') return '<div class="chron-divider">' + esc(e.text) + '</div>';
      if (e.kind === 'choice') return '<div class="chron-choice">▸ ' + esc(e.text) + '</div>';
      const kCls = e.kind === 'enemy' ? 'k-enemy' : e.kind === 'player' ? 'k-player' : e.kind === 'sera' ? 'k-sera' : e.kind === 'flashback' ? 'k-flashback' : 'k-story';
      const headHtml = e.title ? '<div class="chron-head"><span>' + esc(e.title) + '</span>' + (e.tag ? '<span class="pill-muted">' + esc(e.tag) + '</span>' : '') + '</div>' : '';
      const badgesHtml = (e.badges && e.badges.length)
        ? '<div class="chron-badges">' + e.badges.map(b => '<span class="cbadge ' + badgeCls(b) + '">' + esc(b) + '</span>').join('') + '</div>'
        : '';
      return '<article class="chron-card ' + kCls + '">' + headHtml + '<div class="chron-prose">' + fmtProse(e.text, e.genere) + '</div>' + badgesHtml + '</article>';
    }).join('');
    if (scrollBottom !== false) {
      requestAnimationFrame(() => {
        if (window.innerWidth <= 860) {
          const stg = $('hub-stage');
          if (stg && !(state.combat && mobCombatTab === 'arena')) {
            const cards = el.querySelectorAll('.chron-card, .chron-divider');
            const latest = cards.length ? cards[cards.length - 1] : null;
            if (latest && !state.combat) {
              const cardTop = latest.getBoundingClientRect().top - stg.getBoundingClientRect().top + stg.scrollTop;
              stg.scrollTop = Math.max(0, cardTop - 10);
            } else {
              stg.scrollTop = stg.scrollHeight;
            }
          }
        } else {
          el.scrollTop = el.scrollHeight;
        }
      });
    }
  }

  // ---------------- WORN ITEMS STRIP RIGHT UNDER STAT BARS ----------------
  function renderWornStrip() {
    const strip = $('worn-strip');
    if (!strip || !state) return;
    const eq = state.equip || {};
    const chips = [];

    const ICONS_BY_SLOT = {
      viso: '👁', bocca: '🤐', collo: '⚙', polsi: '⛓', caviglie: '⛓',
      seni: '🎀', castita: '🔒', giochi: '💉', posteriore: '🔌'
    };
    const WATCH_SLOTS = ['castita', 'posteriore', 'giochi', 'seni', 'bocca', 'viso', 'polsi', 'caviglie', 'collo'];

    const aSet = activeSetOn(state);
    if (aSet) {
      chips.push({ slot: 'torace', ico: '★', label: aSet.def.nome, cls: 'is-set' });
    }
    if (eq.castita && (state.chastityDays || 0) > 0) {
      chips.push({ slot: 'castita', ico: '🔒', label: 'Castità: ' + state.chastityDays + 'g', cls: 'is-bound' });
    }
    if (hasAnyDamagedWorn()) {
      chips.push({ slot: 'torace', ico: '⚠', label: 'Abiti Strappati', cls: 'is-bound' });
    }
    const freshPCount = Object.keys(state.piercings || {}).filter(pid => isPiercingFresh(state, pid)).length;
    if (freshPCount > 0) {
      chips.push({ slot: 'piercing', ico: '💎', label: freshPCount + ' Piercing Freschi', cls: 'is-bound' });
    }
    if (state.stats && state.stats.ene < 30) {
      chips.push({ slot: 'ene', ico: '💤', label: state.stats.ene < 10 ? 'Collasso!' : 'Esausto (' + state.stats.ene + '%)', cls: 'is-bound' });
    }
    if (state.escorting) {
      chips.push({ slot: 'escort', ico: '⛓', label: 'Al guinzaglio: ' + state.escorting.nome.split(',')[0], cls: 'escort-chip' });
    }
    if (isClothesLockedBySera()) {
      const lk = state.sera.clothesLock;
      chips.push({ slot: 'seal', ico: '✦', label: 'Sigillo Nudità (' + (lk.mode === 'challenge' ? lk.movesLeft + ' tappe' : 'a tempo') + ')', cls: 'is-bound' });
    }
    if (!eq.torace && !eq.gambe) {
      chips.push({ slot: 'torace', ico: '🔥', label: 'Nudo / Esposto', cls: 'is-exposed' });
    } else if (!eq.torace || !eq.gambe) {
      chips.push({ slot: 'torace', ico: '🔥', label: 'Seminudo', cls: 'is-exposed' });
    }

    for (const sl of WATCH_SLOTS) {
      const id = eq[sl];
      if (!id) continue;
      const it = CAT_MAP[id];
      if (!it) continue;
      const isBound = (sl === 'polsi' && areHandsBound()) || (sl === 'castita' && !!state.chastityKeyHolder) || sl === 'bocca' || sl === 'caviglie';
      const isToy = sl === 'posteriore' || sl === 'giochi' || sl === 'seni' || sl === 'castita';
      const shortName = it.nome.split('(')[0].trim();
      chips.push({
        slot: sl,
        ico: ICONS_BY_SLOT[sl] || '✦',
        label: shortName + (sl === 'castita' && state.chastityKeyHolder ? ' [Bloccata]' : ''),
        cls: isBound ? 'is-bound' : (isToy ? 'is-toy' : '')
      });
    }

    if (!chips.length) {
      strip.classList.add('hidden');
      strip.innerHTML = '';
      return;
    }
    strip.classList.remove('hidden');
    strip.innerHTML = chips.map(c =>
      '<button type="button" class="worn-chip ' + c.cls + '" data-worn-slot="' + c.slot + '" title="Tocca per gestire questo slot">' + c.ico + ' ' + esc(c.label) + '</button>'
    ).join('');
    strip.querySelectorAll('[data-worn-slot]').forEach(b => {
      b.onclick = () => {
        sfx('click');
        const sl = b.dataset.wornSlot;
        if (sl === 'ene') { openStatModal('ene'); return; }
        if ((sl === 'castita' && state.chastityKeyHolder) || (sl === 'polsi' && areHandsBound())) {
          openAskHelpModal(sl);
        } else {
          const def = SLOTS_DEF.find(s => s.key === sl);
          if (def) equipTab = def.tab;
          openEquipModal('pg', null);
        }
      };
    });
  }

  function setEvent(title, text, badges, isFlashback) {
    const isSera = /Sera|Fata/i.test(title || '');
    pushFeed({ kind: isFlashback ? 'flashback' : (isSera ? 'sera' : 'story'), title: title, text: text, badges: badges || [] });
    renderHub();
  }

  // ---------------- HUD & HUB RENDERING ----------------
  function renderHud() {
    if (!state) return;
    const s = state.stats;
    $('hud-name').textContent = state.nome;
    $('hud-cls').textContent = state.classe_nome + ' · Lv.' + s.lv;
    if ($('hud-lv-mob')) $('hud-lv-mob').textContent = 'Lv.' + s.lv;
    $('hud-time').textContent = formatClock() + ' · ' + weatherHudBadge();
    const h = STORY.hubs[state.hub];
    $('hud-place').textContent = adaptNpcText(h ? h.nome : state.hub);

    $('st-hp').textContent = s.hp + '/' + s.hp_max;
    $('bar-hp').style.width = clamp((s.hp / s.hp_max) * 100, 0, 100) + '%';
    $('st-mp').textContent = s.mp + '/' + s.mp_max;
    $('bar-mp').style.width = clamp((s.mp / s.mp_max) * 100, 0, 100) + '%';
    $('st-lib').textContent = s.libido + '/' + s.libido_max;
    $('bar-lib').style.width = clamp((s.libido / s.libido_max) * 100, 0, 100) + '%';
    const eneVal = typeof s.ene === 'number' ? s.ene : 100;
    if ($('st-ene')) $('st-ene').textContent = eneVal + '%';
    if ($('bar-ene')) {
      $('bar-ene').style.width = clamp(eneVal, 0, 100) + '%';
      $('bar-ene').className = 'b-ene ' + energyTier(eneVal).cls;
    }
    const ep = effStat('ep');
    $('st-ep').textContent = String(ep);
    $('bar-ep').style.width = clamp(ep * 4, 0, 100) + '%';
    $('st-ds').textContent = (s.dom_sub > 0 ? '+' : '') + s.dom_sub;
    $('bar-ds').style.width = clamp(50 + s.dom_sub, 0, 100) + '%';
    $('st-oro').textContent = String(s.oro);
    $('dock-prig-n').textContent = String(state.prigioniere.length);
    if ($('btn-skills-pill')) {
      const pa = (state.skills && state.skills.pa) || 0;
      $('btn-skills-pill').textContent = '⚡ PA ' + pa;
      $('btn-skills-pill').classList.toggle('has-pa', pa > 0);
    }
    if ($('btn-rep-pill')) $('btn-rep-pill').textContent = '⚔ ' + (state.rep ? state.rep.timore : 0) + ' · 🔥 ' + (state.rep ? state.rep.preda : 0);

    if (state.sera.sveglia) {
      const fd = getSeraFormDef();
      const szLbl = state.sera.forma === 'umana' ? fd.bigLabel : fd.smallLabel;
      $('sera-state').textContent = fd.ico + ' ' + szLbl + ' · ' + (state.sera.mood || 'Giocosa') + ' · Fiducia ' + state.sera.fiducia;
      $('sera-buff').textContent = (window.innerWidth <= 860 ? 'Scheda ▸' : 'Tocca per Scheda Demoniaca & Richiama ▸');
    } else {
      $('sera-state').textContent = 'Dormiente nel Marchio';
      $('sera-buff').textContent = 'Tocca il Marchio nella Stanza 3 per risvegliare Sera';
    }
    if ($('mhm-name')) $('mhm-name').textContent = state.nome;
    if ($('mhm-lv')) {
      const paM = (state.skills && state.skills.pa) || 0;
      $('mhm-lv').textContent = 'Lv.' + s.lv + (paM > 0 ? ' · ⚡' + paM : '');
    }
    if ($('mhm-time')) $('mhm-time').textContent = formatClock() + ' ' + (isNightTime() ? currentWeatherObj().ico : (currentWeatherObj().dayIco || currentWeatherObj().ico));
    if ($('mhm-hp')) $('mhm-hp').textContent = s.hp + '/' + s.hp_max;
    if ($('mhm-lib')) $('mhm-lib').textContent = s.libido + '%';
    if ($('mhm-ene')) $('mhm-ene').textContent = (typeof s.ene === 'number' ? s.ene : 100) + '%';
    if ($('mhm-oro')) $('mhm-oro').textContent = String(s.oro);
    renderWornStrip();
  }

  function hubDesc(h) {
    if (!h) return '';
    if (isNightTime() && h.descrizione_notte) return h.descrizione_notte;
    if (!isNightTime() && h.descrizione_giorno) return h.descrizione_giorno;
    return h.descrizione || '';
  }

  function checkCond(c) {
    if (!c) return true;
    if (c.vieta_flag && hasFlag(c.vieta_flag)) return false;
    if (c.richiede_flag && !hasFlag(c.richiede_flag)) return false;
    if (c.richiede_flag_any && !c.richiede_flag_any.some(f => hasFlag(f))) return false;
    if (c.solo_notte && !isNightTime()) return false;
    if (c.solo_giorno && isNightTime()) return false;
    return true;
  }


  // ---------------- V1.2 BOOK-LENGTH NARRATIVE NODE & MULTI-STEP ROUTE ENGINE ----------------
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  function pickGenderText(obj, baseKey) {
    if (!obj) return '';
    const g = state ? state.genere : 'uomo';
    const gKey = g === 'donna' ? baseKey + '_donna' : baseKey + '_uomo';
    const raw = obj[gKey] != null ? obj[gKey] : (obj[baseKey] || '');
    return resolveGen(raw, g);
  }

  function checkNodeCond(c) {
    if (!c) return true;
    if (c.vieta_flag && hasFlag(c.vieta_flag)) return false;
    if (c.richiede_flag && !hasFlag(c.richiede_flag)) return false;
    if (typeof c.richiede_oro === 'number' && state.stats.oro < c.richiede_oro) return false;
    return true;
  }

  function enterStoryNode(nodeId) {
    const nd = NODES[nodeId];
    if (!nd) {
      state.activeNode = null;
      renderHub();
      return;
    }
    state.activeNode = nodeId;
    advanceMinutes(10);
    spendEnergy(4, false);
    pushFeed({ kind: 'divider', text: (nd.luogo || 'Kharven') + ' · ' + (nd.tratto || 'Scena') });
    pushFeed({
      kind: /CATTURAT/i.test(nd.tratto || '') ? 'enemy' : (/TRIONFO|Flashback/i.test(nd.tratto || '') ? 'flashback' : 'story'),
      title: nd.tratto || nd.luogo,
      tag: nd.luogo,
      text: pickGenderText(nd, 'testo')
    });
    autoSave();
    renderHub();
  }

  function renderActiveNode() {
    const nd = NODES[state.activeNode];
    if (!nd) { state.activeNode = null; renderHub(); return; }
    $('loc-hero').style.backgroundImage = "url('" + (nd.bg || 'assets/intro_bg.jpg') + "')";
    $('loc-zone').textContent = nd.luogo || 'KHARVEN';
    $('loc-title').textContent = nd.tratto || nd.luogo;
    $('loc-sub').textContent = 'Capitolo I · Percorso Narrativo';
    $('node-choices-lbl').textContent = nd.tratto || 'Scegli come agire';
    $('node-step-badge').textContent = 'Storia';
    if ($('mobile-action-lbl')) $('mobile-action-lbl').textContent = 'Scelte · ' + (nd.tratto || 'Storia');

    const grid = $('node-choices-grid');
    grid.innerHTML = '';
    let visible = (nd.scelte || []).filter(ch => checkNodeCond(ch.condizioni));
    // Inject Sub-Coherent Post-Victory choices on victory nodes when won as SUB (or by Pleasure)!
    if (state.lastCombatWonAsSub && /_vittoria$/.test(state.activeNode || '') && visible.length) {
      const refEff = clone((visible[visible.length - 1] && visible[visible.length - 1].effetti) || {});
      delete refEff.cattura; delete refEff.escort_return;
      const subRetHub = visible[visible.length - 1].return_hub || null;
      const subNextNode = visible[visible.length - 1].next_node || null;
      const subChoice1 = {
        id: 'sub_win_slip',
        titolo: '🔥 [Finale SUB] Sfrutta il loro crollo post-orgasmo: ruba bottino & prove e fila via!',
        sub: 'Nessuna posa da padrone: li lasci tremanti e svuotati mentre incassi tutte le ricompense della vittoria',
        esito: 'Mentre i tuoi avversari giacciono stesi, fradici di sudore e completamente svuotati dall\'orgasmo che hai appena strappato loro, ti pulisci lentamente le labbra con un sorriso silenzioso. Raccogli indisturbat{o/a} monete, prove e tutto ciò che ti serve prima che riescano perfino a rimettersi in piedi!',
        effetti: Object.assign({}, refEff, { dom_sub: -3 }),
        return_hub: subRetHub,
        next_node: subNextNode
      };
      const subChoice2 = {
        id: 'sub_win_milk',
        titolo: '💦 [Finale SUB] Resta in ginocchio a svuotarli un\'altra volta per strappare +30 Oro extra!',
        sub: '+30 Oro extra · -5 Dom · Allena Servizio/Edging · Incassa tutte le ricompense',
        esito: 'Invece di scappare subito, resti tra le loro gambe approfittando della loro mente annebbiata dal piacere: li mungi con bocca e mani finché non esplodono una seconda volta lanciandoti altre **30 monete d\'oro** pur di tenerti ancora un minuto, prima di crollare svenuti sul posto!',
        effetti: Object.assign({}, refEff, { oro: (refEff.oro || 0) + 30, dom_sub: -5, libido: 20, preda: 4, sub_train_bonus: true }),
        return_hub: subRetHub,
        next_node: subNextNode
      };
      visible = [subChoice1, subChoice2].concat(visible);
    }
    visible.forEach((ch, idx) => {
      const needsTool = ch.condizioni && ch.condizioni.richiede_cattura_tool;
      const toolAvail = needsTool ? getAvailableCaptureTool() : true;
      const locked = needsTool && !toolAvail;
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSpicy = /domina|cattura|anale|bocca|subisci|perquisizione|catturato|lega/i.test(ch.id + ' ' + ch.titolo);
      btn.className = 'node-choice-card' + (isSpicy ? ' is-spicy' : '') + (locked ? ' is-locked' : '');
      btn.disabled = !!locked;
      const subTxt = locked
        ? '🔒 Serve una Corda da Cattura / Collare / Manette in Borsa! (Comprala alla Bottega)'
        : (needsTool && toolAvail ? '⛓ Userà: ' + toolAvail.nome + ' · ' + resolveGen(ch.sub || '') : resolveGen(ch.sub || ''));
      btn.innerHTML =
        '<span class="nc-letter">' + (LETTERS[idx] || (idx + 1)) + '</span>' +
        '<span class="nc-body">' +
          '<span class="nc-title">' + esc(resolveGen(ch.titolo)) + '</span>' +
          (subTxt ? '<span class="nc-sub">' + esc(subTxt) + '</span>' : '') +
        '</span>';
      btn.onclick = () => { if (!locked) { sfx('click'); handleNodeChoice(ch); } };
      grid.appendChild(btn);
    });
    renderStoryFeed(true);
  }

  function handleNodeChoice(ch) {
    pushFeed({ kind: 'choice', text: resolveGen(ch.titolo) });
    const eff = ch.effetti || {};
    const badges = [];
    if (eff.oro) { state.stats.oro = Math.max(0, state.stats.oro + eff.oro); badges.push((eff.oro > 0 ? '+' : '') + eff.oro + ' Oro'); }
    if (eff.xp) awardXp(eff.xp, badges);
    if (eff.hp) { state.stats.hp = clamp(state.stats.hp + eff.hp, 1, state.stats.hp_max); badges.push((eff.hp > 0 ? '+' : '') + eff.hp + ' HP'); }
    if (eff.hp_pct) { state.stats.hp = Math.max(20, Math.round(state.stats.hp_max * (eff.hp_pct / 100))); badges.push('HP ' + eff.hp_pct + '%'); }
    if (eff.libido) { state.stats.libido = clamp(state.stats.libido + eff.libido, 0, state.stats.libido_max); badges.push(eff.libido < 0 ? 'Voglia Azzerata' : '+' + eff.libido + ' Voglia'); }
    if (eff.dom_sub) { state.stats.dom_sub = clamp(state.stats.dom_sub + eff.dom_sub, -50, 50); badges.push((eff.dom_sub > 0 ? '+' : '') + eff.dom_sub + ' Dom/Sub'); }
    if (eff.ep_perm) { state.stats.ep += eff.ep_perm; badges.push('+' + eff.ep_perm + ' EP Permanente'); }
    if (eff.item) { addBag(eff.item, 1); badges.push('+1 ' + (CAT_MAP[eff.item] ? CAT_MAP[eff.item].nome : eff.item)); }
    if (eff.mossa && !state.mosse.includes(eff.mossa)) { state.mosse.push(eff.mossa); badges.push('Mossa: ' + (STORY.mosse_sbloccabili[eff.mossa] ? STORY.mosse_sbloccabili[eff.mossa].nome : eff.mossa)); }
    if (eff.reliquia) { unlockColl('reliquie', eff.reliquia); badges.push('Reliquia Sbloccata!'); }
    if (eff.trofeo) { unlockColl('trofei', eff.trofeo); badges.push('Trofeo Sbloccato!'); }
    if (eff.galleria) { unlockColl('galleria', eff.galleria); badges.push('Galleria Sbloccata!'); }
    if (eff.flag) {
      if (Array.isArray(eff.flag)) eff.flag.forEach(addFlag);
      else addFlag(eff.flag);
    }
    if (eff.hard_escape) {
      handleHardEscape(eff.hard_escape);
      return;
    }
    if (eff.timore) { addRep(eff.timore, 0); badges.push('+' + eff.timore + ' Timore'); }
    if (eff.preda) { addRep(0, eff.preda); badges.push('+' + eff.preda + ' Preda'); }
    if (eff.sub_train_bonus) { awardPgSubTrain('servizio', 35, badges); awardPgSubTrain('edging', 25, badges); }
    if (eff.cattura && !state.prigioniere.some(p => p.id === eff.cattura.id)) {
      const p = clone(eff.cattura);
      p.equip = emptyEquip();
      p.mansione = 'covo';
      const usedTool = consumeCaptureToolForPrisoner(p);
      if (usedTool) badges.push('Applicato: ' + usedTool.nome);
      if (eff.escort_return) {
        state.escorting = p;
        badges.push('Al guinzaglio: ' + p.nome.split(',')[0] + ' (Portala in Piazza!)');
      } else {
        state.prigioniere.push(p);
        badges.push('Catturat' + (p.genere === 'uomo' ? 'o' : 'a') + ': ' + p.nome.split(',')[0]);
      }
      addLog('Catturat' + (p.genere === 'uomo' ? 'o' : 'a') + ': ' + p.nome + '!');
    }
    if (eff.force_equip && CAT_MAP[eff.force_equip]) {
      const it = CAT_MAP[eff.force_equip];
      if (state.equip[it.slot]) addBag(state.equip[it.slot], 1);
      state.equip[it.slot] = it.id;
      badges.push('Chiuso addosso: ' + it.nome);
    }
    if (eff.force_castita_enemy) {
      const cid = state.genere === 'donna' ? 'cintura_castita' : 'gabbia_castita';
      if (state.equip.castita) addBag(state.equip.castita, 1);
      state.equip.castita = cid;
      state.chastityKeyHolder = 'enemy:' + eff.force_castita_enemy;
      badges.push('Chiuso in ' + CAT_MAP[cid].nome + ' (Chiave al Nemico!)');
    }

    const esitoTxt = pickGenderText(ch, 'esito');
    if (esitoTxt) {
      pushFeed({ kind: 'player', title: 'Esito', text: esitoTxt, badges });
      addLog(resolveGen(ch.titolo));
    }

    if (eff.avvia_scontro) {
      state.activeNode = null;
      startCombat(eff.avvia_scontro, eff.bonus_scontro || null);
      return;
    }
    if (ch.next_node && NODES[ch.next_node]) {
      if (eff.bounty_road_roll && BOUNTIES && BOUNTIES.road_events && BOUNTIES.road_events.length && Math.random() < 0.72) {
        state.pendingNextNode = ch.next_node;
        const pickEv = BOUNTIES.road_events[Math.floor(Math.random() * BOUNTIES.road_events.length)];
        startRandomEncounter(pickEv);
        return;
      }
      enterStoryNode(ch.next_node);
      return;
    }
    if (eff.escort_return && state.escorting) {
      startReturnJourney({ mode: 'escort', from: eff.escort_return.from, steps: eff.escort_return.steps || 2, dest: eff.escort_return.dest || 'piazza_canali' });
      return;
    }
    if (eff.walk_return) {
      startReturnJourney({ mode: 'bounty_return', from: eff.walk_return.from, steps: eff.walk_return.steps || 2, dest: eff.walk_return.dest || 'piazza_canali' });
      return;
    }
    if (ch.return_hub) {
      state.activeNode = null;
      travelTo(ch.return_hub);
      return;
    }
    state.activeNode = null;
    autoSave();
    renderHub();
  }

  function renderHub() {
    renderHud();
    const h = STORY.hubs[state.hub];
    if (h) {
      $('loc-hero').style.backgroundImage = "url('" + (h.bg || 'assets/intro_bg.jpg') + "')";
      $('loc-zone').textContent = h.zona;
      $('loc-title').textContent = (h.id === 'covo_sotterraneo' ? currentCovoTier().nome : h.nome);
      $('loc-sub').textContent = h.sottotitolo;
    }

    // Seed initial room prose if feed is empty (fresh start!)
    if (!state.storyFeed.length && h) {
      pushFeed({ kind: 'divider', text: h.nome + ' · ' + formatClock() });
      pushFeed({ kind: 'story', title: h.nome, tag: h.zona, text: hubDesc(h) });
    } else {
      renderStoryFeed(false);
    }

    const shell = $('screen-game');
    const ctabs = $('mob-combat-tabs');
    const mEnemyStrip = $('mob-enemy-strip');
    if (state.combat) {
      if (shell) { shell.classList.add('in-combat'); shell.setAttribute('data-mob-ctab', mobCombatTab); }
      if (ctabs) ctabs.classList.add('hidden');
      if (mEnemyStrip) mEnemyStrip.classList.remove('hidden');
      $('panel-hub').classList.add('hidden');
      $('panel-node').classList.add('hidden');
      $('panel-combat').classList.remove('hidden');
      renderCombat();
      return;
    }
    if (shell) shell.classList.remove('in-combat');
    if (ctabs) ctabs.classList.add('hidden');
    if (mEnemyStrip) mEnemyStrip.classList.add('hidden');
    if (state.activePrelude) {
      $('panel-hub').classList.add('hidden');
      $('panel-combat').classList.add('hidden');
      $('panel-node').classList.remove('hidden');
      renderActivePreludePanel();
      return;
    }
    if (state.activeEncounter) {
      $('panel-hub').classList.add('hidden');
      $('panel-combat').classList.add('hidden');
      $('panel-node').classList.remove('hidden');
      renderActiveEncounterPanel();
      return;
    }
    if (state.returnJourney) {
      $('panel-hub').classList.add('hidden');
      $('panel-combat').classList.add('hidden');
      $('panel-node').classList.remove('hidden');
      renderReturnJourneyPanel();
      return;
    }
    if (state.activeNode && NODES[state.activeNode]) {
      $('panel-hub').classList.add('hidden');
      $('panel-combat').classList.add('hidden');
      $('panel-node').classList.remove('hidden');
      renderActiveNode();
      return;
    }
    $('panel-combat').classList.add('hidden');
    $('panel-node').classList.add('hidden');
    $('panel-hub').classList.remove('hidden');
    if (maybeTriggerSeraSubSlipWarning()) return;
    if ($('mobile-action-lbl')) $('mobile-action-lbl').textContent = 'Hub · ' + (h ? h.nome : 'Azioni');

    if (!h) return;
    function getPointCooldownInfo(pt) {
      const a = pt.azione || '';
      if (a === 'apri_club_vizio') {
        if (!isNightTime()) return { cd: true, lbl: '⏳ Sera 18:00' };
        const el = (state.totalMin || 0) - (state.lastClubMin || -9999);
        if (el < 60) return { cd: true, lbl: '⏳ ' + (60 - el) + ' min' };
      }
      if (a === 'apri_caccia_notte') {
        if (!isNightTime()) return { cd: true, lbl: '⏳ Sera 18:00' };
        const el = (state.totalMin || 0) - (state.lastNightHuntMin || -9999);
        if (el < 60) return { cd: true, lbl: '⏳ ' + (60 - el) + ' min' };
      }
      if (a === 'apri_fossa_lotte' || a === 'apri_bisca' || a === 'apri_mercato_schiavi' || a === 'shop_clandestino' || a === 'apri_fabbro') {
        if (!isNightTime()) return { cd: true, lbl: '⏳ Solo Notte' };
      }
      if (a === 'shop_bottega' || a === 'apri_fiera_giorno' || a === 'apri_corsa_pony') {
        if (isNightTime()) return { cd: true, lbl: '⏳ Solo Giorno' };
      }
      if (a === 'caffe_ottavia') {
        const td = currentDayNumber();
        const cnt = (state.coffeeState && state.coffeeState.day === td) ? state.coffeeState.count : 0;
        if (cnt >= 3) return { cd: true, lbl: '⏳ 0/3 oggi' };
        return { cd: false, lbl: (3 - cnt) + '/3 oggi' };
      }
      if (a === 'apri_incarichi') {
        const td = currentDayNumber();
        const dc = state.dailyContractsState;
        if (dc && dc.day === td && (dc.done || []).length >= 3 && dc.bonusClaimed) return { cd: true, lbl: '⏳ Domani' };
      }
      if (a === 'apri_asta') {
        if (!isAuctionOpenToday()) return { cd: true, lbl: '⏳ Fra ' + (4 - (currentDayNumber() % 4)) + 'g' };
      }
      if (a === 'apri_bagno_turco') {
        const el = (state.totalMin || 0) - (state.lastBathMin || -9999);
        if (el < 120) return { cd: true, lbl: '⏳ ' + (120 - el) + ' min' };
      }
      if (a === 'apri_sissy_walk') {
        const el = (state.totalMin || 0) - (state.lastSissyWalkMin || -9999);
        if (el < 90) return { cd: true, lbl: '⏳ ' + (90 - el) + ' min' };
      }
      if (a === 'buy_prop_tenuta_ossidiana' && !isNightTime()) return { cd: true, lbl: '⏳ Solo Notte' };
      return { cd: false, lbl: null };
    }

    const ONE_SHOT_DONE_HIDE = (p) => {
      if (p.una_volta && state.donePoints.includes(p.id)) return true;
      if (p.scontro_id && STORY.scontri[p.scontro_id] && hasFlag(p.scontro_id + '_vinto')) return true;
      if (p.azione === 'relazione_vespera' && (state.vesperaStage || 0) >= 3) return true;
      if (p.azione === 'relazione_ottavia' && state.ottavia && (state.ottavia.relStage || 0) >= 3) return true;
      if (p.reqRoom && !hasRoomUnlocked(p.reqRoom)) return true;
      if (p.azione === 'buy_prop_magazzino_darsena' && currentPropertyRank() >= 1) return true;
      if (p.azione === 'buy_prop_casa_pietra' && currentPropertyRank() >= 2) return true;
      if (p.azione === 'buy_prop_tenuta_ossidiana' && currentPropertyRank() >= 4) return true;
      if (p.azione === 'apri_dungeons' && DUNGEONS_WORLD && DUNGEONS_WORLD.dungeons && state.clearedDungeons && state.clearedDungeons.length >= DUNGEONS_WORLD.dungeons.length) return true;
      if (p.azione === 'apri_sissy_walk' && state.genere === 'uomo' && !state.allowFemboy) return true;
      return false;
    };
    const visiblePts = (h.punti || []).filter(p => checkCond(p.condizioni) && !ONE_SHOT_DONE_HIDE(p));
    $('points-count').textContent = visiblePts.length + ' disponibili';
    const grid = $('points-grid');
    grid.innerHTML = '';

    const ICONS = { esamina: '🔍', png: '💬', missione: '📜', scontro: '⚔', negozio: '⚖', uscita: '🚪', evento: '🔥' };
    for (const pt of visiblePts) {
      const cdInfo = getPointCooldownInfo(pt);
      const btn = document.createElement('button');
      btn.type = 'button';
      // 4-state rule: available/repeatable -> lit, one-shot done -> hidden (filtered above), cooldown -> darkened with timer!
      btn.className = 'point-card t-' + (pt.tipo || 'esamina') + (cdInfo.cd ? ' is-cooldown' : '');
      const tagTxt = cdInfo.lbl || (pt.tipo || 'Azione');
      btn.innerHTML =
        '<div class="pt-ico">' + (ICONS[pt.tipo] || '✦') + '</div>' +
        '<div class="pt-body">' +
          '<div class="pt-title"><span>' + esc(adaptNpcText(pt.titolo)) + '</span><span class="pt-tag' + (cdInfo.cd ? ' is-cd' : '') + '">' + esc(tagTxt) + '</span></div>' +
          '<div class="pt-sub">' + esc(adaptNpcText(pt.sottotitolo || '')) + '</div>' +
        '</div>';
      btn.onclick = () => { sfx('click'); handlePoint(pt); };
      grid.appendChild(btn);
    }
  }

  function travelTo(hubId, skipRandom) {
    if (!STORY.hubs[hubId]) return;
    ensureV92State();
    const prevHub = state.hub;
    const OUTDOOR_HUBS = ['piazza_canali', 'magazzino_sale', 'bagni_cenere', 'ponte_chiuse', 'darsena_mastini'];
    const INDOOR_HUBS = ['stanza_ottavia', 'taverna_ottavia', 'covo_sotterraneo', 'ambulatorio_cerusica'];
    const isOutdoorArrival = OUTDOOR_HUBS.includes(hubId);
    const isIndoorMove = INDOOR_HUBS.includes(hubId) && INDOOR_HUBS.includes(prevHub);
    if (isOutdoorArrival) state.hasSteppedOutside = true;
    state.hub = hubId;
    if (!state.discoveredHubs.includes(hubId)) state.discoveredHubs.push(hubId);
    advanceMinutes(15);
    if (hubId !== 'covo_sotterraneo' && hubId !== 'stanza_ottavia') {
      const wEne = isOutdoorArrival ? Math.round((currentWeatherObj().eneExtra || 0) * weatherMitigationMult()) : 0;
      if (spendEnergy(2 + wEne, true)) return;
    }
    if (state.sera.sveglia) state.sera.forma = 'piccola';
    const dest = STORY.hubs[hubId];
    if (dest) {
      const cleared = (dest.id === 'magazzino_sale' && hasFlag('magazzino_ripulito'))
        || (dest.id === 'bagni_cenere' && hasFlag('bagni_ripuliti'))
        || (dest.id === 'ponte_chiuse' && hasFlag('ponte_liberato'))
        || (dest.id === 'darsena_mastini' && hasFlag('capitolo_1_completato'));
      pushFeed({ kind: 'divider', text: dest.nome + ' · ' + formatClock() + ' (' + currentPhaseName() + ')' });
      pushFeed({ kind: 'story', title: dest.nome, tag: dest.zona, text: (cleared && dest.descrizione_ritorno) ? dest.descrizione_ritorno : dest.descrizione });
    }
    autoSave();
    renderHub();
    // Global live reactions to Gag, Complete BDSM Sets, Visible Tail/Castita & Nudity in Public Hubs!
    if (hubId === 'covo_sotterraneo' && !skipRandom) {
      if (maybeTriggerSubDrama()) return;
    }
    if (hubId === 'piazza_canali' && !skipRandom) {
      if (currentWeatherObj().id === 'pioggia' && state.equip && state.equip.torace && Math.random() < 0.35) {
        addRep(0, 2);
        pushFeed({ kind: 'sera', title: '🌧 Pioggia Battente sugli Abiti', text: 'La pioggia fitta ti incolla gli abiti addosso rendendoli quasi trasparenti sotto le lanterne della Piazza (+2 Fama da Preda!).' });
      }
      if (maybeTriggerBridgeCheckpoint()) return;
    }
    if (hubId === 'piazza_canali' || hubId === 'taverna_ottavia' || hubId === 'ambulatorio_cerusica') {
      const aSet = activeSetOn(state);
      const visToy = hasVisibleTailOrToy();
      if (state.equip.bocca) {
        addRep(0, 3);
        pushFeed({ kind: 'sera', title: 'Imbavagliat' + (state.genere === 'donna' ? 'a' : 'o') + ' in Pubblico', text: 'Entri tenendo **' + (CAT_MAP[state.equip.bocca] ? CAT_MAP[state.equip.bocca].nome : 'il bavaglio') + '** stretto tra i denti: i passanti e i mercanti si scambiano risate sporche vedendoti ridott' + (state.genere === 'donna' ? 'a' : 'o') + ' al silenzio e costrett' + (state.genere === 'donna' ? 'a' : 'o') + ' a farti capire a gesti e mugolii.', badges: ['Imbavagliato', '+3 Fama da Preda'] });
      } else if (hasAnyDamagedWorn() && Math.random() < 0.55) {
        addRep(0, 2);
        pushFeed({ kind: 'sera', title: 'Sguardi sugli Abiti Strappati', text: 'Cammini tra la gente con gli **abiti lacerati** che lasciano intravedere pelle calda ad ogni passo: fischi, occhiate sporche e risate basse si rincorrono fino al canale. *(Riparali dal Sarto o al Tavolo da Cucito del Covo!)*', badges: ['⚠ Abiti Strappati', '+2 Fama da Preda'] });
      } else if (aSet && Math.random() < 0.65) {
        if (aSet.def.kind === 'dom') {
          addRep(2, 0);
          pushFeed({ kind: 'player', title: 'Presenza da Padrone (' + aSet.def.nome + ')', text: 'Il tuo **' + aSet.def.nome + '** cattura subito ogni sguardo lungo il passaggio: gli sgherri abbassano gli occhi e un paio di mercanti si fanno da parte con rispetto evidente.', badges: ['+2 Timore', aSet.def.nome] });
        } else {
          addRep(0, 2);
          pushFeed({ kind: 'sera', title: 'Sguardi sul tuo ' + aSet.def.nome, text: 'Appena compari con addosso **' + aSet.def.nome + '**, i fischi e i commenti spudorati si rincorrono tra i tavoli e le bancarelle: qualcuno ti lancia già occhiate cariche di proposte.', badges: ['+2 Fama da Preda', aSet.def.nome] });
        }
      } else if (visToy && !isPlayerNakedOrHalf() && Math.random() < 0.55) {
        addRep(0, 2);
        pushFeed({ kind: 'sera', title: 'Dettaglio Visibile — ' + visToy.nome, text: 'Il tuo **' + visToy.nome + '** ben visibile non sfugge a chi ti incrocia: due passanti ridacchiano indicandolo apertamente con commenti osceni.', badges: ['+2 Fama da Preda'] });
      }
    }

    // Progress Sera Clothes Lock challenge & live Nudity Reactions in Public Hubs!
    if (isPlayerNakedOrHalf() && (hubId === 'piazza_canali' || hubId === 'taverna_ottavia' || hubId === 'ambulatorio_cerusica')) {
      addRep(0, 3);
      if (state.sera && state.sera.clothesLock && state.sera.clothesLock.mode === 'challenge') {
        state.sera.clothesLock.movesLeft = Math.max(0, (state.sera.clothesLock.movesLeft || 1) - 1);
        isClothesLockedBySera();
      }
      const nudeLines = {
        piazza_canali: 'Appena metti piede in **Piazza dei Canali** mezzo nud' + (state.genere === 'donna' ? 'a' : 'o') + ', metà delle bancarelle si blocca a fissarti tra fischi, risate e occhiate affamate dei mercanti (+3 Fama da Preda).',
        taverna_ottavia: 'Le risate della **Lanterna Spenta** esplodono appena entri senza vestiti! Ottavia ti squadra da dietro il bancone battendo il panno: «Un\'altra notte difficile o ti piace proprio farti guardare?» (+3 Fama da Preda).',
        ambulatorio_cerusica: 'Dottoressa Vespera alza appena gli occhiali d\'ottone vedendoti arrivare già spogliat' + (state.genere === 'donna' ? 'a' : 'o') + ': «Molto pratico. Risparmiamo tempo sulle staffe.» (+3 Fama da Preda).'
      };
      if (nudeLines[hubId]) pushFeed({ kind: 'sera', title: 'Reazione alla tua Nudità', text: nudeLines[hubId], badges: ['+3 Fama da Preda'] });
    }

    // Random Encounters on Travel: ONLY on real outdoor routes (NEVER Stanza 3 <-> Taverna <-> Covo!)
    if (!skipRandom && !isIndoorMove && hubId !== 'stanza_ottavia' && !state.activeEncounter && !state.activePrelude && !state.returnJourney) {
      if (state.sera.sveglia && !(prevHub === 'stanza_ottavia' && hubId === 'taverna_ottavia') && maybeTriggerSeraRandom('travel')) return;
      if (isOutdoorArrival && state.hasSteppedOutside && ENCOUNTERS && ENCOUNTERS.general_travel && Math.random() < 0.24) {
        let pool = ENCOUNTERS.general_travel;
        if ((state.rep.preda || 0) >= 25 && Math.random() < 0.45) {
          const b = pool.find(x => x.id === 'gt_bullo_preda');
          if (b) { startRandomEncounter(b); return; }
        } else if ((state.rep.timore || 0) >= 25 && Math.random() < 0.45) {
          const t = pool.find(x => x.id === 'gt_tributo_timore');
          if (t) { startRandomEncounter(t); return; }
        }
        startRandomEncounter(pool[Math.floor(Math.random() * pool.length)]);
      }
    }
  }

  function pickRandomConjuredItem() {
    const valid = CATALOG.filter(it => {
      if (it.slot === 'consumabile' || it.slot === 'attrezzo' || it.slot === 'borsa' || it.slot === 'borsa_pony') return false;
      if (state.genere === 'uomo' && it.id === 'speculum_vaginale') return false;
      return true;
    });
    return valid[Math.floor(Math.random() * valid.length)] || CAT_MAP['plug_piccolo'];
  }

  function maybeTriggerSeraRandom(triggerSrc) {
    ensureV1State();
    if (!state.sera.sveglia || state.combat) return false;
    if (state.sera.pendingRevenge && Math.random() < 0.65) {
      const revId = state.sera.pendingRevenge;
      state.sera.pendingRevenge = null;
      startSeraDominanceStruggle(CAT_MAP[revId] || pickRandomConjuredItem(), true);
      return true;
    }
    maybeSeraAutonomousShift(false);
    state.sera.lastEventTurn = (state.sera.lastEventTurn || 0) + 1;
    if (state.sera.lastEventTurn < 2) return false;
    const chance = triggerSrc === 'rest' ? 0.30 : 0.22;
    if (Math.random() > chance) return false;

    state.sera.lastEventTurn = 0;
    const domPenalty = Math.max(0, Math.round(((state.sera.dominio || 25) - 50) * 0.4));
    const subBias = state.stats.dom_sub < -8 ? 22 : (state.stats.dom_sub > 15 ? -15 : 0);
    const privateHubs = ['covo_sotterraneo', 'stanza_ottavia', 'ambulatorio_cerusica'];
    const isPrivatePlace = privateHubs.includes(state.hub) || triggerSrc === 'rest';
    const roll = Math.random() * 100;
    if (roll < clamp(44 + subBias - domPenalty, 16, 75)) {
      startSeraDominanceStruggle(null, false);
    } else if (isPrivatePlace || roll < 74) {
      openSeraSubTeaseEvent();
    } else {
      openSeraPublicMischiefEvent();
    }
    return true;
  }

  function openSeraRebellionEvent() {
    startSeraDominanceStruggle(null, false);
  }

  let seraStruggle = null;
  function startSeraDominanceStruggle(forcedToy, isRevenge) {
    setMusic('intimate');
    sfx('magic');
    state.sera.forma = 'umana';
    const bagSteal = state.bag.filter(b => b.qty > 0 && CAT_MAP[b.id] && (CAT_MAP[b.id].tab === 'accessori' || CAT_MAP[b.id].tab === 'giochi'));
    let toy = forcedToy;
    let stolenFromBag = false;
    if (!toy && bagSteal.length && Math.random() < 0.50) {
      toy = CAT_MAP[bagSteal[Math.floor(Math.random() * bagSteal.length)].id];
      stolenFromBag = true;
    }
    if (!toy) toy = pickRandomConjuredItem();

    const seraRestr = state.sera.restraints || {};
    const seraBoundBonus = (seraRestr.polsi ? 8 : 0) + (seraRestr.collo ? 5 : 0) + (seraRestr.posteriore ? 5 : 0);
    const startBal = clamp(45 + seraBoundBonus + Math.round(((state.sera.dominio || 25) - 30) * 0.25) + Math.round(state.stats.dom_sub * 0.2) - Math.round(state.stats.libido * 0.15), 24, 65);
    const seraGagged = !!seraRestr.bocca;
    const introLine = isRevenge
      ? '✦ **IMBOSCATA DI VENDETTA DI SERA!** Un lampo cremisi ti taglia la strada e **Sera** ti piomba addosso in piena **forma umana**, facendo tintinnare proprio **' + toy.nome + '** da cui si è appena liberata: ' + (seraGagged ? '«Mmmph! Ngggh!» ringhia furiosa dietro il bavaglio!' : '«Pensavi di lasciarmi legata per sempre? Adesso questo lo chiudo addosso a TE — vediamo se hai davvero la forza di tenermi sotto!»')
      : '✦ **RIVOLTA DI SERA!** In un lampo di scintille viola **Sera** abbandona la tua spalla e atterra davanti a te in **forma umana**, facendo brillare **' + toy.nome + '**' + (stolenFromBag ? ' (appena sfilato dalla tua stessa Borsa!)' : ' (evocato dal nulla)') + ': ' + (seraGagged ? 'gli occhi d\'ambra fiammeggianti sopra il bavaglio parlano chiaro — stasera vuole ribaltarti!' : '«Basta fare il padrone: stasera voglio vedere se riesci a importi davvero su di me o se finisci legato sotto le mie ali!»');

    // Note worn items on PG or Sera right at start!
    const extraNotes = [];
    const sr = (SCENES && SCENES.sera_struggle) ? SCENES.sera_struggle : {};
    if (sr.player_worn_react) {
      if (isPlayerNakedOrHalf()) extraNotes.push(resolveGen(sr.player_worn_react.naked));
      else if (state.equip.castita) extraNotes.push(sr.player_worn_react.castita);
      else if (state.equip.posteriore) extraNotes.push(sr.player_worn_react.plug);
      if (areHandsBound()) extraNotes.push(sr.player_worn_react.bound);
    }
    if (sr.sera_worn_react) {
      if (seraRestr.polsi) extraNotes.push(sr.sera_worn_react.polsi);
      else if (seraRestr.posteriore) extraNotes.push(sr.sera_worn_react.posteriore);
      else if (seraRestr.bocca) extraNotes.push(sr.sera_worn_react.bocca);
      else if (seraRestr.collo) extraNotes.push(sr.sera_worn_react.collo);
    }

    seraStruggle = {
      step: 1, maxSteps: 10,
      balance: startBal,
      fiato: 88,
      pos: isRevenge ? 'al_muro' : 'in_piedi',
      usedCounters: [],
      toy, stolenFromBag, isRevenge,
      log: [introLine + (extraNotes.length ? '\n\n' + extraNotes.join(' ') : '')]
    };
    renderSeraStruggle();
  }

  function seraStrugglePosActions(pos, toyName) {
    const tShort = toyName.split('(')[0].trim();
    const map = {
      in_piedi: [
        { id: 'grab_wings', cls: 'btn-crimson', lbl: 'Scatta dentro e afferra la base delle sue ali (Test ATK · -15 Fiato)', stat: 'atk', dc: 12, fiato: -15, winD: 24, loseD: -12, winPos: 'ribaltata_sera', losePos: 'al_muro',
          okTxt: 'Anticipi il suo passo, le afferri entrambi i polsi e stringi la base sensibilissima delle sue ali scure: **Sera** caccia un gemito acuto e la scaraventi sotto di te!',
          failTxt: 'Sera schiva in un lampo viola e sfrutta il tuo slancio per sbatterti con le spalle contro il muro di pietra!' },
        { id: 'throne_cmd', cls: 'btn-sm ok', lbl: 'Imponi la Voce del Trono sul Collare (Test MAG/DOM · -10 Fiato)', stat: 'magdom', dc: 12, fiato: -10, winD: 22, loseD: -10, winPos: 'in_piedi', losePos: 'fili_ombra',
          okTxt: 'Il Collare Spezzato risuona alla tua voce glaciale da Signore di Kharven: **Sera** indietreggia di due passi col respiro corto, piegata dal tuo comando!',
          failTxt: 'Sera ride schioccando le dita: fili scarlatti d\'ombra scattano dal nulla serrandoti subito entrambi i polsi!' },
        { id: 'steal_toy', cls: 'btn-sm pink', lbl: 'Strappale ' + tShort + ' di mano (Test SPD · Rischioso +/-26%)', stat: 'spd', dc: 13, fiato: -14, winD: 28, loseD: -18, winPos: 'ribaltata_sera', losePos: 'a_cavalcioni',
          okTxt: 'Con uno scatto fulmineo le strappi **' + tShort + '** di mano e glielo premi freddo sulla pelle nuda: **Sera** sussulta arrossendo di colpo!',
          failTxt: 'Ti legge la finta un battito prima, ti fa lo sgambetto e ti salta subito a cavalcioni sul petto!' },
        { id: 'breath', cls: 'btn-sm', lbl: 'Pianta gli stivali e riprendi fiato (+26 Fiato, -10 Voglia)', isBreath: true }
      ],
      al_muro: [
        { id: 'wall_spin', cls: 'btn-crimson', lbl: 'Ruota di spalla e schiaccia lei contro il muro! (Test ATK · -15 Fiato)', stat: 'atk', dc: 12, fiato: -15, winD: 25, loseD: -12, winPos: 'ribaltata_sera', losePos: 'fili_ombra',
          okTxt: 'Punti un piede contro la pietra e ruoti di colpo tutto il peso: ribalti le posizioni schiacciando le spalle di **Sera** contro il muro e bloccandole i fianchi!',
          failTxt: 'Sera ti schiaccia di nuovo alla pietra avvolgendoti i polsi in fili d\'ombra freddi sopra la testa!' },
        { id: 'wall_kiss', cls: 'btn-sm pink', lbl: 'Afferrale la nuca e rispondile con un morso feroce al collo (Test DOM · -10 Fiato)', stat: 'magdom', dc: 11, fiato: -10, winD: 20, loseD: -12, winPos: 'in_piedi', losePos: 'a_cavalcioni',
          okTxt: 'Le affondi le dita tra i capelli mordendole duro il collo proprio sopra la clavicola: le ginocchia di **Sera** cedono di colpo liberandoti dal muro!',
          failTxt: 'Il tuo fiato caldo la eccita soltanto di più: ti sbilancia a terra salendoti a cavalcioni sul bacino!' },
        { id: 'breath', cls: 'btn-sm', lbl: 'Incassa la pressione contro la pietra e calma il respiro (+26 Fiato)', isBreath: true }
      ],
      a_cavalcioni: [
        { id: 'buck_off', cls: 'btn-crimson', lbl: 'Inarca il bacino, afferrale le ali e ribaltala di schiena! (Test ATK · -16 Fiato)', stat: 'atk', dc: 13, fiato: -16, winD: 26, loseD: -14, winPos: 'ribaltata_sera', losePos: 'a_terra_sotto',
          okTxt: 'Spari i fianchi verso l\'alto agganciandole le ali scure: **Sera** perde l\'equilibrio con un grido roco e ti ritrovi sopra di lei inchiodandola al tappeto!',
          failTxt: 'Sera serra le cosce come una morsa sul tuo petto scivolando ancora più in alto fino a schiacciarti completamente sotto di sé!' },
        { id: 'bite_thigh', cls: 'btn-sm pink', lbl: 'Mordile forte l\'interno coscia nudo! (Test SPD · -12 Fiato)', stat: 'spd', dc: 11, fiato: -12, winD: 22, loseD: -12, winPos: 'in_piedi', losePos: 'a_terra_sotto',
          okTxt: 'Affondi i denti nella carne bollente del suo interno coscia: **Sera** lancia un fischio acuto allentando la morsa quel tanto che ti basta per rotolare via e tornare in piedi!',
          failTxt: 'Sera geme per il morso invece di staccarsi e ti schiaccia ancora più forte contro il pavimento!' },
        { id: 'lick_sub', cls: 'btn-sm danger', lbl: 'Cedi all\'impulso: lecca la sua figa bollente dall\'alto (-16% Bilancia, +20 Voglia, +6 Fiducia)', isTeaseYield: true }
      ],
      fili_ombra: [
        { id: 'snap_threads', cls: 'btn-crimson', lbl: 'Tendi i muscoli e spezza i fili d\'ombra di forza! (Test ATK · -18 Fiato)', stat: 'atk', dc: 13, fiato: -18, winD: 26, loseD: -14, winPos: 'in_piedi', losePos: 'a_terra_sotto',
          okTxt: 'Con uno strappo feroce delle spalle fai esplodere i fili scarlatti in una pioggia di scintille: **Sera** spalanca gli occhi sorpresa mentre torni libero!',
          failTxt: 'I fili d\'ombra ti tagliano la pelle restando saldi: Sera ne approfitta per tirarti giù sulle ginocchia sotto di sé!' },
        { id: 'absorb_collar', cls: 'btn-sm ok', lbl: 'Assorbi i fili col Collare Spezzato! (Test MAG/DOM · -12 Fiato)', stat: 'magdom', dc: 11, fiato: -12, winD: 24, loseD: -10, winPos: 'ribaltata_sera', losePos: 'al_muro',
          okTxt: 'Risuoni col ferro del tuo Collare Spezzato risucchiando l\'ombra stessa di **Sera**: i fili svaniscono e la scarica di ritorno fa cadere la fata ai tuoi piedi!',
          failTxt: 'La magia ti sfugge tra le dita e Sera ti sbatte di nuovo contro il muro stringendoti la gola!' },
        { id: 'breath', cls: 'btn-sm', lbl: 'Non sprecare fiato contro i fili: respira e aspetta l\'apertura (+26 Fiato)', isBreath: true }
      ],
      a_terra_sotto: [
        { id: 'desperate_flip', cls: 'btn-crimson', lbl: 'Scatto disperato: rovesciala prima che ti chiuda ' + tShort + '! (Test ATK/SPD · -16 Fiato)', stat: 'atk', dc: 13, fiato: -16, winD: 28, loseD: -16, winPos: 'in_piedi', losePos: 'a_terra_sotto',
          okTxt: 'Trovi un ultimo guizzo di furia: le afferri vita e capelli strappandola via dal tuo viso e rimettendoti in piedi col fiato rovente!',
          failTxt: 'Sera ti schiaccia di nuovo giù ridendo trionfante mentre fa scattare la chiusura di **' + tShort + '**!' },
        { id: 'throne_roar', cls: 'btn-sm ok', lbl: 'Ruggisci il Decreto del Trono dal basso (Test MAG/DOM · -12 Fiato)', stat: 'magdom', dc: 12, fiato: -12, winD: 24, loseD: -14, winPos: 'al_muro', losePos: 'a_terra_sotto',
          okTxt: 'Un\'onda nera esplode dal tuo Collare Spezzato sbalzando **Sera** di mezzo metro e ridandoti subito respiro!',
          failTxt: 'Sera ti tappa la bocca schiacciandosi sul tuo viso finché la tua voce non muore in un gemito!' },
        { id: 'yield_now', cls: 'btn-sm danger', lbl: 'Smetti di lottare e consegnati a Sera (Chiudi in Sub)', isYield: true }
      ],
      ribaltata_sera: [
        { id: 'press_finish', cls: 'btn-crimson', lbl: 'Inchiodale le ali a terra e spezza l\'ultima resistenza! (Test ATK · -14 Fiato)', stat: 'atk', dc: 11, fiato: -14, winD: 28, loseD: -12, winPos: 'ribaltata_sera', losePos: 'in_piedi',
          okTxt: 'Le premi il petto contro il pavimento tenendole le ali bloccate sopra la testa: **Sera** geme arresa sotto il tuo peso, ormai a un soffio dalla resa totale!',
          failTxt: 'Con un lampo di scintille cremisi Sera riesce a scivolare via da sotto di te tornando in piedi!' },
        { id: 'use_her_toy', cls: 'btn-sm pink', lbl: 'Premile ' + tShort + ' sulla carne nuda per piegarla col piacere! (Test DOM · -12 Fiato)', stat: 'magdom', dc: 11, fiato: -12, winD: 26, loseD: -12, winPos: 'ribaltata_sera', losePos: 'al_muro',
          okTxt: 'Usi proprio **' + tShort + '** contro la sua proprietaria: **Sera** inarca la schiena con un urlo sporco perdendo ogni residuo di difesa!',
          failTxt: 'Sera si divincola mordendoti il polso e ti respinge contro la parete!' },
        { id: 'breath', cls: 'btn-sm', lbl: 'Tieni la posizione e riprendi fiato sopra di lei (+24 Fiato)', isBreath: true }
      ]
    };
    return map[pos] || map.in_piedi;
  }

  function renderSeraStruggle() {
    const ss = seraStruggle;
    if (!ss) return;
    const sr = (SCENES && SCENES.sera_struggle) ? SCENES.sera_struggle : {};
    const posInfo = (sr.positions && sr.positions[ss.pos]) ? sr.positions[ss.pos] : { label: 'Corpo a Corpo', desc: '' };
    const tugHtml =
      '<div class="tug-box">' +
        '<div class="m-row"><span class="pill-gold">Posizione: ' + esc(resolveGen(posInfo.label)) + '</span><span class="muted" style="font-size:11px">Step ' + Math.min(ss.step, ss.maxSteps) + ' / ' + ss.maxSteps + ' · Bilancia: <b>' + ss.balance + '%</b></span></div>' +
        '<div class="tug-labels"><span style="color:#fda4af">Sera ti piega (0%)</span><span style="color:#6ee7b7">Pieghi Sera (100%)</span></div>' +
        '<div class="tug-track"><div class="tug-marker" style="left:' + clamp(ss.balance, 2, 98) + '%"></div></div>' +
        '<div class="mg-bars" style="margin:2px 0 0">' +
          '<div class="mg-bar-box"><span>Tuo Fiato/Lucidità: <b>' + ss.fiato + '%</b></span><div class="s-bar"><i class="b-mp" style="width:' + ss.fiato + '%"></i></div></div>' +
          '<div class="mg-bar-box"><span>Tua Voglia: <b>' + state.stats.libido + '/100</b></span><div class="s-bar"><i class="b-lib" style="width:' + state.stats.libido + '%"></i></div></div>' +
        '</div>' +
      '</div>';

    const logHtml = '<div class="fairy-card" id="ss-log" style="max-height:38dvh;overflow-y:auto">' + ss.log.map(p => '<p style="margin:0 0 8px">' + fmtProse(p) + '</p>').join('') + '</div>';

    let ctrl = '';
    if (ss.balance >= 100 || (ss.step > ss.maxSteps && ss.balance >= 55)) {
      const seraRestr = state.sera.restraints || {};
      // Slot coherence: ONLY offer to lock items whose slot on Sera is currently EMPTY!
      const lockable = state.bag.filter(b => b.qty > 0 && CAT_MAP[b.id] && (CAT_MAP[b.id].tab === 'accessori' || CAT_MAP[b.id].tab === 'giochi') && !seraRestr[CAT_MAP[b.id].slot]).slice(0, 4);
      ctrl = '<div class="m-card"><strong>★ HAI PIEGATO SERA! (+12 Dominio su Sera · +6 Dom)</strong>' +
        '<div class="muted" style="font-size:12px">Sera giace ansante e arresa sotto di te con le ali tremanti. Puoi confiscarle l\'oggetto oppure chiuderle addosso un tuo vincolo su uno slot libero!</div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="ss-win-take">Dominala fino al culmine &amp; Confisca ' + esc(ss.toy.nome) + '</button>' +
          lockable.map(b => '<button type="button" class="btn-sm ok" data-lock-sera="' + b.id + '">⛓ Chiudile addosso: ' + esc(CAT_MAP[b.id].nome) + '</button>').join('') +
        '</div></div>';
    } else if (ss.balance <= 0 || ss.fiato <= 0 || (ss.step > ss.maxSteps && ss.balance < 55)) {
      ctrl = '<div class="m-card" style="border-left-color:var(--crimson-hi)"><strong>🔒 SERA TI HA PIEGATO! (-10 Dominio su Sera · -8 Dom)</strong>' +
        '<button type="button" class="btn-crimson w-full" id="ss-lose-apply">Subisci la vittoria di Sera (' + esc(ss.toy.nome) + ') →</button></div>';
    } else {
      const acts = seraStrugglePosActions(ss.pos, ss.toy.nome);
      ctrl = '<div class="m-card"><strong>' + esc(resolveGen(posInfo.label)) + ' — Scegli la tua mossa</strong>' +
        '<div class="muted" style="font-size:11px">' + esc(posInfo.desc) + '</div>' +
        '<div class="chip-row">' +
          acts.map(a => '<button type="button" class="' + a.cls + '" data-ss-act="' + a.id + '">' + esc(a.lbl) + '</button>').join('') +
        '</div></div>';
    }

    openModal('⚔ Sfida di Dominio con Sera · Step ' + Math.min(ss.step, ss.maxSteps), tugHtml + logHtml + ctrl);
    const l = $('ss-log'); if (l) l.scrollTop = l.scrollHeight;

    $('modal-body').querySelectorAll('[data-ss-act]').forEach(b => b.onclick = () => {
      const acts = seraStrugglePosActions(ss.pos, ss.toy.nome);
      const a = acts.find(x => x.id === b.dataset.ssAct);
      if (!a) return;
      sfx('click');
      if (a.isYield) {
        ss.balance = 0;
        ss.log.push('Smetti di opporre resistenza lasciando che **Sera** ti inchiodi completamente sotto di sé con un sorriso trionfante.');
        renderSeraStruggle(); return;
      }
      if (a.isTeaseYield) {
        ss.balance = clamp(ss.balance - 16, 0, 100);
        state.stats.libido = clamp(state.stats.libido + 20, 0, state.stats.libido_max);
        state.sera.fiducia = clamp(state.sera.fiducia + 6, 0, 100);
        ss.log.push('Cedi all\'impulso aprendo la bocca sotto **Sera** e affondando la lingua nella sua figa bollente: lei caccia un gemito estasiato stringendoti ancora di più la testa tra le cosce! (-16% Bilancia, +6 Fiducia Sera)');
        ss.step += 1; renderSeraStruggle(); return;
      }

      const libidoPen = Math.round(state.stats.libido * 0.14) + (areHandsBound() ? 3 : 0);
      const seraDebuff = Object.values(state.sera.restraints || {}).filter(Boolean).length * 2;
      let playerDelta = 0;

      if (a.isBreath) {
        ss.fiato = clamp(ss.fiato + 26, 0, 100);
        state.stats.libido = clamp(state.stats.libido - 10, 0, state.stats.libido_max);
        playerDelta = -6;
        ss.log.push('Pianti bene le spalle e regoli il respiro calmando il sangue caldo (+26 Fiato, -10 Voglia), mentre **Sera** cerca di approfittarne.');
      } else {
        ss.fiato = clamp(ss.fiato + (a.fiato || -14), 0, 100);
        let score = 0;
        if (a.stat === 'atk') score = effStat('atk') + Math.floor(Math.random() * 12);
        else if (a.stat === 'spd') score = effStat('spd') + Math.floor(Math.random() * 12);
        else score = effStat('mag') + Math.max(0, state.stats.dom_sub * 0.38) + Math.floor(Math.random() * 11);
        const ok = (score + seraDebuff - libidoPen) >= (a.dc || 12);
        if (ok) {
          playerDelta = a.winD || 24;
          ss.pos = a.winPos || ss.pos;
          ss.log.push(a.okTxt + ' *(+' + playerDelta + '% Bilancia)*');
        } else {
          playerDelta = a.loseD || -12;
          ss.pos = a.losePos || ss.pos;
          ss.log.push(a.failTxt + ' *(' + playerDelta + '% Bilancia)*');
        }
      }

      // Pick a FRESH anti-repetition Sera counter move for the CURRENT position!
      const cPoolAll = (sr.sera_counters && sr.sera_counters[ss.pos]) ? sr.sera_counters[ss.pos] : [];
      let freshC = cPoolAll.filter(txt => !ss.usedCounters.includes(txt));
      if (!freshC.length) freshC = cPoolAll;
      if (freshC.length) {
        const chosen = freshC[Math.floor(Math.random() * freshC.length)];
        ss.usedCounters.push(chosen);
        const cleanChosen = resolveGen(chosen.replace(/\{TOY\}/g, ss.toy.nome));
        const seraPush = Math.max(3, Math.round(5 + Math.random() * 7 + (state.sera.mood === 'Sadica' ? 3 : 0) - seraDebuff * 0.5));
        const libAdd = 9 + Math.floor(Math.random() * 5);
        state.stats.libido = clamp(state.stats.libido + libAdd, 0, state.stats.libido_max);
        ss.log.push(cleanChosen + ' *(+' + libAdd + ' Voglia, -' + seraPush + '% Bilancia)*');
        ss.balance = clamp(ss.balance + playerDelta - seraPush, 0, 100);
      } else {
        ss.balance = clamp(ss.balance + playerDelta - 7, 0, 100);
      }

      ss.step += 1;
      renderSeraStruggle();
    });

    if ($('ss-win-take')) $('ss-win-take').onclick = () => {
      state.sera.dominio = clamp((state.sera.dominio || 25) + 12, 0, 100);
      state.sera.fiducia = clamp(state.sera.fiducia + 5, 0, 100);
      state.stats.dom_sub = clamp(state.stats.dom_sub + 6, -50, 50);
      state.stats.libido = 0;
      if (!ss.stolenFromBag) addBag(ss.toy.id, 1);
      addRep(4, 0);
      sfx('win'); setMusic('hub'); closeModal();
      setEvent('Dominio Assoluto su Sera!', 'Hai spezzato la rivolta di **Sera** ribaltando ogni sua posizione! La tieni inchiodata sotto di te stringendole le ali scure fino a farla venire tremante tra le tue mani e le confischi **' + ss.toy.nome + '**!', ['+12 Dominio su Sera', '+6 Dom', 'Ottenuto: ' + ss.toy.nome]);
      seraStruggle = null; autoSave();
    };

    $('modal-body').querySelectorAll('[data-lock-sera]').forEach(b => b.onclick = () => {
      const id = b.dataset.lockSera;
      const it = CAT_MAP[id];
      if (!it || !removeBag(id, 1)) return;
      state.sera.restraints = state.sera.restraints || {};
      if (state.sera.restraints[it.slot]) addBag(state.sera.restraints[it.slot], 1);
      state.sera.restraints[it.slot] = it.id;
      state.sera.dominio = clamp((state.sera.dominio || 25) + 14, 0, 100);
      state.sera.fiducia = clamp(state.sera.fiducia + 4, 0, 100);
      state.stats.dom_sub = clamp(state.stats.dom_sub + 8, -50, 50);
      state.stats.libido = 0;
      sfx('equip'); setMusic('hub'); closeModal();
      setEvent('⛓ Vincolo Chiuso su Sera!', 'Sconfiggi **Sera** nella sfida di dominio e le serri addosso **' + it.nome + '**! La Demone del Marchio tira una volta sola poi arrossisce mordendosi il labbro: ' + (state.sera.restraints.bocca ? '«Mmmph! Ngh!»' : '«Maledizione… per ora lo tengo, ma appena trovo il modo di sfilarmelo te la farò pagare!»'), ['+14 Dominio su Sera', 'Indossato da Sera: ' + it.nome]);
      seraStruggle = null; autoSave();
    });

    if ($('ss-lose-apply')) $('ss-lose-apply').onclick = () => {
      state.sera.dominio = clamp((state.sera.dominio || 25) - 10, 0, 100);
      state.stats.dom_sub = clamp(state.stats.dom_sub - 8, -50, 50);
      state.stats.libido = clamp(state.stats.libido + 32, 0, state.stats.libido_max);
      if (ss.stolenFromBag) removeBag(ss.toy.id, 1);
      const prev = state.equip[ss.toy.slot];
      if (prev && prev !== ss.toy.id) addBag(prev, 1);
      state.equip[ss.toy.slot] = ss.toy.id;
      if (ss.toy.slot === 'castita') state.chastityKeyHolder = 'sera';
      let extra = '';
      if (isPlayerNakedOrHalf() || Math.random() < 0.35) {
        ['torace', 'gambe'].forEach(sl => { if (state.equip[sl]) { addBag(state.equip[sl], 1); state.equip[sl] = null; } });
        applySeraClothesLock('challenge');
        extra = ' Inoltre ti spoglia ridendo e lancia il **Sigillo di Nudità** sui tuoi vestiti!';
      }
      addRep(0, 6);
      setMusic('hub'); closeModal();
      setEvent('Sera Ti Ha Piegato!', 'Non riesci a reggere la presa delSera: **Sera** ti inchioda a terra, si gode la tua resa e ti chiude addosso **' + ss.toy.nome + '**!' + extra, ['-10 Dominio su Sera', 'Equipaggiato: ' + ss.toy.nome, '+32 Voglia']);
      seraStruggle = null; autoSave();
    };
  }

  function applySeraToyOnPlayer(toy, narrative) {
    if (!toy) return;
    const prev = state.equip[toy.slot];
    if (prev && prev !== toy.id) addBag(prev, 1);
    state.equip[toy.slot] = toy.id;
    if (toy.slot === 'castita') state.chastityKeyHolder = 'sera';
    if (narrative) setEvent('La Rivolta di Sera — ' + toy.nome, narrative, ['Equipaggiato: ' + toy.nome]);
  }

  function openSeraSubTeaseEvent() {
    // No more 2-line single-shot! Opens the full 3-phase progressive interactive Sera story directly!
    startSeraMinigame();
  }

  function openSeraPublicMischiefEvent() {
    setMusic('intimate');
    sfx('magic');
    const wornToyId = state.equip.posteriore || state.equip.giochi || state.equip.seni || state.equip.castita;
    const worn = wornToyId ? CAT_MAP[wornToyId] : null;
    const txt = worn
      ? 'Mentre cammini in mezzo alla gente, **Sera** svolazza invisibile vicino al tuo orecchio e accende una scarica magica dentro **' + worn.nome + '** che porti sotto gli abiti: «Vediamo quanto reggi senza piegare le ginocchia davanti a tutti! Se gemi o scappi, ti sigillo i vestiti!»'
      : 'Proprio mentre due mercanti e una guardia ti passano accanto, **Sera** ti soffia sul collo un **Ordine Sporco**: «Fermati qui, infila una mano sotto i tuoi panni e toccati finché non passi davanti a loro — oppure ribellati e affronta il mio dispetto!»';

    openModal('✦ Ordine Pubblico di Sera (Sfida Interattiva)',
      '<div class="fairy-card">' + fmtProse(txt) + '</div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="sp-endure">Stringi i denti e resisti in piedi senza farti scoprire! (Test RES)</button>' +
        '<button type="button" class="btn-sm pink" id="sp-obey">Ubbidisci all\'ordine sporco davanti ai passanti (+28 Voglia, +6 Preda, +6 Fiducia Sera)</button>' +
        '<button type="button" class="btn-sm danger" id="sp-defy">«Zitta, fata!» — Spezza l\'incanto con forza di volontà (Test Dom)</button>' +
      '</div>');

    $('sp-endure').onclick = () => {
      closeModal(); setMusic('hub');
      if (effStat('res') + Math.floor(Math.random() * 8) >= 12) {
        state.stats.mp = clamp(state.stats.mp + 15, 0, state.stats.mp_max);
        state.sera.fiducia = clamp(state.sera.fiducia + 4, 0, 100);
        addRep(3, 0);
        setEvent('Ordine di Sera Superato!', 'Reggi l\'ondata bruciante senza battere ciglio finché i passanti non si allontanano. **Sera** ride ammirata ricaricandoti di magia (+15 MP, +4 Fiducia, +3 Timore).', ['+15 MP', '+4 Fiducia Sera', '+3 Timore']);
      } else {
        state.stats.libido = clamp(state.stats.libido + 32, 0, state.stats.libido_max);
        addRep(0, 6);
        if (isPlayerNakedOrHalf()) applySeraClothesLock('challenge');
        setEvent('Scoperto a Gemere!', 'Un gemito roco ti sfugge proprio davanti ai passanti che si voltano sbalorditi! Sera scoppia a ridere divertita (+32 Voglia, +6 Fama da Preda).', ['+32 Voglia', '+6 Preda']);
      }
      autoSave();
    };
    $('sp-obey').onclick = () => {
      closeModal(); setMusic('hub');
      state.stats.libido = clamp(state.stats.libido + 28, 0, state.stats.libido_max);
      state.stats.dom_sub = clamp(state.stats.dom_sub - 6, -50, 50);
      state.sera.fiducia = clamp(state.sera.fiducia + 6, 0, 100);
      state.stats.mp = clamp(state.stats.mp + 12, 0, state.stats.mp_max);
      addRep(0, 6);
      setEvent('Ordine di Sera Eseguito', 'Obbedisci al sussurro delSera lasciandoti sorprendere con le guance in fiamme e il respiro spezzato dai passanti: **Sera** ti premia con una carica calda d\'energia (+12 MP, +6 Fiducia Sera).', ['+28 Voglia', '+6 Fiducia Sera', '+6 Preda']);
      autoSave();
    };
    $('sp-defy').onclick = () => {
      closeModal(); setMusic('hub');
      if (state.stats.dom_sub >= 10 || Math.random() < 0.45) {
        addRep(4, 0);
        state.stats.dom_sub = clamp(state.stats.dom_sub + 4, -50, 50);
        setEvent('Sera Rimessa al Suo Posto', 'Spezzi il suo incanto con uno strattone mentale secco sul Collare Spezzato: Sera sibila sorpresa ritirandosi subito sulla tua spalla (+4 Timore, +4 Dom).', ['+4 Timore', '+4 Dom']);
      } else {
        applySeraClothesLock('timer');
        ['torace', 'gambe'].forEach(sl => { if (state.equip[sl]) { addBag(state.equip[sl], 1); state.equip[sl] = null; } });
        addRep(0, 5);
        setEvent('Vendetta di Sera — Sigillo di Nudità!', 'Sera ride furiosa al tuo rifiuto: in uno schiocco cremisi fa sparire i tuoi abiti nella Borsa lasciandoti completamente nud' + (state.genere === 'donna' ? 'a' : 'o') + ' e sigilla il tuo vestiario per 2 ore e mezza!', ['Nudo!', 'Sigillo Nudità Sera!', '+5 Preda']);
      }
      autoSave();
    };
  }


  function applyPointEffects(eff) {
    const badges = [];
    if (!eff) return badges;
    if (eff.hp) { state.stats.hp = clamp(state.stats.hp + eff.hp, 1, state.stats.hp_max); badges.push((eff.hp > 0 ? '+' : '') + eff.hp + ' HP'); }
    if (eff.oro) { state.stats.oro = Math.max(0, state.stats.oro + eff.oro); badges.push((eff.oro > 0 ? '+' : '') + eff.oro + ' Oro'); }
    if (eff.xp) awardXp(eff.xp, badges);
    if (eff.libido) { state.stats.libido = clamp(state.stats.libido + eff.libido, 0, state.stats.libido_max); badges.push((eff.libido > 0 ? '+' : '') + eff.libido + ' Libido'); }
    if (eff.dom_sub) { state.stats.dom_sub = clamp(state.stats.dom_sub + eff.dom_sub, -50, 50); badges.push((eff.dom_sub > 0 ? '+' : '') + eff.dom_sub + ' Dom/Sub'); }
    if (eff.igiene) { state.survival.igiene = clamp(eff.igiene, 0, 100); badges.push('Igiene ' + state.survival.igiene + '%'); }
    if (eff.sera_fiducia) { state.sera.fiducia = clamp(state.sera.fiducia + eff.sera_fiducia, 0, 100); badges.push('Sera +' + eff.sera_fiducia + ' Fiducia'); }
    if (eff.riposo) { state.stats.hp = state.stats.hp_max; state.stats.mp = state.stats.mp_max; state.survival.stanchezza = 0; badges.push('Riposo Completo'); }
    if (eff.avanza_tempo) advanceTime(eff.avanza_tempo);
    if (eff.item) { addBag(eff.item, 1); badges.push('+1 ' + (CAT_MAP[eff.item] ? CAT_MAP[eff.item].nome : eff.item)); }
    if (eff.flag) addFlag(eff.flag);
    if (eff.reliquia) { unlockColl('reliquie', eff.reliquia); badges.push('Reliquia Sbloccata!'); }
    if (eff.galleria) { unlockColl('galleria', eff.galleria); badges.push('Galleria Sbloccata!'); }
    return badges;
  }

  function handlePoint(pt) {
    if (!state.donePoints.includes(pt.id)) state.donePoints.push(pt.id);
    const MODAL_ACTIONS = ['apri_fossa_lotte', 'apri_bisca', 'apri_club_vizio', 'apri_caccia_notte', 'apri_fiera_giorno', 'apri_corsa_pony', 'apri_mercato_schiavi', 'apri_bacheca', 'apri_covo', 'apri_prigioniere', 'apri_tenda', 'apri_incarichi', 'apri_commissioni', 'apri_baule_covo', 'shop_bottega', 'shop_clandestino', 'shop_ambulatorio', 'caffe_ottavia'];
    if (!pt.scontro_id && pt.tipo !== 'negozio' && !MODAL_ACTIONS.includes(pt.azione)) {
      pushFeed({ kind: 'choice', text: pt.titolo });
    }

    if (pt.scontro_id) {
      openCombatIntro(pt.scontro_id);
      return;
    }

    // Special interactive hub actions
    if (pt.azione === 'apri_baule_iniziale') {
      if (!hasFlag('baule_st3_aperto')) {
        addFlag('baule_st3_aperto');
        ['tunica_logora', 'intimo_lino', 'pantaloni_viaggio', 'stivali_consumati', 'corda_guinzaglio', 'polsiere_cuoio', 'benda_stoffa', 'plug_piccolo'].forEach(id => addBag(id, 1));
        addLog('Hai aperto il baule nella Stanza 3: trovati abiti logori, Polsiere, Benda Scura e un Plug piccolo nascosto.');
        setEvent('Baule della Stanza 3', 'Sollevi il coperchio pesante: dentro trovi i tuoi **abiti da viaggio logori**, un paio di **Polsiere in Cuoio**, una **Benda Scura** e — nascosto nel doppiofondo — un **Plug Anale Piccolo in Acciaio**. Tutto è finito nella tua Borsa: ora puoi aprire **Modifica PG** e decidere esattamente come vestirti o cosa indossare.', ['+7 Oggetti in Borsa', 'Editor 14 Slot Pronto']);
        openEquipModal('pg', null);
      } else {
        openEquipModal('pg', null);
      }
      autoSave();
      return;
    }

    if (pt.azione === 'esamina_specchio') {
      const eq = state.equip;
      const dressed = eq.torace && eq.gambe;
      const naked = !eq.torace && !eq.gambe && !eq.intimo;
      const pieces = [];
      if (naked) pieces.push('sei completamente nud' + (state.genere === 'donna' ? 'a' : 'o') + ' davanti al vetro freddo, con cicatrici sottili lungo i fianchi');
      else if (dressed) pieces.push('indossi ' + CAT_MAP[eq.torace].nome + ' e ' + CAT_MAP[eq.gambe].nome);
      else pieces.push('sei vestit' + (state.genere === 'donna' ? 'a' : 'o') + ' solo a metà');
      if (eq.collo) pieces.push('al collo porti **' + CAT_MAP[eq.collo].nome + '**');
      if (eq.polsi) pieces.push('ai polsi stringi **' + CAT_MAP[eq.polsi].nome + '**');
      if (eq.castita) pieces.push('tra le gambe brilla **' + CAT_MAP[eq.castita].nome + '**');
      if (eq.posteriore) pieces.push('senti il peso discreto di **' + CAT_MAP[eq.posteriore].nome + '**');
      if (eq.giochi) pieces.push('hai equipaggiato **' + CAT_MAP[eq.giochi].nome + '**');

      let fbText = '';
      const badges = [];
      if (!hasFlag('fb_specchio')) {
        addFlag('fb_specchio');
        state.stats.ep += 1;
        badges.push('Flashback I Sbloccato', '+1 EP Permanente');
        fbText = '\n\n**Flashback I — Il Riflesso Spezzato:** Per un secondo nello specchio non vedi la Stanza 3, ma una sala di pietra nera e un Trono d\'Ossidiana sotto una luna spaccata. Qualcuno ti ha strappato tutto. E tu stai per riprendertelo.';
        addLog('Flashback I allo specchio incrinato: visione del Trono d\'Ossidiana.');
      }
      setEvent('Specchio Incrinato', 'Ti osservi nel vetro segnato dall\'umidità: ' + pieces.join('; ') + '.' + fbText, badges, !fbText ? false : true);
      autoSave();
      return;
    }

    if (pt.azione === 'risveglia_sera') {
      if (!state.sera.sveglia) {
        openModal('Il Marchio Spezzato — Risveglio di Sera',
          '<div class="m-card"><div class="scene-desc">Appena premi le dita sul ferro spezzato, una scia di fumo cremisi si stacca dal tuo collo e prende forma davanti al letto: è **Sera**, una **Demone del Marchio** dalle ali traslucide scure e dal corpo adulto e sinuoso, occhi d\'ambra e sorriso tagliente.<br><br>«Era ora. Tre giorni a guardarti dormire sopra una taverna puzzolente. Io sono legata al tuo Marchio: se vuoi risalire fino al Trono d\'Ossidiana dovremo spezzare i Quattro Vicari. Dimmi solo una cosa prima di scendere: che tipo di padrone sei?»</div></div>' +
          '<div class="chip-row">' +
            '<button type="button" class="btn-crimson" data-sera-pick="dom">Dom — «Riprendo tutto con la forza.»</button>' +
            '<button type="button" class="btn-sm" data-sera-pick="switch">Switch — «Uso ogni mezzo che serve.»</button>' +
            '<button type="button" class="btn-sm pink" data-sera-pick="sub">Sub — «Mi piace anche cedere il controllo.»</button>' +
          '</div>');
        $('modal-body').querySelectorAll('[data-sera-pick]').forEach(b => {
          b.onclick = () => {
            const p = b.dataset.seraPick;
            state.sera.sveglia = true;
            state.sera.forma = 'umana';
            state.sera.fiducia = 25;
            if (p === 'dom') state.stats.dom_sub = clamp(state.stats.dom_sub + 10, -50, 50);
            if (p === 'sub') state.stats.dom_sub = clamp(state.stats.dom_sub - 10, -50, 50);
            addFlag('sera_sveglia');
            unlockColl('galleria', 'gal_sera_camera');
            addLog('Hai risvegliato Sera, la tua Ombra Vincolata.');
            closeModal();
            setEvent('Sera è con te', 'Sera sfiora il tuo collare spezzato con le unghie fredde: «Perfetto. Da adesso ti seguo ovunque — e ogni tanto scenderò in carne e ossa a ricordarti chi hai al fianco.»', ['Compagna: Sera Attiva', '+1 EP in Lotta', 'Galleria Sbloccata!']);
            autoSave();
          };
        });
      } else {
        setEvent('Sera (Demone del Marchio)', 'Sera incrocia le braccia a mezz\'aria: «Stanza controllata? Quando vuoi scendiamo da Ottavia e iniziamo a far girare il tuo nome nei Bassifondi.»', ['Fiducia: ' + state.sera.fiducia]);
      }
      return;
    }

    if (pt.azione === 'scendi_da_ottavia') {
      const naked = !state.equip.torace && !state.equip.gambe;
      const gagged = !!state.equip.bocca;
      let react = 'Ottavia alza lo sguardo dal bancone della Lanterna Spenta: «Finalmente in piedi. Hai un debito con me: lavora in sala, caccia quei due strozzini o ripulisci il **Magazzino del Sale** dai Mastini del Canale.»';
      if (naked) react = 'Appena scendi le scale completamente nud' + (state.genere === 'donna' ? 'a' : 'o') + ', metà della sala si zittisce di colpo! Ottavia scoppia a ridere battendo il panno sul bancone: «Hai fegato da vendere o la febbre ti ha fritto il cervello! Copriti col baule di sopra… oppure resta così se ti piace attirare guai.»';
      else if (gagged) react = 'Ottavia fissa il bavaglio che indossi alzando un sopracciglio: «Interessante scelta per fare colazione. Toglilo quando vuoi parlare di affari, tesoro.»';
      addLog('Sei sceso nella Taverna «La Lanterna Spenta» da Ottavia.');
      travelTo('taverna_ottavia');
      pushFeed({ kind: 'story', title: 'Ottavia ti Squadra', text: react, badges: naked ? ['Reazione: Nudità!', '+2 EP Scena'] : ['Nuovo Hub Sbloccato'] });
      return;
    }

    if (pt.azione === 'dormi_covo') {
      performSleep(7, 100, currentCovoTier().nome);
      return;
    }
    if (pt.azione === 'dormi_stanza3') {
      performSleep(7, 100, 'Stanza 3 — La Lanterna Spenta');
      return;
    }
    if (pt.azione === 'caffe_ottavia') {
      const today = currentDayNumber();
      if (!state.coffeeState || state.coffeeState.day !== today) state.coffeeState = { day: today, count: 0 };
      if (state.coffeeState.count >= 3) {
        toast('Hai già bevuto 3 Caffè Speziati oggi! Riposa per recuperare completamente.');
        return;
      }
      if (state.stats.oro < 12) { toast('Servono 12 Oro!'); return; }
      state.stats.oro -= 12;
      state.coffeeState.count += 1;
      state.lastCoffeeMin = state.totalMin || 0;
      state.stats.ene = clamp((state.stats.ene || 0) + 35, 0, state.stats.ene_max || 100);
      state.survival.stanchezza = 100 - state.stats.ene;
      advanceMinutes(15, true);
      sfx('equip');
      setEvent('Caffè Nero Speziato di Ottavia', 'Ottavia ti versa una tazza fumante di caffè nero corretto con spezie amare dei moli. Lo mandi giù bollente sentendo la nebbia della stanchezza sparire subito dagli occhi (+25% Energie/Sonno).', ['-12 Oro', '+25% ENE']);
      autoSave();
      return;
    }
    if (pt.azione === 'dialogo_ottavia') {
      if (state.equip && state.equip.bocca) {
        const gag = CAT_MAP[state.equip.bocca];
        openModal('🤐 Imbavagliat' + (state.genere === 'donna' ? 'a' : 'o') + ' davanti a Ottavia',
          '<div class="m-card"><div class="scene-desc" style="font-size:15.5px">' + fmtProse(
            'Provi a rivolgere la parola a **Ottavia**, ma con **' + (gag ? gag.nome : 'il bavaglio') + '** stretto tra i denti dalla tua bocca esce solo un mugolio umido: «Mmmph… nghh!»\n\nOttavia posa il boccale sul legno e scoppia in una risata divertita, appoggiando i gomiti sul bancone per godersi la scena: «Ah, fantastico! Finalmente un cliente che non fiata. Se vuoi che ti slacci quella cinghia dietro la nuca sgancia 10 monete… oppure lascia stare e ascolta solo quello che ho da dirti io.»'
          ) + '</div></div>' +
          '<div class="chip-row">' +
            '<button type="button" class="btn-crimson" id="og-unbuck"' + (state.stats.oro < 10 ? ' disabled' : '') + '>Fai cenno con 10 Oro per farti togliere il Bavaglio (-10 Oro)</button>' +
            '<button type="button" class="btn-sm" id="og-listen">Annuisci mugolando e ascolta le sue novità</button>' +
          '</div>');
        $('og-unbuck').onclick = () => {
          state.stats.oro -= 10;
          const bid = state.equip.bocca;
          if (bid) { addBag(bid, 1); state.equip.bocca = null; }
          closeModal(); toast('Ottavia ti ha sfilato il bavaglio (-10 Oro).'); autoSave(); renderHud();
        };
        $('og-listen').onclick = () => {
          closeModal();
          if (hasFlag('rissa_taverna_vinta') && !hasFlag('ottavia_ricompensa_rissa')) { enterStoryNode('ottavia_dopo_rissa'); return; }
          if (hasFlag('magazzino_ripulito') && !hasFlag('ottavia_ricompensa_mag')) { enterStoryNode('ottavia_dopo_magazzino'); return; }
          if (hasFlag('ponte_liberato') && !hasFlag('ottavia_ricompensa_ponte')) { enterStoryNode('ottavia_dopo_ponte'); return; }
          setEvent('Ottavia ride del tuo Bavaglio', 'Ottavia ti dà due pacche sulla guancia ridendo: «Quando ti stanchi di sbavare sul cuoio, sistema i Mastini nei quartieri esterni o torna a lavorare in sala — anche muto i boccali li porti lo stesso!»', ['+2 Fama da Preda']);
          addRep(0, 2); autoSave();
        };
        return;
      }
      // Living Ottavia memory: trigger dedicated reward/celebration story nodes for every completed milestone!
      if (hasFlag('rissa_taverna_vinta') && !hasFlag('ottavia_ricompensa_rissa')) {
        enterStoryNode('ottavia_dopo_rissa');
        return;
      }
      if (hasFlag('magazzino_ripulito') && !hasFlag('ottavia_ricompensa_mag')) {
        enterStoryNode('ottavia_dopo_magazzino');
        return;
      }
      if (hasFlag('ponte_liberato') && !hasFlag('ottavia_ricompensa_ponte')) {
        enterStoryNode('ottavia_dopo_ponte');
        return;
      }
      const magOk = hasFlag('magazzino_ripulito');
      const bossOk = hasFlag('capitolo_1_completato');
      const rissaOk = hasFlag('rissa_taverna_vinta');
      const night = isNightTime();
      const stc = currentStance();
      const aSet = activeSetOn(state);
      const bDone = (BOUNTIES && BOUNTIES.list) ? BOUNTIES.list.filter(b => hasFlag(b.flag_done)).length : 0;
      const isPitKing = hasFlag('fossa_c5_done');

      let openLine = night
        ? 'La fiamma del camino tinge di rosso i bicchieri mentre **Ottavia** si appoggia al bancone scrutando la sala piena di mercenari.'
        : 'Nel chiarore pulito del mattino **Ottavia** riordina i registri delle botti versando caffè nero fumante.';

      let outfitComment = '';
      if (isPlayerNakedOrHalf()) {
        outfitComment = ' Ti squadra divertita senza un velo di imbarazzo: «Ancora senza vestiti? Con la Bottega aperta di giorno e il Mercato Clandestino di notte non hai scuse… a meno che non ti piaccia farti guardare!»';
      } else if (aSet) {
        outfitComment = ' Alza un sopracciglio ammirata sul tuo **' + aSet.def.nome + '**: «Con addosso quello fai girare mezza Kharven — provalo al bancone o sul Palco del Vizio stanotte!»';
      } else if ((state.rep.preda || 0) >= 35) {
        outfitComment = ' Scuote la testa con un sorriso malizioso: «Mezzo quartiere chiacchiera di quanto sei facile da piegare nei vicoli… o ripulisci il nome, o fattelo pagare caro!»';
      } else if ((state.rep.timore || 0) >= 35 || isPitKing) {
        outfitComment = ' Ti fa un cenno pieno di rispetto: «' + (isPitKing ? 'Il Campione Indiscusso della Fossa Clandestina nella mia locanda! ' : '') + 'Quando entri tu, persino gli sgherri più ubriachi abbassano la cresta.»';
      }

      let mainLine = '';
      if (bossOk) {
        mainLine = ' «Hai strappato il **Primo Sigillo d\'Ossidiana** a Marrok' + (bDone >= 5 ? ' e hai persino smantellato la Torre Nord di Ser Corvus! Ormai i Bassifondi sono ai tuoi piedi: la salita verso la **Corte di Velluto** aspetta solo te.' : '. Prima di salire nella Corte di Velluto, finisci le **' + (5 - bDone) + ' Taglie** rimaste in Bacheca o conquista la **Fossa Clandestina** di notte!') + '»';
      } else if (magOk) {
        mainLine = ' «Il tuo Covo gira a meraviglia! Adesso spezza i Mastini ai **Bagni di Cenere** e sul **Ponte delle Chiuse**, poi va\' a prenderti il Sigillo di **Marrok** sulla Darsena.' + (night ? ' Di notte in Piazza trovi anche Fossa, Bisca, Club e Mercati Clandestini!' : ' Di giorno approfitta della Bottega, della Fiera e della Corsa Pony — poi aspetta le 18:00 per il sottobosco notturno!') + '»';
      } else if (rissaOk) {
        mainLine = ' «Dopo come hai sistemato Bram e Nira qui dentro si respira! Quando sei pront{o/a}, esci in Piazza e avvia la spedizione verso il **Magazzino del Sale** di Rossa: riportami il Registro e ti regalo il tuo primo Covo!»';
      } else {
        mainLine = ' «Comincia a darmi una mano con un turno in sala o caccia quei due strozzini al tavolo in fondo — poi parliamo del carico che Rossa mi ha rubato al **Magazzino del Sale**.»';
      }

      if (stc === 'sub') {
        mainLine += ' Ti strizza l\'occhio abbassando la voce: «E comunque… anche se combatti dal basso svuotando la gente col piacere, qui dentro porti risultati veri.»';
      }

      const msg = openLine + outfitComment + '\n\n' + mainLine;
      setEvent('Ottavia — La Locandiera', msg, rissaOk ? ['Birra / Caffè Gratis (+10 HP)', 'Taglie: ' + bDone + '/5'] : []);
      if (rissaOk) state.stats.hp = clamp(state.stats.hp + 10, 1, state.stats.hp_max);
      autoSave();
      return;
    }
    if (pt.azione === 'lavoro_taverna') {
      openTavernWorkShift();
      return;
    }
    if (pt.azione === 'ottavia_privato') {
      openOttaviaPrivateModal();
      return;
    }

    if (pt.azione === 'evento_vael') {
      openModal('Vael — Femboy in Gabbia di Castità',
        '<div class="m-card"><div class="scene-desc">Legato alla colonna termale c\'è **Vael**, snello, in calze a rete e una lucida **Gabbia di Castità in Acciaio** chiusa a chiave. «Kora mi teneva qui per debiti… la chiavetta d\'argento è sul tavolo. Ti prego, non lasciarmi qui!»</div></div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="vael-claim">Reclamalo come tuo Prigioniero (Modificabile 14 Slot)</button>' +
          '<button type="button" class="btn-sm ok" id="vael-free">Liberalo e prendi +50 Oro e la Chiavetta Reliquia</button>' +
        '</div>');
      $('vael-claim').onclick = () => {
        addFlag('vael_risolto');
        unlockColl('galleria', 'gal_vael');
        unlockColl('reliquie', 'rel_chiave_castita');
        const eq = emptyEquip();
        eq.castita = 'gabbia_castita';
        eq.gambe = 'calze_rete';
        state.prigioniere.push({
          id: 'prig_vael', nome: 'Vael, Femboy in Castità', archetipo: 'Femboy', genere: 'uomo',
          forza: 9, magia: 13, obbedienza: 68, stress: 10, rango: 'prigioniera', mansione: 'covo',
          ruolo: 'Servizio Taverna / Club / Piacere',
          note: 'Snello, docile e già equipaggiato con Gabbia di Castità e Calze a Rete.',
          equip: eq
        });
        addLog('Hai reclamato Vael nei Bagni di Cenere (equipaggiato con Gabbia di Castità).');
        closeModal();
        setEvent('Vael si unisce a te', 'Vael china il capo con un brivido quando prendi il suo guinzaglio: puoi già modificare i suoi 14 slot (o rimuovergli la Gabbia di Castità, che finirà nella tua Borsa).', ['Nuovo Prigioniero: Vael', 'Galleria Sbloccata!']);
        autoSave();
      };
      $('vael-free').onclick = () => {
        addFlag('vael_risolto');
        state.stats.oro += 50;
        unlockColl('reliquie', 'rel_chiave_castita');
        addLog('Hai liberato Vael nei Bagni di Cenere (+50 Oro).');
        closeModal();
        setEvent('Vael Liberato', 'Sciogli Vael e gli restituisci la libertà: ti lascia 50 monete nascoste e la Chiavetta d\'Argento come ringraziamento.', ['+50 Oro', 'Reliquia Sbloccata!']);
        autoSave();
      };
      return;
    }

    if (pt.azione === 'shop_bottega') { openShopModal('bottega', 'Bottega del Cuoio & Vincoli'); return; }
    if (pt.azione === 'shop_clandestino') {
      if (!isNightTime()) {
        setEvent('Mercato Clandestino Chiuso', 'Il cancello del Mercato Clandestino è sprangato con la luce del giorno. Usa **Attendi il Cambio di Luce** per passare a Sera o Notte!', ['Aperto: Sera / Notte']);
        return;
      }
      openShopModal('clandestino', 'Mercato Clandestino Notturno');
      return;
    }
    if (pt.azione === 'cambia_ora') {
      advanceMinutes(180, true);
      const nowN = isNightTime();
      const chgTxt = nowN
        ? 'Il sole scompare dietro le guglie della Corte di Velluto e le lanterne cremisi si accendono una dopo l\'altra lungo i canali. Le botteghe diurne serrano le ante, mentre nel buio dei Bassifondi si spalancano **Mercato Clandestino**, **Mercato degli Schiavi**, **Fossa delle Lotte**, **Bisca del Pegno**, **Palco del Vizio** e **Caccia Notturna**!'
        : 'La nebbia della notte si alza lenta dall\'acqua scura mentre la luce chiara del giorno riporta in strada carri e mercanti. I locali clandestini spariscono dietro porte sprangate e aprono **Bottega del Cuoio & Abiti**, **Fiera dei Mercanti** e **Gara Diurna dei Pony**!';
      setEvent('Cambio di Luce — ' + formatClock() + ' (' + currentPhaseName() + ')', chgTxt, [formatClock() + ' · ' + currentPhaseName(), nowN ? '🌙 Sottobosco Notturno Aperto' : '☀ Commerci Diurni Aperti']);
      autoSave();
      return;
    }
    if (pt.azione === 'apri_fossa_lotte') { openFossaLotteModal(); return; }
    if (pt.azione === 'apri_incarichi') { openDailyContractsModal(); return; }
    if (pt.azione === 'apri_commissioni') { openCommissionsModal(); return; }
    if (pt.azione === 'apri_fabbro') { openFabbroModal(); return; }
    if (pt.azione === 'apri_piercing_studio') { openPiercingStudioModal('pg', null); return; }
    if (pt.azione === 'apri_clinic_services') { openClinicServicesModal('pg', null); return; }
    if (pt.azione === 'relazione_vespera') { openNpcRelationModal('vespera'); return; }
    if (pt.azione === 'relazione_ottavia') { openNpcRelationModal('ottavia'); return; }
    if (pt.azione === 'apri_stalla_hucow') { openStallaHucowModal('pg'); return; }
    if (pt.azione === 'apri_lab_alchemico') { openLabAlchemicoModal(); return; }
    if (pt.azione === 'apri_bagno_turco') { openBagnoTurcoModal(); return; }
    if (pt.azione === 'apri_sala_specchi') { openSalaSpecchiModal(); return; }
    if (pt.azione === 'apri_celle_iso') { openCelleIsolamentoModal(); return; }
    if (pt.azione === 'apri_salone_vip') { openSaloneVipModal(); return; }
    if (pt.azione === 'apri_cortile_5') { openCortile5Modal(); return; }
    if (pt.azione === 'buy_prop_magazzino_darsena') { openBuyPropertyNpcModal('magazzino_darsena'); return; }
    if (pt.azione === 'buy_prop_casa_pietra') { openBuyPropertyNpcModal('casa_pietra'); return; }
    if (pt.azione === 'buy_prop_tenuta_ossidiana') { openBuyPropertyNpcModal('tenuta_ossidiana'); return; }
    if (pt.azione === 'apri_asta') { openAstaModal(); return; }
    if (pt.azione === 'apri_sissy_walk') { openSissyWalkModal(); return; }
    if (pt.azione === 'apri_dungeons') { openDungeonsModal(); return; }
    if (pt.azione === 'apri_bisca') { openBiscaModal(); return; }
    if (pt.azione === 'apri_club_vizio') { openClubVizioModal(); return; }
    if (pt.azione === 'apri_caccia_notte') { openCacciaNotteModal(); return; }
    if (pt.azione === 'apri_fiera_giorno') { openFieraGiornoModal(); return; }
    if (pt.azione === 'apri_corsa_pony') { openCorsaPonyModal(); return; }
    if (pt.azione === 'apri_covo') { openCovoModal(); return; }
    if (pt.azione === 'apri_prigioniere') { openPrisonersModal(); return; }
    if (pt.azione === 'apri_tenda') { openTendaModal(); return; }
    if (pt.azione === 'shop_ambulatorio') { openShopModal('ambulatorio', 'Ambulatorio della Cerusica — Strumenti'); return; }
    if (pt.azione === 'clinic_catalog_amb') { openClinicCatalogModal('ambulatorio'); return; }
    if (pt.azione === 'medical_dom_ambulatorio') { openMedicalSetup('ambulatorio', 'dom'); return; }
    if (pt.azione === 'medical_sub_ambulatorio') { openMedicalSetup('ambulatorio', 'sub'); return; }
    if (pt.azione === 'medical_covo') { openCovoClinicLauncher(); return; }
    if (pt.azione === 'apri_baule_covo') { openBauleModal(); return; }
    if (pt.azione === 'mondo_vivo_piazza') { openMondoVivoPiazza(); return; }
    if (pt.azione === 'apri_bacheca') { openBachecaModal(); return; }
    if (pt.azione === 'apri_mercato_schiavi') { openSlaveMarketModal(); return; }
    if (pt.azione === 'avvia_rotta_magazzino') {
      if (!hasFlag('magazzino_ripulito')) enterStoryNode('mag_tratto1');
      else travelTo('magazzino_sale');
      return;
    }
    if (pt.azione === 'avvia_rotta_ponte') {
      if (!hasFlag('ponte_liberato')) enterStoryNode('ponte_tratto1');
      else travelTo('ponte_chiuse');
      return;
    }
    if (pt.azione === 'avvia_rotta_bagni') {
      if (!hasFlag('bagni_ripuliti')) enterStoryNode('bagni_tratto1');
      else travelTo('bagni_cenere');
      return;
    }
    if (pt.azione === 'avvia_rotta_darsena') {
      if (!hasFlag('capitolo_1_completato')) enterStoryNode('darsena_tratto1');
      else travelTo('darsena_mastini');
      return;
    }

    // Default point handling
    const badges = applyPointEffects(pt.effetti);
    if (pt.esito) {
      addLog(pt.titolo + ': ' + pt.esito.replace(/\*/g, '').slice(0, 120));
      setEvent(pt.titolo, pt.esito, badges, false);
    }
    if (pt.vai_a) {
      if (!pt.esito) activeEvent = null;
      travelTo(pt.vai_a);
    } else {
      autoSave();
      renderHub();
    }
  }

  // ---------------- V9.1 TACTICAL COMBAT ARENA (VOGLIA TIERS · ABITI · POSTURA · COMBO · SERA · FUGA) ----------------
  const CLOTHES_ORDER = ['Coperto', 'Scomposto', 'Esposto'];

  function vogliaTier(lib, mx) {
    const pct = (lib / Math.max(1, mx)) * 100;
    const stance = currentStance();
    const skVt = (typeof getSkillBonuses === 'function') ? getSkillBonuses() : {};
    if (stance === 'sub') {
      const subThr = Math.max(45, 66 - (skVt.earlySub || 0));
      const exEp = (skVt.subEpPct || 0) / 100;
      const exHp = skVt.subRegenHp || 0;
      const exMp = skVt.subRegenMp || 0;
      if (pct >= 100) return { id: 'sub_edge100', label: '100% EDGING (+' + Math.round((0.75 + exEp) * 100) + '% EP, -35% Danni)', cls: 'hot', epMult: 1.75 + exEp, defMult: 1.25, dmgTakenMult: 0.65, regenHp: 6 + exHp, regenMp: 5 + exMp };
      if (pct >= subThr) return { id: 'subspace', label: 'SUBSPACE (+' + Math.round((0.55 + exEp) * 100) + '% EP, -30% Danni, Rigenera)', cls: 'ok', epMult: 1.55 + exEp, defMult: 1.20, dmgTakenMult: 0.70, regenHp: 6 + exHp, regenMp: 5 + exMp };
      if (pct >= 26)  return { id: 'sub_warm',    label: 'Ricettivo (+20% EP)', cls: 'warn',   epMult: 1.20, defMult: 1.00, dmgTakenMult: 1.00, regenHp: 0, regenMp: 0 };
      return { id: 'sub_cold', label: 'FREDDO (-25% EP, +30% Danni Subiti!)', cls: 'danger', epMult: 0.75, defMult: 0.75, dmgTakenMult: 1.30, regenHp: 0, regenMp: 0 };
    }
    if (pct >= 100) return { id: 'culmine', label: 'AL CULMINE (100%)', cls: 'danger', epMult: 1.50, defMult: 0.60, dmgTakenMult: 1.00, regenHp: 0, regenMp: 0 };
    if (pct >= 75)  return { id: 'filo',    label: 'Sul Filo (+45% EP, -30% DEF)', cls: 'hot', epMult: 1.45, defMult: 0.70, dmgTakenMult: 1.00, regenHp: 0, regenMp: 0 };
    if (pct >= 40)  return { id: 'acceso',  label: 'Acceso (+25% EP, -15% DEF)', cls: 'warn', epMult: 1.25, defMult: 0.85, dmgTakenMult: 1.00, regenHp: 0, regenMp: 0 };
    return { id: 'lucido', label: 'Lucido', cls: 'ok', epMult: 1.00, defMult: 1.00, dmgTakenMult: 1.00, regenHp: 0, regenMp: 0 };
  }

  function initialPlayerClothes() {
    const torOk = state.equip.torace && !isEquipSlotDamaged('torace');
    const gamOk = state.equip.gambe && !isEquipSlotDamaged('gambe');
    if (torOk && gamOk) return 'Coperto';
    if (state.equip.torace || state.equip.gambe || state.equip.intimo) return 'Scomposto';
    return 'Esposto';
  }

  function downgradeClothes(cur) {
    const idx = CLOTHES_ORDER.indexOf(cur);
    return CLOTHES_ORDER[Math.min(CLOTHES_ORDER.length - 1, Math.max(0, idx) + 1)];
  }

  function clothesLibMult(st) {
    if (st === 'Coperto') return 0.6;
    if (st === 'Esposto') return 1.45;
    return 1.0;
  }

  function forceEnemyItemOnPlayer(enemyObj) {
    const pool = enemyObj.oggetti_nemico || [];
    if (!pool.length) return null;
    const candidates = pool.filter(id => {
      const it = CAT_MAP[id];
      return it && !state.equip[it.slot];
    });
    if (!candidates.length) return null;
    const pickId = candidates[Math.floor(Math.random() * candidates.length)];
    const it = CAT_MAP[pickId];
    state.equip[it.slot] = it.id;
    if (it.slot === 'castita' && state.combat) state.chastityKeyHolder = 'enemy:' + state.combat.id;
    return it;
  }

  function openCombatIntro(id, bonus) {
    openCombatPrelude(id, bonus);
  }

  function buildDynamicPrelude(def) {
    const h = STORY.hubs[state.hub];
    const hName = h ? h.nome : 'i Bassifondi';
    const eDesc = (def.nemici || []).map(e => {
      const w = e.arma && CAT_MAP[e.arma] ? CAT_MAP[e.arma].nome : 'armi da strada';
      return '**' + e.nome + '** (armat' + (e.genere === 'donna' ? 'a' : 'o') + ' di *' + w + '*)';
    }).join(' e ');
    return {
      titolo: def.nome || 'Avvicinamento allo Scontro',
      tag: 'Preludio · ' + hName,
      intro: 'Ti fai largo nell\'aria pesante di **' + hName + '** mentre le voci intorno calano di colpo. Davanti a te si parano ' + eDesc + ', squadrando senza pudore la tua postura, il tuo collo e ogni centimetro della tua pelle.\n\n' + (def.intro_lotta || def.descrizione || 'La tensione si taglia col coltello: bastano due passi ancora perché lo scontro esploda in piena regola.'),
      dom_prose: 'Avanzi senza concedere un centimetro di spazio, imponendo la tua voce e il tuo sguardo freddo finché la loro prima linea non esita sbilanciata!',
      sub_prose: 'Rallenti con un sorriso provocante e le labbra socchiuse, attirando subito i loro occhi carichi di fame sul tuo corpo e accendendo la tensione erotica ancora prima del primo contatto!',
      strike_prose: 'Tagli corto alle parole e scatti avanti per prim{o/a} brandendo **{W}**, strappando stoffa e vantaggio prima che riescano a chiudere la guardia!'
    };
  }

  function openCombatPrelude(id, bonus) {
    const def = STORY.scontri[id];
    if (!def) return;
    const pre = (PRELUDES && PRELUDES[id]) ? PRELUDES[id] : buildDynamicPrelude(def);
    state.activePrelude = { id, bonus: bonus ? clone(bonus) : null, pre };
    const eBadges = (def.nemici || []).map(e => {
      const w = e.arma && CAT_MAP[e.arma] ? ' · ⚔ ' + CAT_MAP[e.arma].nome : '';
      return e.nome.split(',')[0] + ' Lv.' + e.livello + w;
    });
    pushFeed({ kind: 'divider', text: '✦ ' + (pre.titolo || def.nome).toUpperCase() + ' ✦' });
    pushFeed({ kind: 'story', title: pre.titolo || def.nome, tag: pre.tag || 'Preludio Scontro', text: pre.intro, badges: eBadges });
    autoSave();
    renderHub();
  }

  function renderActivePreludePanel() {
    const ap = state.activePrelude;
    if (!ap) return;
    const def = STORY.scontri[ap.id];
    const pre = ap.pre;
    const wName = playerWeaponLabel();
    $('node-choices-lbl').textContent = 'Scegli come ingaggiare — ' + (def ? def.nome : 'Scontro');
    $('node-step-badge').textContent = 'Preludio';
    const grid = $('node-choices-grid');
    grid.innerHTML = '';

    const opts = [
      { key: 'dom', cls: 'is-spicy', title: '👑 Approccio Dominante & Intimidatorio', sub: '+3 Dom · Primo avversario Sbilanciato e scosso (-6 HP) · Apri col tab Dom' },
      { key: 'sub', cls: 'is-spicy', title: '🔥 Provocazione Erotica & Sguardo da Preda', sub: '+14 Tua Voglia · +14 Libido a tutti i nemici · -3 Dom · Tensione carnale immediata' },
      { key: 'strike', cls: '', title: '⚔ Scatto a Sorpresa con ' + wName, sub: 'Colpo d\'apertura (-10 HP al bersaglio) · Lacera gli abiti (Scomposto)' },
      { key: 'back', cls: '', title: '← Indietreggia & Preparati Meglio', sub: ap.bonus && ap.bonus.pitMeta && ap.bonus.pitMeta.entry ? 'Rimborsa la quota (' + ap.bonus.pitMeta.entry + ' Oro) e torna all\'Hub' : 'Torna indietro senza iniziare lo scontro' }
    ];

    opts.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'node-choice-card ' + opt.cls;
      btn.innerHTML =
        '<span class="nc-letter">' + (LETTERS[idx] || (idx + 1)) + '</span>' +
        '<span class="nc-body"><span class="nc-title">' + esc(opt.title) + '</span><span class="nc-sub">' + esc(opt.sub) + '</span></span>';
      btn.onclick = () => {
        sfx('click');
        state.activePrelude = null;
        if (opt.key === 'back') {
          if (ap.bonus && ap.bonus.pitMeta && ap.bonus.pitMeta.entry) {
            state.stats.oro += ap.bonus.pitMeta.entry;
            toast('Quota rimborsata (+' + ap.bonus.pitMeta.entry + ' Oro).');
          }
          pushFeed({ kind: 'choice', text: 'Indietreggia e preparati meglio' });
          pushFeed({ kind: 'story', title: 'Ritirata Tattica', text: 'Fai un passo indietro prima che le mani arrivino alle armi: meglio controllare la borsa, l\'equipaggiamento e l\'energia prima di tornare all\'attacco.' });
          autoSave();
          renderHub();
          return;
        }
        const b = ap.bonus ? clone(ap.bonus) : {};
        if (opt.key === 'dom') {
          state.stats.dom_sub = clamp(state.stats.dom_sub + 3, -50, 50);
          b.hp_delta = (b.hp_delta || 0) - 6;
          b.start_unbalanced = true;
          b.prelude_prose = (pre.dom_prose || '').replace(/\{W\}/g, wName);
          b.prelude_choice = '👑 Approccio Dominante';
          b.start_tab = 'dom';
        } else if (opt.key === 'sub') {
          state.stats.dom_sub = clamp(state.stats.dom_sub - 3, -50, 50);
          state.stats.libido = clamp(state.stats.libido + 14, 0, state.stats.libido_max);
          b.lib_delta = (b.lib_delta || 0) + 14;
          b.prelude_prose = (pre.sub_prose || '').replace(/\{W\}/g, wName);
          b.prelude_choice = '🔥 Provocazione Erotica / Sub';
          b.start_tab = 'sub';
        } else if (opt.key === 'strike') {
          b.hp_delta = (b.hp_delta || 0) - 10;
          b.strip_first = true;
          b.prelude_prose = (pre.strike_prose || '').replace(/\{W\}/g, wName);
          b.prelude_choice = '⚔ Scatto a Sorpresa con ' + wName;
          b.start_tab = 'fisico';
        }
        startCombat(ap.id, b);
      };
      grid.appendChild(btn);
    });
  }

  function addCombatLog(kind, text, title, badges, genere) {
    if (!state.combat) return;
    if (kind === 'sep') {
      pushFeed({ kind: 'divider', text: text });
    } else {
      pushFeed({ kind: kind || 'story', title: title || '', text: text, badges: badges || [], genere: genere });
    }
  }

  function startCombat(id, bonus) {
    const def = STORY.scontri[id];
    if (!def) return;
    const enemies = def.nemici.map((e, idx) => {
      let startHp = e.hp_max;
      let startLib = 0;
      const startSt = [];
      if (bonus) {
        if (typeof bonus.hp_delta === 'number') startHp = clamp(startHp + bonus.hp_delta, 10, e.hp_max);
        if (typeof bonus.lib_delta === 'number') startLib = clamp(startLib + bonus.lib_delta, 0, e.libido_max - 5);
        if (bonus.legato && idx === 0) startSt.push({ nome: fixGender('Legata', e.genere || 'donna'), turni: bonus.legato });
      }
      return {
        nome: e.nome, livello: e.livello, genere: e.genere || 'donna',
        ruolo: e.ruolo || 'Combattente',
        arma: e.arma || null,
        abiti: (bonus && bonus.strip_first && idx === 0) ? downgradeClothes(e.abiti || 'Coperto') : (e.abiti || 'Coperto'),
        postura: (bonus && (bonus.start_unbalanced || bonus.hp_delta || bonus.legato) && idx === 0) ? 'Sbilanciato' : 'In piedi',
        oggetti_nemico: e.oggetti_nemico || [],
        hp: startHp, hp_max: e.hp_max, libido: startLib, libido_max: e.libido_max,
        atk: e.atk, def: e.def, ep: e.erotic_pwr,
        debolezze: e.debolezze || [], resistenze: e.resistenze || [],
        attacchi: e.attacchi || [], mosse_erotiche: e.mosse_erotiche || [],
        usedMoves: [],
        statuses: startSt, prepared: false, culmine: false, defDown: 0, ko: false
      };
    });
    state.combat = {
      id: def.id,
      turn: 1,
      enemies,
      targetIdx: 0,
      playerClothes: (bonus && bonus.pitMeta && bonus.pitMeta.mode === 'naked') ? 'Esposto' : initialPlayerClothes(),
      playerPosture: (bonus && bonus.pitMeta && bonus.pitMeta.mode === 'handicap') ? 'Bloccato' : 'In piedi', // In piedi | Sbilanciato | Bloccato | In ginocchio
      defending: false,
      seraCharge: state.sera.sveglia ? 2 : 0, // pronta ogni 2 turni
      seraBuffNext: false,
      sottomessaUsed: false,
      activeContact: null,
      pinCooldown: 0,
      removedClothes: [],
      lentItems: [],
      pitMeta: (bonus && bonus.pitMeta) ? clone(bonus.pitMeta) : null,
      dailyContractMeta: (bonus && bonus.dailyContractMeta) ? clone(bonus.dailyContractMeta) : null,
      dungeonMeta: (bonus && bonus.dungeonMeta) ? clone(bonus.dungeonMeta) : null,
      partyUnits: getActivePartyMembers().map(p => ({
        id: p.id, nome: p.nome, genere: p.genere || 'donna', rango: p.rango,
        obbedienza: p.obbedienza || 45,
        hp: 45 + (p.forza || 10) * 3 + ((p.clinicMods && p.clinicMods.bonusHp) || 0), hp_max: 45 + (p.forza || 10) * 3 + ((p.clinicMods && p.clinicMods.bonusHp) || 0),
        libido: Math.min(40, Math.round((p.voglia || 20) * 0.4)), libido_max: 80,
        atk: Math.max(8, p.forza || 10), mag: Math.max(6, p.magia || 8),
        postura: 'In piedi', acted: false, ko: false, fled: false
      })),
      log: [],
      ended: null
    };
    combatTab = (bonus && bonus.start_tab) ? bonus.start_tab : ((currentStance() === 'sub') ? 'sub' : 'dom');
    mobCombatTab = 'arena';
    setMobCombatTab('arena');
    if (bonus && bonus.prelude_choice) pushFeed({ kind: 'choice', text: bonus.prelude_choice });
    pushFeed({ kind: 'divider', text: '⚔ SCONTRO · ' + def.nome + ' · TURNO 1 ⚔' });
    const startText = (bonus && bonus.prelude_prose)
      ? bonus.prelude_prose
      : (def.descrizione + (state.sera.sveglia ? '\nSera sfreccia accanto al tuo orecchio: «Scegli il bersaglio, strappa gli abiti e usa anche gli oggetti dalla Borsa se serve!»' : ''));
    pushFeed({ kind: 'story', title: def.nome, tag: 'Inizio Scontro', text: startText });
    setMusic('combat');
    sfx('hit');
    autoSave();
    renderHub();
  }


  function pickEnemyMoveFromLibrary(en, isBoss) {
    const pools = (ENEMY_MOVES && ENEMY_MOVES.pools) ? ENEMY_MOVES.pools : null;
    if (!pools) {
      const fallback = (en.attacchi || []).concat(en.mosse_erotiche || []);
      return fallback[Math.floor(Math.random() * fallback.length)];
    }
    const isMan = en.genere === 'uomo';
    const sexOk = isSexualTargetAllowed(en.genere);
    const cncForce = isCncForcedForEnemy(en.genere);
    let list = [];
    if (!sexOk && !cncForce && NONSEX_ENEMY_MOVES) {
      // Strict non-sexual BDSM/physical pool only!
      list = [].concat(isMan ? (NONSEX_ENEMY_MOVES.uomo_nonsex || []) : (NONSEX_ENEMY_MOVES.donna_nonsex || []));
      list = list.concat(isMan ? (pools.uomo_phys || []) : (pools.donna_phys || []));
    } else if (cncForce) {
      // CNC enabled: alternate non-sex brutality/bdsm with forced erotic moves (more erotic when player is pinned!)
      const pinned = state.combat && (state.combat.playerPosture === 'Bloccato' || state.combat.playerPosture === 'In ginocchio');
      list = list.concat(isMan ? (NONSEX_ENEMY_MOVES ? NONSEX_ENEMY_MOVES.uomo_nonsex : []) : (NONSEX_ENEMY_MOVES ? NONSEX_ENEMY_MOVES.donna_nonsex : []));
      if (pinned || Math.random() < 0.45) {
        list = list.concat(isMan ? (pools.uomo_erotic || []) : (pools.donna_erotic || []));
      }
      if (isBoss || en.ruolo === 'Boss') list = list.concat(pools.boss_moves || []);
      list = list.concat(isMan ? (pools.uomo_phys || []) : (pools.donna_phys || []));
    } else {
      list = [].concat(en.attacchi || [], en.mosse_erotiche || []);
      if (isBoss || en.ruolo === 'Boss') list = list.concat(pools.boss_moves || []);
      if (en.ruolo === 'Arcanista') list = list.concat(pools.arcanista_magic || []);
      list = list.concat(isMan ? (pools.uomo_erotic || []) : (pools.donna_erotic || []));
      list = list.concat(isMan ? (pools.uomo_bdsm || []) : (pools.donna_bdsm || []));
      list = list.concat(isMan ? (pools.uomo_phys || []) : (pools.donna_phys || []));
    }

    // Filter out recently used moves on this enemy so combat stays super fresh!
    en.usedMoves = en.usedMoves || [];
    let fresh = list.filter(m => !en.usedMoves.includes(m.nome));
    if (!fresh.length) { en.usedMoves = []; fresh = list; }

    // Weight towards erotic/bdsm if player is at high Voglia or enemy is Provocatore
    if ((state.combat && state.combat.pinCooldown > 0) || en.ruolo === 'Bloccante') {
      const nonPin = fresh.filter(m => !m.stato);
      if (nonPin.length && Math.random() < 0.75) fresh = nonPin;
    }
    if (en.ruolo === 'Arcanista' && Math.random() < 0.55) {
      const mag = fresh.filter(m => m.tipo === 'Ombra');
      if (mag.length) fresh = mag;
    } else if (en.ruolo === 'Bloccante' && Math.random() < 0.50) {
      const phys = fresh.filter(m => m.tipo === 'Fisico');
      if (phys.length) fresh = phys;
    } else if ((state.stats.libido >= 70 || en.ruolo === 'Provocatore') && Math.random() < 0.55) {
      const spicy = fresh.filter(m => m.tipo === 'Piacere');
      if (spicy.length) fresh = spicy;
    }
    const chosen = fresh[Math.floor(Math.random() * fresh.length)];
    en.usedMoves.push(chosen.nome);
    if (en.usedMoves.length > 12) en.usedMoves.shift();
    return chosen;
  }

  function renderContextualCombatBar() {
    const bar = $('arena-context-bar');
    if (!bar) return;
    const c = state.combat;
    if (!c || c.ended || !c.activeContact || !ENEMY_MOVES || !ENEMY_MOVES.contextual_player_moves) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    const en = c.enemies[c.activeContact.enemyIdx];
    if (!en || en.ko) {
      c.activeContact = null;
      bar.classList.add('hidden');
      return;
    }
    const moves = ENEMY_MOVES.contextual_player_moves[c.activeContact.type];
    if (!moves || !moves.length) {
      bar.classList.add('hidden');
      return;
    }
    const N = en.nome.split(',')[0];
    bar.classList.remove('hidden');
    bar.innerHTML =
      '<div class="ctx-head">🔥 Contatto Attivo con ' + esc(N) + ' — Reazioni Contestuali:</div>' +
      '<div class="ctx-grid">' + moves.map(cm =>
        '<button type="button" class="ctx-btn" data-ctx-id="' + cm.id + '"><b>' + esc(cm.nome) + '</b><small>' + esc(cm.sub) + '</small></button>'
      ).join('') + '</div>';

    bar.querySelectorAll('[data-ctx-id]').forEach(b => {
      b.onclick = () => {
        const cm = moves.find(x => x.id === b.dataset.ctxId);
        if (!cm) return;
        execContextualMove(cm, en);
      };
    });
  }

  function execContextualMove(cm, en) {
    const c = state.combat;
    if (!c || !en) return;
    const N = en.nome.split(',')[0];
    pushFeed({ kind: 'choice', text: cm.nome + ' (' + N + ')' });
    const badges = [];
    if (cm.pLib) { state.stats.libido = clamp(state.stats.libido + cm.pLib, 0, state.stats.libido_max); badges.push('+' + cm.pLib + ' Voglia'); }
    if (cm.ds) { state.stats.dom_sub = clamp(state.stats.dom_sub + cm.ds, -50, 50); badges.push((cm.ds > 0 ? '+' : '') + cm.ds + ' Dom/Sub'); }
    if (cm.eHp) { en.hp = Math.max(0, en.hp - cm.eHp); badges.push('-' + cm.eHp + ' HP ' + N); }
    const isSubCtx = (cm.ds || 0) < 0;
    const isSubSt = currentStance() === 'sub';
    const ctxLib = cm.eLib ? Math.round(cm.eLib * (isSubSt && isSubCtx ? 1.45 : 1.0)) : 0;
    const wasCulm = en.culmine;
    if (ctxLib) { en.libido = Math.min(en.libido_max, en.libido + ctxLib); badges.push('+' + ctxLib + ' Libido ' + N + (isSubSt && isSubCtx ? ' [Bonus SUB!]' : '')); }
    if (cm.sbilancia) { en.postura = 'Sbilanciato'; badges.push(N + ' Sbilanciato'); }
    if (cm.clear) { c.activeContact = null; if (c.playerPosture !== 'In piedi') { c.playerPosture = 'In piedi'; c.pinCooldown = 3; } badges.push('Contatto Spezzato!'); }
    if (isSubCtx) {
      const cType = c.activeContact ? c.activeContact.type : '';
      const areaMap = { facesit_figa: 'servizio', ginocchio_bocca: 'gola', pacco_faccia: 'gola', piegato_tavolo: 'anale', spanking_aperto: 'dolore', guinzaglio_stretto: 'bondage', vincolo_muro: 'bondage', mani_inguine: 'edging', petto_schiacciato: 'servizio' };
      awardPgSubTrain(areaMap[cType] || 'servizio', 30, badges);
    }

    const prose = (Array.isArray(cm.proses) && cm.proses.length)
      ? pickFreshScene(cm.proses, 'ctx_' + cm.id, { N }, en.genere)
      : resolveGen(cm.prose.replace(/\{N\}/g, N), en.genere);
    if (en.hp <= 0) { en.ko = true; badges.push(N + ' KO!'); }
    else if (wasCulm && ctxLib > 0) { en.ko = true; badges.push(N + ' SVUOTAT' + (en.genere === 'donna' ? 'A' : 'O') + ': KO!'); }
    else if (en.libido >= en.libido_max && !en.culmine) { en.culmine = true; badges.push('AL CULMINE!'); }
    addCombatLog('player', prose, 'Reazione Contestuale → ' + N, badges, en.genere);

    if (c.enemies.every(x => x.ko)) {
      c.ended = 'vittoria';
      c.activeContact = null;
      addCombatLog('sera', '**Vittoria!** Hai piegato tutti gli avversari in campo. Prosegui dal pannello a destra per la scena post-scontro.', 'Scontro Vinto');
      renderHud(); renderCombat(); autoSave(); return;
    }
    // Trigger enemy turn smoothly via a lightweight pass
    runEnemyTurnPhase();
  }


  function renderCombatPartyBar() {
    const bar = $('arena-party-bar');
    const c = state.combat;
    if (!bar || !c || !c.partyUnits || !c.partyUnits.length) {
      if (bar) { bar.classList.add('hidden'); bar.innerHTML = ''; }
      return;
    }
    bar.classList.remove('hidden');
    bar.innerHTML = c.partyUnits.map((u, idx) => {
      const N = u.nome.split(',')[0];
      const hpPct = Math.round((u.hp / u.hp_max) * 100);
      const libPct = Math.round((u.libido / u.libido_max) * 100);
      const statusTxt = u.fled ? 'FUGGITA!' : u.ko ? 'KO / ESAUSTA' : (u.postura !== 'In piedi' ? u.postura.toUpperCase() : (u.acted ? 'Agito' : 'Pronta!'));
      const canAct = !c.ended && !u.ko && !u.fled && !u.acted;
      return '<div class="party-card' + (u.ko || u.fled ? ' is-ko' : '') + (u.postura !== 'In piedi' ? ' is-pinned' : '') + '">' +
        '<div class="m-row"><strong>⛓ ' + esc(N) + '</strong><span class="pill-muted" style="display:inline-flex">' + esc(statusTxt) + '</span></div>' +
        '<div class="party-bars">' +
          '<div>HP ' + u.hp + '/' + u.hp_max + '<div class="s-bar"><i class="b-hp" style="width:' + hpPct + '%"></i></div></div>' +
          '<div>LIB ' + u.libido + '/' + u.libido_max + '<div class="s-bar"><i class="b-lib" style="width:' + libPct + '%"></i></div></div>' +
        '</div>' +
        (canAct ? '<div class="party-acts">' +
          '<button type="button" class="btn-sm" data-pu="' + idx + '" data-pa="atk">⚔ Colpisci</button>' +
          '<button type="button" class="btn-sm pink" data-pu="' + idx + '" data-pa="erotic">🔥 Distrai/Eccita</button>' +
          '<button type="button" class="btn-sm ok" data-pu="' + idx + '" data-pa="assist">🛡 Aiuta PG</button>' +
        '</div>' : '') +
      '</div>';
    }).join('');

    bar.querySelectorAll('[data-pu]').forEach(b => b.onclick = () => {
      execPartyUnitAction(Number(b.dataset.pu), b.dataset.pa);
    });
  }

  function execPartyUnitAction(uIdx, act) {
    const c = state.combat;
    if (!c || c.ended) return;
    const u = c.partyUnits[uIdx];
    const target = c.enemies[c.targetIdx] && !c.enemies[c.targetIdx].ko ? c.enemies[c.targetIdx] : c.enemies.find(x => !x.ko);
    if (!u || u.ko || u.fled || u.acted || !target) return;
    u.acted = true;
    const U = u.nome.split(',')[0];
    const N = target.nome.split(',')[0];

    if (u.rango !== 'sottomessa' && u.obbedienza < 65 && Math.random() < (0.28 - u.obbedienza * 0.003)) {
      if (Math.random() < 0.45) {
        u.fled = true;
        addCombatLog('enemy', '⛓ **' + U + '** approfitta del caos dello scontro, sfila la corda e scappa via nei vicoli!', 'Ribellione Prigioniera', ['Fuggita!']);
      } else {
        addCombatLog('enemy', '**' + U + '** esita e si rifiuta di ubbidire al tuo ordine ringhiandoti contro!', 'Disobbedienza', ['Turno perso']);
      }
      renderCombat(); autoSave(); return;
    }

    if (act === 'atk') {
      const dmg = Math.max(6, Math.round(u.atk * 1.15 - target.def * 0.35));
      target.hp = Math.max(0, target.hp - dmg);
      const badges = ['-' + dmg + ' HP ' + N];
      if (target.hp <= 0) { target.ko = true; badges.push(N + ' KO!'); }
      addCombatLog('player', '**' + U + '** scatta al tuo fianco colpendo **' + N + '** con un affondo deciso che apre la sua guardia!', 'Compagna: ' + U, badges);
    } else if (act === 'erotic') {
      const lib = Math.max(10, Math.round(u.mag * 1.6));
      target.libido = Math.min(target.libido_max, target.libido + lib);
      target.abiti = downgradeClothes(target.abiti);
      const badges = ['+' + lib + ' Libido ' + N, 'Abiti → ' + target.abiti];
      if (target.libido >= target.libido_max && !target.culmine) { target.culmine = true; badges.push('AL CULMINE!'); }
      addCombatLog('sera', '**' + U + '** si stringe addosso a **' + N + '** strappandogli i vestiti e stuzzicandol' + (target.genere === 'donna' ? 'a' : 'o') + ' sfacciatamente per aprire un varco a te!', 'Combo Compagna: ' + U, badges);
    } else {
      c.playerPosture = 'In piedi'; c.pinCooldown = Math.max(c.pinCooldown || 0, 2);
      state.stats.hp = clamp(state.stats.hp + 12, 1, state.stats.hp_max);
      addCombatLog('sera', '**' + U + '** si frappone tra te e i nemici, ti libera da ogni presa e ti fa riprendere subito fiato!', 'Supporto: ' + U, ['+12 HP', 'Postura Libera']);
    }
    if (c.enemies.every(x => x.ko)) {
      c.ended = 'vittoria';
      addCombatLog('sera', '**Vittoria di Squadra!** Tu e le tue compagne avete piegato tutti i nemici!', 'Scontro Vinto');
    }
    renderHud(); renderCombat(); autoSave();
  }

  function allPlayerMoves() {
    const base = STORY.mosse_base;
    const extra = Object.values(STORY.mosse_sbloccabili).filter(m => state.mosse.includes(m.id));
    return base.concat(extra);
  }

  function renderCombat() {
    const c = state.combat;
    if (!c) return;
    const def = STORY.scontri[c.id];
    $('arena-title').textContent = def.nome;
    $('arena-turn').textContent = 'Turno ' + c.turn;

    if (c.enemies[c.targetIdx] && c.enemies[c.targetIdx].ko) {
      const alive = c.enemies.findIndex(x => !x.ko);
      if (alive >= 0) c.targetIdx = alive;
    }

    // 1. Player Tactical Status Strip
    const vt = vogliaTier(state.stats.libido, state.stats.libido_max);
    const pMods = calcEquipMods(state.equip);
    const postCls = (c.playerPosture === 'Bloccato' || c.playerPosture === 'In ginocchio') ? 'danger' : c.playerPosture === 'Sbilanciato' ? 'warn' : 'ok';
    const clCls = c.playerClothes === 'Esposto' ? 'hot' : c.playerClothes === 'Scomposto' ? 'warn' : 'ok';
    const curSt = currentStance();
    $('arena-player-state').innerHTML =
      '<span class="stance-pill is-' + curSt + '">' + curSt.toUpperCase() + '</span>' +
      '<span class="t-pill ' + vt.cls + '">Voglia: ' + vt.label + '</span>' +
      '<span class="t-pill ' + clCls + '">Abiti: ' + c.playerClothes + '</span>' +
      '<span class="t-pill ' + postCls + '">Postura: ' + c.playerPosture + '</span>' +
      '<span class="weapon-pill">⚔ ' + esc(playerWeaponLabel()) + '</span>' +
      (pMods.castita ? '<span class="t-pill hot">Castità Chiusa</span>' : '') +
      (pMods.silenzio ? '<span class="t-pill danger">Imbavagliato (No Magie)</span>' : '') +
      (c.seraBuffNext ? '<span class="t-pill warn">✦ Fiamma di Sera (+40% prossima mossa)</span>' : '');

    // 2. Sera Active Support Bar + Sottomessa Support
    const supBar = $('arena-support-bar');
    const hasSott = state.prigioniere.some(p => p.rango === 'sottomessa');
    if (!c.ended && (state.sera.sveglia || hasSott)) {
      supBar.classList.remove('hidden');
      const skSr = getSkillBonuses();
      const seraNeed = skSr.seraFast ? 1 : 2;
      const seraCostMp = skSr.seraCostMp || 0;
      const seraReady = state.sera.sveglia && c.seraCharge >= seraNeed && state.stats.mp >= seraCostMp;
      let supHtml = '';
      if (state.sera.sveglia) {
        const sfd = getSeraFormDef();
        supHtml += '<span class="support-label">' + sfd.ico + ' Sera (' + (seraReady ? 'PRONTA!' : 'Carica ' + c.seraCharge + '/' + seraNeed) + (seraCostMp ? ' · ' + seraCostMp + ' MP' : '') + ')</span>' +
          '<div class="chip-row">' +
            '<button type="button" class="btn-sm pink" id="sera-free"' + (seraReady ? '' : ' disabled') + '>Spezza Vincoli</button>' +
            '<button type="button" class="btn-sm pink" id="sera-distract"' + (seraReady ? '' : ' disabled') + '>Distrai Bersaglio</button>' +
            '<button type="button" class="btn-sm pink" id="sera-flame"' + (seraReady ? '' : ' disabled') + '>Fiamma (+40% &amp; Slaccia)</button>' +
          '</div>';
      }
      if (hasSott) {
        const sott = state.prigioniere.find(p => p.rango === 'sottomessa');
        supHtml += '<button type="button" class="btn-sm ok" id="sott-help"' + (c.sottomessaUsed ? ' disabled' : '') + '>★ Supporto ' + esc(sott.nome.split(',')[0]) + (c.sottomessaUsed ? ' (Usato)' : ' (+30 HP &amp; Sbilancia)') + '</button>';
      }
      supBar.innerHTML = supHtml;

      const applySeraSkillCostHeal = (badges) => {
        const skS = getSkillBonuses();
        if (skS.seraCostMp) state.stats.mp = Math.max(0, state.stats.mp - skS.seraCostMp);
        if (skS.seraHeal) { state.stats.hp = clamp(state.stats.hp + skS.seraHeal, 1, state.stats.hp_max); badges.push('+' + skS.seraHeal + ' HP'); }
        if (skS.seraMp) { state.stats.mp = clamp(state.stats.mp + skS.seraMp, 0, state.stats.mp_max); badges.push('+' + skS.seraMp + ' MP'); }
      };
      if ($('sera-free')) $('sera-free').onclick = () => {
        c.seraCharge = 0;
        c.playerPosture = 'In piedi';
        const sb = ['Postura: In piedi'];
        applySeraSkillCostHeal(sb);
        const poolFree = (SERA_DEMON && SERA_DEMON.battle_support && SERA_DEMON.battle_support.free) || (COMBAT_LAYERS.sera_support && COMBAT_LAYERS.sera_support.free);
        addCombatLog('sera', pickFreshScene(poolFree, 'sr_free', {}, state.genere) || '**Sera** cresce in forma demoniaca e spezza i vincoli con la coda prensile: torni **In piedi**!', '🦇 Sera — Spezza Vincoli', sb);
        renderCombat();
      };
      if ($('sera-distract')) $('sera-distract').onclick = () => {
        const en = c.enemies[c.targetIdx];
        if (!en || en.ko) return;
        c.seraCharge = 0;
        en.postura = 'Sbilanciato';
        en.statuses.push({ nome: 'Shock', turni: 1 });
        addCombatLog('sera', pickFreshScene(COMBAT_LAYERS.sera_support && COMBAT_LAYERS.sera_support.distract, 'sr_dist', { N: en.nome.split(',')[0] }, en.genere) || ('**Sera** distrae **' + en.nome + '**: Shock (1t)!'), '✦ Sera — Distrazione', ['Shock (1t)', 'Sbilanciato']);
        renderCombat();
      };
      if ($('sera-flame')) $('sera-flame').onclick = () => {
        const en = c.enemies[c.targetIdx];
        if (!en || en.ko) return;
        c.seraCharge = 0;
        c.seraBuffNext = true;
        en.abiti = downgradeClothes(en.abiti);
        addCombatLog('sera', pickFreshScene(COMBAT_LAYERS.sera_support && COMBAT_LAYERS.sera_support.flame, 'sr_flm', { N: en.nome.split(',')[0], CL: en.abiti }, en.genere) || ('**Sera** accende il Marchio (+40%) e slaccia **' + en.nome + '**!'), '✦ Sera — Fiamma Scarlatta', ['+40% Prossima Mossa', 'Abiti → ' + en.abiti]);
        renderCombat();
      };
      if ($('sott-help')) $('sott-help').onclick = () => {
        const en = c.enemies[c.targetIdx];
        c.sottomessaUsed = true;
        state.stats.hp = clamp(state.stats.hp + 30, 1, state.stats.hp_max);
        if (en && !en.ko) en.postura = 'Sbilanciato';
        addCombatLog('sera', 'La tua Sottomessa interviene al tuo fianco: recuperi **+30 HP** e sbilanci **' + (en ? en.nome : 'il nemico') + '**!');
        renderHud(); renderCombat();
      };
    } else {
      supBar.classList.add('hidden');
    }

    // Mobile last-turn recap right inside Arena tab
    const mlt = $('mob-last-turn');
    if (mlt) {
      const lastCard = (state.storyFeed || []).slice().reverse().find(x => x.kind === 'enemy' || x.kind === 'player' || x.kind === 'sera' || x.kind === 'story');
      if (lastCard && lastCard.text) {
        mlt.classList.remove('hidden');
        const snippet = resolveGen(lastCard.text).replace(/\*\*/g, '').replace(/\*/g, '').replace(/\n+/g, ' ');
        mlt.innerHTML = '<strong>' + esc(lastCard.title || 'Ultimo Turno') + ':</strong> ' + esc(snippet.slice(0, 175)) + (snippet.length > 175 ? '…' : '') + '<small>Tocca per leggere tutta la Cronaca Lotta ▸</small>';
        mlt.onclick = () => setMobCombatTab('log');
      } else {
        mlt.classList.add('hidden');
      }
    }
    renderCombatPartyBar();
    renderContextualCombatBar();
    // 3. Enemy Cards (Role, Clothes, Posture, HP, Libido)
    const eWrap = $('arena-enemies');
    eWrap.innerHTML = '';
    c.enemies.forEach((en, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'enemy-card' + (idx === c.targetIdx ? ' selected' : '') + (en.ko ? ' ko' : '');
      const hpPct = clamp((en.hp / en.hp_max) * 100, 0, 100);
      const lbPct = clamp((en.libido / en.libido_max) * 100, 0, 100);
      const stTxt = en.statuses.map(s => fixGender(s.nome, en.genere) + '(' + s.turni + 't)').join(', ');
      const rCls = en.ruolo === 'Provocatore' ? 'r-prov' : en.ruolo === 'Arcanista' ? 'r-arc' : en.ruolo === 'Boss' ? 'r-boss' : '';
      card.innerHTML =
        '<div class="m-row"><strong>' + (idx === c.targetIdx && !en.ko ? '🎯 ' : '') + esc(en.nome) + (en.ko ? ' [KO]' : '') + '</strong><span class="role-tag ' + rCls + '">' + esc(en.ruolo) + '</span></div>' +
        '<div class="m-row"><small>HP ' + en.hp + '/' + en.hp_max + '</small><small>LIB ' + en.libido + '/' + en.libido_max + '</small></div>' +
        '<div class="s-bar"><i class="b-hp" style="width:' + hpPct + '%"></i></div>' +
        '<div class="s-bar"><i class="b-lib" style="width:' + lbPct + '%"></i></div>' +
        '<div class="muted" style="font-size:10.5px">' + (en.arma && CAT_MAP[en.arma] ? '⚔ <b>' + esc(CAT_MAP[en.arma].nome) + '</b> · ' : '') + 'Abiti: <b>' + en.abiti + '</b> · ' + en.postura + ' · Debole: ' + esc(en.debolezze.join(', ')) + (en.culmine ? ' · <b style="color:#f472b6">AL CULMINE!</b>' : '') + (stTxt ? ' · ' + esc(stTxt) : '') + '</div>';
      card.onclick = () => { if (!en.ko) { c.targetIdx = idx; renderCombat(); } };
      eWrap.appendChild(card);
    });

    // Mobile-only pinned single-screen Enemy Strip (tappable target selector) + Deck summary bar
    const mStrip = $('mob-enemy-strip');
    if (mStrip) {
      mStrip.innerHTML = '';
      c.enemies.forEach((en, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mes-card' + (idx === c.targetIdx ? ' selected' : '') + (en.ko ? ' ko' : '');
        const hpP = clamp((en.hp / en.hp_max) * 100, 0, 100);
        const lbP = clamp((en.libido / en.libido_max) * 100, 0, 100);
        b.innerHTML =
          '<div class="mes-top"><span>' + (idx === c.targetIdx && !en.ko ? '🎯 ' : '') + esc(en.nome.split(',')[0]) + (en.ko ? ' [KO]' : '') + '</span><span style="font-size:9.5px;color:#fde68a">' + esc(en.ruolo) + '</span></div>' +
          '<div class="mes-bars">' +
            '<div class="mes-bwrap"><span>HP ' + en.hp + '</span><div class="s-bar"><i class="b-hp" style="width:' + hpP + '%"></i></div></div>' +
            '<div class="mes-bwrap"><span>LIB ' + en.libido + '</span><div class="s-bar"><i class="b-lib" style="width:' + lbP + '%"></i></div></div>' +
          '</div>' +
          '<div class="mes-meta">' + esc(en.abiti) + ' · ' + esc(en.postura) + (en.culmine ? ' · 🔥 CULMINE!' : '') + '</div>';
        b.onclick = () => { if (!en.ko) { c.targetIdx = idx; renderCombat(); } };
        mStrip.appendChild(b);
      });
    }
    if ($('mob-deck-summary')) {
      $('mob-deck-summary').textContent = '⚔ Turno ' + c.turn + ' · ' + c.playerPosture + ' · ' + currentStance().toUpperCase();
    }

    renderStoryFeed(true);

    // 4. Controls
    const ctrl = $('arena-controls');
    ctrl.innerHTML = '';

    if (c.ended) {
      if (c.ended === 'fuga') {
        const fBtn = document.createElement('button');
        fBtn.type = 'button'; fBtn.className = 'btn-gold-outline w-full';
        fBtn.textContent = 'Sei fuggito dallo scontro — Torna all\'Hub →';
        fBtn.onclick = () => { state.combat = null; setMusic('hub'); autoSave(); renderHub(); };
        ctrl.appendChild(fBtn);
        return;
      }
      const endBtn = document.createElement('button');
      endBtn.type = 'button'; endBtn.className = 'btn-crimson w-full';
      endBtn.textContent = c.ended === 'vittoria' ? 'Prosegui alla Scena di Vittoria →' : 'Subisci le Conseguenze (Scena di Sconfitta) →';
      endBtn.onclick = () => finishCombat(c.ended === 'vittoria');
      ctrl.appendChild(endBtn);
      return;
    }

    // If Player is Bloccato / In ginocchio, show prominent Break Free action!
    const pinned = c.playerPosture === 'Bloccato' || c.playerPosture === 'In ginocchio';
    if (pinned) {
      const brk = document.createElement('button');
      brk.type = 'button'; brk.className = 'btn-crimson';
      brk.textContent = '⛓ Divincolati & Spezza la Presa! (Consigliato prima della Combo nemica)';
      brk.onclick = () => execCombatMove({ id: 'break_free' });
      ctrl.appendChild(brk);
    }

    // SUB 100% LIBIDO PANEL — A Sub NEVER loses from orgasm: choose Edging vs Cede Orgasm Control!
    if (currentStance() === 'sub' && state.stats.libido >= state.stats.libido_max) {
      const ep = document.createElement('div');
      ep.className = 'sub-edge-panel';
      ep.innerHTML =
        '<strong>💦 100% LIBIDO (SUB) — Non perdi per l\'orgasmo: gestisci il controllo del tuo culmine!</strong>' +
        '<div class="sub-edge-grid">' +
          '<button type="button" class="btn-crimson" id="sub-stay-edge">🔥 Resta in Edging (+75% EP · +28 Libido Nemico · +8 HP · Resti in Subspace)</button>' +
          '<button type="button" class="btn-sm pink" id="sub-cede-orgasm">💦 Cedi il Controllo al Nemico (Può farti venire → 0% o Negarti · +30/+44 Libido Nemico!)</button>' +
        '</div>';
      ctrl.appendChild(ep);
      ep.querySelector('#sub-stay-edge').onclick = () => execSub100Action('edge');
      ep.querySelector('#sub-cede-orgasm').onclick = () => execSub100Action('cede');
    }

    const tabs = document.createElement('div');
    tabs.className = 'move-tabs';
    const subUnlockedCount = (state.subMovesUnlocked || []).length;
    const domUnlockedCount = (state.domMovesUnlocked || []).length;
    const tabDefs = currentStance() === 'sub'
      ? [['sub', '🔥 Sub / Servizio (' + subUnlockedCount + ')'], ['dom', '👑 Dom (' + domUnlockedCount + ')'], ['erotico', 'Erotici'], ['bdsm', 'BDSM'], ['fisico', 'Fisici & Arma'], ['magia', 'Magia'], ['tattica', 'Guardia / Borsa / Fuga']]
      : [['dom', '👑 Dom / Dominio (' + domUnlockedCount + ')'], ['fisico', 'Fisici & Arma'], ['erotico', 'Erotici'], ['bdsm', 'BDSM'], ['sub', '🔥 Sub (' + subUnlockedCount + ')'], ['magia', 'Magia'], ['tattica', 'Guardia / Borsa / Fuga']];
    tabDefs.forEach(([k, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'm-tab' + (combatTab === k ? ' active' : '');
      b.textContent = lbl;
      b.onclick = () => { combatTab = k; renderCombat(); };
      tabs.appendChild(b);
    });
    ctrl.appendChild(tabs);

    const mGrid = document.createElement('div');
    mGrid.className = 'move-grid';
    const gagged = !!state.equip.bocca;

    if (combatTab === 'tattica') {
      const gBtn = document.createElement('button');
      gBtn.type = 'button'; gBtn.className = 'move-btn';
      gBtn.innerHTML = '<b>Guardia &amp; Respiro</b><small>+12 MP, -18 Voglia (blocca il Culmine), dimezza danni</small>';
      gBtn.onclick = () => execCombatMove({ id: 'guard' });
      mGrid.appendChild(gBtn);

      const livingN = c.enemies.filter(x => !x.ko).length;
      const escChance = pinned ? 0 : clamp(45 + effStat('spd') * 3 - livingN * 14, 15, 90);
      const eBtn = document.createElement('button');
      eBtn.type = 'button'; eBtn.className = 'move-btn'; eBtn.disabled = pinned;
      eBtn.innerHTML = '<b>Tenta la Fuga (' + escChance + '%)</b><small>' + (pinned ? 'Impossibile finché sei ' + c.playerPosture + '!' : 'Ritirati se lo scontro multiplo è troppo duro') + '</small>';
      eBtn.onclick = () => execCombatMove({ id: 'flee', chance: escChance });
      mGrid.appendChild(eBtn);

      if (areHandsBound() || pinned) {
        const lockNote = document.createElement('div');
        lockNote.className = 'seal-banner';
        lockNote.textContent = '⛓ Borsa Bloccata: hai le mani legate o sei immobilizzato! Liberati prima di poter usare pozioni o oggetti dalla Borsa.';
        mGrid.appendChild(lockNote);
      } else {
      if (bagQty('pozione_cura') > 0) {
        const pBtn = document.createElement('button');
        pBtn.type = 'button'; pBtn.className = 'move-btn';
        pBtn.innerHTML = '<b>Fiala di Sangue Dolce (×' + bagQty('pozione_cura') + ')</b><small>+60 HP immediati</small>';
        pBtn.onclick = () => execCombatMove({ id: 'use_pozione' });
        mGrid.appendChild(pBtn);
      }
      if (bagQty('olio_caldo') > 0) {
        const oBtn = document.createElement('button');
        oBtn.type = 'button'; oBtn.className = 'move-btn';
        oBtn.innerHTML = '<b>Olio Afrodisiaco (×' + bagQty('olio_caldo') + ')</b><small>+25 Libido &amp; Scompone Abiti del bersaglio</small>';
        oBtn.onclick = () => execCombatMove({ id: 'use_olio' });
        mGrid.appendChild(oBtn);
      }
      // Usable Bag Restraints / Toys directly on Enemy in Combat!
      const combatBagToys = state.bag.filter(b => b.qty > 0 && CAT_MAP[b.id] && (CAT_MAP[b.id].tab === 'accessori' || CAT_MAP[b.id].tab === 'giochi')).slice(0, 4);
      for (const bt of combatBagToys) {
        const it = CAT_MAP[bt.id];
        const tBtn = document.createElement('button');
        tBtn.type = 'button'; tBtn.className = 'move-btn';
        tBtn.innerHTML = '<b>Usa: ' + esc(it.nome) + ' (×' + bt.qty + ')</b><small>Applicalo sul bersaglio (+Libido/Stato · rischi di perderlo se perdi!)</small>';
        tBtn.onclick = () => execCombatMove({ id: 'use_bag_toy', itemId: it.id });
        mGrid.appendChild(tBtn);
      }
      }
      const sBtn = document.createElement('button');
      sBtn.type = 'button'; sBtn.className = 'move-btn';
      sBtn.innerHTML = '<b style="color:#fb7185">Arrenditi e Subisci</b><small>Cedi subito il controllo ai nemici</small>';
      sBtn.onclick = () => { state.combat.ended = 'sconfitta'; addCombatLog('enemy', 'Abbassi le braccia lasciando scivolare l\'arma a terra: ti arrendi allo sguardo predatorio dei nemici.', 'Resa'); renderCombat(); };
      mGrid.appendChild(sBtn);
    } else if (combatTab === 'dom') {
      const areas = (DOM_MOVES && DOM_MOVES.areas) ? DOM_MOVES.areas : {};
      const fBar = document.createElement('div');
      fBar.className = 'sub-area-chips';
      [['tutti', 'Tutte (' + (state.domMovesUnlocked || []).length + ')']].concat(
        Object.entries(areas).map(([ak, av]) => [ak, av.ico + ' ' + av.nome.split(' ')[0] + ' Lv.' + pgDomLevel(ak)])
      ).forEach(([ak, al]) => {
        const ch = document.createElement('button');
        ch.type = 'button';
        ch.className = 'chip' + (domMoveFilter === ak ? ' active' : '');
        ch.textContent = al;
        ch.onclick = () => { domMoveFilter = ak; renderCombat(); };
        fBar.appendChild(ch);
      });
      ctrl.appendChild(fBar);

      const targetName = (c.enemies[c.targetIdx] && !c.enemies[c.targetIdx].ko ? c.enemies[c.targetIdx].nome : (c.enemies.find(x => !x.ko)?.nome || 'Nemico')).split(',')[0];
      const wName = playerWeaponLabel();
      const unlockedList = (DOM_MOVES && DOM_MOVES.moves)
        ? DOM_MOVES.moves.filter(m => (state.domMovesUnlocked || []).includes(m.id) && (domMoveFilter === 'tutti' || m.area === domMoveFilter))
        : [];
      unlockedList.sort((a, b) => (b.reqLv || 0) - (a.reqLv || 0));
      for (const m of unlockedList) {
        const blockedByGag = gagged && m.area === 'comando';
        const blockedByHands = areHandsBound() && (m.area === 'frusta' || m.area === 'strappo' || m.area === 'vincoli');
        const disabled = state.stats.mp < (m.mp || 0) || blockedByGag || blockedByHands;
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'move-btn' + ((blockedByGag || blockedByHands) ? ' is-locked-move' : ''); btn.disabled = disabled;
        const descClean = blockedByGag
          ? '🔒 Bloccata dal Bavaglio (non puoi impartire ordini)!'
          : (blockedByHands ? '🔒 Bloccata: hai i polsi legati!' : resolveGen(m.desc.replace(/\{N\}/g, targetName).replace(/\{W\}/g, wName)));
        btn.innerHTML = '<b>' + esc(resolveGen(m.nome.replace(/\{N\}/g, targetName).replace(/\{W\}/g, wName))) + ' (' + (m.mp || 0) + ' MP)</b><small>' + esc(descClean) + '</small>';
        btn.onclick = () => execCombatMove(Object.assign({ isDomMove: true }, m));
        mGrid.appendChild(btn);
      }
      if (!unlockedList.length) {
        const empty = document.createElement('div');
        empty.className = 'muted'; empty.style.fontSize = '12px';
        empty.textContent = 'Nessuna mossa sbloccata in questa area Dom: usa le mosse di dominio in lotta per salire di livello e sbloccarle automaticamente!';
        mGrid.appendChild(empty);
      }
    } else if (combatTab === 'sub') {
      const areas = (SUB_MOVES && SUB_MOVES.areas) ? SUB_MOVES.areas : {};
      const fBar = document.createElement('div');
      fBar.className = 'sub-area-chips';
      [['tutti', 'Tutte (' + (state.subMovesUnlocked || []).length + ')']].concat(
        Object.entries(areas).map(([ak, av]) => [ak, av.ico + ' ' + av.nome.split(' ')[0] + ' Lv.' + pgSubLevel(ak)])
      ).forEach(([ak, al]) => {
        const ch = document.createElement('button');
        ch.type = 'button';
        ch.className = 'chip' + (subMoveFilter === ak ? ' active' : '');
        ch.textContent = al;
        ch.onclick = () => { subMoveFilter = ak; renderCombat(); };
        fBar.appendChild(ch);
      });
      ctrl.appendChild(fBar);

      const targetName = (c.enemies[c.targetIdx] && !c.enemies[c.targetIdx].ko ? c.enemies[c.targetIdx].nome : (c.enemies.find(x => !x.ko)?.nome || 'Nemico')).split(',')[0];
      const unlockedList = (SUB_MOVES && SUB_MOVES.moves)
        ? SUB_MOVES.moves.filter(m => (state.subMovesUnlocked || []).includes(m.id) && (subMoveFilter === 'tutti' || m.area === subMoveFilter))
        : [];
      // Show highest-level moves first so newest powerful moves are always on top!
      unlockedList.sort((a, b) => (b.reqLv || 0) - (a.reqLv || 0));
      for (const m of unlockedList) {
        const blockedByGag = gagged && (m.area === 'gola' || /Bocca|Lingua|Leccata|Risucchio|Gola|Bacio/i.test(m.nome));
        const disabled = state.stats.mp < (m.mp || 0) || blockedByGag;
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'move-btn' + (blockedByGag ? ' is-locked-move' : ''); btn.disabled = disabled;
        const descClean = (blockedByGag ? '🔒 Bloccata dal Bavaglio!' : m.desc.replace(/\{N\}/g, targetName));
        btn.innerHTML = '<b>' + esc(m.nome.replace(/\{N\}/g, targetName)) + ' (' + (m.mp || 0) + ' MP)</b><small>' + esc(descClean) + '</small>';
        btn.onclick = () => execCombatMove(Object.assign({ isSubMove: true }, m));
        mGrid.appendChild(btn);
      }
      if (!unlockedList.length) {
        const empty = document.createElement('div');
        empty.className = 'muted'; empty.style.fontSize = '12px';
        empty.textContent = 'Nessuna mossa sbloccata in questa area: continua a subire e praticare in lotta per sbloccarle automaticamente!';
        mGrid.appendChild(empty);
      }
    } else {
      const moves = allPlayerMoves().filter(m => m.cat === combatTab);
      for (const m of moves) {
        const blockedByPin = pinned && m.cat === 'fisico';
        const lockWhy = moveLockReason(m);
        const curTgtChk = c.enemies[c.targetIdx]; const blockSexChk = curTgtChk && m.cat === 'erotico' && !isSexualTargetAllowed(curTgtChk.genere); const disabled = state.stats.mp < (m.mp || 0) || (m.cat === 'magia' && gagged) || blockedByPin || !!lockWhy || blockSexChk;
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'move-btn' + (lockWhy ? ' is-locked-move' : ''); btn.disabled = disabled;
        const curTgt = c.enemies[c.targetIdx];
        const blockSexTgt = curTgt && m.cat === 'erotico' && !isSexualTargetAllowed(curTgt.genere);
        const reason = blockSexTgt ? '🔒 Atto sessuale escluso dal tuo filtro di attrazione!' : (lockWhy || (blockedByPin ? 'Bloccata: sei ' + c.playerPosture + '!' : (m.cat === 'magia' && gagged ? 'Bloccata dal Bavaglio!' : m.desc)));
        btn.innerHTML = '<b>' + esc(m.nome) + ' (' + (m.mp || 0) + ' MP)</b><small>' + esc(reason) + '</small>';
        btn.onclick = () => { if (!lockWhy) execCombatMove(m); };
        mGrid.appendChild(btn);
      }
    }
    ctrl.appendChild(mGrid);
  }


  function execSub100Action(mode) {
    const c = state.combat;
    if (!c || c.ended) return;
    const target = c.enemies[c.targetIdx] && !c.enemies[c.targetIdx].ko ? c.enemies[c.targetIdx] : c.enemies.find(x => !x.ko);
    if (!target) return;
    const N = target.nome.split(',')[0];
    const badges = [];

    if (mode === 'edge') {
      pushFeed({ kind: 'choice', text: '🔥 Resta in Edging (100% Subspace) → ' + N });
      state.stats.libido = 99;
      state.stats.hp = clamp(state.stats.hp + 8, 1, state.stats.hp_max);
      const libHit = Math.round((28 + effStat('ep') * 0.55) * clothesLibMult(target.abiti));
      const wasC = target.culmine;
      target.libido = Math.min(target.libido_max, target.libido + libHit);
      badges.push('Edging 99% (Subspace!)', '+8 HP', '+' + libHit + ' Libido ' + N);
      awardPgSubTrain('edging', 32, badges);
      let txt = 'Stringi le cosce tremando sul bordo esatto dell\'orgasmo senza concederti di venire: la febbre del **Subspace al 99%** ti trasforma in una calamita carnale che manda fuori di testa **' + N + '**!';
      if (wasC) { target.ko = true; badges.push(N + ' viene: KO!'); txt += '\n' + N + ' non regge lo spettacolo e viene travolt' + (target.genere === 'donna' ? 'a' : 'o') + ' crollando sulle ginocchia!'; }
      else if (target.libido >= target.libido_max) { target.culmine = true; badges.push('AL CULMINE!'); }
      addCombatLog('sera', txt, '🔥 Edging al Limite (Sub)', badges, target.genere);
    } else {
      pushFeed({ kind: 'choice', text: '💦 Cedi il Controllo dell\'Orgasmo a ' + N });
      const enemyMakesCum = Math.random() < 0.60;
      const wasC = target.culmine;
      if (enemyMakesCum) {
        state.stats.libido = 0; // Reset to 0% -> Freddo/Svuotato!
        const libHit = Math.round((44 + effStat('ep') * 0.65) * clothesLibMult(target.abiti));
        target.libido = Math.min(target.libido_max, target.libido + libHit);
        badges.push('Orgasmo Concesso! (Libido → 0% Freddo)', '+' + libHit + ' Libido ' + N);
        awardPgSubTrain('edging', 38, badges);
        awardPgSubTrain('servizio', 22, badges);
        let txt = 'Ti abbandoni del tutto agli occhi predatori di **' + N + '** sussurrando senza fiato: «Decidi tu se posso venire…»\n\nCon una risata carica di potere, **' + N + '** accelera il ritmo spietato strappandoti un orgasmo devastante che ti svuota le gambe (Libido → **0% Freddo!**) — ma lo spettacolo della tua resa totale manda **' + N + '** quasi fuori controllo!';
        if (wasC) { target.ko = true; badges.push(N + ' viene con te: KO!'); txt += '\nTravolt' + (target.genere === 'donna' ? 'a' : 'o') + ' dal tuo spasmo, **' + N + '** esplode a sua volta crollando senza forze!'; }
        else if (target.libido >= target.libido_max) { target.culmine = true; badges.push('AL CULMINE!'); }
        addCombatLog('sera', txt, '💦 Controllo Ceduto — Orgasmo!', badges, target.genere);
      } else {
        state.stats.libido = 96; // Kept hot in Subspace!
        const libHit = Math.round((32 + effStat('ep') * 0.55) * clothesLibMult(target.abiti));
        target.libido = Math.min(target.libido_max, target.libido + libHit);
        badges.push('Orgasmo Negato! (Resti in Subspace 96%)', '+' + libHit + ' Libido ' + N);
        awardPgSubTrain('edging', 45, badges);
        let txt = 'Implori **' + N + '** di farti venire, ma il tuo avversario scoppia in una risata crudele fermandosi a un millimetro dallo scoppio: «Non così presto, giocattolo — resti sul filo finché dico io!»\n\nLa negazione ti lascia bollente al **96% in Subspace** mentre il sadismo fa impennare la Libido di **' + N + '**!';
        if (wasC) { target.ko = true; badges.push(N + ' crolla eccitat' + (target.genere === 'donna' ? 'a' : 'o') + ': KO!'); }
        else if (target.libido >= target.libido_max) { target.culmine = true; badges.push('AL CULMINE!'); }
        addCombatLog('sera', txt, '🔥 Controllo Ceduto — Negazione!', badges, target.genere);
      }
    }

    if (c.enemies.every(x => x.ko)) {
      c.ended = 'vittoria';
      c.activeContact = null;
      addCombatLog('sera', '**Vittoria da Sub!** Hai svuotato completamente tutti gli avversari in campo! Clicca a destra per scegliere il finale post-scontro.', 'Scontro Vinto');
      renderHud(); renderCombat(); autoSave(); return;
    }
    runEnemyTurnPhase();
  }

  function execCombatMove(m) {
    const c = state.combat;
    const target = c.enemies[c.targetIdx];
    const vt = vogliaTier(state.stats.libido, state.stats.libido_max);
    const pMods = calcEquipMods(state.equip);
    c.defending = false;

    // Passive Voglia from equipped toys/plug/sounding (Narrative Prose!)
    if (pMods.lib_gen > 0) {
      const passiveLib = Math.max(2, Math.round(pMods.lib_gen / 8));
      state.stats.libido = clamp(state.stats.libido + passiveLib, 0, state.stats.libido_max);
      const wornKey = state.equip.posteriore ? 'plug' : state.equip.castita ? 'castita' : state.equip.giochi === 'sonda_sounding' ? 'sounding' : state.equip.seni ? 'morsetti' : state.equip.viso ? 'benda' : null;
      const rawWorn = (SCENES && SCENES.combat_worn_prose && wornKey) ? SCENES.combat_worn_prose[wornKey] : null;
      const wornLine = Array.isArray(rawWorn)
        ? pickFreshScene(rawWorn, 'worn_' + wornKey, {}, state.genere)
        : (rawWorn || 'Gli oggetti che porti addosso pulsano contro la pelle calda a ogni scatto del tuo corpo.');
      addCombatLog('sera', wornLine, 'Oggetti Indosso', ['+' + passiveLib + ' Voglia']);
    }

    const cm = (SCENES && SCENES.combat_moves) ? SCENES.combat_moves : {};
    const cr = (SCENES && SCENES.combat_reactions) ? SCENES.combat_reactions : {};

    if (m.id === 'break_free') {
      pushFeed({ kind: 'choice', text: 'Divincolati & Spezza la Presa' });
      const chance = clamp(55 + effStat('atk') * 2 + effStat('spd') * 2 - (pMods.fuga < 0 ? 15 : 0), 35, 92);
      if (Math.random() * 100 < chance) {
        c.playerPosture = 'In piedi'; c.pinCooldown = 3;
        addCombatLog('player', pickFreshScene(cm.break_free_ok, 'bf_ok') || 'Spezzi la presa con uno strattone violento e torni in piedi!', 'Presa Spezzata', ['Postura: In piedi']);
      } else {
        addCombatLog('player', pickFreshScene(cm.break_free_fail, 'bf_fail') || 'La presa regge ancora!', 'Bloccato', ['Ancora ' + c.playerPosture]);
      }
    } else if (m.id === 'flee') {
      pushFeed({ kind: 'choice', text: 'Tenta la Fuga' });
      if (Math.random() * 100 < (m.chance || 40)) {
        c.ended = 'fuga';
        addCombatLog('player', pickFreshScene(cm.flee_ok, 'fl_ok') || 'Riesci a fuggire nell\'ombra!', 'Fuga Riuscita', ['Ritirata']);
        renderHud(); renderCombat(); autoSave(); return;
      } else {
        c.playerPosture = 'Sbilanciato';
        addCombatLog('player', pickFreshScene(cm.flee_fail, 'fl_fail') || 'Ti tagliano la via di fuga!', 'Fuga Fallita', ['Sbilanciato']);
      }
    } else if (m.id === 'guard') {
      pushFeed({ kind: 'choice', text: 'Guardia & Respiro' });
      c.defending = true;
      state.stats.mp = clamp(state.stats.mp + 12, 0, state.stats.mp_max);
      const calm = pMods.castita ? 6 : 18;
      state.stats.libido = clamp(state.stats.libido - calm, 0, state.stats.libido_max);
      if (c.playerPosture === 'Sbilanciato') c.playerPosture = 'In piedi';
      addCombatLog('player', pickFreshScene(cm.guard, 'mv_guard') || 'Alzi la guardia e riprendi fiato.', 'Guardia Attiva', ['+12 MP', '-' + calm + ' Voglia', 'Danni dimezzati']);
    } else if (m.id === 'use_pozione') {
      pushFeed({ kind: 'choice', text: 'Bevi Fiala di Sangue Dolce' });
      removeBag('pozione_cura', 1);
      state.stats.hp = clamp(state.stats.hp + 60, 1, state.stats.hp_max);
      addCombatLog('player', 'Stappi al volo la **Fiala di Sangue Dolce** con i denti e la mandi giù d\'un fiato: un calore denso ti chiude i tagli e rimette subito in tiro i muscoli.', 'Tonico', ['+60 HP']);
    } else if (m.id === 'use_olio') {
      pushFeed({ kind: 'choice', text: 'Usa Olio Afrodisiaco su ' + target.nome.split(',')[0] });
      removeBag('olio_caldo', 1);
      target.libido = clamp(target.libido + 25, 0, target.libido_max);
      target.prepared = true;
      target.abiti = downgradeClothes(target.abiti);
      addCombatLog('player', 'Scagli il contenuto caldo della boccetta d\'**Olio Afrodisiaco** dritto sul petto e sui fianchi di **' + target.nome.split(',')[0] + '**: la pelle diventa subito lucida, scivolosa e bollente mentre gli abiti si incollano scivolando giù.', 'Olio Afrodisiaco', ['+25 Libido', 'Abiti: ' + target.abiti]);
    } else if (m.id === 'use_bag_toy') {
      const it = CAT_MAP[m.itemId];
      if (it && removeBag(it.id, 1)) {
        pushFeed({ kind: 'choice', text: 'Usa ' + it.nome + ' su ' + target.nome.split(',')[0] });
        c.lentItems = c.lentItems || [];
        c.lentItems.push(it.id);
        const badges = ['Oggetto: ' + it.nome];
        let storyTxt = '';
        if (it.slot === 'bocca') {
          target.statuses.push({ nome: fixGender('Imbavagliata', target.genere), turni: 2 });
          target.libido = clamp(target.libido + 18, 0, target.libido_max);
          storyTxt = 'Sfrutti un varco nella guardia per afferrare la mascella di **' + target.nome.split(',')[0] + '** e ficcargli a forza **' + it.nome + '** tra i denti, stringendo la fibbia dietro la nuca: le sue minacce si spengono in un mugolio roco e carico di saliva.';
          badges.push('Imbavagliato 2t', '+18 Libido');
        } else if (it.slot === 'polsi' || it.slot === 'caviglie' || it.slot === 'collo') {
          target.statuses.push({ nome: fixGender('Legata', target.genere), turni: 2 });
          target.libido = clamp(target.libido + 16, 0, target.libido_max);
          storyTxt = 'Scatti alle spalle di **' + target.nome.split(',')[0] + '** e gli chiudi di colpo **' + it.nome + '** addosso: uno scatto secco lo blocca sul posto, spezzandone la carica e lasciandolo esposto davanti a te.';
          badges.push('Legato 2t', '+16 Libido');
        } else {
          target.abiti = downgradeClothes(target.abiti);
          target.libido = clamp(target.libido + 32, 0, target.libido_max);
          storyTxt = 'Tiri fuori **' + it.nome + '** dalla Borsa e, bloccando i fianchi di **' + target.nome.split(',')[0] + '**, glielo premi a forza sulla pelle nuda: un brivido violento gli taglia il respiro mentre gli abiti cedono del tutto.';
          badges.push('+32 Libido', 'Abiti: ' + target.abiti);
        }
        if (target.libido >= target.libido_max && !target.culmine) { target.culmine = true; badges.push('AL CULMINE!'); }
        addCombatLog('player', storyTxt, 'Attrezzo dalla Borsa', badges);
      }
    } else if (m.isDomMove) {
      const targetN = target.nome.split(',')[0];
      const wItem = playerWeaponItem();
      const wName = wItem ? wItem.nome : 'le mani nude';
      const moveLabel = resolveGen(m.nome.replace(/\{N\}/g, targetN).replace(/\{W\}/g, wName));
      pushFeed({ kind: 'choice', text: '👑 ' + moveLabel + (m.aoe ? ' (Tutti)' : ' → ' + targetN) });
      if (m.mp) state.stats.mp = Math.max(0, state.stats.mp - m.mp);
      const seraBoost = c.seraBuffNext ? 1.4 : 1.0;
      c.seraBuffNext = false;
      const targets = m.aoe ? c.enemies.filter(x => !x.ko) : [target];
      const selfBadges = [];
      if (m.ds) { state.stats.dom_sub = clamp(state.stats.dom_sub + m.ds, -50, 50); selfBadges.push('+' + m.ds + ' Dom'); }
      awardPgDomTrain(m.area, 28, selfBadges);
      const aToySetDom = activeToySetOn(state);
      const toyDomBonus = (aToySetDom && aToySetDom.def.domMult) ? aToySetDom.def.domMult : 1.0;
      const whipBonus = ((wItem && wItem.weapon_cat === 'fruste') ? 1.20 : 1.0) * toyDomBonus;
      const stanceDomBonus = currentStance() === 'dom' ? 1.15 : 1.0;

      for (const en of targets) {
        const N = en.nome.split(',')[0];
        const isWeak = en.debolezze.includes(m.tipo);
        const mult = (isWeak ? 1.30 : 1.0) * seraBoost * stanceDomBonus * whipBonus;
        const hpDmg = m.hp > 0 ? Math.max(2, Math.round((m.hp + effStat('atk') * 0.45 - Math.max(0, en.def - en.defDown) * 0.35) * mult)) : 0;
        const libDmg = m.lib > 0 ? Math.max(6, Math.round((m.lib + effStat('ep') * vt.epMult * 0.52) * mult * clothesLibMult(en.abiti))) : 0;
        const wasCulmine = en.culmine;
        en.hp = Math.max(0, en.hp - hpDmg);
        en.libido = Math.min(en.libido_max, en.libido + libDmg);
        if (m.defDown) en.defDown = Math.min(6, en.defDown + m.defDown);
        const badges = selfBadges.slice();
        if (hpDmg > 0) badges.push('-' + hpDmg + ' HP ' + N);
        if (libDmg > 0) badges.push('+' + libDmg + ' Libido ' + N);
        if (isWeak) badges.push('Debolezza ' + m.tipo + '!');
        if (m.strip && en.abiti !== 'Esposto') { en.abiti = downgradeClothes(en.abiti); badges.push('Abiti → ' + en.abiti); }
        if (m.sbilancia) { en.postura = 'Sbilanciato'; badges.push(N + ' Sbilanciato'); }
        if (m.stato && Math.random() * 100 < m.stato.prob) {
          const stN = fixGender(m.stato.nome, en.genere);
          en.statuses.push({ nome: stN, turni: m.stato.turni });
          badges.push(stN + ' (' + m.stato.turni + 't)');
        }

        const proseRaw = pickFreshScene(m.proses || [m.prose || ''], 'dm_' + m.id, { N, W: wName }, en.genere);
        const paras = [composePlayerProse(proseRaw, en, 'dom')];
        if (en.hp <= 0) {
          en.ko = true;
          paras.push(pickFreshScene(cr.ko, 'cr_ko', { N }, en.genere));
          badges.push(N + ' PIEGAT' + (en.genere === 'donna' ? 'A' : 'O') + ': KO!');
        } else if (wasCulmine) {
          en.ko = true;
          paras.push(pickFreshScene(cr.climax_win, 'cr_clx', { N }, en.genere));
          badges.push(N + ' SVUOTAT' + (en.genere === 'donna' ? 'A' : 'O') + ': KO!');
        } else if (en.libido >= en.libido_max && !en.culmine) {
          en.culmine = true;
          paras.push(pickFreshScene(cr.culmine, 'cr_cul', { N }, en.genere));
          badges.push('AL CULMINE!');
        }
        addCombatLog('player', paras.join('\n'), '👑 ' + moveLabel + ' → ' + N, badges, en.genere);
      }
      if (c.enemies.every(x => x.ko)) {
        c.ended = 'vittoria';
        addCombatLog('player', '**Vittoria di Dominio!** Hai spezzato ogni resistenza in campo imponendo la tua volontà assoluta. Prosegui a destra per la scena post-scontro.', 'Scontro Vinto');
        renderHud(); renderCombat(); autoSave(); return;
      }
    } else if (m.isSubMove) {
      const targetN = target.nome.split(',')[0];
      pushFeed({ kind: 'choice', text: m.nome.replace(/\{N\}/g, targetN) + (m.aoe ? ' (Tutti)' : ' → ' + targetN) });
      if (m.mp) state.stats.mp = Math.max(0, state.stats.mp - m.mp);
      const seraBoost = c.seraBuffNext ? 1.4 : 1.0;
      c.seraBuffNext = false;
      const targets = m.aoe ? c.enemies.filter(x => !x.ko) : [target];
      const selfBadges = [];
      if (m.selfLib) { state.stats.libido = clamp(state.stats.libido + m.selfLib, 0, state.stats.libido_max); selfBadges.push('+' + m.selfLib + ' Tua Voglia'); }
      if (m.selfHp) { state.stats.hp = clamp(state.stats.hp + m.selfHp, 1, state.stats.hp_max); selfBadges.push('+' + m.selfHp + ' HP'); }
      if (m.ds) { state.stats.dom_sub = clamp(state.stats.dom_sub + m.ds, -50, 50); }
      awardPgSubTrain(m.area, 28, selfBadges);

      for (const en of targets) {
        const N = en.nome.split(',')[0];
        const isWeak = en.debolezze.includes(m.tipo);
        const mult = (isWeak ? 1.30 : 1.0) * seraBoost * (currentStance() === 'sub' ? 1.15 : 1.0);
        const hpDmg = m.hp > 0 ? Math.max(2, Math.round(m.hp * mult)) : 0;
        const libDmg = m.lib > 0 ? Math.max(6, Math.round((m.lib + effStat('ep') * vt.epMult * 0.58) * mult * clothesLibMult(en.abiti))) : 0;
        const wasCulmine = en.culmine;
        en.hp = Math.max(0, en.hp - hpDmg);
        en.libido = Math.min(en.libido_max, en.libido + libDmg);
        if (m.defDown) en.defDown = Math.min(6, en.defDown + m.defDown);
        const badges = selfBadges.slice();
        if (hpDmg > 0) badges.push('-' + hpDmg + ' HP ' + N);
        if (libDmg > 0) badges.push('+' + libDmg + ' Libido ' + N);
        if (m.strip && en.abiti !== 'Esposto') { en.abiti = downgradeClothes(en.abiti); badges.push('Abiti → ' + en.abiti); }
        if (m.sbilancia) { en.postura = 'Sbilanciato'; badges.push(N + ' Sbilanciato'); }

        const subRaw = Array.isArray(m.proses) && m.proses.length
          ? pickFreshScene(m.proses, 'sm_' + m.id, { N, W: playerWeaponLabel() }, en.genere)
          : resolveGen((m.prose || '').replace(/\{N\}/g, N), en.genere);
        const paras = [composePlayerProse(subRaw, en, 'sub')];
        if (wasCulmine) {
          en.ko = true;
          paras.push(pickFreshScene(cr.climax_win, 'cr_clx', { N }, en.genere));
          badges.push(N + ' SVUOTAT' + (en.genere === 'donna' ? 'A' : 'O') + ': KO!');
        } else if (en.libido >= en.libido_max && !en.culmine) {
          en.culmine = true;
          paras.push(pickFreshScene(cr.culmine, 'cr_cul', { N }, en.genere));
          badges.push('AL CULMINE!');
        } else if (en.hp <= 0) {
          en.ko = true;
          paras.push(pickFreshScene(cr.ko, 'cr_ko', { N }, en.genere));
          badges.push(N + ' KO!');
        }
        addCombatLog('sera', paras.join('\n'), m.nome.replace(/\{N\}/g, N) + ' → ' + N, badges, en.genere);
      }
      if (c.enemies.every(x => x.ko)) {
        c.ended = 'vittoria';
        addCombatLog('sera', '**Vittoria per Svuotamento!** Hai piegato tutti gli avversari col piacere! Clicca a destra per il finale post-scontro.', 'Scontro Vinto');
        renderHud(); renderCombat(); autoSave(); return;
      }
    } else {
      pushFeed({ kind: 'choice', text: m.nome + (m.aoe ? ' (Tutti)' : ' → ' + target.nome.split(',')[0]) });
      if (vt.id === 'filo' && Math.random() < 0.2) {
        addCombatLog('sera', 'Il calore bruciante della tua Voglia **Sul Filo** ti fa mancare il respiro per un istante fatale: la mano trema e perdi il tempo della mossa!', 'Esitazione (Sul Filo)', ['Turno perso']);
      } else {
        if (m.mp) state.stats.mp = Math.max(0, state.stats.mp - m.mp);
        const seraBoost = c.seraBuffNext ? 1.4 : 1.0;
        c.seraBuffNext = false;
        const targets = m.aoe ? c.enemies.filter(x => !x.ko) : [target];
        for (const en of targets) {
          const N = en.nome.split(',')[0];
          const isWeak = en.debolezze.includes(m.tipo);
          const isRes = en.resistenze.includes(m.tipo);
          const mult = (isWeak ? 1.35 : isRes ? 0.72 : 1) * seraBoost;
          const bonus = m.tipo === 'Piacere' ? Math.round(effStat('ep') * vt.epMult * 0.65) : (m.cat === 'magia' ? Math.round(effStat('mag') * 0.65) : Math.round(effStat('atk') * 0.65));
          const hpDmg = m.hp > 0 ? Math.max(3, Math.round((m.hp + bonus - Math.max(0, en.def - en.defDown) * 0.48) * mult)) : 0;
          const clMult = clothesLibMult(en.abiti);
          const libDmg = m.lib > 0 ? Math.max(3, Math.round((m.lib + Math.round(effStat('ep') * vt.epMult * 0.45)) * mult * clMult)) : 0;
          const wasCulmine = en.culmine;
          const prevClothes = en.abiti;

          en.hp = Math.max(0, en.hp - hpDmg);
          en.libido = Math.min(en.libido_max, en.libido + libDmg);
          if (m.defDown) en.defDown = Math.min(6, en.defDown + m.defDown);
          if (m.prepara) en.prepared = true;

          const badges = [];
          if (hpDmg > 0) badges.push('-' + hpDmg + ' HP ' + N);
          if (libDmg > 0) badges.push('+' + libDmg + ' Libido ' + N);
          if (isWeak) badges.push('Debolezza ' + m.tipo + '!');
          if (m.strip && en.abiti !== 'Esposto') { en.abiti = downgradeClothes(en.abiti); badges.push('Abiti → ' + en.abiti); }
          if (m.sbilancia) { en.postura = 'Sbilanciato'; badges.push(N + ' Sbilanciato'); }
          if (m.stato && Math.random() * 100 < m.stato.prob) {
            const stN = fixGender(m.stato.nome, en.genere);
            en.statuses.push({ nome: stN, turni: m.stato.turni });
            badges.push(stN + ' (' + m.stato.turni + 't)');
          }

          // Pick Rich Narrative Prose from SCENES.combat_moves!
          let movePool = cm[m.id];
          if (movePool && !Array.isArray(movePool) && typeof movePool === 'object') {
            movePool = movePool[prevClothes] || movePool.Scomposto || movePool.Coperto;
          }
          let storyParas = [];
          const wLbl = playerWeaponLabel();
          const mainProse = pickFreshScene(movePool || cm.colpo_lama, 'mv_' + m.id + '_' + prevClothes, { N, W: wLbl }, en.genere);
          if (mainProse) storyParas.push(composePlayerProse(mainProse, en, m.cat));

          if (en.hp <= 0) {
            en.ko = true;
            storyParas.push(pickFreshScene(cr.ko, 'cr_ko', { N }, en.genere));
            badges.push(N + ' KO!');
          } else if (wasCulmine && (m.cat === 'erotico' || m.cat === 'bdsm' || m.tipo === 'Piacere')) {
            en.ko = true;
            storyParas.push(pickFreshScene(cr.climax_win, 'cr_clx', { N }, en.genere));
            badges.push(N + ' viene: KO!');
          } else if (en.libido >= en.libido_max && !en.culmine) {
            en.culmine = true;
            storyParas.push(pickFreshScene(cr.culmine, 'cr_cul', { N }, en.genere));
            badges.push('AL CULMINE!');
          } else {
            const rKey = en.statuses.some(s => /Imbavagliat/i.test(s.nome)) ? 'gagged'
              : en.statuses.some(s => /Legat/i.test(s.nome)) ? 'bound'
              : en.abiti === 'Esposto' ? 'exposed' : 'normal';
            storyParas.push(pickFreshScene(cr[rKey] || cr.normal, 'cr_' + rKey, { N }, en.genere));
          }

          addCombatLog('player', storyParas.join('\n'), m.nome + ' → ' + N, badges, en.genere);
        }
        if (c.enemies.every(x => x.ko)) {
          c.ended = 'vittoria';
          addCombatLog('sera', '**Vittoria!** Hai piegato tutti gli avversari in campo. Clicca a destra per aprire la scena post-scontro!', 'Scontro Vinto');
          renderHud(); renderCombat(); autoSave(); return;
        }
      }
    }

    runEnemyTurnPhase();
  }

  function runEnemyTurnPhase() {
    const c = state.combat;
    if (!c) return;
    const def = STORY.scontri[c.id];
    const isBossFight = c.id === 'boss_marrok';
    const living = c.enemies.filter(x => !x.ko);
    c.activeContact = null;

    for (const en of living) {
      const bound = en.statuses.find(s => /Legat|Shock/i.test(s.nome));
      if (bound) {
        const skipTxt = pickFreshScene(COMBAT_LAYERS.enemy_bound_skip, 'en_skip', { N: en.nome.split(',')[0] }, en.genere)
          || ('**' + en.nome + '** si dimena furiosamente ma è **' + fixGender(bound.nome, en.genere) + '** e non riesce a colpirti!');
        addCombatLog('enemy', skipTxt, 'Turno di ' + en.nome.split(',')[0], [fixGender(bound.nome, en.genere), 'Salta il turno']);
      } else {
        const isPinned = c.playerPosture === 'Bloccato' || c.playerPosture === 'In ginocchio';
        const isCombo = isPinned && (en.ruolo === 'Provocatore' || en.ruolo === 'Arcanista' || en.ruolo === 'Boss') && en.postura !== 'Sbilanciato';
        const em = pickEnemyMoveFromLibrary(en, isBossFight);
        const N = en.nome.split(',')[0];
        const ewLbl = enemyWeaponLabel(en);
        const moveDesc = (Array.isArray(em.descs) && em.descs.length)
          ? pickFreshScene(em.descs, 'em_' + (em.nome || 'mv'), { N, EW: ewLbl }, state.genere)
          : resolveGen((em.desc || '').replace(/\{N\}/g, N).replace(/\{EW\}/g, ewLbl), state.genere);

        if (state.stats.libido >= state.stats.libido_max && !c.defending && em.tipo === 'Piacere') {
          if (currentStance() !== 'sub') {
            c.ended = 'sconfitta';
            addCombatLog('enemy', moveDesc + '\n**' + N + '** approfitta del tuo stato **AL CULMINE**: il piacere esplode violento togliendoti il respiro e facendoti crollare in ginocchio senza più forze!', 'Turno di ' + N, ['Sconfitta per Piacere']);
            break;
          } else {
            // SUB NEVER LOSES FROM ORGASM! Enemy attack fuels Edging XP instead!
            const eb = ['SUB 100% — Resisti in Edging!'];
            awardPgSubTrain('edging', 22, eb);
            addCombatLog('enemy', moveDesc + '\nSei al **100% in modalità SUB**: il piacere ti scuote da capo a piedi ma invece di spezzarti alimenta il tuo **Edging**!', N + ' — ' + em.nome, eb);
            if (em.contatto) c.activeContact = { type: em.contatto, enemyIdx: c.enemies.indexOf(en) };
            en.statuses.forEach(s => { s.turni -= 1; });
            en.statuses = en.statuses.filter(s => s.turni > 0);
            continue;
          }
        }

        const aliveParty = (c.partyUnits || []).filter(u => !u.ko && !u.fled);
        if (aliveParty.length && Math.random() < 0.35) {
          const pu = aliveParty[Math.floor(Math.random() * aliveParty.length)];
          const U = pu.nome.split(',')[0];
          const uHp = em.hp ? Math.max(3, Math.round(em.hp * 0.85)) : 0;
          const uLib = em.lib ? Math.max(5, Math.round(em.lib * 0.9)) : 0;
          pu.hp = Math.max(0, pu.hp - uHp);
          pu.libido = clamp(pu.libido + uLib, 0, pu.libido_max);
          if (Math.random() < 0.30) pu.postura = 'Bloccata';
          const pb = [];
          if (uHp) pb.push('-' + uHp + ' HP ' + U);
          if (uLib) pb.push('+' + uLib + ' Libido ' + U);
          if (pu.hp <= 0 || pu.libido >= pu.libido_max) { pu.ko = true; pb.push(U + ' KO!'); }
          addCombatLog('enemy', '**' + N + '** si avventa sulla tua compagna **' + U + '** usando *' + em.nome + '*: ' + moveDesc, N + ' → ' + U, pb);
          en.statuses.forEach(s => { s.turni -= 1; });
          en.statuses = en.statuses.filter(s => s.turni > 0);
          continue;
        }

        const vtNow = vogliaTier(state.stats.libido, state.stats.libido_max);
        const defMult = (c.defending ? 0.5 : 1.0) * (isCombo ? 1.4 : 1.0) * (vtNow.dmgTakenMult || 1.0);
        const effDef = Math.round(effStat('def') * vtNow.defMult);
        const pHp = em.hp ? Math.max(2, Math.round((em.hp - effDef * 0.28) * defMult)) : 0;
        const pLib = em.lib ? Math.max(4, Math.round(em.lib * (c.defending ? 0.5 : 1.0) * clothesLibMult(c.playerClothes))) : 0;

        state.stats.hp = Math.max(0, state.stats.hp - pHp);
        state.stats.libido = clamp(state.stats.libido + pLib, 0, state.stats.libido_max);

        let extraEnemy = '';
        if (em.contatto) {
          c.activeContact = { type: em.contatto, enemyIdx: c.enemies.indexOf(en) };
        }
        if (!c.defending && (c.pinCooldown || 0) <= 0 && (en.ruolo === 'Bloccante' || en.ruolo === 'Boss') && c.playerPosture === 'In piedi' && Math.random() < 0.28) {
          c.playerPosture = Math.random() < 0.5 ? 'Bloccato' : 'In ginocchio';
          extraEnemy += ' Ti mette **' + c.playerPosture + '**!';
        }
        if (!c.defending && c.playerClothes !== 'Esposto' && Math.random() < 0.30) {
          c.playerClothes = downgradeClothes(c.playerClothes);
          const wornSl = state.equip.torace ? 'torace' : (state.equip.gambe ? 'gambe' : (state.equip.intimo ? 'intimo' : null));
          if (wornSl) {
            const wItem = CAT_MAP[state.equip[wornSl]];
            if (Math.random() < 0.45) {
              c.rippedClothes = c.rippedClothes || [];
              c.rippedClothes.push({ slot: wornSl, id: state.equip[wornSl] });
              state.equip[wornSl] = null;
              if (state.damagedEquip) delete state.damagedEquip[wornSl];
              extraEnemy += '\n' + (pickFreshScene(COMBAT_LAYERS.clothes_ripped, 'cl_rip', { N, ITEM: wItem ? wItem.nome : 'i tuoi abiti' }, state.genere) || ('**TI STRAPPA ' + (wItem ? wItem.nome : 'gli abiti') + '!**')).replace(/\*\(Distrutto[^)]*\)\*/g, '*(Strappato: se vinci lo recuperi danneggiato e puoi farlo riparare dal Sarto!)*');
            } else {
              c.removedClothes = c.removedClothes || [];
              c.removedClothes.push({ slot: wornSl, id: state.equip[wornSl] });
              state.equip[wornSl] = null;
              extraEnemy += '\n' + (pickFreshScene(COMBAT_LAYERS.clothes_stripped, 'cl_str', { N, ITEM: wItem ? wItem.nome : 'i tuoi abiti' }, state.genere) || ('**Ti sfila ' + (wItem ? wItem.nome : 'i vestiti') + '!**'));
            }
          } else {
            extraEnemy += ' Resti ancora più **' + c.playerClothes + '**!';
          }
        }
        if (isCombo && Math.random() < 0.45) {
          const applied = forceEnemyItemOnPlayer(en);
          if (applied) extraEnemy += ' **COMBO! Ti chiude addosso: ' + applied.nome + '**!';
        }

        const enBadges = [];
        if (isCombo) enBadges.push('🔥 COMBO!');
        if (pHp) enBadges.push('-' + pHp + ' HP');
        if (pLib) enBadges.push('+' + pLib + ' Voglia');
        if (em.contatto) enBadges.push('⚡ Reazione Disponibile!');
        // Auto-train PG Sub bars based on what the enemy did to you!
        if (pHp >= 4) awardPgSubTrain('dolore', Math.min(24, pHp + 8), enBadges);
        if (em.tipo === 'Vincolo' || c.playerPosture === 'Bloccato' || c.playerPosture === 'In ginocchio') awardPgSubTrain('bondage', 20, enBadges);
        if (em.contatto === 'ginocchio_bocca' || em.contatto === 'pacco_faccia') awardPgSubTrain('gola', 24, enBadges);
        else if (em.contatto === 'facesit_figa' || em.contatto === 'petto_schiacciato') awardPgSubTrain('servizio', 20, enBadges);
        else if (em.contatto === 'piegato_tavolo') awardPgSubTrain('anale', 26, enBadges);
        else if (em.contatto === 'spanking_aperto') awardPgSubTrain('dolore', 22, enBadges);
        const fullEnemyTxt = composeEnemyProse(em, en, extraEnemy ? [extraEnemy.trim()] : []);
        addCombatLog('enemy', fullEnemyTxt, (isCombo ? '🔥 COMBO · ' : '') + N + ' — ' + em.nome, enBadges);
        if (en.postura === 'Sbilanciato') en.postura = 'In piedi';
      }
      en.statuses.forEach(s => { s.turni -= 1; });
      en.statuses = en.statuses.filter(s => s.turni > 0);
      if (state.stats.hp <= 0 || c.ended) break;
    }

    if (!c.ended) {
      if (state.stats.hp <= 0) {
        c.ended = 'sconfitta';
        addCombatLog('enemy', 'Le forze ti abbandonano del tutto e crolli a terra sopraffatto.', 'Sconfitta');
      } else {
        // Subspace automatic HP/MP regeneration + Edging training!
        const vtEnd = vogliaTier(state.stats.libido, state.stats.libido_max);
        if (currentStance() === 'sub' && vtEnd.regenHp > 0) {
          state.stats.hp = clamp(state.stats.hp + vtEnd.regenHp, 1, state.stats.hp_max);
          state.stats.mp = clamp(state.stats.mp + vtEnd.regenMp, 0, state.stats.mp_max);
          const rb = ['+' + vtEnd.regenHp + ' HP', '+' + vtEnd.regenMp + ' MP'];
          awardPgSubTrain('edging', 16, rb);
          addCombatLog('sera', pickFreshScene(COMBAT_LAYERS.subspace_regen, 'sub_reg', {}, state.genere) || 'Il calore del **Subspace** trasforma il dolore in endorfine rigenerandoti corpo e mente!', 'Rigenerazione Subspace', rb);
        }
        c.turn += 1;
        const wLib = Math.round((currentWeatherObj().libTurn || 0) * weatherMitigationMult());
        if (wLib > 0) state.stats.libido = clamp(state.stats.libido + wLib, 0, state.stats.libido_max);
        if (c.pinCooldown > 0) c.pinCooldown -= 1;
        (c.partyUnits || []).forEach(u => { u.acted = false; if (u.postura !== 'In piedi' && Math.random() < 0.5) u.postura = 'In piedi'; });
        addCombatLog('sep', '✦ TURNO ' + c.turn + ' ✦');
        if (state.sera.sveglia) c.seraCharge = Math.min(2, c.seraCharge + 1);
      }
    }
    renderHud(); renderCombat(); autoSave();
  }

  function finishCombat(won) {
    const c = state.combat;
    const def = STORY.scontri[c.id];
    const lent = (c && c.lentItems) ? c.lentItems.slice() : [];
    const remCl = (c && c.removedClothes) ? c.removedClothes.slice() : [];
    const ripCl = (c && c.rippedClothes) ? c.rippedClothes.slice() : [];
    state.combat = null;
    advanceMinutes(25);
    spendEnergy(8, false);
    setMusic('hub');

    state.lastCombatWonAsSub = !!(won && (currentStance() === 'sub' || (c && c.enemies && c.enemies.every(e => e.culmine || e.libido >= e.libido_max))));
    if (won) {
      sfx('win');
      unlockColl('bestiario', def.id);
      if (state.chastityKeyHolder === 'enemy:' + def.id) { state.chastityKeyHolder = null; toast('Hai recuperato la Chiave della tua Castità!'); }
      lent.forEach(id => addBag(id, 1));
      if (remCl.length) {
        remCl.forEach(rc => {
          if (!state.equip[rc.slot] && !isClothesLockedBySera()) state.equip[rc.slot] = rc.id;
          else addBag(rc.id, 1);
        });
        toast('Hai recuperato e rimesso gli abiti che ti avevano sfilato!');
      }
      if (ripCl.length) {
        ensureDamageState();
        ripCl.forEach(rc => {
          if (!state.equip[rc.slot] && !isClothesLockedBySera()) {
            state.equip[rc.slot] = rc.id;
            state.damagedEquip[rc.slot] = true;
          } else {
            addBag(rc.id, 1);
            state.damagedWardrobe[rc.id] = (state.damagedWardrobe[rc.id] || 0) + 1;
          }
        });
        toast('⚠ ' + ripCl.length + ' abiti strappati recuperati DANNEGGIATI: riparali dal Sarto o nel Covo!');
      }
      const skB = getSkillBonuses();
      addRep(Math.round(4 * (1 + (skB.timorePct || 0) / 100)), 0);
      if (def.id === 'boss_marrok' || (c && c.pitMeta && c.pitMeta.champId) || /taglia_corvus/.test(def.id)) {
        grantBonusPaOnce('pa_win_' + def.id, 1, 'Prima vittoria su ' + def.nome);
      }
      addLog('Vittoria contro ' + def.nome + '.');
      if (c && c.dungeonMeta && activeDungeon) {
        activeDungeon.roomIdx += 1;
        autoSave(); renderHud(); renderDungeonRoom();
        return;
      }
      if (c && c.dailyContractMeta) {
        const dm = c.dailyContractMeta;
        if (!state.dailyContractsState.done.includes(dm.id)) state.dailyContractsState.done.push(dm.id);
        state.stats.oro += dm.oro;
        const db = ['+' + dm.oro + ' Oro'];
        awardXp(dm.xp, db);
        autoSave(); renderHub();
        setEvent('📜 Incarico Completato — ' + dm.titolo, 'Hai portato a termine l\'incarico **' + dm.titolo + '** con successo! Riscuoti subito la tua paga sonante e l\'esperienza guadagnata sul campo.', db);
        return;
      }
      if (c && c.pitMeta) {
        resolvePitFightResult(true, c.pitMeta);
        return;
      }
      const proceedWin = () => {
        if (def.nodo_vittoria && NODES[def.nodo_vittoria]) { enterStoryNode(def.nodo_vittoria); return; }
        autoSave(); renderHub();
      };
      if (c && c.enemies && c.enemies.length && ['fm_doppia', 'fm_pesante', 'fm_compatta', 'sucker_portatile'].some(id => bagQty(id) > 0)) {
        openPostCombatMachineModal(def, c.enemies, proceedWin);
        return;
      }
      if (def.nodo_vittoria && NODES[def.nodo_vittoria]) {
        enterStoryNode(def.nodo_vittoria);
        return;
      }
    } else {
      addRep(0, 6);
      if (remCl.length || ripCl.length) addLog('Sconfitta: hai perso gli abiti sfilati o strappati (' + (remCl.length + ripCl.length) + ' pezzi)!');
      const pUnits = (c && c.partyUnits) ? c.partyUnits : [];
      for (const u of pUnits) {
        const idxP = state.prigioniere.findIndex(x => x.id === u.id);
        if (idxP < 0) continue;
        const pr = state.prigioniere[idxP];
        if (u.ko || Math.random() < 0.45) {
          state.prigioniere.splice(idxP, 1);
          state.party = state.party.filter(id => id !== u.id);
          state.capturedCompanions.push(pr);
          addLog('⛓ SCONFITTA: ' + pr.nome + ' è stata CATTURATA dai nemici! Riscattala al Mercato Notturno degli Schiavi!');
          toast('⛓ ' + pr.nome.split(',')[0] + ' catturata! Vai al Mercato Notturno per riscattarla!');
        } else {
          state.party = state.party.filter(id => id !== u.id);
          pr.obbedienza = Math.max(10, (pr.obbedienza || 40) - 8);
          pr.stress = clamp((pr.stress || 0) + 18, 0, 100);
          if (pr.equip && pr.equip.torace) pr.equip.torace = null;
          addLog('🏃 ' + pr.nome + ' è fuggita nel caos tornando al Covo (-8% Obb., abiti strappati)!');
        }
      }
      addLog('Sconfitta contro ' + def.nome + '.');
      if (c && c.dungeonMeta) {
        openDungeonCellEscape(c.dungeonMeta);
        autoSave();
        return;
      }
      if (c && c.pitMeta) {
        resolvePitFightResult(false, c.pitMeta);
        return;
      }
      // Apply 4-phase CNC / Non-Sex defeat sequence coherently with enemy gender & filters (NO Game Over!)
      const leadEn = (c && c.enemies && c.enemies[0]) ? c.enemies[0] : { nome: def.nome || 'Avversario', genere: 'donna', arma: null };
      const cncOnEnemy = isCncForcedForEnemy(leadEn.genere);
      const nonSexOnEnemy = isNonSexEnemy(leadEn.genere);
      const lossRed = (getSkillBonuses().defeatLossRed || 0) / 100;
      const lostGold = Math.round(state.stats.oro * Math.max(0.08, 0.22 * (1 - lossRed)));
      state.stats.oro = Math.max(0, state.stats.oro - lostGold);
      state.stats.hp = Math.max(25, Math.round(state.stats.hp_max * 0.45));
      state.stats.libido = cncOnEnemy ? Math.min(85, Math.round(state.stats.libido_max * 0.65)) : 0;
      if (cncOnEnemy && state.equip && !state.equip.castita) {
        const lockId = state.genere === 'donna' ? 'cintura_castita' : 'gabbia_castita';
        if (CAT_MAP[lockId] && isItemCompatible(CAT_MAP[lockId], state)) {
          state.equip.castita = lockId;
          state.chastityKeyHolder = 'enemy:' + def.id;
        }
      }
      if (CNC_DEFEATS && (cncOnEnemy || nonSexOnEnemy || !def.nodo_sconfitta || !NODES[def.nodo_sconfitta])) {
        const seqKey = cncOnEnemy
          ? (leadEn.genere === 'futa' ? 'cnc_futa' : (leadEn.genere === 'uomo' ? 'cnc_uomo' : 'cnc_donna'))
          : (nonSexOnEnemy ? (leadEn.genere === 'uomo' ? 'nonsex_uomo' : 'nonsex_donna') : (leadEn.genere === 'uomo' ? 'cnc_uomo' : 'cnc_donna'));
        openDefeatSequenceModal(seqKey, leadEn, def, lostGold, remCl.length, () => {
          if (def.nodo_sconfitta && NODES[def.nodo_sconfitta] && !cncOnEnemy && !nonSexOnEnemy) enterStoryNode(def.nodo_sconfitta);
          else renderHub();
        });
        autoSave();
        return;
      }
      if (def.nodo_sconfitta && NODES[def.nodo_sconfitta]) {
        enterStoryNode(def.nodo_sconfitta);
        return;
      }
    }
    autoSave();
    renderHub();
  }

  // ---------------- MODALS ----------------
  function openModal(title, html) {
    $('modal-title').textContent = adaptNpcText(title);
    $('modal-body').innerHTML = adaptNpcText(html || '');
    $('modal-backdrop').classList.remove('hidden');
  }
  function closeModal() { $('modal-backdrop').classList.add('hidden'); }

  function openDefeatSequenceModal(seqKey, leadEn, def, lostGold, rippedN, onDone) {
    const seq = (CNC_DEFEATS && CNC_DEFEATS[seqKey]) || null;
    if (!seq || !seq.phases || !seq.phases.length) {
      if (onDone) onDone();
      return;
    }
    const N = (leadEn.nome || 'Avversario').split(',')[0];
    const EW = enemyWeaponLabel(leadEn);
    const W = playerWeaponLabel();
    const cond = rippedN > 0 ? ('strappati (' + rippedN + ' capi persi)') : 'in disordine';
    const subVars = (txt) => resolveGen(String(txt || '').replace(/\{N\}/g, N).replace(/\{EW\}/g, EW).replace(/\{W\}/g, W).replace(/\{LOST_GOLD\}/g, String(lostGold)).replace(/\{COND_ABITI\}/g, cond), state.genere);
    let idx = 0;
    const renderPhase = () => {
      const ph = seq.phases[idx];
      const isLast = idx >= seq.phases.length - 1;
      openModal(seq.titolo + ' · ' + def.nome,
        '<div class="defeat-phase-box">' +
          '<div class="m-row"><strong>' + esc(ph.head) + '</strong><span class="pill-gold">' + (idx + 1) + '/' + seq.phases.length + '</span></div>' +
          '<div class="scene-desc" style="font-size:15px">' + fmtProse(subVars(ph.text)) + '</div>' +
          (idx === 2 ? '<div class="debuff-txt">Oro perso dalla borsa: -' + lostGold + ' Oro (la cassa nel Covo è al sicuro!)' + (state.chastityKeyHolder === 'enemy:' + def.id ? ' · 🔒 Chiuso in castità (chiave trattenuta da ' + esc(N) + ')' : '') + '</div>' : '') +
        '</div>' +
        '<div class="chip-row">' +
          (isLast
            ? '<button type="button" class="btn-crimson" id="def-finish">Rialzati e Torna in Gioco →</button>'
            : '<button type="button" class="btn-crimson" id="def-next">' + esc(ph.btn || 'Continua →') + '</button>') +
        '</div>'
      );
      if ($('def-next')) $('def-next').onclick = () => { sfx('hit'); idx += 1; renderPhase(); };
      if ($('def-finish')) $('def-finish').onclick = () => { sfx('click'); closeModal(); if (onDone) onDone(); };
    };
    renderPhase();
  }

  // UNIFIED 13-SLOT CHARACTER CUSTOMIZATION (PG, PRIGIONIERE, SOTTOMESSE)
  let equipQuery = '';
  function openEquipModal(targetType, targetId, qFilter) {
    ensureV1State();
    if (typeof qFilter === 'string') equipQuery = qFilter;
    const isPg = targetType === 'pg';
    const target = isPg ? state : state.prigioniere.find(p => p.id === targetId);
    if (!target) return;
    if (!target.equip) target.equip = emptyEquip();
    const mods = calcEquipMods(target.equip);
    const activeSet = activeSetOn(target);
    const activeToySet = activeToySetOn(target);

    const tabsHtml =
      '<div class="m-tabs">' +
        [['armi', '⚔ Armi (1)'], ['vestiario', 'Vestiario (4)'], ['accessori', 'Accessori & Vincoli (5)'], ['giochi', 'Giochi & Strap-on (5)'], ['piercing', '💎 Piercing (' + Object.keys((target.piercings || {})).length + ')']].map(([k, l]) =>
          '<button type="button" class="m-tab' + (equipTab === k ? ' active' : '') + '" data-eq-tab="' + k + '">' + l + '</button>'
        ).join('') +
      '</div>';

    const summaryHtml =
      '<div class="m-card">' +
        '<div class="m-row"><strong>' + esc(target.nome) + (isPg ? ' (Protagonista)' : ' (' + (target.rango === 'sottomessa' ? 'Sottomessa' : 'Prigioniera') + ')') + '</strong>' +
        '<div class="chip-row">' + (isAtCovo() ? '<span class="baule-link-pill">📦 Baule Collegato</span>' : '') + (!isPg ? '<button type="button" class="btn-sm" id="btn-back-prig">← Lista Sub</button>' : '<span class="pill-gold">👗 Scorta: ' + wardrobeUsedCount() + '/' + wardrobeCapacityInfo().total + '</span>') + '</div></div>' +
        (activeSet ? '<div class="owned-pill" style="align-self:flex-start">👗 Set Vestiario: ' + esc(activeSet.def.nome) + ' — ' + esc(activeSet.def.bonusTxt) + '</div>' : '') +
        (activeToySet ? '<div class="toy-set-pill" style="align-self:flex-start">🔥 Set Giocattoli: ' + esc(activeToySet.def.nome) + ' — ' + esc(activeToySet.def.bonusTxt) + '</div>' : '') + castInfoLine +
        '<div class="buff-txt">Buff: +' + mods.def + ' DEF · +' + mods.atk + ' ATK · +' + mods.mag + ' MAG · +' + mods.ep + ' EP · +' + mods.ctrl + '% Ctrl · +' + mods.lib_gen + '% Sens.</div>' +
        '<div class="debuff-txt">Debuff: +' + mods.stress + '% Stress · ' + (mods.spd < 0 ? mods.spd + ' SPD · ' : '') + (mods.castita ? 'Castità Chiusa · ' : '') + (mods.silenzio ? 'Imbavagliato' : 'Voce libera') + '</div>' +
        '<div class="shop-search-row"><input type="text" id="eq-search-in" class="shop-search-in" placeholder="Filtra i tuoi oggetti posseduti (es. bunny, lattice, stivali)..." value="' + esc(equipQuery) + '"></div>' +
      '</div>';

    // One-Tap "Indossa Set Completo" bar for sets where target/player owns >= 2 pieces!
    const ownedInInvOrTarget = (id) => {
      if (Object.values(target.equip || {}).includes(id)) return true;
      return availEquipQty(id) > 0;
    };
    const setCards = SET_DEFS.map(sd => {
      const ownedPieces = sd.pieces.filter(ownedInInvOrTarget);
      if (ownedPieces.length < 2) return '';
      const complete = ownedPieces.length >= sd.minFull;
      return '<div class="set-quick-card' + (complete ? ' is-complete' : '') + '">' +
        '<div class="m-row"><strong>' + esc(sd.nome) + '</strong><span class="pill-gold">' + ownedPieces.length + '/' + sd.pieces.length + '</span></div>' +
        '<div class="muted" style="font-size:10.5px">' + esc(sd.bonusTxt) + '</div>' +
        (complete
          ? '<button type="button" class="btn-sm ok" data-wear-set="' + sd.id + '">✦ Indossa Set Completo (' + ownedPieces.length + ' pezzi)</button>'
          : '<span class="muted" style="font-size:10.5px">Servono almeno ' + sd.minFull + ' pezzi per indossare il Set</span>') +
      '</div>';
    }).filter(Boolean).join('');

    const toySetCards = TOY_SET_DEFS.map(td => {
      const ownedPieces = td.pieces.filter(ownedInInvOrTarget);
      if (ownedPieces.length < 2) return '';
      const complete = ownedPieces.length >= td.minFull;
      return '<div class="set-quick-card' + (complete ? ' is-complete' : '') + '" style="border-color:rgba(244,114,182,0.45)">' +
        '<div class="m-row"><strong>🔥 ' + esc(td.nome) + '</strong><span class="toy-set-pill">' + ownedPieces.length + '/' + td.pieces.length + '</span></div>' +
        '<div class="muted" style="font-size:10.5px">' + esc(td.bonusTxt) + '</div>' +
        (complete
          ? '<button type="button" class="btn-sm pink" data-wear-toyset="' + td.id + '">🔥 Applica Set Giocattoli (' + ownedPieces.length + ' pezzi)</button>'
          : '<span class="muted" style="font-size:10.5px">Servono almeno ' + td.minFull + ' pezzi per il bonus Set Giocattoli</span>') +
      '</div>';
    }).filter(Boolean).join('');
    const setsBarHtml = (setCards || toySetCards)
      ? '<div class="m-card"><strong>✦ Set Completi Posseduti (Vestiario + Giocattoli cumulabili!)</strong><div class="set-quick-grid">' + setCards + toySetCards + '</div></div>'
      : '';

    const q = (equipQuery || '').trim().toLowerCase();
    const slots = SLOTS_DEF.filter(s => s.tab === equipTab);
    ensurePiercingState(target);
    const pModsT = calcPiercingMods(target);
    const castInfoLine = (isPg && target.equip && target.equip.castita)
      ? '<div class="chastity-day-pill">🔒 Giorni in castità: ' + (state.chastityDays || 0) + 'g · Chiave: ' + esc(keyholderDisplayName(state.chastityKeyHolder)) + '</div>'
      : '';
    let cardsHtml = '';
    if (equipTab === 'piercing') {
      const compP = (PIERCINGS && PIERCINGS.items) ? PIERCINGS.items.filter(pd => isPiercingCompatible(pd, target)) : [];
      const installedP = compP.filter(pd => hasPiercing(target, pd.id));
      const linksList = (PIERCINGS && PIERCINGS.links) ? PIERCINGS.links.filter(ld => ld.anat === 'unisex' || (ld.anat === 'male' && target.genere !== 'donna') || (ld.anat === 'female' && target.genere === 'donna')) : [];
      cardsHtml =
        '<div class="m-card">' +
          '<div class="m-row"><strong>💎 Piercing Installati (' + installedP.length + '/' + compP.length + ')</strong><button type="button" class="btn-crimson" id="btn-go-pierce-studio">+ Nuovo Piercing in Ambulatorio</button></div>' +
          '<div class="buff-txt">Bonus Piercing &amp; Collegamenti: +' + pModsT.ep + ' EP · +' + pModsT.res + ' RES · +' + pModsT.ctrl + '% Ctrl · +' + pModsT.lib_gen + '% Sens.' + (pModsT.freshCount ? ' · ⏳ ' + pModsT.freshCount + ' Freschi!' : '') + '</div>' +
          (installedP.length
            ? '<div class="pierce-grid">' + installedP.map(pd => {
                const fr = isPiercingFresh(target, pd.id);
                return '<div class="pierce-card' + (fr ? ' is-fresh' : ' is-healed') + '">' +
                  '<div class="m-row"><strong>' + esc(pd.nome) + '</strong>' + (fr ? '<span class="fresh-pill">⏳ Fresco ' + piercingFreshRemainingTxt(target, pd.id) + '</span>' : '<span class="owned-pill">✓ Guarito</span>') + '</div>' +
                  '<div class="muted" style="font-size:11px">+' + pd.ep + ' EP · ' + esc(pd.desc) + '</div></div>';
              }).join('') + '</div>'
            : '<div class="muted" style="font-size:12px">Nessun piercing ancora. Vai in Ambulatorio → Studio Piercing Intimi!</div>') +
        '</div>' +
        '<div class="m-card"><strong>⛓ Collegamenti, Catene, Pesi &amp; Lucchetto Labiale</strong><div class="muted" style="font-size:11px">Ogni piercing deve essere <b>Guarito</b> prima di collegare catene, pesi, guinzaglio o lucchetti!</div>' +
          linksList.map(ld => {
            const active = (target.piercingLinks || []).includes(ld.id);
            const chk = canApplyPiercingLink(ld, target);
            const lockedByOther = active && ld.isPadlock && isPg && state.piercingPadlockHolder;
            return '<div class="set-row"><div><b>' + esc(ld.nome) + '</b><div class="muted" style="font-size:11px">' + esc(ld.desc) + '</div>' + (!active && !chk.ok ? '<div class="debuff-txt">' + esc(chk.reason) + '</div>' : '') + '</div>' +
              (active
                ? (lockedByOther ? '<span class="fresh-pill">🔒 Chiave: ' + esc(keyholderDisplayName(state.piercingPadlockHolder)) + '</span>' : '<button type="button" class="btn-sm danger" data-toggle-link="' + ld.id + '">Scollega</button>')
                : '<button type="button" class="btn-sm ok" data-toggle-link="' + ld.id + '"' + (chk.ok ? '' : ' disabled') + '>Collega</button>') +
            '</div>';
          }).join('') +
        '</div>';
    } else {
      cardsHtml = '<div class="slot-grid">' + slots.map(sl => {
      const curId = target.equip[sl.key];
      const cur = curId ? CAT_MAP[curId] : null;
      const srcList = mergedEquipSourceList(sl.tab);
      const avail = srcList.filter(b => b.qty > 0 && CAT_MAP[b.id] && CAT_MAP[b.id].slot === sl.key && isItemCompatible(CAT_MAP[b.id], target) && (!q || CAT_MAP[b.id].nome.toLowerCase().includes(q)));
      return '<div class="m-card">' +
        '<div class="m-row"><span class="pill-gold">' + sl.label + '</span>' +
          (cur ? (isPg && ((sl.key === 'castita' && state.chastityKeyHolder) || (areHandsBound() && sl.key !== 'polsi') || (sl.key === 'polsi' && areHandsBound())) ? '<button type="button" class="btn-sm pink" data-ask-help="' + sl.key + '">🔒 Chiedi Aiuto</button>' : '<button type="button" class="btn-sm danger" data-uneq="' + sl.key + '">Togli</button>') : '<span class="muted" style="font-size:11px">Vuoto</span>') +
        '</div>' +
        (cur
          ? '<strong>' + esc(cur.nome) + (isPg && isEquipSlotDamaged(sl.key) ? ' <span class="dmg-pill">⚠ Strappato (-50% DEF)</span>' : '') + '</strong><div class="buff-txt">' + esc(cur.buff_txt) + '</div><div class="debuff-txt">' + esc(cur.debuff_txt) + '</div>'
          : '<div class="muted" style="font-size:12px">Nessun oggetto in questo slot.</div>') +
        (avail.length
          ? '<div class="chip-row">' + avail.slice(0, 14).map(b => '<button type="button" class="chip" data-eq-slot="' + sl.key + '" data-eq-id="' + b.id + '">' + esc(CAT_MAP[b.id].nome) + ' (×' + b.qty + ')</button>').join('') + (avail.length > 14 ? '<span class="muted" style="font-size:10.5px">+' + (avail.length - 14) + ' altri (usa il filtro sopra)</span>' : '') + '</div>'
          : '<div class="muted" style="font-size:11px">' + (q ? 'Nessuna corrispondenza.' : 'Nessun oggetto disponibile in scorta per questo slot.') + '</div>') +
      '</div>';
    }).join('') + '</div>';
    }

    openModal((isPg ? 'Modifica PG' : 'Modifica ' + target.nome.split(',')[0]) + ' — 15 Slot & Piercing', tabsHtml + summaryHtml + (equipTab === 'piercing' ? '' : setsBarHtml) + cardsHtml);
    if ($('btn-go-pierce-studio')) $('btn-go-pierce-studio').onclick = () => openPiercingStudioModal(targetType, targetId);
    $('modal-body').querySelectorAll('[data-toggle-link]').forEach(b => b.onclick = () => {
      const lid = b.dataset.toggleLink;
      const ld = (PIERCINGS.links || []).find(x => x.id === lid);
      if (!ld) return;
      ensurePiercingState(target);
      if (target.piercingLinks.includes(lid)) {
        if (ld.isPadlock && isPg && state.piercingPadlockHolder) { toast('🔒 Serve la chiave o il Fabbro Clandestino!'); return; }
        target.piercingLinks = target.piercingLinks.filter(x => x !== lid);
        toast('Scollegato: ' + ld.nome);
        autoSave(); renderHud(); openEquipModal(targetType, targetId);
      } else {
        const chk = canApplyPiercingLink(ld, target);
        if (!chk.ok) { toast(chk.reason); return; }
        if (ld.isPadlock && isPg) {
          openKeyholderChoiceModal(ld, (kh) => {
            target.piercingLinks.push(lid);
            state.piercingPadlockHolder = kh;
            sfx('equip'); toast('🔒 Applicato ' + ld.nome + '!');
            autoSave(); renderHud(); openEquipModal(targetType, targetId);
          });
          return;
        }
        target.piercingLinks.push(lid);
        sfx('equip'); toast('⛓ Collegato: ' + ld.nome);
        autoSave(); renderHud(); openEquipModal(targetType, targetId);
      }
    });

    if ($('btn-back-prig')) $('btn-back-prig').onclick = () => openPrisonersModal();
    if ($('eq-search-in')) $('eq-search-in').onchange = (e) => openEquipModal(targetType, targetId, e.target.value);
    $('modal-body').querySelectorAll('[data-eq-tab]').forEach(b => b.onclick = () => { equipTab = b.dataset.eqTab; openEquipModal(targetType, targetId); });
    $('modal-body').querySelectorAll('[data-ask-help]').forEach(b => { b.onclick = () => openAskHelpModal(b.dataset.askHelp); });

    // One-Tap Equip Complete Set!
    $('modal-body').querySelectorAll('[data-wear-toyset]').forEach(b => b.onclick = () => {
      if (isPg && areHandsBound()) { toast('⛓ Hai le mani bloccate! Fatti prima liberare.'); return; }
      const td = TOY_SET_DEFS.find(x => x.id === b.dataset.wearToyset);
      if (!td) return;
      let equippedN = 0;
      for (const pid of td.pieces) {
        const it = CAT_MAP[pid];
        if (!it) continue;
        if (target.equip[it.slot] === pid) { equippedN++; continue; }
        if (isPg && it.slot === 'castita' && state.chastityKeyHolder) continue;
        if (availEquipQty(pid) > 0 && takeEquipItem(pid, 1)) {
          if (target.equip[it.slot]) returnUnequipItem(target.equip[it.slot], isPg);
          target.equip[it.slot] = pid;
          equippedN++;
        }
      }
      sfx('equip');
      toast('🔥 Applicato ' + td.nome + ' (' + equippedN + ' pezzi)!');
      autoSave(); renderHud(); openEquipModal(targetType, targetId);
    });

    $('modal-body').querySelectorAll('[data-wear-set]').forEach(b => b.onclick = () => {
      if (isPg && areHandsBound()) { toast('⛓ Hai le mani bloccate! Fatti prima liberare.'); return; }
      if (isPg && isClothesLockedBySera()) { toast('✦ Sigillo di Nudità di Sera attivo!'); return; }
      const sd = SET_DEFS.find(x => x.id === b.dataset.wearSet);
      if (!sd) return;
      let equippedN = 0;
      for (const pid of sd.pieces) {
        const it = CAT_MAP[pid];
        if (!it) continue;
        if (target.equip[it.slot] === pid) { equippedN++; continue; }
        if (isPg && it.slot === 'castita' && state.chastityKeyHolder) continue;
        if (availEquipQty(pid) > 0 && takeEquipItem(pid, 1)) {
          if (target.equip[it.slot]) returnUnequipItem(target.equip[it.slot], isPg);
          target.equip[it.slot] = pid;
          equippedN++;
        }
      }
      sfx('equip');
      toast('✦ Indossato ' + sd.nome + ' (' + equippedN + ' pezzi)!');
      autoSave(); renderHud(); openEquipModal(targetType, targetId);
    });

    $('modal-body').querySelectorAll('[data-uneq]').forEach(b => {
      b.onclick = () => {
        const sl = b.dataset.uneq;
        const old = target.equip[sl];
        if (old) {
          returnUnequipItem(old, isPg);
          if (isPg && state.damagedEquip && state.damagedEquip[sl]) {
            delete state.damagedEquip[sl];
            state.damagedWardrobe[old] = (state.damagedWardrobe[old] || 0) + 1;
          }
          target.equip[sl] = null;
        }
        autoSave(); renderHud(); openEquipModal(targetType, targetId);
      };
    });
    $('modal-body').querySelectorAll('[data-eq-id]').forEach(b => {
      b.onclick = () => {
        const sl = b.dataset.eqSlot, id = b.dataset.eqId;
        if (isPg && ['torace', 'gambe', 'intimo'].includes(sl) && isClothesLockedBySera()) {
          toast('✦ Sigillo di Nudità di Sera attivo: ' + state.sera.clothesLock.desc);
          return;
        }
        if (isPg && areHandsBound()) {
          toast('⛓ Hai le mani bloccate! Non puoi cambiare equipaggiamento da solo.');
          return;
        }
        const itemToEq = CAT_MAP[id];
        if (!isItemCompatible(itemToEq, target)) { toast('Incompatibile con l\'anatomia di ' + target.nome + '!'); return; }
        const pChk = canEquipItemWithPiercings(itemToEq, target);
        if (!pChk.ok) { toast('💎 ' + pChk.reason); return; }
        if (isPg && sl === 'castita') {
          openKeyholderChoiceModal(itemToEq, (kh) => {
            if (!takeEquipItem(id, 1)) return;
            if (target.equip[sl]) returnUnequipItem(target.equip[sl], isPg);
            target.equip[sl] = id;
            state.chastityKeyHolder = kh;
            state.chastityDays = 0;
            state.chastityLastDay = currentDayNumber();
            sfx('equip'); toast('🔒 Chiuso in ' + itemToEq.nome + (kh ? ' (Chiave: ' + keyholderDisplayName(kh) + ')' : ''));
            autoSave(); renderHud(); openEquipModal(targetType, targetId);
          });
          return;
        }
        if (!takeEquipItem(id, 1)) return;
        if (target.equip[sl]) returnUnequipItem(target.equip[sl], isPg);
        target.equip[sl] = id;
        sfx('equip'); toast('Equipaggiato: ' + itemToEq.nome);
        autoSave(); renderHud(); openEquipModal(targetType, targetId);
      };
    });
  }

  function unequipAllToBag(p) {
    if (!p || !p.equip) return 0;
    let count = 0;
    for (const sl of Object.keys(p.equip)) {
      if (p.equip[sl]) { addBag(p.equip[sl], 1); p.equip[sl] = null; count += 1; }
    }
    return count;
  }

  // ---------------- V1.5 REALISTIC 5/7/8/10/12-STEP BDSM TRAINING & ACTIVE PARTY (MAX 2) ----------------
  function subTrainLevel(p) {
    ensureSubStats(p);
    const vals = Object.values(p.areaLv || {});
    const best = vals.length ? Math.max.apply(null, vals) : 0;
    return Math.max(best, Math.floor((p.obbedienza || 0) / 10));
  }

  function subUnlockInfo(p) {
    if (!TRAINING || !TRAINING.sub_profiles) return null;
    const u = TRAINING.sub_profiles[p.id];
    if (!u) return null;
    return {
      lv5Id: u.lv5, lv5Move: STORY.mosse_sbloccabili[u.lv5], area5: u.area5,
      lv10Id: u.lv10, lv10Move: STORY.mosse_sbloccabili[u.lv10], area10: u.area10
    };
  }

  function checkSubMoveUnlocks(p, badges, extraMoveId) {
    ensureSubStats(p);
    const info = subUnlockInfo(p);
    const unlockedNow = [];
    if (extraMoveId && STORY.mosse_sbloccabili[extraMoveId] && !state.mosse.includes(extraMoveId)) {
      state.mosse.push(extraMoveId);
      unlockedNow.push(STORY.mosse_sbloccabili[extraMoveId].nome);
      if (badges) badges.push('★★ MOSSA MASTER: ' + STORY.mosse_sbloccabili[extraMoveId].nome);
    }
    if (info) {
      const a5Lv = (p.areaLv[info.area5] || 0);
      const a10Lv = (p.areaLv[info.area10] || 0);
      if ((a5Lv >= 5 || p.obbedienza >= 55) && info.lv5Id && !state.mosse.includes(info.lv5Id)) {
        state.mosse.push(info.lv5Id);
        unlockedNow.push(info.lv5Move ? info.lv5Move.nome : info.lv5Id);
        if (badges) badges.push('★ NUOVA MOSSA: ' + (info.lv5Move ? info.lv5Move.nome : info.lv5Id));
      }
      if ((a10Lv >= 9 || p.obbedienza >= 95) && info.lv10Id && !state.mosse.includes(info.lv10Id)) {
        state.mosse.push(info.lv10Id);
        unlockedNow.push(info.lv10Move ? info.lv10Move.nome : info.lv10Id);
        if (badges) badges.push('★★ MOSSA MASTER: ' + (info.lv10Move ? info.lv10Move.nome : info.lv10Id));
      }
    }
    return unlockedNow;
  }

  function openPrisonersModal() {
    ensureV1State();
    if (!state.prigioniere.length) {
      openModal('Prigioniere & Sottomesse', '<div class="m-card">Non hai ancora catturato nessuno. Porta almeno una **Corda da Cattura** in Borsa e sconfiggi **Nira** in Taverna, **Vex** nella Bacheca, **Rossa** al Magazzino, **Kora/Vael** ai Bagni o **Leda** al Ponte!</div>');
      return;
    }
    const atCovo = state.hub === 'covo_sotterraneo';
    const partyHeader = '<div class="m-card"><div class="m-row"><strong>⛓ Scorta Attiva al Guinzaglio: ' + state.party.length + ' / 2</strong><span class="muted" style="font-size:11px">Le compagne in scorta combattono al tuo fianco (Opzione B) e portano le Bisacce Pony!</span></div></div>';

    const html = partyHeader + state.prigioniere.map(p => {
      ensureSubStats(p);
      const uInfo = subUnlockInfo(p);
      const inP = isInParty(p.id);
      const sfinita = isSubSfinita(p);
      const soreZones = Object.keys(p.soreUntil || {}).filter(k => isSubSore(p, k));
      const isSott = p.rango === 'sottomessa';
      const canPromote = !isSott && p.obbedienza >= 80;
      const m5Done = uInfo && state.mosse.includes(uInfo.lv5Id);
      const m10Done = uInfo && state.mosse.includes(uInfo.lv10Id);

      const statePills = (sfinita ? '<span class="state-pill">😴 SFINITA (' + hoursLeft(p.sfinitaUntil) + 'h — No lavoro/training)</span>' : '') +
        soreZones.map(z => '<span class="lim-pill">⚠ Indolenzita: ' + esc(TRAINING.areas[z] || z) + ' (' + hoursLeft(p.soreUntil[z]) + 'h)</span>').join('');

      const affPills = '<div class="aff-row">' +
        (p.affinities || []).map(a => '<span class="aff-pill">★ ' + esc(TRAINING.areas[a] || a) + '</span>').join('') +
        (p.limits || []).map(l => '<span class="lim-pill">✕ Limite: ' + esc(TRAINING.areas[l] || l) + '</span>').join('') +
      '</div>';

      const areaLine = Object.entries(p.areaLv).map(([k, v]) => (TRAINING.areas[k] || k).split(' ')[0] + ' Lv.' + v).join(' · ');

      return '<div class="m-card">' +
        '<div class="m-row"><strong>' + esc(subDisplayName(p)) + ' <span class="char-pill">' + esc(getSubCharacter(p)) + '</span>' + (inP ? ' <span class="owned-pill">⛓ IN SCORTA</span>' : '') + (p.tiedOnStation ? ' <span class="tied-pill">⛓ Legata: ' + esc(p.tiedOnStation.split(' ')[1] || 'Covo') + '</span>' : '') + ((p.complici && p.complici.length) ? ' <span class="complici-pill">💞 ' + p.complici.length + ' Complice</span>' : '') + '</strong><span class="pill-gold">' + (isSott ? '★ SOTTOMESSA' : 'PRIGIONIERA') + ' · Asserv. ' + p.obbedienza + '%</span></div>' +
        '<div class="tr-dash">' +
          '<div class="tr-meter"><span>Energie: <b>' + p.energy + '%</b></span><div class="s-bar"><i class="b-ene" style="width:' + p.energy + '%"></i></div></div>' +
          '<div class="tr-meter"><span>Voglia: <b>' + p.voglia + '%</b></span><div class="s-bar"><i class="b-lib" style="width:' + p.voglia + '%"></i></div></div>' +
        '</div>' +
        (statePills ? '<div class="aff-row">' + statePills + '</div>' : '') +
        affPills +
        '<div class="muted" style="font-size:11px;margin-top:3px">' + esc(areaLine) + ' · Elasticità Anale ' + Math.round(p.elasticity.anale || 0) + '% (min ' + (p.clinicMods.minElAnale || 0) + '%) / Gola ' + Math.round(p.elasticity.gola || 0) + '%</div>' +
        (p.clinicDone.length ? '<div class="aff-row"><span class="clinic-badge">🩺 ' + p.clinicDone.length + ' Potenz. Clinici · Rec. Ene ×' + (p.clinicMods.eneRecMult || 1).toFixed(2) + (p.clinicMods.bonusHp ? ' · +' + p.clinicMods.bonusHp + ' HP Party' : '') + '</span></div>' : '') +
        (uInfo ? '<div class="train-milestones">' +
          '<span class="tm-pill ' + (m5Done ? 'done' : 'next') + '">' + (m5Done ? '✓ ' : '🔒 ') + esc(uInfo.lv5Move ? uInfo.lv5Move.nome : 'Mossa 1') + '</span>' +
          '<span class="tm-pill ' + (m10Done ? 'done' : 'next') + '">' + (m10Done ? '✓ ' : '🔒 ') + esc(uInfo.lv10Move ? uInfo.lv10Move.nome : 'Mossa 2') + '</span>' +
        '</div>' : '') +
        (isSott && !inP ? '<div class="chip-row">' +
          [['covo', 'Riposo Covo'], ['taverna', 'Lavora Taverna'], ['bottega', 'Lavora Bottega']].map(([mk, ml]) =>
            '<button type="button" class="chip' + (p.mansione === mk ? ' active' : '') + '" data-job-p="' + p.id + '" data-job="' + mk + '">' + ml + '</button>'
          ).join('') + '</div>' : '') +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" data-train-hub="' + p.id + '">' + (atCovo ? '🔥 Sala Addestramento' : '🔒 Addestra (Solo al Covo)') + '</button>' +
          '<button type="button" class="btn-sm ' + (inP ? 'danger' : 'ok') + '" data-toggle-party="' + p.id + '">' + (inP ? 'Lascia al Covo' : '⛓ Porta al Guinzaglio (' + state.party.length + '/2)') + '</button>' +
          '<button type="button" class="btn-sm" data-mod-p="' + p.id + '">✦ Slot &amp; Piercing</button>' +
          '<button type="button" class="btn-sm" data-rename-p="' + p.id + '">✏ Rinomina</button>' +
          (p.tiedOnStation ? '<button type="button" class="btn-sm ok" data-untie-p="' + p.id + '">🔓 Slega</button>' : '') +
          (canPromote ? '<button type="button" class="btn-sm ok" data-promote-p="' + p.id + '">★ Consacra</button>' : '') +
          '<button type="button" class="btn-sm danger" data-free-p="' + p.id + '">Libera</button>' +
        '</div>' +
      '</div>';
    }).join('');
    openModal('Prigioniere & Sottomesse (' + state.prigioniere.length + ')', html);

    $('modal-body').querySelectorAll('[data-toggle-party]').forEach(b => b.onclick = () => {
      const id = b.dataset.toggleParty;
      const p = state.prigioniere.find(x => x.id === id);
      if (!p) return;
      if (isInParty(id)) {
        state.party = state.party.filter(x => x !== id);
        toast(p.nome.split(',')[0] + ' lasciata al Covo.');
      } else {
        if (state.party.length >= 2) { toast('Puoi portare al massimo 2 compagne al guinzaglio!'); return; }
        if (isSubSfinita(p)) { toast(p.nome.split(',')[0] + ' è Sfinita e non può combattere!'); return; }
        state.party.push(id);
        toast('⛓ ' + p.nome.split(',')[0] + ' aggiunta alla tua scorta attiva!');
      }
      autoSave(); renderHud(); openPrisonersModal();
    });
    $('modal-body').querySelectorAll('[data-train-hub]').forEach(b => b.onclick = () => {
      if (state.hub !== 'covo_sotterraneo') {
        toast('Puoi addestrare le Sub SOLO dentro il tuo Covo!');
        return;
      }
      openTrainingHub(b.dataset.trainHub);
    });
    $('modal-body').querySelectorAll('[data-mod-p]').forEach(b => b.onclick = () => openEquipModal('prig', b.dataset.modP));
    $('modal-body').querySelectorAll('[data-rename-p]').forEach(b => b.onclick = () => openRenameSubModal(b.dataset.renameP));
    $('modal-body').querySelectorAll('[data-untie-p]').forEach(b => b.onclick = () => {
      const p = state.prigioniere.find(x => x.id === b.dataset.untieP);
      if (p) { p.tiedOnStation = null; toast('🔓 Slegata: ' + subShortName(p)); autoSave(); openPrisonersModal(); }
    });
    $('modal-body').querySelectorAll('[data-promote-p]').forEach(b => b.onclick = () => {
      const p = state.prigioniere.find(x => x.id === b.dataset.promoteP);
      if (!p) return;
      p.rango = 'sottomessa'; p.mansione = 'taverna';
      addRep(6, 0); sfx('win');
      closeModal();
      setEvent('★ Consacrazione — ' + p.nome, p.nome + ' si inginocchia nuda baciandoti gli stivali: da oggi è una **Sottomessa** fedele (lavora al Covo e non disubbidisce in scorta!).', ['Nuovo Rango: Sottomessa', '+6 Timore']);
      autoSave();
    });
    $('modal-body').querySelectorAll('[data-job-p]').forEach(b => b.onclick = () => {
      const p = state.prigioniere.find(x => x.id === b.dataset.jobP);
      if (p) { p.mansione = b.dataset.job; autoSave(); openPrisonersModal(); }
    });
    $('modal-body').querySelectorAll('[data-free-p]').forEach(b => b.onclick = () => {
      const idx = state.prigioniere.findIndex(x => x.id === b.dataset.freeP);
      if (idx < 0) return;
      const p = state.prigioniere.splice(idx, 1)[0];
      state.party = state.party.filter(id => id !== p.id);
      const ret = unequipAllToBag(p);
      toast(p.nome.split(',')[0] + ' liberata' + (ret ? ' (' + ret + ' oggetti tornati in Borsa!)' : ''));
      autoSave(); renderHud(); openPrisonersModal();
    });
  }

  function openTrainingHub(prigId) {
    const p = state.prigioniere.find(x => x.id === prigId);
    if (!p || !TRAINING) return;
    ensureSubStats(p);
    const sfinita = isSubSfinita(p);
    const subChar = getSubCharacter(p);
    const charObj = (TRAINING.characters && TRAINING.characters[subChar]) || { ico: '✦', desc: '' };
    const lubeCount = countToolInCovoOrBag('lub_olio_base') + countToolInCovoOrBag('lubrificante_alchemico') + countToolInCovoOrBag('lub_gel_afrodisiaco') + countToolInCovoOrBag('olio_caldo');
    const P = p.nome.split(',')[0];

    const headHtml =
      '<div class="train-progress">' +
        '<div class="m-row"><strong>' + esc(p.nome) + ' <span class="char-pill">' + charObj.ico + ' ' + esc(subChar) + '</span></strong><div class="chip-row"><button type="button" class="btn-sm" id="th-tog-mast">' + (showMasteredTrain ? 'Nascondi Padroneggiate' : 'Mostra ✓ Padroneggiate (' + (p.masteredDisciplines || []).length + ')') + '</button><button type="button" class="btn-sm" id="th-back">← Lista</button></div></div>' +
        '<div class="tr-dash">' +
          '<div class="tr-meter"><span>Energie: <b>' + p.energy + '%</b></span><div class="s-bar"><i class="b-ene" style="width:' + p.energy + '%"></i></div></div>' +
          '<div class="tr-meter"><span>Voglia Sub: <b>' + p.voglia + '%</b></span><div class="s-bar"><i class="b-lib" style="width:' + p.voglia + '%"></i></div></div>' +
          '<div class="tr-meter"><span>Elasticità Anale: <b>' + Math.round(p.elasticity.anale || 0) + '%</b></span><div class="s-bar"><i class="b-lube" style="width:' + (p.elasticity.anale || 0) + '%"></i></div></div>' +
          '<div class="tr-meter"><span>Asservimento: <b>' + p.obbedienza + '%</b> · Olio/Lube: <b>×' + lubeCount + '</b></span><div class="s-bar"><i class="b-ds" style="width:' + p.obbedienza + '%"></i></div></div>' +
        '</div>' +
        '<div class="chip-row" style="margin-top:4px">' +
          '<button type="button" class="btn-sm pink" id="th-warm"' + (sfinita ? ' disabled' : '') + '>🔥 Preliminari &amp; Stimolazione (+34% Voglia, -5 Energie, +20m)</button>' +
          '<span class="muted" style="font-size:11px">Le Sub recuperano Energie dormendo nel Covo o col passare del tempo!</span>' +
        '</div>' +
        (sfinita ? '<div class="seal-banner">😴 <b>' + esc(P) + ' è SFINITA</b> ancora per ' + hoursLeft(p.sfinitaUntil) + 'h! Deve riposare prima di qualsiasi addestramento.</div>' : '') +
      '</div>';

    const discList = TRAINING.disciplines.filter(d => {
      if (d.anatOnly === 'male' && p.genere === 'donna') return false;
      if (!showMasteredTrain && (p.masteredDisciplines || []).includes(d.id)) return false;
      return true;
    });
    const discHtml = '<div class="train-grid">' + (discList.length ? discList.map(d => {
      const aLv = p.areaLv[d.area] || 0;
      const isMastered = (p.masteredDisciplines || []).includes(d.id);
      const sore = isSubSore(p, d.area);
      const noEne = p.energy < d.energyCost;
      const lowArea = aLv < (d.minAreaLv || 0);
      const lowAss = p.obbedienza < (d.minAsserv || 0);
      const missingTool = !hasAnyToolFromList(d.reqTools);
      const missingStrapon = d.reqStraponIfFemale && state.genere === 'donna' && !(state.equip && state.equip.strapon);
      const missingDoubleF = d.reqDoubleToolsIfFemale && state.genere === 'donna' && state.equip.strapon !== 'strapon_doppio_xl' && (countToolInCovoOrBag('dildo_xl') + countToolInCovoOrBag('dildo_base')) < 2;
      const furn = covoHasFurnitureFor(d.area);
      const isAff = (p.affinities || []).includes(d.area);
      const isLim = (p.limits || []).includes(d.area);

      let lockWhy = '';
      if (sfinita) lockWhy = 'Sub Sfinita';
      else if (sore) lockWhy = 'Indolenzita (' + hoursLeft(p.soreUntil[d.area]) + 'h)';
      else if (noEne) lockWhy = 'Servono ' + d.energyCost + '% Energie';
      else if (lowArea) lockWhy = 'Serve ' + (TRAINING.areas[d.area] || d.area) + ' Lv.' + d.minAreaLv;
      else if (lowAss) lockWhy = 'Serve Asserv. ' + d.minAsserv + '%';
      else if (missingTool) lockWhy = 'Manca attrezzo (' + d.reqTools.map(id => CAT_MAP[id] ? CAT_MAP[id].nome.split('(')[0].trim() : id).slice(0, 2).join(' / ') + ')';
      else if (missingStrapon) lockWhy = 'PG Donna: indossa Strap-on!';
      else if (missingDoubleF) lockWhy = 'Servono 2 Falli o Strap-on Doppio XL!';

      return '<button type="button" class="train-card' + (isMastered ? ' is-mastered' : '') + '" data-disc="' + d.id + '"' + (lockWhy ? ' disabled' : '') + '>' +
        '<div class="m-row"><strong>' + esc(d.nome) + (isMastered ? ' <span class="mastered-pill">✓ Padroneggiato</span>' : '') + '</strong><span class="pill-gold">' + d.steps + ' Step · -' + d.energyCost + '% Ene' + (d.pgEneFree ? ' (0 PG!)' : '') + '</span></div>' +
        '<div class="aff-row">' +
          '<span class="tm-pill">Area: ' + esc((TRAINING.areas[d.area] || d.area).split(' ')[0]) + ' Lv.' + aLv + '/10</span>' +
          (isAff ? '<span class="aff-pill">★ Affinità</span>' : '') +
          (isLim ? '<span class="lim-pill">✕ Limite Duro</span>' : '') +
          (furn ? '<span class="owned-pill">⛓ ' + esc(furn.nome.split(' ')[0]) + '</span>' : '') +
          (d.needsLube ? '<span class="tm-pill next">💧 Serve Olio</span>' : '') +
        '</div>' +
        '<div class="muted" style="font-size:11.5px;line-height:1.35">' + (lockWhy ? '🔒 ' + esc(lockWhy) : esc(d.desc)) + '</div>' +
      '</button>';
    }).join('') : '<div class="m-card">Tutte le discipline disponibili su <b>' + esc(P) + '</b> sono già <b>✓ Padroneggiate</b>! Passa alla Sessione Privata o clicca <b>Mostra ✓ Padroneggiate</b> in alto.</div>') + '</div>';

    openModal('🔥 Sala Addestramento Covo · ' + P, headHtml + discHtml);
    if ($('th-tog-mast')) $('th-tog-mast').onclick = () => { showMasteredTrain = !showMasteredTrain; openTrainingHub(prigId); };
    $('th-back').onclick = () => openPrisonersModal();
    $('th-warm').onclick = () => {
      if (sfinita) return;
      p.voglia = clamp(p.voglia + 34, 0, 100);
      p.energy = clamp(p.energy - 5, 0, 100);
      advanceMinutes(20);
      sfx('click');
      toast(P + ' è ora calda e pronta (+34% Voglia)!');
      autoSave(); renderHud(); openTrainingHub(prigId);
    };

    $('modal-body').querySelectorAll('[data-disc]').forEach(b => b.onclick = () => {
      const d = TRAINING.disciplines.find(x => x.id === b.dataset.disc);
      if (d) startTrainingSession(p, d);
    });
  }

  let trSession = null;
  function subVoiceLine(p, pain, gagged) {
    if (!TRAINING || !TRAINING.sub_voices) return '';
    const v = TRAINING.sub_voices[p.id] || TRAINING.sub_voices.default;
    const P = p.nome.split(',')[0];
    let raw = '';
    if (gagged) raw = v.gagged;
    else if (pain >= 70) raw = v.pain;
    else if ((p.obbedienza || 0) >= 80) raw = v.sub;
    else if ((p.obbedienza || 0) >= 45) raw = v.mid;
    else raw = v.reb;
    return resolveGen((raw || '').replace(/\{P\}/g, P), p.genere);
  }

  function subFatigueLine(p) {
    if (!TRAINING || !TRAINING.fatigue_prose) return '';
    const e = p.energy || 0;
    const P = p.nome.split(',')[0];
    let pool = null;
    if (e < 18) pool = TRAINING.fatigue_prose.critical;
    else if (e < 38) pool = TRAINING.fatigue_prose.heavy;
    else if (e < 62) pool = TRAINING.fatigue_prose.mild;
    if (!pool || !pool.length) return '';
    return resolveGen(pool[Math.floor(Math.random() * pool.length)].replace(/\{P\}/g, P), p.genere);
  }

  function startTrainingSession(p, disc) {
    if (areHandsBound()) { toast('Hai le mani legate! Fatti liberare prima.'); return; }
    if (!disc.pgEneFree) {
      if ((state.stats.ene || 0) < 20) { toast('💤 Sei troppo Esausto (ENE < 20%) per condurre un addestramento! Usa la Fuck Machine o dormi nel Covo.'); return; }
      const pgEneCost = disc.steps >= 10 ? 22 : (disc.steps >= 7 ? 16 : 10);
      spendEnergy(pgEneCost, false);
    }
    ensureSubStats(p);
    setMusic('intimate');
    const furn = covoHasFurnitureFor(disc.area);
    const P = p.nome.split(',')[0];

    // Slot coherence on Sub right at start of training!
    const slotNotes = [];
    if (disc.area === 'gola' && p.equip && p.equip.bocca) {
      const oldGag = CAT_MAP[p.equip.bocca];
      addBag(p.equip.bocca, 1);
      p.equip.bocca = null;
      slotNotes.push('Prima di iniziare le slacci **' + (oldGag ? oldGag.nome : 'il bavaglio') + '** che portava in bocca (riposto in Borsa) lasciandole la mascella umida e pronta.');
    }
    if (disc.area === 'anale' && p.equip && p.equip.posteriore) {
      const oldPlug = CAT_MAP[p.equip.posteriore];
      addBag(p.equip.posteriore, 1);
      p.equip.posteriore = null;
      p.elasticity.anale = clamp((p.elasticity.anale || 0) + 12, 0, 100);
      slotNotes.push('Sfili lento **' + (oldPlug ? oldPlug.nome : 'il plug') + '** che portava già inserito (riposto in Borsa): il muscolo è già tiepido e leggermente dilatato (+12% Elasticità iniziale!).');
    }
    if (p.equip && p.equip.bocca) {
      slotNotes.push('Con **' + (CAT_MAP[p.equip.bocca] ? CAT_MAP[p.equip.bocca].nome : 'il bavaglio') + '** stretto tra i denti non potrà parlare: risponderà solo con mugolii strozzati.');
    }
    if (p.equip && p.equip.polsi) {
      slotNotes.push('I suoi polsi sono già serrati da **' + (CAT_MAP[p.equip.polsi] ? CAT_MAP[p.equip.polsi].nome : 'i vincoli') + '**, rendendola ancora più impotente.');
    }

    const holdIntro = furn
      ? 'La blocchi saldamente su **' + furn.nome + '** al centro della sala, verificando cinghie e anelli finché non può sottrarsi di un millimetro.'
      : 'Non hai ancora installato la fornitura dedicata per quest\'area: dovrai tenerla ferma a mano (oppure chiamare **Sera** o una seconda Sottomessa ad aiutarti).';

    trSession = {
      p, disc,
      step: 1, maxSteps: disc.steps,
      pain: 8,
      lubeTurns: 0,
      heldBy: furn ? furn.nome : null,
      helperName: null,
      failed: false, stopped: false,
      log: ['Conduci **' + P + '** nella sala del tuo Covo per **' + disc.nome + '** (' + disc.steps + ' step · -' + pgEneCost + '% ENE PG). ' + holdIntro +
        (slotNotes.length ? '\n\n' + slotNotes.join(' ') : '') +
        (disc.needsLube ? '\n\nRicorda: **1 boccetta di Olio Lubrificante** copre **6 turni** — procedere a secco fa schizzare il Dolore!' : '') +
        '\n\n' + subVoiceLine(p, 10, !!(p.equip && p.equip.bocca))]
    };
    renderTrainingStep();
  }

  function renderTrainingStep() {
    const ts = trSession;
    if (!ts) return;
    const p = ts.p, d = ts.disc, P = p.nome.split(',')[0];
    const lubeBaseN = countToolInCovoOrBag('lub_olio_base') + countToolInCovoOrBag('olio_caldo');
    const lubeAlcN = countToolInCovoOrBag('lubrificante_alchemico');
    const lubeGelN = countToolInCovoOrBag('lub_gel_afrodisiaco');
    const lubeAvail = lubeBaseN + lubeAlcN + lubeGelN;
    const otherSubs = state.prigioniere.filter(x => x.id !== p.id && !isSubSfinita(x) && x.rango === 'sottomessa');
    const canForce2 = (ts.step + 1) <= ts.maxSteps;

    const dashHtml =
      '<div class="tr-dash">' +
        '<div class="tr-meter"><span>Step: <b>' + Math.min(ts.step, ts.maxSteps) + ' / ' + ts.maxSteps + '</b> · Supporto: <b>' + esc(ts.heldBy || ts.helperName || 'Mani nude') + '</b></span><div class="s-bar"><i class="b-ds" style="width:' + Math.round(((ts.step - 1) / ts.maxSteps) * 100) + '%"></i></div></div>' +
        '<div class="tr-meter"><span>Dolore / Tensione: <b style="color:' + (ts.pain >= 75 ? '#f87171' : '#fcd34d') + '">' + ts.pain + '/100</b></span><div class="s-bar"><i class="b-pain" style="width:' + ts.pain + '%"></i></div></div>' +
        '<div class="tr-meter"><span>Energie Sub: <b style="color:' + (p.energy < 35 ? '#f87171' : '#6ee7b7') + '">' + p.energy + '%</b> · Voglia: <b>' + p.voglia + '%</b></span><div class="s-bar"><i class="b-ene" style="width:' + p.energy + '%"></i></div></div>' +
        '<div class="tr-meter"><span>Lubrif.: <b>' + (d.needsLube ? (ts.lubeTurns > 0 ? ts.lubeTurns + 't' : 'A SECCO! ⚠') : 'No') + '</b> · PG ENE: <b>' + (state.stats.ene || 0) + '%</b></span><div class="s-bar"><i class="b-lube" style="width:' + (d.needsLube ? Math.min(100, ts.lubeTurns * 17) : 100) + '%"></i></div></div>' +
      '</div>';

    const logHtml = '<div class="med-dossier" id="tr-log" style="max-height:38dvh">' + ts.log.map(x => '<p>' + fmtProse(x, p.genere) + '</p>').join('') + '</div>';

    let ctrl = '';
    if (ts.failed) {
      ctrl = '<button type="button" class="btn-sm danger w-full" id="tr-finish">Sessione Fallita — Registra Stati (Sfinita &amp; Indolenzita) →</button>';
    } else if (ts.stopped || ts.step > ts.maxSteps) {
      ctrl = '<button type="button" class="btn-crimson w-full" id="tr-finish">' + (ts.stopped ? 'Chiudi in Sicurezza &amp; Salva Progresso Parziale →' : '★ ADDESTRAMENTO COMPLETATO! Registra Livello &amp; Mosse →') + '</button>';
    } else {
      ctrl = '<div class="m-card"><strong>Step ' + ts.step + ' / ' + ts.maxSteps + ' — Gestisci Ritmo, Lubrificazione, Fatica e Dolore</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-tra="push">Avanza Step ' + ts.step + ' (Ritmo Calibrato · -2% ENE PG)</button>' +
        (canForce2 ? '<button type="button" class="btn-sm pink" data-tra="force">Forza Brutale (Step ' + ts.step + ' + ' + (ts.step + 1) + ' insieme! · Alto Dolore · -4% ENE PG)</button>' : '') +
        '<button type="button" class="btn-sm ok" data-tra="soothe">Scalda &amp; Calma (-22 Dolore, +18% Voglia, -4% Ene Sub)</button>' +
        (d.needsLube ? (
          (lubeGelN > 0 ? '<button type="button" class="btn-sm pink" data-tra="lube_gel">🔥 Gel Afrodisiaco (+4t &amp; Picco · ×' + lubeGelN + ')</button>' : '') +
          (lubeAlcN > 0 ? '<button type="button" class="btn-sm ok" data-tra="lube_alc">💧 Lub. Alchemico (+6t · ×' + lubeAlcN + ')</button>' : '') +
          (lubeBaseN > 0 ? '<button type="button" class="btn-sm" data-tra="lube_base">💧 Olio Base (+2t · ×' + lubeBaseN + ')</button>' : '') +
          (lubeAvail <= 0 ? '<span class="dmg-pill">⚠ 0 Lubrificante (60% Blocco a secco!)</span>' : '')
        ) : '') +
        (!ts.heldBy && !ts.helperName && state.sera.sveglia ? '<button type="button" class="btn-sm pink" data-tra="call_sera">✦ Chiama Sera per Tenerla Ferma (-8 MP)</button>' : '') +
        (!ts.heldBy && !ts.helperName && otherSubs.length ? '<button type="button" class="btn-sm ok" data-tra="call_sub">⛓ Chiama ' + esc(otherSubs[0].nome.split(',')[0]) + ' ad Aiutare (Scena a 3!)</button>' : '') +
        '<button type="button" class="btn-sm danger" data-tra="stop">Fermati in Sicurezza (Salva Elasticità, evita Sfinita)</button>' +
      '</div></div>';
    }

    openModal('🔥 ' + d.nome + ' · ' + P, dashHtml + logHtml + ctrl);
    const tl = $('tr-log'); if (tl) tl.scrollTop = tl.scrollHeight;

    $('modal-body').querySelectorAll('[data-tra]').forEach(b => b.onclick = () => {
      const a = b.dataset.tra;
      sfx('click');
      if (a === 'lube_gel' || a === 'lube_alc' || a === 'lube_base' || a === 'lube') {
        let usedKind = 'base';
        if (a === 'lube_gel' && consumeFromBagOrBaule('lub_gel_afrodisiaco', 1)) {
          ts.lubeTurns = 4; ts.lubeQuality = 3; usedKind = 'gel';
          p.voglia = clamp(p.voglia + 24, 0, 100); ts.pain = Math.max(0, ts.pain - 22);
        } else if ((a === 'lube_alc' || a === 'lube') && consumeFromBagOrBaule('lubrificante_alchemico', 1)) {
          ts.lubeTurns = 6; ts.lubeQuality = 2; usedKind = 'alc';
          p.voglia = clamp(p.voglia + 14, 0, 100); ts.pain = Math.max(0, ts.pain - 18);
        } else if (consumeFromBagOrBaule('lub_olio_base', 1) || consumeFromBagOrBaule('olio_caldo', 1)) {
          ts.lubeTurns = 2; ts.lubeQuality = 1; usedKind = 'base';
          p.voglia = clamp(p.voglia + 8, 0, 100); ts.pain = Math.max(0, ts.pain - 10);
        } else {
          toast('Nessun Lubrificante disponibile in Borsa o nel Baule!'); return;
        }
        const ch = (TRAINING.characters && TRAINING.characters[getSubCharacter(p)]) || null;
        const chLine = usedKind === 'gel' && ch && ch.gel_peak
          ? ch.gel_peak[0].replace(/\{P\}/g, P)
          : (ch && ch.lube_ok ? ch.lube_ok[Math.floor(Math.random() * ch.lube_ok.length)].replace(/\{P\}/g, P) : '');
        ts.log.push((usedKind === 'gel' ? '🔥 **Gel Afrodisiaco Caldo (+4t)!** ' : (usedKind === 'alc' ? '💧 **Lubrificante Alchemico (+6t)!** ' : '💧 **Olio Base (+2t)!** ')) + resolveGen(chLine, p.genere));
        renderTrainingStep(); return;
      }
      if (a === 'call_sera') {
        if (state.stats.mp < 8) { toast('Servono 8 MP!'); return; }
        state.stats.mp -= 8;
        ts.helperName = 'Sera (Forma Umana)';
        p.voglia = clamp(p.voglia + 16, 0, 100);
        ts.log.push('✦ **Sera** scende in forma umana dietro **' + P + '**, le blocca entrambe le spalle con forza sorprendente e le passa la lingua calda sul collo e sui capezzoli mentre lavori con lei in una scena a tre bollente (-25% Dolore su tutti gli step!).');
        renderTrainingStep(); return;
      }
      if (a === 'call_sub') {
        const hSub = otherSubs[0];
        if (!hSub) return;
        ts.helperName = hSub.nome.split(',')[0];
        p.voglia = clamp(p.voglia + 14, 0, 100);
        ts.log.push('⛓ **' + ts.helperName + '** si inginocchia accanto a **' + P + '** tenendole fermi polsi e fianchi e stuzzicandole i seni e la bocca per aiutarla a reggere il tuo ritmo (-22% Dolore su tutti gli step!).');
        renderTrainingStep(); return;
      }
      if (a === 'soothe') {
        ts.pain = Math.max(0, ts.pain - 22);
        p.voglia = clamp(p.voglia + 18, 0, 100);
        p.energy = Math.max(0, p.energy - 4);
        const fNote = subFatigueLine(p);
        ts.log.push('Rallenti il ritmo per un minuto, accarezzi i fianchi sudati di **' + P + '** e la stimoli sul punto più sensibile finché la morsa muscolare non si scioglie (-22 Dolore, +18% Voglia).' + (fNote ? '\n' + fNote : ''));
        if (p.energy <= 0) { ts.failed = true; ts.log.push('**⚠ ENERGIE ESAURITE!** ' + P + ' crolla sfinita senza più riuscire a reggersi!'); }
        renderTrainingStep(); return;
      }
      if (a === 'stop') {
        ts.stopped = true;
        ts.log.push('Ti fermi con lucidità allo step ' + (ts.step - 1) + '/' + ts.maxSteps + ': **' + P + '** trema coperta di sudore ma evita il crollo fisico, conservando tutta l\'elasticità guadagnata!');
        renderTrainingStep(); return;
      }

      // Push (1 step) or Force (2 steps)
      const isForce = a === 'force' && (ts.step + 1) <= ts.maxSteps;
      if (!d.pgEneFree) spendEnergy(isForce ? 4 : 2, false);

      // 3-OUT-OF-5 (60%) DRY BLOCK when needsLube && lubeTurns <= 0!
      const isDryNow = !!(d.needsLube && ts.lubeTurns <= 0);
      const chDef = (TRAINING.characters && TRAINING.characters[getSubCharacter(p)]) || null;
      if (isDryNow && Math.random() < 0.60) {
        const dryRed = (getSkillBonuses().dryStressRed || 0) / 100;
        const blockPain = Math.round(14 * (1 - dryRed * 0.5));
        ts.pain = clamp(ts.pain + blockPain, 0, 100);
        p.energy = clamp(p.energy - 5, 0, 100);
        p.stress = clamp((p.stress || 0) + Math.round(8 * (1 - dryRed)), 0, 100);
        const bPool = (chDef && chDef.dry_block) ? chDef.dry_block : ['Senza lubrificante il corpo di **{P}** si serra per l\'attrito: impossibile andare oltre!'];
        const bLine = resolveGen(bPool[Math.floor(Math.random() * bPool.length)].replace(/\{P\}/g, P), p.genere);
        ts.log.push('🚫 **BLOCCO A SECCO (3 su 5) — Step ' + ts.step + ' non superato!**\n' + bLine + ' *(+' + blockPain + ' Dolore, -5% Ene Sub — applica Lubrificante o riprova!)*');
        if (ts.pain >= 100 || p.energy <= 0) ts.failed = true;
        sfx('hit');
        renderTrainingStep();
        return;
      }
      const isAff = (p.affinities || []).includes(d.area);
      const isLim = (p.limits || []).includes(d.area);
      const aLv = p.areaLv[d.area] || 0;
      const elBonus = d.elasticZone ? Math.round((p.elasticity[d.elasticZone] || 0) * 0.14) : 0;
      const dryPenalty = (d.needsLube && ts.lubeTurns <= 0) ? 28 : 0;
      const coldPenalty = p.voglia < 40 ? Math.round((40 - p.voglia) * 0.45) : 0;
      // REAL FATIGUE PENALTY: tired Sub hurts much more!
      const fatiguePenalty = p.energy < 20 ? 14 : (p.energy < 40 ? 8 : (p.energy < 60 ? 3 : 0));
      const holdReduction = (ts.heldBy || ts.helperName) ? 7 : 0;
      const cmTr = p.clinicMods || { painRed: {} };
      const clinicPainRed = ((cmTr.painRed && cmTr.painRed[d.area]) || 0) + ((cmTr.painRed && cmTr.painRed.all) || 0);
      const roomReduction = (state.covo.stanze.includes('stanza_bdsm') ? 3 : 0) + (state.covo.stanze.includes('camera_sospensioni') ? 4 : 0) + clinicPainRed;

      const stepPain = Math.max(4, Math.round(
        (d.basePain + dryPenalty + coldPenalty + fatiguePenalty + (isLim ? 6 : 0) - (isAff ? 5 : 0) - aLv * 1.2 - elBonus - holdReduction - roomReduction) * (isForce ? 1.75 : 1.0)
      ));
      const eneStep = Math.max(4, Math.round((d.energyCost / d.steps) * (isForce ? 1.55 : 1.0)));

      ts.pain = clamp(ts.pain + stepPain, 0, 100);
      p.energy = clamp(p.energy - eneStep, 0, 100);
      p.voglia = clamp(p.voglia + (isAff ? 10 : 5) - (dryPenalty ? 14 : 0), 0, 100);
      if (d.needsLube && ts.lubeTurns > 0) ts.lubeTurns = Math.max(0, ts.lubeTurns - (isForce ? 2 : 1));
      if (d.elasticZone) p.elasticity[d.elasticZone] = clamp((p.elasticity[d.elasticZone] || 0) + (isForce ? 15 : 9), 0, 100);

      const pool = (TRAINING.step_prose && TRAINING.step_prose[d.area]) ? TRAINING.step_prose[d.area] : ['Avanzi di uno step nell\'addestramento con **{P}**.'];
      const pFirst = resolveGen(pool[Math.min(pool.length - 1, ts.step - 1)].replace(/\{P\}/g, P), p.genere);
      let dryForceIntro = '';
      if (isDryNow && chDef && chDef.dry_forced) {
        dryForceIntro = '⚠ **FORZATO A SECCO (2 su 5)!** ' + resolveGen(chDef.dry_forced[Math.floor(Math.random() * chDef.dry_forced.length)].replace(/\{P\}/g, P), p.genere) + '\n\n';
      }
      let fullStepProse = dryForceIntro + '**[Step ' + ts.step + ']** ' + pFirst;

      if (isForce) {
        const bridges = (TRAINING.force_bridges && TRAINING.force_bridges.length) ? TRAINING.force_bridges : ['Senza darle un secondo di tregua la trascini subito nel passaggio successivo:'];
        const bridge = bridges[Math.floor(Math.random() * bridges.length)];
        const pSecond = resolveGen(pool[Math.min(pool.length - 1, ts.step)].replace(/\{P\}/g, P), p.genere);
        fullStepProse += '\n\n' + bridge + '\n\n**[Step ' + (ts.step + 1) + ']** ' + pSecond;
      }

      // Append Sub's unique voice + real physical fatigue description!
      const voice = subVoiceLine(p, ts.pain, !!(p.equip && p.equip.bocca));
      if (voice) fullStepProse += '\n\n' + voice;
      const fatTxt = subFatigueLine(p);
      if (fatTxt) fullStepProse += '\n\n' + fatTxt;

      fullStepProse += ' *(+' + stepPain + ' Dolore' + (fatiguePenalty ? ' [Fatica +' + fatiguePenalty + ']' : '') + ', -' + eneStep + '% Ene Sub)*';
      ts.log.push(fullStepProse);

      if (ts.pain >= 100 || p.energy <= 0) {
        ts.failed = true;
        ts.log.push('**❌ ADDESTRAMENTO FALLITO!** ' + (ts.pain >= 100 ? 'Il Dolore ha spezzato il limite sopportabile di **' + P + '**!' : 'Le Energie di **' + P + '** sono crollate a zero e le gambe cedono del tutto!') + ' La sessione si interrompe bruscamente: resta **Sfinita (8h)** e **Indolenzita (' + (TRAINING.areas[d.area] || d.area) + ')**!');
      } else {
        ts.step += (isForce ? 2 : 1);
      }
      renderTrainingStep();
    });

    if ($('tr-finish')) $('tr-finish').onclick = () => {
      const badges = [];
      const doneSteps = Math.min(ts.maxSteps, ts.step - 1);
      advanceMinutes(15 + doneSteps * 6);
      let aftermath = '';
      if (ts.failed) {
        const sMult = Math.max(0.35, (p.clinicMods && p.clinicMods.soreMult) || 1.0);
        p.sfinitaUntil = (state.totalMin || 0) + Math.round(480 * sMult);
        p.soreUntil[d.area] = (state.totalMin || 0) + Math.round(600 * sMult);
        p.obbedienza = Math.max(0, (p.obbedienza || 0) - 4);
        p.stress = clamp((p.stress || 0) + 22, 0, 100);
        aftermath = 'Sciogli le cinghie lasciando **' + P + '** accasciata sul tappeto col fiato a pezzi e i muscoli scossi da brividi: dovrà dormire a lungo nel Covo prima di poter reggere un\'altra prova.';
        badges.push('Sessione Fallita', 'Sfinita (8h)', 'Indolenzita: ' + (TRAINING.areas[d.area] || d.area));
      } else if (ts.stopped) {
        const gainOb = Math.max(2, Math.round((doneSteps / ts.maxSteps) * 6));
        p.obbedienza = clamp((p.obbedienza || 0) + gainOb, 0, 100);
        p.soreUntil[d.area] = (state.totalMin || 0) + Math.round(240 * Math.max(0.35, (p.clinicMods && p.clinicMods.soreMult) || 1.0));
        aftermath = 'Chiudi la sessione in tempo: **' + P + '** resta stesa ansimando, indolenzita ma lucida e con il corpo già più aperto per il prossimo tentativo.';
        badges.push('Chiusura Sicura (' + doneSteps + '/' + ts.maxSteps + ')', '+' + gainOb + '% Asservimento');
      } else {
        p.areaLv[d.area] = clamp((p.areaLv[d.area] || 0) + 1, 0, 10);
        if (!Array.isArray(p.masteredDisciplines)) p.masteredDisciplines = [];
        if (!p.masteredDisciplines.includes(d.id)) p.masteredDisciplines.push(d.id);
        if (d.femGain) { p.fem = clamp((p.fem || 0) + d.femGain, 0, 100); badges.push('+' + d.femGain + '% Fem'); }
        const obGain = d.steps >= 10 ? 15 : (d.steps >= 7 ? 12 : 10);
        p.obbedienza = clamp((p.obbedienza || 0) + obGain, 0, 100);
        p.asservimento = p.obbedienza;
        state.stats.libido = 0;
        if (d.steps >= 8) p.soreUntil[d.area] = (state.totalMin || 0) + Math.round(360 * Math.max(0.35, (p.clinicMods && p.clinicMods.soreMult) || 1.0));
        aftermath = 'Al termine di tutti gli step **' + P + '** crolla sfatta e appagata tra le tue mani, la pelle lucida di sudore e il respiro caldo: il condizionamento ha lasciato un segno indelebile.';
        badges.push('★ COMPLETATO!', (TRAINING.areas[d.area] || d.area) + ' Lv.' + p.areaLv[d.area], '+' + obGain + '% Asserv.');
        const unlocked = checkSubMoveUnlocks(p, badges, d.unlockMove);
        addRep(4, 0); badges.push('+4 Timore');
        if (unlocked.length) {
          sfx('win');
          toast('★ NUOVA MOSSA SBLOCCATA: ' + unlocked.join(', ') + '!');
        }
      }
      const lastTxt = ts.log[ts.log.length - 1] + '\n\n' + aftermath;
      trSession = null;
      setMusic('hub');
      closeModal();
      pushFeed({ kind: ts.failed ? 'enemy' : 'player', title: 'Addestramento · ' + P + ' (' + d.nome + ')', text: lastTxt, badges });
      autoSave(); renderHub();
    };
  }

  // ---------------- V1.6.1 ANTI-SPAM TAVERN WORK (COOLDOWN + ENE + OUTFIT/SET/GAG/TOY SCENES) ----------------
  function openTavernWorkShift() {
    ensureV1State();
    const elapsed = (state.totalMin || 0) - (state.lastTavernWorkMin || -9999);
    if (elapsed < 240) {
      const remH = Math.ceil((240 - elapsed) / 60);
      toast('Hai appena finito un turno! Ottavia ti richiama fra ' + remH + 'h.');
      return;
    }
    if ((state.stats.ene || 0) < 25) {
      toast('💤 Sei Esausto (ENE < 25%)! Dormi nel Covo o bevi un Caffè Nero prima di fare un turno.');
      return;
    }

    const aSet = activeSetOn(state);
    const gagged = !!(state.equip && state.equip.bocca);
    const naked = isPlayerNakedOrHalf();
    const visToy = hasVisibleTailOrToy();
    const setId = aSet ? aSet.def.id : null;

    const completeShift = (oro, xp, lib, preda, timore, ds, title, prose) => {
      state.lastTavernWorkMin = state.totalMin || 0;
      state.stats.oro += oro;
      state.stats.libido = clamp(state.stats.libido + lib, 0, state.stats.libido_max);
      state.stats.dom_sub = clamp(state.stats.dom_sub + ds, -50, 50);
      if (timore || preda) addRep(timore, preda);
      state.ottavia.affetto = clamp((state.ottavia.affetto || 0) + 5, 0, 100);
      const b = ['+' + oro + ' Oro', '-20% ENE', '+90 min'];
      if (preda) b.push('+' + preda + ' Preda');
      if (timore) b.push('+' + timore + ' Timore');
      awardXp(xp, b);
      advanceMinutes(90);
      spendEnergy(20, false);
      setMusic('hub');
      closeModal();
      setEvent(title, prose, b);
      autoSave();
    };

    // 1. GAGGED SHIFT
    if (gagged) {
      setMusic('intimate');
      const gagNm = CAT_MAP[state.equip.bocca] ? CAT_MAP[state.equip.bocca].nome : 'il bavaglio';
      openModal('🤐 Turno Imbavagliato alla Lanterna Spenta',
        '<div class="m-card"><div class="scene-desc" style="font-size:15.5px">' + fmtProse(
          'Ti presenti al turno con **' + gagNm + '** stretto tra i denti. **Ottavia** ti osserva divertita mentre ti mette in mano il vassoio pesante di boccali: «Almeno non risponderai male ai clienti. Vediamo quanto ci mettono a capire che non puoi nemmeno gridare.»\n\nAl tavolo dei mercanti un uomo tarchiato nota subito le cinghie attorno alla tua testa e si piega in avanti ridendo sporco, sventolando monete d\'argento davanti alla tua faccia: «Ehi mut{o/a}, versami la birra restando in ginocchio accanto alla sedia… e lasciati tenere per il collo mentre bevo!»'
        ) + '</div></div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="tw-g1">Mugola secco, posa il boccale con forza e passa al tavolo dopo (+26 Oro, +18 XP, +4 Preda)</button>' +
          '<button type="button" class="btn-sm pink" id="tw-g2">Inginocchiati accanto al mercante mentre ti palpa e ti tira il bavaglio (+48 Oro, +30 Voglia, +9 Preda, -5 Dom)</button>' +
        '</div>');
      $('tw-g1').onclick = () => completeShift(26, 18, 12, 4, 2, 0, 'Turno Silenzioso', 'Incassi le risate della sala sbattendo i boccali sul legno senza chinare lo sguardo. A fine turno hai la mascella indolenzita dal cuoio, ma Ottavia ti allunga 26 monete ridendo sotto i baffi.');
      $('tw-g2').onclick = () => completeShift(48, 22, 30, 9, 0, -5, 'Servizio Muto in Ginocchio', 'Ti inginocchi accanto alla sedia del mercante tra le risa dei suoi compagni: lui ti tiene la nuca ferma giocherellando con le cinghie del bavaglio e ti infila la mano sotto gli abiti prima di lasciarti piovere **48 Oro** nel grembiule.');
      return;
    }

    // 2. NAKED / HALF-NAKED SHIFT (3 varied stories, anti-repeat!)
    if (naked) {
      setMusic('intimate');
      const nakedIntros = [
        'Arrivi dietro il bancone completamente espost{o/a} all\'aria calda del camino. **Ottavia** scuote la testa divertita passandoti il vassoio: «Niente vestiti, niente scuse: i tavoli sul fondo sono pieni di scaricatori freschi di paga e hanno gli occhi incollati sul tuo corpo.»',
        'La sala ammutolisce un secondo quando spunti nudo tra le colonne con due brocche di birra scura, poi esplode in fischi e pacche sui tavoli. Un mercante di seta ti chiama col dito tintinnando un borsello pesante: «Vieni a versare qui, bellezza… pago bene ogni minuto che resti fermo davanti a noi.»',
        'Sotto la luce bassa delle lanterne a olio ogni passo nudo tra i tavoli attira mani ruvide e proposte sfacciate. Ottavia ti strizza l\'occhio da dietro il bancone: «Fatti furb{o/a}: stasera puoi uscire di qui con abbastanza oro da comprarti un armadio intero.»'
      ];
      const intro = pickFreshScene(nakedIntros, 'tav_naked_intro');
      openModal('🔥 Turno Nudo alla Lanterna Spenta (Hardcore)',
        '<div class="m-card"><div class="scene-desc" style="font-size:15.5px">' + fmtProse(intro) + '</div></div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="nw-basic">Servi ai tavoli a testa alta ignorando fischi e mani (+28 Oro, +18 XP, +5 Preda)</button>' +
          '<button type="button" class="btn-sm pink" id="nw-touch">Lascia che i clienti ti palpeggino e ti infilino monete addosso (+48 Oro, +28 Voglia, +10 Preda)</button>' +
          '<button type="button" class="btn-sm danger" id="nw-kneel">Servi il mercante ubriaco in ginocchio sotto il tavolo (+72 Oro, +42 Voglia, +14 Preda, -7 Dom)</button>' +
        '</div>');
      $('nw-basic').onclick = () => completeShift(28, 18, 14, 5, 0, 0, 'Turno Nudo Completato', 'Ignori gli sguardi affamati portando birra tra i tavoli completamente espost{o/a}. A fine turno Ottavia ti getta 28 monete: «Coraggio non te ne manca — ora vai in Bottega a comprarti vestiti di scorta!»');
      $('nw-touch').onclick = () => completeShift(48, 22, 28, 10, 0, -4, 'Mance Sporche in Sala', 'Sorridi lasciando che mani ruvide ti palpeggino le chiappe e il petto nudo a ogni boccale servito: le monete d\'oro piovono sul vassoio fino a farti incassare **48 Oro** con le guance in fiamme!');
      $('nw-kneel').onclick = () => completeShift(72, 25, 42, 14, 0, -7, 'Servizio Sotto il Tavolo', 'Scendi sulle ginocchia sotto il tavolo scuro del mercante mentre la taverna ride intorno: lavori di bocca e di mani finché l\'uomo non esplode gettandoti **72 Oro** sul pavimento. Abbastanza per comprarti un guardaroba intero… ma ora mezza Kharven ti guarda come una preda!');
      return;
    }

    // 3. THEMED BDSM SET SHIFTS (BUNNY / MAID / SUORA)
    if (setId === 'bunny' || setId === 'maid' || setId === 'suora') {
      setMusic('intimate');
      const setTexts = {
        bunny: 'Entri in sala con il tuo **Set Coniglietta** lucido e le orecchie alte che catturano subito la luce rossa del camino. Un boato di fischi accoglie ogni tuo passo sui tacchi: Ottavia ride aprendo il registro delle mance: «Se giri vestit{o/a} così nei miei tavoli, stasera triplichiamo l\'incasso!» Due mercanti ti chiamano al tavolo privato tirandoti piano il bordo del body per farti sedere sulle loro ginocchia.',
        maid: 'Il grembiule bianco di pizzo del tuo **Set Maid Gotica** manda in delirio mezza Lanterna Spenta. Ogni volta che ti chini a raccogliere un boccale le calze autoreggenti e le giarrettiere attirano mani e monete d\'argento: un cliente ben vestito ti sussurra di servirgli la bottiglia nel separé dietro le tende in cambio di una mancia pesante.',
        suora: 'La tua **Tunica da Suora Oscura** spaccata sul petto crea un silenzio elettrizzato tra i tavoli prima che scoppino risate blasfeme e applausi: «Una novizia dell\'Eclissi che porta birra? Stasera voglio confessarmi con lei!» Un gruppo di mercenari fa tintinnare un mucchietto d\'oro sul legno chiedendoti una «benedizione privata».'
      };
      openModal('✦ Turno Speciale · ' + aSet.def.nome,
        '<div class="m-card"><div class="scene-desc" style="font-size:15.5px">' + fmtProse(setTexts[setId]) + '</div></div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="ts-flirt">Sfrutta il costume: stuzzica i tavoli senza concedere troppo (+42 Oro, +22 XP, +4 Preda)</button>' +
          '<button type="button" class="btn-sm pink" id="ts-sep">Accetta la proposta nel separé per la mancia grossa (+66 Oro, +35 Voglia, +9 Preda, -5 Dom)</button>' +
        '</div>');
      $('ts-flirt').onclick = () => completeShift(42, 22, 16, 4, 0, 2, 'Mance d\'Oro (' + aSet.def.nome + ')', 'Giochi con gli sguardi della sala inclinandoti quanto basta per far piovere monete sul vassoio senza lasciare che ti mettano davvero le mani addosso. Ottavia applaude divertita contandoti **42 Oro** a fine turno!');
      $('ts-sep').onclick = () => completeShift(66, 26, 35, 9, 0, -5, 'Separé della Lanterna (' + aSet.def.nome + ')', 'Ti infili dietro la tenda di velluto scuro lasciando che le mani avide del cliente sollevino il costume e si sfoghino tra palpate e carezze bollenti: ne esci con le guance infuocate e **66 Oro** sonanti in tasca!');
      return;
    }

    // 4. MISTRESS / RIGGER / HIGH TIMORE SHIFT
    if (setId === 'mistress' || setId === 'rigger' || (state.rep && state.rep.timore >= 40)) {
      setMusic('intimate');
      openModal('⚔ Turno da Padrone alla Lanterna Spenta',
        '<div class="m-card"><div class="scene-desc" style="font-size:15.5px">' + fmtProse(
          'Quando attraversi la sala' + (aSet ? ' nel tuo **' + aSet.def.nome + '**' : ' con la tua fama da padrone dei Bassifondi') + ', il baccano cala di un\'ottava. Nessuno osa allungare una mano; anzi, un ricco commerciante di pellicce in un angolo continua a fissarti gli stivali con gli occhi umidi, poi ti ferma a mezza voce: «Ti pago **50 Oro** subito se mi umili cinque minuti nel corridoio e mi fai baciare lo stivale…»'
        ) + '</div></div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="tm-dom">Trascinalo nel corridoio, mettilo in ginocchio sotto lo stivale e prendi i 50 Oro (+50 Oro, +6 Timore, +5 Dom)</button>' +
          '<button type="button" class="btn-sm" id="tm-work">Ignoralo e finisci il turno di sorveglianza per Ottavia (+32 Oro, +20 XP, +3 Timore)</button>' +
        '</div>');
      $('tm-dom').onclick = () => completeShift(50, 24, 15, 0, 6, 5, 'Cliente Sottomesso (+50 Oro)', 'Lo spingi contro la parete del corridoio costringendolo in ginocchio a leccarti la punta dello stivale mentre gli tieni i capelli stretti nel pugno: l\'uomo trema di estasi umiliata lasciandoti **50 Oro** sull\'unghia!');
      $('tm-work').onclick = () => completeShift(32, 20, 0, 0, 3, 2, 'Ordine nella Sala', 'Basta la tua presenza tra i tavoli per tenere calmi i mercenari più ubriachi fino a chiusura. Ottavia ti paga 32 monete con un sorriso complice.');
      return;
    }

    // 5. VISIBLE TOY / TAIL / COLLAR SHIFT
    if (visToy) {
      setMusic('intimate');
      openModal('🔥 Turno con ' + visToy.nome + ' in Vista',
        '<div class="m-card"><div class="scene-desc" style="font-size:15.5px">' + fmtProse(
          'Lavori tra i tavoli portando addosso **' + visToy.nome + '** bene in vista. Non passa un quarto d\'ora che una coppia di mercenari al tavolo del camino nota il dettaglio e scoppia a ridere chiamandoti vicino: «Ehi! Ti danno 38 monete se fai un giro di sala sculettando per noi e lasci che ti tiriamo piano quello che hai addosso!»'
        ) + '</div></div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="tv-yes">Accetta la provocazione per i 38 Oro (+38 Oro, +24 Voglia, +6 Preda)</button>' +
          '<button type="button" class="btn-sm" id="tv-no">Sputa a terra e finisci il turno normale (+24 Oro, +18 XP)</button>' +
        '</div>');
      $('tv-yes').onclick = () => completeShift(38, 20, 24, 6, 0, -3, 'Provocazione in Taverna', 'Reggi il gioco mentre la coppia ride e ti sfiora il vincolo/coda davanti a mezza sala, strappandoti un brivido caldo e un mucchio di **38 Oro** in mance!');
      $('tv-no').onclick = () => completeShift(24, 18, 8, 2, 1, 1, 'Turno Completato', 'Ignori le battute sporche portando a termine il servizio in cantina e ai tavoli (+24 Oro).');
      return;
    }

    // 6. NORMAL CLOTHED SHIFT — 4 distinct atmospheric stories (anti-repeat!)
    const normalStories = [
      {
        t: 'Turno ai Tavoli — Voci sui Vicari',
        d: 'Spacchi legna per il camino, porti botti pesanti dalla cantina e servi birra scura ai mercenari. Un vecchio fabbro con le mani nere di fuliggine fissa il tuo collare spezzato e bisbiglia sopra il boccale: «Quell\'acciaio non viene dalle forge dei canali… è lega della Guglia. Qualcuno lassù trema sapendo che sei ancora vivo.» Ottavia ti versa 24 monete sul bancone.'
      },
      {
        t: 'Turno in Cantina — Contrabbandieri di Seta',
        d: 'Aiuti Ottavia a sistemare una partita di botti appena scaricate dal molo di notte. Due contrabbandieri mezzi brilli parlano dei convogli di schiavi diretti alla **Corte di Velluto** e di come Marrok prenda una fetta su ogni carro che passa dal Ponte delle Chiuse. Finisci il turno sudato ma più ricco di 24 monete.'
      },
      {
        t: 'Turno di Sera — Rissa Sventata',
        d: 'A metà serata due scaricatori ubriachi mettono mano ai coltelli per una cameriera: ti pianti in mezzo ai due appoggiando una mano pesante sul tavolo e basta il tuo sguardo freddo a farli risedere borbottando. Ottavia fischia ammirata da dietro il bancone e ti aggiunge un piccolo extra (+26 Oro).'
      },
      {
        t: 'Turno al Bancone — Clima nei Bassifondi',
        d: 'Asciugando boccali accanto a Ottavia osservi il via vai di Kharven: padroni col guinzaglio corto, mercanti d\'olio e agenti dei Vicari che scrutano le ombre. Tra una chiacchiera e una battuta tagliente con la locandiera, il turno scivola via lasciandoti 24 monete in tasca.'
      }
    ];
    const picked = normalStories[Math.floor(Math.random() * normalStories.length)];
    completeShift(picked.t.includes('Sventata') ? 26 : 24, 18, 0, 0, 1, 0, picked.t, picked.d);
  }

  // ---------------- OTTAVIA RELATIONSHIP PATH (12h COOLDOWN + ENE + 3 PROGRESSIVE STAGES!) ----------------
  function openOttaviaPrivateModal() {
    ensureV1State();
    const elapsed = (state.totalMin || 0) - (state.lastOttaviaPrivMin || -9999);
    if (elapsed < 720) {
      const remH = Math.ceil((720 - elapsed) / 60);
      toast('Ottavia è occupata con la sala: torna nel retrobottega fra ' + remH + 'h.');
      return;
    }
    if ((state.stats.ene || 0) < 20) {
      toast('💤 Sei troppo Esausto per restare sveglio nel retrobottega! Dormi prima.');
      return;
    }

    setMusic('intimate');
    const aff = state.ottavia.affetto || 0;
    const stage = aff >= 70 ? 3 : (aff >= 35 ? 2 : 1);
    const stageLbl = stage === 3 ? 'Padroni della Lanterna' : (stage === 2 ? 'Complicità Bollente' : 'Intesa Nascente');

    const intros = {
      1: 'Ottavia chiude il chiavistello del retrobottega tra i barili di vino speziato, sciogliendosi i capelli scuri e squadrandoti con uno sguardo caldo e curioso: «Hai salvato la mia sala e hai dimostrato fegato. Qui dietro non ci guarda nessuno… vediamo di che pasta sei fatt{o/a} davvero.»',
      2: 'Appena varcate la porta del magazzino, **Ottavia** ti afferra per il bavero spingendoti contro le botti di quercia con un sorriso complice e affamato: «Ti aspettavo da un\'ora. Ogni volta che passi dietro quel bancone mi fai venire voglia di chiudere la taverna in anticipo… chi detta il ritmo stasera?»',
      3: 'La luce ambrata della lanterna accende la pelle nuda di **Ottavia**, che ti attende già sbottonata sul tavolo di cantina tra due calici di vino scuro e una corda di cuoio morbido: «Ormai questo quartiere parla solo di noi due. Nessun segreto, nessun freno — prendimi o lasciati prendere fino in fondo, mio {Signore/Signora}.»'
    };

    const html =
      '<div class="m-card"><div class="m-row"><strong>Ottavia — ' + stageLbl + '</strong><span class="pill-gold">Intesa: ' + aff + '/100 (Stadio ' + stage + '/3)</span></div>' +
      '<div class="scene-desc" style="font-size:15.5px">' + fmtProse(intros[stage]) + '</div></div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="ott-dom">Prendi Ottavia da Dom sui barili (+12 Intesa, +8 Dom, -15% ENE)</button>' +
        '<button type="button" class="btn-sm pink" id="ott-sub">Lasciati legare e disciplinare da Ottavia (+12 Intesa, -8 Dom, -15% ENE)</button>' +
        '<button type="button" class="btn-sm" id="ott-drink">Bevi la sua riserva segreta parlando dei Quattro Vicari (+30 HP, +15 MP, +8 Intesa)</button>' +
      '</div>';
    openModal('🍷 Retrobottega Privato · Ottavia', html);

    const domScenes = {
      1: 'La afferri per i fianchi sodi sollevandole la gonna pesante sui barili di quercia. **Ottavia** ride rauca mordendosi il labbro mentre la pieghi sotto il tuo ritmo pesante, schiaffeggiandole le chiappe piene finché la locandiera più tosta dei Bassifondi non esplode in un orgasmo lungo tra le tue mani: «Cazzo… hai davvero le mani di un padrone!»',
      2: 'Non perdi tempo in convenevoli: le torci entrambi i polsi dietro la schiena bloccandoli col suo stesso grembiule di cuoio e la sbatti prona sul tavolo dei vini. **Ottavia** geme sporca contro il legno mentre la scopi profonda e spietata alternando schiaffi sulle natiche a carezze sul clitoride, finché non ti graffia le braccia venendo due volte di fila tra spasmi bollenti.',
      3: 'Con la confidenza assoluta di chi condivide il potere sui Bassifondi, le fai indossare il collare morbido sul collo sudato e la guidi prima in ginocchio a usare la bocca fino in fondo, poi la sollevi di peso sui barili portandola al culmine tra morsi, spinte profonde e risate senza fiato: «Quando saliremo alla Corte di Velluto,» ansima baciandoti il collo, «bruceremo quel posto insieme.»'
    };
    const subScenes = {
      1: '**Ottavia** ti spinge di schiena sul tavolo di cantina con una forza sorprendente, ti slaccia gli abiti e ti blocca i polsi sopra la testa col suo grembiule di cuoio. Con la sicurezza di una donna che comanda i Bassifondi da vent\'anni ti cavalca e ti munge senza lasciarti tregua finché non vieni tremando sotto di lei.',
      2: 'Con un sorriso predatorio **Ottavia** ti fa scendere in ginocchio tra le sue cosce aperte sul bordo del barile: «Prima mi fai godere con quella lingua, poi decido io se puoi venire.» Ti tiene la testa stretta tra le mani guidando ogni tuo movimento finché non esplode sulla tua bocca, per poi premiarti portandoti al culmine con mani esperte.',
      3: 'Senza una parola **Ottavia** ti incatena con dolcezza spietata agli anelli della trave bassa, ti copre d\'olio caldo e ti fa edging lungo e tormentoso sussurrandoti nell\'orecchio quanto le piace vedere il terrore dei Bassifondi piegato e tremante sotto le sue mani — finché non ti concede un orgasmo devastante che ti svuota completamente.'
    };

    const finishOtt = (affGain, domRelDelta, dsDelta, title, prose, extraBadges) => {
      state.lastOttaviaPrivMin = state.totalMin || 0;
      state.ottavia.affetto = clamp((state.ottavia.affetto || 0) + affGain, 0, 100);
      state.ottavia.dom_rel = clamp((state.ottavia.dom_rel || 0) + domRelDelta, -50, 50);
      state.stats.dom_sub = clamp(state.stats.dom_sub + dsDelta, -50, 50);
      advanceMinutes(45);
      spendEnergy(15, false);
      sfx('win'); setMusic('hub'); closeModal();
      setEvent(title, prose, extraBadges);
      autoSave();
    };

    $('ott-dom').onclick = () => {
      state.stats.libido = 0; addRep(4, 0);
      finishOtt(12, 10, 8, 'Ottavia — Percorso Dom (Stadio ' + stage + ')', domScenes[stage], ['+12 Intesa Ottavia', '+8 Dom', '-15% ENE', 'Libido 0']);
    };
    $('ott-sub').onclick = () => {
      state.stats.libido = 0;
      finishOtt(12, -10, -8, 'Ottavia — Percorso Sub (Stadio ' + stage + ')', subScenes[stage], ['+12 Intesa Ottavia', '-8 Dom', '-15% ENE', 'Libido 0']);
    };
    $('ott-drink').onclick = () => {
      state.stats.hp = clamp(state.stats.hp + 30, 1, state.stats.hp_max);
      state.stats.mp = clamp(state.stats.mp + 15, 0, state.stats.mp_max);
      finishOtt(8, 0, 0, 'Riserva Segreta di Ottavia', 'Sorseggi vino scuro e caldo seduto accanto a Ottavia mentre ti racconta retroscena sui Quattro Vicari e sulla Corte di Velluto (+30 HP, +15 MP).', ['+30 HP', '+15 MP', '+8 Intesa Ottavia']);
    };
  }

  // ---------------- DEFINITIVE UPGRADEABLE TENT (TIERS 1/2/3 + PARTY-AWARE + AMBUSH RISK) ----------------
  function openTendaModal() {
    ensureV1State();
    const atBase = state.hub === 'covo_sotterraneo' || state.hub === 'stanza_ottavia';
    const tier = state.tentTier || 0;
    const canCamp = tier > 0 || atBase;
    const tentNames = ['Nessuna', 'Tenda da Spedizione (Tier 1)', 'Tenda Rinforzata (Tier 2)', 'Padiglione della Corte (Tier 3)'];
    const sleepEne = atBase ? 100 : (tier === 3 ? 95 : tier === 2 ? 80 : 65);

    let html = '<div class="m-card"><div class="m-row"><strong>⛺ ' + (atBase ? 'Riposo & Alcova (' + (state.hub === 'covo_sotterraneo' ? currentCovoTier().nome : 'Stanza 3') + ')' : esc(tentNames[tier])) + '</strong><span class="pill-gold">ENE: ' + (state.stats.ene || 0) + '% · Igiene ' + state.survival.igiene + '%</span></div>' +
      '<div class="muted" style="font-size:11.5px">' + (tier > 0 ? 'La tua Tenda è **definitiva** (non si consuma mai). Recupero sonno: **+' + sleepEne + '% ENE**.' : 'Compra una Tenda alla Bottega o al Mercato Clandestino per accamparti definitivamente durante le spedizioni!') + '</div></div>';

    if (!canCamp) {
      openModal('⛺ Tenda & Accampamento', html + '<div class="m-card">Non hai ancora acquistato la **Tenda da Spedizione** alla Bottega in Piazza dei Canali (oppure torna al tuo Covo / Stanza 3 per dormire gratis).</div>');
      return;
    }

    // Outside base, only Active Party + Sera are with you! At Covo, all Subs + Sera are available!
    const availableCompanions = atBase ? state.prigioniere : getActivePartyMembers();
    const validIds = new Set(state.sera.sveglia ? ['sera'] : []);
    availableCompanions.forEach(p => validIds.add(p.id));
    tendaSelected = tendaSelected.filter(id => validIds.has(id));
    if (!tendaSelected.length && validIds.size) tendaSelected = [Array.from(validIds)[0]];

    const riskyPrig = !atBase ? availableCompanions.find(p => p.rango !== 'sottomessa' && (p.obbedienza || 0) < 65) : null;
    const riskPct = riskyPrig ? (tier === 3 ? 0 : tier === 2 ? 15 : 38) : 0;

    html += '<div class="m-card"><div class="chip-row">' +
      '<button type="button" class="btn-crimson" id="t-sleep">🌙 Dormi (' + (atBase ? '7h · Full 100% ENE' : '5h · +' + sleepEne + '% ENE') + ')</button>' +
      '<button type="button" class="btn-sm" id="t-eat"' + (bagQty('razioni_viaggio') ? '' : ' disabled') + '>🍖 Mangia Razione (' + bagQty('razioni_viaggio') + ')</button>' +
      '<button type="button" class="btn-sm" id="t-wash"' + (bagQty('otre_sapone') ? '' : ' disabled') + '>🧼 Lavati (' + bagQty('otre_sapone') + ')</button>' +
    '</div>' +
    (riskPct > 0 ? '<div class="debuff-txt" style="margin-top:4px">⚠ Attenzione: stai dormendo fuori città con **' + esc(riskyPrig.nome.split(',')[0]) + '** (Obbedienza ' + riskyPrig.obbedienza + '% < 65%): rischio imboscata/fuga notturna **' + riskPct + '%**!</div>' : '') +
    '</div>';

    const hasPortMach = ['fm_doppia', 'fm_pesante', 'fm_compatta', 'sucker_portatile', 'pompa_seno', 'pompa_cazzo'].some(id => availEquipQty(id) > 0);
    html += '<div class="ps-box">' +
      '<div class="m-row"><strong>🔥 Sessione Privata Sandbox v2.0 (3–4 Step Interattivi)</strong><span class="pill-gold">Dom · Sub · Gruppo · Baule Live</span></div>' +
      '<div class="muted" style="font-size:11.5px">Scegli la stanza/postazione, i partecipanti (1 Sub, Gruppo, Sera Demoniaca), cambia toys dal Baule in diretta, usa Fuck Machine &amp; Cavallina, e chiudi con Aftercare o lasciandola legata!</div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="t-open-sandbox-dom">👑 Avvia Sessione Privata (DOM)</button>' +
        '<button type="button" class="btn-sm pink" id="t-open-sandbox-sub">🔥 Avvia Sessione Privata (SUB)</button>' +
        (!atBase && hasPortMach ? '<button type="button" class="btn-sm ok" id="t-port-mach">⚙ Usa Macchinari Portatili in Tenda (+Fluido)</button>' : '') +
      '</div>' +
    '</div>';

    if (validIds.size) {
      const chips = (state.sera.sveglia ? '<button type="button" class="chip' + (tendaSelected.includes('sera') ? ' active' : '') + '" data-tw="sera">✦ Sera (Forma Umana)</button>' : '') +
        availableCompanions.map(p => '<button type="button" class="chip' + (tendaSelected.includes(p.id) ? ' active' : '') + '" data-tw="' + p.id + '">⛓ ' + esc(p.nome.split(',')[0]) + '</button>').join('');
      html += '<div class="m-card"><strong>Intimità in ' + (atBase ? 'Alcova' : 'Tenda') + ' (' + (atBase ? 'Covo' : 'Scorta Attiva') + ')</strong>' +
        '<div class="muted" style="font-size:11.5px">Seleziona chi coinvolgere (singolo o scena a tre con Sera/scorta):</div>' +
        '<div class="chip-row">' + chips + '</div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-sm pink" data-ta="orale">👄 Orale / Deep Throat</button>' +
          '<button type="button" class="btn-sm pink" data-ta="penetrazione">🔥 Penetrazione &amp; Dominio</button>' +
          '<button type="button" class="btn-sm pink" data-ta="anale">⛓ Anale / Gioco Intenso</button>' +
          '<button type="button" class="btn-sm danger" data-ta="sottomissione">🔒 Cedi il Comando (Scena Sub)</button>' +
        '</div></div>';
    } else {
      html += '<div class="m-card"><div class="muted" style="font-size:12px">Nessuna compagna presente qui con te (porta 1–2 Sub al guinzaglio dalla scheda Sub o risveglia Sera).</div></div>';
    }

    openModal('⛺ ' + (atBase ? 'Alcova & Riposo' : tentNames[tier]), html);

    if ($('t-open-sandbox-dom')) $('t-open-sandbox-dom').onclick = () => openPrivateSessionSetup('dom');
    if ($('t-open-sandbox-sub')) $('t-open-sandbox-sub').onclick = () => openPrivateSessionSetup('sub');
    if ($('t-port-mach')) $('t-port-mach').onclick = () => {
      ensureStep5State();
      const fk = state.genere === 'donna' ? 'squirt_nettare' : 'essenza_sperma';
      state.fluids[fk] = (state.fluids[fk] || 0) + 1;
      advanceMinutes(30, true); awardXp(35);
      sfx('win'); closeModal();
      setEvent('⚙ Macchinari Portatili in Tenda', 'Monti la tua **Fuck Machine / Sucker portatile** sul tappeto della tenda raccogliendo una fiala calda da vendere o distillare al rientro al Covo!', ['+1 Fluido in Cantina', '+35 XP']);
      autoSave(); renderHud();
    };
    $('t-sleep').onclick = () => {
      closeModal();
      if (riskPct > 0 && Math.random() * 100 < riskPct) {
        openTentNightAmbush(riskyPrig);
        return;
      }
      performSleep(atBase ? 7 : 5, sleepEne, atBase ? (state.hub === 'covo_sotterraneo' ? currentCovoTier().nome : 'Stanza 3') : tentNames[tier]);
    };
    $('t-eat').onclick = () => {
      if (!removeBag('razioni_viaggio', 1)) return;
      state.survival.sazieta = 100;
      state.stats.hp = clamp(state.stats.hp + 25, 1, state.stats.hp_max);
      state.stats.ene = clamp((state.stats.ene || 0) + 10, 0, 100);
      toast('Razione consumata (+25 HP, +10% ENE)');
      autoSave(); renderHud(); openTendaModal();
    };
    $('t-wash').onclick = () => {
      if (!removeBag('otre_sapone', 1)) return;
      state.survival.igiene = 100;
      toast('Igiene ripristinata al 100%!');
      autoSave(); renderHud(); openTendaModal();
    };
    $('modal-body').querySelectorAll('[data-tw]').forEach(b => b.onclick = () => {
      const id = b.dataset.tw;
      if (tendaSelected.includes(id)) {
        if (tendaSelected.length > 1) tendaSelected = tendaSelected.filter(x => x !== id);
      } else tendaSelected.push(id);
      openTendaModal();
    });
    $('modal-body').querySelectorAll('[data-ta]').forEach(b => b.onclick = () => {
      const act = b.dataset.ta;
      const names = tendaSelected.map(id => id === 'sera' ? 'Sera' : (availableCompanions.find(p => p.id === id)?.nome.split(',')[0] || 'Compagna'));
      const whoStr = names.join(' e ');
      const isGroup = names.length >= 2;
      const placeStr = atBase ? 'sui cuscini scuri del tuo Covo' : 'al riparo stretto della tua Tenda da campo';

      const sceneMap = {
        orale: 'Sotto la lanterna bassa ' + placeStr + ', fai inginocchiare **' + whoStr + '** davanti a te.' + (isGroup ? ' Si alternano e collaborano con le bocche calde e le lingue lucide di saliva, gareggiando tra loro per strapparti il gemito più forte mentre tieni le loro teste tra le tue mani.' : ' Le afferri i capelli guidandole il ritmo profondo della gola finché la saliva non le bagna il mento e gli occhi lucidi non restano fissi sui tuoi fino allo scoppio finale.'),
        penetrazione: 'Spogli del tutto **' + whoStr + '** ' + placeStr + ' godendoti il calore della pelle nuda nel silenzio della notte.' + (isGroup ? ' Le pieghi fianco a fianco alternando spinte profonde e schiaffi secchi da una all\'altra, mentre una ti bacia il collo e lecca la compagna finché non esplodete insieme in un groviglio di sudore e fiati rotti.' : ' La blocchi sotto di te con spinte lunghe e profonde che le strappano gemiti rochi fino a farla venire stretta attorno a te proprio mentre ti svuoti completamente.'),
        anale: 'Scaldi bene le mani d\'olio ' + placeStr + ' e pieghi **' + whoStr + '** a pancia in giù esponendo le natiche nude alla luce tremolante. Dilati l\'anello stretto con pazienza feroce prima di affondare fino alla base: i muscoli tremano e cedono centimetro dopo centimetro finché non la/le porti a un orgasmo intenso e tremante.',
        sottomissione: 'Per una notte lasci cadere il peso del comando ' + placeStr + ' consegnando corde e iniziativa a **' + whoStr + '**. Con un sorriso affamato ti spogliano, ti bloccano i polsi sopra la testa e si prendono tutto il piacere che vogliono sul tuo corpo, alternando baci sporchi, morsi e cavalcate implacabili finché non crolli svuotat{o/a} e docile.'
      };

      state.stats.libido = 0;
      state.stats.dom_sub = clamp(state.stats.dom_sub + (act === 'sottomissione' ? -6 : 5), -50, 50);
      if (tendaSelected.includes('sera')) state.sera.fiducia = clamp(state.sera.fiducia + 4, 0, 100);
      tendaSelected.forEach(id => {
        const pr = state.prigioniere.find(x => x.id === id);
        if (pr) {
          ensureSubStats(pr);
          pr.obbedienza = clamp((pr.obbedienza || 0) + (act === 'sottomissione' ? 2 : 5), 0, 100);
          pr.voglia = clamp(pr.voglia + 20, 0, 100);
          pr.stress = clamp((pr.stress || 0) - 8, 0, 100);
        }
      });
      advanceMinutes(45);
      spendEnergy(10, false);
      closeModal();
      setEvent('Notte in ' + (atBase ? 'Alcova' : 'Tenda') + ' con ' + whoStr, sceneMap[act] || sceneMap.penetrazione, ['Libido Azzerata', '-10% ENE', '+45 min']);
      autoSave();
    });
  }

  function openTentNightAmbush(prig) {
    const P = prig.nome.split(',')[0];
    setMusic('combat');
    openModal('⚠ Imboscata Notturna in Tenda!',
      '<div class="m-card"><div class="scene-desc" style="font-size:15.5px">' + fmtProse(
        'Nel cuore della notte ti svegli di soprassalto sentendo il fruscio del telo e il clic metallico della corda: **' + P + '** (ancora poco obbediente!) è riuscita ad allentare il suo nodo e ti è già addosso con una fune tra le mani per legarti nel sonno e scappare!'
      ) + '</div></div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="ta-pin">Bloccala al volo e rimettila in riga sul tappeto! (Test ATK)</button>' +
        '<button type="button" class="btn-sm danger" id="ta-let">Troppo assonnato: subisci il suo contrattacco!</button>' +
      '</div>');
    $('ta-pin').onclick = () => {
      closeModal(); setMusic('hub');
      advanceMinutes(240, true);
      state.stats.ene = clamp((state.stats.ene || 0) + 45, 0, 100);
      if (effStat('atk') + Math.floor(Math.random() * 8) >= 12) {
        prig.obbedienza = clamp((prig.obbedienza || 0) + 10, 0, 100);
        setEvent('Ribellione Stroncata in Tenda!', 'La afferri al volo per il polso ribaltandola subito sul tappeto della tenda! Dopo una lezione severa e senza sconti, **' + P + '** china la testa tremante (+10% Obbedienza) e finisci la notte al sicuro.', ['+10% Obb. ' + P, '+45% ENE']);
      } else {
        state.party = state.party.filter(id => id !== prig.id);
        state.equip.polsi = state.equip.polsi || 'polsiere_cuoio';
        state.stats.oro = Math.max(0, state.stats.oro - 15);
        setEvent('Ti ha Legato nel Sonno!', '**' + P + '** ti coglie ancora intontito dal sonno: ti stringe le **Polsiere in Cuoio** ai polsi, ti sfila 15 monete e sguscia via nella nebbia rientrando poi spaventata al Covo (non è più in scorta).', ['Legato!', '-15 Oro', '+45% ENE']);
      }
      autoSave();
    };
    $('ta-let').onclick = () => {
      closeModal(); setMusic('hub');
      advanceMinutes(240, true);
      state.stats.ene = clamp((state.stats.ene || 0) + 40, 0, 100);
      state.equip.polsi = state.equip.polsi || 'polsiere_cuoio';
      state.stats.libido = clamp(state.stats.libido + 35, 0, 100);
      state.stats.dom_sub = clamp(state.stats.dom_sub - 6, -50, 50);
      setEvent('Ribaltato nella Tua Stessa Tenda', 'Troppo stanco per reagire, lasci che **' + P + '** ti leghi i polsi e ti cavalchi con ferocia vendicativa fino a farti gemere al buio, prima di crollare sazia al tuo fianco.', ['Legato!', '+35 Voglia', '-6 Dom', '+40% ENE']);
      autoSave();
    };
  }

  // ---------------- REWRITTEN MONDO VIVO IN PIAZZA (6 RICH MULTI-PARAGRAPH STORIES!) ----------------
  function openMondoVivoPiazza() {
    ensureV1State();
    if ((state.stats.ene || 0) < 12) {
      toast('💤 Sei troppo Esausto per passeggiare in Piazza! Dormi prima.');
      return;
    }
    const party = getActivePartyMembers();
    const aSet = activeSetOn(state);
    const gagged = !!(state.equip && state.equip.bocca);
    const naked = isPlayerNakedOrHalf();

    const stories = [
      {
        id: 'mv_asta_strada',
        t: 'Sfilata dei Mercanti sul Ponte Grande',
        d: 'Sul Ponte Grande un convoglio di mercanti di spezie della Corte di Velluto ha bloccato metà carreggiata: due **ponygirl muscolose** in finimenti completi, morso lucido e stivali a zoccolo trainano un carro carico di sete cremisi mentre un banditore elogia la loro resistenza alla folla.\n\nAppena il banditore incrocia il tuo sguardo — ' + (aSet ? 'soffermandosi sul tuo **' + aSet.def.nome + '**' : (naked ? 'ridendo sfacciato della tua nudità' : 'notando il tuo Collare Spezzato')) + ' — ti fa cenno col frustino: «Ehi tu! Vuoi scommettere 20 monete che sai guidare una pariglia meglio dei miei stallieri, oppure preferisci metterti in mostra accanto al carro per far salire le offerte?»',
        opts: [
          { lbl: 'Prendi le redini con piglio da padrone e doma la pony ribelle! (+28 Oro, +5 Timore, +18 XP)', sub: 'Test Dominio/Forza · Impressioni la folla', fn: () => {
            addRep(5, 0); state.stats.oro += 28; state.stats.dom_sub = clamp(state.stats.dom_sub + 4, -50, 50);
            const b = ['+28 Oro', '+5 Timore', '+4 Dom', '-5% ENE']; awardXp(18, b);
            setEvent('Pariglia Domata sul Ponte', 'Stringi le redini di cuoio con una sicurezza fredda che zittisce subito la ponygirl più nervosa: bastano due comandi secchi e una carezza ferma sul collo per farla trottare a tempo. La folla applaude e il banditore ti paga **28 Oro** togliendosi il cappello.', b);
          }},
          { lbl: 'Sali sul bordo del carro mettendoti in posa per la folla (+35 Oro, +22 Voglia, +7 Preda)', sub: 'Sfrutti gli sguardi sporchi dei mercanti', fn: () => {
            addRep(0, 7); state.stats.oro += 35; state.stats.libido = clamp(state.stats.libido + 22, 0, 100); state.stats.dom_sub = clamp(state.stats.dom_sub - 4, -50, 50);
            setEvent('Spettacolo sul Carro', 'Stai al gioco posando sul legno del carro tra i fischi e le mani lunghe dei mercanti che ti infilano monete ovunque: ne scendi col sangue caldo e **35 Oro** in più in tasca.', ['+35 Oro', '+22 Voglia', '+7 Preda', '-5% ENE']);
          }}
        ]
      },
      {
        id: 'mv_pet_bottega',
        t: 'Il Pet Umano legato fuori dalla Bottega',
        d: 'Davanti alla Bottega del Cuoio un giovane **pet umano** con maschera di cuoio, guanti a zampa chiusi e plug con coda di volpe aspetta in ginocchio sui cuscini con il guinzaglio agganciato a un anello di ferro. Ogni volta che inclina la testa il campanello al collo tintinna piano.\n\nLa sua padrona, una mercante di pelli in corsetto nero, esce proprio in quel momento e ti squadra divertita: «Gli piace ricevere attenzioni dagli sconosciuti mentre aspetta. Per 15 monete puoi dargli gli ordini che vuoi per cinque minuti — oppure, se ti piace di più, puoi metterti tu in ginocchio accanto a lui e vedere quanto paga la strada.»',
        opts: [
          { lbl: 'Paga 15 Oro e usa il Pet davanti alla Bottega (-15 Oro, +20 Voglia, +5 Dom, +4 Timore)', sub: 'Scena esplicita di dominio pubblico', condOro: 15, fn: () => {
            state.stats.oro -= 15; state.stats.libido = clamp(state.stats.libido + 20, 0, 100); state.stats.dom_sub = clamp(state.stats.dom_sub + 5, -50, 50); addRep(4, 0);
            setEvent('Ordini al Pet sulla Strada', 'Afferri il guinzaglio corto costringendo il pet a strisciare fino ai tuoi stivali e a leccarti la punta del cuoio e le dita tra gli applausi della strada: la mercante applaude ammirata dal tuo controllo.', ['-15 Oro', '+5 Dom', '+4 Timore', '+20 Voglia']);
          }},
          { lbl: 'Mettiti in ginocchio accanto al Pet sul cuscino per raccogliere le mance (+30 Oro, +24 Voglia, +8 Preda)', sub: 'Umiliazione pubblica pagata bene', fn: () => {
            state.stats.oro += 30; state.stats.libido = clamp(state.stats.libido + 24, 0, 100); state.stats.dom_sub = clamp(state.stats.dom_sub - 6, -50, 50); addRep(0, 8);
            setEvent('In Ginocchio sui Cuscini', 'Ti inginocchi sul tappeto accanto al pet lasciando che la mercante ti accarezzi i capelli e ti tratti davanti ai passanti come un cucciolo appena preso: la gente ride e getta **30 Oro** nella ciotola.', ['+30 Oro', '+24 Voglia', '+8 Preda', '-6 Dom']);
          }}
        ]
      },
      {
        id: 'mv_vicolo_scambio',
        t: 'Sussurri nel Porticato dei Profumieri',
        d: 'Sotto gli archi bassi dove bruciano incensi d\'ambra e muschio, una donna velata che commercia oli alchemici ti ferma per il braccio osservandoti con occhi acuti: «Hai l\'odore di chi frequenta le sale private dei Bassifondi. Ho due boccette di **Olio Lubrificante Alchemico** appena distillate — 24 monete per tutte e due, ma solo adesso prima che arrivino gli agenti della Corte.»',
        opts: [
          { lbl: 'Compra subito le 2 boccette di Olio Lubrificante (-24 Oro → +2 Olio Lubrificante)', sub: 'Affare scontato (valgono 36 Oro in Bottega!)', condOro: 24, fn: () => {
            state.stats.oro -= 24; addBag('lubrificante_alchemico', 2);
            setEvent('Affare Sotto i Portici', 'Scambi 24 monete con due boccette ancora tiepide di **Olio Lubrificante Alchemico** (12 turni totali di lubrificazione per i tuoi addestramenti!).', ['-24 Oro', '+2 Olio Lubrificante']);
          }},
          { lbl: 'Chiedile invece voci sui Quattro Vicari e sulla Corte di Velluto (+25 XP, +10 MP)', sub: 'Lore & atmosfera gratuita', fn: () => {
            const b = ['+10 MP']; state.stats.mp = clamp(state.stats.mp + 10, 0, state.stats.mp_max); awardXp(25, b);
            setEvent('Voci della Corte di Velluto', 'La donna abbassa la voce dietro il velo: «Lassù nella Corte di Velluto nessuno ti affronta a viso aperto: usano contratti, aste e veleni afrodisiaci. Quando salirai oltre la Darsena, preparati con più di una semplice lama.»', b);
          }}
        ]
      },
      {
        id: 'mv_parata_party',
        t: party.length ? 'Passeggiata al Guinzaglio con ' + party.map(p => p.nome.split(',')[0]).join(' e ') : 'Sfilata della Nobildonna di Velluto',
        d: party.length
          ? 'Attraversi il cuore della Piazza tenendo saldamente al guinzaglio **' + party.map(p => p.nome.split(',')[0]).join(' e ') + '**. Le bancarelle si voltano al vostro passaggio: i mercanti valutano con ammirazione la postura della tua scorta mentre un paio di clienti ricchi si avvicinano offrendo monete per vederla/e obbedire a un tuo comando sul posto.'
          : 'Una nobildonna della Corte di Velluto in corsetto cremisi attraversa la piazza con due schiavi in catene d\'argento al seguito. Incrociando il tuo sguardo si ferma un istante fiutando l\'aura del tuo **Collare Spezzato**: «Interessante… un pezzo d\'ossidiana della Guglia nei Bassifondi. Vedremo se finirai sul nostro palco o tra i nostri compratori.»',
        opts: party.length ? [
          { lbl: 'Imponi una dimostrazione di obbedienza in mezzo alla Piazza (+35 Oro, +6 Timore, +6% Obb.)', sub: 'Sfrutti la tua scorta attiva per oro e rispetto', fn: () => {
            state.stats.oro += 35; addRep(6, 0);
            party.forEach(p => { p.obbedienza = clamp((p.obbedienza || 0) + 6, 0, 100); });
            setEvent('Dimostrazione in Piazza', 'A un solo strattone secco **' + party.map(p => p.nome.split(',')[0]).join(' e ') + '** scendono in ginocchio a mani dietro la schiena baciandoti lo stivale davanti ai mercanti: gli applausi e **35 Oro** di scommesse piovono ai tuoi piedi!', ['+35 Oro', '+6 Timore', '+6% Obb. Scorta']);
          }},
          { lbl: 'Prosegui fiero senza dar corda ai curiosi (+4 Timore, +15 XP)', sub: 'Aumenta il rispetto nei quartieri', fn: () => {
            addRep(4, 0); const b = ['+4 Timore']; awardXp(15, b);
            setEvent('Rispetto lungo i Canali', 'Tiri dritto a testa alta con la tua scorta al passo: i mercanti si scostano lasciandovi strada libera.', b);
          }}
        ] : [
          { lbl: 'Sostieni lo sguardo della nobildonna senza abbassare gli occhi (+5 Timore, +20 XP)', sub: 'Atteggiamento da vecchio Signore', fn: () => {
            addRep(5, 0); const b = ['+5 Timore']; awardXp(20, b);
            setEvent('Sguardo contro Sguardo', 'La nobildonna sorride fredda, poi fa un cenno minimo col capo prima di sparire verso la salita della Corte: «Ci rivedremo nel Capitolo 2, fantasma.»', b);
          }},
          { lbl: 'Falle un inchino provocante baciandole il guanto (+20 Oro di mancia, +5 Preda, +14 Voglia)', sub: 'Gioco sfrontato da Sub/Switch', fn: () => {
            state.stats.oro += 20; addRep(0, 5); state.stats.libido = clamp(state.stats.libido + 14, 0, 100);
            setEvent('Mancia della Corte', 'La nobildonna ridacchia lasciandoti cadere 20 monete d\'oro nel palmo mentre ti accarezza il collare spezzato con le unghie lunghe.', ['+20 Oro', '+5 Preda', '+14 Voglia']);
          }}
        ]
      }
    ];

    const pick = stories[Math.floor(Math.random() * stories.length)];
    let html = '<div class="m-card"><strong>' + esc(pick.t) + '</strong><div class="scene-desc" style="font-size:15.5px">' + fmtProse(pick.d) + '</div></div>';
    html += '<div class="m-card"><div class="chip-row">' + pick.opts.map((o, idx) => {
      const noGold = o.condOro && state.stats.oro < o.condOro;
      return '<button type="button" class="' + (idx === 0 ? 'btn-crimson' : 'btn-sm pink') + '" data-mvo="' + idx + '"' + (noGold ? ' disabled' : '') + '>' + esc(o.lbl) + '</button>';
    }).join('') + '</div></div>';

    openModal('✦ Kharven Viva — Piazza dei Canali', html);
    $('modal-body').querySelectorAll('[data-mvo]').forEach(b => b.onclick = () => {
      const opt = pick.opts[Number(b.dataset.mvo)];
      if (!opt) return;
      advanceMinutes(20);
      spendEnergy(5, false);
      closeModal();
      opt.fn();
      autoSave();
    });
  }

  function openBauleModal() {
    ensureV1State();
    const cap = bagCapacityInfo();
    const used = bagUsedSlots();
    const wCap = wardrobeCapacityInfo();
    const wUsed = wardrobeUsedCount();
    let html = '<div class="m-card"><div class="m-row"><strong>🎒 Borsa: ' + used + '/' + cap.total + ' sl · 👗 Vestiti: ' + wUsed + '/' + wCap.total + '</strong><span class="pill-gold">Baule Covo: Infinito</span></div>' +
      '<div class="muted" style="font-size:11.5px">' + esc(cap.source) + (cap.ponyBonus ? ' + Soma Pony +' + cap.ponyBonus + ' sl' : '') + ' · Vestiti di scorta: ' + esc(wCap.source) + '</div></div>';

    html += '<div class="m-card"><strong>Deposita Attrezzi (Borsa → Baule)</strong>' +
      (state.bag.length
        ? '<div class="chip-row">' + state.bag.map(b => '<button type="button" class="chip" data-dep="' + b.id + '">→ ' + esc(CAT_MAP[b.id] ? CAT_MAP[b.id].nome : b.id) + ' ×' + b.qty + '</button>').join('') + '</div>'
        : '<div class="muted">Nessun attrezzo in Borsa.</div>') + '</div>';

    html += '<div class="m-card"><strong>Deposita Vestiti (Scorta → Baule)</strong>' +
      ((state.wardrobe || []).length
        ? '<div class="chip-row">' + state.wardrobe.map(b => '<button type="button" class="chip" data-dep="' + b.id + '">→ 👗 ' + esc(CAT_MAP[b.id] ? CAT_MAP[b.id].nome : b.id) + ' ×' + b.qty + '</button>').join('') + '</div>'
        : '<div class="muted">Nessun vestito di scorta.</div>') + '</div>';

    html += '<div class="m-card"><strong>Preleva dal Baule (→ Borsa / Vestiti di Scorta)</strong>' +
      (state.baule.length
        ? '<div class="chip-row">' + state.baule.map(b => '<button type="button" class="chip" data-take="' + b.id + '">← ' + esc(CAT_MAP[b.id] ? CAT_MAP[b.id].nome : b.id) + ' ×' + b.qty + '</button>').join('') + '</div>'
        : '<div class="muted">Baule vuoto.</div>') + '</div>';

    openModal('📦 Baule del Covo (Infinito)', html);
    $('modal-body').querySelectorAll('[data-dep]').forEach(b => b.onclick = () => {
      const id = b.dataset.dep;
      if (!removeBag(id, 1)) return;
      const ex = state.baule.find(x => x.id === id);
      if (ex) ex.qty += 1; else state.baule.push({ id, qty: 1 });
      autoSave(); openBauleModal();
    });
    $('modal-body').querySelectorAll('[data-take]').forEach(b => b.onclick = () => {
      const id = b.dataset.take;
      if (isWardrobeItem(id)) {
        if (wardrobeUsedCount() >= wardrobeCapacityInfo().total) { toast('Scomparto Vestiti pieno (' + wardrobeUsedCount() + '/' + wardrobeCapacityInfo().total + ')!'); return; }
      } else {
        const w = itemWeight(id);
        if (w > 0 && bagUsedSlots() + w > bagCapacityInfo().total) { toast('Borsa piena! Libera slot prima.'); return; }
      }
      const ex = state.baule.find(x => x.id === id);
      if (!ex || ex.qty < 1) return;
      ex.qty -= 1;
      if (ex.qty <= 0) state.baule = state.baule.filter(x => x.id !== id);
      addBag(id, 1);
      autoSave(); openBauleModal();
    });
  }

  // ---------------- 4-PHASE LONG-FORM MEDICAL PLAY ENGINE (600-950 WORDS PER VISIT) ----------------
  let medSession = null;



  // ==========================================================================
  // V1.7 LIVING CITY ACTIVITIES (NIGHT: FOSSA, BISCA, CLUB, HUNT · DAY: FIERA, PONY RACE)
  // ==========================================================================

  // 1. LA FOSSA DELLE LOTTE CLANDESTINE (5 UNIQUE CHAMPIONS + 4 FIGHT MODES + SUB RING FIGHT!)
  function openFossaLotteModal() {
    ensureV1State();
    if (!isNightTime()) { openActivityBlockedModal('La Fossa è Chiusa di Giorno', 'La **Fossa delle Lotte Clandestine** apre solo la notte (**18:00–05:59**).', { needNight: true, retryFn: openFossaLotteModal }); return; }
    if (!NIGHTLIFE) return;
    const champs = NIGHTLIFE.pit_champions || [];
    const clearedN = champs.filter(ch => hasFlag(ch.flag)).length;
    const nextChamp = champs.find(ch => !hasFlag(ch.flag)) || null;
    const fightSubs = state.prigioniere.filter(p => !isSubSfinita(p));

    const headHtml =
      '<div class="m-card">' +
        '<div class="m-row"><strong>⚔ La Fossa delle Lotte Clandestine</strong><span class="night-badge">Campioni Battuti: ' + clearedN + '/5 · Vittorie: ' + (state.pitWins || 0) + '</span></div>' +
        '<div class="muted" style="font-size:12px">Sotto i magazzini del porto, sabbia rossa, bracieri e scommettitori assetati di sangue e carne. <b>Attenzione:</b> se perdi nella Fossa, il vincitore e la folla si prendono il <b>pegno sul tuo corpo</b> in mezzo all\'arena!</div>' +
      '</div>';

    const lvS = state.stats.lv || 1;
    const pFree = 75 + lvS * 18, xFree = 55 + lvS * 14;
    const pNaked = 105 + lvS * 22, xNaked = 70 + lvS * 16;
    const pDuo = 145 + lvS * 28, xDuo = 105 + lvS * 22;
    const pHand = 165 + lvS * 32, xHand = 115 + lvS * 24;
    const quickHtml =
      '<div class="m-card"><strong>⚔ Tabellone Ripetibile della Fossa (Scalato al tuo Lv.' + lvS + ' · Farm Oro &amp; EXP)</strong>' +
        '<div class="pit-grid">' +
          '<div class="pit-card"><div class="m-row"><strong>Incontro Libero (1 vs 1)</strong><span class="pill-gold">Posta 20 → +' + pFree + ' Oro · +' + xFree + ' XP</span></div><div class="muted" style="font-size:11.5px">Duello diretto nella sabbia scalato sul tuo livello attuale.</div><button type="button" class="btn-crimson" data-pit-q="free"' + (state.stats.oro < 20 ? ' disabled' : '') + '>Combatti (20 Oro)</button></div>' +
          '<div class="pit-card"><div class="m-row"><strong>🔥 Lotta Svestita nell\'Olio (1 vs 1)</strong><span class="pill-gold">Posta 25 → +' + pNaked + ' Oro · +' + xNaked + ' XP</span></div><div class="muted" style="font-size:11.5px">Nudi e unti d\'olio nella sabbia! Ottimo per farmare Maestrie Dom &amp; Sub.</div><button type="button" class="btn-crimson" data-pit-q="naked"' + (state.stats.oro < 25 ? ' disabled' : '') + '>Entra Nudo (25 Oro)</button></div>' +
          '<div class="pit-card"><div class="m-row"><strong>⚔ Coppia della Fossa (1 vs 2)</strong><span class="pill-gold">Posta 30 → +' + pDuo + ' Oro · +' + xDuo + ' XP</span></div><div class="muted" style="font-size:11.5px">Affronta due gladiatori insieme nella sabbia: paga pesante e tanta EXP!</div><button type="button" class="btn-crimson" data-pit-q="duo"' + (state.stats.oro < 30 ? ' disabled' : '') + '>Sfida Coppia (30 Oro)</button></div>' +
          '<div class="pit-card"><div class="m-row"><strong>⛓ Handicap in Vincoli (×3!)</strong><span class="pill-gold">Posta 35 → +' + pHand + ' Oro · +' + xHand + ' XP</span></div><div class="muted" style="font-size:11.5px">Inizi Bloccato nella sabbia! Se ribalti lo scontro incassi il triplo (+6 Timore).</div><button type="button" class="btn-sm pink" data-pit-q="handicap"' + (state.stats.oro < 35 ? ' disabled' : '') + '>Sfida in Vincoli (35 Oro)</button></div>' +
          '<div class="pit-card"><div class="m-row"><strong>⛓ Manda una Tua Sub sul Ring!</strong><span class="pill-gold">Scommessa 30 → +95 Oro</span></div><div class="muted" style="font-size:11.5px">Fai lottare una tua Prigioniera/Sottomessa (Forza, Magia e potenziamenti Clinici).</div>' +
            (fightSubs.length
              ? '<div class="chip-row">' + fightSubs.slice(0, 4).map(p => '<button type="button" class="btn-sm ok" data-pit-sub="' + p.id + '"' + (state.stats.oro < 30 ? ' disabled' : '') + '>' + esc(p.nome.split(',')[0]) + ' (30 Oro)</button>').join('') + '</div>'
              : '<span class="muted" style="font-size:11px">Serve almeno una Sub non Sfinita.</span>') +
          '</div>' +
        '</div>' +
      '</div>';

    const champsHtml =
      '<div class="m-card"><strong>🏆 Classifica dei 5 Campioni Unici della Fossa</strong>' +
        '<div class="pit-grid">' + champs.map(ch => {
          const done = hasFlag(ch.flag);
          const isNext = nextChamp && nextChamp.id === ch.id;
          const locked = !done && !isNext;
          return '<div class="pit-card' + (done ? ' is-cleared' : locked ? ' is-locked' : '') + '">' +
            '<div class="m-row"><strong>Rank ' + ch.rank + ' · ' + esc(ch.nome) + '</strong><span class="pill-gold">' + (done ? '✓ Battuto' : 'Lv.' + ch.lv) + '</span></div>' +
            '<div class="buff-txt">Posta ' + ch.entry_oro + ' Oro → Premio ' + ch.prize_oro + ' Oro · +' + ch.xp + ' XP' + (ch.capturable ? ' · ⛓ Catturabile!' : '') + '</div>' +
            '<div class="muted" style="font-size:11.5px">' + esc(ch.desc) + '</div>' +
            (done ? '<span class="owned-pill">✓ Sconfitto nella Sabbia</span>'
              : locked ? '<span class="muted" style="font-size:11px">🔒 Batti prima il Rank ' + (ch.rank - 1) + '</span>'
                : '<button type="button" class="btn-crimson" data-pit-champ="' + ch.id + '"' + (state.stats.oro < ch.entry_oro ? ' disabled' : '') + '>Sfida Rank ' + ch.rank + ' (' + ch.entry_oro + ' Oro) ⚔</button>') +
          '</div>';
        }).join('') + '</div>' +
      '</div>';

    openModal('⚔ La Fossa delle Lotte Clandestine', headHtml + champsHtml + quickHtml);

    $('modal-body').querySelectorAll('[data-pit-q]').forEach(b => b.onclick = () => {
      if ((state.stats.ene || 0) < 10) { openActivityBlockedModal('Energia Bassa per la Fossa', 'Servono almeno **10% ENE** per scendere nella sabbia della Fossa.', { needEne: true, retryFn: openFossaLotteModal }); return; }
      const mode = b.dataset.pitQ;
      let cfg;
      if (mode === 'naked') {
        cfg = { scontro: 'fossa_quick_naked', entry: 25, prize: pNaked, xp: xNaked, mode: 'naked', title: 'Lotta Svestita della Fossa', scaleLv: lvS };
      } else if (mode === 'handicap') {
        cfg = { scontro: 'fossa_quick_1', entry: 35, prize: pHand, xp: xHand, mode: 'handicap', title: 'Sfida in Vincoli (×3)', scaleLv: lvS };
      } else if (mode === 'duo') {
        const duoId = 'fossa_quick_duo_dyn';
        STORY.scontri[duoId] = {
          id: duoId, nome: 'Coppia della Fossa (1 vs 2)',
          descrizione: 'Due gladiatori assetati di sangue scendono insieme nella sabbia rossa per accerchiarti davanti agli scommettitori urlanti!',
          nemici: [
            { nome: 'Drago, Gladiatore della Fossa', livello: lvS, genere: 'uomo', ruolo: 'Bloccante', arma: 'arma_cestus_arena', abiti: 'Scomposto', hp_max: 40 + lvS * 12, libido_max: 48 + lvS * 8, atk: 10 + lvS * 2, def: 6 + lvS, erotic_pwr: 10 + lvS * 2, debolezze: ['Piacere', 'Vincolo'], resistenze: [] },
            { nome: 'Vix, Frustatrice dell\'Arena', livello: lvS, genere: 'donna', ruolo: 'Provocatore', arma: 'arma_frusta_serpente', abiti: 'Scomposto', hp_max: 34 + lvS * 10, libido_max: 44 + lvS * 8, atk: 9 + lvS * 2, def: 5 + lvS, erotic_pwr: 12 + lvS * 2, debolezze: ['Fisico', 'Vincolo'], resistenze: [] }
          ]
        };
        cfg = { scontro: duoId, entry: 30, prize: pDuo, xp: xDuo, mode: 'duo', title: 'Coppia della Fossa (1 vs 2)', scaleLv: lvS };
      } else {
        cfg = { scontro: 'fossa_quick_1', entry: 20, prize: pFree, xp: xFree, mode: 'free', title: 'Incontro Libero della Fossa', scaleLv: lvS };
      }
      if (state.stats.oro < cfg.entry) return;
      state.stats.oro -= cfg.entry;
      closeModal();
      openCombatPrelude(cfg.scontro, { pitMeta: cfg });
    });

    $('modal-body').querySelectorAll('[data-pit-champ]').forEach(b => b.onclick = () => {
      if ((state.stats.ene || 0) < 20) { toast('💤 Sei troppo Esausto (ENE < 20%) per sfidare un Campione!'); return; }
      const ch = champs.find(x => x.id === b.dataset.pitChamp);
      if (!ch || state.stats.oro < ch.entry_oro) return;
      state.stats.oro -= ch.entry_oro;
      closeModal();
      openCombatPrelude(ch.scontro_id, {
        pitMeta: { entry: ch.entry_oro, mode: ch.rank === 2 ? 'naked' : 'champ', champId: ch.id, flag: ch.flag, prize: ch.prize_oro, xp: ch.xp, title: ch.nome, capturable: ch.capturable, trofeo: ch.trofeo || null }
      });
    });

    $('modal-body').querySelectorAll('[data-pit-sub]').forEach(b => b.onclick = () => {
      const p = state.prigioniere.find(x => x.id === b.dataset.pitSub);
      if (!p || state.stats.oro < 30) return;
      state.stats.oro -= 30;
      runSubPitMatch(p);
    });
  }

  function runSubPitMatch(p) {
    ensureSubStats(p);
    const P = p.nome.split(',')[0];
    const pwr = (p.forza || 10) * 2 + (p.magia || 8) + Math.round(((p.clinicMods && p.clinicMods.bonusHp) || 0) * 0.4) + Math.floor(Math.random() * 18);
    const oppPwr = 30 + Math.floor(Math.random() * 20);
    const won = pwr >= oppPwr;
    p.energy = clamp(p.energy - 28, 0, 100);
    advanceMinutes(45);
    spendEnergy(8, false);
    closeModal();
    if (won) {
      state.stats.oro += 75;
      state.pitWins = (state.pitWins || 0) + 1;
      addRep(5, 0);
      p.obbedienza = clamp((p.obbedienza || 0) + 6, 0, 100);
      sfx('win');
      setEvent('🏆 ' + P + ' Vince nella Fossa! (+75 Oro)', 'Mandi **' + P + '** nella sabbia rossa al centro delle urla della folla! Sotto il tuo sguardo padrone dalla balaustra, **' + P + '** schiva una presa sporca, ribalta l\'avversaria nella polvere e la inchioda a terra con una forbice spietata finché il banditore non fischia la vittoria!\n\nIncassi **75 Oro** netti tra gli applausi mentre **' + P + '** risale fiera ai tuoi piedi (+6% Obbedienza, +5 Timore)!', ['+75 Oro', '+5 Timore', '+6% Obb. ' + P]);
    } else {
      addRep(0, 4);
      p.stress = clamp((p.stress || 0) + 18, 0, 100);
      p.voglia = clamp((p.voglia || 20) + 30, 0, 100);
      setEvent('Sconfitta di ' + P + ' nella Fossa', '**' + P + '** lotta con ferocia nella sabbia, ma l\'avversaria la coglie scoperta strappandole gli abiti e inchiodandola a terra davanti agli scommettitori urlanti! Perdi la puntata di 30 Oro e riprendi **' + P + '** rossa di vergogna e ansimante prima di lasciare l\'arena.', ['-30 Oro', '+18 Stress ' + P, '+4 Preda']);
    }
    autoSave();
  }

  function resolvePitFightResult(won, meta) {
    ensureV1State();
    const badges = [];
    if (won) {
      state.pitWins = (state.pitWins || 0) + 1;
      if (meta.prize) { state.stats.oro += meta.prize; badges.push('+' + meta.prize + ' Oro'); }
      if (meta.xp) awardXp(meta.xp, badges);
      if (meta.flag) addFlag(meta.flag);
      if (meta.trofeo) { unlockColl('trofei', meta.trofeo); badges.push('🏆 Trofeo Fossa!'); }
      const timAdd = meta.mode === 'handicap' ? 7 : (meta.champId === 'pit_champ_5' ? 15 : 5);
      addRep(timAdd, 0); badges.push('+' + timAdd + ' Timore');

      // Offer physical capture if Champion is capturable (Zara or Astrid!) and not yet owned!
      if (meta.capturable && !state.prigioniere.some(x => x.id === meta.capturable.id)) {
        const tool = getAvailableCaptureTool();
        const capObj = meta.capturable;
        const C = capObj.nome.split(',')[0];
        openModal('🏆 Vittoria nella Fossa · ' + meta.title,
          '<div class="m-card"><div class="scene-desc" style="font-size:15.5px">' + fmtProse(
            'La Fossa esplode in un boato assordante mentre **' + C + '** crolla nella sabbia rossa ai tuoi stivali, ansante e sconfitta! Il banditore alza il tuo braccio versandoti **' + meta.prize + ' Oro** mentre **' + C + '** ti fissa dal basso con un misto di furia e resa bollente: «Hai vinto secondo le leggi della Fossa… adesso decidi tu cosa fare di me.»'
          ) + '</div></div>' +
          '<div class="chip-row">' +
            (tool
              ? '<button type="button" class="btn-crimson" id="pf-cap">⛓ Usa ' + esc(tool.nome) + ': Piega ' + esc(C) + ' nella sabbia e portala al Covo! (Cattura)</button>'
              : '<button type="button" class="btn-sm" disabled>🔒 Cattura ' + esc(C) + ' (Serve Corda/Collare in Borsa!)</button>') +
            '<button type="button" class="btn-sm ok" id="pf-gold">Prendi solo il Premio (+35 Oro bonus di acclamazione) e sali in trionfo</button>' +
          '</div>');
        if ($('pf-cap')) $('pf-cap').onclick = () => {
          const p = clone(capObj);
          p.equip = emptyEquip(); p.mansione = 'covo';
          const usedT = consumeCaptureToolForPrisoner(p);
          state.prigioniere.push(p);
          badges.push('Catturata: ' + C, 'Usato: ' + usedT.nome);
          closeModal();
          setEvent('🏆 Trionfo & Cattura nella Fossa — ' + C, 'Schiacci **' + C + '** nella sabbia calda davanti agli scommettitori in delirio, le fai scattare **' + usedT.nome + '** al collo e la trascini fuori dall\'arena direttamente verso il tuo Covo!', badges);
          autoSave();
        };
        $('pf-gold').onclick = () => {
          state.stats.oro += 35; badges.push('+35 Oro Acclamazione');
          closeModal();
          setEvent('🏆 Trionfo nella Fossa — ' + meta.title, 'Alzi le braccia sotto i bracieri cremisi incassando il premio e le monete lanciate dagli spalti (+35 Oro extra)!', badges);
          autoSave();
        };
        return;
      }

      const winProse = meta.champId === 'pit_champ_5'
        ? 'Con un ultimo colpo devastante **Re Vargo** si abbatte nella sabbia rossa facendo tremare il pavimento sotterraneo! Un silenzio incredulo cala per un istante sulla Fossa, poi l\'arena esplode gridando il tuo nome: il banditore ti consegna la **Corona di Ferro della Fossa Clandestina** e **' + meta.prize + ' Oro**! Da stanotte sei il **Campione Indiscusso** dell\'arena sotterranea!'
        : 'Abbatti **' + meta.title + '** nella sabbia rossa sotto il boato degli scommettitori! Il banditore ti conta subito **' + meta.prize + ' Oro** sonanti sul palmo mentre la folla scandisce il tuo nome.';
      setEvent('🏆 Vittoria nella Fossa Clandestina!', winProse, badges);
      autoSave();
      return;
    }

    // DEFEAT IN THE PIT: REAL PUBLIC BODY PLEDGE!
    addRep(0, 9);
    state.stats.hp = Math.max(25, Math.round(state.stats.hp_max * 0.40));
    state.stats.libido = 0;
    state.stats.dom_sub = clamp(state.stats.dom_sub - 7, -50, 50);
    const pledgeBadges = ['Sconfitta nella Fossa', '+9 Fama da Preda', '-7 Dom'];
    let extraPledge = '';
    if (!state.equip.bocca && Math.random() < 0.50) {
      state.equip.bocca = 'bavaglio_sfera';
      extraPledge = ' Prima di buttarti fuori nei vicoli ti stringono un **Bavaglio a Sfera** tra i denti tra le risa della folla!';
      pledgeBadges.push('Chiuso: Bavaglio a Sfera');
    } else if (!state.equip.posteriore && Math.random() < 0.50) {
      state.equip.posteriore = 'plug_piccolo';
      extraPledge = ' Come ricordo della sconfitta ti infilano un **Plug Anale d\'Acciaio** prima di cacciarti fuori dall\'arena!';
      pledgeBadges.push('Chiuso: Plug Anale');
    }
    setEvent('🔥 Pegno della Fossa — Umiliazione nell\'Arena', 'Crolli nella sabbia rossa senza più forze e il gong segna la tua sconfitta! Nella Fossa Clandestina chi perde paga davanti a tutti: **' + meta.title + '** ti strappa via gli ultimi panni tra i fischi degli spalti, ti inchioda al palo centrale e si prende il tuo corpo tra schiaffi, palpate e spinte spietate sotto gli occhi di cinquanta scommettitori urlanti fino a farti venire tremante di vergogna!' + extraPledge, pledgeBadges);
    autoSave();
  }

  // 2. LA BISCA DEL PEGNO CORPORALE (ONLY NIGHT!)
  function openBiscaModal() {
    ensureV1State();
    if (!isNightTime()) { openActivityBlockedModal('Bisca Clandestina Chiusa', 'La **Bisca del Pegno Corporale** apre solo la sera e la notte (**18:00–05:59**).', { needNight: true, retryFn: openBiscaModal }); return; }
    if ((state.stats.ene || 0) < 10) { openActivityBlockedModal('Troppo Esausto per la Bisca', 'Ti servono almeno **10% ENE** per sederti al tavolo dei dadi truccati. Recupera energia subito qui sotto:', { needEne: true, retryFn: openBiscaModal }); return; }
    const spareClothes = (state.wardrobe || []).filter(w => w.qty > 0 && CAT_MAP[w.id]);
    const partySubs = getActivePartyMembers();

    const html =
      '<div class="m-card">' +
        '<div class="m-row"><strong>🎲 La Bisca del Pegno Corporale</strong><span class="night-badge">Oro: ' + state.stats.oro + ' · Dadi Truccati</span></div>' +
        '<div class="scene-desc" style="font-size:15px">' + fmtProse(
          'Dietro la tenda pesante di un magazzino sul canale, fumo di tabacco speziato e risate basse avvolgono un lungo tavolo verde circondato da mercanti viziosi e due nobili mascherati della **Corte di Velluto**. Il croupier fa tintinnare tre dadi d\'osso nero: «Qui si vince oro pesante — ma se non vuoi rischiare monete, accettiamo pegni molto più interessanti…»'
        ) + '</div>' +
      '</div>' +
      '<div class="m-card"><strong>Scegli la tua Puntata al Tavolo</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="bs-gold"' + (state.stats.oro < 25 ? ' disabled' : '') + '>🎲 Punta 25 Oro (Vinci +55 Oro se batti il banco!)</button>' +
        (spareClothes.length
          ? '<button type="button" class="btn-sm ok" id="bs-cloth">👗 Punta 1 Vestito di Scorta (' + esc(CAT_MAP[spareClothes[0].id].nome.split(' ')[0]) + ' → Vinci +50 Oro!)</button>'
          : '<button type="button" class="btn-sm" disabled>👗 Punta Vestito di Scorta (Nessuno in scorta)</button>') +
        (partySubs.length
          ? '<button type="button" class="btn-sm pink" id="bs-sub">⛓ Punta 1 Ora di ' + esc(partySubs[0].nome.split(',')[0]) + ' al Tavolo (Vinci +110 Oro!)</button>'
          : '<button type="button" class="btn-sm" disabled>⛓ Punta una Sub al Guinzaglio (Porta una Sub in scorta)</button>') +
        '<button type="button" class="btn-sm danger" id="bs-self">🔥 Metti in Pegno TE STESSO sul Tavolo (Gratis → Vinci +85 Oro o paghi lì davanti a tutti!)</button>' +
      '</div></div>';

    openModal('🎲 La Bisca del Pegno Corporale', html);

    const rollGame = (stakeKind) => {
      advanceMinutes(35);
      spendEnergy(10, false);
      const pRoll = 2 + Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + (effStat('spd') >= 14 ? 1 : 0);
      const bRoll = 2 + Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6);
      const win = pRoll >= bRoll;
      closeModal();

      if (stakeKind === 'gold') {
        if (win) {
          state.stats.oro += 30; sfx('win');
          setEvent('🎲 Banco Battuto! (' + pRoll + ' vs ' + bRoll + ')', 'I tuoi dadi d\'osso rotolano sul panno verde battendo la mano del mercante mascherato! Raccogli **+30 Oro netti** (+55 incassati) tra gli sbuffi del tavolo.', ['+30 Oro netti', 'Dadi: ' + pRoll + ' vs ' + bRoll]);
        } else {
          state.stats.oro = Math.max(0, state.stats.oro - 25);
          setEvent('🎲 Mano Persa alla Bisca (' + pRoll + ' vs ' + bRoll + ')', 'Il nobile mascherato ride mostrando un punteggio più alto e rastrella le tue **25 monete** sul panno verde.', ['-25 Oro', 'Dadi: ' + pRoll + ' vs ' + bRoll]);
        }
      } else if (stakeKind === 'cloth') {
        const it = CAT_MAP[spareClothes[0].id];
        if (win) {
          state.stats.oro += 50; sfx('win');
          setEvent('🎲 Vestito Salvo & Banco Svuotato! (' + pRoll + ' vs ' + bRoll + ')', 'Tieni stretto **' + it.nome + '** e ti porti via **+50 Oro** dal tavolo lasciando i mercanti a bocca asciutta!', ['+50 Oro', 'Dadi: ' + pRoll + ' vs ' + bRoll]);
        } else {
          removeBag(it.id, 1);
          setEvent('🎲 Pegno Ritirato (' + pRoll + ' vs ' + bRoll + ')', 'Perdi il lancio secco: il croupier confisca **' + it.nome + '** dal tuo scomparto Vestiti di scorta tra le risate del tavolo.', ['Perso: ' + it.nome, 'Dadi: ' + pRoll + ' vs ' + bRoll]);
        }
      } else if (stakeKind === 'sub') {
        const sub = partySubs[0], S = sub.nome.split(',')[0];
        if (win) {
          state.stats.oro += 110; addRep(5, 0); sfx('win');
          setEvent('🎲 Colpo Grosso con ' + S + '! (' + pRoll + ' vs ' + bRoll + ')', 'Schiacci il lancio del nobile della Corte! **' + S + '** resta intatta al tuo fianco mentre incassi un mucchio sonante di **+110 Oro** sotto gli sguardi invidiosi dell\'intera Bisca!', ['+110 Oro', '+5 Timore', 'Dadi: ' + pRoll + ' vs ' + bRoll]);
        } else {
          sub.obbedienza = clamp((sub.obbedienza || 40) + 8, 0, 100);
          sub.stress = clamp((sub.stress || 0) + 18, 0, 100);
          sub.voglia = clamp((sub.voglia || 20) + 35, 0, 100);
          addRep(2, 3);
          setEvent('🎲 Pegno Pagato con ' + S + ' (' + pRoll + ' vs ' + bRoll + ')', 'I dadi tradiscono la tua mano! Secondo le regole ferree della Bisca tieni il guinzaglio mentre i nobili mascherati si prendono la loro ora bollente con **' + S + '** proprio sul tavolo da gioco tra risa, baci forzati e mani ovunque finché non saldate il debito.', ['Debito Saldato', '+8% Obb. ' + S, '+18 Stress ' + S]);
        }
      } else {
        // Self body pledge!
        if (win) {
          state.stats.oro += 85; addRep(4, 0); sfx('win');
          setEvent('🎲 Nervi d\'Acciaio — +85 Oro! (' + pRoll + ' vs ' + bRoll + ')', 'Senza nemmeno mettere una moneta sul tavolo sconfiggi il banco col sorriso freddo! Il nobile mascherato sbianca contandoti **+85 Oro** sull\'unghia mentre l\'intera sala applaude il tuo fegato!', ['+85 Oro', '+4 Timore', 'Dadi: ' + pRoll + ' vs ' + bRoll]);
        } else {
          state.stats.libido = clamp(state.stats.libido + 45, 0, state.stats.libido_max);
          state.stats.dom_sub = clamp(state.stats.dom_sub - 7, -50, 50);
          addRep(0, 10);
          awardPgSubTrain('servizio', 35);
          awardPgSubTrain('gola', 30);
          setEvent('🔥 Debito Corporale sul Tavolo! (' + pRoll + ' vs ' + bRoll + ')', 'Il dado nero si ferma contro di te e un boato osceno esplode attorno al tavolo verde! I giocatori ti tirano sopra il panno spogliandoti a metà e riscuotendo il pegno uno dopo l\'altro — tra bocca, mani e spinte spietate sotto le lanterne basse finché non ti lasciano crollare ansimante ma col debito chiuso!', ['+45 Voglia', '+10 Fama da Preda', '-7 Dom', '+XP Sub Servizio/Gola']);
        }
      }
      autoSave();
    };

    $('bs-gold').onclick = () => rollGame('gold');
    if ($('bs-cloth')) $('bs-cloth').onclick = () => rollGame('cloth');
    if ($('bs-sub')) $('bs-sub').onclick = () => rollGame('sub');
    $('bs-self').onclick = () => rollGame('self');
  }

  // 3. IL PALCO DEL VIZIO — CLUB SOTTERRANEO (ONLY NIGHT!)
  function openClubVizioModal() {
    ensureV1State();
    if (!isNightTime()) { openActivityBlockedModal('Palco del Vizio Chiuso', 'Il **Palco del Vizio** apre solo dalle **18:00 alle 05:59**.', { needNight: true, retryFn: openClubVizioModal }); return; }
    const elapsed = (state.totalMin || 0) - (state.lastClubMin || -9999);
    if (elapsed < 60) {
      openActivityBlockedModal('Cambio Turno sul Palco', 'Sei appena sceso dal **Palco del Vizio**: il prossimo spettacolo inizia fra **' + (60 - elapsed) + ' minuti** (fai un giro o un incarico nel frattempo!).', {});
      return;
    }
    if ((state.stats.ene || 0) < 10) { openActivityBlockedModal('Troppo Esausto per il Club', 'Ti servono almeno **10% ENE** per salire sul Palco del Vizio. Recupera energia subito:', { needEne: true, retryFn: openClubVizioModal }); return; }

    const aSet = activeSetOn(state);
    const partySubs = getActivePartyMembers();
    const aToyClub = activeToySetOn(state);
    const setBonusOro = (aSet ? (aSet.def.kind === 'sub' ? 95 : 85) : (isPlayerNakedOrHalf() ? 68 : 48)) + (aToyClub ? 25 : 0);

    const html =
      '<div class="m-card">' +
        '<div class="m-row"><strong>🔥 Il Palco del Vizio — Club Sotterraneo</strong><span class="night-badge">' + (aSet ? '★ ' + esc(aSet.def.nome) : (isPlayerNakedOrHalf() ? 'Nudo!' : 'Ingresso Notturno')) + '</span></div>' +
        '<div class="scene-desc" style="font-size:15px">' + fmtProse(
          'Scendi i gradini di velluto consunto fino al cuore proibito dei Bassifondi: incenso caldo, musica lenta di archi e un grande palco circolare illuminato da bracieri rossi dove performer incatenati, conigliette in vernice e padroni mascherati si esibiscono davanti ai ricchi clienti di passaggio dalla Corte di Velluto.'
        ) + '</div>' +
      '</div>' +
      '<div class="m-card"><strong>Cosa vuoi fare stanotte nel Club?</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="cv-dom"' + (state.stats.oro < 25 ? ' disabled' : '') + '>👑 Paga 25 Oro — Sali come Padrone e usa il Performer legato sul Palco (+6 Dom, +5 Timore, Libido 0)</button>' +
        '<button type="button" class="btn-sm pink" id="cv-stage">🔥 Sali sul Palco a Esibirti ' + (aSet ? 'col tuo ' + esc(aSet.def.nome) : (isPlayerNakedOrHalf() ? 'Completamente Nudo' : 'Sotto i Bracieri')) + ' (+' + setBonusOro + ' Oro!)</button>' +
        (partySubs.length
          ? '<button type="button" class="btn-sm ok" id="cv-duo">⛓ Spettacolo di Coppia sul Palco con ' + esc(partySubs[0].nome.split(',')[0]) + ' (+95 Oro, +8 Timore, +10% Obb.!)</button>'
          : '') +
        '<button type="button" class="btn-sm" id="cv-drink"' + (state.stats.oro < 15 ? ' disabled' : '') + '>🍷 Bevi in Privé ascoltando pettegolezzi sulla Corte di Velluto (-15 Oro, +25 XP, +20 MP)</button>' +
      '</div></div>';

    const villaHtml = currentPropertyRank() < 3
      ? '<div class="m-card"><div class="m-row"><strong>🏠 Tenutaria del Club — Acquista Proprietà #4 (Villa delle Lanterne Cremisi)</strong><span class="pill-gold">12 Sub · Permuta 100%!</span></div><div class="muted" style="font-size:11.5px">Include Camera delle Sospensioni, Celle d\'Isolamento e Salone VIP Mobili Umani.</div><button type="button" class="btn-crimson" id="cv-buy-villa">Tratta con la Tenutaria →</button></div>'
      : '';
    openModal('🔥 Il Palco del Vizio · Club Sotterraneo', html + villaHtml);
    if ($('cv-buy-villa')) $('cv-buy-villa').onclick = () => openBuyPropertyNpcModal('villa_lanterne');

    const endClub = (title, prose, badges) => {
      state.lastClubMin = state.totalMin || 0;
      advanceMinutes(60);
      spendEnergy(15, false);
      closeModal();
      setEvent(title, prose, badges);
      autoSave();
    };

    $('cv-dom').onclick = () => {
      state.stats.oro -= 25; state.stats.libido = 0; state.stats.dom_sub = clamp(state.stats.dom_sub + 6, -50, 50); addRep(5, 0);
      sfx('win');
      endClub('Padrone sul Palco del Vizio', 'Sali i gradini del palco circolare versando 25 monete al gestore: al centro un performer bendato e legato alla croce di legno trema appena sente le tue mani calde. Davanti agli applausi della sala lo domini senza riserve alternando frustino, dita e ritmo feroce finché non crolla in estasi sotto gli occhi ammirati della platea!', ['-25 Oro', '+6 Dom', '+5 Timore', 'Libido 0']);
    };

    $('cv-stage').onclick = () => {
      state.stats.oro += setBonusOro;
      const isDomSet = aSet && (aSet.def.id === 'mistress' || aSet.def.id === 'rigger');
      if (isDomSet) {
        addRep(6, 0); state.stats.dom_sub = clamp(state.stats.dom_sub + 5, -50, 50);
      } else {
        addRep(0, 8); state.stats.dom_sub = clamp(state.stats.dom_sub - 5, -50, 50); state.stats.libido = clamp(state.stats.libido + 32, 0, 100);
        awardPgSubTrain('servizio', 30);
      }
      const perfProse = isDomSet
        ? 'Appena sali sotto i bracieri nel tuo **' + aSet.def.nome + '**, due clienti volontari si buttano letteralmente ai tuoi stivali! Conducesi uno spettacolo magistrale di corde, frustino e comandi secchi facendo piovere **+' + setBonusOro + ' Oro** sul palco tra il rispetto assoluto della sala!'
        : (aSet
          ? 'Il tuo **' + aSet.def.nome + '** accende all\'istante la platea del Club! Ti muovi sinuos{o/a} sotto la luce cremisi stuzzicando le prime file, lasciando che mani calde ti infilino monete d\'oro ovunque finché non raccogli un bottino bollente di **+' + setBonusOro + ' Oro**!'
          : 'Sali sul palco spogliandoti sotto gli applausi e i fischi dei ricchi clienti notturni: reggi il calore degli sguardi e delle mani lunghe in prima fila fino a scendere col sangue in fiamme e **+' + setBonusOro + ' Oro** in mance!');
      sfx('win');
      endClub('Spettacolo sul Palco del Vizio (+' + setBonusOro + ' Oro)', perfProse, ['+' + setBonusOro + ' Oro', isDomSet ? '+6 Timore' : '+8 Preda', '-15% ENE']);
    };

    if ($('cv-duo')) $('cv-duo').onclick = () => {
      const sub = partySubs[0], S = sub.nome.split(',')[0];
      state.stats.oro += 95; addRep(8, 0); state.stats.libido = 0; state.stats.dom_sub = clamp(state.stats.dom_sub + 6, -50, 50);
      sub.obbedienza = clamp((sub.obbedienza || 40) + 10, 0, 100);
      sub.voglia = clamp((sub.voglia || 20) + 35, 0, 100);
      sfx('win');
      endClub('Spettacolo di Coppia con ' + S + ' (+95 Oro)', 'Conduci **' + S + '** al guinzaglio dritto al centro del Palco del Vizio sotto le luci scarlatte! La platea impazzisce mentre la pieghi davanti a tutti, esibendo il tuo controllo assoluto tra comandi secchi, baci profondi e orgasmo in pubblico: piovono **+95 Oro** di mance e il tuo nome risuona in tutto il Club!', ['+95 Oro', '+8 Timore', '+10% Obb. ' + S]);
    };

    $('cv-drink').onclick = () => {
      state.stats.oro -= 15; state.stats.mp = clamp(state.stats.mp + 20, 0, state.stats.mp_max);
      const b = ['-15 Oro', '+20 MP']; awardXp(25, b);
      endClub('Sussurri nel Privé del Club', 'Sorseggi assenzio scuro nell\'ombra ascoltando due cortigiani brilli della **Corte di Velluto** spifferare nomi dei saloni d\'asta e delle logge che ti aspettano nel Capitolo 2 (+25 XP, +20 MP).', b);
    };
  }

  // 4. RONDA & CACCIA NOTTURNA NEI VICOLI (ONLY NIGHT!)
  function openCacciaNotteModal() {
    ensureV1State();
    if (!isNightTime()) { openActivityBlockedModal('Vicoli Tranquilli di Giorno', 'La **Ronda & Caccia Notturna** è attiva solo dopo le **18:00**.', { needNight: true, retryFn: openCacciaNotteModal }); return; }
    const elapsed = (state.totalMin || 0) - (state.lastNightHuntMin || -9999);
    if (elapsed < 60) {
      openActivityBlockedModal('Vicoli Appena Battuti', 'Hai appena completato una ronda notturna: lascia calmare le acque ancora **' + (60 - elapsed) + ' minuti**.', {});
      return;
    }
    if ((state.stats.ene || 0) < 10) { openActivityBlockedModal('Troppo Esausto per la Ronda', 'Ti servono almeno **10% ENE** per battere i vicoli di notte. Recupera energia:', { needEne: true, retryFn: openCacciaNotteModal }); return; }
    if (!NIGHTLIFE || !NIGHTLIFE.night_hunts || !NIGHTLIFE.night_hunts.length) return;
    state.lastNightHuntMin = state.totalMin || 0;
    advanceMinutes(30);
    spendEnergy(6, false);
    const pool = NIGHTLIFE.night_hunts.filter(e => !(e.id === 'nh_tetto_sera' && !state.sera.sveglia));
    const pick = pool[Math.floor(Math.random() * pool.length)];
    startRandomEncounter(pick);
  }

  // 5. FIERA DEI MERCANTI & SARTO DEI CANALI (ONLY DAY!)
  function openFieraGiornoModal() {
    ensureV1State();
    if (isNightTime()) { toast('La Fiera dei Mercanti chiude al tramonto (06:00–17:59)!'); return; }
    const daySeed = Math.floor((state.totalMin || 0) / 1440);
    const normPool = CATALOG.filter(it => it.shop === 'bottega' && it.tab === 'vestiario' && it.prezzo <= 75);
    const deal1 = normPool.length ? normPool[(daySeed * 7 + 3) % normPool.length] : null;
    const deal2 = normPool.length ? normPool[(daySeed * 13 + 11) % normPool.length] : null;
    const deals = [deal1, deal2, CAT_MAP['lubrificante_alchemico'], CAT_MAP['pozione_cura']].filter(Boolean);
    const workCool = ((state.totalMin || 0) - (state.lastDayFairWorkMin || -9999)) < 360;

    const dealsHtml = deals.map(it => {
      const p = Math.max(8, Math.round(effectivePrice(it.prezzo) * 0.70));
      return '<div class="set-row"><div><b>' + esc(it.nome) + '</b><div class="muted" style="font-size:11px">Offerta del Giorno (-30%!) · ' + esc(it.buff_txt) + '</div></div>' +
        '<button type="button" class="btn-sm ok" data-fg-buy="' + it.id + '" data-fg-p="' + p + '"' + (state.stats.oro < p ? ' disabled' : '') + '>Compra (' + p + ' Oro)</button></div>';
    }).join('');

    const html =
      '<div class="m-card"><div class="m-row"><strong>☀ Fiera dei Mercanti &amp; Sarto dei Canali</strong><span class="day-badge">Solo Giorno · Oro: ' + state.stats.oro + '</span></div>' +
      '<div class="muted" style="font-size:12px">Di giorno i sarti onesti stendono banchi di stoffe fresche e provviste scontate del 30% rispetto al prezzo base.</div></div>' +
      '<div class="m-card"><div class="m-row"><strong>🧵 Sarto dei Canali — Riparazione Abiti</strong><span class="pill-gold">' + getDamagedList().length + ' strappati</span></div>' +
        '<div class="muted" style="font-size:11.5px">Ricuce qualsiasi vestito danneggiato in battaglia al 20% del prezzo di listino.</div>' +
        '<button type="button" class="btn-sm ok" id="fg-tailor">Apri Sarto dei Canali</button></div>' +
      '<div class="m-card"><strong>Offerte Scontate di Oggi (-30%)</strong>' + dealsHtml + '</div>' +
      '<div class="m-card"><strong>Commissione Diurna Pulita (Senza Risse)</strong>' +
        '<div class="muted" style="font-size:11.5px">Scorta un carro di stoffe da un ponte all\'altro alla luce del sole (+28 Oro, +18 XP, -15% ENE, cooldown 6h).</div>' +
        '<button type="button" class="btn-crimson" id="fg-work"' + (workCool || (state.stats.ene || 0) < 20 ? ' disabled' : '') + '>' + (workCool ? '⏳ Già fatta (attendi cambio turno)' : 'Accetta Scorta Diurna (+28 Oro)') + '</button>' +
      '</div>';

    openModal('☀ Fiera dei Mercanti (Solo Giorno)', html);
    if ($('fg-tailor')) $('fg-tailor').onclick = () => openTailorModal(false);
    $('modal-body').querySelectorAll('[data-fg-buy]').forEach(b => b.onclick = () => {
      const id = b.dataset.fgBuy, pr = Number(b.dataset.fgP);
      if (state.stats.oro < pr) return;
      if (isWardrobeItem(id) && wardrobeUsedCount() >= wardrobeCapacityInfo().total) { toast('Scomparto Vestiti pieno!'); return; }
      if (!isWardrobeItem(id) && itemWeight(id) > 0 && bagUsedSlots() + itemWeight(id) > bagCapacityInfo().total) { toast('Borsa attrezzi piena!'); return; }
      state.stats.oro -= pr; addBag(id, 1); sfx('equip');
      toast('Acquistato in offerta: ' + CAT_MAP[id].nome + ' (-' + pr + ' Oro)');
      autoSave(); renderHud(); openFieraGiornoModal();
    });
    if ($('fg-work')) $('fg-work').onclick = () => {
      state.lastDayFairWorkMin = state.totalMin || 0;
      state.stats.oro += 28; addRep(2, 0);
      const b = ['+28 Oro', '+2 Timore', '-15% ENE']; awardXp(18, b);
      advanceMinutes(90); spendEnergy(15, false);
      closeModal();
      setEvent('Scorta Diurna per i Sarti', 'Accompagni un carretto di sete e panni lungo i ponti assolati della Piazza: la tua sola presenza tiene alla larga borseggiatori e bulli fino a consegna completata (+28 Oro).', b);
      autoSave();
    };
  }

  // 6. GARA DIURNA DEI PONY SUL CANALE (ONLY DAY!)
  function openCorsaPonyModal() {
    ensureV1State();
    if (isNightTime()) { toast('La Gara dei Pony si corre solo di giorno (06:00–17:59)!'); return; }
    const elapsed = (state.totalMin || 0) - (state.lastPonyRaceMin || -9999);
    if (elapsed < 240) {
      toast('La prossima batteria dei Pony parte fra ' + Math.ceil((240 - elapsed) / 60) + 'h!');
      return;
    }
    const ponySubs = state.prigioniere.filter(p => !isSubSfinita(p) && prisonerSetInfo(p).pony >= 2);
    const html =
      '<div class="m-card"><div class="m-row"><strong>🐎 Gara Diurna dei Pony sul Canale</strong><span class="day-badge">Solo Giorno · Oro: ' + state.stats.oro + '</span></div>' +
      '<div class="scene-desc" style="font-size:15px">' + fmtProse(
        'Sul lastricato lungo il bacino principale decine di mercanti applaudono mentre ponygirl e ponyboy in finimenti completi, paraocchi, code equine e stivali a zoccolo si allineano alla corda di partenza pronti a scattare!'
      ) + '</div></div>' +
      '<div class="m-card"><strong>Partecipa o Scommetti</strong><div class="chip-row">' +
        '<button type="button" class="btn-sm ok" id="pr-bet"' + (state.stats.oro < 20 ? ' disabled' : '') + '>🎲 Scommetti 20 Oro sulla Pony Cremisi (Vinci +55 Oro!)</button>' +
        (ponySubs.length
          ? ponySubs.map(p => '<button type="button" class="btn-crimson" data-pr-sub="' + p.id + '"' + (state.stats.oro < 20 ? ' disabled' : '') + '>🐎 Iscrivi ' + esc(p.nome.split(',')[0]) + ' in Finimenti Pony (20 Oro → Premio 95 Oro + Pet Lv!)</button>').join('')
          : '<div class="muted" style="font-size:11.5px">Equipaggia almeno 2 pezzi Ponyplay (es. Finimenti + Stivali a Zoccolo / Plug Coda Equina) su una tua Sub per farla gareggiare e vincere **95 Oro**!</div>') +
      '</div></div>';

    openModal('🐎 Gara Diurna dei Pony · Bassifondi', html);
    $('pr-bet').onclick = () => {
      state.lastPonyRaceMin = state.totalMin || 0;
      state.stats.oro -= 20; advanceMinutes(40);
      closeModal();
      if (Math.random() < 0.54) {
        state.stats.oro += 55; sfx('win');
        setEvent('🐎 Scommessa Vinta alla Corsa Pony! (+35 Oro netti)', 'La pony cremisi scatta sul ponte superando tutte al fotofinish tra gli applausi della folla! Incassi **55 Oro** (+35 netti)!', ['+35 Oro netti']);
      } else {
        setEvent('🐎 Scommessa Persa', 'La pony cremisi perde terreno sulla curva bagnata del canale: perdi i tuoi 20 Oro.', ['-20 Oro']);
      }
      autoSave();
    };
    $('modal-body').querySelectorAll('[data-pr-sub]').forEach(b => b.onclick = () => {
      const p = state.prigioniere.find(x => x.id === b.dataset.prSub);
      if (!p || state.stats.oro < 20) return;
      ensureSubStats(p);
      state.lastPonyRaceMin = state.totalMin || 0;
      state.stats.oro -= 20;
      p.energy = clamp(p.energy - 24, 0, 100);
      advanceMinutes(45); spendEnergy(8, false);
      const P = p.nome.split(',')[0];
      const score = (p.forza || 10) + (p.areaLv.pet || 0) * 3 + prisonerSetInfo(p).pony * 4 + Math.floor(Math.random() * 14);
      closeModal();
      if (score >= 28) {
        state.stats.oro += 95; addRep(6, 0);
        p.areaLv.pet = clamp((p.areaLv.pet || 0) + 1, 0, 10);
        p.obbedienza = clamp((p.obbedienza || 0) + 6, 0, 100);
        const bd = ['+75 Oro netti', '+6 Timore', P + ' Pet/Pony Lv.' + p.areaLv.pet];
        checkSubMoveUnlocks(p, bd);
        sfx('win');
        setEvent('🏆 ' + P + ' Trionfa nella Corsa dei Pony! (+95 Oro)', 'Al fischio di partenza **' + P + '** abbassa le spalle e parte come un fulmine lungo il canale! Gli stivali a zoccolo picchiano cadenzati sul selciato mentre i tuoi ordini secchi la guidano prima di tutte sul traguardo tra il boato dei mercanti! Incassi **95 Oro** (+75 netti), +6 Timore e +1 Livello Pet/Pony!', bd);
      } else {
        state.stats.oro += 15;
        p.obbedienza = clamp((p.obbedienza || 0) + 3, 0, 100);
        setEvent('🐎 ' + P + ' Arriva Seconda (+15 Oro rimborso)', '**' + P + '** corre col fiato caldo e la schiena lucida di sudore chiudendo al secondo posto a mezzo passo dalla vittoria: recuperi 15 Oro di piazzamento e **' + P + '** si fa comunque notare dalla folla (+3% Obbedienza).', ['Piazzamento: +15 Oro', '+3% Obb. ' + P]);
      }
      autoSave();
    });
  }

  // ---------------- V1.6.5 AMBULATORIO DI VESPERA — 6 REPARTI, 50 PROCEDURE & BONUS PERMANENTI ----------------
  let clinicState = { loc: 'ambulatorio', dept: 'anale', subId: null };
  let activeClinicProc = null;

  function openCovoClinicLauncher() {
    ensureV1State();
    if (!state.covo.stanze.includes('sala_clinica')) {
      openModal('Sala Clinica Non Costruita', '<div class="m-card">Costruisci prima la **Sala Clinica (140 Oro)** dentro **Gestione Covo & Stanze** per accedere alle 50 Procedure (con sconto -35%!) e alle Visite Libere gratuite nel tuo Covo!</div>');
      return;
    }
    openModal('🩺 Sala Clinica Privata del Covo',
      '<div class="m-card"><strong>Scegli il tipo di sessione nella tua Sala Clinica</strong><div class="muted" style="font-size:12px">Nel tuo Covo tutte le procedure permanenti costano il **35% in meno** e le visite libere sono gratuite!</div></div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="cc-50">🩺 Apri i 6 Reparti — 50 Procedure Permanenti (-35% Oro!)</button>' +
        '<button type="button" class="btn-sm pink" id="cc-free">Visita Clinica Libera su una Sub (4 Fasi · Gratis)</button>' +
        '<button type="button" class="btn-sm" id="cc-pg">🔒 Visita da Sub a Sorpresa (Zero Controllo · Gratis)</button>' +
        '<button type="button" class="btn-sm ok" id="cc-serv">🥛🎀 Siero Lattazione, Pompe &amp; Femminilizzazione (-35%)</button>' +
      '</div>');
    $('cc-50').onclick = () => openClinicCatalogModal('covo');
    if ($('cc-serv')) $('cc-serv').onclick = () => openClinicServicesModal('pg', null);
    $('cc-free').onclick = () => openMedicalSetup('covo', 'dom');
    $('cc-pg').onclick = () => openMedicalSetup('covo', 'sub');
  }

  function clinicCost(baseCost, loc) {
    const covoMult = (loc === 'covo') ? 0.65 : 1.0;
    return Math.max(12, Math.round(baseCost * covoMult * shopDiscountMult()));
  }

  function openClinicCatalogModal(location, deptId, subId) {
    ensureV1State();
    if (!CLINIC) { toast('Archivio Clinico non caricato.'); return; }
    if (location) clinicState.loc = location;
    if (deptId) clinicState.dept = deptId;
    if (subId) clinicState.subId = subId;
    if (!state.prigioniere.some(p => p.id === clinicState.subId)) {
      clinicState.subId = state.prigioniere.length ? state.prigioniere[0].id : null;
    }
    // If no prisoners yet and user opens clinic, default to Reparto 6 (PG) cleanly
    if (!state.prigioniere.length && clinicState.dept !== 'pg' && !deptId) {
      clinicState.dept = 'pg';
    }

    const loc = clinicState.loc;
    const curDeptObj = (CLINIC.departments || []).find(d => d.id === clinicState.dept) || CLINIC.departments[0];
    const isPgDept = curDeptObj.target === 'pg';
    const curSub = !isPgDept ? state.prigioniere.find(p => p.id === clinicState.subId) : null;
    if (curSub) ensureSubStats(curSub);

    const deptTabs = '<div class="m-tabs">' + (CLINIC.departments || []).map(d =>
      '<button type="button" class="m-tab' + (d.id === curDeptObj.id ? ' active' : '') + '" data-cl-dept="' + d.id + '">' + d.ico + ' ' + esc(d.nome.split('·')[1] ? d.nome.split('·')[1].trim() : d.nome) + '</button>'
    ).join('') + '</div>';

    let subPicker = '';
    if (!isPgDept) {
      if (!state.prigioniere.length) {
        subPicker = '<div class="seal-banner">Non hai ancora catturato nessuna Prigioniera/Sub! Cattura una Sub per potenziarla qui, oppure passa al <b>Reparto 6 · Procedure sul PG</b>.</div>';
      } else {
        subPicker = '<div class="m-card"><div class="m-row"><strong>Paziente Selezionata: ' + esc(curSub.nome) + '</strong><span class="pill-gold">Potenziamenti: ' + curSub.clinicDone.length + '/42</span></div>' +
          '<div class="chip-row">' + state.prigioniere.map(p =>
            '<button type="button" class="chip' + (p.id === curSub.id ? ' active' : '') + '" data-cl-sub="' + p.id + '">' + esc(p.nome.split(',')[0]) + ' (' + (p.clinicDone ? p.clinicDone.length : 0) + ')</button>'
          ).join('') + '</div>' +
          '<div class="muted" style="font-size:11px">Anale Lv.' + (curSub.areaLv.anale || 0) + ' (Min El. ' + (curSub.clinicMods.minElAnale || 0) + '%) · Gola Lv.' + (curSub.areaLv.gola || 0) + ' · Impatto Lv.' + (curSub.areaLv.impatto || 0) + ' · Medical Lv.' + (curSub.areaLv.medical || 0) + ' · Edging Lv.' + (curSub.areaLv.edging || 0) + ' · Rec. Ene ×' + (curSub.clinicMods.eneRecMult || 1).toFixed(2) + '</div>' +
        '</div>';
      }
    } else {
      subPicker = '<div class="m-card"><div class="m-row"><strong>Paziente: ' + esc(state.nome) + ' (Lv.' + state.stats.lv + ')</strong><span class="pill-gold">Modifiche PG: ' + state.pgClinicDone.length + '/8 · Oro: ' + state.stats.oro + '</span></div>' +
        '<div class="muted" style="font-size:11.5px">Scegli se <b>Pagare per il Potenziamento Permanente</b> (1 volta ciascuno) oppure <b>Sottoporti come Paziente Pagato</b> per guadagnare Oro, Cure e XP Sub (cooldown 4h)!</div></div>';
    }

    const headerCard = '<div class="m-card"><div class="m-row"><strong>' + curDeptObj.ico + ' ' + esc(curDeptObj.nome) + '</strong><span class="pill-gold">Oro: ' + state.stats.oro + ' · ENE: ' + (state.stats.ene || 0) + '%' + (loc === 'covo' ? ' (-35% Covo!)' : '') + '</span></div>' +
      '<div class="muted" style="font-size:11.5px">' + esc(curDeptObj.desc) + '</div></div>';

    const procs = (CLINIC.procedures || []).filter(p => p.dept === curDeptObj.id);
    const cardsHtml = '<div class="clinic-grid">' + procs.map(pr => {
      const cost = clinicCost(pr.cost, loc);
      const done = isPgDept ? state.pgClinicDone.includes(pr.id) : (curSub ? curSub.clinicDone.includes(pr.id) : false);
      const lowPgLv = state.stats.lv < (pr.reqPgLv || 1);
      const lowAreaLv = !isPgDept && curSub && pr.reqArea && (curSub.areaLv[pr.reqArea] || 0) < (pr.reqAreaLv || 0);
      const noSub = !isPgDept && !curSub;
      const locked = noSub || lowPgLv || lowAreaLv;
      const reqStr = [];
      if (pr.reqPgLv > 1) reqStr.push('PG Lv.' + pr.reqPgLv);
      if (pr.reqArea && pr.reqAreaLv > 0) reqStr.push((TRAINING && TRAINING.areas[pr.reqArea] ? TRAINING.areas[pr.reqArea].split(' ')[0] : pr.reqArea) + ' Lv.' + pr.reqAreaLv);

      let actHtml = '';
      if (locked) {
        actHtml = '<span class="muted" style="font-size:11px">🔒 Richiede: ' + esc(noSub ? 'Almeno 1 Sub' : reqStr.join(' + ')) + '</span>';
      } else if (isPgDept) {
        const payCool = ((state.totalMin || 0) - (state.lastClinicPayMin || -9999)) < 240;
        actHtml = '<div class="chip-row">' +
          (!done
            ? '<button type="button" class="btn-crimson" data-cl-run="' + pr.id + '" data-cl-mode="upgrade"' + (state.stats.oro < cost ? ' disabled' : '') + '>Potenzia Perm. (' + cost + ' Oro)</button>'
            : '<span class="owned-pill">✓ Potenziamento Attivo</span>') +
          '<button type="button" class="btn-sm pink" data-cl-run="' + pr.id + '" data-cl-mode="paid"' + (payCool ? ' disabled' : '') + '>' + (payCool ? '⏳ Paziente (4h)' : 'Paziente (+' + (pr.payOro || 30) + ' Oro)') + '</button>' +
        '</div>';
      } else {
        actHtml = done
          ? '<span class="owned-pill">✓ Completata (Bonus Permanente Attivo)</span>'
          : '<button type="button" class="btn-crimson" data-cl-run="' + pr.id + '" data-cl-mode="upgrade"' + (state.stats.oro < cost ? ' disabled' : '') + '>Esegui Procedura (' + cost + ' Oro · -12% ENE)</button>';
      }

      return '<div class="clinic-card' + (done ? ' is-done' : '') + (locked ? ' is-locked' : '') + '">' +
        '<div class="m-row"><strong>' + esc(pr.nome) + '</strong><span class="clinic-badge">' + (done ? '✓ Attivo' : cost + ' Oro') + '</span></div>' +
        '<div class="buff-txt">' + esc(pr.bonus_txt) + '</div>' +
        (reqStr.length ? '<div class="muted" style="font-size:10.5px">Requisiti: ' + esc(reqStr.join(' · ')) + '</div>' : '') +
        actHtml +
      '</div>';
    }).join('') + '</div>';

    openModal('🩺 ' + (loc === 'covo' ? 'Sala Clinica Covo (-35%)' : 'Ambulatorio di Dottoressa Vespera') + ' · 50 Procedure', deptTabs + headerCard + subPicker + cardsHtml);

    $('modal-body').querySelectorAll('[data-cl-dept]').forEach(b => b.onclick = () => openClinicCatalogModal(loc, b.dataset.clDept, clinicState.subId));
    $('modal-body').querySelectorAll('[data-cl-sub]').forEach(b => b.onclick = () => openClinicCatalogModal(loc, curDeptObj.id, b.dataset.clSub));
    $('modal-body').querySelectorAll('[data-cl-run]').forEach(b => b.onclick = () => {
      const pr = CLINIC.procedures.find(x => x.id === b.dataset.clRun);
      const mode = b.dataset.clMode || 'upgrade';
      if (!pr) return;
      if ((state.stats.ene || 0) < 20) { toast('💤 Sei troppo Esausto (ENE < 20%)! Dormi prima.'); return; }
      const subj = isPgDept ? state : curSub;
      if (!subj) return;
      if (!subj.equip) subj.equip = emptyEquip();
      // STRICT SLOT COHERENCE CHECK BEFORE STARTING!
      if (pr.access === 'genital' && subj.equip.castita) {
        const lockedKey = isPgDept && !!state.chastityKeyHolder;
        toast(lockedKey ? '🔒 Bloccata dalla Castità (chiave non tua!)' : '🔒 Togli prima la Castità da Modifica (o aprila) prima di questa procedura genitale!');
        return;
      }
      const cost = clinicCost(pr.cost, loc);
      if (mode === 'upgrade') {
        if (state.stats.oro < cost) { toast('Oro insufficiente!'); return; }
        state.stats.oro -= cost;
      } else {
        state.lastClinicPayMin = state.totalMin || 0;
      }
      startClinicProcedure(pr, loc, subj, isPgDept, mode);
    });
  }

  function startClinicProcedure(proc, loc, subject, isPg, mode) {
    setMusic('intimate');
    sfx('click');
    const eq = subject.equip || (subject.equip = emptyEquip());
    const P = isPg ? state.nome : subject.nome.split(',')[0];
    const actor = isPg ? 'Dottoressa Vespera' : (loc === 'covo' ? 'Tu' : 'Tu & Dottoressa Vespera');

    // Slot coherence automatic handling (remove Plug on anal, remove Gag on oral, note Gag/Cuffs!)
    const slotNotes = [];
    if (proc.access === 'anal' && eq.posteriore) {
      const pn = CAT_MAP[eq.posteriore] ? CAT_MAP[eq.posteriore].nome : 'il plug';
      addBag(eq.posteriore, 1); eq.posteriore = null;
      slotNotes.push('Prima di procedere, ' + actor + ' sfila lento **' + pn + '** già inserito (riposto in Borsa), approfittando dell\'anello già tiepido.');
    }
    if (proc.access === 'oral' && eq.bocca) {
      const gn = CAT_MAP[eq.bocca] ? CAT_MAP[eq.bocca].nome : 'il bavaglio';
      addBag(eq.bocca, 1); eq.bocca = null;
      slotNotes.push('Viene slacciato **' + gn + '** dalla bocca (riposto in Borsa) per liberare completamente l\'accesso faringeo.');
    }
    if (eq.bocca) slotNotes.push('Con **' + (CAT_MAP[eq.bocca] ? CAT_MAP[eq.bocca].nome : 'il bavaglio') + '** stretto tra i denti, ogni reazione esce solo in mugolii strozzati.');
    if (eq.polsi) slotNotes.push('I polsi già vincolati da **' + (CAT_MAP[eq.polsi] ? CAT_MAP[eq.polsi].nome : 'vincoli') + '** accentuano l\'immobilità sul lettino.');

    const introTxt = resolveGen(proc.intro.replace(/\{P\}/g, P).replace(/\{A\}/g, actor), subject.genere);
    activeClinicProc = {
      proc, loc, subject, isPg, mode, actor, P,
      step: 1,
      chosenLimit: null,
      chosenAff: null,
      log: [introTxt + (slotNotes.length ? '\n\n' + slotNotes.join(' ') : '')]
    };
    renderClinicProcedureStep();
  }

  function renderClinicProcedureStep() {
    const cp = activeClinicProc;
    if (!cp) return;
    const pr = cp.proc, s = cp.subject;
    const header = '<div class="med-step-bar"><span>' + esc(pr.nome) + '</span><span>Fase ' + Math.min(cp.step, 2) + ' / 2 · ' + (cp.mode === 'paid' ? 'Paziente Pagato' : 'Potenziamento Perm.') + '</span></div>';
    const dossier = '<div class="med-dossier" id="cp-log">' + cp.log.map(p => '<p>' + fmtProse(p, s.genere) + '</p>').join('') + '</div>';

    let ctrl = '';
    if (cp.step === 1) {
      // If procedure removes a Hard Limit or adds a New Affinity on a Sub, let player pick WHICH area!
      if (!cp.isPg && cp.mode === 'upgrade' && pr.perm && pr.perm.removeLimit && s.limits && s.limits.length) {
        ctrl = '<div class="m-card"><strong>Scegli quale Limite Duro di ' + esc(cp.P) + ' vuoi spezzare per sempre:</strong><div class="chip-row">' +
          s.limits.map(lk => '<button type="button" class="btn-crimson" data-cp-lim="' + lk + '">Spezza Limite: ' + esc(TRAINING.areas[lk] || lk) + ' →</button>').join('') +
        '</div></div>';
      } else if (!cp.isPg && cp.mode === 'upgrade' && pr.perm && pr.perm.addAffinity) {
        const neutralAreas = Object.keys(TRAINING.areas || {}).filter(ak => !(s.affinities || []).includes(ak) && !(s.limits || []).includes(ak));
        const pool = neutralAreas.length ? neutralAreas : Object.keys(TRAINING.areas || {}).filter(ak => !(s.affinities || []).includes(ak));
        ctrl = '<div class="m-card"><strong>Scegli quale Area trasformare in nuova AFFINITÀ ★ per ' + esc(cp.P) + ':</strong><div class="chip-row">' +
          pool.map(ak => '<button type="button" class="btn-crimson" data-cp-aff="' + ak + '">★ Nuova Affinità: ' + esc(TRAINING.areas[ak] || ak) + ' →</button>').join('') +
        '</div></div>';
      } else {
        ctrl = '<button type="button" class="btn-crimson w-full" id="cp-next">Avvia Esecuzione Clinica (Fase 1/2) →</button>';
      }
    } else if (cp.step === 2) {
      ctrl = '<button type="button" class="btn-crimson w-full" id="cp-next2">Completa Protocollo &amp; Registra Risultato (Fase 2/2) →</button>';
    } else {
      ctrl = '<button type="button" class="btn-gold-outline w-full" id="cp-done">Sigilla Referto &amp; Applica Effetti Permanenti →</button>';
    }

    openModal('🩺 Procedura Clinica · ' + cp.P, header + dossier + ctrl);
    const l = $('cp-log'); if (l) l.scrollTop = l.scrollHeight;

    const advanceTo2 = () => {
      sfx('magic');
      const p1 = resolveGen(pr.phase1.replace(/\{P\}/g, cp.P).replace(/\{A\}/g, cp.actor), s.genere);
      cp.log.push(p1);
      cp.step = 2; renderClinicProcedureStep();
    };
    if ($('cp-next')) $('cp-next').onclick = advanceTo2;
    $('modal-body').querySelectorAll('[data-cp-lim]').forEach(b => b.onclick = () => { cp.chosenLimit = b.dataset.cpLim; advanceTo2(); });
    $('modal-body').querySelectorAll('[data-cp-aff]').forEach(b => b.onclick = () => { cp.chosenAff = b.dataset.cpAff; advanceTo2(); });

    if ($('cp-next2')) $('cp-next2').onclick = () => {
      sfx('win');
      const p2 = resolveGen(pr.phase2.replace(/\{P\}/g, cp.P).replace(/\{A\}/g, cp.actor), s.genere);
      cp.log.push(p2);
      cp.step = 3; renderClinicProcedureStep();
    };

    if ($('cp-done')) $('cp-done').onclick = () => {
      const badges = [];
      const pm = pr.perm || {};
      advanceMinutes(45);
      spendEnergy(12, false);
      badges.push('-12% ENE');

      if (cp.isPg) {
        if (cp.mode === 'paid') {
          const oroGain = pr.payOro || 30;
          state.stats.oro += oroGain;
          state.stats.hp = clamp(state.stats.hp + 35, 1, state.stats.hp_max);
          state.stats.libido = clamp(state.stats.libido + 28, 0, state.stats.libido_max);
          state.stats.dom_sub = clamp(state.stats.dom_sub - 4, -50, 50);
          addRep(0, 4);
          badges.push('+' + oroGain + ' Oro', '+35 HP', '+28 Voglia', '+4 Preda');
          if (pm.pgSubXp) awardPgSubTrain(pm.pgSubXp[0], pm.pgSubXp[1], badges);
        } else {
          if (!state.pgClinicDone.includes(pr.id)) state.pgClinicDone.push(pr.id);
          if (pm.pgHpMax) { state.stats.hp_max += pm.pgHpMax; state.stats.hp = clamp(state.stats.hp + pm.pgHpMax, 1, state.stats.hp_max); badges.push('+' + pm.pgHpMax + ' HP Max Perm.'); }
          if (pm.pgMpMax) { state.stats.mp_max += pm.pgMpMax; state.stats.mp = clamp(state.stats.mp + pm.pgMpMax, 0, state.stats.mp_max); badges.push('+' + pm.pgMpMax + ' MP Max Perm.'); }
          if (pm.pgEneMax) { state.stats.ene_max = (state.stats.ene_max || 100) + pm.pgEneMax; state.stats.ene = clamp(state.stats.ene + pm.pgEneMax, 0, state.stats.ene_max); badges.push('+' + pm.pgEneMax + ' ENE Max Perm.'); }
          if (pm.pgEp) { state.stats.ep += pm.pgEp; badges.push('+' + pm.pgEp + ' EP Perm.'); }
          if (pm.pgAtk) { state.stats.atk += pm.pgAtk; badges.push('+' + pm.pgAtk + ' ATK Perm.'); }
          if (pm.pgDef) { state.stats.def += pm.pgDef; badges.push('+' + pm.pgDef + ' DEF Perm.'); }
          if (pm.pgMag) { state.stats.mag += pm.pgMag; badges.push('+' + pm.pgMag + ' MAG Perm.'); }
          if (pm.pgRes) { state.stats.res += pm.pgRes; badges.push('+' + pm.pgRes + ' RES Perm.'); }
          if (pm.pgSpd) { state.stats.spd += pm.pgSpd; badges.push('+' + pm.pgSpd + ' SPD Perm.'); }
          if (pm.pgSubXp) awardPgSubTrain(pm.pgSubXp[0], pm.pgSubXp[1], badges);
        }
      } else {
        ensureSubStats(s);
        if (!s.clinicDone.includes(pr.id)) s.clinicDone.push(pr.id);
        const cm = s.clinicMods;
        if (pm.minElAnale) { cm.minElAnale = clamp(cm.minElAnale + pm.minElAnale, 0, 80); s.elasticity.anale = Math.max(s.elasticity.anale || 0, cm.minElAnale); badges.push('Min El. Anale ' + cm.minElAnale + '%'); }
        if (pm.minElGola) { cm.minElGola = clamp(cm.minElGola + pm.minElGola, 0, 80); s.elasticity.gola = Math.max(s.elasticity.gola || 0, cm.minElGola); badges.push('Min El. Gola ' + cm.minElGola + '%'); }
        if (pm.painRedArea) {
          const [ak, av] = pm.painRedArea;
          cm.painRed[ak] = (cm.painRed[ak] || 0) + av;
          badges.push('-' + av + ' Dolore ' + (ak === 'all' ? 'Globale' : ak));
        }
        if (pm.areaLv) {
          const [ak, av] = pm.areaLv;
          s.areaLv[ak] = clamp((s.areaLv[ak] || 0) + av, 0, 10);
          badges.push(ak + ' Lv.' + s.areaLv[ak]);
          checkSubMoveUnlocks(s, badges);
        }
        if (pm.eneRecMult) { cm.eneRecMult = Math.round((cm.eneRecMult + pm.eneRecMult) * 100) / 100; badges.push('Rec. Ene ×' + cm.eneRecMult.toFixed(2)); }
        if (pm.soreMult) { cm.soreMult = Math.max(0.35, Math.round((cm.soreMult + pm.soreMult) * 100) / 100); badges.push('Durata Stati ' + Math.round(cm.soreMult * 100) + '%'); }
        if (pm.bonusHp) { cm.bonusHp = (cm.bonusHp || 0) + pm.bonusHp; badges.push('+' + pm.bonusHp + ' HP Party'); }
        if (pm.forza) { s.forza = (s.forza || 10) + pm.forza; badges.push('+' + pm.forza + ' Forza Party'); }
        if (pm.magia) { s.magia = (s.magia || 8) + pm.magia; badges.push('+' + pm.magia + ' Magia Party'); }
        if (pm.voglia) { s.voglia = clamp((s.voglia || 20) + pm.voglia, 0, 100); }
        if (pm.fullEne) { s.energy = 100; badges.push('Energie Sub 100%'); }
        if (pm.clearStates) { s.sfinitaUntil = 0; s.soreUntil = {}; badges.push('Stati Guariti!'); }
        if (pm.stress) { s.stress = clamp((s.stress || 0) + pm.stress, 0, 100); }
        if (pm.ob) { s.obbedienza = clamp((s.obbedienza || 0) + pm.ob, 0, 100); s.asservimento = s.obbedienza; badges.push('+' + pm.ob + '% Asserv.'); }
        if (pm.removeLimit && cp.chosenLimit) {
          s.limits = (s.limits || []).filter(x => x !== cp.chosenLimit);
          badges.push('Limite Spezzato: ' + (TRAINING.areas[cp.chosenLimit] || cp.chosenLimit));
        }
        if (pm.addAffinity && cp.chosenAff) {
          s.limits = (s.limits || []).filter(x => x !== cp.chosenAff);
          if (!s.affinities.includes(cp.chosenAff)) s.affinities.push(cp.chosenAff);
          badges.push('★ Nuova Affinità: ' + (TRAINING.areas[cp.chosenAff] || cp.chosenAff));
        }
      }

      unlockColl('galleria', 'gal_ambulatorio');
      const finalProse = cp.log.join('\n\n');
      activeClinicProc = null;
      setMusic('hub');
      closeModal();
      pushFeed({ kind: 'player', title: '🩺 Referto Clinico · ' + pr.nome + ' (' + cp.P + ')', text: finalProse, badges });
      addLog('Procedura Clinica completata: ' + pr.nome + ' (' + cp.P + ').');
      autoSave(); renderHub();
    };
  }


  function openMedicalSetup(location, mode) {
    if (location === 'covo' && !state.covo.stanze.includes('sala_clinica')) {
      openModal('Sala Clinica Non Costruita', '<div class="m-card">Costruisci prima la **Sala Clinica (140 Oro)** dentro **Gestione Covo & Stanze** per eseguire visite, speculum, enema e sounding nel tuo Sotterraneo!</div>');
      return;
    }
    if ((state.stats.ene || 0) < 20) {
      toast('💤 Sei troppo Esausto (ENE < 20%) per affrontare una seduta clinica! Dormi prima.');
      return;
    }
    if (mode === 'sub') {
      if (location === 'ambulatorio') {
        const elap = (state.totalMin || 0) - (state.lastClinicPayMin || -9999);
        if (elap < 240) {
          toast('Dottoressa Vespera ha altri pazienti: torna fra ' + Math.ceil((240 - elap) / 60) + 'h.');
          return;
        }
        state.lastClinicPayMin = state.totalMin || 0;
      }
      startAutoSubClinicVisit(location);
      return;
    }
    if (!state.prigioniere.length) {
      openModal('Nessun Paziente Disponibile', '<div class="m-card">Non hai ancora nessuna Prigioniera o Sottomessa da portare sul lettino clinico. Cattura qualcuno nei Bassifondi oppure scegli la visita come Paziente (Sub)!</div>');
      return;
    }
    if (location === 'ambulatorio' && state.stats.oro < 30) {
      toast('Servono 30 Oro per la visita privata da Dottoressa Vespera!');
      return;
    }
    const html = '<div class="m-card"><strong>Scegli chi stendere sul Lettino Clinico (' + (location === 'ambulatorio' ? '30 Oro' : 'Gratis nel Covo') + ')</strong>' +
      '<div class="chip-row">' + state.prigioniere.map(p =>
        '<button type="button" class="btn-crimson" data-med-p="' + p.id + '">' + esc(p.nome) + ' (' + (p.genere === 'uomo' ? 'Uomo' : 'Donna') + ' · Obb. ' + p.obbedienza + '%)</button>'
      ).join('') + '</div></div>';
    openModal('Medical Play — Selezione Paziente', html);
    $('modal-body').querySelectorAll('[data-med-p]').forEach(b => b.onclick = () => {
      const p = state.prigioniere.find(x => x.id === b.dataset.medP);
      if (!p) return;
      if (location === 'ambulatorio') state.stats.oro -= 30;
      startMedicalSession({ location, mode: 'dom', actor: location === 'ambulatorio' ? 'Tu & Dottoressa Vespera' : 'Tu', subject: p, isPg: false });
    });
  }

  function startMedicalSession(cfg) {
    setMusic('intimate');
    const s = cfg.subject;
    if (!s.equip) s.equip = emptyEquip();
    medSession = {
      location: cfg.location,
      mode: cfg.mode,
      actor: cfg.actor,
      subject: s,
      isPg: cfg.isPg,
      step: 1,
      log: [],
      effects: { ob: 0, stress: 0, hp: 0, libido: 0, dom: 0, igiene: 0, oro: 0 },
      itemToEquip: null
    };
    const nm = cfg.isPg ? 'tu' : s.nome.split(',')[0];
    const ob = cfg.isPg ? 50 : (s.obbedienza || 40);
    const introRoom = cfg.location === 'ambulatorio'
      ? 'La porta pesante dell\'**Ambulatorio della Cerusica** si chiude con un tonfo sordo. Le lampade a olio bianco gettano una luce fredda e spietata sul lettino in ferro battuto, sulle staffe d\'acciaio lucido e sul vassoio di strumenti appena sterilizzati. **Dottoressa Vespera** fa schioccare i guanti in lattice nero sulle dita sottili senza un accenno di sorriso.'
      : 'Chiudi il chiavistello della tua **Sala Clinica** nel Covo. L\'odore di erbe antisettiche, olio caldo e acciaio freddo riempie la stanza di pietra mentre disponi con calma speculum, sonde d\'argento e sacca da enema sul carrello accanto al lettino.';

    const wornNotes = [];
    if (s.equip.castita) wornNotes.push('**Castità rilevata:** ' + (CAT_MAP[s.equip.castita] ? CAT_MAP[s.equip.castita].nome : 'chiusura di castità') + ' blocca l\'accesso genitale diretto.');
    if (s.equip.posteriore) wornNotes.push('**Posteriore occupato:** indossa già **' + (CAT_MAP[s.equip.posteriore] ? CAT_MAP[s.equip.posteriore].nome : 'un plug') + '** (andrà sfilato o gestito prima di inserire nuovi strumenti).');
    if (s.equip.giochi) wornNotes.push('**Dispositivo intimo presente:** **' + (CAT_MAP[s.equip.giochi] ? CAT_MAP[s.equip.giochi].nome : 'gioco') + '** già in posizione.');
    if (s.equip.bocca) wornNotes.push('**Bocca già bloccata** da **' + (CAT_MAP[s.equip.bocca] ? CAT_MAP[s.equip.bocca].nome : 'bavaglio') + '** — potrà solo mugolare.');

    const react = cfg.isPg
      ? 'Senti il cuore accelerare mentre ti spogli fino alla pelle nuda davanti agli strumenti lucidi: ogni fibra del corpo percepisce la vulnerabilità assoluta di chi sta per salire sulle staffe senza poter muovere un dito.'
      : ob >= 80
        ? '**' + nm + '** (ormai devota) si spoglia senza farsi ripetere l\'ordine, lo sguardo basso e le guance accese di calore mentre aspetta di sapere in quale posizione vuoi immobilizzarl' + (s.genere === 'uomo' ? 'o' : 'a') + '.'
        : '**' + nm + '** trattiene il fiato fissando i ferri lucidi sul carrello, i muscoli tesi e gli occhi pieni di ribellione nervosa mentre le cinghie di cuoio vengono slacciate per accoglierl' + (s.genere === 'uomo' ? 'o' : 'a') + '.';
    medSession.log.push(introRoom + ' ' + react + (wornNotes.length ? '\n\n' + wornNotes.join(' ') : ''));
    renderMedicalStep();
  }

  function renderMedicalStep() {
    const ms = medSession;
    const s = ms.subject;
    const eq = s.equip || (s.equip = emptyEquip());
    const isFemale = s.genere === 'donna';
    const subName = ms.isPg ? 'il tuo corpo' : s.nome.split(',')[0];
    const castLocked = !!eq.castita && (!ms.isPg ? false : !!state.chastityKeyHolder);
    const hasCastita = !!eq.castita;
    const hasPlug = !!eq.posteriore;
    const hasGag = !!eq.bocca;
    const header = '<div class="med-step-bar"><span>' + (ms.step <= 4 ? 'Procedura Clinica · Fase ' + ms.step + ' / 4' : 'Referto Clinico Finale · Completato') + '</span><span>' + (ms.mode === 'sub' ? 'Modalità Paziente (Sub)' : 'Modalità Dominio (Dom)') + '</span></div>';
    const dossier = '<div class="med-dossier" id="med-dossier">' + ms.log.map(p => '<p>' + fmtProse(p, s.genere) + '</p>').join('') + '</div>';

    // Quick slot-coherence unlock/remove bar if patient wears Castita or Plug!
    let preBar = '';
    if (ms.step <= 4 && (hasCastita || hasPlug)) {
      preBar = '<div class="m-card"><strong>Stato Slot Paziente</strong><div class="chip-row">' +
        (hasCastita ? (castLocked
          ? '<span class="lim-pill">🔒 Castità Bloccata (chiave assente: procedure genitali chiuse!)</span>'
          : '<button type="button" class="btn-sm ok" id="med-rem-cast">🔓 Apri &amp; Togli ' + esc(CAT_MAP[eq.castita].nome) + ' (→ Borsa)</button>') : '') +
        (hasPlug ? '<button type="button" class="btn-sm ok" id="med-rem-plug">✕ Sfila ' + esc(CAT_MAP[eq.posteriore].nome) + ' già inserito (→ Borsa)</button>' : '') +
      '</div></div>';
    }

    let choicesHtml = '';
    if (ms.step === 1) {
      choicesHtml = '<div class="m-card"><strong>Fase 1 — Posizione &amp; Immobilizzazione</strong><div class="chip-row">' +
        '<button type="button" class="btn-sm" data-m1="staffe">Lettino Ginecologico con Staffe Spalancate</button>' +
        '<button type="button" class="btn-sm" data-m1="novanta">Panca Clinica a Novanta (Polsi &amp; Caviglie bloccati)</button>' +
        (!hasGag
          ? '<button type="button" class="btn-sm pink" data-m1="apribocca">Sedia Clinica + Apribocca Metallico a Vite</button>'
          : '<button type="button" class="btn-sm pink" data-m1="stringi_bav">Sedia Clinica — Stringi il Bavaglio già Indosso</button>') +
      '</div></div>';
    } else if (ms.step === 2) {
      choicesHtml = '<div class="m-card"><strong>Fase 2 — Ispezione &amp; Apertura (Speculum)</strong><div class="chip-row">' +
        (isFemale ? '<button type="button" class="btn-crimson" data-m2="spec_vag"' + (hasCastita ? ' disabled' : '') + '>' + (hasCastita ? '🔒 Speculum Vaginale (Bloccato da Castità)' : 'Speculum Vaginale a Vite (Apertura Progressiva &amp; Oli)') + '</button>' : '') +
        '<button type="button" class="btn-crimson" data-m2="spec_ana">' + (hasPlug ? 'Sfila il Plug &amp; Inserisci Speculum Anale a Vite' : 'Speculum Anale Dilatatore a Vite (Ispezione Profonda)') + '</button>' +
        '<button type="button" class="btn-sm pink" data-m2="esame_seno">Ispezione Sensoriale (Pinze, Ghiaccio &amp; Calore)</button>' +
      '</div></div>';
    } else if (ms.step === 3) {
      choicesHtml = '<div class="m-card"><strong>Fase 3 — Procedura Principale</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-m3="sounding"' + (hasCastita ? ' disabled' : '') + '>' + (hasCastita ? '🔒 Sounding (Bloccato da Castità)' : 'Sounding Forzato (Sonde Uretrali d\'Argento Progressive)') + '</button>' +
        '<button type="button" class="btn-sm ok" data-m3="enema_acqua">Enema Alchemico — Acqua Tiepida + Ritenzione con Plug</button>' +
        '<button type="button" class="btn-sm pink" data-m3="enema_afro">Enema Alchemico — Infuso Afrodisiaco Bollente</button>' +
        '<button type="button" class="btn-sm" data-m3="enema_tonico">Enema Alchemico — Tonico Curativo (+50 HP)</button>' +
        '<button type="button" class="btn-sm danger" data-m3="estim">' + (eq.giochi === 'sonda_estim_bipolare' ? 'Alza al Massimo la Sonda E-Stim già Indosso!' : 'Sonda E-Stim Clinica Bipolare (Scariche Ritmiche)') + '</button>' +
      '</div></div>';
    } else if (ms.step === 4) {
      choicesHtml = '<div class="m-card"><strong>Fase 4 — Valutazione, Culmine &amp; Chiusura</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-m4="culmine"' + (hasCastita ? ' disabled' : '') + '>' + (hasCastita ? '🔒 Culmine Diretto (Bloccato da Castità)' : 'Forza il Culmine sul Lettino (Mungitura / Vibrazione Estrema)') + '</button>' +
        '<button type="button" class="btn-sm pink" data-m4="nega">Nega l\'Orgasmo &amp; Sigilla (Lascia Sul Filo · +Obbedienza)</button>' +
        '<button type="button" class="btn-sm" data-m4="plug_uscita">' + (hasPlug ? 'Lascia il Dispositivo già Presente &amp; Sigilla il Referto' : 'Chiudi la Visita lasciando uno Strumento/Plug indosso') + '</button>' +
      '</div></div>';
    } else {
      choicesHtml = '<button type="button" class="btn-gold-outline w-full" id="med-finish">Chiudi il Referto Clinico e Torna all\'Hub →</button>';
    }

    openModal('Medical Play · ' + (ms.isPg ? 'Paziente: ' + state.nome : s.nome.split(',')[0]), header + dossier + preBar + choicesHtml);
    const dos = $('med-dossier');
    if (dos) dos.scrollTop = dos.scrollHeight;

    if ($('med-rem-cast')) $('med-rem-cast').onclick = () => {
      const cid = eq.castita;
      const cn = CAT_MAP[cid] ? CAT_MAP[cid].nome : 'Castità';
      addBag(cid, 1); eq.castita = null;
      ms.log.push('**Apertura Castità:** ' + ms.actor + ' fa girare la chiavetta sbloccando e sfilando **' + cn + '** (riposto in Borsa): la pelle compressa torna libera all\'aria fredda della sala clinica.');
      renderMedicalStep();
    };
    if ($('med-rem-plug')) $('med-rem-plug').onclick = () => {
      const pid = eq.posteriore;
      const pn = CAT_MAP[pid] ? CAT_MAP[pid].nome : 'Plug';
      addBag(pid, 1); eq.posteriore = null;
      ms.log.push('**Rimozione Dispositivo Posteriore:** ' + ms.actor + ' afferra la base di **' + pn + '** già indossato e lo sfila lentamente con uno schiocco umido (riposto in Borsa), lasciando l\'anello già tiepido e pronto.');
      renderMedicalStep();
    };

    const gagNote = hasGag ? ' Dietro il bavaglio già stretto tra i denti esce solo un mugolio strozzato e umido di saliva.' : '';

    $('modal-body').querySelectorAll('[data-m1]').forEach(b => b.onclick = () => {
      const k = b.dataset.m1;
      if (k === 'staffe') {
        ms.log.push('**Immobilizzazione sulle Staffe:** Le caviglie vengono sollevate e serrate con fibbie di cuoio spesso alle staffe laterali, costringendo le ginocchia a restare completamente divaricate. Le cinghie sui polsi inchiodano le braccia lungo i fianchi del lettino freddo: ogni centimetro dell\'inguine resta esposto alla luce cruda della lampada mentre le dita guantate in lattice nero scendono lente dall\'addome fino all\'interno coscia.' + gagNote);
        ms.effects.ob += 6; ms.effects.stress += 6;
      } else if (k === 'novanta') {
        ms.log.push('**Panca Clinica a Novanta:** ' + (ms.isPg ? 'Vieni piegato' : subName + ' viene piegat' + (isFemale ? 'a' : 'o')) + ' a pancia in giù sopra la panca imbottita, con polsi bloccati agli anelli inferiori e caviglie separate dalla barra divaricatrice. Un filo d\'olio sterile freddo scivola lungo il solco delle natiche sollevate strappando un sussulto trattenuto nelle cinghie.' + gagNote);
        ms.effects.ob += 8; ms.effects.stress += 7;
      } else if (k === 'stringi_bav') {
        ms.log.push('**Sedia Clinica — Bavaglio Serrato:** Sfruttando il **' + (CAT_MAP[eq.bocca] ? CAT_MAP[eq.bocca].nome : 'bavaglio') + '** già chiuso tra i denti, ' + ms.actor + ' tira di un buco la fibbia dietro la nuca fissando la testa allo schienale metallico: ogni tentativo di fiatare muore in un gorgoglio roco.');
        ms.effects.ob += 9; ms.effects.stress += 9;
      } else {
        ms.log.push('**Sedia Clinica & Apribocca Metallico:** Oltre alle cinghie strette su torso e cosce, ' + ms.actor + ' inserisce con calma chirurgica l\'**apribocca metallico a vite** tra i denti, girando lentamente il perno finché la mascella non resta bloccata spalancata. Ogni protesta si trasforma in un mugolio roco e umido mentre la saliva lucida il labbro inferiore.');
        ms.effects.ob += 10; ms.effects.stress += 10;
      }
      ms.step = 2; renderMedicalStep();
    });

    $('modal-body').querySelectorAll('[data-m2]').forEach(b => b.onclick = () => {
      const k = b.dataset.m2;
      if (k === 'spec_vag') {
        ms.log.push('**Speculum Vaginale a Vite:** ' + ms.actor + ' riscalda appena le valvole d\'acciaio lucido nell\'olio trasparente prima di appoggiarle contro le labbra intime già umide di tensione. La penetrazione del metallo è lenta, inesorabile, accompagnata dal clic secco della vite che apre progressivamente le pareti interne fino a bloccarle spalancate sotto il fascio diretto della lanterna.' + gagNote);
        ms.effects.ob += 8; ms.effects.libido += 25; ms.effects.stress += 8;
      } else if (k === 'spec_ana') {
        let plugRm = '';
        if (eq.posteriore) {
          const pn = CAT_MAP[eq.posteriore] ? CAT_MAP[eq.posteriore].nome : 'il plug';
          addBag(eq.posteriore, 1); eq.posteriore = null;
          plugRm = ms.actor + ' sfila prima con uno schiocco umido **' + pn + '** che era già inserito (riposto in Borsa), approfittando dell\'anello già aperto. ';
        }
        ms.log.push('**Speculum Anale Dilatatore:** ' + plugRm + 'Dopo aver cosparso generosamente l\'anello di olio denso con due dita in lattice nero, ' + ms.actor + ' introduce la punta conica dello **speculum anale** con pressione costante. Lo scatto della vite apre gradualmente il muscolo fino a una dilatazione piena e bloccata sotto lo sguardo clinico.' + gagNote);
        ms.effects.ob += 10; ms.effects.libido += 28; ms.effects.stress += 11;
      } else {
        ms.log.push('**Ispezione Sensoriale Estrema:** ' + ms.actor + ' alterna un cubetto di ghiaccio alchemico e olio bollente sui capezzoli e lungo i fianchi, applicando poi due pinze chirurgiche calibrate che stringono la carne sensibile con precisione millimetrica.' + gagNote);
        ms.effects.ob += 7; ms.effects.libido += 30; ms.effects.stress += 8;
      }
      ms.step = 3; renderMedicalStep();
    });

    $('modal-body').querySelectorAll('[data-m3]').forEach(b => b.onclick = () => {
      const k = b.dataset.m3;
      const clearPlugForEnema = () => {
        if (!eq.posteriore) return '';
        const pn = CAT_MAP[eq.posteriore] ? CAT_MAP[eq.posteriore].nome : 'il plug';
        addBag(eq.posteriore, 1); eq.posteriore = null;
        return 'Prima di inserire la cannula, ' + ms.actor + ' estrae con calma **' + pn + '** già presente (riposto in Borsa). ';
      };
      if (k === 'sounding') {
        let prevS = '';
        if (eq.giochi === 'sonda_sounding') prevS = 'Sfilata la sonda precedente, ' + ms.actor + ' passa subito a un calibro superiore: ';
        ms.log.push('**Sounding Forzato (Sonde Uretrali d\'Argento):** ' + prevS + 'Sul vassoio brillano tre sonde d\'argento sterile immerse nell\'olio scivoloso. ' + ms.actor + ' guida l\'asticella fredda nell\'uretra lasciando che il peso del metallo scivoli in profondità centimetro dopo centimetro, poi muove il secondo calibro avanti e indietro con tocchi calibrati che fanno inarcare la schiena tra spasmi di controllo assoluto.' + gagNote);
        ms.effects.ob += 14; ms.effects.libido += 35; ms.effects.stress += 14; ms.itemToEquip = 'sonda_sounding';
      } else if (k === 'enema_acqua') {
        const pre = clearPlugForEnema();
        ms.log.push('**Enema Alchemico (Cannula, Riempimento & Ritenzione):** ' + pre + ms.actor + ' appende la sacca di gomma scura all\'asta d\'acciaio sopra il lettino, cosparge la lunga cannula di olio trasparente e la spinge piano dentro il culo dilatato fino alla base. Appena apre la valvola d\'ottone, il getto tiepido scorre dentro con un gorgoglio sordo gonfiando il ventre centimetro dopo centimetro; vuotata la sacca, sfila la cannula e tappa subito il foro con un **plug d\'acciaio freddo** per lunghi minuti tremanti prima di permettere lo svuotamento completo.' + gagNote);
        ms.effects.ob += 12; ms.effects.igiene = 100; ms.effects.stress += 8; ms.itemToEquip = 'plug_piccolo';
      } else if (k === 'enema_afro') {
        const pre = clearPlugForEnema();
        ms.log.push('**Enema con Infuso Afrodisiaco:** ' + pre + 'Nel tubo d\'infusione scorre un liquido ambrato distillato dai fiori scuri di Kharven. Appena il fluido caldo si diffonde all\'interno, un\'ondata di calore liquido esplode dal basso ventre fino alla gola accendendo una Voglia travolgente.' + gagNote);
        ms.effects.ob += 13; ms.effects.libido += 45; ms.effects.stress += 12;
      } else if (k === 'enema_tonico') {
        const pre = clearPlugForEnema();
        ms.log.push('**Infusione Tonica Rigenerante:** ' + pre + 'Attraverso la cannula clinica viene somministrato un infuso verde-oro ad assorbimento immediato che chiude tagli, lividi e fatica accumulata negli scontri (+50 HP recuperati sul lettino).');
        ms.effects.hp += 50; ms.effects.ob += 8; ms.effects.stress += 5;
      } else {
        if (eq.giochi === 'sonda_estim_bipolare') {
          ms.log.push('**E-Stim — Sovraccarico sulla Sonda già Indosso:** Senza inserire altro, ' + ms.actor + ' collega i morsetti del condensatore alla **Sonda E-Stim** già posizionata sul paziente e gira la manopola al livello massimo! Una scarica ritmica violentissima manda subito i muscoli pelvici in contrazione involontaria.' + gagNote);
        } else {
          ms.log.push('**Elettro-Stimolazione Clinica (E-Stim):** Gli elettrodi bipolari vengono posizionati in profondità e collegati al condensatore d\'ottone. Al primo giro un ronzio basso fa vibrare i nervi; al secondo livello i muscoli interni si contraggono ritmicamente da soli trasformando il lettino in una macchina di estasi forzata.' + gagNote);
          ms.itemToEquip = 'sonda_estim_bipolare';
        }
        ms.effects.ob += 13; ms.effects.libido += 40; ms.effects.stress += 13;
      }
      ms.step = 4; renderMedicalStep();
    });

    $('modal-body').querySelectorAll('[data-m4]').forEach(b => b.onclick = () => {
      const k = b.dataset.m4;
      if (k === 'culmine') {
        const climaxDetail = isFemale
          ? ms.actor + ' spalanca le cosce bloccate nelle staffe e affonda due dita guantate di lattice lucido nella figa fradicia mentre preme la bacchetta vibrante dritta sul clitoride gonfio, cavalcando ogni spasmo finché la figa non si contrae furiosa schizzando caldo sui guanti neri.'
          : ms.actor + ' lubrifica due dita guantate di lattice nero, scivola a fondo nel culo caldo premendo ritmicamente dritto sulla **prostata** gonfia mentre l\'altra mano munge il cazzo duro dalla base al glande finché non spruzza sborra calda sul ventre nudo.';
        ms.log.push('**Chiusura — Orgasmo Clinico Forzato:** Senza sciogliere una sola cinghia, ' + climaxDetail + ' Quando gli ultimi tremiti si placano sul lettino d\'acciaio, ' + (ms.isPg ? 'crolli' : subName + ' crolla') + ' senza fiato e completamente docile. Le cinghie vengono infine allentate e il referto viene sigillato.');
        ms.effects.libido = -100; ms.effects.ob += 8; ms.effects.dom += (ms.mode === 'sub' ? -8 : 6);
        if (ms.mode === 'sub' && ms.location === 'ambulatorio') { ms.effects.hp += 40; ms.effects.oro += 25; }
      } else if (k === 'nega') {
        ms.log.push('**Chiusura — Orgasmo Negato & Controllo:** Proprio a un millimetro dal precipizio, ' + ms.actor + ' ritira le mani con freddezza assoluta, lasciando il corpo teso e tremante sul bordo del culmine senza concedere sollievo prima di sciogliere le cinghie.');
        ms.effects.ob += 15; ms.effects.libido += 20; ms.effects.dom += (ms.mode === 'sub' ? -10 : 8);
        if (ms.mode === 'sub' && ms.location === 'ambulatorio') { ms.effects.hp += 40; ms.effects.oro += 35; }
      } else {
        const eqId = ms.itemToEquip || 'plug_piccolo';
        const eqItem = CAT_MAP[eqId];
        if (eqItem && SLOTS_DEF.some(sl => sl.key === eqItem.slot)) {
          if (eq[eqItem.slot] === eqItem.id) {
            ms.log.push('**Chiusura — Dispositivo Confermato:** ' + ms.actor + ' verifica che **' + eqItem.nome + '** già indossato sia ancora ben fermo e sigilla il referto senza rimuoverlo.');
          } else {
            let swapTxt = '';
            if (eq[eqItem.slot]) {
              const oldNm = CAT_MAP[eq[eqItem.slot]] ? CAT_MAP[eq[eqItem.slot]].nome : 'il vecchio oggetto';
              addBag(eq[eqItem.slot], 1);
              swapTxt = 'Dopo aver sfilato **' + oldNm + '** (riposto in Borsa), ';
            }
            eq[eqItem.slot] = eqItem.id;
            ms.log.push('**Chiusura — Dispositivo Permanente:** ' + swapTxt + ms.actor + ' lascia **' + eqItem.nome + '** fissato al suo posto prima di sciogliere le staffe, così che ogni passo fuori dalla stanza ricordi chi detiene il controllo.');
          }
        }
        ms.effects.ob += 12; ms.effects.dom += (ms.mode === 'sub' ? -6 : 6);
        if (ms.mode === 'sub' && ms.location === 'ambulatorio') { ms.effects.hp += 35; ms.effects.oro += 30; }
      }
      ms.step = 5; renderMedicalStep();
    });

    if ($('med-finish')) $('med-finish').onclick = () => {
      const e = ms.effects;
      if (ms.isPg) {
        if (e.hp) state.stats.hp = clamp(state.stats.hp + e.hp, 1, state.stats.hp_max);
        if (e.oro) state.stats.oro += e.oro;
        if (e.libido < 0) state.stats.libido = 0; else state.stats.libido = clamp(state.stats.libido + e.libido, 0, state.stats.libido_max);
        if (e.igiene) state.survival.igiene = e.igiene;
      } else {
        s.obbedienza = clamp((s.obbedienza || 0) + e.ob, 0, 100);
        s.stress = clamp((s.stress || 0) + Math.round(e.stress * 0.7), 0, 100);
        state.stats.libido = 0;
      }
      state.stats.dom_sub = clamp(state.stats.dom_sub + e.dom, -50, 50);
      unlockColl('galleria', 'gal_ambulatorio');
      addLog('Completata visita Medical Play (' + (ms.isPg ? 'Paziente' : s.nome.split(',')[0]) + ').');
      closeModal();
      const badges = ['Galleria Sbloccata!'];
      if (!ms.isPg) badges.push(s.nome.split(',')[0] + ' +' + e.ob + '% Obbedienza');
      if (e.hp) badges.push('+' + e.hp + ' HP');
      if (e.oro) badges.push('+' + e.oro + ' Oro (Compenso Paziente)');
      setEvent('Referto Clinico Completato', 'La sessione clinica si è conclusa. Tutti gli effetti sono stati registrati su scheda ed equipaggiamento.', badges);
      medSession = null;
      advanceMinutes(60);
      spendEnergy(10, false);
      setMusic('hub');
      autoSave(); renderHub();
    };
  }

  // SHOP MODAL (CATEGORIZED + OWNED CHECKMARK EVERYWHERE + SLOT COMPARISON)
  let currentShopCat = 'Tutti';
  let currentShopQuery = '';
  let currentShopGender = 'auto';
  function openShopModal(shopId, title, catFilter, queryStr) {
    if (typeof catFilter === 'string') currentShopCat = catFilter;
    if (typeof queryStr === 'string') currentShopQuery = queryStr;
    const allItems = CATALOG.filter(it => it.shop === shopId);
    const shopClothSets = SET_DEFS.filter(sd => sd.shop === shopId);
    const shopToySets = TOY_SET_DEFS.filter(td => td.shop === shopId);
    const hasAnySets = shopClothSets.length + shopToySets.length > 0;

    const rawCats = Array.from(new Set(allItems.map(i => i.shop_cat || 'Altro')));
    const cats = (hasAnySets ? ['✦ Set Completi', 'Tutti'] : ['Tutti']).concat(rawCats);
    if (!cats.includes(currentShopCat)) currentShopCat = hasAnySets ? '✦ Set Completi' : 'Tutti';
    const q = (currentShopQuery || '').trim().toLowerCase();
    const discPct = Math.round((1 - shopDiscountMult()) * 100);

    const dmgCountShop = getDamagedList().length;
    const gBarHtml = (shopId === 'bottega' || shopId === 'clandestino' || shopId === 'ambulatorio')
      ? '<div class="gender-filter-bar">' +
          [['auto', '✦ Il mio genere'], ['uomo', '♂ Uomo'], ['donna', '♀ Donna'], ['unisex', '⚧ Unisex'], ['all', 'Tutti i generi']].map(([gk, gl]) =>
            '<button type="button" class="chip' + (currentShopGender === gk ? ' active' : '') + '" data-sgender="' + gk + '">' + gl + '</button>'
          ).join('') +
          (shopId === 'bottega' ? '<button type="button" class="btn-sm' + (dmgCountShop > 0 ? ' pink' : '') + '" id="shop-open-tailor">🧵 Sarto (' + dmgCountShop + ' strappati)</button>' : '') +
        '</div>'
      : '';

    const tabsHtml = '<div class="m-tabs">' + cats.map(c =>
      '<button type="button" class="m-tab' + (currentShopCat === c ? ' active' : '') + '" data-scat="' + esc(c) + '">' + esc(c) + '</button>'
    ).join('') + '</div>';

    const searchRow = '<div class="shop-search-row"><input type="text" id="shop-search-in" class="shop-search-in" placeholder="Cerca tra ' + allItems.length + ' articoli o set (es. leather, femboy, hucow, militare)..." value="' + esc(currentShopQuery) + '"></div>';
    const wUsedS = wardrobeUsedCount(), wCapS = wardrobeCapacityInfo().total;
    const topCard = '<div class="m-card"><div class="m-row"><strong>Oro: ' + state.stats.oro + (discPct > 0 ? ' (-' + discPct + '% Timore)' : '') + '</strong><span class="pill-gold">👗 Scorta: ' + wUsedS + '/' + wCapS + ' · 🎒 ' + bagUsedSlots() + '/' + bagCapacityInfo().total + ' sl</span></div>' + (wUsedS === 0 ? '<div class="wardrobe-warn">⚠ 0 Vestiti di scorta in Borsa!</div>' : '') + gBarHtml + searchRow + '</div>';

    let bodyHtml = '';
    if (currentShopCat === '✦ Set Completi') {
      const renderSetCard = (sd, isToy) => {
        if (!isToy && !itemMatchesGenderFilter({ gender_tag: sd.gender_tag || 'unisex', femboy: sd.femboy }, currentShopGender)) return '';
        if (q && !(sd.nome + ' ' + sd.bonusTxt + ' ' + sd.pieces.map(id => CAT_MAP[id] ? CAT_MAP[id].nome : '').join(' ')).toLowerCase().includes(q)) return '';
        const ownedIds = sd.pieces.filter(pid => countOwnedEverywhere(pid) > 0);
        const missingIds = sd.pieces.filter(pid => countOwnedEverywhere(pid) === 0);
        const missingCost = missingIds.reduce((acc, pid) => acc + (CAT_MAP[pid] ? effectivePrice(CAT_MAP[pid].prezzo) : 0), 0);
        const fullOwned = missingIds.length === 0;
        const piecesHtml = sd.pieces.map(pid => {
          const it = CAT_MAP[pid];
          if (!it) return '';
          const own = countOwnedEverywhere(pid) > 0;
          const pr = effectivePrice(it.prezzo);
          return own
            ? '<span class="set-piece-chip is-owned">✓ ' + esc(it.nome) + ' (' + esc(it.slot) + ')</span>'
            : '<button type="button" class="set-piece-chip can-buy" data-buy="' + pid + '"' + (state.stats.oro < pr ? ' disabled' : '') + '>+ ' + esc(it.nome) + ' · ' + pr + ' Oro</button>';
        }).join('');
        return '<div class="shop-set-card' + (isToy ? ' is-toy-set' : '') + (fullOwned ? ' is-owned-all' : '') + '">' +
          '<div class="m-row"><strong>' + (isToy ? '🔥 ' : '✦ ') + esc(sd.nome) + ' ' + (!isToy ? genderTagPill(sd.gender_tag || 'unisex') : '') + '</strong><span class="' + (isToy ? 'toy-set-pill' : 'pill-gold') + '">' + ownedIds.length + '/' + sd.pieces.length + ' pezzi (min ' + sd.minFull + ')</span></div>' +
          '<div class="buff-txt">Bonus Set: ' + esc(sd.bonusTxt) + '</div>' +
          '<div class="chip-row">' + piecesHtml + '</div>' +
          (fullOwned
            ? '<span class="owned-pill" style="align-self:flex-start">✓ Set Completo Posseduto! Indossalo da PG → Set Completi</span>'
            : '<div><button type="button" class="' + (isToy ? 'btn-sm pink' : 'btn-crimson') + '" data-buy-set="' + sd.id + '" data-buy-set-toy="' + (isToy ? '1' : '0') + '"' + (state.stats.oro < missingCost ? ' disabled' : '') + '>Compra ' + missingIds.length + ' pezzi mancanti (' + missingCost + ' Oro)</button></div>') +
        '</div>';
      };

      const clothHtml = shopClothSets.map(sd => renderSetCard(sd, false)).filter(Boolean).join('');
      const toyHtml = shopToySets.map(td => renderSetCard(td, true)).filter(Boolean).join('');
      bodyHtml =
        (clothHtml ? '<div class="m-card"><strong>👗 Set Vestiario Completi in questo negozio (' + shopClothSets.length + ')</strong><div class="muted" style="font-size:11.5px">Tocca un singolo pezzo o compra tutti i pezzi mancanti in un colpo solo!</div></div>' + clothHtml : '') +
        (toyHtml ? '<div class="m-card"><strong>🔥 Set Giocattoli Completi — Cumulabili coi Vestiti! (' + shopToySets.length + ')</strong><div class="muted" style="font-size:11.5px">I Set Giocattoli si sommano al tuo Set Vestiario per raddoppiare i bonus!</div></div>' + toyHtml : '');
      if (!bodyHtml) bodyHtml = '<div class="m-card">Nessun set corrisponde alla ricerca.</div>';
    } else {
      const items = allItems.filter(it =>
        (currentShopCat === 'Tutti' || (it.shop_cat || 'Altro') === currentShopCat) &&
        (it.slot === 'arma' || it.slot === 'consumabile' || it.slot === 'attrezzo' || itemMatchesGenderFilter(it, currentShopGender)) &&
        (!q || (it.nome + ' ' + it.desc).toLowerCase().includes(q))
      );
      bodyHtml = items.map(it => {
        const ownedAll = countOwnedEverywhere(it.id);
        const curWornId = (state.equip && it.slot && state.equip[it.slot]) ? state.equip[it.slot] : null;
        const curWorn = curWornId ? CAT_MAP[curWornId] : null;
        const cmpHtml = (it.slot && SLOTS_DEF.some(s => s.key === it.slot))
          ? '<div class="cmp-line">Slot <b>' + esc(it.slot) + '</b> — Indosso ora: ' + (curWorn ? esc(curWorn.nome) + ' (' + esc(curWorn.buff_txt) + ')' : 'Vuoto') + '</div>'
          : '';
        return '<div class="m-card">' +
          '<div class="m-row"><strong>' + esc(it.nome) + (it.tab === 'vestiario' || it.tab === 'accessori' ? ' ' + genderTagPill(it.gender_tag || 'unisex') : '') + '</strong><div class="chip-row">' +
            (ownedAll > 0 ? '<span class="owned-pill">✓ Posseduto (×' + ownedAll + ')</span>' : '') +
            '<span class="pill-gold">' + effectivePrice(it.prezzo) + ' Oro</span>' +
          '</div></div>' +
          cmpHtml +
          '<div class="buff-txt">Buff: ' + esc(it.buff_txt) + '</div><div class="debuff-txt">Debuff: ' + esc(it.debuff_txt) + '</div>' +
          '<div class="muted" style="font-size:11.5px">' + esc(it.desc) + '</div>' +
          '<div><button type="button" class="btn-sm" data-buy="' + it.id + '"' + (state.stats.oro < effectivePrice(it.prezzo) ? ' disabled' : '') + '>' + (ownedAll > 0 ? 'Compra un altro (' + effectivePrice(it.prezzo) + ' Oro)' : 'Compra (' + effectivePrice(it.prezzo) + ' Oro)') + '</button></div>' +
        '</div>';
      }).join('');
    }

    openModal(title, topCard + tabsHtml + bodyHtml);
    if ($('shop-search-in')) $('shop-search-in').onchange = (e) => openShopModal(shopId, title, currentShopCat, e.target.value);
    if ($('shop-open-tailor')) $('shop-open-tailor').onclick = () => openTailorModal(false);
    $('modal-body').querySelectorAll('[data-sgender]').forEach(b => b.onclick = () => {
      currentShopGender = b.dataset.sgender;
      openShopModal(shopId, title, currentShopCat, currentShopQuery);
    });
    $('modal-body').querySelectorAll('[data-scat]').forEach(b => b.onclick = () => openShopModal(shopId, title, b.dataset.scat, currentShopQuery));
    $('modal-body').querySelectorAll('[data-buy-set]').forEach(b => b.onclick = () => {
      const isToy = b.dataset.buySetToy === '1';
      const sd = (isToy ? TOY_SET_DEFS : SET_DEFS).find(x => x.id === b.dataset.buySet);
      if (!sd) return;
      const missingIds = sd.pieces.filter(pid => countOwnedEverywhere(pid) === 0 && CAT_MAP[pid]);
      if (!missingIds.length) return;
      const cost = missingIds.reduce((acc, pid) => acc + effectivePrice(CAT_MAP[pid].prezzo), 0);
      if (state.stats.oro < cost) { toast('Oro insufficiente! Servono ' + cost + ' Oro.'); return; }
      // Check wardrobe & gear bag space; overflow goes safely to Baule del Covo so player is never blocked buying a Set!
      let boughtN = 0, sentBaule = 0;
      state.stats.oro -= cost;
      for (const pid of missingIds) {
        const it = CAT_MAP[pid];
        if (isWardrobeItem(pid)) {
          if (wardrobeUsedCount() < wardrobeCapacityInfo().total) addBag(pid, 1);
          else {
            const ex = state.baule.find(x => x.id === pid);
            if (ex) ex.qty += 1; else state.baule.push({ id: pid, qty: 1 });
            sentBaule++;
          }
        } else {
          const w = itemWeight(pid);
          if (bagUsedSlots() + w <= bagCapacityInfo().total) addBag(pid, 1);
          else {
            const ex = state.baule.find(x => x.id === pid);
            if (ex) ex.qty += 1; else state.baule.push({ id: pid, qty: 1 });
            sentBaule++;
          }
        }
        boughtN++;
      }
      sfx('win');
      toast('✦ Acquistato ' + sd.nome + ' (' + boughtN + ' pezzi' + (sentBaule ? ', ' + sentBaule + ' nel Baule Covo' : '') + ')!');
      autoSave(); renderHud(); openShopModal(shopId, title, currentShopCat, currentShopQuery);
    });
    $('modal-body').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
      const it = CAT_MAP[b.dataset.buy];
      const price = effectivePrice(it.prezzo);
      if (!it || state.stats.oro < price) return;
      if (it.tent_tier) {
        if ((state.tentTier || 0) >= it.tent_tier) { toast('Possiedi già una Tenda di questo livello o superiore!'); return; }
      } else if (isWardrobeItem(it.id)) {
        if (wardrobeUsedCount() >= wardrobeCapacityInfo().total) {
          toast('Scomparto Vestiti pieno (' + wardrobeUsedCount() + '/' + wardrobeCapacityInfo().total + ')! Deposita vestiti nel Baule del Covo o compra uno Zaino!');
          return;
        }
      } else {
        const w = itemWeight(it.id);
        if (w > 0 && bagUsedSlots() + w > bagCapacityInfo().total) {
          toast('Borsa attrezzi piena (' + bagUsedSlots() + '/' + bagCapacityInfo().total + ')! Deposita nel Baule o usa un Pony in scorta!');
          return;
        }
      }
      state.stats.oro -= price;
      addBag(it.id, 1);
      sfx('equip');
      toast('Acquistato: ' + it.nome);
      autoSave(); renderHud(); openShopModal(shopId, title, currentShopCat, currentShopQuery);
    });
  }

  // BORSA MODAL (SEPARATE GEAR BAG + DEDICATED 10-20 SPARE CLOTHES WARDROBE COMPARTMENT!)
  let bagModalTab = 'oggetti';
  function openBagModal(tab) {
    ensureV1State();
    if (tab) bagModalTab = tab;
    if (areHandsBound()) {
      openModal('⛓ Borsa Bloccata', '<div class="seal-banner"><strong>Hai le mani bloccate (' + esc(CAT_MAP[state.equip.polsi].nome) + ')!</strong><br>Non puoi aprire la Borsa né usare oggetti finché non ti fai liberare da **Modifica PG → 🔒 Chiedi Aiuto**!</div>');
      return;
    }
    const cap = bagCapacityInfo();
    const used = bagUsedSlots();
    const pct = clamp((used / Math.max(1, cap.total)) * 100, 0, 100);
    const wCap = wardrobeCapacityInfo();
    const wUsed = wardrobeUsedCount();
    const wPct = clamp((wUsed / Math.max(1, wCap.total)) * 100, 0, 100);

    const tabsHtml = '<div class="m-tabs">' +
      '<button type="button" class="m-tab' + (bagModalTab === 'oggetti' ? ' active' : '') + '" data-btab="oggetti">🎒 Oggetti &amp; Attrezzi (' + used + '/' + cap.total + ' sl)</button>' +
      '<button type="button" class="m-tab' + (bagModalTab === 'vestiti' ? ' active' : '') + '" data-btab="vestiti">👗 Vestiti di Scorta (' + wUsed + '/' + wCap.total + ')</button>' +
    '</div>';

    const header = bagModalTab === 'oggetti'
      ? '<div class="m-card cap-bar-wrap">' +
          '<div class="m-row"><strong>Scomparto Oggetti: ' + used + ' / ' + cap.total + ' slot</strong>' +
          (state.hub === 'covo_sotterraneo' ? '<button type="button" class="btn-sm" id="bag-open-baule">📦 Baule Covo (' + state.baule.reduce((a, x) => a + x.qty, 0) + ')</button>' : '<span class="pill-gold">Soma Pony: +' + cap.ponyBonus + '</span>') +
          '</div>' +
          '<div class="cap-bar-track"><div class="cap-bar-fill' + (pct >= 90 ? ' full' : '') + '" style="width:' + pct + '%"></div></div>' +
          '<div class="muted" style="font-size:11px">' + esc(cap.source) + (cap.ponyBonus ? ' + Soma Pony Attiva (+' + cap.ponyBonus + ' sl)' : ' · Porta un Pony in scorta con Finimenti + Bisacce per +16/+30 slot') + (state.tentTier ? ' · ⛺ Tenda Tier ' + state.tentTier + ' (Permanente)' : '') + '</div>' +
        '</div>'
      : '<div class="m-card cap-bar-wrap">' +
          '<div class="m-row"><strong>👗 Scomparto Vestiti di Scorta: ' + wUsed + ' / ' + wCap.total + ' capi</strong>' +
          (state.hub === 'covo_sotterraneo' ? '<button type="button" class="btn-sm" id="bag-open-baule">📦 Baule Covo</button>' : '<button type="button" class="btn-sm ok" id="bag-go-eq">✦ Indossa da PG</button>') +
          '</div>' +
          '<div class="cap-bar-track"><div class="cap-bar-fill' + (wPct >= 90 ? ' full' : '') + '" style="width:' + wPct + '%"></div></div>' +
          '<div class="muted" style="font-size:11px">Scomparto dedicato solo al vestiario (' + esc(wCap.source) + ' — non occupa spazio agli attrezzi!).</div>' +
          (wUsed === 0 ? '<div class="wardrobe-warn">⚠ ATTENZIONE: 0 vestiti di scorta! Se un nemico ti strappa gli abiti in lotta resti nudo!</div>' : '') +
        '</div>';

    const list = bagModalTab === 'vestiti' ? (state.wardrobe || []) : state.bag;
    const itemsHtml = list.length ? list.map(b => {
      const it = CAT_MAP[b.id];
      if (!it) return '';
      const dmgN = (bagModalTab === 'vestiti' && state.damagedWardrobe && state.damagedWardrobe[b.id]) || 0;
      return '<div class="m-card"><div class="m-row"><strong>' + esc(it.nome) + ' ×' + b.qty + (dmgN > 0 ? ' <span class="dmg-pill">⚠ ' + dmgN + ' Strappat' + (dmgN > 1 ? 'i' : 'o') + '</span>' : '') + '</strong><span class="pill-muted" style="display:inline-flex">' + esc(it.slot) + (bagModalTab === 'vestiti' ? ' · 1 capo' : ' · ' + itemWeight(it.id) + ' sl') + '</span></div>' +
        '<div class="buff-txt">' + esc(it.buff_txt) + '</div><div class="muted" style="font-size:11.5px">' + esc(it.desc) + '</div>' +
        (it.slot === 'consumabile' ? '<div><button type="button" class="btn-sm ok" data-use-b="' + it.id + '">Usa ora</button></div>' : '') +
        (it.slot === 'arma' ? '<div><button type="button" class="btn-sm ok" data-wear-now="' + it.id + '">⚔ Impugna Arma</button></div>' : '') +
        (bagModalTab === 'vestiti' ? '<div><button type="button" class="btn-sm ok" data-wear-now="' + it.id + '">Indossa ora</button></div>' : '') +
      '</div>';
    }).join('') : '<div class="m-card">' + (bagModalTab === 'vestiti' ? 'Nessun vestito di scorta. Comprane di ricambio alla Bottega!' : 'La tua Borsa attrezzi è vuota.') + '</div>';

    openModal('🎒 Borsa & Vestiti di Scorta', tabsHtml + header + itemsHtml);
    $('modal-body').querySelectorAll('[data-btab]').forEach(b => b.onclick = () => openBagModal(b.dataset.btab));
    if ($('bag-open-baule')) $('bag-open-baule').onclick = () => openBauleModal();
    if ($('bag-go-eq')) $('bag-go-eq').onclick = () => { equipTab = 'vestiario'; openEquipModal('pg', null); };
    $('modal-body').querySelectorAll('[data-wear-now]').forEach(b => b.onclick = () => {
      const id = b.dataset.wearNow;
      const it = CAT_MAP[id];
      if (!it) return;
      if (['torace', 'gambe', 'intimo'].includes(it.slot) && isClothesLockedBySera()) {
        toast('✦ Sigillo di Nudità di Sera attivo: ' + state.sera.clothesLock.desc); return;
      }
      if (!removeBag(id, 1)) return;
      ensureDamageState();
      if (state.equip[it.slot]) {
        const oldId = state.equip[it.slot];
        addBag(oldId, 1);
        if (state.damagedEquip[it.slot]) {
          delete state.damagedEquip[it.slot];
          state.damagedWardrobe[oldId] = (state.damagedWardrobe[oldId] || 0) + 1;
        }
      }
      state.equip[it.slot] = id;
      if (state.damagedWardrobe[id] > 0 && wardrobeQty(id) < state.damagedWardrobe[id]) {
        state.damagedWardrobe[id] -= 1;
        if (state.damagedWardrobe[id] <= 0) delete state.damagedWardrobe[id];
        state.damagedEquip[it.slot] = true;
      }
      sfx('equip'); toast((it.slot === 'arma' ? 'Impugnata: ' : 'Indossato: ') + it.nome);
      autoSave(); renderHud(); openBagModal(it.slot === 'arma' ? 'oggetti' : 'vestiti');
    });
    $('modal-body').querySelectorAll('[data-use-b]').forEach(b => b.onclick = () => {
      const id = b.dataset.useB;
      if (id === 'pozione_cura' && removeBag(id, 1)) { state.stats.hp = clamp(state.stats.hp + 60, 1, state.stats.hp_max); toast('+60 HP!'); }
      else if (id === 'razioni_viaggio' && removeBag(id, 1)) { state.survival.sazieta = 100; state.stats.hp = clamp(state.stats.hp + 20, 1, state.stats.hp_max); state.stats.ene = clamp((state.stats.ene || 0) + 10, 0, 100); toast('Razione mangiata (+20 HP, +10% ENE)!'); }
      else if (id === 'otre_sapone' && removeBag(id, 1)) { state.survival.igiene = 100; toast('Igiene 100%!'); }
      else if (id === 'olio_caldo' && removeBag(id, 1)) { state.stats.libido = clamp(state.stats.libido + 25, 0, state.stats.libido_max); toast('+25 Voglia!'); }
      else if (id === 'lubrificante_alchemico') { toast('Usa l\'Olio Lubrificante durante gli addestramenti nel Covo (vale 6 turni)!'); return; }
      autoSave(); renderHud(); openBagModal('oggetti');
    });
  }

  // COVO MODAL (SINGLE PROGRESSIVE COVO + EXCLUSIVE ROOMS + BDSM FURNITURES!)
  function openCovoModal() {
    ensureV1State();
    const curT = currentCovoTier();
    const curRank = currentPropertyRank();
    const tiersList = (PROPERTIES && PROPERTIES.tiers) || STORY.covi_tiers || [];
    const nextTier = tiersList.find(t => t.rank === curRank + 1) || null;

    const tiersHtml = '<div class="m-card">' +
      '<div class="m-row"><strong>🏰 Sede Attiva: ' + esc(curT.nome) + '</strong><span class="pill-gold">Max ' + curT.cap + ' Sub · +' + (curT.ep_bonus || 0) + ' EP</span></div>' +
      '<div class="muted" style="font-size:11.5px">' + fmtText(curT.desc) + '</div>' +
      (nextTier
        ? '<div class="buff-txt">Prossima proprietà: <b>' + esc(nextTier.nome) + '</b> — si acquista parlando con <b>' + esc(adaptNpcText(nextTier.npc)) + '</b> (' + esc(nextTier.npc_where) + ') con <b>Permuta 100%</b>!</div>'
        : '<div class="owned-pill">★ Possiedi la sede più grande di Kharven (Tenuta d\'Ossidiana #5)!</div>') +
    '</div>';

    const rooms = (PROPERTIES && PROPERTIES.rooms) || [];
    const roomsHtml = '<div class="m-card"><strong>Stanze &amp; Strutture del tuo Covo (Ogni stanza costruita appare come tasto diretto!)</strong>' + rooms.map(r => {
      const own = hasRoomUnlocked(r.id);
      const lockedRank = curRank < r.reqRank;
      return '<div class="set-row"><div><b>' + (r.ico || '✦') + ' ' + esc(r.nome) + '</b><div class="muted" style="font-size:11px">' + esc(r.desc) + '</div></div>' +
        (own ? '<span class="pill-gold">✓ Costruita</span>'
          : (lockedRank ? '<span class="muted" style="font-size:11px">🔒 Serve Sede #' + (r.reqRank + 1) + '</span>'
            : '<button type="button" class="btn-sm" data-room="' + r.id + '"' + (state.stats.oro < r.costo ? ' disabled' : '') + '>Costruisci (' + r.costo + ' Oro)</button>')) +
      '</div>';
    }).join('') + '</div>';

    const furns = (STORY.forniture_bdsm || []);
    const tierOrder = { sotterraneo: 0, magazzino_darsena: 1, casa_pietra: 2, villa_lanterne: 3, tenuta_ossidiana: 4 };
    const furnHtml = '<div class="m-card"><strong>⛓ Forniture BDSM (Tengono ferma la Sub da sole in Addestramento!)</strong>' + furns.map(f => {
      const own = (state.covo.forniture || []).includes(f.id);
      const lockedRank = curRank < (tierOrder[f.tier] || 0);
      return '<div class="set-row"><div><b>' + esc(f.nome) + '</b><div class="muted" style="font-size:11px">' + esc(f.desc) + '</div></div>' +
        (own ? '<span class="owned-pill">✓ Installata</span>'
          : (lockedRank ? '<span class="muted" style="font-size:11px">🔒 Sede sup.</span>'
            : '<button type="button" class="btn-sm ok" data-furn="' + f.id + '"' + (state.stats.oro < f.costo ? ' disabled' : '') + '>Installa (' + f.costo + ' Oro)</button>')) +
      '</div>';
    }).join('') + '</div>';

    accrueCovoDailyIncome();
    const dailyTot = (state.prigioniere || []).reduce((acc, p) => acc + calcSlaveDailyYield(p), 0);
    const bank = state.covo.bankOro || 0;
    const jobsHtml =
      '<div class="covo-income-box">' +
        '<div class="m-row"><strong>💰 Rendita Giornaliera del Covo &amp; Mansioni Schiavi</strong><span class="pill-gold">Stima: +' + dailyTot + ' Oro / giorno</span></div>' +
        '<div class="m-row"><span class="muted" style="font-size:12px">Cassa al sicuro nel Covo: <b style="color:#fde68a">' + bank + ' Oro</b></span>' +
          '<div class="chip-row">' +
            '<button type="button" class="btn-crimson" id="covo-collect-oro"' + (bank <= 0 ? ' disabled' : '') + '>💰 Ritira ' + bank + ' Oro</button>' +
            (hasFreeTailorAtCovo() ? '<button type="button" class="btn-sm ok" id="covo-tailor-free">🧵 Ripara Abiti GRATIS (' + getDamagedList().length + ')</button>' : '') +
          '</div>' +
        '</div>' +
        ((state.prigioniere && state.prigioniere.length)
          ? state.prigioniere.map(p => {
              const curJob = p.mansione || 'covo';
              const y = calcSlaveDailyYield(p);
              const rVal = calcSlaveResaleValue(p);
              return '<div class="set-row"><div><b>' + esc(p.nome.split(',')[0]) + '</b> <span class="pill-muted">Obb. ' + (p.obbedienza || 40) + '% · Valore ' + rVal + ' Oro</span>' +
                '<div class="muted" style="font-size:10.5px">Resa attuale: <b>+' + y + ' Oro/giorno</b>' + (curJob === 'valore' ? ' (+6% Obb. & +28 Oro valore/giorno!)' : '') + '</div></div>' +
                '<select class="job-sel" data-sub-job="' + p.id + '">' +
                  Object.entries(COVO_JOBS).map(([jk, jv]) => '<option value="' + jk + '"' + (curJob === jk ? ' selected' : '') + '>' + esc(jv.nome) + '</option>').join('') +
                '</select>' +
              '</div>';
            }).join('')
          : '<div class="muted" style="font-size:11.5px">Acquista schiavi al Mercato Notturno o cattura avversari per assegnarli a mansioni redditizie!</div>') +
      '</div>';

    openModal('🏰 Gestione Covo · ' + curT.nome, jobsHtml + tiersHtml + roomsHtml + furnHtml);
    if ($('covo-tailor-free')) $('covo-tailor-free').onclick = () => openTailorModal(true);
    if ($('covo-collect-oro')) $('covo-collect-oro').onclick = () => {
      if ((state.covo.bankOro || 0) <= 0) return;
      const got = state.covo.bankOro;
      state.covo.bankOro = 0;
      state.stats.oro += got;
      sfx('win'); toast('💰 Ritirati +' + got + ' Oro dalla cassa del Covo!');
      autoSave(); renderHud(); openCovoModal();
    };
    $('modal-body').querySelectorAll('[data-sub-job]').forEach(sel => sel.onchange = () => {
      const p = (state.prigioniere || []).find(x => x.id === sel.dataset.subJob);
      if (!p) return;
      p.mansione = sel.value;
      toast(p.nome.split(',')[0] + ' → ' + (COVO_JOBS[sel.value] ? COVO_JOBS[sel.value].nome : sel.value));
      autoSave(); openCovoModal();
    });

    $('modal-body').querySelectorAll('[data-room]').forEach(b => b.onclick = () => {
      const r = rooms.find(x => x.id === b.dataset.room);
      if (!r || state.stats.oro < r.costo) return;
      state.stats.oro -= r.costo;
      state.covo.stanze.push(r.id);
      if (r.id === 'stanza_bdsm') state.stats.ep += 2;
      if (r.id === 'cortile_addestramento') state.stats.atk += 2;
      if (r.id === 'camera_sospensioni') state.stats.ep += 3;
      sfx('win'); toast('Costruita: ' + r.nome);
      autoSave(); renderHud(); openCovoModal();
    });
    $('modal-body').querySelectorAll('[data-furn]').forEach(b => b.onclick = () => {
      const f = furns.find(x => x.id === b.dataset.furn);
      if (!f || state.stats.oro < f.costo) return;
      state.stats.oro -= f.costo;
      state.covo.forniture.push(f.id);
      sfx('win'); toast('Fornitura installata: ' + f.nome);
      addLog('Installata nel Covo: ' + f.nome + '.');
      autoSave(); renderHud(); openCovoModal();
    });
  }

  // MAPPA MODAL (REAL EXPEDITIONS + UNLOCKABLE FAST TRAVEL ONLY FOR CLEARED ZONES!)
  function openMapModal() {
    ensureV1State();
    const blockedReason = state.combat ? 'Sei nel mezzo di un combattimento!'
      : state.returnJourney ? 'Stai rientrando a piedi: impossibile usare il viaggio rapido!'
      : state.activeEncounter ? 'Devi prima risolvere l\'incontro in corso!'
      : state.activeNode ? 'Sei nel mezzo di una spedizione narrativa: usa i sentieri della storia!'
      : state.escorting ? 'Hai una prigioniera al guinzaglio: portala a piedi fino in Piazza!'
      : areHandsBound() ? 'Hai le mani bloccate: fatti prima liberare!'
      : isClothesLockedBySera() ? 'Sigillo di Nudità di Sera attivo: devi spostarti a piedi!'
      : null;

    const clearedFlagByHub = {
      magazzino_sale: 'magazzino_ripulito',
      bagni_cenere: 'bagni_ripuliti',
      ponte_chiuse: 'ponte_liberato',
      darsena_mastini: 'capitolo_1_completato'
    };

    const hubs = Object.values(STORY.hubs).filter(h => !(h.id === 'stanza_ottavia' && hasFlag('covo_sbloccato')));
    const header = blockedReason
      ? '<div class="seal-banner"><strong>🔒 Viaggio Rapido Bloccato:</strong> ' + esc(blockedReason) + '</div>'
      : '<div class="m-card"><div class="muted" style="font-size:12px">I teletrasporti funzionano solo per i quartieri base e per le spedizioni già completate/ripulite:</div></div>';

    const html = header + hubs.map(h => {
      const disc = state.discoveredHubs.includes(h.id);
      const cur = state.hub === h.id;
      const reqCleared = clearedFlagByHub[h.id];
      const fastUnlocked = !reqCleared || hasFlag(reqCleared);
      const canGo = disc && !cur && !blockedReason && fastUnlocked;
      return '<div class="m-card"><div class="m-row"><strong>' + esc(disc ? h.nome : '??? (Non scoperta)') + '</strong>' +
        (cur ? '<span class="pill-gold">Sei qui</span>'
          : (canGo ? '<button type="button" class="btn-sm" data-go-hub="' + h.id + '">Viaggio Rapido →</button>'
            : '<span class="muted" style="font-size:11px">' + (!disc ? 'Non scoperta' : !fastUnlocked ? 'Completa prima la spedizione!' : 'Bloccato') + '</span>')) +
      '</div><div class="muted" style="font-size:11.5px">' + esc(disc ? h.zona + ' — ' + h.sottotitolo : 'Avvia la spedizione dalla Piazza per raggiungerla.') + '</div></div>';
    }).join('');
    openModal('🗺 Mappa & Teletrasporti di Kharven', html);
    $('modal-body').querySelectorAll('[data-go-hub]').forEach(b => b.onclick = () => { closeModal(); travelTo(b.dataset.goHub); });
  }

  // COLLEZIONABILI MODAL
  function openCollectiblesModal(tab) {
    const t = tab || 'galleria';
    const c = loadColl();
    const tabs = '<div class="m-tabs">' +
      [['galleria', 'Galleria (' + c.galleria.length + '/' + STORY.collezionabili.galleria.length + ')'],
       ['bestiario', 'Bestiario (' + Object.keys(c.bestiario).length + '/' + Object.keys(STORY.scontri).length + ')'],
       ['trofei', 'Trofei (' + c.trofei.length + '/' + STORY.collezionabili.trofei.length + ')'],
       ['reliquie', 'Reliquie (' + c.reliquie.length + '/' + STORY.collezionabili.reliquie.length + ')']].map(([k, l]) =>
        '<button type="button" class="m-tab' + (t === k ? ' active' : '') + '" data-ctab="' + k + '">' + l + '</button>'
      ).join('') + '</div>';

    let cards = '';
    if (t === 'galleria') {
      cards = STORY.collezionabili.galleria.map(g => {
        const unl = c.galleria.includes(g.id);
        return '<div class="coll-card' + (unl ? ' unl' : '') + '"><div class="coll-img">' +
          (unl ? '<img src="assets/gallery/' + g.file + '" onerror="this.style.display=\'none\';this.parentNode.innerHTML=\'Sbloccata!<br>assets/gallery/' + g.file + '\'">' : '🔒 Bloccata') +
          '</div><div class="coll-info"><b>' + esc(unl ? g.titolo : '???') + '</b><div class="muted">' + esc(unl ? g.desc : 'Sblocca giocando.') + '</div></div></div>';
      }).join('');
    } else if (t === 'bestiario') {
      cards = Object.values(STORY.scontri).map(s => {
        const k = c.bestiario[s.id] || 0;
        return '<div class="coll-card' + (k ? ' unl' : '') + '"><div class="coll-img">' +
          (k ? '<img src="assets/bestiary/' + s.id + '.jpg" onerror="this.style.display=\'none\';this.parentNode.innerHTML=\'Sconfitto ×' + k + '\'">' : '🔒 Non incontrato') +
          '</div><div class="coll-info"><b>' + esc(k ? s.nome : '???') + '</b></div></div>';
      }).join('');
    } else if (t === 'trofei') {
      cards = STORY.collezionabili.trofei.map(tr => {
        const unl = c.trofei.includes(tr.id);
        return '<div class="coll-card' + (unl ? ' unl' : '') + '"><div class="coll-img">' + (unl ? '🏆 Sbloccato' : '🔒 Bloccato') + '</div><div class="coll-info"><b>' + esc(unl ? tr.titolo : '???') + '</b><div class="muted">' + esc(tr.desc) + '</div></div></div>';
      }).join('');
    } else {
      cards = STORY.collezionabili.reliquie.map(r => {
        const unl = c.reliquie.includes(r.id);
        return '<div class="coll-card' + (unl ? ' unl' : '') + '"><div class="coll-img">' + (unl ? '✦ Trovata' : '🔒 Nascosta') + '</div><div class="coll-info"><b>' + esc(unl ? r.titolo : '???') + '</b><div class="muted">' + esc(unl ? r.desc : 'Esplora Kharven.') + '</div></div></div>';
      }).join('');
    }
    openModal('Collezionabili & Galleria', tabs + '<div class="coll-grid">' + cards + '</div>');
    $('modal-body').querySelectorAll('[data-ctab]').forEach(b => b.onclick = () => openCollectiblesModal(b.dataset.ctab));
  }


  // ---------------- CLASS DETAIL PREVIEW (4 VOLONTA') ----------------
  function renderClassDetails() {
    const box = $('cls-detail-box');
    if (!box) return;
    const c = getClassDisplayInfo(formCls, formGenere, $('in-allow-femboy') ? $('in-allow-femboy').checked : true);
    box.innerHTML =
      '<strong>' + esc(c.nome) + '</strong>' +
      '<div>' + esc(c.desc) + '</div>' +
      '<div class="cls-stat-pills">' +
        '<span>HP ' + c.hp + '</span><span>MP ' + c.mp + '</span><span>ATK ' + c.atk + '</span><span>DEF ' + c.def + '</span>' +
        '<span>MAG ' + c.mag + '</span><span>RES ' + c.res + '</span><span>SPD ' + c.spd + '</span><span style="color:#f472b6">EP ' + c.ep + '</span>' +
      '</div>';
  }

  // ---------------- CONTEXTUAL ? GUIDE ----------------
  function openGuideModal() {
    const tips = [];
    if (!hasFlag('baule_st3_aperto')) tips.push('1. Apri il **Baule dei Vestiti** nella Stanza 3 e indossa gli abiti da **Modifica PG** (+DEF e +SPD gratis!).');
    if (!state.sera.sveglia) tips.push('2. Tocca il **Marchio Spezzato** nella Stanza 3 per risvegliare **Sera (Demone del Marchio)**: ti dà +EP passivo e 3 abilità attive in lotta!');
    if (!hasFlag('rissa_taverna_vinta')) tips.push('3. Scendi in Taverna da Ottavia, fai un **Turno in Sala** (+20 Oro, +15 XP) e poi affronta i **Due Strozzini** (scontro introduttivo Lv.1).');
    if (state.stats.lv < 2) tips.push('4. Se gli scontri ti sembrano duri, vai in **Piazza dei Canali → Bacheca delle Taglie** e avvia la **Taglia Lv.1 (Covile dei Ratti)** per salire a Lv.2 e comprare una **Corazza Leggera** o **Fiale di Sangue Dolce** alla Bottega.');
    if (!hasFlag('magazzino_ripulito')) tips.push('5. Quando sei al Lv.2 (o con pozioni), ripulisci il **Magazzino del Sale (Rossa)** per saldare il debito con Ottavia e sbloccare il **Covo Sotterraneo**!');
    else if (!hasFlag('capitolo_1_completato')) tips.push('6. Il Covo è tuo! Esplora **Bagni di Cenere** e **Ponte delle Chiuse**, consacra una **Sottomessa** (80% Obbedienza) per avere il suo supporto in lotta, poi sfida **Marrok sulla Darsena dei Mastini**!');
    else tips.push('★ Hai completato il Capitolo 1 e conquistato il **Primo Sigillo d\'Ossidiana**! Ora puoi potenziare i Covi, comprare tutto il catalogo, esplorare il Mercato Notturno degli Schiavi e completare i Collezionabili.');

    openModal('? Guida & Indizi Tattici',
      '<div class="m-card"><strong>Cosa fare adesso (Lv.' + state.stats.lv + ' · ' + formatClock() + ')</strong><div class="scene-desc" style="font-size:15px">' + tips.map(t => '• ' + fmtText(t)).join('<br><br>') + '</div></div>' +
      '<div class="m-card"><strong>Trucchi Rapidi di Sopravvivenza</strong><div class="muted" style="font-size:12px">• In lotta usa **Strappa &amp; Slaccia Abiti** prima delle mosse erotiche (+145% danni Voglia su nemici Esposti).<br>• Clicca su **LIB** in alto per il minigioco di Masturbazione.<br>• Clicca sulla **barra di Sera** per vedere il suo Mood e avviare i suoi minigiochi.</div></div>');
  }

  // ---------------- CLICKABLE TOPBAR STATS ----------------
  function openStatModal(key) {
    const s = state.stats;
    const eqM = calcEquipMods(state.equip);
    const info = {
      hp: { t: 'HP — Salute (' + s.hp + '/' + s.hp_max + ')', d: 'La tua resistenza fisica. Se arriva a 0 perdi lo scontro e i nemici possono lasciarti vincoli addosso. Riposa gratis nella Stanza 3, nel Covo o in Tenda.' },
      mp: { t: 'MP — Mana (' + s.mp + '/' + s.mp_max + ')', d: 'Energia del Marchio Spezzato usata per incantesimi, prese BDSM e mosse speciali. Recuperi +12 MP usando Guardia in combattimento.' },
      lib: { t: 'LIB — Voglia (' + s.libido + '/' + s.libido_max + ')', d: 'Stato attuale: **' + vogliaTier(s.libido, s.libido_max).label + '**.\n• 40–74% Acceso: +25% EP, -15% DEF.\n• 75–99% Sul Filo: +45% EP, -30% DEF, rischio esitazione.\n• 100% Al Culmine: se non sei in Guardia perdi contro le mosse erotiche nemiche!' },
      ep: { t: 'EP — Erotic Power (' + effStat('ep') + ')', d: 'Base ' + s.ep + ' + Equipaggiamento ' + eqM.ep + (state.sera.sveglia ? ' + Sera' : '') + ' + Covo ' + (currentCovoTier().ep_bonus || 0) + '. Potenzia tutte le mosse Erotiche e BDSM.' },
      ds: { t: 'D/S — Bilancia Dom / Sub (' + (s.dom_sub > 0 ? '+' : '') + s.dom_sub + ')', d: 'Valori positivi (+) indicano Dominanza; valori negativi (-) indicano Sottomissione. Influenza i dialoghi, le reazioni di Sera e i minigiochi.' },
      ene: { t: 'ENE — Sonno & Fatica (' + (s.ene || 0) + '%)', d: 'Stato attuale: **' + energyTier(s.ene).label + '**.\n• 60–100% Fresco: piena efficacia in lotta, lavoro e addestramento.\n• 30–59% Stanco: -15% ATK/SPD e test di fuga.\n• 10–29% Esausto: -30% ATK/SPD — **bloccati nuovi addestramenti e turni da Ottavia** finché non dormi.\n• 0% Collasso: rischi di svenire nei vicoli e venire derubato o spogliato!\n\nRecuperi dormendo nel **Covo**, nella **Tenda da Viaggio** o con 1 **Caffè Nero** al giorno da Ottavia.' },
      oro: { t: 'ORO — Monete di Kharven (' + s.oro + ')', d: 'Valuta dei Bassifondi. Guadagnala lavorando in Taverna, con la Bacheca delle Taglie, le Sottomesse nel Covo o il Mercato Notturno degli Schiavi.' }
    }[key];
    if (!info) return;

    let extra = '';
    if (key === 'ds') {
      const curSt = currentStance();
      const areas = (SUB_MOVES && SUB_MOVES.areas) ? SUB_MOVES.areas : {};
      const totUnlocked = (state.subMovesUnlocked || []).length;
      const totMoves = (SUB_MOVES && SUB_MOVES.moves) ? SUB_MOVES.moves.length : 50;
      const barsHtml = Object.entries(areas).map(([ak, av]) => {
        const xp = (state.pgSubTrain && state.pgSubTrain[ak]) || 0;
        const lv = clamp(Math.floor(xp / 100), 0, 10);
        const pct = lv >= 10 ? 100 : (xp % 100);
        return '<div class="sub-train-box">' +
          '<div class="m-row"><strong>' + av.ico + ' ' + esc(av.nome) + '</strong><span class="pill-gold">Lv.' + lv + '/10</span></div>' +
          '<div class="s-bar"><i class="b-lib" style="width:' + pct + '%"></i></div>' +
          '<div class="muted" style="font-size:10.5px">' + esc(av.desc) + '</div>' +
        '</div>';
      }).join('');
      extra =
        '<div class="m-card">' +
          '<div class="m-row"><strong>Stance Attuale (Dinamica su D/S)</strong><span class="stance-pill is-' + curSt + '">' + stanceLabel(curSt) + '</span></div>' +
          '<div class="muted" style="font-size:12px">' +
            '• <b>D/S ≥ +10 (DOM):</b> curva classica — Lucido difende, 100% Libido = rischio sconfitta.<br>' +
            '• <b>-9..+9 (SWITCH):</b> stile bilanciato libero di oscillare.<br>' +
            '• <b>D/S ≤ -10 (SUB):</b> <b>Curva Inversa!</b> Freddo (0–25%) sei fragile (+30% danni), in <b>Subspace (66–99%)</b> hai +55% EP, -30% danni e rigeneri HP/MP; al <b>100% non perdi mai</b> ma gestisci Edging/Controllo Orgasmo!' +
          '</div>' +
        '</div>' +
        '<div class="m-card">' +
          '<div class="m-row"><strong>👑 6 Barre Maestria DOM del Protagonista</strong><span class="pill-gold">Mosse Dom: ' + (state.domMovesUnlocked || []).length + ' / ' + ((DOM_MOVES && DOM_MOVES.moves) ? DOM_MOVES.moves.length : 48) + '</span></div>' +
          '<div class="sub-train-grid">' + Object.entries((DOM_MOVES && DOM_MOVES.areas) ? DOM_MOVES.areas : {}).map(([ak, av]) => {
            const xp = (state.pgDomTrain && state.pgDomTrain[ak]) || 0;
            const lv = clamp(Math.floor(xp / 100), 0, 10);
            const pct = lv >= 10 ? 100 : (xp % 100);
            return '<div class="sub-train-box">' +
              '<div class="m-row"><strong>' + av.ico + ' ' + esc(av.nome) + '</strong><span class="pill-gold">Lv.' + lv + '/10</span></div>' +
              '<div class="s-bar"><i class="b-hp dom-bar-fill" style="width:' + pct + '%"></i></div>' +
              '<div class="muted" style="font-size:10.5px">' + esc(av.desc) + '</div>' +
            '</div>';
          }).join('') + '</div>' +
        '</div>' +
        '<div class="m-card">' +
          '<div class="m-row"><strong>🔥 6 Barre Allenamento SUB del Protagonista</strong><span class="pill-gold">Mosse Sub: ' + totUnlocked + ' / ' + totMoves + '</span></div>' +
          '<div class="sub-train-grid">' + barsHtml + '</div>' +
        '</div>';
    }
    if (key === 'lib') {
      const blockedCast = !!state.equip.castita;
      extra = '<div class="m-card"><strong>Sfoga la Voglia</strong>' +
        (blockedCast
          ? '<div class="debuff-txt">Sei chiuso in **' + esc(CAT_MAP[state.equip.castita].nome) + '**: impossibile masturbarsi finché non recuperi la chiave!</div>'
          : '<button type="button" class="btn-crimson" id="btn-start-masturb">🔥 Masturbati (Minigioco a Fasi per azzerare Libido)</button>') +
      '</div>';
    }
    openModal(info.t, '<div class="m-card"><div class="scene-desc" style="font-size:15px">' + fmtText(info.d) + '</div></div>' + extra);
    if ($('btn-start-masturb')) $('btn-start-masturb').onclick = () => startMasturbationMinigame();
  }

  // ---------------- MASTURBATION MINIGAME (3-4 PHASES + RANDOM SERA EDGING -> CHASTITY) ----------------
  let mgState = null;
  function startMasturbationMinigame() {
    if (state.combat) { toast('Non puoi farlo durante uno scontro!'); return; }
    if (areHandsBound()) { toast('Hai le mani legate! Chiedi aiuto da Modifica PG prima.'); return; }
    setMusic('intimate');
    mgState = {
      step: 1,
      maxSteps: 4,
      ecc: Math.max(25, Math.round(state.stats.libido * 0.6)),
      ctrl: 70,
      seraHere: false,
      seraMode: null, // 'help' | 'edge'
      log: ['Trovi un angolo appartato e slacci gli abiti: il respiro è già pesante e il sangue pulsa forte tra le gambe. Gestisci Eccitazione e Controllo per arrivare al culmine!']
    };
    renderMasturbationStep();
  }

  function renderMasturbationStep() {
    const mg = mgState;
    const isFemale = state.genere === 'donna';
    const bars = '<div class="mg-bars">' +
      '<div class="mg-bar-box"><span>Eccitazione: <b>' + mg.ecc + '%</b></span><div class="s-bar"><i class="b-lib" style="width:' + mg.ecc + '%"></i></div></div>' +
      '<div class="mg-bar-box"><span>Controllo: <b>' + mg.ctrl + '%</b></span><div class="s-bar"><i class="b-mp" style="width:' + mg.ctrl + '%"></i></div></div>' +
    '</div>';
    const logHtml = '<div class="med-dossier">' + mg.log.map(p => '<p>' + fmtText(p) + '</p>').join('') + '</div>';

    let btns = '';
    if (mg.ecc >= 100) {
      btns = '<button type="button" class="btn-crimson w-full" id="mg-cum">💦 Lasciati andare e Vieni! (Azzera Libido)</button>';
    } else if (mg.seraMode === 'edge' && mg.ctrl <= 0) {
      btns = '<button type="button" class="btn-sm danger w-full" id="mg-chastity">🔒 Hai ceduto all\'Edging di Sera…</button>';
    } else if (mg.seraMode === 'edge') {
      btns = '<div class="m-card"><strong>✦ Sera ti sta facendo Edging Forzato! (Fase ' + mg.step + '/' + mg.maxSteps + ')</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-mg="resist">Resisti al suo tocco (+Controllo, +Eccitazione)</button>' +
        '<button type="button" class="btn-sm pink" data-mg="beg">Implorala di farti venire (-Controllo, +30% Eccitazione)</button>' +
        '<button type="button" class="btn-sm" data-mg="grab">Afferra le sue ali e spingi sul ritmo (Test Dom)</button>' +
      '</div></div>';
    } else {
      btns = '<div class="m-card"><strong>Fase ' + mg.step + ' / ' + mg.maxSteps + ' — Scegli il Ritmo</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-mg="fast">' + (isFemale ? 'Dita veloci sul clitoride (+32% Ecc, -15% Ctrl)' : 'Mano veloce sul cazzo (+32% Ecc, -15% Ctrl)') + '</button>' +
        '<button type="button" class="btn-sm pink" data-mg="deep">' + (isFemale ? 'Penetrazione profonda con le dita (+26% Ecc, +5% Ctrl)' : 'Accarezza palle e glande (+24% Ecc, +10% Ctrl)') + '</button>' +
        '<button type="button" class="btn-sm" data-mg="slow">Respira e rallenta (+12% Ecc, +22% Ctrl)</button>' +
      '</div></div>';
    }

    openModal('🔥 Minigioco Voglia — Fase ' + mg.step, bars + logHtml + btns);

    if ($('mg-cum')) $('mg-cum').onclick = () => {
      state.stats.libido = 0;
      state.survival.igiene = Math.max(0, state.survival.igiene - 10);
      advanceMinutes(20);
      sfx('win');
      setMusic('hub');
      closeModal();
      setEvent('Voglia Sfogata', 'Un orgasmo lungo e caldo ti svuota di tutta la tensione accumulata' + (mg.seraHere ? ' sotto lo sguardo divertito di **Sera**, che si lecca le labbra prima di tornare piccola sulla tua spalla.' : '. Ora hai di nuovo la mente lucida.'), ['Libido Azzerata', '+20 min']);
      mgState = null; autoSave();
    };
    if ($('mg-chastity')) $('mg-chastity').onclick = () => {
      const castId = state.genere === 'donna' ? 'cintura_castita' : 'gabbia_castita';
      if (state.equip.castita) addBag(state.equip.castita, 1);
      state.equip.castita = castId;
      state.chastityKeyHolder = 'sera';
      state.stats.libido = 85;
      state.stats.dom_sub = clamp(state.stats.dom_sub - 6, -50, 50);
      state.sera.fiducia = clamp(state.sera.fiducia + 4, 0, 100);
      advanceMinutes(30);
      setMusic('hub');
      closeModal();
      setEvent('🔒 Chiuso in Castità da Sera!', 'Non sei riuscito a resistere all\'edging delSera: **Sera** scoppia a ridere, fa scattare **' + CAT_MAP[castId].nome + '** attorno al tuo inguine e fa tintinnare la chiave tra le dita prima di farla sparire! «Quando vorrai tornare libero, clicca sulla mia barra e dimostrami che te lo meriti.»', ['Equipaggiato: ' + CAT_MAP[castId].nome, 'Chiave in mano a Sera!', '-6 Dom']);
      mgState = null; autoSave();
    };

    $('modal-body').querySelectorAll('[data-mg]').forEach(b => b.onclick = () => {
      const act = b.dataset.mg;
      sfx('click');
      const mStory = (SCENES && SCENES.masturbation_story) ? (SCENES.masturbation_story[state.genere] || SCENES.masturbation_story.uomo) : null;
      const phaseIdx = Math.min(2, Math.max(0, mg.step - 1));
      if (act === 'fast') {
        mg.ecc = clamp(mg.ecc + 32, 0, 100); mg.ctrl = clamp(mg.ctrl - 15, 0, 100);
        const line = (mStory && mStory.fast && mStory.fast[phaseIdx]) ? mStory.fast[phaseIdx] : 'Acceleri il ritmo fino a perdere il fiato.';
        mg.log.push(line);
      } else if (act === 'deep') {
        mg.ecc = clamp(mg.ecc + 26, 0, 100); mg.ctrl = clamp(mg.ctrl + 8, 0, 100);
        const line = (mStory && mStory.deep && mStory.deep[phaseIdx]) ? mStory.deep[phaseIdx] : 'Approfondiva il tocco con pressione costante e profonda.';
        mg.log.push(line);
      } else if (act === 'slow') {
        mg.ecc = clamp(mg.ecc + 12, 0, 100); mg.ctrl = clamp(mg.ctrl + 22, 0, 100);
        const line = (mStory && mStory.slow) ? mStory.slow[phaseIdx % mStory.slow.length] : 'Rallenti il respiro riprendendo pieno controllo.';
        mg.log.push(line);
      } else if (act === 'resist') {
        if (Math.random() < 0.65) {
          mg.ctrl = clamp(mg.ctrl + 18, 0, 100); mg.ecc = clamp(mg.ecc + 22, 0, 100);
          mg.log.push('Stringi i denti resistendo alle unghie fredde e alla lingua sfrontata di **Sera**: il tuo corpo trema ma tieni salda la presa sul piacere!');
        } else {
          mg.ctrl = clamp(mg.ctrl - 35, 0, 100); mg.ecc = clamp(mg.ecc - 10, 0, 95);
          mg.log.push('**Sera** ritira le labbra a un millimetro dal culmine soffiandoti sull\'inguine bollente con una risata crudele: «Non così in fretta!» Il tuo Controllo crolla!');
        }
      } else if (act === 'beg') {
        mg.ctrl = clamp(mg.ctrl - 30, 0, 100); mg.ecc = clamp(mg.ecc + 28, 0, 98);
        mg.log.push('La implori col respiro spezzato: gli occhi d\'ambra di **Sera** brillano di sadismo puro mentre accelera due secondi soltanto per inchiodarti di nuovo sul filo!');
      } else if (act === 'grab') {
        if (Math.random() * 100 < 50 + Math.max(0, state.stats.dom_sub)) {
          mg.ecc = 100;
          mg.log.push('Le afferri la base delle ali scure tirandola giù con forza: **Sera** caccia un gemito sorpreso mentre riprendi il comando e raggiungi finalmente il culmine!');
        } else {
          mg.ctrl = 0;
          mg.log.push('**Sera** ti schiva in un lampo cremisi e ti inchioda i polsi sopra la testa ridendo: «Hai perso la sfida!»');
        }
      }

      mg.step += 1;
      if (state.sera.sveglia && !mg.seraHere && mg.ecc < 100 && mg.step === 2 && Math.random() < 0.48) {
        mg.seraHere = true;
        if (state.sera.mood === 'Sadica' || state.sera.mood === 'Giocosa' || Math.random() < 0.5) {
          mg.seraMode = 'edge';
          mg.maxSteps = 5;
          mg.ctrl = clamp(mg.ctrl - 20, 10, 100);
          mg.log.push('✦ **Comparsa Random di Sera (Edging!):** La Demone del Marchio si materializza in forma umana proprio davanti a te e ti scosta la mano con un ghigno sadico: «Vuoi venire da solo? Troppo facile. Se perdi il Controllo, ti chiudo in Castità e mi tengo la chiave!»');
        } else {
          mg.seraMode = 'help';
          mg.ecc = clamp(mg.ecc + 35, 0, 100);
          mg.log.push('✦ **Comparsa Random di Sera (Aiuto Orale!):** Sera scende in forma umana inginocchiandosi tra le tue cosce con occhi affamati: «Lascia fare a me…» La sua lingua bollente ti avvolge subito spingendoti dritto verso il culmine!');
        }
      }
      renderMasturbationStep();
    });
  }

  // ---------------- CLICKABLE SERA BAR (PROFILE + CHASTITY KEY + MULTI-PHASE MINIGAME) ----------------
  function openSeraProfileModal() {
    ensureV1State();
    if (!state.sera.sveglia) {
      openModal('Sera — Dormiente nel Marchio', '<div class="m-card">Tocca il **Marchio Spezzato** nella **Stanza 3** per risvegliare **Sera**, il tuo demone legato al collare!</div>');
      return;
    }
    const fd = getSeraFormDef();
    const isBig = state.sera.forma === 'umana';
    const allowedF = seraAllowedForms();
    const holdsKey = state.chastityKeyHolder === 'sera';
    const moodDesc = {
      Complice: 'Ti asseconda e ti supporta con entusiasmo nei giochi e in lotta.',
      Giocosa: 'Adora stuzzicarti, farti edging e tirare fuori oggetti a sorpresa.',
      Affamata: 'Vuole carne e piacere subito: facilissima da coinvolgere in minigiochi intensi.',
      Sadica: 'Cerca di ribaltare i ruoli, legarti e chiuderti in castità se abbassi la guardia.'
    }[state.sera.mood || 'Giocosa'];

    const html =
      '<div class="fairy-card">' +
        '<div class="m-row"><strong>' + fd.ico + ' Sera — ' + esc(isBig ? fd.bigLabel : fd.smallLabel) + '</strong><span class="pill-gold">Mood: ' + esc(state.sera.mood || 'Giocosa') + '</span></div>' +
        '<p style="margin:6px 0">Fiducia: <b>' + state.sera.fiducia + '/100</b> · Dominio su Sera: <b>' + (state.sera.dominio || 25) + '/100</b> · Bonus Lotta: <b>+' + ((state.sera.fiducia >= 50 ? 3 : 1) + (getSkillBonuses().seraEp || 0)) + ' EP</b></p>' +
        '<div class="scene-desc" style="font-size:13.5px;margin:4px 0">' + fmtProse(isBig ? fd.bigDesc : fd.smallDesc) + '</div>' +
        '<div class="muted" style="font-size:11px">Forme consentite dai tuoi filtri: <b>' + esc(allowedF.join(' / ').toUpperCase()) + '</b> (Sera muta di testa e voglia sua rispettando sempre i tuoi filtri).</div>' +
        '<p style="margin:6px 0 0;font-size:13px">' + esc(moodDesc) + '</p>' +
      '</div>' +
      (Object.values(state.sera.restraints || {}).filter(Boolean).length ? '<div class="m-card"><strong>⛓ Vincoli attualmente addosso a Sera</strong><div class="chip-row">' + Object.entries(state.sera.restraints || {}).filter(([,v]) => v).map(([sl, id]) => '<button type="button" class="btn-sm ok" data-sera-unrest="' + sl + '">✕ Togli ' + esc(CAT_MAP[id] ? CAT_MAP[id].nome : id) + '</button>').join('') + '</div></div>' : '') +
      (holdsKey ? '<div class="m-card" style="border-left-color:var(--crimson-hi)"><strong>🔒 Sera ha la Chiave della tua Castità!</strong><div class="muted" style="font-size:12px">Vinci il suo minigioco o convincila (Fiducia ≥ 35) per farti aprire!</div><button type="button" class="btn-crimson" id="sera-ask-key">Chiedi / Sfida Sera per la Chiave</button></div>' : '') +
      '<div class="m-card"><strong>Interagisci con Sera</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="sera-call-mg">✦ Richiama Sera (Minigioco Sessuale a 3 Fasi)</button>' +
        '<button type="button" class="btn-sm" id="sera-shift-mood">Stuzzicala (Cambia Mood · +2 Fiducia)</button>' +
      '</div></div>';

    openModal('Scheda Demoniaca · Sera', html);
    if ($('sera-ask-key')) $('sera-ask-key').onclick = () => {
      if (state.sera.fiducia >= 35 || Math.random() < 0.5) {
        state.chastityKeyHolder = null;
        if (state.equip.castita) { addBag(state.equip.castita, 1); state.equip.castita = null; }
        sfx('win');
        toast('Sera ha aperto la tua Castità!');
        closeModal();
        setEvent('Castità Sbloccata!', 'Sera fa girare la chiavetta d\'argento con un sorriso malizioso e apre la chiusura: «Per stavolta ti libero… ma non farmi pentire della mia generosità.»', ['Castità Rimossa']);
        autoSave();
      } else {
        toast('Sera ride: «Ancora troppo presto! Fammi divertire prima (alza la Fiducia o richiamami)!»');
      }
    };
    $('sera-shift-mood').onclick = () => {
      state.sera.mood = SERA_MOODS[(SERA_MOODS.indexOf(state.sera.mood || 'Giocosa') + 1) % SERA_MOODS.length];
      state.sera.fiducia = clamp(state.sera.fiducia + 2, 0, 100);
      sfx('magic'); autoSave(); renderHud(); openSeraProfileModal();
    };
    $('sera-call-mg').onclick = () => startSeraMinigame();
    $('modal-body').querySelectorAll('[data-sera-unrest]').forEach(b => b.onclick = () => {
      const sl = b.dataset.seraUnrest;
      const id = state.sera.restraints[sl];
      if (id) { addBag(id, 1); delete state.sera.restraints[sl]; toast('Tolto da Sera: ' + (CAT_MAP[id] ? CAT_MAP[id].nome : id)); autoSave(); openSeraProfileModal(); }
    });
  }

  let seraMg = null;
  function startSeraMinigame() {
    if (state.combat) { toast('Non puoi farlo durante uno scontro!'); return; }
    setMusic('intimate');
    sfx('magic');
    state.sera.forma = 'umana';
    state.sera.restraints = state.sera.restraints || {};
    const mood = state.sera.mood || 'Giocosa';
    const introPool = (SCENES && SCENES.sera_minigame && SCENES.sera_minigame.intro) ? SCENES.sera_minigame.intro : {};
    let introTxt = resolveGen(introPool[mood] || introPool.Giocosa || 'Richiami **Sera** in forma umana davanti a te.');
    const wornEntries = Object.entries(state.sera.restraints).filter(([, v]) => v && CAT_MAP[v]);
    if (wornEntries.length) {
      introTxt += '\n\nSul suo corpo brillano ancora i vincoli che le hai chiuso addosso: **' + wornEntries.map(([, id]) => CAT_MAP[id].nome).join(', ') + '**.';
      if (state.sera.restraints.bocca) introTxt += ' Con il bavaglio stretto tra i denti può risponderti solo con uno sguardo acceso e un mugolio caldo.';
    }
    seraMg = {
      step: 1,
      piacere: 20,
      dominio: mood === 'Sadica' ? 30 : 60,
      mood: mood,
      usedActs: { dom: 0, oral: 0, sub: 0 },
      log: [introTxt]
    };
    renderSeraMinigame();
  }

  function seraToyStory(it) {
    const toys = (SCENES && SCENES.sera_minigame && SCENES.sera_minigame.toys) ? SCENES.sera_minigame.toys : {};
    const hay = (it.id + ' ' + it.nome).toLowerCase();
    let key = 'default';
    if (/plug|coda/.test(hay)) key = 'plug';
    else if (/benda|maschera|cappuccio|paraocchi/.test(hay)) key = 'benda';
    else if (/polsier|manett|cord|guanti/.test(hay)) key = 'polsiere';
    else if (/bavagl|apribocca|morso/.test(hay)) key = 'bavaglio';
    else if (/morsett|pesi/.test(hay)) key = 'morsetti';
    else if (/sounding|sonda/.test(hay)) key = 'sounding';
    else if (/speculum/.test(hay)) key = 'speculum';
    return (toys[key] || toys.default || 'Usi **{TOY}** su Sera.').replace(/\{TOY\}/g, it.nome);
  }

  function renderSeraMinigame() {
    const sm = seraMg;
    state.sera.restraints = state.sera.restraints || {};
    const wornSlots = state.sera.restraints;
    const wornEntries = Object.entries(wornSlots).filter(([, id]) => id && CAT_MAP[id]);
    // STRICT SLOT COHERENCE: Only show Bag toys whose slot on Sera is currently EMPTY!
    const bagToys = state.bag.filter(b => b.qty > 0 && CAT_MAP[b.id] && (CAT_MAP[b.id].tab === 'giochi' || CAT_MAP[b.id].tab === 'accessori') && SLOTS_DEF.some(s => s.key === CAT_MAP[b.id].slot) && !wornSlots[CAT_MAP[b.id].slot]).slice(0, 4);

    const bars = '<div class="mg-bars">' +
      '<div class="mg-bar-box"><span>Piacere di Sera: <b>' + sm.piacere + '%</b></span><div class="s-bar"><i class="b-lib" style="width:' + sm.piacere + '%"></i></div></div>' +
      '<div class="mg-bar-box"><span>Tuo Controllo: <b>' + sm.dominio + '%</b></span><div class="s-bar"><i class="b-ds" style="width:' + sm.dominio + '%"></i></div></div>' +
    '</div>';
    const wornPillsHtml = wornEntries.length
      ? '<div class="aff-row" style="margin-bottom:4px"><span class="muted" style="font-size:10.5px">Addosso a Sera:</span>' + wornEntries.map(([, id]) => '<span class="owned-pill">⛓ ' + esc(CAT_MAP[id].nome.split('(')[0].trim()) + '</span>').join('') + '</div>'
      : '';
    const logHtml = '<div class="fairy-card" id="sera-mg-log" style="max-height:40dvh;overflow-y:auto">' + sm.log.map(p => '<p style="margin:0 0 9px">' + fmtProse(p) + '</p>').join('') + '</div>';

    let ctrl = '';
    if (sm.step > 3 || sm.piacere >= 100) {
      ctrl = '<button type="button" class="btn-crimson w-full" id="sm-end">Chiudi la Sessione con Sera (+6 Fiducia, Libido 0)</button>';
    } else {
      const phaseLbl = sm.step === 1 ? 'Approccio' : sm.step === 2 ? 'Escalation' : 'Culmine';
      const seraGagged = !!wornSlots.bocca;
      const seraBound = !!wornSlots.polsi;
      ctrl = '<div class="m-card"><strong>Fase ' + sm.step + ' / 3 (' + phaseLbl + ') — Sera (' + sm.mood + ')</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-sm="dom">Prendi il comando &amp; Afferra le Ali (+34% Piacere)</button>' +
        (!seraGagged ? '<button type="button" class="btn-sm pink" data-sm="oral">Bocca &amp; Lingua di Sera (+30% Piacere)</button>' : '<button type="button" class="btn-sm pink" disabled>🔒 Orale (Sera ha il Bavaglio!)</button>') +
        (!seraBound ? '<button type="button" class="btn-sm danger" data-sm="sub">Cedi il comando a Sera (+35% Piacere · +Sub)</button>' : '<button type="button" class="btn-sm danger" disabled>🔒 Cedi Comando (Mani di Sera legate!)</button>') +
        // Interactions on items ALREADY WORN by Sera (never inserts a duplicate!)
        wornEntries.map(([sl, id]) =>
          '<button type="button" class="btn-sm pink" data-sm-worn-use="' + sl + '">🔥 Intensifica: ' + esc(CAT_MAP[id].nome.split('(')[0].trim()) + ' (+38% Piacere)</button>' +
          '<button type="button" class="btn-sm" data-sm-worn-rem="' + sl + '">✕ Sfila ' + esc(CAT_MAP[id].nome.split('(')[0].trim()) + '</button>'
        ).join('') +
        // New Bag items ONLY for EMPTY slots on Sera!
        bagToys.map(b => '<button type="button" class="btn-sm ok" data-sm-toy="' + b.id + '">+ Applica: ' + esc(CAT_MAP[b.id].nome.split('(')[0].trim()) + ' (+42% Piacere)</button>').join('') +
      '</div></div>';
    }
    openModal('✦ Storia Privata con Sera · Fase ' + Math.min(3, sm.step) + '/3', bars + wornPillsHtml + logHtml + ctrl);
    const sml = $('sera-mg-log');
    if (sml) sml.scrollTop = sml.scrollHeight;

    if ($('sm-end')) $('sm-end').onclick = () => {
      state.stats.libido = 0;
      state.sera.fiducia = clamp(state.sera.fiducia + 6, 0, 100);
      state.stats.dom_sub = clamp(state.stats.dom_sub + (sm.dominio >= 50 ? 5 : -6), -50, 50);
      if (state.chastityKeyHolder === 'sera' && sm.piacere >= 90) {
        state.chastityKeyHolder = null;
        if (state.equip.castita) { addBag(state.equip.castita, 1); state.equip.castita = null; }
        toast('Sera, soddisfatta, ti restituisce la Chiave della Castità!');
      }
      advanceMinutes(35);
      sfx('win'); setMusic('hub'); closeModal();
      setEvent('Storia con Sera (' + sm.mood + ')', sm.log[sm.log.length - 1] + '\n\nSera crolla tra le tue braccia con le ali che scintillano di rosa elettrico, sazia e senza fiato, prima di rimpicciolirsi e tornare sulla tua spalla.', ['+6 Fiducia Sera', 'Libido Azzerata', '+35 min']);
      seraMg = null; autoSave();
    };

    $('modal-body').querySelectorAll('[data-sm]').forEach(b => b.onclick = () => {
      const a = b.dataset.sm;
      sfx('click');
      const pool = (SCENES && SCENES.sera_minigame && SCENES.sera_minigame[a]) ? SCENES.sera_minigame[a] : ['Sera risponde con calore al tuo ritmo.'];
      const idx = Math.min(pool.length - 1, sm.usedActs[a] || 0);
      sm.usedActs[a] = (sm.usedActs[a] || 0) + 1;
      let txt = resolveGen(pool[idx]);
      if (wornSlots.polsi && a === 'dom') txt += ' Le sue braccia già legate dietro la schiena la rendono completamente incapace di difendersi dalle tue mani.';
      if (wornSlots.bocca) txt += ' Dietro il bavaglio escono solo mugolii rotti e carichi di calore.';
      sm.log.push(txt);
      if (a === 'dom') { sm.piacere = clamp(sm.piacere + 34, 0, 100); sm.dominio = clamp(sm.dominio + 15, 0, 100); }
      else if (a === 'oral') { sm.piacere = clamp(sm.piacere + 30, 0, 100); sm.dominio = clamp(sm.dominio + 5, 0, 100); }
      else { sm.piacere = clamp(sm.piacere + 35, 0, 100); sm.dominio = clamp(sm.dominio - 20, 0, 100); }
      sm.step += 1; renderSeraMinigame();
    });

    // Apply NEW item to EMPTY slot on Sera (physically equips it onto state.sera.restraints!)
    $('modal-body').querySelectorAll('[data-sm-toy]').forEach(b => b.onclick = () => {
      const it = CAT_MAP[b.dataset.smToy];
      if (!it || wornSlots[it.slot] || !removeBag(it.id, 1)) return;
      sfx('equip');
      wornSlots[it.slot] = it.id;
      sm.piacere = clamp(sm.piacere + 42, 0, 100); sm.dominio = clamp(sm.dominio + 12, 0, 100);
      sm.log.push(seraToyStory(it));
      sm.step += 1; renderSeraMinigame();
    });

    // Interact with item ALREADY WORN by Sera (never duplicates!)
    $('modal-body').querySelectorAll('[data-sm-worn-use]').forEach(b => b.onclick = () => {
      const sl = b.dataset.smWornUse;
      const it = CAT_MAP[wornSlots[sl]];
      if (!it) return;
      sfx('magic');
      const wi = (SCENES && SCENES.sera_worn_interactions) ? (SCENES.sera_worn_interactions[sl] || SCENES.sera_worn_interactions.default) : null;
      const pool = (wi && wi.use) ? wi.use : ['Sfrutti il **{TOY}** che Sera ha già indosso!'];
      const chosen = pool[sm.step % pool.length].replace(/\{TOY\}/g, it.nome);
      sm.piacere = clamp(sm.piacere + 38, 0, 100); sm.dominio = clamp(sm.dominio + 10, 0, 100);
      sm.log.push(chosen);
      sm.step += 1; renderSeraMinigame();
    });

    // Remove item ALREADY WORN by Sera (returns to Bag, freeing the slot!)
    $('modal-body').querySelectorAll('[data-sm-worn-rem]').forEach(b => b.onclick = () => {
      const sl = b.dataset.smWornRem;
      const it = CAT_MAP[wornSlots[sl]];
      if (!it) return;
      sfx('click');
      delete wornSlots[sl];
      addBag(it.id, 1);
      const wi = (SCENES && SCENES.sera_worn_interactions) ? (SCENES.sera_worn_interactions[sl] || SCENES.sera_worn_interactions.default) : null;
      const remTxt = (wi && wi.remove ? wi.remove : 'Rimuovi **{TOY}** da Sera.').replace(/\{TOY\}/g, it.nome);
      sm.log.push(remTxt);
      renderSeraMinigame();
    });
  }

  // ---------------- 4-STEP INTERACTIVE STORY TO REMOVE RESTRAINTS / CHASTITY ----------------
  let rmStory = null;

  function openAskHelpModal(slotKey) {
    const isCast = slotKey === 'castita';
    const item = CAT_MAP[state.equip[slotKey]];
    const itemName = item ? item.nome : 'il vincolo';
    const hasSott = state.prigioniere.some(p => p.rango === 'sottomessa');
    const html = '<div class="m-card"><strong>' + (isCast ? '🔒 Castità Chiusa (' + esc(itemName) + ')' : '⛓ Mani Bloccate (' + esc(itemName) + ')') + '</strong>' +
      '<div class="muted" style="font-size:12px">' + (isCast ? 'Non puoi aprirti da solo (chiave in mano a: <b>' + esc(state.chastityKeyHolder) + '</b>).' : 'Con le mani bloccate non puoi slacciarti da solo. Chi chiami? Attento: potrebbero farti pagare cara la libertà — o decidere di lasciartelo addosso!') + '</div></div>' +
      '<div class="chip-row">' +
        (state.sera.sveglia ? '<button type="button" class="btn-crimson" id="ah-sera">Chiama Sera (' + esc(state.sera.mood || 'Giocosa') + ')</button>' : '') +
        (!isCast || state.chastityKeyHolder === 'ottavia' ? '<button type="button" class="btn-sm" id="ah-ott">Chiedi a ' + esc(adaptNpcText('Ottavia')) + ' (Via Obbediente)</button>' : '') +
        (isCast && state.chastityKeyHolder === 'vespera' ? '<button type="button" class="btn-sm pink" id="ah-vesp">Vai da ' + esc(adaptNpcText('Vespera')) + ' (Visita Clinica)</button>' : '') +
        (isCast ? '<button type="button" class="btn-sm" id="ah-fabbro">🔨 Fabbro Clandestino (Taglia senza chiave · Notte)</button>' : '') +
        (hasSott && !isCast ? '<button type="button" class="btn-sm ok" id="ah-sott">Ordina a una tua Sottomessa di scioglierti</button>' : '') +
      '</div>';
    openModal('🔒 Richiesta di Liberazione', html);

    if ($('ah-sera')) $('ah-sera').onclick = () => {
      if (isCast && state.chastityKeyHolder !== 'sera') {
        toast('Sera non ha questa chiave! Devi battere il nemico che te l\'ha chiusa.');
        return;
      }
      startRemovalStory('sera', slotKey, itemName);
    };
    if ($('ah-ott')) $('ah-ott').onclick = () => startRemovalStory('ottavia', slotKey, itemName);
    if ($('ah-vesp')) $('ah-vesp').onclick = () => {
      if (state.stats.oro < 25) { toast('Servono 25 Oro per la visita di sblocco da ' + adaptNpcText('Vespera') + '!'); return; }
      state.stats.oro -= 25;
      const old = state.equip.castita;
      state.equip.castita = null;
      state.chastityKeyHolder = null;
      state.chastityDays = 0;
      if (old) addBag(old, 1);
      sfx('win'); closeModal();
      setEvent('Visita di Sblocco da ' + adaptNpcText('Vespera'), adaptNpcText('Vespera') + ' esamina lo stato della pelle, prende nota dei tuoi **giorni in castità** sul registro e gira finalmente la chiavetta d\'argento lasciando cadere **' + itemName + '** sul vassoio clinico.', ['Castità Aperta!', '-25 Oro']);
      autoSave(); renderHud();
    };
    if ($('ah-fabbro')) $('ah-fabbro').onclick = () => openFabbroModal();
    if ($('ah-sott')) $('ah-sott').onclick = () => startRemovalStory('sottomessa', slotKey, itemName);
  }

  function startRemovalStory(helper, slotKey, itemName) {
    setMusic('intimate');
    const mood = state.sera.mood || 'Giocosa';
    let intro = '';
    if (helper === 'sera') {
      intro = 'Richiami **Sera** mostrando impotente **' + itemName + '** chiuso addosso. La Demone del Marchio scende in **forma umana**, ali scure spalancate e un sorriso pericoloso anche se è in mood **' + mood + '**: «Guarda un po\' chi viene a pregarmi tutto legato… pensi davvero che te lo tolga gratis senza prima giocare un po\' con te?»';
    } else if (helper === 'ottavia') {
      intro = 'Ti avvicini al bancone con **' + itemName + '** ben visibile. **Ottavia** posa il panno, ti squadria da capo a piedi e scoppia a ridere trascinandoti nel retrobottega: «Ah! Il grande guerriero incastrato nei suoi stessi giochini! Prima che metta mano alle fibbie, vediamo cosa sei disposto a fare.»';
    } else {
      intro = 'Chiami la tua **Sottomessa**, che si inginocchia subito davanti a te fissando **' + itemName + '** con occhi accesi: «Mio {Signore/Signora}… posso liberarti subito, oppure vuoi approfittare di questo momento mentre sei indifeso nelle mie mani?»';
    }
    rmStory = { helper, slotKey, itemName, step: 1, favor: helper === 'sottomessa' ? 60 : (mood === 'Complice' ? 40 : 15), log: [resolveGen(intro)] };
    renderRemovalStory();
  }

  function renderRemovalStory() {
    const rs = rmStory;
    const who = rs.helper === 'sera' ? 'Sera' : rs.helper === 'ottavia' ? 'Ottavia' : 'la tua Sottomessa';
    const logHtml = '<div class="fairy-card" id="rm-log" style="max-height:42dvh;overflow-y:auto">' + rs.log.map(p => '<p style="margin:0 0 9px">' + fmtProse(p) + '</p>').join('') + '</div>';
    let ctrl = '';

    if (rs.step === 1) {
      ctrl = '<div class="m-card"><strong>Fase 1/3 — Come rispondi a ' + who + '?</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-rm1="kneel">Inginocchiati davanti a ' + who + ' e chiedi per favore (+35 Favore, -4 Dom)</button>' +
        '<button type="button" class="btn-sm pink" data-rm1="tease">«Gioca pure con me, ma poi scioglimi.» (+25 Favore, +20 Voglia)</button>' +
        '<button type="button" class="btn-sm" data-rm1="order">«Toglilo subito, è un ordine!» (Test Dom — rischioso con Sera!)</button>' +
      '</div></div>';
    } else if (rs.step === 2) {
      ctrl = '<div class="m-card"><strong>Fase 2/3 — ' + who + ' approfitta delle tue mani legate!</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-rm2="oral">Usa la bocca per soddisfarla mentre ti tiene legato (+40 Favore, +25 Voglia)</button>' +
        '<button type="button" class="btn-sm pink" data-rm2="endure">Lascia che ti palpi, ti stuzzichi e ti faccia edging (+25 Favore, +35 Voglia)</button>' +
        (rs.helper === 'ottavia' ? '<button type="button" class="btn-sm ok" data-rm2="pay">Offri 15 Oro sul tavolo (+50 Favore)</button>' : '<button type="button" class="btn-sm danger" data-rm2="struggle">Strattona le catene provando a resisterle (-15 Favore, +3 Dom)</button>') +
      '</div></div>';
    } else if (rs.step === 3) {
      ctrl = '<div class="m-card"><strong>Fase 3/3 — Il Verdetto di ' + who + '</strong><button type="button" class="btn-crimson w-full" id="rm-verdict">Scopri se ' + who + ' ti libera o decide di lasciartelo addosso! →</button></div>';
    } else {
      ctrl = '<button type="button" class="btn-gold-outline w-full" id="rm-close">Chiudi e Torna all\'Hub →</button>';
    }

    openModal('🔒 Storia di Liberazione · ' + who, logHtml + ctrl);
    const rml = $('rm-log'); if (rml) rml.scrollTop = rml.scrollHeight;

    $('modal-body').querySelectorAll('[data-rm1]').forEach(b => b.onclick = () => {
      const a = b.dataset.rm1;
      if (a === 'kneel') {
        rs.favor += 35; state.stats.dom_sub = clamp(state.stats.dom_sub - 4, -50, 50);
        rs.log.push('Scendi lentamente in ginocchio davanti a **' + who + '**, alzando gli occhi dal basso mentre le mani bloccate ti impediscono di difenderti. ' + who + ' ti afferra il mento con un sorriso compiaciuto: «Così mi piaci… ma visto che sei già giù, guadagnati la chiave.»');
      } else if (a === 'tease') {
        rs.favor += 25; state.stats.libido = clamp(state.stats.libido + 20, 0, state.stats.libido_max);
        rs.log.push(who + ' si avvicina slacciandoti gli abiti con calma crudele mentre non puoi fermare le sue mani: ti accarezza il petto e l\'inguine ridendo del tuo respiro che si fa subito pesante.');
      } else {
        if (state.stats.dom_sub >= 15 && rs.helper !== 'sera') {
          rs.favor += 45;
          rs.log.push('Il tuo tono glaciale da vecchio sovrano fa sussultare **' + who + '**, che abbassa lo sguardo senza osare replicare.');
        } else {
          rs.favor -= 20; state.stats.dom_sub = clamp(state.stats.dom_sub + 2, -50, 50);
          rs.log.push(who + ' scoppia a ridere schiaffeggiandoti piano la guancia: «Ordini? Con quelle mani bloccate? Adesso ti faccio penare il doppio!»');
        }
      }
      rs.step = 2; renderRemovalStory();
    });

    $('modal-body').querySelectorAll('[data-rm2]').forEach(b => b.onclick = () => {
      const a = b.dataset.rm2;
      if (a === 'oral') {
        rs.favor += 40; state.stats.libido = clamp(state.stats.libido + 25, 0, state.stats.libido_max);
        rs.log.push(who + ' ti guida la testa tra le cosce calde tenendoti stretto per i capelli: senza poter usare le mani ti affidi solo a bocca e lingua, leccando a fondo finché i suoi gemiti non riempiono la stanza e le sue ginocchia non tremano di piacere.');
      } else if (a === 'endure') {
        rs.favor += 25; state.stats.libido = clamp(state.stats.libido + 35, 0, state.stats.libido_max);
        rs.log.push('Stringi i denti mentre **' + who + '** ti spoglia mezzo corpo e ti tormenta il sesso portandoti sul bordo del culmine due volte di fila senza lasciarti venire, godendosi ogni tuo gemito strozzato.');
      } else if (a === 'pay') {
        if (state.stats.oro < 15) { toast('Servono 15 Oro!'); return; }
        state.stats.oro -= 15; rs.favor += 55;
        rs.log.push('Indichi col mento la borsa: Ottavia sfila 15 monete ridendo soddisfatta e afferra il mazzo di chiavi.');
      } else {
        rs.favor -= 15; state.stats.dom_sub = clamp(state.stats.dom_sub + 3, -50, 50);
        rs.log.push('Strattoni le mani bloccate fulminando **' + who + '** con lo sguardo: lei sorride ancora più divertita stringendoti i fianchi.');
      }
      rs.step = 3; renderRemovalStory();
    });

    if ($('rm-verdict')) $('rm-verdict').onclick = () => {
      const moodPenalty = (rs.helper === 'sera' && state.sera.mood === 'Sadica') ? 25 : 0;
      const freed = (rs.favor - moodPenalty) >= 50 || (rs.helper === 'sottomessa');
      if (freed) {
        const id = state.equip[rs.slotKey];
        if (id) { addBag(id, 1); state.equip[rs.slotKey] = null; }
        if (rs.slotKey === 'castita') state.chastityKeyHolder = null;
        sfx('win');
        rs.log.push('**Liberato!** Soddisfatta del gioco, **' + who + '** fa scattare la chiusura con un clic metallico: **' + rs.itemName + '** scivola via tornando nella tua Borsa. «Per stavolta sei libero… ma non dimenticare quanto stavi bene legato.»');
        addLog(who + ' ti ha liberato da ' + rs.itemName + ' dopo una sessione privata.');
      } else {
        state.stats.libido = clamp(state.stats.libido + 20, 0, state.stats.libido_max);
        rs.log.push('**Te lo lascia addosso!** Proprio quando credi che stia per aprire la chiusura, **' + who + '** ritira la chiave ridendo cattiva: «Nah… stai troppo bene così. Tienilo ancora un po\' e riprova quando sarai più convincente!»');
        addLog(who + ' ha deciso di lasciarti addosso ' + rs.itemName + '!');
      }
      advanceMinutes(25);
      rs.step = 4; renderRemovalStory();
    };

    if ($('rm-close')) $('rm-close').onclick = () => {
      const last = rs.log[rs.log.length - 1];
      rmStory = null;
      setMusic('hub');
      closeModal();
      pushFeed({ kind: 'sera', title: 'Esito Liberazione · ' + who, text: last });
      autoSave(); renderHub();
    };
  }

  // ---------------- BACHECA DELLE TAGLIE (5 SPEDIZIONI UNICHE LV.1 -> LV.5) ----------------
  function openBachecaModal() {
    ensureV1State();
    const list = (BOUNTIES && BOUNTIES.list) ? BOUNTIES.list : [];
    const doneCount = list.filter(b => hasFlag(b.flag_done)).length;
    const remaining = list.filter(b => !hasFlag(b.flag_done));

    const headHtml =
      '<div class="m-card">' +
        '<div class="m-row"><strong>📜 Bacheca delle Taglie Uniche dei Bassifondi</strong><span class="pill-gold">Completate: ' + doneCount + ' / ' + list.length + '</span></div>' +
        '<div class="muted" style="font-size:12px">Ogni taglia è una spedizione narrativa unica con incontri lungo la strada, mini-dungeon finale e viaggio di ritorno a piedi. Una volta completata sparisce per sempre dalla Bacheca!</div>' +
      '</div>';

    const bodyHtml = remaining.length
      ? remaining.map(b =>
          '<div class="m-card">' +
            '<div class="m-row"><strong>' + esc(b.titolo) + '</strong><span class="pill-gold">Consigliato Lv.' + b.lv + '</span></div>' +
            '<div class="buff-txt">' + esc(b.ricompensa_txt) + ' · ' + esc(b.luogo) + '</div>' +
            '<div class="muted" style="font-size:12px">' + esc(b.desc) + '</div>' +
            '<div><button type="button" class="btn-crimson" data-start-bounty="' + b.start_node + '">Avvia Spedizione Taglia Lv.' + b.lv + ' →</button></div>' +
          '</div>'
        ).join('')
      : '<div class="m-card" style="border-left-color:var(--emerald)"><strong>★ Tutte e 5 le Taglie dei Bassifondi Completate!</strong><div class="muted" style="font-size:12.5px">Hai ripulito i Bassifondi fino alla Torre di Guardia Nord e strappato la **Lettera di Convoglio della Corte di Velluto**. Il quartiere ti teme e ti rispetta — sei pronto per il Capitolo 2!</div></div>';

    openModal('📜 Bacheca delle Taglie (' + remaining.length + ' attive)', headHtml + bodyHtml);
    $('modal-body').querySelectorAll('[data-start-bounty]').forEach(btn => {
      btn.onclick = () => {
        if ((state.stats.ene || 0) < 20) {
          toast('💤 Sei troppo Esausto (ENE < 20%) per partire in spedizione! Dormi prima.');
          return;
        }
        closeModal();
        enterStoryNode(btn.dataset.startBounty);
      };
    });
  }

  // ---------------- MERCATO NOTTURNO DEGLI SCHIAVI (18:00-05:59) ----------------
  function getDailySlaveOfferings() {
    ensureV1State();
    const pool = (SLAVES_POOL && SLAVES_POOL.length) ? SLAVES_POOL : (STORY.mercato_schiavi || []);
    const bought = new Set(state.boughtSlaves || []);
    const owned = new Set((state.prigioniere || []).map(p => p.id));
    const available = pool.filter(s => {
      if (bought.has(s.id) || owned.has(s.id)) return false;
      const isFemboy = /femboy/i.test(s.archetipo || '');
      if (isFemboy && !state.allowFemboy) return false;
      if (s.genere === 'futa' && !state.allowFuta) return false;
      if (s.genere === 'uomo' && !wantsMen(state) && !(isFemboy && state.allowFemboy)) return false;
      if (s.genere === 'donna' && !wantsWomen(state)) return false;
      return true;
    });
    if (!available.length) return { shown: [], remaining: 0, total: pool.length };
    // Deterministic daily shuffle using day number
    const day = currentDayNumber();
    const scored = available.map(s => {
      let h = day * 2654435761;
      for (let i = 0; i < s.id.length; i++) h = Math.imul(h ^ s.id.charCodeAt(i), 1597334677);
      return { s, score: (h >>> 0) };
    });
    scored.sort((a, b) => a.score - b.score);
    return { shown: scored.slice(0, 5).map(x => x.s), remaining: available.length, total: pool.length };
  }

  function openSlaveMarketModal() {
    ensureV1State();
    if (!isNightTime()) {
      openActivityBlockedModal('Mercato Notturno Chiuso', 'Il **Mercato Notturno degli Schiavi** apre solo dalle **18:00 alle 05:59**. Ogni notte arrivano 5 nuovi prigionieri diversi dal circuito dei Bassifondi!', { needNight: true, retryFn: openSlaveMarketModal });
      return;
    }
    const tier = currentCovoTier();
    const offer = getDailySlaveOfferings();
    const dayN = currentDayNumber();

    const buyListHtml = offer.shown.length
      ? offer.shown.map(s => {
          const full = state.prigioniere.length >= tier.cap;
          return '<div class="set-row"><div><b>' + esc(s.nome) + '</b> <span class="pill-muted">' + esc(s.archetipo) + ' · ' + (s.genere === 'futa' ? '⚧ Futa' : (s.genere === 'donna' ? '♀' : '♂')) + '</span> <span class="char-pill">' + esc(s.carattere || 'Ribelle') + '</span>' +
            '<div class="muted" style="font-size:11px">' + esc(s.note) + '</div>' +
            '<div class="muted" style="font-size:10.5px">FOR ' + s.forza + ' · MAG ' + s.magia + ' · Obb. ' + s.obbedienza + '% · ' + esc(s.ruolo) + '</div></div>' +
            '<button type="button" class="btn-crimson" data-buy-sch="' + s.id + '"' + (full || state.stats.oro < s.prezzo ? ' disabled' : '') + '>' + (full ? 'Covo pieno' : 'Compra (' + s.prezzo + ' Oro)') + '</button>' +
          '</div>';
        }).join('')
      : '<div class="muted" style="font-size:12px">Hai già acquistato tutti i 48 schiavi unici (compatibili coi tuoi filtri) del circuito notturno di Kharven!</div>';

    const buyHtml = '<div class="m-card">' +
      '<div class="m-row"><strong>⛓ Bancarella Notturna — Giorno ' + dayN + ' (Oro: ' + state.stats.oro + ' · Posti Covo: ' + state.prigioniere.length + '/' + tier.cap + ')</strong><span class="pill-gold">Unici rimasti: ' + offer.remaining + '/' + offer.total + '</span></div>' +
      '<div class="muted" style="font-size:11px">Ogni giorno la selezione ruota automaticamente con nuovi volti. Chi hai già acquistato non comparirà mai più in vendita!</div>' +
      buyListHtml + '</div>';

    const ransomHtml = (state.capturedCompanions && state.capturedCompanions.length)
      ? '<div class="m-card" style="border-left-color:var(--crimson-hi)"><strong>⛓ Tue Compagne Catturate in Vendita! (Riscatto)</strong>' +
        state.capturedCompanions.map(c => '<div class="set-row"><div><b>' + esc(c.nome) + '</b><div class="muted" style="font-size:11px">Catturata dopo una sconfitta! Riscattala per riportarla nel Covo.</div></div><button type="button" class="btn-crimson" data-ransom="' + c.id + '"' + (state.stats.oro < 80 ? ' disabled' : '') + '>Riscatta (80 Oro)</button></div>').join('') +
      '</div>'
      : '';

    const sellHtml = ransomHtml + '<div class="m-card"><strong>💰 Vendi i tuoi Prigionieri (Addestrali nel Covo per aumentare fino a 2.5× il valore!)</strong>' +
      (state.prigioniere.length
        ? state.prigioniere.map(p => {
            const val = calcSlaveResaleValue(p);
            return '<div class="set-row"><div><b>' + esc(p.nome) + '</b> <span class="pill-muted">Obb. ' + p.obbedienza + '% · ' + (p.rango === 'sottomessa' ? '★ Sottomessa' : 'Prigioniera') + '</span></div><button type="button" class="btn-sm danger" data-sell-sch="' + p.id + '" data-sell-val="' + val + '">Vendi (+' + val + ' Oro)</button></div>';
          }).join('')
        : '<div class="muted" style="font-size:12px">Non hai prigionieri da vendere.</div>') + '</div>';

    openModal('⛓ Mercato Notturno degli Schiavi (' + formatClock() + ')', buyHtml + sellHtml);

    $('modal-body').querySelectorAll('[data-buy-sch]').forEach(b => b.onclick = () => {
      const pool = (SLAVES_POOL && SLAVES_POOL.length) ? SLAVES_POOL : (STORY.mercato_schiavi || []);
      const s = pool.find(x => x.id === b.dataset.buySch);
      if (!s || state.stats.oro < s.prezzo || state.prigioniere.length >= tier.cap) return;
      state.stats.oro -= s.prezzo;
      if (!state.boughtSlaves.includes(s.id)) state.boughtSlaves.push(s.id);
      const eq = emptyEquip();
      Object.assign(eq, s.equip_init || {});
      state.prigioniere.push({
        id: s.id, nome: s.nome, archetipo: s.archetipo, genere: s.genere,
        forza: s.forza, magia: s.magia, obbedienza: s.obbedienza, stress: s.stress,
        rango: s.rango, mansione: 'taverna', ruolo: s.ruolo, note: s.note, equip: eq, trainBonusVal: 0
      });
      sfx('win'); toast('Acquistato: ' + s.nome + ' (assegnato subito a Rendita Taverna!)');
      autoSave(); renderHud(); openSlaveMarketModal();
    });
    $('modal-body').querySelectorAll('[data-ransom]').forEach(b => b.onclick = () => {
      const idx = state.capturedCompanions.findIndex(x => x.id === b.dataset.ransom);
      if (idx < 0 || state.stats.oro < 80) return;
      state.stats.oro -= 80;
      const p = state.capturedCompanions.splice(idx, 1)[0];
      p.stress = clamp((p.stress || 0) + 15, 0, 100);
      state.prigioniere.push(p);
      sfx('win'); toast('Riscattata: ' + p.nome + '!');
      autoSave(); renderHud(); openSlaveMarketModal();
    });
    $('modal-body').querySelectorAll('[data-sell-sch]').forEach(b => b.onclick = () => {
      const idx = state.prigioniere.findIndex(x => x.id === b.dataset.sellSch);
      if (idx < 0) return;
      const val = parseInt(b.dataset.sellVal, 10) || 120;
      const p = state.prigioniere.splice(idx, 1)[0];
      state.party = (state.party || []).filter(id => id !== p.id);
      if (p.equip) Object.values(p.equip).filter(Boolean).forEach(iid => addBag(iid, 1));
      state.stats.oro += val;
      sfx('win'); toast('Venduto ' + p.nome.split(',')[0] + ' per +' + val + ' Oro! (Oggetti tornati in Borsa)');
      autoSave(); renderHud(); openSlaveMarketModal();
    });
  }

  // ---- FARMING 1: INCARICHI GIORNALIERI (3 CONTRATTI/GIORNO SCALATI AL LIVELLO) ----
  function getTodayDailyContracts() {
    ensureV1State();
    const today = currentDayNumber();
    if (!state.dailyContractsState || state.dailyContractsState.day !== today) {
      state.dailyContractsState = { day: today, done: [], bonusClaimed: false };
    }
    const list = DAILY_CONTRACTS || [];
    if (!list.length) return [];
    const scored = list.map(dc => {
      let h = today * 1103515245 + 12345;
      for (let i = 0; i < dc.id.length; i++) h = Math.imul(h ^ dc.id.charCodeAt(i), 2246822519);
      return { dc, score: (h >>> 0) };
    });
    scored.sort((a, b) => a.score - b.score);
    return scored.slice(0, 3).map(x => x.dc);
  }

  function openDailyContractsModal() {
    ensureV1State();
    const today = currentDayNumber();
    const todays = getTodayDailyContracts();
    const doneIds = state.dailyContractsState.done || [];
    const lv = state.stats.lv || 1;
    const doneCount = todays.filter(c => doneIds.includes(c.id)).length;

    const head =
      '<div class="m-card">' +
        '<div class="m-row"><strong>📜 Incarichi Giornalieri — Giorno ' + today + '</strong><span class="pill-gold">Completati: ' + doneCount + '/3</span></div>' +
        '<div class="muted" style="font-size:12px">3 contratti nuovi ogni giorno scalati automaticamente al tuo <b>Lv.' + lv + '</b>. Completa tutti e 3 per incassare il <b>Bonus Giornaliero (+150 Oro &amp; +120 XP)</b>!</div>' +
        (doneCount >= 3 && !state.dailyContractsState.bonusClaimed
          ? '<button type="button" class="btn-crimson" id="dc-claim-bonus">🏆 Riscuoti Bonus 3/3 (+150 Oro &amp; +120 XP)</button>'
          : (state.dailyContractsState.bonusClaimed ? '<span class="owned-pill">✓ Bonus Giornaliero 3/3 già riscosso oggi!</span>' : '')) +
      '</div>';

    const cards = todays.map(dc => {
      const done = doneIds.includes(dc.id);
      const oro = Math.round(dc.oro_base + lv * 22);
      const xp = Math.round(dc.xp_base + lv * 18);
      return '<div class="contract-card' + (done ? ' is-done' : '') + '">' +
        '<div class="m-row"><strong>' + esc(dc.titolo) + '</strong><span class="pill-gold">+' + oro + ' Oro · +' + xp + ' XP</span></div>' +
        '<div class="muted" style="font-size:11px">Zona: <b>' + esc(dc.zona) + '</b> · Nemici: ' + dc.nemici.length + ' (Lv.' + lv + ')</div>' +
        '<div style="font-size:12.5px">' + esc(dc.desc) + '</div>' +
        (done
          ? '<span class="owned-pill">✓ Completato oggi</span>'
          : '<button type="button" class="btn-crimson" data-dc-go="' + dc.id + '">⚔ Accetta Incarico (8 ENE)</button>') +
      '</div>';
    }).join('');

    openModal('📜 Incarichi Giornalieri (Farm Oro & EXP)', head + cards);

    if ($('dc-claim-bonus')) $('dc-claim-bonus').onclick = () => {
      state.dailyContractsState.bonusClaimed = true;
      state.stats.oro += 150;
      awardXp(120);
      sfx('win'); toast('🏆 Bonus 3/3 riscosso: +150 Oro & +120 XP!');
      autoSave(); renderHud(); openDailyContractsModal();
    };
    $('modal-body').querySelectorAll('[data-dc-go]').forEach(b => b.onclick = () => {
      if ((state.stats.ene || 0) < 10) {
        openActivityBlockedModal('Energia Bassa per l\'Incarico', 'Ti servono almeno **10% ENE** per partire per un incarico giornaliero.', { needEne: true, retryFn: openDailyContractsModal });
        return;
      }
      const dc = todays.find(x => x.id === b.dataset.dcGo);
      if (!dc) return;
      const oro = Math.round(dc.oro_base + lv * 22);
      const xp = Math.round(dc.xp_base + lv * 18);
      const dynId = 'daily_' + dc.id;
      STORY.scontri[dynId] = {
        id: dynId,
        nome: dc.titolo,
        descrizione: dc.intro,
        nemici: dc.nemici.map(e => ({
          nome: e.nome, livello: lv, genere: e.genere || 'donna', ruolo: e.ruolo || 'Combattente',
          arma: e.arma || 'arma_coltello_vicolo', abiti: e.abiti || 'Coperto',
          hp_max: Math.round((dc.nemici.length > 1 ? 30 : 42) + lv * 11),
          libido_max: Math.round((dc.nemici.length > 1 ? 42 : 52) + lv * 8),
          atk: 8 + lv * 2, def: 4 + lv, erotic_pwr: 10 + lv * 2,
          debolezze: e.debolezze || ['Piacere'], resistenze: e.resistenze || []
        }))
      };
      PRELUDES[dynId] = {
        titolo: dc.titolo,
        tag: 'Incarico Giornaliero · ' + dc.zona,
        intro: dc.intro,
        dom_prose: 'Entri in scena senza esitare, imponendo la tua autorità fin dal primo passo: il bersaglio vacilla già sbilanciato!',
        sub_prose: 'Ti avvicini con uno sguardo lucido e provocante che accende immediatamente la tensione carnale dell\'incarico!',
        strike_prose: 'Senza perdere tempo in discorsi, scatti avanti brandendo **{W}** aprendo abiti e difese al primo colpo!'
      };
      closeModal();
      openCombatPrelude(dynId, { dailyContractMeta: { id: dc.id, titolo: dc.titolo, oro, xp } });
    });
  }

  // ---- FARMING 2: SESSIONI & SPETTACOLI SU COMMISSIONE DOM / SUB ----
  function openCommissionsModal(modeTab) {
    ensureV1State();
    const today = currentDayNumber();
    if (!state.commissionsState || state.commissionsState.day !== today) {
      state.commissionsState = { day: today, done: [] };
    }
    const tab = modeTab || (currentStance() === 'sub' ? 'sub' : 'dom');
    const aSet = activeSetOn(state);
    const doneIds = state.commissionsState.done || [];
    const list = (COMMISSIONS || []).filter(c => c.mode === tab);

    const tabsHtml = '<div class="m-tabs">' +
      '<button type="button" class="m-tab' + (tab === 'dom' ? ' active' : '') + '" data-ctab="dom">👑 Commissioni DOM (' + (COMMISSIONS || []).filter(c => c.mode === 'dom').length + ')</button>' +
      '<button type="button" class="m-tab' + (tab === 'sub' ? ' active' : '') + '" data-ctab="sub">🔥 Servizi SUB (' + (COMMISSIONS || []).filter(c => c.mode === 'sub').length + ')</button>' +
    '</div>';

    const headHtml = '<div class="m-card">' +
      '<div class="m-row"><strong>Sessioni Private &amp; Spettacoli su Commissione</strong><span class="pill-gold">' + (aSet ? '★ Set Bonus: ' + esc(aSet.def.nome) : 'Indossa un Set per +30% Oro!') + '</span></div>' +
      '<div class="muted" style="font-size:12px">Clienti privati pagano <b>Oro alto + EXP + Maestrie Dom/Sub (+48–55 XP)</b>. Ogni giorno le richieste si rinnovano!</div>' +
    '</div>';

    const cardsHtml = list.map(cm => {
      const done = doneIds.includes(cm.id);
      const hasSetMatch = aSet && (cm.set_bonus || []).includes(aSet.def.id);
      const lvMaster = tab === 'dom' ? pgDomLevel(cm.area) : pgSubLevel(cm.area);
      const estOro = Math.round(cm.oro * (1 + lvMaster * 0.08) * (hasSetMatch ? 1.3 : 1.0));
      return '<div class="contract-card' + (done ? ' is-done' : '') + '">' +
        '<div class="m-row"><strong>' + esc(cm.titolo) + '</strong><span class="pill-gold">~' + estOro + ' Oro · +' + cm.xp + ' XP · +' + cm.mastery_xp + ' ' + esc(cm.area.toUpperCase()) + '</span></div>' +
        '<div class="muted" style="font-size:11px">Cliente: <b>' + esc(preferMaleNpcs() ? cm.cliente.replace(/Contessa Beatrice/g, 'Conte Benedetto').replace(/Camilla, Ballerina/g, 'Camillo, Danzatore').replace(/Valeria, Capitana/g, 'Valerio, Capitano').replace(/Mistress Morgana/g, 'Master Malakor').replace(/Signora Evelina/g, 'Signor Eugenio') : cm.cliente) + '</b>' + (hasSetMatch ? ' · <b style="color:#fde68a">★ +30% Bonus Set Attivo!</b>' : '') + '</div>' +
        (done
          ? '<span class="owned-pill">✓ Sessione svolta oggi</span>'
          : '<button type="button" class="btn-crimson" data-com-open="' + cm.id + '">Apri Sessione (10 ENE)</button>') +
      '</div>';
    }).join('');

    openModal('👑🔥 Sessioni su Commissione (Oro & Maestrie)', tabsHtml + headHtml + cardsHtml);
    $('modal-body').querySelectorAll('[data-ctab]').forEach(b => b.onclick = () => openCommissionsModal(b.dataset.ctab));
    $('modal-body').querySelectorAll('[data-com-open]').forEach(b => b.onclick = () => {
      if ((state.stats.ene || 0) < 10) {
        openActivityBlockedModal('Troppo Esausto per la Sessione', 'Servono almeno **10% ENE** per una sessione su commissione.', { needEne: true, retryFn: () => openCommissionsModal(tab) });
        return;
      }
      const cm = (COMMISSIONS || []).find(x => x.id === b.dataset.comOpen);
      if (!cm) return;
      const hasSetMatch = aSet && (cm.set_bonus || []).includes(aSet.def.id);
      const lvMaster = cm.mode === 'dom' ? pgDomLevel(cm.area) : pgSubLevel(cm.area);
      const hasPortCom = ['fm_doppia', 'fm_pesante', 'fm_compatta', 'sucker_portatile'].some(id => bagQty(id) > 0);
      const baseOro = Math.round(cm.oro * (1 + lvMaster * 0.08) * (hasSetMatch ? 1.3 : 1.0) * (hasPortCom ? 1.35 : 1.0));

      openModal('✦ ' + cm.titolo,
        '<div class="m-card">' +
          '<div class="m-row"><strong>' + esc(cm.cliente) + '</strong><span class="pill-gold">' + (cm.mode === 'dom' ? '👑 DOM' : '🔥 SUB') + ' · Maestria ' + esc(cm.area.toUpperCase()) + '</span></div>' +
          (hasPortCom ? '<div class="owned-pill" style="align-self:flex-start">⚙ Macchinari Portatili in Borsa: +35% Paga Oro &amp; +1 Fluido raccolto nel Privé!</div>' : '') +
          '<div class="scene-desc" style="font-size:15px">' + fmtProse(cm.intro) + '</div>' +
        '</div>' +
        '<div class="m-card"><strong>Scegli come condurre la sessione</strong><div class="chip-row">' +
          cm.scelte.map((sc, idx) => '<button type="button" class="btn-crimson" data-com-pick="' + idx + '">' + esc(sc.label) + '</button>').join('') +
        '</div></div>'
      );
      $('modal-body').querySelectorAll('[data-com-pick]').forEach(pb => pb.onclick = () => {
        const sc = cm.scelte[parseInt(pb.dataset.comPick, 10)];
        if (!sc) return;
        const pay = Math.round(baseOro * (sc.oro_m || 1.0));
        state.commissionsState.done.push(cm.id);
        state.stats.oro += pay;
        state.stats.dom_sub = clamp(state.stats.dom_sub + (sc.ds || 0), -50, 50);
        advanceMinutes(45);
        spendEnergy(8, false);
        const badges = ['+' + pay + ' Oro'];
        awardXp(cm.xp, badges);
        if (cm.mode === 'dom') awardPgDomTrain(cm.area, cm.mastery_xp, badges);
        else awardPgSubTrain(cm.area, cm.mastery_xp, badges);
        if (hasSetMatch) badges.push('★ Bonus Set +30%');
        closeModal();
        sfx('win');
        setEvent(cm.titolo + ' — Completata', sc.prose, badges);
        autoSave(); renderHud();
      });
    });
  }

  function openViaggioModal() {
    if (!state) { openMenuModal(); return; }
    const quickGrid =
      '<div class="quick-menu-grid">' +
        '<button type="button" class="qm-btn" id="qm-mappa"><b>🗺</b><span>Mappa &amp; Viaggi</span></button>' +
        '<button type="button" class="qm-btn" id="qm-tenda"><b>⛺</b><span>Tenda &amp; Riposo</span></button>' +
        '<button type="button" class="qm-btn" id="qm-coll"><b>🏆</b><span>Galleria &amp; Trofei</span></button>' +
        '<button type="button" class="qm-btn" id="qm-rep"><b>⚖</b><span>Reputazione</span></button>' +
        '<button type="button" class="qm-btn" id="qm-skills"><b>⚡</b><span>Ramo Abilità</span></button>' +
        '<button type="button" class="qm-btn" id="qm-guide"><b>?</b><span>Guida Tattica</span></button>' +
      '</div>';
    const w = playerWeaponItem();
    const statusBox =
      '<div class="m-card">' +
        '<div class="m-row"><strong>📍 Posizione &amp; Assetto Attuale</strong><span class="pill-gold">' + esc(formatClock()) + ' · ' + esc(currentPhaseName()) + '</span></div>' +
        '<div class="muted" style="font-size:12px">Hub: <b>' + esc(STORY.hubs[state.hub] ? STORY.hubs[state.hub].nome : state.hub) + '</b> · Arma: <b>' + esc(w ? w.nome : 'Mani nude') + '</b> · Stance: <b>' + esc(stanceLabel(currentStance())) + '</b></div>' +
      '</div>';
    openModal('🗺 Viaggio, Tenda, Reputazione & Galleria', quickGrid + statusBox);
    if ($('qm-mappa')) $('qm-mappa').onclick = () => openMapModal();
    if ($('qm-tenda')) $('qm-tenda').onclick = () => openTendaModal();
    if ($('qm-coll')) $('qm-coll').onclick = () => openCollectiblesModal('galleria');
    if ($('qm-rep')) $('qm-rep').onclick = () => openRepModal();
    if ($('qm-skills')) $('qm-skills').onclick = () => openSkillTreeModal();
    if ($('qm-guide')) $('qm-guide').onclick = () => openGuideModal();
  }

  function openMenuModal() {
    let slots = {};
    try { slots = JSON.parse(localStorage.getItem(SAVE_SLOTS) || '{}'); } catch (_) {}
    const slotHtml = [1, 2, 3].map(n => {
      const s = slots[n];
      return '<div class="m-row"><span>Slot ' + n + ': ' + (s ? esc(s.nome) + ' (Lv.' + s.stats.lv + ')' : 'Vuoto') + '</span><div class="chip-row">' +
        (state ? '<button type="button" class="btn-sm" data-sv="' + n + '">Salva</button>' : '') +
        (s ? '<button type="button" class="btn-sm ok" data-ld="' + n + '">Carica</button>' : '') +
      '</div></div>';
    }).join('');

    const sbSess = sbGetSession();
    const cloudHtml = sbSess && sbSess.user
      ? '<div class="cloud-card">' +
          '<div class="m-row"><strong>☁ Cloud Sync (Supabase)</strong><span class="pill-gold">' + esc(sbSess.user.email || 'Connesso') + '</span></div>' +
          '<div class="cloud-status" id="cl-status">Stato: ' + esc(cloudStatusText) + '</div>' +
          '<div class="chip-row">' +
            '<button type="button" class="btn-sm ok" id="cl-push">⬆ Salva su Cloud</button>' +
            '<button type="button" class="btn-sm" id="cl-pull">⬇ Scarica da Cloud</button>' +
            '<button type="button" class="btn-sm" id="cl-open-acc">Profilo</button>' +
            '<button type="button" class="btn-sm danger" id="cl-logout">Esci</button>' +
          '</div>' +
        '</div>'
      : '<div class="cloud-card">' +
          '<div class="m-row"><strong>☁ Cloud Sync (Supabase)</strong><span class="pill-muted">Offline</span></div>' +
          '<div class="muted" style="font-size:11.5px">Sincronizza Auto-Save, Slot, Galleria/Trofei e Impostazioni tra PC e telefono.</div>' +
          '<input type="email" id="cl-email" class="cloud-input" placeholder="Email account">' +
          '<input type="password" id="cl-pass" class="cloud-input" placeholder="Password (min. 6 caratteri)">' +
          '<div class="chip-row">' +
            '<button type="button" class="btn-crimson" id="cl-login">Accedi</button>' +
            '<button type="button" class="btn-sm ok" id="cl-signup">Registrati</button>' +
            '<button type="button" class="btn-sm" id="cl-open-acc-full">Recupera Password</button>' +
          '</div>' +
          '<div class="cloud-status" id="cl-status"></div>' +
        '</div>';

    const sysHtml = state ? '<div class="m-card"><strong>⚙ Sistema &amp; File di Salvataggio</strong><div class="chip-row">' +
      '<button type="button" class="btn-sm ok" id="btn-ingame-settings">⚙ Impostazioni (Video/Audio)</button>' +
      '<button type="button" class="btn-sm" id="btn-export-save">⬇ Esporta .JSON</button>' +
      '<button type="button" class="btn-sm" id="btn-import-save">⬆ Importa .JSON</button>' +
      '<input type="file" id="in-import-file" accept=".json" class="hidden">' +
      '<button type="button" class="btn-sm danger" id="btn-back-title">Schermata Principale</button>' +
    '</div></div>' : '';

    const cheatHtml = state ? '<div class="m-card"><strong>⚡ Pannello Cheat &amp; Test Rapido</strong><div class="cheat-grid">' +
      '<button type="button" class="btn-sm" data-mod="oro">💰 +500 Oro</button>' +
      '<button type="button" class="btn-sm" data-mod="oro2500">💎 +2.500 Oro</button>' +
      '<button type="button" class="btn-sm ok" data-mod="hp">❤ Full HP/MP/ENE 100%</button>' +
      '<button type="button" class="btn-sm" data-mod="clean">🔓 Azzera Voglia &amp; Vincoli</button>' +
      '<button type="button" class="btn-sm" data-mod="lv">⭐ +1 Livello</button>' +
      '<button type="button" class="btn-sm" data-mod="dom_xp">👑 +100 XP tutte Maestrie Dom</button>' +
      '<button type="button" class="btn-sm" data-mod="sub_xp">🔥 +100 XP tutte Maestrie Sub</button>' +
      '<button type="button" class="btn-sm" data-mod="phase">🌓 Giorno ↔ Notte</button>' +
      '<button type="button" class="btn-sm" data-mod="nextday">📅 +1 Giorno (Rotazioni &amp; Rendite)</button>' +
      '<button type="button" class="btn-sm" data-mod="hubs">🗺 Sblocca Tutti gli Hub</button>' +
      '<button type="button" class="btn-sm" data-mod="kit">🎒 Kit Tenda &amp; Attrezzi</button>' +
      '<button type="button" class="btn-sm" data-mod="weapons">⚔ Kit 5 Armi (1/cat.)</button>' +
      '<button type="button" class="btn-sm" data-mod="testsets">👗 Kit Set (Latex + Strap-on)</button>' +
      '<button type="button" class="btn-sm ok" data-mod="pa10">⚡ +10 Punti Abilità (PA)</button>' +
      '<button type="button" class="btn-sm" data-mod="lv5">⭐ +5 Livelli (Curva Lv.50)</button>' +
      '<button type="button" class="btn-sm pink" data-mod="sera_shift">🦇 Ruota Forma Sera</button>' +
      '<button type="button" class="btn-sm" data-mod="fem25">🎀 +25% Femminilizzazione</button>' +
      '<button type="button" class="btn-sm ok" data-mod="pierce_all">💎 Tutti i Piercing Guariti</button>' +
      '<button type="button" class="btn-sm pink" data-mod="kit_cast">🔒 Kit Castità &amp; Femboy</button>' +
      '<button type="button" class="btn-sm" data-mod="kit_mach">⚙ Kit Fuck Machine, Sucker &amp; Lub.</button>' +
      '<button type="button" class="btn-sm" data-mod="kit_dom_m">👑 Kit Dom Uomo (Leather+Inq.)</button>' +
      '<button type="button" class="btn-sm pink" data-mod="kit_fb">🎀 Kit Femboy Principessa</button>' +
      '<button type="button" class="btn-sm" data-mod="kit_hucow">🐄 Kit Hucow / Toro &amp; Gimp</button>' +
      '<button type="button" class="btn-sm danger" data-mod="sim_rip">🧵 Test Abito Strappato</button>' +
      '<button type="button" class="btn-sm ok" data-mod="rel_max">💋 Max Intesa Ottavia &amp; Vespera</button>' +
      '<button type="button" class="btn-sm ok" data-mod="tenuta5">🏛 Sblocca Tenuta #5 + Tutte Stanze</button>' +
      '<button type="button" class="btn-sm" data-mod="fluids3">🧪 +3 Ogni Fluido</button>' +
      '<button type="button" class="btn-sm pink" data-mod="open_asta">🔨 Apri Asta Clandestina Ora</button>' +
      '<button type="button" class="btn-sm" data-mod="meteo_rot">🌦 Cambia Meteo</button>' +
      '<button type="button" class="btn-sm ok" data-mod="add_subs6">⛓ +6 Sub Varie (D/U/FB/Futa)</button>' +
      '<button type="button" class="btn-sm pink" data-mod="open_sandbox">🔥 Apri Sessione Privata Sandbox</button>' +
      '<button type="button" class="btn-sm ok" data-mod="mega_v2">🚀 MEGA TEST v2.0 (Tutto Sbloccato!)</button>' +
      '<button type="button" class="btn-sm pink" data-mod="sera_max">✦ Max Fiducia &amp; Dom Sera</button>' +
    '</div></div>' : '';

    openModal('☰ Sistema, Cloud, Salvataggi & Cheat', cloudHtml + '<div class="m-card"><strong>💾 Slot Manuali</strong>' + slotHtml + '</div>' + sysHtml + cheatHtml);

    if ($('cl-login')) $('cl-login').onclick = async () => {
      const em = ($('cl-email').value || '').trim(), pw = $('cl-pass').value || '';
      if (!em || pw.length < 6) { toast('Inserisci email valida e password di almeno 6 caratteri.'); return; }
      try {
        await sbAuthRequest('/auth/v1/token?grant_type=password', em, pw);
        toast('☁ Accesso effettuato!');
        openMenuModal();
        const remote = await cloudPull(true);
        if (remote && remote.updated_at && (!state || !state.updatedAt || new Date(remote.updated_at) > new Date(state.updatedAt))) {
          if (confirm('Trovato un salvataggio Cloud più recente (' + new Date(remote.updated_at).toLocaleString('it-IT') + '). Vuoi scaricarlo ora?')) {
            applyCloudBundle(remote.save_data);
            toast('☁ Partita allineata al Cloud!');
          }
        }
      } catch (e) { toast('Errore login: ' + e.message); if ($('cl-status')) $('cl-status').textContent = e.message; }
    };
    if ($('cl-signup')) $('cl-signup').onclick = async () => {
      const em = ($('cl-email').value || '').trim(), pw = $('cl-pass').value || '';
      if (!em || pw.length < 6) { toast('Inserisci email valida e password di almeno 6 caratteri.'); return; }
      try {
        await sbAuthRequest('/auth/v1/signup', em, pw);
        toast('☁ Account creato e connesso!');
        if (state) await cloudPush(true);
        openMenuModal();
      } catch (e) { toast('Errore registrazione: ' + e.message); if ($('cl-status')) $('cl-status').textContent = e.message; }
    };
    if ($('cl-push')) $('cl-push').onclick = async () => { await cloudPush(false); if ($('cl-status')) $('cl-status').textContent = 'Stato: ' + cloudStatusText; };
    if ($('cl-pull')) $('cl-pull').onclick = async () => { await cloudPull(false); };
    if ($('cl-open-acc')) $('cl-open-acc').onclick = () => { closeModal(); openAccountScreen('profile'); };
    if ($('cl-open-acc-full')) $('cl-open-acc-full').onclick = () => { closeModal(); openAccountScreen('recover'); };
    if ($('cl-logout')) $('cl-logout').onclick = () => { sbSetSession(null); cloudStatusText = 'Disconnesso'; toast('Disconnesso dal Cloud.'); openMenuModal(); };

    $('modal-body').querySelectorAll('[data-sv]').forEach(b => b.onclick = () => {
      slots[b.dataset.sv] = clone(state);
      localStorage.setItem(SAVE_SLOTS, JSON.stringify(slots));
      toast('Salvato in Slot ' + b.dataset.sv);
      openMenuModal();
    });
    $('modal-body').querySelectorAll('[data-ld]').forEach(b => b.onclick = () => {
      state = clone(slots[b.dataset.ld]);
      ensureV1State();
      autoSave(); closeModal(); enterGame();
      toast('Caricato Slot ' + b.dataset.ld);
    });
    $('modal-body').querySelectorAll('[data-mod]').forEach(b => b.onclick = () => {
      const m = b.dataset.mod;
      if (m === 'oro') { state.stats.oro += 500; toast('+500 Oro!'); }
      else if (m === 'oro2500') { state.stats.oro += 2500; toast('+2.500 Oro!'); }
      else if (m === 'hp') {
        state.stats.hp = state.stats.hp_max;
        state.stats.mp = state.stats.mp_max;
        state.stats.ene = state.stats.ene_max || 100;
        if (state.survival) { state.survival.stanchezza = 0; state.survival.sazieta = 100; state.survival.igiene = 100; }
        toast('Full HP, MP, ENE 100%!');
      } else if (m === 'clean') {
        state.stats.libido = 0;
        state.chastityKeyHolder = null;
        if (state.sera) state.sera.clothesLock = null;
        ['bocca', 'polsi', 'caviglie', 'castita'].forEach(sl => {
          if (state.equip[sl]) { addBag(state.equip[sl], 1); state.equip[sl] = null; }
        });
        toast('Voglia azzerata e vincoli rimossi!');
      } else if (m === 'lv') { awardXp(state.stats.xpNext); }
      else if (m === 'dom_xp') {
        ['frusta', 'strappo', 'vincoli', 'comando', 'negazione', 'possesso'].forEach(a => awardPgDomTrain(a, 100));
        toast('👑 +100 XP a tutte le 6 Maestrie Dom!');
      } else if (m === 'sub_xp') {
        ['gola', 'anale', 'dolore', 'bondage', 'edging', 'servizio'].forEach(a => awardPgSubTrain(a, 100));
        toast('🔥 +100 XP a tutte le 6 Maestrie Sub!');
      } else if (m === 'phase') {
        state.clockMin = isNightTime() ? (11 * 60) : (22 * 60);
        state.phaseIdx = isNightTime() ? 3 : 1;
        toast(isNightTime() ? '🌙 Impostato su Notte (22:00)' : '☀ Impostato su Giorno (11:00)');
      } else if (m === 'nextday') {
        advanceMinutes(1440, true);
        toast('📅 Avanzato al Giorno ' + currentDayNumber() + '! Mercato Schiavi, Incarichi e Rendite Covo aggiornati!');
      } else if (m === 'hubs') {
        Object.keys(STORY.hubs || {}).forEach(hid => { if (!state.discoveredHubs.includes(hid)) state.discoveredHubs.push(hid); });
        state.hasSteppedOutside = true;
        toast('🗺 Tutti gli Hub sbloccati sulla Mappa!');
      } else if (m === 'kit') {
        ['zaino_rinforzato', 'corda_guinzaglio', 'corda_guinzaglio', 'tenda_viaggio', 'busto_rigido', 'finimenti_pony', 'bisacce_pony_doppie', 'maschera_pet', 'guanti_zampa', 'speculum_vaginale', 'speculum_anale', 'kit_enema', 'sonda_sounding', 'apribocca_metallo'].forEach(id => addBag(id, 1));
        toast('🎒 Kit Tenda & Attrezzi aggiunto!');
      } else if (m === 'weapons') {
        ['arma_daga_velluto', 'arma_sciabola_corsara', 'arma_scettro_ottone', 'arma_flogger_code', 'arma_artigli_ombra'].forEach(id => addBag(id, 1));
        toast('⚔ Kit 5 Armi (1 per categoria) aggiunto in Borsa!');
      } else if (m === 'testsets') {
        ['catsuit_latex', 'latex_intimo', 'latex_calze', 'latex_stivali', 'cappuccio_latex', 'strapon_doppio_xl', 'vibratore_farfalla', 'toy_polsiere_dom', 'toy_collare_padrone'].forEach(id => addBag(id, 1));
        toast('👗 Set Latex + 🔥 Set Strap-on aggiunti! Indossali da PG!');
      } else if (m === 'pa10') {
        state.skills.pa = (state.skills.pa || 0) + 10;
        toast('⚡ +10 Punti Abilità aggiunti!');
      } else if (m === 'lv5') {
        for (let i = 0; i < 5; i++) awardXp(state.stats.xpNext);
      } else if (m === 'sera_shift') {
        state.sera.sveglia = true;
        const allowed = seraAllowedForms();
        const nxt = allowed[(allowed.indexOf(ensureSeraDemonForm()) + 1) % allowed.length];
        state.sera.demonForm = nxt;
        state.sera.forma = state.sera.forma === 'umana' ? 'piccola' : 'umana';
        toast('🦇 Sera: ' + getSeraFormDef(nxt).bigLabel + ' (' + state.sera.forma + ')!');
      } else if (m === 'fem25') {
        state.fem = clamp((state.fem || 0) + 25, 0, 100);
        syncSkillTreeMutations(false);
        toast('🎀 Femminilizzazione: ' + state.fem + '%!');
      } else if (m === 'pierce_all') {
        ensurePiercingState(state);
        (PIERCINGS.items || []).filter(pd => isPiercingCompatible(pd, state)).forEach(pd => {
          state.piercings[pd.id] = { freshUntil: 0, estremo: !!pd.estremo };
        });
        toast('💎 Tutti i piercing compatibili applicati e GUARITI!');
      } else if (m === 'kit_cast') {
        ['gabbia_castita', 'gabbia_pa', 'gabbia_flat', 'gabbia_spiked', 'gabbia_fb_micro_rosa', 'gabbia_fb_cristallo', 'gabbia_fb_plug', 'cintura_retro_aperto', 'cintura_plug_fisso', 'scudo_castita'].forEach(id => addBag(id, 1));
        toast('🔒 Kit Castità, Gabbiette Femboy & Scudo aggiunti!');
      } else if (m === 'kit_mach') {
        ['fm_compatta', 'fm_doppia', 'sucker_portatile', 'pompa_seno', 'pompa_cazzo', 'lub_olio_base', 'lubrificante_alchemico', 'lub_gel_afrodisiaco'].forEach(id => addBag(id, 1));
        toast('⚙ Fuck Machine, Sucker, Pompe & 3 Lubrificanti aggiunti!');
      } else if (m === 'kit_dom_m') {
        ['lm_giacca', 'lm_jock', 'lm_chaps', 'lm_stivali', 'lm_guanti', 'inq_soprabito', 'inq_pantaloni', 'inq_stivali', 'inq_gorgiera', 'ext_cappotto_ossidiana'].forEach(id => addBag(id, 1));
        toast('👑 Kit Dom Uomo (Signore del Cuoio + Inquisitore) aggiunto!');
      } else if (m === 'kit_fb') {
        ['fbp_abito', 'fbp_intimo', 'fbp_calze', 'fbp_scarpe', 'fbp_diadema', 'fbg_top', 'fbg_calze', 'gabbia_fb_micro_rosa', 'gabbia_fb_cristallo'].forEach(id => addBag(id, 1));
        toast('🎀 Kit Femboy Sissy Principessa + Gabbiette aggiunto!');
      } else if (m === 'kit_hucow') {
        ['hcw_imbrac', 'hcw_intimo', 'hcw_corna', 'hcw_campanaccio', 'hcw_coda', 'hcb_harness', 'hcb_jock', 'gmp_tuta', 'gmp_cappuccio'].forEach(id => addBag(id, 1));
        toast('🐄 Kit Hucow / Toro & Gimp aggiunto!');
      } else if (m === 'sim_rip') {
        ensureDamageState();
        if (state.equip.torace) { state.damagedEquip.torace = true; toast('🧵 Torace marcato Strappato! Apri Sarto o Covo!'); }
        else toast('Indossa prima un abito sul Torace per testare lo strappo!');
      } else if (m === 'rel_max') {
        if (!state.ottavia) state.ottavia = { affetto: 100, dom_rel: 0, stage: 0 };
        state.ottavia.affetto = 100;
        state.vesperaAff = 100;
        toast('💋 Intesa al 100% con ' + adaptNpcText('Ottavia') + ' e ' + adaptNpcText('Vespera') + '!');
      } else if (m === 'tenuta5') {
        ensureStep5State();
        addFlag('covo_sbloccato');
        state.covo.tier = 'tenuta_ossidiana';
        state.covo.totalPaid = 2200;
        state.covo.stanze = ['celle', 'alcova', 'stanza_bdsm', 'stalla_hucow', 'sala_specchi', 'sala_clinica', 'sala_shibari', 'bagno_turco', 'laboratorio_alchemico', 'camera_sospensioni', 'celle_isolamento', 'salone_vip', 'cortile_esposizione'];
        state.courtyard.built = (PROPERTIES.courtyard_structures || []).map(x => x.id);
        toast('🏛 Tenuta d\'Ossidiana (#5), tutte le 13 stanze e le 6 strutture Cortile sbloccate!');
      } else if (m === 'fluids3') {
        ensureStep5State();
        Object.keys(state.fluids).forEach(k => { state.fluids[k] = (state.fluids[k] || 0) + 3; });
        toast('🧪 +3 di ogni fluido aggiunti in Laboratorio!');
      } else if (m === 'open_asta') {
        ensureStep5State();
        state.auctionForceOpen = true;
        toast('🔨 Asta Clandestina forzata APERTA oggi!');
      } else if (m === 'meteo_rot') {
        ensureStep5State();
        const order = ['limpido', 'pioggia', 'nebbia', 'caldo'];
        state.weather = order[(order.indexOf(state.weather || 'limpido') + 1) % order.length];
        toast('🌦 Meteo: ' + currentWeatherObj().nome + '!');
      } else if (m === 'add_subs6') {
        const picks = ['sch_dalia', 'sch_marco', 'sch_angel', 'sch_lilith', 'sch_chloe', 'sch_greta'];
        let added = 0;
        for (const sid of picks) {
          if ((state.prigioniere || []).some(p => p.id === sid)) continue;
          const src = (SLAVES_POOL || []).find(s => s.id === sid);
          if (src) {
            state.prigioniere.push(Object.assign(clone(src), { equip: Object.assign(emptyEquip(), src.equip_init || {}), mansione: 'taverna' }));
            added++;
          }
        }
        toast('⛓ Aggiunte +' + added + ' Sub varie (Hucow, Toro, Femboy, Futa, Greta Sarta)!');
      } else if (m === 'open_sandbox') {
        openPrivateSessionSetup('dom'); return;
      } else if (m === 'mega_v2') {
        ensureStep5State();
        state.stats.oro += 6000;
        for (let i = 0; i < 12; i++) awardXp(state.stats.xpNext);
        state.skills.pa = (state.skills.pa || 0) + 15;
        state.sera.sveglia = true; state.sera.fiducia = 100; state.sera.dominio = 100;
        addFlag('covo_sbloccato');
        state.covo.tier = 'tenuta_ossidiana'; state.covo.totalPaid = 2200;
        state.covo.stanze = ['celle', 'alcova', 'stanza_bdsm', 'stalla_hucow', 'sala_specchi', 'sala_clinica', 'sala_shibari', 'bagno_turco', 'laboratorio_alchemico', 'camera_sospensioni', 'celle_isolamento', 'salone_vip', 'cortile_esposizione'];
        state.courtyard.built = (PROPERTIES.courtyard_structures || []).map(x => x.id);
        Object.keys(state.fluids).forEach(k => { state.fluids[k] = (state.fluids[k] || 0) + 5; });
        ['fm_doppia', 'sucker_portatile', 'pompa_seno', 'pompa_cazzo', 'lubrificante_alchemico', 'lub_gel_afrodisiaco', 'gabbia_fb_cristallo', 'gabbia_pa', 'scudo_castita', 'lm_giacca', 'fbp_abito', 'hcw_imbrac', 'zaino_rinforzato'].forEach(id => addToBaule(id, 1));
        ['sch_dalia', 'sch_marco', 'sch_angel', 'sch_lilith', 'sch_chloe', 'sch_greta'].forEach(sid => {
          if (!state.prigioniere.some(p => p.id === sid)) {
            const src = (SLAVES_POOL || []).find(s => s.id === sid);
            if (src) state.prigioniere.push(Object.assign(clone(src), { equip: Object.assign(emptyEquip(), src.equip_init || {}), mansione: 'taverna' }));
          }
        });
        state.auctionForceOpen = true;
        toast('🚀 MEGA TEST v2.0 pronto: Lv+, +15 PA, +6000g, Tenuta #5, 6 Sub, Macchinari, Fluidi & Asta!');
      } else if (m === 'sera_max') {
        state.sera.sveglia = true;
        state.sera.fiducia = 100;
        state.sera.dominio = 100;
        toast('✦ Sera al 100% Fiducia e Dominio!');
      }
      autoSave(); renderHud(); if (!state.combat) renderHub();
    });
    if ($('btn-ingame-settings')) $('btn-ingame-settings').onclick = () => { openSettingsModal(); };
    if ($('btn-export-save')) $('btn-export-save').onclick = () => {
      if (!state) { toast('Nessuna partita attiva da esportare!'); return; }
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'kharven_save_' + (state.nome || 'pg').toLowerCase() + '.json';
      a.click();
      toast('Salvataggio esportato in .JSON!');
    };
    if ($('btn-import-save')) $('btn-import-save').onclick = () => $('in-import-file').click();
    if ($('in-import-file')) $('in-import-file').onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const parsed = JSON.parse(r.result);
          if (!parsed || !parsed.hub || !parsed.stats) throw new Error('File non valido');
          state = parsed; ensureV1State(); autoSave(); closeModal(); enterGame();
          toast('Salvataggio importato con successo!');
        } catch (err) { toast('Errore importazione: ' + err.message); }
      };
      r.readAsText(f);
    };
    if ($('btn-back-title')) $('btn-back-title').onclick = () => { closeModal(); showTitleScreen(); };
  }

  function setMobCombatTab(tab) {
    mobCombatTab = tab === 'log' ? 'log' : 'arena';
    const shell = $('screen-game');
    if (shell) shell.setAttribute('data-mob-ctab', mobCombatTab);
    document.querySelectorAll('[data-mct]').forEach(b => b.classList.toggle('active', b.dataset.mct === mobCombatTab));
    if (mobCombatTab === 'log') {
      const stg = $('hub-stage');
      if (stg) requestAnimationFrame(() => { stg.scrollTop = stg.scrollHeight; });
    } else {
      const stg = $('hub-stage');
      if (stg) stg.scrollTop = 0;
    }
  }

  function showTitleScreen() {
    $('screen-game').classList.add('hidden');
    $('screen-start').classList.add('hidden');
    $('screen-title').classList.remove('hidden');
    setMusic('title');
    refreshContinue();
  }

  function showCreateScreen() {
    $('screen-title').classList.add('hidden');
    $('screen-game').classList.add('hidden');
    $('screen-start').classList.remove('hidden');
    sfx('click');
  }

  function enterGame() {
    $('screen-title').classList.add('hidden');
    $('screen-start').classList.add('hidden');
    $('screen-game').classList.remove('hidden');
    activeEvent = null;
    if (window.innerWidth <= 860 && $('hud-collapsible')) {
      $('hud-collapsible').classList.add('is-folded');
      const tb = document.querySelector('.hub-topbar');
      if (tb) tb.classList.remove('is-drawer-open');
      if ($('mhm-chev')) $('mhm-chev').textContent = '▾';
    }
    setMusic(state && state.combat ? 'combat' : 'hub');
    renderHub();
  }

  function refreshContinue() {
    try {
      const raw = localStorage.getItem(SAVE_AUTO);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.v === 9 && s.hub) {
          const meta = s.nome + ' · Lv.' + s.stats.lv + ' · ' + (STORY.hubs[s.hub] ? STORY.hubs[s.hub].nome : '');
          if ($('continue-wrap')) $('continue-wrap').classList.remove('hidden');
          if ($('continue-meta')) $('continue-meta').textContent = meta;
          if ($('btn-title-continue')) $('btn-title-continue').classList.remove('hidden');
          if ($('title-continue-meta')) $('title-continue-meta').textContent = meta;
          return;
        }
      }
    } catch (_) {}
    if ($('continue-wrap')) $('continue-wrap').classList.add('hidden');
    if ($('btn-title-continue')) $('btn-title-continue').classList.add('hidden');
  }

  async function init() {
    loadSettings();
    // Unlock Web Audio smoothly on very first user gesture anywhere
    const unlockOnce = () => {
      if (window.KharvenAudio) {
        window.KharvenAudio.unlock();
        applySettings();
      }
      document.removeEventListener('pointerdown', unlockOnce);
      document.removeEventListener('keydown', unlockOnce);
    };
    document.addEventListener('pointerdown', unlockOnce);
    document.addEventListener('keydown', unlockOnce);

    try {
      const [catR, stR, scR, ndR, emR, encR, trR, smR, dmR, prR, clLayR, slvR, dcR, comR, skR, sdR, nsR, cncR, prcR, csvR, csrR, propR, dgR, psR, bnR, clR, nlR] = await Promise.all([
        fetch('data/catalog.json?v=2.0.0'),
        fetch('data/story_ch1.json?v=2.0.0'),
        fetch('data/scenes.json?v=2.0.0'),
        fetch('data/story_nodes.json?v=2.0.0'),
        fetch('data/enemy_moves.json?v=2.0.0'),
        fetch('data/encounters.json?v=2.0.0'),
        fetch('data/training.json?v=2.0.0'),
        fetch('data/sub_moves.json?v=2.0.0'),
        fetch('data/dom_moves.json?v=2.0.0'),
        fetch('data/preludes.json?v=2.0.0'),
        fetch('data/combat_layers.json?v=2.0.0'),
        fetch('data/slaves_pool.json?v=2.0.0'),
        fetch('data/daily_contracts.json?v=2.0.0'),
        fetch('data/commissions.json?v=2.0.0'),
        fetch('data/skills_tree.json?v=2.0.0'),
        fetch('data/sera_demon.json?v=2.0.0'),
        fetch('data/nonsex_enemy_moves.json?v=2.0.0'),
        fetch('data/cnc_defeats.json?v=2.0.0'),
        fetch('data/piercings.json?v=2.0.0'),
        fetch('data/clinic_sub_visits.json?v=2.0.0'),
        fetch('data/clinic_services.json?v=2.0.0'),
        fetch('data/properties.json?v=2.0.0'),
        fetch('data/dungeons.json?v=2.0.0'),
        fetch('data/private_sessions.json?v=2.0.0'),
        fetch('data/bounties.json?v=2.0.0'),
        fetch('data/clinic_procedures.json?v=2.0.0'),
        fetch('data/nightlife.json?v=2.0.0')
      ]);
      CATALOG = await catR.json();
      CATALOG.forEach(it => { CAT_MAP[it.id] = it; });
      STORY = await stR.json();
      SCENES = await scR.json();
      NODES = await ndR.json();
      ENEMY_MOVES = await emR.json();
      ENCOUNTERS = await encR.json();
      TRAINING = await trR.json();
      SUB_MOVES = await smR.json();
      SUB_MOVES_MAP = {};
      (SUB_MOVES.moves || []).forEach(m => { SUB_MOVES_MAP[m.id] = m; });
      DOM_MOVES = await dmR.json();
      DOM_MOVES_MAP = {};
      (DOM_MOVES.moves || []).forEach(m => { DOM_MOVES_MAP[m.id] = m; });
      PRELUDES = await prR.json();
      COMBAT_LAYERS = await clLayR.json();
      SLAVES_POOL = await slvR.json();
      DAILY_CONTRACTS = await dcR.json();
      COMMISSIONS = await comR.json();
      SKILLS_TREE = await skR.json();
      SERA_DEMON = await sdR.json();
      NONSEX_ENEMY_MOVES = await nsR.json();
      CNC_DEFEATS = await cncR.json();
      PIERCINGS = await prcR.json();
      CLINIC_SUB_VISITS = await csvR.json();
      CLINIC_SERVICES = await csrR.json();
      PROPERTIES = await propR.json();
      DUNGEONS_WORLD = await dgR.json();
      PRIVATE_SESSIONS = await psR.json();
      BOUNTIES = await bnR.json();
      if (BOUNTIES && BOUNTIES.nodes) Object.assign(NODES, BOUNTIES.nodes);
      if (BOUNTIES && BOUNTIES.scontri) Object.assign(STORY.scontri, BOUNTIES.scontri);
      CLINIC = await clR.json();
      NIGHTLIFE = await nlR.json();
      if (NIGHTLIFE && NIGHTLIFE.scontri) Object.assign(STORY.scontri, NIGHTLIFE.scontri);
    } catch (err) {
      document.body.innerHTML = '<div style="padding:24px;color:#fecdd3;font-family:sans-serif"><h3>Errore di caricamento</h3><p>Avvia il gioco tramite server locale (GitHub Pages, Vercel o Live Server), non da file://. Dettaglio: ' + esc(err.message) + '</p></div>';
      return;
    }

    // Title Screen buttons
    $('btn-title-new').onclick = () => showCreateScreen();
    $('btn-title-continue').onclick = () => {
      sfx('click');
      try { state = JSON.parse(localStorage.getItem(SAVE_AUTO)); enterGame(); } catch (_) {}
    };
    $('btn-title-load').onclick = () => { sfx('click'); openMenuModal(); };
    $('btn-title-coll').onclick = () => { sfx('click'); openCollectiblesModal('galleria'); };
    $('btn-title-settings').onclick = () => { sfx('click'); openSettingsModal(); };
    $('btn-title-audio').onclick = () => {
      if (window.KharvenAudio) window.KharvenAudio.unlock();
      settings.muted = !settings.muted;
      saveSettings();
      if (!settings.muted) sfx('click');
    };

    // Character Creation buttons
    $('btn-back-to-title').onclick = () => { sfx('click'); showTitleScreen(); };
    $('btn-start-settings').onclick = () => { sfx('click'); openSettingsModal(); };

    const syncCortLabel = () => {
      const fcb = $('in-allow-femboy') ? $('in-allow-femboy').checked : true;
      const lbl = getCortigianoLabel(formGenere, fcb);
      if ($('cls-cort-lbl')) $('cls-cort-lbl').textContent = lbl.nome;
      if ($('cls-cort-sub')) $('cls-cort-sub').textContent = lbl.sub;
      renderClassDetails();
    };
    document.querySelectorAll('.seg-opt').forEach(b => b.onclick = () => {
      sfx('click');
      const grp = b.parentNode.dataset.seg;
      b.parentNode.querySelectorAll('.seg-opt').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      if (grp === 'genere') formGenere = b.dataset.val;
      if (grp === 'orientamento') formOrient = b.dataset.val;
      if (grp === 'attrazione') formAttr = b.dataset.val;
      if (formGenere === 'futa' && $('in-allow-futa')) $('in-allow-futa').checked = true;
      syncCortLabel();
    });
    if ($('in-allow-femboy')) $('in-allow-femboy').onchange = syncCortLabel;
    document.querySelectorAll('.cls-card').forEach(b => b.onclick = () => {
      sfx('click');
      document.querySelectorAll('.cls-card').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      formCls = b.dataset.cls;
      renderClassDetails();
    });
    renderClassDetails();

    // Clickable Topbar Stats, ? Guide, and Sera Bar
    document.querySelectorAll('[data-stat]').forEach(el => {
      el.onclick = () => { if (state) { sfx('click'); openStatModal(el.dataset.stat); } };
    });
    if ($('btn-guide-hint')) $('btn-guide-hint').onclick = () => { if (state) { sfx('click'); openGuideModal(); } };
    if ($('btn-skills-pill')) $('btn-skills-pill').onclick = () => { if (state) { sfx('click'); openSkillTreeModal(); } };
    if ($('btn-rep-pill')) $('btn-rep-pill').onclick = () => { if (state) { sfx('click'); openRepModal(); } };
    if ($('sera-bar')) $('sera-bar').onclick = () => { if (state) { sfx('click'); openSeraProfileModal(); } };
    const toggleMobileHudDrawer = () => {
      const hc = $('hud-collapsible');
      if (!hc) return;
      const folded = hc.classList.toggle('is-folded');
      const tb = document.querySelector('.hub-topbar');
      if (tb) tb.classList.toggle('is-drawer-open', !folded);
      if ($('btn-toggle-stats')) $('btn-toggle-stats').textContent = folded ? '▸' : '▾';
      if ($('mhm-chev')) $('mhm-chev').textContent = folded ? '▾' : '▴';
    };
    if ($('btn-toggle-stats')) $('btn-toggle-stats').onclick = toggleMobileHudDrawer;
    if ($('mob-hud-mini')) $('mob-hud-mini').onclick = () => { sfx('click'); toggleMobileHudDrawer(); };
    if ($('btn-mob-deck-toggle')) $('btn-mob-deck-toggle').onclick = () => {
      const pc = $('panel-combat');
      if (!pc) return;
      const folded = pc.classList.toggle('is-deck-folded');
      $('btn-mob-deck-toggle').textContent = folded ? '▴ Mostra Mosse' : '▾ Riduci Comandi';
      sfx('click');
    };
    document.querySelectorAll('[data-mct]').forEach(b => {
      b.onclick = () => { sfx('click'); setMobCombatTab(b.dataset.mct); };
    });


    $('form-new-game').onsubmit = (e) => {
      e.preventDefault();
      const hasSave = !!localStorage.getItem(SAVE_AUTO);
      if (hasSave) {
        if (!confirm('Esiste già una partita salvata in Auto-Save. Vuoi davvero iniziare una Nuova Partita e sovrascriverla?')) return;
        if (!confirm('Conferma finale: il salvataggio automatico attuale verrà sostituito. Procedere?')) return;
      }
      sfx('win');
      state = freshState({
        nome: $('in-name').value,
        genere: formGenere,
        orient: formOrient,
        attrazione: formAttr,
        cnc: $('in-cnc') ? $('in-cnc').checked : false,
        allowFemboy: $('in-allow-femboy') ? $('in-allow-femboy').checked : true,
        allowFuta: $('in-allow-futa') ? $('in-allow-futa').checked : false,
        classe: formCls
      });
      autoSave();
      enterGame();
    };
    $('btn-continue').onclick = () => {
      sfx('click');
      try { state = JSON.parse(localStorage.getItem(SAVE_AUTO)); enterGame(); } catch (_) {}
    };
    $('btn-modal-close').onclick = () => { sfx('click'); closeModal(); };
    $('modal-backdrop').onclick = (e) => { if (e.target === $('modal-backdrop')) closeModal(); };

    document.querySelectorAll('[data-modal]').forEach(b => b.onclick = () => {
      sfx('click');
      const m = b.dataset.modal;
      if (m === 'equip_pg') openEquipModal('pg', null);
      else if (m === 'prigioniere') openPrisonersModal();
      else if (m === 'tenda') openTendaModal();
      else if (m === 'borsa') openBagModal();
      else if (m === 'mappa') openMapModal();
      else if (m === 'collezionabili') openCollectiblesModal('galleria');
      else if (m === 'viaggio') openViaggioModal();
      else if (m === 'menu') openMenuModal();
    });

    if ($('btn-title-account')) $('btn-title-account').onclick = () => { sfx('click'); openAccountScreen(); };
    if ($('btn-account-back')) $('btn-account-back').onclick = () => { sfx('click'); closeAccountScreen(); };
    if ($('acc-go-recover')) $('acc-go-recover').onclick = () => { sfx('click'); setAccountView('recover'); };
    if ($('acc-back-login')) $('acc-back-login').onclick = () => { sfx('click'); setAccountView('login'); };
    document.querySelectorAll('[data-acc-tab]').forEach(b => b.onclick = () => {
      sfx('click'); setAccountView(b.dataset.accTab);
    });
    if ($('acc-view-login')) $('acc-view-login').onsubmit = async (e) => {
      e.preventDefault();
      const em = ($('acc-login-email').value || '').trim();
      const pw = $('acc-login-pass').value || '';
      setAccMsg('Accesso in corso...', '');
      try {
        await sbAuthRequest('/auth/v1/token?grant_type=password', em, pw);
        setAccMsg('Accesso effettuato! Verifica salvataggi Cloud...', 'ok');
        const remote = await cloudPull(true);
        if (remote && remote.updated_at && (!state || !state.updatedAt || new Date(remote.updated_at) > new Date(state.updatedAt))) {
          if (confirm('Trovato un salvataggio Cloud più recente (' + new Date(remote.updated_at).toLocaleString('it-IT') + '). Vuoi scaricarlo ora?')) {
            applyCloudBundle(remote.save_data);
            toast('☁ Partita allineata al Cloud!');
          }
        }
        setAccountView('profile');
        updateTitleAccountLabel();
      } catch (err) {
        setAccMsg(err.message || 'Credenziali non valide.', 'err');
      }
    };
    if ($('acc-view-signup')) $('acc-view-signup').onsubmit = async (e) => {
      e.preventDefault();
      const em = ($('acc-signup-email').value || '').trim();
      const pw = $('acc-signup-pass').value || '';
      const pw2 = $('acc-signup-pass2').value || '';
      if (pw !== pw2) { setAccMsg('Le due password non coincidono.', 'err'); return; }
      setAccMsg('Creazione profilo...', '');
      try {
        await sbAuthRequest('/auth/v1/signup', em, pw);
        if (state) await cloudPush(true);
        setAccMsg('Profilo creato e connesso al Cloud!', 'ok');
        setAccountView('profile');
        updateTitleAccountLabel();
      } catch (err) {
        setAccMsg(err.message || 'Impossibile creare il profilo.', 'err');
      }
    };
    if ($('acc-view-recover')) $('acc-view-recover').onsubmit = async (e) => {
      e.preventDefault();
      const em = ($('acc-recover-email').value || '').trim();
      setAccMsg('Invio email di recupero...', '');
      try {
        await sbRecoverPassword(em);
        setAccMsg('Email inviata! Controlla la posta (anche Spam) e apri il link per impostare la nuova password.', 'ok');
      } catch (err) {
        setAccMsg(err.message || 'Errore durante l\'invio.', 'err');
      }
    };
    if ($('acc-view-reset')) $('acc-view-reset').onsubmit = async (e) => {
      e.preventDefault();
      const pw = $('acc-reset-pass').value || '';
      const pw2 = $('acc-reset-pass2').value || '';
      if (pw !== pw2) { setAccMsg('Le due password non coincidono.', 'err'); return; }
      setAccMsg('Aggiornamento password...', '');
      try {
        await sbUpdatePassword(pw, recoveryAccessToken);
        recoveryAccessToken = null;
        setAccMsg('Password aggiornata con successo! Ora puoi accedere.', 'ok');
        setTimeout(() => setAccountView('login'), 900);
      } catch (err) {
        setAccMsg(err.message || 'Impossibile aggiornare la password.', 'err');
      }
    };
    if ($('acc-btn-push')) $('acc-btn-push').onclick = async () => {
      await cloudPush(false);
      if ($('acc-profile-status')) $('acc-profile-status').textContent = 'Stato: ' + cloudStatusText;
    };
    if ($('acc-btn-pull')) $('acc-btn-pull').onclick = async () => {
      await cloudPull(false);
      if ($('acc-profile-status')) $('acc-profile-status').textContent = 'Stato: ' + cloudStatusText;
    };
    if ($('acc-btn-logout')) $('acc-btn-logout').onclick = () => {
      sbSetSession(null);
      cloudStatusText = 'Disconnesso';
      updateTitleAccountLabel();
      setAccountView('login');
      setAccMsg('Disconnesso dal Cloud.', '');
    };
    updateTitleAccountLabel();
    checkRecoveryHashOnLoad();

    showTitleScreen();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  init();
})();
