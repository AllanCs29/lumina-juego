// The radio must reward executed algorithms and retain both games' progress.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import '../flow-model.js';
import '../radio-model.js';

const {RadioModel:M,FlowModel:F}=globalThis.Lumina;
const answers=[
 {},{choice:'off'},{blocks:['on','send']},
 {},{choice:'5'},{value:'3'},
 {},{choice:'pass'},{choice:'>='},
 {},{choice:'4'},{value:'4'},
 {choice:'add'},{yes:'pass',no:'wait'},{blocks:['read','add','out']}
];
const state=M.clean();
assert.equal(state.mode,'radio');
for(const [i,solution] of answers.entries()){
 const s=M.lesson(state);
 assert.equal(s.idx,i);
 assert.equal(M.next(state),false);
 const d=Object.assign(state.draft,solution),report=M.evaluate(s,d);
 assert.equal(report.passed,true,s.goal+' · '+report.message);
 assert.ok(report.frames.length>0,s.goal);
 const g=M.graphFor(s,d);
 assert.ok(report.frames.every(frame=>g.some(n=>n.id===frame.token)),'The highlighted symbol belongs to the learner’s program');
 assert.ok(M.lessonSource(s,d,'python').length>4);
 d.mark='ok';
 const restored=M.clean(JSON.parse(JSON.stringify(state)));
 assert.deepEqual(restored,state);
 assert.equal(M.next(state),true);
 assert.equal(state.cursor,i+1);
}
assert.equal(M.lesson(state),null);
assert.equal(M.next(state),false);
const check=(i,raw)=>M.evaluate(M.lesson(M.clean({cursor:i})),Object.assign(M.empty(),raw));
assert.equal(check(2,{blocks:['send','on']}).passed,false,'A late light cannot transmit retroactively');
assert.equal(check(2,{blocks:['on','off','send']}).passed,false);
assert.equal(check(5,{value:'2'}).passed,false);
for(const value of ['',' ','1e2','0x3','NaN','-3','3.4','99','2+1'])assert.equal(check(5,{value}).passed,false);
assert.deepEqual(check(5,{value:'3'}).cases.map(c=>[c.input,c.value]),[[2,5],[0,3],[5,8]]);
assert.equal(check(8,{choice:'>'}).passed,false,'Test the exact threshold');
assert.equal(check(8,{choice:'>='}).cases.every(c=>c.ok),true);
const threshold=M.lesson(M.clean({cursor:8})),condition={...M.empty(),choice:'>='};
assert.ok(M.lessonSource(threshold,condition,'python').startsWith('carga = leer()\nif carga >= 4:'));
assert.ok(M.lessonSource(threshold,condition,'java').startsWith('int carga = leer();\nif (carga >= 4)'));
assert.ok(M.lessonSource(threshold,condition,'cpp').includes('esperar();'));
assert.equal(check(11,{value:'0'}).passed,false);
assert.equal(check(11,{value:'9'}).passed,false);
const rail=check(10,{choice:'4'});
assert.deepEqual(rail.frames.filter(x=>x.token==='rail').map(x=>x.rails),[2,3,4]);
assert.ok(rail.frames.at(-1).line.includes('detiene'));
assert.equal(check(12,{choice:'sub'}).passed,false);
for(const pair of [['wait','pass'],['wait','wait'],['pass','pass']])
 assert.equal(check(13,{yes:pair[0],no:pair[1]}).passed,false);
assert.equal(check(14,{blocks:['add','read','out']}).passed,false);
assert.match(check(14,{blocks:['read','add']}).message,/mostrar/);
assert.equal(check(14,{blocks:['read','add','sub','add','out']}).passed,true,'Equivalent solutions work');
const last=M.lesson(M.clean({cursor:14})),d={...M.empty(),blocks:['read','read','add','out']};
assert.equal(M.lessonSource(last,d,'java').split('int carga').length,2,'A second read reuses the declared variable');
assert.ok(M.lessonSource(last,d,'cpp').includes('std::cout << carga;'));
const growing=M.clean({cursor:3,due:[3,0,0,0,0],draft:{value:'2'}});
assert.equal(M.practice(growing,1),false,'A closed station stays closed');
assert.equal(M.reviewStation(growing),0);
assert.equal(M.practice(growing,0),true);
assert.equal(M.lesson(growing).reverse,true);
Object.assign(growing.drill.draft,{blocks:['send','off'],mark:'ok'});
assert.equal(M.next(growing),true);
assert.equal(growing.cursor,3);assert.equal(growing.draft.value,'2');
assert.equal(growing.due[0],1);assert.equal(growing.drill,null);
const dirty=M.clean({cursor:998,draft:{blocks:['on','bogus'],value:'a'.repeat(100),choice:{},attempts:999}});
assert.equal(dirty.cursor,M.TOTAL);
assert.deepEqual(dirty.draft.blocks,['on']);assert.equal(dirty.draft.value.length,4);
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const saveModule=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('root.Save={KEY'));
const env={Lumina:{RadioModel:M,FlowModel:F}};vm.runInNewContext(saveModule,env);
const Save=env.Lumina.Save,old=Save.fresh();delete old.radio;
old.started=true;old.scene='metro';old.cityGate=true;old.checkpoints={metro:{x:200,y:270}};old.learningLanguage='cpp';
const updated=Save.clean(old);assert.equal(updated.radio.cursor,0);assert.equal(updated.cityGate,true);assert.equal(updated.scene,'metro');assert.equal(updated.learningLanguage,'cpp');
updated.radio=growing;const records=new Map(),storage={setItem:(k,v)=>records.set(k,v),getItem:k=>records.get(k)};
assert.equal(Save.save(storage,updated),true);
const saved=Save.load(storage);assert.equal(saved.radio.draft.value,'2');assert.equal(saved.checkpoints.metro.x,200);
console.log('RADIO PASS: all 15 challenges, alternate solutions, run traces, threshold inputs, practice priority, legacy games and draft recovery.');
