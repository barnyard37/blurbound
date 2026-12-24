// beat rare Blurs, then see them come back (nap shortened by moving the clock)
const S=require('./saves');(async()=>{const g=await require('./drive').open({w:1000,h:640,save:S.at('forest',2000,1500,{flags:{learned:true,sawForest:true,wonOne:true,sawDungeon:true},team:[S.c('kichu',12),S.c('clif',11),S.c('zip',11)],befriended:{kichu:true,clif:true,zip:true,chu:true,glider:true},quests:{berryrun:{accepted:true,done:true},farmpests:{accepted:true,done:true},lightbelow:{accepted:true,done:true},desertheat:{accepted:true,done:true}}})});const{p,wait,shot}=g;try{
await p.locator('.go').first().click();await g.ready();
const st=()=>p.evaluate(()=>({goal:Goals.now().text+' '+Goals.now().blur,map:World.now.mapId,rares:World.now.wilds.filter(w=>w.key&&!w.gone).map(w=>w.key),nap:Object.keys(G.defeatedThisVisit)}));
console.log('start',JSON.stringify(await st()));
const beat=id=>p.evaluate(id=>{const w=World.now,q=w.wilds.find(x=>x.key===id);w.busy='fight';w.foe=q;w.back({how:'beat'});},id);
await beat('shadowmouse');await wait(900);console.log('beat shadowmouse',JSON.stringify(await st()));
await p.evaluate(()=>{const w=World.now,s=w.rares.find(s=>s.id==='shadowmouse');w.hero.x=s.x+120;w.hero.y=s.y;for(const k in G.defeatedThisVisit)G.defeatedThisVisit[k]-=46000;});await wait(2400);console.log('46s later',JSON.stringify(await st()));
await beat('shadowmouse');await wait(500);
await p.evaluate(()=>{const w=World.now;w.busy='travel';w.scene.restart({map:'dungeon'});});await p.waitForFunction(()=>World.now.mapId==='dungeon'&&!World.now.busy,null,{timeout:20000});await wait(400);console.log('dungeon',JSON.stringify(await st()));
await beat('purple');await wait(900);console.log('beat purple',JSON.stringify(await st()));
await p.evaluate(()=>{for(const k in G.defeatedThisVisit)G.defeatedThisVisit[k]-=46000;});await wait(2400);console.log('46s later',JSON.stringify(await st()));
await p.evaluate(()=>{const w=World.now,b=w.wilds.find(x=>x.boss);w.hero.x=b.x;w.hero.y=b.y+190;Pad.stick.y=-1;});await p.waitForFunction(()=>UI.open==='talk',null,{timeout:8000});await p.evaluate(()=>{Pad.stick.y=0;});await wait(1700);await shot('x-rematch');console.log('he says:',await p.evaluate(()=>document.querySelector('#talk .txt').textContent));
}catch(e){console.log('FAILED',e.message.split('\n')[0]);await shot('fail-nap');}finally{console.log('errors:',JSON.stringify(g.errs.slice(0,5)));await g.close();}})();
