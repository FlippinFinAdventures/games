/* Fin's Fly Box — Lightweight Procedural Web Audio SFX (Zero external files) */
window.FFB_AUDIO = (function () {
  let ctx = null;
  let enabled = true;

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  }

  function setEnabled(val) {
    enabled = Boolean(val);
  }

  function isEnabled() {
    return enabled;
  }

  function playNoise(duration, filterFreq, gainVal, type = "bandpass") {
    if (!enabled) return;
    init();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  function playTone(freqStart, freqEnd, duration, type = "sine", gainVal = 0.14, delay = 0) {
    if (!enabled) return;
    init();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    setEnabled,
    isEnabled,
    uiClick() {
      playTone(540, 620, 0.045, "triangle", 0.05);
    },
    cast() {
      playNoise(0.22, 1200, 0.09, "bandpass");
      playTone(320, 560, 0.18, "sine", 0.04);
    },
    plop() {
      playTone(360, 140, 0.11, "sine", 0.12);
      playTone(220, 440, 0.08, "sine", 0.06, 0.04);
    },
    strike() {
      playNoise(0.26, 900, 0.16, "lowpass");
      playTone(520, 880, 0.14, "triangle", 0.14);
      playTone(780, 1180, 0.18, "sine", 0.12, 0.09);
    },
    reelClick() {
      playTone(980, 740, 0.025, "square", 0.03);
    },
    surge() {
      playNoise(0.2, 650, 0.12, "lowpass");
      playTone(260, 180, 0.16, "sawtooth", 0.06);
    },
    bump() {
      playTone(320, 240, 0.14, "triangle", 0.09);
      playTone(240, 200, 0.12, "triangle", 0.06, 0.1);
    },
    spook() {
      playNoise(0.18, 1400, 0.1, "highpass");
      playTone(420, 160, 0.22, "sawtooth", 0.07);
    },
    snap() {
      playNoise(0.12, 2400, 0.16, "highpass");
      playTone(880, 120, 0.16, "sawtooth", 0.11);
    },
    catchFanfare() {
      playTone(523.25, 523.25, 0.14, "triangle", 0.12, 0.0);
      playTone(659.25, 659.25, 0.14, "triangle", 0.12, 0.11);
      playTone(783.99, 783.99, 0.16, "triangle", 0.12, 0.22);
      playTone(1046.5, 1046.5, 0.32, "triangle", 0.14, 0.34);
    }
  };
})();
