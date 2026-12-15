// Twin Tales: a spot the difference game. Two near identical pictures,
// click either one to ring a difference on both. Four illustrated scenes,
// three difficulties, hints, streaks, stars and a mirror cursor that
// shows the same spot in both pictures at once.
import { LEVELS } from './scenes.js';
import {
  DIFFICULTIES, createGame, applyClick, tick, useHint, remaining,
  starRating, formatClock, defaultProgress, recordWin, PANEL_W, PANEL_H,
} from './engine.js';
import { SoundBank } from './audio.js';
import { stageShot } from './shots.js';

const W = 1280, H = 800;
const PANELS = [{ x: 28, y: 122 }, { x: 672, y: 122 }];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const statusEl = document.getElementById('status');

const sound = new SoundBank();
let progress = loadProgress();
sound.setMuted(progress.muted);

const state = {
  screen: 'title', // title | play
  levelIndex: 0,
  game: null,
  paused: false,
  help: false,
  hover: null, // {side, x, y} in panel space
  cursor: { side: 0, x: 290, y: 270, active: false },
  markers: [], // {diff, at} for the ring animation
  wrongMarks: [], // {side, x, y, at}
  popups: [], // {x, y, text, at, color} in canvas space
  particles: [],
  hintMark: null, // {diff, at}
  shake: 0,
  message: '',
  messageAt: 0,
  now: 0,
  frozen: false,
  buttons: [],
  lastTickSecond: -1,
};

function loadProgress() {
  try {
    const raw = localStorage.getItem('twin-tales-progress');
    if (raw) return { ...defaultProgress(), ...JSON.parse(raw) };
  } catch { /* private mode: play without saving */ }
  return defaultProgress();
}
function saveProgress() {
  try { localStorage.setItem('twin-tales-progress', JSON.stringify(progress)); } catch { /* ignore */ }
}
function level() { return LEVELS[state.levelIndex]; }
function announce(msg) { if (statusEl) statusEl.textContent = msg; }

function startLevel(index) {
  state.levelIndex = index;
  state.game = createGame(level(), progress.difficulty);
  state.screen = 'play';
  state.paused = false;
  state.help = false;
  state.markers = [];
  state.wrongMarks = [];
  state.popups = [];
  state.particles = [];
  state.hintMark = null;
  state.cursor = { side: 0, x: 290, y: 270, active: false };
  state.message = `Find ${state.game.total} differences. Click either picture.`;
  state.messageAt = state.now;
  state.lastTickSecond = -1;
  announce(`${level().name}. Find ${state.game.total} differences.`);
  sound.ensure(); sound.startMusic();
}

function markAt(side, x, y) {
  const game = state.game;
  if (!game || game.status !== 'playing' || state.paused || state.help) return;
  const result = applyClick(level(), game, x, y);
  const px = PANELS[side].x + x, py = PANELS[side].y + y;
  if (result.kind === 'found') {
    state.markers.push({ diff: result.diff, at: state.now });
    state.popups.push({ x: px, y: py - 34, text: `+${result.points}`, at: state.now, color: '#ffd166' });
    burst(PANELS[0].x + result.diff.x, PANELS[0].y + result.diff.y);
    burst(PANELS[1].x + result.diff.x, PANELS[1].y + result.diff.y);
    if (state.hintMark && state.hintMark.diff.id === result.diff.id) state.hintMark = null;
    state.message = remaining(game) === 0
      ? 'Every difference found.'
      : `Found: ${result.diff.label}. ${remaining(game)} to go.`;
    state.messageAt = state.now;
    sound.found(game.streak);
    announce(state.message);
    if (game.status === 'won') {
      recordWin(progress, state.levelIndex, level().id, game);
      saveProgress();
      sound.win();
    }
  } else if (result.kind === 'wrong') {
    state.wrongMarks.push({ side, x, y, at: state.now });
    state.shake = state.now;
    state.popups.push({ x: px, y: py - 30, text: `-${result.penalty}s`, at: state.now, color: '#ff8a8a' });
    state.message = `Not a difference. Minus ${result.penalty} seconds.`;
    state.messageAt = state.now;
    sound.wrong();
    announce(state.message);
    if (game.status === 'lost') sound.lose();
  }
}

