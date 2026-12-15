// Headless rules test: node tests/logic.test.mjs
// Covers finding on either picture, the remaining counter, miss and hint
// penalties, combo scoring, win/lose, level progression and restart.
import assert from "node:assert";
import { LEVELS, SCENE_W, SCENE_H } from "../game/src/config.js";
import * as W from "../game/src/world.js";

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log("  ok -", name); };
const fresh = (i = 0, mode = "timed") => W.startLevel(W.newGame(i, mode));
const clickDiff = (s, i, side = 0) => {
  const d = s.level.diffs[i];
  return W.clickScene(s, side, d.x, d.y);
};

check("three postcards with 8, 9 and 10 differences, all in bounds", () => {
  assert.deepEqual(LEVELS.map((l) => l.diffs.length), [8, 9, 10]);
  for (const level of LEVELS) {
    const ids = new Set(level.diffs.map((d) => d.id));
    assert.equal(ids.size, level.diffs.length, "unique ids");
    for (const d of level.diffs) {
      assert.ok(d.x >= 0 && d.x <= SCENE_W && d.y >= 0 && d.y <= SCENE_H, `${d.id} in scene`);
      assert.ok(d.r >= 34 && d.r <= 48, `${d.id} clickable radius`);
      assert.ok(d.label.length > 8, `${d.id} labelled`);
    }
    // Hotspots must not overlap so a click is never ambiguous.
    for (let i = 0; i < level.diffs.length; i++)
      for (let j = i + 1; j < level.diffs.length; j++) {
        const a = level.diffs[i], b = level.diffs[j];
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > Math.min(a.r, b.r),
          `${level.id}: ${a.id}/${b.id} too close`);
      }
  }
});

check("clicking a difference on either picture marks it and decrements the counter", () => {
  const s = fresh();
  assert.equal(W.remaining(s), 8);
  const ev = clickDiff(s, 0, 0); // left picture
  assert.equal(ev.type, "found");
  assert.equal(W.remaining(s), 7);
  assert.equal(W.foundCount(s), 1);
  const ev2 = clickDiff(s, 1, 1); // right picture
  assert.equal(ev2.type, "found");
  assert.equal(W.remaining(s), 6);
});

check("re-clicking a found marker is not a mistake", () => {
  const s = fresh();
  clickDiff(s, 2);
  const score = s.score;
  const ev = clickDiff(s, 2, 1);
  assert.equal(ev.type, "already");
  assert.equal(s.mistakes, 0);
  assert.equal(s.score, score);
});

check("a miss costs points and time in timed mode, points only in relaxed", () => {
  const s = fresh();
  clickDiff(s, 0);
  const score = s.score, time = s.timeLeft;
  const ev = W.clickScene(s, 0, 298, 480); // empty dock / ground area
  assert.equal(ev.type, "miss");
  assert.equal(s.mistakes, 1);
  assert.equal(s.score, score - W.MISS_POINTS);
  assert.equal(s.timeLeft, time - W.MISS_SECONDS);
  assert.equal(s.combo, 0);
  const r = fresh(0, "relaxed");
  W.clickScene(r, 1, 298, 480);
  assert.equal(r.timeLeft, r.level.timeLimit);
});

check("combo scoring grows with consecutive finds", () => {
  const s = fresh();
  assert.equal(clickDiff(s, 0).points, 100);
  assert.equal(clickDiff(s, 1).points, 110);
  assert.equal(clickDiff(s, 2).points, 120);
  assert.equal(s.bestCombo, 3);
  assert.equal(s.score, 330);
});

check("hint points at an unfound difference, costs points, runs out", () => {
  const s = fresh();
  clickDiff(s, 0);
  const score = s.score;
  const ev = W.useHint(s);
  assert.equal(ev.type, "hint");
  assert.ok(!s.found.has(ev.diff.id));
  assert.equal(s.hintId, ev.diff.id);
  assert.equal(s.hintsLeft, W.HINTS_PER_LEVEL - 1);
  assert.equal(s.score, score - W.HINT_POINTS);
  // Finding the hinted difference clears the ring.
  const idx = s.level.diffs.indexOf(ev.diff);
  clickDiff(s, idx);
  assert.equal(s.hintId, null);
  W.useHint(s); W.useHint(s);
  assert.equal(W.useHint(s).type, "no-hints");
});

check("finding every difference wins, with a time bonus and rating", () => {
  const s = fresh(2);
  s.timeLeft = 60;
  let ev;
  s.level.diffs.forEach((d, i) => { ev = W.clickScene(s, i % 2, d.x, d.y); });
  assert.equal(ev.type, "win");
  assert.equal(s.screen, "won");
  assert.equal(W.remaining(s), 0);
  assert.equal(ev.timeBonus, 120);
  assert.match(s.rating, /^S/);
  assert.equal(W.clickScene(s, 0, 10, 10).type, "ignored");
});

check("the clock running out loses; relaxed mode never times out", () => {
  const s = fresh();
  const ev = W.tick(s, s.level.timeLimit + 1);
  assert.equal(ev.type, "lose");
  assert.equal(s.screen, "lost");
  const r = fresh(0, "relaxed");
  assert.equal(W.tick(r, 9999), null);
  assert.equal(r.screen, "playing");
  assert.ok(r.elapsed > 9000);
});

check("a miss that drains the last seconds also loses", () => {
  const s = fresh();
  s.timeLeft = 3;
  const ev = W.clickScene(s, 0, 298, 480);
  assert.equal(ev.type, "lose");
  assert.equal(s.screen, "lost");
});

check("next level carries score; restart refunds the level score", () => {
  const s = fresh();
  s.level.diffs.forEach((d) => W.clickScene(s, 0, d.x, d.y));
  const total = s.score;
  const next = W.nextLevel(s);
  assert.equal(next.levelIndex, 1);
  assert.equal(next.score, total);
  assert.equal(W.remaining(next), 9);
  clickDiff(next, 0);
  const restarted = W.restartLevel(next);
  assert.equal(restarted.score, total);
  assert.equal(W.remaining(restarted), 9);
  assert.equal(restarted.screen, "playing");
  const last = fresh(2);
  assert.equal(W.nextLevel(last), null);
});

check("clock formatting", () => {
  assert.equal(W.formatClock(0), "0:00");
  assert.equal(W.formatClock(65), "1:05");
  assert.equal(W.formatClock(180), "3:00");
});

console.log(`\n${passed} checks passed`);
