// Endless — a fixed 60 Hz simulation. Position is measured at the fighter's feet.
(() => {
  'use strict';

  const FLOOR = 303, LEFT = 22, RIGHT = 618, GRAVITY = 0.48;
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  const sign = n => n < 0 ? -1 : 1;
  const roll = p => Math.random() < p;
  const inputKeys = ['jump', 'light', 'heavy', 'special', 'ultimate'];

  // Reach follows the weapon/hand tips in sprites.js, excluding the hurtbox.
  const stats = {
    pan:   { hp: 155, speed: 2.80, jump: 10.0, width: 14, light: 52, heavy: 63, windup: 6 },
    zoe:   { hp: 152, speed: 2.95, jump: 10.4, width: 13, light: 44, heavy: 52, windup: 6 },
    evan:  { hp: 172, speed: 2.27, jump:  9.4, width: 17, light: 47, heavy: 54, windup: 7, power: 15 },
    lily:  { hp: 146, speed: 3.45, jump: 10.8, width: 12, light: 47, heavy: 56, windup: 5, power: 12 },
    river: { hp: 160, speed: 3.05, jump: 10.1, width: 14, light: 45, heavy: 52, windup: 6 },
    james: { hp: 178, speed: 2.12, jump:  9.2, width: 18, light: 53, heavy: 66, windup: 8, power: 14, lunge: 0.75 },
    xuan:  { hp: 150, speed: 2.84, jump: 10.5, width: 13, light: 42, heavy: 48, windup: 6, lunge: 1.8 },
    x:     { hp: 158, speed: 2.89, jump: 10.2, width: 14, light: 46, heavy: 53, windup: 6, lunge: 1.7 }
  };

  // A move may have multiple active windows. A hit connects at most once in
  // each window. Attack data is shared, runtime counters live on each fighter.
  const strike = (damage, stun, push, lift = 0) => ({ damage, stun, push, lift });
  const windowAt = (start, frames, reach, ...power) =>
    ({ start, frames, reach, ...strike(...power) });
  const dash = (start, end, speed) => ({ start, end, speed });
  const shots = (kind, start, count = 1, spacing = 1) => ({ kind, start, count, spacing });
  const specials = {
    pan:   { length: 34, dash: dash(5, 18, 10), hits: [windowAt(12, 8, 69, 15, 22, 9, 3.5)] },
    zoe:   { length: 34, shots: shots('orb', 13) },
    evan:  { length: 42, shots: shots('shell', 13, 3, 6) },
    lily:  { length: 32, dash: dash(3, 18, 10.5), hits: [
      windowAt(9, 7, 61, 7, 14, 1.5), windowAt(17, 5, 61, 8, 19, 8, 3)
    ] },
    river: { length: 39, armorTo: 19, dash: dash(7, 20, 9.5),
      hits: [windowAt(15, 7, 57, 17, 23, 10, 4)] },
    james: { length: 39, shots: shots('wave', 16) },
    xuan:  { length: 29, shots: shots('flame', 11) },
    x:     { length: 30, blinkAt: 7, hits: [windowAt(11, 5, 59, 16, 20, 7, 3)] }
  };
  const supers = {
    pan:   { length: 56, armorTo: 38, shots: shots('bullet', 13, 9, 3) },
    zoe:   { length: 48, armorTo: 21, shots: shots('singularity', 15) },
    evan:  { length: 58, armorTo: 41, shots: shots('shell', 15, 6, 5) },
    lily:  { length: 47, armorTo: 27, dash: dash(3, 21, 10), leapAt: 9, hits: [
      windowAt(11, 5, 61, 7, 12, 1), windowAt(16, 5, 61, 7, 12, 1),
      windowAt(21, 5, 61, 7, 12, 1), windowAt(26, 5, 61, 9, 24, 10, 4.5)
    ] },
    river: { length: 46, armorTo: 25, dash: dash(3, 16, 8.5), hits: [
      windowAt(14, 6, 62, 12, 15, 1, 4), windowAt(23, 6, 68, 18, 30, 10, 6.5)
    ] },
    james: { length: 49, armorTo: 25, dash: dash(5, 20, 6.8),
      hits: [windowAt(20, 7, 90, 30, 32, 13, 7)] },
    xuan:  { length: 48, armorTo: 20, shots: shots('inferno', 16), heal: 14 },
    x:     { length: 45, armorTo: 21, shots: shots('rift', 15) }
  };
  const projectileData = {
    // Radius, speed, height above ground, hit properties. Only the final
    // impact of a salvo launches, so the remaining shots can still connect.
    bullet: { r: 4, speed: 13, h: 43, hit: strike(3, 10, 0.7), final: strike(3, 21, 9, 3) },
    shell:  { r: 7, speed: 8.8, h: 42, hit: strike(5, 12, 1), final: strike(5, 19, 7.5, 3) },
    orb:    { r: 17, speed: 4.3, h: 42, hit: strike(15, 24, -3, 4.8) },
    wave:   { r: 16, speed: 6.7, h: 15, hit: strike(15, 26, 6, 5.8) },
    flame:  { r: 12, speed: 7.1, h: 39, hit: strike(16, 19, 7, 2.8) },
    rift:   { r: 29, speed: 7.5, h: 42, limit: 3, interval: 4,
      hit: strike(11, 12, 2.4), final: strike(12, 25, 9, 5) },
    singularity: { r: 49, speed: 0, h: 46, limit: 4, interval: 7, life: 32,
      hit: strike(6, 12, 0), final: strike(9, 27, 8.5, 5) },
    inferno: { r: 43, speed: 0, h: 42, limit: 3, interval: 7, life: 25,
      hit: strike(7, 12, 0), final: strike(9, 24, 5, 5) }
  };

  // Short-range heavy shots trade damage and recovery for reach. They expire
  // before crossing a quarter of the stage. Specials still cover long ranges.
  const ranged = {
    gun:    { kind: 'bullet', windup: 13, recovery: 22, life:  9, speed: 11,  r: 4, h: 42, hit: strike(10, 17, 6, 3.5) },
    cannon: { kind: 'shell',  windup: 16, recovery: 25, life: 12, speed: 8,   r: 7, h: 42, hit: strike(12, 19, 8, 4.0) },
    bow:    { kind: 'bullet', windup: 15, recovery: 24, life: 13, speed: 9.5, r: 4, h: 42, hit: strike(10, 17, 6, 3.5) }
  };
  // Same tip positions as the extra weapons in sprites.js. Firearms and
  // bows use the first number for a butt strike and shoot on heavy input.
  const weaponReach = {
    spear: [64, 78], staff: [54, 69], saber: [53, 65], cane: [48, 58],
    chain: [58, 80], hammer: [51, 66], axe: [51, 66], dagger: [46, 56],
    claw: [45, 53], fan: [45, 53], gun: [45, 0], cannon: [45, 0], bow: [45, 0]
  };

  // A fighter's frame determines how they deliver a technique. Volley lanes
  // are vertical offsets at the muzzle. Arc and acceleration shape the path.
  const forms = {
    pan:   { delay:  0, rush: 1.08, force: 1.03, gap: -1, lanes: [0, -9, 9],   arc:   0, speed: 0.85, accel:  0.026 },
    zoe:   { delay:  1, rush: 0.96, force: 0.87, gap:  1, lanes: [-8, 0, 8],   arc: -14, speed: 0.77, accel:  0.018 },
    evan:  { delay:  1, rush: 0.98, force: 1.09, gap: -1, lanes: [9, 0, -9],   arc:   0, speed: 1.18, accel: -0.011 },
    lily:  { delay: -2, rush: 1.08, force: 0.88, gap:  0, lanes: [11, -11],    arc:   9, speed: 1.15, accel: -0.006 },
    river: { delay:  0, rush: 1.04, force: 1.14, gap:  0, lanes: [0, 0, -12],  arc: -10, speed: 1.04, accel:  0.008 },
    james: { delay:  2, rush: 0.94, force: 1.17, gap:  1, lanes: [10, 10, -5], arc:   0, speed: 0.78, accel:  0.033 },
    xuan:  { delay: -1, rush: 1.00, force: 0.92, gap:  1, lanes: [-12, 0, -6], arc:  16, speed: 0.94, accel:  0.005 },
    x:     { delay: -1, rush: 1.03, force: 0.94, gap:  0, lanes: [-9, 9, 0],   arc: -11, speed: 1.21, accel: -0.017 }
  };

  function technique(base, form) {
    const { delay, force, rush, gap } = form;
    const extra = delay + (base.shots ? (base.shots.count - 1) * gap : 0);
    const move = { ...base, length: base.length + extra };
    if (base.armorTo) move.armorTo += extra;
    if (base.blinkAt) move.blinkAt += delay;
    if (base.leapAt) move.leapAt += delay;
    if (base.dash) {
      const { start, end, speed } = base.dash;
      move.dash = dash(start + delay, end + delay, speed * rush);
    }
    if (base.hits) {
      move.hits = base.hits.map((hit, i) => {
        const last = i === base.hits.length - 1;
        return { ...hit, start: hit.start + delay,
          push: last ? hit.push * force : hit.push,
          lift: last ? hit.lift * force : hit.lift };
      });
    }
    if (base.shots) {
      const { kind, start, count, spacing } = base.shots;
      move.shots = { ...shots(kind, start + delay, count, count > 1 ? spacing + gap : 1), form };
    }
    return move;
  }

  // Build shared move definitions once, even in mirror matches. The
  // original eight retain their original timing, damage and movement values.
  const roster = new Map(Object.keys(stats).map(id => [id, {
    body: id, specialCode: id, ultimateCode: id, s: stats[id],
    special: specials[id], ultimate: supers[id]
  }]));

  function profile(id) {
    if (roster.has(id)) return roster.get(id);
    const row = window.extraHeroes?.find(hero => hero[0] === id);
    if (!row) throw new Error('Unknown fighter: ' + id);
    const [body, specialCode, ultimateCode, weapon] = row.slice(11);
    const frame = stats[body], skill = stats[specialCode], finisher = stats[ultimateCode];
    const blend = key => frame[key] * 0.65 + skill[key] * 0.25 + finisher[key] * 0.10;
    const [light, heavy] = weaponReach[weapon] || [42, 50];
    const s = { ...frame, light, heavy, hp: Math.round(blend('hp')),
      speed: +blend('speed').toFixed(3), jump: +blend('jump').toFixed(3), shot: ranged[weapon] };
    // Short weapons need a step-in to challenge long blades. Long-reach
    // fighters sacrifice some impact power and commit earlier to a swing.
    if (s.shot) {
      s.range = 34 + s.shot.speed * (s.shot.life - 1) + s.shot.r;
    } else if (heavy <= 53) {
      s.lunge = s.advance = 2;
      if (light <= 42) {
        s.windup = Math.max(5, s.windup - 1);
        s.hp += 3;
      }
      if (weapon === 'claw' || weapon === 'fist') {
        s.windup = Math.max(5, s.windup - 1);
        s.power = (s.power || 13) + 1;
        s.speed += 0.15;
      }
    } else if (heavy >= 65) {
      s.power = (s.power || 13) - 1;
      if (s.hp > 165) s.hp -= 4;
      if (light > 56 || weapon === 'staff') s.windup = Math.min(8, s.windup + 1);
    }
    // A brief armored startup lets a dash challenge ranged pressure. For
    // the armored punch itself, leave the final active frames punishable.
    const special = technique(specials[specialCode], forms[body]);
    if (specialCode === 'pan' || specialCode === 'lily') {
      special.armorTo = special.dash.start + 2;
      special.dash.speed *= 1.04;
    } else if (specialCode === 'river') special.armorTo -= 3;
    const ultimate = technique(supers[ultimateCode], forms[body]);
    if (ultimate.heal) s.hp -= s.shot || weapon === 'staff' ? 10 : 6;
    if (ultimateCode === 'zoe') s.hp += 5;
    if (ultimateCode === 'x' && heavy >= 65) s.hp -= 3;
    const result = { body, weapon, specialCode, ultimateCode, s, special, ultimate };
    roster.set(id, result);
    return result;
  }

  function fighter(id, side) {
    const build = profile(id), s = build.s;
    return {
      id, side, ...build, x: side ? 442 : 198, y: FLOOR, face: side ? -1 : 1,
      vx: 0, vy: 0, drift: 0, hp: s.hp, maxHp: s.hp, energy: 0, cd: 0, cdMax: 180,
      pose: 'idle', progress: 0, combo: 0, comboTimer: 0,
      stun: 0, stunMax: 0, block: 0, action: null,
      held: {}, buffer: {}, previous: {}
    };
  }

  function normal(f, name, chain) {
    const { s, body: id } = f;
    const big = id === 'james' || id === 'evan';
    const fast = id === 'lily';
    const air = f.y < FLOOR;
    if (name === 'heavy') {
      if (s.shot) {
        const start = chain ? 7 : air ? 10 : s.shot.windup;
        return { length: start + s.shot.recovery, shots: shots(s.shot.kind, start) };
      }
      const start = air || chain ? 9 : s.windup + (id === 'james' || s.heavy > 70 ? 8 : 6);
      return {
        length: start + (air ? 15 : 20), dash: !air && dash(3, start, s.lunge || 1.36),
        hits: [windowAt(start, air ? 8 : 5, s.heavy, s.power || 13, 23, 8.6, 4.5)]
      };
    }
    const ender = chain === 2;
    const start = s.windup + (ender ? 2 : 0);
    const damage = (big ? 6 : fast ? 4 : 5) + (ender ? fast ? 5 : 3 : 0);
    return {
      length: start + (ender ? 18 : 11),
      dash: !air && dash(1, start, chain ? 2.1 : s.advance || (fast ? 1.5 : 1.1)),
      hits: [windowAt(start, air ? 7 : 4, s.light, damage,
        ender ? 19 : chain ? 16 : 14, ender ? 7.8 : 1.6, ender ? 3.3 : 0)]
    };
  }

  // The CPU issues the same held buttons as the player. It periodically
  // samples visible actions and nearby shots, never an uncommitted input.
  class Opponent {
    constructor(level) {
      this.level = level;
      this.skill = (level - 1) / 5;
      this.command = {};
      this.wait = Math.round(31 - 24 * this.skill);
      this.reaction = 0;
    }

    read(duel) {
      const [foe, me] = duel.fighters;
      const k = this.skill, d = Math.abs(foe.x - me.x);
      const dir = foe.x > me.x ? 'right' : 'left';
      const back = dir === 'left' ? 'right' : 'left';
      const reach = me.s.light + foe.s.width;
      const canAct = !me.action && !me.stun;
      const choose = (keys, frames) => {
        this.command = keys;
        this.wait = Math.round(frames);
        return keys;
      };
      if (--this.reaction <= 0) {
        this.reaction = Math.round(13 - k * 9 + Math.random() * 4);
        const shot = duel.projectiles.some(p =>
          p.owner === 0 && Math.abs(p.x - me.x) < p.r + 100 && (me.x - p.x) * p.vx >= 0);
        const danger = foe.action && foe.action.time < 20 &&
          (d < 87 || (foe.pose === 'heavy' && foe.s.shot && d < foe.s.range + me.s.width) ||
           ['special', 'ultimate'].includes(foe.pose) && d < 176);
        if (canAct && !me.block && (danger || shot) && roll(0.12 + k * 0.62)) {
          return shot && d > 120 && roll(0.48)
            ? choose({ jump: true, [dir]: true }, 17)
            : choose({ guard: true }, foe.pose === 'ultimate' ? 31 : 13 + 7 * Math.random());
        }
      }
      if (--this.wait > 0) return this.command;
      if (me.stun || me.block) return choose({}, 3 + 7 * (1 - k));
      if (me.action) {
        if (me.pose === 'light' && me.action.connected && me.action.chain < 2 &&
            roll(0.28 + k * 0.62)) {
          return choose(me.action.chain && roll(0.6) ? { heavy: true } : { light: true }, 11);
        }
        return choose({}, 6 + 10 * (1 - k));
      }
      if (me.y < FLOOR) {
        return choose({ [dir]: true, heavy: d < reach + 32 && me.vy > -1 }, 6);
      }
      if (roll(0.27 - k * 0.23)) return choose({}, 10 + 13 * Math.random());
      if (me.energy === 100 && roll(0.42 + 0.53 * k) &&
          (d < 150 || !me.ultimate.dash)) return choose({ ultimate: true }, 10);
      const skillRange = me.special.dash ? 168 : 400;
      if (me.cd === 0 && d < skillRange && roll(0.16 + 0.31 * k)) return choose({ special: true }, 9);
      if (d <= reach + 4) {
        if (roll(0.12)) return choose({ [back]: true }, 10 + 11 * Math.random());
        if (roll(0.12)) return choose({ guard: true }, 11 + 15 * Math.random());
        if (roll(0.38)) return choose({ heavy: true }, 10);
        return choose({ light: true }, 11 + k * 13 + Math.random() * 11);
      }
      const heavyRange = me.s.shot ? me.s.range + foe.s.width : reach + 23;
      if (d < heavyRange && roll(0.32 + 0.37 * k)) return choose({ heavy: true }, 8);
      if (d > reach + 37 && roll(0.09)) return choose({ jump: true, [dir]: true }, 16);
      return choose({ [dir]: true }, clamp((d - reach) / me.s.speed + 3, 4, 19));
    }
  }

  class Duel {
    constructor(id1, id2, aiLevel = 0) {
      this.fighters = [fighter(id1, 0), fighter(id2, 1)];
      this.cpu = aiLevel > 0 ? new Opponent(clamp(aiLevel, 1, 6)) : null;
      this.projectiles = [];
      this.events = [];
      this.freeze = 0;
      this.winner = null;
    }

    emit(type, f, x = f.x, y = f.y - 42, details = {}) {
      this.events.push({ type, owner: f.side, x, y, face: f.face,
        move: f.action ? f.action.name : '', ...details });
    }

    // Buffer taps during hitstop and the last frames of recovery. Holding
    // attack repeats a move, while jumping always requires a new press.
    input(f, keys = {}) {
      for (const key of inputKeys) {
        if (keys[key] && !f.previous[key]) f.buffer[key] = 7;
        f.previous[key] = !!keys[key];
      }
      f.held = keys;
    }

    pick(f, chain = false) {
      for (const key of ['ultimate', 'special', 'heavy', 'light']) {
        if (key === 'ultimate' && (f.energy < 100 || f.y < FLOOR)) continue;
        if (key === 'special' && (f.cd || f.y < FLOOR)) continue;
        if (chain && key !== 'heavy' && key !== 'light') continue;
        if (f.buffer[key] || (f.held[key] && !f.held.guard)) return key;
      }
      return null;
    }

    start(f, name, chain = 0) {
      let def;
      if (name === 'special') {
        f.cd = f.cdMax;
        def = f.special;
      } else if (name === 'ultimate') {
        f.energy = 0;
        def = f.ultimate;
      } else {
        def = normal(f, name, chain);
      }
      f.action = { def, name, chain, time: 0, connected: false, hitIndex: -1, hitTime: -1 };
      f.pose = name;
      f.progress = 0;
      f.buffer = {};
      this.emit('attack', f);
    }

    control(f, other) {
      const held = f.held;
      const dir = Number(!!held.right) - Number(!!held.left);
      const grounded = f.y === FLOOR;
      if (f.cd > 0) f.cd--;
      if (f.comboTimer > 0 && --f.comboTimer === 0) f.combo = 0;

      if (f.action && ++f.action.time >= f.action.def.length) f.action = null;
      if (f.stun) f.stun--;
      if (f.block) f.block--;
      if (f.stun) {
        f.pose = 'hurt';
        f.progress = 1 - f.stun / f.stunMax;
      } else if (f.block) {
        f.pose = 'guard';
      } else if (!f.action) {
        f.face = sign(other.x - f.x);
        f.progress = 0;
        const name = this.pick(f);
        if (grounded && f.buffer.jump && !held.guard) {
          f.buffer.jump = 0;
          f.vy = -f.s.jump;
          f.drift = dir * f.s.speed;
          f.pose = 'jump';
          this.emit('jump', f, f.x, f.y);
        } else if (name) {
          this.start(f, name);
        } else if (!grounded) {
          f.pose = 'jump';
          f.drift += (f.s.speed * dir - f.drift) * 0.15;
        } else if (held.guard) {
          f.pose = 'guard';
        } else {
          f.pose = dir ? 'walk' : 'idle';
          f.x += dir * f.s.speed;
        }
      } else {
        const a = f.action;
        if (a.name === 'light' && a.connected && a.chain < 2 && grounded &&
            a.time >= a.hitTime + 4) {
          const name = this.pick(f, true);
          if (name) this.start(f, name, a.chain + 1);
        }
      }
      if (f.action) this.motion(f, other);
      for (const key of inputKeys) if (f.buffer[key]) f.buffer[key]--;

      f.x += f.vx + f.drift;
      f.vx = Math.abs(f.vx) < 0.06 ? 0 : f.vx * 0.86;
      f.y += f.vy;
      if (f.y >= FLOOR) {
        if (!grounded) this.emit('land', f, f.x, FLOOR);
        f.y = FLOOR;
        f.vy = f.drift = 0;
      } else {
        f.vy += GRAVITY;
      }
      f.x = clamp(f.x, LEFT, RIGHT);
    }

    motion(f, other) {
      const { time, def } = f.action;
      f.progress = time / (def.length - 1);
      if (time === def.blinkAt) {
        this.emit('blink', f);
        f.face = sign(other.x - f.x);
        f.x = other.x - f.face * 46;
        this.emit('blink', f);
      }
      if (time === def.leapAt) f.vy = -4;
      if (def.dash && time >= def.dash.start && time < def.dash.end) {
        const gap = (other.x - f.x) * f.face - f.s.width - other.s.width - 4;
        f.x += f.face * clamp(gap, 0, def.dash.speed);
      }
    }

    separate(a, b) {
      if (Math.abs(a.y - b.y) >= 64) return;
      const [l, r] = a.x < b.x ? [a, b] : [b, a];
      const space = l.s.width + r.s.width + 4;
      if (r.x - l.x >= space) return;
      const middle = clamp((r.x + l.x) / 2, LEFT + space / 2, RIGHT - space / 2);
      l.x = middle - space / 2;
      r.x = middle + space / 2;
    }

    // Blink users pass through attacks for five frames centered on the warp.
    phasing(f) {
      return f.action?.def.blinkAt && Math.abs(f.action.time - f.action.def.blinkAt) <= 2;
    }

    attack(f, target, contacts) {
      const a = f.action;
      if (!a) return;
      const { def, time } = a;
      const shot = def.shots;
      if (shot) {
        const n = (time - shot.start) / shot.spacing;
        if (Number.isInteger(n) && n >= 0 && n < shot.count) {
          this.fire(f, target, shot, n);
          if (def.heal) f.hp = Math.min(f.maxHp, f.hp + def.heal);
        }
        return;
      }
      for (let i = 0; i < def.hits.length; ++i) {
        const h = def.hits[i];
        if (time < h.start || time >= h.start + h.frames || a.hitIndex >= i) continue;
        const x = (target.x - f.x) * f.face;
        const y = f.y - (f.y < FLOOR ? 30 : 42);
        if (time === h.start) this.emit('swing', f, f.x, y, { reach: h.reach });
        if (this.phasing(target) || x < -2 || x > h.reach + target.s.width ||
            y < target.y - 90 || y > target.y + 12) continue;
        a.connected = true;
        a.hitTime = time;
        a.hitIndex = i;
        contacts.push({ f, target, power: h, face: f.face, move: a.name,
          x: target.x - f.face * target.s.width, y: clamp(y, target.y - 69, target.y - 7) });
      }
    }

    fire(f, target, shot, n) {
      const { kind, form } = shot;
      const heavy = f.action.name === 'heavy';
      const def = heavy ? f.s.shot : projectileData[kind];
      const x = def.speed ? f.x + f.face * 34 : target.x;
      const lane = form && shot.count > 1 ? form.lanes[n % form.lanes.length] : 0;
      const y = f.y - def.h + lane;
      const p = { owner: f.side, kind, x, y, startY: y, def, form,
        vx: def.speed * f.face, vy: 0, r: def.r, face: f.face, age: 0,
        move: f.action.name, last: n === shot.count - 1, hits: 0, nextHit: 0 };
      if (heavy) {
        p.weapon = f.weapon;
        p.vy = (f.y < FLOOR ? 3 : 0) - (f.weapon === 'bow' ? 1.5 : 0);
      }
      this.projectiles.push(p);
      this.emit('fire', f, x, p.y, { kind });
    }

    flight(p, contacts) {
      const { def, form } = p;
      const f = this.fighters[p.owner], target = this.fighters[1 - p.owner];
      if (p.kind === 'singularity' && Math.abs(target.x - p.x) < 105 && !target.block) {
        target.x += clamp((p.x - target.x) * 0.12, -3, 3);
      }
      const limit = def.limit || 1;
      if (!this.phasing(target) && p.age >= p.nextHit && Math.abs(target.x - p.x) <= p.r + target.s.width &&
          p.y - p.r <= target.y && p.y + p.r >= target.y - 74) {
        ++p.hits;
        const final = p.hits === limit && p.last && def.final;
        contacts.push({ f, target, power: final || def.hit, face: p.face, move: p.move,
          kind: p.kind, x: clamp(p.x, target.x - 13, target.x + 13),
          y: clamp(p.y, target.y - 70, target.y - 5) });
        if (p.hits >= limit) return false;
        const gap = form && p.kind !== 'rift' ? form.gap : 0;
        p.nextHit = p.age + def.interval + gap;
      }
      if (form && def.speed) {
        // Keep the piercing wave slow enough to connect all three pulses.
        const rate = clamp(form.speed + form.accel * p.age, 0.7, p.kind === 'rift' ? 0.93 : 1.4);
        p.vx = p.face * def.speed * rate;
        if (p.kind !== 'wave') p.vy = p.startY + form.arc * Math.sin((p.age + 1) * 0.14) - p.y;
      }
      p.x += p.vx;
      p.y += p.vy;
      if (p.weapon === 'bow') p.vy += 0.25;
      return ++p.age < (def.life || 165) && p.x > -p.r && p.x < 640 + p.r;
    }

    impact({ f, target: t, power, move, face, x, y, kind }) {
      const blocked = t.pose === 'guard';
      const armor = t.action && t.action.time <= t.action.def.armorTo;
      const { damage, stun, push, lift } = power;
      let dealt;
      if (blocked) {
        dealt = Math.max(0, Math.min(t.hp - 1, Math.floor(damage * 0.2)));
        t.block = Math.round(stun * 0.5);
        t.vx = face * Math.max(1.4, Math.abs(push) * 0.55);
      } else {
        dealt = armor ? Math.ceil(damage * 0.65) : damage;
        f.combo = t.stun ? f.combo + 1 : 1;
        f.comboTimer = 48;
        if (!armor) {
          t.action = null;
          t.stun = t.stunMax = stun;
          t.pose = 'hurt';
          t.progress = 0;
          t.vx = face * push;
          t.drift = 0;
          if (lift || t.y < FLOOR) t.vy = -lift;
        }
      }
      // In a corner, transfer some knockback to the attacker to retain a
      // punish window and avoid permanent close-range light strings.
      const wall = face > 0 ? RIGHT - t.x : t.x - LEFT;
      if (!kind && !armor && wall < 30 && push > 4) f.vx -= face * push * 0.63;
      t.hp = Math.max(0, t.hp - dealt);
      if (move !== 'ultimate') f.energy = Math.min(100, f.energy + Math.ceil(damage * (blocked ? 0.55 : 1.45)));
      t.energy = Math.min(100, t.energy + Math.ceil(damage * (blocked ? 0.6 : 1.05)));
      this.freeze = Math.max(this.freeze, blocked ? 2 : damage <= 5 ? 3 : damage >= 13 ? 7 : 5);
      this.emit(blocked ? 'block' : 'hit', f, x, y, {
        damage: dealt, combo: blocked ? 0 : f.combo, face, move, kind
      });
    }

    finish(winner) {
      if (this.winner !== null) return;
      this.winner = winner;
      this.projectiles = [];
      this.freeze = 0;
      for (const f of this.fighters) {
        f.pose = winner === f.side ? 'win' : 'ko';
        f.progress = 0;
        f.action = null;
        if (f.pose === 'ko') this.emit('ko', f);
      }
    }

    step(p1 = {}, p2 = {}) {
      this.events = [];
      const [a, b] = this.fighters;
      if (this.winner !== null) {
        for (const f of this.fighters) {
          f.progress = Math.min(1, f.progress + 1 / 36);
          f.y = Math.min(FLOOR, f.y + 5);
        }
        return this.events;
      }
      this.input(a, p1);
      if (!this.cpu) this.input(b, p2);
      if (this.freeze) {
        this.freeze--;
        return this.events;
      }
      if (this.cpu) this.input(b, this.cpu.read(this));
      this.control(a, b);
      this.control(b, a);
      this.separate(a, b);
      // Collect all active contacts before resolving any interrupt, so two
      // simultaneous blows can trade or produce a double KO.
      const contacts = [];
      this.attack(a, b, contacts);
      this.attack(b, a, contacts);
      this.projectiles = this.projectiles.filter(p => this.flight(p, contacts));
      for (const hit of contacts) this.impact(hit);
      if (a.hp === 0 || b.hp === 0) this.finish(a.hp === b.hp ? -1 : a.hp ? 0 : 1);
      return this.events;
    }
  }

  window.Duel = Duel;
})();
