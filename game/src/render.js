// Twin Postcards — all canvas drawing. Every scene is drawn in code
// (no image assets); the right picture is the same scene with each
// difference in config.js applied, so the two are truly near-identical.
import { SCENE_W, SCENE_H, LEVELS } from "./config.js";
import { remaining, foundCount, formatClock, HINTS_PER_LEVEL } from "./world.js";

export const W = 1280;
export const H = 800;
export const PANELS = [
  { x: 32, y: 118, w: SCENE_W, h: SCENE_H, tag: "ORIGINAL" },
  { x: 652, y: 118, w: SCENE_W, h: SCENE_H, tag: "POSTCARD COPY" },
];

const INK = "#22304a";
const CREAM = "#fff6e3";
const AMBER = "#f2a541";
const GREEN = "#2fae6e";
const RED = "#e4572e";

// ---------- small drawing helpers ----------
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, width = 3, cap = "round") {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = cap; c.stroke();
}
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function text(c, str, x, y, size, color, align = "center", weight = "700", font = "system-ui, sans-serif") {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(str, x, y);
}
function cloud(c, x, y, s, fill = "rgba(255,255,255,.92)") {
  ell(c, x, y, 42 * s, 17 * s, fill);
  ell(c, x - 30 * s, y + 5 * s, 28 * s, 13 * s, fill);
  ell(c, x + 32 * s, y + 5 * s, 30 * s, 14 * s, fill);
  ell(c, x + 2 * s, y - 11 * s, 26 * s, 15 * s, fill);
}
function bird(c, x, y, s, color = "#33506e") {
  c.beginPath();
  c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = color; c.lineWidth = 3 * s; c.lineCap = "round"; c.stroke();
}
function cat(c, x, y, s, body = "#f4a259", bow = null) {
  // sitting cat, x/y = ground centre
  ell(c, x, y - 20 * s, 20 * s, 24 * s, body); // body
  circ(c, x, y - 52 * s, 17 * s, body); // head
  poly(c, [[x - 15 * s, y - 62 * s], [x - 12 * s, y - 80 * s], [x - 3 * s, y - 66 * s]], body);
  poly(c, [[x + 15 * s, y - 62 * s], [x + 12 * s, y - 80 * s], [x + 3 * s, y - 66 * s]], body);
  poly(c, [[x - 12 * s, y - 64 * s], [x - 11 * s, y - 74 * s], [x - 6 * s, y - 65 * s]], "#ffd9c0");
  poly(c, [[x + 12 * s, y - 64 * s], [x + 11 * s, y - 74 * s], [x + 6 * s, y - 65 * s]], "#ffd9c0");
  // tail curling round the front
  c.beginPath(); c.arc(x + 16 * s, y - 8 * s, 16 * s, -0.4, Math.PI * 0.95);
  c.strokeStyle = body; c.lineWidth = 8 * s; c.lineCap = "round"; c.stroke();
  circ(c, x - 6 * s, y - 54 * s, 2.2 * s, INK);
  circ(c, x + 6 * s, y - 54 * s, 2.2 * s, INK);
  poly(c, [[x - 2.5 * s, y - 47 * s], [x + 2.5 * s, y - 47 * s], [x, y - 44 * s]], "#c65d3b");
  line(c, x - 16 * s, y - 46 * s, x - 7 * s, y - 45 * s, "rgba(34,48,74,.55)", 1.4 * s);
  line(c, x + 16 * s, y - 46 * s, x + 7 * s, y - 45 * s, "rgba(34,48,74,.55)", 1.4 * s);
  ell(c, x - 10 * s, y - 2 * s, 8 * s, 4 * s, body);
  ell(c, x + 10 * s, y - 2 * s, 8 * s, 4 * s, body);
  if (bow) {
    poly(c, [[x + 10 * s, y - 72 * s], [x + 24 * s, y - 80 * s], [x + 24 * s, y - 64 * s]], bow);
    poly(c, [[x + 10 * s, y - 72 * s], [x - 2 * s, y - 80 * s], [x - 2 * s, y - 64 * s]], bow);
    circ(c, x + 10 * s, y - 72 * s, 4 * s, bow);
  }
}
function person(c, x, y, s, skin, hair, shirt, hat = null) {
  // simple seated/standing figure, x/y = feet centre
  line(c, x - 6 * s, y - 34 * s, x - 8 * s, y, "#3c4a63", 9 * s);
  line(c, x + 6 * s, y - 34 * s, x + 9 * s, y, "#3c4a63", 9 * s);
  rr(c, x - 15 * s, y - 78 * s, 30 * s, 48 * s, 12 * s); c.fillStyle = shirt; c.fill();
  line(c, x - 14 * s, y - 68 * s, x - 26 * s, y - 42 * s, shirt, 9 * s);
  line(c, x + 14 * s, y - 68 * s, x + 26 * s, y - 46 * s, shirt, 9 * s);
  circ(c, x - 27 * s, y - 40 * s, 5 * s, skin);
  circ(c, x + 27 * s, y - 44 * s, 5 * s, skin);
  circ(c, x, y - 94 * s, 15 * s, skin);
  c.beginPath(); c.arc(x, y - 97 * s, 15 * s, Math.PI, Math.PI * 2); c.fillStyle = hair; c.fill();
  if (hat) {
    ell(c, x, y - 106 * s, 24 * s, 6 * s, hat);
    rr(c, x - 13 * s, y - 122 * s, 26 * s, 17 * s, 6 * s); c.fillStyle = hat; c.fill();
  }
  circ(c, x - 5 * s, y - 93 * s, 1.8 * s, INK);
  circ(c, x + 5 * s, y - 93 * s, 1.8 * s, INK);
  c.beginPath(); c.arc(x, y - 88 * s, 5 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = INK; c.lineWidth = 1.8 * s; c.stroke();
}
function flower(c, x, y, s, petal, centre = "#ffd166") {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ell(c, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 6 * s, 4.5 * s, petal, a);
  }
  circ(c, x, y, 4 * s, centre);
}
function tree(c, x, y, s, leaf = "#3e7d4e", leaf2 = "#57a05e") {
  poly(c, [[x - 9 * s, y], [x - 4 * s, y - 90 * s], [x + 5 * s, y - 90 * s], [x + 10 * s, y]], "#6b4632");
  line(c, x, y - 70 * s, x - 38 * s, y - 108 * s, "#6b4632", 9 * s);
  line(c, x + 2 * s, y - 78 * s, x + 40 * s, y - 112 * s, "#6b4632", 9 * s);
  circ(c, x, y - 138 * s, 52 * s, leaf);
  circ(c, x - 44 * s, y - 112 * s, 38 * s, leaf2);
  circ(c, x + 46 * s, y - 114 * s, 40 * s, leaf);
  circ(c, x - 8 * s, y - 162 * s, 36 * s, leaf2);
  circ(c, x + 26 * s, y - 150 * s, 30 * s, leaf2);
}

