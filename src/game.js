import { BIRD_RADIUS, BIRD_X, GAME_HEIGHT, GAME_WIDTH, GROUND_HEIGHT, MODES } from './config.js';

export class Game {
  constructor({ context, audio, onChange }) {
    this.context = context;
    this.audio = audio;
    this.onChange = onChange;
    this.mode = 'classic';
    this.state = 'menu';
    this.score = 0;
    this.runCoins = 0;
    this.best = 0;
    this.bank = 0;
    this.level = 1;
    this.gates = [];
    this.coins = [];
    this.bird = { y: GAME_HEIGHT * 0.5, velocity: 0, gravityDirection: 1 };
    this.elapsed = 0;
    this.speed = MODES[this.mode].speed;
    this.spawnTimer = 0;
    this.challenge = null;
    this.avatarImage = null;
    this.skinColor = '#f4bd4e';
  }

  setMode(mode) {
    if (MODES[mode]) this.mode = mode;
  }

  start(challenge = null) {
    this.challenge = challenge;
    this.challengeComplete = false;
    this.score = 0;
    this.runCoins = 0;
    this.level = 1;
    this.elapsed = 0;
    this.spawnTimer = 0.65;
    this.gates = [];
    this.coins = [];
    const activeMode = challenge?.mode ?? this.mode;
    this.speed = MODES[activeMode].speed;
    this.bird = { y: GAME_HEIGHT * 0.5, velocity: 0, gravityDirection: 1 };
    this.state = 'running';
    this.onChange('running', this.getStats());
  }

  pause() {
    if (this.state === 'running') {
      this.state = 'paused';
      this.onChange('paused', this.getStats());
    } else if (this.state === 'paused') {
      this.state = 'running';
      this.onChange('running', this.getStats());
    }
  }

  flip() {
    if (this.state !== 'running') return;
    this.bird.gravityDirection *= -1;
    this.bird.velocity = this.bird.gravityDirection * 155;
    this.audio.flap(this.bird.gravityDirection);
  }

  update(delta) {
    if (this.state !== 'running') return;
    const dt = Math.min(delta, 0.035);
    this.elapsed += dt;
    const settings = MODES[this.challenge?.mode ?? this.mode];
    this.speed = settings.speed + Math.min(this.level - 1, 12) * 5;
    this.level = Math.floor(this.score / 8) + 1;
    this.bird.velocity += this.bird.gravityDirection * settings.gravity * dt;
    this.bird.velocity = Math.max(-440, Math.min(440, this.bird.velocity));
    this.bird.y += this.bird.velocity * dt;

    const floor = GAME_HEIGHT - GROUND_HEIGHT - BIRD_RADIUS;
    if (this.bird.y < BIRD_RADIUS || this.bird.y > floor) {
      this.endRun();
      return;
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnGate(settings.gap);
      this.spawnTimer = Math.max(0.92, 1.48 - this.level * 0.025);
    }

    for (const gate of this.gates) {
      gate.x -= this.speed * dt;
      const overlapsX = BIRD_X + BIRD_RADIUS > gate.x && BIRD_X - BIRD_RADIUS < gate.x + gate.width;
      const gapTop = gate.gapY - gate.gap / 2;
      const gapBottom = gate.gapY + gate.gap / 2;
      const hitsPipe = this.bird.y - BIRD_RADIUS < gapTop || this.bird.y + BIRD_RADIUS > gapBottom;
      if (overlapsX && hitsPipe) {
        this.endRun();
        return;
      }
      if (!gate.passed && gate.x + gate.width < BIRD_X) {
        gate.passed = true;
        this.score += 1;
        this.level = Math.floor(this.score / 8) + 1;
        this.audio.score();
        if (this.checkChallenge()) return;
        this.onChange('stats', this.getStats());
      }
    }

    for (const coin of this.coins) {
      coin.x -= this.speed * dt;
      if (!coin.collected && Math.hypot(coin.x - BIRD_X, coin.y - this.bird.y) < 23) {
        coin.collected = true;
        this.runCoins += 1;
        this.audio.collect();
        if (this.checkChallenge()) return;
        this.onChange('stats', this.getStats());
      }
    }
    this.gates = this.gates.filter((gate) => gate.x + gate.width > -12);
    this.coins = this.coins.filter((coin) => coin.x > -16 && !coin.collected);
  }

  spawnGate(gap) {
    const width = 58;
    const safeTop = 90 + gap / 2;
    const safeBottom = GAME_HEIGHT - GROUND_HEIGHT - 52 - gap / 2;
    const gapY = safeTop + Math.random() * (safeBottom - safeTop);
    const gate = { x: GAME_WIDTH + 8, width, gap, gapY, passed: false };
    this.gates.push(gate);
    if (Math.random() < 0.68) {
      this.coins.push({ x: gate.x + width + 76, y: gapY + (Math.random() - 0.5) * gap * 0.3, collected: false });
    }
  }

  endRun() {
    if (this.state !== 'running') return;
    this.state = 'gameover';
    this.best = Math.max(this.best, this.score);
    this.bank += this.runCoins;
    this.audio.crash();
    this.onChange('gameover', this.getStats());
  }

  checkChallenge() {
    if (this.state !== 'running' || !this.challenge || this.challengeComplete) return false;
    const progress = this.challenge.goalType === 'coins' ? this.runCoins : this.score;
    if (progress < this.challenge.goal) return false;
    this.state = 'completed';
    this.best = Math.max(this.best, this.score);
    this.bank += this.runCoins + this.challenge.reward;
    this.challengeComplete = true;
    this.audio.score();
    this.onChange('completed', this.getStats());
    return true;
  }

  getStats() {
    return {
      score: this.score,
      runCoins: this.runCoins,
      best: this.best,
      bank: this.bank,
      level: this.level,
      challenge: this.challenge,
      challengeComplete: this.challengeComplete,
    };
  }
}