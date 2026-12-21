// Mouse and keyboard: click hotspots, tools, modes and panels; arrows move
// the focus ring, Enter interacts, digits feed the keypad, H asks for a
// hint (only once the room has stalled), R restarts the room.
import { HOTSPOTS, hotspotAt } from "./hotspots.js";
import { interact, pressKeypad, cycleDial, turnDial, requestHint, createState } from "./state.js";
import { MODE_BUTTONS, HINT_BUTTON, INV_SLOTS, KEYPAD_KEYS, DIAL_WHEELS, DIAL_TURN } from "./render-hud.js";
import { sfx } from "./audio.js";

const inBox = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
export function handleClick(state, x, y) {
  for (const b of MODE_BUTTONS) if (inBox(x, y, b)) {
    const fresh = createState(b.id);
    Object.assign(state, fresh);
    state.message = `${b.name} mode: ${b.note}. Three locks, one rolling room.`;
    sfx.click(); return;
  }
  if (inBox(x, y, HINT_BUTTON)) { requestHint(state); sfx.click(); return; }
  if (state.panel === "keypad") {
    for (const k of KEYPAD_KEYS) if (inBox(x, y, k)) {
      if (k.d === "✓") { if (state.keypadEntry.length < 3) state.message = "Three digits: moths, moon, stars."; }
      else { pressKeypad(state, k.d); sfx.keypad(); if (state.locksOpen[0]) { sfx.clunk(); sfx.roll(); } }
      return;
    }
    state.panel = null; return;
  }
  if (state.panel === "dial") {
    for (const w of DIAL_WHEELS) if (inBox(x, y, w)) { cycleDial(state, w.i); sfx.click(); return; }
    if (inBox(x, y, DIAL_TURN)) {
      const before = state.locksOpen[1]; turnDial(state);
      if (!before && state.locksOpen[1]) { sfx.clunk(); sfx.roll(); } else sfx.buzz();
      return;
    }
    state.panel = null; return;
  }
  for (const slot of INV_SLOTS) if (inBox(x, y, slot)) {
    if (state.inventory.includes(slot.tool.id)) {
      state.selected = state.selected === slot.tool.id ? null : slot.tool.id;
      state.message = state.selected
        ? `${slot.tool.name} in hand. ${slot.tool.use} Click where to use it.`
        : `${slot.tool.name} back in the pocket.`;
      sfx.click();
    }
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    const invBefore = state.inventory.length, locksBefore = state.locksOpen.filter(Boolean).length;
    interact(state, spot.id);
    if (state.inventory.length > invBefore) sfx.pickup();
    else if (state.locksOpen.filter(Boolean).length > locksBefore) { sfx.clunk(); sfx.roll(); if (state.escaped) sfx.win(); }
    else sfx.click();
  }
}
export function handleKey(state, key) {
  if (key === "Escape") { state.panel = null; return; }
  if (key === "h" || key === "H") { requestHint(state); return; }
  if (key === "r" || key === "R") {
    const mode = state.mode; Object.assign(state, createState(mode));
    state.message = "The room resets: gravity DOWN, three locks shut, painting watching."; return;
  }
  if (/^[0-9]$/.test(key)) {
    if (!state.panel) state.panel = "keypad";
    if (state.panel === "keypad") { pressKeypad(state, key); sfx.keypad(); if (state.locksOpen[0]) { sfx.clunk(); sfx.roll(); } }
    return;
  }
  const idx = HOTSPOTS.findIndex((h) => h.id === state.focus);
  if (key.startsWith("Arrow")) {
    const step = key === "ArrowRight" || key === "ArrowDown" ? 1 : -1;
    state.focus = HOTSPOTS[(idx + step + HOTSPOTS.length) % HOTSPOTS.length].id;
    sfx.click(); return;
  }
  if (key === "Enter" || key === " ") {
    if (state.panel === "dial") { turnDial(state); return; }
    interact(state, state.focus);
  }
}
