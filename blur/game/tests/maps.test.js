// Can you actually walk to everything? Flood-fill every map from its door, with dungeon doors shut and open.
const vm=require('vm'),fs=require('fs');const B=__dirname+'/../js/';
const fakeCtx={createImageData:(w,h)=>({data:{buffer:new ArrayBuffer(w*h*4)}}),putImageData(){},fillRect(){},createRadialGradient:()=>({addColorStop(){}})};
const c=vm.createContext({console,Math,window:{},localStorage:{getItem(){return null},setItem(){},removeItem(){}},Phaser:{Scene:class{},Textures:{FilterMode:{NEAREST:1}}}});
const src=['data.js','fruits.js','nav.js','pixelmap.js','pixeldesert.js','dungeonplan.js','dungeonart.js','dungeons.js','maps.js','world.js','delve.js'].map(f=>fs.readFileSync(B+f,'utf8').replace(/^if \(typeof module.*$/m,'')).join('\n');
vm.runInContext(src+';this.X={MAPS,Nav,Goals,G,newGame,BLURS,BLUR_HOME,buildPixelForest,Delve,DUN,SQ,FOOT,inSecret,canWalk}',c);const X=c.X;
const scene={textures:{exists:()=>false,createCanvas:()=>({getContext:()=>fakeCtx,refresh(){},setFilter(){}})}};X.buildPixelForest(scene);
let bad=0;const R=12,S=8;
const flood=(M,n)=>{const nx=Math.ceil(M.w/S),ny=Math.ceil(M.h/S),seen=new Uint8Array(nx*ny);const st=n.nudge(M.start.x,M.start.y,R);if(Math.hypot(st.x-M.start.x,st.y-M.start.y)>1){console.log('  start is inside something!',M.name);bad++;}const q=[[st.x/S|0,st.y/S|0]];seen[q[0][1]*nx+q[0][0]]=1;let cnt=0;
 while(q.length){const[a,b]=q.pop();cnt++;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const i=a+dx,j=b+dy;if(i<0||j<0||i>=nx||j>=ny||seen[j*nx+i])continue;if(n.dist((i+.5)*S,(j+.5)*S)<R-1.5)continue;seen[j*nx+i]=1;q.push([i,j]);}}
 const reach=(x,y,r)=>{for(let j=Math.max(0,(y-r)/S|0);j<=Math.min(ny-1,(y+r)/S);j++)for(let i=Math.max(0,(x-r)/S|0);i<=Math.min(nx-1,(x+r)/S);i++)if(seen[j*nx+i]&&Math.hypot((i+.5)*S-x,(j+.5)*S-y)<=r)return true;return false;};return{cnt,reach,all:nx*ny};};
const list=id=>{const M=X.MAPS[id],want=[];const W=new Proxy({spots:[],mapId:id,spot:o=>{want.push([o.label,o.x,o.y,o.r]);return o;},folk:(k,x,y)=>want.push([k,x,y,52]),exit:o=>want.push(['exit to '+o.to,(o.x0+o.x1)/2,(o.y0+o.y1)/2,Math.min(o.x1-o.x0,o.y1-o.y0)/2]),bush:(k,x,y)=>want.push(['bush '+k,x,y,40]),treasures:(k,l)=>l.forEach((s,i)=>want.push(['treasure '+i,s.x,s.y,30])),chest:(o,f)=>want.push(['chest '+f,o.x,o.y+14,44]),pool:(x,y,rx)=>want.push(['pool',x,y,rx+40]),rare:s=>want.push(['rare '+s.id,s.x,s.y,s.still?140:40]),critter:(i,x,y)=>want.push(['critter '+i,x,y,14]),goldkey:(f,x,y)=>want.push(['key '+f,x,y,30]),bowl:(f,x,y)=>want.push(['bowl '+f,x,y+12,56])},{get:(t,k)=>k==='children'?undefined:(t[k]||(()=>{}))});
 M.setup(W);const D=M.delve;if(D){D.pots.forEach((p,i)=>want.push(['pot '+i,p[0]*X.SQ,p[1]*X.SQ,22]));D.gates.forEach(g=>want.push(['door '+g.id,(g.x0+g.x1)/2*X.SQ,g.y*X.SQ+24,60]));(D.secrets||[]).forEach(q=>q.crack&&want.push(['crack '+q.id,q.crack[0]*X.SQ,q.crack[1]*X.SQ,50]));}return want;};
