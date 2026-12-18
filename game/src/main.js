// Ember & Tide — Relic Duels. Entry point: canvas setup, screen state machine
// (title → map → duel → draft → shop → … → champion / defeat, plus endless echoes),
// mouse + keyboard input, and deterministic ?shot= scenes for screenshots.
import { CARD_BY_ID, upgraded } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { newCampaign, startBattle, playCard, endTurn, battleRewards, makeShop, hasRelic } from './engine.js';
import { W, H, zones, resetZones, drawBattle } from './render.js';
import { drawTitle, drawMap, drawDraft, drawShop, drawWin, drawLoss } from './screens.js';
import { unlockAudio, sfx, toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261218);
let run = newCampaign(seed);
const ui = { hover: null, hoverCard: -1, help: false, mx: 0, my: 0, muted: false };
let battleHandled = false, transitionAt = 0;

// Canvas sizing is pure CSS (16:9 fit in index.html); internal resolution stays 1280x720.

function beginCampaign(mode) {
  run = newCampaign(seed + Math.floor(Math.random() * 100000));
  run.mode = mode;
  run.screen = mode === 'endless' ? 'battle' : 'map';
  if (mode === 'endless') { run.endless = 1; startBattle(run); battleHandled = false; }
  sfx.turn();
}
function beginDuel() { startBattle(run); battleHandled = false; run.screen = 'battle'; sfx.turn(); }
function afterBattle() {
  const b = run.battle;
  if (b.over === 'loss') { run.screen = 'loss'; sfx.lose(); return; }
  run.wins += 1;
  const rewards = battleRewards(run, b);
  run.gold += rewards.gold; run.lastGold = rewards.gold;
  run.lastRelic = rewards.relic;
  if (rewards.relic) run.relics.push(rewards.relic);
  if (hasRelic(run, 'healAfter')) run.hp = Math.min(run.maxHp, run.hp + 4);
  sfx.win(); sfx.coin();
  if (run.mode === 'campaign' && b.foe.final) { run.screen = 'win'; return; }
  run.draft = rewards.draft;
  run.screen = 'draft';
}
function afterDraft() {
  const wasBoss = run.battle.foe.boss;
  if (run.mode === 'campaign') run.stage += 1; else run.endless += 1;
  if (wasBoss || (run.mode === 'endless' && run.endless % 3 === 0)) {
    run.shop = makeShop(run); run.message = ''; run.screen = 'shop';
  } else run.screen = run.mode === 'endless' ? 'battle' : 'map';
  if (run.screen === 'battle') beginDuel();
}
function dispatch(id, data) {
  unlockAudio();
  if (id === 'start') beginCampaign('campaign');
  else if (id === 'endless') beginCampaign('endless');
  else if (id === 'help') ui.help = true;
  else if (id === 'help-close') ui.help = false;
  else if (id === 'duel') beginDuel();
  else if (id === 'again') { run = newCampaign(seed + Date.now() % 100000); run.screen = 'title'; }
  else if (id === 'endless-continue') {
    run.mode = 'endless'; run.endless = 1; run.hp = Math.min(run.maxHp, run.hp + 20); beginDuel();
  } else if (id === 'card') {
    const before = run.battle.foeHp;
    if (playCard(run, run.battle, data)) {
      sfx.play(); if (run.battle.foeHp < before) sfx.hit();
      if (Object.keys(run.battle.resonated).length) sfx.resonance();
    }
  } else if (id === 'endturn') { const hp = run.hp; endTurn(run, run.battle); sfx.turn(); if (run.hp < hp) sfx.hurt(); }
  else if (id === 'draft') {
    run.deck.push(run.draft[data]); sfx.coin(); afterDraft();
  } else if (id === 'skip-draft') {
    run.hp = Math.min(run.maxHp, run.hp + 8); afterDraft();
  } else if (id === 'buy-card') {
    const slot = run.shop.cards[data];
    if (!slot.sold && run.gold >= slot.price) {
      run.gold -= slot.price; slot.sold = true; run.deck.push(slot.card);
      run.message = `${slot.card.name} joins your deck.`; sfx.coin();
    }
  } else if (id === 'buy-relic') {
    const slot = run.shop.relic;
    if (slot && !slot.sold && run.gold >= slot.price) {
      run.gold -= slot.price; slot.sold = true; run.relics.push(slot.relic);
      run.message = `${slot.relic.name}: ${slot.relic.text}`; sfx.resonance();
    }
  } else if (id === 'buy-heal') {
    if (run.gold >= run.shop.healPrice && run.hp < run.maxHp) {
      run.gold -= run.shop.healPrice; run.hp = Math.min(run.maxHp, run.hp + 18);
      run.message = 'Warm broth, warmer courage. +18 HP.'; sfx.coin();
    }
  } else if (id === 'buy-remove') {
    if (run.gold >= run.shop.removePrice && run.deck.length > 8) {
      run.gold -= run.shop.removePrice;
      const idx = run.deck.findIndex(c => c.rarity === 'common');
      const [gone] = run.deck.splice(idx >= 0 ? idx : 0, 1);
      run.message = `${gone.name} burns away. Your deck is leaner.`; sfx.hit();
    }
  } else if (id === 'leave-shop') {
    run.screen = run.mode === 'endless' ? 'battle' : 'map';
    if (run.screen === 'battle') beginDuel();
  }
}
function zoneAt(x, y) {
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i];
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
  }
  return null;
}
function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return { x: (ev.clientX - rect.left) / rect.width * W, y: (ev.clientY - rect.top) / rect.height * H };
}
canvas.addEventListener('mousemove', ev => {
  const p = toGame(ev); ui.mx = p.x; ui.my = p.y;
  const z = zoneAt(p.x, p.y);
  ui.hover = z ? (z.id === 'buy-card' ? 'buy-card' + z.data : z.id) : null;
  ui.hoverCard = z && ['card', 'draft', 'hero'].includes(z.id) ? z.data : -1;
  canvas.style.cursor = z ? 'pointer' : 'default';
});
canvas.addEventListener('click', ev => {
  const p = toGame(ev), z = zoneAt(p.x, p.y);
  if (z) dispatch(z.id, z.data);
});
addEventListener('keydown', ev => {
  unlockAudio();
  const key = ev.key.toLowerCase();
  if (key === 'm') { ui.muted = toggleMute(); return; }
  if (key === 'h' && run.screen === 'title') { ui.help = !ui.help; return; }
  if (run.screen === 'battle' && run.battle) {
    if (key >= '1' && key <= '8') dispatch('card', Number(key) - 1);
    else if (key === 'e' || key === ' ') { ev.preventDefault(); dispatch('endturn'); }
  } else if (run.screen === 'draft' && key >= '1' && key <= '4') dispatch('draft', Number(key) - 1);
  else if (key === 'enter') {
    if (run.screen === 'title') dispatch('start');
    else if (run.screen === 'map') dispatch('duel');
    else if (run.screen === 'loss' || run.screen === 'win') dispatch('again');
  }
});
// ---- deterministic screenshot scenes (?shot=title|table|win|loss) ----
function stageShot(name) {
  run = newCampaign(seed);
  run.relics = ['ember-heart', 'tide-pearl', 'starforge', 'aegis-core', 'war-drum'].map(id => RELIC_BY_ID[id]);
  run.gold = 214; run.wins = 6; run.cardsPlayed = 87; run.biggestHit = 31;
  run.deck = run.deck.concat(['wildfire', 'tsunami', 'briar-cage', 'nova-bloom', 'gilded-blade']
    .map(id => CARD_BY_ID[id]));
  if (name === 'title') { run.screen = 'title'; return; }
  run.stage = 7; run.hp = 47;
  const b = startBattle(run);
  if (name === 'table') {
    b.foeHp = 118; b.foeBlock = 12; b.burn = 6; b.chill = 2; b.vul = 2; b.foeStr = 2;
    b.block = 14; b.ward = 6; b.thorns = 5; b.momentum = 2; b.energy = 2; b.turn = 6; b.combo = 2;
    b.intent = { k: 'atk', v: 18, label: 'Corona Blade' }; b.enemyHand = 5;
    b.hand = ['magma-fist', 'tsunami', 'briar-cage', 'comet-tail', 'phoenix-rite', 'kindle']
      .map(id => CARD_BY_ID[id]);
    b.hand[0] = upgraded(b.hand[0]);
    b.log = ['Wildfire: Burn climbs to 6.', 'Astral Resonance! +2 Momentum.',
      'The Gilded Eclipse: Umbral Aegis (+22 Block).', 'You play Comet Tail — 3 hits.',
      'Tide Resonance: draw 2, +1 Energy.'];
    run.screen = 'battle';
  } else if (name === 'win') { run.wins = 8; run.hp = 38; run.screen = 'win'; }
  else if (name === 'loss') { run.hp = 0; run.wins = 5; run.screen = 'loss'; }
  else if (name === 'draft') {
    run.lastGold = 150; run.lastRelic = RELIC_BY_ID['phoenix-feather'];
    run.draft = ['solar-collapse', 'deep-leviathan', 'worldtree'].map(id => CARD_BY_ID[id]);
    run.screen = 'draft';
  } else if (name === 'map') { run.stage = 4; run.screen = 'map'; }
}
if (params.get('shot')) stageShot(params.get('shot'));
function frame(t) {
  resetZones();
  if (run.screen === 'title') drawTitle(ctx, run, ui, t);
  else if (run.screen === 'map') drawMap(ctx, run, ui, t);
  else if (run.screen === 'battle') {
    drawBattle(ctx, run, ui, t);
    if (run.battle.over && !battleHandled && !params.get('shot')) {
      if (!transitionAt) transitionAt = t + 1100;
      if (t >= transitionAt) { battleHandled = true; transitionAt = 0; afterBattle(); }
    }
  }
  else if (run.screen === 'draft') drawDraft(ctx, run, ui, t);
  else if (run.screen === 'shop') drawShop(ctx, run, ui, t);
  else if (run.screen === 'win') drawWin(ctx, run, ui, t);
  else if (run.screen === 'loss') drawLoss(ctx, run, ui, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
