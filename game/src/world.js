// Twin Postcards — pure game rules. No DOM here, so tests/logic.test.mjs
// can verify the exact logic the browser runs.
import { LEVELS } from "./config.js";

export const HINTS_PER_LEVEL = 3;
export const FOUND_POINTS = 100;
export const COMBO_STEP = 10;
export const MISS_POINTS = 25;
export const MISS_SECONDS = 5;
export const HINT_POINTS = 50;

export function newGame(levelIndex = 0, mode = "timed", carryScore = 0) {
  const level = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, levelIndex))];
  return {
    screen: "title", // title | playing | paused | won | lost
    levelIndex: LEVELS.indexOf(level),
    level,
    mode, // timed | relaxed
    found: new Set(),
    mistakes: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintId: null,
    combo: 0,
    bestCombo: 0,
    score: carryScore,
    levelScore: 0,
    elapsed: 0,
    timeLeft: level.timeLimit,
    message: "",
    lastFoundId: null,
    cursor: { side: 0, x: 298, y: 256, visible: false },
    rating: "",
  };
}

export const remaining = (s) => s.level.diffs.length - s.found.size;
export const foundCount = (s) => s.found.size;

export function startLevel(s) {
  s.screen = "playing";
  s.message = `Find ${s.level.diffs.length} differences — click either picture.`;
  return s;
}

function award(s, points) {
  s.score = Math.max(0, s.score + points);
  s.levelScore = Math.max(0, s.levelScore + points);
}

// Click at scene coordinates (x, y) on side 0 (left) or 1 (right).
// Returns an event describing what happened, for sound / animation / tests.
export function clickScene(s, side, x, y) {
  if (s.screen !== "playing") return { type: "ignored" };
  // Nearest unfound difference within its radius wins; found ones report
  // "already" so re-clicking a marker never counts as a mistake.
  let best = null;
  let bestDist = Infinity;
  for (const d of s.level.diffs) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (!best) {
    s.mistakes += 1;
    s.combo = 0;
    award(s, -MISS_POINTS);
    if (s.mode === "timed") s.timeLeft = Math.max(0, s.timeLeft - MISS_SECONDS);
    s.message = s.mode === "timed"
      ? `Not there — −${MISS_POINTS} pts and −${MISS_SECONDS}s. ${remaining(s)} still hiding.`
      : `Not there — −${MISS_POINTS} pts. ${remaining(s)} still hiding.`;
    if (s.mode === "timed" && s.timeLeft <= 0) return lose(s, { type: "miss", side, x, y });
    return { type: "miss", side, x, y };
  }
  if (s.found.has(best.id)) {
    s.message = `Already found: ${best.label}. ${remaining(s)} to go.`;
    return { type: "already", diff: best, side };
  }
  s.found.add(best.id);
  s.lastFoundId = best.id;
  if (s.hintId === best.id) s.hintId = null;
  s.combo += 1;
  s.bestCombo = Math.max(s.bestCombo, s.combo);
  const points = FOUND_POINTS + (s.combo - 1) * COMBO_STEP;
  award(s, points);
  const left = remaining(s);
  s.message = left > 0
    ? `Found it — ${best.label}! +${points}. ${left} remaining.`
    : `Found it — ${best.label}! +${points}.`;
  if (left === 0) return win(s, { type: "found", diff: best, side, points });
  return { type: "found", diff: best, side, points };
}

export function useHint(s) {
  if (s.screen !== "playing") return { type: "ignored" };
  const unfound = s.level.diffs.filter((d) => !s.found.has(d.id));
  if (!unfound.length) return { type: "ignored" };
  if (s.hintsLeft <= 0) {
    s.message = "No hints left on this postcard — trust your eyes.";
    return { type: "no-hints" };
  }
  // Deterministic pick (first unfound) keeps tests and screenshots stable;
  // the dashed ring is drawn wider than the hotspot so it guides, not gives.
  const target = unfound[0];
  s.hintsLeft -= 1;
  s.hintId = target.id;
  s.combo = 0;
  award(s, -HINT_POINTS);
  s.message = `Hint (−${HINT_POINTS} pts): look inside the dashed ring. ${s.hintsLeft} hint${s.hintsLeft === 1 ? "" : "s"} left.`;
  return { type: "hint", diff: target };
}

export function tick(s, dtSeconds) {
  if (s.screen !== "playing") return null;
  s.elapsed += dtSeconds;
  if (s.mode === "timed") {
    s.timeLeft -= dtSeconds;
    if (s.timeLeft <= 0) {
      s.timeLeft = 0;
      return lose(s, { type: "timeout" });
    }
  }
  return null;
}

function win(s, event) {
  s.screen = "won";
  const timeBonus = s.mode === "timed" ? Math.round(s.timeLeft) * 2 : 0;
  if (timeBonus) award(s, timeBonus);
  const clean = s.mistakes === 0 && s.hintsLeft === HINTS_PER_LEVEL;
  s.rating = clean ? "S — flawless eyes" : s.mistakes <= 2 ? "A — sharp spotter"
    : s.mistakes <= 5 ? "B — keen observer" : "C — postcard complete";
  s.message = `Postcard complete! ${s.rating}.${timeBonus ? ` Time bonus +${timeBonus}.` : ""}`;
  return { ...event, type: "win", timeBonus };
}

function lose(s, event) {
  s.screen = "lost";
  s.message = `Time's up — ${remaining(s)} difference${remaining(s) === 1 ? "" : "s"} stayed hidden.`;
  return { ...event, type: "lose" };
}

export function nextLevel(s) {
  if (s.levelIndex >= LEVELS.length - 1) return null;
  const next = newGame(s.levelIndex + 1, s.mode, s.score);
  return startLevel(next);
}

export function restartLevel(s) {
  const fresh = newGame(s.levelIndex, s.mode, s.score - s.levelScore);
  return startLevel(fresh);
}

export function formatClock(seconds) {
  const t = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
