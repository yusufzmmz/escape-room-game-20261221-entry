// Screenshot presets (?shot=1..4): real game states, reached by playing
// the same logic a player uses, frozen for the camera. Cover first: Lock 1
// has just opened and the room hangs, waiting for YOU to choose the fall —
// safe LEFT priced against greedy RIGHT, bells and all.
import { interact, pressKeypad, cycleDial, turnDial, useToolOn, chooseFall } from "./state.js";

function gatherStart(state) {
  interact(state, "painting"); // count the moths; they leave the frame
  interact(state, "deskDrawer"); // chalk
  interact(state, "bellRope"); // velvet glove
  interact(state, "toolbox"); // screwdriver
  interact(state, "looseBoard"); // wedge
  interact(state, "windowSeat"); // window latch
}
function openLock1(state) {
  gatherStart(state);
  state.panel = "keypad";
  "417".split("").forEach((d) => pressKeypad(state, d)); // now: choose the fall
}
function fallLeftAndCrank(state) {
  openLock1(state);
  chooseFall(state, 1); // SAFE: fall LEFT, no bell
  interact(state, "bookshelf"); // brass crank
  interact(state, "coatHooks"); // magnet
  interact(state, "teapot"); // tin cup
  interact(state, "gramophone"); // tin whistle
  interact(state, "rug"); // moths land here: MOON-MOTH-STAR
}
function setDialAndOpenLock2(state) {
  fallLeftAndCrank(state);
  useToolOn(state, "crank", "dial");
  cycleDial(state, 0); cycleDial(state, 1); cycleDial(state, 1);
  cycleDial(state, 2); cycleDial(state, 2); cycleDial(state, 2);
  turnDial(state); // Lock 2 open: choose UP safe or DOWN greedy
}
export function applyShot(state, shot) {
  if (shot === "1") {
    openLock1(state); // fall-choice panel over the leaning room
    state.seconds = 96; state.focus = "keypad";
  } else if (shot === "2") {
    fallLeftAndCrank(state);
    state.banner = "YOU DROPPED IT ◀ LEFT — SAFE, NO BELL!";
    state.bannerT = 99; state.seconds = 178; state.focus = "rug";
    state.message = "Safe fall: books crashed left, the crank dropped, and Pip, Vesper, Lumen and Sable landed on the rug fringe: MOON – MOTH – STAR.";
  } else if (shot === "3") {
    setDialAndOpenLock2(state);
    chooseFall(state, 2); // SAFE: fall UP, ceiling is the floor
    interact(state, "plantPot"); // iron key falls
    interact(state, "crateStack"); // oil can
    interact(state, "umbrellaStand"); // duster
    interact(state, "lamp"); // lamp crystal
    state.bells = 5; // five tolls: the landlord's shadow is at the door
    state.panel = null; state.seconds = 312; state.focus = "keyhole";
    state.banner = "LOCK 2 OPEN — YOU DROPPED IT ▲ UP. BELLS 5/7!";
    state.bannerT = 99;
    state.message = "Ceiling-floor: the pot dropped the iron key. Oil Lock 3 and turn it while gravity is vertical — the moths already point at the keyhole.";
  } else if (shot === "4") {
    setDialAndOpenLock2(state);
    chooseFall(state, 2);
    interact(state, "plantPot");
    interact(state, "crateStack");
    useToolOn(state, "oil", "keyhole");
    state.bells = 1; // one earlier mistake, honestly shown
    useToolOn(state, "ironkey", "keyhole"); // gravity UP: tumblers fall open
    state.goalsDone.add("bells");
    state.seconds = 384; state.focus = "doorHandle"; state.bannerT = 99;
    state.banner = "LOCK 3 OPEN — OUT IN 1 BELL, 12/12 GOALS!";
  }
  return state;
}
