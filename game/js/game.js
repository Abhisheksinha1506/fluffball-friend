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
    RENDER.title();
  }
  function overlay() {
    RENDER.overlay(s.s ? s.s.bond : 0);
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
