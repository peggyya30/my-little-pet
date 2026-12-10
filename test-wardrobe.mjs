import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fresh,normalize,resetProgress} from './progress.js';
import {OUTFITS,canWear,equip,sprite} from './wardrobe.js';
import {KEY,readSave,writeSave} from './save.js';
let stored=new Map();globalThis.localStorage={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)};
const g=fresh(),s={food:65,mood:70,clean:60,energy:80,exp:0};
assert.equal(g.outfit,'none');assert.equal(equip(g,s,'bow'),false);assert.equal(g.outfit,'none');
for(const o of OUTFITS){if(o.level>1)assert.equal(canWear(o.id,(o.level-1)*100-1),false);s.exp=(o.level-1)*100;assert.ok(equip(g,s,o.id));assert.equal(g.outfit,o.id);assert.equal(normalize(g).outfit,o.id);for(const type of ['orange','gray']){assert.ok(existsSync(sprite(type,o.id)));assert.ok(readFileSync(sprite(type,o.id),'utf8').endsWith('</svg>'));assert.ok(writeSave({name:'布丁',type,state:s,progress:g}));assert.equal(readSave().progress.outfit,o.id);}}
assert.equal(equip(g,s,'unknown'),false);assert.ok(equip(g,s,'none'));assert.equal(g.outfit,'none');assert.equal(resetProgress(g).outfit,'none');
writeSave({name:'布丁',type:'orange',state:{...s,exp:0},progress:{...g,outfit:'crown'}});assert.equal(readSave().progress.outfit,'none');
writeSave({name:'布丁',type:'gray',state:s,progress:{coins:123}});assert.equal(readSave().progress.outfit,'none');assert.equal(readSave().progress.coins,123);
console.log('PASS: level gates, twelve accessories for both cats, outfit persistence, unequip, invalid save, V8 migration');
