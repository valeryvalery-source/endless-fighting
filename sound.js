// Original Web Audio score for Endless. The sequencer runs on the audio clock.
(() => {
  'use strict';
  let ctx, bus, output, fx, noise, pulse, velvet, track, timer;
  let enabled = true, sceneName = 'menu', tune = 'menu';
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const random = () => 0.94 + Math.random() * 0.12;

  function gain(dest, level) {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(dest);
    return node;
  }

  function pan(dest, position) {
    if (!ctx.createStereoPanner) return dest;
    const node = ctx.createStereoPanner();
    node.pan.value = position;
    node.connect(dest);
    return node;
  }

  function buildMixer() {
    output = gain(ctx.destination, 0.88);
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.knee.value = 5;
    compressor.ratio.value = 8;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.12;
    compressor.connect(output);
    fx = gain(compressor, 0.73);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
    // Short harmonic series give the synths an arcade edge without harsh treble.
    const wave = harmonics => ctx.createPeriodicWave(new Float32Array(harmonics.length), new Float32Array(harmonics));
    pulse = wave([0, 1, 0.44, -0.18, -0.24, -0.06, 0.08, 0.10, 0.04, -0.05]);
    velvet = wave([0, 1, 0.23, 0.1, 0.06, 0.03]);
    return compressor;
  }

  function envelope(dest, t, duration, level, attack, hold) {
    const env = gain(dest, 0);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + attack);
    if (hold) env.gain.linearRampToValueAtTime(level * 0.78, t + duration * hold);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    return env;
  }

  function note(dest, t, wave, from, duration, level, to = from, attack = 0.003, hold = 0) {
    const osc = ctx.createOscillator();
    if (typeof wave === 'string') osc.type = wave;
    else osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(from, t);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + duration * 0.72);
    osc.connect(envelope(dest, t, duration, level, attack, hold));
    osc.start(t);
    osc.stop(t + duration);
  }

  function hiss(dest, t, duration, level, from, to, attack = 0.002, q = 0.8) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + duration);
    src.connect(filter);
    filter.connect(envelope(dest, t, duration, level, attack, 0));
    src.start(t, Math.random() * (1 - duration), duration);
  }

  // D minor. Each voicing has a bass note followed by four upper voices.
  const chords = {
    d: [38, 53, 57, 60, 64], b: [34, 53, 57, 62, 65],
    f: [41, 53, 57, 60, 67], c: [36, 52, 55, 62, 64],
    g: [31, 53, 58, 62, 67], a: [33, 52, 55, 61, 64]
  };
  // [sixteenth, MIDI pitch, length] phrases. Both themes share a rising fifth.
  const menu = [
    [[0,69,3],[3,76,2],[6,77,6],[13,76,2]],
    [[0,74,6],[8,69,3],[12,65,3]],
    [[0,67,2],[3,69,2],[6,72,4],[10,69,2],[13,67,2]],
    [[0,64,7],[10,67,2],[12,72,3]],
    [[0,69,3],[3,76,2],[6,77,6],[12,81,3]],
    [[0,79,3],[4,77,3],[7,76,3],[10,74,4]],
    [[0,70,3],[4,69,2],[6,67,5],[12,74,2]],
    [[0,73,7],[9,69,2],[12,67,2],[14,64,2]]
  ];
  const battle = [
    [[0,69,2],[3,76,2],[6,77,4],[10,76,2],[12,74,3]],
    [[0,69,2],[3,74,2],[6,76,2],[8,74,2],[11,72,2],[14,69,2]],
    [[0,70,3],[4,69,2],[6,65,3],[10,69,2],[12,74,3]],
    [[0,72,5],[6,67,2],[8,72,2],[10,74,2],[12,76,3]],
    [[0,77,2],[3,76,2],[6,74,2],[8,77,3],[12,81,3]],
    [[0,79,4],[5,77,2],[8,76,3],[12,72,3]],
    [[0,74,2],[2,70,2],[5,67,2],[8,70,2],[11,74,3]],
    [[0,73,5],[6,69,2],[8,73,2],[10,76,2],[12,81,3]],
    [[0,77,6],[7,74,2],[10,70,2],[13,69,2]],
    [[0,67,2],[2,72,3],[6,76,5],[12,79,3]],
    [[0,81,4],[6,77,2],[8,76,2],[10,74,4]],
    [[0,72,3],[4,69,2],[7,67,2],[10,65,3],[14,69,2]],
    [[0,70,4],[6,74,2],[8,77,2],[11,81,4]],
    [[0,79,3],[4,77,2],[6,74,4],[11,70,2],[14,67,2]],
    [[0,69,2],[3,73,2],[6,76,3],[10,79,2],[12,81,3]],
    [[0,76,3],[4,73,2],[6,69,5],[12,64,2],[14,67,2]]
  ];

  function score(song, idx, t) {
    const {beat, fast, mix, lead, left, right} = song;
    const s = idx % 16, bar = Math.floor(idx / 16) % 16;
    const chord = chords[(fast ? 'ddbcdfgabcdfbgaa' : 'dbfcdbgadbfcdbga')[bar]];
    const bass = chord[0], fill = bar % 8 === 7;
    // Kick, snare, metallic ticks and an end-of-phrase drum fill.
    if ((fast ? [0,3,8,10] : [0,7,10]).includes(s) || (bar % 2 && s === 14)) {
      note(mix, t, 'sine', 148, 0.25, 0.54, 34);
      hiss(mix, t, 0.042, 0.14, 2350, 640);
    }
    if (s % 8 === 4 || (fill && s >= 13)) {
      const a = s % 8 === 4 ? 1 : 0.54;
      note(mix, t, 'triangle', 232, 0.16, 0.26 * a, 118);
      hiss(mix, t, 0.24, 0.34 * a, 3300, 1420);
      hiss(mix, t + 0.015, 0.13, 0.17 * a, 1600, 920);
    }
    if (!(s % 2) || (fast && s === 15)) {
      hiss(right, t, s % 8 === 6 ? 0.19 : 0.08, s % 4 ? 0.118 : 0.07, 6800, 3700, 0.003, 1.4);
    }
    // Octave bass line, wide held chords, and counterpoint on the offbeats.
    if ((fast ? [0,2,3,6,8,10,11,14] : [0,3,6,8,11,14]).includes(s)) {
      const root = hz(bass + ([6,11].includes(s) ? 12 : 0));
      note(mix, t, pulse, root, beat * (fast ? 1.6 : 2.6), 0.29, root, 0.005, 0.49);
    }
    if (s === 0 || (fast && s === 8)) {
      chord.slice(1).forEach((midi, i) => {
        const pitch = hz(midi) * (i % 2 ? 1.003 : 0.997);
        note(i % 2 ? left : right, t, velvet, pitch, beat * (fast ? 7.8 : 17), 0.066, pitch, fast ? 0.014 : 0.12, 0.73);
      });
    }
    if (s % 2 === (fast ? 1 : 0)) {
      const f = hz(chord[[1,2,3,2,4,3,2,3][s >> 1]] + 12);
      note(s & 2 ? right : left, t, 'triangle', f, beat * 3, fast ? 0.096 : 0.079);
    }
    if (!fast && (bar < 3 || bar === 7)) return;
    for (const [step, midi, len] of fast ? battle[bar] : menu[bar % 8]) {
      if (s !== step) continue;
      const f = hz(midi), duration = beat * (len + 0.18);
      note(lead, t, fast ? pulse : velvet, f, duration, fast ? 0.153 : 0.121, f, 0.012, 0.65);
      if (bar >= 8) note(left, t, 'triangle', f * 0.501, duration, 0.072, f / 2, 0.012, 0.72);
    }
  }

  function schedule() {
    if (!track || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (track.next < now) track.next = now + 0.01;
    while (track.next < now + 0.15) {
      score(track, track.step++, track.next);
      track.next += track.beat;
    }
  }

  function sync() {
    if (!ctx) return;
    const now = ctx.currentTime, on = enabled && sceneName !== 'off';
    if (track && (!on || tune !== track.tune)) {
      const old = track.fade;
      old.gain.setTargetAtTime(0, now, 0.038);
      setTimeout(() => old.disconnect(), 300);
      clearInterval(timer);
      track = null;
    }
    if (!on) return;
    if (!track) {
      const fast = tune === 'battle', beat = 15 / (fast ? 150 : 102);
      const fade = gain(bus, 0), mix = ctx.createBiquadFilter();
      mix.type = 'lowpass';
      mix.Q.value = -1;
      mix.connect(fade);
      const left = pan(mix, -0.46), right = pan(mix, 0.46);
      const lead = gain(mix, 1), echo = ctx.createDelay(1);
      echo.delayTime.value = beat * 3;
      lead.connect(echo);
      echo.connect(gain(right, 0.24));
      track = { tune, fast, beat, mix, left, right, lead, fade, step: 0, next: now + 0.02 };
      timer = setInterval(schedule, 48);
      schedule();
    }
    const paused = sceneName === 'pause';
    track.fade.gain.setTargetAtTime(paused ? 0.09 : 0.30, now, 0.078);
    track.mix.frequency.setTargetAtTime(paused ? 720 : 6300, now, 0.076);
  }

  function unlock() {
    if (!enabled) return;
    try {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        ctx = new Audio();
        bus = buildMixer();
        sync();
      }
      if (ctx.state !== 'running') ctx.resume().then(schedule).catch(() => {});
    } catch {
      ctx = null;
      track = null;
      clearInterval(timer);
    }
  }

  function enable(value) {
    const wasMuted = !enabled;
    enabled = !!value;
    if (wasMuted && enabled) unlock();
    if (!ctx) return;
    output.gain.setTargetAtTime(enabled ? 0.88 : 0, ctx.currentTime, 0.008);
    sync();
  }

  function scene(name) {
    if (name === sceneName) return;
    sceneName = name;
    if (name === 'menu' || name === 'battle') tune = name;
    sync();
  }

  // One small pitch pattern per fighter. Text has no speech or recorded samples.
  const motifs = [
    [55,62,55,58,50], [74,69,72,77,81], [62,65,69,62,74], [77,74,77,72,69],
    [81,77,81,84,79], [60,62,67,69,74], [50,55,57,53,50], [72,76,79,84,88], [57,69,58,70,50]
  ];
  let caption;
  function hush(){
    if(!caption)return;
    const old=caption;
    old.gain.setTargetAtTime(0,ctx.currentTime,.006);
    setTimeout(()=>old.disconnect(),50);
    caption=null;
  }
  function phrase(h,text=h.line,superMove=false){
    hush();
    if(!ctx||!enabled||!h)return;
    const mix=caption=gain(fx,superMove?1:.85);
    const pattern=motifs[h.i],step=superMove?4/60:.078;
    const wave=[pulse,velvet,'square',pulse,'triangle',pulse,'square',velvet,pulse][h.i];
    [...text].forEach((ch,i)=>{
      if(/[，。！、？… ]/.test(ch))return;
      const t=ctx.currentTime+i*step;
      const pitch=hz(pattern[i%pattern.length]+(superMove?5:0));
      const vol=wave==='square'?.079:.157;
      const duration=step*(i%3===0?.91:.72);
      note(mix,t,wave,pitch,duration,vol,pitch*(h.i%2?1.08:.9),.003,.5);
      note(mix,t+.006,'triangle',pitch*2,duration*.68,.051,pitch*1.98,.002,.3);
    });
  }

  const last = {};
  function play(event) {
    if (!ctx || !enabled || ctx.state === 'closed') return;
    const t = ctx.currentTime;
    if (t - last[event] < (event === 'move' ? 0.052 : 0.025)) return;
    last[event] = t;
    const tone = (wave, f, end, dur, level, delay = 0) => note(fx, t + delay, wave, f, dur, level, end);
    const rush = (from, to, dur, level, attack = 0.003, delay = 0) => hiss(fx, t + delay, dur, level, from, to, attack);
    const riff = (notes, step, dur, volume) => notes.forEach((pitch, i) => {
      const f = hz(pitch);
      note(fx, t + i * step, pulse, f, dur, volume, f, 0.004, 0.19);
      note(fx, t + i * step, 'sine', f / 2, dur * 1.4, volume * 0.65);
    });
    switch (event) {
      case 'move': tone('triangle', 550, 760, 0.065, 0.18); break;
      case 'select': riff([74,81], 0.053, 0.145, 0.20); break;
      case 'back': riff([69,62], 0.055, 0.12, 0.17); break;
      case 'start': riff([62,69,74,77,81], 0.069, 0.28, 0.18); break;
      case 'jump':
        tone('triangle', 206, 690, 0.22, 0.17);
        rush(520, 2700, 0.23, 0.23, 0.04);
        break;
      case 'land':
        tone(velvet, 133, 51, 0.19, 0.24);
        rush(920, 390, 0.16, 0.28);
        break;
      case 'light': rush(1050, 4800 * random(), 0.14, 0.41, 0.038); break;
      case 'heavy':
        rush(2450, 190, 0.29, 0.52, 0.07);
        tone(pulse, 240 * random(), 63, 0.24, 0.15, 0.052);
        break;
      case 'special':
        tone(pulse, 185, 770, 0.35, 0.23);
        rush(550, 4600, 0.37, 0.41, 0.085);
        riff([62,69,74], 0.048, 0.15, 0.10);
        break;
      case 'ultimate':
        tone(pulse, 60, 465, 0.68, 0.30);
        rush(580, 4750, 0.52, 0.49, 0.26);
        riff([50,57,62,65,69,74,77,81], 0.045, 0.22, 0.16);
        tone(velvet, 235, 39, 0.65, 0.56, 0.32);
        break;
      case 'chain':
        riff([74,81,86],0.04,.135,.11);
        tone(velvet,168,72,.18,.21);
        break;
      case 'charge': riff([72,79,84],.06,.19,.11);break;
      case 'orbit': tone('sine',880,1320,.17,.055);break;
      case 'star':
        tone('sine',884,340,.31,.17);
        tone(velvet,420,110,.31,.14);
        rush(700,2700,.19,.12,.016);
        break;
      case 'arrow':
        tone('triangle',680,114,.155,.23);
        tone('sine',1020,412,.29,.08);
        rush(6700,1450,.27,.32,.004);
        break;
      case 'reload':
        rush(2350,760,.06,.36);
        rush(3600,670,.08,.31,.004,.15);
        tone('triangle',646,152,.076,.21,.16);
        break;
      case 'parry':
        tone('sine',1410,1318,.38,.21);
        tone('sine',2120,1975,.29,.13);
        rush(4600,3620,.1,.4);
        break;
      case 'blade':
        tone(velvet,550,83,.29,.22);
        rush(920,4700,.24,.38,.05);
        break;
      case 'fire':
        tone(pulse, 596, 84, 0.33, 0.24);
        rush(2800, 690, 0.39, 0.45, 0.033);
        break;
      case 'finisher':
        // Abrupt crack, delayed low impact, then a descending noise tail.
        rush(7200,810,.095,.96);
        tone('square',685,85,.086,.16);
        tone(pulse,216,43,.28,.43,.018);
        tone('sine',122,35,.61,.83,.02);
        rush(2140,120,.58,.76,.026,.04);
        rush(4500,150,.36,.37,.03,.14);
        break;
      case 'hit':
      case 'smash':
      case 'ko': {
        const hard = event !== 'hit';
        rush(4100 * random(), 800, 0.098, 0.65);
        rush(1250, 160, hard ? 0.45 : 0.21, 0.78, 0.008);
        tone(pulse, 275 * random(), 51, hard ? 0.22 : 0.14, 0.36);
        tone('sine', 127, 42, hard ? 0.46 : 0.24, hard ? 0.62 : 0.45);
        if (hard) rush(3600, 180, 0.32, 0.45, 0.009, 0.051);
        if (event === 'ko') {
          tone(velvet, 260, 32, 1.28, 0.43, 0.075);
          rush(2730, 190, 0.88, 0.52, 0.075, 0.11);
        }
        break;
      }
      case 'block':
        tone('triangle', 727, 602, 0.27, 0.27);
        tone('sine', 1210, 1130, 0.16, 0.095);
        rush(4850, 1250, 0.19, 0.44);
        break;
      case 'round': riff([62,69], 0.09, 0.27, 0.21); break;
      case 'fight':
        riff([69,74,81], 0.044, 0.32, 0.22);
        tone(pulse, 169, 48, 0.4, 0.43);
        break;
      case 'win':
        riff([62,65,69,74,77,81,79,81,86], 0.115, 0.43, 0.19);
        riff([50,53,57,62,65], 0.23, 0.60, 0.20);
        break;
      case 'lose':
        riff([69,65,64,61,62,57,50], 0.16, 0.49, 0.16);
        tone(velvet, 148, 73, 1.6, 0.24);
        break;
    }
  }

  // Pause the audio clock while the page is backgrounded.
  if (window.document) document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else unlock();
  });

  window.sound = { unlock, enable, scene, play, phrase, hush };
})();