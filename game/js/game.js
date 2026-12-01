// Lantern Keeper — the rules: states, waves, scoring, collisions, flare.
// Rendering lives in render.js; this file only decides what happens.
import { CONFIG } from './config.js';
import { Firefly, Moth, Particle, rand } from './entities.js';
import { SoundBank } from './audio.js';

export const STATE = { TITLE: 'title', PLAYING: 'playing', PAUSED: 'paused', OVER: 'over' };

export class Game {
  constructor() {
    this.state = STATE.TITLE;
    this.sounds = new SoundBank();
    this.reset();
  }

  reset() {
    this.score = 0;
    this.best = Math.max(this.best ?? 0, this.score);
    this.lives = CONFIG.startLives;
    this.wave = 1;
    this.catches = 0;
    this.combo = 0;
    this.multiplier = 1;
    this.fireflies = [];
    this.moths = [];
    this.particles = [];
    this.popups = [];
    this.player = {
      x: CONFIG.width / 2,
      y: CONFIG.height / 2 + 60,
      vx: 0,
      vy: 0,
      radius: CONFIG.playerRadius,
    };
    this.invincible = 0;
    this.flareTimer = 0;
    this.flareCooldown = 0;
    this.spawnTimer = 0.4;
    this.mothTimer = 3;
    this.time = 0;
    this.deathReason = '';
    this.shake = 0;
    this.flash = 0;
    this.state = STATE.TITLE;
    this._seedOpening();
  }

  _seedOpening() {
    // A lively garden from the first frame: five fireflies already drifting.
    for (let i = 0; i < 5; i++) this.fireflies.push(new Firefly(false));
  }

  start() {
    this.score = 0;
    this.lives = CONFIG.startLives;
    this.wave = 1;
    this.catches = 0;
    this.combo = 0;
    this.multiplier = 1;
    this.fireflies = [];
    this.moths = [];
    this.particles = [];
    this.popups = [];
    this.player.x = CONFIG.width / 2;
    this.player.y = CONFIG.height / 2 + 60;
    this.player.vx = 0;
    this.player.vy = 0;
    this.invincible = 0;
    this.flareTimer = 0;
    this.flareCooldown = 0;
    this.spawnTimer = 0.4;
    this.mothTimer = 3;
    this.deathReason = '';
    this.shake = 0;
    this.flash = 0;
    this.state = STATE.PLAYING;
    this._seedOpening();
  }

  /** Debug hook for staged screenshots: ?scene=play&score=340&wave=3 etc. */
  stage(scene, params) {
    if (scene === 'play') {
      this.start();
      this.score = Number(params.get('score') ?? 340);
      this.wave = Number(params.get('wave') ?? 3);
      this.lives = Number(params.get('lives') ?? 3);
      this.combo = 4;
      this.multiplier = 3;
      this.catches = (this.wave - 1) * CONFIG.catchesPerWave + 3;
      this.moths.push(new Moth(this.wave), new Moth(this.wave));
      this.moths[0].x = 180;
      this.moths[0].y = 200;
      this.moths[1].x = 800;
      this.moths[1].y = 420;
      this.fireflies.push(new Firefly(true));
      this.fireflies[this.fireflies.length - 1].x = 700;
      this.fireflies[this.fireflies.length - 1].y = 180;
    } else if (scene === 'over') {
      this.start();
      this.score = Number(params.get('score') ?? 1280);
      this.wave = Number(params.get('wave') ?? 6);
      // Keep the tally honest: a score of 1280 at wave 6 means ~45 catches.
      this.catches = (this.wave - 1) * CONFIG.catchesPerWave + 5;
      this.lives = 0;
      this.deathReason = 'An ember-moth snuffed your last lantern.';
      this.state = STATE.OVER;
      this.sounds.gameOver();
    }
  }

  get multiplierLabel() {
    return `x${this.multiplier}`;
  }

  update(dt, input) {
    this.time += dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.shake > 0) this.shake -= dt * 2.2;

