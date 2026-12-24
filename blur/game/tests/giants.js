// How hard are the giants? Thousands of practice fights by pretend kids. node giants.js N [giant,giant] [quick]
//   kid  = makes a smart choice 6 times out of 10, else just picks something | timing: beginner, average, expert
const {load}=require('./lib');const X=load(['data.js','fruits.js','battlecore.js'],'BattleCore,giantSize,ringFor,TRICKS,RING,skillRing,AIM_START,FOE_MOVES,STAR_MAX,SPIRIT_FULL,FRUITS,fruitOf,ARMOR,GIANTS,GIANT_SNACKS,ITEMS,PREF:typeof PREF==="undefined"?{}:PREF');
// real fingers: a press lands a bit early or late. wobble = how much (in 1/1000 of a second). 60 = quick kid, 110 = so-so, 200 = beginner
const erf=x=>{const t=1/(1+.3275911*x);return 1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);},P=(w,sd)=>erf(w/(sd*Math.SQRT2)),odds=(sd,t)=>{const p=P(t.perfect,sd),q=P(t.good,sd);return[1-q,q-p,p];};
// a quick ring is harder to time, and so is a ring that plays a trick
const hand=(sd,ms,trick)=>sd*(1+.35*Math.max(0,(800-ms)/800))*(trick?X.TRICKS[trick].foxy:1);
// the score the game keeps about you (Aim in battle.js): plain rings only, 1 for a press within 70, a half within 160
const aimOf=(sd,e=1)=>{const o=odds(hand(sd,e>1?900:700),{perfect:70*e,good:160*e});return o[1]*.5+o[2];};
// the grade of one press. easy = SELF-CONTROL is on. miss = how many you missed in a row (then the ring gets kinder, but not with giants)
const press=(b,sd,ms,trick,miss=0)=>{if(b.easy)ms*=1.3;const t=b.target,e=(b.focus>0?1.9:1)*(b.easy?1.5:1),k=b.giant?0:Math.min(3,miss);return roll(odds(hand(sd,ms*(b.focus>0?1.6:1),trick),{perfect:(t.perfect+k*10)*e,good:(t.good+k*20)*e}));};
const KIDS={beginner:160,average:100,expert:60,grownup:45},wobble=h=>typeof h==='number'?h:(KIDS[h]||50+Math.random()*130);   // 'any' = a different kid every time
const roll=h=>{const r=Math.random();return r<h[0]?'miss':r<h[0]+h[1]?'good':'perfect'},any=a=>a[Math.floor(Math.random()*a.length)],R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const POOL={15:['chu','glider','zip','shadowmouse','clif','leaflet','pebblit','mossling','buzzlet','dewdrop','emberling','purple'],20:['chu','glider','zip','shadowmouse','clif','purple','bichu','leaflet','hornling','gargoylit','pricklet','emberling','dewdrop'],25:['chu','glider','zip','shadowmouse','clif','purple','bichu','leaflet','hornling','gargoylit','pricklet','flarewing','miragepup','buzzlet','dewdrop']};
// a normal team: the door just opened, so the three strongest are the door's level on average. One star and two helpers, or three equal ones: everything happens
const trio=N=>{for(;;){const a=N+R(0,5),b=N+R(-3,2),c=3*N+R(0,1)-a-b;if(b<=a&&c<=b&&c>=Math.max(3,N-6))return[a,b,c];}};
const team=(N,n,door)=>{const p=(POOL[door]||POOL[door<=15?15:(door<=19?20:25)]).slice(),pick=()=>p.splice(R(0,p.length-1),1)[0],L=trio(N);while(L.length<n)L.push(Math.max(3,L[2]-R(0,5)));return L.map((l,k)=>X.makeCreature(k===0&&Math.random()<.7?'kichu':pick(),l));};
// pick the MIGHTY THREE: most kids just take the highest levels. A planner looks at who hits hard, too
const mighty=(T,gid,o={})=>{const q=c=>c.lvl+(o.plan?8*(X.typeEff(X.SPECIES[c.id].cls,X.SPECIES[gid].cls)-X.typeEff(X.SPECIES[gid].cls,X.SPECIES[c.id].cls)):0)+Math.random()*.5;return T.slice().sort((a,b)=>q(b)-q(a)).slice(0,o.max||3);};
function smart(b){const sk=X.SPECIES[b.me.id].skills.filter(s=>b.canUse(s)),has=fx=>sk.find(s=>X.SKILLS[s].fx===fx),hits=s=>X.SKILLS[s].hits||1;
  if(b.intent==='big'&&!b.guard&&(has('guard')||has('dodge')))return has('guard')||has('dodge');
  if((b.intent==='big'||b.foeCharged||b.intent==='graze')&&has('stun')&&!b.stunWall)return has('stun');
  if(b.foeShield){const br=sk.find(s=>X.SKILLS[s].breaks);if(br)return br;const free=sk.find(s=>!X.SKILLS[s].cost);return free;}
  const atk=sk.filter(s=>X.SKILLS[s].power),kill=atk.filter(s=>b.estimate(s,'good')*hits(s)>=b.foeHp).sort((a,c)=>X.SKILLS[a].cost-X.SKILLS[c].cost)[0];if(kill)return kill;
  return atk.sort((a,c)=>b.estimate(c,'good')*hits(c)-b.estimate(a,'good')*hits(a))[0];}
