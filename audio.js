/* ==========================================================================
   KHARVEN — DARK GOTHIC PROCEDURAL AUDIO ENGINE (Web Audio API · 100% Offline)
   4 Themes: title | hub | combat | intimate + Gothic SFX
   ========================================================================== */
window.KharvenAudio = (() => {
  'use strict';

  const TRACKS = {
    title: {
      name: 'Cattedrale di Kharven',
      tempoMs: 640,
      drone: 73.42, // D2
      notes: [146.83, 174.61, 220.00, 233.08, 220.00, 174.61, 164.81, 146.83, 130.81, 164.81, 196.00, 220.00, 174.61, 146.83, 138.59, 146.83],
      bass:  [73.42, 73.42, 73.42, 73.42, 65.41, 65.41, 69.30, 73.42],
      wave: 'triangle',
      padFreqs: [146.83, 220.00, 261.63]
    },
    hub: {
      name: 'I Bassifondi & La Lanterna',
      tempoMs: 560,
      drone: 82.41, // E2
      notes: [164.81, 196.00, 246.94, 196.00, 220.00, 196.00, 164.81, 146.83, 164.81, 246.94, 293.66, 246.94, 220.00, 196.00, 185.00, 164.81],
      bass:  [82.41, 82.41, 73.42, 73.42, 65.41, 65.41, 73.42, 82.41],
      wave: 'triangle',
      padFreqs: [164.81, 246.94]
    },
    combat: {
      name: 'Lama e Catene (Scontro)',
      tempoMs: 260,
      drone: 65.41, // C2
      notes: [130.81, 130.81, 155.56, 130.81, 196.00, 185.00, 155.56, 146.83, 130.81, 130.81, 155.56, 196.00, 207.65, 196.00, 155.56, 123.47],
      bass:  [65.41, 65.41, 77.78, 65.41, 61.74, 65.41, 73.42, 61.74],
      wave: 'sawtooth',
      padFreqs: [130.81, 196.00]
    },
    intimate: {
      name: 'Velluto & Acciaio',
      tempoMs: 760,
      drone: 69.30, // C#2 / Db2
      notes: [207.65, 246.94, 277.18, 311.13, 277.18, 246.94, 207.65, 185.00, 207.65, 277.18, 329.63, 277.18],
      bass:  [69.30, 69.30, 61.74, 61.74, 55.00, 61.74],
      wave: 'sine',
      padFreqs: [138.59, 207.65, 246.94]
    }
  };

  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let sfxGain = null;
  let droneOsc = null;
  let droneFilter = null;
  let padOscs = [];
  let timer = null;
  let step = 0;
  let currentTrack = 'title';
  let unlocked = false;

  let cfg = {
    master: 0.75,
    bgm: 0.55,
    sfx: 0.70,
    muted: false
  };

  function ensureCtx() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    masterGain = ctx.createGain();
    bgmGain = ctx.createGain();
    sfxGain = ctx.createGain();

    bgmGain.connect(masterGain);
    sfxGain.connect(masterGain);
    masterGain.connect(ctx.destination);
    applyVolumes();
    return true;
  }

  function applyVolumes() {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const m = cfg.muted ? 0 : clamp01(cfg.master);
    masterGain.gain.setTargetAtTime(m, now, 0.05);
    bgmGain.gain.setTargetAtTime(clamp01(cfg.bgm) * 0.42, now, 0.08);
    sfxGain.gain.setTargetAtTime(clamp01(cfg.sfx) * 0.65, now, 0.05);
  }

  function clamp01(v) { return Math.max(0, Math.min(1, Number(v) || 0)); }

  function stopLoop() {
    if (timer) { clearInterval(timer); timer = null; }
    if (droneOsc) { try { droneOsc.stop(); } catch (_) {} droneOsc = null; }
    padOscs.forEach(o => { try { o.stop(); } catch (_) {} });
    padOscs = [];
  }

  function playNote(freq, durSec, wave, vol, lowpassHz) {
    if (!ctx || cfg.muted || cfg.bgm <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = wave || 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(lowpassHz || 1100, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol || 0.16, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);

    osc.connect(filt);
    filt.connect(g);
    g.connect(bgmGain);

    osc.start(now);
    osc.stop(now + durSec + 0.05);
  }

  function startTrack(trackId) {
    const tid = TRACKS[trackId] ? trackId : 'title';
    currentTrack = tid;
    if (!unlocked) return;
    if (!ensureCtx()) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    stopLoop();
    const t = TRACKS[tid];
    step = 0;

    // Warm dark cathedral drone
    const now = ctx.currentTime;
    droneOsc = ctx.createOscillator();
    droneFilter = ctx.createBiquadFilter();
    const dg = ctx.createGain();
    droneOsc.type = 'sawtooth';
    droneOsc.frequency.setValueAtTime(t.drone, now);
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(tid === 'combat' ? 240 : 170, now);
    dg.gain.setValueAtTime(0.11, now);
    droneOsc.connect(droneFilter);
    droneFilter.connect(dg);
    dg.connect(bgmGain);
    droneOsc.start(now);

    // Subtle harmonic pad
    (t.padFreqs || []).forEach(f => {
      const po = ctx.createOscillator();
      const pg = ctx.createGain();
      po.type = 'sine';
      po.frequency.setValueAtTime(f, now);
      pg.gain.setValueAtTime(0.032, now);
      po.connect(pg);
      pg.connect(bgmGain);
      po.start(now);
      padOscs.push(po);
    });

    const tick = () => {
      if (!ctx || ctx.state !== 'running') return;
      const nFreq = t.notes[step % t.notes.length];
      const lp = tid === 'combat' ? 950 : tid === 'intimate' ? 850 : 1200;
      playNote(nFreq, (t.tempoMs / 1000) * 1.45, t.wave, tid === 'combat' ? 0.13 : 0.15, lp);
      if (step % 2 === 0) {
        const bFreq = t.bass[Math.floor(step / 2) % t.bass.length];
        playNote(bFreq, (t.tempoMs / 1000) * 2.1, 'triangle', 0.18, 340);
      }
      step += 1;
    };
    tick();
    timer = setInterval(tick, t.tempoMs);
  }

  function unlock() {
    if (unlocked) {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    unlocked = true;
    startTrack(currentTrack);
  }

  function playSfx(kind) {
    if (!unlocked) unlock();
    if (!ctx || cfg.muted || cfg.sfx <= 0.01) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;

    const tone = (freq1, freq2, dur, type, vol) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq1, now);
      if (freq2) o.frequency.exponentialRampToValueAtTime(freq2, now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol || 0.18, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g);
      g.connect(sfxGain);
      o.start(now);
      o.stop(now + dur + 0.03);
    };

    if (kind === 'click') {
      tone(520, 260, 0.06, 'triangle', 0.12);
    } else if (kind === 'equip') {
      tone(340, 580, 0.09, 'sine', 0.16);
    } else if (kind === 'hit') {
      tone(150, 48, 0.16, 'sawtooth', 0.24);
    } else if (kind === 'magic') {
      tone(440, 880, 0.28, 'sine', 0.16);
      setTimeout(() => tone(659.25, 987.77, 0.25, 'triangle', 0.12), 70);
    } else if (kind === 'win') {
      tone(293.66, 293.66, 0.22, 'triangle', 0.16);
      setTimeout(() => tone(349.23, 349.23, 0.24, 'triangle', 0.16), 110);
      setTimeout(() => tone(440.00, 440.00, 0.45, 'triangle', 0.18), 220);
    }
  }

  return {
    unlock,
    setTrack(id) {
      if (id === currentTrack && timer) return;
      startTrack(id);
    },
    getTrackName() { return (TRACKS[currentTrack] || TRACKS.title).name; },
    getTrackId() { return currentTrack; },
    setConfig(next) {
      cfg = Object.assign(cfg, next || {});
      applyVolumes();
    },
    getConfig() { return Object.assign({}, cfg); },
    toggleMute() {
      cfg.muted = !cfg.muted;
      applyVolumes();
      return cfg.muted;
    },
    playSfx
  };
})();
