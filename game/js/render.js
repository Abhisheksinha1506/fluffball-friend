'use strict';
const RENDER = (() => {
  const D = DATA, R = D.ROOM;
  let ctx;
  function init(cv) { ctx = cv.getContext('2d'); }

  function room(t) {
    // furnished room: warm walls, floor, window, couch, lamp, rug
    ctx.fillStyle = '#f5e6d3'; ctx.fillRect(0, 0, R.w, R.h - 90);       // wall
    ctx.fillStyle = '#c9a876'; ctx.fillRect(0, R.h - 90, R.w, 90);     // floor
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, R.h - 96, R.w, 6);      // baseboard
    // window with daylight
    ctx.fillStyle = '#b3e5fc'; ctx.fillRect(60, 50, 120, 90);
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 6;
    ctx.strokeRect(60, 50, 120, 90);
    ctx.beginPath(); ctx.moveTo(120, 50); ctx.lineTo(120, 140); ctx.moveTo(60, 95); ctx.lineTo(180, 95); ctx.stroke();
    // sun rays
    ctx.fillStyle = 'rgba(255,255,200,0.5)';
    ctx.beginPath(); ctx.moveTo(80, 60); ctx.lineTo(160, 110); ctx.lineTo(80, 140); ctx.closePath(); ctx.fill();
    // couch
    ctx.fillStyle = '#a1887f'; ctx.fillRect(400, 260, 180, 50);
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(390, 250, 200, 30); // back
    ctx.fillStyle = '#bcaaa4'; ctx.fillRect(410, 270, 70, 30); ctx.fillRect(510, 270, 60, 30); // cushions
    // lamp
    ctx.fillStyle = '#5d4037'; ctx.fillRect(330, 200, 6, 100);
    ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(333, 195, 18, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,213,79,0.15)'; ctx.beginPath(); ctx.arc(333, 195, 34 + Math.sin(t * 3) * 3, 0, 7); ctx.fill();
    // rug
    ctx.fillStyle = '#e1bee7'; ctx.beginPath(); ctx.ellipse(R.w / 2, R.h - 60, 180, 26, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ce93d8'; ctx.beginPath(); ctx.ellipse(R.w / 2, R.h - 60, 140, 18, 0, 0, 7); ctx.fill();
    // plant
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(20, 230, 30, 60);
    ctx.fillStyle = '#43a047'; ctx.beginPath(); ctx.arc(35, 215, 24, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(20, 225, 16, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(52, 225, 16, 0, 7); ctx.fill();
  }

  function pet(s) {
    const p = s.s.pet, st = s.s;
    const belly = p.state === 'belly' || p.state === 'tickle';
    const squash = p.state === 'bounce' ? 1 - Math.abs(Math.sin(p.stateT * 10)) * 0.15 : 1;
    ctx.save();
    ctx.translate(p.x, p.y - p.jumpY);
    ctx.scale(p.facing, 1);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(0, p.jumpY + D.PET.h / 2 + 6, D.PET.w / 2.2, 8, 0, 0, 7); ctx.fill();
    // body
    const bodyY = belly ? 14 : 0;
    ctx.fillStyle = p.happy > 0 ? '#ffe082' : '#ffcc80';
    ctx.beginPath(); ctx.ellipse(0, bodyY, D.PET.w / 2, (belly ? D.PET.h * 0.42 : D.PET.h / 2) * squash, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e6a86b'; ctx.lineWidth = 2; ctx.stroke();
    // ears/horns (pet-like tufts)
    ctx.fillStyle = '#ffcc80';
    ctx.beginPath(); ctx.moveTo(-14, -D.PET.h / 2 + bodyY); ctx.lineTo(-8, -D.PET.h / 2 - 14 + bodyY); ctx.lineTo(-2, -D.PET.h / 2 + bodyY); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(14, -D.PET.h / 2 + bodyY); ctx.lineTo(8, -D.PET.h / 2 - 14 + bodyY); ctx.lineTo(2, -D.PET.h / 2 + bodyY); ctx.closePath(); ctx.fill();
    // belly patch
    if (belly) {
      ctx.fillStyle = '#fff8e1'; ctx.beginPath(); ctx.ellipse(0, 18, 26, 12, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#e6a86b'; ctx.stroke();
    }
    // eyes — big, tracking pointer
    const eyeY = -6 + bodyY * 0.4;
    const lookX = p.eyeX * (p.facing === 1 ? 1 : -1) * 0 + p.eyeX; // pupil offset in facing space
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
    // state indicator icons
    ctx.restore();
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
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, R.h - 40, R.w, 28);
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
      ctx.fillText(s.msg, R.w / 2, R.h - 21);
    }
  }
  function hud(s) {
    const st = s.s;
    ctx.fillStyle = 'rgba(60,40,20,0.85)'; ctx.fillRect(0, 0, R.w, 34);
    ctx.fillStyle = '#ffcc80'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'left';
    ctx.fillText('FLUFFBALL', 10, 14);
    ctx.fillStyle = '#b0bec5'; ctx.font = '10px monospace';
    const labels = { idle: 'idling', track: 'watching you', calm: 'calm', approach: 'coming over!', bounce: 'so bouncy', evade: 'eek!', pounce: 'pouncing!', stroke: 'mm, pets...', belly: 'belly up!', tickle: 'tee hee!', dart: 'darting!', sleep: 'zzz' };
    ctx.fillText(labels[st.pet.state] || st.pet.state, 10, 27);
    // bond meter
    ctx.fillStyle = '#5d4037'; ctx.fillRect(R.w - 180, 10, 160, 14);
    ctx.fillStyle = '#ff7043'; ctx.fillRect(R.w - 180, 10, 160 * (st.bond / D.PET.bondMax), 14);
    ctx.fillStyle = '#fff'; ctx.font = '9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`BOND ${Math.floor(st.bond)}/${D.PET.bondMax}`, R.w - 100, 21);
  }
  return { init, draw };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
