// How often do your fingers block? For every level gap (0 = same level, 5 = the foe is 5 levels higher). node rings.js
// The rule: a higher foe is always harder to block, a lower one is always easier, and nobody blocks everything at the same level (a wobble of 20 is a machine, 45 a grown-up, 60 a quick kid, 160 a beginner).
const S=require('./giants'),{load}=require('./lib');const X=load(['data.js','fruits.js','battlecore.js'],'BattleCore,ringFor,skillRing,RING,TRICKS');
const sds=[20,25,30,35,40,45,50,60,80,100,130,160],gaps=[-5,-3,-1,0,1,3,5],cls=['slam','sway','flare','drift','bounce','zap','dash','blink','bloom'];
console.log('finger  aim   ring | block % at gap '+gaps.map(g=>String(g).padStart(5)).join(''));
for(const sd of sds){const aim=S.aimOf(sd),k=X.skillRing(aim,false);
 const row=gaps.map(g=>{const r=X.ringFor(g),t={perfect:X.RING.perfect*r.size*k,good:X.RING.good*r.size*k},ms=Math.max(340,820*r.quick);const p=tr=>{const o=S.odds(S.hand(sd,ms*(tr&&X.TRICKS[tr].time||1),tr),t);return 1-o[0];};const q=r.tricks;return 100*((1-q)*p(null)+q*cls.reduce((s,c)=>s+p(c),0)/cls.length);});
 if(row.some((v,i)=>i&&v>=row[i-1])||row[gaps.indexOf(0)]>(sd<35?98:88)){process.exitCode=1;console.log('  NOT RIGHT:');}
 console.log(String(sd).padStart(4)+'  '+aim.toFixed(3)+'  '+k.toFixed(2)+' |                '+row.map(v=>v.toFixed(0).padStart(5)).join(''));}
