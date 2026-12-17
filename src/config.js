export const GAME_WIDTH = 360;
export const GAME_HEIGHT = 640;
export const GROUND_HEIGHT = 62;
export const BIRD_X = 82;
export const BIRD_RADIUS = 13;

export const MODES = {
  easy: { label: 'Easygoing', speed: 150, gap: 194, gravity: 1320 },
  classic: { label: 'Classic', speed: 178, gap: 174, gravity: 1480 },
  hard: { label: 'High stakes', speed: 205, gap: 150, gravity: 1640 },
};

export const THEMES = [
  { name: 'Golden Hour', sky: ['#9bd8f2', '#f4d9a8'], hill: '#8bbf91', pipe: '#338b68', ground: '#477653', sun: '#fff3c4' },
  { name: 'Blue Hour', sky: ['#182a59', '#74599b'], hill: '#354675', pipe: '#45c6b0', ground: '#273653', sun: '#f6e5ad' },
  { name: 'Citrus Sky', sky: ['#f69d70', '#f4c66b'], hill: '#9a7958', pipe: '#5d9d4c', ground: '#65553d', sun: '#fff0bd' },
  { name: 'Moon Garden', sky: ['#202b48', '#58738b'], hill: '#405d62', pipe: '#c4aa65', ground: '#304449', sun: '#f7f0d7' },
];

export const MODE_NOTES = {
  easy: 'More room to breathe. Great for finding your rhythm.',
  classic: 'The original challenge. Smooth pace, fair gaps.',
  hard: 'Tighter gates and a faster pace. Bring your A-game.',
};

export const CHALLENGES = [
  { id: 1, title: 'First Flight', goalType: 'score', goal: 3, reward: 15, mode: 'easy', description: 'Pass 3 gates to earn your wings.' },
  { id: 2, title: 'Coin Collector', goalType: 'coins', goal: 3, reward: 20, mode: 'easy', description: 'Pick up 3 coins in a single flight.' },
  { id: 3, title: 'Finding Your Rhythm', goalType: 'score', goal: 6, reward: 25, mode: 'classic', description: 'Fly through 6 gates without crashing.' },
  { id: 4, title: 'Pocket Change', goalType: 'coins', goal: 5, reward: 30, mode: 'classic', description: 'Collect 5 coins before landing.' },
  { id: 5, title: 'Above the Clouds', goalType: 'score', goal: 10, reward: 35, mode: 'classic', description: 'Pass 10 gates in one run.' },
  { id: 6, title: 'Golden Flight', goalType: 'coins', goal: 7, reward: 45, mode: 'hard', description: 'Collect 7 coins on High Stakes.' },
  { id: 7, title: 'The Long Haul', goalType: 'score', goal: 15, reward: 55, mode: 'hard', description: 'Make it through 15 gates on High Stakes.' },
  { id: 8, title: 'Bird of a Feather', goalType: 'coins', goal: 10, reward: 70, mode: 'hard', description: 'Gather 10 coins in one flight.' },
  { id: 9, title: 'Storm Chaser', goalType: 'score', goal: 22, reward: 90, mode: 'hard', description: 'Pass 22 gates without a second chance.' },
  { id: 10, title: 'Legend of the Sky', goalType: 'score', goal: 30, reward: 125, mode: 'hard', description: 'Complete 30 gates to become a sky legend.' },
];

export const SKINS = [
  { id: 'sunny', name: 'Sunny', color: '#f4bd4e', price: 0 },
  { id: 'berry', name: 'Berry', color: '#e98191', price: 35 },
  { id: 'mint', name: 'Mint', color: '#69c5aa', price: 55 },
  { id: 'sky', name: 'Sky', color: '#70b7e8', price: 75 },
  { id: 'lilac', name: 'Lilac', color: '#a995df', price: 95 },
  { id: 'ember', name: 'Ember', color: '#ed8b55', price: 120 },
];