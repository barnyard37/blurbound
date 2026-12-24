// the dungeon tricks: node dungeons.js bowls|secrets|temple [pc|phone]
const S=require('./saves');const sizes={pc:{w:1100,h:660},phone:{w:390,h:780,dpr:1,touch:true}};const what=process.argv[2],tag=process.argv[3]||'pc';
const flags={theEnd:true,ended:true,learned:true,sawForest:true,wonOne:true,sawUndercroft:true,sawTemple:true,sawCave:true};
const done={berryrun:{accepted:true,done:true},farmpests:{accepted:true,done:true}};const all={};['kichu','chu','clif','glider','zip','shadowmouse','purple','bichu'].forEach(b=>all[b]=true);
const team=[S.c('kichu',14),S.c('clif',13),S.c('zip',13)];
const save={bowls:()=>S.at('dungeon',undefined,undefined,{flags,team,befriended:{kichu:true,clif:true,zip:true},quests:{...done,lightbelow:{accepted:true,startAt:0}}}),secrets:()=>S.at('dungeon',undefined,undefined,{flags,team,befriended:{kichu:true,clif:true,zip:true},quests:{...done,lightbelow:{accepted:true,startAt:0}}}),temple:()=>S.at('temple',undefined,undefined,{flags:{...flags,'beat-purple':true},team,befriended:all,heroes:['graham','foxtrot','foxpool','roo','joey'],quests:{...done,lightbelow:{accepted:true,done:true},desertheat:{accepted:true,done:true}}})}[what]();
(async()=>{const g=await require('./drive').open({...sizes[tag],save});const{p,shot,wait}=g;const say=(...a)=>console.log(what,...a);
const go=(x,y)=>p.evaluate(([x,y])=>{const w=World.now;w.wilds.forEach(q=>{if(!q.key)q.destroy();});const n=w.nav.nudge(x*SQ,y*SQ,12);w.hero.x=n.x;w.hero.y=n.y;w.vx=w.vy=0;w.crewChanged(n.x,n.y);w.camera(1);},[x,y]);
const st=()=>p.evaluate(()=>{const w=World.now;return{goal:document.querySelector('#goal').innerText.replace(/\n/g,' '),near:w.near&&w.near.verb,busy:w.busy,gates:w.gates.filter(q=>!q.gone).length,open:UI.open,toasts:[...document.querySelectorAll('.toast')].map(t=>t.textContent),at:[+(w.hero.x/SQ).toFixed(1),+(w.hero.y/SQ).toFixed(1)]};});
const clear=async()=>{for(let k=0;k<14;k++){if(!(await p.evaluate(()=>UI.open)))return;await g.key('Space',50);await wait(330);}};
const leap=(x,y)=>p.evaluate(([x,y])=>{const w=World.now;w.dir={x,y};w.near=null;w.press();},[x,y]);
const reach=(x,y)=>p.evaluate(([x,y])=>{const w=World.now;w._flow=null;return w.wayTo(x*SQ,y*SQ).lost?false:true;},[x,y]);
try{await p.locator('.go').first().click();await g.ready();await wait(300);
if(what==='bowls'){
 say('start',JSON.stringify(await st()),'boss reachable?',await reach(48,20));
 let i=0;for(const b of [[26.4,13],[7.6,64.6]]){await go(...b);await wait(350);const n=(await st()).near;await g.key('Space',50);await wait(700);await shot(`e-${tag}-bowl${++i}`);say('bowl',i,'button',n,JSON.stringify(await st()));}
 await go(48,39.4);await wait(300);say('at the door',JSON.stringify(await st()));await g.key('Space',50);await wait(900);await shot(`e-${tag}-doorlook`);await clear();
 await go(80,20);await wait(350);await g.key('Space',50);await wait(1300);say('third lit',JSON.stringify(await st()));await shot(`e-${tag}-open1`);await wait(900);await shot(`e-${tag}-open2`);await wait(900);await shot(`e-${tag}-open3`);await p.waitForFunction(()=>!World.now.busy,null,{timeout:9000});await wait(200);
 say('after',JSON.stringify(await st()),'boss reachable?',await reach(48,20));await go(48,40);await wait(500);await shot(`e-${tag}-opened`);
 // beat the boss: the vault opens
 await p.evaluate(()=>{const w=World.now,q=w.wilds.find(x=>x.boss);w.hero.x=48*SQ;w.hero.y=20*SQ;w.busy='fight';w.foe=q;w.back({how:'beat'});});await wait(1200);say('boss beaten',JSON.stringify(await st()));
 await clear();
 await p.waitForFunction(()=>!World.now.busy&&World.now.gates.every(q=>q.gone),null,{timeout:12000});await wait(300);say('vault',JSON.stringify(await st()),'reachable?',await reach(48,8));await go(48,10);await wait(500);await shot(`e-${tag}-vault`);
}
if(what==='secrets'){
 await go(78.5,15.9);await wait(500);await shot(`e-${tag}-crack`);say('at the crack',JSON.stringify(await st()),'study reachable?',await reach(79,8));
 await leap(0,-1);await wait(900);await shot(`e-${tag}-crack2`);say('after pounce',JSON.stringify(await st()),'reachable?',await reach(79,8));
 await go(79.5,8.8);await wait(600);await shot(`e-${tag}-study`);say('inside',JSON.stringify(await st()));
 await go(16.4,61.4);await wait(300);const n0=await p.evaluate(()=>World.now.pots.length);await leap(0,-1);await wait(140);await shot(`e-${tag}-smash`);await wait(300);say('pots',n0,'->',await p.evaluate(()=>World.now.pots.length));
 await p.evaluate(()=>{World.now.travel('cave',startOf('cave').x,startOf('cave').y);});await p.waitForFunction(()=>World.now.mapId==='cave'&&!World.now.busy,null,{timeout:20000});await go(12,40.3);await wait(500);await shot(`e-${tag}-cavecrack`);await leap(0,-1);await wait(800);await go(9.4,30);await wait(500);await shot(`e-${tag}-cavesecret`);say('cave secret',JSON.stringify(await st()),await reach(9,30));
}
if(what==='temple'){
 const got=f=>p.waitForFunction(f=>G.flags[f],f,{timeout:6000}).then(()=>wait(150)).catch(()=>{process.exitCode=1;say('KEY NOT PICKED UP',f);});
 say('start',JSON.stringify(await st()),'king reachable?',await reach(48,34));
 await go(6.4,35);await got('key-lions');say('key 1',JSON.stringify(await st()));await go(60,8.2);await got('key-columns');say('key 2',JSON.stringify(await st()));
 await go(88.4,10.2);await wait(400);await shot(`e-${tag}-pots`);say('pot room',JSON.stringify(await st()));await p.evaluate(()=>{const w=World.now,q=w.pots.find(x=>x.key);w.hero.x=q.x-34;w.hero.y=q.y;});await leap(1,0);await wait(500);await shot(`e-${tag}-potkey`);say('pot smashed',JSON.stringify(await st()));await wait(500);await clear();await p.evaluate(()=>{const w=World.now,q=w.goldkeys[0];if(q){w.hero.x=q.x;w.hero.y=q.y+4;}});await got('key-pots');say('key 3',JSON.stringify(await st()));
 await go(48,50.2);await wait(500);await shot(`e-${tag}-golddoor`);await clear();say('gold door',JSON.stringify(await st()));await g.key('Space',50);await wait(2100);await shot(`e-${tag}-golddoor2`);await p.waitForFunction(()=>!World.now.busy,null,{timeout:9000});say('open',JSON.stringify(await st()),'king reachable?',await reach(48,34));
 await go(48,35.4);await wait(500);await shot(`e-${tag}-king`);
 await go(30.5,50);await wait(300);await leap(0,-1);await wait(900);await go(30.5,37);await wait(500);await shot(`e-${tag}-goldroom`);say('gold room',JSON.stringify(await st()));
 await p.evaluate(()=>{const w=World.now,q=w.wilds.find(x=>x.boss);w.hero.x=48*SQ;w.hero.y=34*SQ;w.busy='fight';w.foe=q;w.back({how:'beat'});});await wait(1900);await clear();await wait(900);await go(57,30);await wait(500);say('king beaten',JSON.stringify(await st()));await shot(`e-${tag}-kingchest`);
}
}catch(e){process.exitCode=1;say('FAILED',e.message.split('\n')[0]);await shot('fail-dungeons-'+what);}finally{if(g.errs.length)process.exitCode=1;say('errors:',JSON.stringify(g.errs.slice(0,6)));await g.close();}})();
