// Twelve chained goals. Each lock makes you choose the fall, each fall
// frees the next tool and breaks something named, and the moths land on
// the next clue. The chain only works in this order, in this room, and
// the landlord's bell counts every mistake against you.
export const GOALS = [
  { id: "painting", text: "Count what watches you in the painting", moth: "painting" },
  { id: "chalk", text: "Take the chalk and the velvet glove", moth: "deskDrawer" },
  { id: "lock1", text: "Open Lock 1 (keypad) — then choose the fall", moth: "keypad" },
  { id: "fall1", text: "Choose: fall LEFT safe, or RIGHT greedy (+1 bell)", moth: "bookshelf" },
  { id: "crank", text: "Catch the brass crank the fall shakes loose", moth: "bookshelf" },
  { id: "moths", text: "Follow the four moths to the rug fringe", moth: "rug" },
  { id: "dial", text: "Fit the crank; set the dial MOON–MOTH–STAR", moth: "dial" },
  { id: "lock2", text: "Open Lock 2 (dial) — choose UP safe or DOWN greedy", moth: "dial" },
  { id: "ironkey", text: "The plant pot gives up its buried iron key", moth: "plantPot" },
  { id: "oilkey", text: "Oil Lock 3; key turns only while gravity is vertical", moth: "keyhole" },
  { id: "bells", text: "Stay under seven bells — the landlord is listening", moth: "bellRope" },
  { id: "escape", text: "Open Lock 3 — the room rolls home. Walk out", moth: "doorHandle" },
];
export const HINTS = [
  "The painting is the keypad clue: count moths, moon, stars — in that order.",
  "Desk drawer for chalk, bell rope for the velvet glove. Gravity DOWN, for now.",
  "Keypad on the door: moths, moon, stars. Three digits. A wrong code tolls a bell.",
  "LEFT is the safe fall. RIGHT cracks the mirror (+1 bell) but frees the ribbon and watch.",
  "The bookshelf drops the brass crank whichever way you fell. Search it.",
  "Pip, Vesper, Lumen and Sable land on the next clue. Right now: the rug fringe.",
  "Rug fringe, read sideways: MOON, MOTH, STAR. Fit the crank, set the wheels, TURN.",
  "UP is safe: the pot drops the key. DOWN smashes the pot (+1 bell) and frees it in the soil.",
  "Plant pot, whichever way you fell: shake it. The iron key was buried, not hidden.",
  "Oil can in the crates. Tumblers fall with gravity: the key turns only UP or DOWN, never sideways. Sideways? Pull the bell rope (G) to roll — it costs a bell.",
  "Wrong codes, greedy falls and rope pulls toll bells. Seven and the landlord re-locks a lock.",
  "The door is open and the floor is the floor again. Walk out, marmot — quietly.",
];
