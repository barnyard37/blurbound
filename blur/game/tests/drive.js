// Opens the real game in a real browser and gives us handles to poke it.
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const B=path.join(__dirname,process.env.BUILD||'..');const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff2':'font/woff2','.ico':'image/x-icon'};
exports.open=async(o={})=>{
  const srv=http.createServer((q,r)=>{const f=path.join(B,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(q.method==='HEAD'?'':d);});});
  await new Promise(k=>srv.listen(0,k));
  const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const ctx=await br.newContext({viewport:{width:o.w||1280,height:o.h||720},deviceScaleFactor:o.dpr||1,hasTouch:!!o.touch,isMobile:!!o.touch});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|GL Driver|favicon|404/.test(m.text()))errs.push(m.type()+' '+m.text());});
  if(o.save)await p.addInitScript(s=>{for(const k in s)localStorage.setItem(k,typeof s[k]==='string'?s[k]:JSON.stringify(s[k]));},o.save);
  await p.goto(`http://localhost:${srv.address().port}/index.html`);
  await p.waitForFunction(()=>typeof UI!=='undefined'&&UI.open==='title',null,{timeout:30000});
  const shot=(n,x={})=>p.screenshot({path:path.join(__dirname,'shots',n+'.png'),...x});
  return{p,errs,shot,close:async()=>{await br.close();srv.close();},wait:ms=>p.waitForTimeout(ms),
    ready:()=>p.waitForFunction(()=>window.World&&World.now&&World.now.hero&&!World.now.busy&&getComputedStyle(document.querySelector('#iris')).display==='none',null,{timeout:40000}),
    key:async(k,ms)=>{await p.keyboard.down(k);await p.waitForTimeout(ms||60);await p.keyboard.up(k);}};
};
fs.mkdirSync(path.join(__dirname,'shots'),{recursive:true});
