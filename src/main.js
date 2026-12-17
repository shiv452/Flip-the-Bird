import './styles.css';
import { AudioManager } from './audio.js';
import { CHALLENGES, GAME_HEIGHT, GAME_WIDTH, MODE_NOTES, SKINS } from './config.js';
import { Game } from './game.js';
import { Renderer } from './renderer.js';
import { storage } from './storage.js';

const $ = (selector) => document.querySelector(selector);
const introSplash = $('#intro-splash');
const introSkip = $('#intro-skip');
const canvas = $('#game-canvas');
const context = canvas.getContext('2d');
const audio = new AudioManager();
const elements = {
  overlay: $('#game-overlay'),
  modalEyebrow: $('#modal-eyebrow'),
  modalTitle: $('#modal-title'),
  modalCopy: $('#modal-copy'),
  modalBest: $('#modal-best'),
  modalBestValue: $('#modal-best-value'),
  modalFootnote: $('#modal-footnote'),
  play: $('#play-button'),
  pause: $('#pause-button'),
  score: $('#score-value'),
  level: $('#level-value'),
  runCoins: $('#run-coins'),
  best: $('#best-score'),
  bank: $('#coin-bank'),
  sound: $('#sound-toggle'),
  difficulty: $('#difficulty-select'),
  modeNote: $('#mode-note'),
  challengeSelect: $('#challenge-select'),
  challengeNote: $('#challenge-note'),
  challengeStart: $('#challenge-start'),
  skinGrid: $('#skin-grid'),
  shopCoins: $('#shop-coins'),
  avatarUpload: $('#avatar-upload'),
  avatarPreview: $('#avatar-preview'),
  avatarRemove: $('#avatar-remove'),
  challengeProgress: $('#challenge-progress'),
  challengeProgressLabel: $('#challenge-progress-label'),
  challengeProgressBar: $('#challenge-progress-bar'),
};

const game = new Game({ context, audio, onChange: handleGameChange });
const renderer = new Renderer(context);
game.best = storage.getBest();
game.bank = storage.getCoins();
game.skin = storage.getEquippedSkin();
game.ownedSkins = storage.getOwnedSkins();
game.completedChallenges = storage.getCompletedChallenges();
game.unlockedChallenge = Math.min(CHALLENGES.length, storage.getUnlockedChallenge());
audio.enabled = storage.getSound();
elements.difficulty.value = storage.getMode();
game.setMode(elements.difficulty.value);
game.skinColor = SKINS.find(({ id }) => id === game.skin)?.color ?? SKINS[0].color;
elements.modeNote.textContent = MODE_NOTES[game.mode];
elements.sound.textContent = audio.enabled ? '♪' : '♪̸';
elements.sound.classList.toggle('is-muted', !audio.enabled);
elements.sound.setAttribute('aria-label', audio.enabled ? 'Turn sound off' : 'Turn sound on');
renderStats(game.getStats());
renderChallengeOptions();
renderSkins();
loadAvatar(storage.getAvatar());

function renderStats(stats) {
  elements.score.textContent = stats.score;
  elements.level.textContent = String(stats.level).padStart(2, '0');
  elements.runCoins.textContent = stats.runCoins;
  elements.best.textContent = stats.best;
  elements.bank.textContent = stats.bank;
  elements.modalBestValue.textContent = stats.best;
  elements.shopCoins.textContent = stats.bank;
  const challenge = stats.challenge;
  elements.challengeProgress.hidden = !challenge;
  if (challenge) {
    const progress = challenge.goalType === 'coins' ? stats.runCoins : stats.score;
    const unit = challenge.goalType === 'coins' ? 'coins' : 'gates';
    elements.challengeProgressLabel.textContent = `${challenge.title} · ${Math.min(progress, challenge.goal)} / ${challenge.goal} ${unit}`;
    elements.challengeProgressBar.style.width = `${Math.min(100, (progress / challenge.goal) * 100)}%`;
  }
}