    if (this.state === STATE.TITLE) {
      if (input.startPressed()) {
        this.sounds.unlock();
        this.start();
      }
      this._driftAmbient(dt);
      return;
    }

    if (this.state === STATE.OVER) {
      if (input.pressed('r') || input.pressed('enter') || input.clicked()) {
        this.sounds.unlock();
        this.start();
      }
      this._updateParticles(dt);
      return;
    }

    if (this.state === STATE.PAUSED) {
      if (input.pressed('p') || input.pressed('escape')) this.state = STATE.PLAYING;
      if (input.pressed('r')) this.start();
      return;
    }

    // ---- playing ----
    if (input.pressed('p') || input.pressed('escape')) {
      this.state = STATE.PAUSED;
      return;
    }
    if (input.pressed('r')) {
      this.start();
      return;
    }
    if (input.pressed(' ') || input.clicked()) this._flare();

    this._movePlayer(dt, input);
    this._spawn(dt);
    this._updateFireflies(dt);
    this._updateMoths(dt);
    this._updateParticles(dt);
    this._updatePopups(dt);
    if (this.invincible > 0) this.invincible -= dt;
    if (this.flareCooldown > 0) this.flareCooldown -= dt;
    if (this.flareTimer > 0) this.flareTimer -= dt;
  }

  _driftAmbient(dt) {
    for (const f of this.fireflies) f.update(dt);
    this.fireflies = this.fireflies.filter((f) => !f.dead);
    if (this.fireflies.length < 5) this.fireflies.push(new Firefly(false));
    this._updateParticles(dt);
  }

  _movePlayer(dt, input) {
    const p = this.player;
    const mv = input.moveVector();
    if (mv.x !== 0 || mv.y !== 0) {
      // Keys steer directly; the mouse is a magnet the lantern chases.
      p.vx += mv.x * CONFIG.playerAccel * dt;
      p.vy += mv.y * CONFIG.playerAccel * dt;
      input.mouse.active = false;
    } else if (input.mouse.active) {
      const dx = input.mouse.x - p.x;
      const dy = input.mouse.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 4) {
        const pull = Math.min(1, d / 90);
        p.vx += (dx / d) * CONFIG.playerAccel * pull * dt;
        p.vy += (dy / d) * CONFIG.playerAccel * pull * dt;
      }
    }
    // Gentle drag so the lantern stops dead when you let go.
    p.vx *= Math.max(0, 1 - 6 * dt);
    p.vy *= Math.max(0, 1 - 6 * dt);
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > CONFIG.playerSpeed) {
      p.vx = (p.vx / speed) * CONFIG.playerSpeed;
      p.vy = (p.vy / speed) * CONFIG.playerSpeed;
    }
    p.x = Math.max(p.radius, Math.min(CONFIG.width - p.radius, p.x + p.vx * dt));
    p.y = Math.max(70 + p.radius, Math.min(CONFIG.height - p.radius, p.y + p.vy * dt));
  }

  _spawn(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = Math.max(0.5, CONFIG.fireflySpawnEvery - this.wave * 0.05);
      const maxFlies = Math.min(CONFIG.fireflyMax + Math.floor(this.wave / 2), 11);
      if (this.fireflies.length < maxFlies) {
        this.fireflies.push(new Firefly(Math.random() < CONFIG.emberChance));
      }
    }
    this.mothTimer -= dt;
    if (this.mothTimer <= 0) {
      const interval = Math.max(1.4, CONFIG.mothSpawnEvery - (this.wave - 1) * CONFIG.mothSpawnPerWave);
      this.mothTimer = interval * rand(0.8, 1.2);
      const cap = 2 + this.wave;
      if (this.moths.length < cap) this.moths.push(new Moth(this.wave));
    }
  }

  _updateFireflies(dt) {
    for (const f of this.fireflies) f.update(dt);
    const p = this.player;
    const kept = [];
    for (const f of this.fireflies) {
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      if (d < f.radius + p.radius + 6) {
        this._catch(f);
      } else if (f.dead) {
        // A firefly that winks out uncaught breaks the chain. That is the
        // whole gamble: chase the far one and the near one may cost you x8.
        if (this.combo > 0) this._popup(p.x, p.y - 34, 'CHAIN LOST', '#8fa3ff');
        this.combo = 0;
        this.multiplier = 1;
      } else {
        kept.push(f);
      }
    }
    this.fireflies = kept;
  }

  _catch(f) {
    const value = (f.ember ? CONFIG.emberValue : CONFIG.fireflyValue) * this.multiplier;
    this.score += value;
    this.combo += 1;
    this.multiplier = Math.min(1 + Math.floor(this.combo / 2), CONFIG.comboMax);
    this.catches += 1;
    const color = f.ember ? '#ff9a3d' : '#ffd94d';
    this._popup(f.x, f.y - 18, `+${value}`, color);
    for (let i = 0; i < (f.ember ? 18 : 10); i++) {
      this.particles.push(new Particle(f.x, f.y, color));
    }
    if (f.ember) this.sounds.ember();
    else this.sounds.catch(this.combo);
    const nextWave = 1 + Math.floor(this.catches / CONFIG.catchesPerWave);
    if (nextWave > this.wave) {
      this.wave = nextWave;
      this._popup(CONFIG.width / 2, 150, `WAVE ${this.wave} — THE MOTHS GROW BOLDER`, '#ff7a6b');
      this.sounds.wave();
    }
  }

  _updateMoths(dt) {
    const p = this.player;
    for (const m of this.moths) m.update(dt, p.x, p.y);
    if (this.invincible > 0) return;
    for (const m of this.moths) {
      const d = Math.hypot(m.x - p.x, m.y - p.y);
      if (d < m.radius + p.radius - 4) {
        this._hitByMoth(m);
        break;
      }
    }
  }

  _hitByMoth(moth) {
    this.lives -= 1;
    this.invincible = CONFIG.invincibleSeconds;
    this.combo = 0;
    this.multiplier = 1;
    this.shake = 0.6;
    this.flash = 0.45;
    this.sounds.hurt();
    for (let i = 0; i < 22; i++) {
      this.particles.push(new Particle(this.player.x, this.player.y, '#ff5a4d'));
    }
    // The moth burns out on the lantern it snuffs.
    this.moths = this.moths.filter((m) => m !== moth);
    if (this.lives <= 0) {
      this.lives = 0;
      this.best = Math.max(this.best, this.score);
      this.deathReason = 'An ember-moth snuffed your last lantern.';
      this.state = STATE.OVER;
      this.sounds.gameOver();
    } else {
      this.deathReason = `An ember-moth snuffed a lantern — ${this.lives} left!`;
      this._popup(this.player.x, this.player.y - 40, this.deathReason, '#ff7a6b');
    }
  }

  _flare() {
    if (this.flareCooldown > 0 || this.state !== STATE.PLAYING) return;
    this.flareCooldown = CONFIG.flareCooldown;
    this.flareTimer = 0.35;
    this.score = Math.max(0, this.score - CONFIG.flareCost);
    this.combo = 0;
    this.multiplier = 1;
    this.sounds.flare();
    const p = this.player;
    for (const m of this.moths) {
      const d = Math.hypot(m.x - p.x, m.y - p.y);
      if (d < CONFIG.flareRadius) m.scare(p.x, p.y, CONFIG.flarePush * (1 - d / (CONFIG.flareRadius + 60)));
    }
    this._popup(p.x, p.y - 40, `FLARE! -${CONFIG.flareCost}`, '#9fd8ff');
  }

  _updateParticles(dt) {
    for (const pt of this.particles) pt.update(dt);
    this.particles = this.particles.filter((pt) => !pt.dead);
  }

  _updatePopups(dt) {
    for (const pop of this.popups) {
      pop.life -= dt;
      pop.y -= 34 * dt;
    }
    this.popups = this.popups.filter((pop) => pop.life > 0);
  }

  _popup(x, y, text, color) {
    this.popups.push({ x, y, text, color, life: 1.1 });
  }
}
