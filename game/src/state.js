// Rules engine for The Ninth Lantern. Pure state transitions, no DOM:
// the renderer, the Warden's brain and the screenshot scenes all drive this.
import { BEATS, buildDeck, cardById } from './cards.js';

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const freshSide = (name, rng, life = 26) => ({
  name, life, maxLife: life, shield: 0, poison: 0,
  ember: 0, maxEmber: 0, hand: [], deck: buildDeck(rng), discard: [], allies: [],
});
export function newGame(seed) {
  const rng = makeRng(seed);
  const s = {
    rng, phase: 'title', turn: 0, active: 0, winner: null,
    sides: [freshSide('You', rng, 26), freshSide('The Warden', rng, 30)],
    chainSuit: null, chainCount: 0, intent: null, log: [], lastPlay: null,
  };
  for (const side of s.sides) for (let i = 0; i < 5; i++) draw(s, side);
  return s;
}
export function draw(s, side) {
  if (!side.deck.length) { side.deck = side.discard.splice(0); }
  if (side.deck.length && side.hand.length < 7) side.hand.push(side.deck.pop());
}
function say(s, text) { s.log.push(text); if (s.log.length > 5) s.log.shift(); }
export function damage(s, target, amount, source) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const through = amount - blocked;
  target.life -= through;
  if (through > 0) say(s, `${source} hits ${target.name} for ${through}${blocked ? ` (${blocked} shielded)` : ''}.`);
  else say(s, `${target.name}'s shield swallows ${source}.`);
  if (target.life <= 0) { s.phase = 'over'; s.winner = s.sides[0] === target ? 1 : 0; }
  return through;
}
const heal = (side, n) => { side.life = Math.min(side.maxLife, side.life + n); };
// Resonance: chaining one suit in a turn powers each next card up; Star is wild.
export function resonanceBonus(s, card) {
  if (!s.chainSuit || s.chainCount === 0) return 0;
  const chained = card.suit === s.chainSuit || card.suit === 'star' || s.chainSuit === 'star';
  return chained ? Math.min(4, s.chainCount * 2) : 0;
}
export function counterBonus(s, sideIndex, card) {
  if (sideIndex !== 0 || !s.intent) return 0;
  return BEATS[card.suit] === s.intent.suit ? 3 : 0;
}
export function canPlay(s, sideIndex, handIndex) {
  const side = s.sides[sideIndex];
  const card = cardById(side.hand[handIndex]);
  return s.phase === 'play' && s.active === sideIndex && card && card.cost <= side.ember;
}
export function playCard(s, sideIndex, handIndex) {
  if (!canPlay(s, sideIndex, handIndex)) return null;
  const me = s.sides[sideIndex], foe = s.sides[1 - sideIndex];
  const card = cardById(me.hand[handIndex]);
  const bonus = resonanceBonus(s, card);
  const counter = counterBonus(s, sideIndex, card);
  const power = card.power + bonus + (card.kind === 'strike' || card.kind === 'guard' ? counter : 0);
  me.hand.splice(handIndex, 1);
  me.ember -= card.cost;
  me.discard.push(card.id);
  if (card.suit !== 'star' || !s.chainSuit) {
    if (s.chainSuit && card.suit !== s.chainSuit && card.suit !== 'star') s.chainCount = 0;
    if (card.suit !== 'star') s.chainSuit = card.suit;
  }
  s.chainCount += 1;
  s.lastPlay = { side: sideIndex, card: card.id, bonus, counter, power, at: Date.now() };
  say(s, `${me.name} plays ${card.name}${bonus ? ` — resonance +${bonus}!` : ''}${counter ? ' Countered the intent!' : ''}`);
  if (card.kind === 'strike') {
    damage(s, foe, power, card.name);
    if (card.id === 'tidehook') draw(s, me);
    if (card.id === 'drowned-bell') heal(me, 3);
    if (card.id === 'venom-kiss') foe.poison += 2;
  } else if (card.kind === 'guard') {
    me.shield += power;
    say(s, `${me.name} gains ${power} shield.`);
    if (card.id === 'eclipse-ward' && s.phase === 'play') damage(s, foe, 3, card.name);
  } else if (card.kind === 'ally') {
    if (me.allies.length < 3) {
      me.allies.push({ id: card.id, power: card.power + bonus });
      say(s, `${card.name} joins ${me.name}'s table (${card.power + bonus}/turn).`);
    } else damage(s, foe, power, card.name);
    if (card.id === 'mist-eel') me.shield += 3;
  } else { // trick
    if (card.id === 'furnace-heart') { me.ember += 2; draw(s, me); }
    if (card.id === 'undertow') { foe.shield = 0; damage(s, foe, power, card.name); }
    if (card.id === 'spore-bloom') { heal(me, 5); draw(s, me); }
    if (card.id === 'moonlit-tithe') { draw(s, me); draw(s, me); }
    if (card.id === 'ninth-lantern') { heal(me, 4); draw(s, me); draw(s, me); me.ember += 1; }
  }
  return card;
}
export function startTurn(s, sideIndex) {
  const me = s.sides[sideIndex], foe = s.sides[1 - sideIndex];
  s.active = sideIndex;
  s.chainSuit = null; s.chainCount = 0;
  if (sideIndex === 0) s.turn += 1;
  me.maxEmber = Math.min(6, me.maxEmber + 1);
  me.ember = me.maxEmber;
  if (s.turn > 1 || sideIndex === 1) draw(s, me);
  if (me.poison > 0 && s.phase === 'play') {
    me.life -= me.poison;
    say(s, `Poison stings ${me.name} for ${me.poison}.`);
    me.poison = Math.max(0, me.poison - 1);
    if (me.life <= 0) { s.phase = 'over'; s.winner = 1 - sideIndex; return; }
  }
  for (const ally of me.allies) {
    if (s.phase !== 'play') break;
    damage(s, foe, ally.power, cardById(ally.id).name);
  }
}
export function beginDuel(s) {
  s.phase = 'play';
  startTurn(s, 0);
  say(s, 'The duel begins. Read the Warden’s intent, then answer it.');
}
export { say };