function showOverlay(kind, stats) {
  elements.overlay.hidden = false;
  elements.modalBest.hidden = kind === 'running';
  elements.pause.hidden = kind !== 'running';
  if (kind === 'menu') {
    elements.modalEyebrow.textContent = 'A tiny bird. A big adventure.';
    elements.modalTitle.textContent = 'Flip the Bird';
    elements.modalCopy.textContent = 'Tap to flip gravity. Slip through the gates and see how far you can fly.';
    elements.play.innerHTML = '<span>Start flying</span><span aria-hidden="true">↗</span>';
    elements.modalFootnote.textContent = 'Tap / click or press Space to flap';
  } else if (kind === 'paused') {
    elements.modalEyebrow.textContent = 'Take a breath';
    elements.modalTitle.textContent = 'Flight paused';
    elements.modalCopy.textContent = `You are on level ${stats.level}. Your flight will be right where you left it.`;
    elements.play.innerHTML = '<span>Resume flight</span><span aria-hidden="true">↗</span>';
    elements.modalFootnote.textContent = 'Press Esc to get back in the air';
  } else if (kind === 'gameover') {
    elements.modalEyebrow.textContent = stats.score > 0 && stats.score >= stats.best ? 'A new personal best!' : 'Every landing is a new takeoff';
    elements.modalTitle.textContent = stats.challenge ? 'Challenge retry' : 'Nice flying!';
    elements.modalCopy.textContent = `You passed ${stats.score} ${stats.score === 1 ? 'gate' : 'gates'} and picked up ${stats.runCoins} ${stats.runCoins === 1 ? 'coin' : 'coins'}.${stats.challenge ? ` ${stats.challenge.description}` : ' Give it another go?'}`;
    elements.play.innerHTML = '<span>Fly again</span><span aria-hidden="true">↗</span>';
    elements.modalFootnote.textContent = 'Your coins have been added to the bank';
  } else if (kind === 'completed') {
    elements.modalEyebrow.textContent = 'Challenge completed';
    elements.modalTitle.textContent = 'Beautiful flying!';
    elements.modalCopy.textContent = `You finished “${stats.challenge.title}” and earned ${stats.challenge.reward} bonus coins. ${stats.challengeComplete ? 'The next level is now unlocked.' : ''}`;
    elements.play.innerHTML = '<span>Continue journey</span><span aria-hidden="true">↗</span>';
    elements.modalFootnote.textContent = 'Progress and rewards saved on this device';
  }
}

function renderChallengeOptions() {
  const completed = new Set(game.completedChallenges);
  elements.challengeSelect.replaceChildren();
  CHALLENGES.forEach((challenge) => {
    const option = document.createElement('option');
    option.value = String(challenge.id);
    const mark = completed.has(challenge.id) ? '✓ ' : challenge.id > game.unlockedChallenge ? '🔒 ' : '';
    option.textContent = `${mark}Level ${String(challenge.id).padStart(2, '0')} · ${challenge.title}`;
    option.disabled = challenge.id > game.unlockedChallenge;
    elements.challengeSelect.append(option);
  });
  const currentlySelected = Number(elements.challengeSelect.value);
  const selected = currentlySelected > 0 && currentlySelected <= game.unlockedChallenge
    ? currentlySelected
    : Math.min(game.unlockedChallenge, CHALLENGES.length);
  elements.challengeSelect.value = String(selected || 1);
  updateChallengeNote();
}

function updateChallengeNote() {
  const challenge = CHALLENGES.find(({ id }) => id === Number(elements.challengeSelect.value)) ?? CHALLENGES[0];
  const isComplete = game.completedChallenges.includes(challenge.id);
  const objective = challenge.goalType === 'coins' ? `${challenge.goal} coins` : `${challenge.goal} gates`;
  elements.challengeNote.textContent = `${challenge.description} ${objective} · ${challenge.reward} bonus coins · ${MODE_NOTES[challenge.mode]}${isComplete ? ' Completed ✓' : ''}`;
  elements.challengeStart.disabled = challenge.id > game.unlockedChallenge;
}

function renderSkins() {
  elements.skinGrid.replaceChildren();
  SKINS.forEach((skin) => {
    const owned = game.ownedSkins.includes(skin.id);
    const equipped = game.skin === skin.id;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `skin-tile${equipped ? ' equipped' : ''}`;
    tile.setAttribute('aria-label', `${skin.name}, ${equipped ? 'equipped' : owned ? 'equip' : `costs ${skin.price} coins`}`);
    tile.innerHTML = `<span class="skin-swatch" style="background:${skin.color}"></span><span>${skin.name}</span><span class="skin-cost">${equipped ? 'Equipped' : owned ? 'Wear' : `🪙 ${skin.price}`}</span>`;
    tile.addEventListener('click', () => {
      if (!owned) {
        if (game.bank < skin.price) return;
        game.bank -= skin.price;
        game.ownedSkins.push(skin.id);
        storage.setCoins(game.bank);
        storage.setOwnedSkins(game.ownedSkins);
      }
      game.skin = skin.id;
      game.skinColor = skin.color;
      storage.setEquippedSkin(skin.id);
      renderStats(game.getStats());
      renderSkins();
    });
    elements.skinGrid.append(tile);
  });
}

function loadAvatar(source) {
  if (!source) {
    game.avatarImage = null;
    elements.avatarPreview.hidden = true;
    elements.avatarRemove.hidden = true;
    return;
  }
  const image = new Image();
  image.onload = () => {
    game.avatarImage = image;
    elements.avatarPreview.src = source;
    elements.avatarPreview.hidden = false;
    elements.avatarRemove.hidden = false;
  };
  image.onerror = () => {
    storage.setAvatar('');
    loadAvatar('');
  };
  image.src = source;
}

