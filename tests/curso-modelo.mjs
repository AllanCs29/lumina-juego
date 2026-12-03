import assert from 'node:assert/strict';
import fs from 'node:fs';
for (const name of ['motor','codigo','programa','ruta','progreso']) await import('../curso-'+name+'.js');
const {Motor:M,Codigo:C,Programa:W,Ruta:R,Progreso:P}=globalThis.Lumina;
const langs=['python','java','cpp'];
const shell=fs.readFileSync('index.html','utf8');
assert.equal(shell,fs.readFileSync('curso.html','utf8'));
const worker=fs.readFileSync('sw.js','utf8');
for(const [,file] of shell.matchAll(/(?:src|href)="\.\/([^"?]+)\?v=0\.12\.0"/g)){assert.ok(fs.existsSync(file));assert.ok(worker.includes("'"+file+"'"));}
assert.equal(JSON.parse(fs.readFileSync('manifest.webmanifest')).orientation,'portrait-primary');
assert.equal(R.units.length,10);assert.equal(R.all.length,43);assert.equal(new Set(R.all.map(l=>l.id)).size,R.all.length);
assert.ok(R.units.every(u=>u.lessons.at(-1).kind==='build'));assert.equal(R.all.at(-1).slots,null);
let examples=0;
for(const lang of langs){
 const s=P.fresh();
 for(const l of R.all){
  const d=P.blank(l);
  assert.equal(P.next(s).id,l.id);
  assert.equal(P.grade(l,d,lang).ok,false,'La lección ya se resolvía sin jugar '+l.id);
  for(const t of l.tests){
   const r=M.simulate(l.program,t.en);assert.ok(P.passes(t,r),l.id+' '+r.error);examples++;
   const src=C.source(l.program,lang,t.en);assert.ok(src.length>1);assert.ok(!src.includes('undefined'));
  }
  if(l.kind==='tap')d.choice=l.at;
  if(l.kind==='predict')d.choice=P.observed(P.sample(l,d),l.observe);
  if(['fit','build'].includes(l.kind)){
   for(const op of l.slots?l.slots.map(i=>l.program[i]):l.program)assert.ok(P.palette(l).includes(op));
   d.lines=[...l.program];
  }
  if(l.kind==='write')d.entry=l.program[l.at].slice(l.prefix.length);
  if(l.kind==='code')d.typed[lang]=C.line(l.program[l.at],lang);
  if(l.kind==='program')d.typed[lang]=W.body(l.program,lang,l.tests[0].en);
  if(l.kind==='wire'){d.wire=true;assert.equal(P.grade(l,d,lang).ok,false);d.wire=false;}
  const g=P.grade(l,d,lang);assert.ok(g.ok,l.id+' '+lang+' '+g.message);P.record(s,l,d,g);s.drafts[l.id]=d;
  assert.equal(s.done[l.id],true);
 }
 assert.equal(P.next(s),undefined);
 const memory=new Map();const store={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
 assert.ok(P.save(store,s));const back=P.load(store);
 assert.equal(Object.keys(back.done).length,43);
 for(const l of R.all)assert.ok(P.grade(l,back.drafts[l.id],lang).ok,'Se perdió el borrador de '+l.id);
}
function run(body,en={}){return M.simulate(['inicio',...body,'fin'],en);}
assert.deepEqual(run(['leer datos','mostrar largo(datos)','mostrar datos[0]'],{datos:[3,7]}).out,[2,3]);
assert.match(run(['leer datos','mostrar datos[2]'],{datos:[]}).error,/posición/);
assert.match(run(['mientras verdadero','cerrar ciclo']).error,/180/);
assert.match(run(['mostrar sin_dato']).error,/vacía/);
assert.match(run(['si 1','cerrar si']).error,/verdadero/);
assert.match(run(['mostrar 1 + "1"']).error,/entero/);
assert.match(run(['mostrar 4 % 0']).error,/divisor/);
assert.deepEqual(run(['mostrar falso y sin_dato','mostrar verdadero o sin_dato','mostrar no 1 == 2']).out,[false,true,true]);
assert.match(run(['mostrar globalThis.alert(1)']).error,/signo|Sobra/);
assert.match(run(['sino']).error,/Sino/);
assert.match(run(['funcion doble(x)','cerrar funcion','mostrar doble(2)']).error,/devolver/);
assert.deepEqual(run(['funcion doble(x)','devolver x + x','cerrar funcion','x = 8','mostrar doble(2)','mostrar x']).out,[4,8]);
const mission=R.all.find(l=>l.kind==='program');
for(const lang of langs){
 const sample=W.body(mission.program,lang,mission.tests[0].en),wrong=sample.replace('>= 4','> 4');
 const d=P.blank(mission);d.typed[lang]=wrong;assert.equal(P.grade(mission,d,lang).ok,false);
 assert.throws(()=>W.parse(lang==='python'?'while 1 < 2:\nprint(1)':'while (1 < 2) {\n',lang));
 const alt=sample.replaceAll('listos','total').replaceAll(' >= 4',' > 3');d.typed[lang]=alt;assert.ok(P.grade(mission,d,lang).ok);
}
assert.deepEqual(M.simulate(W.parse('i = 0\nif i > 1:\n  print(1)\nelse:\n  print(2)','python'),{datos:[]}).out,[2]);
const old=JSON.stringify({learningLanguage:'cpp',radio:{cursor:9}});
const map=new Map([[P.LEGACY,old]]);const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
const migrated=P.load(storage);assert.equal(migrated.lang,'cpp');assert.equal(migrated.known.length,3);assert.deepEqual(migrated.done,{});
P.save(storage,migrated);assert.equal(map.get(P.LEGACY),old);
map.set(P.KEY,'incompleto');assert.equal(P.load(storage).current,'u1r1');assert.equal(P.save(null,migrated),false);
console.log(R.all.length+' retos · '+examples+' combinaciones de entrada/lenguaje · migración, trazas y guardado verificados.');
