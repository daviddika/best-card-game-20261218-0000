// Screens around the duel: title, campaign map, victory draft, relic shop, campaign win and
// defeat. Each is a full canvas scene sharing the table backdrop and card renderer.
import { CARD_BY_ID, SUITS } from './cards.js';
import { REALMS, OPPONENTS } from './opponents.js';
import { tableBackdrop, portrait, suitGlyph, rr } from './art.js';
import { W, H, FONT, text, wrapText, panel, bar, button, drawCard, zone } from './render.js';
import { campaignScore } from './engine.js';

export function drawTitle(ctx, run, ui, t) {
  tableBackdrop(ctx, W, H, REALMS[3], t);
  // hero fan of mythic cards behind the title
  const heroes = ['solar-collapse', 'deep-leviathan', 'worldtree', 'eclipse', 'relic-overdrive']
    .map(id => CARD_BY_ID[id]);
  heroes.forEach((card, i) => {
    const spread = i - 2;
    drawCard(ctx, card, 640 - 82 + spread * 124, 272 + Math.abs(spread) * 22, 164, 231,
      { rot: spread * 0.1, glow: ui.hoverCard === i });
    zone('hero', 640 - 82 + spread * 124, 272 + Math.abs(spread) * 22, 164, 231, i);
  });
  text(ctx, 'EMBER  &  TIDE', 640, 104, 84, '#ffe9a8', 'center', FONT.title);
  text(ctx, 'R E L I C   D U E L S', 640, 162, 30, '#c49aff', 'center', FONT.title);
  text(ctx, 'A deckbuilding card duel across four realms — draft, resonate, dethrone the Gilded Eclipse.',
    640, 202, 18, '#e8e2f4', 'center', FONT.body, '600');
  for (const [suit, x] of [['ember', 430], ['tide', 570], ['verdant', 710], ['astral', 850]])
    suitGlyph(ctx, suit, x, 238, 15, SUITS[suit].color);
  button(ctx, 'start', 470, 548, 340, 58, '▶  BEGIN CAMPAIGN', { primary: true, hot: ui.hover === 'start', size: 21 });
  button(ctx, 'endless', 470, 616, 164, 48, '∞ Endless', { hot: ui.hover === 'endless', size: 17 });
  button(ctx, 'help', 646, 616, 164, 48, '? How to Play', { hot: ui.hover === 'help', size: 17 });
  panel(ctx, 36, 300, 300, 330);
  text(ctx, 'THE DUEL', 56, 330, 17, '#ffe9a8', 'left', FONT.title);
  const lines = ['• 8 duelists, 4 realms, 4 bosses', '• Every enemy intent is telegraphed',
    '• 36 cards in 4 suits + relic cards', '• 3 of a suit = Resonance eruption',
    '• Draft after every victory', '• Shops: cards, relics, healing',
    '• 16 relics bend the rules', '• Burn · Chill · Thorns · Ward', '• Momentum · Vulnerable · Combo'];
  lines.forEach((l, i) => text(ctx, l, 56, 364 + i * 29, 15.5, '#dfe6ff', 'left', FONT.body, '600'));
  panel(ctx, 944, 300, 300, 330);
  text(ctx, 'THE REALMS', 964, 330, 17, '#ffe9a8', 'left', FONT.title);
  REALMS.forEach((realm, i) => {
    const y = 372 + i * 64;
    suitGlyph(ctx, ['ember', 'tide', 'verdant', 'astral'][i], 982, y, 13, realm.tint);
    text(ctx, realm.name, 1006, y - 8, 17, '#ffffff', 'left', FONT.title);
    text(ctx, realm.motto, 1006, y + 15, 13, '#9aa6cc', 'left', FONT.body, '600');
  });
  if (ui.help) {
    panel(ctx, 290, 120, 700, 470, 'rgba(8,10,26,0.96)');
    text(ctx, 'HOW TO PLAY', 640, 162, 32, '#ffe9a8', 'center', FONT.title);
    const help = [
      'Click a card (or press 1-8) to play it. Cards cost Energy; you refill to 3 each turn.',
      'The red INTENT panel shows exactly what your foe will do — block big hits, race rituals.',
      'Suits: Ember burns over time, Tide draws and chills, Verdant grows thorns and ward,',
      'Astral grants energy and makes foes Vulnerable. Three of one suit in a turn erupts',
      'into Resonance. Momentum adds damage to every hit; Ward keeps Block between turns.',
      'Win a duel to draft a new card. Bosses drop relics. Shops sell cards, relics and healing.',
      'Your HP carries between duels — spend gold wisely. Beat all 8 duelists to win,',
      'then keep going in Endless mode against ever-stronger echoes. E ends your turn.',
    ];
    help.forEach((l, i) => text(ctx, l, 640, 216 + i * 36, 17, '#e8e2f4', 'center', FONT.body, '600'));
    button(ctx, 'help-close', 540, 516, 200, 48, 'Close', { primary: true, hot: ui.hover === 'help-close' });
  }
}
export function drawMap(ctx, run, ui, t) {
  tableBackdrop(ctx, W, H, REALMS[Math.min(3, Math.floor(run.stage / 2))], t);
  text(ctx, run.mode === 'endless' ? 'ENDLESS ECHOES' : 'THE ROAD TO THE ECLIPSE', 640, 66, 40, '#ffe9a8', 'center', FONT.title);
  text(ctx, `HP ${run.hp}/${run.maxHp}   ·   ◆ ${run.gold} gold   ·   Deck ${run.deck.length} cards   ·   Relics ${run.relics.length}   ·   Score ${campaignScore(run)}`,
    640, 108, 17, '#e8e2f4', 'center', FONT.body, '600');
  // winding path of duels
  ctx.strokeStyle = 'rgba(255,233,168,0.55)'; ctx.lineWidth = 4; ctx.setLineDash([10, 9]);
  ctx.beginPath();
  OPPONENTS.forEach((foe, i) => {
    const x = 130 + i * 146, y = 330 + Math.sin(i * 1.15) * 105;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.stroke(); ctx.setLineDash([]);
  OPPONENTS.forEach((foe, i) => {
    const x = 130 + i * 146, y = 330 + Math.sin(i * 1.15) * 105;
    const done = run.mode === 'campaign' && i < run.stage, next = i === run.stage;
    ctx.fillStyle = done ? '#2e7d46' : next ? '#e8b64d' : 'rgba(16,20,44,0.9)';
    ctx.beginPath(); ctx.arc(x, y, next ? 52 : 42, 0, 7); ctx.fill();
    ctx.strokeStyle = foe.boss ? '#ff6b6b' : '#c9a24d'; ctx.lineWidth = next ? 4 : 2.4; ctx.stroke();
    portrait(ctx, foe, x, y + 6, next ? 34 : 27, t + i * 400);
    text(ctx, done ? '✓' : foe.boss ? '♛' : String(i + 1), x, y - (next ? 66 : 56), 20,
      done ? '#8dff9a' : foe.boss ? '#ff9a9a' : '#ffe9a8');
    wrapText(ctx, foe.name, x, y + (next ? 74 : 62), 140, 17, 14.5, next ? '#ffffff' : '#aab4d8');
    text(ctx, REALMS[foe.realm].name, x, y + (next ? 112 : 100), 12, REALMS[foe.realm].tint, 'center', FONT.body, '600');
  });
  const foe = OPPONENTS[Math.min(run.stage, 7)];
  panel(ctx, 340, 548, 600, 84);
  text(ctx, `Next: ${foe.name} — ${foe.hp} HP${foe.boss ? ' · BOSS' : ''}`, 640, 574, 19, '#ffffff', 'center', FONT.title);
  text(ctx, foe.passive, 640, 602, 15, '#ffd166', 'center', FONT.body, '600');
  button(ctx, 'duel', 500, 644, 280, 54, '⚔  START DUEL', { primary: true, hot: ui.hover === 'duel', size: 20 });
}
export function drawDraft(ctx, run, ui, t) {
  const foe = run.battle.foe;
  tableBackdrop(ctx, W, H, REALMS[foe.realm], t);
  // golden rays
  ctx.save(); ctx.translate(640, 240);
  for (let i = 0; i < 24; i++) {
    ctx.rotate(Math.PI / 12);
    ctx.fillStyle = i % 2 ? 'rgba(255,209,102,0.10)' : 'rgba(255,209,102,0.03)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(760, -34); ctx.lineTo(760, 34); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  text(ctx, '✦ VICTORY ✦', 640, 84, 62, '#ffd166', 'center', FONT.title);
  text(ctx, `${foe.name} yields.  +${run.lastGold} gold${run.lastRelic ? '  ·  Relic claimed: ' + run.lastRelic.name : ''}`,
    640, 136, 20, '#ffffff', 'center', FONT.body, '600');
  text(ctx, `Your HP ${run.hp}/${run.maxHp} · Deck ${run.deck.length} · Score ${campaignScore(run)} — choose a card for your deck:`,
    640, 168, 16, '#cdd6f4', 'center', FONT.body, '600');
  const cards = run.draft, cw = 196, ch = 276, spacing = 226;
  const startX = 640 - (spacing * (cards.length - 1) + cw) / 2;
  cards.forEach((card, i) => {
    const hover = ui.hoverCard === i;
    drawCard(ctx, card, startX + i * spacing, 206 - (hover ? 16 : 0), cw, ch,
      { glow: hover, key: String(i + 1) });
    zone('draft', startX + i * spacing, 190, cw, ch + 20, i);
  });
  button(ctx, 'skip-draft', 520, 528, 240, 52, 'Skip · heal 8 HP', { hot: ui.hover === 'skip-draft', size: 17 });
  text(ctx, 'Drafted cards join your deck for every duel ahead. Rarity: ◆ common · ◆ uncommon · ◆ rare · ◆ mythic',
    640, 616, 14, '#9aa6cc', 'center', FONT.body, '600');
}
export function drawShop(ctx, run, ui, t) {
  tableBackdrop(ctx, W, H, REALMS[Math.min(3, Math.floor(run.stage / 2))], t);
  text(ctx, 'THE WANDERING RELIC-SMITH', 640, 62, 38, '#ffe9a8', 'center', FONT.title);
  text(ctx, `◆ ${run.gold} gold   ·   HP ${run.hp}/${run.maxHp}   ·   Deck ${run.deck.length} cards`,
    640, 104, 18, '#ffd166', 'center', FONT.body, '600');
  run.shop.cards.forEach((slot, i) => {
    const x = 92 + i * 218;
    drawCard(ctx, slot.card, x, 140, 184, 259, { glow: ui.hoverCard === i && !slot.sold, dim: slot.sold || run.gold < slot.price });
    if (slot.sold) text(ctx, 'SOLD', x + 92, 270, 30, '#ffd166', 'center', FONT.title);
    button(ctx, 'buy-card', x + 22, 412, 140, 42, slot.sold ? '—' : `Buy ◆ ${slot.price}`,
      { primary: !slot.sold && run.gold >= slot.price, hot: ui.hover === 'buy-card' + i, size: 16, data: i });
  });
  panel(ctx, 964, 140, 240, 314);
  text(ctx, 'RELIC', 1084, 168, 16, '#ffe9a8', 'center', FONT.title);
  if (run.shop.relic) {
    const r = run.shop.relic;
    suitGlyph(ctx, 'relic', 1084, 216, 26, '#e8c15a');
    text(ctx, r.relic.name, 1084, 262, 19, '#ffffff', 'center', FONT.title);
    wrapText(ctx, r.relic.text, 1084, 292, 210, 20, 15, '#cdd6f4');
    button(ctx, 'buy-relic', 1004, 386, 160, 44, r.sold ? 'CLAIMED' : `Buy ◆ ${r.price}`,
      { primary: !r.sold && run.gold >= r.price, hot: ui.hover === 'buy-relic', size: 16 });
  }
  button(ctx, 'buy-heal', 92, 492, 280, 54, `Rest & heal 18 HP · ◆ ${run.shop.healPrice}`,
    { hot: ui.hover === 'buy-heal', size: 17 });
  button(ctx, 'buy-remove', 392, 492, 300, 54, `Burn a weak card · ◆ ${run.shop.removePrice}`,
    { hot: ui.hover === 'buy-remove', size: 17 });
  button(ctx, 'leave-shop', 712, 492, 280, 54, 'Leave shop ▸', { primary: true, hot: ui.hover === 'leave-shop', size: 18 });
  text(ctx, run.message || '“Fine cards, duelist. The Eclipse will not wait.”', 640, 592, 16, '#9aa6cc', 'center', FONT.body, '600');
  if (run.relics.length) text(ctx, 'Your relics: ' + run.relics.map(r => r.name).join(' · '), 640, 640, 14, '#c9b8d8', 'center', FONT.body, '600');
}
function statsPanel(ctx, run, y) {
  panel(ctx, 390, y, 500, 196);
  const rows = [
    ['Duels won', String(run.wins)], ['Cards played', String(run.cardsPlayed)],
    ['Biggest hit', run.biggestHit + ' damage'], ['Deck size', run.deck.length + ' cards'],
    ['Relics claimed', String(run.relics.length)], ['FINAL SCORE', String(campaignScore(run))],
  ];
  rows.forEach(([k, v], i) => {
    const last = i === rows.length - 1;
    text(ctx, k, 430, y + 32 + i * 29, last ? 19 : 16, last ? '#ffd166' : '#aab4d8', 'left', FONT.body, '600');
    text(ctx, v, 850, y + 32 + i * 29, last ? 21 : 16, last ? '#ffd166' : '#ffffff', 'right', FONT.title);
  });
}
export function drawWin(ctx, run, ui, t) {
  tableBackdrop(ctx, W, H, REALMS[3], t);
  ctx.save(); ctx.translate(640, 220);
  for (let i = 0; i < 24; i++) {
    ctx.rotate(Math.PI / 12 + t / 30000);
    ctx.fillStyle = i % 2 ? 'rgba(255,209,102,0.13)' : 'rgba(255,209,102,0.04)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(820, -40); ctx.lineTo(820, 40); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // falling star confetti
  for (let i = 0; i < 70; i++) {
    const x = (i * 191) % W, y = (i * 83 + t / 6 * (1 + i % 3)) % H;
    suitGlyph(ctx, ['ember', 'tide', 'verdant', 'astral'][i % 4], x, y, 7, ['#ff8a4d', '#4fd2e8', '#6fe07f', '#c49aff'][i % 4]);
  }
  text(ctx, '♛  CHAMPION OF THE FOUR REALMS  ♛', 640, 92, 46, '#ffd166', 'center', FONT.title);
  text(ctx, 'The Gilded Eclipse bows. Dawn returns to Emberfall, Tideglass, the Hollow and the Spire.',
    640, 140, 18, '#ffffff', 'center', FONT.body, '600');
  const heroes = ['solar-collapse', 'worldtree', 'eclipse'].map(id => CARD_BY_ID[id]);
  heroes.forEach((card, i) => drawCard(ctx, card, 640 - 70 + (i - 1) * 166, 168 + Math.abs(i - 1) * 16,
    140, 197, { rot: (i - 1) * 0.09, glow: true }));
  statsPanel(ctx, run, 398);
  button(ctx, 'endless-continue', 400, 622, 230, 54, '∞ Endless echoes', { primary: true, hot: ui.hover === 'endless-continue', size: 17 });
  button(ctx, 'again', 650, 622, 230, 54, 'New campaign', { hot: ui.hover === 'again', size: 17 });
}
export function drawLoss(ctx, run, ui, t) {
  const foe = run.battle ? run.battle.foe : OPPONENTS[0];
  tableBackdrop(ctx, W, H, REALMS[foe.realm], t);
  ctx.fillStyle = 'rgba(30,4,10,0.45)'; ctx.fillRect(0, 0, W, H);
  portrait(ctx, foe, 640, 182, 70, t);
  text(ctx, 'DEFEAT', 640, 322, 66, '#ff6b6b', 'center', FONT.title);
  text(ctx, `${foe.name} stands over the scattered cards. “${foe.taunt.replace(/[“”]/g, '')}”`,
    640, 372, 19, '#ffffff', 'center', FONT.body, '600');
  text(ctx, 'Tip: read the INTENT panel — block the big hits, race the rituals, and draft for Resonance.',
    640, 404, 16, '#ffd166', 'center', FONT.body, '600');
  statsPanel(ctx, run, 436);
  button(ctx, 'again', 500, 648, 280, 52, '↻  Duel again', { primary: true, hot: ui.hover === 'again', size: 19 });
}
