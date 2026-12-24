// if the page updates while somebody plays, is their game kept? (claude.ai hands the old state to the new page)
const S=require('./saves');const {chromium}=require('playwright');(async()=>{const g=await require('./drive').open({w:700,h:640});const{p}=g;try{
const save=S.at('forest',2000,1500,{flags:{learned:true,sawForest:true,wonOne:true}});
await p.addInitScript(d=>{localStorage.clear();window.claude={hot:{snapshot(f){window.__snap=f;},ready(f){setTimeout(()=>f(d),50);}}};},save);
await p.reload();await p.waitForFunction(()=>typeof UI!=='undefined'&&UI.open==='title',null,{timeout:30000});
console.log('buttons',await p.evaluate(()=>[...document.querySelectorAll('#title .go')].map(b=>b.textContent.trim())));console.log('snapshot has',await p.evaluate(()=>Object.keys(window.__snap())));
}catch(e){console.log('FAILED',e.message.split('\n')[0]);}finally{console.log('errors',JSON.stringify(g.errs));await g.close();}
// and with saving blocked completely (private window)
const g2=await require('./drive').open({w:700,h:640});try{await g2.p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});});await g2.p.reload();await g2.p.waitForFunction(()=>typeof UI!=='undefined'&&UI.open==='title',null,{timeout:30000});await g2.p.locator('.go').first().click();await g2.ready();console.log('private window: game starts fine');}catch(e){console.log('private FAILED',e.message.split('\n')[0]);}finally{console.log('errors',JSON.stringify(g2.errs));await g2.close();}
})();
