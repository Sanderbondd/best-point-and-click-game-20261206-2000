// What happens when Wren reaches a hotspot, with or without an item in hand.
// Every puzzle is solved from the story, not by combining everything with
// everything: the key opens the drawer, the oil frees the door, the moonpetal
// buys the crank handle from the owl, and the clock needs gear, oil and crank
// in that order. Wrong combinations get a real answer, never silence.
import { addItem, hasItem, removeItem } from './state.js';
import { say, sayMany } from './dialogue.js';
import { playGear, playHoot, playPickup, playUnlock, playWrong } from './audio.js';

export function interact(state, dialogue, hotspotId, itemId) {
  const f = state.flags;
  const scene = state.scene;
  const key = `${scene}:${hotspotId}`;

  // Using an item on the wrong thing still gets an answer.
  if (itemId) {
    const handled = useItemOn(state, dialogue, key, itemId);
    if (handled) return;
    playWrong();
    say(dialogue, 'wren', wrongItemLine(itemId, hotspotId));
    return;
  }

  switch (key) {
    case 'workshop:flowerpot': {
      if (!f.keyTaken) {
        f.keyTaken = true;
        addItem(state, 'brassKey');
        playPickup();
        sayMany(dialogue, [
          ['narrator', 'Something glints in the soil between the fern’s roots — a small brass key, warm as if it had been waiting.'],
          ['wren', 'Master Aldous always did hide things where the fern grows. “For the patient,” he used to say.'],
        ]);
      } else {
        say(dialogue, 'wren', 'Just a sleepy fern now. It earned its rest.');
      }
      break;
    }
    case 'workshop:drawer': {
      if (!f.drawerOpen) {
        say(dialogue, 'wren', 'Locked. Master Aldous’s desk drawer — he kept the good gears in there. The key must be somewhere in this room.');
      } else if (!f.cogTaken) {
        f.cogTaken = true;
        addItem(state, 'cogwheel');
        playPickup();
        sayMany(dialogue, [
          ['narrator', 'Inside the drawer, wrapped in oiled cloth: a cogwheel the size of a plum, its teeth still sharp.'],
          ['wren', 'There you are. The Great Clock has been missing you for a hundred nights.'],
        ]);
      } else {
        say(dialogue, 'wren', 'Empty now, except for a smell of machine oil and old paper.');
      }
      break;
    }
    case 'workshop:oilcan': {
      if (!f.oilTaken) {
        f.oilTaken = true;
        addItem(state, 'oilCan');
        playPickup();
        say(dialogue, 'wren', 'Master Aldous’s oil can. It sloshes, patiently, like it knows exactly what it’s for.');
      } else {
        say(dialogue, 'wren', 'The shelf holds dust and one very smug spider.');
      }
      break;
    }
    case 'workshop:portrait': {
      sayMany(dialogue, [
        ['wren', 'Master Aldous, in his prime, holding the winding key like a sceptre.'],
        ['aldous', '“A clock is a promise, Wren. You wind it, and the town believes in tomorrow.”'],
      ]);
      break;
    }
    case 'workshop:window': {
      say(dialogue, 'wren', 'The garden lies dark beyond the glass, and above it the Great Clock, its hands frozen at midnight.');
      break;
    }
    case 'workshop:rug': {
      say(dialogue, 'wren', 'A worn rug, threadbare where Master Aldous paced. He always hid things where the fern grows…');
      break;
    }
    case 'workshop:door': {
      say(dialogue, 'narrator', 'Wren steps out into the cold garden air, the workshop door sighing shut behind her.');
      changeScene(state, 'garden', 180);
      break;
    }
    case 'garden:flowerbed': {
      if (!f.petalTaken) {
        f.petalTaken = true;
        addItem(state, 'moonpetal');
        playPickup();
        sayMany(dialogue, [
          ['narrator', 'Among the sleeping flowers one moonpetal still glows, silver-sweet, holding the last of the moonlight.'],
          ['wren', 'Careful… there. Something silver-sweet — just what a certain owl asked for.'],
        ]);
      } else {
        say(dialogue, 'wren', 'The bed is quiet now. The other flowers are only dreaming.');
      }
      break;
    }
    case 'garden:sundial': {
      say(dialogue, 'wren', 'The sundial reads midnight, same as the clock. Even the sun has given up telling the time here.');
      break;
    }
    case 'garden:owl': {
      talkToOwl(state, dialogue);
      break;
    }
    case 'garden:towerDoor': {
      if (!f.doorOiled) {
        say(dialogue, 'wren', 'The tower door is rusted solid. It hasn’t opened in years — the hinges scream if I so much as breathe on them.');
      } else if (!f.towerOpen) {
        f.towerOpen = true;
        playUnlock();
        say(dialogue, 'narrator', 'The oiled hinges give way. The tower door swings open on a breath of cold, gear-scented air.');
      } else {
        say(dialogue, 'narrator', 'Wren climbs the spiral stair, one hand on the cold stone wall, and steps into the clock’s heart.');
        changeScene(state, 'tower', 180);
      }
      break;
    }
    case 'garden:clockface': {
      say(dialogue, 'wren', 'The Great Clock’s face, pale as the moon. Its hands have pointed at midnight for a hundred nights — and the town has been holding its breath ever since.');
      break;
    }
    case 'garden:gate': {
      say(dialogue, 'narrator', 'Wren slips back into the warm workshop, the smell of oil and old paper wrapping around her.');
      changeScene(state, 'workshop', 1100);
      break;
    }
    case 'tower:mechanism': {
      if (!f.gearInstalled) {
        say(dialogue, 'wren', 'The heart of the clock: a nest of brass wheels — and one empty socket, gear-shaped, where a cogwheel belongs.');
      } else if (!f.gearsOiled) {
        say(dialogue, 'wren', 'The new gear sits true, but the teeth grind dry. It needs oil before anything turns.');
      } else if (!f.crankAttached) {
        say(dialogue, 'wren', 'The gears gleam, oiled and ready. All that’s missing is a way to turn them — a square socket waits for a handle.');
      } else {
        say(dialogue, 'wren', 'The mechanism hums, ready. Gear, oil, crank — everything in its place. All it needs now is a turn.');
      }
      break;
    }
    case 'tower:pendulum': {
      say(dialogue, 'wren', 'The pendulum hangs still, like a held breath. When the clock wakes, it will swing again.');
      break;
    }
    case 'tower:crankSocket': {
      if (!f.crankAttached) {
        say(dialogue, 'wren', 'A square socket, waiting for a handle. My hands alone can’t turn it.');
      } else {
        windClock(state, dialogue);
      }
      break;
    }
    case 'tower:roundWindow': {
      say(dialogue, 'wren', 'Through the round window the first pale edge of dawn is thinking about arriving. No pressure. None at all.');
      break;
    }
    case 'tower:stairs': {
      say(dialogue, 'narrator', 'Wren clatters down the spiral stair and out into the garden.');
      changeScene(state, 'garden', 700);
      break;
    }
    default: {
      say(dialogue, 'wren', 'Nothing to do here — for now.');
      break;
    }
  }
}

