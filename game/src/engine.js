// Twin Tales: pure game rules. No DOM here, so Node can test every rule.
// A level is a list of differences in panel space (580 x 540). Each side
// of the pair is drawn from the same scene painter; the right side applies
// every difference, the left side applies none.

export const PANEL_W = 580;
export const PANEL_H = 540;

export const DIFFICULTIES = {
  cozy:   { id: 'cozy',   name: 'Cozy',   seconds: 420, hints: 5, wrongPenalty: 5,  radiusScale: 1.25, scoreMul: 1 },
  keen:   { id: 'keen',   name: 'Keen',   seconds: 300, hints: 3, wrongPenalty: 10, radiusScale: 1.0,  scoreMul: 1.5 },
  eagle:  { id: 'eagle',  name: 'Eagle',  seconds: 210, hints: 2, wrongPenalty: 15, radiusScale: 0.8,  scoreMul: 2.25 },
};

export function createGame(level, difficultyId = 'keen') {
  const diff = DIFFICULTIES[difficultyId] || DIFFICULTIES.keen;
  return {
    levelId: level.id,
    difficulty: diff.id,
    total: level.diffs.length,
    found: new Set(),
    mistakes: 0,
    hintsLeft: diff.hints,
    hintsUsed: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: diff.seconds,
    elapsed: 0,
    status: 'playing', // playing | won | lost
    lastFindAt: -99,
  };
}

export function remaining(game) {
  return game.total - game.found.size;
}

// Hit test a click in panel space against the differences not yet found.
// Returns the difference object, or null. Nearest centre wins when radii
// overlap, so a click between two close differences marks the closer one.
export function hitDifference(level, game, x, y) {
  const scale = (DIFFICULTIES[game.difficulty] || DIFFICULTIES.keen).radiusScale;
  let best = null;
  let bestDist = Infinity;
  for (const d of level.diffs) {
    if (game.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r * scale && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

// Apply a click. Returns { kind: 'found'|'wrong'|'done', diff?, points? }.
export function applyClick(level, game, x, y) {
  if (game.status !== 'playing') return { kind: 'done' };
  const diff = DIFFICULTIES[game.difficulty];
  const hit = hitDifference(level, game, x, y);
  if (hit) {
    game.found.add(hit.id);
    // Quick finds in a row build a streak; a gap over 20 seconds cools it.
    game.streak = game.elapsed - game.lastFindAt <= 20 ? game.streak + 1 : 1;
    game.lastFindAt = game.elapsed;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const points = Math.round((100 + 25 * (game.streak - 1)) * diff.scoreMul);
    game.score += points;
    if (game.found.size >= game.total) {
      game.status = 'won';
      game.score += Math.round(game.timeLeft * 2 * diff.scoreMul);
      game.score += game.hintsLeft * 50;
    }
    return { kind: 'found', diff: hit, points };
  }
  game.mistakes += 1;
  game.streak = 0;
  game.timeLeft = Math.max(0, game.timeLeft - diff.wrongPenalty);
  game.score = Math.max(0, game.score - 40);
  if (game.timeLeft <= 0) game.status = 'lost';
  return { kind: 'wrong', penalty: diff.wrongPenalty };
}

export function tick(game, dt) {
  if (game.status !== 'playing') return game.status;
  game.elapsed += dt;
  game.timeLeft = Math.max(0, game.timeLeft - dt);
  if (game.timeLeft <= 0) game.status = 'lost';
  return game.status;
}

// Spend a hint: returns an unfound difference to pulse, or null.
export function useHint(level, game, pick = Math.random) {
  if (game.status !== 'playing' || game.hintsLeft <= 0) return null;
  const open = level.diffs.filter((d) => !game.found.has(d.id));
  if (!open.length) return null;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 75);
  return open[Math.min(open.length - 1, Math.floor(pick() * open.length))];
}

// 1 to 3 stars for a finished level. Speed, accuracy and saved hints count.
export function starRating(game) {
  if (game.status !== 'won') return 0;
  const diff = DIFFICULTIES[game.difficulty];
  const timeFrac = game.timeLeft / diff.seconds;
  let stars = 1;
  if (game.mistakes <= 3 && timeFrac > 0.25) stars = 2;
  if (game.mistakes <= 1 && game.hintsUsed === 0 && timeFrac > 0.45) stars = 3;
  return stars;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Progress persistence shape: { stars: {levelId: n}, best: {levelId: score},
// unlocked: highest level index reachable, difficulty, muted }
export function defaultProgress() {
  return { stars: {}, best: {}, unlocked: 0, difficulty: 'keen', muted: false };
}

export function recordWin(progress, levelIndex, levelId, game) {
  const stars = starRating(game);
  progress.stars[levelId] = Math.max(progress.stars[levelId] || 0, stars);
  progress.best[levelId] = Math.max(progress.best[levelId] || 0, game.score);
  progress.unlocked = Math.max(progress.unlocked, levelIndex + 1);
  return progress;
}
