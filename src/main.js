import { startRecitation } from './recitation.js';
import { startGlyphs } from './glyphs.js';

const notes = document.getElementById('notes');
const notesButton = document.getElementById('toggle');
notesButton.addEventListener('click', () => {
  notes.showModal();
  notesButton.setAttribute('aria-expanded', 'true');
});
document.getElementById('close').addEventListener('click', () => notes.close());
notes.addEventListener('click', (event) => {
  if (event.target !== notes) return;
  const { left, right, top, bottom } = notes.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) notes.close();
});
notes.addEventListener('close', () => {
  notesButton.setAttribute('aria-expanded', 'false');
  notesButton.focus();
});

const fullscreen = document.getElementById('fs');
const root = document.documentElement;
const enterFullscreen = root.requestFullscreen || root.webkitRequestFullscreen;
const exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen;
const inFullscreen = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);
if ((document.fullscreenEnabled || document.webkitFullscreenEnabled) && enterFullscreen && exitFullscreen) {
  fullscreen.hidden = false;
  const syncFullscreen = () => {
    const active = inFullscreen();
    fullscreen.classList.toggle('on', active);
    fullscreen.setAttribute('aria-label', active ? 'Exit full screen' : 'Enter full screen');
    fullscreen.querySelector('span').textContent = active ? 'Exit' : 'Full screen';
  };
  fullscreen.addEventListener('click', async () => {
    try {
      if (inFullscreen()) await exitFullscreen.call(document);
      else await enterFullscreen.call(root);
    } catch {
      syncFullscreen();
    }
  });
  document.addEventListener('fullscreenchange', syncFullscreen);
  document.addEventListener('webkitfullscreenchange', syncFullscreen);
}

const preference = matchMedia('(prefers-reduced-motion: reduce)');
const motion = document.getElementById('motion');
let playing = !preference.matches;
let diorama;
let available = false;
const setGlyphMotion = startGlyphs(startRecitation(), playing && !document.hidden);

function syncMotion() {
  const animate = playing && !document.hidden;
  diorama?.setPlaying(animate);
  setGlyphMotion(animate && available);
  motion.dataset.playing = String(playing);
  motion.setAttribute('aria-label', playing ? 'Pause scene animation' : 'Play scene animation');
}
motion.addEventListener('click', () => {
  playing = !playing;
  syncMotion();
});
preference.addEventListener('change', () => {
  playing = !preference.matches;
  syncMotion();
});
document.addEventListener('visibilitychange', syncMotion);

const loader = document.getElementById('loader');
const fallback = document.getElementById('fallback');
const caption = document.querySelector('.caption');
const hint = document.getElementById('scene-help');
function showScene() {
  available = true;
  loader.hidden = true;
  fallback.hidden = true;
  caption.hidden = false;
  hint.hidden = false;
  setGlyphMotion(playing && !document.hidden);
}
function showFallback(message) {
  available = false;
  setGlyphMotion(false);
  loader.hidden = true;
  caption.hidden = true;
  hint.hidden = true;
  document.getElementById('fallback-detail').textContent = message;
  const art = fallback.querySelector('img');
  art.src ||= art.dataset.src;
  fallback.hidden = false;
}

loader.hidden = false;
const slowLoad = setTimeout(() => {
  if (!available) loader.querySelector('p').textContent = 'The 3D scene is still loading…';
}, 12000);
try {
  const { startDiorama } = await import('./diorama.js');
  diorama = startDiorama({
    playing: playing && !document.hidden,
    onReady: showScene,
    onContextLost: () => showFallback('The graphics context was interrupted. The scene will resume if the browser restores it.'),
  });
  syncMotion();
} catch (error) {
  console.error('Could not start the diorama', error);
  showFallback('Try reloading in a browser with WebGL enabled. You can still open Notes and listen to the poem.');
} finally {
  clearTimeout(slowLoad);
}