function useItemOn(state, dialogue, key, itemId) {
  const f = state.flags;
  switch (key) {
    case 'workshop:drawer': {
      if (itemId === 'brassKey' && !f.drawerOpen) {
        f.drawerOpen = true;
        playUnlock();
        sayMany(dialogue, [
          ['narrator', 'The brass key turns with a soft click. The drawer sighs open.'],
          ['wren', 'There — something wrapped in oiled cloth, right where he left it.'],
        ]);
        return true;
      }
      return false;
    }
    case 'garden:towerDoor': {
      if (itemId === 'oilCan' && !f.doorOiled) {
        f.doorOiled = true;
        playUnlock();
        sayMany(dialogue, [
          ['narrator', 'Wren works the oil into the hinges, drop by patient drop, until the rust gives up its grip.'],
          ['wren', 'There. Now the door remembers how to open.'],
        ]);
        return true;
      }
      return false;
    }
    case 'garden:owl': {
      if (itemId === 'moonpetal' && !f.owlFed) {
        f.owlFed = true;
        f.crankTaken = true;
        removeItem(state, 'moonpetal');
        addItem(state, 'crankHandle');
        playHoot();
        sayMany(dialogue, [
          ['bramble', 'Oh! Oh, silver-sweet, just as I remembered it. You are a kind little wick, Wren.'],
          ['bramble', 'A deal is a deal. I found this crank handle in the tower years ago and kept it — shiny things, you understand. It fits the socket inside.'],
          ['wren', 'You’ve been sitting on the answer this whole time?!'],
          ['bramble', 'Sitting is what owls do best. Now go — wind the clock, and I’ll hoot the dawn in.'],
        ]);
        return true;
      }
      return false;
    }
    case 'tower:mechanism': {
      if (itemId === 'cogwheel' && !f.gearInstalled) {
        f.gearInstalled = true;
        removeItem(state, 'cogwheel');
        playGear();
        sayMany(dialogue, [
          ['narrator', 'The cogwheel slides into its socket with a click that sounds like a small, satisfied yes.'],
          ['wren', 'It fits. It actually fits. Master Aldous would have pretended not to be impressed.'],
        ]);
        return true;
      }
      if (itemId === 'oilCan' && f.gearInstalled && !f.gearsOiled) {
        f.gearsOiled = true;
        removeItem(state, 'oilCan');
        playGear();
        sayMany(dialogue, [
          ['narrator', 'Wren oils every tooth until the whole mechanism gleams. The can is empty now — it gave everything it had.'],
          ['wren', 'Smooth as a lullaby. Now it only needs a handle to turn it.'],
        ]);
        return true;
      }
      return false;
    }
    case 'tower:crankSocket': {
      if (itemId === 'crankHandle' && !f.crankAttached) {
        f.crankAttached = true;
        removeItem(state, 'crankHandle');
        playGear();
        sayMany(dialogue, [
          ['narrator', 'The crank handle slides into the square socket and seats itself with a deep, promising thunk.'],
          ['wren', 'Gear, oil, crank — everything in its place. One turn, and the Great Clock wakes.'],
        ]);
        return true;
      }
      return false;
    }
    default:
      return false;
  }
}

