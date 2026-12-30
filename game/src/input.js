// Keyboard + mouse + touch input, translated into game callbacks.
export function attachInput(canvas, game) {
  const toLogical = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * (canvas.width / r.width), y: (ev.clientY - r.top) * (canvas.height / r.height) };
  };
  canvas.addEventListener('mousemove', (ev) => game.onMouseMove(toLogical(ev)));
  canvas.addEventListener('mousedown', (ev) => game.onMouseDown(toLogical(ev)));
  window.addEventListener('mouseup', () => game.onMouseUp());
  canvas.addEventListener('wheel', (ev) => { ev.preventDefault(); game.onWheel(ev.deltaY); }, { passive: false });
  canvas.addEventListener('touchstart', (ev) => { ev.preventDefault(); game.onMouseDown(toLogical(ev.touches[0])); }, { passive: false });
  canvas.addEventListener('touchmove', (ev) => { ev.preventDefault(); game.onMouseMove(toLogical(ev.touches[0])); }, { passive: false });
  canvas.addEventListener('touchend', (ev) => { ev.preventDefault(); game.onMouseUp(); }, { passive: false });
  window.addEventListener('keydown', (ev) => {
    const k = ev.key;
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) ev.preventDefault();
    if (!ev.repeat) game.onKeyDown(k);
    else game.onKeyRepeat(k);
  });
  window.addEventListener('keyup', (ev) => game.onKeyUp(ev.key));
}
