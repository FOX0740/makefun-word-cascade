// Keyboard and mouse input: clicks on the well go through the renderer,
// keys are handled here. Enter spells, Backspace clears, R restarts.

/** Attach the keyboard controls. `hooks` carries onSubmit, onClear, onStart. */
export function bindKeyboard(hooks, getScreen) {
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (getScreen() === 'play') hooks.onSubmit();
      else hooks.onStart();
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      hooks.onClear();
    } else if (event.key === 'r' || event.key === 'R') {
      hooks.onStart();
    } else if (event.key === 'Escape') {
      hooks.onClear();
    }
  });
}
