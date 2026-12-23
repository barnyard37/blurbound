// Balance check for the new attacks and the Fruits of the Spirit. node battles.js N even|blurs|starts|boss|king|desert
const {load}=require('./lib');const X=load(['data.js','fruits.js','battlecore.js'],'BattleCore,FOE_MOVES,STAR_MAX,SPIRIT_FULL,FRUITS,fruitOf');
const N=+process.argv[2]||1500,WHAT=process.argv[3]||'all';
const HUMANS={'beginner':[.55,.35,.10],'average':[.30,.50,.20],'expert':[.06,.44,.50]},EASY={'beginner':[.18,.47,.35],'average':[.08,.37,.55],'expert':[.02,.18,.80]};
const roll=h=>{const r=Math.random();return r<h[0]?'miss':r<h[0]+h[1]?'good':'perfect'};
function pick(b,brain){
  const sk=X.SPECIES[b.me.id].skills.filter(s=>b.canUse(s));
  if(brain==='mash')return sk[0];
  if(brain==='random'){const all=[...sk,'KIND'];return all[Math.floor(Math.random()*all.length)];}
  if(brain==='friend')return'KIND';
  if(brain==='mix'&&!b.tooProud)return'KIND';           // fight until it is not proud, then be a friend
  const m=X.FOE_MOVES[b.foeStill?'still':b.foeDizzy?'dizzy':b.intent],has=fx=>sk.find(s=>X.SKILLS[s].fx===fx),hits=s=>X.SKILLS[s].hits||1;
  if(b.intent==='big'&&!b.guard&&(has('guard')||has('dodge')))return has('guard')||has('dodge');
  if((b.intent==='big'||b.foeCharged)&&has('stun')&&!b.stunWall)return has('stun');
  if(b.foeShield){const br=sk.find(s=>X.SKILLS[s].breaks);if(br)return br;}
  const atk=sk.filter(s=>X.SKILLS[s].power),kill=atk.filter(s=>b.estimate(s,'good')*hits(s)>=b.foeHp).sort((a,c)=>X.SKILLS[a].cost-X.SKILLS[c].cost)[0];if(kill)return kill;
  return atk.sort((a,c)=>b.estimate(c,'good')*hits(c)-b.estimate(a,'good')*hits(a))[0];
}
function fruit(b,brain,team){
  const can=f=>b.canFruit(f),danger=b.intent==='big'||b.foeCharged,low=b.me.hp<X.maxHpFor(b.me)*.4;
  if(can('kindness')&&(brain==='friend'||(brain==='mix'&&!b.tooProud)))return'kindness';
  if(can('love')&&(team.some(c=>c.hp<=0)||low))return'love';
  if(danger||low)for(const f of['peace','gentleness','faithfulness','patience'])if(can(f)&&!b.guard)return f;
  if(can('goodness')&&(b.foeShield||danger))return'goodness';
  if(can('joy')&&b.stars<=2)return'joy';
  if(can('patience')&&b.stars>=3)return'patience';
  for(const f of['goodness','selfcontrol','gentleness'])if(can(f))return f;
  return null;
}
function play(teamSpec,foeSpec,human,brain,o={}){
  X.G.hero=o.hero||'graham';const team=teamSpec.map(([i,l])=>X.makeCreature(i,l)),foe=X.makeCreature(...foeSpec);
  const fruits=['kindness',...team.map(c=>X.fruitOf(c.id)).filter(Boolean),...(o.fruits||[])];
  const b=new X.BattleCore({team,foe,hero:X.G.hero,start:o.start,boss:o.boss,fruits,spirit:o.nospirit?0:Math.floor(Math.random()*7)});let turns=0,ms=600,used=0;
  const g=()=>roll((b.focus>0?EASY:HUMANS)[human]);
  const foeGo=()=>{const p=b.foeTurn();ms+=450;const gs=[];if(X.FOE_MOVES[p.move].power)for(const r of p.rings){ms+=p.auto?300:r+380;const k=p.auto?'perfect':g();gs.push(k);b.foeHit(k);if(b.me.hp<=0)break;}else ms+=500;b.foeEnd(gs);
    if(b.me.hp<=0){const n=team.find(c=>c.hp>0);if(n){b.swap(n);b.swapped=false;ms+=700;}}};
  if(o.start==='ambush')foeGo();
  while(!b.over&&turns<80){turns++;ms+=900;
    if(o.assist&&!b.assistUsed&&turns>1){b.assist();ms+=900;if(b.over)break;}
    if(['smart','mix'].includes(brain)&&team.length>1&&!b.swapped){const q=c=>X.typeEff(X.SPECIES[c.id].cls,X.SPECIES[foe.id].cls)/X.typeEff(X.SPECIES[foe.id].cls,X.SPECIES[c.id].cls)*(c.hp/X.maxHpFor(c)>.3?1:.4);const best=team.filter(c=>c.hp>0).sort((a,c)=>q(c)-q(a))[0];if(q(best)>q(b.me)*1.2&&best!==b.me&&b.times===1){b.swap(best);ms+=600;}}
    if(b.ready&&!o.nospirit&&brain!=='mash'&&brain!=='random'){const f=fruit(b,brain,team);if(f){used++;ms+=1900;const r=b.useFruit(f);if(b.over)break;if(r.ends){foeGo();continue;}}}
    const a=pick(b,brain);
    if(a==='KIND'){ms+=1250;b.befriend(g());}
    else{const p=b.begin(a),gs=[];if(p.power)for(const r of p.rings){ms+=r+350;const k=g();gs.push(k);b.hit(a,k);if(b.foeHp<=0)break;}else ms+=600;b.finish(a,gs);}
    if(b.over)break;foeGo();}
  return{how:b.over||'stuck',turns,ms,used,lost:1-team.reduce((s,c)=>s+c.hp,0)/team.reduce((s,c)=>s+X.maxHpFor(c),0)};}
