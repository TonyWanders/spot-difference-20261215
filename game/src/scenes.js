// Twin Tales scenes: four hand drawn illustrations in canvas code.
// Every painter takes (ctx, alt). alt=false draws the original picture,
// alt=true draws the twin with every difference applied. Both sides use
// the same seeded decoration, so nothing but the listed differences moves.

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [t, col] of stops) g.addColorStop(t, col);
  return g;
}
function text(c, str, x, y, size, color, align = 'center', weight = 700) {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
function cloud(c, x, y, s, color) {
  c.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 22], [24, 4, 17], [-24, 5, 16], [8, -9, 18]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
}
function gull(c, x, y, s, color) {
  c.strokeStyle = color; c.lineWidth = 2.4; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 13 * s, y); c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.stroke();
}
function stars(c, seed, n, ymax, color = '#ffffff') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * 580, y = r() * ymax, s = 0.8 + r() * 1.7;
    c.globalAlpha = 0.35 + r() * 0.65;
    circ(c, x, y, s, color);
  }
  c.globalAlpha = 1;
}
function lampPost(c, x, yBase, lit) {
  c.strokeStyle = '#2c2438'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, yBase); c.lineTo(x, yBase - 78); c.stroke();
  if (lit) {
    const g = c.createRadialGradient(x, yBase - 88, 2, x, yBase - 88, 42);
    g.addColorStop(0, 'rgba(255,214,120,0.85)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, yBase - 88, 42, 0, Math.PI * 2); c.fill();
  }
  rr(c, x - 9, yBase - 100, 18, 24, 5);
  c.fillStyle = lit ? '#ffd678' : '#4a4258'; c.fill();
  c.strokeStyle = '#2c2438'; c.lineWidth = 2.5; c.stroke();
  poly(c, [[x - 13, yBase - 100], [x + 13, yBase - 100], [x, yBase - 114]], '#2c2438');
}
function cat(c, x, y, s, body = '#3a3049') {
  c.fillStyle = body;
  c.beginPath(); c.ellipse(x, y, 20 * s, 12 * s, 0, 0, Math.PI * 2); c.fill();
  circ(c, x + 18 * s, y - 10 * s, 10 * s, body);
  poly(c, [[x + 11 * s, y - 17 * s], [x + 14 * s, y - 27 * s], [x + 18 * s, y - 18 * s]], body);
  poly(c, [[x + 20 * s, y - 18 * s], [x + 25 * s, y - 27 * s], [x + 27 * s, y - 16 * s]], body);
  c.strokeStyle = body; c.lineWidth = 5 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 18 * s, y - 2 * s);
  c.quadraticCurveTo(x - 34 * s, y - 14 * s, x - 30 * s, y - 30 * s); c.stroke();
  circ(c, x + 21 * s, y - 11 * s, 1.8 * s, '#ffd678');
}

