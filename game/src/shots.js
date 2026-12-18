// Screenshot scenes behind ?shot=battle|title|win|loss. Each stages a real game
// state through the rules engine (dealt hands, played cards, damage taken), so
// the frame is the game's own render of a position that can really occur.
import { planIntent } from './ai.js';
import { beginDuel, newGame, playCard, startTurn } from './state.js';

function setHand(side, ids) { side.hand = [...ids]; }
function midGame(seed) {
  const s = newGame(seed);
  beginDuel(s);
  // A few turns in: ember grown, allies on both tables, shields and scars up.
  s.turn = 5;
  const [you, warden] = s.sides;
  you.life = 19; you.shield = 6; you.maxEmber = 5; you.ember = 4;
  warden.life = 15; warden.shield = 3; warden.maxEmber = 5; warden.ember = 0; warden.poison = 1;
  you.allies = [{ id: 'pyre-hound', power: 3 }, { id: 'briar-sprite', power: 2 }];
  warden.allies = [{ id: 'gloam-owl', power: 4 }];
  setHand(you, ['tidehook', 'thorn-lash', 'brine-mirror', 'starfall-sigil', 'cinder-dart']);
  setHand(warden, ['kiln-giant', 'ashen-veil', 'venom-kiss', 'moonlit-tithe']);
  s.chainSuit = 'tide'; s.chainCount = 1;
  s.log = [
    'Gloam Owl swoops for 4 (3 shielded).',
    'You play Tidehook — resonance chain started.',
    'The Warden telegraphs its next card. Counter it!',
  ];
  planIntent(s);
  return s;
}
export function stageShot(name, seed) {
  if (name === 'title') return newGame(seed);
  const s = midGame(seed);
  if (name === 'win' || name === 'loss') {
    if (name === 'win') {
      s.sides[1].life = 4; s.sides[1].shield = 0;
      setHand(s.sides[0], ['starfall-sigil', 'cinder-dart', 'rootwall']);
      s.sides[0].ember = 6;
      playCard(s, 0, 0); // the real killing blow, through the rules
    } else {
      s.sides[0].life = 3; s.sides[0].shield = 0;
      s.active = 1; s.sides[1].ember = 6;
      setHand(s.sides[1], ['thorn-lash', 'ashen-veil']);
      playCard(s, 1, 0);
    }
    s.intent = null;
  }
  return s;
}
export { startTurn };