// ---------- Scene 1: Harbor at Dawn ----------
function drawHarbor(c, has) {
  grad(c, 0, 0, SCENE_W, 330, [[0, "#8ec9e8"], [0.55, "#cdeaf2"], [1, "#ffe3b3"]]);
  // sun (difference: colour)
  const sunCol = has("sun") ? "#ff7a59" : "#ffd166";
  circ(c, 96, 88, 52, "rgba(255,209,102,.35)");
  circ(c, 96, 88, 38, sunCol);
  circ(c, 96, 88, 38, null);
  c.beginPath(); c.arc(96, 88, 38, 0, Math.PI * 2);
  c.strokeStyle = "rgba(228,120,40,.5)"; c.lineWidth = 3; c.stroke();
  cloud(c, 210, 62, 0.9); cloud(c, 430, 48, 0.75); cloud(c, 520, 108, 0.6);
  // gulls (difference: one missing)
  bird(c, 258, 82, 1); bird(c, 342, 66, 0.85);
  if (!has("birds")) bird(c, 300, 74, 1.15);
  bird(c, 392, 96, 0.7);
  // distant headland + hills
  poly(c, [[0, 300], [90, 238], [190, 272], [300, 300]], "#7fae9b");
  poly(c, [[330, 300], [440, 250], [596, 296], [596, 330], [330, 330]], "#93bfa4");
  // sea
  grad(c, 0, 300, SCENE_W, 212, [[0, "#4fa8b8"], [0.4, "#2e7f9e"], [1, "#1f5f83"]]);
  for (let i = 0; i < 26; i++) {
    const wx = 18 + ((i * 83) % 560), wy = 322 + ((i * 37) % 150);
    c.beginPath(); c.arc(wx, wy, 13, Math.PI * 1.1, Math.PI * 1.9);
    c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2.4; c.stroke();
  }
  // sun glitter path
  for (let i = 0; i < 9; i++) {
    const gy = 312 + i * 15, gw = 16 + i * 5;
    line(c, 96 - gw / 2 + (i % 3) * 6, gy, 96 + gw / 2, gy, "rgba(255,209,102,.55)", 3.5);
  }
  // cottages on the quay
  const cottage = (x, y, wall, roof) => {
    rr(c, x, y, 74, 62, 4); c.fillStyle = wall; c.fill();
    poly(c, [[x - 7, y + 2], [x + 37, y - 34], [x + 81, y + 2]], roof);
    rr(c, x + 52, y - 30, 13, 24, 2); c.fillStyle = "#9a6a52"; c.fill();
  };
  cottage(322, 252, "#fff1d6", "#c65d3b");
  cottage(402, 246, "#fde8e0", "#a84a3a");
  cottage(256, 262, "#e8f2e4", "#5d8a66");
  // cottage windows; the marked one goes dark (difference)
  const win = (x, y, lit) => {
    rr(c, x - 10, y - 13, 20, 26, 3);
    c.fillStyle = lit ? "#ffd166" : "#33506e"; c.fill();
    c.strokeStyle = "#7a4a32"; c.lineWidth = 2.5; c.stroke();
    line(c, x, y - 13, x, y + 13, "#7a4a32", 2);
    line(c, x - 10, y, x + 10, y, "#7a4a32", 2);
  };
  win(345, 282, true); win(292, 290, true); win(442, 276, true);
  win(408, 262, !has("window"));
  // doors
  rr(c, 352, 286, 18, 28, 3); c.fillStyle = "#7a4a32"; c.fill();
  rr(c, 428, 282, 18, 26, 3); c.fillStyle = "#5d6e8a"; c.fill();
  // lighthouse on rocks (difference: stripe colour)
  poly(c, [[452, 348], [492, 306], [548, 306], [580, 348]], "#6e7b8c");
  poly(c, [[470, 348], [500, 318], [540, 348]], "#8794a6");
  const stripe = has("lighthouse") ? "#1f9e8f" : "#e4572e";
  poly(c, [[486, 312], [494, 168], [522, 168], [530, 312]], "#fdf6e9");
  c.save();
  c.beginPath(); c.moveTo(486, 312); c.lineTo(494, 168); c.lineTo(522, 168); c.lineTo(530, 312); c.closePath(); c.clip();
  c.fillStyle = stripe; c.fillRect(482, 182, 52, 30); c.fillRect(482, 244, 52, 30);
  c.fillStyle = "rgba(34,48,74,.10)"; c.fillRect(514, 160, 20, 160);
  c.restore();
  rr(c, 500, 272, 16, 26, 6); c.fillStyle = "#33506e"; c.fill();
  rr(c, 488, 146, 40, 24, 4); c.fillStyle = "#33506e"; c.fill();
  circ(c, 508, 158, 8, "#ffe9a3");
  poly(c, [[484, 148], [508, 124], [532, 148]], "#c65d3b");
  circ(c, 508, 122, 4, "#c65d3b");
  // big sailboat (difference: pennant)
  line(c, 196, 352, 196, 226, "#6b4632", 5);
  poly(c, [[202, 234], [202, 338], [262, 338]], "#fffaf0");
  poly(c, [[190, 248], [190, 338], [142, 338]], "#ffe3b3");
  c.beginPath(); c.moveTo(202, 234); c.lineTo(262, 338); c.strokeStyle = "rgba(122,74,50,.45)"; c.lineWidth = 2; c.stroke();
  if (!has("flag")) poly(c, [[196, 226], [196, 246], [228, 236]], "#e4572e");
  poly(c, [[132, 352], [272, 352], [250, 382], [156, 382]], "#b84a39");
  line(c, 140, 362, 264, 362, "#ffd166", 5);
  circ(c, 182, 370, 6, "#fff6e3"); circ(c, 208, 370, 6, "#fff6e3"); circ(c, 234, 370, 6, "#fff6e3");
  ell(c, 202, 392, 72, 7, "rgba(255,255,255,.28)");
  // small fishing boat
  line(c, 420, 392, 420, 330, "#6b4632", 4);
  poly(c, [[425, 336], [425, 386], [462, 386]], "#e8f2e4");
  poly(c, [[372, 394], [472, 394], [454, 416], [390, 416]], "#2e7f9e");
  line(c, 380, 403, 464, 403, "#fff6e3", 4);
  ell(c, 422, 424, 54, 6, "rgba(255,255,255,.25)");
  // buoy (difference: colour)
  const buoyCol = has("buoy") ? "#7b5ea7" : "#e4572e";
  poly(c, [[314, 420], [330, 384], [346, 420]], buoyCol);
  line(c, 320, 406, 340, 406, "#fff6e3", 6);
  circ(c, 330, 380, 6, "#ffd166");
  ell(c, 330, 426, 26, 5, "rgba(255,255,255,.35)");
  // dock foreground
  poly(c, [[0, 512], [0, 452], [596, 432], [596, 512]], "#8a5a3b");
  for (let i = 0; i < 9; i++) line(c, 0, 458 + i * 7, 596, 438 + i * 7, "rgba(70,40,20,.35)", 2);
  for (let i = 0; i < 8; i++) line(c, 40 + i * 78, 450, 24 + i * 78, 512, "rgba(70,40,20,.30)", 2.5);
  // posts + rope
  for (const px of [36, 180, 356, 548]) {
    rr(c, px, 418, 14, 52, 4); c.fillStyle = "#6b4632"; c.fill();
    ell(c, px + 7, 418, 9, 4, "#8a5a3b");
  }
  c.beginPath(); c.moveTo(43, 428); c.quadraticCurveTo(112, 452, 187, 426);
  c.strokeStyle = "#d9c39a"; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(363, 424); c.quadraticCurveTo(458, 446, 555, 422);
  c.strokeStyle = "#d9c39a"; c.lineWidth = 4; c.stroke();
  // pier sign (difference: number)
  line(c, 92, 452, 92, 392, "#6b4632", 7);
  rr(c, 48, 364, 88, 44, 8); c.fillStyle = "#fdf6e9"; c.fill();
  c.strokeStyle = "#7a4a32"; c.lineWidth = 3.5; c.stroke();
  text(c, has("sign") ? "PIER 8" : "PIER 3", 92, 387, 25, "#33506e", "center", "800");
  // crates, barrel, bucket
  rr(c, 226, 448, 46, 40, 4); c.fillStyle = "#c98d54"; c.fill();
  c.strokeStyle = "#8a5a3b"; c.lineWidth = 3; c.stroke();
  line(c, 226, 468, 272, 468, "#8a5a3b", 3);
  rr(c, 240, 420, 38, 32, 4); c.fillStyle = "#dda868"; c.fill(); c.stroke();
  ell(c, 312, 488, 20, 6, "#7a4a32");
  rr(c, 292, 448, 40, 42, 8); c.fillStyle = "#a84a3a"; c.fill();
  line(c, 292, 462, 332, 462, "#6e7b8c", 5); line(c, 292, 478, 332, 478, "#6e7b8c", 5);
  // cat with fish (difference: fish vanishes)
  cat(c, 478, 492, 0.95);
  if (!has("catfish")) {
    ell(c, 512, 482, 20, 8, "#9fc6d8", -0.25);
    poly(c, [[528, 476], [544, 466], [542, 486]], "#7fb2c9");
    circ(c, 500, 480, 2.6, INK);
  }
  // gull on a post
  ell(c, 363, 404, 15, 10, "#ffffff", -0.2);
  circ(c, 376, 396, 7.5, "#ffffff");
  poly(c, [[382, 395], [394, 398], [382, 401]], "#f2a541");
  circ(c, 378, 394, 1.8, INK);
  poly(c, [[350, 400], [336, 392], [348, 410]], "#cfdde8");
}

