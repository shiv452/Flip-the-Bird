import assert from 'node:assert/strict';
import test from 'node:test';
import { CHALLENGES } from '../src/config.js';
import { Game } from '../src/game.js';

function createGame() {
  const changes = [];
  const game = new Game({
    context: {},
    audio: { flap() {}, collect() {}, score() {}, crash() {} },
    onChange: (state, stats) => changes.push({ state, stats }),
  });
  return { game, changes };
}

test('a gate challenge completes at its target and grants its bonus once', () => {
  const { game, changes } = createGame();
  game.bank = 4;
  game.start(CHALLENGES[0]);
  game.score = CHALLENGES[0].goal;

  assert.equal(game.checkChallenge(), true);
  assert.equal(game.state, 'completed');
  assert.equal(game.bank, 4 + CHALLENGES[0].reward);
  assert.equal(changes.at(-1).state, 'completed');
  assert.equal(game.checkChallenge(), false);
  assert.equal(game.bank, 4 + CHALLENGES[0].reward);
});

test('a coin challenge pays the run coins and challenge reward', () => {
  const { game } = createGame();
  const challenge = CHALLENGES.find(({ goalType }) => goalType === 'coins');
  game.bank = 9;
  game.start(challenge);
  game.runCoins = challenge.goal;

  assert.equal(game.checkChallenge(), true);
  assert.equal(game.bank, 9 + challenge.goal + challenge.reward);
  assert.equal(game.getStats().challengeComplete, true);
});

test('challenge stays active until its objective is met', () => {
  const { game } = createGame();
  game.start(CHALLENGES[0]);
  game.score = CHALLENGES[0].goal - 1;

  assert.equal(game.checkChallenge(), false);
  assert.equal(game.state, 'running');
});