/* ---------------- Scene 1: Harbor at dusk ---------------- */
function paintHarbor(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 330, [[0, '#3b2a63'], [0.45, '#9c4a72'], [0.78, '#e8785a'], [1, '#f7b267']]);
  c.fillRect(0, 0, 580, 330);
  stars(c, 11, 40, 130);
  // sun with halo
  const sg = c.createRadialGradient(452, 128, 8, 452, 128, 95);
  sg.addColorStop(0, 'rgba(255,220,150,0.9)'); sg.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = sg; c.fillRect(340, 20, 230, 220);
  circ(c, 452, 128, 40, '#ffd98a');
  cloud(c, 150, 70, 1.1, 'rgba(90,55,110,0.75)');
  cloud(c, 330, 48, 0.85, 'rgba(110,62,112,0.7)');
  cloud(c, 520, 210, 0.9, 'rgba(150,80,105,0.65)');
  cloud(c, 90, 170, 0.8, 'rgba(120,66,110,0.6)');
  gull(c, 250, 105, 1, '#2e2145'); gull(c, 292, 82, 0.8, '#2e2145');
  if (!alt) gull(c, 418, 66, 1.05, '#2e2145'); // diff: gull gone
  gull(c, 505, 96, 0.75, '#2e2145');
  // distant headland
  poly(c, [[0, 300], [120, 252], [250, 292], [360, 268], [580, 306], [580, 340], [0, 340]], '#54386e');
  // houses along the quay
  const houses = [
    [128, 238, 64, 92, '#e8a87c', '#8c3f5d'], [196, 222, 58, 108, '#f2d0a9', '#6e3a63'],
    [258, 246, 66, 84, '#d98a7e', '#7a3555'], [402, 232, 60, 98, '#eec39a', '#8c3f5d'],
    [466, 250, 58, 80, '#e2a184', '#6e3a63'],
  ];
  for (const [x, y, w, h, wall, roof] of houses) {
    c.fillStyle = wall; c.fillRect(x, y, w, h);
    poly(c, [[x - 6, y], [x + w + 6, y], [x + w / 2, y - 30]], roof);
    c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(x + w - 12, y, 12, h);
    for (let rI = 0; rI < 2; rI++) for (let cI = 0; cI < 2; cI++) {
      const wx = x + 11 + cI * (w - 34), wy = y + 16 + rI * 34;
      const litWin = !((x === 196 && rI === 0 && cI === 1) && alt); // diff: one window dark
      rr(c, wx, wy, 15, 20, 2); c.fillStyle = litWin ? '#ffe3a1' : '#3c2c50'; c.fill();
      c.strokeStyle = 'rgba(60,35,60,0.6)'; c.lineWidth = 1.6; c.stroke();
    }
    rr(c, x + w / 2 - 9, y + h - 30, 18, 30, 7); c.fillStyle = '#5d3350'; c.fill();
  }
  // lighthouse
  const lx = 72;
  poly(c, [[lx - 30, 332], [lx + 30, 332], [lx + 19, 128], [lx - 19, 128]], '#f4ead8');
  c.save();
  c.beginPath(); c.moveTo(lx - 30, 332); c.lineTo(lx + 30, 332); c.lineTo(lx + 19, 128); c.lineTo(lx - 19, 128); c.closePath(); c.clip();
  c.fillStyle = alt ? '#2a9d8f' : '#d64550'; // diff: stripe colour
  for (const yy of [158, 212, 266]) c.fillRect(lx - 32, yy, 64, 27);
  c.fillStyle = 'rgba(0,0,0,0.13)'; c.fillRect(lx + 8, 120, 24, 220);
  c.restore();
  rr(c, lx - 24, 104, 48, 26, 4); c.fillStyle = '#33304e'; c.fill();
  rr(c, lx - 15, 108, 30, 18, 3); c.fillStyle = '#ffe9a8'; c.fill();
  poly(c, [[lx - 27, 104], [lx + 27, 104], [lx, 76]], '#8c3f5d');
  c.strokeStyle = '#2c2438'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(lx, 76); c.lineTo(lx, 44); c.stroke();
  if (!alt) poly(c, [[lx, 44], [lx + 30, 51], [lx, 60]], '#ffd166'); // diff: flag gone
  rr(c, lx - 8, 296, 16, 36, 7); c.fillStyle = '#4a2c48'; c.fill();
  circ(c, lx, 196, 7, '#3c2c50');
  // water
  c.fillStyle = grad(c, 0, 330, 0, 472, [[0, '#7a4a7d'], [0.4, '#4a3a75'], [1, '#2e2a5e']]);
  c.fillRect(0, 330, 580, 142);
  const r = rng(23);
  for (let i = 0; i < 90; i++) {
    const x = r() * 580, y = 338 + r() * 126, w = 8 + r() * 30;
    c.strokeStyle = x > 400 && x < 510 ? 'rgba(255,205,130,0.55)' : 'rgba(190,170,230,0.35)';
    c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
  }
  // big sailboat
  const bx = 300, by = 404;
  c.strokeStyle = '#241c38'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(bx, by - 118); c.lineTo(bx, by + 6); c.stroke();
  poly(c, [[bx + 5, by - 112], [bx + 5, by - 8], [bx + 62, by - 8]], alt ? '#57c4ad' : '#f6ead2'); // diff: sail colour
  poly(c, [[bx - 5, by - 104], [bx - 5, by - 8], [bx - 48, by - 8]], '#e8b4b8');
  poly(c, [[bx - 58, by], [bx + 68, by], [bx + 48, by + 26], [bx - 38, by + 26]], '#8c3f5d');
  c.fillStyle = '#f2d0a9'; c.fillRect(bx - 58, by - 5, 126, 7);
  circ(c, bx + 18, by + 12, 5, '#ffe3a1'); circ(c, bx - 14, by + 12, 5, '#ffe3a1');
  // small boat right
  const sx = 492, sy = 438;
  poly(c, [[sx - 42, sy], [sx + 46, sy], [sx + 32, sy + 20], [sx - 28, sy + 20]], alt ? '#f2b134' : '#3f7f8c'); // diff: hull colour
  c.fillStyle = '#f2d0a9'; c.fillRect(sx - 42, sy - 5, 88, 6);
  c.strokeStyle = '#241c38'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(sx, sy - 4); c.lineTo(sx, sy - 52); c.stroke();
  poly(c, [[sx + 3, sy - 50], [sx + 3, sy - 8], [sx + 34, sy - 8]], '#f6ead2');
  // dock
  c.fillStyle = '#5d4038'; c.fillRect(0, 472, 580, 68);
  c.fillStyle = '#6e4c40'; c.fillRect(0, 472, 580, 10);
  const r2 = rng(31);
  c.strokeStyle = 'rgba(30,18,16,0.55)'; c.lineWidth = 2;
  for (let x = 18; x < 580; x += 42) { c.beginPath(); c.moveTo(x, 482); c.lineTo(x - 6, 540); c.stroke(); }
  for (let i = 0; i < 26; i++) {
    c.fillStyle = 'rgba(0,0,0,0.16)';
    c.fillRect(r2() * 580, 488 + r2() * 44, 14 + r2() * 22, 2.5);
  }
  // crates and barrels
  const crate = (x, y, s) => {
    c.fillStyle = '#a9744f'; c.fillRect(x, y, s, s);
    c.strokeStyle = '#6e4526'; c.lineWidth = 3; c.strokeRect(x, y, s, s);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y + s); c.moveTo(x + s, y); c.lineTo(x, y + s); c.stroke();
  };
  crate(118, 492, 40); crate(158, 492, 40); crate(138, 454, 38);
  const barrel = (x, y) => {
    rr(c, x, y, 30, 42, 9); c.fillStyle = '#7c4a2d'; c.fill();
    c.strokeStyle = '#4c2c18'; c.lineWidth = 2.5;
    for (const dy of [8, 21, 34]) { c.beginPath(); c.moveTo(x + 1, y + dy); c.lineTo(x + 29, y + dy); c.stroke(); }
  };
  barrel(206, 490);
  if (!alt) barrel(240, 490); // diff: barrel gone
  // coiled rope, buckets, gull on post
  c.strokeStyle = '#c9a86a'; c.lineWidth = 4;
  for (const rad of [16, 11, 6]) { c.beginPath(); c.arc(330, 512, rad, 0, Math.PI * 2); c.stroke(); }
  poly(c, [[420, 500], [446, 500], [442, 528], [424, 528]], '#3f7f8c');
  c.fillStyle = '#2c2438'; c.fillRect(36, 452, 9, 62);
  c.beginPath(); c.ellipse(40, 444, 15, 9, -0.25, 0, Math.PI * 2); c.fillStyle = '#f4f1ea'; c.fill();
  circ(c, 52, 436, 7, '#f4f1ea');
  poly(c, [[58, 436], [70, 439], [58, 442]], '#f2b134');
  circ(c, 54, 434, 1.8, '#241c38');
  if (!alt) cat(c, 384, 512, 0.95, '#f0e2cc'); // diff: dock cat gone
  lampPost(c, 548, 514, !alt); // diff: lamp dark
  // pier sign
  c.fillStyle = '#4a2c20'; c.fillRect(364, 462, 7, 52);
  rr(c, 326, 428, 84, 38, 6); c.fillStyle = '#f6ead2'; c.fill();
  c.strokeStyle = '#8c3f5d'; c.lineWidth = 3; c.stroke();
  text(c, alt ? 'PIER 6' : 'PIER 9', 368, 448, 21, '#5d2a44'); // diff: sign number
}

