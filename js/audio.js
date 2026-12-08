// Pure Web Audio API Arcade Synthesizer — zero external audio assets needed
window.KHA = window.KHA || {};

window.KHA.Audio = (() => {
  let ctx = null;
  let muted = false;
  let bgmInterval = null;
  let currentTrack = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'square', vol = 0.09, slideTo = null, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur = 0.1, vol = 0.08) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const bufferSize = Math.floor(c.sampleRate * dur);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buffer;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    src.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  const sfx = {
    jump() { tone(240, 0.14, 'square', 0.08, 560); },
    doubleJump() { tone(380, 0.16, 'triangle', 0.1, 780); },
    pickup() {
      tone(587, 0.08, 'square', 0.07);
      tone(880, 0.13, 'square', 0.07, null, 0.07);
    },
    hurt() {
      noise(0.14, 0.1);
      tone(190, 0.22, 'sawtooth', 0.1, 65);
    },
    honk() {
      tone(340, 0.09, 'sawtooth', 0.06);
      tone(425, 0.12, 'sawtooth', 0.06, null, 0.04);
    },
    approve() {
      tone(523, 0.07, 'triangle', 0.09);
      tone(784, 0.12, 'triangle', 0.09, null, 0.06);
    },
    reject() {
      tone(220, 0.12, 'sawtooth', 0.08, 150);
    },
    slack() {
      tone(740, 0.06, 'sine', 0.09);
      tone(988, 0.09, 'sine', 0.09, null, 0.065);
    },
    alert() {
      tone(880, 0.09, 'sawtooth', 0.11);
      tone(1174, 0.16, 'sawtooth', 0.11, null, 0.08);
    },
    relief() {
      tone(392, 0.12, 'sine', 0.07, 523);
      tone(659, 0.16, 'sine', 0.07, 784, 0.1);
    },
    punch() {
      noise(0.07, 0.12);
      tone(160, 0.09, 'triangle', 0.12, 55);
    },
    dap() {
      noise(0.12, 0.14);
      tone(330, 0.12, 'square', 0.1, 660);
      tone(660, 0.18, 'triangle', 0.1, 990, 0.08);
    },
    monkey() {
      tone(720, 0.07, 'sawtooth', 0.07, 1080);
      tone(980, 0.09, 'sawtooth', 0.07, 520, 0.07);
    },
    gallop() {
      tone(120, 0.05, 'triangle', 0.06, 75);
      tone(145, 0.05, 'triangle', 0.05, 85, 0.07);
    },
    win() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => tone(n, 0.18, 'triangle', 0.1, null, i * 0.11));
    },
    lose() {
      const notes = [392, 349, 311, 261];
      notes.forEach((n, i) => tone(n, 0.2, 'sawtooth', 0.08, null, i * 0.13));
    },
    click() { tone(600, 0.04, 'triangle', 0.06, 800); }
  };

  // Light procedural chiptune loops per level
  const tracks = {
    vietnam:  { tempo: 170, notes: [330, 392, 440, 523, 440, 392, 330, 293], wave: 'triangle' },
    arlington:{ tempo: 150, notes: [220, 220, 261, 247, 220, 196, 220, 293], wave: 'square' },
    amazon:   { tempo: 210, notes: [196, 0, 233, 0, 261, 233, 196, 174], wave: 'sine' },
    bali:     { tempo: 155, notes: [392, 494, 587, 659, 587, 494, 523, 587], wave: 'triangle' },
    hospital: { tempo: 145, notes: [261, 311, 392, 370, 311, 261, 233, 311], wave: 'square' },
    mongolia: { tempo: 220, notes: [293, 330, 440, 523, 440, 330, 293, 220], wave: 'sine' }
  };

  function startBgm(trackName) {
    if (currentTrack === trackName && bgmInterval) return;
    stopBgm();
    const tr = tracks[trackName];
    if (!tr) return;
    currentTrack = trackName;
    let idx = 0;
    bgmInterval = setInterval(() => {
      if (muted) return;
      const n = tr.notes[idx % tr.notes.length];
      idx++;
      if (n > 0) tone(n, tr.tempo / 1000 * 0.72, tr.wave, 0.025);
    }, tr.tempo);
  }

  function stopBgm() {
    if (bgmInterval) {
      clearInterval(bgmInterval);
      bgmInterval = null;
    }
    currentTrack = null;
  }

  function toggleMute() {
    muted = !muted;
    if (muted) stopBgm();
    return muted;
  }

  function isMuted() { return muted; }

  return { sfx, startBgm, stopBgm, toggleMute, isMuted, ensureCtx };
})();
