// The dialogue box: a queue of lines, typed out one character at a time.
// A click finishes the line being typed, then moves to the next; the game waits
// while a line is on screen, so nothing important is ever missed.
import { DIALOGUE } from './config.js';

export const SPEAKERS = {
  wren: { name: 'Wren', color: '#e86a5a' },
  bramble: { name: 'Bramble', color: '#7fb069' },
  aldous: { name: 'Master Aldous', color: '#d9a441' },
  narrator: { name: '', color: '#f4e8c8' },
};

const CHARS_PER_SECOND = 55;

export function createDialogue() {
  return { queue: [], current: null, shown: 0, done: false };
}

/** Queue a line. `speaker` is a key of SPEAKERS. */
export function say(dialogue, speaker, text) {
  dialogue.queue.push({ speaker, text });
  if (!dialogue.current) nextLine(dialogue);
}

export function sayMany(dialogue, lines) {
  for (const [speaker, text] of lines) say(dialogue, speaker, text);
}

function nextLine(dialogue) {
  dialogue.current = dialogue.queue.shift() ?? null;
  dialogue.shown = 0;
  dialogue.done = false;
}

export function updateDialogue(dialogue, dt) {
  if (!dialogue.current || dialogue.done) return;
  dialogue.shown += CHARS_PER_SECOND * dt;
  if (dialogue.shown >= dialogue.current.text.length) {
    dialogue.shown = dialogue.current.text.length;
    dialogue.done = true;
  }
}

/** A click on the dialogue box: finish the line, or step to the next one. Returns true if it consumed the click. */
export function advanceDialogue(dialogue) {
  if (!dialogue.current) return false;
  if (!dialogue.done) {
    dialogue.shown = dialogue.current.text.length;
    dialogue.done = true;
    return true;
  }
  nextLine(dialogue);
  return true;
}

export function dialogueBusy(dialogue) {
  return dialogue.current !== null;
}

export function isDialoguePoint(dialogue, x, y) {
  if (!dialogue.current) return false;
  return x >= DIALOGUE.x - 10 && x <= DIALOGUE.x + DIALOGUE.width + 10 && y >= DIALOGUE.y - 10 && y <= DIALOGUE.y + DIALOGUE.height + 10;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function drawDialogue(ctx, dialogue, time = 0) {
  if (!dialogue.current) return;
  const { speaker, text } = dialogue.current;
  const info = SPEAKERS[speaker] ?? SPEAKERS.narrator;
  const box = DIALOGUE;

  ctx.save();
  // Parchment box with a soft shadow.
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = 'rgba(244,232,200,0.97)';
  roundRect(ctx, box.x, box.y, box.width, box.height, 14);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.width, box.height, 14);
  ctx.stroke();

  const visible = text.slice(0, Math.floor(dialogue.shown));
  ctx.font = '19px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#2b2118';
  const textX = box.x + 24;
  const textY = box.y + (info.name ? 46 : 34);
  const lines = wrapText(ctx, visible, box.width - 48);
  lines.forEach((line, i) => ctx.fillText(line, textX, textY + i * 26));

  if (info.name) {
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = info.color;
    ctx.fillText(info.name, box.x + 24, box.y + 24);
  }

  // "Click to continue" blinks once the line is fully typed.
  if (dialogue.done) {
    const blink = Math.floor(time / 0.5) % 2 === 0;
    if (blink) {
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = '#8a6420';
      ctx.fillText('click to continue ▸', box.x + box.width - 140, box.y + box.height - 12);
    }
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}
