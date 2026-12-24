// A robot plays the story from "New game", only following the gold arrow. node play.js <speed> <maxSeconds> <skill> [seedTag] [plan]
const {bot}=require('./bot');const [,,speed='3',max='540',skill='mix',tag='a',plan='smart']=process.argv;
(async()=>{const g=await require('./drive').open({w:900,h:560,save:process.env.FROM?require('./saves')[process.env.FROM]():undefined});const{p,shot,wait}=g;const t0=Date.now();const say=(...a)=>console.log('['+tag+' '+Math.round((Date.now()-t0)/1000)+'s]',...a);try{
await p.locator('.go').first().click();await g.ready();
await p.evaluate(([K,TRAIN])=>{ // fast-forward: run the same small steps, just more of them
  const U=World.prototype.update;World.prototype.update=function(t,ms){for(let i=0;i<K;i++)U.call(this,t,Math.min(ms,34));};World.now.sys.sceneUpdate=World.prototype.update;
  const V=Battle.prototype.update,C=Battle.prototype.create;Battle.prototype.create=function(){C.call(this);this.sys.sceneUpdate=Battle.prototype.update;this.time.timeScale=K;this.stop=()=>{};this.tweens.timeScale=K;};Battle.prototype.update=function(t,ms){for(let i=0;i<K;i++)V.call(this,t,Math.min(ms,34));};
  Battle.prototype.clock=function(){return this.tnow;};
  window.__think=60;window.__train=TRAIN;window.__stat={fights:0,won:0,friend:0,lost:0,ran:0,how:{},hits:0,walk:0,stuck:0};
  const F=World.prototype.fight;World.prototype.fight=function(w,how){if(!this.busy){__stat.fights++;__stat.how[how]=(__stat.how[how]||0)+1;}return F.call(this,w,how);};
  const B=World.prototype.back;World.prototype.back=function(r){__stat[{friend:'friend',beat:'won',lost:'lost',run:'ran'}[r.how]]++;return B.call(this,r);};
  // ---- walking brain: find a way through the wall grid, then steer
  const S=20;let path=null,goalKey='',dir={x:0,y:0,len:0},stuckT=0,lastX=0,lastY=0,pressT=0;
  const find=(w,tx,ty)=>{const n=w.nav,W=Math.ceil(w.map.w/S),H=Math.ceil(w.map.h/S),ok=(x,y)=>{const X=x*S+S/2,Y=y*S+S/2;return n.free(X,Y,13)&&!w.exits.some(e=>X>e.x0-14&&X<e.x1+14&&Y>e.y0-14&&Y<e.y1+14&&!(tx>e.x0-60&&tx<e.x1+60&&ty>e.y0-60&&ty<e.y1+60));};const sx=Math.floor(w.hero.x/S),sy=Math.floor(w.hero.y/S);let gx=Math.floor(tx/S),gy=Math.floor(ty/S);
    const from=new Int32Array(W*H).fill(-1),q=[sy*W+sx];from[q[0]]=q[0];let best=q[0],bd=1e9;for(let i=0;i<q.length;i++){const c=q[i],x=c%W,y=(c-x)/W,d=Math.hypot(x-gx,y-gy);if(d<bd){bd=d;best=c;}if(d<1)break;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H)continue;const k=Y*W+X;if(from[k]>=0||!ok(X,Y)||(a&&b&&(!ok(x+a,y)||!ok(x,y+b))))continue;from[k]=c;q.push(k);}}
    const out=[];for(let c=best;from[c]!==c;c=from[c])out.unshift({x:(c%W)*S+S/2,y:Math.floor(c/W)*S+S/2});return out;};
  Pad.vec=()=>dir;
  setInterval(()=>{const w=World.now;if(!w||!w.hero||w.busy||!w.sys.isActive()){dir={x:0,y:0,len:0};return;}
    if(UI.open==='talk'||UI.open==='ask'){const b=document.querySelector('#talk button');if(b)b.click();else{const t=document.querySelector('#talk');t&&t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));t&&t.click();}return;}
    if(UI.open){const b=document.querySelector('#card .btn, #sheet .x');if(b)b.click();else UI.close&&UI.close();return;}
    if(window.__train==='three'){const L=[...G.team].sort((a,b)=>b.lvl-a.lvl).slice(0,3),boss=/Purple|king/i.test(Goals.now().text),c=L.filter(c=>c.hp>maxHpFor(c)*.5).sort((a,b)=>boss?b.lvl-a.lvl:a.lvl-b.lvl)[0],i=G.team.indexOf(c);if(i>0){G.team.splice(i,1);G.team.unshift(c);w.crewChanged();}}
    const h=w.hero,T=w.target;let tx,ty,wild=null;
    const hp=G.team.reduce((s,c)=>s+c.hp,0)/Math.max(1,G.team.reduce((s,c)=>s+maxHpFor(c),0));
    window.__heal=G.team.length>0&&(hp<0.4||(window.__heal&&hp<0.95));
    if(window.__heal&&G.metKichu&&w.mapId!=='church'){const H={forest:[POND.x,POND.y],desert:[DESERT_OASIS.x,DESERT_OASIS.y]}[w.mapId];if(H){tx=H[0];ty=H[1];}else{const e=MAPS[w.mapId].exits[0];tx=e.x;ty=e.y;}}
    else if(T){tx=T.w?T.w.x:T.x;ty=T.w?T.w.y:T.y;wild=T.w;if(T.vague){const b=Goals.now().blur,q=w.wilds.find(q=>q.id===b);if(q&&q.d<700){tx=q.x;ty=q.y;if(q.touch||q.rock)wild=q;}}}else {dir={x:0,y:0,len:0};return;}
    const d=Math.hypot(tx-h.x,ty-h.y);
    if(w.near&&performance.now()-pressT>400&&!window.__heal&&(d<110||w.near.glow)){pressT=performance.now();w.press();return;}
    if(wild&&wild.d<125&&performance.now()-pressT>300){dir={x:(tx-h.x)/d,y:(ty-h.y)/d,len:1};w.dir={x:dir.x,y:dir.y};pressT=performance.now();w.press();return;}
    const key=w.mapId+Math.round(tx/40)+','+Math.round(ty/40);if(key!==goalKey||!path||!path.length){goalKey=key;path=find(w,tx,ty);}
    while(path.length>1&&Math.hypot(path[0].x-h.x,path[0].y-h.y)<24)path.shift();
    const q=path.length>1||d>40?(path[0]||{x:tx,y:ty}):{x:tx,y:ty};const dx=q.x-h.x,dy=q.y-h.y,l=Math.hypot(dx,dy)||1;dir={x:dx/l,y:dy/l,len:1};
    if(path.length===1&&l<24)path=[];
    if(Math.hypot(h.x-lastX,h.y-lastY)<1.5){if(++stuckT>40){stuckT=0;__stat.stuck++;path=null;goalKey='';const a=Math.random()*6.28;h.x+=0;dir={x:Math.cos(a),y:Math.sin(a),len:1};}}else stuckT=0;lastX=h.x;lastY=h.y;
  },40);
},[+speed,process.env.TRAIN||'lead']);
await bot(p,skill,plan);let goal='',lastChange=Date.now();
while((Date.now()-t0)/1000<+max){await wait(1000);
  const s=await p.evaluate(()=>{const g=Goals.now();return{goal:g.text+(g.need?' '+g.n+'/'+g.need:''),all:!!g.all,map:World.now&&World.now.mapId,x:World.now&&World.now.hero&&Math.round(World.now.hero.x),y:World.now&&World.now.hero&&Math.round(World.now.hero.y),team:G.team.map(c=>c.id+c.lvl).join(' '),stat:JSON.stringify(__stat),open:UI.open,battle:!!Battle.now};});
  if(s.goal!==goal){goal=s.goal;lastChange=Date.now();say(s.goal,'|',s.map,s.x+','+s.y,'|',s.team,'|',s.stat);}
  if(s.all&&!process.env.KEEP)break;
  if(Date.now()-lastChange>150000){say('NO PROGRESS',JSON.stringify(s));await shot('stuck-'+tag);break;}
}
await shot('end-'+tag);say('END',JSON.stringify(await p.evaluate(()=>({goal:Goals.now().text,team:G.team.map(c=>c.id+' L'+c.lvl),heroes:G.heroes,blurs:Object.keys(G.befriended),quests:Object.keys(G.quests).filter(q=>G.quests[q].done),stat:__stat,inv:G.inv}))));
}catch(e){process.exitCode=1;say('FAILED',e.message.split('\n')[0]);await shot('fail-'+tag);}finally{if(g.errs.length)process.exitCode=1;say('rings: '+JSON.stringify(await p.evaluate(()=>({...window.__rings,tricks:window.__tricks,aim:G.flags.aim})).catch(()=>0)));say('errors:',JSON.stringify(g.errs.slice(0,8)));await g.close();}})();
