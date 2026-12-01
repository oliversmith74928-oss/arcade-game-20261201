// Lantern Keeper — the things that move: fireflies to catch, ember-moths
// that hunt, and the sparks a catch leaves behind. Pure movement and
// lifetime; scoring and collisions live in game.js.
import { CONFIG } from './config.js';

const TAU = Math.PI * 2;

export function rand(min, max) {
  return min + Math.random() * (max - min);
}

export function pickEdgePoint(margin = 24) {
  const side = Math.floor(Math.random() * 4);
  if (side === 0) return { x: rand(margin, CONFIG.width - margin), y: -margin };
  if (side === 1) return { x: rand(margin, CONFIG.width - margin), y: CONFIG.height + margin };
  if (side === 2) return { x: -margin, y: rand(margin, CONFIG.height - margin) };
  return { x: CONFIG.width + margin, y: rand(margin, CONFIG.height - margin) };
}

/** A golden firefly: drifts on a lazy sine, winks, and fades out uncaught. */
export class Firefly {
  constructor(ember = false) {
    this.ember = ember;
    this.x = rand(60, CONFIG.width - 60);
    this.y = rand(90, CONFIG.height - 60);
    this.baseX = this.x;
    this.baseY = this.y;
    this.phase = rand(0, TAU);
    this.speed = ember ? rand(55, 85) : rand(14, 34);
    this.dir = rand(0, TAU);
    this.wander = rand(0.4, 1.1);
    this.life = ember ? CONFIG.emberLifetime : CONFIG.fireflyLifetime;
    this.maxLife = this.life;
    this.radius = ember ? CONFIG.emberRadius : CONFIG.fireflyRadius;
  }

  update(dt) {
    this.life -= dt;
    this.phase += dt * this.wander;
    this.dir += Math.sin(this.phase * 0.7) * 0.9 * dt;
    this.x += Math.cos(this.dir) * this.speed * dt + Math.sin(this.phase * 2.1) * 14 * dt;
    this.y += Math.sin(this.dir) * this.speed * dt + Math.cos(this.phase * 1.7) * 14 * dt;
    // Bounce softly off the walls so nothing hides in a corner.
    if (this.x < 30) { this.x = 30; this.dir = Math.PI - this.dir; }
    if (this.x > CONFIG.width - 30) { this.x = CONFIG.width - 30; this.dir = Math.PI - this.dir; }
    if (this.y < 70) { this.y = 70; this.dir = -this.dir; }
    if (this.y > CONFIG.height - 30) { this.y = CONFIG.height - 30; this.dir = -this.dir; }
  }

  get dead() {
    return this.life <= 0;
  }

  /** 0..1 blink, faster as the firefly nears winking out. */
  glow(now) {
    const panic = this.life < 2 ? 9 : 2.4;
    return 0.55 + 0.45 * Math.sin(now * panic + this.phase * 3);
  }
}

/** An ember-moth: spawns at the garden's edge and steers toward the light. */
export class Moth {
  constructor(wave) {
    const p = pickEdgePoint();
    this.x = p.x;
    this.y = p.y;
    this.angle = Math.atan2(CONFIG.height / 2 - this.y, CONFIG.width / 2 - this.x);
    this.speed = Math.min(
      CONFIG.mothBaseSpeed + (wave - 1) * CONFIG.mothSpeedPerWave,
      CONFIG.mothMaxSpeed,
    );
    this.radius = CONFIG.mothRadius;
    this.flap = rand(0, TAU);
    this.wobble = rand(0.8, 1.6);
  }

  update(dt, targetX, targetY) {
    this.flap += dt * 11;
    const want = Math.atan2(targetY - this.y, targetX - this.x);
    let diff = want - this.angle;
    while (diff > Math.PI) diff -= TAU;
    while (diff < -Math.PI) diff += TAU;
    const turn = Math.max(-CONFIG.mothTurn * dt, Math.min(CONFIG.mothTurn * dt, diff));
    this.angle += turn;
    const wob = Math.sin(this.flap * 0.5) * this.wobble * 0.35;
    this.x += Math.cos(this.angle + wob) * this.speed * dt;
    this.y += Math.sin(this.angle + wob) * this.speed * dt;
  }

  /** Shove the moth away from a flare, from point (x, y). */
  scare(x, y, force) {
    const dx = this.x - x;
    const dy = this.y - y;
    const d = Math.hypot(dx, dy) || 1;
    this.x += (dx / d) * force;
    this.y += (dy / d) * force;
    this.angle = Math.atan2(this.y - y, this.x - x);
  }
}

/** One spark of a catch burst: flies out, fades, gone. */
export class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    const a = rand(0, TAU);
    const sp = rand(40, 190);
    this.vx = Math.cos(a) * sp;
    this.vy = Math.sin(a) * sp;
    this.life = rand(0.35, 0.7);
    this.maxLife = this.life;
    this.color = color;
    this.size = rand(2, 4.5);
  }

  update(dt) {
    this.life -= dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= 1 - 2.4 * dt;
    this.vy *= 1 - 2.4 * dt;
  }

  get dead() {
    return this.life <= 0;
  }
}