// ---------- Scene 2: Café Terrace ----------
function drawCafe(c, has) {
  grad(c, 0, 0, SCENE_W, 512, [[0, "#a8d8ea"], [0.35, "#e8f2e4"], [1, "#f2e2c4"]]);
  cloud(c, 90, 44, 0.7); cloud(c, 520, 38, 0.6);
  // neighbouring rooftops
  poly(c, [[0, 120], [70, 66], [150, 120]], "#b08968");
  poly(c, [[470, 116], [540, 60], [596, 116]], "#9a7b5f");
  // café building
  rr(c, 56, 84, 484, 330, 8); c.fillStyle = "#fdf0dc"; c.fill();
  c.strokeStyle = "rgba(150,110,70,.35)"; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < 7; i++) line(c, 56, 130 + i * 44, 540, 130 + i * 44, "rgba(190,150,100,.18)", 2);
  poly(c, [[40, 92], [298, 30], [556, 92]], "#a84a3a");
  poly(c, [[40, 92], [298, 30], [556, 92], [540, 92], [298, 44], [56, 92]], "#c65d3b");
  // sign
  rr(c, 206, 50, 184, 38, 12); c.fillStyle = "#33506e"; c.fill();
  text(c, "CAFÉ POSTCARD", 298, 70, 21, "#ffe9a3", "center", "800", "Georgia, serif");
  // clock (difference: time)
  circ(c, 492, 104, 27, "#fffaf0");
  c.beginPath(); c.arc(492, 104, 27, 0, Math.PI * 2);
  c.strokeStyle = "#7a4a32"; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(c, 492 + Math.cos(a) * 21, 104 + Math.sin(a) * 21, 1.8, "#7a4a32");
  }
  if (has("clock")) { line(c, 492, 104, 492, 88, INK, 3.5); line(c, 492, 104, 506, 112, INK, 3); }
  else { line(c, 492, 104, 480, 92, INK, 3.5); line(c, 492, 104, 492, 86, INK, 3); }
  circ(c, 492, 104, 3, "#e4572e");
  // awning over the big window (difference: stripe colour)
  const awn = has("awning") ? "#1f9e8f" : "#e4572e";
  for (let i = 0; i < 8; i++) {
    poly(c, [[96 + i * 26, 96], [122 + i * 26, 96], [130 + i * 26, 140], [88 + i * 26, 140]],
      i % 2 ? "#fff6e3" : awn);
  }
  for (let i = 0; i < 8; i++) ell(c, 101 + i * 26, 141, 13, 7, i % 2 ? "#fff6e3" : awn);
  // big window with barista
  rr(c, 96, 148, 208, 150, 8); c.fillStyle = "#bfe0ea"; c.fill();
  c.strokeStyle = "#7a4a32"; c.lineWidth = 5; c.stroke();
  line(c, 200, 148, 200, 298, "#7a4a32", 4);
  line(c, 96, 222, 304, 222, "#7a4a32", 3);
  poly(c, [[110, 290], [170, 160], [205, 160], [145, 290]], "rgba(255,255,255,.35)");
  person(c, 252, 296, 0.92, "#f2c29b", "#4a3226", "#33506e");
  rr(c, 236, 238, 32, 34, 6); c.fillStyle = "#fff6e3"; c.fill(); // apron
  // shelves with cups inside window
  line(c, 112, 196, 188, 196, "#7a4a32", 4);
  for (let i = 0; i < 4; i++) { rr(c, 120 + i * 18, 182, 12, 13, 3); c.fillStyle = ["#e4572e", "#f2a541", "#2fae6e", "#7b5ea7"][i]; c.fill(); }
  // door + round window
  rr(c, 356, 176, 76, 196, 10); c.fillStyle = "#5d8a66"; c.fill();
  c.strokeStyle = "#44664c"; c.lineWidth = 4; c.stroke();
  circ(c, 394, 222, 22, "#ffe9a3");
  c.beginPath(); c.arc(394, 222, 22, 0, Math.PI * 2); c.strokeStyle = "#44664c"; c.lineWidth = 4; c.stroke();
  line(c, 394, 200, 394, 244, "#44664c", 3); line(c, 372, 222, 416, 222, "#44664c", 3);
  circ(c, 420, 286, 5, "#ffd166");
  rr(c, 368, 262, 24, 92, 6); c.strokeStyle = "rgba(68,102,76,.8)"; c.lineWidth = 3; c.stroke();
  rr(c, 398, 262, 24, 92, 6); c.stroke();
  // side window with curtains
  rr(c, 452, 168, 72, 96, 8); c.fillStyle = "#bfe0ea"; c.fill();
  c.strokeStyle = "#7a4a32"; c.lineWidth = 4; c.stroke();
  poly(c, [[452, 168], [478, 168], [466, 264], [452, 264]], "#f4a9b8");
  poly(c, [[524, 168], [498, 168], [510, 264], [524, 264]], "#f4a9b8");
  // string lights (difference: one bulb out)
  c.beginPath(); c.moveTo(66, 150); c.quadraticCurveTo(298, 214, 530, 146);
  c.strokeStyle = "rgba(51,80,110,.65)"; c.lineWidth = 2.5; c.stroke();
  const bulbCols = ["#ffd166", "#ff8fa3", "#7fd1ae", "#8ec9e8", "#f2a541"];
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const bx = 66 + t * 464;
    const by = 150 + (1 - t) * 0 + Math.sin(t * Math.PI) * 34 - t * 4 + 8;
    const isDiff = i === 6; // near (348,176)
    const lit = !(isDiff && has("lights"));
    line(c, bx, by - 8, bx, by, "rgba(51,80,110,.65)", 2);
    if (lit) circ(c, bx, by + 5, 11, "rgba(255,209,102,.35)");
    circ(c, bx, by + 5, 6.5, lit ? bulbCols[i % 5] : "#8a93a3");
  }
  // terrace ground: cobbles
  grad(c, 0, 414, SCENE_W, 98, [[0, "#d9c39a"], [1, "#bfa071"]]);
  for (let rI = 0; rI < 3; rI++)
    for (let i = 0; i < 12; i++)
      ell(c, 28 + i * 50 + (rI % 2) * 24, 434 + rI * 30, 23, 11, "rgba(255,246,227,.30)");
  // menu A-board (difference: special)
  poly(c, [[52, 352], [116, 352], [104, 268], [64, 268]], "#33506e");
  poly(c, [[58, 344], [110, 344], [100, 276], [68, 276]], "#fdf6e9");
  text(c, "MENU", 84, 288, 15, "#33506e", "center", "800");
  line(c, 66, 300, 102, 300, "#c9b896", 2.5);
  if (has("menu")) {
    text(c, "TART", 84, 314, 15, "#e4572e", "center", "800");
    circ(c, 84, 332, 8, "#f2a541"); circ(c, 84, 330, 3, "#e4572e");
  } else {
    text(c, "SOUP", 84, 314, 15, "#2fae6e", "center", "800");
    ell(c, 84, 332, 11, 6, "#8ec9e8"); line(c, 73, 330, 95, 330, "#33506e", 2.5);
  }
  // table helper
  const table = (x, y) => {
    ell(c, x, y + 58, 46, 8, "rgba(90,60,30,.25)");
    line(c, x, y + 6, x, y + 56, "#5a4632", 6);
    ell(c, x, y + 58, 24, 6, "#5a4632");
    ell(c, x, y, 58, 15, "#fffaf0");
    ell(c, x, y - 3, 58, 15, "#ffffff");
    c.beginPath(); c.ellipse(x, y - 3, 58, 15, 0, 0, Math.PI * 2);
    c.strokeStyle = "#d9c39a"; c.lineWidth = 2.5; c.stroke();
  };
  const chair = (x, y, col) => {
    rr(c, x - 20, y - 52, 40, 44, 10); c.fillStyle = col; c.fill();
    rr(c, x - 22, y - 12, 44, 12, 5); c.fillStyle = col; c.fill();
    line(c, x - 16, y, x - 18, y + 34, "#5a4632", 5);
    line(c, x + 16, y, x + 18, y + 34, "#5a4632", 5);
  };
  // left table: espresso with steam (difference)
  chair(196, 402, "#7fb2c9");
  table(252, 372);
  rr(c, 238, 348, 28, 18, 5); c.fillStyle = "#e4572e"; c.fill();
  c.beginPath(); c.arc(270, 357, 8, -1.2, 1.2); c.strokeStyle = "#e4572e"; c.lineWidth = 4; c.stroke();
  ell(c, 252, 349, 13, 4, "#6b4632");
  if (!has("steam")) {
    for (const sx of [244, 256]) {
      c.beginPath(); c.moveTo(sx, 340);
      c.bezierCurveTo(sx - 6, 328, sx + 6, 320, sx, 308);
      c.strokeStyle = "rgba(120,140,160,.75)"; c.lineWidth = 3.5; c.lineCap = "round"; c.stroke();
    }
  }
  // customer at left table
  person(c, 168, 438, 0.95, "#c98a5e", "#22304a", "#f2a541", "#e4572e");
  // right table: croissants (difference: one eaten)
  chair(452, 408, "#f4a9b8");
  table(392, 380);
  ell(c, 392, 372, 34, 10, "#e8eef4");
  const croissant = (x, y, rot) => {
    c.save(); c.translate(x, y); c.rotate(rot);
    ell(c, 0, 0, 17, 9, "#dda868");
    ell(c, -13, 3, 8, 6, "#c98d54"); ell(c, 13, 3, 8, 6, "#c98d54");
    line(c, -6, -7, -4, 7, "#b07a3e", 2.5); line(c, 6, -7, 4, 7, "#b07a3e", 2.5);
    c.restore();
  };
  croissant(380, 364, -0.25);
  if (!has("croissant")) croissant(406, 362, 0.35);
  rr(c, 428, 356, 22, 16, 4); c.fillStyle = "#33506e"; c.fill();
  ell(c, 439, 357, 10, 3.5, "#6b4632");
  person(c, 488, 446, 0.95, "#f2c29b", "#7a4a32", "#7b5ea7");
  // planter with flowers (difference: colour)
  rr(c, 484, 356, 64, 40, 8); c.fillStyle = "#a84a3a"; c.fill();
  rr(c, 480, 348, 72, 14, 6); c.fillStyle = "#c65d3b"; c.fill();
  ell(c, 516, 340, 34, 16, "#3e7d4e");
  const petal = has("flower") ? "#9b7ed9" : "#ff8fa3";
  flower(c, 494, 332, 1, petal); flower(c, 516, 324, 1.1, petal); flower(c, 538, 334, 1, petal);
  flower(c, 505, 344, 0.85, petal); flower(c, 528, 346, 0.85, petal);
  // small planter left of door
  rr(c, 318, 378, 44, 34, 7); c.fillStyle = "#5d8a66"; c.fill();
  ell(c, 340, 372, 24, 13, "#3e7d4e");
  flower(c, 330, 364, 0.85, "#ffd166"); flower(c, 350, 366, 0.85, "#ff8fa3");
  // parasol foreground left (difference: colour)
  const umb = has("umbrella") ? "#1f9e8f" : "#e4572e";
  line(c, 140, 512, 140, 428, "#5a4632", 6);
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i / 6) * Math.PI, a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    poly(c, [[140, 428], [140 + Math.cos(a1) * 86, 428 + Math.sin(a1) * 52],
      [140 + Math.cos(a2) * 86, 428 + Math.sin(a2) * 52]], i % 2 ? "#fff6e3" : umb);
  }
  circ(c, 140, 374, 6, umb);
  table(140, 486);
  rr(c, 122, 464, 24, 15, 4); c.fillStyle = "#2fae6e"; c.fill();
  ell(c, 168, 478, 18, 6, "#e8eef4");
  croissant(168, 472, 0.15);
  // café cat (difference: bow)
  cat(c, 472, 502, 0.8, "#8a93a3", has("cat") ? null : "#e4572e");
  // bicycle hint at right edge
  circ(c, 556, 462, 24, null);
  c.beginPath(); c.arc(556, 462, 24, 0, Math.PI * 2); c.strokeStyle = "#33506e"; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(596, 462, 24, 0, Math.PI * 2); c.stroke();
  line(c, 556, 462, 578, 424, "#e4572e", 4); line(c, 578, 424, 596, 462, "#e4572e", 4);
  line(c, 566, 422, 590, 420, "#33506e", 4);
}