// a real planner: thinks one step ahead. How much does this move hurt it, and how much hurt does it save my team?
function planner(b){const pool=b.team.reduce((q,c)=>q+c.hp,0)+40,F=X.FOE_MOVES,avg=.525,quiet=b.foeStill>0||b.foeDizzy>0,m=F[quiet?'still':b.intent],inc=m.power&&!b.guard&&!(b.dodge>0)?b.foeEstimate(b.intent)*(m.rings||[]).length*avg:0,big=b.foeEstimate('big')*avg,h=b.habit(),next=h[(b.step+1)%h.length];
  const val=s=>{const k=X.SKILLS[s],n=k.hits||1;let v=k.power?b.estimate(s,'good')*n/b.foeMax:0;const cap=Math.min(inc,b.me.hp*1.15);
    if(k.fx==='guard'||k.fx==='dodge')v+=cap/pool+.012;if(k.fx==='stun'&&!b.stunWall)v+=.65*((b.foeCharged||b.intent==='big'?big:0)+(b.intent==='charge'?0:(b.intent==='big'?0:cap)))/pool+(b.intent==='graze'?.06:0);
    if(k.fx==='weaken')v+=.35*(cap+(next==='big'?big:cap*.5))/pool;if(k.fx==='leech')v+=Math.min(X.maxHpFor(b.me)-b.me.hp,b.estimate(s,'good')/2)/pool;if(k.fx==='burn')v+=.05;if(!k.cost)v+=.012;else v-=.006*k.cost;return v;};
  return X.SPECIES[b.me.id].skills.filter(s=>b.canUse(s)).sort((p,q)=>val(q)-val(p))[0];}
function fruit(b,team,wise){const can=f=>b.canFruit(f)&&f!=='kindness';if(!wise){const l=b.fruits.filter(can);return l.length?any(l):null;}
  const danger=b.intent==='big'||b.foeCharged,low=b.me.hp<X.maxHpFor(b.me)*.4;
  if(can('love')&&(team.some(c=>c.hp<=0)||low))return'love';if(danger||low)for(const f of['peace','gentleness','faithfulness','patience'])if(can(f)&&!b.guard)return f;
  if(can('goodness')&&(b.foeShield||danger))return'goodness';if(can('joy')&&b.stars<=2)return'joy';if(can('patience')&&b.stars>=3)return'patience';for(const f of['goodness','selfcontrol','gentleness'])if(can(f))return f;return null;}
function play(T,gid,o={}){
  const g=X.SPECIES[gid].giant,sd=wobble(o.human||'any'),aim=o.aim==null?aimOf(sd,o.easy?1.5:1):o.aim,wit=o.wit==null?.6:o.wit,hero=o.hero||any(['graham','graham','foxpool','foxtrot','roo','joey']);X.G.hero=hero;
  const foe=X.makeCreature(gid,g.lvl),mine=T.map(c=>X.fruitOf(c.id)).filter(Boolean),
    // at the first door most kids have most of the eight Blurs. Later on they have them all
    fruits=o.fruits?['kindness','joy',...mine,...o.fruits]:Object.keys(X.FRUITS).filter(f=>f==='kindness'||f==='joy'||mine.includes(f)||g.door>15||Math.random()<.65);
  const b=new X.BattleCore({team:T,foe,hero,boss:true,fruits,spirit:R(0,6),armor:o.armor||[],aim,plain:!!o.easy}),bag={honey:R(0,2),bigberry:R(1,4),berry:9,bread:R(0,1)};b.easy=!!o.easy;let turns=0,ms=600,wise=()=>Math.random()<wit;
  const G=(ms,trick)=>press(b,sd,ms,trick),lvl0=T[0].lvl;
  const foeGo=()=>{const p=b.foeTurn();ms+=450;const gs=[];if(X.FOE_MOVES[p.move].power)for(const[i,r]of p.rings.entries()){ms+=p.auto?300:r+380;const k=p.auto?'perfect':G(r,i?null:p.trick);gs.push(k);b.foeHit(k);if(b.me.hp<=0)break;}else ms+=600;b.foeEnd(gs);
    if(b.me.hp<=0){const l=T.filter(c=>c.hp>0);if(l.length){const q=c=>X.typeEff(X.SPECIES[c.id].cls,X.SPECIES[gid].cls)/X.typeEff(X.SPECIES[gid].cls,X.SPECIES[c.id].cls)*(c.hp/X.maxHpFor(c)>.3?1:.4)*c.lvl;b.swap(wise()?l.sort((a,c)=>q(c)-q(a))[0]:any(l));b.swapped=false;ms+=2400;}}};
  while(!b.over&&turns<120){turns++;ms+=1500;
    if(!b.assistUsed&&turns===3){b.assist();ms+=900;if(b.over)break;}
    if(b.ready&&Math.random()<.8){const f=fruit(b,T,wise());if(f){ms+=2200;const r=b.useFruit(f);if(b.over)break;if(r.ends){foeGo();continue;}}}
    if(b.snacks>0&&b.me.hp<X.maxHpFor(b.me)*(o.planner?.55:.35)&&(!o.planner||['charge','graze','rest'].includes(b.intent)||b.me.hp<X.maxHpFor(b.me)*.3)&&Math.random()<(o.snack==null?.6:o.snack)){const it=['honey','bigberry','berry'].find(k=>bag[k]>0);if(it){bag[it]--;b.snacks--;b.heal(b.me,it==='honey'?9999:X.ITEMS[it].amount);b.endMyTurn();ms+=1800;foeGo();continue;}}
    if(b.snacks>0&&bag.bread&&T.some(c=>c.hp<=0)&&Math.random()<.25){bag.bread--;b.snacks--;const c=T.find(c=>c.hp<=0);c.hp=Math.ceil(X.maxHpFor(c)/2);b.endMyTurn();foeGo();continue;}
    const sk=X.SPECIES[b.me.id].skills.filter(s=>b.canUse(s)),a=o.mash||!sk.length?X.SPECIES[b.me.id].skills[0]:(o.planner?planner(b):(wise()?smart(b):any(sk))),p=b.begin(a),gs=[];
    if(p.power)for(const r of p.rings){ms+=r+350;const k=G(r);gs.push(k);b.hit(a,k);if(b.foeHp<=0)break;}else ms+=600;b.finish(a,gs);if(b.over)break;foeGo();}
  return{win:b.over==='beat',turns,ms,left:b.foeHp/b.foeMax,over:b.over||'stuck'};}
