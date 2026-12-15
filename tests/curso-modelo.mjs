import assert from 'node:assert/strict';
import {guias} from '../app/guias.js';
import {fresh as freshBook,restore as restoreBook} from '../cuaderno/logica.mjs';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {run,printLine} from '../app/engine.js';
import {units,byId,lesson,unlocked,nextUnit,exerciseCount} from '../app/route.js';
import {KEY,empty,restore,save,active,advance,check,newDraft,start,submit,resultAt,display,searchState} from '../app/play.js';
import {readCsv,report,exportProject,csvExample} from '../app/projects.js';

const paths=[
 ['right','down','down','right'],
 ['up','up','right','right'],
 ['right','right','down','down']
];
function solution(q){
  const d={...newDraft(q),choice:q.answer,text:q.answer||'',picks:q.words||[],phase:3};
  if(q.kind==='trailPlan')d.picks=q.plan;
  if(q.kind==='grid')d.picks=paths[q.level];
  if(q.kind==='search'){
    d.picks=[];
    while(d.picks.length<3&&!searchState(q,d.picks).found)d.picks.push(searchState(q,d.picks).center);
  }
  return d;
}
function solve(state){
  const {d,q}=active(state);
  const {choice,text,picks,phase}=solution(q);
  Object.assign(d,{choice,text,picks,phase});
  const res=submit(state);
  assert.equal(res.ok,true,q.prompt+' · '+res.message);
  const xp=state.xp;submit(state);assert.equal(state.xp,xp);
  advance(state);return res;
}
function native(gallery,lang){
  const cwd=mkdtempSync(join(tmpdir(),'lumina-proyecto-'));
  const runFile=(bin,argv)=>execFileSync(bin,argv,{cwd,encoding:'utf8',timeout:20000}).trim();
  try{
    for(const award of ['mensaje','envio','filtro']){
      const sol=gallery[award],file=exportProject(sol);
      writeFileSync(join(cwd,file.name),file.text);
      const value=run(sol.source,lang,sol.input,!!sol.fn).value;
      const expected=Array.isArray(value)?value.join('\n'):String(value);
      if(lang==='cpp')runFile('g++',['-std=c++17',file.name,'-o','programa']);
      const actual=lang==='cpp'?runFile(join(cwd,'programa'),[]):runFile(lang==='java'?'java':'python3',[file.name]);
      assert.equal(actual,expected);
    }
    if(lang==='py'){
      const file=exportProject(gallery.reporte);
      writeFileSync(join(cwd,file.name),file.text);
      writeFileSync(join(cwd,'ventas.csv'),csvExample+'\nJueves,ilegible');
      for(const suffix of ['','_2']){
        runFile('python3',[file.name,'ventas.csv']);
        const result=readFileSync(join(cwd,'ventas_resumen'+suffix+'.csv'),'utf8');
        assert.equal(result.replaceAll('\r',''),report(csvExample+'\nJueves,ilegible',gallery.reporte.source).csv);
      }
    }
  }finally{rmSync(cwd,{recursive:true,force:true});}
}

