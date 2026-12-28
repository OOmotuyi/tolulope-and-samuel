const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const core = require('../core.js');
const snapshotContext = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'snapshot.js'), 'utf8'), snapshotContext);
const data = core.validate(JSON.parse(JSON.stringify(snapshotContext.window.SEATING_SNAPSHOT)));
assert.equal(data.tables.length, 20);
assert.deepEqual(data.tables.map(t=>t.parties.reduce((n,p)=>n+p.size,0)),[10,11,10,10,10,10,10,10,11,10,12,10,10,11,10,11,10,11,9,9]);
for(const t of data.tables) for(const p of t.parties) {
  assert(core.search(data,p.name).some(x=>x.name===p.name && x.table===t.number),p.name);
}
for(const [name,number] of Object.entries({'Oyindamola Lawal':14,'Dotun Lawal':14,'The Olaitans':20,'Olawoumi Atchade':18,'Helen Oyegoke':2,'Kayode Oyegoke':2,'Oyetade Atilola':5,'Aderonke Akinbola':5,'Vincent Lawal':5,'Pelumi Shodubi':5,'Covenant Oluwafunmilayo':5,'Tosin Omolere':5,'Blessing Omolere':20,'Awele Gbemudu':5,'Mummy Doris':7,'Naomi Dada':7,'Timothy Adeneye':4,'Gabriel Adeneye':4,'Mr Adeniji and Family':7,'Dapo Akande':11,'Seun Doherty':5,'Favour Bawa':19,'Favor Bawa':19,'Ogunbowales':12,'Ivory Dequain':3,'Olanrewaju Daramola':3,'Mummy and Daddy Akinwande':10,'Andrew and Tobi':6,'Akinpelumi Korede':17,'Woke Skume':14,'Ibiyemi':4,'Muna Nwaiwu':10,'Ajiboye':9,'Busolami':18,'James Akinjide':16,'Ange Ahouanso':15})) {
  assert.equal(core.search(data,name)[0].table,number,name);
}
assert.equal(core.search(data,'Gabrel')[0].possible,true);
assert.equal(core.search(data,'').length,0);
assert.equal(core.search(data,'zzzzzzzzzz').length,0);
const bad=JSON.parse(JSON.stringify(data));bad.tables[0].parties[0].size=5;
assert.throws(()=>core.validate(bad));
console.log('PASS: verified 205 guests, all 20 table counts and booking searches');
