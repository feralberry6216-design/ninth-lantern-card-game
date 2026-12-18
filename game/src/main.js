// Entry point: wires mouse and keyboard to the rules engine, runs the Warden's
// turn card by card so each play lands visibly, and stages ?shot= scenes.
import { nextWardenPlay, planIntent } from './ai.js';
import { endSound, playSound, toggleMute } from './audio.js';
import { banner, render } from './render.js';
import { stageShot } from './shots.js';
import { beginDuel, newGame, playCard, startTurn } from './state.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() % 100000);
if (params.get('shot')) document.body.classList.add('still'); // frozen frame for screenshots
let state = params.get('shot') ? stageShot(params.get('shot'), seed) : newGame(seed);
let busy = false;

function draw() { render(state, handlers); }
function announce(card) {
  if (!card) return;
  playSound(card);
  const last = state.lastPlay;
  if (last && last.counter) banner('✦ COUNTERED! +3');
  else if (last && last.bonus) banner(`✦ RESONANCE +${last.bonus}`);
  if (state.phase === 'over') endSound(state.winner === 0);
}
const handlers = {
  start() { beginDuel(state); planIntent(state); draw(); },
  restart() { state = newGame((Date.now() % 100000) + 7); beginDuel(state); planIntent(state); draw(); },
  play(i) {
    if (busy || state.active !== 0) return;
    const card = playCard(state, 0, i);
    if (card) { announce(card); draw(); }
  },
  endTurn() {
    if (busy || state.phase !== 'play' || state.active !== 0) return;
    busy = true;
    startTurn(state, 1);
    draw();
    const step = () => {
      if (state.phase !== 'play') { busy = false; draw(); return; }
      const idx = nextWardenPlay(state);
      if (idx < 0) {
        startTurn(state, 0);
        if (state.phase === 'play') planIntent(state);
        busy = false; draw(); return;
      }
      announce(playCard(state, 1, idx));
      draw();
      setTimeout(step, 850);
    };
    setTimeout(step, 700);
  },
};
document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '7') handlers.play(Number(e.key) - 1);
  else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (state.phase === 'title') handlers.start();
    else if (state.phase === 'over') handlers.restart();
    else handlers.endTurn();
  } else if (e.key === 'r' || e.key === 'R') handlers.restart();
  else if (e.key === 'm' || e.key === 'M') banner(toggleMute() ? '🔇 muted' : '🔊 sound on');
});
draw();