// ---------- Scene 3: Moon Garden ----------
function drawGarden(c, has) {
  grad(c, 0, 0, SCENE_W, 512, [[0, "#1d2a52"], [0.45, "#33477e"], [0.75, "#4a6a8a"], [1, "#2e5d4b"]]);
  // stars (difference: one bright star missing)
  const star = (x, y, s, col = "#ffe9a3") => {
    poly(c, [[x, y - 9 * s], [x + 2.5 * s, y - 2.5 * s], [x + 9 * s, y], [x + 2.5 * s, y + 2.5 * s],
      [x, y + 9 * s], [x - 2.5 * s, y + 2.5 * s], [x - 9 * s, y], [x - 2.5 * s, y - 2.5 * s]], col);
  };
  const stars = [[52, 52, 0.8], [210, 44, 0.7], [300, 84, 0.9], [368, 40, 0.65], [430, 120, 0.7],
    [92, 128, 0.6], [556, 168, 0.75], [250, 130, 0.55], [40, 196, 0.6], [338, 150, 0.6]];
  for (const [x, y, s] of stars) star(x, y, s);
  for (let i = 0; i < 40; i++) circ(c, 14 + ((i * 149) % 570), 16 + ((i * 67) % 190), 1.6, "rgba(255,255,255,.75)");
  if (!has("stars")) star(150, 78, 1.5);
  // moon (difference: full vs crescent)
  circ(c, 496, 84, 54, "rgba(255,233,163,.18)");
  circ(c, 496, 84, 38, "#ffe9a3");
  circ(c, 482, 72, 7, "rgba(217,180,90,.5)"); circ(c, 508, 96, 5.5, "rgba(217,180,90,.5)");
  circ(c, 492, 100, 4, "rgba(217,180,90,.45)");
  if (has("moon")) circ(c, 518, 72, 33, "#26355e");
  cloud(c, 120, 150, 0.8, "rgba(70,90,140,.55)");
  cloud(c, 420, 176, 0.65, "rgba(70,90,140,.45)");
  // far hills + cottage silhouette
  poly(c, [[0, 330], [120, 262], [260, 316], [400, 272], [596, 326], [596, 512], [0, 512]], "#274b3e");
  rr(c, 428, 268, 66, 48, 4); c.fillStyle = "#1d2a52"; c.fill();
  poly(c, [[420, 270], [461, 240], [502, 270]], "#16213f");
  rr(c, 448, 284, 16, 20, 3); c.fillStyle = "#ffd166"; c.fill();
  rr(c, 472, 290, 13, 26, 3); c.fillStyle = "#101a33"; c.fill();
  // ground
  grad(c, 0, 368, SCENE_W, 144, [[0, "#2e6b4f"], [1, "#1f4d38"]]);
  for (let i = 0; i < 60; i++) {
    const gx = 10 + ((i * 97) % 580), gy = 396 + ((i * 53) % 108);
    line(c, gx, gy, gx - 3, gy - 9, "rgba(127,209,174,.5)", 2);
    line(c, gx + 4, gy, gx + 7, gy - 8, "rgba(127,209,174,.4)", 2);
  }
  // winding path
  poly(c, [[306, 512], [330, 398], [352, 398], [392, 512]], "#cbb489");
  for (let i = 0; i < 5; i++) ell(c, 338 + i * 7, 416 + i * 22, 15 + i * 2, 6, "rgba(255,246,227,.35)");
  // big apple tree (difference: one apple) + owl (difference: eyes)
  tree(c, 262, 392, 1.25, "#26543c", "#35704c");
  const apples = [[216, 240], [252, 214], [300, 226], [326, 262], [232, 282], [288, 286], [262, 256]];
  apples.forEach(([x, y]) => {
    circ(c, x, y, 8, "#e4572e"); line(c, x, y - 8, x + 3, y - 14, "#6b4632", 2.5);
    ell(c, x + 7, y - 12, 6, 3.5, "#57a05e", -0.5);
  });
  // a high apple at the hotspot itself
  if (!has("apples")) {
    circ(c, 262, 168, 9, "#e4572e"); line(c, 262, 159, 265, 152, "#6b4632", 2.5);
    ell(c, 270, 154, 7, 4, "#57a05e", -0.5);
  }
  // owl on a branch, left
  line(c, 40, 252, 176, 232, "#4a3226", 10);
  ell(c, 104, 204, 24, 30, "#8a6a4a");
  ell(c, 104, 212, 15, 20, "#e8d5b5");
  circ(c, 104, 176, 19, "#9a7b5f");
  poly(c, [[88, 164], [90, 148], [100, 160]], "#8a6a4a");
  poly(c, [[120, 164], [118, 148], [108, 160]], "#8a6a4a");
  circ(c, 96, 176, 8, "#fff6e3"); circ(c, 112, 176, 8, "#fff6e3");
  if (has("owl")) {
    line(c, 90, 176, 102, 176, INK, 3); line(c, 106, 176, 118, 176, INK, 3);
  } else {
    circ(c, 96, 176, 3.6, INK); circ(c, 112, 176, 3.6, INK);
    circ(c, 97.5, 174.5, 1.2, "#fff"); circ(c, 113.5, 174.5, 1.2, "#fff");
  }
  poly(c, [[100, 184], [108, 184], [104, 190]], "#f2a541");
  ell(c, 82, 206, 9, 20, "#7a5a3e", 0.25); ell(c, 126, 206, 9, 20, "#7a5a3e", -0.25);
  line(c, 96, 234, 96, 242, "#f2a541", 3.5); line(c, 112, 234, 112, 242, "#f2a541", 3.5);
  // right tree
  tree(c, 548, 400, 0.95, "#26543c", "#2f6444");
  // hanging lantern (difference: colour)
  line(c, 412, 196, 412, 226, "#d9c39a", 2.5);
  const lamp = has("lantern") ? "#ff8fa3" : "#ffd166";
  circ(c, 412, 252, 34, has("lantern") ? "rgba(255,143,163,.22)" : "rgba(255,209,102,.22)");
  rr(c, 394, 228, 36, 48, 14); c.fillStyle = lamp; c.fill();
  c.strokeStyle = "rgba(122,74,50,.6)"; c.lineWidth = 2.5; c.stroke();
  line(c, 394, 240, 430, 240, "rgba(122,74,50,.45)", 2);
  line(c, 394, 252, 430, 252, "rgba(122,74,50,.45)", 2);
  line(c, 394, 264, 430, 264, "rgba(122,74,50,.45)", 2);
  rr(c, 402, 220, 20, 9, 3); c.fillStyle = "#7a4a32"; c.fill();
  line(c, 412, 276, 412, 292, "#e4572e", 3);
  circ(c, 412, 296, 4, "#e4572e");
  // fence + gate (difference: open)
  const fenceRun = (x1, x2) => {
    line(c, x1, 356, x2, 356, "#8a6a4a", 6);
    line(c, x1, 384, x2, 384, "#8a6a4a", 6);
    for (let x = x1 + 6; x < x2; x += 30) {
      poly(c, [[x - 7, 398], [x - 7, 340], [x, 330], [x + 7, 340], [x + 7, 398]], "#a07a52");
    }
  };
  fenceRun(6, 292);
  fenceRun(392, 590);
  // gate between 292..392, centred on hotspot (330,356)-ish
  if (has("gate")) {
    // swung open: foreshortened panel angled away
    poly(c, [[292, 338], [330, 352], [330, 404], [292, 398]], "#b08968");
    line(c, 292, 356, 330, 368, "#7a5a3e", 5);
    line(c, 292, 382, 330, 392, "#7a5a3e", 5);
    circ(c, 324, 380, 4.5, "#ffd166");
  } else {
    rr(c, 296, 336, 92, 64, 6); c.fillStyle = "#b08968"; c.fill();
    c.strokeStyle = "#7a5a3e"; c.lineWidth = 3.5; c.stroke();
    line(c, 296, 356, 388, 356, "#7a5a3e", 5);
    line(c, 296, 382, 388, 382, "#7a5a3e", 5);
    line(c, 300, 340, 384, 396, "rgba(122,90,62,.7)", 5);
    circ(c, 378, 368, 5, "#ffd166");
  }
  rr(c, 288, 328, 12, 76, 4); c.fillStyle = "#7a5a3e"; c.fill();
  rr(c, 386, 328, 12, 76, 4); c.fillStyle = "#7a5a3e"; c.fill();
  // toadstools (difference: spots)
  const mushroom = (x, y, s, spots) => {
    rr(c, x - 8 * s, y - 22 * s, 16 * s, 24 * s, 6 * s); c.fillStyle = "#fdf0dc"; c.fill();
    c.beginPath(); c.arc(x, y - 20 * s, 26 * s, Math.PI, 0); c.closePath();
    c.fillStyle = "#c65d3b"; c.fill();
    if (spots) {
      circ(c, x - 12 * s, y - 32 * s, 4.5 * s, "#fff6e3");
      circ(c, x + 4 * s, y - 40 * s, 5.5 * s, "#fff6e3");
      circ(c, x + 15 * s, y - 28 * s, 4 * s, "#fff6e3");
    }
  };
  mushroom(168, 398, 1.15, !has("mushroom"));
  mushroom(118, 410, 0.75, true);
  mushroom(214, 414, 0.6, true);
  // pond with lily (difference: bloom)
  ell(c, 492, 452, 104, 46, "#2e6a8a");
  ell(c, 492, 446, 96, 40, "#3a82a8");
  for (let i = 0; i < 6; i++) {
    c.beginPath(); c.arc(428 + i * 26, 438 + (i % 3) * 14, 10, Math.PI * 1.1, Math.PI * 1.9);
    c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 2.2; c.stroke();
  }
  ell(c, 452, 462, 26, 11, "#2f7d4f");
  ell(c, 528, 468, 22, 10, "#35704c");
  ell(c, 478, 430, 30, 13, "#2f7d4f");
  poly(c, [[478, 430], [508, 422], [506, 438]], "#3a82a8");
  if (has("lily")) flower(c, 478, 420, 1.5, "#ff8fa3", "#ffd166");
  else { ell(c, 478, 422, 7, 10, "#57a05e"); line(c, 478, 414, 478, 430, "#2f7d4f", 2.5); }
  // frog on a pad
  ell(c, 548, 440, 13, 9, "#57a05e");
  circ(c, 542, 431, 5, "#57a05e"); circ(c, 554, 431, 5, "#57a05e");
  circ(c, 542, 430, 2.2, INK); circ(c, 554, 430, 2.2, INK);
  // fox sitting (difference: tail tip)
  const fox = "#e07b39";
  ell(c, 250, 466, 26, 30, fox);
  ell(c, 250, 476, 15, 20, "#fdf0dc");
  circ(c, 250, 426, 21, fox);
  poly(c, [[233, 414], [230, 392], [246, 406]], fox);
  poly(c, [[267, 414], [270, 392], [254, 406]], fox);
  poly(c, [[236, 410], [234, 398], [243, 406]], "#5a3a2a");
  poly(c, [[264, 410], [266, 398], [257, 406]], "#5a3a2a");
  ell(c, 250, 438, 12, 9, "#fdf0dc");
  circ(c, 242, 424, 2.6, INK); circ(c, 258, 424, 2.6, INK);
  circ(c, 250, 434, 3.4, INK);
  // bushy tail sweeping right, tip is the difference
  c.beginPath(); c.moveTo(268, 486);
  c.quadraticCurveTo(322, 492, 316, 452);
  c.quadraticCurveTo(312, 428, 288, 440);
  c.quadraticCurveTo(272, 452, 268, 486);
  c.fillStyle = fox; c.fill();
  if (!has("fox")) {
    c.beginPath(); c.moveTo(316, 452);
    c.quadraticCurveTo(312, 428, 288, 440);
    c.quadraticCurveTo(300, 448, 302, 464);
    c.quadraticCurveTo(310, 460, 316, 452);
    c.fillStyle = "#fdf0dc"; c.fill();
  }
  ell(c, 236, 496, 10, 5, fox); ell(c, 264, 496, 10, 5, fox);
  // flower beds
  const bedCols = ["#ff8fa3", "#ffd166", "#c3a6e8", "#ff9e6e"];
  for (let i = 0; i < 14; i++) {
    const fx = 26 + ((i * 83) % 300), fy = 452 + ((i * 37) % 48);
    if (Math.hypot(fx - 250, fy - 466) < 52) continue;
    line(c, fx, fy + 12, fx, fy, "#2f7d4f", 2.5);
    flower(c, fx, fy - 2, 0.75, bedCols[i % 4]);
  }
  // fireflies (difference: cluster moves)
  const flies = has("fireflies")
    ? [[470, 300], [492, 332], [528, 296], [548, 330], [512, 316], [486, 352]]
    : [[492, 296], [512, 316], [532, 300], [502, 338], [524, 340], [546, 322]];
  for (const [x, y] of flies) {
    circ(c, x, y, 10, "rgba(255,233,163,.22)");
    circ(c, x, y, 3.2, "#ffe9a3");
  }
  // a few stray fireflies elsewhere (same in both)
  for (const [x, y] of [[70, 320], [150, 300], [380, 150], [90, 430]]) {
    circ(c, x, y, 8, "rgba(255,233,163,.18)");
    circ(c, x, y, 2.6, "#ffe9a3");
  }
}