/* ---------------- Scene 2: Botanical greenhouse ---------------- */
function leaf(c, x, y, len, ang, color) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = color;
  c.beginPath(); c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -len * 0.28, len, 0);
  c.quadraticCurveTo(len * 0.5, len * 0.28, 0, 0);
  c.fill();
  c.strokeStyle = 'rgba(20,60,30,0.5)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(2, 0); c.lineTo(len - 3, 0); c.stroke();
  c.restore();
}
function potPlant(c, x, y, s, flower) {
  poly(c, [[x - 17 * s, y], [x + 17 * s, y], [x + 12 * s, y + 26 * s], [x - 12 * s, y + 26 * s]], '#b56545');
  c.fillStyle = '#8c4a32'; c.fillRect(x - 19 * s, y - 6 * s, 38 * s, 8 * s);
  for (let i = 0; i < 7; i++) {
    leaf(c, x, y - 4 * s, (30 + (i % 3) * 9) * s, -Math.PI / 2 + (i - 3) * 0.42, i % 2 ? '#3e8e5a' : '#2f7a4c');
  }
  if (flower) for (const [dx, dy] of [[-14, -30], [10, -40], [2, -22]]) {
    for (let p = 0; p < 5; p++) circ(c, x + dx * s + Math.cos(p * 1.256) * 6 * s, y + dy * s + Math.sin(p * 1.256) * 6 * s, 5 * s, flower);
    circ(c, x + dx * s, y + dy * s, 3.4 * s, '#ffd166');
  }
}
function paintGreenhouse(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 540, [[0, '#bfe6dd'], [0.55, '#dff2df'], [1, '#f3ecd2']]);
  c.fillRect(0, 0, 580, 540);
  // glass dome arches
  c.strokeStyle = 'rgba(70,120,110,0.55)'; c.lineWidth = 5;
  for (const rad of [150, 225, 300]) {
    c.beginPath(); c.arc(290, 470, rad + 130, Math.PI, Math.PI * 2); c.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    c.beginPath(); c.moveTo(290, 470);
    c.lineTo(290 + Math.cos(a) * 430, 470 + Math.sin(a) * 430); c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,0.20)';
  poly(c, [[120, 30], [210, 30], [90, 330], [30, 330]], 'rgba(255,255,255,0.16)');
  circ(c, 492, 74, 30, '#ffe9a8');
  cloud(c, 110, 66, 0.8, 'rgba(255,255,255,0.85)');
  cloud(c, 380, 44, 0.65, 'rgba(255,255,255,0.8)');
  // hanging baskets
  const basket = (x, y, flower) => {
    c.strokeStyle = '#5a4632'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 22, y); c.moveTo(x, 0); c.lineTo(x + 22, y); c.stroke();
    c.beginPath(); c.arc(x, y, 27, 0, Math.PI); c.fillStyle = '#8c5a3a'; c.fill();
    for (let i = 0; i < 8; i++) leaf(c, x + (i - 3.5) * 7, y - 2, 26, -Math.PI / 2 + (i - 3.5) * 0.4, i % 2 ? '#43a05f' : '#2f7a4c');
    for (const dx of [-16, 0, 16]) circ(c, x + dx, y - 14 - Math.abs(dx) * -0.2, 6, flower);
  };
  basket(96, 128, '#e86a92');
  basket(290, 96, alt ? '#7b6fd6' : '#f2b134'); // diff: basket flowers
  basket(484, 128, '#e86a92');
  // back shelves
  for (const sy of [238, 318]) {
    c.fillStyle = '#7a5238'; c.fillRect(24, sy, 532, 10);
    c.fillStyle = '#5d3d28'; c.fillRect(24, sy + 10, 532, 5);
  }
  potPlant(c, 66, 206, 0.95, '#e86a92');
  potPlant(c, 140, 210, 0.85, null);
  potPlant(c, 440, 208, 0.9, '#f2b134');
  potPlant(c, 516, 212, 0.8, '#e86a92');
  potPlant(c, 62, 286, 0.9, null);
  potPlant(c, 516, 288, 0.95, alt ? '#57c4ad' : '#e4572e'); // diff: flower colour
  // jars and bottles on shelf
  const jar = (x, y, col) => {
    rr(c, x, y - 30, 20, 30, 5); c.fillStyle = col; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(x + 3, y - 26, 5, 20);
    c.fillStyle = '#5d3d28'; c.fillRect(x + 2, y - 36, 16, 7);
  };
  jar(196, 238, '#7fb069'); jar(222, 238, '#e0a458'); jar(356, 238, '#7fb069');
  if (!alt) jar(382, 238, '#c65d7b'); // diff: jar gone
  // big palm centre
  c.strokeStyle = '#7a5238'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(290, 452); c.quadraticCurveTo(282, 360, 296, 268); c.stroke();
  for (let i = 0; i < 9; i++) {
    leaf(c, 296, 262, 118 - Math.abs(i - 4) * 10, -Math.PI / 2 + (i - 4) * 0.36, i % 2 ? '#35945c' : '#27784a');
  }
  poly(c, [[252, 452], [328, 452], [314, 512], [266, 512]], '#a85f3f');
  c.fillStyle = '#8c4a32'; c.fillRect(246, 438, 88, 17);
  for (const dx of [-22, 0, 22]) circ(c, 290 + dx, 478, 7, '#d98a5a');
  // floor tiles
  c.fillStyle = '#e6d7b8'; c.fillRect(0, 452, 580, 88);
  c.strokeStyle = 'rgba(140,110,70,0.5)'; c.lineWidth = 2;
  for (let x = -60; x < 640; x += 58) { c.beginPath(); c.moveTo(x, 452); c.lineTo(x - 34, 540); c.stroke(); }
  c.beginPath(); c.moveTo(0, 492); c.lineTo(580, 492); c.stroke();
  // palm pot sits on the tiles
  poly(c, [[252, 452], [328, 452], [314, 512], [266, 512]], '#a85f3f');
  c.fillStyle = '#8c4a32'; c.fillRect(246, 438, 88, 17);
  for (const dx of [-22, 0, 22]) circ(c, 290 + dx, 478, 7, '#d98a5a');
  // side tables with plants
  const table = (x) => {
    c.fillStyle = '#8c6242'; c.fillRect(x, 404, 150, 11);
    c.fillStyle = '#6e4a30'; c.fillRect(x + 10, 415, 10, 66); c.fillRect(x + 130, 415, 10, 66);
  };
  table(28); table(402);
  potPlant(c, 70, 372, 1.0, '#e4572e');
  potPlant(c, 140, 378, 0.85, null);
  potPlant(c, 446, 374, 0.95, '#e86a92');
  potPlant(c, 518, 380, 0.8, null);
  // watering can
  const wx = 196, wy = 486;
  rr(c, wx, wy, 52, 36, 8); c.fillStyle = alt ? '#e4572e' : '#3f8f7a'; c.fill(); // diff: can colour
  c.strokeStyle = alt ? '#e4572e' : '#3f8f7a'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(wx + 4, wy + 26); c.lineTo(wx - 34, wy + 6); c.stroke();
  circ(c, wx - 38, wy + 4, 9, alt ? '#c2431f' : '#2f6e5d');
  c.beginPath(); c.arc(wx + 26, wy - 2, 17, Math.PI, Math.PI * 2); c.lineWidth = 6; c.stroke();
  // butterfly
  if (!alt) { // diff: butterfly gone
    const bx = 402, by = 168;
    c.fillStyle = '#7b6fd6';
    c.beginPath(); c.ellipse(bx - 13, by - 6, 15, 9, -0.6, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(bx + 13, by - 6, 15, 9, 0.6, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(bx - 10, by + 9, 11, 7, 0.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(bx + 10, by + 9, 11, 7, -0.5, 0, Math.PI * 2); c.fill();
    rr(c, bx - 3, by - 12, 6, 26, 3); c.fillStyle = '#33304e'; c.fill();
  }
  // sign
  c.fillStyle = '#5d3d28'; c.fillRect(84, 336, 7, 66);
  rr(c, 34, 300, 108, 40, 7); c.fillStyle = '#fdf6e0'; c.fill();
  c.strokeStyle = '#2f7a4c'; c.lineWidth = 3; c.stroke();
  text(c, alt ? 'HERBS' : 'FERNS', 88, 321, 22, '#245c3a'); // diff: sign word
  // stone cat statue
  c.fillStyle = '#b9b3a4'; c.fillRect(452, 492, 64, 14);
  cat(c, 480, 478, 1.05, '#a39c8c');
  if (!alt) { // diff: statue bow gone
    poly(c, [[498, 458], [516, 450], [516, 468]], '#e4572e');
    poly(c, [[498, 458], [482, 450], [482, 468]], '#e4572e');
    circ(c, 498, 459, 5, '#c2431f');
  }
  // seed packets and trowel on floor
  for (let i = 0; i < 3; i++) {
    rr(c, 330 + i * 26, 500 - i * 4, 22, 30, 3);
    c.fillStyle = ['#e86a92', '#f2b134', '#7fb069'][i]; c.fill();
    circ(c, 341 + i * 26, 512 - i * 4, 6, '#fdf6e0');
  }
}

/* ---------------- Scene 3: Night market ---------------- */
function lantern(c, x, y, color, s = 1) {
  const g = c.createRadialGradient(x, y, 2, x, y, 34 * s);
  g.addColorStop(0, 'rgba(255,190,100,0.55)'); g.addColorStop(1, 'rgba(255,190,100,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 34 * s, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(x, y, 15 * s, 19 * s, 0, 0, Math.PI * 2);
  c.fillStyle = color; c.fill();
  c.strokeStyle = 'rgba(90,30,30,0.55)'; c.lineWidth = 1.6;
  for (const f of [-0.55, 0, 0.55]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(f) * 22 * s + 3, 19 * s, 0, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = '#7a2e2e'; c.fillRect(x - 7 * s, y - 23 * s, 14 * s, 5 * s);
  c.strokeStyle = '#e8b34b'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(x, y + 19 * s); c.lineTo(x, y + 30 * s); c.stroke();
}
function stall(c, x, awningA, awningB, sign, goods) {
  // posts and counter
  c.fillStyle = '#4a2f28';
  c.fillRect(x + 6, 238, 9, 236); c.fillRect(x + 155, 238, 9, 236);
  c.fillStyle = '#6e4630'; c.fillRect(x, 392, 170, 16);
  c.fillStyle = '#57382a'; c.fillRect(x + 4, 408, 162, 66);
  c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x + i * 34, 408); c.lineTo(x + i * 34, 474); c.stroke(); }
  // striped awning with scalloped edge
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? awningB : awningA;
    poly(c, [[x - 12 + i * 32, 252], [x + 20 + i * 32, 252], [x + 12 + i * 32, 196], [x - 4 + i * 32, 196]], c.fillStyle);
    c.beginPath(); c.arc(x + 4 + i * 32, 252, 16, 0, Math.PI); c.fill();
  }
  rr(c, x + 38, 262, 94, 34, 6); c.fillStyle = '#fdf0d0'; c.fill();
  c.strokeStyle = '#7a2e2e'; c.lineWidth = 2.6; c.stroke();
  text(c, sign, x + 85, 280, 20, '#6e2430');
  goods(x);
}
function paintMarket(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 540, [[0, '#141b3d'], [0.5, '#2a2350'], [1, '#3d2a55']]);
  c.fillRect(0, 0, 580, 540);
  stars(c, 47, 110, 240);
  // moon
  if (alt) { // diff: crescent instead of full
    circ(c, 508, 66, 30, '#f7e8b8');
    circ(c, 524, 56, 26, '#1a2147');
  } else {
    const g = c.createRadialGradient(508, 66, 6, 508, 66, 70);
    g.addColorStop(0, 'rgba(247,232,184,0.7)'); g.addColorStop(1, 'rgba(247,232,184,0)');
    c.fillStyle = g; c.fillRect(430, 0, 150, 150);
    circ(c, 508, 66, 30, '#f7e8b8');
    circ(c, 496, 56, 6, '#e6d29a'); circ(c, 518, 78, 4.5, '#e6d29a');
  }
  // rooftops silhouette
  poly(c, [[0, 210], [70, 168], [150, 210], [230, 176], [330, 214], [420, 180], [580, 220], [580, 540], [0, 540]], '#1d1838');
  const r = rng(59);
  for (let i = 0; i < 26; i++) {
    rr(c, r() * 560, 196 + r() * 40, 9, 12, 2);
    c.fillStyle = r() > 0.4 ? 'rgba(255,205,120,0.85)' : 'rgba(120,120,170,0.4)'; c.fill();
  }
  // string lights
  const wire = (y0, sag, seed) => {
    c.strokeStyle = 'rgba(10,8,24,0.9)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-6, y0);
    c.quadraticCurveTo(290, y0 + sag * 2, 586, y0 - 8); c.stroke();
    const cols = ['#ffd166', '#ef6f6c', '#7bd3c4', '#f4a6c0', '#ffd166'];
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = -6 + t * 592;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 8);
      const col = cols[(i + seed) % cols.length];
      const g = c.createRadialGradient(x, y + 9, 1, x, y + 9, 15);
      g.addColorStop(0, 'rgba(255,220,150,0.75)'); g.addColorStop(1, 'rgba(255,220,150,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y + 9, 15, 0, Math.PI * 2); c.fill();
      circ(c, x, y + 9, 4.6, col);
    }
  };
  wire(96, 34, 0);
  wire(150, 28, 2);
  // ground
  c.fillStyle = '#2c2145'; c.fillRect(0, 474, 580, 66);
  c.strokeStyle = 'rgba(160,140,220,0.25)'; c.lineWidth = 2;
  for (let x = 0; x < 580; x += 46) { c.beginPath(); c.moveTo(x, 474); c.lineTo(x - 22, 540); c.stroke(); }
  c.beginPath(); c.moveTo(0, 506); c.lineTo(580, 506); c.stroke();
  // stalls
  stall(c, 18, '#c73e4e', '#f6ead2', 'SPICE', (x) => {
    const cols = ['#e4572e', '#f2b134', '#7fb069', '#c65d7b'];
    for (let i = 0; i < 4; i++) {
      const jx = x + 18 + i * 38;
      poly(c, [[jx, 392], [jx + 30, 392], [jx + 26, 356], [jx + 4, 356]], '#8a5a3a');
      poly(c, [[jx + 4, 358], [jx + 26, 358], [jx + 15, 338]], cols[i]);
    }
    for (let i = 0; i < 3; i++) { rr(c, x + 26 + i * 44, 316, 24, 34, 5); c.fillStyle = cols[(i + 1) % 4]; c.fill(); }
  });
  stall(c, 205, alt ? '#2a9d8f' : '#e8873a', '#f6ead2', alt ? 'TEA' : 'FRUIT', (x) => {
    // diff: middle awning colour and sign word (two differences)
    const piles = [['#e4572e', '#f2762e'], ['#a7c957', '#7fb069'], ['#bc4749', '#e07a5f']];
    piles.forEach(([a, b], pi) => {
      const px = x + 34 + pi * 52;
      poly(c, [[px - 24, 392], [px + 24, 392], [px + 18, 368], [px - 18, 368]], '#7a5238');
      const rrnd = rng(71 + pi);
      for (let i = 0; i < 9; i++) circ(c, px - 16 + rrnd() * 32, 362 - rrnd() * 14, 8, i % 2 ? a : b);
    });
    for (let i = 0; i < 4; i++) circ(c, x + 36 + i * 34, 332, 11, i % 2 ? '#f2b134' : '#e4572e');
  });
  stall(c, 392, '#5b5fc7', '#f6ead2', 'SILK', (x) => {
    const cols = ['#e86a92', '#7bd3c4', '#f2b134', '#9b7ede'];
    for (let i = 0; i < 4; i++) {
      const fx = x + 16 + i * 38;
      c.fillStyle = cols[i];
      c.beginPath();
      c.moveTo(fx, 312); c.lineTo(fx + 26, 312); c.lineTo(fx + 22, 392);
      c.quadraticCurveTo(fx + 13, 382, fx + 4, 392);
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      for (let dI = 0; dI < 3; dI++) circ(c, fx + 13, 330 + dI * 22, 3.4, 'rgba(255,255,255,0.5)');
    }
  });
  // hanging lanterns
  lantern(c, 103, 150, '#ef6f6c');
  if (!alt) lantern(c, 290, 132, '#f2b134', 1.15); // diff: lantern gone
  lantern(c, 477, 150, '#7bd3c4');
  lantern(c, 196, 196, '#f4a6c0', 0.8);
  lantern(c, 388, 196, '#ffd166', 0.8);
  // crates, sacks, cat
  c.fillStyle = '#7a5238'; c.fillRect(196, 486, 52, 40);
  c.strokeStyle = '#4c2f1c'; c.lineWidth = 3; c.strokeRect(196, 486, 52, 40);
  c.beginPath(); c.moveTo(196, 486); c.lineTo(248, 526); c.moveTo(248, 486); c.lineTo(196, 526); c.stroke();
  if (!alt) cat(c, 222, 472, 0.9, '#e8873a'); // diff: market cat gone
  const sack = (x, col) => {
    c.beginPath(); c.ellipse(x, 506, 24, 20, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill();
    poly(c, [[x - 9, 490], [x + 9, 490], [x, 478]], col);
  };
  sack(60, '#a98a5f'); sack(104, '#8f7350');
  sack(520, alt ? '#7fb069' : '#a98a5f'); // diff: sack colour
  // banner across the top of the stalls
  c.strokeStyle = 'rgba(10,8,24,0.9)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(30, 176); c.quadraticCurveTo(290, 206, 550, 176); c.stroke();
  const flagCols = ['#ef6f6c', '#ffd166', '#7bd3c4', '#f4a6c0', '#9b7ede'];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const x = 30 + t * 520;
    const y = (1 - t) * (1 - t) * 176 + 2 * (1 - t) * t * 206 + t * t * 176;
    if (alt && i === 5) continue; // diff: bunting flag gone
    poly(c, [[x - 13, y], [x + 13, y], [x, y + 26]], flagCols[i % 5]);
  }
}

