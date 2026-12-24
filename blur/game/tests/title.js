// title page, church, first talk and the first power card: node title.js pc|phone|land
const Z={pc:{w:1280,h:720},phone:{w:390,h:780,dpr:1,touch:true},land:{w:844,h:390,dpr:1,touch:true},mid:{w:700,h:760}};const size=process.argv[2]||'pc';
(async()=>{const g=await require('./drive').open(Z[size]);const{p,shot,wait}=g;try{
await wait(700);await shot('t-'+size+'-title');await p.locator('.go').first().click();await g.ready();await wait(900);await shot('t-'+size+'-church');
await p.evaluate(()=>{const w=World.now;w.hero.x=400;w.hero.y=330;});await wait(300);await p.evaluate(()=>World.now.press());await wait(900);await shot('t-'+size+'-talk');
for(let i=0;i<30;i++){const o=await p.evaluate(()=>UI.open);if(o==='card')break;if(o==='talk')await p.evaluate(()=>{document.querySelector('#talk').click();document.querySelector('#talk')&&document.querySelector('#talk').click();});await wait(160);}
await wait(700);await shot('t-'+size+'-power');console.log(size,await p.evaluate(()=>UI.open+' spirit '+G.spirit+' fruits '+myFruits().join()));
}catch(e){console.log(size,'FAILED',e.message.split('\n')[0]);await shot('fail-t0');}finally{if(g.errs.length)console.log(size,'errors:',g.errs.slice(0,6));await g.close();}})();