function cropAvatar(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      const size = 256;
      const side = Math.min(image.naturalWidth, image.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext('2d');
      context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That image could not be opened. Please choose another one.'));
    };
    image.src = url;
  });
}

function handleGameChange(state, stats) {
  renderStats(stats);
  if (state === 'stats') return;
  if (state === 'running') {
    elements.overlay.hidden = true;
    elements.pause.hidden = false;
  } else {
    elements.pause.hidden = true;
    showOverlay(state, stats);
  }
  if (state === 'completed') {
    const levelId = stats.challenge.id;
    if (!game.completedChallenges.includes(levelId)) game.completedChallenges.push(levelId);
    game.unlockedChallenge = Math.max(game.unlockedChallenge, Math.min(CHALLENGES.length, levelId + 1));
    storage.setCompletedChallenges(game.completedChallenges);
    storage.setUnlockedChallenge(game.unlockedChallenge);
    storage.setBest(stats.best);
    storage.setCoins(stats.bank);
    renderChallengeOptions();
    if (levelId < CHALLENGES.length) elements.challengeSelect.value = String(levelId + 1);
    updateChallengeNote();
    renderSkins();
  }
  if (state === 'gameover') {
    storage.setBest(stats.best);
    storage.setCoins(stats.bank);
  }
}

function continueGame() {
  if (game.state === 'paused') {
    game.pause();
  } else if (game.state === 'completed') {
    const next = CHALLENGES.find(({ id }) => id === (game.challenge?.id ?? CHALLENGES.length) + 1);
    game.start(next ?? null);
  } else {
    game.start(game.state === 'gameover' ? game.challenge : null);
  }
}

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = GAME_WIDTH * ratio;
  canvas.height = GAME_HEIGHT * ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

let lastFrame = 0;
function frame(timestamp) {
  const delta = lastFrame ? (timestamp - lastFrame) / 1000 : 0;
  lastFrame = timestamp;
  game.update(delta);
  renderer.render(game, Math.min(delta, 0.05));
  requestAnimationFrame(frame);
}

let introDismissed = false;
let introTimer;
function dismissIntro() {
  if (introDismissed) return;
  introDismissed = true;
  window.clearTimeout(introTimer);
  introSplash.classList.add('is-leaving');
  document.body.classList.remove('intro-active');
  window.setTimeout(() => introSplash.remove(), 900);
}

document.body.classList.add('intro-active');
introTimer = window.setTimeout(dismissIntro, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : 2700);
introSkip.addEventListener('click', dismissIntro);
introSplash.addEventListener('pointerdown', (event) => {
  if (event.target !== introSkip) dismissIntro();
});

elements.play.addEventListener('click', continueGame);

elements.pause.addEventListener('click', () => game.pause());
elements.sound.addEventListener('click', () => {
  audio.enabled = !audio.enabled;
  storage.setSound(audio.enabled);
  elements.sound.textContent = audio.enabled ? '♪' : '♪̸';
  elements.sound.classList.toggle('is-muted', !audio.enabled);
  elements.sound.setAttribute('aria-label', audio.enabled ? 'Turn sound off' : 'Turn sound on');
});

elements.difficulty.addEventListener('change', (event) => {
  game.setMode(event.target.value);
  storage.setMode(game.mode);
  elements.modeNote.textContent = MODE_NOTES[game.mode];
});

elements.challengeSelect.addEventListener('change', updateChallengeNote);
elements.challengeStart.addEventListener('click', () => {
  const challenge = CHALLENGES.find(({ id }) => id === Number(elements.challengeSelect.value));
  if (challenge && challenge.id <= game.unlockedChallenge) game.start(challenge);
});

elements.avatarUpload.addEventListener('change', async (event) => {
  const [file] = event.target.files ?? [];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    elements.avatarUpload.value = '';
    return;
  }
  try {
    const avatar = await cropAvatar(file);
    storage.setAvatar(avatar);
    loadAvatar(avatar);
  } catch (error) {
    elements.challengeNote.textContent = error.message;
  }
  elements.avatarUpload.value = '';
});

elements.avatarRemove.addEventListener('click', () => {
  storage.setAvatar('');
  loadAvatar('');
});

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  game.flip();
});

window.addEventListener('keydown', (event) => {
  if (!introDismissed) {
    event.preventDefault();
    dismissIntro();
    return;
  }
  if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'ArrowDown') {
    event.preventDefault();
    if (game.state === 'running') game.flip();
    else if (game.state === 'menu' || game.state === 'gameover' || game.state === 'completed') continueGame();
  } else if (event.code === 'Escape' && (game.state === 'running' || game.state === 'paused')) {
    game.pause();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'running') game.pause();
});

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
showOverlay('menu', game.getStats());
requestAnimationFrame(frame);