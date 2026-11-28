// Gobble Run: keyboard and mouse input. Keys are tracked as a held set so the
// game can read "left is held" every frame; presses (jump, hide, start) are
// queued as single events the game loop consumes once.

const held = new Set();
const pressed = new Set();

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'jump',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyH: 'hide',
  Enter: 'start',
  KeyP: 'pause',
  KeyM: 'mute',
  KeyR: 'restart',
};

export function initInput(onAnyGesture) {
  window.addEventListener('keydown', (event) => {
    const action = KEYMAP[event.code];
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) pressed.add(action);
    held.add(action);
    onAnyGesture();
  });
  window.addEventListener('keyup', (event) => {
    const action = KEYMAP[event.code];
    if (action) held.delete(action);
  });
  window.addEventListener('blur', () => held.clear());
  window.addEventListener('mousedown', onAnyGesture);
}

/** True while the action's key is held down. */
export function isHeld(action) {
  return held.has(action);
}

/** True once for a key press since the last call to takePressed. */
export function takePressed(action) {
  if (!pressed.has(action)) return false;
  pressed.delete(action);
  return true;
}

/** Drop every queued press (used when changing screens). */
export function clearPressed() {
  pressed.clear();
}
