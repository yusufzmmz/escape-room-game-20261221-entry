// Heads-up display: modes, timer, lock count, the nine-goal journal,
// the twelve-slot inventory, message line, and the keypad/dial panels.
import { MODES, GRAVITIES, PALETTE as P, TITLE, TAGLINE } from "./config.js";
import { TOOLS } from "./tools.js";
import { GOALS } from "./goals.js";
import { goalIndex } from "./state.js";

const SHORT_GOALS = ["count painting", "take chalk", "LOCK 1 rolls room", "catch crank",
  "set dial ☾🦋★", "LOCK 2 rolls room", "iron key falls", "oil + key, gravity UP", "LOCK 3: walk out"];
export const MODE_BUTTONS = MODES.map((m, i) => ({ ...m, x: 428 + i * 138, y: 12, w: 130, h: 40 }));
export const HINT_BUTTON = { x: 1146, y: 12, w: 110, h: 40 };
export const INV_SLOTS = TOOLS.map((t, i) => ({ tool: t, x: 24 + i * 62, y: 648, w: 56, h: 56 }));

function text(c, s, x, y, size, color, align = "left", bold = true) {
  c.fillStyle = color; c.font = `${bold ? "bold " : ""}${size}px Georgia, serif`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y);
}
export function drawTopBar(c, state) {
  c.fillStyle = "#1d1533"; c.fillRect(0, 0, 1280, 64);
  text(c, TITLE, 24, 24, 26, P.amber);
  text(c, TAGLINE, 24, 50, 14, P.cream, "left", false);
  const gv = GRAVITIES[state.gravity];
  c.fillStyle = P.amber; c.fillRect(316, 12, 102, 40);
  text(c, "GRAVITY", 367, 24, 12, "#5c3a17", "center");
  text(c, `${gv.arrow} ${gv.name}`, 367, 42, 17, "#241203", "center");
  for (const b of MODE_BUTTONS) {
    const active = state.mode === b.id;
    c.fillStyle = active ? P.amber : "#33265a"; c.fillRect(b.x, b.y, b.w, b.h);
    text(c, b.name, b.x + b.w / 2, b.y + 15, 15, active ? "#241203" : P.cream, "center");
    text(c, b.note, b.x + b.w / 2, b.y + 32, 11, active ? "#5c3a17" : "#b9a8d9", "center", false);
  }
  const locks = state.locksOpen.filter(Boolean).length;
  text(c, `LOCKS ${locks}/3`, 892, 22, 19, P.teal, "center");
  const mm = String(Math.floor(state.seconds / 60)).padStart(2, "0");
  const ss = String(Math.floor(state.seconds % 60)).padStart(2, "0");
  text(c, state.mode === "timed" ? `⏱ ${mm}:${ss} / 10:00` : `⏱ ${mm}:${ss}`, 892, 48, 15, P.cream, "center");
  text(c, `GOALS ${state.goalsDone.size}/9`, 1006, 22, 17, P.amber, "center");
  text(c, `TOOLS ${state.inventory.length}/12`, 1006, 48, 15, P.cream, "center");
  c.fillStyle = "#33265a"; c.fillRect(HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h);
  text(c, "HINT (H)", HINT_BUTTON.x + 55, 32, 16, P.cream, "center");
}
export function drawBottomBar(c, state) {
  c.fillStyle = "#1d1533"; c.fillRect(0, 596, 1280, 124);
  // message line: what just happened, in words
  c.fillStyle = "#2b2144"; c.fillRect(24, 604, 760, 36);
  wrapText(c, state.message, 36, 622, 736, 16, P.cream);
  // journal: nine chained goals, ticked as the room rolls
  text(c, "JOURNAL — 9 chained goals", 800, 612, 14, P.amber);
  SHORT_GOALS.forEach((s, i) => {
    const doneGoal = state.goalsDone.has(GOALS[i].id);
    const isNext = i === goalIndex(state);
    const x = 800 + (i % 3) * 156, y = 634 + Math.floor(i / 3) * 24;
    text(c, `${doneGoal ? "✓" : isNext ? "▶" : "·"} ${s}`, x, y, 12.5,
      doneGoal ? P.green : isNext ? P.amber : "#9a8bb8");
  });
  text(c, "click room · arrows+Enter · digits = keypad · H hint · R restart", 800, 710, 12, "#9a8bb8", "left", false);
  // inventory: twelve named tool slots
  text(c, "INVENTORY — click a tool, then click where to use it", 24, 640, 13, P.amber);
  for (const slot of INV_SLOTS) {
    const have = state.inventory.includes(slot.tool.id);
    const sel = state.selected === slot.tool.id;
    c.fillStyle = sel ? P.amber : have ? "#3d2c63" : "#241b3f";
    c.fillRect(slot.x, slot.y, slot.w, slot.h);
    c.strokeStyle = sel ? "#fff" : "#55467f"; c.lineWidth = sel ? 3 : 1;
    c.strokeRect(slot.x, slot.y, slot.w, slot.h);
    text(c, have ? slot.tool.icon : "?", slot.x + 28, slot.y + 20, 22,
      have ? P.cream : "#55467f", "center");
    const words = slot.tool.name.split(" ");
    text(c, have ? words[0] : "—", slot.x + 28, slot.y + 42, 10.5,
      have ? P.cream : "#55467f", "center");
    if (have && words[1]) text(c, words.slice(1).join(" "), slot.x + 28, slot.y + 52, 9.5, "#b9a8d9", "center");
  }
}
function wrapText(c, s, x, y, maxW, size, color) {
  c.font = `${size}px Georgia, serif`;
  const words = s.split(" "); const lines = []; let line = "";
  for (const w of words) {
    if (c.measureText(line + " " + w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + " " + w : w;
  }
  lines.push(line);
  lines.slice(0, 2).forEach((l, i) => text(c, l, x, y + (i - (Math.min(lines.length, 2) - 1) / 2) * 19, size, color, "left", false));
}
export function drawBanner(c, state) {
  if (state.bannerT <= 0 || !state.banner) return;
  const w = Math.min(1120, 60 + state.banner.length * 15);
  c.fillStyle = "rgba(23,17,38,0.92)"; c.fillRect(640 - w / 2, 286, w, 58);
  c.strokeStyle = P.amber; c.lineWidth = 3; c.strokeRect(640 - w / 2, 286, w, 58);
  text(c, state.banner, 640, 316, 25, P.amber, "center");
}
export const KEYPAD_KEYS = [];
"123456789C0✓".split("").forEach((d, i) =>
  KEYPAD_KEYS.push({ d, x: 556 + (i % 3) * 62, y: 330 + Math.floor(i / 3) * 58, w: 54, h: 50 }));
export const DIAL_WHEELS = [0, 1, 2].map((i) => ({ i, x: 500 + i * 104, y: 330, w: 92, h: 92 }));
export const DIAL_TURN = { x: 556, y: 446, w: 168, h: 52 };
export function drawPanels(c, state) {
  if (!state.panel) return;
  c.fillStyle = "rgba(13,10,24,0.72)"; c.fillRect(0, 64, 1280, 532);
  if (state.panel === "keypad") {
    c.fillStyle = "#241b3f"; c.fillRect(516, 196, 248, 404);
    c.strokeStyle = P.teal; c.lineWidth = 3; c.strokeRect(516, 196, 248, 404);
    text(c, "LOCK 1 · KEYPAD", 640, 224, 22, P.teal, "center");
    text(c, "moths · moon · stars", 640, 252, 16, P.cream, "center", false);
    c.fillStyle = "#0d2a24"; c.fillRect(556, 272, 168, 44);
    text(c, state.keypadEntry.padEnd(3, "·").split("").join("  "), 640, 295, 30, "#8ff5d2", "center");
    for (const k of KEYPAD_KEYS) {
      c.fillStyle = "#3d2c63"; c.fillRect(k.x, k.y, k.w, k.h);
      text(c, k.d, k.x + 27, k.y + 26, 24, P.cream, "center");
    }
    text(c, "Esc closes · opening rolls the room 90°", 640, 580, 14, P.amber, "center");
  } else {
    c.fillStyle = "#241b3f"; c.fillRect(452, 196, 376, 404);
    c.strokeStyle = P.amber; c.lineWidth = 3; c.strokeRect(452, 196, 376, 404);
    text(c, "LOCK 2 · DIAL WHEEL", 640, 224, 22, P.amber, "center");
    text(c, state.crankFitted ? "click wheels · rug fringe order" : "no crank fitted — wheels are stuck",
      640, 252, 16, P.cream, "center", false);
    const icons = { MOON: "☾", MOTH: "🦋", STAR: "★", KEY: "🗝" };
    for (const w of DIAL_WHEELS) {
      c.fillStyle = "#171126"; c.beginPath();
      c.arc(w.x + 46, w.y + 46, 46, 0, 7); c.fill();
      c.strokeStyle = P.amber; c.lineWidth = 4; c.stroke();
      text(c, icons[state.dial[w.i]], w.x + 46, w.y + 38, 34, P.cream, "center");
      text(c, state.dial[w.i], w.x + 46, w.y + 70, 15, P.teal, "center");
    }
    c.fillStyle = state.dial.join() === "MOON,MOTH,STAR" ? P.green : "#55467f";
    c.fillRect(DIAL_TURN.x, DIAL_TURN.y, DIAL_TURN.w, DIAL_TURN.h);
    text(c, "TURN ⚙", 640, DIAL_TURN.y + 27, 22, "#171126", "center");
    text(c, "opening rolls the room 90° again", 640, 540, 15, P.amber, "center");
    text(c, "Esc closes", 640, 568, 13, "#9a8bb8", "center", false);
  }
}
export function gravityLabel(state) {
  const g = GRAVITIES[state.gravity];
  return `${g.arrow} ${g.name}`;
}