/* ---------------- Scene 4: Mountain observatory ---------------- */
function pine(c, x, y, s, snow = true) {
  c.fillStyle = '#4a3428'; c.fillRect(x - 4 * s, y - 18 * s, 8 * s, 20 * s);
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, ty = y - 16 * s - i * 30 * s;
    poly(c, [[x - w / 2, ty], [x + w / 2, ty], [x, ty - 42 * s]], i % 2 ? '#1f4d3a' : '#265c44');
    if (snow) poly(c, [[x - w / 4, ty - 20 * s], [x + w / 4, ty - 20 * s], [x, ty - 42 * s]], 'rgba(240,246,255,0.85)');
  }
}
function paintObservatory(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 540, [[0, '#0d1533'], [0.55, '#1d2a55'], [1, '#33477d']]);
  c.fillRect(0, 0, 580, 540);
  stars(c, 97, 170, 330);
  // milky way band
  c.save(); c.translate(290, 120); c.rotate(-0.5);
  const mg = c.createLinearGradient(0, -46, 0, 46);
  mg.addColorStop(0, 'rgba(190,205,255,0)');
  mg.addColorStop(0.5, 'rgba(190,205,255,0.20)');
  mg.addColorStop(1, 'rgba(190,205,255,0)');
  c.fillStyle = mg; c.fillRect(-360, -46, 720, 92);
  c.restore();
  // comet
  if (!alt) { // diff: comet gone
    const cg = c.createLinearGradient(96, 62, 196, 116);
    cg.addColorStop(0, 'rgba(170,225,255,0.95)'); cg.addColorStop(1, 'rgba(170,225,255,0)');
    c.strokeStyle = cg; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(96, 62); c.lineTo(196, 116); c.stroke();
    circ(c, 94, 61, 7, '#eaf7ff');
  }
  // moon and planet
  circ(c, 492, 82, 34, '#f2ecd8');
  circ(c, 478, 70, 7, '#ddd2b2'); circ(c, 504, 96, 5, '#ddd2b2'); circ(c, 488, 92, 4, '#e6dcbc');
  circ(c, 402, 140, 13, alt ? '#e07a5f' : '#d9a05b'); // diff: planet colour
  c.strokeStyle = 'rgba(240,220,180,0.8)'; c.lineWidth = 3.4;
  c.beginPath(); c.ellipse(402, 140, 24, 7, -0.35, 0, Math.PI * 2); c.stroke();
  // far mountains
  poly(c, [[0, 330], [110, 218], [205, 318], [310, 206], [430, 322], [580, 238], [580, 420], [0, 420]], '#2c3a66');
  poly(c, [[84, 246], [110, 218], [138, 248], [122, 240], [110, 252], [98, 240]], '#e8eefc');
  poly(c, [[282, 236], [310, 206], [340, 238], [324, 230], [310, 244], [296, 230]], '#e8eefc');
  // snow ground
  c.fillStyle = grad(c, 0, 380, 0, 540, [[0, '#dfe9fa'], [1, '#b9cbe9']]);
  c.beginPath(); c.moveTo(0, 404);
  c.quadraticCurveTo(180, 372, 340, 398);
  c.quadraticCurveTo(480, 418, 580, 402);
  c.lineTo(580, 540); c.lineTo(0, 540); c.closePath(); c.fill();
  const r = rng(113);
  for (let i = 0; i < 50; i++) circ(c, r() * 580, 420 + r() * 110, 1.6, 'rgba(255,255,255,0.9)');
  // observatory building
  const ox = 330;
  c.fillStyle = '#8d99b8'; c.fillRect(ox - 78, 330, 156, 104);
  c.fillStyle = '#77839f'; c.fillRect(ox + 44, 330, 34, 104);
  c.strokeStyle = 'rgba(40,50,80,0.45)'; c.lineWidth = 2;
  for (let y = 352; y < 434; y += 22) { c.beginPath(); c.moveTo(ox - 78, y); c.lineTo(ox + 78, y); c.stroke(); }
  // dome with slit and telescope
  c.beginPath(); c.arc(ox, 332, 82, Math.PI, Math.PI * 2);
  c.fillStyle = alt ? '#7a5fa8' : '#c8d2e8'; c.fill(); // diff: dome colour
  c.strokeStyle = 'rgba(40,50,80,0.5)'; c.lineWidth = 2.4;
  for (const f of [-0.6, -0.3, 0.3, 0.6]) {
    c.beginPath(); c.ellipse(ox, 332, Math.abs(f) * 130, 82, 0, Math.PI, Math.PI * 2); c.stroke();
  }
  c.save();
  c.beginPath(); c.arc(ox, 332, 82, Math.PI, Math.PI * 2); c.clip();
  c.fillStyle = '#141c38'; c.fillRect(ox - 13, 244, 26, 92);
  c.restore();
  c.save(); c.translate(ox, 318); c.rotate(alt ? -0.62 : -0.95); // diff: telescope angle
  rr(c, -11, -104, 22, 104, 8); c.fillStyle = '#e8b34b'; c.fill();
  rr(c, -14, -112, 28, 16, 5); c.fillStyle = '#8c5a1f'; c.fill();
  circ(c, 0, -104, 8, '#bfe6ff');
  c.restore();
  rr(c, ox - 16, 382, 32, 52, 12); c.fillStyle = '#33406b'; c.fill();
  circ(c, ox + 9, 408, 3, '#ffd166');
  for (const wx of [ox - 58, ox + 40]) {
    rr(c, wx, 356, 22, 26, 4); c.fillStyle = '#ffe3a1'; c.fill();
    c.strokeStyle = '#33406b'; c.lineWidth = 2.4; c.stroke();
    c.beginPath(); c.moveTo(wx + 11, 356); c.lineTo(wx + 11, 382); c.stroke();
  }
  // flag on dome
  c.strokeStyle = '#222a48'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(ox + 62, 282); c.lineTo(ox + 62, 244); c.stroke();
  if (!alt) poly(c, [[ox + 62, 244], [ox + 92, 251], [ox + 62, 260]], '#ef6f6c'); // diff: flag gone
  // cabin left
  const cx = 66, cy = 392;
  c.fillStyle = '#6e4630'; c.fillRect(cx, cy, 116, 72);
  c.strokeStyle = 'rgba(40,22,14,0.6)'; c.lineWidth = 2.4;
  for (let y = cy + 14; y < cy + 72; y += 14) { c.beginPath(); c.moveTo(cx, y); c.lineTo(cx + 116, y); c.stroke(); }
  poly(c, [[cx - 12, cy], [cx + 128, cy], [cx + 58, cy - 46]], '#4a2f28');
  poly(c, [[cx - 12, cy], [cx + 128, cy], [cx + 112, cy - 12], [cx + 4, cy - 12]], '#eef3fd');
  c.fillStyle = '#5d4038'; c.fillRect(cx + 86, cy - 52, 18, 34);
  c.fillStyle = 'rgba(235,240,252,0.85)';
  circ(c, cx + 98, cy - 64, 9, 'rgba(235,240,252,0.8)');
  circ(c, cx + 108, cy - 82, 12, 'rgba(235,240,252,0.6)');
  circ(c, cx + 122, cy - 102, 15, 'rgba(235,240,252,0.45)');
  rr(c, cx + 16, cy + 18, 26, 26, 4);
  c.fillStyle = alt ? '#2c3555' : '#ffe3a1'; c.fill(); // diff: cabin window dark
  c.strokeStyle = '#3a2418'; c.lineWidth = 2.6; c.stroke();
  rr(c, cx + 62, cy + 24, 30, 48, 5); c.fillStyle = '#8c3f3f'; c.fill();
  circ(c, cx + 84, cy + 48, 3, '#ffd166');
  // pines
  pine(c, 36, 470, 1.25); pine(c, 222, 452, 1.0); pine(c, 492, 458, 1.15);
  pine(c, 548, 486, 1.35); pine(c, 452, 430, 0.8);
  // owl on a branch
  c.strokeStyle = '#4a3428'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(196, 356); c.quadraticCurveTo(232, 344, 262, 352); c.stroke();
  if (!alt) { // diff: owl gone
    const owlX = 234, owlY = 326;
    c.beginPath(); c.ellipse(owlX, owlY, 16, 21, 0, 0, Math.PI * 2); c.fillStyle = '#8a6a4a'; c.fill();
    c.beginPath(); c.ellipse(owlX, owlY + 7, 10, 13, 0, 0, Math.PI * 2); c.fillStyle = '#d9c3a0'; c.fill();
    poly(c, [[owlX - 14, owlY - 14], [owlX - 9, owlY - 26], [owlX - 3, owlY - 15]], '#8a6a4a');
    poly(c, [[owlX + 14, owlY - 14], [owlX + 9, owlY - 26], [owlX + 3, owlY - 15]], '#8a6a4a');
    circ(c, owlX - 6, owlY - 8, 5.4, '#fdf6e0'); circ(c, owlX + 6, owlY - 8, 5.4, '#fdf6e0');
    circ(c, owlX - 6, owlY - 8, 2.6, '#1c1626'); circ(c, owlX + 6, owlY - 8, 2.6, '#1c1626');
    poly(c, [[owlX - 3, owlY - 2], [owlX + 3, owlY - 2], [owlX, owlY + 3]], '#e8873a');
  }
  // path and lamps
  c.fillStyle = 'rgba(150,170,210,0.55)';
  poly(c, [[318, 434], [344, 434], [392, 540], [262, 540]], 'rgba(150,170,210,0.5)');
  lampPost(c, 262, 508, true);
  lampPost(c, 402, 508, !alt); // diff: path lamp dark
  // snowman
  const smx = 128, smy = 508;
  circ(c, smx, smy, 24, '#f4f8ff'); circ(c, smx, smy - 36, 17, '#f4f8ff'); circ(c, smx, smy - 62, 12.5, '#f4f8ff');
  circ(c, smx - 4, smy - 65, 2, '#1c1626'); circ(c, smx + 4, smy - 65, 2, '#1c1626');
  poly(c, [[smx, smy - 60], [smx + 16, smy - 57], [smx, smy - 55]], '#e8873a');
  c.strokeStyle = alt ? '#2a9d8f' : '#c73e4e'; c.lineWidth = 7; c.lineCap = 'round'; // diff: scarf colour
  c.beginPath(); c.moveTo(smx - 11, smy - 50); c.lineTo(smx + 11, smy - 50); c.stroke();
  c.beginPath(); c.moveTo(smx + 9, smy - 50); c.lineTo(smx + 14, smy - 30); c.stroke();
  circ(c, smx, smy - 34, 2.6, '#1c1626'); circ(c, smx, smy - 24, 2.6, '#1c1626');
  c.strokeStyle = '#6e4a30'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(smx - 15, smy - 38); c.lineTo(smx - 38, smy - 56); c.stroke();
  c.beginPath(); c.moveTo(smx + 15, smy - 38); c.lineTo(smx + 36, smy - 52); c.stroke();
}

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor at Dusk', place: 'Pier 9, last light',
    paint: paintHarbor,
    diffs: [
      { id: 'flag', x: 87, y: 52, r: 30, label: 'the lighthouse flag' },
      { id: 'gull', x: 418, y: 66, r: 30, label: 'a gull in the sky' },
      { id: 'stripes', x: 72, y: 225, r: 48, label: 'the lighthouse stripes' },
      { id: 'window', x: 223, y: 248, r: 28, label: 'a lit window' },
      { id: 'sail', x: 330, y: 356, r: 52, label: 'the big sail' },
      { id: 'sign', x: 368, y: 447, r: 40, label: 'the pier sign' },
      { id: 'hull', x: 492, y: 447, r: 48, label: 'the small boat hull' },
      { id: 'barrel', x: 255, y: 511, r: 34, label: 'a barrel on the dock' },
      { id: 'cat', x: 384, y: 508, r: 32, label: 'the dock cat' },
      { id: 'lamp', x: 548, y: 426, r: 34, label: 'the dock lamp' },
    ],
  },
  {
    id: 'greenhouse', name: 'The Glass Garden', place: 'Fern house, morning',
    paint: paintGreenhouse,
    diffs: [
      { id: 'basket', x: 290, y: 84, r: 44, label: 'the hanging basket flowers' },
      { id: 'butterfly', x: 402, y: 168, r: 36, label: 'the butterfly' },
      { id: 'jar', x: 392, y: 222, r: 30, label: 'a jar on the shelf' },
      { id: 'sign', x: 88, y: 320, r: 52, label: 'the plant sign' },
      { id: 'flowers', x: 516, y: 252, r: 44, label: 'the shelf flowers' },
      { id: 'can', x: 212, y: 500, r: 46, label: 'the watering can' },
      { id: 'bow', x: 498, y: 462, r: 32, label: 'the statue bow' },
    ],
  },
  {
    id: 'market', name: 'Lantern Market', place: 'Old town, festival night',
    paint: paintMarket,
    diffs: [
      { id: 'moon', x: 508, y: 66, r: 44, label: 'the moon' },
      { id: 'lantern', x: 290, y: 132, r: 42, label: 'the gold lantern' },
      { id: 'bunting', x: 290, y: 202, r: 24, label: 'a bunting flag' },
      { id: 'awning', x: 290, y: 238, r: 36, label: 'the middle awning' },
      { id: 'sign', x: 290, y: 280, r: 50, label: 'the middle stall sign' },
      { id: 'cat', x: 222, y: 466, r: 36, label: 'the market cat' },
      { id: 'sack', x: 520, y: 502, r: 38, label: 'a sack by the silk stall' },
    ],
  },
  {
    id: 'observatory', name: 'Starwatch Peak', place: 'Observatory, clear night',
    paint: paintObservatory,
    diffs: [
      { id: 'comet', x: 120, y: 76, r: 52, label: 'the comet' },
      { id: 'planet', x: 402, y: 140, r: 36, label: 'the ringed planet' },
      { id: 'dome', x: 288, y: 300, r: 46, label: 'the observatory dome' },
      { id: 'scope', x: 342, y: 258, r: 40, label: 'the telescope aim' },
      { id: 'flag', x: 406, y: 252, r: 30, label: 'the dome flag' },
      { id: 'owl', x: 234, y: 324, r: 38, label: 'the owl' },
      { id: 'window', x: 95, y: 423, r: 32, label: 'the cabin window' },
      { id: 'scarf', x: 128, y: 466, r: 38, label: 'the snowman scarf' },
      { id: 'lamp', x: 402, y: 420, r: 36, label: 'a path lamp' },
    ],
  },
];
