// Overworld enemies — fan homage, ORIGINAL pixel art (never copied from ROM).
// Palette chars (see index.html PAL): g green, f skin, h brown, k black,
// w white, r red, o orange, y yellow, b blue, m teal, d dark green,
// p paper/tan, u pale blue. '.' = transparent. Sprites face right.
'use strict';

window.OW_ENEMIES = {

  // Red-orange octopus creature with a stubby snout; frames wiggle the legs.
  octorok: {
    hp: 1, dmg: 1, speed: 0.6, behavior: 'walker', shoot: 'rock', cool: [100, 220],
    frames: [
      [
        "....rrrrrr......",
        "...rrrrrrrr.....",
        "..rrkwrrkwrr....",
        "..rrrrrrrrrr....",
        "..rrrrrrrrrroo..",
        "..rrrrrrrrrroo..",
        "...rrrrrrrrrr...",
        "...rrrrrrrr.....",
        "..rr..rr..rr....",
        ".rr...rr...rr...",
      ],
      [
        "....rrrrrr......",
        "...rrrrrrrr.....",
        "..rrkwrrkwrr....",
        "..rrrrrrrrrr....",
        "..rrrrrrrrrroo..",
        "..rrrrrrrrrroo..",
        "...rrrrrrrrrr...",
        "...rrrrrrrr.....",
        "...rr..rr..rr...",
        "....rr..rr..rr..",
      ],
    ],
  },

  // Orange/brown bulldog-snouted brute; frames swap the stepping legs.
  moblin: {
    hp: 2, dmg: 1, speed: 0.7, behavior: 'walker', shoot: 'spear', cool: [120, 260],
    frames: [
      [
        "...oo....oo.....",
        "...oooooooo.....",
        "..oooooooooo....",
        "..oookoookoo....",
        "..oooooohhhh....",
        "..oooooohkhh....",
        "...oooooooo.....",
        "..oohhhhhhoo....",
        "..oohhhhhhoo....",
        "...hhhhhhhh.....",
        "....oo..oo......",
        "...ooo..ooo.....",
      ],
      [
        "...oo....oo.....",
        "...oooooooo.....",
        "..oooooooooo....",
        "..oookoookoo....",
        "..oooooohhhh....",
        "..oooooohkhh....",
        "...oooooooo.....",
        "..oohhhhhhoo....",
        "..oohhhhhhoo....",
        "...hhhhhhhh.....",
        "...oo....oo.....",
        "..ooo....ooo....",
      ],
    ],
  },

  // Blue one-eyed four-legged hopper; frame 0 legs splayed, frame 1 tucked.
  tektite: {
    hp: 1, dmg: 1, speed: 0, behavior: 'hopper', shoot: null,
    frames: [
      [
        "......bbbb......",
        ".....bbbbbb.....",
        "....bbwwwwbb....",
        "....bbwkkwbb....",
        "...bbbbbbbbbb...",
        ".bb..bbbbbb..bb.",
        "bb....bbbb....bb",
        "b......bb......b",
      ],
      [
        "......bbbb......",
        ".....bbbbbb.....",
        "....bbwwwwbb....",
        "....bbwkkwbb....",
        "...bbbbbbbbbb...",
        "...bb.bbbb.bb...",
        "...b..b..b..b...",
        "................",
      ],
    ],
  },

  // Blue spinning burr/cone plant; frames rotate the ridge highlights.
  leever: {
    hp: 2, dmg: 1, speed: 0.55, behavior: 'burrower', shoot: null,
    frames: [
      [
        "......bbbb......",
        ".....bbbbbb.....",
        "....bwbbbbwb....",
        "...bbwbbbbwbb...",
        "...bbbwbbwbbb...",
        "....bbbbbbbb....",
        ".....bbbbbb.....",
        "......bbbb......",
      ],
      [
        "......bbbb......",
        ".....bwbbwb.....",
        "....bbwbbwbb....",
        "...bwbbbbbbwb...",
        "...bbwbbbbwbb...",
        "....bwbbbbwb....",
        ".....bbwwbb.....",
        "......bbbb......",
      ],
    ],
  },

  // Tan flying plant with whirling petal blades; frames swap blade angle.
  peahat: {
    hp: 2, dmg: 1, speed: 0, behavior: 'flyer', shoot: null,
    frames: [
      [
        "................",
        "................",
        "pppppppppppppppp",
        "pppppppppppppppp",
        "................",
        "......pppp......",
        ".....pppppp.....",
        ".....pppppp.....",
        "......pppp......",
        ".......hh.......",
      ],
      [
        "..pp........pp..",
        "...ppp....ppp...",
        ".....pp..pp.....",
        ".....pp..pp.....",
        "...ppp....ppp...",
        "......pppp......",
        ".....pppppp.....",
        ".....pppppp.....",
        "......pppp......",
        ".......hh.......",
      ],
    ],
  },

  // Teal fish-person head/torso rising from the water; frames bob with ripples.
  zora: {
    hp: 2, dmg: 1, speed: 0, behavior: 'water', shoot: 'fireball', cool: [0, 0],
    frames: [
      [
        ".....m....m.....",
        "......mmmm......",
        ".....mmmmmm.....",
        "....mmwkmwkm....",
        "....mmmmmmmm....",
        ".....mmmmmm.....",
        "....mmmmmmmm....",
        "...m.mmmmmm.m...",
        "..bb.mmmmmm.bb..",
        "................",
      ],
      [
        "................",
        ".....m....m.....",
        "......mmmm......",
        ".....mmmmmm.....",
        "....mmwkmwkm....",
        "....mmmmmmmm....",
        ".....mmmmmm.....",
        "....mmmmmmmm....",
        ".bb.mmmmmmmm.bb.",
        "................",
      ],
    ],
  },

};
