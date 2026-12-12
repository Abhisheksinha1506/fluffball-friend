'use strict';
// idle sitting, eye-tracking of touch point ("laser pointer with a
// kitten"), floor tap near pet -> approach+bounce, tap on pet ->
// evade, high-air tap -> pounce, calm-down period, stroking ->
// belly roll, tummy tickle, grab -> dart away. No enemies, no fail
const DATA = (() => {
  const ROOM = { w: 640, h: 400 };
  const PET = {
    x: 320, y: 330, w: 90, h: 60, speed: 120,
    states: ['idle', 'track', 'approach', 'bounce', 'evade', 'pounce',
             'calm', 'stroke', 'belly', 'tickle', 'dart', 'sleep'],
    bondMax: 100,
  };
  // mood gates affectionate behaviors: pet must be calm before stroking works
  const TIMING = {
    calmTime: 1.2,      // seconds of no taps before 'calm'
    strokeNeed: 1.6,    // seconds of gentle stroking to earn belly roll
    bellyWindow: 4.0,   // seconds belly stays up for tickle
    dartTime: 0.7,
    bounceTime: 0.9,
    pounceTime: 0.8,
    bondPerPet: 6, bondPerTickle: 10, bondPerBounce: 2,
  };
  return { ROOM, PET, TIMING };
})();
if (typeof module !== 'undefined') module.exports = DATA;