function windClock(state, dialogue) {
  const f = state.flags;
  if (!f.gearInstalled) {
    playWrong();
    say(dialogue, 'wren', 'The crank spins freely and catches nothing — the gears aren’t connected. The clock is still missing its cogwheel.');
    return;
  }
  if (!f.gearsOiled) {
    playWrong();
    say(dialogue, 'wren', 'The crank groans and sticks halfway round. The gears are dry as old bones — they need oil first.');
    return;
  }
  f.clockWound = true;
  sayMany(dialogue, [
    ['narrator', 'Wren grips the crank with both hands and turns. The gears catch. The pendulum shudders — and swings.'],
    ['wren', 'It’s working! It’s really working — listen!'],
  ]);
}

function talkToOwl(state, dialogue) {
  const f = state.flags;
  playHoot();
  if (!f.owlMet) {
    f.owlMet = true;
    sayMany(dialogue, [
      ['bramble', 'Hoo. A little wick, out past midnight. You must be Aldous’s apprentice — you have his worried eyebrows.'],
      ['wren', 'The Great Clock stopped, and the town won’t wake until it’s wound. I need to get inside the tower.'],
      ['bramble', 'The door’s rusted shut, the gears are dry, and the crank handle went missing years ago. But I know things, little wick. Bring me something silver-sweet — a moonpetal from the flowerbed — and I’ll tell you where the handle went.'],
    ]);
    return;
  }
  if (f.owlFed) {
    if (f.clockWound) {
      say(dialogue, 'bramble', 'Hoo! Listen to it tick! I knew you had it in you, little wick.');
    } else if (f.crankAttached) {
      say(dialogue, 'bramble', 'The crank is in — now turn it, little wick! Turn it like the dawn depends on it. Because it does.');
    } else if (f.gearInstalled) {
      say(dialogue, 'bramble', 'Gear’s in. Oil the teeth, fit the handle I gave you, and turn. I’ll be listening.');
    } else {
      say(dialogue, 'bramble', 'The tower wants three things: a gear, oil, and a turn of the crank. You have the handle — the rest is in your pockets, or in the workshop.');
    }
    return;
  }
  if (hasItem(state, 'moonpetal')) {
    say(dialogue, 'bramble', 'Is that — oh! A moonpetal! Silver-sweet, just as I remembered. Hold it up and let me have it, little wick.');
    return;
  }
  say(dialogue, 'bramble', 'A moonpetal, little wick. Silver-sweet, from the flowerbed over there. Owls remember a flavour for a hundred years, you know.');
}

function wrongItemLine(itemId, hotspotId) {
  const itemNames = {
    brassKey: 'The brass key',
    cogwheel: 'The cogwheel',
    oilCan: 'The oil can',
    moonpetal: 'The moonpetal',
    crankHandle: 'The crank handle',
  };
  const item = itemNames[itemId] ?? 'That';
  const targets = {
    flowerpot: 'the flowerpot',
    drawer: 'the drawer',
    oilcan: 'the shelf',
    portrait: 'the portrait',
    window: 'the window',
    rug: 'the rug',
    door: 'the door',
    flowerbed: 'the flowerbed',
    sundial: 'the sundial',
    owl: 'Bramble',
    towerDoor: 'the tower door',
    clockface: 'the clock face',
    gate: 'the gate',
    mechanism: 'the mechanism',
    pendulum: 'the pendulum',
    crankSocket: 'the crank socket',
    roundWindow: 'the round window',
    stairs: 'the stairs',
  };
  return `${item} doesn’t belong on ${targets[hotspotId] ?? 'that'}. Some things only fit where the story put them.`;
}

function changeScene(state, sceneId, playerX) {
  state.scene = sceneId;
  state.player.x = playerX;
  state.player.targetX = null;
  state.player.walking = false;
  state.selectedItem = null;
}