const many=(N,gid,o={})=>{const g=X.SPECIES[gid].giant;let w=0,t=0,m=0,left=0,l=0,st=0;for(let i=0;i<N;i++){const n=o.n||R(3,6),T3=mighty(team(g.door+(o.up||0),n,g.door),gid,o);if(o.hp)T3.forEach(c=>c.hp=Math.max(1,Math.round(X.maxHpFor(c)*o.hp)));const r=play(T3,gid,o);if(r.win)w++;else{left+=r.left;l++;}if(r.over==='stuck'||r.over==='friend')st++;t+=r.turns;m+=r.ms;}return{win:100*w/N,turns:t/N,sec:m/N/1000,left:l?100*left/l:0,st};};
module.exports={X,play,many,team,mighty,odds,hand,aimOf,press,wobble,KIDS};
if(require.main===module){const N=+process.argv[2]||2000,ids=(process.argv[3]||'goliath,behemoth,leviathan').split(','),quick=process.argv[4];const say=(t,r)=>console.log('  '+t.padEnd(44)+`win ${r.win.toFixed(0).padStart(3)}%   ${r.turns.toFixed(0).padStart(3)} turns  ${r.sec.toFixed(0).padStart(4)}s   when lost, giant had ${r.left.toFixed(0)}% left${r.st?'  !!STUCK '+r.st:''}`);
  for(const id of ids){const g=X.SPECIES[id].giant,before=X.GIANTS.filter(q=>X.SPECIES[q].giant.door<g.door).map(q=>X.SPECIES[q].giant.prize);console.log(`${id.toUpperCase()} level ${g.lvl}, door ${g.door}, health ${Math.round(X.maxHpFor(id,g.lvl)*g.tough)}, earlier prizes: ${before.join(' ')||'none'}`);
    say('ANY KID, door just opened',many(N*2,id,{armor:before}));if(quick)continue;
    for(const n of[3,4,5,6])say('   with '+n+' friends',many(N,id,{armor:before,n}));if(before.length)say('   without earlier prizes',many(N,id));
    for(const h of[40,50,60,80,100,130,160,200])say('   timing wobbles '+h+' ms'+({50:' (grown-up)',60:' (quick kid)',100:' (so-so)',160:' (beginner)'}[h]||''),many(N,id,{armor:before,human:h}));say('   with EASY TIMING on',many(N,id,{armor:before,easy:1}));say('   no plan at all (wit 0)',many(N,id,{armor:before,wit:0}));say('   always smart',many(N,id,{armor:before,wit:1}));say('   a real planner',many(N,id,{armor:before,wit:1,planner:1}));say('   a real planner + right kinds',many(N,id,{armor:before,wit:1,planner:1,plan:1}));say('   got better since the door opened (150 to 90)',many(N,id,{armor:before,human:90,aim:.54}));say('   only taps the first attack',many(N,id,{armor:before,mash:1,wit:0}));say('   picks the three by kind, too',many(N,id,{armor:before,plan:1}));say('   if all six could come',many(N,id,{armor:before,max:6}));say('   no snacks',many(N,id,{armor:before,snack:0}));
    for(const up of[1,2,3,5])say('   '+up+' levels stronger',many(N,id,{armor:before,up}));for(const hero of['graham','foxtrot','foxpool','joey','roo'])say('   as '+hero,many(N,id,{armor:before,hero}));}}
