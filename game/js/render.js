'use strict';
/* Fluffball Friend renderer: a sunny, cosy living room and a round, furry
   friend with big tracking eyes, wagging tail, bounces, a belly-up pose,
   sleepy z's and hearts whenever the bond grows. The pointer is a little
   hand. A bond meter of hearts and a mood bubble sit on top. Reads the
   state and draws it; it never changes the rules.

   The stage stays 640 x 400 at a fixed shape, because game.js turns mouse
   positions into room positions with that size. */
const RENDER = (() => {
  const D = DATA, R = D.ROOM, W = R.w, H = R.h;
  const TAU = Math.PI * 2;
  const INK = '#4e342e';
  const FONT = "'Trebuchet MS',Verdana,sans-serif";
  const rnd = n => FX.rnd(n);
  const calmQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const MOODS = { idle: 'idling', track: 'watching you', calm: 'calm', approach: 'coming over!', bounce: 'so bouncy', evade: 'eek!', pounce: 'pouncing!', stroke: 'mm, pets…', belly: 'belly up!', tickle: 'tee hee!', dart: 'darting!', sleep: 'zzz' };
  const look = { last: 0, world: null, bond: 0, wag: 0 };
  let ctx;

  function init(cv) { ctx = cv.getContext('2d'); }

  /** Sizes the canvas to its CSS box (kept at the stage's shape) and maps the 640 x 400 stage onto it. */
  function begin() {
    const c = ctx.canvas, ratio = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect();
    const pw = Math.max(1, Math.round((r.width || W) * ratio)), ph = Math.max(1, Math.round((r.height || H) * ratio));
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    const v = FX.view, now = performance.now() / 1000;
    v.dt = Math.min(0.05, look.last ? now - look.last : 0); look.last = now;
    v.t += v.dt; v.calm = calmQuery.matches;
    v.k = Math.min(pw / W, ph / H); v.x = 0; v.y = 0; v.w = W; v.h = H;
    ctx.setTransform(v.k, 0, 0, v.k, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    return v;
  }

  /** One cached canvas per key; rebuilt, and the old one dropped, when the scale changes. */
  const layers = {};
  function layer(key, w, h, paint) {
    const scale = FX.view.k, hit = layers[key];
    if (hit && hit.k === scale) return hit.canvas;
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale);
    const g = c.getContext('2d'); g.scale(scale, scale); g.lineJoin = 'round'; g.lineCap = 'round';
    paint(g, w, h);
    layers[key] = { k: scale, canvas: c };
    return c;
  }

  // ---------- the room (painted once) ----------
  function paintRoom(g) {
    const floorY = H - 92;
    g.fillStyle = FX.fade(g, 0, 0, 0, floorY, ['#fbe9d0', '#f3d9b8']); g.fillRect(0, 0, W, floorY);
    for (let x = 0; x < W; x += 28) { g.fillStyle = 'rgba(214,170,120,.18)'; g.fillRect(x, 0, 12, floorY); }
    g.fillStyle = '#e8c9a0'; g.fillRect(0, floorY - 120, W, 4);                       // dado rail
    // window with sky and clouds
    g.fillStyle = '#7a5640'; FX.box(g, 52, 42, 136, 106, 6); g.fill();
    g.fillStyle = FX.fade(g, 0, 50, 0, 140, ['#7cc8f5', '#c9ecff']); g.fillRect(60, 50, 120, 90);
    g.fillStyle = '#fff'; for (const [x, y, r] of [[90, 80, 12], [104, 74, 15], [120, 82, 11], [150, 110, 9], [160, 106, 12]]) { FX.disc(g, x, y, r, r * 0.7); g.fill(); }
    g.strokeStyle = '#7a5640'; g.lineWidth = 5; g.beginPath(); g.moveTo(120, 50); g.lineTo(120, 140); g.moveTo(60, 95); g.lineTo(180, 95); g.stroke();
    g.fillStyle = '#e57373'; g.fillRect(44, 38, 16, 118); g.fillRect(180, 38, 16, 118);   // curtains
    g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 4; i++) { g.fillRect(46 + i * 4, 38, 1.5, 118); g.fillRect(182 + i * 4, 38, 1.5, 118); }
    // picture frames and a shelf
    g.fillStyle = '#8d6e63'; g.fillRect(236, 70, 56, 44); g.fillStyle = '#a5d6a7'; g.fillRect(241, 75, 46, 34); g.fillStyle = '#ffe082'; FX.disc(g, 274, 86, 6); g.fill();
    g.fillStyle = '#66bb6a'; FX.poly(g, [241, 109, 258, 90, 272, 109]); g.fill();
    g.fillStyle = '#8d6e63'; g.fillRect(300, 80, 34, 30); g.fillStyle = '#f8bbd0'; g.fillRect(304, 84, 26, 22);
    g.fillStyle = '#6d4c41'; g.fillRect(450, 110, 150, 8);
    const books = ['#e57373', '#64b5f6', '#ffd54f', '#81c784', '#ba68c8', '#ff8a65'];
    for (let i = 0; i < 9; i++) { g.fillStyle = books[i % 6]; g.fillRect(460 + i * 12, 110 - 26 - (i % 3) * 4, 10, 26 + (i % 3) * 4); }
    g.fillStyle = '#c8e6c9'; FX.disc(g, 580, 96, 10); g.fill(); g.fillStyle = '#8d6e63'; g.fillRect(574, 98, 12, 12);
    // floor boards
    g.fillStyle = FX.fade(g, 0, floorY, 0, H, ['#d8b07a', '#b98a55']); g.fillRect(0, floorY, W, 92);
    g.strokeStyle = 'rgba(90,60,30,.25)'; g.lineWidth = 1;
    for (let y = floorY + 14; y < H; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let i = 0; i < 30; i++) { const y = floorY + Math.floor(rnd(i) * 6) * 16, x = rnd(i * 3) * W; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 14); g.stroke(); }
    g.fillStyle = '#8d6e63'; g.fillRect(0, floorY - 6, W, 7);                         // skirting
    // sunbeam on the floor
    const sb = g.createLinearGradient(80, 140, 200, floorY + 60); sb.addColorStop(0, 'rgba(255,250,210,.38)'); sb.addColorStop(1, 'rgba(255,250,210,0)');
    g.fillStyle = sb; FX.poly(g, [60, 140, 180, 140, 330, H, 150, H]); g.fill();
    // rug
    FX.disc(g, W / 2, H - 58, 186, 30); g.fillStyle = '#d1a3dc'; g.fill();
    FX.disc(g, W / 2, H - 58, 150, 22); g.fillStyle = '#e1bee7'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.setLineDash([6, 6]); g.lineWidth = 2; FX.disc(g, W / 2, H - 58, 168, 26); g.stroke(); g.setLineDash([]);
    // couch
    FX.shadow(g, 490, 312, 110, 10, 0.2);
    g.fillStyle = '#7e8fbf'; FX.box(g, 388, 236, 204, 48, 16); g.fill();
    g.fillStyle = '#93a3d1'; FX.box(g, 400, 266, 180, 40, 10); g.fill();
    g.fillStyle = '#a9b8e0'; FX.box(g, 406, 262, 82, 24, 10); g.fill(); FX.box(g, 492, 262, 82, 24, 10); g.fill();
    g.fillStyle = '#6f7fae'; FX.box(g, 380, 256, 22, 52, 10); g.fill(); FX.box(g, 578, 256, 22, 52, 10); g.fill();
    g.fillStyle = '#5d4037'; g.fillRect(396, 306, 6, 8); g.fillRect(578, 306, 6, 8);
    g.fillStyle = '#ffccbc'; FX.box(g, 420, 244, 30, 24, 8); g.fill();                  // cushion
    // lamp
    g.fillStyle = '#6d4c41'; g.fillRect(330, 200, 6, 104); FX.disc(g, 333, 306, 14, 4); g.fill();
    g.fillStyle = '#ffe0a3'; FX.poly(g, [314, 204, 352, 204, 344, 176, 322, 176]); g.fill();
    // plant
    g.fillStyle = '#d4825a'; FX.poly(g, [18, 246, 54, 246, 50, 296, 22, 296]); g.fill();
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.38; g.save(); g.translate(36, 246); g.rotate(a); g.fillStyle = i % 2 ? '#43a047' : '#66bb6a'; FX.disc(g, 26, 0, 24, 8); g.fill(); g.restore(); }
  }

  // ---------- the fluffball ----------
  function fluff(g, rx, ry, color, edge) {
    g.beginPath();
    const n = 26;
    for (let i = 0; i <= n; i++) {
      const a = i / n * TAU, r = 1 + (i % 2 ? 0.07 : 0);
      g.lineTo(Math.cos(a) * rx * r, Math.sin(a) * ry * r);
    }
    g.closePath(); FX.ink(g, color, 2.2, edge);
  }
  function pet(s, t) {
    const st = s.s, p = st.pet, P = D.PET, calm = FX.view.calm;
    const belly = p.state === 'belly' || p.state === 'tickle', sleep = p.state === 'sleep';
    const squash = p.state === 'bounce' ? 1 - Math.abs(Math.sin(p.stateT * 10)) * 0.15 : 1;
    const breath = calm ? 0 : Math.sin(t * 2.4) * 1.2;
    const happy = p.happy > 0 || ['bounce', 'tickle', 'belly', 'stroke'].includes(p.state);
    look.wag += FX.view.dt * (happy ? 18 : 5);
    FX.shadow(ctx, p.x, p.y + P.h / 2 + 6, P.w / 2.1 * (1 - p.jumpY / 120), 8, 0.22);
    ctx.save(); ctx.translate(p.x, p.y - p.jumpY); ctx.scale(p.facing, 1);
    const fur = p.happy > 0 ? '#ffe39a' : '#ffcf8a', edge = '#d98f4e';
    const bodyY = belly ? 14 : 0, ry = (belly ? P.h * 0.42 : P.h / 2) * squash + breath;
    // tail
    ctx.save(); ctx.translate(-P.w / 2 + 6, bodyY + 6); ctx.rotate(-0.6 + (calm ? 0 : Math.sin(look.wag) * 0.35));
    fluff(ctx, 16, 11, fur, edge); ctx.restore();
    // feet
    if (!belly) { ctx.fillStyle = '#f3b86e'; for (const fx of [-22, 22]) { FX.disc(ctx, fx, ry - 4, 12, 7); FX.ink(ctx, '#f3b86e', 1.8, edge); } }
    // ears
    for (const sx of [-1, 1]) {
      ctx.save(); ctx.translate(sx * 18, -ry + bodyY + 4); ctx.rotate(sx * 0.25);
      FX.poly(ctx, [-10, 4, 0, -20, 10, 4]); FX.ink(ctx, fur, 2, edge);
      FX.poly(ctx, [-5, 2, 0, -11, 5, 2]); ctx.fillStyle = '#f8a5b8'; ctx.fill();
      ctx.restore();
    }
    ctx.save(); ctx.translate(0, bodyY); fluff(ctx, P.w / 2, ry, FX.fade(ctx, 0, -ry, 0, ry, ['#fff1cc', fur, '#f2b46a']), edge); ctx.restore();
    if (belly) {
      FX.disc(ctx, 0, 20, 28, 13); FX.ink(ctx, '#fff8e8', 1.5, edge);
      ctx.fillStyle = '#f3b86e'; for (const fx of [-30, -16, 16, 30]) { FX.disc(ctx, fx, -8, 7, 6); ctx.fill(); }       // paws up
    }
    // eyes
    const eyeY = -6 + bodyY * 0.4, ey = belly ? 5 : 11;
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    if (belly) { // happy closed eyes: ^ ^
      for (const ex of [-13, 13]) { ctx.beginPath(); ctx.arc(ex, eyeY + 4, 6, Math.PI + 0.35, -0.35); ctx.stroke(); }
    } else if (p.blink > 0 || sleep) {
      for (const ex of [-13, 13]) { ctx.beginPath(); ctx.arc(ex, eyeY - 2, 7, 0.2, Math.PI - 0.2); ctx.stroke(); }
    } else {
      for (const ex of [-13, 13]) { FX.disc(ctx, ex, eyeY, 10, ey); FX.ink(ctx, '#fff', 1.6, INK); }
      for (const ex of [-13, 13]) {
        FX.disc(ctx, ex + p.eyeX, eyeY + p.eyeY, 5.5); ctx.fillStyle = '#3e2723'; ctx.fill();
        FX.disc(ctx, ex + p.eyeX - 1.8, eyeY + p.eyeY - 2, 2); ctx.fillStyle = '#fff'; ctx.fill();
        FX.disc(ctx, ex + p.eyeX + 1.5, eyeY + p.eyeY + 2, 0.9); ctx.fill();
      }
    }
    // mouth and blush
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    if (p.state === 'tickle') { FX.disc(ctx, 0, eyeY + 15, 6, 5); ctx.fillStyle = '#e57373'; ctx.fill(); ctx.stroke(); }
    else if (p.state === 'evade' || p.state === 'dart') { FX.disc(ctx, 0, eyeY + 13, 3, 3.5); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(-3.5, eyeY + 10, 3.5, 0.1, Math.PI - 0.3); ctx.arc(3.5, eyeY + 10, 3.5, 0.3, Math.PI - 0.1); ctx.stroke(); }
    ctx.fillStyle = 'rgba(244,143,177,.55)'; FX.disc(ctx, -25, eyeY + 9, 6, 4); ctx.fill(); FX.disc(ctx, 25, eyeY + 9, 6, 4); ctx.fill();
    ctx.restore();
    if (sleep && !calm) for (let i = 0; i < 3; i++) {
      const k = (t * 0.6 + i / 3) % 1;
      ctx.globalAlpha = 1 - k; FX.text(ctx, 'z', p.x + 30 + k * 26, p.y - 40 - k * 40, { size: 12 + k * 10, weight: 900, font: FONT, color: '#7986cb' }); ctx.globalAlpha = 1;
    }
  }
  function hand(pt) {
    ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(-0.35);
    FX.shadow(ctx, 3, 18, 10, 3, 0.15);
    const col = '#ffe0c7', edge = '#c98d6b';
    if (pt.down) { FX.box(ctx, -9, -2, 18, 18, 8); FX.ink(ctx, col, 1.6, edge); for (let i = 0; i < 4; i++) { FX.disc(ctx, -6 + i * 4, -2, 2.4, 3); FX.ink(ctx, col, 1.2, edge); } }
    else {
      FX.box(ctx, -9, 2, 18, 16, 8); FX.ink(ctx, col, 1.6, edge);
      for (let i = 0; i < 4; i++) { FX.box(ctx, -8 + i * 4.4, -8 + Math.abs(i - 1.5) * 2, 4, 12, 2); FX.ink(ctx, col, 1.2, edge); }
      FX.box(ctx, 7, 4, 8, 4, 2); FX.ink(ctx, col, 1.2, edge);
    }
    ctx.restore();
  }

  // ---------- frame ----------
  function draw(s, dt) {
    const v = begin();
    ctx.drawImage(layer('room', W, H, paintRoom), 0, 0, W, H);
    const st = s.s; if (!st) return;
    if (look.world !== st) { look.world = st; look.bond = st.bond; FX.clear(); }
    const t = st.time;
    FX.glow(ctx, 333, 192, 60 + (v.calm ? 0 : Math.sin(t * 3) * 4), '#ffd54f', 0.35);    // lamp light
    if (st.bond > look.bond + 0.5) { // hearts when the bond grows
      for (let i = 0; i < 4; i++) FX.emit({ x: st.pet.x + (Math.random() - 0.5) * 40, y: st.pet.y - 40, vx: (Math.random() - 0.5) * 30, vy: -60 - Math.random() * 30, life: 1.2, size: 14, color: '#ff5c8a', kind: 'text', str: '♥' });
      look.bond = st.bond;
    }
    pet(s, t);
    FX.particles(ctx);
    if (s.phase === 'play') hand(st.pointer);
    hud(s);
    if (s.msg && s.msgT > 0 && s.msgT < 900) {
      ctx.globalAlpha = Math.min(1, s.msgT * 2);
      ctx.font = `900 14px ${FONT}`; const tw = ctx.measureText(s.msg).width + 30;
      FX.box(ctx, W / 2 - tw / 2, H - 40, tw, 28, 14); FX.ink(ctx, 'rgba(255,248,236,.95)', 2, '#e6a86b');
      FX.text(ctx, s.msg, W / 2, H - 25.5, { size: 14, weight: 900, font: FONT, color: '#bf5f2a' });
      ctx.globalAlpha = 1;
    }
  }
  function heart(x, y, r, fill) {
    ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.7, y - r * 1.2, x, y - r * 0.4);
    ctx.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  function hud(s) {
    const st = s.s;
    FX.box(ctx, 8, 6, W - 16, 32, 16); FX.ink(ctx, 'rgba(255,248,236,.92)', 2, '#e6a86b');
    FX.text(ctx, 'Fluffball', 26, 22.5, { size: 15, weight: 900, font: FONT, align: 'left', color: '#e65100' });
    const mood = MOODS[st.pet.state] || st.pet.state;
    ctx.font = `700 12px ${FONT}`; const mw = ctx.measureText(mood).width + 22;
    FX.box(ctx, 104, 12, mw, 21, 10); FX.ink(ctx, '#fff', 1.5, '#ffccbc');
    FX.text(ctx, mood, 104 + mw / 2, 22.5, { size: 12, weight: 700, font: FONT, color: '#8d6e63' });
    const n = 10, filled = st.bond / D.PET.bondMax * n;
    for (let i = 0; i < n; i++) {
      const x = W - 240 + i * 20, f = Math.max(0, Math.min(1, filled - i));
      heart(x, 22, 7, '#f3dce3');
      if (f > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - 10, 10, 20 * f, 24); ctx.clip(); heart(x, 22, 7, '#ff5c8a'); ctx.restore(); }
    }
    FX.text(ctx, `${Math.floor(st.bond)}`, W - 20, 22.5, { size: 11, weight: 900, font: FONT, align: 'right', color: '#c2185b' });
  }

  /** "Best friends" panel drawn over the last frame. */
  function overlay(bond) {
    ctx.fillStyle = 'rgba(80,40,20,.25)'; ctx.fillRect(0, 0, W, H);
    FX.box(ctx, 150, 120, 340, 150, 22); FX.ink(ctx, 'rgba(255,248,236,.97)', 3, '#ff8a65');
    heart(W / 2 - 150, 162, 11, '#ff5c8a'); heart(W / 2 + 150, 162, 11, '#ff5c8a');
    FX.text(ctx, 'BEST FRIENDS!', W / 2, 166, { size: 32, weight: 900, font: FONT, color: '#ff7043', line: '#fff', width: 5 });
    FX.text(ctx, `Bond ${Math.floor(bond)}/${D.PET.bondMax}`, W / 2, 204, { size: 15, weight: 700, font: FONT, color: '#8d6e63' });
    ctx.globalAlpha = FX.view.calm ? 1 : 0.65 + Math.sin(FX.view.t * 3) * 0.35;
    FX.text(ctx, 'Press Enter to play again', W / 2, 238, { size: 14, weight: 900, font: FONT, color: '#e65100' });
    ctx.globalAlpha = 1;
  }

  function title() {
    const v = begin(), t = v.t;
    ctx.drawImage(layer('room', W, H, paintRoom), 0, 0, W, H);
    FX.glow(ctx, 333, 192, 60, '#ffd54f', 0.35);
    pet({ s: { pet: { x: 320, y: 330, jumpY: 0, facing: 1, state: 'sleep', stateT: 0, happy: 0, eyeX: 0, eyeY: 0, blink: 0 } } }, t);
    ctx.fillStyle = 'rgba(255,240,220,.35)'; ctx.fillRect(0, 0, W, H);
    FX.box(ctx, 140, 40, 360, 236, 24); FX.ink(ctx, 'rgba(255,248,236,.95)', 3, '#e6a86b');
    FX.text(ctx, 'Fluffball', W / 2, 86, { size: 42, weight: 900, font: FONT, color: '#ff8a50', line: '#fff', width: 6 });
    FX.text(ctx, 'FRIEND', W / 2, 122, { size: 24, weight: 900, font: FONT, color: '#bf5f2a' });
    ['Move the pointer — it watches you', 'Click the floor near it — it comes over', 'Click it — it hops away · click high — it pounces', 'Stroke gently — it shows its belly']
      .forEach((l, i) => FX.text(ctx, l, W / 2, 152 + i * 19, { size: 12.5, weight: 700, font: FONT, color: '#6d4c41' }));
    ctx.globalAlpha = v.calm ? 1 : 0.65 + Math.sin(t * 3) * 0.35;
    FX.text(ctx, 'Press Enter to say hello', W / 2, 250, { size: 18, weight: 900, font: FONT, color: '#e65100', line: '#fff', width: 4 });
    ctx.globalAlpha = 1;
  }

  return { init, draw, title, overlay };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
