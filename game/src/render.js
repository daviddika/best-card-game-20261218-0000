// Rendering: the duel table, cards, HUD, intent telegraph, relic rail, combat log and floating
// combat text. Everything is drawn on one 1280x720 canvas; click zones are registered as they
// are drawn so input.js can hit-test exactly what the player sees.
import { SUITS, RARITY } from './cards.js';
import { REALMS } from './opponents.js';
import { rr, suitGlyph, cardArt, portrait, tableBackdrop } from './art.js';
import { intentText, campaignScore } from './engine.js';
export const W = 1280, H = 720;
export const zones = [];
export function zone(id, x, y, w, h, data) { zones.push({ id, x, y, w, h, data }); }
export function resetZones() { zones.length = 0; }
export const FONT = { title: 'Georgia, "Times New Roman", serif', body: '"Segoe UI", Arial, sans-serif' };
export function text(ctx, str, x, y, size, color, align = 'center', font = FONT.body, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align;
  ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
}
export function wrapText(ctx, str, x, y, maxW, lineH, size, color) {
  ctx.font = `600 ${size}px ${FONT.body}`; ctx.fillStyle = color; ctx.textAlign = 'center';
  const words = str.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line.trim(), x, yy); yy += lineH; line = ''; }
    line += word + ' ';
  }
  if (line.trim()) ctx.fillText(line.trim(), x, yy);
  return yy;
}
export function panel(ctx, x, y, w, h, fill = 'rgba(10,12,28,0.82)', edge = 'rgba(201,162,77,0.65)') {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 1.6; rr(ctx, x, y, w, h, 14); ctx.stroke();
}
export function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr(ctx, x, y, w, h, h / 2); ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, color); g.addColorStop(1, color);
  ctx.fillStyle = g;
  if (frac > 0.01) { rr(ctx, x + 2, y + 2, Math.max(h - 4, (w - 4) * Math.min(1, frac)), h - 4, (h - 4) / 2); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; rr(ctx, x, y, w, h, h / 2); ctx.stroke();
  if (label) text(ctx, label, x + w / 2, y + h / 2 + 1, h * 0.72, '#ffffff');
}
export function button(ctx, id, x, y, w, h, label, opts = {}) {
  const hot = opts.hot;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (opts.primary) { g.addColorStop(0, hot ? '#ffd166' : '#e8b64d'); g.addColorStop(1, hot ? '#e89b3c' : '#b97e22'); }
  else { g.addColorStop(0, hot ? '#3a4470' : '#232a4a'); g.addColorStop(1, hot ? '#2a3258' : '#161c36'); }
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = opts.primary ? '#ffe9a8' : 'rgba(201,162,77,0.8)'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 12); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.primary ? '#2a1a05' : '#f2e9d0');
  if (opts.sub) text(ctx, opts.sub, x + w / 2, y + h - 13, 12, opts.primary ? '#5c3d0a' : '#aab4d8', 'center', FONT.body, '600');
  zone(id, x, y, w, h, opts.data);
}
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const s = SUITS[card.suit];
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.rot || 0); ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = opts.glow ? s.color : 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.glow ? 26 : 14; ctx.shadowOffsetY = 6;
  const body = ctx.createLinearGradient(0, 0, 0, h);
  body.addColorStop(0, '#fdf6e3'); body.addColorStop(0.55, '#f3e5c3'); body.addColorStop(1, '#e2cfa3');
  ctx.fillStyle = body; rr(ctx, 0, 0, w, h, 13); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = s.deep; ctx.lineWidth = 3; rr(ctx, 0, 0, w, h, 13); ctx.stroke();
  ctx.strokeStyle = RARITY[card.rarity]; ctx.lineWidth = 1.6; rr(ctx, 4, 4, w - 8, h - 8, 10); ctx.stroke();
  // header band
  ctx.save(); rr(ctx, 0, 0, w, h, 13); ctx.clip();
  const band = ctx.createLinearGradient(0, 0, w, 0);
  band.addColorStop(0, s.deep); band.addColorStop(0.6, s.color); band.addColorStop(1, s.deep);
  ctx.fillStyle = band; ctx.fillRect(0, 0, w, h * 0.155);
  ctx.restore();
  const nameSize = card.name.length > 14 ? w * 0.088 : card.name.length > 11 ? w * 0.1 : w * 0.115;
  text(ctx, card.name, w / 2 + w * 0.09, h * 0.082, nameSize, '#ffffff');
  // cost orb
  const orb = ctx.createRadialGradient(w * 0.11, h * 0.06, 2, w * 0.13, h * 0.085, w * 0.13);
  orb.addColorStop(0, '#bfe9ff'); orb.addColorStop(0.6, '#2e7fd9'); orb.addColorStop(1, '#144a8a');
  ctx.fillStyle = orb; ctx.beginPath(); ctx.arc(w * 0.13, h * 0.085, w * 0.115, 0, 7); ctx.fill();
  ctx.strokeStyle = '#dff3ff'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, String(card.cost), w * 0.13, h * 0.09, w * 0.14, '#ffffff');
  // art window
  ctx.save(); rr(ctx, w * 0.07, h * 0.175, w * 0.86, h * 0.40, 8); ctx.clip();
  cardArt(ctx, card, w * 0.07, h * 0.175, w * 0.86, h * 0.40);
  ctx.restore();
  ctx.strokeStyle = s.deep; ctx.lineWidth = 2; rr(ctx, w * 0.07, h * 0.175, w * 0.86, h * 0.40, 8); ctx.stroke();
  // type line with suit glyph
  suitGlyph(ctx, card.suit, w * 0.16, h * 0.625, h * 0.032, s.color);
  text(ctx, `${s.name} · ${card.type}`, w * 0.56, h * 0.628, w * 0.095, s.deep);
  // rules text
  wrapText(ctx, card.text, w / 2, h * 0.70, w * 0.84, h * 0.085, w * 0.096, '#33302a');
  // rarity gem + power pips
  ctx.fillStyle = RARITY[card.rarity];
  ctx.beginPath(); ctx.moveTo(w / 2, h * 0.905); ctx.lineTo(w / 2 + 8, h * 0.94);
  ctx.lineTo(w / 2, h * 0.975); ctx.lineTo(w / 2 - 8, h * 0.94); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.stroke();
  if (card.fx.d) {
    ctx.fillStyle = '#b3311f'; ctx.beginPath(); ctx.arc(w * 0.14, h * 0.94, w * 0.105, 0, 7); ctx.fill();
    text(ctx, String(card.fx.d * (card.fx.hits || 1)), w * 0.14, h * 0.945, w * 0.11, '#fff');
  }
  if (card.fx.b) {
    ctx.fillStyle = '#1f5fa8'; ctx.beginPath(); ctx.arc(w * 0.86, h * 0.94, w * 0.105, 0, 7); ctx.fill();
    text(ctx, String(card.fx.b), w * 0.86, h * 0.945, w * 0.11, '#fff');
  }
  if (opts.dim) { ctx.fillStyle = 'rgba(20,16,40,0.45)'; rr(ctx, 0, 0, w, h, 13); ctx.fill(); }
  if (opts.key) {
    ctx.fillStyle = 'rgba(10,12,28,0.85)'; rr(ctx, w - 30, h * 0.17, 24, 24, 6); ctx.fill();
    text(ctx, opts.key, w - 18, h * 0.17 + 13, 15, '#ffe9a8');
  }
  ctx.restore();
}
export function drawCardBack(ctx, x, y, w, h, rot = 0) {
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#3a2a6b'); g.addColorStop(0.5, '#1d1440'); g.addColorStop(1, '#3a2a6b');
  ctx.fillStyle = g; rr(ctx, 0, 0, w, h, 11); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2.4; rr(ctx, 3, 3, w - 6, h - 6, 9); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,77,0.45)'; ctx.lineWidth = 1.2; rr(ctx, 9, 9, w - 18, h - 18, 7); ctx.stroke();
  suitGlyph(ctx, 'ember', w * 0.28, h * 0.3, h * 0.09, '#ff8a4d');
  suitGlyph(ctx, 'tide', w * 0.72, h * 0.3, h * 0.09, '#4fd2e8');
  suitGlyph(ctx, 'verdant', w * 0.28, h * 0.72, h * 0.09, '#6fe07f');
  suitGlyph(ctx, 'astral', w * 0.72, h * 0.72, h * 0.09, '#c49aff');
  ctx.fillStyle = '#e8c15a'; ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.1, 0, 7); ctx.fill();
  ctx.fillStyle = '#1d1440'; ctx.beginPath(); ctx.arc(w / 2 + h * 0.045, h / 2 - h * 0.03, h * 0.085, 0, 7); ctx.fill();
  ctx.restore();
}
function chip(ctx, x, y, label, color) {
  ctx.font = `bold 13px ${FONT.body}`;
  const w = ctx.measureText(label).width + 20;
  ctx.fillStyle = 'rgba(8,10,24,0.85)'; rr(ctx, x, y, w, 24, 12); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 1.4; rr(ctx, x, y, w, 24, 12); ctx.stroke();
  text(ctx, label, x + w / 2, y + 13, 13, color);
  return w + 7;
}
export function drawBattle(ctx, run, ui, t) {
  const b = run.battle, foe = b.foe, realm = REALMS[foe.realm];
  tableBackdrop(ctx, W, H, realm, t);
  if (b.shake > 0.2) { ctx.save(); ctx.translate((Math.random() - 0.5) * b.shake, (Math.random() - 0.5) * b.shake); }
  // top bar
  panel(ctx, 14, 10, 1252, 42);
  text(ctx, `${realm.name} — Duel ${run.mode === 'endless' ? '∞ ' + run.endless : (run.stage + 1) + ' of 8'}${foe.boss ? ' · BOSS' : ''}`,
    30, 32, 17, realm.tint, 'left', FONT.title);
  text(ctx, `Turn ${b.turn}`, 640, 32, 17, '#f2e9d0');
  text(ctx, `◆ ${run.gold} gold    Score ${campaignScore(run)}    Deck ${run.deck.length}`, 1250, 32, 16, '#ffe9a8', 'right');
  // enemy intent (left) — the readable, counterable threat
  panel(ctx, 18, 64, 272, 128, 'rgba(40,10,18,0.88)', 'rgba(255,107,107,0.7)');
  text(ctx, '⚠ INTENT', 34, 86, 14, '#ff9a9a', 'left');
  text(ctx, b.intent.label, 34, 112, 21, '#ffffff', 'left', FONT.title);
  text(ctx, intentText(b), 34, 140, 17, '#ffd166', 'left');
  ctx.font = `600 12.5px ${FONT.body}`; ctx.fillStyle = '#c9b8d8'; ctx.textAlign = 'left';
  { const words = foe.passive.split(' '); let l1 = '', l2 = '';
    for (const w of words) { if (ctx.measureText(l1 + w).width < 238) l1 += w + ' '; else l2 += w + ' '; }
    ctx.fillText(l1.trim(), 34, 162); if (l2) ctx.fillText(l2.trim(), 34, 179); }
  // opponent hand (top right, face down)
  text(ctx, `${foe.name.split(',')[0]}'s hand`, 1085, 70, 14, '#cdd6f4');
  for (let i = 0; i < b.enemyHand; i++) {
    const spread = (i - (b.enemyHand - 1) / 2);
    drawCardBack(ctx, 1085 - 42 + spread * 52, 82 + Math.abs(spread) * 7, 84, 118, spread * 0.09);
  }
  // foe portrait + health
  portrait(ctx, foe, 640, 158, 62, t);
  text(ctx, foe.name, 640, 248, 24, '#ffffff', 'center', FONT.title);
  bar(ctx, 490, 262, 300, 24, b.foeHp / b.foeMax, '#e8452c', `${b.foeHp} / ${b.foeMax} HP`);
  if (b.foeBlock > 0) { ctx.fillStyle = '#1f5fa8'; ctx.beginPath(); ctx.arc(812, 274, 17, 0, 7); ctx.fill();
    text(ctx, String(b.foeBlock), 812, 275, 16, '#fff'); }
  let cx = 640 - 150;
  const chips = [];
  if (b.burn) chips.push([`Burn ${b.burn}`, '#ff8a4d']);
  if (b.chill) chips.push([`Chill ${b.chill}`, '#4fd2e8']);
  if (b.vul) chips.push([`Vulnerable ${b.vul}`, '#c49aff']);
  if (b.foeWeak) chips.push([`Weak ${b.foeWeak}`, '#aab4d8']);
  if (b.foeStr) chips.push([`Strength +${b.foeStr}`, '#ffd166']);
  let total = 0; ctx.font = `bold 13px ${FONT.body}`;
  for (const [label] of chips) total += ctx.measureText(label).width + 27;
  cx = 640 - total / 2;
  for (const [label, color] of chips) cx += chip(ctx, cx, 294, label, color);
  // relic rail (left)
  panel(ctx, 18, 206, 196, 252);
  text(ctx, 'RELICS', 34, 226, 14, '#ffe9a8', 'left');
  if (!run.relics.length) wrapText(ctx, 'Win duels and visit shops to claim relics.', 116, 258, 170, 18, 13, '#8b96bd');
  run.relics.slice(0, 8).forEach((r, i) => {
    const y = 248 + i * 26;
    suitGlyph(ctx, r.icon === 'flame' ? 'ember' : r.icon === 'wave' || r.icon === 'frost' || r.icon === 'moon' ? 'tide'
      : r.icon === 'leaf' ? 'verdant' : r.icon === 'gem' ? 'relic' : 'astral', 40, y, 9, '#e8c15a');
    text(ctx, r.name, 56, y + 1, 13.5, '#f2e9d0', 'left', FONT.body, '600');
  });
  // combat log (right)
  panel(ctx, 1066, 206, 196, 252);
  text(ctx, 'DUEL LOG', 1082, 226, 14, '#ffe9a8', 'left');
  b.log.slice(0, 6).forEach((line, i) => {
    ctx.font = `600 12px ${FONT.body}`; ctx.fillStyle = i ? '#9aa6cc' : '#ffffff'; ctx.textAlign = 'left';
    const words = line.split(' '); let l1 = '', l2 = '';
    for (const w of words) { if (ctx.measureText(l1 + w).width < 168) l1 += w + ' '; else l2 += w + ' '; }
    ctx.fillText(l1.trim(), 1082, 252 + i * 34);
    if (l2) ctx.fillText(l2.trim().slice(0, 34), 1082, 252 + i * 34 + 15);
  });
  // player panel (bottom left)
  panel(ctx, 18, 472, 232, 232);
  text(ctx, 'YOU · Relic Duelist', 34, 494, 15, '#ffffff', 'left', FONT.title);
  bar(ctx, 34, 508, 200, 26, run.hp / run.maxHp, '#3ecf5e', `${run.hp} / ${run.maxHp} HP`);
  let px = 34, py = 546;
  const pchips = [[`Block ${b.block}`, '#4fd2e8']];
  if (b.ward) pchips.push([`Ward ${b.ward}`, '#57c8ff']);
  if (b.thorns) pchips.push([`Thorns ${b.thorns}`, '#6fe07f']);
  if (b.momentum) pchips.push([`Momentum +${b.momentum}`, '#ffd166']);
  for (const [label, color] of pchips) { const w = chip(ctx, px, py, label, color); px += w; if (px > 170) { px = 34; py += 30; } }
  text(ctx, 'ENERGY', 34, 622, 13, '#9fe6ff', 'left');
  for (let i = 0; i < Math.max(b.maxEnergy, b.energy); i++) {
    const x = 112 + i * 34, on = i < b.energy;
    const g = ctx.createRadialGradient(x - 4, 614, 2, x, 622, 15);
    g.addColorStop(0, on ? '#dff3ff' : '#39415f'); g.addColorStop(1, on ? '#2e7fd9' : '#1a2038');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 622, 14, 0, 7); ctx.fill();
    ctx.strokeStyle = on ? '#bfe9ff' : '#4a5578'; ctx.lineWidth = 2; ctx.stroke();
  }
  text(ctx, `Draw ${b.drawPile.length} · Discard ${b.discard.length}`, 34, 656, 13, '#8b96bd', 'left', FONT.body, '600');
  text(ctx, `Keys 1-8 play · E end turn · M ${ui.muted ? 'unmute' : 'mute'}`, 34, 680, 12.5, '#67739c', 'left', FONT.body, '600');
  // combo / resonance meter above the hand
  if (b.combo > 0) text(ctx, `COMBO ×${b.combo}${Object.keys(b.resonated).length ? ' · RESONANCE!' : ''}`, 640, 452, 19, '#ffe9a8', 'center', FONT.title);
  else text(ctx, 'Play 3 cards of one suit for Resonance', 640, 452, 14, 'rgba(242,233,208,0.75)', 'center', FONT.body, '600');
  // player hand
  const n = b.hand.length, cw = 148, ch = 214, spacing = Math.min(137, 850 / Math.max(1, n));
  const startX = 640 - (spacing * (n - 1) + cw) / 2;
  b.hand.forEach((card, i) => {
    const hover = ui.hoverCard === i;
    const x = startX + i * spacing, y = 490 - (hover ? 34 : 0) + Math.abs(i - (n - 1) / 2) * 5;
    const playable = card.cost <= b.energy && b.phase === 'player';
    drawCard(ctx, card, x, y, cw, ch, { rot: (i - (n - 1) / 2) * 0.022, glow: hover && playable, dim: !playable, key: String(i + 1) });
    zone('card', x, y, cw, ch, i);
  });
  // end turn + piles (bottom right)
  button(ctx, 'endturn', 1066, 472, 196, 58, 'END TURN ▸', { primary: true, hot: ui.hover === 'endturn', size: 20, sub: 'or press E' });
  drawCardBack(ctx, 1078, 552, 76, 106, -0.06);
  text(ctx, `Draw ${b.drawPile.length}`, 1116, 676, 13, '#cdd6f4');
  panel(ctx, 1172, 552, 76, 106, 'rgba(10,12,28,0.6)');
  text(ctx, '✕', 1210, 596, 30, '#67739c');
  text(ctx, `Used ${b.discard.length + b.exhausted.length}`, 1210, 676, 13, '#cdd6f4');
  // played-card flourish
  if (b.playedCard && t - b.playedAt < 650) {
    const k = (t - b.playedAt) / 650, scale = 0.7 + Math.sin(Math.min(1, k) * Math.PI) * 0.25;
    ctx.globalAlpha = 1 - k * k;
    drawCard(ctx, b.playedCard, 640 - 76 * scale, 330 - 107 * scale - k * 40, 152 * scale, 214 * scale, { glow: true });
    ctx.globalAlpha = 1;
  }
  // floaters
  b.floaters = b.floaters.filter(f => f.t < 1.4);
  for (const f of b.floaters) {
    f.t += 1 / 60;
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.4);
    text(ctx, f.text, f.x, f.y - f.t * 46, 26, f.color, 'center', FONT.title);
  }
  ctx.globalAlpha = 1;
  if (b.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${b.flash * 0.5})`; ctx.fillRect(0, 0, W, H); b.flash -= 0.02; }
  if (b.shake > 0.2) { b.shake *= 0.82; ctx.restore(); }
}