c.window.World=null;X.newGame(1);X.G.metKichu=true;X.G.flags={sawForest:true,sawDesert:true,sawUndercroft:true,sawTemple:true,sawCave:true};
const base=JSON.stringify(X.G.flags),allFlags={'beat-purple':true,'beat-flarewing':true,'secret-study':true,'secret-temple':true,'secret-cave':true};
for(const id in X.MAPS){const M=X.MAPS[id];
 for(const mode of M.delve?['shut','open']:['open']){X.G.flags=JSON.parse(base);if(mode==='open'&&M.delve)Object.assign(X.G.flags,allFlags);
  const t=Date.now(),n=new X.Nav(M.w,M.h,S);M.walls(n);n.build();const ms=Date.now()-t,F=flood(M,n),want=list(id),miss=want.filter(w=>!F.reach(w[1],w[2],w[3]));
  if(mode==='shut'){   // behind a shut door or a secret wall: must NOT be reachable. Everything else must be.
   const D=M.delve,Q=X.SQ,behind=w=>{const x=w[1]/Q,y=w[2]/Q;return (D.secrets||[]).some(q=>X.inSecret(q,x,y+0.3))||(id==='dungeon'&&x>36.5&&x<59.5&&y>11.5&&y<36.6)||(id==='dungeon'&&/vault/.test(w[0]))||(id==='temple'&&x>34.5&&x<61.5&&y>23.5&&y<48.6);};
   const leaks=want.filter(w=>behind(w)&&F.reach(w[1],w[2],w[3])),lost=miss.filter(w=>!behind(w));bad+=leaks.length+lost.length;
   console.log(id.padEnd(8),'doors shut',`grid ${ms}ms, ${want.length} things, ${want.filter(behind).length} behind doors`,leaks.length?'LEAK: '+leaks.map(m=>m[0]+'@'+m[1]/Q+','+m[2]/Q).join(' | '):'',lost.length?'CANNOT REACH: '+lost.map(m=>m[0]+'@'+(m[1]/Q).toFixed(1)+','+(m[2]/Q).toFixed(1)).join(' | '):'ok');
  }else{bad+=miss.length;console.log(id.padEnd(8),M.delve?'doors open':'          ',`grid ${ms}ms, walkable ${(100*F.cnt/F.all).toFixed(0)}% = ${(F.cnt*S*S/1e6).toFixed(2)} million steps, ${want.length} things`,miss.length?'CANNOT REACH: '+miss.map(m=>m[0]+'@'+(M.delve?(m[1]/X.SQ).toFixed(1)+','+(m[2]/X.SQ).toFixed(1):m[1]+','+m[2])).join(' | '):'all reachable');M._n=n;}
 }
 // things standing on top of each other, or in a wall
 if(M.delve){const D=M.delve,P=X.Delve.plan(id),Q=X.SQ;const solid=[...D.stuff.map(s=>[s[0],s[1],s[2]]),...(D.bowls||[]).map(b=>['d-bowl',b[1],b[2]])].filter(s=>X.FOOT[s[0]==='cold'||s[0]==='d-cold'?'d-lamp':s[0]]);
  D.stuff.forEach(s=>{if(s[0]!=='d-lily'&&!X.canWalk(P.at(s[1]*Q,s[2]*Q-6))){console.log('  not on the floor:',id,s.join(' '));bad++;}});
  [...D.pots.map(p=>['pot',...p]),...D.chests.map(p=>['chest '+p[2],p[0],p[1]]),...D.critters.map(p=>['critter '+p[0],p[1],p[2]]),...D.sparkles.map(p=>['sparkle',...p]),...(D.keys||[]).map(k=>['key',k[1],k[2]])].forEach(s=>{if(!X.canWalk(P.at(s[1]*Q,s[2]*Q))){console.log('  in a wall or water:',id,s.join(' '));bad++;}const hit=solid.find(o=>{const f=X.FOOT[/cold/.test(o[0])?'d-lamp':o[0]],hw=(typeof f==='number'?f:f[0]/2)/Q,hh=(typeof f==='number'?f*1.6:f[1])/Q;return Math.abs(s[1]-o[1])<hw+0.2&&s[2]>o[2]-hh-0.15&&s[2]<o[2]+0.25;});if(hit){console.log('  on top of something:',id,s.join(' '),'<->',hit.join(' '));bad++;}});}
}
// arriving through a door must not land in a wall or straight back in a doorway
X.G.flags=JSON.parse(base);for(const id in X.MAPS){const exits=[];const W=new Proxy({spots:[],mapId:id,exit:o=>exits.push(o)},{get:(t,k)=>k==='children'?undefined:(t[k]||(()=>{}))});X.MAPS[id].setup(W);X.MAPS[id]._ex=exits;}
for(const id in X.MAPS)for(const e of X.MAPS[id]._ex){const D=X.MAPS[e.to];if(!D._n.free(e.x,e.y,11)){console.log('door',id,'->',e.to,'lands in a wall');bad++;}for(const o of D._ex)if(e.x>o.x0-6&&e.x<o.x1+6&&e.y>o.y0-6&&e.y<o.y1+6){console.log('door',id,'->',e.to,'lands inside the door to',o.to);bad++;}}
console.log(bad?bad+' PROBLEMS':'ALL GOOD');process.exit(bad?1:0);
