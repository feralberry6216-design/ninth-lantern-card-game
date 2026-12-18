// DOM renderer: draws the whole lantern-lit table from game state each change —
// both life totals, the Warden's face-down hand and telegraphed intent, allies,
// the log, and your hand of readable cards. Title and end screens overlay it.
import { BEATS, SUITS, cardById } from './cards.js';
import { canPlay, resonanceBonus, counterBonus } from './state.js';

const $ = (id) => document.getElementById(id);
const suitOf = (card) => SUITS[card.suit];
const counterSuit = (suit) => Object.keys(BEATS).find((k) => BEATS[k] === suit);

export function cardHtml(card, opts = {}) {
  const suit = suitOf(card);
  const shown = card.power + (opts.bonus || 0);
  return `<div class="cost" title="ember cost">${card.cost}</div>
    <div class="suit" style="color:${suit.color}" title="${suit.name}">${suit.shape}</div>
    <div class="icon">${card.icon}</div>
    <div class="name">${card.name}</div>
    <div class="kind">${card.kind} <b>${shown}</b>${opts.bonus ? ' ✦' : ''}</div>
    <div class="text">${card.text}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}`;
}
function cardStyle(card) {
  const suit = suitOf(card);
  return `background:linear-gradient(165deg, ${suit.deep}, #101d29 78%);border-color:${suit.color}`;
}
function plate(side, label) {
  const pct = Math.max(0, (side.life / side.maxLife) * 100);
  const pips = '◆'.repeat(side.ember) + `<span class="off">${'◆'.repeat(Math.max(0, side.maxEmber - side.ember))}</span>`;
  return `<div class="plate"><div class="who">${side.name}<small>${label}</small></div>
    <div class="lifebar"><i style="width:${pct}%"></i><b>♥ ${Math.max(0, side.life)} / ${side.maxLife}</b></div>
    ${side.shield ? `<span class="badge">🛡 ${side.shield} shield</span>` : ''}
    ${side.poison ? `<span class="badge poison">☠ ${side.poison} poison</span>` : ''}
    <span class="ember" title="ember">${pips}</span></div>`;
}
function alliesHtml(side) {
  const cards = side.allies.map((a) => {
    const card = cardById(a.id), suit = suitOf(card);
    return `<div class="ally" style="${cardStyle(card)}"><div class="icon">${card.icon}</div>
      <div><div class="name" style="color:${suit.color}">${suit.shape} ${card.name}</div>
      <div class="pow">⚔ ${a.power} every turn</div></div></div>`;
  });
  while (cards.length < 3) cards.push('<div class="empty-slot">ally slot</div>');
  return `<div class="allies">${cards.join('')}</div>`;
}
function intentHtml(s) {
  if (!s.intent || s.phase !== 'play') return '';
  const card = s.intent, suit = suitOf(card);
  const counter = counterSuit(card.suit);
  const hint = counter
    ? `Counter with a <b style="color:${SUITS[counter].color}">${SUITS[counter].shape} ${SUITS[counter].name}</b> strike or guard: +3 power.`
    : 'Star beats nothing — guard up or race it down.';
  return `<div class="intent"><div class="card mini" style="${cardStyle(card)}">${cardHtml(card)}</div>
    <div><div class="tag">⚠ WARDEN INTENDS</div>
    <div class="hint">${card.name}: ${card.kind} ${card.power} <span style="color:${suit.color}">${suit.shape} ${suit.name}</span>.<br>${hint}</div></div></div>`;
}
export function render(s, handlers) {
  const [you, warden] = s.sides;
  $('warden-zone').innerHTML = `${plate(warden, 'KEEPER OF THE NINTH LANTERN')}
    <div class="row" style="margin-top:8px"><div class="backs">${'<div class="cardback">🏮</div>'.repeat(warden.hand.length)}</div>
    <div class="spacer"></div>${intentHtml(s)}</div>
    <div style="margin-top:6px">${alliesHtml(warden)}</div>`;
  const chain = s.chainCount && s.active === 0
    ? ` · resonance chain ×${s.chainCount}${s.chainSuit ? ` (${SUITS[s.chainSuit].shape} ${SUITS[s.chainSuit].name})` : ''}` : '';
  $('middle-zone').innerHTML = `<div class="row"><div id="log"><span class="turn">TURN ${Math.max(1, s.turn)}${chain}</span><br>
    ${s.log.slice(-3).join('<br>') || 'The lanterns sway. Your move.'}</div>
    <div class="spacer"></div>
    <button class="big" id="end-turn" ${s.phase === 'play' && s.active === 0 ? '' : 'disabled'}>
      ${s.active === 0 ? 'End turn ⏎' : 'Warden is playing…'}</button></div>`;
  const hand = you.hand.map((id, i) => {
    const card = cardById(id);
    const playable = canPlay(s, 0, i);
    const bonus = playable ? resonanceBonus(s, card) + ((card.kind === 'strike' || card.kind === 'guard') ? counterBonus(s, 0, card) : 0) : 0;
    return `<button class="card ${playable ? 'playable' : 'unplayable'}" data-hand="${i}" style="${cardStyle(card)}"
      aria-label="${card.name}, ${SUITS[card.suit].name} ${card.kind} ${card.power}, cost ${card.cost}">${cardHtml(card, { key: i + 1, bonus })}</button>`;
  }).join('');
  $('player-zone').innerHTML = `${alliesHtml(you)}
    <div style="margin:8px 0">${plate(you, 'CHALLENGER · CLICK A CARD OR PRESS 1–7')}</div>
    <div class="hand">${hand}</div>`;
  $('status').textContent = s.log[s.log.length - 1] || '';
  document.querySelectorAll('[data-hand]').forEach((el) =>
    el.addEventListener('click', () => handlers.play(Number(el.dataset.hand))));
  const end = $('end-turn');
  if (end) end.addEventListener('click', handlers.endTurn);
  renderOverlay(s, handlers);
}
function fanHtml() {
  return `<div class="fan">${['pyre-hound', 'drowned-bell', 'rootwall', 'ninth-lantern'].map((id) => {
    const card = cardById(id);
    return `<div class="card" style="${cardStyle(card)}">${cardHtml(card)}</div>`;
  }).join('')}</div>`;
}
function renderOverlay(s, handlers) {
  const overlay = $('overlay');
  if (s.phase === 'title') {
    overlay.innerHTML = `<div class="panel"><h1>🏮 THE NINTH LANTERN</h1>
      <p class="sub">A duelling card game against the Warden of the night market. Snuff the Warden's 30 ♥ before your own 26 ♥ gutter out.</p>
      ${fanHtml()}
      <div class="rules">
        <div><b>▲ ≋ ✚ ★ Four suits</b>Ember beats Thorn, Thorn beats Tide, Tide beats Ember. Star is wild.</div>
        <div><b>⚠ Read the intent</b>The Warden shows its next card. Answer with the counter suit for +3 power.</div>
        <div><b>✦ Resonance</b>Chain one suit in a turn: each next card gains +2, up to +4. Allies strike every turn.</div>
      </div>
      <button class="big" id="start">Light the lantern — duel!</button>
      <p class="sub" style="margin:12px 0 0;font-size:15px">Mouse or keys 1–7 to play · ⏎ end turn · R restart · M mute</p></div>`;
    $('start').addEventListener('click', handlers.start);
  } else if (s.phase === 'over') {
    const won = s.winner === 0;
    const confetti = won ? `<div class="confetti">${Array.from({ length: 42 }, (_, i) =>
      `<i style="left:${(i * 37) % 100}%;top:${(i * 23) % 70}%;background:${['#ffd94d', '#ff7a3c', '#39c2d7', '#7dd069'][i % 4]};animation-delay:${(i % 14) * 0.18}s"></i>`).join('')}</div>` : '';
    overlay.innerHTML = `${confetti}<div class="panel">
      <h2 style="color:${won ? '#ffd94d' : '#e86a4a'}">${won ? '🏮 VICTORY!' : '🌑 DEFEAT'}</h2>
      <p class="sub">${won
        ? `The ninth lantern flares gold — the Warden bows out on turn ${s.turn} with you at ${Math.max(0, s.sides[0].life)} ♥.`
        : `Your lantern gutters out on turn ${s.turn}. The Warden keeps the market, at ${Math.max(0, s.sides[1].life)} ♥.`}</p>
      ${fanHtml()}
      <button class="big" id="again">${won ? 'Duel again' : 'Relight and retry'}</button></div>`;
    $('again').addEventListener('click', handlers.restart);
  } else overlay.innerHTML = '';
}
export function banner(text) {
  const el = document.createElement('div');
  el.className = 'banner';
  el.textContent = text;
  document.getElementById('table').appendChild(el);
  setTimeout(() => el.remove(), 1150);
}
