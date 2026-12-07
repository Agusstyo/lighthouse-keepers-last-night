// Pointer + keyboard input for the point-and-click stage. Clicks are
// reported in logical 1280x480 coordinates; the main loop decides what
// they mean (dialogue choice, inventory slot, hotspot, button).

export function createInput(canvas, toLogical) {
  const queue = [];
  let hoverPoint = null;

  function point(event) {
    return toLogical(event.clientX, event.clientY);
  }

  canvas.addEventListener('pointerdown', (event) => {
    const p = point(event);
    queue.push({ type: 'click', x: p.x, y: p.y, button: event.button, right: event.button === 2 });
    event.preventDefault();
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('pointermove', (event) => {
    hoverPoint = point(event);
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'KeyH') queue.push({ type: 'hint' });
    else if (event.code === 'KeyM') queue.push({ type: 'sound' });
    else if (event.code === 'Digit1') queue.push({ type: 'choice', index: 0 });
    else if (event.code === 'Digit2') queue.push({ type: 'choice', index: 1 });
    else if (event.code === 'Digit3') queue.push({ type: 'choice', index: 2 });
    else if (event.code === 'KeyR') queue.push({ type: 'restart' });
    else if (event.code === 'Escape') queue.push({ type: 'deselect' });
    else return;
    event.preventDefault();
  });

  return {
    take() {
      const out = queue.splice(0, queue.length);
      return out;
    },
    hover() { return hoverPoint; },
  };
}

export function hit(rect, x, y) {
  return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
