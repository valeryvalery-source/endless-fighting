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
    [81,77,81,84,79], [60,62,67,69,74], [50,55,57,53,50], [72,76,79,84,88], [57,69,58,70,50],
    [81,84,77,76,69,72],
    [53,60,65,64,60,57], [76,77,71,74,69], [59,66,67,62,59,54],
    [60,58,53,60,55], [79,83,86,81,76,78], [43,50,55,53,50,43]
  ];
  let caption;
  function hush(){
    if(!caption)return;
    const old=caption;
    old.gain.setTargetAtTime(0,ctx.currentTime,.006);
    setTimeout(()=>old.disconnect(),50);
    caption=null;
  }
  function phrase(h,text=h?.line,superMove=false){
    hush();
    if(!ctx||!enabled||!h||!text)return;
    const mix=caption=gain(fx,superMove?1:.85);
    const chars=[...text],start=ctx.currentTime;
    const pattern=motifs[h.i]||motifs[0];
    const step=window.I18n?.en ? Math.min(.065,(superMove ? .89 : 1.35)/chars.length)
      : superMove ? 4/60 : chars.length>12 ? .07 : .078;
    const wave=[pulse,velvet,'square',pulse,'triangle',pulse,'square',velvet,pulse,velvet,
      velvet,'square',pulse,'triangle','sine',velvet][h.i]||pulse;
    chars.forEach((ch,i)=>{
      if(/[，。！、？…：；,.!?\s]/.test(ch))return;
      const t=start+i*step;
      const pitch=hz(pattern[i%pattern.length]+(superMove?5:0));
      const vol=wave==='square'?.079:.157;
      const duration=step*(i%3===0?.91:.72);
      note(mix,t,wave,pitch,duration,vol,pitch*(h.i%2?1.08:.9),.003,.5);
      note(mix,t+.006,'triangle',pitch*2,duration*.68,.051,pitch*1.98,.002,.3);
    });
  }

  const last = {};
  function play(event, fighter) {
    if (!ctx || !enabled || ctx.state === 'closed') return;
    const t = ctx.currentTime;
    // A spread fires five projectiles at once. Play one report per gun,
    // while letting both players fire independently on the same tick.
    const key=event+':'+(fighter?.side??'');
    if (t - last[key] < (event === 'move' ? 0.052 : 0.025)) return;
    last[key] = t;
    const dest=Number.isFinite(fighter?.x) ? pan(fx,Math.max(-.42,Math.min(.42,(fighter.x-320)/740))) : fx;
    const tone = (wave, f, end, dur, level, delay = 0) => note(dest, t + delay, wave, f, dur, level, end);
    const rush = (from, to, dur, level, attack = 0.003, delay = 0) => hiss(dest, t + delay, dur, level, from, to, attack);
    const riff = (notes, step, dur, volume) => notes.forEach((pitch, i) => {
      const f = hz(pitch);
      note(dest, t + i * step, pulse, f, dur, volume, f, 0.004, 0.19);
      note(dest, t + i * step, 'sine', f / 2, dur * 1.4, volume * 0.65);
    });
    switch (event) {
      case 'move': tone('triangle', 550, 760, 0.065, 0.18); break;
      case 'select': riff([74,81], 0.053, 0.145, 0.20); break;
      case 'back': riff([69,62], 0.055, 0.12, 0.17); break;
      case 'start': riff([62,69,74,77,81], 0.069, 0.28, 0.18); break;
      case 'grab':
        rush(1850,410,.08,.28);
        tone('triangle',245,91,.1,.36);
        tone('square',730,588,.045,.055,.042);
        break;
      case 'throw':
        rush(440,3250,.16,.47,.028);
        tone(velvet,123,349,.18,.22);
        break;
      case 'chicken':
        rush(670,2150,.145,.25);
        tone('triangle',220,536,.095,.23);
        tone('triangle',415,280,.096,.19,.067);
        break;
      case 'salamander':
        rush(2480,440,.28,.23);
        for(let i=0;i<3;i++)tone('sine',340+i*73,663+139*i,.085,.18,i*.038);
        break;
      case 'jump':
        tone('triangle', 206, 690, 0.22, 0.17);
        rush(520, 2700, 0.23, 0.23, 0.04);
        break;
      case 'spring':
        tone(velvet, 140, 570, .14, .22);
        tone('triangle', 450, 1050, .19, .12, .045);
        break;
      case 'bounce':
        rush(6200, 2500, .054, .21);
        tone('sine', 1320, 1310, .20, .21);
        tone('sine', 1980, 1960, .15, .13, .018);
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
      case 'motion':
        // A short rising input cue leaves room for the actual launcher.
        tone('triangle',144,718,.18,.19);
        rush(470,3860,.21,.34,.025);
        riff([62,69],.039,.103,.095);
        break;
      case 'launch':
        tone(pulse,187,65,.19,.32);
        tone('sine',124,45,.31,.51);
        rush(3700,760,.138,.60);
        rush(560,4600,.33,.43,.044,.017);
        tone(velvet,310,932,.25,.15,.043);
        break;
      case 'chase':
        rush(280,3070,.28,.43,.031);
        tone('triangle',174,870,.24,.21);
        riff([69,76],.047,.098,.08);
        break;
      case 'daze':
        // Three short, bending chimes above the low impact. No looping
        // sound to persist if the fighter takes another hit and recovers.
        [81,88,84].forEach((pitch,i)=>{
          const start=.029+i*.066,base=hz(pitch);
          tone(velvet,base*.89,base*1.07,.115,.155,start);
          tone('sine',base*1.52,base*1.41,.092,.062,start+.009);
        });
        break;
      case 'aerial':
      case 'aerialHeavy': {
        const second=event==='aerialHeavy';
        rush(4100,650,.14,.59);
        tone(pulse,second?282:342,75,.15,.29);
        tone('sine',second?147:183,52,second?.29:.17,.39);
        riff(second?[81,86]:[74,77],.045,.127,.096);
        break;
      }
      case 'slip':
        rush(760,5350,.155,.43,.035);
        rush(3160,350,.21,.38,.026,.065);
        tone('triangle',478,68,.19,.21);
        tone(pulse,154,55,.105,.13,.108);
        break;
      case 'blink':
        tone(pulse,620,138,.102,.16);
        rush(4700,540,.13,.33);
        tone(velvet,208,815,.13,.16,.054);
        rush(620,3210,.135,.27,.018,.053);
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
      case 'chargeStart':
        // A short intake gives feedback while holding, and trails off
        // quickly if the player releases early or cancels into guard.
        rush(360,2300,.22,.17,.085);
        tone('triangle',120,360,.22,.115);
        tone('sine',240,720,.21,.072);
        break;
      case 'charge': riff([72,79,84],.06,.19,.11);break;
      case 'chargedRelease':
        tone(velvet,205,43,.22,.25);
        rush(430,3900,.145,.26,.04);
        tone('sine',996,440,.14,.085);
        break;
      case 'particle0':case 'particle1':case 'particle2':{
        const root={zoe:587,scarlett7:784,tony:659,seer:440}[fighter?.id]||587;
        const pitch=root*[1,1.25,1.5][Number(event.at(-1))];
        tone('sine',pitch*1.65,pitch*.68,.095,.12);
        tone(fighter?.id==='seer'?velvet:'triangle',pitch*.88,pitch*.35,.075,.11);
        rush(3700,1820,.053,.09);
        break;
      }
      case 'particleHit':
        tone('triangle',510,85,.085,.19);
        rush(2400,610,.063,.21);
        break;
      case 'throughGuard':
        tone(velvet,670,165,.095,.14);
        tone('sine',1046,1590,.125,.13,.012);
        rush(6600,1270,.1,.16);
        break;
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
      case 'drawGun':
      case 'drawBlade':
        rush(3100,1200,.085,.31);
        tone(pulse,304,121,.085,.12);
        if(event==='drawGun') {
          rush(4400,660,.075,.32,.003,.072);
          riff([81,74],.055,.115,.115);
        } else {
          tone('sine',648,1245,.26,.128,.035);
          riff([74,81],.046,.145,.11);
        }
        break;
      case 'parryStart':
        rush(2280,4750,.092,.24,.013);
        tone('triangle',527,1068,.122,.125);
        break;
      case 'parry':
        // A hard stop, then the two beating partials of the guard ringing.
        rush(7800,3160,.071,.42);
        tone(pulse,265,81,.118,.19);
        tone('sine',168,46,.225,.29);
        tone('sine',1661,1568,.59,.23);
        tone('sine',1635,1562,.47,.11,.008);
        tone('sine',3070,3000,.19,.086,.012);
        tone('triangle',2355,2349,.29,.077,.064);
        break;
      case 'reflect':
        tone(velvet,493,139,.086,.14);
        tone(velvet,139,1480,.206,.17,.085);
        rush(1150,5730,.215,.29,.027,.073);
        break;
      case 'steelDraw':
        rush(760,2450,.13,.25,.035);
        tone('triangle',361,298,.23,.12);
        tone('sine',723,689,.29,.076,.019);
        break;
      case 'thrust':
        rush(390,5000,.127,.52,.025);
        tone(velvet,314,77,.127,.22);
        tone('sine',1474,1150,.232,.116,.017);
        break;
      case 'cleave':
        rush(4280,240,.36,.63,.03);
        tone(velvet,165,41,.31,.36);
        tone('sine',90,33,.43,.38,.029);
        tone('triangle',750,483,.37,.137,.023);
        break;
      case 'steelCrack':
        tone('sine',287,245,.37,.27);
        tone('sine',905,880,.36,.17);
        tone('triangle',1501,1489,.23,.085,.038);
        break;
      case 'drawRuler':
        rush(880,5350,.108,.21);
        tone('sine',818,1380,.22,.14);
        tone('triangle',1400,1120,.28,.087,.074);
        break;
      case 'swingRuler':
        rush(4280,580,.139,.28);
        tone('sine',1050,750,.215,.104);
        break;
      case 'paint':
        rush(870,3250,.111,.23,.018);
        for(let i=0;i<3;i++){
          tone('triangle',490+i*160,188+i*43,.065,.11,i*.029);
          rush(2850,1040,.053,.19,.002,.035+i*.029);
        }
        break;
      case 'ruler':
        riff([81,88],.088,.14,.15);
        tone('sine',880,880,.2,.085,.092);
        break;
      case 'fallRuler':
        tone('sine',1750,314,.274,.126);
        rush(4600,460,.253,.26,.103);
        break;
      case 'rulerImpact':
        rush(4200,146,.182,.5);
        tone(velvet,188,47,.18,.29);
        tone('triangle',712,670,.34,.21);
        tone('sine',1890,1860,.273,.15);
        tone('sine',1120,1150,.16,.127,.089);
        break;
      case 'blade':
        tone(velvet,550,83,.29,.22);
        rush(920,4700,.24,.38,.05);
        break;
      case 'snip':
        // Steel scraping shut, the stop at the hinge, then a pair of overtones.
        rush(2300,6500,.078,.47,.015);
        rush(5100,700,.065,.41,.002,.038);
        tone(pulse,440,122,.071,.17,.038);
        tone('sine',1760,1738,.26,.105,.044);
        tone('sine',2600,2586,.15,.055,.044);
        break;
      case 'trap':
        rush(2940,660,.055,.28);
        tone('triangle',612,136,.065,.18);
        tone('sine',1047,1047,.085,.11,.07);
        break;
      case 'silence':
        riff([71,66,59],.058,.15,.11);
        tone('sine',520,102,.29,.15);
        break;
      case 'mute':
        tone(velvet,820,52,.22,.17);
        tone('sine',970,61,.24,.13,.026);
        break;
      case 'bind':
        for(const dt of [0,.062,.126]){
          rush(6500,1500,.057,.24,.002,dt);
          tone(pulse,998,398,.094,.095,dt);
        }
        break;
      case 'pulse':
        tone('sine',182,41,.41,.36);
        rush(350,3100,.23,.33,.02);
        riff([50,57,62,69],.038,.17,.11);
        break;
      case 'power':
        riff(({zoe:[67,62,55],scarlett7:[74,78,81],tony:[76,88,76,88],seer:[58,59,46]})[fighter.id],.046,.17,.12);
        rush(600,3150,.17,.16,.034);
        break;
      case 'knee':
        rush(800,4500,.12,.29,.035);
        tone('triangle',197,63,.098,.21,.064);
        break;
      case 'rifle':
        rush(5900,820,.083,.55);
        tone(pulse,407,61,.112,.19);
        tone('sine',149,46,.105,.32);
        rush(2100,552,.072,.18,.004,.035);
        break;
      case 'needle':
        for(const dt of [0,.048]){
          tone('square',1110,440,.035,.06,dt);
          rush(4900,1190,.046,.24,.002,dt);
        }
        tone('triangle',880,1760,.17,.075,.086);
        break;
      case 'mindfire':
        rush(520,3350,.30,.41,.045);
        tone(velvet,246,392,.32,.15);
        tone('sine',505,770,.26,.12,.035);
        break;
      case 'stiletto':
        rush(2350,7700,.068,.37);
        tone('triangle',1720,950,.13,.11);
        tone('sine',2840,2300,.18,.053);
        break;
      case 'tide':
        rush(4600,770,.22,.29);
        tone('triangle',850,154,.115,.16);
        for(const dt of [0,.052,.099])tone('sine',503+dt*3200,1180,.07,.08,dt);
        break;
      case 'sunquake':
        tone(velvet,176,34,.32,.30);
        tone('sine',88,36,.52,.47);
        rush(1420,115,.44,.40);
        break;
      case 'fire':
        tone(pulse, 596, 84, 0.33, 0.24);
        rush(2800, 690, 0.39, 0.45, 0.033);
        break;
      case 'pistol':
        rush(5800,1470,.081,.66);
        tone('square',542*random(),114,.073,.108);
        tone(pulse,247,64,.16,.235);
        tone('sine',167,51,.182,.31);
        rush(1500,480,.157,.37,.012,.014);
        tone('triangle',1444,1216,.095,.064,.092);
        break;
      case 'scatter':
        // Crack, low report, spreading noise and a double breech clack.
        rush(6300,580,.102,.86);
        rush(2350,147,.41,.73,.014);
        tone(pulse,352,47,.216,.29);
        tone('sine',144,39,.41,.57);
        for(const dt of [.012,.031,.055])rush(4450*random(),890,.118,.27,.002,dt);
        rush(3200,777,.088,.37,.004,.185);
        tone('triangle',542,137,.077,.18,.196);
        rush(4150,1040,.065,.29,.003,.256);
        break;
      case 'catch':
        tone('sine',136,38,.38,.46);
        tone(pulse,245,67,.21,.29);
        rush(2150,177,.267,.56);
        for(const f of [422,668,911])tone('triangle',f,f*.82,.25,.072,.016);
        break;
      case 'truck':
        // Two dissonant air horns on a short downward pitch sweep.
        tone(pulse,189,126,.45,.24);
        tone(pulse,238,159,.43,.175,.013);
        tone('sine',94,43,.47,.45);
        rush(350,2350,.25,.47,.042);
        rush(3410,325,.37,.49,.032,.085);
        break;
      case 'ball':
        tone(pulse,261,56,.16,.28);
        tone('sine',156,37,.31,.53);
        rush(4180,840,.108,.6);
        for(const f of [744,1094,1530])tone('sine',f,f*.68,.22,.089);
        rush(1150,4600,.236,.42,.031,.018);
        break;
      case 'wreck':
      case 'detonate': {
        const truck=event==='wreck';
        rush(6460,630,.094,.84);
        tone(pulse,226,41,.245,.34);
        tone('sine',116,31,.67,.74,.012);
        rush(2470,109,.72,.8,.014);
        rush(1450,270,.54,.49,.069,.076);
        if(truck) {
          tone(velvet,168,38,.42,.45,.091);
          rush(4160,180,.42,.64,.011,.095);
        }
        for(let i=0;i<(truck?6:3);i++){
          const delay=.085+.046*i, pitch=(1130-i*116)*random();
          tone('triangle',pitch,pitch*.42,.165,.095,delay);
          rush(3650,1260,.057,.2,.002,delay);
        }
        break;
      }
      case 'heal':
        riff([69,76,81],.073,.195,.099);
        tone('sine',440,880,.324,.109);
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
      case 'bulletGuard':
        tone('triangle',1170,2690,.105,.23);
        hiss(dest,t,.084,.31,6500,2300);
        break;
      case 'guardBreak':
        rush(8400,1450,.22,.69);
        for(let i=0;i<4;i++)tone('triangle',2250-i*385,980-i*185,.14,.13,.028*i);
        break;
      case 'interrupt':
        tone(pulse,554,96,.14,.27);
        tone('sine',214,40,.29,.56,.05);
        rush(6550,330,.21,.45);
        break;
      case 'beast':
        tone(velvet,91,47,.57,.39);
        tone(velvet,120,64,.46,.22,.1);
        rush(670,175,.43,.43,.07);
        break;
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

  // Gameplay and the dojo both feed this dispatcher one duel event at a time.
  function battleEvent(e,f) {
    if(!e || !ctx || !enabled) return;
    const {type,move,kind,effect,route}=e;
    const cue=name=>play(name,f);
    const contact=name=>play(name,{x:e.x,side:e.owner});
    const payload=kind==='truck'?'wreck':kind==='ball'?'detonate':null;
    switch(type) {
      case 'swing':
        if(e.greatsword)return cue(e.variant==='thrust'?'thrust':'cleave');
        if(e.rulerMode)return cue('swingRuler');
        if(f?.id==='yang')cue('snip');
        if(f?.id==='leoni')cue('stiletto');
        return;
      case 'attack':
        if(move==='ultimate')return cue('ultimate');
        if(e.variant==='particle')return; // One rising note per shot.
        if(route==='K'&&e.charge>=.5)cue('chargedRelease');
        if(e.greatsword)return cue('steelDraw');
        if(f?.rulerMode)return;
        if(route==='P')return cue('power');
        if(e.variant==='toss')return cue('grab');
        if(e.variant==='knee')return cue('knee');
        if(route==='Q')return; // Slip has its own event.
        if(route==='M')return cue('motion');
        if((f?.gunMode&&(route==='J'||route==='K'))||
            (f?.system==='gun'&&route==='K'))return; // Fire on muzzle flash.
        return cue(move==='heavy'&&f?.system==='blade'?'blade':move);
      case 'hit':
        if(kind==='ruler')return contact('rulerImpact');
        if(kind==='particle')return play(e.throughGuard?'throughGuard':'particleHit',{x:e.x,side:e.owner});
        if(payload)return cue(payload);
        if(e.finisher)return cue('finisher');
        if(e.motion)return cue('launch');
        if(e.air)return cue(route==='AK'?'aerialHeavy':'aerial');
        return cue(e.damage>=12?'smash':'hit');
      case 'fire':
        if(kind==='ruler')return contact('fallRuler');
        if(kind==='particle')return cue('particle'+(e.index||0));
        if(kind==='chicken'||kind==='salamander')return cue(kind);
        if(kind==='trap')return cue('trap');
        if(f?.id==='leo'&&kind==='bullet')return cue('rifle');
        if(f?.id==='tony')return cue('needle');
        if(f?.id==='seer')return cue('mindfire');
        if(f?.id==='lily'&&kind==='arrow')return cue('tide');
        if(f?.id==='james'&&kind==='wave')return cue('sunquake');
        if(effect==='scatter'||effect==='pistol')return cue(effect);
        if(kind==='ball'||kind==='truck'||kind==='arrow')return cue(kind);
        if(kind==='star'||kind==='orb'||kind==='singularity')return cue('star');
        if(f?.id==='sample'&&(kind==='bullet'||kind==='shell'))return cue('pistol');
        return cue('fire');
      case 'switch':
        if(f?.id==='sample')return cue(e.rulerMode?'drawRuler':'drawGun');
        return cue(e.gunMode?'drawGun':'drawBlade');
      case 'paint':return contact('paint');
      case 'ruler':return contact('ruler');
      case 'bounce':case 'spring':return play(type,{x:e.x,side:e.owner});
      case 'jump':return cue(e.chase?'chase':'jump');
      case 'parry':
        contact('parry');
        if(e.reflected)contact('reflect');
        return;
      case 'block':
        if(kind==='ruler')return contact('rulerImpact');
        if(payload)cue(payload);
        return cue(e.bulletGuard?'bulletGuard':'block');
      case 'beast': if(e.active)cue('beast');return;
      case 'interrupt': if(!e.tie||!e.owner)cue('interrupt');return;
      case 'guardBreak':
        if(e.greatsword)contact('steelCrack');
        return cue('guardBreak');
      case 'explode':
        if(kind==='ruler')return contact('rulerImpact');
        return cue(payload||'detonate');
      case 'mute':case 'bind':case 'pulse':case 'grab':case 'throw':
      case 'land':case 'ko':case 'chain':case 'orbit':case 'chargeStart':case 'charge':case 'reload':case 'silence':
      case 'blink':case 'slip':case 'parryStart':case 'heal':case 'catch':case 'daze':
        return cue(type);
    }
  }

  // Pause the audio clock while the page is backgrounded.
  if (window.document) document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else unlock();
  });

  window.sound = { unlock, enable, scene, play, phrase, hush, battleEvent };
})();