function burst(x, y) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 40 + Math.random() * 90;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      at: state.now, life: 0.7 + Math.random() * 0.4,
      color: ['#ffd166', '#7bd3c4', '#f4a6c0', '#ffffff'][i % 4],
    });
  }
}

function askHint() {
  const game = state.game;
  if (!game || game.status !== 'playing' || state.paused) return;
  const diff = useHint(level(), game);
  if (diff) {
    state.hintMark = { diff, at: state.now };
    state.message = `Hint: look for ${diff.label}.`;
    sound.hint();
  } else {
    state.message = 'No hints left. Trust your eyes.';
    sound.wrong();
  }
  state.messageAt = state.now;
  announce(state.message);
}

/* ---------------- drawing helpers ---------------- */
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(str, x, y, size, color, align = 'center', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function bgGradient() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b1738'); g.addColorStop(0.6, '#241d47'); g.addColorStop(1, '#171233');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint stars and a vignette so panels glow
  let s = 1234567;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.12 + rnd() * 0.4;
    ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, 1 + rnd() * 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function button(id, x, y, w, h, label, opts = {}) {
  const { fill = '#3a2f66', color = '#f4eedd', size = 17, disabled = false } = opts;
  const hovered = state.mouse && state.mouse.x >= x && state.mouse.x <= x + w
    && state.mouse.y >= y && state.mouse.y <= y + h && !disabled;
  rr(x, y, w, h, 12);
  ctx.fillStyle = disabled ? '#2a2450' : hovered ? '#55469a' : fill;
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffd166' : 'rgba(244,238,221,0.35)';
  ctx.lineWidth = hovered ? 2.4 : 1.6; ctx.stroke();
  txt(label, x + w / 2, y + h / 2 + 1, size, disabled ? '#8d86b3' : color);
  if (!disabled) state.buttons.push({ id, x, y, w, h });
}
function star(x, y, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#ffd166' : 'rgba(244,238,221,0.18)';
  ctx.fill();
  if (filled) { ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 1.6; ctx.stroke(); }
}

/* ---------------- title / level select ---------------- */
function drawTitle() {
  bgGradient();
  txt('TWIN TALES', W / 2, 74, 58, '#f7ecd2');
  txt('A spot the difference storybook', W / 2, 118, 21, '#c9bfe8', 'center', 400, 'Georgia, serif');
  txt('Two pictures, almost the same. Ring every difference before the clock runs out.',
    W / 2, 148, 17, '#a99fd0', 'center', 400, 'Verdana, sans-serif');
  // difficulty pills
  const diffs = Object.values(DIFFICULTIES);
  diffs.forEach((d, i) => {
    const x = W / 2 - 252 + i * 172;
    const active = progress.difficulty === d.id;
    button(`diff:${d.id}`, x, 176, 160, 44, `${d.name}  ${formatClock(d.seconds)}`,
      { fill: active ? '#8c5a1f' : '#3a2f66', color: active ? '#ffe9b8' : '#f4eedd', size: 17 });
  });
  txt(`${DIFFICULTIES[progress.difficulty].hints} hints, wrong clicks cost ${DIFFICULTIES[progress.difficulty].wrongPenalty} seconds`,
    W / 2, 240, 15, '#8d86b3', 'center', 400, 'Verdana, sans-serif');
  // level cards with real scene previews
  LEVELS.forEach((lv, i) => {
    const x = 52 + i * 304, y = 272, w = 276, h = 386;
    const locked = i > progress.unlocked;
    rr(x, y, w, h, 18);
    ctx.fillStyle = '#2b2354'; ctx.fill();
    ctx.strokeStyle = locked ? 'rgba(244,238,221,0.15)' : 'rgba(255,209,102,0.55)';
    ctx.lineWidth = 2; ctx.stroke();
    ctx.save();
    rr(x + 12, y + 12, w - 24, 238, 12); ctx.clip();
    ctx.translate(x + 12, y + 12);
    ctx.scale((w - 24) / PANEL_W, 238 / PANEL_H);
    lv.paint(ctx, false);
    ctx.restore();
    if (locked) {
      rr(x + 12, y + 12, w - 24, 238, 12);
      ctx.fillStyle = 'rgba(16,12,38,0.62)'; ctx.fill();
      txt('LOCKED', x + w / 2, y + 118, 24, '#d8d2f2');
      txt('Finish the tale before', x + w / 2, y + 148, 15, '#a99fd0', 'center', 400, 'Verdana, sans-serif');
    }
    txt(`${i + 1}. ${lv.name}`, x + w / 2, y + 278, 22, '#f7ecd2');
    txt(lv.place, x + w / 2, y + 304, 15, '#a99fd0', 'center', 400, 'Verdana, sans-serif');
    txt(`${lv.diffs.length} differences`, x + w / 2, y + 328, 15, '#c9bfe8', 'center', 400, 'Verdana, sans-serif');
    const earned = progress.stars[lv.id] || 0;
    for (let sI = 0; sI < 3; sI++) star(x + w / 2 - 34 + sI * 34, y + 356, 13, sI < earned);
    if (!locked) state.buttons.push({ id: `level:${i}`, x, y, w, h });
  });
  button('help', W / 2 - 230, 692, 210, 48, 'How to play  (H)');
  button('mute', W / 2 + 20, 692, 210, 48, progress.muted ? 'Sound: off  (M)' : 'Sound: on  (M)');
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  if (totalStars) txt(`Storybook stars: ${totalStars} of ${LEVELS.length * 3}`, W / 2, 762, 16, '#ffd166');
}

/* ---------------- play screen ---------------- */
function drawPanel(side) {
  const { x, y } = PANELS[side];
  const shakeAge = state.now - state.shake;
  const shakeX = shakeAge < 0.35 ? Math.sin(shakeAge * 55) * 5 * (1 - shakeAge / 0.35) : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  // frame and glow
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  rr(x - 6, y - 6, PANEL_W + 12, PANEL_H + 12, 18);
  ctx.fillStyle = '#f4eedd'; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.save();
  rr(x, y, PANEL_W, PANEL_H, 12); ctx.clip();
  ctx.translate(x, y);
  level().paint(ctx, side === 1);
  ctx.restore();
  // side label tab
  rr(x + 14, y + 12, 108, 30, 15);
  ctx.fillStyle = 'rgba(23,18,51,0.78)'; ctx.fill();
  txt(side === 0 ? 'ORIGINAL' : 'THE TWIN', x + 68, y + 28, 14, '#f4eedd', 'center', 700, 'Verdana, sans-serif');
  ctx.restore();
}

function ringAt(cx, cy, r, color, width, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawPlay() {
  bgGradient();
  const game = state.game;
  const lv = level();
  // header
  txt(lv.name, 28, 40, 30, '#f7ecd2', 'left');
  txt(lv.place, 28, 70, 15, '#a99fd0', 'left', 400, 'Verdana, sans-serif');
  // remaining counter, the hero of the HUD
  const left = remaining(game);
  rr(W / 2 - 170, 16, 340, 78, 18);
  ctx.fillStyle = left === 0 ? '#2f7a4c' : '#3a2f66'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.7)'; ctx.lineWidth = 2.2; ctx.stroke();
  txt(left === 0 ? 'ALL FOUND' : `${left} TO FIND`, W / 2, 44, 34, '#ffe9b8');
  // found dots
  const dotGap = 26, dotX0 = W / 2 - ((game.total - 1) * dotGap) / 2;
  for (let i = 0; i < game.total; i++) {
    const found = i < game.found.size;
    ctx.beginPath(); ctx.arc(dotX0 + i * dotGap, 76, 8, 0, Math.PI * 2);
    ctx.fillStyle = found ? '#7bd3c4' : 'rgba(244,238,221,0.22)'; ctx.fill();
    if (found) txt('✓', dotX0 + i * dotGap, 77, 11, '#173d33', 'center', 700, 'Verdana, sans-serif');
  }
  // timer and score
  const danger = game.timeLeft <= 30 && game.status === 'playing';
  const pulse = danger ? 0.6 + 0.4 * Math.sin(state.now * 8) : 1;
  txt(formatClock(game.timeLeft), W - 28, 40, 36, danger ? `rgba(255,120,120,${pulse})` : '#f7ecd2', 'right', 700, 'Verdana, sans-serif');
  txt(`Score ${game.score}`, W - 28, 72, 17, '#c9bfe8', 'right', 400, 'Verdana, sans-serif');
  // time bar
  const frac = game.timeLeft / DIFFICULTIES[game.difficulty].seconds;
  rr(28, 100, W - 56, 10, 5); ctx.fillStyle = 'rgba(244,238,221,0.14)'; ctx.fill();
  if (frac > 0) {
    rr(28, 100, (W - 56) * frac, 10, 5);
    ctx.fillStyle = danger ? '#ff6b6b' : frac < 0.35 ? '#f2b134' : '#7bd3c4'; ctx.fill();
  }

  drawPanel(0);
  drawPanel(1);

  // hint pulse on both sides
  if (state.hintMark) {
    const age = state.now - state.hintMark.at;
    if (age < 4) {
      const d = state.hintMark.diff;
      for (const side of [0, 1]) {
        const cx = PANELS[side].x + d.x, cy = PANELS[side].y + d.y;
        const r = d.r + 14 + Math.sin(state.now * 6) * 6;
        ringAt(cx, cy, r, '#7bd3c4', 4, Math.max(0, 1 - age / 4));
        ringAt(cx, cy, r + 12, '#7bd3c4', 2, Math.max(0, 0.6 - age / 6));
      }
    } else state.hintMark = null;
  }

  // found markers: gold ring, white core, check badge
  for (const m of state.markers) {
    const age = state.now - m.at;
    const pop = age < 0.35 ? 1 + 0.45 * Math.sin((age / 0.35) * Math.PI) : 1;
    for (const side of [0, 1]) {
      const cx = PANELS[side].x + m.diff.x, cy = PANELS[side].y + m.diff.y;
      const r = Math.max(26, m.diff.r * 0.82) * pop;
      ringAt(cx, cy, r, 'rgba(23,18,51,0.65)', 9);
      ringAt(cx, cy, r, '#ffd166', 5);
      ringAt(cx, cy, r - 6, 'rgba(255,255,255,0.85)', 2);
      ctx.beginPath(); ctx.arc(cx + r * 0.72, cy - r * 0.72, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#2f9e6e'; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
      txt('✓', cx + r * 0.72, cy - r * 0.72 + 1, 15, '#ffffff', 'center', 700, 'Verdana, sans-serif');
    }
  }

  // wrong marks
  state.wrongMarks = state.wrongMarks.filter((m) => state.now - m.at < 0.9);
  for (const m of state.wrongMarks) {
    const age = state.now - m.at;
    const cx = PANELS[m.side].x + m.x, cy = PANELS[m.side].y + m.y;
    ctx.globalAlpha = 1 - age / 0.9;
    ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const s = 17;
    ctx.beginPath();
    ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx + s, cy + s);
    ctx.moveTo(cx + s, cy - s); ctx.lineTo(cx - s, cy + s);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // mirror cursor: the same spot ringed in both pictures
  const focus = state.cursor.active ? state.cursor : state.hover;
  if (focus && game.status === 'playing' && !state.paused && !state.help) {
    for (const side of [0, 1]) {
      const cx = PANELS[side].x + focus.x, cy = PANELS[side].y + focus.y;
      const main = side === focus.side;
      ringAt(cx, cy, main ? 21 : 17, main ? '#ffffff' : 'rgba(255,255,255,0.75)', main ? 3 : 2.2, 0.95);
      ringAt(cx, cy, main ? 21 : 17, 'rgba(23,18,51,0.5)', main ? 6 : 4.4, 0.35);
      ctx.fillStyle = main ? '#ffd166' : 'rgba(255,209,102,0.8)';
      ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  // particles and popups
  state.particles = state.particles.filter((p) => state.now - p.at < p.life);
  for (const p of state.particles) {
    const age = state.now - p.at;
    const x = p.x + p.vx * age, y = p.y + p.vy * age + 130 * age * age;
    ctx.globalAlpha = 1 - age / p.life;
    ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
  state.popups = state.popups.filter((p) => state.now - p.at < 1.3);
  for (const p of state.popups) {
    const age = state.now - p.at;
    ctx.globalAlpha = 1 - age / 1.3;
    txt(p.text, p.x, p.y - age * 44, 26, p.color, 'center', 700, 'Verdana, sans-serif');
  }
  ctx.globalAlpha = 1;

  // bottom bar
  const by = 684;
  button('menu', 28, by, 128, 52, 'Tales');
  button('hint', 168, by, 190, 52, `Hint  (${game.hintsLeft} left)`,
    { disabled: game.hintsLeft <= 0 || game.status !== 'playing', fill: '#2f6e5d' });
  button('pause', 370, by, 128, 52, state.paused ? 'Resume' : 'Pause');
  button('restart', 510, by, 140, 52, 'Restart');
  button('help', 662, by, 128, 52, 'Help  (H)');
  button('mute', 802, by, 128, 52, progress.muted ? 'Muted' : 'Sound');
  // streak flame
  if (game.streak >= 2 && game.status === 'playing') {
    txt(`Streak x${game.streak}`, 1010, by + 18, 20, '#ffb35c', 'left', 700, 'Verdana, sans-serif');
    txt('Quick finds pay more', 1010, by + 42, 13, '#a99fd0', 'left', 400, 'Verdana, sans-serif');
  } else {
    txt(`Found ${game.found.size} of ${game.total}`, 1010, by + 18, 18, '#c9bfe8', 'left', 400, 'Verdana, sans-serif');
    txt(game.mistakes ? `${game.mistakes} wrong click${game.mistakes > 1 ? 's' : ''}` : 'No wrong clicks yet',
      1010, by + 42, 13, '#a99fd0', 'left', 400, 'Verdana, sans-serif');
  }
  // message line
  if (state.message) {
    const age = state.now - state.messageAt;
    ctx.globalAlpha = age > 6 ? Math.max(0, 1 - (age - 6)) : 1;
    txt(state.message, W / 2, 762, 19, '#e8e2f8', 'center', 400, 'Verdana, sans-serif');
    ctx.globalAlpha = 1;
  }

  if (state.paused && game.status === 'playing') overlay('Paused', 'The pictures are covered. Take a breath.', [
    ['resume', 'Resume'], ['restart', 'Restart tale'], ['menu', 'Back to tales'],
  ]);
  if (game.status === 'won') drawWin();
  if (game.status === 'lost') drawLose();
}

function overlay(title, sub, buttons) {
  ctx.fillStyle = 'rgba(13,10,32,0.78)'; ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 300, 240, 600, 330, 24);
  ctx.fillStyle = '#2b2354'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.6)'; ctx.lineWidth = 2.2; ctx.stroke();
  txt(title, W / 2, 312, 44, '#f7ecd2');
  txt(sub, W / 2, 356, 18, '#c9bfe8', 'center', 400, 'Verdana, sans-serif');
  buttons.forEach(([id, label], i) => {
    button(id, W / 2 - 160, 396 + i * 62, 320, 50, label,
      { fill: i === 0 ? '#8c5a1f' : '#3a2f66', size: 19 });
  });
}

function drawWin() {
  const game = state.game;
  ctx.fillStyle = 'rgba(13,10,32,0.66)'; ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 320, 196, 640, 420, 24);
  ctx.fillStyle = '#2b2354'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.75)'; ctx.lineWidth = 2.4; ctx.stroke();
  txt('Tale complete', W / 2, 252, 42, '#f7ecd2');
  txt(`${level().name} solved with ${formatClock(game.timeLeft)} to spare`, W / 2, 292, 18, '#c9bfe8', 'center', 400, 'Verdana, sans-serif');
  const stars = starRating(game);
  for (let i = 0; i < 3; i++) {
    const pop = Math.min(1, Math.max(0, (state.now - state.messageAt - i * 0.25) * 3));
    star(W / 2 - 78 + i * 78, 352, 34 * (0.4 + 0.6 * pop), i < stars);
  }
  txt(`Score ${game.score}`, W / 2, 414, 30, '#ffd166', 'center', 700, 'Verdana, sans-serif');
  txt(`Best streak x${game.bestStreak}    Wrong clicks ${game.mistakes}    Hints used ${game.hintsUsed}`,
    W / 2, 450, 16, '#a99fd0', 'center', 400, 'Verdana, sans-serif');
  const hasNext = state.levelIndex + 1 < LEVELS.length;
  if (hasNext) button('next', W / 2 - 270, 492, 260, 56, 'Next tale', { fill: '#8c5a1f', size: 20 });
  button('restart', hasNext ? W / 2 + 10 : W / 2 - 270, 492, 260, 56, 'Play again', { size: 20 });
  button('menu', W / 2 - 130, 560, 260, 48, 'All tales');
}

function drawLose() {
  const game = state.game;
  overlay('Time is up', `${remaining(game)} difference${remaining(game) > 1 ? 's' : ''} stayed hidden in ${level().name}.`, [
    ['restart', 'Try again'], ['menu', 'Back to tales'],
  ]);
}

function drawHelp() {
  ctx.fillStyle = 'rgba(13,10,32,0.82)'; ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 380, 130, 760, 540, 24);
  ctx.fillStyle = '#2b2354'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.6)'; ctx.lineWidth = 2.2; ctx.stroke();
  txt('How to play', W / 2, 186, 38, '#f7ecd2');
  const lines = [
    'Two pictures look the same, but a handful of details differ.',
    'Click a difference in either picture to ring it on both sides.',
    'The counter at the top shows how many are still hiding.',
    '',
    'Wrong clicks cost seconds, so look before you leap.',
    'Find differences quickly in a row to build a streak bonus.',
    'A hint rings one hiding place and names what to look for.',
    '',
    'Mouse: move to compare, click to mark. The pale ring mirrors',
    'your spot in the other picture.',
    'Keyboard: arrows move the ring, Tab swaps picture, Enter marks,',
    'H hint, P pause, M mute, Esc back.',
    '',
    'Finish a tale to unlock the next. Earn up to three stars for',
    'speed, accuracy and hints saved. Cozy, Keen and Eagle modes',
    'change the clock, the hints and the scoring.',
  ];
  lines.forEach((line, i) =>
    txt(line, W / 2, 238 + i * 27, 18, '#e8e2f8', 'center', 400, 'Verdana, sans-serif'));
  button('close-help', W / 2 - 130, 606, 260, 50, 'Back to the tale', { fill: '#8c5a1f', size: 19 });
}

