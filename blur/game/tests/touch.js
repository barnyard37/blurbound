// real fingers: hold the thumb stick, then tap POUNCE with a second finger
const S=require('./saves');(async()=>{const g=await require('./drive').open({w:390,h:780,dpr:1,touch:true,save:S.at('forest',2000,1500,{team:[S.c('kichu',5)]})});const{p,shot,wait}=g;try{
await p.locator('.go').first().tap();await g.ready();await wait(300);
const cdp=await p.context().newCDPSession(p);const st=await p.locator('#stick').boundingBox(),bt=await p.locator('#btnA').boundingBox();const cx=st.x+st.width/2,cy=st.y+st.height/2;
const pos=()=>p.evaluate(()=>({x:Math.round(World.now.hero.x),y:Math.round(World.now.hero.y),s:Math.round(World.now.speed),stick:[+Pad.stick.x.toFixed(2),+Pad.stick.y.toFixed(2)],dash:World.now.dashT>0}));
await p.evaluate(()=>{World.now.wilds.forEach(w=>w.destroy());World.now.map={...World.now.map,commons:null};});
console.log('start',await pos());const t=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
await t('touchStart',[{x:cx,y:cy,id:1}]);await t('touchMove',[{x:cx+20,y:cy,id:1}]);await wait(500);console.log('gentle push',await pos());
await t('touchMove',[{x:cx+60,y:cy,id:1}]);await wait(900);console.log('full push',await pos());
await t('touchStart',[{x:cx+60,y:cy,id:1},{x:bt.x+50,y:bt.y+50,id:2}]);await wait(60);console.log('second finger pounce',await pos());await t('touchEnd',[{x:cx+60,y:cy,id:1}]);await wait(500);console.log('still running',await pos());
await t('touchMove',[{x:cx,y:cy-60,id:1}]);await wait(500);console.log('turn up',await pos());await t('touchEnd',[]);await wait(400);console.log('let go',await pos());
// finger slides far off the pad: still works, and letting go outside still stops
await t('touchStart',[{x:cx,y:cy,id:3}]);await t('touchMove',[{x:cx+230,y:cy-330,id:3}]);await wait(400);console.log('slid far away',await pos());await t('touchEnd',[]);await wait(400);console.log('let go',await pos());
await p.locator('#menuBtn').tap();await wait(300);console.log('menu open:',await p.evaluate(()=>UI.open));await p.locator('.x').tap();await wait(200);console.log('closed:',await p.evaluate(()=>UI.open));
// turn the phone sideways while playing
await p.setViewportSize({width:780,height:390});await wait(500);await shot('turn-1');console.log('sideways',JSON.stringify(await p.evaluate(()=>({c:[game.canvas.width,game.canvas.height],css:[game.canvas.style.width,game.canvas.style.height],deck:UI.deckH,cls:document.body.className}))));await p.setViewportSize({width:390,height:780});await wait(500);await shot('turn-2');
}catch(e){console.log('FAILED',e.message.split('\n')[0]);}finally{console.log('errors:',JSON.stringify(g.errs.slice(0,6)));await g.close();}})();
