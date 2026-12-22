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
      '</div>';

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
  }


  const CLASSES = {
    ombra:     { nome: 'Ombra dei Canali',      hp: 95,  mp: 35, atk: 10, def: 7,  mag: 7,  res: 8,  spd: 13, ep: 12,
                 desc: 'Rapido, sfuggente e seducente. Alta Agilità (SPD) per fuggire dagli scontri multipli e spezzare le prese, con ottimo Erotic Power per piegare i nemici col piacere.' },
    cavaliere: { nome: 'Cavaliere d\'Ossidiana', hp: 125, mp: 25, atk: 14, def: 11, mag: 5,  res: 8,  spd: 7,  ep: 8,
                 desc: 'Guerriero corazzato costruito per reggere gli scontri 1 vs 2 e 1 vs 3. Massimi HP, Attacco e Difesa: il più solido all\'inizio per ripulire la Taverna e il Magazzino.' },
    arcanista: { nome: 'Arcanista del Marchio', hp: 88,  mp: 60, atk: 6,  def: 6,  mag: 15, res: 11, spd: 8,  ep: 10,
                 desc: 'Padrone del Marchio Spezzato: enorme riserva di Mana (MP) e Magia per incatenare i nemici con Catene d\'Ossidiana e Decreto del Trono prima che possano reagire.' },
    devoto:    { nome: 'Devoto delle Catene',   hp: 105, mp: 45, atk: 8,  def: 8,  mag: 9,  res: 12, spd: 7,  ep: 16,
                 desc: 'Specialista di BDSM, vincoli e resistenza alla Voglia. Parte con il più alto Erotic Power (EP 16) e RES 12: porta i nemici Al Culmine in pochissimi turni.' }
  };

  const SLOTS_DEF = [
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
  let mobCombatTab = 'arena';
  let state = null;
  let formGenere = 'uomo';
  let formOrient = 'switch';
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
    return esc(s)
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
    const cls = CLASSES[opts.classe] || CLASSES.ombra;
    const dsStart = opts.orient === 'dom' ? 15 : opts.orient === 'sub' ? -15 : 0;
    const eq = emptyEquip();
    eq.collo = 'collare_spezzato';
    unlockColl('reliquie', 'rel_collare');
    return {
      v: 9,
      nome: (opts.nome || 'Vesper').trim(),
      genere: opts.genere || 'uomo',
      orientamento: opts.orient || 'switch',
      classe: opts.classe || 'ombra',
      classe_nome: cls.nome,
      hub: STORY.meta.hub_iniziale,
      discoveredHubs: [STORY.meta.hub_iniziale],
      phaseIdx: 3, // Notte
      stats: {
        lv: 1, xp: 0, xpNext: 100,
        hp: cls.hp, hp_max: cls.hp,
        mp: cls.mp, mp_max: cls.mp,
        libido: 0, libido_max: 100,
        atk: cls.atk, def: cls.def, mag: cls.mag, res: cls.res, spd: cls.spd, ep: cls.ep,
        dom_sub: dsStart, oro: 35
      },
      survival: { stanchezza: 0, sazieta: 100, igiene: 95 },
      clockMin: 22 * 60 + 30, cycleAccum: 0, chastityKeyHolder: null,
      sera: { sveglia: false, fiducia: 15, dominio: 25, forma: 'fata', mood: 'Giocosa', lastEventTurn: 0, clothesLock: null, restraints: {}, pendingRevenge: null },
      equip: eq,
      bag: [
        { id: 'pozione_cura', qty: 1 },
        { id: 'razioni_viaggio', qty: 1 }
      ],
      baule: [],
      mosse: STORY.mosse_base.map(m => m.id),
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

  function bagQty(id) {
    const it = (state.bag || []).find(x => x.id === id);
    return it ? it.qty : 0;
  }
  function addBag(id, qty) {
    if (!id) return;
    const n = qty || 1;
    const ex = state.bag.find(x => x.id === id);
    if (ex) ex.qty += n;
    else state.bag.push({ id, qty: n });
  }
  function removeBag(id, qty) {
    const n = qty || 1;
    const idx = state.bag.findIndex(x => x.id === id);
    if (idx < 0) return false;
    state.bag[idx].qty -= n;
    if (state.bag[idx].qty <= 0) state.bag.splice(idx, 1);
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
    return { base: cap, ponyBonus, total: cap + ponyBonus, source };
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
    if (state.sera && !state.sera.mood) state.sera.mood = 'Giocosa';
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

  function advanceMinutes(mins) {
    ensureV1State();
    const add = mins || 30;
    state.totalMin = (state.totalMin || 0) + add;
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
      const eneRec = Math.round(hrs * (resting ? 20 : 11));
      if (eneRec > 0) p.energy = clamp(p.energy + eneRec, 0, 100);
      if (p.elasticity.anale > 0) p.elasticity.anale = Math.max(0, Math.round((p.elasticity.anale - decayAmt) * 10) / 10);
      if (p.elasticity.gola > 0) p.elasticity.gola = Math.max(0, Math.round((p.elasticity.gola - decayAmt) * 10) / 10);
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
    const disc = Math.min(0.20, Math.floor((state.rep.timore || 0) / 10) * 0.02);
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
      text: (cfg.mode === 'escort' ? '⛓ SCORTA AL GUINZAGLIO · RIENTRO A PIEDI' : '🏃 FUGA A PIEDI · VIAGGIO DI RITORNO')
    });
    const intro = cfg.mode === 'escort'
      ? 'Stringi bene la corda attorno al collo di **' + (state.escorting ? state.escorting.nome.split(',')[0] : 'la tua preda') + '** e imbocchi i vicoli nebbiosi del ritorno verso la Piazza. Devi percorrere **' + (cfg.steps || 2) + ' tratti a piedi** tenendola al guinzaglio tra gli sguardi di Kharven prima di chiuderla al sicuro nel tuo Covo!'
      : 'Riesci a sgusciare fuori dalla prigionia, ma sei ancora lontano dalla Piazza: devi ripercorrere **' + (cfg.steps || 2) + ' tratti a piedi** nei vicoli esattamente nello stato in cui sei ridott{o/a} — senza teletrasporto e col rischio di incontrare chiunque lungo la strada!';
    pushFeed({ kind: cfg.mode === 'escort' ? 'player' : 'enemy', title: 'Rientro da ' + (cfg.from || 'Spedizione'), text: intro });
    autoSave();
    renderHub();
  }

  function renderReturnJourneyPanel() {
    const rj = state.returnJourney;
    if (!rj) return;
    $('loc-zone').textContent = rj.mode === 'escort' ? 'SCORTA AL GUINZAGLIO' : 'FUGA A PIEDI';
    $('loc-title').textContent = 'Rientro da ' + rj.from + ' (' + (rj.totalSteps - rj.stepsLeft + 1) + '/' + rj.totalSteps + ')';
    $('loc-sub').textContent = rj.mode === 'escort'
      ? 'Stai trascinando ' + (state.escorting ? state.escorting.nome : 'una prigioniera') + ' verso la Piazza'
      : 'Ripercorri i vicoli nello stato in cui sei — nessun teletrasporto!';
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
      const pool = rj.mode === 'escort' ? ENCOUNTERS.escort_prisoner : (vuln ? ENCOUNTERS.return_vulnerable : ENCOUNTERS.general_travel);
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
    if (eff.libido) { state.stats.libido = clamp(state.stats.libido + eff.libido, 0, state.stats.libido_max); badges.push('+' + eff.libido + ' Voglia'); }
    if (eff.dom_sub) { state.stats.dom_sub = clamp(state.stats.dom_sub + eff.dom_sub, -50, 50); badges.push((eff.dom_sub > 0 ? '+' : '') + eff.dom_sub + ' Dom/Sub'); }
    if (eff.timore) { addRep(eff.timore, 0); badges.push((eff.timore > 0 ? '+' : '') + eff.timore + ' Timore'); }
    if (eff.preda) { addRep(0, eff.preda); badges.push((eff.preda > 0 ? '+' : '') + eff.preda + ' Preda'); }
    if (eff.sera_fiducia) { state.sera.fiducia = clamp(state.sera.fiducia + eff.sera_fiducia, 0, 100); badges.push('+' + eff.sera_fiducia + ' Fiducia Sera'); }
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
    if (state.returnJourney) continueAfterReturnStep();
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
    if (!p.areaLv) p.areaLv = { gola: 0, anale: 0, bondage: 0, impatto: 0, edging: 0, pet: 0, medical: 0 };
    if (!p.elasticity) p.elasticity = { gola: 0, anale: 0 };
    if (typeof p.sfinitaUntil !== 'number') p.sfinitaUntil = 0;
    if (!p.soreUntil) p.soreUntil = {};
    if (!p.equip) p.equip = emptyEquip();
    const prof = (TRAINING && TRAINING.sub_profiles && TRAINING.sub_profiles[p.id]) ? TRAINING.sub_profiles[p.id] : null;
    if (!p.affinities) p.affinities = prof ? prof.aff.slice() : ['gola', 'edging', 'impatto'];
    if (!p.limits) p.limits = prof ? prof.lim.slice() : ['anale', 'medical', 'pet'];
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
    if (k === 'ep') { if (state.sera.sveglia) extra += (state.sera.fiducia >= 50 ? 3 : 1); extra += (currentCovoTier().ep_bonus || 0); }
    return Math.max(1, baseVal + extra);
  }

  function addLog(txt) {
    if (!txt) return;
    state.cronaca.unshift('[' + PHASES[state.phaseIdx] + '] ' + txt);
    if (state.cronaca.length > 80) state.cronaca.pop();
  }

  function awardXp(n, badges) {
    if (!n) return;
    state.stats.xp += n;
    if (badges) badges.push('+' + n + ' XP');
    while (state.stats.xp >= state.stats.xpNext) {
      state.stats.xp -= state.stats.xpNext;
      state.stats.lv += 1;
      state.stats.xpNext = Math.round(state.stats.xpNext * 1.45);
      state.stats.hp_max += 12; state.stats.mp_max += 6;
      state.stats.hp = state.stats.hp_max; state.stats.mp = state.stats.mp_max;
      state.stats.atk += 2; state.stats.mag += 2; state.stats.ep += 2;
      if (badges) badges.push('LIVELLO ' + state.stats.lv + '!');
      toast('Sei salito al Livello ' + state.stats.lv + '!');
    }
  }

  function advanceTime(steps) { advanceMinutes((steps || 1) * 180); }

  function autoSave() {
    if (!state) return;
    state.updatedAt = new Date().toISOString();
    try { localStorage.setItem(SAVE_AUTO, JSON.stringify(state)); } catch (_) {}
  }


  // ---------------- V1.1 NARRATIVE PROSE ENGINE & ANTI-REPETITION ----------------
  function resolveGen(txt, genere) {
    if (!txt) return '';
    const g = genere || (state ? state.genere : 'uomo');
    return String(txt).replace(/\{([^{}\/]+)\/([^{}\/]+)\}/g, (_, m, f) => (g === 'donna' ? f : m));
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
    $('hud-time').textContent = formatClock() + ' · ' + currentPhaseName();
    const h = STORY.hubs[state.hub];
    $('hud-place').textContent = h ? h.nome : state.hub;

    $('st-hp').textContent = s.hp + '/' + s.hp_max;
    $('bar-hp').style.width = clamp((s.hp / s.hp_max) * 100, 0, 100) + '%';
    $('st-mp').textContent = s.mp + '/' + s.mp_max;
    $('bar-mp').style.width = clamp((s.mp / s.mp_max) * 100, 0, 100) + '%';
    $('st-lib').textContent = s.libido + '/' + s.libido_max;
    $('bar-lib').style.width = clamp((s.libido / s.libido_max) * 100, 0, 100) + '%';
    const ep = effStat('ep');
    $('st-ep').textContent = String(ep);
    $('bar-ep').style.width = clamp(ep * 4, 0, 100) + '%';
    $('st-ds').textContent = (s.dom_sub > 0 ? '+' : '') + s.dom_sub;
    $('bar-ds').style.width = clamp(50 + s.dom_sub, 0, 100) + '%';
    $('st-oro').textContent = String(s.oro);
    $('dock-prig-n').textContent = String(state.prigioniere.length);
    if ($('btn-rep-pill')) $('btn-rep-pill').textContent = '⚔ ' + (state.rep ? state.rep.timore : 0) + ' · 🔥 ' + (state.rep ? state.rep.preda : 0);

    if (state.sera.sveglia) {
      $('sera-state').textContent = (state.sera.forma === 'umana' ? 'Forma Umana' : 'Fata Oscura') + ' · Mood: ' + (state.sera.mood || 'Giocosa') + ' · Fiducia ' + state.sera.fiducia;
      $('sera-buff').textContent = (window.innerWidth <= 860 ? 'Scheda ▸' : 'Tocca per Scheda & Richiama ▸');
    } else {
      $('sera-state').textContent = 'Dormiente nel Marchio';
      $('sera-buff').textContent = 'Tocca il Marchio nella Stanza 3 per risvegliarla';
    }
    renderWornStrip();
  }

  function checkCond(c) {
    if (!c) return true;
    if (c.vieta_flag && hasFlag(c.vieta_flag)) return false;
    if (c.richiede_flag && !hasFlag(c.richiede_flag)) return false;
    if (c.richiede_flag_any && !c.richiede_flag_any.some(f => hasFlag(f))) return false;
    if (c.solo_notte && !isNightTime()) return false;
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
    const visible = (nd.scelte || []).filter(ch => checkNodeCond(ch.condizioni));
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
      enterStoryNode(ch.next_node);
      return;
    }
    if (eff.escort_return && state.escorting) {
      startReturnJourney({ mode: 'escort', from: eff.escort_return.from, steps: eff.escort_return.steps || 2, dest: eff.escort_return.dest || 'piazza_canali' });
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
      pushFeed({ kind: 'story', title: h.nome, tag: h.zona, text: h.descrizione });
    } else {
      renderStoryFeed(false);
    }

    const shell = $('screen-game');
    const ctabs = $('mob-combat-tabs');
    if (state.combat) {
      if (shell) { shell.classList.add('in-combat'); shell.setAttribute('data-mob-ctab', mobCombatTab); }
      if (ctabs) ctabs.classList.remove('hidden');
      $('panel-hub').classList.add('hidden');
      $('panel-node').classList.add('hidden');
      $('panel-combat').classList.remove('hidden');
      renderCombat();
      return;
    }
    if (shell) shell.classList.remove('in-combat');
    if (ctabs) ctabs.classList.add('hidden');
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
    if ($('mobile-action-lbl')) $('mobile-action-lbl').textContent = 'Hub · ' + (h ? h.nome : 'Azioni');

    if (!h) return;
    const visiblePts = (h.punti || []).filter(p => checkCond(p.condizioni) && !(p.una_volta && state.donePoints.includes(p.id)));
    $('points-count').textContent = visiblePts.length + ' disponibili';
    const grid = $('points-grid');
    grid.innerHTML = '';

    const ICONS = { esamina: '🔍', png: '💬', missione: '📜', scontro: '⚔', negozio: '⚖', uscita: '🚪' };
    for (const pt of visiblePts) {
      const done = state.donePoints.includes(pt.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'point-card t-' + (pt.tipo || 'esamina') + (done ? ' is-done' : '');
      btn.innerHTML =
        '<div class="pt-ico">' + (ICONS[pt.tipo] || '✦') + '</div>' +
        '<div class="pt-body">' +
          '<div class="pt-title"><span>' + esc(pt.titolo) + '</span><span class="pt-tag">' + (done ? 'Visto' : (pt.tipo || 'Azione')) + '</span></div>' +
          '<div class="pt-sub">' + esc(pt.sottotitolo || '') + '</div>' +
        '</div>';
      btn.onclick = () => { sfx('click'); handlePoint(pt); };
      grid.appendChild(btn);
    }
  }

  function travelTo(hubId, skipRandom) {
    if (!STORY.hubs[hubId]) return;
    ensureV92State();
    state.hub = hubId;
    if (!state.discoveredHubs.includes(hubId)) state.discoveredHubs.push(hubId);
    advanceMinutes(15);
    if (state.sera.sveglia) state.sera.forma = 'fata';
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

    // Random Encounters on Travel (weighted by Timore vs Preda) OR Sera Random!
    if (!skipRandom && hubId !== 'stanza_ottavia' && !state.activeEncounter && !state.returnJourney) {
      if (state.sera.sveglia && maybeTriggerSeraRandom('travel')) return;
      if (ENCOUNTERS && ENCOUNTERS.general_travel && Math.random() < 0.24) {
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
    state.sera.lastEventTurn = (state.sera.lastEventTurn || 0) + 1;
    if (state.sera.lastEventTurn < 2) return false;
    const chance = triggerSrc === 'rest' ? 0.30 : 0.22;
    if (Math.random() > chance) return false;

    state.sera.lastEventTurn = 0;
    const domPenalty = Math.max(0, Math.round(((state.sera.dominio || 25) - 50) * 0.4));
    const subBias = state.stats.dom_sub < -8 ? 22 : (state.stats.dom_sub > 15 ? -15 : 0);
    const roll = Math.random() * 100;
    if (roll < clamp(44 + subBias - domPenalty, 16, 75)) {
      startSeraDominanceStruggle(null, false);
    } else if (roll < 74) {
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

    const startBal = clamp(45 + Math.round(((state.sera.dominio || 25) - 30) * 0.25) + Math.round(state.stats.dom_sub * 0.2) - Math.round(state.stats.libido * 0.15), 24, 62);
    const intro = isRevenge
      ? '✦ **IMBOSCATA DI VENDETTA DI SERA!** Un lampo cremisi ti taglia la strada e **Sera** ti salta addosso in piena **forma umana**, facendo tintinnare proprio **' + toy.nome + '** da cui si è appena liberata: «Pensavi di lasciarmi legata per sempre? Adesso questo lo chiudo addosso a TE — vediamo se hai davvero la forza di tenermi sotto!»'
      : '✦ **RIVOLTA DI SERA!** In un lampo di scintille viola **Sera** abbandona la tua spalla e ti piomba addosso in **forma umana** inchiodandoti le spalle, facendo brillare **' + toy.nome + '**' + (stolenFromBag ? ' (appena sfilato dalla tua stessa Borsa!)' : ' (evocato dal nulla)') + ': «Basta fare il padrone: stasera voglio vedere se riesci a importi davvero su di me o se finisci legato sotto le mie ali!»';

    seraStruggle = {
      step: 1, maxSteps: 10,
      balance: startBal,
      fiato: 85,
      toy, stolenFromBag, isRevenge,
      log: [intro]
    };
    renderSeraStruggle();
  }

  function renderSeraStruggle() {
    const ss = seraStruggle;
    if (!ss) return;
    const tugHtml =
      '<div class="tug-box">' +
        '<div class="tug-labels"><span style="color:#fda4af">Sera ti piega (0%)</span><span style="color:var(--gold-hi)">Step ' + ss.step + ' / ' + ss.maxSteps + ' · Bilancia: ' + ss.balance + '%</span><span style="color:#6ee7b7">Pieghi Sera (100%)</span></div>' +
        '<div class="tug-track"><div class="tug-marker" style="left:' + clamp(ss.balance, 2, 98) + '%"></div></div>' +
        '<div class="mg-bars" style="margin:2px 0 0">' +
          '<div class="mg-bar-box"><span>Tuo Fiato/Lucidità: <b>' + ss.fiato + '%</b></span><div class="s-bar"><i class="b-mp" style="width:' + ss.fiato + '%"></i></div></div>' +
          '<div class="mg-bar-box"><span>Tua Voglia: <b>' + state.stats.libido + '/100</b></span><div class="s-bar"><i class="b-lib" style="width:' + state.stats.libido + '%"></i></div></div>' +
        '</div>' +
      '</div>';

    const logHtml = '<div class="fairy-card" id="ss-log" style="max-height:38dvh;overflow-y:auto">' + ss.log.map(p => '<p style="margin:0 0 8px">' + fmtProse(p) + '</p>').join('') + '</div>';

    let ctrl = '';
    if (ss.balance >= 100 || (ss.step > ss.maxSteps && ss.balance >= 55)) {
      const lockable = state.bag.filter(b => b.qty > 0 && CAT_MAP[b.id] && (CAT_MAP[b.id].tab === 'accessori' || CAT_MAP[b.id].tab === 'giochi')).slice(0, 4);
      ctrl = '<div class="m-card"><strong>★ HAI PIEGATO SERA! (+12 Dominio su Sera · +6 Dom)</strong>' +
        '<div class="muted" style="font-size:12px">Sera giace ansante e arresa sotto di te con le ali tremanti. Puoi prenderle l\'oggetto oppure chiuderle addosso un tuo vincolo (che potrà poi provare a sfilarsi)!</div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-crimson" id="ss-win-take">Dominala fino al culmine &amp; Prendi ' + esc(ss.toy.nome) + '</button>' +
          lockable.map(b => '<button type="button" class="btn-sm ok" data-lock-sera="' + b.id + '">⛓ Chiudile addosso: ' + esc(CAT_MAP[b.id].nome) + '</button>').join('') +
        '</div></div>';
    } else if (ss.balance <= 0 || ss.fiato <= 0 || (ss.step > ss.maxSteps && ss.balance < 55)) {
      ctrl = '<div class="m-card" style="border-left-color:var(--crimson-hi)"><strong>🔒 SERA TI HA PIEGATO! (-10 Dominio su Sera · -8 Dom)</strong>' +
        '<button type="button" class="btn-crimson w-full" id="ss-lose-apply">Subisci la vittoria di Sera (' + esc(ss.toy.nome) + ') →</button></div>';
    } else {
      ctrl = '<div class="m-card"><strong>Step ' + ss.step + '/' + ss.maxSteps + ' — Imponti da Dom su Sera!</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-ss="force">Forza Fisica &amp; Afferra le Ali (Test ATK · -18 Fiato)</button>' +
        '<button type="button" class="btn-sm ok" data-ss="throne">Voce del Trono &amp; Marchio (Test MAG/DOM · -12 Fiato)</button>' +
        '<button type="button" class="btn-sm pink" data-ss="flip">Ribalta ' + esc(ss.toy.nome.split('(')[0].trim()) + ' contro di lei (Rischioso: +/-22%)</button>' +
        '<button type="button" class="btn-sm" data-ss="breath">Resisti e Riprendi Fiato (+28 Fiato, -8% Bilancia)</button>' +
        '<button type="button" class="btn-sm danger" data-ss="yield">Cedi subito al suo dominio (Chiudi in Sub)</button>' +
      '</div></div>';
    }

    openModal('⚔ Sfida di Dominio con Sera · Step ' + Math.min(ss.step, ss.maxSteps), tugHtml + logHtml + ctrl);
    const l = $('ss-log'); if (l) l.scrollTop = l.scrollHeight;

    $('modal-body').querySelectorAll('[data-ss]').forEach(b => b.onclick = () => {
      const act = b.dataset.ss;
      sfx('click');
      if (act === 'yield') { ss.balance = 0; ss.log.push('Smetti di opporre resistenza lasciando che **Sera** ti inchiodi sotto di sé con un sorriso trionfante.'); renderSeraStruggle(); return; }
      const libidoPen = Math.round(state.stats.libido * 0.14);
      let playerDelta = 0;
      if (act === 'force') {
        ss.fiato = clamp(ss.fiato - 18, 0, 100);
        const ok = (effStat('atk') + Math.floor(Math.random() * 12) - libidoPen) >= 12;
        if (ok) { playerDelta = 24; ss.log.push('Le blocchi entrambi i polsi e afferri la base sensibilissima delle sue ali scure: **Sera** caccia un gemito acuto perdendo subito la presa su di te! (+24% Bilancia)'); }
        else { playerDelta = -10; ss.log.push('Provi a schiacciarla di forza, ma **Sera** sguscia via in una scia d\'ombra e ti stringe le cosce attorno alla vita ridendo! (-10% Bilancia)'); }
      } else if (act === 'throne') {
        ss.fiato = clamp(ss.fiato - 12, 0, 100);
        const ok = (effStat('mag') + Math.max(0, state.stats.dom_sub * 0.4) + Math.floor(Math.random() * 11) - libidoPen) >= 12;
        if (ok) { playerDelta = 22; ss.log.push('Il Collare Spezzato risuona alla tua voce da Signore di Kharven: **Sera** sussulta inchinandosi d\'istinto mentre riprendi il sopravvento! (+22% Bilancia)'); }
        else { playerDelta = -8; ss.log.push('**Sera** ti tappa la bocca con due dita fredde: «Non usare quella voce con me quando stai già ansimando!» (-8% Bilancia)'); }
      } else if (act === 'flip') {
        ss.fiato = clamp(ss.fiato - 16, 0, 100);
        const ok = (effStat('spd') + Math.floor(Math.random() * 12) - libidoPen) >= 13;
        if (ok) { playerDelta = 28; ss.log.push('Con uno scatto fulmineo le strappi **' + ss.toy.nome + '** di mano e glielo premi contro la pelle nuda: **Sera** arrossisce di colpo perdendo il controllo! (+28% Bilancia)'); }
        else { playerDelta = -18; ss.log.push('Ti anticipa e usa la tua stessa spinta per inchiodarti a terra strusciandoti la figa bollente sul petto! (-18% Bilancia)'); }
      } else if (act === 'breath') {
        ss.fiato = clamp(ss.fiato + 28, 0, 100);
        state.stats.libido = clamp(state.stats.libido - 12, 0, state.stats.libido_max);
        playerDelta = -8;
        ss.log.push('Pianti bene le spalle e regoli il respiro calmando il battito, anche se **Sera** ne approfitta per guadagnare terreno.');
      }

      const seraPush = Math.round(6 + Math.random() * 8 + (state.sera.mood === 'Sadica' ? 4 : 0));
      state.stats.libido = clamp(state.stats.libido + 11, 0, state.stats.libido_max);
      const seraMoves = [
        'Sera ti serra fili d\'ombra sui polsi mentre ti morde il collo facendoti salire il sangue all\'inguine (+11 Voglia).',
        'La Fata Oscura si strofina caldissima sul tuo bacino ridendo sul tuo orecchio per farti perdere la lucidità (+11 Voglia).',
        'Sera fa schioccare le ali scure spingendoti con le ginocchia verso il pavimento mentre ti provoca a voce bassa (+11 Voglia).'
      ];
      ss.log.push(seraMoves[ss.step % seraMoves.length]);
      ss.balance = clamp(ss.balance + playerDelta - seraPush, 0, 100);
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
      setEvent('Dominio Assoluto su Sera!', 'Hai spezzato la rivolta di **Sera** passo dopo passo! La ribalti sotto di te stringendole le ali scure fino a farla venire tremante tra le tue mani e le confischi **' + ss.toy.nome + '**!', ['+12 Dominio su Sera', '+6 Dom', 'Ottenuto: ' + ss.toy.nome]);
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
      setEvent('⛓ Vincolo Chiuso su Sera!', 'Sconfiggi **Sera** nella sfida di dominio e le serri addosso **' + it.nome + '**! La Fata Oscura tira una volta sola poi arrossisce mordendosi il labbro: «Maledizione… per ora lo tengo, ma appena trovo il modo di sfilarmelo te la farò pagare!»', ['+14 Dominio su Sera', 'Indossato da Sera: ' + it.nome]);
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
      setEvent('Sera Ti Ha Piegato!', 'Non riesci a reggere la presa della Fata Oscura: **Sera** ti inchioda a terra, si gode la tua resa e ti chiude addosso **' + ss.toy.nome + '**!' + extra, ['-10 Dominio su Sera', 'Equipaggiato: ' + ss.toy.nome, '+32 Voglia']);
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
      setEvent('Ordine di Sera Eseguito', 'Obbedisci al sussurro della Fata Oscura lasciandoti sorprendere con le guance in fiamme e il respiro spezzato dai passanti: **Sera** ti premia con una carica calda d\'energia (+12 MP, +6 Fiducia Sera).', ['+28 Voglia', '+6 Fiducia Sera', '+6 Preda']);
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
    if (!pt.scontro_id && pt.tipo !== 'negozio') pushFeed({ kind: 'choice', text: pt.titolo });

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
        setEvent('Baule della Stanza 3', 'Sollevi il coperchio pesante: dentro trovi i tuoi **abiti da viaggio logori**, un paio di **Polsiere in Cuoio**, una **Benda Scura** e — nascosto nel doppiofondo — un **Plug Anale Piccolo in Acciaio**. Tutto è finito nella tua Borsa: ora puoi aprire **Modifica PG** e decidere esattamente come vestirti o cosa indossare.', ['+7 Oggetti in Borsa', 'Editor 13 Slot Pronto']);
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
          '<div class="m-card"><div class="scene-desc">Appena premi le dita sul ferro spezzato, una scia di fumo cremisi si stacca dal tuo collo e prende forma davanti al letto: è **Sera**, una **Fata Oscura** dalle ali traslucide scure e dal corpo adulto e sinuoso, occhi d\'ambra e sorriso tagliente.<br><br>«Era ora. Tre giorni a guardarti dormire sopra una taverna puzzolente. Io sono legata al tuo Marchio: se vuoi risalire fino al Trono d\'Ossidiana dovremo spezzare i Quattro Vicari. Dimmi solo una cosa prima di scendere: che tipo di padrone sei?»</div></div>' +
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
        setEvent('Sera (Fata Oscura)', 'Sera incrocia le braccia a mezz\'aria: «Stanza controllata? Quando vuoi scendiamo da Ottavia e iniziamo a far girare il tuo nome nei Bassifondi.»', ['Fiducia: ' + state.sera.fiducia]);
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

    if (pt.azione === 'dialogo_ottavia') {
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
      let msg = 'Ottavia asciuga un boccale tenendoti d\'occhio da dietro il bancone: «Comincia a darmi una mano qui in sala o caccia quei due strozzini al tavolo in fondo — poi parliamo del vero problema al **Magazzino del Sale**.»';
      if (bossOk) {
        msg = 'Ottavia ti versa gratis la sua riserva migliore con un sorriso fiero: «Hai strappato il **Sigillo dei Bassifondi** a Marrok. Qui alla Lanterna Spenta sei ormai di casa, mio {Signore/Signora}. Quando vuoi salire verso la Corte di Velluto, il quartiere è con te.»';
      } else if (magOk) {
        msg = 'Ottavia ti indica la botola del tuo Covo strizzando l\'occhio: «Grazie a te i miei carri girano di nuovo! Il Sotterraneo qui sotto è tuo. Adesso rompi le ossa ai Mastini ai **Bagni di Cenere** e sul **Ponte delle Chiuse**, poi vai a prenderti la testa di **Marrok** sulla Darsena!»';
      } else if (rissaOk) {
        msg = 'Ottavia ti porge una birra scura gratis (la casa offre!): «Dopo come hai sistemato Bram e Nira nessuno osa più alzare la voce qui dentro. Quando ti senti pront{o/a}, vai in Piazza dei Canali e prendi i **Vicoli del Sale** verso il Magazzino di Rossa: riportami il Registro e il Sotterraneo è tuo!»';
      }
      setEvent('Ottavia — La Locandiera', msg, rissaOk ? ['Birra Gratis (+10 HP)'] : []);
      if (rissaOk) state.stats.hp = clamp(state.stats.hp + 10, 1, state.stats.hp_max);
      autoSave();
      return;
    }
    if (pt.azione === 'lavoro_taverna') {
      if (isPlayerNakedOrHalf()) {
        openNakedTavernWorkModal();
        return;
      }
      state.stats.oro += 20;
      const b = ['+20 Oro', 'Turno completato (+90 min)'];
      awardXp(15, b);
      state.ottavia.affetto = clamp((state.ottavia.affetto || 0) + 5, 0, 100);
      advanceMinutes(90);
      addLog('Hai lavorato un turno alla Lanterna Spenta (+20 Oro).');
      setEvent('Turno alla Lanterna Spenta', 'Spacchi legna, porti botti pesanti dalla cantina e servi birra scura ai tavoli sotto lo sguardo attento di **Ottavia**. Un vecchio fabbro fissa il tuo collare spezzato e bisbiglia: *«Quell\'acciaio non è da schiavo… è roba della Guglia.»* Ottavia ti versa 20 monete sul bancone.', b);
      autoSave();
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
          '<button type="button" class="btn-crimson" id="vael-claim">Reclamalo come tuo Prigioniero (Modificabile 13 Slot)</button>' +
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
        setEvent('Vael si unisce a te', 'Vael china il capo con un brivido quando prendi il suo guinzaglio: puoi già modificare i suoi 13 slot (o rimuovergli la Gabbia di Castità, che finirà nella tua Borsa).', ['Nuovo Prigioniero: Vael', 'Galleria Sbloccata!']);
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
      advanceMinutes(180);
      setEvent('Cambio di Orario', 'L\'orologio di Kharven segna le **' + formatClock() + ' (' + currentPhaseName() + ')**.' + (isNightTime() ? ' Mercato Clandestino e Mercato Notturno degli Schiavi sono APERTI!' : ' I locali notturni sono chiusi; la città diurna è attiva.'), [formatClock() + ' · ' + currentPhaseName()]);
      autoSave();
      return;
    }
    if (pt.azione === 'apri_covo') { openCovoModal(); return; }
    if (pt.azione === 'apri_prigioniere') { openPrisonersModal(); return; }
    if (pt.azione === 'apri_tenda') { openTendaModal(); return; }
    if (pt.azione === 'shop_ambulatorio') { openShopModal('ambulatorio', 'Ambulatorio della Cerusica — Strumenti'); return; }
    if (pt.azione === 'medical_dom_ambulatorio') { openMedicalSetup('ambulatorio', 'dom'); return; }
    if (pt.azione === 'medical_sub_ambulatorio') { openMedicalSetup('ambulatorio', 'sub'); return; }
    if (pt.azione === 'medical_covo') { openMedicalSetup('covo', 'dom'); return; }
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
    if (pct >= 100) return { id: 'culmine', label: 'AL CULMINE (100%)', cls: 'danger', epMult: 1.5, defMult: 0.6 };
    if (pct >= 75)  return { id: 'filo',    label: 'Sul Filo (+45% EP, -30% DEF)', cls: 'hot', epMult: 1.45, defMult: 0.7 };
    if (pct >= 40)  return { id: 'acceso',  label: 'Acceso (+25% EP, -15% DEF)', cls: 'warn', epMult: 1.25, defMult: 0.85 };
    return { id: 'lucido', label: 'Lucido', cls: 'ok', epMult: 1.0, defMult: 1.0 };
  }

  function initialPlayerClothes() {
    if (state.equip.torace && state.equip.gambe) return 'Coperto';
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

  function openCombatIntro(id) {
    const def = STORY.scontri[id];
    if (!def) return;
    const intro = def.intro_lotta || def.descrizione;
    const enemiesList = (def.nemici || []).map(e =>
      '<span class="t-pill warn">' + esc(e.nome) + ' (Lv.' + e.livello + ' · ' + esc(e.ruolo || 'Nemico') + ')</span>'
    ).join(' ');
    openModal('⚔ ' + def.nome,
      '<div class="m-card"><div class="scene-desc">' + fmtText(intro) + '</div></div>' +
      '<div class="m-card"><strong>Avversari in Campo (' + (def.nemici || []).length + ')</strong><div class="chip-row">' + enemiesList + '</div></div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="ci-go">Inizia lo Scontro! ⚔</button>' +
        '<button type="button" class="btn-sm" id="ci-back">Indietreggia (Preparati meglio)</button>' +
      '</div>');
    $('ci-go').onclick = () => { closeModal(); startCombat(id); };
    $('ci-back').onclick = () => { closeModal(); };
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
        abiti: e.abiti || 'Coperto',
        postura: bonus ? 'Sbilanciato' : 'In piedi',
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
      playerClothes: initialPlayerClothes(),
      playerPosture: 'In piedi', // In piedi | Sbilanciato | Bloccato | In ginocchio
      defending: false,
      seraCharge: state.sera.sveglia ? 2 : 0, // pronta ogni 2 turni
      seraBuffNext: false,
      sottomessaUsed: false,
      activeContact: null,
      pinCooldown: 0,
      removedClothes: [],
      lentItems: [],
      partyUnits: getActivePartyMembers().map(p => ({
        id: p.id, nome: p.nome, genere: p.genere || 'donna', rango: p.rango,
        obbedienza: p.obbedienza || 45,
        hp: 45 + (p.forza || 10) * 3, hp_max: 45 + (p.forza || 10) * 3,
        libido: Math.min(40, Math.round((p.voglia || 20) * 0.4)), libido_max: 80,
        atk: Math.max(8, p.forza || 10), mag: Math.max(6, p.magia || 8),
        postura: 'In piedi', acted: false, ko: false, fled: false
      })),
      log: [],
      ended: null
    };
    combatTab = 'fisico';
    mobCombatTab = 'arena';
    setMobCombatTab('arena');
    pushFeed({ kind: 'divider', text: '⚔ SCONTRO · ' + def.nome + ' · TURNO 1 ⚔' });
    pushFeed({ kind: 'story', title: def.nome, tag: 'Inizio Scontro', text: def.descrizione + (state.sera.sveglia ? '\nSera sfreccia accanto al tuo orecchio: «Scegli il bersaglio, strappa gli abiti e usa anche gli oggetti dalla Borsa se serve!»' : '') });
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
    let list = [].concat(en.attacchi || [], en.mosse_erotiche || []);
    if (isBoss || en.ruolo === 'Boss') list = list.concat(pools.boss_moves || []);
    if (en.ruolo === 'Arcanista') list = list.concat(pools.arcanista_magic || []);
    list = list.concat(isMan ? (pools.uomo_erotic || []) : (pools.donna_erotic || []));
    list = list.concat(isMan ? (pools.uomo_bdsm || []) : (pools.donna_bdsm || []));
    list = list.concat(isMan ? (pools.uomo_phys || []) : (pools.donna_phys || []));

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
    if (cm.eLib) { en.libido = Math.min(en.libido_max, en.libido + cm.eLib); badges.push('+' + cm.eLib + ' Libido ' + N); }
    if (cm.sbilancia) { en.postura = 'Sbilanciato'; badges.push(N + ' Sbilanciato'); }
    if (cm.clear) { c.activeContact = null; if (c.playerPosture !== 'In piedi') { c.playerPosture = 'In piedi'; c.pinCooldown = 3; } badges.push('Contatto Spezzato!'); }

    const prose = resolveGen(cm.prose.replace(/\{N\}/g, N), en.genere);
    if (en.hp <= 0) { en.ko = true; badges.push(N + ' KO!'); }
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
    $('arena-player-state').innerHTML =
      '<span class="t-pill ' + vt.cls + '">Voglia: ' + vt.label + '</span>' +
      '<span class="t-pill ' + clCls + '">Abiti: ' + c.playerClothes + '</span>' +
      '<span class="t-pill ' + postCls + '">Postura: ' + c.playerPosture + '</span>' +
      (pMods.castita ? '<span class="t-pill hot">Castità Chiusa</span>' : '') +
      (pMods.silenzio ? '<span class="t-pill danger">Imbavagliato (No Magie)</span>' : '') +
      (c.seraBuffNext ? '<span class="t-pill warn">✦ Fiamma di Sera (+40% prossima mossa)</span>' : '');

    // 2. Sera Active Support Bar + Sottomessa Support
    const supBar = $('arena-support-bar');
    const hasSott = state.prigioniere.some(p => p.rango === 'sottomessa');
    if (!c.ended && (state.sera.sveglia || hasSott)) {
      supBar.classList.remove('hidden');
      const seraReady = state.sera.sveglia && c.seraCharge >= 2;
      let supHtml = '';
      if (state.sera.sveglia) {
        supHtml += '<span class="support-label">✦ Sera (' + (seraReady ? 'PRONTA!' : 'Carica ' + c.seraCharge + '/2') + ')</span>' +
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

      if ($('sera-free')) $('sera-free').onclick = () => {
        c.seraCharge = 0;
        c.playerPosture = 'In piedi';
        addCombatLog('sera', '**Sera** squarcia l\'aria in forma d\'ombra e spezza i vincoli attorno a te: torni **In piedi**!');
        renderCombat();
      };
      if ($('sera-distract')) $('sera-distract').onclick = () => {
        const en = c.enemies[c.targetIdx];
        if (!en || en.ko) return;
        c.seraCharge = 0;
        en.postura = 'Sbilanciato';
        en.statuses.push({ nome: 'Shock', turni: 1 });
        addCombatLog('sera', '**Sera** appare davanti a **' + en.nome + '** distraendol' + (en.genere === 'uomo' ? 'o' : 'a') + ': applicato **Shock (1t)** e combo interrotta!');
        renderCombat();
      };
      if ($('sera-flame')) $('sera-flame').onclick = () => {
        const en = c.enemies[c.targetIdx];
        if (!en || en.ko) return;
        c.seraCharge = 0;
        c.seraBuffNext = true;
        en.abiti = downgradeClothes(en.abiti);
        addCombatLog('sera', '**Sera** accende il tuo Marchio (+40% alla prossima mossa) e strappa i lacci di **' + en.nome + '** → Abiti: **' + en.abiti + '**!');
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
        '<div class="muted" style="font-size:10.5px">Abiti: <b>' + en.abiti + '</b> · ' + en.postura + ' · Debole: ' + esc(en.debolezze.join(', ')) + (en.culmine ? ' · <b style="color:#f472b6">AL CULMINE!</b>' : '') + (stTxt ? ' · ' + esc(stTxt) : '') + '</div>';
      card.onclick = () => { if (!en.ko) { c.targetIdx = idx; renderCombat(); } };
      eWrap.appendChild(card);
    });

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

    const tabs = document.createElement('div');
    tabs.className = 'move-tabs';
    [['fisico', 'Fisici & Strappo'], ['erotico', 'Erotici'], ['bdsm', 'BDSM'], ['magia', 'Magia'], ['tattica', 'Guardia / Borsa / Fuga']].forEach(([k, lbl]) => {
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
    } else {
      const moves = allPlayerMoves().filter(m => m.cat === combatTab);
      for (const m of moves) {
        const blockedByPin = pinned && m.cat === 'fisico';
        const lockWhy = moveLockReason(m);
        const disabled = state.stats.mp < (m.mp || 0) || (m.cat === 'magia' && gagged) || blockedByPin || !!lockWhy;
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'move-btn' + (lockWhy ? ' is-locked-move' : ''); btn.disabled = disabled;
        const reason = lockWhy || (blockedByPin ? 'Bloccata: sei ' + c.playerPosture + '!' : (m.cat === 'magia' && gagged ? 'Bloccata dal Bavaglio!' : m.desc));
        btn.innerHTML = '<b>' + esc(m.nome) + ' (' + (m.mp || 0) + ' MP)</b><small>' + esc(reason) + '</small>';
        btn.onclick = () => { if (!lockWhy) execCombatMove(m); };
        mGrid.appendChild(btn);
      }
    }
    ctrl.appendChild(mGrid);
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
      const wornLine = (SCENES && SCENES.combat_worn_prose && wornKey && SCENES.combat_worn_prose[wornKey])
        ? SCENES.combat_worn_prose[wornKey]
        : 'Gli oggetti che porti addosso pulsano contro la pelle calda a ogni scatto del tuo corpo.';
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
          const mainProse = pickFreshScene(movePool || cm.colpo_lama, 'mv_' + m.id + '_' + prevClothes, { N }, en.genere);
          if (mainProse) storyParas.push(mainProse);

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
        addCombatLog('enemy', '**' + en.nome + '** si dimena furiosamente ma è **' + fixGender(bound.nome, en.genere) + '** e non riesce a colpirti!', 'Turno di ' + en.nome.split(',')[0], ['Salta il turno']);
      } else {
        const isPinned = c.playerPosture === 'Bloccato' || c.playerPosture === 'In ginocchio';
        const isCombo = isPinned && (en.ruolo === 'Provocatore' || en.ruolo === 'Arcanista' || en.ruolo === 'Boss') && en.postura !== 'Sbilanciato';
        const em = pickEnemyMoveFromLibrary(en, isBossFight);
        const N = en.nome.split(',')[0];
        const moveDesc = resolveGen((em.desc || '').replace(/\{N\}/g, N), state.genere);

        if (state.stats.libido >= state.stats.libido_max && !c.defending && em.tipo === 'Piacere') {
          c.ended = 'sconfitta';
          addCombatLog('enemy', moveDesc + '\n**' + N + '** approfitta del tuo stato **AL CULMINE**: il piacere esplode violento togliendoti il respiro e facendoti crollare in ginocchio senza più forze!', 'Turno di ' + N, ['Sconfitta per Piacere']);
          break;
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

        const defMult = (c.defending ? 0.5 : 1.0) * (isCombo ? 1.4 : 1.0);
        const effDef = Math.round(effStat('def') * vogliaTier(state.stats.libido, state.stats.libido_max).defMult);
        const pHp = em.hp ? Math.max(2, Math.round((em.hp - effDef * 0.28) * defMult)) : 0;
        const pLib = em.lib ? Math.max(4, Math.round(em.lib * defMult * clothesLibMult(c.playerClothes))) : 0;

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
              // STRAPPATO = distrutto per sempre, devi ricomprarlo!
              state.equip[wornSl] = null;
              extraEnemy += ' **TI STRAPPA A PEZZI ' + (wItem ? wItem.nome : 'gli abiti') + '!** (Distrutto: dovrai ricomprarlo!)';
            } else {
              // SFILATO = se vinci te lo rimetti, se perdi lo perdi!
              c.removedClothes = c.removedClothes || [];
              c.removedClothes.push({ slot: wornSl, id: state.equip[wornSl] });
              state.equip[wornSl] = null;
              extraEnemy += ' **Ti sfila ' + (wItem ? wItem.nome : 'i vestiti') + '!** (Se vinci te lo rimetti, se perdi lo perdi!)';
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
        addCombatLog('enemy', moveDesc + (extraEnemy ? '\n' + extraEnemy.trim() : ''), (isCombo ? '🔥 COMBO · ' : '') + N + ' — ' + em.nome, enBadges);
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
        c.turn += 1;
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
    state.combat = null;
    advanceMinutes(30);
    setMusic('hub');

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
      addRep(4, 0);
      addLog('Vittoria contro ' + def.nome + '.');
      if (def.nodo_vittoria && NODES[def.nodo_vittoria]) {
        enterStoryNode(def.nodo_vittoria);
        return;
      }
    } else {
      addRep(0, 6);
      if (remCl.length) addLog('Sconfitta: hai perso gli abiti che ti avevano sfilato (' + remCl.length + ' pezzi)!');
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
      if (def.nodo_sconfitta && NODES[def.nodo_sconfitta]) {
        enterStoryNode(def.nodo_sconfitta);
        return;
      }
      state.stats.hp = Math.max(25, Math.round(state.stats.hp_max * 0.45));
      state.stats.libido = 0;
    }
    autoSave();
    renderHub();
  }

  // ---------------- MODALS ----------------
  function openModal(title, html) {
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = html || '';
    $('modal-backdrop').classList.remove('hidden');
  }
  function closeModal() { $('modal-backdrop').classList.add('hidden'); }

  // UNIFIED 13-SLOT CHARACTER CUSTOMIZATION (PG, PRIGIONIERE, SOTTOMESSE)
  function openEquipModal(targetType, targetId) {
    const isPg = targetType === 'pg';
    const target = isPg ? state : state.prigioniere.find(p => p.id === targetId);
    if (!target) return;
    if (!target.equip) target.equip = emptyEquip();
    const mods = calcEquipMods(target.equip);

    const tabsHtml =
      '<div class="m-tabs">' +
        [['vestiario', 'Vestiario (4)'], ['accessori', 'Accessori & Vincoli (5)'], ['giochi', 'Giochi & Controllo (4)']].map(([k, l]) =>
          '<button type="button" class="m-tab' + (equipTab === k ? ' active' : '') + '" data-eq-tab="' + k + '">' + l + '</button>'
        ).join('') +
      '</div>';

    const summaryHtml =
      '<div class="m-card">' +
        '<div class="m-row"><strong>' + esc(target.nome) + (isPg ? ' (Protagonista)' : ' (' + (target.rango === 'sottomessa' ? 'Sottomessa' : 'Prigioniera') + ')') + '</strong>' +
        (!isPg ? '<button type="button" class="btn-sm" id="btn-back-prig">← Lista Prigioniere</button>' : '') + '</div>' +
        '<div class="buff-txt">Buff Totali: +' + mods.def + ' DEF · +' + mods.atk + ' ATK · +' + mods.mag + ' MAG · +' + mods.ep + ' EP · +' + mods.ctrl + '% Controllo · ' + mods.fuga + '% Fuga · +' + mods.lib_gen + '% Sensibilità</div>' +
        '<div class="debuff-txt">Debuff Totali: +' + mods.stress + '% Stress · ' + (mods.spd < 0 ? mods.spd + ' SPD · ' : '') + (mods.castita ? 'Castità Chiusa · ' : '') + (mods.silenzio ? 'Imbavagliato' : 'Nessun blocco vocale') + '</div>' +
      '</div>';

    const slots = SLOTS_DEF.filter(s => s.tab === equipTab);
    const cardsHtml = '<div class="slot-grid">' + slots.map(sl => {
      const curId = target.equip[sl.key];
      const cur = curId ? CAT_MAP[curId] : null;
      const avail = state.bag.filter(b => b.qty > 0 && CAT_MAP[b.id] && CAT_MAP[b.id].slot === sl.key);
      return '<div class="m-card">' +
        '<div class="m-row"><span class="pill-gold">' + sl.label + '</span>' +
          (cur ? (isPg && ((sl.key === 'castita' && state.chastityKeyHolder) || (areHandsBound() && sl.key !== 'polsi') || (sl.key === 'polsi' && areHandsBound())) ? '<button type="button" class="btn-sm pink" data-ask-help="' + sl.key + '">🔒 Chiedi Aiuto</button>' : '<button type="button" class="btn-sm danger" data-uneq="' + sl.key + '">Togli (→ Borsa)</button>') : '<span class="muted" style="font-size:11px">Vuoto</span>') +
        '</div>' +
        (cur
          ? '<strong>' + esc(cur.nome) + '</strong><div class="buff-txt">Buff: ' + esc(cur.buff_txt) + '</div><div class="debuff-txt">Debuff: ' + esc(cur.debuff_txt) + '</div>'
          : (avail.length
              ? '<div class="chip-row">' + avail.map(b => '<button type="button" class="chip" data-eq-slot="' + sl.key + '" data-eq-id="' + b.id + '">Metti: ' + esc(CAT_MAP[b.id].nome) + ' (×' + b.qty + ')</button>').join('') + '</div>'
              : '<div class="muted" style="font-size:11.5px;font-style:italic">Nessun oggetto in Borsa per questo slot.</div>')) +
      '</div>';
    }).join('') + '</div>';

    openModal('Modifica Personaggio · ' + target.nome.split(',')[0], summaryHtml + tabsHtml + cardsHtml);

    if ($('btn-back-prig')) $('btn-back-prig').onclick = () => openPrisonersModal();
    $('modal-body').querySelectorAll('[data-eq-tab]').forEach(b => {
      b.onclick = () => { equipTab = b.dataset.eqTab; openEquipModal(targetType, targetId); };
    });
    $('modal-body').querySelectorAll('[data-ask-help]').forEach(b => {
      b.onclick = () => openAskHelpModal(b.dataset.askHelp);
    });
    $('modal-body').querySelectorAll('[data-uneq]').forEach(b => {
      b.onclick = () => {
        const sl = b.dataset.uneq;
        const id = target.equip[sl];
        if (!id) return;
        addBag(id, 1);
        target.equip[sl] = null;
        toast('Rimosso e rimesso in Borsa');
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
        if (!removeBag(id, 1)) return;
        if (target.equip[sl]) addBag(target.equip[sl], 1);
        target.equip[sl] = id;
        sfx('equip'); toast('Equipaggiato: ' + CAT_MAP[id].nome);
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
        '<div class="m-row"><strong>' + esc(p.nome) + (inP ? ' <span class="owned-pill">⛓ IN SCORTA</span>' : '') + '</strong><span class="pill-gold">' + (isSott ? '★ SOTTOMESSA' : 'PRIGIONIERA') + ' · Asserv. ' + p.obbedienza + '%</span></div>' +
        '<div class="tr-dash">' +
          '<div class="tr-meter"><span>Energie: <b>' + p.energy + '%</b></span><div class="s-bar"><i class="b-ene" style="width:' + p.energy + '%"></i></div></div>' +
          '<div class="tr-meter"><span>Voglia: <b>' + p.voglia + '%</b></span><div class="s-bar"><i class="b-lib" style="width:' + p.voglia + '%"></i></div></div>' +
        '</div>' +
        (statePills ? '<div class="aff-row">' + statePills + '</div>' : '') +
        affPills +
        '<div class="muted" style="font-size:11px;margin-top:3px">' + esc(areaLine) + ' · Elasticità Anale ' + Math.round(p.elasticity.anale || 0) + '% / Gola ' + Math.round(p.elasticity.gola || 0) + '%</div>' +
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
          '<button type="button" class="btn-sm" data-mod-p="' + p.id + '">✦ 14 Slot</button>' +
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
    const lubeCount = countToolInCovoOrBag('lubrificante_alchemico') + countToolInCovoOrBag('olio_caldo');
    const P = p.nome.split(',')[0];

    const headHtml =
      '<div class="train-progress">' +
        '<div class="m-row"><strong>' + esc(p.nome) + ' · Sala Addestramento</strong><button type="button" class="btn-sm" id="th-back">← Lista</button></div>' +
        '<div class="tr-dash">' +
          '<div class="tr-meter"><span>Energie: <b>' + p.energy + '%</b></span><div class="s-bar"><i class="b-ene" style="width:' + p.energy + '%"></i></div></div>' +
          '<div class="tr-meter"><span>Voglia Sub: <b>' + p.voglia + '%</b></span><div class="s-bar"><i class="b-lib" style="width:' + p.voglia + '%"></i></div></div>' +
          '<div class="tr-meter"><span>Elasticità Anale: <b>' + Math.round(p.elasticity.anale || 0) + '%</b></span><div class="s-bar"><i class="b-lube" style="width:' + (p.elasticity.anale || 0) + '%"></i></div></div>' +
          '<div class="tr-meter"><span>Asservimento: <b>' + p.obbedienza + '%</b> · Olio/Lube: <b>×' + lubeCount + '</b></span><div class="s-bar"><i class="b-ds" style="width:' + p.obbedienza + '%"></i></div></div>' +
        '</div>' +
        '<div class="chip-row" style="margin-top:4px">' +
          '<button type="button" class="btn-sm pink" id="th-warm"' + (sfinita ? ' disabled' : '') + '>🔥 Preliminari &amp; Stimolazione (+34% Voglia, -5 Energie, +20m)</button>' +
          '<button type="button" class="btn-sm" id="th-rest">💤 Fai Riposare 4 Ore (+80% Energie, riduce stati)</button>' +
        '</div>' +
        (sfinita ? '<div class="seal-banner">😴 <b>' + esc(P) + ' è SFINITA</b> ancora per ' + hoursLeft(p.sfinitaUntil) + 'h! Deve riposare prima di qualsiasi addestramento.</div>' : '') +
      '</div>';

    const discHtml = '<div class="train-grid">' + TRAINING.disciplines.map(d => {
      const aLv = p.areaLv[d.area] || 0;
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

      return '<button type="button" class="train-card" data-disc="' + d.id + '"' + (lockWhy ? ' disabled' : '') + '>' +
        '<div class="m-row"><strong>' + esc(d.nome) + '</strong><span class="pill-gold">' + d.steps + ' Step · -' + d.energyCost + '% Ene</span></div>' +
        '<div class="aff-row">' +
          '<span class="tm-pill">Area: ' + esc((TRAINING.areas[d.area] || d.area).split(' ')[0]) + ' Lv.' + aLv + '/10</span>' +
          (isAff ? '<span class="aff-pill">★ Affinità</span>' : '') +
          (isLim ? '<span class="lim-pill">✕ Limite Duro</span>' : '') +
          (furn ? '<span class="owned-pill">⛓ ' + esc(furn.nome.split(' ')[0]) + '</span>' : '') +
          (d.needsLube ? '<span class="tm-pill next">💧 Serve Olio</span>' : '') +
        '</div>' +
        '<div class="muted" style="font-size:11.5px;line-height:1.35">' + (lockWhy ? '🔒 ' + esc(lockWhy) : esc(d.desc)) + '</div>' +
      '</button>';
    }).join('') + '</div>';

    openModal('🔥 Sala Addestramento Covo · ' + P, headHtml + discHtml);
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
    $('th-rest').onclick = () => {
      advanceMinutes(240);
      toast('Passano 4 ore: ' + P + ' recupera Energie (+4h).');
      autoSave(); renderHud(); openTrainingHub(prigId);
    };
    $('modal-body').querySelectorAll('[data-disc]').forEach(b => b.onclick = () => {
      const d = TRAINING.disciplines.find(x => x.id === b.dataset.disc);
      if (d) startTrainingSession(p, d);
    });
  }

  let trSession = null;
  function startTrainingSession(p, disc) {
    if (areHandsBound()) { toast('Hai le mani legate! Fatti liberare prima.'); return; }
    ensureSubStats(p);
    setMusic('intimate');
    const furn = covoHasFurnitureFor(disc.area);
    const P = p.nome.split(',')[0];
    trSession = {
      p, disc,
      step: 1, maxSteps: disc.steps,
      pain: 8,
      lubeTurns: 0,
      heldBy: furn ? furn.nome : null,
      helperName: null,
      failed: false, stopped: false,
      log: ['Prepari **' + P + '** nella sala del tuo Covo per **' + disc.nome + '** (' + disc.steps + ' step).' +
        (furn ? ' La blocchi saldamente su **' + furn.nome + '**.' : ' Non hai ancora installato la fornitura dedicata: puoi chiamare **Sera** o una seconda Sottomessa per tenerla ferma!') +
        (disc.needsLube ? ' Ricorda: applicare **1 boccetta di Olio Lubrificante** vale per **6 turni** — procedere a secco fa esplodere il Dolore!' : '')]
    };
    renderTrainingStep();
  }

  function renderTrainingStep() {
    const ts = trSession;
    if (!ts) return;
    const p = ts.p, d = ts.disc, P = p.nome.split(',')[0];
    const lubeAvail = countToolInCovoOrBag('lubrificante_alchemico') + countToolInCovoOrBag('olio_caldo');
    const otherSubs = state.prigioniere.filter(x => x.id !== p.id && !isSubSfinita(x) && x.rango === 'sottomessa');

    const dashHtml =
      '<div class="tr-dash">' +
        '<div class="tr-meter"><span>Step: <b>' + Math.min(ts.step, ts.maxSteps) + ' / ' + ts.maxSteps + '</b> · Supporto: <b>' + esc(ts.heldBy || ts.helperName || 'Nessuno!') + '</b></span><div class="s-bar"><i class="b-ds" style="width:' + Math.round(((ts.step - 1) / ts.maxSteps) * 100) + '%"></i></div></div>' +
        '<div class="tr-meter"><span>Dolore / Tensione: <b style="color:' + (ts.pain >= 75 ? '#f87171' : '#fcd34d') + '">' + ts.pain + '/100</b></span><div class="s-bar"><i class="b-pain" style="width:' + ts.pain + '%"></i></div></div>' +
        '<div class="tr-meter"><span>Voglia Sub: <b>' + p.voglia + '%</b> · Energie: <b>' + p.energy + '%</b></span><div class="s-bar"><i class="b-lib" style="width:' + p.voglia + '%"></i></div></div>' +
        '<div class="tr-meter"><span>Lubrificazione: <b>' + (d.needsLube ? (ts.lubeTurns > 0 ? ts.lubeTurns + ' turni' : 'A SECCO! ⚠') : 'Non richiesta') + '</b> (Oli: ×' + lubeAvail + ')</span><div class="s-bar"><i class="b-lube" style="width:' + (d.needsLube ? Math.min(100, ts.lubeTurns * 17) : 100) + '%"></i></div></div>' +
      '</div>';

    const logHtml = '<div class="med-dossier" id="tr-log" style="max-height:36dvh">' + ts.log.map(x => '<p>' + fmtProse(x, p.genere) + '</p>').join('') + '</div>';

    let ctrl = '';
    if (ts.failed) {
      ctrl = '<button type="button" class="btn-sm danger w-full" id="tr-finish">Sessione Fallita — Registra Stati (Sfinita &amp; Indolenzita) →</button>';
    } else if (ts.stopped || ts.step > ts.maxSteps) {
      ctrl = '<button type="button" class="btn-crimson w-full" id="tr-finish">' + (ts.stopped ? 'Chiudi in Sicurezza &amp; Salva Progresso Parziale →' : '★ ADDESTRAMENTO COMPLETATO! Registra Livello &amp; Mosse →') + '</button>';
    } else {
      ctrl = '<div class="m-card"><strong>Step ' + ts.step + ' / ' + ts.maxSteps + ' — Gestisci Ritmo, Lubrificazione e Dolore</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-tra="push">Avanza Step ' + ts.step + ' (Ritmo Calibrato)</button>' +
        '<button type="button" class="btn-sm pink" data-tra="force">Forza Brutale (+2 Step! · Alto Dolore &amp; Rischio!)</button>' +
        '<button type="button" class="btn-sm ok" data-tra="soothe">Scalda &amp; Calma (-22 Dolore, +18% Voglia, -4 Ene)</button>' +
        (d.needsLube ? '<button type="button" class="btn-sm" data-tra="lube"' + (lubeAvail <= 0 ? ' disabled' : '') + '>💧 Applica Olio (+6 Turni Lube · ×' + lubeAvail + ')</button>' : '') +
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
      if (a === 'lube') {
        const ok = consumeFromBagOrBaule('lubrificante_alchemico', 1) || consumeFromBagOrBaule('olio_caldo', 1);
        if (!ok) { toast('Nessuna boccetta di Olio disponibile in Borsa o Baule!'); return; }
        ts.lubeTurns = 6;
        p.voglia = clamp(p.voglia + 12, 0, 100);
        ts.pain = Math.max(0, ts.pain - 15);
        ts.log.push('💧 Versi generosamente una boccetta intera di **Olio Lubrificante caldo** sulla carne tesa di **' + P + '** (+6 turni di scorrimento fluido, -15 Dolore, +12% Voglia!).');
        renderTrainingStep(); return;
      }
      if (a === 'call_sera') {
        if (state.stats.mp < 8) { toast('Servono 8 MP!'); return; }
        state.stats.mp -= 8;
        ts.helperName = 'Sera (Forma Umana)';
        p.voglia = clamp(p.voglia + 16, 0, 100);
        ts.log.push('✦ **Sera** scende in forma umana bloccando le spalle di **' + P + '** e leccandole il collo e i seni mentre lavora con te in una scena a tre bollente (-25% Dolore su tutti gli step!).');
        renderTrainingStep(); return;
      }
      if (a === 'call_sub') {
        const hSub = otherSubs[0];
        if (!hSub) return;
        ts.helperName = hSub.nome.split(',')[0];
        p.voglia = clamp(p.voglia + 14, 0, 100);
        ts.log.push('⛓ **' + ts.helperName + '** si inginocchia accanto a **' + P + '** tenendole fermi i polsi e stuzzicandole i capezzoli e la bocca durante l\'addestramento (-22% Dolore su tutti gli step!).');
        renderTrainingStep(); return;
      }
      if (a === 'soothe') {
        ts.pain = Math.max(0, ts.pain - 22);
        p.voglia = clamp(p.voglia + 18, 0, 100);
        p.energy = Math.max(0, p.energy - 4);
        ts.log.push('Rallenti il ritmo, accarezzi i fianchi di **' + P + '** e la stimoli sul clitoride/inguine finché i muscoli non si rilassano (-22 Dolore, +18% Voglia).');
        if (p.energy <= 0) { ts.failed = true; ts.log.push('**⚠ ENERGIE ESAURITE!** ' + P + ' crolla sfinita senza riuscire a continuare!'); }
        renderTrainingStep(); return;
      }
      if (a === 'stop') {
        ts.stopped = true;
        ts.log.push('Decidi con lucidità di fermarti allo step ' + (ts.step - 1) + '/' + ts.maxSteps + ': **' + P + '** trema ma evita il crollo fisico, conservando tutta l\'elasticità appena guadagnata!');
        renderTrainingStep(); return;
      }

      const isForce = a === 'force';
      const isAff = (p.affinities || []).includes(d.area);
      const isLim = (p.limits || []).includes(d.area);
      const aLv = p.areaLv[d.area] || 0;
      const elBonus = d.elasticZone ? Math.round((p.elasticity[d.elasticZone] || 0) * 0.14) : 0;
      const dryPenalty = (d.needsLube && ts.lubeTurns <= 0) ? 28 : 0;
      const coldPenalty = p.voglia < 40 ? Math.round((40 - p.voglia) * 0.45) : 0;
      const holdReduction = (ts.heldBy || ts.helperName) ? 7 : 0;
      const roomReduction = (state.covo.stanze.includes('stanza_bdsm') ? 3 : 0) + (state.covo.stanze.includes('camera_sospensioni') ? 4 : 0);
      const stepPain = Math.max(4, Math.round(
        (d.basePain + dryPenalty + coldPenalty + (isLim ? 6 : 0) - (isAff ? 5 : 0) - aLv * 1.2 - elBonus - holdReduction - roomReduction) * (isForce ? 1.75 : 1.0)
      ));
      const eneStep = Math.max(3, Math.round((d.energyCost / d.steps) * (isForce ? 1.45 : 1.0)));

      ts.pain = clamp(ts.pain + stepPain, 0, 100);
      p.energy = clamp(p.energy - eneStep, 0, 100);
      p.voglia = clamp(p.voglia + (isAff ? 10 : 5) - (dryPenalty ? 14 : 0), 0, 100);
      if (d.needsLube && ts.lubeTurns > 0) ts.lubeTurns -= 1;
      if (d.elasticZone) p.elasticity[d.elasticZone] = clamp((p.elasticity[d.elasticZone] || 0) + (isForce ? 14 : 9), 0, 100);

      const pool = (TRAINING.step_prose && TRAINING.step_prose[d.area]) ? TRAINING.step_prose[d.area] : ['Avanzi di uno step nell\'addestramento con **{P}**.'];
      const prose = resolveGen(pool[Math.min(pool.length - 1, ts.step - 1)].replace(/\{P\}/g, P), p.genere);
      ts.log.push((dryPenalty ? '⚠ **A SECCO!** ' : '') + prose + ' *(+' + stepPain + ' Dolore, -' + eneStep + '% Ene)*');

      if (ts.pain >= 100 || p.energy <= 0) {
        ts.failed = true;
        ts.log.push('**❌ ADDESTRAMENTO FALLITO!** ' + (ts.pain >= 100 ? 'Il Dolore ha superato il limite sopportabile di **' + P + '**!' : 'Le Energie di **' + P + '** sono crollate a zero!') + ' La sessione si interrompe bruscamente: resta **Sfinita** e **Indolenzita (' + (TRAINING.areas[d.area] || d.area) + ')**!');
      } else {
        ts.step += (isForce ? 2 : 1);
      }
      renderTrainingStep();
    });

    if ($('tr-finish')) $('tr-finish').onclick = () => {
      const badges = [];
      const doneSteps = Math.min(ts.maxSteps, ts.step - 1);
      advanceMinutes(15 + doneSteps * 6);
      if (ts.failed) {
        p.sfinitaUntil = (state.totalMin || 0) + 480;
        p.soreUntil[d.area] = (state.totalMin || 0) + 600;
        p.obbedienza = Math.max(0, (p.obbedienza || 0) - 4);
        p.stress = clamp((p.stress || 0) + 22, 0, 100);
        badges.push('Sessione Fallita', 'Sfinita (8h)', 'Indolenzita: ' + (TRAINING.areas[d.area] || d.area));
      } else if (ts.stopped) {
        const gainOb = Math.max(2, Math.round((doneSteps / ts.maxSteps) * 6));
        p.obbedienza = clamp((p.obbedienza || 0) + gainOb, 0, 100);
        p.soreUntil[d.area] = (state.totalMin || 0) + 240;
        badges.push('Chiusura Sicura (' + doneSteps + '/' + ts.maxSteps + ')', '+' + gainOb + '% Asservimento');
      } else {
        p.areaLv[d.area] = clamp((p.areaLv[d.area] || 0) + 1, 0, 10);
        const obGain = d.steps >= 10 ? 15 : (d.steps >= 7 ? 12 : 10);
        p.obbedienza = clamp((p.obbedienza || 0) + obGain, 0, 100);
        p.asservimento = p.obbedienza;
        state.stats.libido = 0;
        if (d.steps >= 8) p.soreUntil[d.area] = (state.totalMin || 0) + 360;
        badges.push('★ COMPLETATO!', (TRAINING.areas[d.area] || d.area) + ' Lv.' + p.areaLv[d.area], '+' + obGain + '% Asserv.');
        const unlocked = checkSubMoveUnlocks(p, badges, d.unlockMove);
        addRep(4, 0); badges.push('+4 Timore');
        if (unlocked.length) {
          sfx('win');
          toast('★ NUOVA MOSSA SBLOCCATA: ' + unlocked.join(', ') + '!');
        }
      }
      const lastTxt = ts.log[ts.log.length - 1];
      trSession = null;
      setMusic('hub');
      closeModal();
      pushFeed({ kind: ts.failed ? 'enemy' : 'player', title: 'Addestramento · ' + P + ' (' + d.nome + ')', text: lastTxt, badges });
      autoSave(); renderHub();
    };
  }

  // ---------------- HARDCORE NAKED TAVERN WORK ----------------
  function openNakedTavernWorkModal() {
    setMusic('intimate');
    const html =
      '<div class="m-card"><div class="scene-desc" style="font-size:15.5px">' + fmtProse(
        'Arrivi dietro il bancone della **Lanterna Spenta** completamente o parzialmente **nud{o/a}** e senza abbastanza vestiti. **Ottavia** ti guarda incredula, poi ride alzando le spalle: «Qui nessuno regala vestiti gratis, bellezza. Se vuoi guadagnare oro per ricomprarteli, lavori così come sei — e i clienti stasera hanno le mani lunghe e le borse piene!»\n\nAppena esci tra i tavoli con il vassoio di boccali, un tavolo di scaricatori e un mercante ubriaco esplodono in fischi e applausi sventolando monete d\'oro!'
      ) + '</div></div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="nw-basic">Servi ai tavoli a testa alta ignorando i fischi (+25 Oro, +15 XP, +5 Preda)</button>' +
        '<button type="button" class="btn-sm pink" id="nw-touch">Lascia che i clienti ti palpeggino e ti infilino monete addosso (+45 Oro, +28 Voglia, +10 Preda)</button>' +
        '<button type="button" class="btn-sm danger" id="nw-kneel">Servi il mercante ubriaco in ginocchio sotto il tavolo (+70 Oro, +42 Voglia, +14 Preda, -7 Dom)</button>' +
      '</div>';
    openModal('🔥 Turno Nudo alla Lanterna Spenta (Hardcore)', html);

    const finishNakedWork = (oro, lib, preda, ds, title, prose) => {
      state.stats.oro += oro;
      state.stats.libido = clamp(state.stats.libido + lib, 0, state.stats.libido_max);
      state.stats.dom_sub = clamp(state.stats.dom_sub + ds, -50, 50);
      addRep(0, preda);
      state.ottavia.affetto = clamp((state.ottavia.affetto || 0) + 6, 0, 100);
      const b = ['+' + oro + ' Oro', '+' + preda + ' Fama da Preda'];
      awardXp(18, b);
      advanceMinutes(90);
      setMusic('hub'); closeModal();
      setEvent(title, prose, b);
      autoSave();
    };
    $('nw-basic').onclick = () => finishNakedWork(25, 14, 5, 0, 'Turno Nudo Completato', 'Ignori gli sguardi affamati portando birra tra i tavoli completamente espost{o/a}. A fine turno Ottavia ti getta 25 monete: «Coraggio non te ne manca — ora vai in Bottega a coprirti!»');
    $('nw-touch').onclick = () => finishNakedWork(45, 28, 10, -4, 'Mance Sporche in Sala', 'Sorridi lasciando che mani ruvide ti palpeggino le chiappe e il petto nudo a ogni boccale servito: le monete d\'oro piovono sul vassoio fino a farti incassare **45 Oro** con le guance in fiamme!');
    $('nw-kneel').onclick = () => finishNakedWork(70, 42, 14, -7, 'Servizio Sotto il Tavolo', 'Scendi sulle ginocchia sotto il tavolo scuro del mercante mentre la taverna ride intorno: lavori di bocca e di mani finché l\'uomo non esplode gettandoti **70 Oro** sul pavimento. Abbastanza per comprarti un guardaroba intero… ma ora mezza Kharven ti guarda come una preda facile!');
  }

  // ---------------- OTTAVIA RELATIONSHIP PATH (DOM & SUB BACKROOM SCENES) ----------------
  function openOttaviaPrivateModal() {
    ensureV1State();
    setMusic('intimate');
    const aff = state.ottavia.affetto || 0;
    const html =
      '<div class="m-card"><div class="m-row"><strong>Ottavia — La Padrona della Lanterna Spenta</strong><span class="pill-gold">Intesa: ' + aff + '/100</span></div>' +
      '<div class="scene-desc" style="font-size:15.5px">' + fmtProse(
        'Ottavia chiude a chiave la porta del retrobottega tra i barili di vino speziato, sciogliendosi i capelli scuri e squadrandoti con uno sguardo caldo e spudorato: «Hai salvato la mia sala e mi hai dimostrato che sai reggere Kharven. Qui dietro non c\'è nessun cliente a guardarci… chi comanda stanotte, mio {Signore/Signora}?»'
      ) + '</div></div>' +
      '<div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="ott-dom">Piega Ottavia sui barili di vino e prendila da Dom (+12 Intesa, +8 Dom, Libido 0)</button>' +
        '<button type="button" class="btn-sm pink" id="ott-sub">Lascia che Ottavia ti leghi al tavolo e ti disciplini da Sub (+12 Intesa, -8 Dom, Libido 0)</button>' +
        '<button type="button" class="btn-sm" id="ott-drink">Bevi la sua riserva segreta parlando dei Quattro Vicari (+30 HP, +15 MP, +8 Intesa)</button>' +
      '</div>';
    openModal('🍷 Retrobottega Privato · Ottavia', html);

    $('ott-dom').onclick = () => {
      state.ottavia.affetto = clamp((state.ottavia.affetto || 0) + 12, 0, 100);
      state.ottavia.dom_rel = clamp((state.ottavia.dom_rel || 0) + 10, -50, 50);
      state.stats.dom_sub = clamp(state.stats.dom_sub + 8, -50, 50);
      state.stats.libido = 0;
      addRep(4, 0); advanceMinutes(45);
      sfx('win'); setMusic('hub'); closeModal();
      setEvent('Ottavia sui Barili (Percorso Dom)', 'La afferri per i fianchi sodi sollevandole la gonna pesante sui barili di quercia. **Ottavia** ride rauca mordendosi le nocche mentre la pieghi sotto il tuo ritmo pesante, schiaffeggiandole le chiappe piene finché la locandiera più tosta dei Bassifondi non esplode in un orgasmo lungo tra le tue mani: «Cazzo… torna qui dietro quando vuoi!»', ['+12 Intesa Ottavia', '+8 Dom', 'Libido Azzerata']);
      autoSave();
    };
    $('ott-sub').onclick = () => {
      state.ottavia.affetto = clamp((state.ottavia.affetto || 0) + 12, 0, 100);
      state.ottavia.dom_rel = clamp((state.ottavia.dom_rel || 0) - 10, -50, 50);
      state.stats.dom_sub = clamp(state.stats.dom_sub - 8, -50, 50);
      state.stats.libido = 0;
      advanceMinutes(45);
      sfx('win'); setMusic('hub'); closeModal();
      setEvent('Sotto la Mano di Ottavia (Percorso Sub)', '**Ottavia** ti spinge di schiena sul tavolo di cantina con una forza sorprendente, ti slaccia i vestiti e ti lega i polsi con un grembiule di cuoio. Con la sicurezza di una donna che comanda i Bassifondi da vent\'anni ti cavalca e ti munge senza lasciarti tregua finché non vieni tremando sotto di lei, poi ti bacia la fronte sciogliendoti: «Così impari a rilassarti ogni tanto.»', ['+12 Intesa Ottavia', '-8 Dom', 'Libido Azzerata']);
      autoSave();
    };
    $('ott-drink').onclick = () => {
      state.ottavia.affetto = clamp((state.ottavia.affetto || 0) + 8, 0, 100);
      state.stats.hp = clamp(state.stats.hp + 30, 1, state.stats.hp_max);
      state.stats.mp = clamp(state.stats.mp + 15, 0, state.stats.mp_max);
      advanceMinutes(30);
      setMusic('hub'); closeModal();
      setEvent('Riserva Segreta di Ottavia', 'Sorseggi vino scuro e caldo seduto accanto a Ottavia mentre ti racconta retroscena sui Quattro Vicari e sulla Corte di Velluto (+30 HP, +15 MP).', ['+30 HP', '+15 MP', '+8 Intesa Ottavia']);
      autoSave();
    };
  }

  // TENDA MODAL (SOLO / GRUPPO / SERA / SOTTOMISSIONE)
  function openTendaModal() {
    const canCamp = bagQty('tenda_viaggio') > 0 || state.hub === 'covo_sotterraneo' || state.hub === 'stanza_ottavia';
    const sv = state.survival;
    let html = '<div class="m-card"><div class="m-row"><strong>Sopravvivenza &amp; Accampamento</strong><span class="pill-muted">Stanchezza ' + sv.stanchezza + '% · Sazietà ' + sv.sazieta + '% · Igiene ' + sv.igiene + '%</span></div></div>';
    if (!canCamp) {
      html += '<div class="m-card">Non hai ancora una **Tenda da Spedizione** in Borsa. Comprala alla **Bottega del Cuoio** in Piazza dei Canali (oppure usa il tuo Covo / Stanza 3)!</div>';
      openModal('Tenda & Accampamento', html);
      return;
    }

    const validIds = new Set(state.sera.sveglia ? ['sera'] : []);
    state.prigioniere.forEach(p => validIds.add(p.id));
    tendaSelected = tendaSelected.filter(id => validIds.has(id));
    if (!tendaSelected.length && validIds.size) tendaSelected = [Array.from(validIds)[0]];

    const chips = (state.sera.sveglia ? '<button type="button" class="chip' + (tendaSelected.includes('sera') ? ' active' : '') + '" data-tw="sera">Sera (Forma Umana)</button>' : '') +
      state.prigioniere.map(p => '<button type="button" class="chip' + (tendaSelected.includes(p.id) ? ' active' : '') + '" data-tw="' + p.id + '">' + esc(p.nome.split(',')[0]) + '</button>').join('');

    html += '<div class="m-card"><div class="chip-row">' +
      '<button type="button" class="btn-sm ok" id="t-sleep">Dormi (Full HP/MP)</button>' +
      '<button type="button" class="btn-sm" id="t-eat"' + (bagQty('razioni_viaggio') ? '' : ' disabled') + '>Mangia Razione (' + bagQty('razioni_viaggio') + ')</button>' +
      '<button type="button" class="btn-sm" id="t-wash"' + (bagQty('otre_sapone') ? '' : ' disabled') + '>Lavati (' + bagQty('otre_sapone') + ')</button>' +
    '</div></div>';

    if (validIds.size) {
      html += '<div class="m-card"><strong>Intimità in Tenda / Alcova (Singolo o Gruppo)</strong>' +
        '<div class="muted" style="font-size:11.5px">Seleziona una o più compagne (anche insieme a Sera):</div>' +
        '<div class="chip-row">' + chips + '</div>' +
        '<div class="chip-row">' +
          '<button type="button" class="btn-sm" data-ta="orale">Orale / Pompino</button>' +
          '<button type="button" class="btn-sm" data-ta="vaginale">Vaginale</button>' +
          '<button type="button" class="btn-sm" data-ta="anale">Anale</button>' +
          '<button type="button" class="btn-sm danger" data-ta="sub">Sottomettiti (Fatti legare e usare)</button>' +
          (tendaSelected.length >= 2 ? '<button type="button" class="btn-crimson" data-ta="gruppo">Sessione di Gruppo (' + tendaSelected.length + ')</button>' : '') +
        '</div></div>';
    }
    openModal('Tenda & Accampamento', html);

    $('t-sleep').onclick = () => { state.stats.hp = state.stats.hp_max; state.stats.mp = state.stats.mp_max; sv.stanchezza = 0; advanceTime(1); toast('Riposo completo!'); autoSave(); renderHud(); closeModal(); maybeTriggerSeraRandom('rest'); };
    if ($('t-eat')) $('t-eat').onclick = () => { if (removeBag('razioni_viaggio', 1)) { sv.sazieta = clamp(sv.sazieta + 45, 0, 100); state.stats.hp = clamp(state.stats.hp + 20, 1, state.stats.hp_max); toast('+45% Sazietà, +20 HP'); autoSave(); renderHud(); openTendaModal(); } };
    if ($('t-wash')) $('t-wash').onclick = () => { if (removeBag('otre_sapone', 1)) { sv.igiene = clamp(sv.igiene + 60, 0, 100); toast('+60% Igiene'); autoSave(); openTendaModal(); } };

    $('modal-body').querySelectorAll('[data-tw]').forEach(b => b.onclick = () => {
      const id = b.dataset.tw;
      if (tendaSelected.includes(id)) { if (tendaSelected.length > 1) tendaSelected = tendaSelected.filter(x => x !== id); }
      else tendaSelected.push(id);
      openTendaModal();
    });
    $('modal-body').querySelectorAll('[data-ta]').forEach(b => b.onclick = () => {
      const act = b.dataset.ta;
      const prigs = state.prigioniere.filter(p => tendaSelected.includes(p.id));
      const hasSera = tendaSelected.includes('sera');
      if (act === 'vaginale') {
        const ch = prigs.find(p => p.equip && p.equip.castita);
        if (ch) { toast(ch.nome.split(',')[0] + ' ha la Castità chiusa! Rimuovila in Modifica o scegli Anale/Orale.'); return; }
      }
      const names = (hasSera ? ['Sera'] : []).concat(prigs.map(p => p.nome.split(',')[0]));
      const who = names.length > 1 ? names.slice(0, -1).join(', ') + ' e ' + names[names.length - 1] : names[0];
      const texts = {
        orale: 'Sotto il telo scuro fai inginocchiare **' + who + '** sulle pelli: tra labbra calde, saliva e controllo serrato ti lasci servire con la bocca fino al culmine.',
        vaginale: 'Stendi **' + who + '** sulle coperte e prendi un ritmo profondo e padrone finché non venite insieme senza fiato.',
        anale: 'Con olio caldo e mano ferma pieghi **' + who + '** in avanti, affondando lento e deciso nel suo anello stretto fino a un orgasmo travolgente.',
        sub: 'Consegni corde e controllo a **' + who + '**: ti legano i polsi al palo, ti spogliano e ti usano al loro ritmo implacabile finché non cedi tremando.',
        gruppo: 'La tenda si trasforma in una sessione di gruppo bollente con **' + who + '**: mani, bocche e spinte si intrecciano senza tregua finché nessuno riesce più a reggersi in piedi.'
      };
      const ds = act === 'sub' ? -8 : 5;
      state.stats.libido = 0;
      state.stats.dom_sub = clamp(state.stats.dom_sub + ds, -50, 50);
      sv.igiene = Math.max(0, sv.igiene - 18);
      if (hasSera) state.sera.fiducia = clamp(state.sera.fiducia + 3, 0, 100);
      prigs.forEach(p => { p.obbedienza = clamp(p.obbedienza + (act === 'sub' ? 2 : 6), 0, 100); });
      unlockColl('galleria', 'gal_tenda');
      closeModal();
      setEvent('Notte in Tenda · ' + act.toUpperCase(), texts[act], ['Libido Azzerata', (ds > 0 ? '+' : '') + ds + ' Dom/Sub', 'Galleria Sbloccata!']);
      autoSave();
    });
  }


  // ---------------- LIVING WORLD PIAZZA (PETPLAY, PONYPLAY & LEASHES) ----------------
  function openMondoVivoPiazza() {
    const hasPrig = state.prigioniere.length > 0;
    const ponyPrig = state.prigioniere.find(p => prisonerSetInfo(p).pony >= 2);
    const petPrig = state.prigioniere.find(p => prisonerSetInfo(p).pet >= 2);
    const scenes = [
      {
        t: 'Convoglio Ponyplay sul Molo',
        d: 'Un mercante di spezie attraversa il ponte guidando una **ponygirl** muscolosa in finimenti di cuoio nero, paraocchi, morso in bocca, stivali a zoccolo e due grosse bisacce laterali piene di merci. La coda equina oscilla a ogni passo cadenzato mentre i passanti si scostano con naturalezza: a Kharven il ponyplay è prestigio e capacità di carico.'
      },
      {
        t: 'Pet Umano fuori dalla Bottega',
        d: 'Accanto all\'insegna di cuoio, un giovane **pet umano** con maschera, orecchie, guanti a zampa chiusi e plug con coda di volpe aspetta in ginocchio sui cuscini con il guinzaglio legato a un anello di ferro. Ogni volta che muove il collo il campanello tintinna, attirando sorrisi divertiti dai clienti.'
      },
      {
        t: 'Padrone al Guinzaglio tra le Lanterne',
        d: 'Una nobildonna della Corte di Velluto attraversa la piazza trascinando al guinzaglio corto un prigioniero imbavagliato e chiuso in cintura di castità, diretto verso l\'Ambulatorio della Cerusica per una visita di controllo.'
      }
    ];
    const pick = scenes[Math.floor(Math.random() * scenes.length)];
    let html = '<div class="m-card"><strong>' + pick.t + '</strong><div class="scene-desc" style="font-size:15px">' + fmtText(pick.d) + '</div></div>';
    html += '<div class="m-card"><strong>Interazioni in Piazza</strong><div class="chip-row">' +
      '<button type="button" class="btn-sm" id="mv-tip">Paga 15 Oro per dare un ordine al Pet/Pony esposto (+Voglia, +Dom)</button>' +
      (hasPrig ? '<button type="button" class="btn-crimson" id="mv-walk">Porta al guinzaglio in Piazza una tua Prigioniera/Sottomessa (+Oro &amp; +Obb.)</button>' : '<span class="muted" style="font-size:11.5px">Cattura almeno una Prigioniera per portarla al guinzaglio o in parata Pet/Pony in Piazza!</span>') +
    '</div></div>';

    openModal('Kharven Viva — Piazza dei Canali', html);
    $('mv-tip').onclick = () => {
      if (state.stats.oro < 15) { toast('Servono 15 Oro!'); return; }
      state.stats.oro -= 15;
      state.stats.dom_sub = clamp(state.stats.dom_sub + 4, -50, 50);
      state.stats.libido = clamp(state.stats.libido + 18, 0, state.stats.libido_max);
      closeModal();
      setEvent('Ordine in Piazza', 'Lasci 15 monete al padrone e prendi il guinzaglio per qualche minuto: costringi il sottomesso a mettersi in mostra davanti ai passanti tra pacche, trazioni al morso e respiri corti.', ['-15 Oro', '+4 Dom', '+18 Voglia']);
      autoSave();
    };
    if ($('mv-walk')) $('mv-walk').onclick = () => {
      const p = ponyPrig || petPrig || state.prigioniere[0];
      const si = prisonerSetInfo(p);
      const gain = 25 + (si.pony >= 2 ? 25 : 0) + (si.pet >= 2 ? 20 : 0);
      state.stats.oro += gain;
      state.stats.dom_sub = clamp(state.stats.dom_sub + 5, -50, 50);
      p.obbedienza = clamp(p.obbedienza + 6, 0, 100);
      unlockColl('galleria', 'gal_pet_pony');
      const styleTxt = si.pony >= 2
        ? 'in pieno assetto **Ponyplay** (finimenti e zoccoli) facendo sfilare il tuo pony umano lungo i canali tra applausi e scommesse'
        : si.pet >= 2
          ? 'in tenuta **Petplay** a quattro zampe al guinzaglio corto tra le risate ammirate dei mercanti'
          : 'al guinzaglio stretto tra le bancarelle dei Bassifondi sotto gli occhi di tutti';
      closeModal();
      setEvent('Parata in Piazza · ' + p.nome.split(',')[0], 'Porti **' + p.nome + '** ' + styleTxt + '. Raccogli **+' + gain + ' Oro** in mance e scommesse mentre l\'orgoglio di ' + p.nome.split(',')[0] + ' cede ancora un po\'.', ['+' + gain + ' Oro', '+6% Obbedienza', '+5 Dom', 'Galleria Sbloccata!']);
      autoSave();
    };
  }

  // ---------------- BAULE DEL COVO (INFINITE STORAGE) ----------------
  function openBauleModal() {
    ensureV92State();
    const cap = bagCapacityInfo();
    const used = bagUsedSlots();
    let html = '<div class="m-card"><div class="m-row"><strong>Borsa in Viaggio: ' + used + ' / ' + cap.total + ' slot</strong><span class="pill-gold">Baule Covo: Infinito</span></div>' +
      '<div class="muted" style="font-size:11.5px">Base ' + cap.baseCap + ' + Zaino ' + cap.zainoCap + ' + Compagne ' + cap.prigCap + ' + Soma Ponyplay ' + cap.ponyCap + (cap.ponyReady ? ' (Attiva!)' : ' (Equipaggia Finimenti Ponyplay per attivare Bisacce/Basti)') + '</div></div>';

    html += '<div class="m-card"><strong>Deposita dalla Borsa al Baule</strong>' +
      (state.bag.length
        ? '<div class="chip-row">' + state.bag.map(b => '<button type="button" class="chip" data-dep="' + b.id + '">→ ' + esc(CAT_MAP[b.id] ? CAT_MAP[b.id].nome : b.id) + ' ×' + b.qty + ' (' + itemWeight(b.id) + ' sl)</button>').join('') + '</div>'
        : '<div class="muted">Borsa vuota.</div>') + '</div>';

    html += '<div class="m-card"><strong>Preleva dal Baule alla Borsa</strong>' +
      (state.baule.length
        ? '<div class="chip-row">' + state.baule.map(b => '<button type="button" class="chip" data-take="' + b.id + '">← ' + esc(CAT_MAP[b.id] ? CAT_MAP[b.id].nome : b.id) + ' ×' + b.qty + ' (' + itemWeight(b.id) + ' sl)</button>').join('') + '</div>'
        : '<div class="muted">Baule vuoto.</div>') + '</div>';

    openModal('Baule del Sotterraneo & Soma Ponyplay', html);
    $('modal-body').querySelectorAll('[data-dep]').forEach(b => b.onclick = () => {
      const id = b.dataset.dep;
      if (!removeBag(id, 1)) return;
      const ex = state.baule.find(x => x.id === id);
      if (ex) ex.qty += 1; else state.baule.push({ id, qty: 1 });
      autoSave(); openBauleModal();
    });
    $('modal-body').querySelectorAll('[data-take]').forEach(b => b.onclick = () => {
      const id = b.dataset.take;
      const w = itemWeight(id);
      if (bagUsedSlots() + w > bagCapacityInfo().total) { toast('Borsa piena! Compra uno Zaino o equipaggia Finimenti Ponyplay + Bisacce!'); return; }
      const idx = state.baule.findIndex(x => x.id === id);
      if (idx < 0) return;
      state.baule[idx].qty -= 1;
      if (state.baule[idx].qty <= 0) state.baule.splice(idx, 1);
      addBag(id, 1);
      autoSave(); openBauleModal();
    });
  }

  // ---------------- 4-PHASE LONG-FORM MEDICAL PLAY ENGINE (600-950 WORDS PER VISIT) ----------------
  let medSession = null;

  function openMedicalSetup(location, mode) {
    if (location === 'covo' && !state.covo.stanze.includes('sala_clinica')) {
      openModal('Sala Clinica Non Costruita', '<div class="m-card">Costruisci prima la **Sala Clinica (140 Oro)** dentro **Gestione Covo & Stanze** per eseguire visite, speculum, enema e sounding nel tuo Sotterraneo!</div>');
      return;
    }
    if (mode === 'sub') {
      startMedicalSession({ location, mode: 'sub', actor: location === 'covo' ? 'Sera (Fata Oscura)' : 'Dottoressa Vespera', subject: state, isPg: true });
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
    medSession = {
      location: cfg.location,
      mode: cfg.mode,
      actor: cfg.actor,
      subject: cfg.subject,
      isPg: cfg.isPg,
      step: 1,
      log: [],
      effects: { ob: 0, stress: 0, hp: 0, libido: 0, dom: 0, igiene: 0, oro: 0 },
      itemToEquip: null
    };
    const s = cfg.subject;
    const nm = cfg.isPg ? 'tu' : s.nome.split(',')[0];
    const ob = cfg.isPg ? 50 : (s.obbedienza || 40);
    const introRoom = cfg.location === 'ambulatorio'
      ? 'La porta pesante dell\'**Ambulatorio della Cerusica** si chiude con un tonfo sordo. Le lampade a olio bianco gettano una luce fredda e spietata sul lettino in ferro battuto, sulle staffe d\'acciaio lucido e sul vassoio di strumenti appena sterilizzati. **Dottoressa Vespera** fa schioccare i guanti in lattice nero sulle dita sottili senza un accenno di sorriso.'
      : 'Chiudi il chiavistello della tua **Sala Clinica** nel Sotterraneo. L\'odore di erbe antisettiche, olio caldo e acciaio freddo riempie la stanza di pietra mentre disponi con calma speculum, sonde d\'argento e sacca da enema sul carrello accanto al lettino.';
    const react = cfg.isPg
      ? 'Senti il cuore accelerare mentre ti spogli fino alla pelle nuda davanti agli strumenti lucidi: ogni fibra del corpo percepisce la vulnerabilità assoluta di chi sta per salire sulle staffe senza poter muovere un dito.'
      : ob >= 80
        ? '**' + nm + '** (ormai devota) si spoglia senza farsi ripetere l\'ordine, lo sguardo basso e le guance accese di calore mentre aspetta di sapere in quale posizione vuoi immobilizzarl' + (s.genere === 'uomo' ? 'o' : 'a') + '.'
        : '**' + nm + '** trattiene il fiato fissando i ferri lucidi sul carrello, i muscoli tesi e gli occhi pieni di ribellione nervosa mentre le cinghie di cuoio vengono slacciate per accoglierl' + (s.genere === 'uomo' ? 'o' : 'a') + '.';
    medSession.log.push(introRoom + ' ' + react);
    renderMedicalStep();
  }

  function renderMedicalStep() {
    const ms = medSession;
    const s = ms.subject;
    const isFemale = s.genere === 'donna';
    const subName = ms.isPg ? 'il tuo corpo' : s.nome.split(',')[0];
    const header = '<div class="med-step-bar"><span>' + (ms.step <= 4 ? 'Procedura Clinica · Fase ' + ms.step + ' / 4' : 'Referto Clinico Finale · Completato') + '</span><span>' + (ms.mode === 'sub' ? 'Modalità Paziente (Sub)' : 'Modalità Dominio (Dom)') + '</span></div>';
    const dossier = '<div class="med-dossier" id="med-dossier">' + ms.log.map(p => '<p>' + fmtText(p) + '</p>').join('') + '</div>';

    let choicesHtml = '';
    if (ms.step === 1) {
      choicesHtml = '<div class="m-card"><strong>Fase 1 — Posizione &amp; Immobilizzazione</strong><div class="chip-row">' +
        '<button type="button" class="btn-sm" data-m1="staffe">Lettino Ginecologico con Staffe Spalancate</button>' +
        '<button type="button" class="btn-sm" data-m1="novanta">Panca Clinica a Novanta (Polsi &amp; Caviglie bloccati)</button>' +
        '<button type="button" class="btn-sm pink" data-m1="apribocca">Sedia Clinica + Apribocca Metallico a Vite</button>' +
      '</div></div>';
    } else if (ms.step === 2) {
      choicesHtml = '<div class="m-card"><strong>Fase 2 — Ispezione &amp; Apertura (Speculum)</strong><div class="chip-row">' +
        (isFemale ? '<button type="button" class="btn-crimson" data-m2="spec_vag">Speculum Vaginale a Vite (Apertura Progressiva &amp; Oli)</button>' : '') +
        '<button type="button" class="btn-crimson" data-m2="spec_ana">Speculum Anale Dilatatore a Vite (Ispezione Profonda)</button>' +
        '<button type="button" class="btn-sm pink" data-m2="esame_seno">Ispezione Genitali &amp; Capezzoli (Pinze, Ghiaccio &amp; Calore)</button>' +
      '</div></div>';
    } else if (ms.step === 3) {
      choicesHtml = '<div class="m-card"><strong>Fase 3 — Procedura Principale</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-m3="sounding">Sounding Forzato (Sonde Uretrali d\'Argento Progressive)</button>' +
        '<button type="button" class="btn-sm ok" data-m3="enema_acqua">Enema Alchemico — Acqua Tiepida + Ritenzione con Plug</button>' +
        '<button type="button" class="btn-sm pink" data-m3="enema_afro">Enema Alchemico — Infuso Afrodisiaco Bollente</button>' +
        '<button type="button" class="btn-sm" data-m3="enema_tonico">Enema Alchemico — Tonico Curativo (+50 HP)</button>' +
        '<button type="button" class="btn-sm danger" data-m3="estim">Sonda E-Stim Clinica Bipolare (Scariche Ritmiche)</button>' +
      '</div></div>';
    } else if (ms.step === 4) {
      choicesHtml = '<div class="m-card"><strong>Fase 4 — Valutazione, Culmine &amp; Chiusura</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-m4="culmine">Forza il Culmine sul Lettino (Mungitura / Vibrazione Estrema)</button>' +
        '<button type="button" class="btn-sm pink" data-m4="nega">Nega l\'Orgasmo &amp; Sigilla (Lascia Sul Filo · +Obbedienza)</button>' +
        '<button type="button" class="btn-sm" data-m4="plug_uscita">Chiudi la Visita lasciando uno Strumento/Plug indosso</button>' +
      '</div></div>';
    } else {
      choicesHtml = '<button type="button" class="btn-gold-outline w-full" id="med-finish">Chiudi il Referto Clinico e Torna all\'Hub →</button>';
    }

    openModal('Medical Play · ' + (ms.isPg ? 'Paziente: ' + state.nome : s.nome.split(',')[0]), header + dossier + choicesHtml);
    const dos = $('med-dossier');
    if (dos) dos.scrollTop = dos.scrollHeight;

    $('modal-body').querySelectorAll('[data-m1]').forEach(b => b.onclick = () => {
      const k = b.dataset.m1;
      if (k === 'staffe') {
        ms.log.push('**Immobilizzazione sulle Staffe:** Le caviglie vengono sollevate e serrate con fibbie di cuoio spesso alle staffe laterali, costringendo le ginocchia a restare completamente divaricate. Le cinghie sui polsi inchiodano le braccia lungo i fianchi del lettino freddo: ogni centimetro dell\'inguine e del bacino resta esposto alla luce cruda della lampada, senza alcuna possibilità di chiudere le gambe o sottrarsi allo sguardo clinico di ' + ms.actor + '. Il respiro si fa subito corto mentre le dita guantate in lattice nero saggiando la temperatura della pelle nuda scendono lente dall\'addome fino all\'interno coscia.');
        ms.effects.ob += 6; ms.effects.stress += 6;
      } else if (k === 'novanta') {
        ms.log.push('**Panca Clinica a Novanta:** ' + (ms.isPg ? 'Vieni piegato' : subName + ' viene piegat' + (isFemale ? 'a' : 'o')) + ' a pancia in giù sopra la panca imbottita, con il petto compresso contro il cuoio freddo, i polsi bloccati agli anelli inferiori e le caviglie separate dalla barra divaricatrice. La schiena resta inarcata in una posa di totale vulnerabilità: le natiche sono sollevate alla perfezione verso ' + ms.actor + ', mentre un filo d\'olio sterile freddo scivola lungo il solco strappando un brivido involontario e un sussulto trattenuto nelle cinghie.');
        ms.effects.ob += 8; ms.effects.stress += 7;
      } else {
        ms.log.push('**Sedia Clinica & Apribocca Metallico:** Oltre alle cinghie strette su torso e cosce, ' + ms.actor + ' inserisce con calma chirurgica l\'**apribocca metallico a vite** tra i denti, girando lentamente il perno finché la mascella non resta bloccata spalancata. Ogni protesta si trasforma in un mugolio roco e umido mentre la saliva lucida il labbro inferiore: il silenzio forzato e la totale perdita di controllo mandano il battito alle stelle prima ancora che inizi l\'esame vero e proprio.');
        ms.effects.ob += 10; ms.effects.stress += 10;
      }
      ms.step = 2; renderMedicalStep();
    });

    $('modal-body').querySelectorAll('[data-m2]').forEach(b => b.onclick = () => {
      const k = b.dataset.m2;
      if (k === 'spec_vag') {
        ms.log.push('**Speculum Vaginale a Vite:** ' + ms.actor + ' riscalda appena le valvole d\'acciaio lucido nell\'olio trasparente prima di appoggiarle contro le labbra intime già umide di tensione. La penetrazione del metallo è lenta, inesorabile, accompagnata dal clic secco della vite che gira giro dopo giro: le pareti interne si aprono progressivamente fino a bloccarsi spalancate sotto il fascio diretto della lanterna. Un gemito profondo sfugge alla gola mentre un tampone intriso di essenza tiepida viene passato all\'interno con lentezza clinica, rendendo ogni nervo ipersensibile e completamente esposto.');
        ms.effects.ob += 8; ms.effects.libido += 25; ms.effects.stress += 8;
      } else if (k === 'spec_ana') {
        ms.log.push('**Speculum Anale Dilatatore:** Dopo aver cosparso generosamente l\'anello stretto di olio denso con due dita in lattice nero, ' + ms.actor + ' introduce la punta conica dello **speculum anale** con pressione costante e implacabile. Appena la vite inizia a girare, lo scatto metallico apre gradualmente il muscolo fino a una dilatazione piena e bloccata: il senso di riempimento e di esposizione totale fa tremare le cosce contro le staffe. ' + ms.actor + ' osserva l\'apertura tenuta ferma dal ferro, accarezzando il bordo teso con la punta fredda di una bacchetta di vetro prima di procedere.');
        ms.effects.ob += 10; ms.effects.libido += 28; ms.effects.stress += 11;
      } else {
        ms.log.push('**Ispezione Sensoriale Estrema:** ' + ms.actor + ' alterna un cubetto di ghiaccio alchemico e olio bollente sui capezzoli e lungo i genitali, applicando poi due pinze chirurgiche calibrate che stringono la carne sensibile con precisione millimetrica. Ogni respiro fa oscillare il metallo, amplificando la tensione fino a trasformare il disagio iniziale in una scarica continua di eccitazione.');
        ms.effects.ob += 7; ms.effects.libido += 30; ms.effects.stress += 8;
      }
      ms.step = 3; renderMedicalStep();
    });

    $('modal-body').querySelectorAll('[data-m3]').forEach(b => b.onclick = () => {
      const k = b.dataset.m3;
      if (k === 'sounding') {
        ms.log.push('**Sounding Forzato (Sonde Uretrali d\'Argento):** Sul vassoio brillano tre sonde d\'argento sterile di calibro crescente, immerse nell\'olio scivoloso. ' + ms.actor + ' afferra la prima asticella fredda e la guida con mano ferma e clinica all\'interno dell\'uretra, lasciando che il peso stesso del metallo scivoli in profondità centimetro dopo centimetro. Un brivido violento attraversa il bacino mentre i muscoli si contraggono d\'istinto; senza fretta, la prima sonda lascia posto alla seconda, più piena e pesante, che viene mossa avanti e indietro con piccoli tocchi calibrati capaci di far inarcare la schiena tra spasmi di controllo assoluto e piacere bruciante.');
        ms.effects.ob += 14; ms.effects.libido += 35; ms.effects.stress += 14; ms.itemToEquip = 'sonda_sounding';
      } else if (k === 'enema_acqua') {
        ms.log.push('**Enema Alchemico (Inserimento Cannula, Riempimento & Ritenzione):** ' + ms.actor + ' appende la sacca di gomma scura all\'asta d\'acciaio sopra il lettino, cosparge la lunga cannula di olio trasparente e la spinge piano dentro il culo dilatato fino alla base, facendo sussultare i fianchi nelle cinghie. Appena apre la valvola d\'ottone, il getto tiepido e profumato di erbe inizia a scorrere dentro l\'intestino con un gorgoglio sordo: la pancia si gonfia centimetro dopo centimetro, la pressione interna diventa intensa e impossibile da trattenere senza gemere. Solo quando la sacca è vuota ' + ms.actor + ' sfila la cannula con uno schiocco umido e tappa subito il foro con un **plug d\'acciaio freddo**, costringendo il paziente a trattenere tutto per lunghi minuti tremanti prima di permettere finalmente lo svuotamento completo nella bacinella clinica.');
        ms.effects.ob += 12; ms.effects.igiene = 100; ms.effects.stress += 8; ms.itemToEquip = 'plug_piccolo';
      } else if (k === 'enema_afro') {
        ms.log.push('**Enema con Infuso Afrodisiaco:** Nel tubo d\'infusione scorre un liquido ambrato e denso distillato dai fiori scuri di Kharven. Appena il fluido caldo si diffonde all\'interno, un\'ondata di calore liquido esplode dal basso ventre fino alla gola: la pelle si arrossa di colpo, i capezzoli si tendono e ogni minimo sfioramento del lattice nero strappa gemiti rotti. Bloccato dalle cinghie e riempito di quell\'essenza bollente, ' + (ms.isPg ? 'il tuo corpo trema' : subName + ' trema') + ' in preda a una Voglia travolgente che cancella ogni residuo d\'orgoglio.');
        ms.effects.ob += 13; ms.effects.libido += 45; ms.effects.stress += 12;
      } else if (k === 'enema_tonico') {
        ms.log.push('**Infusione Tonica Rigenerante:** Attraverso la cannula clinica viene somministrato un infuso verde-oro ad assorbimento immediato. Dopo il disagio iniziale della pressione interna, un calore limpido si irradia nei muscoli chiudendo tagli, lividi e fatica accumulata negli scontri (+50 HP recuperati sul lettino).');
        ms.effects.hp += 50; ms.effects.ob += 8; ms.effects.stress += 5;
      } else {
        ms.log.push('**Elettro-Stimolazione Clinica (E-Stim):** Gli elettrodi bipolari vengono posizionati in profondità e collegati al condensatore d\'ottone. Al primo giro di manopola un ronzio basso fa vibrare i nervi pelvici; al secondo livello i muscoli interni iniziano a contrarsi ritmicamente da soli contro ogni volontà, trasformando il lettino in una macchina di estasi forzata da cui è impossibile scappare.');
        ms.effects.ob += 13; ms.effects.libido += 40; ms.effects.stress += 13; ms.itemToEquip = 'sonda_estim_bipolare';
      }
      ms.step = 4; renderMedicalStep();
    });

    $('modal-body').querySelectorAll('[data-m4]').forEach(b => b.onclick = () => {
      const k = b.dataset.m4;
      if (k === 'culmine') {
        const climaxDetail = isFemale
          ? ms.actor + ' spalanca le cosce bloccate nelle staffe e affonda due dita guantate di lattice lucido nella figa fradicia mentre preme la bacchetta vibrante dritta sul clitoride gonfio. Ogni spasmo interno viene cavalcato senza pietà finché la figa non si contrae furiosa schizzando caldo sui guanti neri in un orgasmo lungo e incontrollabile.'
          : ms.actor + ' lubrifica due dita guantate di lattice nero, scivola a fondo nel culo caldo premendo ritmicamente dritto sulla **prostata** gonfia mentre l\'altra mano munge il cazzo duro dalla base al glande. La doppia stimolazione spezza ogni resistenza in pochi secondi: il cazzo pulsa violentemente spruzzando sborra calda sul ventre nudo mentre la prostata continua a vibrare sotto le dita cliniche.';
        ms.log.push('**Chiusura — Orgasmo Clinico Forzato:** Senza sciogliere una sola cinghia, ' + climaxDetail + ' Quando gli ultimi tremiti si placano sul lettino d\'acciaio, ' + (ms.isPg ? 'crolli' : subName + ' crolla') + ' senza fiato e completamente docile. Le cinghie vengono infine allentate e il referto viene sigillato.');
        ms.effects.libido = -100; ms.effects.ob += 8; ms.effects.dom += (ms.mode === 'sub' ? -8 : 6);
        if (ms.mode === 'sub' && ms.location === 'ambulatorio') { ms.effects.hp += 40; ms.effects.oro += 25; }
      } else if (k === 'nega') {
        ms.log.push('**Chiusura — Orgasmo Negato & Controllo:** Proprio a un millimetro dal precipizio, ' + ms.actor + ' ritira le mani con freddezza assoluta, lasciando il corpo teso e tremante sul bordo del culmine senza concedere sollievo. Quella frustrazione sospesa brucia sotto pelle molto più di qualsiasi punizione, scolpendo obbedienza e dipendenza nella mente mentre le cinghie vengono sciolte.');
        ms.effects.ob += 15; ms.effects.libido += 20; ms.effects.dom += (ms.mode === 'sub' ? -10 : 8);
        if (ms.mode === 'sub' && ms.location === 'ambulatorio') { ms.effects.hp += 40; ms.effects.oro += 35; }
      } else {
        const eqId = ms.itemToEquip || 'plug_piccolo';
        const eqItem = CAT_MAP[eqId];
        ms.log.push('**Chiusura — Dispositivo Permanente:** Al termine della procedura, ' + ms.actor + ' lascia **' + (eqItem ? eqItem.nome : 'il dispositivo clinico') + '** fissato al suo posto prima di sciogliere le staffe, così che ogni passo fuori dalla stanza ricordi chi detiene il controllo.');
        if (eqItem && SLOTS_DEF.some(sl => sl.key === eqItem.slot)) {
          if (s.equip[eqItem.slot]) addBag(s.equip[eqItem.slot], 1);
          s.equip[eqItem.slot] = eqItem.id;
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
      setMusic('hub');
      autoSave(); renderHub();
    };
  }

  // SHOP MODAL (CATEGORIZED + OWNED CHECKMARK EVERYWHERE + SLOT COMPARISON)
  let currentShopCat = 'Tutti';
  let currentShopQuery = '';
  function openShopModal(shopId, title, catFilter, queryStr) {
    if (typeof catFilter === 'string') currentShopCat = catFilter;
    if (typeof queryStr === 'string') currentShopQuery = queryStr;
    const allItems = CATALOG.filter(it => it.shop === shopId);
    const cats = ['Tutti'].concat(Array.from(new Set(allItems.map(i => i.shop_cat || 'Altro'))));
    if (!cats.includes(currentShopCat)) currentShopCat = 'Tutti';
    const q = (currentShopQuery || '').trim().toLowerCase();
    const items = allItems.filter(it =>
      (currentShopCat === 'Tutti' || (it.shop_cat || 'Altro') === currentShopCat) &&
      (!q || (it.nome + ' ' + it.desc).toLowerCase().includes(q))
    );
    const discPct = Math.round((1 - shopDiscountMult()) * 100);

    const tabsHtml = '<div class="m-tabs">' + cats.map(c =>
      '<button type="button" class="m-tab' + (currentShopCat === c ? ' active' : '') + '" data-scat="' + esc(c) + '">' + esc(c) + '</button>'
    ).join('') + '</div>';

    const searchRow = '<div class="shop-search-row"><input type="text" id="shop-search-in" class="shop-search-in" placeholder="Cerca tra ' + allItems.length + ' articoli (es. corsetto, stivali, corda, lattice)..." value="' + esc(currentShopQuery) + '"></div>';
    const html = '<div class="m-card"><div class="m-row"><strong>Oro: ' + state.stats.oro + (discPct > 0 ? ' (Sconto Timore -' + discPct + '%!)' : '') + '</strong><span class="pill-muted">' + items.length + ' articoli · Borsa ' + bagUsedSlots() + '/' + bagCapacityInfo().total + ' sl</span></div>' + searchRow + '</div>' +
      tabsHtml +
      items.map(it => {
        const ownedAll = countOwnedEverywhere(it.id);
        const curWornId = (state.equip && it.slot && state.equip[it.slot]) ? state.equip[it.slot] : null;
        const curWorn = curWornId ? CAT_MAP[curWornId] : null;
        const cmpHtml = (it.slot && SLOTS_DEF.some(s => s.key === it.slot))
          ? '<div class="cmp-line">Slot <b>' + esc(it.slot) + '</b> — Indosso ora: ' + (curWorn ? esc(curWorn.nome) + ' (' + esc(curWorn.buff_txt) + ')' : 'Vuoto') + '</div>'
          : '';
        return '<div class="m-card">' +
          '<div class="m-row"><strong>' + esc(it.nome) + '</strong><div class="chip-row">' +
            (ownedAll > 0 ? '<span class="owned-pill">✓ Posseduto (×' + ownedAll + ')</span>' : '') +
            '<span class="pill-gold">' + effectivePrice(it.prezzo) + ' Oro</span>' +
          '</div></div>' +
          cmpHtml +
          '<div class="buff-txt">Buff: ' + esc(it.buff_txt) + '</div><div class="debuff-txt">Debuff: ' + esc(it.debuff_txt) + '</div>' +
          '<div class="muted" style="font-size:11.5px">' + esc(it.desc) + '</div>' +
          '<div><button type="button" class="btn-sm" data-buy="' + it.id + '"' + (state.stats.oro < effectivePrice(it.prezzo) ? ' disabled' : '') + '>' + (ownedAll > 0 ? 'Compra un altro (' + effectivePrice(it.prezzo) + ' Oro)' : 'Compra (' + effectivePrice(it.prezzo) + ' Oro)') + '</button></div>' +
        '</div>';
      }).join('');
    openModal(title, html);
    if ($('shop-search-in')) $('shop-search-in').onchange = (e) => openShopModal(shopId, title, currentShopCat, e.target.value);
    $('modal-body').querySelectorAll('[data-scat]').forEach(b => b.onclick = () => openShopModal(shopId, title, b.dataset.scat, currentShopQuery));
    $('modal-body').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
      const it = CAT_MAP[b.dataset.buy];
      const price = effectivePrice(it.prezzo);
      if (!it || state.stats.oro < price) return;
      const w = itemWeight(it.id);
      if (w > 0 && bagUsedSlots() + w > bagCapacityInfo().total) {
        toast('Borsa piena (' + bagUsedSlots() + '/' + bagCapacityInfo().total + ')! Deposita nel Baule del Covo o usa Finimenti Ponyplay + Bisacce!');
        return;
      }
      state.stats.oro -= price;
      addBag(it.id, 1);
      sfx('equip');
      toast('Acquistato: ' + it.nome);
      autoSave(); renderHud(); openShopModal(shopId, title, currentShopCat);
    });
  }

  // BORSA MODAL (FINITE CAPACITY + PONYPLAY STORAGE)
  function openBagModal() {
    ensureV1State();
    if (areHandsBound()) {
      openModal('⛓ Borsa Bloccata', '<div class="seal-banner"><strong>Hai le mani bloccate (' + esc(CAT_MAP[state.equip.polsi].nome) + ')!</strong><br>Non puoi aprire la Borsa né usare oggetti finché non ti fai liberare da **Modifica PG → 🔒 Chiedi Aiuto**!</div>');
      return;
    }
    const cap = bagCapacityInfo();
    const used = bagUsedSlots();
    const pct = clamp((used / Math.max(1, cap.total)) * 100, 0, 100);
    const header = '<div class="m-card cap-bar-wrap">' +
      '<div class="m-row"><strong>Capacità Borsa: ' + used + ' / ' + cap.total + ' slot</strong>' +
      (state.hub === 'covo_sotterraneo' ? '<button type="button" class="btn-sm" id="bag-open-baule">Apri Baule Covo (' + state.baule.reduce((a, x) => a + x.qty, 0) + ')</button>' : '<span class="pill-gold">Soma Pony: +' + cap.ponyCap + '</span>') +
      '</div>' +
      '<div class="cap-bar-track"><div class="cap-bar-fill' + (pct >= 90 ? ' full' : '') + '" style="width:' + pct + '%"></div></div>' +
      '<div class="muted" style="font-size:11px">Base ' + cap.baseCap + ' · Zaino +' + cap.zainoCap + ' · Prigioniere +' + cap.prigCap + ' · Ponyplay +' + cap.ponyCap + (cap.ponyReady ? ' (Finimenti attivi!)' : ' (Metti Finimenti Ponyplay + Bisacce per +16/+30 slot)') + '</div>' +
    '</div>';
    const itemsHtml = state.bag.length ? state.bag.map(b => {
      const it = CAT_MAP[b.id];
      if (!it) return '';
      return '<div class="m-card"><div class="m-row"><strong>' + esc(it.nome) + ' ×' + b.qty + '</strong><span class="pill-muted">' + esc(it.slot) + ' · ' + itemWeight(it.id) + ' sl</span></div>' +
        '<div class="buff-txt">' + esc(it.buff_txt) + '</div><div class="muted" style="font-size:11.5px">' + esc(it.desc) + '</div>' +
        (it.slot === 'consumabile' ? '<div><button type="button" class="btn-sm ok" data-use-b="' + it.id + '">Usa ora</button></div>' : '') +
      '</div>';
    }).join('') : '<div class="m-card">La tua Borsa è vuota.</div>';
    openModal('Borsa (' + used + '/' + cap.total + ' slot)', header + itemsHtml);
    if ($('bag-open-baule')) $('bag-open-baule').onclick = () => openBauleModal();
    $('modal-body').querySelectorAll('[data-use-b]').forEach(b => b.onclick = () => {
      const id = b.dataset.useB;
      if (id === 'pozione_cura' && removeBag(id, 1)) { state.stats.hp = clamp(state.stats.hp + 60, 1, state.stats.hp_max); toast('+60 HP'); }
      else if (id === 'razioni_viaggio' && removeBag(id, 1)) { state.survival.sazieta = clamp(state.survival.sazieta + 45, 0, 100); toast('+45% Sazietà'); }
      else if (id === 'otre_sapone' && removeBag(id, 1)) { state.survival.igiene = clamp(state.survival.igiene + 60, 0, 100); toast('+60% Igiene'); }
      autoSave(); renderHud(); openBagModal();
    });
  }

  // COVO MODAL (SINGLE PROGRESSIVE COVO + EXCLUSIVE ROOMS + BDSM FURNITURES!)
  function openCovoModal() {
    ensureV1State();
    const curT = currentCovoTier();
    const tierOrder = { sotterraneo: 0, casa_pietra: 1, palazzetto_velluto: 2 };
    const curRank = tierOrder[state.covo.tier] || 0;

    const tiersHtml = '<div class="m-card"><strong>Base Unica Attiva: ' + esc(curT.nome) + ' (Max ' + curT.cap + ' Sub)</strong>' +
      '<div class="muted" style="font-size:11.5px">Quando acquisti un Covo superiore, la vecchia sede sparisce e tutte le tue stanze, forniture, Sub e il Baule si trasferiscono gratis!</div>' +
      (STORY.covi_tiers || []).map(t => {
        const r = tierOrder[t.id] || 0;
        const isCur = state.covo.tier === t.id;
        const past = r < curRank;
        return '<div class="set-row"><div><b>' + esc(t.nome) + '</b><div class="muted" style="font-size:11px">' + esc(t.desc) + '</div></div>' +
          (isCur ? '<span class="pill-gold">★ Covo Attivo</span>' : (past ? '<span class="muted">Dismesso</span>' : '<button type="button" class="btn-crimson" data-buy-covo="' + t.id + '"' + (state.stats.oro < t.costo ? ' disabled' : '') + '>Trasferisciti (' + t.costo + ' Oro)</button>')) +
        '</div>';
      }).join('') + '</div>';

    const rooms = [
      { id: 'celle',                nome: 'Celle & Sala Base',        costo: 0,   reqRank: 0, desc: 'Base sicura per custodire le Prigioniere.' },
      { id: 'stanza_bdsm',          nome: 'Stanza BDSM & Disciplina', costo: 110, reqRank: 0, desc: '+2 EP permanente e -10% Dolore negli addestramenti.' },
      { id: 'alcova',               nome: 'Alcova di Velluto',        costo: 130, reqRank: 0, desc: 'Recupero Energie & -Stress più veloce per le Sub a riposo.' },
      { id: 'sala_clinica',         nome: 'Sala Clinica (Medical)',   costo: 140, reqRank: 0, desc: 'Abilita Medical Play gratuito e potenzia l\'area Clinica.' },
      { id: 'stalla_pony',          nome: 'Stalla Ponyplay & Pet',    costo: 180, reqRank: 1, desc: '[Casa di Pietra+] +25% efficacia Pet/Pony e +15% resa Bottega.' },
      { id: 'cortile_addestramento',nome: 'Cortile di Disciplina',    costo: 210, reqRank: 1, desc: '[Casa di Pietra+] +2 ATK permanente e addestramenti fisici potenziati.' },
      { id: 'camera_sospensioni',   nome: 'Camera delle Sospensioni', costo: 320, reqRank: 2, desc: '[Palazzetto di Velluto] +3 EP permanente e -15% Dolore su Fisting/DA.' }
    ];
    const roomsHtml = '<div class="m-card"><strong>Stanze del Covo</strong>' + rooms.map(r => {
      const own = state.covo.stanze.includes(r.id);
      const lockedRank = curRank < r.reqRank;
      return '<div class="set-row"><div><b>' + r.nome + '</b><div class="muted" style="font-size:11px">' + r.desc + '</div></div>' +
        (own ? '<span class="pill-gold">✓ Costruita</span>'
          : (lockedRank ? '<span class="muted" style="font-size:11px">🔒 Covo sup.</span>'
            : '<button type="button" class="btn-sm" data-room="' + r.id + '"' + (state.stats.oro < r.costo ? ' disabled' : '') + '>Costruisci (' + r.costo + ' Oro)</button>')) +
      '</div>';
    }).join('') + '</div>';

    const furns = (STORY.forniture_bdsm || []);
    const furnHtml = '<div class="m-card"><strong>⛓ Forniture BDSM (Tengono ferma la Sub da sole in Addestramento!)</strong>' + furns.map(f => {
      const own = (state.covo.forniture || []).includes(f.id);
      const lockedRank = curRank < (tierOrder[f.tier] || 0);
      return '<div class="set-row"><div><b>' + esc(f.nome) + '</b><div class="muted" style="font-size:11px">' + esc(f.desc) + '</div></div>' +
        (own ? '<span class="owned-pill">✓ Installata</span>'
          : (lockedRank ? '<span class="muted" style="font-size:11px">🔒 Covo sup.</span>'
            : '<button type="button" class="btn-sm ok" data-furn="' + f.id + '"' + (state.stats.oro < f.costo ? ' disabled' : '') + '>Installa (' + f.costo + ' Oro)</button>')) +
      '</div>';
    }).join('') + '</div>';

    openModal('🏰 Gestione Covo · ' + curT.nome, tiersHtml + furnHtml + roomsHtml);

    $('modal-body').querySelectorAll('[data-buy-covo]').forEach(b => b.onclick = () => {
      const t = (STORY.covi_tiers || []).find(x => x.id === b.dataset.buyCovo);
      if (!t || state.stats.oro < t.costo) return;
      state.stats.oro -= t.costo;
      state.covo.tier = t.id;
      sfx('win');
      toast('Trasferito nel nuovo Covo: ' + t.nome + '!');
      addLog('Ti sei trasferito nel nuovo Covo: ' + t.nome + ' (la vecchia sede è stata dismessa).');
      autoSave(); renderHud(); openCovoModal();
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
    const c = CLASSES[formCls] || CLASSES.ombra;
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
    if (!state.sera.sveglia) tips.push('2. Tocca il **Marchio Spezzato** nella Stanza 3 per risvegliare **Sera (Fata Oscura)**: ti dà +EP passivo e 3 abilità attive in lotta!');
    if (!hasFlag('rissa_taverna_vinta')) tips.push('3. Scendi in Taverna da Ottavia, fai un **Turno in Sala** (+20 Oro, +15 XP) e poi affronta i **Due Strozzini** (scontro introduttivo Lv.1).');
    if (state.stats.lv < 2) tips.push('4. Se gli scontri ti sembrano duri, vai in **Piazza dei Canali → Bacheca delle Taglie** e fai la **Taglia Lv.1** (ripetibile) per salire a Lv.2 e comprare una **Corazza Leggera** o **Fiale di Sangue Dolce** alla Bottega.');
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
      oro: { t: 'ORO — Monete di Kharven (' + s.oro + ')', d: 'Valuta dei Bassifondi. Guadagnala lavorando in Taverna, con la Bacheca delle Taglie, le Sottomesse nel Covo o il Mercato Notturno degli Schiavi.' }
    }[key];
    if (!info) return;

    let extra = '';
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
      setEvent('🔒 Chiuso in Castità da Sera!', 'Non sei riuscito a resistere all\'edging della Fata Oscura: **Sera** scoppia a ridere, fa scattare **' + CAT_MAP[castId].nome + '** attorno al tuo inguine e fa tintinnare la chiave tra le dita prima di farla sparire! «Quando vorrai tornare libero, clicca sulla mia barra e dimostrami che te lo meriti.»', ['Equipaggiato: ' + CAT_MAP[castId].nome, 'Chiave in mano a Sera!', '-6 Dom']);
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
          mg.log.push('✦ **Comparsa Random di Sera (Edging!):** La Fata Oscura si materializza in forma umana proprio davanti a te e ti scosta la mano con un ghigno sadico: «Vuoi venire da solo? Troppo facile. Se perdi il Controllo, ti chiudo in Castità e mi tengo la chiave!»');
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
    if (!state.sera.sveglia) {
      openModal('Sera — Dormiente nel Marchio', '<div class="m-card">Tocca il **Marchio Spezzato** nella **Stanza 3** per risvegliare Sera, la tua Fata Oscura!</div>');
      return;
    }
    const holdsKey = state.chastityKeyHolder === 'sera';
    const moodDesc = {
      Complice: 'Ti asseconda e ti supporta con entusiasmo nei giochi e in lotta.',
      Giocosa: 'Adora stuzzicarti, farti edging e tirare fuori oggetti a sorpresa.',
      Affamata: 'Vuole carne e piacere subito: facilissima da coinvolgere in minigiochi intensi.',
      Sadica: 'Cerca di ribaltare i ruoli, legarti e chiuderti in castità se abbassi la guardia.'
    }[state.sera.mood || 'Giocosa'];

    const html =
      '<div class="fairy-card">' +
        '<div class="m-row"><strong>✦ Sera — Fata Oscura</strong><span class="pill-gold">Mood: ' + esc(state.sera.mood || 'Giocosa') + '</span></div>' +
        '<p style="margin:6px 0">Fiducia: <b>' + state.sera.fiducia + '/100</b> · Dominio su Sera: <b>' + (state.sera.dominio || 25) + '/100</b> · Bonus Lotta: <b>' + (state.sera.fiducia >= 50 ? '+3 EP' : '+1 EP') + '</b></p>' +
        '<p style="margin:0;font-size:14px">' + esc(moodDesc) + '</p>' +
      '</div>' +
      (Object.values(state.sera.restraints || {}).filter(Boolean).length ? '<div class="m-card"><strong>⛓ Vincoli attualmente addosso a Sera</strong><div class="chip-row">' + Object.entries(state.sera.restraints || {}).filter(([,v]) => v).map(([sl, id]) => '<button type="button" class="btn-sm ok" data-sera-unrest="' + sl + '">✕ Togli ' + esc(CAT_MAP[id] ? CAT_MAP[id].nome : id) + '</button>').join('') + '</div></div>' : '') +
      (holdsKey ? '<div class="m-card" style="border-left-color:var(--crimson-hi)"><strong>🔒 Sera ha la Chiave della tua Castità!</strong><div class="muted" style="font-size:12px">Vinci il suo minigioco o convincila (Fiducia ≥ 35) per farti aprire!</div><button type="button" class="btn-crimson" id="sera-ask-key">Chiedi / Sfida Sera per la Chiave</button></div>' : '') +
      '<div class="m-card"><strong>Interagisci con Sera</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" id="sera-call-mg">✦ Richiama Sera (Minigioco Sessuale a 3 Fasi)</button>' +
        '<button type="button" class="btn-sm" id="sera-shift-mood">Stuzzicala (Cambia Mood · +2 Fiducia)</button>' +
      '</div></div>';

    openModal('Scheda Compagna · Sera (Fata Oscura)', html);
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
    const mood = state.sera.mood || 'Giocosa';
    const introPool = (SCENES && SCENES.sera_minigame && SCENES.sera_minigame.intro) ? SCENES.sera_minigame.intro : {};
    const introTxt = resolveGen(introPool[mood] || introPool.Giocosa || 'Richiami **Sera** in forma umana davanti a te.');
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
    const bagToys = state.bag.filter(b => b.qty > 0 && CAT_MAP[b.id] && (CAT_MAP[b.id].tab === 'giochi' || CAT_MAP[b.id].tab === 'accessori')).slice(0, 4);
    const bars = '<div class="mg-bars">' +
      '<div class="mg-bar-box"><span>Piacere di Sera: <b>' + sm.piacere + '%</b></span><div class="s-bar"><i class="b-lib" style="width:' + sm.piacere + '%"></i></div></div>' +
      '<div class="mg-bar-box"><span>Tuo Controllo: <b>' + sm.dominio + '%</b></span><div class="s-bar"><i class="b-ds" style="width:' + sm.dominio + '%"></i></div></div>' +
    '</div>';
    const logHtml = '<div class="fairy-card" id="sera-mg-log" style="max-height:42dvh;overflow-y:auto">' + sm.log.map(p => '<p style="margin:0 0 9px">' + fmtProse(p) + '</p>').join('') + '</div>';

    let ctrl = '';
    if (sm.step > 3 || sm.piacere >= 100) {
      ctrl = '<button type="button" class="btn-crimson w-full" id="sm-end">Chiudi la Sessione con Sera (+6 Fiducia, Libido 0)</button>';
    } else {
      const phaseLbl = sm.step === 1 ? 'Approccio' : sm.step === 2 ? 'Escalation' : 'Culmine';
      ctrl = '<div class="m-card"><strong>Fase ' + sm.step + ' / 3 (' + phaseLbl + ') — Sera (' + sm.mood + ')</strong><div class="chip-row">' +
        '<button type="button" class="btn-crimson" data-sm="dom">Prendi il comando &amp; Afferra le Ali (+34% Piacere)</button>' +
        '<button type="button" class="btn-sm pink" data-sm="oral">Bocca &amp; Lingua di Sera (+30% Piacere)</button>' +
        '<button type="button" class="btn-sm danger" data-sm="sub">Cedi il comando a Sera (+35% Piacere · +Sub)</button>' +
        bagToys.map(b => '<button type="button" class="btn-sm ok" data-sm-toy="' + b.id + '">Usa: ' + esc(CAT_MAP[b.id].nome) + ' (+42% Piacere)</button>').join('') +
      '</div></div>';
    }
    openModal('✦ Storia Privata con Sera · Fase ' + Math.min(3, sm.step) + '/3', bars + logHtml + ctrl);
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
      sm.log.push(resolveGen(pool[idx]));
      if (a === 'dom') { sm.piacere = clamp(sm.piacere + 34, 0, 100); sm.dominio = clamp(sm.dominio + 15, 0, 100); }
      else if (a === 'oral') { sm.piacere = clamp(sm.piacere + 30, 0, 100); sm.dominio = clamp(sm.dominio + 5, 0, 100); }
      else { sm.piacere = clamp(sm.piacere + 35, 0, 100); sm.dominio = clamp(sm.dominio - 20, 0, 100); }
      sm.step += 1; renderSeraMinigame();
    });
    $('modal-body').querySelectorAll('[data-sm-toy]').forEach(b => b.onclick = () => {
      const it = CAT_MAP[b.dataset.smToy];
      sfx('equip');
      sm.piacere = clamp(sm.piacere + 42, 0, 100); sm.dominio = clamp(sm.dominio + 10, 0, 100);
      sm.log.push(seraToyStory(it));
      sm.step += 1; renderSeraMinigame();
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
        (state.sera.sveglia ? '<button type="button" class="btn-crimson" id="ah-sera">Chiama Sera (Fata Oscura · Mood: ' + esc(state.sera.mood || 'Giocosa') + ')</button>' : '') +
        (!isCast ? '<button type="button" class="btn-sm" id="ah-ott">Chiedi aiuto a Ottavia in Taverna</button>' : '') +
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
    if ($('ah-sott')) $('ah-sott').onclick = () => startRemovalStory('sottomessa', slotKey, itemName);
  }

  function startRemovalStory(helper, slotKey, itemName) {
    setMusic('intimate');
    const mood = state.sera.mood || 'Giocosa';
    let intro = '';
    if (helper === 'sera') {
      intro = 'Richiami **Sera** mostrando impotente **' + itemName + '** chiuso addosso. La Fata Oscura scende in **forma umana**, ali scure spalancate e un sorriso pericoloso anche se è in mood **' + mood + '**: «Guarda un po\' chi viene a pregarmi tutto legato… pensi davvero che te lo tolga gratis senza prima giocare un po\' con te?»';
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

  // ---------------- BACHECA DELLE TAGLIE ----------------
  function openBachecaModal() {
    const html = '<div class="m-card"><strong>Contratti Ripetibili dei Bassifondi</strong><div class="muted" style="font-size:12px">Ottimi per fare esperienza, salire di livello e guadagnare Oro prima dei Boss.</div></div>' +
      '<div class="m-card"><div class="m-row"><strong>Taglia Lv.1 — Vex, Tagliagole dei Vicoli (1 vs 1)</strong><span class="pill-gold">+38 Oro · +45 XP</span></div><div class="muted" style="font-size:12px">Scontro singolo accessibile dal Livello 1.</div><div><button type="button" class="btn-crimson" id="bac-lv1">Accetta Taglia Lv.1 ⚔</button></div></div>' +
      '<div class="m-card"><div class="m-row"><strong>Taglia Lv.2 — Pattuglia Estorsori (1 vs 2)</strong><span class="pill-gold">+65 Oro · +75 XP</span></div><div class="muted" style="font-size:12px">Coppia Bloccante + Provocatore per allenarsi sulle combo.</div><div><button type="button" class="btn-crimson" id="bac-lv2">Accetta Taglia Lv.2 ⚔</button></div></div>';
    openModal('📜 Bacheca delle Taglie', html);
    $('bac-lv1').onclick = () => { closeModal(); openCombatIntro('taglia_vicoli_lv1'); };
    $('bac-lv2').onclick = () => { closeModal(); openCombatIntro('taglia_pattuglia_lv2'); };
  }

  // ---------------- MERCATO NOTTURNO DEGLI SCHIAVI (18:00-05:59) ----------------
  function openSlaveMarketModal() {
    if (!isNightTime()) {
      openModal('Mercato Notturno Chiuso', '<div class="m-card">Il Mercato Notturno degli Schiavi apre solo dalle **18:00 alle 05:59** (Sera/Notte). Ora sono le **' + formatClock() + '**. Usa **Attendi il Cambio di Luce** in Piazza!</div>');
      return;
    }
    const tier = currentCovoTier();
    const buyHtml = '<div class="m-card"><strong>Acquista Sottomessi / Prigionieri (Oro: ' + state.stats.oro + ' · Posti Covo: ' + state.prigioniere.length + '/' + tier.cap + ')</strong>' +
      (STORY.mercato_schiavi || []).map(s => {
        const already = state.prigioniere.some(p => p.id === s.id);
        const full = state.prigioniere.length >= tier.cap;
        return '<div class="set-row"><div><b>' + esc(s.nome) + '</b> <span class="pill-muted">' + esc(s.archetipo) + '</span><div class="muted" style="font-size:11px">' + esc(s.note) + '</div></div>' +
          '<button type="button" class="btn-crimson" data-buy-sch="' + s.id + '"' + (already || full || state.stats.oro < s.prezzo ? ' disabled' : '') + '>' + (already ? 'Già tuo' : full ? 'Covo pieno' : 'Compra (' + s.prezzo + ' Oro)') + '</button>' +
        '</div>';
      }).join('') + '</div>';

    const ransomHtml = (state.capturedCompanions && state.capturedCompanions.length)
      ? '<div class="m-card" style="border-left-color:var(--crimson-hi)"><strong>⛓ Tue Compagne Catturate in Vendita! (Riscatto)</strong>' +
        state.capturedCompanions.map(c => '<div class="set-row"><div><b>' + esc(c.nome) + '</b><div class="muted" style="font-size:11px">Catturata dopo una sconfitta! Riscattala per riportarla nel Covo.</div></div><button type="button" class="btn-crimson" data-ransom="' + c.id + '"' + (state.stats.oro < 80 ? ' disabled' : '') + '>Riscatta (80 Oro)</button></div>').join('') +
      '</div>'
      : '';
    const sellHtml = ransomHtml + '<div class="m-card"><strong>Vendi i tuoi Prigionieri (Gli oggetti indosso tornano in Borsa!)</strong>' +
      (state.prigioniere.length
        ? state.prigioniere.map(p => {
            const si = prisonerSetInfo(p);
            const val = Math.round(90 + (p.obbedienza || 40) * 2.5 + (p.rango === 'sottomessa' ? 75 : 0) + (si.pony >= 2 ? 40 : 0) + (si.pet >= 2 ? 30 : 0));
            return '<div class="set-row"><div><b>' + esc(p.nome) + '</b> <span class="pill-muted">Obb. ' + p.obbedienza + '%</span></div><button type="button" class="btn-sm danger" data-sell-sch="' + p.id + '" data-sell-val="' + val + '">Vendi (+' + val + ' Oro)</button></div>';
          }).join('')
        : '<div class="muted" style="font-size:12px">Non hai prigionieri da vendere.</div>') + '</div>';

    openModal('⛓ Mercato Notturno degli Schiavi (' + formatClock() + ')', buyHtml + sellHtml);
    $('modal-body').querySelectorAll('[data-buy-sch]').forEach(b => b.onclick = () => {
      const s = (STORY.mercato_schiavi || []).find(x => x.id === b.dataset.buySch);
      if (!s || state.stats.oro < s.prezzo || state.prigioniere.length >= tier.cap) return;
      state.stats.oro -= s.prezzo;
      const eq = emptyEquip();
      Object.assign(eq, s.equip_init || {});
      state.prigioniere.push({
        id: s.id, nome: s.nome, archetipo: s.archetipo, genere: s.genere,
        forza: s.forza, magia: s.magia, obbedienza: s.obbedienza, stress: s.stress,
        rango: s.rango, mansione: 'covo', ruolo: s.ruolo, note: s.note, equip: eq
      });
      sfx('win'); toast('Acquistato: ' + s.nome);
      addLog('Acquistato al Mercato Notturno: ' + s.nome + '.');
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
      addLog('Hai riscattato ' + p.nome + ' al Mercato Notturno (-80 Oro).');
      autoSave(); renderHud(); openSlaveMarketModal();
    });
    $('modal-body').querySelectorAll('[data-sell-sch]').forEach(b => b.onclick = () => {
      const idx = state.prigioniere.findIndex(x => x.id === b.dataset.sellSch);
      if (idx < 0) return;
      const val = Number(b.dataset.sellVal || 100);
      const p = state.prigioniere.splice(idx, 1)[0];
      const ret = unequipAllToBag(p);
      state.stats.oro += val;
      sfx('equip');
      toast('Venduto per +' + val + ' Oro' + (ret ? ' (' + ret + ' oggetti tornati in Borsa!)' : ''));
      addLog('Venduto ' + p.nome + ' al Mercato Notturno (+' + val + ' Oro).');
      autoSave(); renderHud(); openSlaveMarketModal();
    });
  }

  // CRONACA, SALVA & MOD MODAL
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

    const modHtml = state ? '<div class="m-card"><strong>Menu Mod Rapido (Test)</strong><div class="chip-row">' +
      '<button type="button" class="btn-sm" data-mod="oro">+500 Oro</button>' +
      '<button type="button" class="btn-sm" data-mod="hp">Full HP/MP</button>' +
      '<button type="button" class="btn-sm" data-mod="lv">+1 Livello</button>' +
      '<button type="button" class="btn-sm" data-mod="kit">Kit Tenda + Oggetti</button>' +
      '<button type="button" class="btn-sm ok" id="btn-ingame-settings">⚙ Impostazioni (Video/Audio)</button><button type="button" class="btn-sm" id="btn-export-save">⬇ Esporta .JSON</button><button type="button" class="btn-sm" id="btn-import-save">⬆ Importa .JSON</button><input type="file" id="in-import-file" accept=".json" class="hidden"><button type="button" class="btn-sm danger" id="btn-back-title">Schermata Principale</button>' +
    '</div></div>' : '';

    const logHtml = state ? '<div class="m-card"><strong>Cronaca Recente</strong><div class="muted" style="font-size:12px;line-height:1.5">' +
      state.cronaca.slice(0, 15).map(l => '• ' + esc(l)).join('<br>') + '</div></div>' : '';

    const quickGrid = state ? '<div class="quick-menu-grid">' +
      '<button type="button" class="qm-btn" id="qm-mappa"><b>🗺</b><span>Mappa &amp; Viaggi</span></button>' +
      '<button type="button" class="qm-btn" id="qm-tenda"><b>⛺</b><span>Tenda &amp; Riposo</span></button>' +
      '<button type="button" class="qm-btn" id="qm-coll"><b>🏆</b><span>Galleria &amp; Trofei</span></button>' +
      '<button type="button" class="qm-btn" id="qm-rep"><b>⚖</b><span>Reputazione</span></button>' +
      '<button type="button" class="qm-btn" id="qm-set"><b>⚙</b><span>Impostazioni</span></button>' +
      '<button type="button" class="qm-btn" id="qm-guide"><b>?</b><span>Guida Tattica</span></button>' +
    '</div>' : '';
    openModal('Menu, Tenda, Galleria & Salva', quickGrid + '<div class="m-card"><strong>Slot Manuali</strong>' + slotHtml + '</div>' + modHtml + logHtml);
    if ($('qm-mappa')) $('qm-mappa').onclick = () => openMapModal();
    if ($('qm-tenda')) $('qm-tenda').onclick = () => openTendaModal();
    if ($('qm-guide')) $('qm-guide').onclick = () => openGuideModal();
    if ($('qm-coll')) $('qm-coll').onclick = () => openCollectiblesModal('galleria');
    if ($('qm-rep')) $('qm-rep').onclick = () => openRepModal();
    if ($('qm-set')) $('qm-set').onclick = () => openSettingsModal();

    $('modal-body').querySelectorAll('[data-sv]').forEach(b => b.onclick = () => {
      slots[b.dataset.sv] = clone(state);
      localStorage.setItem(SAVE_SLOTS, JSON.stringify(slots));
      toast('Salvato in Slot ' + b.dataset.sv);
      openMenuModal();
    });
    $('modal-body').querySelectorAll('[data-ld]').forEach(b => b.onclick = () => {
      state = clone(slots[b.dataset.ld]);
      autoSave(); closeModal(); enterGame(); toast('Caricato Slot ' + b.dataset.ld);
    });
    $('modal-body').querySelectorAll('[data-mod]').forEach(b => b.onclick = () => {
      const m = b.dataset.mod;
      if (m === 'oro') state.stats.oro += 500;
      if (m === 'hp') { state.stats.hp = state.stats.hp_max; state.stats.mp = state.stats.mp_max; }
      if (m === 'lv') awardXp(state.stats.xpNext);
      if (m === 'kit') { ['zaino_rinforzato', 'corda_guinzaglio', 'corda_guinzaglio', 'tenda_viaggio', 'busto_rigido', 'finimenti_pony', 'bisacce_pony_doppie', 'maschera_pet', 'guanti_zampa', 'speculum_vaginale', 'speculum_anale', 'kit_enema', 'sonda_sounding', 'apribocca_metallo'].forEach(id => addBag(id, 1)); }
      autoSave(); renderHud(); toast('Mod applicata!');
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
      const [catR, stR, scR, ndR, emR, encR, trR] = await Promise.all([
        fetch('data/catalog.json?v=1.5.1'),
        fetch('data/story_ch1.json?v=1.5.1'),
        fetch('data/scenes.json?v=1.5.1'),
        fetch('data/story_nodes.json?v=1.5.1'),
        fetch('data/enemy_moves.json?v=1.5.1'),
        fetch('data/encounters.json?v=1.5.1'),
        fetch('data/training.json?v=1.5.1')
      ]);
      CATALOG = await catR.json();
      CATALOG.forEach(it => { CAT_MAP[it.id] = it; });
      STORY = await stR.json();
      SCENES = await scR.json();
      NODES = await ndR.json();
      ENEMY_MOVES = await emR.json();
      ENCOUNTERS = await encR.json();
      TRAINING = await trR.json();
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

    document.querySelectorAll('.seg-opt').forEach(b => b.onclick = () => {
      sfx('click');
      const grp = b.parentNode.dataset.seg;
      b.parentNode.querySelectorAll('.seg-opt').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      if (grp === 'genere') formGenere = b.dataset.val;
      if (grp === 'orientamento') formOrient = b.dataset.val;
    });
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
    if ($('btn-rep-pill')) $('btn-rep-pill').onclick = () => { if (state) { sfx('click'); openRepModal(); } };
    if ($('sera-bar')) $('sera-bar').onclick = () => { if (state) { sfx('click'); openSeraProfileModal(); } };
    if ($('btn-toggle-stats')) $('btn-toggle-stats').onclick = () => {
      const hc = $('hud-collapsible');
      if (!hc) return;
      const f = hc.classList.toggle('is-folded');
      $('btn-toggle-stats').textContent = f ? '▸' : '▾';
    };
    document.querySelectorAll('[data-mct]').forEach(b => {
      b.onclick = () => { sfx('click'); setMobCombatTab(b.dataset.mct); };
    });


    $('form-new-game').onsubmit = (e) => {
      e.preventDefault();
      sfx('win');
      state = freshState({ nome: $('in-name').value, genere: formGenere, orient: formOrient, classe: formCls });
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
      else if (m === 'menu') openMenuModal();
    });

    showTitleScreen();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  init();
})();