const SCENES = { harbor: drawHarbor, cafe: drawCafe, garden: drawGarden };

// ---------- frame, HUD, overlays ----------
export function buttonsFor(s, muted) {
  const btns = [];
  const y = 726, h = 48;
  btns.push({ id: "hint", x: 32, y, w: 168, h, label: `✦ Hint (${s.hintsLeft})  [H]`, disabled: s.screen !== "playing" || s.hintsLeft <= 0 });
  btns.push({ id: "pause", x: 212, y, w: 150, h, label: s.screen === "paused" ? "▶ Resume [P]" : "❚❚ Pause  [P]", disabled: !(s.screen === "playing" || s.screen === "paused") });
  btns.push({ id: "restart", x: 374, y, w: 150, h, label: "↺ Restart  [R]" });
  btns.push({ id: "mode", x: 536, y, w: 196, h, label: s.mode === "timed" ? "◷ Mode: Timed" : "☼ Mode: Relaxed" });
  btns.push({ id: "mute", x: 744, y, w: 150, h, label: muted ? "♪ Sound: Off [M]" : "♪ Sound: On [M]" });
  LEVELS.forEach((lv, i) => {
    btns.push({
      id: `level${i}`, x: 966 + i * 94, y, w: 86, h,
      label: `${i + 1} ${lv.title.split(" ")[0]}`, active: i === s.levelIndex,
    });
  });
  if (s.screen === "title") {
    btns.push({ id: "play", x: 490, y: 512, w: 300, h: 62, label: "▶  Start spotting", primary: true });
  }
  if (s.screen === "won") {
    if (s.levelIndex < LEVELS.length - 1)
      btns.push({ id: "next", x: 490, y: 500, w: 300, h: 62, label: "Next postcard  →", primary: true });
    else
      btns.push({ id: "again", x: 490, y: 500, w: 300, h: 62, label: "Play the set again", primary: true });
  }
  if (s.screen === "lost") {
    btns.push({ id: "retry", x: 490, y: 500, w: 300, h: 62, label: "↺  Try this postcard again", primary: true });
  }
  if (s.screen === "paused") {
    btns.push({ id: "resume", x: 490, y: 470, w: 300, h: 62, label: "▶  Keep looking", primary: true });
  }
  return btns;
}

