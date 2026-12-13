'use strict';
(function () {
  const cv = document.getElementById('game');
  RENDER.init(cv);
  const s = SIM.create();
  const W = DATA.ROOM.w, H = DATA.ROOM.h;
  const inp = { px: W / 2, py: H / 2, down: false, tap: null };
  let lastTap = { x: 0, y: 0, t: 0 }, moved = 0, lastPos = { x: 0, y: 0 };
  function toGame(e) {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height)];
  }
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Enter' && (s.phase === 'title' || s.phase === 'win')) SIM.start(s);
  });
  cv.addEventListener('mousemove', (e) => {
    const [x, y] = toGame(e);
    if (inp.down) moved += Math.hypot(x - lastPos.x, y - lastPos.y);
    lastPos = { x, y };
    inp.px = x; inp.py = y;
  });
  cv.addEventListener('mousedown', (e) => {
    const [x, y] = toGame(e);
    inp.down = true; moved = 0;
    lastTap = { x, y, t: performance.now() };
    lastPos = { x, y };
  });
  window.addEventListener('mouseup', (e) => {
    if (!inp.down) return;
    inp.down = false;
    // tap = released within 300ms and <12px of travel
    if (performance.now() - lastTap.t < 300 && moved < 12) inp.tap = { x: lastTap.x, y: lastTap.y };
  });
  function title() {
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#f5e6d3'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(60,40,20,0.55)'; ctx.fillRect(0, 0, W, H);
    FX.panel(ctx, W / 2 - 200, H / 2 - 130, 400, 260, { radius: 20, fill: 'rgba(247,234,214,0.95)', border: '#e6a86b' });
    FX.text(ctx, 'FLUFFBALL FRIEND', W / 2, H / 2 - 80, 30, '#e65100', { bold: true, stroke: true });
    FX.text(ctx, '— your new best friend —', W / 2, H / 2 - 50, 14, '#ffd54f', { bold: true });
    FX.text(ctx, 'move pointer — pet watches you', W / 2, H / 2 - 18, 12, '#5d4037');
    FX.text(ctx, 'click floor near pet — it comes over', W / 2, H / 2 + 4, 12, '#5d4037');
    FX.text(ctx, 'click the pet — it hops away', W / 2, H / 2 + 24, 12, '#5d4037');
    FX.text(ctx, 'click high in the air — it pounces', W / 2, H / 2 + 44, 12, '#5d4037');
    FX.text(ctx, 'stroke gently — it shows its belly', W / 2, H / 2 + 64, 12, '#5d4037');
    FX.text(ctx, 'PRESS ENTER', W / 2, H / 2 + 100, 15, '#ff7043', { bold: true });
  }
  function overlay() {
    const ctx = cv.getContext('2d');
    FX.panel(ctx, W / 2 - 180, 140, 360, 140, { radius: 18, fill: 'rgba(60,40,20,0.92)', border: '#ff7043' });
    FX.text(ctx, 'BEST FRIENDS!', W / 2, 188, 28, '#ffab91', { bold: true, stroke: true });
    FX.text(ctx, `BOND ${Math.floor(s.s ? s.s.bond : 0)}/${DATA.PET.bondMax}`, W / 2, 222, 15, '#eceff1');
    FX.text(ctx, 'ENTER to play again', W / 2, 254, 12, '#ffd54f', { bold: true });
  }
  let last = performance.now();
  function frame(now) {
    const dt = (now - last) / 1000; last = now;
    if (s.phase === 'title') title();
    else {
      SIM.step(s, inp, dt); RENDER.draw(s, dt);
      if (s.phase === 'win') overlay();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