const row=(label,t,f,human,brain,o={})=>{let w=0,fr=0,T=0,M=0,L=0,U=0;for(let i=0;i<N;i++){const foe=Array.isArray(f[0])?f[Math.floor(Math.random()*f.length)]:f,r=play(t,foe,human,brain,o);if(r.how==='beat'||r.how==='friend')w++;if(r.how==='friend')fr++;T+=r.turns;M+=r.ms;L+=r.lost;U+=r.used;}
  console.log(label.padEnd(34),(human+' / '+brain+(o.nospirit?' no spirit':'')).padEnd(28),`win ${(100*w/N).toFixed(0).padStart(3)}%  friend ${(100*fr/N).toFixed(0).padStart(3)}%  turns ${(T/N).toFixed(1).padStart(4)}  ${(M/N/1000).toFixed(0).padStart(3)}s  health lost ${(100*L/N).toFixed(0).padStart(3)}%  fruits ${(U/N).toFixed(1)}`);};
module.exports={X,play,row};
if(require.main===module){const c=(ids,l)=>ids.map(i=>[i,l]),on=k=>WHAT==='all'||WHAT===k,HS=['beginner','average','expert'];
 if(on('even')){for(const h of HS)row('first steps: Kichu 5 v forest 3',[['kichu',5]],c(X.FOREST_COMMONS,3),h,'smart');for(const b of['mash','random','smart','friend'])for(const h of HS)row('Kichu 5 v forest 5',[['kichu',5]],c(X.FOREST_COMMONS,5),h,b);for(const h of HS)row('Kichu 5 v forest 5',[['kichu',5]],c(X.FOREST_COMMONS,5),h,'smart',{nospirit:1});}
 if(on('blurs'))for(const[f,l]of[['chu',4],['clif',6],['glider',6],['zip',7],['shadowmouse',7]])for(const b of['smart','friend'])for(const h of['beginner','average'])row(`Kichu 6 + Pip 5 v ${f} ${l}`,[['kichu',6],['pip',5]],[f,l],h,b);
 if(on('starts'))for(const id of['kichu','chu','glider','zip','shadowmouse','clif','purple','bichu'])for(const h of['beginner','average'])row(`${id} 7 v forest 7`,[[id,7]],c(X.FOREST_COMMONS,7),h,'smart',{nospirit:1});
 if(on('boss')){const T=[['kichu',11],['clif',9],['zip',8]];for(const b of['smart','mix','mash','friend'])for(const h of HS)row('Kichu 11 Clif 9 Zip 8 v PURPLE 12',T,['purple',12],h,b,{assist:b!=='mash'});row('  Kichu 9 alone',[['kichu',9]],['purple',12],'average','smart',{assist:1});}
 if(on('desert')){for(const h of HS)row('Lv10 trio v desert 10',[['kichu',10],['glider',9],['clif',9]],c(X.DESERT_COMMONS,10),h,'smart');for(const h of HS)row('Lv11 trio v BICHU 12',[['kichu',11],['shadowmouse',10],['clif',10]],['bichu',12],h,'smart',{assist:1});}
 if(on('king'))for(const h of HS)row('Lv14 trio v KING FLAREWING 18',[['kichu',14],['shadowmouse',12],['clif',12]],['flarewing',18],h,'smart',{assist:1,boss:true,fruits:['love','peace','joy']});
}
