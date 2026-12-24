// gaps that LOOK open but are closed (too tight for comfort): node gaps.js [map]. Fix = move the thing: make the gap wide, or really shut
const vm=require('vm'),fs=require('fs');const B=__dirname+'/../js/';
const c=vm.createContext({console,Math,window:{},localStorage:{getItem(){return null},setItem(){},removeItem(){}},Phaser:{Scene:class{},Textures:{FilterMode:{NEAREST:1}}}});
vm.runInContext(['data.js','fruits.js','nav.js','pixelmap.js','pixeldesert.js','dungeonplan.js','dungeonart.js','dungeons.js','maps.js','world.js','delve.js'].map(f=>fs.readFileSync(B+f,'utf8').replace(/^if \(typeof module.*$/m,'')).join('\n')+';this.X={MAPS,Nav,G,newGame,DUN,SQ,FOOT}',c);const X=c.X,Q=X.SQ,C=8;X.newGame(1);
X.G.flags={'beat-purple':true,'beat-flarewing':true,'secret-study':true,'secret-temple':true,'secret-cave':true};let all=0;
for(const id of (process.argv[2]||'dungeon,temple,cave,goliath,behemoth,leviathan').split(',')){const M=X.MAPS[id],D=M.delve;
 const real=X.Nav.prototype.roomy;let raw;X.Nav.prototype.roomy=function(r){raw=this.solid.slice();return real.call(this,r);};const nav=new X.Nav(M.w,M.h,C);M.walls(nav);nav.build();X.Nav.prototype.roomy=real;
 const n0=new X.Nav(M.w,M.h,C);n0.solid=raw;n0.build();const nx=nav.nx,ny=nav.ny,plug=(o)=>nav.solid[o]&&!raw[o],seen=new Uint8Array(nx*ny),out=[];
 for(let s=0;s<nx*ny;s++){if(!plug(s)||seen[s])continue;const q=[s];seen[s]=1;let x0=1e9,x1=0,y0=1e9,y1=0,wide=0,wx=0,wy=0;const rim=new Set();
  for(let k=0;k<q.length;k++){const o=q[k],x=o%nx,y=(o-x)/nx,d=n0.f[o];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(d>wide){wide=d;wx=x;wy=y;}for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const e=o+b*nx+a;if(e<0||e>=nx*ny)continue;if(plug(e)&&!seen[e]){seen[e]=1;q.push(e);}else if(!nav.solid[e])rim.add(e);}}
  // does it join two separate open sides?
  const left=new Set(rim);let sides=0;while(left.size){const st=[left.values().next().value];left.delete(st[0]);let cnt=0;while(st.length){const o=st.pop();cnt++;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const e=o+b*nx+a;if(left.has(e)){left.delete(e);st.push(e);}}}if(cnt>1)sides++;}
  if(sides<2)continue;
  // half width of the tightest spot when you walk through it: can a walker of radius r pass inside the plug (plus a little around)?
  const pass=r=>{const ok=o=>(plug(o)||rim.has(o))&&n0.f[o]>=r,comp=new Map();let id2=0;for(const o of rim){if(comp.has(o))continue;const st=[o];comp.set(o,++id2);while(st.length){const p=st.pop();for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const e=p+b*nx+a;if(rim.has(e)&&!comp.has(e)){comp.set(e,id2);st.push(e);}}}}
   for(const o of rim){if(!ok(o))continue;const st=[o],v=new Set(st);while(st.length){const p=st.pop();if(comp.has(p)&&comp.get(p)!==comp.get(o)&&rim.has(p))return true;for(const e of[p-1,p+1,p-nx,p+nx])if(!v.has(e)&&ok(e)){v.add(e);st.push(e);}}}return false;};
  let w=0;for(let r=4;r<=16;r+=2)if(pass(r))w=r;if(w<6)continue;out.push([w,(wx+.5)*C/Q,(wy+.5)*C/Q,q.length]);}
 all+=out.length;out.sort((a,b)=>b[0]-a[0]);const things=[...D.stuff,...(D.bowls||[]).map(b=>['d-bowl',b[1],b[2]]),...D.chests.map(k=>['chest',k[0],k[1]])].filter(t=>X.FOOT[/cold/.test(t[0])?'d-lamp':t[0]]||t[0]==='chest');
 console.log(id,out.length,'gaps that look open but are not');for(const g of out)console.log('  ',('gap '+(g[0]*2)+' wide').padEnd(13),'at',g[1].toFixed(1)+','+g[2].toFixed(1),' next to',things.map(t=>[t[0]+'@'+t[1]+','+t[2],Math.hypot(t[1]-g[1],t[2]-.3-g[2])]).filter(t=>t[1]<2.3).sort((a,b)=>a[1]-b[1]).slice(0,3).map(t=>t[0]).join('  ')||'(rock)');}
console.log(all,'in all');
