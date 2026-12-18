// The card catalogue: four suits (Ember, Tide, Verdant, Astral) plus neutral relic cards.
// Each suit plays differently — Ember burns, Tide flows and chills, Verdant grows thorns and
// ward, Astral bends energy and time — and three cards of one suit in a turn trigger Resonance.
export const SUITS = {
  ember:   { name: 'Ember',   color: '#ff7a3c', deep: '#8f2d12', glow: '#ffb37a', glyph: 'flame' },
  tide:    { name: 'Tide',    color: '#38b6d9', deep: '#0d4d6b', glow: '#9fe6ff', glyph: 'wave' },
  verdant: { name: 'Verdant', color: '#5fce6e', deep: '#1d5c2e', glow: '#b6ffc2', glyph: 'leaf' },
  astral:  { name: 'Astral',  color: '#b07aff', deep: '#46257e', glow: '#ddc4ff', glyph: 'star' },
  relic:   { name: 'Relic',   color: '#e8c15a', deep: '#7a5a14', glow: '#ffe9a8', glyph: 'gem' },
};
export const RARITY = { common: '#cfd6e4', uncommon: '#57c8ff', rare: '#ffb84d', mythic: '#ff6ad5' };
// fx keys: d damage, hits, b block, dr draw, e energy, burn, chill, vul (vulnerable), thorn,
// heal, mom (momentum), ward (block kept), weak, gold, exhaust (card leaves the battle)
const C = (id, name, suit, cost, type, rarity, text, fx, art) =>
  ({ id, name, suit, cost, type, rarity, text, fx, art });
