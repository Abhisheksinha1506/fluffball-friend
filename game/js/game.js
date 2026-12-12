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
    ctx.fillStyle = 'rgba(60,40,20,0.85)'; ctx.fillRect(0, H / 2 - 110, W, 220);
    ctx.fillStyle = '#ffcc80'; ctx.font = 'bold 34px monospace'; ctx.textAlign = 'center';
    ctx.fillText('FLUFFBALL FRIEND', W / 2, H / 2 - 60);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 15px monospace';
    ctx.fillText('Your new best friend', W / 2, H / 2 - 32);
    ctx.fillStyle = '#eceff1'; ctx.font = '12px monospace';
    ['move pointer — pet watches you', 'click floor near pet — it comes over', 'click the pet — it hops away', 'click high in the air — it pounces', 'stroke gently — it shows its belly', 'ENTER start'].forEach((l, i) => ctx.fillText(l, W / 2, H / 2 + 10 + i * 24));
  }
  function overlay() {
    const ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgba(60,40,20,0.8)'; ctx.fillRect(140, 150, 360, 120);
    ctx.fillStyle = '#ff7043'; ctx.font = 'bold 26px monospace'; ctx.textAlign = 'center';
    ctx.fillText('BEST FRIENDS!', W / 2, 205);
    ctx.fillStyle = '#eceff1'; ctx.font = '14px monospace';
    ctx.fillText(`BOND ${Math.floor(s.s ? s.s.bond : 0)}/${DATA.PET.bondMax}`, W / 2, 235);
    ctx.fillStyle = '#ffd54f'; ctx.font = '12px monospace';
    ctx.fillText('ENTER to play again', W / 2, 258);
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
