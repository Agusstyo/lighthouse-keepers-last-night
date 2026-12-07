// Pointer + keyboard input for the point-and-click loop.
// Clicks and keys are queued so a press between frames is never lost;
// hover is the last pointer position in logical coordinates.

export function hit(rect, x, y) {
  if (!rect) return false;
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

export function createInput(canvas, toLogical) {
  const clicks = [];
  const keys = [];
  let pointer = null;

  canvas.addEventListener('pointermove', (event) => {
    pointer = toLogical(event.clientX, event.clientY);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event.clientX, event.clientY);
    clicks.push({ x: p.x, y: p.y, right: event.button === 2 });
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    const k = event.key;
    if (k === 'h' || k === 'H') keys.push('hint');
    else if (k === 'm' || k === 'M') keys.push('sound');
    else if (k === '1' || k === '2' || k === '3') keys.push(`choice${k}`);
    else if (k === 'Escape') keys.push('deselect');
    else if (k === 'r' || k === 'R') keys.push('restart');
    else return;
    event.preventDefault();
  });

  return {
    takeClicks() {
      const taken = clicks.splice(0, clicks.length);
      return taken;
    },
    takeKeys() {
      const taken = keys.splice(0, keys.length);
      return taken;
    },
    hover() {
      return pointer;
    },
  };
}
