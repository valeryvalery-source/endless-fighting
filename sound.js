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

  // The public song book is deliberately small enough for the selector to use
  // before a user gesture has unlocked Web Audio.
  const music = {
    pan:       {zh:'铆钉之火',en:'Rivet Fire',bpm:148},
    zoe:       {zh:'引力潮',en:'Gravity Tide',bpm:126},
    river:     {zh:'补时一分',en:'Extra Time',bpm:162},
    sample:    {zh:'湿油彩',en:'Wet Paint',bpm:113},
    jessie:    {zh:'弦上星',en:'Star on a String',bpm:136},
    lee:       {zh:'人马冲阵',en:'Centaur Rush',bpm:102},
    nikolaos:  {zh:'穿越火线',en:'Rescue Run',bpm:144},
    scarlett7: {zh:'第七圆舞曲',en:'Waltz VII',bpm:166},
    x:         {zh:'冰下回声',en:'Under the Ice',bpm:128},
    yang:      {zh:'剪月',en:'Moon Cut',bpm:119},
    leo:       {zh:'铜狮仪仗',en:'Brass Lions',bpm:128},
    tony:      {zh:'第三心跳',en:'Third Pulse',bpm:154},
    seer:      {zh:'入梦者',en:'Dreamwalker',bpm:94},
    leoni:     {zh:'暗巷脚步',en:'Alley Steps',bpm:172},
    lily:      {zh:'珊瑚季风',en:'Coral Wind',bpm:108},
    james:     {zh:'日轮重鼓',en:'Sun Drum',bpm:116},
    fei:       {zh:'迎风起锚',en:'Into the Gale',bpm:138},
    zenith:    {zh:'白面行军',en:'Masked March',bpm:85},
    steve:     {zh:'打烊之前',en:'Last Call',bpm:150}
  };
  function theme(first,second) {
    const a=first?.id||first, b=second?.id||second;
    return a==='x'||b==='x'?'x':Object.hasOwn(music,a)?a:'pan';
  }

  // Original parts in sixteenth notes. A tune entry like 6F#4 starts at
  // sixteenth 6 and rings to the next note or rest (-). An onset in the
  // rhythm parts plays a chord tone (X,Y,Z,W), a strum (+), or a bass degree
  // (R root, O octave, V fifth, T third, N approach to the next root).
  // Each 16-bar chorus uses A B A C, with a second orchestration on repeat.
  const scores = {
    pan: {
      voices:['arc','grind','wire'],kit:'forge',
      changes:'D2m C2 Bb1 G1m D2m F2 C2 A1 D2m C2 Bb1 G1m Bb1 C2 D2m A1',
      low:'0R 2R 5V 6R 8R 11O 12R 14V|0R 2R 5T 6R 8O 10V 12R 15N',
      back:'0+ 2- 5+ 7- 8+ 10- 12+ 15-',drums:'0K 3K 4S 8K 10K 12S 15k',hat:2,
      lines:[
        '0D4 2D4 5A4 7- 8D5 11C5 14A4','0G4 3E4 5G4 8C5 12- 14E4',
        '0F4 2D4 5F4 8A4 11Bb4 14F4','0G4 6- 8D4 11A4 12G4 14F4',
        '0A4 3D5 6A4 8F5 11E5 14D5','0C5 6A4 8G4 10F4 13A4',
        '0G4 2C5 5G4 6E4 8G4 11C5 12E5','0C#5 6- 8E5 11C#5 14A4',
        '0D5 4C5 6Bb4 9F4 12D4','0E4 3G4 6C5 8G4 10C5 12E5',
        '0F5 4E5 6D5 10A4 12F4','0E4 2A4 5C#5 8E5 10- 12A3 14C#4'
      ]
    },
    zoe: {
      voices:['prism','round','halo'],kit:'house',
      changes:'F#2m9 D2M7 A1M7 E2sus B1m7 D2M7 F#2m7 E2 F#2m9 D2M7 A1M7 E2sus D2M7 B1m7 E2 C#2',
      low:'0R 1- 2O 4- 6R 8- 10V 12- 14O',back:'2+ 6+ 10+ 14+',drums:'0K 4C 8K 12C',hat:2,
      lines:[
        '2C#5 6B4 8A4 10G#4 14F#4','2A4 6C#5 10E5 14D5',
        '2C#5 8- 10B4 12A4 14E4','0B4 6G#4 10F#4 14E4',
        '2D5 6C#5 10B4 14F#4','2A4 6E5 10C#5 12A4 14D5',
        '0C#5 6- 10G#4 12A4 14C#5','0B4 8E5 10B4 12G#4 14E4',
        '0F#5 6E5 8D5 12A4','0C#5 6D5 8B4 12F#4',
        '0G#4 4B4 6E5 10G#5 14B4','0C#5 6G#4 8F4 12- 14C#4'
      ]
    },
    river: {
      voices:['horn','pick','organ'],kit:'stadium',swing:.1,
      changes:'G1 D2 E2m C2 G1 B1m C2 D2 G1 D2 E2m C2 A1m G1 C2 D2',
      low:'0R 3V 4O 6V 8R 11T 12V 14O',back:'2+ 4- 6+ 7- 10+ 12- 14+',drums:'0K 4S 7k 8K 12S 14T',hat:2,
      lines:[
        '0G4 3B4 4D5 6- 8D5 10B4 12A4','0F#4 3A4 4D5 6- 8A4 12-',
        '0G4 3B4 4E5 6- 8E5 10D5 12B4','0C5 5B4 6A4 8G4 12- 14D4',
        '0B4 6G4 8D5 14B4','0F#4 4B4 7D5 8F#5 12D5',
        '0E5 4G5 8E5 10D5 12C5','0A4 6B4 8D5 12- 14A4',
        '0A4 3C5 4E5 6- 10E5 12C5','0B4 2A4 4G4 8D5 12B4',
        '0C5 2G4 4C5 6E5 8G5 12E5','0D5 4A4 6F#4 8D4 10- 12D5 14-'
      ]
    },
    sample: {
      voices:['reed','rubber','keys'],kit:'brush',swing:.32,
      changes:'C2m9 F2 Bb1M7 G1 C2m9 Ab1M7 D2m7 G1 C2m9 F2 Bb1M7 G1 Eb2M7 Ab1M7 D2m7 G1',
      low:'0R 4T 7V 9- 11O 14N|0R 3V 6O 8T 12V 15N',back:'0+ 3- 6+ 8- 11+ 14-|3+ 5- 8+ 11- 14+',
      drums:'0K 4S 7k 10K 12S 15s',hat:2,
      lines:[
        '3G4 5Bb4 6D5 8- 10Eb5 11D5 14Bb4','0A4 5G4 6F4 8- 11C5 14A4',
        '0F4 3G4 6A4 8F4 11D4 14C4','0B3 5- 7D4 8G4 11Ab4 12G4 14-',
        '0C5 4G4 7Eb4 8Bb4 11G4 14F4','0Eb4 4- 6G4 7Ab4 10C5 13G4',
        '0A4 2F4 5D4 8A4 11C5 12A4','0B4 6G4 8D4 13-',
        '0G4 4Bb4 7D5 10F5 14Eb5','0C5 4- 6Bb4 7Ab4 10G4 14Eb4',
        '0F4 4A4 7D5 8C5 11A4 14F4','0D4 3B3 6D4 8G4 12- 14B3'
      ]
    },
    jessie: {
      voices:['glass','round','harp'],kit:'skip',swing:.13,
      changes:'B1m7 G1M7 D2 A1sus E2m7 F#2m7 G1M7 A1 B1m7 G1M7 D2 A1sus D2 E2m7 G1 F#2',
      low:'0R 3- 6V 8R 10O 13V',back:'1Z 3Y 6X 7Y 9Z 11X 13W 15Y',
      drums:'0K 4S 6k 9K 12S 15k',hat:2,
      lines:[
        '0B4 6D5 7F#5 11A5 14F#5','0D5 6B4 9A4 12B4',
        '0F#4 3A4 6D5 12A4 15F#4','0E4 8- 9A4 11B4 14C#5',
        '0G4 6B4 7E5 11F#5 14E5','0C#5 4A4 9F#4 12A4',
        '0B4 3D5 6F#5 9A5 12G5 15F#5','0E5 7C#5 9A4 12-',
        '0D5 6F#5 9E5 12D5','0B4 3G4 6E4 8G4 11B4 14E5',
        '0D5 3B4 6G4 9A4 12B4','0A#4 6C#5 8F#5 12- 15F#4'
      ]
    },
    lee: {
      voices:['brass','sub','clav'],kit:'street',swing:.2,
      changes:'F2m7 F2m7 Eb2 Db2 F2m7 Ab1 Eb2 C2 F2m7 F2m7 Eb2 Db2 Bb1m Db2 C2 C2',
      low:'0R 5- 7O 8R 11V 12- 15T|0R 6V 8R 10- 12O 15V',
      back:'1+ 2- 5+ 7- 10+ 11- 13+ 15-',drums:'0K 3k 4S 7K 10K 12S 14k',hat:1,
      lines:[
        '0F4 2- 3Ab4 4C5 6- 9Ab4 11F4 12-','0F4 2- 3Ab4 4C5 7Eb5 10C5 14-',
        '0G4 3Bb4 4G4 8- 11F4 12Eb4','0Db4 7F4 8Ab4 10- 14C4',
        '0C5 2- 6F5 7- 9Eb5 12C5','3C5 4Eb5 6- 7C5 11Bb4 12Ab4',
        '0G4 3Bb4 6Eb5 9Bb4 12G4','0E4 7G4 8C5 10- 14E4',
        '0F4 3Db4 4F4 7Bb4 8- 11Db5 12C5','0Ab4 3F4 4Db4 6- 9F4 12Ab4',
        '0C5 3G4 4E4 7C4 9- 11E4 12G4','0C5 3D5 4C5 7G4 8- 12C4 14-'
      ]
    },
    nikolaos: {
      voices:['pipe','march','choir'],kit:'field',
      changes:'A1m F2 C2 G1 A1m C2 D2m E2 A1m F2 C2 G1 F2 D2m E2 E2',
      low:'0R 3R 4- 6V 7V 8R 11R 12O 14V',back:'0+ 10- 12+',
      drums:'0K 3s 4S 6s 7s 8K 10T 12S 14s 15s',hat:4,
      lines:[
        '0A4 3B4 4C5 7E5 8A5 12E5','0C5 6A4 8F4 12G4 15A4',
        '0G4 4C5 7D5 8E5 14C5','0B4 8G4 12- 14D4',
        '0E4 4A4 6B4 8C5 12B4','0G4 4E4 7G4 8C5 14E5',
        '0F5 4D5 8A4 11C5 12D5','0B4 7G#4 8E4 12-',
        '0C5 6F5 8E5 12C5','0D5 4A4 8F4 12A4',
        '0B4 3C5 4B4 7A4 8G#4 14E4','0B4 4E5 6- 8G#4 12- 15E4'
      ]
    },
    scarlett7: {
      voices:['spinet','bow','strings'],kit:'court',meter:12,
      changes:'E2m B1 C2 A1m D2 G1 F#2m B1 E2m B1 C2 A1m G1 C2 B1 E2m',
      low:'0R 4V 8O|0R 4T 8N',back:'0- 4+ 7- 8+',drums:'0K 4s 8S 11t',hat:3,
      lines:[
        '0E5 3D5 4B4 6G4 8B4','0F#4 3G4 4F#4 8D#4',
        '0E4 3G4 4C5 6D5 8E5','0C5 7B4 8A4',
        '0A4 2F#4 4A4 6D5 8F#5','0G5 3F#5 4D5 8B4',
        '0A4 2C#5 4F#5 6E5 8C#5','0D#5 4B4 8- 10B3',
        '0G4 2D5 4B4 6G4 8D4','0E4 3G4 4C5 6E5 8G5',
        '0F#5 2E5 4D#5 6B4 8A4','0G4 4E4 7- 10B4'
      ]
    },
    // Under the Ice. Harmonic reference: Kino, Gruppa krovi
    // https://akkords.pro/songs/kino/gruppa-krovi/
    // A palm-muted pedal answers the high guitar. The last eight bars
    // open out into double stops before the bass takes the lead again.
    x: {
      voices:['ice','pick','steel'],kit:'cold',
      changes:'F#1m C#2m F#1m E2 F#1m C#2m B1m7 E2 F#1m C#2m F#1m E2 F#1m C#2m B1m7 E2',
      low:'0R 2R 4V 6R 8O 10V 12R 14V|0R 2R 4V 6R 8R 10V 12T 14N|0R 2R 4V 6O 8R 10V 12R 14T|0R 2R 4V 6O 8R 10V 12R 13- 14V 15N',
      back:'0X 2Z 4W 6Z 8Y 10Z 12W 14Z|0X 2Z 4Y 6Z 8W 10Z 12Y 14Z|0+ 2- 4X 6Z 8+ 10- 12Y 14Z|0X 2Z 4W 7Z 8+ 10- 12W 14Y',
      drums:'0K 3k 4S 6K 8K 10k 12S 14k',hat:2,
      lines:[
        '0C#4 2- 4F#4 7A4 8G#4 12F#4 14-','0E4 6C#4 9- 10G#3 12B3 15C#4',
        '0A3 4C#4 6F#4 8A4 12C#5 14-','0B4 5G#4 7F#4 10E4 14-',
        '0C#5 6A4 8B4 11A4 12F#4','2E4 4G#4 8C#5 11B4 14G#4',
        '0D5 4C#5 6A4 9F#4 12D4','0E4 6G#4 8B4 10- 12E4 14G#4',
        '0A4 6C#5 10F#5 12E5','0G#4 4B4 7C#5 12G#4',
        '0F#4 4B4 7D5 10C#5 12B4','0G#4 6F#4 8E4 10- 14C#4',
        '0F#5 3E5 6C#5 8A4 12F#4','0G#4 4C#5 6E5 10C#5 14-',
        '0C#5 4A4 7F#4 8C#5 11A4 14F#4','0E5 6B4 8G#4 11F#4 14E4',
        '0A4 2B4 4C#5 7A4 10F#5 14E5','0C#5 4G#4 7B4 10C#5 12E5',
        '0D5 3C#5 4B4 8F#4 12A4 14B4','0G#4 4E4 6B3 8E4 11- 14C#4'
      ]
    },
    yang: {
      voices:['silk','round','zither'],kit:'wood',meter:12,swing:.09,
      changes:'D2m G1m D2m C2 F2 G1m Bb1 A1 D2m G1m D2m C2 Bb1 F2 G1m D2m',
      low:'0R 4- 6V 9O',back:'0X 2Y 3Z 5Y 6X 8W 9Z 11Y',
      drums:'0K 3t 5k 6T 9s 11t',hat:3,
      lines:[
        '0D5 2F5 3G5 5F5 6D5 10-','0Bb4 3A4 6G4 9D5',
        '0A4 2G4 3F4 5G4 6A4 9D5','0G4 6- 8C5 9G4 11A4',
        '0C5 2D5 3F5 6C5 8A4 9F4','0G4 3Bb4 6D5 9G5',
        '0F5 3D5 5Bb4 6F4 9Bb4','0A4 6E4 9-',
        '0Bb4 3D5 6F5 8D5 9Bb4','0A4 2C5 3F5 6A5 9F5',
        '0G5 2F5 3D5 5Bb4 6G4 9A4','0D5 6- 9D4 11A4'
      ]
    },
    leo: {
      voices:['regal','march','horn'],kit:'parade',
      changes:'Bb1 Bb1 Eb2 F2 G1m Eb2 C2m F2 Bb1 Bb1 Eb2 F2 G1m D2 Eb2 F2',
      low:'0R 3R 4V 7V 8R 10- 12O 15V',back:'0+ 3- 4+ 6- 8+ 14-',drums:'0K 2t 4S 7s 8K 10K 12S 15s',hat:4,
      lines:[
        '0F4 3F4 4Bb4 7F4 8D5 12Bb4','0F5 7D5 8Bb4 12-',
        '0G4 3G4 4Bb4 7G4 8Eb5 12Bb4','0A4 6C5 8F4 12- 15C4',
        '0D4 3D4 4G4 8Bb4 11A4 12G4','0Bb4 4Eb5 7D5 8Bb4 12G4',
        '0C5 3C5 4Eb5 7C5 8G5 12Eb5','0F5 4C5 8A4 12- 15C5',
        '0Bb4 3A4 4G4 8D5 12Bb4','0A4 3G4 4F#4 8A4 11D5 12F#5',
        '0G5 4Eb5 7D5 8C5 11Bb4 12G4','0F4 3F4 4A4 7C5 8F5 11- 12C5 15-'
      ]
    },
    tony: {
      voices:['probe','acid','spark'],kit:'machine',meter:14,
      changes:'C#2m A1M7 F#2m G#1 C#2m D2M7 B1 G#1 C#2m A1M7 F#2m G#1 F#2m D2M7 G#1 G#1',
      low:'0R 1R 3- 4O 6V 7R 9- 10O 12N',back:'0X 1Y 3W 4Z 6X 7Y 9W 10Z 12Y 13X',
      drums:'0K 1k 4S 7K 8k 10S 12T',hat:2,
      lines:[
        '0C#5 1- 2C#5 4G#4 6- 7E5 10C#5','0A4 1- 2A4 4E4 6- 7C#5 10B4 12G#4',
        '0A4 3F#4 4A4 6- 7C#5 8E5 10F#5','0D#5 4C5 6- 7G#4 10-',
        '0E4 2G#4 4C#5 6- 7E5 9G#5 10E5','0D5 2A4 4F#4 7D5 10C#5 13A4',
        '0B4 2- 3F#4 4G#4 6- 7D#5 10B4','0G#4 1- 2C5 4D#5 7G#5 10-',
        '0C#5 3A4 4E5 7C#5 10A4','0D5 3F#5 4E5 6D5 7A4 10F#4',
        '0G#4 1C5 4D#5 6- 7G#5 10D#5','0C5 1- 2C5 4G#4 7D#4 10-'
      ]
    },
    seer: {
      voices:['haze','sub','choir'],kit:'ritual',
      changes:'D2m Eb2M7 D2m A1 D2m G1m Eb2M7 A1 D2m Eb2M7 D2m A1 Bb1M7 G1m Eb2 A1',
      low:'0R 7V 8O 11- 14V',back:'0+ 12- 14W',drums:'0K 3t 6T 8S 11k 14T',hat:4,
      lines:[
        '0A4 6Bb4 8A4 10F4 14E4','0Eb4 7F4 8G4 14Eb4',
        '0D4 9- 10A3 12D4 15E4','0C#4 5E4 8A4 12-',
        '0D5 6A4 8F4 10E4 14D4','0Bb3 6D4 9G4 14F4',
        '0Eb4 3G4 6Bb4 8D5 14G4','0A4 6E4 9C#4 12-',
        '0F4 3Bb4 6A4 8F4 11D4','0G4 7Bb4 8D5 14C5',
        '0Bb4 3G4 6Eb4 8D4 12Eb4','0E4 5C#4 8A3 12-'
      ]
    },
    leoni: {
      voices:['clav','wire','ghost'],kit:'break',
      changes:'F#2m E2 D2 C#2 F#2m B1m D2 E2 F#2m E2 D2 C#2 B1m G#1m C#2 C#2',
      low:'0R 5O 6R 9T 12V 14R|0R 3V 5O 8R 11N 12R 14O',back:'0+ 3- 7+ 9- 11+ 14-',
      drums:'0K 4S 7s 9K 10s 12S 15k',hat:2,
      lines:[
        '1F#4 2- 5A4 6C#5 8- 11E5 12C#5 14-','1B4 2- 5G#4 6B4 8- 11E5 14B4',
        '1A4 3F#4 6D4 9F#4 11A4 12D5 14-','0C#5 4- 5G#4 6F4 8- 12G#4 14-',
        '0C#4 3E4 4F#4 7A4 8C#5 11A4 14F#4','1D4 3B3 5D4 8F#4 11B4 14D5',
        '0A4 3D5 4F#5 8- 11E5 12D5 14A4','1G#4 5E4 6B3 8- 11B4 14-',
        '0B4 5D5 8F#5 11D5 14B4','0G#4 3B4 4D#5 7G#5 10- 13B4',
        '0C#5 3G#4 4F4 7C#4 10- 12G#3 14C#4','0F4 3G#4 4C#5 6- 9G#4 12-'
      ]
    },
    lily: {
      voices:['pan','rubber','keys'],kit:'island',swing:.13,
      changes:'Eb2M7 Bb1 C2m7 Ab1M7 F2m7 Bb1 Eb2M7 Bb1 Eb2M7 Bb1 C2m7 Ab1M7 C2m7 G1m Ab1 Bb1',
      low:'0R 3V 5- 6O 9V 11R 14T',back:'2+ 4- 6+ 7- 10+ 12- 14+',drums:'0K 3t 4S 6K 10t 11K 12S 15t',hat:2,
      lines:[
        '0Eb5 3D5 6Bb4 8- 10G4 11Bb4 14D5','0F5 3D5 6Bb4 8- 10F4 12D4',
        '0G4 3C5 6Eb5 9C5 11G4 14Bb4','0Ab4 6Eb4 9G4 12- 14Eb4',
        '0F4 3Ab4 6C5 9Eb5 11C5 14Ab4','0Bb4 3D5 6F5 10D5 14F4',
        '0G4 3Bb4 6Eb5 8G5 11F5 14D5','0Bb4 6F4 9D4 11F4 14-',
        '0G5 3Eb5 6C5 10G4 14Eb4','0D4 3G4 6Bb4 9D5 12F5',
        '0Eb5 3C5 6Ab4 9G4 11Ab4 14C5','0D5 3Bb4 6F4 8- 11Bb4 14D5'
      ]
    },
    james: {
      voices:['organ','grind','brass'],kit:'temple',meter:12,
      changes:'C2m C2m Ab1 Bb1 C2m G1 Eb2 Bb1 C2m C2m Ab1 Bb1 F2m Ab1 G1 G1',
      low:'0R 2R 3V 5R 6O 8V 9R 11R',back:'0+ 5- 6+ 8- 9+ 11-',
      drums:'0K 2t 3T 5k 6S 8t 9T 11T',hat:6,
      lines:[
        '0C4 3G4 5Eb4 6C4 9-','0C4 2Eb4 3G4 5C5 6Bb4 9G4',
        '0Ab4 3Eb4 6C4 9Eb4','0D4 3F4 6Bb4 9-',
        '0G4 2Bb4 3C5 6Eb5 9C5','0D5 3B4 6G4 9D4',
        '0Eb4 3G4 5Bb4 6Eb5 9G4','0F4 3D4 6Bb3 9-',
        '0F4 3Ab4 6C5 8Ab4 9F4','0Eb4 3Ab4 6C5 9Eb5',
        '0D5 2C5 3B4 5G4 6D4 9B3','0G3 6- 8D4 9G4 11-'
      ]
    },
    // A 6/8 deck dance. The concertina calls out over two strums on
    // each offbeat, with the last bar answering in harmonic minor.
    fei: {
      voices:['concertina','march','steel'],kit:'field',meter:12,
      changes:'E2m D2 A1 B1m E2m G1 D2 B1 E2m D2 A1 B1m C2 G1 A1 B1',
      low:'0R 3- 4V 6O 9- 10V|0R 4T 6V 8O 10N',
      back:'2+ 4+ 5- 8+ 10+ 11-|2+ 4- 6X 8Y 10Z',
      drums:'0K 4k 6S 8t 10s',hat:3,
      lines:[
        '0E4 3B4 4D5 6E5 8D5 10B4','0A4 3F#4 4D4 6A4 9- 10D4',
        '0E4 3A4 4B4 6C#5 8B4 10A4','0F#4 2D4 4F#4 6B3 9- 10D4',
        '0E4 2G4 4B4 6E5 10F#5','0G5 3F#5 4E5 6D5 8B4 10G4',
        '0A4 2D5 4F#5 6E5 8D5 10A4','0B4 4F#4 6D#4 9- 10B3',
        '0G4 2C5 4E5 6G5 9E5 10C5','0D5 4B4 6G4 8A4 10B4',
        '0C#5 3B4 4A4 6E5 8C#5 10A4','0B4 3A4 4F#4 6D#4 8B3 10D#4'
      ]
    },
    // Masked March. Harmonic reference: Lorde, Royals (D Mixolydian)
    // https://www.hooktheory.com/theorytab/view/lorde/royals
    // Keep the first four bars almost bare. A short syncopated call
    // comes back in parallel thirds over the second half of the loop.
    zenith: {
      voices:['veil','sub','keys'],kit:'snap',swing:.085,
      changes:'D2 D2 C2 G1 D2 D2 C2 G1 D2 D2 C2 G1 D2 D2 C2 G1',
      low:'0R 5- 6O 8R 10- 13V 15-|0R 4- 7V 8R 12- 14O 15-|0R 6- 8R 11- 13V 15-|0R 4- 6V 9O 11- 14V',
      back:'3Z 5- 11W 12-|7Y 9- 15Z|0+ 3- 11Z 12-|2X 4- 10Y 12-',
      drums:'0K 4S 7k 10K 12S',hat:4,
      lines:[
        '2A3 4D4 7- 10F#4 12E4 14-','0D4 6- 9A3 11C4 12D4 14-',
        '2G3 4C4 7- 10E4 12G4 14-','0D4 5B3 7- 11A3 14B3',
        '0F#4 5- 7A4 9F#4 12D4','2A3 5D4 7- 10C4 11D4 14-',
        '0E4 4G4 7- 10E4 13C4','0B3 3D4 6- 9G3 12A3 14-',
        '0A4 5F#4 8- 10D4 12E4','0F#4 4D4 7- 11A3 13C4',
        '0G4 4E4 7D4 10- 12C4','0B3 6- 8D4 10B3 12A3 14-'
      ]
    },
    // A late-shift swing head over a walking bass. Short keyboard stabs
    // answer a muted horn, with a turnaround into the opening G minor.
    steve: {
      voices:['muteHorn','round','keys'],kit:'brush',swing:.31,
      changes:'G1m7 C2dom7 F2M7 D2dom7 Bb1M7 G1m7 A1dom7 D2dom7 G1m7 C2dom7 F2M7 D2dom7 Bb1M7 C2dom7 F2M7 D2dom7',
      low:'0R 4T 8V 12N|0R 4O 8V 12T',
      back:'3+ 5- 8+ 10- 13+ 15-|0+ 2- 6+ 8- 11+ 13-',
      drums:'0K 3s 4S 7k 10K 12S 15s',hat:2,
      lines:[
        '0- 3G4 4Bb4 6D5 9F5 11D5 12- 15Bb4','0C5 3E5 4- 7D5 8C5 11G4 14Bb4',
        '0A4 4C5 6E5 7F5 10- 13E5 14C5','0D5 3C5 4A4 7F#4 8- 11A4 12C5 15D5',
        '0F5 4D5 7C5 8Bb4 11A4 12F4 15D4','0G4 3Bb4 4D5 6- 9F5 10D5 13Bb4',
        '0C#5 4A4 7G4 8E4 11C#4 14E4','0F#4 3A4 4C5 7D5 8- 11A4 14F#4',
        '0Bb4 3D5 4F5 7A5 8- 11F5 12D5 15C5','0E5 3C5 4Bb4 7G4 8- 11E4 12G4 14Bb4',
        '0A4 3C5 4E5 7F5 8- 10C5 13A4 14F4','0F#4 3A4 4C5 7D5 8- 12A4 15F#4'
      ]
    }
  };

  // Level, attack, sustain and overtone weights. The pick transients are
  // separate voices so upper partials die away faster than the vibrating body.
  const patches = {
    arc:[.16,.009,.65,[1,.29,-.24,.16,.14,.08,.05]],
    prism:[.17,.018,.58,[1,.09,.2,0,.06,0,0,.03]],
    horn:[.19,.028,.68,[1,.68,.44,.23,.09,.07]],
    reed:[.175,.017,.58,[1,.08,.58,.06,.14,0,.09]],
    concertina:[.167,.014,.74,[1,.56,.18,.32,.08,-.16,.1,.04]],
    muteHorn:[.159,.009,.53,[1,.79,.26,-.17,.23,.34,.12,-.07,.04]],
    glass:[.18,.006,.33,[1,.46,.06,0,.08]],
    brass:[.20,.017,.56,[1,.92,.56,.34,.29,.18,.13,.11,.07]],
    pipe:[.15,.025,.8,[1,.12,.065,.02,.05]],
    spinet:[.17,.003,.32,[1,.61,.2,.13,.27,.16,.08,.08,.04,.03]],
    ice:[.25,.003,.48],
    steel:[.135,.002,.29],
    silk:[.153,.035,.7,[1,.37,.12,.15,.04]],
    regal:[.205,.025,.67,[1,.86,.32,.56,.24,.18,.15,.09,.06,.05]],
    probe:[.14,.002,.39,[1,-.22,.05,.29,.03,.01,.11]],
    haze:[.18,.064,.68,[1,.24,.46,.31,.06,.04,.02,.03]],
    clav:[.184,.004,.4,[1,.48,.23,-.24,-.25,.03,.08,.1,.03]],
    pan:[.17,.006,.42,[1,.45,.05,.1,.016]],
    organ:[.16,.009,.78,[1,.15,.7,.36,0,.19,.12,.045]],
    halo:[.14,.046,.6,[1,.19,.15,.06,.03]],
    choir:[.17,.092,.76,[1,.12,.36,.05,.14,.04,.03]],
    strings:[.16,.044,.81,[1,.51,.34,.26,.2,.17,.12,.11,.08]],
    harp:[.128,.003,.18,[1,.37,.15,.06]],
    keys:[.146,.007,.43,[1,.12,.09,.18]],
    spark:[.084,.003,.24,[1,.07,.35,.13,.05,.2]],
    zither:[.125,.002,.25,[1,.4,-.25,-.23,-.08,.12,.05,.04]],
    veil:[.241,.019,.71,[1,.31,.13,.24,-.07,.068,.035]],
    ghost:[.185,.031,.5,[1,.23,.03,.02,.15]],
    grind:[.28,.004,.63,[1,.74,.5,.4,.31,.22,.16,.12,.06]],
    round:[.266,.005,.66,[1,.35,.19]],
    pick:[.273,.004,.7,[1,.72,.34,.18,.09,.1,.05,.06,.03,.03]],
    rubber:[.287,.008,.58,[1,.55,.23,-.21,-.08]],
    sub:[.29,.006,.76,[1,.19,.065]],
    march:[.26,.009,.77,[1,.44,.41,.16,.19,.04]],
    bow:[.24,.023,.62,[1,.36,.25,.14,.16,.07]],
    acid:[.24,.004,.49,[1,.88,.67,.68,.34,.28,.12]],
    wire:[.275,.004,.61,[1,.63,-.09,.22,.13,.04,.13,.06]]
  };
  const waveforms = new Map();
  function timbre(name) {
    if (!waveforms.has(name)) {
      const imag=Float32Array.of(0,...patches[name][3]);
      waveforms.set(name,ctx.createPeriodicWave(new Float32Array(imag.length),imag));
    }
    return waveforms.get(name);
  }
  // Two virtual steel strings. The pick and pickup positions put notches
  // in the spectrum. Higher modes go slightly sharp and decay faster.
  // Render each register once and transpose it with playbackRate.
  function guitar(pitch){
    const key=pitch<61?53:67;
    if(!waveforms.has(key)){
      const rate=24000,buf=ctx.createBuffer(1,rate*2,rate),data=buf.getChannelData(0);
      const fundamental=hz(key);
      for(let k=1;k<=18;k++){
        const freq=fundamental*k*Math.sqrt(1+.000086*k*k);
        const phase=2*Math.PI*freq/rate;
        const decay=Math.exp(-(.99+.021*k*k)/rate);
        const a=2*Math.cos(phase)*decay,b=decay*decay;
        const weight=Math.sin(.46*k)*Math.sin(.38*k)/k*(1+1.25*Math.exp(-(((freq-2350)/960)**2)));
        let prev=0,value=weight*Math.sin(phase);
        for(let i=0;i<data.length;i++){
          data[i]+=value;
          const next=a*value-b*prev;
          prev=value;value=next;
        }
      }
      for(let i=0;i<data.length;i++)data[i]=Math.tanh(data[i]*2.4);
      waveforms.set(key,buf);
    }
    const src=ctx.createBufferSource();
    src.buffer=waveforms.get(key);
    src.playbackRate.value=hz(pitch)/hz(key);
    return src;
  }
  function voice(dest,t,name,pitch,duration,velocity=1) {
    const [volume,attack,hold]=patches[name];
    const f=hz(pitch),v=volume*velocity;
    const tap=['steel','ice','pick','zither','spinet','clav'].includes(name);
    const bell=['glass','prism','keys','pan','harp','probe'].includes(name);
    const life=Math.max(.063,duration)+(tap?.125:bell?.23:.038);
    const pluck=name==='ice'||name==='steel';
    const osc=pluck?guitar(pitch):ctx.createOscillator();
    if(!pluck)osc.setPeriodicWave(timbre(name));
    // A plucked string sharpens on attack, then settles. Brass scoops up.
    const scoop=['horn','regal','brass','muteHorn'].includes(name);
    if(pluck){
      osc.detune.setValueAtTime(11,t);
      osc.detune.exponentialRampToValueAtTime(.2,t+.058);
    }else if(tap||scoop||name==='silk'){
      osc.frequency.setValueAtTime(f*(tap?1.009:scoop?.958:.979),t);
      osc.frequency.exponentialRampToValueAtTime(f,t+(tap?.026:.055));
    }else osc.frequency.setValueAtTime(f,t);
    const env=gain(dest,0),a=Math.min(attack,life*.2);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(v,t+a);
    env.gain.exponentialRampToValueAtTime(v*(tap?.62:bell?.49:.82),t+life*hold);
    env.gain.exponentialRampToValueAtTime(v*.25,t+life*(hold+.65*(1-hold)));
    env.gain.linearRampToValueAtTime(0,t+life);
    osc.connect(env);osc.start(t);osc.stop(t+life);
    if(tap){
      note(dest,t,'triangle',f*3.012,.089,v*.32,f*2.999);
      hiss(dest,t,.045,v*.24,4200,1260);
    }
    if(bell)note(dest,t,'sine',f*(name==='pan'?2.024:name==='glass'?4.13:3.013),life*.67,v*.34);
    if(name==='pipe'||name==='silk')hiss(dest,t,.21,v*.26,1800,3360,.016);
    if(name==='grind'||name==='march'||name==='pick'||name==='acid'){
      note(dest,t,'sine',f,duration+.05,.109*velocity,f,.009,.64);
      if(name==='acid')note(dest,t,'triangle',f*7,.146,v*.48,f*.99);
    }
    if(name==='haze'||name==='strings'){
      note(dest,t+.012,velvet,f*1.005,life,v*.31,f*.996,.018,.62);
    }
  }

  const quality={
    '':[0,4,7,12],m:[0,3,7,12],m7:[0,3,7,10],m9:[0,3,7,14],
    M7:[0,4,7,11],dom7:[0,4,7,10],sus:[0,5,7,12]
  };
  function pitchOf(n){
    const [,key,alter,octave]=/^([A-G])([#b]?)(\d)/.exec(n);
    return (Number(octave)+1)*12+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[key]+(alter==='#'?1:alter==='b'?-1:0);
  }
  function pattern(line,meter){
    const events=[];
    for(const token of line.split(' ')){
      const [,step,symbol]=/^(\d+)(.+)$/.exec(token);
      events[Number(step)]={symbol};
    }
    let stop=meter;
    for(let i=meter-1;i>=0;i--)if(events[i]){
      events[i].length=stop-i;
      stop=i;
    }
    return events;
  }
  function arrange(id){
    const form=scores[id],meter=form.meter||16;
    const grid=line=>pattern(line,meter);
    return {...form,meter,changes:form.changes.split(' ').map(n=>({
      root:pitchOf(n),tones:quality[n.replace(/^[A-G][#b]?\d/,'')]
    })),lines:form.lines.map(grid),drums:grid(form.drums),
      low:form.low.split('|').map(grid),back:form.back.split('|').map(grid)};
  }

  function kit(song,step,bar,t){
    const {mix,left,right,form}=song;
    const {kit,drums,meter,hat}=form;
    const beat=drums[step]?.symbol;
    // A low, short thump and three staggered handclaps leave a clear
    // centre for the knife release and lock click.
    if(kit==='snap'){
      if(beat==='K'||beat==='k'){
        const v=beat==='K'?.48:.27;
        note(mix,t,'sine',136,.245,v,48,.003,.09);
        hiss(mix,t,.042,v*.39,2710,660);
      }
      if(beat==='S'){
        note(mix,t,'triangle',404,.084,.17,208,.002,.12);
        hiss(left,t,.052,.31,3310,1630);
        hiss(right,t+.011,.057,.265,2480,1270);
        hiss(mix,t+.019,.105,.226,3120,890);
      }
      if(step===2||step===10||bar%2&&step===14)
        hiss(right,t,.057,.084,8190,5800);
      if(bar%4===3&&step===14)
        for(let i=0;i<3;i++)hiss(i===1?right:left,t+song.beat*i*2/3,.059,.105,7520,5880);
      return;
    }
    const big=['cold','temple','street','stadium','ritual'].includes(kit);
    const tight=['house','machine','break','skip','forge'].includes(kit);
    const soft=['brush','court','wood','island'].includes(kit);
    const fill=(bar%4===3&&step>=meter-3);
    if(beat==='K'||beat==='k'||beat==='C'){
      const a=(beat==='k'?.69:1)*(soft?.76:1);
      const kick=ctx.createOscillator();
      const base=big?46:soft?63:54;
      kick.frequency.setValueAtTime(165,t);
      kick.frequency.exponentialRampToValueAtTime(base,t+.046);
      kick.frequency.exponentialRampToValueAtTime(base*.74,t+.29);
      kick.connect(envelope(mix,t,big?.42:.29,.5*a,.003,.21));
      kick.start(t);kick.stop(t+.43);
      hiss(mix,t,.053,a*.18,tight?5300:2260,530);
    }
    if(beat==='S'||beat==='s'||beat==='C'){
      const a=(beat==='s'?.4:1)*(soft?.72:kit==='cold'?1.33:1);
      const snare=kit==='cold'?song.room:mix;
      note(snare,t,'triangle',big?229:280,.185,.23*a,big?135:168,.002,.21);
      hiss(snare,t,big?.35:.19,.41*a,soft?4500:3800,big?1050:1560,.002,.53);
      hiss(snare,t+.013,.105,.22*a,1900,1170);
      if(kit==='street'||kit==='house')hiss(right,t+.024,.126,.25*a,3100,1220);
      if(kit==='field'||kit==='parade')hiss(left,t+.037,.093,.2*a,3500,2200);
    }
    if(step%hat===0||(bar>7&&step===meter-1)){
      const open=step===meter-2||kit==='house'&&step%4===2;
      hiss(step%4?right:left,t,open?.24:.079,(soft?.077:.091)*(step%4?1.31:.81),8400,open?5400:6600,.002,.5);
    }
    if(beat==='T'||beat==='t'||fill){
      const f=fill?132+(meter-1-step)*33:beat==='T'?172:256;
      const drum=(step&1)?left:right;
      note(drum,t,velvet,f,soft?.165:.296,soft?.14:.235,f*.59,.002,.19);
      hiss(drum,t,.084,.13,1880,420);
    }
    if(step===0&&bar%8===0){
      hiss(right,t,.86,soft?.09:.16,9200,4200,.005,.57);
      hiss(left,t+.029,.51,.096,3500,7800);
    }
  }
  function scoreFighter(song,idx,t){
    const {form,beat,mix,left,right,lead,room}=song;
    const {lines,changes,voices,meter,swing=0}=form;
    const step=idx%meter,bar=Math.floor(idx/meter)%32,i=bar%16;
    const {root,tones}=changes[i],next=changes[(i+1)%16].root;
    const boss=song.tune==='x',masked=song.tune==='zenith';
    const time=t+beat*(step%2?swing:0);
    kit(song,step,bar,time);
    const bass=form.low[bar%form.low.length][step];
    if(bass&&bass.symbol!=='-'){
      const pitch={R:root,O:root+12,V:root+7,T:root+tones[1],N:next+(root<next?-1:1)}[bass.symbol];
      voice(mix,time,voices[1],pitch,bass.length*beat*.84,step%4?.84:1);
    }
    const bed=form.back[bar%form.back.length][step];
    const chord=root+(root<36?24:12);
    if(bed&&bed.symbol!=='-'&&(!masked||bar>=4)){
      const strum=bed.symbol==='+';
      const positions=strum?[0,1,2,3]:['XYZW'.indexOf(bed.symbol)];
      const gain=strum?.37:.72;
      positions.forEach((p,k)=>{
        const bright=form.kit==='skip'||form.kit==='wood'||form.kit==='machine';
        const octave=bright&&chord<51?12:0;
        const dest=boss?room:((p+bar)%2?right:left);
        voice(dest,time+.008*k,voices[2],chord+tones[p]+octave,beat*bed.length*(strum?.86:1.28),gain);
      });
    }
    // A held harmonic layer arrives later. In the boss piece two picked
    // power chords join the arpeggio for the last eight bars.
    if(!step&&!masked&&(bar>=8&&bar<16||bar>=20)){
      for(const p of [1,2,3])voice(p===2?left:right,time,'halo',
        chord+tones[p]+(p===2?0:12),beat*(meter-1),boss?.33:.232);
    }
    if(boss&&bar>=24&&(step===0||step===8)){
      for(const n of [12,19])voice(left,time,'grind',root+n,beat*6.9,.22);
    }
    const line=boss&&bar>=24?lines[bar-12]:lines[i<8?i:i<12?i-8:i-4];
    const n=line[step];
    if(!n||n.symbol==='-')return;
    const pitch=pitchOf(n.symbol),length=beat*n.length;
    voice(lead,time,voices[0],pitch,length*.92,step%4?.89:1);
    if(masked){
      if(bar%8>=4&&n.length>=3){
        // Stay in the D Mixolydian scale for the upper voice.
        const third=[0,2,7].includes(pitch%12)?4:3;
        voice(right,time+.023,'choir',pitch+third,length*.89,.68);
        if(bar>=16)voice(left,time+.011,'halo',pitch-12,length*.96,.76);
      }
      return;
    }
    if(bar>=16&&(bar<20||bar>=24)&&n.length>=3){
      voice(left,time+.019,boss?'steel':'halo',pitch-12,length*.93,.49);
    }
  }

  // D minor. Each voicing has a bass note followed by four upper voices.
  const chords = {
    d: [38, 53, 57, 60, 64], b: [34, 53, 57, 62, 65],
    f: [41, 53, 57, 60, 67], c: [36, 52, 55, 62, 64],
    g: [31, 53, 58, 62, 67], a: [33, 52, 55, 61, 64]
  };
  // [sixteenth, MIDI pitch, length] phrases.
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

  function scoreMenu(song, idx, t) {
    const {beat, mix, lead, left, right} = song;
    const s = idx % 16, bar = Math.floor(idx / 16) % 16;
    const chord = chords['dbfcdbgadbfcdbga'[bar]];
    const bass = chord[0], fill = bar % 8 === 7;
    // Kick, snare, metallic ticks and an end-of-phrase drum fill.
    if ([0,7,10].includes(s) || (bar % 2 && s === 14)) {
      note(mix, t, 'sine', 148, 0.25, 0.54, 34);
      hiss(mix, t, 0.042, 0.14, 2350, 640);
    }
    if (s % 8 === 4 || (fill && s >= 13)) {
      const a = s % 8 === 4 ? 1 : 0.54;
      note(mix, t, 'triangle', 232, 0.16, 0.26 * a, 118);
      hiss(mix, t, 0.24, 0.34 * a, 3300, 1420);
      hiss(mix, t + 0.015, 0.13, 0.17 * a, 1600, 920);
    }
    if (!(s % 2)) {
      hiss(right, t, s % 8 === 6 ? 0.19 : 0.08, s % 4 ? 0.118 : 0.07, 6800, 3700, 0.003, 1.4);
    }
    // Octave bass line, wide held chords, and counterpoint on the offbeats.
    if ([0,3,6,8,11,14].includes(s)) {
      const root = hz(bass + ([6,11].includes(s) ? 12 : 0));
      note(mix, t, pulse, root, beat * 2.6, 0.29, root, 0.005, 0.49);
    }
    if (s === 0) {
      chord.slice(1).forEach((midi, i) => {
        const pitch = hz(midi) * (i % 2 ? 1.003 : 0.997);
        note(i % 2 ? left : right, t, velvet, pitch, beat * 17, 0.066, pitch, 0.12, 0.73);
      });
    }
    if (s % 2 === 0) {
      const f = hz(chord[[1,2,3,2,4,3,2,3][s >> 1]] + 12);
      note(s & 2 ? right : left, t, 'triangle', f, beat * 3, 0.079);
    }
    if (bar < 3 || bar === 7) return;
    for (const [step, midi, len] of menu[bar % 8]) {
      if (s !== step) continue;
      const f = hz(midi), duration = beat * (len + 0.18);
      note(lead, t, velvet, f, duration, 0.121, f, 0.012, 0.65);
      if (bar >= 8) note(left, t, 'triangle', f * 0.501, duration, 0.072, f / 2, 0.012, 0.72);
    }
  }

  // A pair of slowly moving taps broadens picked guitar without detuning
  // the centered bass. Different rates avoid a repeating flanger sweep.
  function chorus(source,dest,rate,time,depth){
    const delay=ctx.createDelay(.1),mod=ctx.createOscillator();
    delay.delayTime.value=time;
    mod.frequency.value=rate;
    mod.connect(gain(delay.delayTime,depth));
    source.connect(delay);
    delay.connect(gain(dest,.41));
    mod.start();
    return mod;
  }
  function startTrack(id,now){
    const form=scores[id]?arrange(id):null;
    const beat=15/(form?music[id].bpm:102);
    const fade=gain(bus,0),mix=ctx.createBiquadFilter();
    mix.type='lowpass';
    mix.Q.value=-1;
    mix.connect(fade);
    const left=pan(mix,-.51),right=pan(mix,.51);
    const room=gain(mix,.86),lead=gain(id==='x'?room:mix,1);
    const echo=ctx.createDelay(1);
    echo.delayTime.value=beat*3;
    lead.connect(echo);
    echo.connect(gain(right,id==='x'?.33:.22));
    const mods=[];
    if(id==='x'){
      mods.push(chorus(room,left,.62,.019,.0032),chorus(room,right,.39,.027,.0039));
      const reflection=ctx.createDelay(1);
      reflection.delayTime.value=beat*2;
      echo.connect(reflection);
      reflection.connect(gain(left,.15));
    }
    return {tune:id,form,beat,mix,left,right,lead,room,fade,mods,step:0,next:now+.02};
  }
  function schedule() {
    if (!track || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (track.next < now) track.next = now + 0.01;
    while (track.next < now + 0.18) {
      const score=track.form?scoreFighter:scoreMenu;
      score(track,track.step++,track.next);
      track.next += track.beat;
    }
  }

  function sync() {
    if (!ctx) return;
    const now = ctx.currentTime, on = enabled && sceneName !== 'off';
    if (track && (!on || tune !== track.tune)) {
      const old = track.fade;
      old.gain.setTargetAtTime(0, now, 0.038);
      for(const mod of track.mods)mod.stop(now+.28);
      setTimeout(() => old.disconnect(), 300);
      clearInterval(timer);
      track = null;
    }
    if (!on) return;
    if (!track) {
      track=startTrack(tune,now);
      timer = setInterval(schedule, 48);
      schedule();
    }
    const paused = sceneName === 'pause';
    const volume=sceneName==='preview'?.48:track.form?.34:.30;
    track.fade.gain.setTargetAtTime(paused ? .09 : volume,now,.078);
    track.mix.frequency.setTargetAtTime(paused?720:track.form?9500:6300,now,.076);
  }

  // The two laughs are one locally synthesised performance (Piper, LJ Speech).
  // Decode before the cue, never start a late clip after a reset or mute.
  const samples={
    zhouLaugh:{url:'zhou-haha.wav'},
    xKneel:{url:'x-breath.wav'},
    riverWarning:{url:'river-pass.wav'}
  };
  async function preload(sample){
    if(sample.buffer||sample.loading||!ctx?.decodeAudioData||typeof fetch!=='function')return;
    sample.loading=true;
    try{
      const res=await fetch(sample.url);
      if(res.ok)sample.buffer=await ctx.decodeAudioData(await res.arrayBuffer());
    }catch{/* An unavailable sound must not delay the simulation. */}
    finally{sample.loading=false}
  }
  const playing=new Map();
  function stopSamples(){
    for(const src of playing.values())src.stop();
    playing.clear();
  }
  function playSample(name,side,dest,t){
    const sample=samples[name];
    if(!sample.buffer){preload(sample);return}
    const key=name+':'+(side??0);
    playing.get(key)?.stop();
    const src=ctx.createBufferSource();
    src.buffer=sample.buffer;
    src.connect(dest);
    playing.set(key,src);
    src.onended=()=>{if(playing.get(key)===src)playing.delete(key)};
    src.start(t);
  }
  function unlock() {
    if (!enabled) return;
    try {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        ctx = new Audio();
        waveforms.clear();
        bus = buildMixer();
        Object.values(samples).forEach(preload);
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
    if(!enabled)stopSamples();
    if (wasMuted && enabled) unlock();
    if (!ctx) return;
    output.gain.setTargetAtTime(enabled ? 0.88 : 0, ctx.currentTime, 0.008);
    sync();
  }

  let battleTheme='pan';
  function scene(name,first,second) {
    if(name!=='battle')stopSamples();
    if(name==='battle'&&first)battleTheme=theme(first,second);
    const next=name==='battle'?battleTheme:name==='preview'?theme(first):name==='menu'?'menu':tune;
    if (name===sceneName&&next===tune)return;
    sceneName=name;
    tune=next;
    sync();
  }

  // One small pitch pattern per fighter. Text has no speech or recorded samples.
  const motifs = [
    [55,62,55,58,50], [74,69,72,77,81], [62,65,69,62,74], [77,74,77,72,69],
    [81,77,81,84,79], [60,62,67,69,74], [50,55,57,53,50], [72,76,79,84,88], [57,69,58,70,50],
    [81,84,77,76,69,72],
    [53,60,65,64,60,57], [76,77,71,74,69], [59,66,67,62,59,54],
    [60,58,53,60,55], [79,83,86,81,76,78], [43,50,55,53,50,43],
    [64,71,74,76,74,71], [64,69,71,72,71,69,64], [67,70,74,77,74,70]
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
      velvet,'square',pulse,'triangle','sine',velvet,pulse,'triangle',velvet][h.i]||pulse;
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
  // Short nasal exertion. One glottal pulse train feeds the low hum and
  // two quieter resonances. All three close on the same falling pitch.
  function grunt(dest,t) {
    const osc=ctx.createOscillator();
    osc.type='sawtooth';
    const pitch=osc.frequency;
    pitch.setValueAtTime(111,t);
    for(const [dt,hz] of [[.039,148],[.073,139],[.149,94],[.224,86],[.282,76]])
      pitch.exponentialRampToValueAtTime(hz,t+dt);
    for(const [from,to,q,level] of [[308,235,2.3,.97],[816,1070,4,.41],[1810,2120,5,.27]]){
      const formant=ctx.createBiquadFilter();
      formant.type='bandpass';formant.Q.value=q;
      formant.frequency.setValueAtTime(from,t);
      formant.frequency.exponentialRampToValueAtTime(to,t+.18);
      osc.connect(formant);
      formant.connect(envelope(dest,t,.277,level,.037,.57));
    }
    osc.start(t);osc.stop(t+.281);
    hiss(dest,t,.113,.28,840,1290,.026,.63);
    hiss(dest,t+.084,.232,.163,1660,645,.049,.61);
  }
  // A held thruster or a noisy distance threshold must not stack voices.
  const cueGap = {move:.052,flightLaunch:.35,flightThrust:.24,beacon:.42,dock:1.2,steveBeat:0};
  function play(event, fighter) {
    if (!ctx || !enabled || ctx.state === 'closed') return;
    const t = ctx.currentTime;
    // A spread fires five projectiles at once. Play one report per gun,
    // while letting both players fire independently on the same tick.
    const key=event+':'+(fighter?.side??'');
    if (t - last[key] < (cueGap[event] ?? .025)) return;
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
      case 'arenaSlam':
        // A short sub drop, deck rattle and a late metallic reflection.
        tone('sine',149,38,.26,.26);
        rush(2100,230,.115,.105);
        tone('triangle',322,117,.125,.108,.028);
        rush(1400,410,.088,.058,.005,.082);
        break;
      case 'arenaBreak':
        rush(5200,620,.17,.14);
        tone('triangle',180,43,.22,.215);
        for(const [i,f] of [1174,1568,2093].entries()){
          tone('sine',f,f*.92,.17-i*.025,.072,.012+i*.026);
        }
        break;
      case 'intelOpen':
        rush(4200,900,.135,.064);
        tone('triangle',410,820,.072,.14,.025);
        tone('triangle',820,820,.073,.13,.115);
        tone('sine',164,123,.22,.10,.095);
        break;
      case 'intelLock':
        tone('sine',880,880,.065,.125);
        tone('triangle',1320,1320,.13,.095,.066);
        rush(1350,3400,.055,.033,.003,.085);
        break;
      case 'chapelBell':
        for(const [ratio,volume] of [[1,.108],[2.006,.048],[2.73,.037],[4.17,.022]])
          note(dest,t,'sine',247*ratio,.85,volume,245*ratio,.008,.49);
        break;
      case 'move': tone('triangle', 550, 760, 0.065, 0.18); break;
      case 'select': riff([74,81], 0.053, 0.145, 0.20); break;
      case 'back': riff([69,62], 0.055, 0.12, 0.17); break;
      case 'start': riff([62,69,74,77,81], 0.069, 0.28, 0.18); break;
      case 'flightLaunch':
        // Two turbine harmonics spin up together above a soft ignition puff.
        rush(340,870,.32,.23,.045);
        note(dest,t,velvet,48,.45,.17,116,.083,.66);
        note(dest,t+.024,'triangle',96,.403,.067,234,.106,.57);
        rush(670,260,.216,.17,.048,.225);
        break;
      case 'flightThrust':
        note(dest,t,velvet,84,.35,.108,127,.052,.59);
        rush(315,1040,.35,.17,.095);
        for(const delay of [0,.071,.149])rush(1160*random(),440,.149,.088,.02,delay);
        break;
      case 'beacon':
        note(dest,t,'sine',587,.143,.133,587,.009,.32);
        note(dest,t+.182,velvet,880,.192,.112,880,.009,.27);
        break;
      case 'dock':
        // Answer the beacon, pass through the gate, then close both latches.
        riff([69,74,78],.064,.193,.091);
        note(dest,t+.14,'sine',125,.85,.103,553,.28,.54);
        rush(240,2400,.79,.229,.36,.148);
        rush(1670,170,.46,.25,.127,.606);
        tone(velvet,143,45,.238,.247,1.017);
        for(const delay of [1.017,1.085]){
          rush(3180,810,.076,.23,.002,delay);
          tone('sine',913,856,.134,.077,delay);
        }
        break;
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
      case 'plunge':
        rush(4840,195,.239,.42,.031);
        tone('triangle',630,109,.158,.192);
        tone('sine',1772,1296,.171,.092,.014);
        break;
      case 'plungeLand':
      case 'laserLand':
        rush(3160,185,.228,.527);
        tone(pulse,257,66,.133,.207);
        note(dest,t+.011,'sine',126,.34,.371,42,.004,.18);
        if(event==='laserLand'){
          tone(velvet,191,814,.157,.13,.024);
          rush(6410,1120,.135,.351,.009,.045);
        }else for(const dt of [.034,.081,.154])
          rush(2310*random(),420,.071,.23,.005,dt);
        break;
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
      case 'tesla':
        rush(850,5440,.121,.3,.024);
        tone('triangle',187,937,.118,.146);
        for(const dt of [0,.017,.044])tone(pulse,1100*random(),335,.046,.103,dt);
        break;
      case 'teslaHit':
        tone(velvet,321,63,.148,.285);
        tone('sine',161,49,.196,.252);
        for(const dt of [0,.013,.04,.093]){
          rush(7400,1350,.051,.34,.001,dt);
          tone('square',1490*random(),344,.049,.062,dt);
        }
        break;
      case 'railBow': {
        // One bowstring snap. Each live lane adds a separate harmonic.
        const n=fighter?.tier||1;
        rush(7740,506,.182,.395);
        tone(pulse,640,92,.139,.208);
        for(let i=0;i<n;i++){
          const pitch=hz([86,93,98][i]);
          note(dest,t+i*.015,'sine',pitch,.23,.137,pitch*.58,.002,.14);
        }
        if(n===3)tone('sine',219,63,.217,.236);
        break;
      }
      case 'railHit':
        rush(5310,410,.106,.43);
        tone(velvet,264,86,.128,.29);
        tone('triangle',1610,687,.172,.106);
        break;
      case 'elementArrow':
        rush(7520,450,.247,.371,.007);
        tone('triangle',849,91,.171,.196);
        riff([81,88,96],.034,.177,.106);
        break;
      case 'elementHit':
        rush(4650,217,.19,.486);
        tone(pulse,356,82,.169,.245);
        tone('sine',148,46,.314,.366,.01);
        for(const dt of [.031,.071])tone('sine',1423,1090,.25,.109,dt);
        break;
      case 'drawString':
        rush(525,2160,.21,.12,.04);
        tone('triangle',144,432,.28,.105);
        tone('sine',294,871,.25,.052,.018);
        break;
      case 'bowStrike':
        rush(1350,3860,.09,.26,.013);
        tone('triangle',483,116,.095,.17);
        tone('sine',737,678,.16,.08,.015);
        break;
      case 'coralSlash':
        rush(1200,6360,.115,.31,.027);
        tone('triangle',650,1450,.072,.09);
        tone('sine',1760,1250,.135,.075,.027);
        break;
      case 'headbutt':
        rush(1850,180,.11,.43);
        tone(pulse,245,62,.082,.23);
        tone('sine',105,40,.24,.37,.016);
        break;
      // Play once on application. Subsequent damage ticks stay quiet so
      // the player can hear attack startups over a long stack of poison.
      case 'burn':
        rush(780,2680,.29,.42,.028);
        tone(velvet,157,59,.32,.19);
        for(const dt of [0,.04,.11,.17])rush(6700,2860,.045,.22,.002,dt);
        break;
      case 'frozen':
        rush(6480,1820,.19,.19);
        for(const [i,freq] of [1396,2217,2793].entries()){
          tone('sine',freq*1.04,freq,.32,.127,.042*i);
          tone('triangle',freq/2,freq/2,.16,.075,.042*i);
        }
        break;
      case 'poison':{
        const pitch=330+Math.min(9,fighter?.poisonStacks||1)*40;
        for(const [i,ratio] of [1,.79,1.25].entries())
          tone('sine',pitch*ratio,pitch*ratio*2.4,.093,.17,.064*i);
        rush(1030,380,.18,.21,.026);
        break;
      }
      case 'reloadCancel':
        rush(7200,1640,.043,.37);
        tone('triangle',1046,148,.078,.205);
        tone('sine',1850,1710,.109,.119,.049);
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
      case 'reflect':{
        const q=Math.min(6,fighter?.returns||1)-1;
        tone(velvet,493,139,.086,.14);
        tone(velvet,139,1480+180*q,.206,.17,.085);
        rush(1150,5730,.215,.29,.027,.073);
        if(q)tone('sine',hz(81+q*2),hz(88+q*2),.24,.12,.044);
        break;
      }
      case 'groundSmash':case 'fishQuake':{
        const wet=event==='fishQuake',q=wet?1:fighter?.charge||0;
        // The initial crack is followed by much smaller fragments landing.
        tone('sine',130,31,.47+.17*q,.35+.2*q);
        tone(velvet,95,39,.35,.28);
        rush(wet?5600:3600,150,.36+.15*q,.48,.011);
        rush(910,170,.4+.23*q,.29,.04,.035);
        if(!wet){
          tone(pulse,213,48,.292,.217,.017);
          for(const freq of [286,738,1272])
            note(dest,t+.022,'sine',freq,.59,.13,freq*.984,.002,.12);
        }
        for(let j=0;j<4+4*q;j++){
          const d=.13+j*.064;
          rush(3200+j*490,600,.06,.18,.002,d);
          tone('triangle',450+83*j,90+j*15,.063,.067,d);
        }
        if(wet)rush(1200,5600,.43,.31,.12,.11);
        else tone('sine',775,681,.29,.15);
        break;
      }
      case 'wallCrash':{
        const stage=fighter?.stage||0;
        tone(velvet,172,45,.32,.29);rush(2400,190,.34,.48);
        const pitch=[320,1260,537,181,720,456,268][stage]||330;
        for(let j=0;j<4;j++){
          const start=.03+j*.049,f=pitch*(1+j*.48);
          tone('triangle',f*1.17,f,.2,.087,start);
          rush(5900,790,.082,.15,.003,start);
        }
        break;
      }
      case 'seize':
        rush(1790,460,.076,.37);
        tone(pulse,128,47,.133,.27);
        tone('sine',1880,1390,.22,.102);
        break;
      case 'scrape':{
        const pitch=165+(fighter?.leg||0)*27;
        tone(velvet,pitch,54,.145,.25);
        rush(5200,760,.184,.35,.008);
        for(let j=0;j<3;j++)rush(840+j*600,230,.06,.22,.005,.04*j);
        break;
      }
      case 'toss':
        tone('triangle',118,932,.28,.22);
        rush(485,5100,.24,.41,.033);
        break;
      case 'fish':
        // The two harmonics bend together, then the swing passes the ear.
        tone('sine',237,685,.244,.21);
        tone('sine',474,1370,.26,.096);
        tone('sine',685,152,.21,.19,.21);
        rush(4700,160,.28,.43,.083,.19);
        break;
      case 'skillLink':{
        // A quick resolving figure per fighter, quiet under the hit sound.
        const motif={
          pan:[74,81,86],zoe:[79,74,82],river:[62,69,77],sample:[76,84,88],
          jessie:[81,88,93],lee:[62,65,69],nikolaos:[65,72,77],scarlett7:[89,81,86],
          x:[74,73,81],yang:[86,89,81],leo:[69,73,76],tony:[77,84,89],
          seer:[81,77,73],leoni:[69,76,74],lily:[79,84,91],james:[50,57,62],
          fei:[71,74,76],zenith:[76,81,84],steve:[70,74,77]
        }[fighter?.id];
        if(motif)riff(motif,.046,.13,.087);
        break;
      }
      case 'steelDraw':
        rush(760,2450,.13,.25,.035);
        tone('triangle',361,298,.23,.12);
        tone('sine',723,689,.29,.076,.019);
        break;
      case 'thrust':
      case 'cleave': {
        const chop=event==='cleave',length=chop?.339:.21;
        rush(chop?3840:4870,310,length,.58,.026);
        rush(967,142,length+.016,.59,.041,.01);
        note(dest,t,velvet,chop?184:245,length,.263,48,.012,.27);
        note(dest,t+.018,'sine',119,length*1.24,.316,37,.014,.22);
        tone('triangle',chop?786:1320,chop?465:828,length,.107,.023);
        break;
      }
      case 'steelHit':
      case 'steelGuard': {
        const blocked=event==='steelGuard';
        rush(4650,327,.161,.527,.001);
        tone(pulse,348,71,.138,.245);
        if(!blocked)note(dest,t+.006,'sine',135,.325,.416,43,.003,.21);
        for(const freq of [312,796,1704]){
          const f=blocked?freq*1.61:freq;
          note(dest,t+.01,'sine',f,.413,.129,f*.988,.002,.106);
        }
        break;
      }
      case 'laserCut':
      case 'laserPlunge': {
        // Opposing pitch bends trace the Doppler sweep of the light blade.
        const long=event==='laserPlunge',d=long?.257:.172;
        const hz=(fighter?.id==='pan'?121:161)*random();
        for(const ratio of [1,2.017]){
          const osc=ctx.createOscillator(),f=hz*ratio;
          osc.setPeriodicWave(ratio===1?pulse:velvet);
          osc.frequency.setValueAtTime(f*1.17,t);
          osc.frequency.exponentialRampToValueAtTime(f*(long?4.1:3.05),t+d*.31);
          osc.frequency.exponentialRampToValueAtTime(f*.64,t+d*.84);
          osc.connect(envelope(dest,t,d,ratio===1?.295:.14,.022,.53));
          osc.start(t);osc.stop(t+d);
        }
        rush(4860,530,d,.253,.011);
        break;
      }
      case 'laserHit':
        tone(velvet,471,83,.122,.245);
        tone('sine',161,48,.163,.257);
        rush(6130,760,.148,.412,.001);
        tone('triangle',1643,473,.138,.12,.016);
        break;
      case 'xGrunt':grunt(dest,t);break;
      case 'tunnel':
        for(const s of [-1,1]){
          const at=t+(s<0?0:.059),out=pan(dest,s*.69);
          hiss(out,at,.253,.34,s<0?360:4910,s<0?4910:360,.038);
          note(out,at,velvet,s<0?164:1240,.198,.151,s<0?1240:164);
        }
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
      case 'rapierPierce':{
        // Each arriving sword sounds a step of the same short figure.
        const f=hz([69,76,74,81,77,84,81,88,86,93][fighter?.index]||81);
        rush(6700,1460,.073,.38);
        tone('sine',f*2.05,f*2,.16,.091);
        tone('triangle',f*1.02,f,.23,.12,.006);
        tone('sine',180,75,.11,.21);
        break;
      }
      case 'rapierLaunch':
        rush(880,6500,.2,.41,.045);
        tone('triangle',622,1244,.17,.077);
        break;
      case 'rapierBlock':
        rush(8600,2900,.065,.45);
        tone('triangle',1920,1730,.31,.14);
        tone('sine',1280,1273,.48,.15);
        tone('sine',260,89,.16,.2);
        break;
      case 'rapierReady':
        riff([93,88,81],.06,.32,.082);
        tone('sine',440,880,.28,.078);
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
        tone('sine',1047,1047,.065,.14,.012);
        tone('sine',1568,1568,.072,.125,.098);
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
        riff(({zoe:[67,62,55],scarlett7:[74,78,81],tony:[76,88,76,88],seer:[58,59,46],steve:[77,74,70,67]})[fighter?.id]||[74,78,81],.046,.17,.12);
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
      case 'hookSwing':
      case 'hookHeavy': {
        const hard=event==='hookHeavy';
        rush(hard?3900:2800,370,hard?.235:.125,hard?.38:.29,.025);
        tone('triangle',hard?286:490,86,.123,.176);
        for(const f of hard?[685,1438]:[984,2080])
          tone('sine',f*1.1,f,.138,.082);
        break;
      }
      case 'castHook':
        rush(510,5310,.16,.31,.022);
        tone(velvet,115,395,.124,.145);
        for(let i=0;i<4;i++)tone('triangle',1640-i*131,891,.054,.094,i*.032);
        break;
      case 'hookLatch':
        // Only a clean catch engages the reel.
        tone('sine',1120,972,.22,.125);
        rush(6700,940,.085,.31);
        tone(pulse,137,670,.195,.125,.022);
        for(let i=0;i<5;i++)rush(4420,970,.038,.17,.002,.038*i+.023);
        break;
      case 'hookSpin':
        // A receding and a returning pass across the stereo field.
        for(const side of [-1,1]){
          const out=pan(dest,side*.55),at=t+(side<0?0:.176);
          hiss(out,at,.224,.35,3090,530,.054);
          note(out,at,'sine',1174,.203,.081,622,.027);
        }
        break;
      case 'broadside': {
        // One barrel, one pressure wave. The bolt snaps shut just before
        // the next half-turn, with extra low end on the three callouts.
        const accent=(fighter?.index??0)%3===0;
        rush(6480,770,.074,.61,.001);
        rush(1810,138,.176,.46,.008);
        tone(pulse,334,57,.113,.25);
        tone('sine',accent?174:145,43,.199,accent?.51:.37);
        rush(3930,890,.047,.23,.002,.057);
        tone('triangle',707,243,.049,.115,.061);
        tone('sine',2380,1870,.068,.048,.254);
        break;
      }
      case 'xKneel':case 'riverWarning':case 'zhouLaugh':
        playSample(event,fighter?.side,dest,t);
        break;
      case 'zhouRun':
      case 'zhouDrop':
        preload(samples.zhouLaugh);
        riff([76,83],.068,.158,.155);
        note(dest,t,pulse,51,.322,.203,194,.19,.76);
        rush(330,2750,.319,.32,.231);
        if(event==='zhouDrop'){
          rush(4700,310,.31,.32,.108);
          tone('triangle',1550,234,.303,.115);
        }else for(const dt of [.035,.117,.191,.257]){
          rush(1280,420,.077,.23,.002,dt);
          tone(velvet,180,69,.084,.197,dt);
        }
        break;
      case 'zhouHit':
        // A compact crack over a longer descending drum. Delayed side
        // reflections leave the centre clear for the actual hit and stun.
        rush(6170,487,.097,.56);
        tone(velvet,312,68,.124,.265);
        note(dest,t+.021,'sine',141,.448,.476,38,.006,.21);
        tone('triangle',447,1736,.16,.096,.025);
        for(const side of [-1,1]){
          const out=pan(dest,side*.68),at=t+(side<0?.071:.132);
          hiss(out,at,.37,.209,1650,145,.015);
          note(out,at,velvet,98,.34,.131,42);
        }
        break;
      case 'snap':
        rush(1000,5910,.102,.31,.021);
        tone('triangle',642,151,.085,.185);
        tone('sine',1618,1248,.127,.104);
        rush(4280,730,.095,.205,.011,.072);
        break;
      case 'shakeIce':
        for(const dt of [0,.043,.09]){
          rush(6150,1230,.077,.22,.007,dt);
          tone('sine',1970*random(),1660,.073,.087,dt);
        }
        break;
      case 'splash':
        // One splash per spread, followed by small liquid pops.
        rush(4700,570,.263,.52,.017);
        tone(velvet,226,63,.176,.234);
        for(const [i,pitch] of [326,479,397,615].entries())
          tone('sine',pitch,pitch*2.1,.066,.102,.029+i*.037);
        break;
      case 'steveCall':
      case 'steveBeat': {
        // Follow Steve's clock at 0, 4 and 8. A sweep can freeze the
        // field right as U! appears, before C! and L! are visible.
        const i=event==='steveCall'?0:fighter?.index===2?2:1;
        const key=[74,81,86][i];
        const out=pan(dest,(i-1)*.42),lastBeat=i===2;
        voice(out,t,'glass',key,lastBeat?.235:.09,.84);
        hiss(out,t,.068,.38,4310+i*640,710,.001);
        note(out,t+.002,pulse,hz(key-12),.085,.152,hz(key-19),.001,.23);
        note(dest,t+.006,'sine',188+i*23,lastBeat?.235:.109,
          [.19,.29,.365][i],lastBeat?53:77,.003,.21);
        if(lastBeat)rush(680,4630,.147,.32,.043);
        break;
      }
      case 'bottle':
        rush(4200,470,.178,.35,.011);
        tone('sine',973,442,.142,.107);
        break;
      case 'bottleBreak':
      case 'bottleGuard':
      case 'bottleDrop': {
        const hit=event==='bottleBreak',guard=event==='bottleGuard';
        const mix=hit?dest:gain(dest,guard?.62:.47);
        // The initial fracture is very bright. Reserve the bass for a
        // direct hit and let a blocked bottle ring against the guard.
        hiss(mix,t,.092,.65,8640,2130,.001);
        hiss(mix,t+.011,.075,.4,3210,7650,.001);
        note(mix,t+.002,velvet,353,.137,.244,64,.001);
        if(hit)note(mix,t+.008,'sine',147,.378,.463,42,.004,.17);
        if(guard)note(mix,t+.005,'triangle',906,.196,.28,641);
        // Irregular glass fragments fall away to either side. Give each
        // shard a short click and a longer, nearly fixed resonance.
        const sides=[pan(mix,-.63),pan(mix,.63)];
        const rings=[2430,4180,1770,5610,3290,4580,2220,3710];
        const times=[0,.007,.025,.046,.089,.148,.217,.309];
        for(let i=0;i<(hit?8:5);i++){
          const out=sides[i%2],at=t+times[i],pitch=rings[i]*random();
          hiss(out,at,.035,.195,6940,3570,.001);
          note(out,at,'sine',pitch,.169+i*.014,.142-i*.012,pitch*.985,.001);
        }
        // A broader midrange splash follows the crack. Separate ripples
        // and rising bubbles stay audible between the last glass taps.
        hiss(mix,t+.017,.33,.46,2070,320,.033,.52);
        for(const [i,pitch] of [298,471,362,622,425].entries()){
          const out=sides[i%2],at=t+.061+i*.035+i*i*.005;
          hiss(out,at,.119,.27,890,3910,.012,.62);
          note(out,at,'sine',pitch,.058,.106,pitch*2.31,.005,.16);
        }
        break;
      }
      case 'shaker':
      case 'shakerRecall':{
        const back=event==='shakerRecall';
        rush(back?4360:476,back?480:5210,.18,.336,.026);
        tone('triangle',back?965:240,back?192:940,.137,.171);
        for(const dt of [0,.048])tone('sine',1350,1148,.115,.104,dt);
        break;
      }
      case 'glassToss':
      case 'shakerToss':
      case 'barReady': {
        const pour=event==='shakerToss';
        const chord=pour?[79,82,86,89,86,82]:event==='glassToss'?[79,86,89]:[81,84,88,89];
        for(const [i,key] of chord.entries()){
          const at=t+i*(pour?.149:.038),out=pan(dest,i%2?.34:-.34);
          voice(out,at,'glass',key,.196,.76);
          if(pour){
            hiss(out,at,.133,.21,870,3910,.028);
            note(out,at,'sine',hz(key-24),.093,.098,hz(key-12));
          }
        }
        if(event==='barReady')tone(velvet,351,88,.321,.226);
        break;
      }
      case 'barLock':
        rush(3420,326,.117,.306);
        tone(pulse,264,61,.223,.191);
        tone('sine',1480,1190,.202,.134,.018);
        tone('sine',1520,1201,.221,.087,.026);
        break;
      case 'poleThrust':
        rush(425,6200,.144,.41,.024);
        tone(velvet,189,587,.097,.17);
        tone('triangle',659,208,.103,.156,.061);
        break;
      case 'knifeDraw':
        // Pull a bright metallic harmonic up to the release at tick 13.
        rush(810,5100,.206,.231,.157);
        note(dest,t,'sine',697,.21,.092,2190,.089,.7);
        break;
      case 'laserKnife':
        rush(7140,910,.192,.404,.002);
        tone(velvet,1770,238,.169,.21);
        tone('triangle',328,107,.079,.195);
        for(const [i,key] of [86,93,98].entries())
          note(dest,t+i*.049,'sine',hz(key),.168,.102,hz(key)*.95);
        break;
      case 'knifeHit':
      case 'knifeGuard': {
        const hit=event==='knifeHit';
        rush(6880,750,.134,hit?.5:.31,.001);
        tone(velvet,hit?288:548,hit?58:403,.154,.246);
        for(const [i,pitch] of [1980,3010,3860].entries())
          tone('sine',pitch,pitch*(hit?.917:1.18),.134,.102,i*.021);
        break;
      }
      case 'lLock':
        // Close the latch after the sparks, only if a lock took effect.
        for(const dt of [.083,.127]){
          rush(3490,510,.071,.35,.001,dt);
          tone(pulse,570,204,.066,.17,dt);
        }
        break;
      case 'twirl':
      case 'twinSpin':
        for(const dt of [0,.058]){
          rush(2600*random(),474,.127,event==='twirl'?.24:.31,.019,dt);
          tone('triangle',dt?573:433,86,.096,.142,dt);
          if(event==='twinSpin')tone('sine',1510,870,.088,.066,dt+.04);
        }
        break;
      case 'staffCatch':
        rush(6320,486,.268,.41,.041);
        tone('triangle',893,154,.241,.19);
        for(const dt of [.197,.258]){
          rush(3280,1100,.078,.28,.002,dt);
          tone(velvet,690,395,.089,.145,dt);
        }
        break;
      case 'staffBeat':
        tone(velvet,519*random(),244,.088,.257);
        tone('sine',155,48,.119,.352);
        rush(3720,460,.093,.452);
        break;
      case 'staffLift':
        tone('triangle',116,958,.239,.224);
        rush(420,4130,.206,.51,.037);
        break;
      case 'twinStaff':
        riff([76,81,84,88],.064,.24,.128);
        for(const dt of [0,.044])rush(6760,2310,.115,.32,.003,dt);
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
    const contact=name=>play(name,{x:e.x,side:e.owner,id:f?.id,returns:e.returns,
      charge:e.charge,stage:e.stage,leg:e.leg,index:e.index,tier:e.tier});
    const payload=kind==='truck'?'wreck':kind==='ball'&&move==='ultimate'?'detonate':null;
    const laser=f?.id==='pan'||f?.id==='leoni'&&route!=='U'&&route!=='L';
    const blade=!kind&&laser&&route&&route!=='G';
    const wave=kind==='rift'&&(laser||effect==='saber');
    const steel=e.greatsword||kind==='rift'&&(f?.id==='x'||effect==='split');
    switch(type) {
      case 'xDrop':preload(samples.xKneel);return;
      case 'riverWarning':case 'xKneel':
      case 'xGrunt':return contact(type);
      case 'tickDamage':
        if(e.status==='mindSlam')contact('arenaSlam');
        if(e.status==='goldSlam')contact('laserLand');
        return;
      case 'steveCall':case 'steveBeat':case 'lLock':return contact(type);
      case 'bottleBreak':return contact('bottleDrop');
      case 'glassToss':case 'shakerToss':case 'barReady':
      case 'barLock':case 'shakerRecall':return contact(type);
      case 'hookLatch':case 'hookSpin':case 'zhouHit':case 'zhouLaugh':
      case 'staffCatch':case 'twinStaff':return contact(type);
      case 'zhouCall':return contact(e.mode==='run'?'zhouRun':'zhouDrop');
      case 'reloadCancel':case 'frozen':case 'burn':case 'poison':return cue(type);
      case 'chargeStart':return cue(f?.id==='steve'?'shakeIce':f?.drawing?'drawString':'chargeStart');
      case 'rapierReady':case 'rapierBlock':case 'rapierLaunch':return contact(type);
      case 'haul':return contact(e.phase==='quake'?'fishQuake':e.phase);
      case 'groundSmash':case 'wallCrash':return contact(type);
      case 'plungeLand':return contact(f?.id==='x'?'groundSmash':e.laser?'laserLand':'plungeLand');
      case 'link':return contact('skillLink');
      case 'swing':
        if(e.fencing)return contact('rapierPierce');
        if(e.greatsword)return cue(e.variant==='thrust'?'thrust':'cleave');
        if(blade)return cue(e.variant==='plunge'?'laserPlunge':'laserCut');
        if(e.variant==='plunge')return cue('plunge');
        if(e.variant==='tesla')return cue('tesla');
        if(e.variant==='snap')return cue('snap');
        if(f?.id==='fei' && e.variant!=='hook')return cue(e.variant==='hookHeavy'?'hookHeavy':'hookSwing');
        if(f?.id==='zenith'){
          if(e.variant==='staffStorm')return cue('poleThrust');
          if(['twirl','poleThrust','twinSpin'].includes(e.variant))return cue(e.variant);
        }
        if(e.variant==='headbutt')return cue('headbutt');
        if(route!=='M'&&route!=='AJ'&&route!=='AK'){
          if(f?.id==='lily')return cue('coralSlash');
          if(f?.id==='jessie')return cue('bowStrike');
        }
        if(e.rulerMode)return cue('swingRuler');
        if(f?.id==='yang'&&move!=='ultimate')cue('snip');
        return;
      case 'attack':
        if(['tesla','railBow','plunge'].includes(e.variant))return;
        if(move==='ultimate')return cue('ultimate');
        if(e.variant==='particle')return; // One rising note per shot.
        if(route==='K'&&e.charge>=.5)cue('chargedRelease');
        if(e.variant==='pour'||e.variant==='shaker')return cue('shakeIce');
        if(e.variant==='hook')return cue('castHook');
        if(e.variant==='laserKnife')return cue('knifeDraw');
        // JKK casts a rift without a melee hit, so it lacks the weapon flag.
        if(e.greatsword||f?.id==='x'&&route==='JKK')return cue('steelDraw');
        if(blade)return;
        if(f?.rulerMode)return;
        if(route==='P')return cue('power');
        if(e.variant==='toss')return cue('grab');
        if(e.variant==='knee')return cue('knee');
        if(e.variant==='headbutt'||route==='L'&&(f?.id==='leo'||f?.system==='bow'))return;
        if(route==='Q')return; // Slip has its own event.
        if(route==='M')return cue('motion');
        if((f?.gunMode&&(route==='J'||route==='K'))||
            (f?.system==='gun'&&route==='K'))return; // Fire on muzzle flash.
        return cue(move==='heavy'&&f?.system==='blade'?'blade':move);
      case 'hit':
        if(steel)return contact('steelHit');
        if(blade||wave)return contact('laserHit');
        if(!kind&&e.variant==='tesla')return contact('teslaHit');
        if(e.straight)return contact('railHit');
        if(e.coating==='element')return contact('elementHit');
        if(kind==='laserKnife')return contact('knifeHit');
        if(kind==='bottle')return contact('bottleBreak');
        if(f?.id==='leoni'&&move==='ultimate'&&f.action?.haul)return;
        if(kind==='rapier'){
          contact('rapierPierce');
          if(e.finisher)contact('finisher');
          return;
        }
        if(kind==='ruler')return contact('rulerImpact');
        if(kind==='particle')return play(e.throughGuard?'throughGuard':'particleHit',{x:e.x,side:e.owner});
        if(payload)return cue(payload);
        if(e.finisher)return cue('finisher');
        if(f?.id==='zenith' && move==='ultimate' && f.action?.staffCatch)
          return contact(f.action.time===83?'staffLift':'staffBeat');
        if(e.motion)return cue('launch');
        if(e.air)return cue(route==='AK'?'aerialHeavy':'aerial');
        return cue(e.damage>=12?'smash':'hit');
      case 'fire':
        if(wave)return contact('laserCut');
        if(kind==='rift'&&f?.id==='x')return contact('cleave');
        if(e.straight)return contact('railBow');
        if(e.coating==='element')return contact('elementArrow');
        if(kind==='laserKnife')return contact(kind);
        if(kind==='bottle')return contact(kind);
        if(kind==='splash'||kind==='shaker')return contact(kind);
        if(effect==='broadside')return contact(effect);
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
        if(steel)return contact('steelGuard');
        if(blade||wave)return contact('laserHit');
        if(kind==='laserKnife')return contact('knifeGuard');
        if(kind==='bottle')return contact('bottleGuard');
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
      case 'land':return e.variant==='plunge'?undefined:cue(type);
      case 'blink':return cue(f?.id==='x'&&route==='L'?'tunnel':'blink');
      case 'mute':case 'bind':case 'pulse':case 'grab':case 'throw':
      case 'ko':case 'chain':case 'orbit':case 'charge':case 'reload':case 'silence':
      case 'slip':case 'parryStart':case 'heal':case 'catch':case 'daze':
        return cue(type);
    }
  }

  // Pause the audio clock while the page is backgrounded.
  if (window.document) document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else unlock();
  });

  window.sound = { music, theme, unlock, enable, scene, play, phrase, hush, battleEvent };
})();
