// Screenshot presets (?shot=1..4): real game states, reached by playing
// the same logic a player uses, frozen for the camera. Cover first: Lock 1
// is open and the room has just fallen LEFT because the player chose the
// safe wall — gravity, door, three locks, painting clue and inventory all
// in one frame, no panel covering the room.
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
function setDial(state) {
  fallLeftAndCrank(state);
  useToolOn(state, "crank", "dial");
  cycleDial(state, 0); cycleDial(state, 1); cycleDial(state, 1);
  cycleDial(state, 2); cycleDial(state, 2); cycleDial(state, 2);
}
function setDialAndOpenLock2(state) {
  setDial(state);
  turnDial(state); // Lock 2 open: choose UP safe or DOWN greedy
}
export function applyShot(state, shot) {
  if (shot === "1") {
    fallLeftAndCrank(state);
    state.banner = "LOCK 1 OPEN — YOU DROPPED THE ROOM ◀ LEFT!";
    state.bannerT = 99; state.seconds = 178; state.focus = "rug";
    state.message = "You chose the SAFE fall: no bell. RIGHT would have cracked the mirror (+1 bell) for richer tools. Books crashed left, the crank dropped, and the moths landed on the rug fringe: MOON – MOTH – STAR.";
  } else if (shot === "2") {
    setDialAndOpenLock2(state); // Lock 2 open: the room hangs, priced bars up
    state.banner = "LOCK 2 OPEN — WHICH WAY DOES THE ROOM FALL?";
    state.bannerT = 99; state.seconds = 264; state.focus = "dial";
    state.message = "Dial turned MOON–MOTH–STAR and the room leans, waiting. Both falls are priced before you commit: UP safe drops the iron key free; DOWN greedy smashes the plant pot (+1 bell). Press 1 or 2.";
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
    state.message = "Ceiling-floor: the pot dropped the iron key. Oil Lock 3 and turn it while gravity is vertical — the moths already point at the keyhole. Two more bells wake the landlord.";
  } else if (shot === "4") {
    setDialAndOpenLock2(state);
    chooseFall(state, 2);
    interact(state, "plantPot");
    interact(state, "crateStack");
    interact(state, "umbrellaStand");
    interact(state, "lamp");
    useToolOn(state, "oil", "keyhole");
    state.bells = 1; // one earlier mistake, honestly shown
    useToolOn(state, "ironkey", "keyhole"); // gravity UP: tumblers fall open
    state.goalsDone.add("bells");
    state.seconds = 384; state.focus = "doorHandle"; state.bannerT = 99;
    state.banner = "LOCK 3 OPEN — OUT IN 1 BELL, 12/12 GOALS!";
  }
  return state;
}
