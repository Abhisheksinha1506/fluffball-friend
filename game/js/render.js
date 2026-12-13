'use strict';
// Fluffball Friend — canvas renderer.
// Cozy living room: window with daylight and curtains, couch,
// glowing lamp, rug, plant, bookshelf; fluffy pet with detailed fur,
// tracking eyes, squash & stretch, hearts on affection.
const RENDER = (() => {
  const D = DATA, R = D.ROOM;
  const FX = (typeof window !== 'undefined' ? window.FX : require('./fx.js'));
  let ctx;
  function init(cv) { ctx = cv.getContext('2d'); }

  function room(t) {
    // ---- walls & floor ----
    const wg = ctx.createLinearGradient(0, 0, 0, R.h - 90);
    wg.addColorStop(0, '#f7ead6'); wg.addColorStop(1, '#e8d3b5');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, R.w, R.h - 90);
    // wallpaper stripes
    ctx.fillStyle = 'rgba(190,150,110,0.10)';
    for (let x = 20; x < R.w; x += 44) ctx.fillRect(x, 0, 10, R.h - 90);
    // picture frame
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(240, 40, 60, 44);
    ctx.fillStyle = '#b3e5fc'; ctx.fillRect(244, 44, 52, 36);
    ctx.fillStyle = '#ffcc80'; ctx.beginPath(); ctx.arc(262, 60, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#66bb6a'; ctx.beginPath(); ctx.moveTo(244, 80); ctx.lineTo(256, 62); ctx.lineTo(266, 74); ctx.lineTo(276, 60); ctx.lineTo(296, 80); ctx.fill();
    // floor
    const fg = ctx.createLinearGradient(0, R.h - 90, 0, R.h);
    fg.addColorStop(0, '#cfa878'); fg.addColorStop(1, '#a97e50');
    ctx.fillStyle = fg; ctx.fillRect(0, R.h - 90, R.w, 90);
    // floorboards
    ctx.strokeStyle = 'rgba(120,80,45,0.35)'; ctx.lineWidth = 1;
    for (let y = R.h - 78; y < R.h; y += 18) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(R.w, y); ctx.stroke(); }
    for (let i = 0; i < 8; i++) { const x = i * 90 + (i % 2) * 30; ctx.beginPath(); ctx.moveTo(x, R.h - 90); ctx.lineTo(x - 10, R.h); ctx.stroke(); }
    // baseboard
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, R.h - 96, R.w, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, R.h - 96, R.w, 1.5);

    // ---- window ----
    const wx = 60, wy = 50, ww = 120, wh = 90;
    // curtains
    ctx.fillStyle = '#ef9a9a';
    ctx.beginPath(); ctx.moveTo(wx - 18, wy - 12); ctx.quadraticCurveTo(wx - 8, wy + wh / 2, wx - 16, wy + wh + 12); ctx.lineTo(wx - 2, wy + wh + 8); ctx.quadraticCurveTo(wx + 2, wy + wh / 2, wx - 4, wy - 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(wx + ww + 18, wy - 12); ctx.quadraticCurveTo(wx + ww + 8, wy + wh / 2, wx + ww + 16, wy + wh + 12); ctx.lineTo(wx + ww + 2, wy + wh + 8); ctx.quadraticCurveTo(wx + ww - 2, wy + wh / 2, wx + ww + 4, wy - 8); ctx.closePath(); ctx.fill();
    // frame
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(wx - 8, wy - 8, ww + 16, wh + 16);
    // sky through window
    const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, '#b3e5fc'); sky.addColorStop(0.7, '#e1f5fe'); sky.addColorStop(1, '#fff9c4');
    ctx.fillStyle = sky; ctx.fillRect(wx, wy, ww, wh);
    // sun + clouds
    ctx.fillStyle = '#fff9c4'; ctx.beginPath(); ctx.arc(wx + 80, wy + 26, 14, 0, 7); ctx.fill();
    FX.glow(ctx, wx + 80, wy + 26, 24, '#fff9c4', 0.6);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.ellipse(wx + 40, wy + 30, 16, 6, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(wx + 52, wy + 26, 10, 5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(wx + 100, wy + 62, 14, 5, 0, 0, 7); ctx.fill();
    // muntins
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
    // light shaft on floor
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createLinearGradient(wx, wy + wh, wx + ww, R.h);
    lg.addColorStop(0, 'rgba(255,249,196,0.25)'); lg.addColorStop(1, 'rgba(255,249,196,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx + ww + 60, R.h); ctx.lineTo(wx - 30, R.h); ctx.closePath(); ctx.fill();
    ctx.restore();

    // ---- bookshelf ----
    ctx.fillStyle = '#6d4c41'; ctx.fillRect(430, 60, 120, 130);
    ctx.fillStyle = '#54382c'; ctx.fillRect(430, 60, 120, 8); ctx.fillRect(430, 182, 120, 8);
    const bookCols = ['#ef5350', '#42a5f5', '#ffd54f', '#66bb6a', '#ab47bc', '#ff9800', '#26c6da', '#8d6e63'];
    for (let s = 0; s < 3; s++) {
      const sy = 74 + s * 40;
      let bx = 436;
      for (let i = 0; i < 7; i++) {
        const bh = 24 + (i * 7 + s * 3) % 10;
        ctx.fillStyle = bookCols[(i + s * 3) % bookCols.length];
        ctx.fillRect(bx, sy + 34 - bh, 10, bh);
        bx += 13;
      }
    }

    // ---- couch ----
    ctx.fillStyle = '#a1887f';
    ctx.fillRect(400, 250, 190, 55);          // base
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(390, 240, 210, 28);          // back
    ctx.fillStyle = '#bcaaa4';
    ctx.fillRect(408, 258, 80, 40);           // left cushion
    ctx.fillRect(492, 258, 80, 40);           // right cushion
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2;
    ctx.strokeRect(408, 258, 80, 40); ctx.strokeRect(492, 258, 80, 40);
    // throw pillow
    ctx.fillStyle = '#ce93d8'; ctx.beginPath(); ctx.arc(580, 252, 16, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ab47bc'; ctx.stroke();

    // ---- floor lamp ----
    ctx.fillStyle = '#5d4037'; ctx.fillRect(338, 180, 8, 120);
    ctx.fillStyle = '#5d4037'; ctx.beginPath(); ctx.ellipse(342, 305, 16, 5, 0, 0, 7); ctx.fill();
    const lp = 1 + Math.sin(t * 2.4) * 0.04;
    FX.glow(ctx, 342, 168, 46 * lp, '#ffd54f', 0.35);
    const shade = ctx.createLinearGradient(0, 140, 0, 180);
    shade.addColorStop(0, '#ffe082'); shade.addColorStop(1, '#ffb300');
    ctx.fillStyle = shade;
    ctx.beginPath(); ctx.moveTo(322, 140); ctx.lineTo(362, 140); ctx.lineTo(356, 182); ctx.lineTo(328, 182); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 2; ctx.stroke();
    // warm light pool on floor
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const pool = ctx.createRadialGradient(342, R.h - 40, 10, 342, R.h - 40, 130);
    pool.addColorStop(0, 'rgba(255,213,79,0.22)'); pool.addColorStop(1, 'rgba(255,213,79,0)');
    ctx.fillStyle = pool; ctx.fillRect(200, R.h - 160, 300, 160);
    ctx.restore();

    // ---- rug ----
    ctx.fillStyle = '#e1bee7'; ctx.beginPath(); ctx.ellipse(R.w / 2, R.h - 52, 200, 30, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ce93d8'; ctx.beginPath(); ctx.ellipse(R.w / 2, R.h - 52, 160, 22, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ab47bc'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.ellipse(R.w / 2, R.h - 52, 180, 26, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ab47bc';
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(R.w / 2 + i * 30, R.h - 52, 4, 0, 7); ctx.fill(); }

    // ---- plant ----
    ctx.fillStyle = '#a0522d';
    ctx.beginPath(); ctx.moveTo(20, 240); ctx.lineTo(50, 240); ctx.lineTo(45, 296); ctx.lineTo(25, 296); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(22, 236, 26, 6);
    const sway = Math.sin(t * 1.5) * 2;
    ctx.fillStyle = '#43a047';
    for (const [lx, ly, lr] of [[-6, 210, 18], [8, 200, 20], [18, 225, 14], [-16, 228, 13]]) {
      ctx.beginPath(); ctx.ellipse(35 + lx + sway, ly, lr * 0.55, lr, lx * 0.05, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#66bb6a';
    ctx.beginPath(); ctx.ellipse(30 + sway, 195, 10, 16, -0.4, 0, 7); ctx.fill();
  }

  function pet(s) {
    const p = s.s.pet, st = s.s;
    const belly = p.state === 'belly' || p.state === 'tickle';
    const squash = p.state === 'bounce' ? 1 - Math.abs(Math.sin(p.stateT * 10)) * 0.15 : 1;
    const stretch = p.state === 'pounce' ? 1.15 : 1;
    const t = st.time;
    ctx.save();
    ctx.translate(p.x, p.y - p.jumpY);
    ctx.scale(p.facing, 1);
    // ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(0, p.jumpY + D.PET.h / 2 + 6, D.PET.w / 2.2, 8, 0, 0, 7); ctx.fill();
    // fluffy body with gradient
    const bodyY = belly ? 14 : 0;
    const bg = ctx.createRadialGradient(-10, bodyY - 8, 8, 0, bodyY, D.PET.w / 2);
    bg.addColorStop(0, p.happy > 0 ? '#fff3c4' : '#ffe0a3');
    bg.addColorStop(1, p.happy > 0 ? '#ffcc80' : '#f0b46a');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(0, bodyY, (D.PET.w / 2) * stretch, (belly ? D.PET.h * 0.42 : D.PET.h / 2) * squash, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e6a86b'; ctx.lineWidth = 2.5; ctx.stroke();
    // fur tufts around body
    ctx.strokeStyle = '#f0b46a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      if (Math.abs(i) < 1) continue;
      const fx = i * 13, fy = bodyY + (belly ? 8 : -D.PET.h / 2 + 6);
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.sin(t * 3 + i) * 3, fy - 8 - Math.abs(i) * -1); ctx.stroke();
    }
    // ears/horns (pet-like tufts)
    ctx.fillStyle = '#ffcc80';
    ctx.beginPath(); ctx.moveTo(-14, -D.PET.h / 2 + bodyY); ctx.lineTo(-8, -D.PET.h / 2 - 14 + bodyY); ctx.lineTo(-2, -D.PET.h / 2 + bodyY); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e6a86b'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -D.PET.h / 2 + bodyY); ctx.lineTo(8, -D.PET.h / 2 - 14 + bodyY); ctx.lineTo(2, -D.PET.h / 2 + bodyY); ctx.closePath(); ctx.fill();
    ctx.stroke();
    // belly patch
    if (belly) {
      ctx.fillStyle = '#fff8e1'; ctx.beginPath(); ctx.ellipse(0, 18, 26, 12, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#e6a86b'; ctx.lineWidth = 1.5; ctx.stroke();
      // belly button
      ctx.fillStyle = '#f0d9a8'; ctx.beginPath(); ctx.arc(0, 18, 3, 0, 7); ctx.fill();
    }
    // eyes — big, tracking pointer
    const eyeY = -6 + bodyY * 0.4;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(-12, eyeY, 9, belly ? 5 : 11, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, eyeY, 9, belly ? 5 : 11, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(-12, eyeY, 9, belly ? 5 : 11, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(12, eyeY, 9, belly ? 5 : 11, 0, 0, 7); ctx.stroke();
    if (p.blink > 0 || belly) {
      ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-20, eyeY); ctx.lineTo(-4, eyeY); ctx.moveTo(4, eyeY); ctx.lineTo(20, eyeY); ctx.stroke();
    } else {
      ctx.fillStyle = '#3e2723';
      ctx.beginPath(); ctx.arc(-12 + p.eyeX, eyeY + p.eyeY, 4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(12 + p.eyeX, eyeY + p.eyeY, 4, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-13 + p.eyeX, eyeY - 1 + p.eyeY, 1.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(11 + p.eyeX, eyeY - 1 + p.eyeY, 1.5, 0, 7); ctx.fill();
    }
    // mouth
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2;
    ctx.beginPath();
    if (p.state === 'tickle') { ctx.arc(0, eyeY + 14, 6, 0.1, Math.PI - 0.1); }
    else if (belly) { ctx.arc(0, eyeY + 12, 4, 0, Math.PI); }
    else { ctx.arc(0, eyeY + 10, 5, 0.2, Math.PI - 0.2); }
    ctx.stroke();
    // blush
    ctx.fillStyle = 'rgba(244,143,177,0.5)';
    ctx.beginPath(); ctx.arc(-22, eyeY + 8, 5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(22, eyeY + 8, 5, 0, 7); ctx.fill();
    // feet
    ctx.fillStyle = '#f0b46a';
    ctx.beginPath(); ctx.ellipse(-14, D.PET.h / 2 - 4 + bodyY, 9, 5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, D.PET.h / 2 - 4 + bodyY, 9, 5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e6a86b'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(-14, D.PET.h / 2 - 4 + bodyY, 9, 5, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(14, D.PET.h / 2 - 4 + bodyY, 9, 5, 0, 0, 7); ctx.stroke();
    ctx.restore();

    // affection hearts when happy
    if (p.happy > 0.5) {
      const ht = st.time * 2;
      ctx.fillStyle = 'rgba(244,67,54,0.85)';
      for (let i = 0; i < 3; i++) {
        const hx = p.x + Math.sin(ht + i * 2.1) * 24;
        const hy = p.y - 50 - ((st.time * 30 + i * 20) % 40);
        const hs = 5 - ((st.time * 30 + i * 20) % 40) / 12;
        ctx.save(); ctx.translate(hx, hy); ctx.scale(hs / 5, hs / 5);
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.bezierCurveTo(-6, -2, -3, -7, 0, -3); ctx.bezierCurveTo(3, -7, 6, -2, 0, 4); ctx.fill();
        ctx.restore();
      }
    }
    // pointer
    const pt = st.pointer;
    ctx.strokeStyle = 'rgba(66,165,245,0.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 8, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(66,165,245,0.9)'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 2, 0, 7); ctx.fill();
    if (pt.down) { ctx.strokeStyle = 'rgba(66,165,245,0.4)'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 14, 0, 7); ctx.stroke(); }
  }

  function draw(s, dt) {
    const st = s.s; if (!st) return;
    room(st.time);
    pet(s);
    hud(s);
    if (s.msg && s.msgT > 0) {
      FX.panel(ctx, R.w / 2 - 140, R.h - 44, 280, 30, { radius: 9, fill: 'rgba(60,40,20,0.9)', border: '#ffd54f' });
      FX.text(ctx, s.msg, R.w / 2, R.h - 29, 13, '#ffd54f', { bold: true });
    }
  }
  function hud(s) {
    const st = s.s;
    FX.panel(ctx, 6, 4, R.w - 12, 34, { radius: 10, fill: 'rgba(60,40,20,0.88)', border: 'rgba(255,204,128,0.4)' });
    FX.text(ctx, 'FLUFFBALL', 12, 14, 12, '#ffcc80', { align: 'left', bold: true });
    FX.text(ctx, 'your new best friend', 12, 27, 9, '#d7b898', { align: 'left' });
    const labels = { idle: 'idling', track: 'watching you', calm: 'calm', approach: 'coming over!', bounce: 'so bouncy', evade: 'eek!', pounce: 'pouncing!', stroke: 'mm, pets...', belly: 'belly up!', tickle: 'tee hee!', dart: 'darting!', sleep: 'zzz' };
    FX.text(ctx, labels[st.pet.state] || st.pet.state, R.w - 12, 27, 10, '#ffe0b2', { align: 'right' });
    // bond meter
    FX.bar(ctx, R.w - 182, 9, 160, 14, st.bond / D.PET.bondMax, { fg: '#ff7043', fg2: '#ffab91', bg: 'rgba(60,30,20,0.6)' });
    FX.text(ctx, `BOND ${Math.floor(st.bond)}/${D.PET.bondMax}`, R.w - 102, 17, 9, '#fff', { bold: true });
  }
  return { init, draw };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