function pill(c, x, y, w, h, fill) {
  rr(c, x, y, w, h, h / 2); c.fillStyle = fill; c.fill();
}

function drawButton(c, b, hover) {
  const fill = b.primary ? AMBER : b.active ? "#33506e" : "rgba(255,246,227,.12)";
  rr(c, b.x, b.y, b.w, b.h, 14);
  c.fillStyle = b.disabled ? "rgba(255,246,227,.05)" : fill; c.fill();
  c.strokeStyle = b.primary ? "#c97e1e" : b.active ? "#8ec9e8" : "rgba(255,246,227,.35)";
  c.lineWidth = hover && !b.disabled ? 3 : 1.8; c.stroke();
  text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.primary ? 24 : 18,
    b.disabled ? "rgba(255,246,227,.35)" : b.primary ? "#3a2703" : CREAM, "center", "800");
}

export function draw(c, s, fx, hoverId, muted, now) {
  // backdrop
  grad(c, 0, 0, W, H, [[0, "#16213f"], [0.6, "#1d2a52"], [1, "#24365e"]]);
  for (let i = 0; i < 70; i++) {
    circ(c, 12 + ((i * 173) % 1256), 10 + ((i * 91) % 780), 1.4, "rgba(255,246,227,.20)");
  }
  // header
  text(c, "Twin Postcards", 34, 38, 40, CREAM, "left", "800", "Georgia, serif");
  text(c, `${s.level.title} — ${s.level.subtitle}`, 36, 76, 16.5, "#a9c4de", "left", "600");
  // stat pills
  const stats = [
    { label: "FOUND", value: `${foundCount(s)} / ${s.level.diffs.length}`, x: 452, w: 150 },
    { label: "SCORE", value: String(s.score), x: 614, w: 140 },
    { label: s.mode === "timed" ? "TIME LEFT" : "TIME", value: formatClock(s.mode === "timed" ? s.timeLeft : s.elapsed), x: 766, w: 150 },
  ];
  for (const st of stats) {
    const danger = st.label === "TIME LEFT" && s.timeLeft <= 30 && s.screen === "playing";
    pill(c, st.x, 22, st.w, 62, danger ? "rgba(228,87,46,.30)" : "rgba(255,246,227,.10)");
    c.strokeStyle = danger ? RED : "rgba(255,246,227,.28)"; c.lineWidth = 1.6;
    rr(c, st.x, 22, st.w, 62, 31); c.stroke();
    text(c, st.label, st.x + st.w / 2, 40, 13, "#a9c4de", "center", "800");
    text(c, st.value, st.x + st.w / 2, 65, 27, danger ? "#ffb59d" : CREAM, "center", "800");
  }
  // the counter the brief asks for, impossible to miss
  const left = remaining(s);
  pill(c, 934, 16, 314, 74, left === 0 ? GREEN : AMBER);
  c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 2.5;
  rr(c, 934, 16, 314, 74, 37); c.stroke();
  text(c, left === 0 ? "ALL FOUND ✓" : `${left}  REMAINING`, 1091, 54, 36,
    left === 0 ? "#ffffff" : "#3a2703", "center", "900");

  // pictures
  PANELS.forEach((p, side) => {
    // postcard frame + shadow
    rr(c, p.x - 8, p.y - 8 + 6, p.w + 16, p.h + 16, 18);
    c.fillStyle = "rgba(0,0,0,.35)"; c.fill();
    rr(c, p.x - 8, p.y - 8, p.w + 16, p.h + 16, 18);
    c.fillStyle = CREAM; c.fill();
    c.save();
    rr(c, p.x, p.y, p.w, p.h, 10); c.clip();
    c.translate(p.x, p.y);
    SCENES[s.level.id](c, (id) => side === 1);
    c.restore();
    // tag
    pill(c, p.x + 14, p.y + 12, side === 0 ? 118 : 168, 30, "rgba(22,33,63,.78)");
    text(c, p.tag, p.x + 14 + (side === 0 ? 59 : 84), p.y + 28, 15, CREAM, "center", "800");
  });

  // hint ring (dashed, wider than the hotspot)
  if (s.hintId && s.screen === "playing") {
    const d = s.level.diffs.find((v) => v.id === s.hintId);
    if (d) {
      const pulse = 1 + Math.sin(now / 220) * 0.07;
      for (const p of PANELS) {
        c.beginPath();
        c.arc(p.x + d.x, p.y + d.y, (d.r + 22) * pulse, 0, Math.PI * 2);
        c.strokeStyle = AMBER; c.lineWidth = 4;
        c.setLineDash([12, 9]); c.stroke(); c.setLineDash([]);
      }
    }
  }
  // found markers on BOTH pictures
  for (const d of s.level.diffs) {
    if (!s.found.has(d.id)) continue;
    const fresh = fx.pulses.some((p) => p.id === d.id);
    for (const p of PANELS) {
      const x = p.x + d.x, y = p.y + d.y, r = Math.max(23, d.r - 14);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = "rgba(255,255,255,.92)"; c.lineWidth = 8; c.stroke();
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = GREEN; c.lineWidth = 4.5; c.stroke();
      // check badge
      const bx = x + r * 0.72, by = y - r * 0.72;
      circ(c, bx, by, 14, GREEN);
      c.beginPath(); c.arc(bx, by, 14, 0, Math.PI * 2);
      c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke();
      line(c, bx - 6, by, bx - 1.5, by + 5, "#fff", 3.5);
      line(c, bx - 1.5, by + 5, bx + 7, by - 5.5, "#fff", 3.5);
      if (fresh) {
        const pr = r + 10 + Math.sin(now / 130) * 5;
        c.beginPath(); c.arc(x, y, pr, 0, Math.PI * 2);
        c.strokeStyle = "rgba(47,174,110,.55)"; c.lineWidth = 3; c.stroke();
      }
    }
  }
  // miss X marks
  for (const m of fx.misses) {
    const p = PANELS[m.side];
    const x = p.x + m.x, y = p.y + m.y;
    const a = Math.max(0, 1 - (now - m.t) / 900);
    c.globalAlpha = a;
    circ(c, x, y, 17, "rgba(228,87,46,.22)");
    line(c, x - 10, y - 10, x + 10, y + 10, RED, 5);
    line(c, x + 10, y - 10, x - 10, y + 10, RED, 5);
    c.globalAlpha = 1;
  }
  // keyboard cursor
  if (s.cursor.visible && s.screen === "playing") {
    const p = PANELS[s.cursor.side];
    const x = p.x + s.cursor.x, y = p.y + s.cursor.y;
    c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2);
    c.strokeStyle = "#fff"; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2);
    c.strokeStyle = AMBER; c.lineWidth = 2.6; c.stroke();
    line(c, x - 28, y, x - 12, y, AMBER, 3); line(c, x + 12, y, x + 28, y, AMBER, 3);
    line(c, x, y - 28, x, y - 12, AMBER, 3); line(c, x, y + 12, x, y + 28, AMBER, 3);
    circ(c, x, y, 3, AMBER);
  }

  // message bar + progress dots
  pill(c, 32, 648, 1216, 40, "rgba(255,246,227,.10)");
  text(c, s.message || "Click a difference on either picture.", 640, 669, 20, CREAM, "center", "700");
  const dotsY = 706;
  const total = s.level.diffs.length;
  const startX = 640 - ((total - 1) * 34) / 2;
  for (let i = 0; i < total; i++) {
    const x = startX + i * 34;
    if (i < foundCount(s)) {
      circ(c, x, dotsY, 11, GREEN);
      line(c, x - 5, dotsY, x - 1, dotsY + 4.5, "#fff", 3);
      line(c, x - 1, dotsY + 4.5, x + 6, dotsY - 5, "#fff", 3);
    } else {
      c.beginPath(); c.arc(x, dotsY, 11, 0, Math.PI * 2);
      c.strokeStyle = "rgba(255,246,227,.55)"; c.lineWidth = 2.4; c.stroke();
      text(c, "?", x, dotsY + 1, 14, "rgba(255,246,227,.75)", "center", "800");
    }
  }
  text(c, `Mistakes ${s.mistakes} · Best combo ×${s.bestCombo} · Hints ${s.hintsLeft}/${HINTS_PER_LEVEL}`,
    36, dotsY, 16, "#a9c4de", "left", "600");
  text(c, "Arrows aim · Tab switch · Enter mark",
    1244, dotsY, 15, "#a9c4de", "right", "600");

  // overlays first, so their buttons draw on top of the card
  if (s.screen !== "playing") drawOverlay(c, s);
  for (const b of buttonsFor(s, muted)) drawButton(c, b, hoverId === b.id);
}

