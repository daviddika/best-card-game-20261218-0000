// Battle engine: energy, hand/deck/discard/exhaust piles, status effects (Burn, Chill,
// Vulnerable, Weak, Thorns, Ward, Momentum), suit Resonance, combo chains, telegraphed enemy
// intents, relic hooks and boss passives. Pure state + events; rendering lives in render.js.
import { CARD_BY_ID, STARTER_DECK, CARDS, cardPrice } from './cards.js';
import { OPPONENTS, endlessOpponent } from './opponents.js';
import { RELICS } from './relics.js';
import { makeRng, shuffle, sample, pick } from './rng.js';

export function newCampaign(seed) {
  return {
    seed, rng: makeRng(seed), stage: 0, endless: 0, mode: 'campaign',
    hp: 62, maxHp: 62, gold: 90, deck: STARTER_DECK.map(id => CARD_BY_ID[id]),
    relics: [], score: 0, wins: 0, turnsPlayed: 0, cardsPlayed: 0, biggestHit: 0,
    log: [], screen: 'title', battle: null, draft: null, shop: null, message: '',
  };
}
export function hasRelic(run, hook) { return run.relics.some(r => r.hook === hook); }
export function currentOpponent(run) {
  if (run.mode === 'endless') return endlessOpponent(run.rng, run.endless);
  return OPPONENTS[Math.min(run.stage, OPPONENTS.length - 1)];
}
export function startBattle(run) {
  const foe = currentOpponent(run);
  const b = {
    foe, foeHp: foe.hp, foeMax: foe.hp, foeBlock: 0, foeStr: 0,
    burn: 0, chill: 0, vul: 0, foeWeak: 0,
    block: hasRelic(run, 'startBlock') ? 10 : 0, ward: 0,
    thorns: hasRelic(run, 'startThorns') ? 4 : 0, momentum: 0,
    energy: 3, maxEnergy: 3, turn: 1, combo: 0, suitCount: {}, resonated: {},
    drawPile: shuffle(run.rng, run.deck), hand: [], discard: [], exhausted: [],
    intent: null, enemyHand: 5, phase: 'player', over: null, firstAttackUsed: false,
    dodged: false, fx: [], floaters: [], shake: 0, flash: 0, playedCard: null, playedAt: 0,
    log: [`${foe.name} ${foe.taunt}`],
  };
  run.battle = b;
  rollIntent(run, b);
  drawCards(run, b, 5);
  if (hasRelic(run, 'firstEnergy')) b.energy += 1;
  return b;
}
export function rollIntent(run, b) {
  const moves = b.foe.moves;
  let move = moves[(b.turn - 1 + Math.floor(run.rng() * 2)) % moves.length];
  if (b.foeHp < b.foeMax * 0.35 && run.rng() < 0.4) move = moves.find(m => m.k === 'ritual') || move;
  b.intent = { ...move };
  b.enemyHand = 3 + Math.floor(run.rng() * 4);
}
export function intentText(b) {
  const i = b.intent; if (!i) return '';
  const str = b.foeStr, chillCut = Math.min(b.chill, 4);
  if (i.k === 'atk') return `Attacks for ${Math.max(1, i.v + str - chillCut - b.foeWeak * 2)}${i.hits ? ' × ' + i.hits : ''}`;
  if (i.k === 'guard') return `Gains ${i.v} Block`;
  if (i.k === 'ritual') return `Gains ${i.v} Strength`;
  if (i.k === 'curse') return `Curses you (Weak ${i.v})`;
  if (i.k === 'drain') return `Drains ${i.v} HP`;
  return i.label;
}
export function drawCards(run, b, n) {
  for (let k = 0; k < n; k++) {
    if (b.hand.length >= 8) return;
    if (!b.drawPile.length) { b.drawPile = shuffle(run.rng, b.discard); b.discard = []; }
    if (b.drawPile.length) b.hand.push(b.drawPile.pop());
  }
}
function log(b, text) { b.log.unshift(text); b.log = b.log.slice(0, 7); }
function floater(b, x, y, text, color) { b.floaters.push({ x, y, text, color, t: 0 }); }
export function damageFoe(run, b, amount, source) {
  let dmg = amount + b.momentum;
  if (b.vul > 0) dmg = Math.round(dmg * 1.5);
  if (b.foe.final && b.foeBlock > 0) dmg = Math.round(dmg * 0.75); // Umbral Crown
  const blocked = Math.min(b.foeBlock, dmg);
  b.foeBlock -= blocked; dmg -= blocked;
  b.foeHp -= dmg;
  run.biggestHit = Math.max(run.biggestHit, dmg);
  floater(b, 640 + (run.rng() * 120 - 60), 150, '-' + dmg, '#ffd166');
  b.shake = Math.min(10, 3 + dmg / 3); b.flash = 0.25;
  if (source) log(b, `${source} hits for ${dmg}${blocked ? ` (${blocked} blocked)` : ''}.`);
  if (b.foe.shape === 'matron' && dmg > 0) hurtPlayer(run, b, 2, 'Molten Skin reflects 2.');
  if (hasRelic(run, 'lifesteal') && dmg >= 8) run.hp = Math.min(run.maxHp, run.hp + Math.floor(dmg / 8));
  checkBattleEnd(run, b);
  return dmg;
}
export function hurtPlayer(run, b, amount, why) {
  const blocked = Math.min(b.block, amount);
  b.block -= blocked;
  const dmg = amount - blocked;
  run.hp -= dmg;
  floater(b, 300, 430, dmg > 0 ? '-' + dmg : 'BLOCKED', dmg > 0 ? '#ff6b6b' : '#9fe6ff');
  if (why) log(b, why + (blocked ? ` ${blocked} blocked.` : ''));
  if (run.hp <= 0 && hasRelic(run, 'revive') && !run.revived) {
    run.revived = true; run.hp = 15;
    log(b, 'Phoenix Feather! You rise at 15 HP.');
    floater(b, 640, 360, 'PHOENIX REVIVE', '#ffb37a');
  }
  checkBattleEnd(run, b);
  return dmg;
}
export function canPlay(run, b, card) { return b.phase === 'player' && !b.over && card.cost <= b.energy; }
export function playCard(run, b, index) {
  const card = b.hand[index];
  if (!card || !canPlay(run, b, card)) return false;
  b.hand.splice(index, 1);
  b.energy -= card.cost;
  b.combo += 1; run.cardsPlayed += 1;
  b.playedCard = card; b.playedAt = performance.now();
  const fx = card.fx;
  if (card.type === 'Attack') {
    let bonus = 0;
    if (!b.firstAttackUsed && hasRelic(run, 'firstAttack')) bonus = 4;
    b.firstAttackUsed = true;
    if (b.foe.shape === 'oracle' && !b.dodged) {
      b.dodged = true; log(b, 'Brine Oracle foresaw it — dodged!');
      floater(b, 640, 150, 'DODGED', '#9fe6ff');
    } else {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && !b.over; h++) damageFoe(run, b, (fx.d || 0) + (h === 0 ? bonus : 0), card.name);
      if (b.foe.shape === 'shepherd' && !b.over) hurtPlayer(run, b, 3, 'Bramble Coat thorns bite.');
    }
  } else if (fx.d) damageFoe(run, b, fx.d, card.name);
  if (b.over) { settlePile(b, card); return true; }
  if (fx.b) { b.block += fx.b; floater(b, 300, 400, '+' + fx.b + ' Block', '#9fe6ff'); }
  if (fx.ward) b.ward += fx.ward;
  if (fx.thorn) b.thorns += fx.thorn;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); floater(b, 300, 380, '+' + fx.heal + ' HP', '#8dff9a'); }
  if (fx.burn) { b.burn += fx.burn; if (b.foe.shape === 'imp') { b.foeStr += 1; log(b, 'Cinder Imp stokes hotter (+1 Strength).'); } }
  if (fx.chill) { b.chill += fx.chill; if (hasRelic(run, 'chillWeak')) b.foeWeak += 1; }
  if (fx.vul) b.vul += fx.vul;
  if (fx.weak) b.foeWeak += fx.weak;
  if (fx.mom) b.momentum += fx.mom;
  if (fx.e) b.energy += fx.e;
  if (fx.gold) run.gold += fx.gold;
  if (fx.dr) drawCards(run, b, fx.dr);
  log(b, `You play ${card.name}.`);
  // Suit Resonance: third card of one suit in a turn erupts.
  b.suitCount[card.suit] = (b.suitCount[card.suit] || 0) + 1;
  if (b.suitCount[card.suit] === 3 && !b.resonated[card.suit]) {
    b.resonated[card.suit] = true;
    resonance(run, b, card.suit);
  }
  if (b.combo % 4 === 0 && hasRelic(run, 'comboEnergy')) { b.energy += 1; log(b, 'Combo Lens: +1 Energy.'); }
  settlePile(b, card);
  return true;
}
function settlePile(b, card) { (card.fx.exhaust ? b.exhausted : b.discard).push(card); }
export function resonance(run, b, suit) {
  floater(b, 640, 300, suit.toUpperCase() + ' RESONANCE!', '#ffe9a8');
  log(b, `${suit} Resonance erupts!`);
  if (suit === 'ember') { b.burn += 5; damageFoe(run, b, 6, 'Ember Resonance'); }
  if (suit === 'tide') { drawCards(run, b, 2); b.energy += 1; }
  if (suit === 'verdant') { run.hp = Math.min(run.maxHp, run.hp + 6); b.thorns += 4; }
  if (suit === 'astral') { b.momentum += 2; b.vul += 1; }
  if (suit === 'relic') { run.gold += 15; b.block += 8; }
  if (hasRelic(run, 'resDraw')) drawCards(run, b, 2);
}
export function endTurn(run, b) {
  if (b.phase !== 'player' || b.over) return;
  b.phase = 'enemy'; run.turnsPlayed += 1;
  b.discard.push(...b.hand); b.hand = [];
  // Burn ticks, then the foe acts on its telegraphed intent.
  if (b.burn > 0 && !b.over) {
    const tick = b.burn + (hasRelic(run, 'burnPlus') ? 2 : 0);
    b.foeHp -= tick; b.burn = Math.max(0, b.burn - 1);
    floater(b, 640, 120, 'BURN -' + tick, '#ff8a4d');
    log(b, `Burn sears ${b.foe.name} for ${tick}.`);
    checkBattleEnd(run, b);
    if (b.over) return;
  }
  enemyAct(run, b);
  if (b.over) return;
  // New turn: block resets to ward, statuses decay, fresh hand.
  b.turn += 1;
  if (b.foe.shape === 'treant') b.foeHp = Math.min(b.foeMax, b.foeHp + 5);
  if (b.foe.shape === 'cartographer' && b.turn % 3 === 0) { b.foeStr += 2; log(b, 'Charted Depths: +2 Strength.'); }
  b.block = b.ward;
  b.vul = Math.max(0, b.vul - 1); b.foeWeak = Math.max(0, b.foeWeak - 1);
  b.chill = Math.max(0, b.chill - 1);
  b.energy = b.maxEnergy; b.combo = 0; b.suitCount = {}; b.resonated = {};
  b.firstAttackUsed = false; b.dodged = false;
  drawCards(run, b, 5 + (hasRelic(run, 'drawPlus') ? 1 : 0));
  rollIntent(run, b);
  b.phase = 'player';
}
export function enemyAct(run, b) {
  const i = b.intent;
  if (i.k === 'atk') {
    const per = Math.max(1, i.v + b.foeStr - Math.min(b.chill, 4) - b.foeWeak * 2);
    for (let h = 0; h < (i.hits || 1) && !b.over; h++) {
      const before = run.hp;
      hurtPlayer(run, b, per, `${b.foe.name}: ${i.label} for ${per}.`);
      if (b.thorns > 0 && !b.over) {
        b.foeHp -= b.thorns;
        floater(b, 640, 170, 'THORNS -' + b.thorns, '#8dff9a');
        if (hasRelic(run, 'thornBlock')) b.block += b.thorns;
        checkBattleEnd(run, b);
      }
      void before;
    }
  } else if (i.k === 'guard') { b.foeBlock += i.v; log(b, `${b.foe.name} gains ${i.v} Block (${i.label}).`); }
  else if (i.k === 'ritual') { b.foeStr += i.v; log(b, `${b.foe.name}: ${i.label} (+${i.v} Strength).`); }
  else if (i.k === 'curse') { b.weakTurns = (b.weakTurns || 0) + i.v; log(b, `${b.foe.name} curses you: Weak ${i.v}.`); }
  else if (i.k === 'drain') {
    const dealt = hurtPlayer(run, b, i.v + b.foeStr, `${b.foe.name} drains ${i.v}.`);
    b.foeHp = Math.min(b.foeMax, b.foeHp + dealt);
  }
  b.flash = 0.2;
}
export function checkBattleEnd(run, b) {
  if (b.over) return;
  if (b.foeHp <= 0) { b.foeHp = 0; b.over = 'win'; }
  else if (run.hp <= 0) { run.hp = 0; b.over = 'loss'; }
}
export function battleRewards(run, b) {
  let gold = b.foe.gold;
  if (hasRelic(run, 'goldPlus')) gold = Math.round(gold * 1.4);
  const draftCount = hasRelic(run, 'draftPlus') ? 4 : 3;
  const pool = CARDS.filter(c => run.stage > 0 || c.rarity !== 'mythic');
  return { gold, draft: sample(run.rng, pool, draftCount),
    relic: b.foe.boss ? pick(run.rng, RELICS.filter(r => !run.relics.includes(r))) : null };
}
export function makeShop(run) {
  const cards = sample(run.rng, CARDS, 4).map(c => ({ card: c, price: cardPrice(c), sold: false }));
  const relicPool = RELICS.filter(r => !run.relics.includes(r));
  return { cards, relic: relicPool.length ? { relic: pick(run.rng, relicPool), price: 150, sold: false } : null,
    healPrice: 60, removePrice: 75 };
}
export function campaignScore(run) {
  const base = run.wins * 1000 + run.gold * 2 + run.hp * 10 + run.biggestHit * 15 + run.cardsPlayed * 5;
  return run.mode === 'endless' && hasRelic(run, 'endlessScore') ? Math.round(base * 1.25) : base;
}
