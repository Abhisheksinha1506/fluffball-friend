'use strict';
const SIM = (() => {
  const D = DATA, R = D.ROOM;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function create() { return { phase: 'title', score: 0, msg: '', msgT: 0 }; }
  function start(s) {
    s.s = {
      time: 0, bond: 0, msg2: '',
      pet: {
        x: R.w / 2, y: R.h - 70, vx: 0, vy: 0,
        state: 'idle', stateT: 0, facing: 1,
        eyeX: 0, eyeY: 0, // pupil offset toward pointer
        calmT: 0, strokeT: 0, bellyT: 0,
        targetX: 0, targetY: 0, jumpY: 0, blink: 0,
        happy: 0,
      },
      pointer: { x: R.w / 2, y: R.h / 2, px: R.w / 2, py: R.h / 2, down: false, speed: 0 },
    };
    s.phase = 'play';
    toast(s, 'HELLO! I\'M YOUR FLUFFBALL');
  }
  function toast(s, m) { s.msg = m; s.msgT = 2.5; }
  function petBox(p) { return { x: p.x - D.PET.w / 2, y: p.y - D.PET.h / 2, w: D.PET.w, h: D.PET.h }; }
  function hitPet(s, x, y) {
    const b = petBox(s.s.pet);
    return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h;
  }

  function setState(s, st) {
    const p = s.s.pet;
    p.state = st; p.stateT = 0;
    if (st === 'evade' || st === 'dart') { p.vx = (p.x < s.s.pointer.x ? -1 : 1) * D.PET.speed * 1.6; }
    if (st === 'pounce') { p.targetX = s.s.pointer.x; p.targetY = s.s.pointer.y; }
    if (st === 'approach') { p.targetX = clamp(s.s.pointer.x, 40, R.w - 40); p.targetY = R.h - 70; }
    if (st === 'belly') { p.bellyT = D.TIMING.bellyWindow; }
  }

  function onTap(s, x, y) {
    const p = s.s.pet;
    // "grab" = very fast pointer movement handled in step; tap reactions:
    const onPet = hitPet(s, x, y);
    const highAir = y < R.h * 0.45;
    if (onPet) {
      // tap ON pet -> evade (but if belly-up and calm, it's a tickle attempt)
      if (p.state === 'belly' && p.bellyT > 0) { setState(s, 'tickle'); s.s.bond = Math.min(D.PET.bondMax, s.s.bond + D.TIMING.bondPerTickle); toast(s, 'TEE HEE!'); }
      else { setState(s, 'evade'); p.calmT = 0; }
    } else if (highAir) {
      setState(s, 'pounce'); p.calmT = 0;
    } else {
      setState(s, 'approach'); p.calmT = 0;
    }
  }

  function updatePointer(s, inp, dt) {
    const pt = s.s.pointer, p = s.s.pet;
    pt.px = pt.x; pt.py = pt.y;
    pt.x = inp.px ?? pt.x; pt.y = inp.py ?? pt.y;
    pt.down = !!inp.down;
    pt.speed = Math.hypot(pt.x - pt.px, pt.y - pt.py) / Math.max(dt, 0.001);
    // eyes always track pointer ("laser pointer kitten")
    const cx = p.x, cy = p.y - 8;
    const dx = pt.x - cx, dy = pt.y - cy, d = Math.hypot(dx, dy) || 1;
    const max = 5;
    p.eyeX += ((dx / d) * max - p.eyeX) * Math.min(1, dt * 10);
    p.eyeY += ((dy / d) * max - p.eyeY) * Math.min(1, dt * 10);
    // grab detection: fast movement across pet body while down or recent
    if (pt.down && pt.speed > 900 && hitPet(s, pt.x, pt.y) && !['evade', 'dart', 'tickle'].includes(p.state)) {
      setState(s, 'dart'); p.calmT = 0;
      toast(s, 'HEY!');
    }
    // stroking: pointer down, slow, over pet, pet calm-ish
    const overPet = hitPet(s, pt.x, pt.y);
    const gentle = pt.down && pt.speed < 300 && overPet;
    if (gentle && !['evade', 'dart', 'pounce', 'tickle'].includes(p.state)) {
      if (p.state === 'idle' || p.state === 'track' || p.state === 'calm' || p.state === 'stroke' || p.state === 'approach') {
        if (p.state !== 'stroke') setState(s, 'stroke');
        p.strokeT += dt;
        if (p.strokeT >= D.TIMING.strokeNeed && p.state === 'stroke') {
          setState(s, 'belly'); s.s.bond = Math.min(D.PET.bondMax, s.s.bond + 2);
          toast(s, 'BELLY RUBS!');
        }
      }
    } else if (p.state === 'stroke') {
      setState(s, 'idle'); p.strokeT = 0;
    }
  }

  function updatePet(s, dt) {
    const p = s.s.pet, pt = s.s.pointer;
    p.stateT += dt;
    if (p.blink > 0) p.blink -= dt;
    if (p.happy > 0) p.happy -= dt;
    // calm timer: resets on any tap/action
    if (!['evade', 'dart', 'pounce', 'tickle', 'approach', 'bounce', 'stroke', 'belly'].includes(p.state)) {
      p.calmT += dt;
    } else p.calmT = 0;
    if (p.state === 'calm' && p.calmT > 0) {} // handled below

    switch (p.state) {
      case 'idle':
      case 'track': {
        // settle: breathing, occasional blink; after calmTime -> 'calm'
        if (p.calmT > D.TIMING.calmTime && p.state === 'idle') { p.state = 'calm'; p.stateT = 0; }
        // drift toward pointer x slowly when idle+calm (curiosity)
        if (p.state === 'calm') {
          const dx = pt.x - p.x;
          if (Math.abs(dx) > 60) p.x += clamp(dx * 0.4, -30, 30) * dt * 4;
        }
        break;
      }
      case 'approach': {
        const dx = p.targetX - p.x, dy = (R.h - 70) - p.y;
        p.x += clamp(dx, -1, 1) * D.PET.speed * dt;
        if (Math.abs(dx) < 12 || p.stateT > 2.5) { setState(s, 'bounce'); s.s.bond = Math.min(D.PET.bondMax, s.s.bond + D.TIMING.bondPerBounce); }
        break;
      }
      case 'bounce': {
        // little hops in place
        p.jumpY = Math.abs(Math.sin(p.stateT * 10)) * 26;
        if (p.stateT > D.TIMING.bounceTime) { p.jumpY = 0; setState(s, 'calm'); }
        break;
      }
      case 'evade':
      case 'dart': {
        p.x += p.vx * dt;
        if (p.x < 50 || p.x > R.w - 50) p.vx *= -1;
        if (p.stateT > (p.state === 'dart' ? D.TIMING.dartTime : 0.9)) { p.vx = 0; setState(s, 'calm'); }
        break;
      }
      case 'pounce': {
        const dx = p.targetX - p.x, dy = p.targetY - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const sp = 320;
        p.x += (dx / d) * sp * dt; p.y += (dy / d) * sp * dt;
        p.jumpY = Math.abs(Math.sin(p.stateT * 12)) * 30;
        if (d < 30 || p.stateT > D.TIMING.pounceTime) { p.jumpY = 0; p.y = R.h - 70; setState(s, 'calm'); }
        break;
      }
      case 'stroke': break; // handled in pointer update
      case 'belly': {
        // lie on back; if pointer leaves or timer ends -> idle
        p.bellyT -= dt;
        if (p.bellyT <= 0) setState(s, 'idle');
        break;
      }
      case 'tickle': {
        p.happy = 1.2;
        if (p.stateT > 1.0) setState(s, 'belly'); // stays up for more
        break;
      }
      case 'calm': {
        // gentle idle; blink
        if (Math.random() < dt * 0.5) p.blink = 0.15;
        break;
      }
    }
    p.x = clamp(p.x, 50, R.w - 50);
    if (p.state !== 'pounce') p.y = R.h - 70;
    p.facing = pt.x > p.x ? 1 : -1;
  }

  function step(s, inp, dt) {
    dt = Math.min(dt, 0.05);
    if (s.phase === 'title') return;
    const st = s.s;
    if (s.phase === 'win') { if (s.msgT > 0 && s.msgT < 900) s.msgT -= dt; return; }
    st.time += dt;
    // tap events injected as inp.tap = {x,y}
    if (inp.tap) { onTap(s, inp.tap.x, inp.tap.y); inp.tap = null; }
    updatePointer(s, inp, dt);
    updatePet(s, dt);
    // win: bond maxed = BEST FRIENDS
    if (st.bond >= D.PET.bondMax && s.phase === 'play') {
      s.phase = 'win'; toast(s, 'BEST FRIENDS!'); s.msgT = 999;
    }
    if (s.msgT > 0 && s.msgT < 900) s.msgT -= dt;
  }
  return { create, start, step };
})();
if (typeof module !== 'undefined') module.exports = SIM;
