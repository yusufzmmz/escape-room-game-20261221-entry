// The twelve named tools. Each one is found in a specific gravity: what is
// out of reach standing up drops into your hands when the room rolls.
export const TOOLS = [
  { id: "chalk", name: "Chalk Stub", icon: "✎", from: "deskDrawer", gravity: 0,
    use: "Mark the wall that is the floor. Future you says thanks." },
  { id: "crank", name: "Brass Crank", icon: "⚙", from: "bookshelf", gravity: 1,
    use: "Fits the dial wheel of Lock 2. It only falls when gravity points left." },
  { id: "ironkey", name: "Iron Key", icon: "🗝", from: "plantPot", gravity: 2,
    use: "Buried in the plant pot. It drops out when the ceiling is the floor." },
  { id: "oil", name: "Oil Can", icon: "🛢", from: "crateStack", gravity: 2,
    use: "Lock 3 is rusted stiff. Oil first, key second." },
  { id: "screwdriver", name: "Screwdriver", icon: "🪛", from: "toolbox", gravity: 0,
    use: "Opens the wall vent." },
  { id: "magnet", name: "Magnet on String", icon: "🧲", from: "coatHooks", gravity: 1,
    use: "Fishes metal out of the floor grate." },
  { id: "marble", name: "Glass Marble", icon: "🔮", from: "floorGrate", gravity: 1, needs: "magnet",
    use: "Rolls toward gravity. A pocket-sized plumb line." },
  { id: "ribbon", name: "Red Ribbon", icon: "🎀", from: "mirror", gravity: 2,
    use: "Tie it to the lamp. It streams toward the floor, whichever wall that is." },
  { id: "watch", name: "Pocket Watch", icon: "⏱", from: "clock", gravity: 1,
    use: "It ticks backwards in this room. Cosmetic, probably." },
  { id: "wedge", name: "Wooden Wedge", icon: "▲", from: "looseBoard", gravity: 0,
    use: "Props the desk drawer open when gravity wants it shut." },
  { id: "cup", name: "Tin Cup", icon: "🥫", from: "teapot", gravity: 1,
    use: "A marble in a tin cup makes a fine gravity alarm." },
  { id: "duster", name: "Feather Duster", icon: "🪶", from: "umbrellaStand", gravity: 2,
    use: "Dusts the painting. The moths were never dust." },
];
export function toolById(id) { return TOOLS.find((t) => t.id === id); }
