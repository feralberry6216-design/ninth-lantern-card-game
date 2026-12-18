// The card pool of The Ninth Lantern: four suits told apart by shape and colour,
// each card a strike, a guard, a trick or an ally that stays on the table.
export const SUITS = {
  ember: { name: 'Ember', shape: '▲', color: '#ff7a3c', deep: '#7a2d10' },
  tide: { name: 'Tide', shape: '≋', color: '#39c2d7', deep: '#0d4a5c' },
  thorn: { name: 'Thorn', shape: '✚', color: '#7dd069', deep: '#27541e' },
  star: { name: 'Star', shape: '★', color: '#ffd94d', deep: '#6e5410' },
};
// The counter cycle: a strike or guard whose suit beats the Warden's telegraphed
// intent suit lands harder. Star is wild: it beats nothing and resonates with all.
export const BEATS = { ember: 'thorn', thorn: 'tide', tide: 'ember', star: null };

export const CARDS = [
  { id: 'cinder-dart', name: 'Cinder Dart', suit: 'ember', cost: 1, kind: 'strike', power: 4, icon: '🔥', text: 'Strike for 4.' },
  { id: 'ashen-veil', name: 'Ashen Veil', suit: 'ember', cost: 1, kind: 'guard', power: 5, icon: '🌫️', text: 'Gain 5 shield.' },
  { id: 'pyre-hound', name: 'Pyre Hound', suit: 'ember', cost: 2, kind: 'ally', power: 3, icon: '🐕', text: 'Ally: bites for 3 each of your turns.' },
  { id: 'furnace-heart', name: 'Furnace Heart', suit: 'ember', cost: 2, kind: 'trick', power: 2, icon: '❤️‍🔥', text: 'Gain 2 ember and draw a card.' },
  { id: 'kiln-giant', name: 'Kiln Giant', suit: 'ember', cost: 4, kind: 'ally', power: 5, icon: '🗿', text: 'Ally: stomps for 5 each of your turns.' },
  { id: 'tidehook', name: 'Tidehook', suit: 'tide', cost: 1, kind: 'strike', power: 3, icon: '🪝', text: 'Strike for 3, then draw a card.' },
  { id: 'brine-mirror', name: 'Brine Mirror', suit: 'tide', cost: 2, kind: 'guard', power: 7, icon: '🪞', text: 'Gain 7 shield.' },
  { id: 'mist-eel', name: 'Mist Eel', suit: 'tide', cost: 2, kind: 'ally', power: 2, icon: '🐍', text: 'Ally: zaps for 2; gain 3 shield when played.' },
  { id: 'undertow', name: 'Undertow', suit: 'tide', cost: 2, kind: 'trick', power: 2, icon: '🌊', text: 'Strip all enemy shield, strike for 2.' },
  { id: 'drowned-bell', name: 'Drowned Bell', suit: 'tide', cost: 3, kind: 'strike', power: 6, icon: '🔔', text: 'Strike for 6 and heal 3.' },
  { id: 'briar-sprite', name: 'Briar Sprite', suit: 'thorn', cost: 1, kind: 'ally', power: 2, icon: '🧚', text: 'Ally: pricks for 2 each of your turns.' },
  { id: 'venom-kiss', name: 'Venom Kiss', suit: 'thorn', cost: 1, kind: 'strike', power: 2, icon: '💋', text: 'Strike for 2; foe gains 2 poison.' },
  { id: 'thorn-lash', name: 'Thorn Lash', suit: 'thorn', cost: 2, kind: 'strike', power: 5, icon: '🌿', text: 'Strike for 5.' },
  { id: 'rootwall', name: 'Rootwall', suit: 'thorn', cost: 2, kind: 'guard', power: 8, icon: '🌳', text: 'Gain 8 shield.' },
  { id: 'spore-bloom', name: 'Spore Bloom', suit: 'thorn', cost: 2, kind: 'trick', power: 5, icon: '🍄', text: 'Heal 5 and draw a card.' },
  { id: 'moonlit-tithe', name: 'Moonlit Tithe', suit: 'star', cost: 1, kind: 'trick', power: 2, icon: '🌙', text: 'Draw 2 cards.' },
  { id: 'gloam-owl', name: 'Gloam Owl', suit: 'star', cost: 3, kind: 'ally', power: 4, icon: '🦉', text: 'Ally: swoops for 4 each of your turns.' },
  { id: 'starfall-sigil', name: 'Starfall Sigil', suit: 'star', cost: 3, kind: 'strike', power: 7, icon: '☄️', text: 'Strike for 7.' },
  { id: 'eclipse-ward', name: 'Eclipse Ward', suit: 'star', cost: 3, kind: 'guard', power: 6, icon: '🌑', text: 'Gain 6 shield, strike for 3.' },
  { id: 'ninth-lantern', name: 'The Ninth Lantern', suit: 'star', cost: 4, kind: 'trick', power: 4, icon: '🏮', text: 'Heal 4, draw 2, gain 1 ember.' },
];
export const cardById = (id) => CARDS.find((c) => c.id === id);
// A 32-card deck: cheap cards twice, the big finishers once.
export function buildDeck(rng) {
  const ids = [];
  for (const c of CARDS) { ids.push(c.id); if (c.cost <= 2) ids.push(c.id); }
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}