function drawOverlay(c, s) {
  c.fillStyle = "rgba(16,24,46,.55)";
  c.fillRect(0, 100, W, 548);
  const card = { x: 340, y: 168, w: 600, h: s.screen === "title" ? 428 : 402 };
  rr(c, card.x, card.y + 8, card.w, card.h, 26); c.fillStyle = "rgba(0,0,0,.35)"; c.fill();
  rr(c, card.x, card.y, card.w, card.h, 26); c.fillStyle = CREAM; c.fill();
  c.strokeStyle = AMBER; c.lineWidth = 3.5; c.stroke();
  const cx = 640;
  if (s.screen === "title") {
    text(c, "✦  TWIN POSTCARDS  ✦", cx, 222, 21, "#c97e1e", "center", "800");
    text(c, "Spot the difference", cx, 272, 52, INK, "center", "800", "Georgia, serif");
    text(c, "Two postcards of the same place — but the copy was", cx, 322, 20, "#4a5a75", "center", "600");
    text(c, "painted from memory. Click every difference on", cx, 350, 20, "#4a5a75", "center", "600");
    text(c, "either picture before the clock runs out.", cx, 378, 20, "#4a5a75", "center", "600");
    const rows = [
      "✓  Found differences get a green ring on both pictures",
      "✦  Three hints per postcard · a wrong click costs 25 pts + 5s",
      "◷  Timed or Relaxed · three postcards, 8 → 9 → 10 differences",
    ];
    rows.forEach((r, i) => text(c, r, cx, 424 + i * 30, 18, "#33506e", "center", "700"));
  } else if (s.screen === "won") {
    text(c, "✦  POSTCARD COMPLETE  ✦", cx, 226, 21, "#2fae6e", "center", "800");
    text(c, s.level.title, cx, 276, 48, INK, "center", "800", "Georgia, serif");
    text(c, s.rating, cx, 326, 26, "#c97e1e", "center", "800");
    text(c, `Score ${s.score} · Mistakes ${s.mistakes} · Best combo ×${s.bestCombo}`, cx, 368, 20, "#4a5a75", "center", "700");
    text(c, s.mode === "timed" ? `Finished with ${formatClock(s.timeLeft)} to spare` : `Time ${formatClock(s.elapsed)}`,
      cx, 400, 19, "#4a5a75", "center", "600");
    if (s.levelIndex >= LEVELS.length - 1)
      text(c, "You spotted every difference in the set. Bravo!", cx, 440, 19, "#33506e", "center", "700");
  } else if (s.screen === "lost") {
    text(c, "◷  TIME'S UP", cx, 226, 21, RED, "center", "800");
    text(c, `${remaining(s)} still hiding`, cx, 280, 48, INK, "center", "800", "Georgia, serif");
    text(c, `You found ${foundCount(s)} of ${s.level.diffs.length} on ${s.level.title}.`, cx, 332, 20, "#4a5a75", "center", "700");
    text(c, `Score ${s.score} · Mistakes ${s.mistakes}`, cx, 368, 19, "#4a5a75", "center", "600");
    text(c, "The green rings show what you already caught.", cx, 408, 18, "#33506e", "center", "600");
  } else if (s.screen === "paused") {
    text(c, "❚❚  PAUSED", cx, 240, 24, "#c97e1e", "center", "800");
    text(c, "Take a breath.", cx, 296, 46, INK, "center", "800", "Georgia, serif");
    text(c, `${remaining(s)} difference${remaining(s) === 1 ? "" : "s"} still hiding on ${s.level.title}.`, cx, 350, 20, "#4a5a75", "center", "700");
    text(c, "The clock is stopped while you rest your eyes.", cx, 386, 18, "#4a5a75", "center", "600");
  }
}
