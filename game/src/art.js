// Procedural art: every card illustration, duelist portrait, suit glyph and table backdrop is
// drawn with canvas paths at runtime — no image files, no network, original shapes only.
import { SUITS } from './cards.js';
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function suitGlyph(ctx, suit, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.strokeStyle = color;
  const g = SUITS[suit].glyph;
  if (g === 'flame') {
    ctx.beginPath(); ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.7, s * 0.7, 0, s);
    ctx.bezierCurveTo(-s * 0.7, s * 0.7, -s * 0.9, -s * 0.2, 0, -s); ctx.fill();
    ctx.globalAlpha = 0.55; ctx.fillStyle = '#fff3c9';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.25);
    ctx.bezierCurveTo(s * 0.45, s * 0.25, s * 0.35, s * 0.75, 0, s * 0.9);
    ctx.bezierCurveTo(-s * 0.35, s * 0.75, -s * 0.45, s * 0.25, 0, -s * 0.25); ctx.fill();
  } else if (g === 'wave') {
    ctx.lineWidth = s * 0.34; ctx.lineCap = 'round';
    for (const dy of [-s * 0.45, s * 0.25]) {
      ctx.beginPath(); ctx.moveTo(-s, dy);
      ctx.bezierCurveTo(-s * 0.4, dy - s * 0.7, s * 0.1, dy + s * 0.55, s * 0.55, dy - s * 0.1);
      ctx.bezierCurveTo(s * 0.8, dy - s * 0.45, s * 0.95, dy - s * 0.3, s, dy); ctx.stroke();
    }
  } else if (g === 'leaf') {
    ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.9);
    ctx.bezierCurveTo(-s * 0.9, -s * 0.5, s * 0.1, -s * 1.0, s * 0.95, -s * 0.95);
    ctx.bezierCurveTo(s * 0.9, s * 0.3, s * 0.1, s * 0.95, -s * 0.8, s * 0.9); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.moveTo(-s * 0.75, s * 0.85); ctx.quadraticCurveTo(0, 0, s * 0.85, -s * 0.85); ctx.stroke();
  } else if (g === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2, rad = i % 2 ? s * 0.38 : s;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else { // gem
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, -s * 0.15); ctx.lineTo(0, s);
    ctx.lineTo(-s * 0.8, -s * 0.15); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, -s * 0.15); ctx.lineTo(-s * 0.8, -s * 0.15);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function seeded(seed) { let a = seed * 2654435761 >>> 0; return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function cardArt(ctx, card, x, y, w, h) {
  const s = SUITS[card.suit], rnd = seeded([...card.id].reduce((n, ch) => n + ch.charCodeAt(0), 7));
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, s.deep); grad.addColorStop(0.65, s.color); grad.addColorStop(1, s.deep);
  ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
  // distant peaks / waves silhouette
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.moveTo(x, y + h);
  for (let i = 0; i <= 6; i++) ctx.lineTo(x + (w / 6) * i, y + h * (0.55 + rnd() * 0.3));
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  // stars / embers / spores
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.7; ctx.fillStyle = rnd() > 0.5 ? '#ffffff' : s.glow;
    ctx.beginPath(); ctx.arc(x + rnd() * w, y + rnd() * h * 0.8, 0.8 + rnd() * 1.8, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const cx = x + w / 2, cy = y + h / 2;
  // halo rings behind the emblem
  for (const [r, a] of [[h * 0.46, 0.35], [h * 0.36, 0.5]]) {
    ctx.strokeStyle = s.glow; ctx.globalAlpha = a; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const art = card.art;
  if (art === 'shield' || art === 'prism' || art === 'bark' || art === 'cage') {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath(); ctx.moveTo(cx, cy - h * 0.34); ctx.lineTo(cx + w * 0.24, cy - h * 0.2);
    ctx.lineTo(cx + w * 0.2, cy + h * 0.14); ctx.quadraticCurveTo(cx, cy + h * 0.4, cx - w * 0.2, cy + h * 0.14);
    ctx.lineTo(cx - w * 0.24, cy - h * 0.2); ctx.closePath(); ctx.fill();
    suitGlyph(ctx, card.suit, cx, cy, h * 0.17, s.deep);
  } else if (art === 'blade' || art === 'spear' || art === 'thorn') {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.7);
    ctx.fillStyle = '#f4f7ff'; ctx.beginPath(); ctx.moveTo(0, -h * 0.42); ctx.lineTo(w * 0.07, h * 0.12);
    ctx.lineTo(-w * 0.07, h * 0.12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2a08'; ctx.fillRect(-w * 0.16, h * 0.12, w * 0.32, h * 0.07);
    ctx.fillRect(-w * 0.035, h * 0.19, w * 0.07, h * 0.2); ctx.restore();
    suitGlyph(ctx, card.suit, cx + w * 0.26, cy - h * 0.26, h * 0.12, '#ffffff');
  } else if (art === 'sun' || art === 'nova' || art === 'eclipse' || art === 'moon') {
    const r = h * 0.26;
    ctx.fillStyle = art === 'eclipse' ? '#1a1030' : '#ffe9a8';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.strokeStyle = s.glow; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, 7); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = s.glow; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r + 10), cy + Math.sin(a) * (r + 10));
      ctx.lineTo(cx + Math.cos(a) * (r + 20 + (i % 2) * 8), cy + Math.sin(a) * (r + 20 + (i % 2) * 8));
      ctx.stroke();
    }
  } else if (art === 'beast' || art === 'phoenix' || art === 'tree') {
    // winged emblem: two sweeping wings + body glyph
    for (const dir of [-1, 1]) {
      ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.beginPath();
      ctx.moveTo(cx, cy + h * 0.05);
      ctx.bezierCurveTo(cx + dir * w * 0.3, cy - h * 0.42, cx + dir * w * 0.46, cy - h * 0.3, cx + dir * w * 0.44, cy + h * 0.02);
      ctx.bezierCurveTo(cx + dir * w * 0.3, cy - h * 0.05, cx + dir * w * 0.18, cy + h * 0.12, cx, cy + h * 0.16);
      ctx.fill();
    }
    suitGlyph(ctx, card.suit, cx, cy, h * 0.24, '#ffffff');
  } else {
    suitGlyph(ctx, card.suit, cx, cy, h * 0.3, '#ffffff');
    suitGlyph(ctx, card.suit, cx - w * 0.3, cy + h * 0.24, h * 0.11, s.glow);
    suitGlyph(ctx, card.suit, cx + w * 0.3, cy - h * 0.24, h * 0.11, s.glow);
  }
  // vignette
  const v = ctx.createRadialGradient(cx, cy, h * 0.2, cx, cy, w * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = v; ctx.fillRect(x, y, w, h);
}
export function portrait(ctx, foe, x, y, r, t) {
  const [main, deep, pale] = foe.palette;
  const bob = Math.sin(t / 600) * 3;
  ctx.save(); ctx.translate(x, y + bob);
  const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.7);
  halo.addColorStop(0, main + '66'); halo.addColorStop(1, main + '00');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, r * 1.7, 0, 7); ctx.fill();
  // cloak / body
  ctx.fillStyle = deep; ctx.beginPath();
  ctx.moveTo(-r * 0.95, r * 1.25); ctx.quadraticCurveTo(-r * 0.85, -r * 0.3, 0, -r * 0.55);
  ctx.quadraticCurveTo(r * 0.85, -r * 0.3, r * 0.95, r * 1.25); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = main; ctx.lineWidth = 3; ctx.stroke();
  // hood / head
  ctx.fillStyle = main; ctx.beginPath(); ctx.arc(0, -r * 0.45, r * 0.62, 0, 7); ctx.fill();
  ctx.fillStyle = deep; ctx.beginPath(); ctx.arc(0, -r * 0.38, r * 0.46, 0, 7); ctx.fill();
  // horns / crown / antlers by shape
  ctx.strokeStyle = pale; ctx.fillStyle = pale; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round';
  const shape = foe.shape;
  if (shape === 'imp' || shape === 'matron' || shape === 'jester') {
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * r * 0.4, -r * 0.85);
      ctx.quadraticCurveTo(d * r * 0.95, -r * 1.15, d * r * 0.8, -r * 1.45); ctx.stroke(); }
  } else if (shape === 'treant' || shape === 'shepherd') {
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath();
      ctx.moveTo(d * r * 0.35, -r * 0.9); ctx.lineTo(d * r * (0.7 + i * 0.18), -r * (1.25 - i * 0.12)); ctx.stroke(); }
  } else if (shape === 'eclipse') {
    ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = r * 0.08;
    ctx.beginPath(); ctx.arc(0, -r * 0.45, r * 0.85, 0, 7); ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.85, -r * 0.45 + Math.sin(a) * r * 0.85);
      ctx.lineTo(Math.cos(a) * r * 1.05, -r * 0.45 + Math.sin(a) * r * 1.05); ctx.stroke(); }
  } else if (shape === 'oracle' || shape === 'cartographer') {
    ctx.beginPath(); ctx.arc(0, -r * 1.05, r * 0.2, 0, 7); ctx.fill();
    ctx.strokeStyle = pale; ctx.beginPath(); ctx.arc(0, -r * 1.05, r * 0.34, 0, 7); ctx.stroke();
  }
  // glowing eyes
  ctx.fillStyle = pale;
  for (const d of [-1, 1]) { ctx.beginPath();
    ctx.ellipse(d * r * 0.18, -r * 0.42, r * 0.075, r * 0.11, 0, 0, 7); ctx.fill(); }
  // chest emblem
  suitGlyph(ctx, ['ember','tide','verdant','astral'][foe.realm] || 'relic', 0, r * 0.55, r * 0.26, main);
  ctx.restore();
}
export function tableBackdrop(ctx, W, H, realm, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, realm.sky[1]); sky.addColorStop(0.5, realm.sky[0]); sky.addColorStop(1, '#070812');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // arched windows of light
  for (let i = 0; i < 5; i++) {
    const x = 120 + i * 260;
    const g = ctx.createLinearGradient(0, 0, 0, 300);
    g.addColorStop(0, realm.tint + '30'); g.addColorStop(1, realm.tint + '00');
    ctx.fillStyle = g; rr(ctx, x, -40, 150, 320, 75); ctx.fill();
  }
  // the felt table
  ctx.save(); ctx.translate(W / 2, H * 0.56);
  const felt = ctx.createRadialGradient(0, 0, 80, 0, 0, 620);
  felt.addColorStop(0, '#175e52'); felt.addColorStop(0.7, '#0e4238'); felt.addColorStop(1, '#082a24');
  ctx.fillStyle = felt; ctx.beginPath(); ctx.ellipse(0, 0, 640, 300, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,233,168,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 590, 262, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 300, 130, 0, 0, 7); ctx.stroke();
  // rune ring
  ctx.fillStyle = 'rgba(255,233,168,0.5)';
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * Math.PI * 2 + t / 20000;
    ctx.save(); ctx.translate(Math.cos(a) * 445, Math.sin(a) * 196); ctx.rotate(a + Math.PI / 2);
    ctx.fillRect(-1.5, -6, 3, i % 3 ? 8 : 13); ctx.restore();
  }
  ctx.restore();
  // drifting motes
  for (let i = 0; i < 40; i++) {
    const x = (i * 173 + t / 30 * (1 + i % 3)) % W, y = (i * 97 + Math.sin(t / 900 + i) * 14 + H) % H;
    ctx.globalAlpha = 0.12 + (i % 5) * 0.05; ctx.fillStyle = realm.tint;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
