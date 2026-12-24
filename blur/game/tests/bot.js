// A robot that plays whole battles in the real game, on the real screen.
exports.bot=(p,skill='good',plan='smart')=>p.evaluate(({skill,plan})=>{
  window.__log=[];window.__busy=false;let hold=0;
  const off={perfect:0,good:110,miss:400}[skill]??0;
  window.__botOn=true;
  // real fingers: how early or late a press lands (in 1/1000 of a second). Same numbers as in giants.js
  const sd={grownup:45,quick:60,kid:100,beginner:160}[skill],gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random());
  if(!Battle.prototype.__counts){Battle.prototype.__counts=1;const R=Battle.prototype.ring;Battle.prototype.ring=function(a,ms,k,tr){return R.call(this,a,ms,k,tr).then(r=>{const n=k+' '+['easy','fair','fast','wild'][this.core.ring.step],q=(window.__rings??={});(q[n]??={miss:0,good:0,perfect:0})[r.grade]++;if(tr)(window.__tricks??={})[tr]=(window.__tricks[tr]||0)+1;return r;});};}
  // which Spirit power is worth it right now? (null = save it)
  const power=(c,kind)=>{const can=f=>c.canFruit(f),me=c.me.hp/maxHpFor(c.me);if(!c.ready||plan==='strike'||plan==='nospirit')return null;
    if(plan==='random'){const o=c.fruits.filter(can);return o[Math.floor(Math.random()*o.length)]||null;}
    if((me<.42||c.team.some(x=>x.hp<=0))&&can('love'))return'love';if(kind&&can('kindness')&&c.trustMax-c.trust>=2)return'kindness';
    if((c.intent==='big'||c.foeCharged)&&!c.guard){const f=['goodness','peace','gentleness','faithfulness'].find(can);if(f)return f;}
    if(c.stars<=1&&can('joy'))return'joy';if(!kind&&c.stars>=3&&!FOE_MOVES[c.intent].power&&can('goodness'))return'goodness';if(!kind&&c.boss)return['goodness','peace','gentleness','faithfulness','selfcontrol'].find(can)||null;return null;};
  const step=()=>{ if(!window.__botOn)return; requestAnimationFrame(step); const b=window.Battle&&Battle.now; if(!b||b.leaving)return;
    const t=b.timing; if(t&&!t.got&&sd){t.__o??=gauss()*sd*(1+.35*Math.max(0,(800-t.ms)/800))*(t.trick?t.trick.foxy:1);if(b.tnow>=t.T+t.__o){const C=b.clock;b.clock=()=>t.T+t.__o;b.press();b.clock=C;}return;}
    if(t&&!t.got&&b.tnow>=t.T-18+(skill==='mix'?(t.__o??=[0,0,110,-110,260][Math.floor(Math.random()*5)]):off)){b.press();return;}
    const sup=document.querySelector('#super');if(sup&&!window.__slow&&b.box&&!sup.classList.contains('bye'))b.box('ok');
    const bd=document.querySelector('#board');if(bd){if(!bd.__done){bd.__done=1;const f=bd.querySelector(`[data-f=${window.__fruit||'none'}]:not(:disabled)`)||bd.querySelector('[data-f=""]');(window.__used??={})[window.__fruit]=(window.__used[window.__fruit]||0)+1;setTimeout(()=>f.click(),120);}return;}
    if(b.pick&&!window.__busy&&b.tnow>b.armed+(window.__think??120)){const c=b.core,sk=SPECIES[c.me.id].skills;let a;
      if((plan==='kind'&&!c.tooProud)||(plan==='smart'&&(G.team.length<3||(SPECIES[c.foe.id].blur&&(!c.boss||G.counters.purpleBeaten)))&&!c.tooProud&&c.foeHp<c.foeMax*(window.__kindAt??.5)))a={sel:'[data-e=befriend]',kind:1};
      const f=power(c,!!(a&&a.kind));if(f){window.__fruit=f;a={sel:'[data-e=spirit]'};}
      else if(a){}else if(plan==='strike')a={sel:`[data-m=${sk[0]}]`};
      else if(plan==='random'){const o=[...document.querySelectorAll('#panel [data-m]:not(.poor), #panel [data-e]:not(:disabled)')].filter(e=>e.dataset.e!=='run');a={el:o[Math.floor(Math.random()*o.length)]};}
      else {const best=sk.filter(k=>c.canUse(k)&&SKILLS[k].power).sort((x,y)=>c.estimate(y,'good')-c.estimate(x,'good'))[0];a={sel:`[data-m=${best||sk[0]}]`};}
      const el=a.el||document.querySelector(a.sel);if(el){__log.push((el.dataset.m||el.dataset.e)+' foe '+c.foeHp+' me '+c.me.hp+' s'+c.stars+' p'+c.trust+' sp'+c.spirit+' '+(el.dataset.e==='spirit'?window.__fruit+' ':'')+c.intent);el.click();}
    }
    const pb=document.querySelector('#pickbox');if(pb&&!pb.__done){const o=pb.querySelector('.opt:not(:disabled)');if(o){pb.__done=1;setTimeout(()=>o.click(),200);}}
    const r=document.querySelector('#result .btn');if(r&&!r.__done&&!window.__stay){r.__done=1;window.__res=document.querySelector('.res h2').textContent+' | '+((document.querySelector('.res > p')||{}).textContent||'');setTimeout(()=>r.click(),700);}
  };step();
},{skill,plan});
