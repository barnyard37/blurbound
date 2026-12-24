const {Nav}=require('../js/nav.js');const assert=require('assert');
const n=new Nav(400,300,8);n.border(8);n.rect(200,150,80,40);n.circle(80,80,20);n.build();
// 1. never ends up inside a wall, whatever you push at it
let worst=1e9;for(let k=0;k<400;k++){const p=n.nudge(Math.random()*400,Math.random()*300,12);let a=Math.random()*7;for(let i=0;i<200;i++){a+=Math.random()-.5;const s=[3,6,15,31][k%4];n.move(p,Math.cos(a)*s,Math.sin(a)*s,12);worst=Math.min(worst,n.dist(p.x,p.y));}}
assert(worst>11,'got inside a wall: '+worst);
// 2. slides along a wall instead of stopping dead
const p={x:150,y:150-20-12.5};let x0=p.x;for(let i=0;i<30;i++)n.move(p,3,3,12);assert(p.x-x0>60,'stuck on wall, moved '+(p.x-x0));
// 3. slips round a corner you only clip a bit
const q={x:140,y:124};for(let i=0;i<40;i++)n.move(q,4,0,12);assert(q.x>270,'snagged on the corner at '+q.x);
// 4. pushing straight at a wall = standing still
const w={x:200,y:110};for(let i=0;i<40;i++)n.move(w,0,3,12);const y=w.y;n.move(w,0,3,12);assert(Math.abs(w.y-y)<.6,'jitters '+(w.y-y));
console.log('nav ok: closest anyone got to a wall =',worst.toFixed(2),'px (needs 12), slide',(p.x-x0).toFixed(0),'px, corner x',q.x.toFixed(0));