/* ---------------- input ---------------- */
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
function panelAt(pos) {
  for (let side = 0; side < 2; side++) {
    const { x, y } = PANELS[side];
    if (pos.x >= x && pos.x <= x + PANEL_W && pos.y >= y && pos.y <= y + PANEL_H) {
      return { side, x: pos.x - x, y: pos.y - y };
    }
  }
  return null;
}
canvas.addEventListener('pointermove', (event) => {
  const pos = canvasPos(event);
  state.mouse = pos;
  state.hover = panelAt(pos);
  if (state.hover) state.cursor.active = false;
});
canvas.addEventListener('pointerdown', (event) => {
  sound.ensure(); sound.startMusic();
  const pos = canvasPos(event);
  state.mouse = pos;
  for (const b of [...state.buttons].reverse()) {
    if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  if (state.screen === 'play' && !state.help) {
    const hit = panelAt(pos);
    if (hit) markAt(hit.side, hit.x, hit.y);
  }
});
function pressButton(id) {
  sound.click();
  if (id.startsWith('level:')) startLevel(Number(id.slice(6)));
  else if (id.startsWith('diff:')) {
    progress.difficulty = id.slice(5);
    saveProgress();
  } else if (id === 'menu') { state.screen = 'title'; state.paused = false; state.help = false; }
  else if (id === 'hint') askHint();
  else if (id === 'pause') state.paused = !state.paused;
  else if (id === 'resume') state.paused = false;
  else if (id === 'restart') startLevel(state.levelIndex);
  else if (id === 'next') startLevel(Math.min(LEVELS.length - 1, state.levelIndex + 1));
  else if (id === 'help') state.help = true;
  else if (id === 'close-help') state.help = false;
  else if (id === 'mute') {
    progress.muted = !progress.muted;
    sound.setMuted(progress.muted);
    saveProgress();
  }
}
window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'm' || key === 'M') { pressButton('mute'); return; }
  if (key === 'h' || key === 'H') {
    if (state.screen === 'play' && !state.help) askHint();
    else state.help = !state.help;
    return;
  }
  if (key === 'Escape') {
    if (state.help) state.help = false;
    else if (state.screen === 'play') { state.screen = 'title'; state.paused = false; }
    return;
  }
  if (state.screen !== 'play') {
    if (key === 'Enter' || key === ' ') startLevel(Math.min(progress.unlocked, LEVELS.length - 1));
    return;
  }
  if (key === 'p' || key === 'P') { state.paused = !state.paused; return; }
  const step = event.shiftKey ? 42 : 14;
  const cur = state.cursor;
  let moved = true;
  if (key === 'ArrowLeft') cur.x -= step;
  else if (key === 'ArrowRight') cur.x += step;
  else if (key === 'ArrowUp') cur.y -= step;
  else if (key === 'ArrowDown') cur.y += step;
  else if (key === 'Tab') cur.side = 1 - cur.side;
  else if (key === 'Enter' || key === ' ') { cur.active = true; markAt(cur.side, cur.x, cur.y); }
  else moved = false;
  if (moved) {
    event.preventDefault();
    cur.active = true;
    cur.x = Math.max(8, Math.min(PANEL_W - 8, cur.x));
    cur.y = Math.max(8, Math.min(PANEL_H - 8, cur.y));
  }
});

/* ---------------- loop ---------------- */
let lastFrame = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.1, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (!state.frozen) {
    state.now += dt;
    if (state.screen === 'play' && state.game && !state.paused && !state.help) {
      const before = state.game.status;
      tick(state.game, dt);
      const sec = Math.ceil(state.game.timeLeft);
      if (state.game.status === 'playing' && sec <= 10 && sec !== state.lastTickSecond) {
        state.lastTickSecond = sec;
        sound.tick();
      }
      if (before === 'playing' && state.game.status === 'lost') {
        state.messageAt = state.now;
        sound.lose();
        announce('Time is up.');
      }
    }
  }
  state.buttons = [];
  if (state.screen === 'title') drawTitle();
  else drawPlay();
  if (state.help) drawHelp();
  requestAnimationFrame(frame);
}

stageShot(state, { startLevel, markAt, askHint, progress, sound });
window.__twinTales = { state, startLevel, markAt, askHint, LEVELS };
requestAnimationFrame(frame);