let total=0;
for(const lang of ['py','java','cpp']){
  for(let seed=0;seed<3;seed++){
    const state=empty(lang);
    assert.equal(nextUnit({},'').id,'pasos');
    assert(!unlocked(byId('mapa'),{}));
    for(const u of units){
      state.visits[u.id]=seed;
      if(!state.done.balance){
        assert(!unlocked(byId('html'),state.done));
        assert(!unlocked(byId('csv'),state.done));
      }
      if(u.specialty)state.track=u.track;
      assert.equal(nextUnit(state.done,state.track)?.id,u.id);
      assert(unlocked(u,state.done));
      start(state,u.id);
      let n=0;
      while(state.page==='lesson'){
        const {q}=active(state);
        assert(q.tip&&q.hint&&q.prompt);
        const variant=lesson(u.id,lang,seed+1)[n];
        assert.notDeepEqual(q,variant,'Sin variante para '+q.prompt);
        if(q.kind==='predict'){
          const r=resultAt(q,newDraft(q));
          assert.equal(r.error,undefined,q.prompt);
          assert.equal(display(r.value,q.lang).replaceAll(' · ',', '),q.answer,q.prompt);
        }
        if(q.choices){
          assert.equal(new Set(q.choices).size,q.choices.length);
          for(const choice of q.choices.filter(a=>a!==q.answer)){
            assert.equal(check(q,{...newDraft(q),choice}).ok,false,q.prompt+' · '+choice);
          }
        }
        if(q.words)assert.equal(new Set(q.words).size,q.words.length);
        assert.equal(check(q,newDraft(q)).ok,false,'Respuesta inicial · '+q.prompt);
        solve(state);n++;total++;
        assert(n<=lesson(u.id,lang,seed).length);
      }
      assert.equal(n,lesson(u.id,lang,seed).length);
      assert.equal(state.page,'summary');assert.equal(state.done[u.id],true);
      if(u.id==='balance')assert.equal(nextUnit(state.done,''),undefined);
    }
    assert.equal(Object.keys(state.done).length,units.length);
    assert.equal(state.xp,exerciseCount()*10);
    assert.deepEqual(Object.keys(state.gallery),['mensaje','envio','filtro','habito','reporte']);
    for(const v of Object.values(state.gallery))assert(exportProject(v).text.includes(v.source.split('\n')[0]));
    if(!seed&&process.env.LUMINA_NATIVE==='1')native(state.gallery,lang);
    const before=state.xp;
    start(state,'voz');while(state.page==='lesson')solve(state);
    assert.equal(before,state.xp);
  }
}
assert(!unlocked(byId('voz'),{}));assert(unlocked(byId('voz'),{},true));
assert.deepEqual(run('mostrar "Nube"','pseudo').value,['Nube']);
assert.deepEqual(run('LEER n\nGUARDAR n + 2 EN n\nMOSTRAR n','pseudo',{n:6}).value,[8]);
assert(run('MOSTRAR n','pseudo',{n:6}).error);
assert(run('SI 2 > 1 ENTONCES\nMOSTRAR "Sí"','pseudo').error);
assert(run('SINO\nMOSTRAR "Sí"','pseudo').error);
assert(run('MOSTRAR window.alert()','pseudo').error);
assert(run('MOSTRAR "Ana"\nFIN SI','pseudo').error);
const legacy=empty('cpp');delete legacy.revision;delete legacy.followBase;delete legacy.returning;
start(legacy,'voz');solve(legacy);active(legacy).d.choice='"Nube"';submit(legacy);
active(legacy).d.result.message='Anterior';
const reopened=restore({getItem:()=>JSON.stringify(legacy)});
assert(reopened.returning);assert.equal(reopened.lang,'cpp');
assert.match(active(reopened).d.result.message,/comillas/);
assert.equal(reopened.xp,10);assert.equal(active(reopened).d.attempts,1);
start(reopened,'pasos');solve(reopened);start(reopened,'voz');
assert.equal(active(reopened).s.at,1);assert.equal(active(reopened).d.choice,'"Nube"');
assert.equal(reopened.xp,20);
const state=empty();
start(state,'voz');const {d,q}=active(state);d.choice=q.choices[1];submit(state);submit(state);
assert.equal(d.attempts,2);assert.equal(state.practice['voz.0'].misses,2);
d.hint=true;
const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
assert(save(storage,state));assert(mem.has(KEY));
const restored=restore(storage);
assert.equal(active(restored).d.hint,true);
assert.equal(solve(restored).retry,true);
while(restored.page==='lesson'){
  const a=active(restored);
  if(a.item.again)assert.notEqual(a.q.answer,q.answer);
  solve(restored);
}
assert.equal(restored.xp,50);assert.equal(restored.summary.count,6);assert.deepEqual(restored.practice,{});
assert.deepEqual(restore({getItem:()=>'{'}),empty());
assert.equal(save({setItem:()=>{throw Error('lleno');}},state),false);
const exam=empty();
start(exam,'caja');solve(exam);solve(exam);
const before=active(exam);before.d.showExample=true;
assert.equal(solve(exam).retry,true);assert(!exam.done.caja);
assert.notEqual(active(exam).q.tip,before.q.tip);
solve(exam);assert(exam.done.caja);
const capstone=lesson('balance').at(-1);
assert(!check(capstone,{text:'return 22'}).ok);
assert(!check(capstone,{text:capstone.answer.replace('>=','>')}).ok);
assert(!check(capstone,{text:capstone.answer.replace('i = i + 1','i = i')}).ok);
assert.match(run('while True:\n  print(1)').error,/límite/);
assert.match(run('print(datos[1])','py',{datos:[1]}).error,/posición/);
assert(run('print(globalThis.alert())').error);
assert(run('int n = "dos";','java').error);
assert(run('n = 3;','cpp').error);
assert.equal(run('print(2 + 3 * 4)').value[0],14);
assert.equal(run(printLine('7 / 2','java'),'java').value[0],3);
assert.equal(run('print(7 / 2)').value[0],3.5);
assert.throws(()=>readCsv('dia,total\nlunes,40'));
assert.deepEqual(readCsv('dia,importe\nLunes,80\nMartes,\n,3\n"A,B","-5"\nNivel,12"\nBlanco,1000001'),{data:[80,-5],skipped:[3,4,6,7]});
const py=lesson('reporte').at(-1).answer;
assert.equal(report(csvExample,py).total,95);
assert.equal(report('dia,importe\n'+'Prueba,11\n'.repeat(5000),py).total,55000);
assert.throws(()=>report('dia,importe\n'+'Prueba,11\n'.repeat(5001),py));
for(const unit of units.filter(u=>!u.exam)){
  const guide=guias[unit.id];
  assert(guide.title && guide.goal && guide.rule && guide.question && guide.why,unit.id);
  assert.equal(guide.cases.length,2);
  assert(guide.options[guide.answer]);
}
const previousBook={...freshBook(),page:3,unlocked:4,harbor:{draft:'carga >= 4',report:true}};
const resumedBook=restoreBook(previousBook);
assert.equal(resumedBook.harbor.draft,'carga >= 4');
assert.equal(resumedBook.unlocked,4);
assert.equal(resumedBook.harbor.experiment,3);
assert.equal(resumedBook.harbor.reason,0);
console.log(units.length+' lecciones, '+exerciseCount()+' ejercicios y '+total+' soluciones verificadas. Progreso, repaso, dominio y exportaciones correctos.');