export const CARDS = [
  // ---- Ember: burn, burst, sacrifice ----
  C('cinder-jab','Cinder Jab','ember',0,'Attack','common','Deal 4. Apply 1 Burn.',{d:4,burn:1},'spark'),
  C('flame-lash','Flame Lash','ember',1,'Attack','common','Deal 7. Apply 2 Burn.',{d:7,burn:2},'whip'),
  C('ember-guard','Ember Guard','ember',1,'Guard','common','Gain 7 Block. 2 Thorns.',{b:7,thorn:2},'shield'),
  C('kindle','Kindle','ember',0,'Skill','common','Gain 1 Energy. Draw 1.',{e:1,dr:1,exhaust:1},'spark'),
  C('magma-fist','Magma Fist','ember',2,'Attack','uncommon','Deal 14. Apply 3 Burn.',{d:14,burn:3},'fist'),
  C('wildfire','Wildfire','ember',2,'Skill','uncommon','Apply 6 Burn. Draw 2.',{burn:6,dr:2},'blaze'),
  C('phoenix-rite','Phoenix Rite','ember',2,'Skill','rare','Heal 8. Deal 10. Exhaust.',{heal:8,d:10,exhaust:1},'phoenix'),
  C('solar-collapse','Solar Collapse','ember',3,'Attack','mythic','Deal 24. Apply 8 Burn.',{d:24,burn:8,exhaust:1},'sun'),
  // ---- Tide: flow, chill, draw ----
  C('ripple-strike','Ripple Strike','tide',0,'Attack','common','Deal 3. Draw 1.',{d:3,dr:1},'wave'),
  C('tide-wall','Tide Wall','tide',1,'Guard','common','Gain 9 Block.',{b:9},'wave'),
  C('frostbite','Frostbite','tide',1,'Attack','common','Deal 5. Apply 2 Chill.',{d:5,chill:2},'frost'),
  C('undertow','Undertow','tide',1,'Skill','uncommon','Draw 3. Gain 4 Block.',{dr:3,b:4},'whirl'),
  C('glacier-spear','Glacier Spear','tide',2,'Attack','uncommon','Deal 12. Apply 3 Chill.',{d:12,chill:3},'spear'),
  C('stillwater','Stillwater','tide',1,'Skill','uncommon','Gain 6 Ward. Heal 3.',{ward:6,heal:3},'moon'),
  C('tsunami','Tsunami','tide',3,'Attack','rare','Deal 9 twice. 2 Chill.',{d:9,hits:2,chill:2},'tsunami'),
  C('deep-leviathan','Deep Leviathan','tide',3,'Attack','mythic','Deal 20. Draw 3.',{d:20,dr:3,exhaust:1},'beast'),
  // ---- Verdant: thorns, ward, growth ----
  C('thorn-dart','Thorn Dart','verdant',0,'Attack','common','Deal 4. Gain 2 Thorns.',{d:4,thorn:2},'thorn'),
  C('barkskin','Barkskin','verdant',1,'Guard','common','Gain 6 Block, 4 Ward.',{b:6,ward:4},'bark'),
  C('seed-bomb','Seed Bomb','verdant',1,'Attack','common','Deal 6. Gain 3 Gold.',{d:6,gold:3},'seed'),
  C('photosynth','Photosynthesis','verdant',1,'Skill','uncommon','Heal 6. Draw 1.',{heal:6,dr:1},'leaf'),
  C('briar-cage','Briar Cage','verdant',2,'Skill','uncommon','Gain 10 Block, 6 Thorns.',{b:10,thorn:6},'cage'),
  C('oldroot-slam','Oldroot Slam','verdant',2,'Attack','uncommon','Deal 13. Heal 4.',{d:13,heal:4},'root'),
  C('verdant-surge','Verdant Surge','verdant',2,'Power','rare','+2 Momentum. Draw 2.',{mom:2,dr:2,exhaust:1},'surge'),
  C('worldtree','Worldtree Heart','verdant',3,'Power','mythic','Heal 12. 10 Ward, 8 Thorns.',{heal:12,ward:10,thorn:8,exhaust:1},'tree'),
  // ---- Astral: energy, vulnerable, combos ----
  C('star-shard','Star Shard','astral',0,'Attack','common','Deal 5.',{d:5},'star'),
  C('orbit-guard','Orbit Guard','astral',1,'Guard','common','Gain 8 Block. Draw 1.',{b:8,dr:1},'orbit'),
  C('gravity-well','Gravity Well','astral',1,'Skill','common','Apply 2 Vulnerable.',{vul:2},'well'),
  C('comet-tail','Comet Tail','astral',1,'Attack','uncommon','Deal 4 three times.',{d:4,hits:3},'comet'),
  C('time-dilation','Time Dilation','astral',1,'Skill','uncommon','Gain 2 Energy. Exhaust.',{e:2,exhaust:1},'hour'),
  C('nova-bloom','Nova Bloom','astral',2,'Attack','rare','Deal 11. 2 Vulnerable.',{d:11,vul:2},'nova'),
  C('echo-rite','Echo Rite','astral',2,'Skill','rare','Draw 3. +1 Momentum.',{dr:3,mom:1},'echo'),
  C('eclipse','Gilded Eclipse','astral',3,'Attack','mythic','Deal 18. 3 Vuln. Draw 2.',{d:18,vul:3,dr:2,exhaust:1},'eclipse'),
  // ---- Relic (neutral) cards ----
  C('gilded-blade','Gilded Blade','relic',1,'Attack','uncommon','Deal 8. Gain 5 Gold.',{d:8,gold:5},'blade'),
  C('aegis-prism','Aegis Prism','relic',2,'Guard','rare','Gain 14 Block, 6 Ward.',{b:14,ward:6},'prism'),
  C('duelist-feint','Duelist Feint','relic',0,'Skill','uncommon','Draw 2. Apply 1 Weak.',{dr:2,weak:1},'feint'),
  C('relic-overdrive','Relic Overdrive','relic',2,'Power','mythic','+3 Momentum. Exhaust.',{mom:3,exhaust:1},'gear'),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const STARTER_DECK = ['flame-lash','flame-lash','cinder-jab','ember-guard','ember-guard',
  'ripple-strike','tide-wall','frostbite','thorn-dart','barkskin','star-shard','orbit-guard'];
export function cardPrice(card) {
  return { common: 45, uncommon: 75, rare: 120, mythic: 190 }[card.rarity];
}
export function upgraded(card) { // shop/draft upgrade: numbers grow, name gains a star
  if (card.up) return card;
  const fx = { ...card.fx };
  for (const k of ['d','b','burn','chill','heal','ward','thorn']) if (fx[k]) fx[k] += Math.ceil(fx[k] / 3);
  return { ...card, up: true, name: card.name + ' ✦', fx };
}
