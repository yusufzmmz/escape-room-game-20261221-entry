// Game state and the chained-lock logic. The one transformative rule:
// opening a lock rolls the room 90 degrees, so gravity moves to the next
// wall, furniture falls, and a different set of tools drops within reach.
import { GRAVITIES, KEYPAD_CODE, DIAL_CODE, DIAL_SYMBOLS } from "./config.js";
import { TOOLS, toolById } from "./tools.js";
import { GOALS, HINTS } from "./goals.js";
import { hotspotById } from "./hotspots.js";

export function createState(mode = "story") {
  return {
    mode, gravity: 0, locksOpen: [false, false, false],
    inventory: [], selected: null, goalsDone: new Set(),
    message: "Three locks. One room. Every lock you open rolls the room 90° — mind the furniture.",
    banner: "", bannerT: 0, panel: null, keypadEntry: "", dial: ["KEY", "KEY", "KEY"],
    crankFitted: false, oiled: false, escaped: false,
    clicks: 0, clicksSinceGoal: 0, seconds: 0, hintShown: "",
    marmot: { x: 640, y: 560 }, focus: "painting", rollAnim: 0, rollFrom: 0,
  };
}
export function goalIndex(state) {
  const i = GOALS.findIndex((g) => !state.goalsDone.has(g.id));
  return i === -1 ? GOALS.length : i;
}
function done(state, id, banner) {
  if (!state.goalsDone.has(id)) { state.goalsDone.add(id); state.clicksSinceGoal = 0; }
  if (banner) { state.banner = banner; state.bannerT = 4; }
}
function give(state, toolId) {
  if (state.inventory.includes(toolId)) return false;
  state.inventory.push(toolId);
  const t = toolById(toolId);
  state.message = `Picked up: ${t.name}. ${t.use}`;
  state.banner = `+ ${t.name.toUpperCase()}`; state.bannerT = 2.5;
  return true;
}
export function rollRoom(state, lockNo) {
  state.rollFrom = state.gravity;
  state.gravity = (state.gravity + 1) % 4;
  state.rollAnim = 1;
  const g = GRAVITIES[state.gravity];
  state.banner = `LOCK ${lockNo} OPEN — THE ROOM ROLLS 90°! GRAVITY ${g.arrow} ${g.name}`;
  state.bannerT = 4.5;
  state.message = `The room rolls. Furniture crashes onto ${g.floor}. Gravity now points ${g.name} — search what just fell.`;
}
export function openLock(state, n) {
  state.locksOpen[n - 1] = true;
  done(state, ["lock1", "lock2", "escape"][n - 1]);
  rollRoom(state, n);
  if (n === 3) {
    // The counterweight unwinds: instead of rolling on to the right wall,
    // the room rolls all the way back home, gravity DOWN, door open.
    state.gravity = 0;
    state.escaped = true;
    state.banner = "LOCK 3 OPEN — THE ROOM ROLLS HOME. YOU ARE OUT!";
    state.message = "Gravity is DOWN, the floor is the floor, and the door stands open. The marmot walks out whistling.";
  }
}
export function pressKeypad(state, digit) {
  if (state.locksOpen[0]) { state.message = "Lock 1 is open. The keypad dreams of moths."; return; }
  if (digit === "C") { state.keypadEntry = ""; return; }
  state.keypadEntry = (state.keypadEntry + digit).slice(-3);
  if (state.keypadEntry.length === 3) {
    if (state.keypadEntry === KEYPAD_CODE) { state.panel = null; state.keypadEntry = ""; openLock(state, 1); }
    else { state.message = `Keypad buzzes: ${state.keypadEntry} is wrong. Count the painting again — moths, moon, stars.`; state.keypadEntry = ""; }
  }
}
export function cycleDial(state, wheel) {
  if (!state.crankFitted) { state.message = "The dial wheels will not turn without the brass crank fitted."; return; }
  const i = DIAL_SYMBOLS.indexOf(state.dial[wheel]);
  state.dial[wheel] = DIAL_SYMBOLS[(i + 1) % DIAL_SYMBOLS.length];
  state.message = `Dial reads ${state.dial.join(" – ")}. The rug fringe knew the order.`;
  if (state.dial.join() === DIAL_CODE.join()) done(state, "dial", "DIAL SET: MOON–MOTH–STAR");
}
export function turnDial(state) {
  if (state.locksOpen[1]) { state.message = "Lock 2 is open; the wheel spins free."; return; }
  if (!state.crankFitted) { state.message = "A square socket, no crank. The bookshelf drops one when gravity points LEFT."; return; }
  if (state.dial.join() !== DIAL_CODE.join()) {
    state.message = `The wheel grinds and refuses: ${state.dial.join("–")} is not the rug's order.`; return;
  }
  state.panel = null; openLock(state, 2);
}
export function useToolOn(state, toolId, targetId) {
  if (toolId === "crank" && targetId === "dial") {
    if (state.crankFitted) { state.message = "The crank is already fitted."; return true; }
    state.crankFitted = true; state.panel = "dial";
    state.message = "Crank fitted with a clunk. Now set the three wheels: the rug fringe, read sideways.";
    return true;
  }
  if (toolId === "oil" && targetId === "keyhole") {
    state.oiled = true; state.message = "Oil sighs into Lock 3. Now the iron key — while gravity is UP, so the tumblers fall open.";
    return true;
  }
  if (toolId === "ironkey" && targetId === "keyhole") {
    if (state.locksOpen[2]) { state.message = "Already out, marmot."; return true; }
    if (!state.oiled) { state.message = "The key turns a degree and sticks: rust. Oil first."; return true; }
    if (state.gravity !== 2) { state.message = "The tumblers hang the wrong way. This key only turns while gravity points UP."; return true; }
    done(state, "oilkey"); openLock(state, 3); return true;
  }
  if (toolId === "magnet" && targetId === "floorGrate") { give(state, "marble"); return true; }
  if (toolId === "chalk") { state.message = `You chalk a bold arrow on ${GRAVITIES[state.gravity].floor}: THIS IS DOWN, FOR NOW.`; return true; }
  if (toolId === "marble") { state.message = `The marble rolls ${GRAVITIES[state.gravity].name}. Gravity confirmed, the cheap way.`; return true; }
  if (toolId === "screwdriver" && targetId === "wallVent") {
    state.message = "Vent open: dust, a feather, and a view of the next room rolling the other way."; return true;
  }
  return false;
}
export function interact(state, id) {
  const spot = hotspotById(id);
  if (!spot) return;
  state.clicks++; state.clicksSinceGoal++;
  state.focus = id;
  state.marmot.x = spot.x + spot.w / 2;
  if (state.selected && useToolOn(state, state.selected, id)) { state.selected = null; return; }
  if (id === "painting") done(state, "painting");
  if (id === "rug" && state.gravity === 1) state.message = "Sideways, the fringe reads clearly: MOON – MOTH – STAR. That is the dial order.";
  else if (id === "keypad" && !state.locksOpen[0]) { state.panel = "keypad"; state.message = "Lock 1 keypad. Three digits: moths, moon, stars. Click digits or type them."; return; }
  else if (id === "dial") { state.panel = "dial"; state.message = state.crankFitted ? "Set MOON–MOTH–STAR, then TURN." : "Lock 2 dial. Square socket, no crank — yet."; return; }
  else if (id === "doorHandle") {
    const left = state.locksOpen.filter((o) => !o).length;
    state.message = state.escaped ? "Open air. You walk out." : `The handle rattles. ${left} lock${left === 1 ? "" : "s"} still hold${left === 1 ? "s" : ""} — and each one rolls the room.`;
    return;
  } else state.message = spot.say;
  // Tools drop only in their gravity: the roll is what makes them reachable.
  for (const tool of TOOLS) {
    if (tool.from !== id || state.inventory.includes(tool.id)) continue;
    if (tool.needs && !state.inventory.includes(tool.needs)) {
      state.message = `${spot.say} You need the ${toolById(tool.needs).name} for this.`; continue;
    }
    if (state.gravity !== tool.gravity) {
      state.message = `${spot.say} (The ${tool.name} is here, but only drops when gravity points ${GRAVITIES[tool.gravity].name}.)`;
      continue;
    }
    give(state, tool.id);
    if (tool.id === "chalk") done(state, "chalk");
    if (tool.id === "crank") done(state, "crank");
    if (tool.id === "ironkey") done(state, "ironkey");
  }
}
export function requestHint(state) {
  if (state.mode === "nohint") { state.message = "NO-HINT mode: the painting believes in you."; return; }
  const stalled = state.clicksSinceGoal >= 12 || state.seconds >= 90;
  if (!stalled && state.mode === "story") {
    state.message = `No hint yet — the room has not stalled (${state.clicksSinceGoal}/12 clicks since progress). Keep poking.`;
    return;
  }
  const i = Math.min(goalIndex(state), HINTS.length - 1);
  state.hintShown = HINTS[i];
  state.message = `Hint: ${HINTS[i]}`;
}
export function tick(state, dt) {
  state.seconds += dt;
  if (state.bannerT > 0) state.bannerT -= dt;
  if (state.rollAnim > 0) state.rollAnim = Math.max(0, state.rollAnim - dt * 0.7);
  if (state.mode === "timed" && state.seconds >= 600 && !state.escaped) {
    state.message = "Time. The room rolls on without you — press R to restart the ten minutes.";
  }
}
