// Lantern Keeper — tuning knobs in one place. Every number the game
// balances on lives here so difficulty can be tuned without touching logic.
export const CONFIG = {
  width: 960,
  height: 600,
  // The lantern (player).
  playerRadius: 16,
  playerSpeed: 360,
  playerAccel: 2600,
  // Fireflies: the points you chase.
  fireflyRadius: 9,
  fireflyValue: 10,
  fireflyLifetime: 9,
  fireflyMax: 7,
  fireflySpawnEvery: 1.15,
  // Ember wisps: rare, fast, worth five times a firefly — the risk/reward.
  emberRadius: 11,
  emberValue: 50,
  emberChance: 0.16,
  emberLifetime: 5,
  // Ember-moths: the hunters. Touch one and a lantern goes out.
  mothRadius: 15,
  mothBaseSpeed: 62,
  mothSpeedPerWave: 13,
  mothMaxSpeed: 235,
  mothSpawnEvery: 4.2,
  mothSpawnPerWave: 0.55,
  mothTurn: 2.6,
  // Waves and lives.
  catchesPerWave: 8,
  startLives: 3,
  invincibleSeconds: 1.6,
  // Combo: each catch in a row raises the multiplier, up to x8.
  // A firefly that winks out uncaught breaks the chain.
  comboMax: 8,
  // Flare: Space or click scares every moth away, but it costs 25 points
  // and resets the combo — spend it only when the swarm closes in.
  flareCost: 25,
  flareRadius: 190,
  flareCooldown: 3,
  flarePush: 520,
};
