// Mouse and keyboard: click hotspots, tools, modes and panels; arrows move
// the focus ring, Enter interacts, digits feed the keypad, 1/2 choose the
// fall when a lock hangs open, G pulls the bell rope to roll the room
// yourself (+1 bell), H asks for a hint (only once stalled), R restarts.
import { HOTSPOTS, hotspotAt } from "./hotspots.js";
import { interact, pressKeypad, cycleDial, turnDial, requestHint, createState, chooseFall, fallOptions, pullBellRope } from "./state.js";
import { MODE_BUTTONS, HINT_BUTTON, INV_SLOTS, KEYPAD_KEYS, DIAL_WHEELS, DIAL_TURN, FALL_BUTTONS } from "./render-hud.js";
import { sfx } from "./audio.js";

const inBox = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
function pickFall(state, i) {
  const opt = fallOptions(state)[i];
  if (opt && chooseFall(state, opt.gravity)) {
    sfx.clunk(); sfx.roll();
    if (opt.bells > 0) setTimeout(() => sfx.bell(), 350);
  }
}
export function handleClick(state, x, y) {
  if (state.panel === "fall") {
    for (const b of FALL_BUTTONS) if (inBox(x, y, b)) { pickFall(state, b.i); return; }
    return; // the room hangs until you choose
  }
  for (const b of MODE_BUTTONS) if (inBox(x, y, b)) {
    const fresh = createState(b.id);
    Object.assign(state, fresh);
    state.message = `${b.name} mode: ${b.note}. Three locks, one room, seven bells.`;
    sfx.click(); return;
  }
  if (inBox(x, y, HINT_BUTTON)) { requestHint(state); sfx.click(); return; }
  if (state.panel === "keypad") {
    for (const k of KEYPAD_KEYS) if (inBox(x, y, k)) {
      if (k.d === "✓") { if (state.keypadEntry.length < 3) state.message = "Three digits: moths, moon, stars."; }
      else {
        const bellsBefore = state.bells;
        pressKeypad(state, k.d); sfx.keypad();
        if (state.bells > bellsBefore) sfx.bell();
        if (state.locksOpen[0]) sfx.clunk();
      }
      return;
    }
    state.panel = null; return;
  }
  if (state.panel === "dial") {
    for (const w of DIAL_WHEELS) if (inBox(x, y, w)) { cycleDial(state, w.i); sfx.click(); return; }
    if (inBox(x, y, DIAL_TURN)) {
      const before = state.locksOpen[1], bellsBefore = state.bells;
      turnDial(state);
      if (!before && state.locksOpen[1]) sfx.clunk();
      else { sfx.buzz(); if (state.bells > bellsBefore) setTimeout(() => sfx.bell(), 200); }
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
    const bellsBefore = state.bells, gravBefore = state.gravity;
    interact(state, spot.id);
    if (state.inventory.length > invBefore) sfx.pickup();
    else if (state.locksOpen.filter(Boolean).length > locksBefore) { sfx.clunk(); if (state.escaped) sfx.win(); }
    else if (state.gravity !== gravBefore) { sfx.roll(); if (state.bells > bellsBefore) setTimeout(() => sfx.bell(), 350); }
    else sfx.click();
  }
}
export function handleKey(state, key) {
  if (state.panel === "fall") {
    if (key === "1" || key === "ArrowLeft") pickFall(state, 0);
    else if (key === "2" || key === "ArrowRight") pickFall(state, 1);
    return;
  }
  if (key === "Escape") { state.panel = null; return; }
  if (key === "h" || key === "H") { requestHint(state); return; }
  if (key === "g" || key === "G") {
    const bellsBefore = state.bells;
    if (pullBellRope(state)) { sfx.roll(); if (state.bells > bellsBefore) setTimeout(() => sfx.bell(), 350); }
    return;
  }
  if (key === "r" || key === "R") {
    const mode = state.mode; Object.assign(state, createState(mode));
    state.message = "The room resets: gravity DOWN, three locks shut, bells silent, painting watching."; return;
  }
  if (/^[0-9]$/.test(key)) {
    if (!state.panel) state.panel = "keypad";
    if (state.panel === "keypad") {
      const bellsBefore = state.bells;
      pressKeypad(state, key); sfx.keypad();
      if (state.bells > bellsBefore) sfx.bell();
      if (state.locksOpen[0]) sfx.clunk();
    }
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
