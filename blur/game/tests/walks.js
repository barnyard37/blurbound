// thousands of pretend walks that only follow the arrow, in every dungeon: node walks.js [walksPerTarget] [map]
const vm=require('vm'),fs=require('fs');const B=__dirname+'/../js/';
const c=vm.createContext({console,Math,window:{},localStorage:{getItem(){return null},setItem(){},removeItem(){}},Phaser:{Scene:class{},Textures:{FilterMode:{NEAREST:1}}}});
vm.runInContext(['data.js','fruits.js','nav.js','pixelmap.js','pixeldesert.js','dungeonplan.js','dungeonart.js','dungeons.js','maps.js','world.js','delve.js'].map(f=>fs.readFileSync(B+f,'utf8').replace(/^if \(typeof module.*$/m,'')).join('\n')+';this.X={MAPS,Nav,G,newGame,Delve,DUN,SQ,World,HERO_R}',c);const X=c.X,Q=X.SQ;X.newGame(1);
let seed=+process.env.SEED||7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;const N=+process.argv[2]||60;let bad=0,total=0;
for(const id of (process.argv[3]||'dungeon,temple,cave,goliath,behemoth,leviathan').split(','))for(const mode of (process.env.ONLY||'shut,open').split(',')){
 X.G.flags=mode==='open'?{'beat-purple':true,'beat-flarewing':true,'secret-study':true,'secret-temple':true,'secret-cave':true}:{};
 const M=X.MAPS[id],D=M.delve,nav=new X.Nav(M.w,M.h,8);M.walls(nav);nav.build();
 const W=Object.assign(Object.create(X.World.prototype),{nav,map:M,mapId:id,hero:{x:0,y:0},pots:D.pots.map(p=>({x:p[0]*Q,y:p[1]*Q}))});
 const S0=8,nx=Math.ceil(M.w/S0),ny=Math.ceil(M.h/S0),seen=new Uint8Array(nx*ny),q=[(D.start[1]*Q/S0|0)*nx+(D.start[0]*Q/S0|0)];seen[q[0]]=1;while(q.length){const o=q.pop(),a=o%nx,b=(o-a)/nx;for(const[i,j]of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]])if(i>=0&&j>=0&&i<nx&&j<ny&&!seen[j*nx+i]&&nav.dist((i+.5)*S0,(j+.5)*S0)>=11){seen[j*nx+i]=1;q.push(j*nx+i);}}
 const real=(x,y)=>{const a=x/S0|0,b=y/S0|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(seen[(b+j)*nx+a+i])return true;return false;};
 const goals=[...(D.bowls||[]).map(b=>[b[0],b[1],b[2]+.4]),...(D.keys||[]).map(k=>[k[0],k[1],k[2]]),...D.chests.map(k=>[k[2],k[0],k[1]+.35]),...(mode==='open'&&D.boss?[['boss',...D.boss]]:[]),['door',D.start[0],D.start[1]]];
 let far=0,frames=0,n=0;const t0=Date.now(),fails=[];
 for(const [name,gx,gy] of goals)for(let k=0;k<N;k++){
  const tx=gx*Q,ty=gy*Q;let s;for(let i=0;i<400;i++){const x=R()*M.w,y=R()*M.h;if(nav.free(x,y,12)&&real(x,y)){W.hero.x=x;W.hero.y=y;s=W.wayTo(tx,ty);if(!s.lost)break;s=null;}}if(!s)continue;   // (behind a shut door: skip)
  // half of the walks start pressed against a wall
  if(k%2){const a=R()*6.28;for(let i=0;i<60;i++)nav.move(W.hero,Math.cos(a)*6,Math.sin(a)*6,12);}
  const h=W.hero,from=[(h.x/Q).toFixed(2),(h.y/Q).toFixed(2)],step=k%3?5.6:11.4,q0=W.wayTo(tx,ty),max=(q0.far*1.5+900)/step;let turn=null,way=null,ok=false,i=0;
  let nxt=0;for(;i<max;i++){if(i>=nxt||Math.hypot(way.x-h.x,way.y-h.y)<26){way=W.wayTo(tx,ty);nxt=i+8;}const a=Math.atan2(way.y-h.y,way.x-h.x);if(turn==null)turn=a;else{let d=a-turn;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;turn+=d*.22;}
   if(Math.hypot(tx-h.x,ty-h.y)<(name==='boss'&&D.boss[2]==='still'?140:44)){ok=true;break;}nav.move(h,Math.cos(turn)*step,Math.sin(turn)*step,12);
   for(const p of W.pots){const dx=h.x-p.x,dy=h.y-p.y,d=Math.hypot(dx,dy)||1;if(d<25)nav.move(h,dx/d*(25-d),dy/d*(25-d),12);}}
  total++;n++;frames+=i*step;far+=q0.far;if(!ok){bad++;fails.push(`${name} from ${from} stopped at ${(h.x/Q).toFixed(2)},${(h.y/Q).toFixed(2)} aim ${(way.x/Q).toFixed(2)},${(way.y/Q).toFixed(2)}`);}}
 console.log(id.padEnd(8),mode,n,'walks,',fails.length,'lost,',(frames/far).toFixed(2)+'x the shortest way,',Date.now()-t0+'ms');fails.slice(0,8).forEach(f=>console.log('   ',f));
}
console.log(total,'walks,',bad,'got lost');process.exit(bad?1:0);
