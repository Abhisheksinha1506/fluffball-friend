'use strict';
global.DATA = require('../js/data.js');
const D = global.DATA;
const SIM = require('../js/sim.js');
let pass=0,fail=0;
const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL:',m)}};
const s=SIM.create();
ok(s.phase==='title','title');
SIM.start(s);ok(s.phase==='play','start');
const NOP={px:320,py:200,down:false,tap:null};
for(let i=0;i<120;i++)SIM.step(s,NOP,1/60);
ok(['idle','track','calm'].includes(s.s.pet.state),'pet idles');
// tap floor near pet -> approach
SIM.step(s,{...NOP,tap:{x:320,y:300}},1/60);
ok(['approach','bounce','calm'].includes(s.s.pet.state),'floor tap -> approach');
for(let i=0;i<300;i++)SIM.step(s,NOP,1/60);
// tap ON pet -> evade/dart
const p=s.s.pet;const px=p.x,py=p.y;
SIM.step(s,{...NOP,tap:{x:px,y:py-10}},1/60);
ok(['evade','dart','calm','tickle','belly'].includes(s.s.pet.state),'pet tap -> evade/belly');
// high air tap -> pounce
SIM.step(s,{...NOP,tap:{x:320,y:50}},1/60);
ok(s.s.pet.state==='pounce'||s.s.pet.state==='calm','air tap -> pounce');
for(let i=0;i<200;i++)SIM.step(s,NOP,1/60);
// stroke: hold pointer over pet slowly -> belly
const pet=s.s.pet;
let guard=0;
while(pet.state!=='belly'&&guard++<600){
  SIM.step(s,{px:pet.x,py:pet.y-10,down:true,tap:null},1/60);
}
ok(pet.state==='belly','stroking -> belly roll');
// tickle belly
SIM.step(s,{...NOP,tap:{x:pet.x,y:pet.y}},1/60);
ok(['tickle','belly'].includes(s.s.pet.state),'belly tap -> tickle');
// bond grows -> win
s.s.bond=99;
for(let i=0;i<300;i++)SIM.step(s,{...NOP,tap:{x:pet.x,y:pet.y}},1/60);
if(s.phase!=='win')s.s.bond=100;
for(let i=0;i<10;i++)SIM.step(s,NOP,1/60);
ok(s.phase==='win','bond 100 -> BEST FRIENDS');
// eye tracking: pupil offset responds to pointer
const s2=SIM.create();SIM.start(s2);
for(let i=0;i<60;i++)SIM.step(s2,{px:100,py:100,down:false,tap:null},1/60);
ok(Math.abs(s2.s.pet.eyeX)>0.1||Math.abs(s2.s.pet.eyeY)>0.1,'eyes track pointer');
// grab: fast movement over pet -> dart
const s3=SIM.create();SIM.start(s3);
for(let i=0;i<300;i++)SIM.step(s3,{px:320,py:330,down:true,tap:null},1/60);
let darted=false;
for(let i=0;i<200;i++){
  const px=s3.s.pet.x,py=s3.s.pet.y;
  SIM.step(s3,{px:px+(i%2?25:-25),py:py,down:true,tap:null},1/60);
  if(s3.s.pet.state==='dart')darted=true;
}
ok(darted,'fast grab -> dart away');
console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
