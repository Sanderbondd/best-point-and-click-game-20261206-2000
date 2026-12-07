// Pointer and keyboard input, translated into the game's logical 1280x800 stage.
// The canvas fills the window, so a click's client coordinates are scaled back
// into stage coordinates before anything else sees them.
import { VIEW } from './config.js';

export function toStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW.width / rect.width;
  const scaleY = VIEW.height / rect.height;
  return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

export function attachInput(canvas, handlers) {
  const pointer = { x: -1, y: -1, inside: false };

  canvas.addEventListener('pointermove', (event) => {
    const pos = toStage(canvas, event.clientX, event.clientY);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.inside = true;
    handlers.onMove?.(pos.x, pos.y);
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    handlers.onMove?.(-1, -1);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const pos = toStage(canvas, event.clientX, event.clientY);
    handlers.onClick?.(pos.x, pos.y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') handlers.onMute?.();
    if (event.key === 'Escape') handlers.onEscape?.();
  });
  return pointer;
}
