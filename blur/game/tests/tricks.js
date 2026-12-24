// A picture of every ring trick, step by step. node tricks.js [name ...]
const D=require('./drive'),S=require('./saves');(async()=>{const g=await D.open({w:1000,h:700,save:S.at('forest',2000,400)});const{p}=g;await p.locator('.go').first().click();await g.ready();
await p.evaluate(()=>{G.flags.learned=true;const w=World.now;w.scene.launch('Battle',{foe:makeCreature('dewdrop',5),start:'normal',team:G.team,bg:'forest',key:null});w.scene.pause();});
await p.waitForFunction(()=>window.Battle&&Battle.now&&Battle.now.pick,null,{timeout:30000});
const names=process.argv.length>2?process.argv.slice(2):['none',...await p.evaluate(()=>Object.keys(TRICKS))];const box=await p.evaluate(()=>{const a=Battle.now.a,r=clampN(a.h*0.34,34,84)*3.05;return{x:a.hx-r,y:a.hy-a.h*0.5-r,width:2*r,height:2*r};});box.x=Math.max(0,box.x);box.y=Math.max(0,box.y);const L=[.1,.25,.4,.55,.7,.8,.88,.95,1,1.06];
for(const n of names){await p.evaluate(n=>{const b=Battle.now;let v=b.tnow;Object.defineProperty(b,'tnow',{configurable:true,get(){return b.fix==null?v:b.fix},set(x){v=x}});b.fix=null;b.ring(b.a,b.core.ringTime(900*((TRICKS[n]||{}).time||1)),'block',n==='none'?null:n);b.fix=b.timing.t0;},n);
 for(const[i,u]of L.entries()){await p.evaluate(u=>{const b=Battle.now;b.fix=b.timing.t0+u*b.timing.ms;},u);await p.waitForTimeout(60);await g.shot(`trick-${n}-${i}`,{clip:box});}
 await p.evaluate(()=>{const b=Battle.now;b.fix=null;if(b.timing){b.timing.el.remove();b.timing=null;}b.ringG.clear();});}
console.log(names.join(' '),JSON.stringify(g.errs));await g.close();})().catch(e=>{console.log('FAILED',e.message.slice(0,400));process.exit(1)});
