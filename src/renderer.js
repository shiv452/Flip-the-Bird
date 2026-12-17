import { BIRD_X, GAME_HEIGHT, GAME_WIDTH, GROUND_HEIGHT, THEMES } from './config.js';

export class Renderer {
  constructor(context) {
    this.context = context;
    this.time = 0;
    this.backgroundOffset = 0;
    this.clouds = Array.from({ length: 6 }, (_, index) => ({
      x: index * 82 + Math.random() * 45,
      y: 76 + Math.random() * 190,
      scale: 0.55 + Math.random() * 0.55,
      speed: 7 + Math.random() * 8,
    }));
  }

  render(game, delta) {
    const context = this.context;
    this.time += delta;
    this.backgroundOffset += (game.state === 'running' ? game.speed * 0.18 : 13) * delta;
    const theme = THEMES[Math.floor((game.score / 10) % THEMES.length)];
    const gradient = context.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    gradient.addColorStop(0, theme.sky[0]);
    gradient.addColorStop(1, theme.sky[1]);
    context.fillStyle = gradient;
    context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.drawSun(theme);
    this.drawClouds(theme, delta);
    this.drawHills(theme);

    if (game.state !== 'menu') {
      this.drawGates(game, theme);
      this.drawCoins(game);
      this.drawBird(game);
    } else {
      this.drawPreviewBird(game);
    }

    this.drawGround(theme);
  }

