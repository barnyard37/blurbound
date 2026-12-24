// Your chances against each giant, for every level gap, out of thousands of pretend fights. node odds.js [giant] [fights]
// The rule: at the same level you win 25 to 35 times out of 100, and every level you grow makes it better.
const want=process.argv[2]||'all',N=+(process.argv[3]||2500);process.argv[2]='1';const{X,many}=require('./giants');let bad=0;const ups=[-5,-3,-2,-1,0,1,2,3,4,5,7];
for(const id of X.GIANTS){if(want!=='all'&&want!==id)continue;const g=X.SPECIES[id].giant,armor=X.GIANTS.filter(q=>X.SPECIES[q].giant.door<g.door).map(q=>X.SPECIES[q].giant.prize),win=ups.map(up=>many(N,id,{armor,up}).win);
 console.log(id.padEnd(10)+ups.map((up,i)=>(up>0?'+':'')+up+': '+win[i].toFixed(0)+'%').join('  '));const same=win[ups.indexOf(0)];
 if(same<25||same>35){bad++;console.log('  NOT RIGHT: the same level should win 25 to 35 times out of 100, but it is '+same.toFixed(1));}
 win.forEach((w,i)=>{if(i&&w<win[i-1]-3){bad++;console.log('  NOT RIGHT: level gap '+ups[i]+' is worse than '+ups[i-1]);}});}
process.exit(bad?1:0);
