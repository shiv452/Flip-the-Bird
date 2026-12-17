const KEYS = {
  best: 'flip-bird:best',
  coins: 'flip-bird:coins',
  sound: 'flip-bird:sound',
  mode: 'flip-bird:mode',
  unlockedChallenge: 'flip-bird:unlocked-challenge',
  completedChallenges: 'flip-bird:completed-challenges',
  ownedSkins: 'flip-bird:owned-skins',
  equippedSkin: 'flip-bird:equipped-skin',
  avatar: 'flip-bird:avatar',
};

function read(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // The game remains playable when browser storage is unavailable.
  }
}

function readArray(key, fallback) {
  try {
    const value = JSON.parse(read(key, JSON.stringify(fallback)));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export const storage = {
  getBest: () => Number(read(KEYS.best, 0)) || 0,
  setBest: (score) => write(KEYS.best, score),
  getCoins: () => Number(read(KEYS.coins, 0)) || 0,
  setCoins: (coins) => write(KEYS.coins, coins),
  getSound: () => read(KEYS.sound, 'on') === 'on',
  setSound: (enabled) => write(KEYS.sound, enabled ? 'on' : 'off'),
  getMode: () => read(KEYS.mode, 'classic'),
  setMode: (mode) => write(KEYS.mode, mode),
  getUnlockedChallenge: () => Math.max(1, Number(read(KEYS.unlockedChallenge, 1)) || 1),
  setUnlockedChallenge: (level) => write(KEYS.unlockedChallenge, level),
  getCompletedChallenges: () => readArray(KEYS.completedChallenges, []),
  setCompletedChallenges: (levels) => write(KEYS.completedChallenges, JSON.stringify(levels)),
  getOwnedSkins: () => readArray(KEYS.ownedSkins, ['sunny']),
  setOwnedSkins: (skins) => write(KEYS.ownedSkins, JSON.stringify(skins)),
  getEquippedSkin: () => read(KEYS.equippedSkin, 'sunny'),
  setEquippedSkin: (skin) => write(KEYS.equippedSkin, skin),
  getAvatar: () => read(KEYS.avatar, ''),
  setAvatar: (avatar) => write(KEYS.avatar, avatar),
};