  drawSun(theme) {
    const context = this.context;
    context.save();
    context.globalAlpha = 0.75;
    context.fillStyle = theme.sun;
    context.shadowColor = theme.sun;
    context.shadowBlur = 32;
    context.beginPath();
    context.arc(275, 128, 27, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  drawClouds(theme, delta) {
    const context = this.context;
    this.clouds.forEach((cloud) => {
      cloud.x -= cloud.speed * delta;
      if (cloud.x < -90) cloud.x = GAME_WIDTH + 45;
      context.save();
      context.translate(cloud.x, cloud.y);
      context.scale(cloud.scale, cloud.scale);
      context.fillStyle = theme.sky[0] === '#182a59' ? '#dce8ff22' : '#ffffff66';
      for (const [x, y, radius] of [[0, 5, 17], [19, -4, 23], [43, 4, 18], [23, 10, 20]]) {
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    });
  }

  drawHills(theme) {
    const context = this.context;
    context.fillStyle = `${theme.hill}bb`;
    context.beginPath();
    context.moveTo(0, GAME_HEIGHT - GROUND_HEIGHT);
    for (let x = 0; x <= GAME_WIDTH + 8; x += 8) {
      const shifted = x + this.backgroundOffset * 0.23;
      const y = 438 + Math.sin(shifted * 0.014) * 23 + Math.sin(shifted * 0.031) * 12;
      context.lineTo(x, y);
    }
    context.lineTo(GAME_WIDTH, GAME_HEIGHT);
    context.lineTo(0, GAME_HEIGHT);
    context.fill();
  }

  drawGates(game, theme) {
    const context = this.context;
    game.gates.forEach((gate) => {
      const upperEnd = gate.gapY - gate.gap / 2;
      const lowerStart = gate.gapY + gate.gap / 2;
      context.fillStyle = '#10242a44';
      context.fillRect(gate.x + 7, 0, gate.width, upperEnd);
      context.fillRect(gate.x + 7, lowerStart, gate.width, GAME_HEIGHT - lowerStart);
      const pipeGradient = context.createLinearGradient(gate.x, 0, gate.x + gate.width, 0);
      pipeGradient.addColorStop(0, '#00000033');
      pipeGradient.addColorStop(0.32, '#ffffff36');
      pipeGradient.addColorStop(0.7, '#ffffff08');
      pipeGradient.addColorStop(1, '#0000002a');
      context.fillStyle = theme.pipe;
      context.fillRect(gate.x, 0, gate.width, upperEnd);
      context.fillRect(gate.x, lowerStart, gate.width, GAME_HEIGHT - lowerStart);
      context.fillStyle = pipeGradient;
      context.fillRect(gate.x, 0, gate.width, upperEnd);
      context.fillRect(gate.x, lowerStart, gate.width, GAME_HEIGHT - lowerStart);
      context.fillStyle = theme.pipe;
      context.fillRect(gate.x - 5, upperEnd - 19, gate.width + 10, 19);
      context.fillRect(gate.x - 5, lowerStart, gate.width + 10, 19);
      context.fillStyle = '#ffffff30';
      context.fillRect(gate.x - 5, upperEnd - 19, gate.width + 10, 3);
      context.fillRect(gate.x - 5, lowerStart, gate.width + 10, 3);
    });
  }

  drawCoins(game) {
    const context = this.context;
    game.coins.forEach((coin) => {
      context.save();
      context.translate(coin.x, coin.y);
      context.rotate(Math.sin(this.time * 4 + coin.x) * 0.15);
      context.fillStyle = '#f9bd4b';
      context.strokeStyle = '#fff2bd';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(0, 0, 9, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.fillStyle = '#fff8d7';
      context.font = 'bold 12px system-ui';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText('✦', 0, 0.5);
      context.restore();
    });
  }

  drawBird(game) {
    const context = this.context;
    context.save();
    context.translate(BIRD_X, game.bird.y);
    context.rotate(Math.max(-0.45, Math.min(0.45, game.bird.velocity / 850)));
    context.shadowColor = '#27354a55';
    context.shadowBlur = 12;
    context.shadowOffsetY = 5;
    this.drawBirdBody(game, 17, 15);
    context.shadowColor = 'transparent';
    context.fillStyle = '#e89442';
    context.beginPath();
    context.ellipse(-7, 5 + Math.sin(this.time * 14) * 2, 8, 5, -0.3, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#fff';
    context.beginPath();
    context.arc(6, -5, 5.3, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#263247';
    context.beginPath();
    context.arc(7.5, -5, 2.2, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#e77b43';
    context.beginPath();
    context.moveTo(13, -1);
    context.lineTo(26, 3);
    context.lineTo(13, 7);
    context.closePath();
    context.fill();
    context.restore();
  }

  drawPreviewBird(game) {
    const context = this.context;
    const y = 340 + Math.sin(this.time * 2) * 13;
    context.save();
    context.translate(BIRD_X, y);
    context.rotate(-0.12);
    context.shadowColor = '#24314944';
    context.shadowBlur = 18;
    this.drawBirdBody(game, 18, 16);
    context.shadowBlur = 0;
    context.fillStyle = '#e77b43';
    context.beginPath();
    context.moveTo(14, -2);
    context.lineTo(28, 3);
    context.lineTo(14, 8);
    context.fill();
    context.fillStyle = '#fff';
    context.beginPath();
    context.arc(6, -5, 5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#263247';
    context.beginPath();
    context.arc(7, -5, 2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  drawBirdBody(game, width, height) {
    const context = this.context;
    context.beginPath();
    context.ellipse(0, 0, width, height, 0, 0, Math.PI * 2);
    if (game.avatarImage) {
      context.save();
      context.clip();
      context.drawImage(game.avatarImage, -width, -height, width * 2, height * 2);
      context.restore();
      context.strokeStyle = '#fff';
      context.lineWidth = 2;
      context.stroke();
    } else {
      context.fillStyle = game.skinColor;
      context.fill();
    }
  }

  drawGround(theme) {
    const context = this.context;
    const top = GAME_HEIGHT - GROUND_HEIGHT;
    context.fillStyle = theme.ground;
    context.fillRect(0, top, GAME_WIDTH, GROUND_HEIGHT);
    context.fillStyle = '#ffffff25';
    context.fillRect(0, top, GAME_WIDTH, 4);
    context.fillStyle = '#ffffff13';
    for (let x = -(this.backgroundOffset % 36); x < GAME_WIDTH; x += 36) {
      context.beginPath();
      context.moveTo(x, top + 8);
      context.lineTo(x + 16, top + 8);
      context.lineTo(x + 34, GAME_HEIGHT);
      context.lineTo(x + 18, GAME_HEIGHT);
      context.fill();
    }
  }
}