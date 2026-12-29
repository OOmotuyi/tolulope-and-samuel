const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const core = require('../core.js');
const snapshotContext = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'snapshot.js'), 'utf8'), snapshotContext);
const data = core.validate(JSON.parse(JSON.stringify(snapshotContext.window.SEATING_SNAPSHOT)));
assert.equal(data.tables.length, 25);
assert.deepEqual(data.tables.map(t=>t.parties.reduce((n,p)=>n+p.size,0)),[10,11,...Array(23).fill(8)]);
for(const t of data.tables) for(const p of t.parties) {
  assert(core.search(data,p.name).some(x=>x.name===p.name && x.table===t.number),p.name);
}
for(const [name,number] of Object.entries({'Kunle Arogundade':4,'Blessing Oyedokun':5,'Bolaji Sadiq':11,'Aroyehun':11,'Tayo Bankole':24,'Prince Denis':25,'Denis':25,'Adedoyin Adekunle':20,'Korede Akinpelumi':19,'Papa':5,'Nifemi':15,'Olumide Olafasakin':15,'Longe':16,'Oladeji Siyanbola':15,'Goke Lawal':13,'Temi and Husband':13,'Olamide Temowo':13,'Ebenezer Falaye':8,'Adenekan':17,'Ceiledh Monk':7,'Yele Adekanye':7,'Dujoyin':10,'Matthew Falaye-Gwin':10,'Teleola':8,'Solabomi':8,'Funbi':10,'Tola':20,'Tomipe':23,'Adesogan':23,'Babalola':10,'Femi-Olatunji':20,'Ademiluyi':12,'Oyindamola Lawal':15,'Dotun Lawal':15,'The Olaitans':21,'Olawoumi Atchade':18,'Helen Oyegoke':2,'Kayode Oyegoke':2,'Oyetade Atilola':6,'Aderonke Akinbola':19,'Vincent Lawal':6,'Pelumi Shodubi':6,'Covenant Oluwafunmilayo':6,'Tosin Omolere':6,'Blessing Omolere':21,'Awele Gbemudu':6,'Mummy Doris':9,'Naomi Dada':9,'Timothy Adeneye':4,'Gabriel Adeneye':4,'Mr Adeniji and Family':9,'Dapo Akande':5,'Wale Omiteru':5,'Idowu Alabi':5,'Sultan Kehinde':11,'Paul Atilola':6,'Seun Doherty':19,'Favour Bawa':20,'Favor Bawa':20,'Ogunbowales':16,'Ivory Dequain':18,'Olanrewaju Daramola':18,'Mummy and Daddy Akinwande':14,'Andrew and Tobi':7,'Akinpelumi Korede':19,'Woke Skume':16,'Ibiyemi':4,'Muna Nwaiwu':12,'Ajiboye':13,'Busolami':22,'Caleb Adeoye':20,'Adeyinka Adeoye':20,'Samuel Akinnusi':25,'Tolu Doherthy':25,'Awwal':25,'James Akinjide':25,'Ange Ahouanso':18})) {
  assert.equal(core.search(data,name)[0].table,number,name);
}
assert.equal(core.search(data,'Gabrel')[0].possible,true);
assert.equal(core.search(data,'').length,0);
assert.equal(core.search(data,'zzzzzzzzzz').length,0);
const bad=JSON.parse(JSON.stringify(data));bad.tables[0].parties[0].size=5;
assert.throws(()=>core.validate(bad));
console.log('PASS: verified 205 guests, all 25 table counts and booking searches');
