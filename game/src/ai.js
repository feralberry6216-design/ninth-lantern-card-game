// The Warden's brain: it telegraphs its next card as an intent you can counter,
// then plays a greedy, readable turn — finish if it can, guard when hurt,
// build allies early, and chain one suit for resonance when it pays.
import { cardById } from './cards.js';
import { resonanceBonus } from './state.js';

function scorePlay(s, card) {
  const warden = s.sides[1], you = s.sides[0];
  const power = card.power + resonanceBonus(s, card);
  let score = power * 2 - card.cost;
  if (card.kind === 'strike') {
    score += 4;
    if (power >= you.life + you.shield) score += 100; // lethal: take it
    if (you.shield === 0) score += 2;
  }
  if (card.kind === 'guard') score += warden.life <= 12 ? 9 : warden.shield === 0 ? 3 : -4;
  if (card.kind === 'ally') score += warden.allies.length < 3 ? 8 - s.turn * 0.4 : -6;
  if (card.kind === 'trick') score += 5 + (warden.hand.length <= 3 ? 3 : 0);
  if (card.id === 'spore-bloom' || card.id === 'ninth-lantern') score += warden.life <= 14 ? 7 : -3;
  if (card.id === 'undertow') score += you.shield >= 5 ? 8 : -5;
  return score;
}
// The card the Warden means to open with next turn, shown face-up as its intent.
export function planIntent(s) {
  const warden = s.sides[1];
  const nextEmber = Math.min(6, warden.maxEmber + 1);
  let best = null, bestScore = -Infinity;
  for (const id of warden.hand) {
    const card = cardById(id);
    if (card.cost > nextEmber) continue;
    const sc = scorePlay(s, card);
    if (sc > bestScore) { bestScore = sc; best = card; }
  }
  s.intent = best;
  return best;
}
// One Warden play per call, so the table can animate each card landing.
export function nextWardenPlay(s) {
  const warden = s.sides[1];
  if (s.intent) {
    const idx = warden.hand.indexOf(s.intent.id);
    if (idx >= 0 && s.intent.cost <= warden.ember) { s.intent = null; return idx; }
    s.intent = null;
  }
  let bestIdx = -1, bestScore = 0;
  warden.hand.forEach((id, i) => {
    const card = cardById(id);
    if (card.cost > warden.ember) return;
    const sc = scorePlay(s, card);
    if (sc > bestScore) { bestScore = sc; bestIdx = i; }
  });
  return bestIdx;
}
