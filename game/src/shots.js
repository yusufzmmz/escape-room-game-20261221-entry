// Screenshot presets (?shot=1..4): real game states, reached by playing the
// same logic a player uses, frozen for the camera. Cover first: the moment
// Lock 1 opens and the room has just rolled onto its left wall.
import { interact, pressKeypad, cycleDial, turnDial, useToolOn } from "./state.js";

function playToLock1(state) {
  interact(state, "painting");
  interact(state, "deskDrawer"); // chalk
  interact(state, "toolbox"); // screwdriver
  interact(state, "looseBoard"); // wedge
  state.panel = "keypad";
  "417".split("").forEach((d) => pressKeypad(state, d));
}
export function applyShot(state, shot) {
  if (shot === "1") {
    playToLock1(state);
    interact(state, "bookshelf"); // crank falls, gravity LEFT
    interact(state, "coatHooks"); // magnet
    interact(state, "teapot"); // tin cup
    state.banner = "LOCK 1 OPEN — THE ROOM ROLLED 90°! GRAVITY ◀ LEFT";
    state.bannerT = 99; state.seconds = 96; state.focus = "dial";
    state.message = "The room rolled onto its left wall: books crashed down, the brass crank dropped, and Lock 2's dial is next.";
  } else if (shot === "2") {
    interact(state, "painting");
    interact(state, "deskDrawer");
    state.panel = "keypad"; state.keypadEntry = "41"; state.banner = ""; state.bannerT = 0;
    state.seconds = 54; state.focus = "keypad";
    state.message = "Lock 1 keypad: 4 moths, 1 moon, 7 stars — the clue was hanging in plain sight.";
  } else if (shot === "3") {
    playToLock1(state);
    interact(state, "bookshelf");
    useToolOn(state, "crank", "dial");
    cycleDial(state, 0); cycleDial(state, 1); cycleDial(state, 1);
    cycleDial(state, 2); cycleDial(state, 2); cycleDial(state, 2);
    turnDial(state); // Lock 2 opens, gravity UP
    interact(state, "plantPot"); // iron key falls
    interact(state, "crateStack"); // oil can
    interact(state, "umbrellaStand"); // duster
    state.panel = null; state.seconds = 268; state.focus = "keyhole";
    state.banner = "LOCK 2 OPEN — GRAVITY ▲ UP: THE CEILING IS THE FLOOR";
    state.bannerT = 99;
    state.message = "Ceiling-floor: the plant pot dropped the iron key. Oil Lock 3 and turn it while gravity is UP.";
  } else if (shot === "4") {
    playToLock1(state);
    interact(state, "bookshelf");
    useToolOn(state, "crank", "dial");
    cycleDial(state, 0); cycleDial(state, 1); cycleDial(state, 1);
    cycleDial(state, 2); cycleDial(state, 2); cycleDial(state, 2);
    turnDial(state);
    interact(state, "plantPot");
    interact(state, "crateStack");
    useToolOn(state, "oil", "keyhole");
    useToolOn(state, "ironkey", "keyhole");
    state.seconds = 341; state.focus = "doorHandle"; state.bannerT = 99;
  }
  return state;
}
