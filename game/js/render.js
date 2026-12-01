// Lantern Keeper — everything the eye sees: the night garden, the lantern,
// the fireflies and moths, the HUD, and the title / pause / game-over cards.
// No logic lives here; game.js decides, this file draws.
import { CONFIG } from './config.js';
import { STATE } from './game.js';

const TAU = Math.PI * 2;

// A fixed starfield and tufts of grass, drawn once per frame from a seed so
// the garden never shimmers.
const STARS = [];
{
  let seed = 20261201;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 90; i++) {
    STARS.push({ x: rnd() * CONFIG.width, y: rnd() * 380, r: rnd() * 1.4 + 0.4, tw: rnd() * TAU });
  }
}

function lanternIcon(ctx, x, y, scale, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    glow.addColorStop(0, 'rgba(255, 214, 90, 0.85)');
    glow.addColorStop(1, 'rgba(255, 214, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffd65a' : '#3a466e';
  ctx.beginPath();
  ctx.roundRect(-6, -8, 12, 16, 3);
  ctx.fill();
  ctx.fillStyle = lit ? '#fff3c4' : '#232c4d';
  ctx.fillRect(-3, -4, 6, 8);
  ctx.strokeStyle = lit ? '#c98f2e' : '#2c3558';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -8, 4, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  draw(game) {
    const ctx = this.ctx;
    const t = game.time;
    ctx.save();
    if (game.shake > 0) {
      ctx.translate((Math.random() - 0.5) * game.shake * 14, (Math.random() - 0.5) * game.shake * 14);
    }
    this._garden(ctx, t);
    for (const f of game.fireflies) this._firefly(ctx, f, t);
    for (const m of game.moths) this._moth(ctx, m, t);
    for (const pt of game.particles) this._particle(ctx, pt);
    if (game.state !== STATE.TITLE) this._player(ctx, game, t);
    for (const pop of game.popups) this._popup(ctx, pop);
    if (game.state !== STATE.TITLE) this._hud(ctx, game);
    if (game.state === STATE.TITLE) this._title(ctx, game);
    if (game.state === STATE.PAUSED) this._paused(ctx, game);
    if (game.state === STATE.OVER) this._gameOver(ctx, game);
    ctx.restore();
    if (game.flash > 0) {
      ctx.fillStyle = `rgba(255, 70, 50, ${game.flash * 0.5})`;
      ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    }
  }

  _garden(ctx, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
    sky.addColorStop(0, '#070b1a');
    sky.addColorStop(0.55, '#0a1024');
    sky.addColorStop(1, '#0d1a2e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    // The moon.
    ctx.save();
    const moon = ctx.createRadialGradient(872, 66, 6, 872, 66, 60);
    moon.addColorStop(0, 'rgba(235, 240, 255, 0.9)');
    moon.addColorStop(0.25, 'rgba(200, 215, 255, 0.35)');
    moon.addColorStop(1, 'rgba(200, 215, 255, 0)');
    ctx.fillStyle = moon;
    ctx.beginPath();
    ctx.arc(872, 66, 60, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e9efff';
    ctx.beginPath();
    ctx.arc(872, 66, 26, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c9d4f2';
    ctx.beginPath();
    ctx.arc(864, 60, 6, 0, TAU);
    ctx.arc(880, 74, 4, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Stars.
    for (const s of STARS) {
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.8 + s.tw));
      ctx.fillStyle = '#dfe7ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Rolling hill and grass tufts at the garden floor.
    ctx.fillStyle = '#0c2418';
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.quadraticCurveTo(240, 490, 480, 516);
    ctx.quadraticCurveTo(720, 542, 960, 508);
    ctx.lineTo(960, 600);
    ctx.lineTo(0, 600);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1d4a30';
    ctx.lineWidth = 2;
    for (let x = 30; x < CONFIG.width; x += 53) {
      const h = 10 + ((x * 7) % 13);
      ctx.beginPath();
      ctx.moveTo(x, 596);
      ctx.lineTo(x - 5, 596 - h);
      ctx.moveTo(x, 596);
      ctx.lineTo(x + 5, 596 - h * 0.8);
      ctx.stroke();
    }

    // A faint stone path where the keeper walks.
    ctx.strokeStyle = 'rgba(120, 140, 200, 0.14)';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(80, 600);
    ctx.quadraticCurveTo(300, 540, 520, 580);
    ctx.quadraticCurveTo(740, 610, 900, 560);
    ctx.stroke();
  }

  _firefly(ctx, f, t) {
    const g = f.glow(t);
    const color = f.ember ? '255, 154, 61' : '255, 217, 77';
    const glow = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.radius * 3.2);
    glow.addColorStop(0, `rgba(${color}, ${0.85 * g})`);
    glow.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius * 3.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = f.ember ? '#ffb066' : '#ffe98a';
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius * (0.55 + 0.25 * g), 0, TAU);
    ctx.fill();
    if (f.ember) {
      ctx.strokeStyle = `rgba(255, 154, 61, ${0.7 * g})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius + 5, 0, TAU);
      ctx.stroke();
    }
  }

  _moth(ctx, m, t) {
    const flap = Math.sin(m.flap) * 0.55;
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.angle);
    // Wings.
    ctx.fillStyle = '#7a1f2b';
    ctx.beginPath();
    ctx.ellipse(-2, -11 - flap * 6, 12, 7 + flap * 4, -0.5, 0, TAU);
    ctx.ellipse(-2, 11 + flap * 6, 12, 7 + flap * 4, 0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#a32a38';
    ctx.beginPath();
    ctx.ellipse(-2, -10 - flap * 5, 8, 4.5, -0.5, 0, TAU);
    ctx.ellipse(-2, 10 + flap * 5, 8, 4.5, 0.5, 0, TAU);
    ctx.fill();
    // Body and ember eyes.
    ctx.fillStyle = '#3d0d14';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 5.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.arc(10, -3, 2.2, 0, TAU);
    ctx.arc(10, 3, 2.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  _particle(ctx, pt) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  _player(ctx, game, t) {
    const p = game.player;
    const blink = game.invincible > 0 && Math.floor(t * 12) % 2 === 0;
    if (blink) return;
    // The lantern's pool of light.
    const light = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 120);
    light.addColorStop(0, 'rgba(255, 214, 90, 0.28)');
    light.addColorStop(1, 'rgba(255, 214, 90, 0)');
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 120, 0, TAU);
    ctx.fill();
    // Flare ring while it burns.
    if (game.flareTimer > 0) {
      ctx.strokeStyle = `rgba(159, 216, 255, ${game.flareTimer * 2.4})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, CONFIG.flareRadius * (1 - game.flareTimer), 0, TAU);
      ctx.stroke();
    }
    const bob = Math.sin(t * 2.2) * 2;
    lanternIcon(ctx, p.x, p.y + bob, 1.6, true);
    // The keeper's little boots below the lantern.
    ctx.fillStyle = '#2c3558';
    ctx.beginPath();
    ctx.roundRect(p.x - 9, p.y + 16 + bob, 7, 5, 2);
    ctx.roundRect(p.x + 2, p.y + 16 + bob, 7, 5, 2);
    ctx.fill();
  }

  _popup(ctx, pop) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, pop.life * 1.4);
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }

  _hud(ctx, game) {
    // Top bar.
    ctx.fillStyle = 'rgba(5, 8, 20, 0.55)';
    ctx.fillRect(0, 0, CONFIG.width, 64);
    ctx.strokeStyle = 'rgba(120, 140, 200, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 64.5);
    ctx.lineTo(CONFIG.width, 64.5);
    ctx.stroke();

    // Lives: lanterns in the top-left corner.
    ctx.fillStyle = '#9aa8d8';
    ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('LANTERNS', 18, 24);
    for (let i = 0; i < CONFIG.startLives; i++) {
      lanternIcon(ctx, 34 + i * 34, 44, 0.85, i < game.lives);
    }

    // Score: big, top centre.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd65a';
    ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(String(game.score).padStart(6, '0'), CONFIG.width / 2, 40);
    ctx.fillStyle = '#9aa8d8';
    ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('SCORE', CONFIG.width / 2, 58);

    // Combo meter under the score.
    if (game.multiplier > 1) {
      ctx.fillStyle = '#ff9a3d';
      ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(`COMBO ${game.multiplierLabel}  ·  chain ${game.combo}`, CONFIG.width / 2, 84);
    }

    // Wave: top-right.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff8a7a';
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`WAVE ${game.wave}`, CONFIG.width - 18, 38);
    ctx.fillStyle = '#9aa8d8';
    ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`${game.catches} fireflies caught`, CONFIG.width - 18, 56);

    // Flare cooldown: bottom-left.
    const ready = game.flareCooldown <= 0;
    ctx.textAlign = 'left';
    ctx.fillStyle = ready ? '#9fd8ff' : '#5a6a94';
    ctx.font = 'bold 14px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(
      ready ? 'FLARE READY — Space / click (-25)' : `FLARE … ${game.flareCooldown.toFixed(1)}s`,
      18,
      CONFIG.height - 16,
    );
    // Best score: bottom-right.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9aa8d8';
    ctx.fillText(`BEST ${Math.max(game.best, game.score)}`, CONFIG.width - 18, CONFIG.height - 16);
  }

  _card(ctx, title, lines, accent) {
    ctx.fillStyle = 'rgba(5, 8, 20, 0.78)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = 'bold 58px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(title, CONFIG.width / 2, 190);
    ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#e8ecff';
    lines.forEach((line, i) => {
      ctx.fillText(line, CONFIG.width / 2, 250 + i * 32);
    });
  }

  _title(ctx, game) {
    this._card(ctx, 'LANTERN KEEPER', [
      'Catch the golden fireflies. Dodge the ember-moths.',
      'Ember wisps are worth 5× — but they fly where the moths hunt.',
      'Chain catches to raise your combo up to ×8. A firefly that',
      'winks out uncaught breaks the chain. Space / click flares the',
      'moths away for 25 points. Three lanterns. How long can you glow?',
    ], '#ffd65a');
    ctx.fillStyle = '#ffd65a';
    ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(game.time % 1.2 < 0.7 ? '▶  PRESS ENTER OR CLICK TO PLAY' : ' ', CONFIG.width / 2, 470);
    ctx.fillStyle = '#9aa8d8';
    ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Move: WASD / arrows / mouse  ·  Flare: Space or click  ·  Pause: P  ·  Restart: R', CONFIG.width / 2, 510);
    for (let i = 0; i < 3; i++) lanternIcon(ctx, CONFIG.width / 2 - 40 + i * 40, 545, 1.1, true);
  }

  _paused(ctx, game) {
    this._card(ctx, 'PAUSED', [
      `Score ${game.score}  ·  Wave ${game.wave}  ·  ${game.lives} lanterns left`,
      'P to resume — R to restart from scratch',
    ], '#9fd8ff');
  }

  _gameOver(ctx, game) {
    this._card(ctx, 'GAME OVER', [
      game.deathReason,
      `FINAL SCORE  ${game.score}`,
      `Waves survived: ${game.wave}  ·  Fireflies caught: ${game.catches}`,
      game.score >= game.best && game.score > 0 ? '★ A new best — the garden remembers. ★' : `Best this session: ${game.best}`,
      '',
      'Press R or Enter to play again — instantly.',
    ], '#ff7a6b');
  }
}
