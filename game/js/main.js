// Lantern Keeper — boot and the frame loop. Nothing game-specific lives
// here: it wires input, state and rendering together and runs at 60 fps.
import { Game } from './game.js';
import { Input } from './input.js';
import { Renderer } from './render.js';

const canvas = document.getElementById('game');
const game = new Game();
const input = new Input(canvas);
const renderer = new Renderer(canvas);

// Staged screenshots: ?scene=play or ?scene=over stages the game with
// ?score / ?wave / ?lives, using the same code paths a real game takes.
const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
if (scene === 'play' || scene === 'over') {
  game.stage(scene, params);
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt, input);
  renderer.draw(game);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
