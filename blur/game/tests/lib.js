const vm=require('vm'),fs=require('fs'),path=require('path');const B=path.join(__dirname,'../js/');
exports.load=(files,extra='')=>{const c=vm.createContext({console,Math,localStorage:{getItem(){return null},setItem(){},removeItem(){}}});
vm.runInContext(files.map(f=>fs.readFileSync(B+f,'utf8')).join('\n')+'\n;this.X={SKILLS,SPECIES,QUESTS,HEROES,G,newGame,loadSlot,saveGame,makeCreature,maxHpFor,atkFor,typeEff,xpNeeded,gainXp,TYPE_BEATS,FOREST_COMMONS,DESERT_COMMONS,DUNGEON_COMMONS,STORE,slotKey,'+extra+'}',c);return c.X;};
