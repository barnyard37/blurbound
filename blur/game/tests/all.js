// Runs all the robots, three at a time, and says at the end if something is wrong. node all.js [only names with this word]
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');process.chdir(__dirname);const LOG=path.join('shots','logs');fs.mkdirSync(LOG,{recursive:true});
const LIST=`maps.test | nav.test | walks 40 | battles 300 | rings | odds | keeper 300
title pc | title phone | title land | first | menus pc | menus phone | menus small | hints | touch | tricks | heroes | update
arrow dungeon | arrow temple | dungeons bowls phone | dungeons secrets | dungeons temple | hidden
lose dungeon | lose temple phone | lose cave | lose forest phone | nap | end | after pc | after phone
door goliath pc 8 | door goliath pc 12 | door behemoth phone 16 | door leviathan land 20
prize goliath pc win | prize behemoth phone lose | prize leviathan land win`.split(/[|\n]/).map(s=>s.trim()).filter(s=>s&&s.includes(process.argv[2]||''));
let next=0,bad=0;const t0=Date.now();
const go=()=>new Promise(done=>{const job=LIST[next++];if(!job)return done();const [file,...args]=job.split(' '),t=Date.now();let out='';
  const p=spawn(process.execPath,[file+'.js',...args]),stop=setTimeout(()=>{out+='\nFAILED: took too long';p.kill();},300000);
  p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);
  p.on('close',code=>{clearTimeout(stop);const log=path.join(LOG,job.replace(/ /g,'-')+'.log');fs.writeFileSync(log,out);const ok=!code&&!/FAILED|NOT RIGHT|TOO WIDE|"ERR |errors:? \["/.test(out);if(!ok)bad++;
    console.log((ok?'good  ':'BAD   ')+job.padEnd(28)+Math.round((Date.now()-t)/1000)+' s'+(ok?'':'   read tests/'+log));go().then(done);});});
Promise.all([go(),go(),go()]).then(()=>{console.log('\n'+(LIST.length-bad)+' of '+LIST.length+' are good, in '+Math.round((Date.now()-t0)/60000)+' minutes');process.exit(bad?1:0);});
