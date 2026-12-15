// Staged screenshot scenes (?shot=cover|market|title|win). Each stages a
// real game state through the same startLevel/markAt path a player uses,
// then freezes the clock so the render is stable for the camera.
import { LEVELS } from './scenes.js';

export function stageShot(state, api) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!shot) return;
  api.sound.setMuted(true);

  const findSome = (indexes) => {
    const lv = LEVELS[state.levelIndex];
    for (const i of indexes) {
      const d = lv.diffs[i];
      if (d) api.markAt(0, d.x, d.y);
    }
  };

  if (shot === 'title') {
    api.progress.unlocked = 3;
    api.progress.stars = { harbor: 3, greenhouse: 2, market: 1 };
    state.screen = 'title';
  } else if (shot === 'market') {
    api.progress.difficulty = 'keen';
    api.startLevel(2);
    findSome([0, 3, 5]);
    state.game.timeLeft = 187;
    state.game.score = 640;
    state.game.streak = 3;
    state.hover = { side: 1, x: 477, y: 150 };
    state.message = 'Found: the middle awning. 4 to go.';
  } else if (shot === 'win') {
    api.progress.difficulty = 'keen';
    api.startLevel(3);
    findSome(LEVELS[3].diffs.map((_, i) => i));
    state.game.timeLeft = 142;
    state.game.mistakes = 1;
    state.message = 'Every difference found.';
  } else {
    // cover: harbor mid game, four ringed, six still hiding
    api.progress.difficulty = 'keen';
    api.startLevel(0);
    findSome([0, 2, 4, 8]);
    state.game.timeLeft = 214;
    state.game.score = 780;
    state.game.streak = 4;
    state.hover = { side: 0, x: 418, y: 66 };
    state.message = 'Found: the dock cat. 6 to go.';
  }
  // Settle animations: markers at rest, no stray popups, frozen clock.
  state.now = 100;
  state.messageAt = 99;
  for (const m of state.markers) m.at = 90;
  state.popups = [];
  state.particles = [];
  state.wrongMarks = [];
  state.frozen = true;
}
