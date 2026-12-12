/* ==========================================================================
   燈下屋 Tomoshibi-ya | Procedural Binchotan Charcoal Ambience (Web Audio API)
   Zero external audio files; generates warm low hearth rumble + subtle crackles.
   ========================================================================== */

window.TomoshibiAudio = (function () {
  let ctx = null;
  let masterGain = null;
  let rumbleSource = null;
  let crackleTimer = null;
  let isPlaying = false;

  function createNoiseBuffer(audioCtx, seconds = 3) {
    const sampleRate = audioCtx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Warm brownian-ish noise for deep charcoal hearth glow
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.8;
    }
    return buffer;
  }

  function triggerCrackle() {
    if (!isPlaying || !ctx || !masterGain) return;

    const now = ctx.currentTime;
    const duration = 0.012 + Math.random() * 0.028;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 2.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400 + Math.random() * 2600;
    filter.Q.value = 1.6 + Math.random() * 2.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.05 + Math.random() * 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start(now);

    // Occasional double pop for authentic binchotan wood-charcoal texture
    if (Math.random() < 0.25) {
      setTimeout(() => {
        if (isPlaying) triggerCrackleSingle();
      }, 45 + Math.random() * 90);
    }

    const nextDelay = 160 + Math.random() * 780;
    crackleTimer = setTimeout(triggerCrackle, nextDelay);
  }

  function triggerCrackleSingle() {
    if (!isPlaying || !ctx || !masterGain) return;
    const now = ctx.currentTime;
    const duration = 0.01 + Math.random() * 0.018;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2200;
    const gain = ctx.createGain();
    gain.gain.value = 0.06 + Math.random() * 0.08;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start(now);
  }

  function start() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.32, ctx.currentTime + 0.8);
    masterGain.connect(ctx.destination);

    // Continuous gentle warm hearth draft
    rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = createNoiseBuffer(ctx, 4);
    rumbleSource.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 260;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.55;

    rumbleSource.connect(lowpass);
    lowpass.connect(rumbleGain);
    rumbleGain.connect(masterGain);
    rumbleSource.start();

    isPlaying = true;
    triggerCrackle();
    return true;
  }

  function stop() {
    isPlaying = false;
    if (crackleTimer) {
      clearTimeout(crackleTimer);
      crackleTimer = null;
    }
    if (masterGain && ctx) {
      try {
        masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      } catch (e) {}
    }
    const oldRumble = rumbleSource;
    rumbleSource = null;
    setTimeout(() => {
      if (oldRumble) {
        try { oldRumble.stop(); } catch (e) {}
      }
    }, 380);
  }

  function toggle() {
    if (isPlaying) {
      stop();
      return false;
    } else {
      return start();
    }
  }

  return {
    toggle,
    stop,
    isPlaying: () => isPlaying
  };
})();
