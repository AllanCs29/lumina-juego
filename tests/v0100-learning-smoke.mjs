import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const elements=new Map();
const element=()=>({hidden:true,setAttribute(){},addEventListener(){},append(){},querySelector(){return null;}});
const document={createElement:element,body:{append(){}},head:{append(){}},getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},querySelector(){return null;},addEventListener(){}};
const env={window:{Lumina:{},addEventListener(){}},document,console};
const root=env.window.Lumina;
vm.runInNewContext(readFileSync(new URL('../flow-model.js',import.meta.url),'utf8'),env);
vm.runInNewContext(readFileSync(new URL('../written-logic.js',import.meta.url),'utf8'),env);
for(const marker of ['root.Program=','root.CityVariables=','root.LogicLabModel=','root.Save='])vm.runInNewContext(scripts.find(s=>s.includes(marker)),env);
root.Game=class{};root.Physics={};root.Narrative={};
vm.runInNewContext(readFileSync(new URL('../gameplay-core.js',import.meta.url),'utf8'),env);
const {FlowModel:M,Save,CityVariables:V,LogicLabModel:L}=root;
let checks=0;
const check=(value,message)=>{assert.ok(value,message);checks++;};
const v=M.initial('variables');
check(!M.verify('variables',v).passed,'Blank numeric fields are incomplete, not zero');
v.find(n=>n.id==='calc').value='4';check(M.verify('variables',v).passed,'One diagram handles every battery');
for(const charge of [-8,-1,0,1,7,45])check(M.run(v,{charge}).output===charge+4,'Generalizes beyond the displayed cases');
v.find(n=>n.id==='calc').value='3';check(!M.verify('variables',v).passed,'Wrong arithmetic is rejected');
v.find(n=>n.id==='calc').value='4; process.exit()';check(!M.run(v,{charge:2}).valid,'Learner text cannot execute code');
v.find(n=>n.id==='calc').value='4';v.find(n=>n.id==='calc').next='calc';
check(!M.run(v,{charge:2}).valid,'Infinite graph is stopped');
check(M.run(v,{charge:2}).trace.length<=M.MAX_STEPS,'Execution is bounded');
v.find(n=>n.id==='calc').next='missing';check(!M.run(v,{charge:2}).valid,'Dangling edge cannot succeed');
check(M.sanitize([{id:'start',op:'start'},{id:'start',op:'end'}])===null,'Duplicate node ids are rejected');
const metro=M.initial('metro');check(!M.verify('metro',metro).passed,'Crossed wires are a real failure');
const d=metro.find(n=>n.id==='test');d.yes='on';d.no='off';
check(!M.verify('metro',metro).passed,'Wiring alone cannot repair OR');
d.value='AND';check(M.verify('metro',metro).passed,'All eight boolean combinations pass');
check(M.verify('metro',metro).cases.length===8,'Both branches are exercised');
const node=(id,op,next='',value='')=>({id,op,next,value,yes:'',no:''});
const archive=[node('start','start','read'),node('read','readSensors','init'),node('init','initTotal','second','0'),node('second','addSensor','first','1'),node('first','addSensor','show','0'),node('show','showTotal','end'),node('end','end')];
check(M.verify('archive',archive).passed,'Equivalent order of additions is accepted');
archive[3].value='2';check(!M.verify('archive',archive).passed,'Wrong sensor is rejected with varying data');
archive[3].value='3';check(!M.run(archive,{sensors:[1,2,3]}).valid,'Out-of-bounds sensor reports an error');
archive[3].value='1';archive[2].value='';check(!M.verify('archive',archive).passed,'Missing initialization is not guessed');
archive[2].value='0';
check(V.evaluate([{type:'ADD',value:'4'}]).ok,'Editable numeric block opens the same physical bridge');
check(!V.evaluate([{type:'ADD',value:''}]).ok,'Empty editable block cannot unlock bridge');
check(!V.evaluate([{type:'ADD',value:'2.5'}]).ok,'Integer lesson rejects fractions');
check(V.evaluate(['ADD2','ADD2']).ok,'Existing saves retain their legacy operations');
check(V.evaluate([{type:'MUL',value:'9'},{type:'ADD',value:'1'}]).overload,'Original circuit limits still apply');
for(const program of [['ADD2','ADD2'],[{type:'MUL',value:'3'},{type:'ADD',value:'2'}],[{type:'SUB',value:'1'}]]){
 const result=V.evaluate(program),preview=M.run(M.fromVariables(program),{chargeMin:0,chargeMax:9});
 check(preview.memory.carga===result.value,'Preview and actual circuit have identical memory');
 check(preview.gate===result.ok,'Preview and actual circuit choose identical branch');
}
check(!M.run(M.fromVariables([{type:'MUL',value:'10'}]),{chargeMin:0,chargeMax:9}).valid,'Preview respects circuit overload');
const saved=Save.clean({...Save.fresh(),learningLanguage:'java',cityProgram:[{type:'ADD',value:'-'}],worldDrafts:{metro:['ENERGY','NETWORK'],archive:['SET0','BAD']},worldFailures:{metro:3},diagramDrafts:{variables:M.initial('variables'),metro,archive},diagramProofs:{variables:true}});
check(saved.learningLanguage==='java','Java preference survives migration');
check(saved.cityProgram[0].value==='-','Incomplete typed value is saved exactly');
check(saved.worldDrafts.metro.join(',')==='ENERGY,NETWORK','Unfinished world sequence survives save');
check(saved.worldDrafts.archive.join(',')==='SET0','Unknown operations cannot enter a restored console');
check(saved.diagramDrafts.archive.length===7,'Diagram blocks and connections survive save');
check(saved.diagramProofs.variables&&!saved.diagramProofs.metro,'A draft is not a proof of mastery');
check(Save.clean({version:1,cityVariableSolved:true,metroRelays:[true,true]}).cityVariableSolved,'Existing unlocked bridges are preserved');
check(!Save.clean({version:1,cityVariableSolved:true}).diagramProofs.variables,'Old saves do not falsely claim diagram mastery');
let data='';const storage={setItem(key,value){data=value;},getItem(){return data;}};
check(Save.save(storage,saved),'Save succeeds with working storage');
check(Save.load(storage).diagramDrafts.archive[3].value==='1','Reload preserves typed diagram data');
check(!Save.save({setItem(){throw Error('quota');}},saved),'Failed writes are reported honestly');

const directions=[{type:'REPEAT',count:3,body:[{type:'EAST'},{type:'PULSE'}]}];
const robot=root.Program.run('beacon',directions,true),robotGraph=M.fromRobot(directions);
check(robot.success&&robot.steps===6&&robot.trace.length===7,'Robot animation keeps its exact number of action frames');
check(robot.flowFrames.every(frame=>robotGraph.some(node=>node.id===frame.id)),'Robot trace is grounded in its own graph');
check(robot.flowFrames.filter(f=>f.id==='r0test'&&f.branch==='yes').length===3,'Robot visually returns to the loop condition three times');
check(robot.flowFrames.at(-1).memory.interruptores===3,'Robot diagram reaches the actual switches');
const blocked=root.Program.run('cityNix',[{type:'WEST'}],true);
check(blocked.flowFrames.at(-1).id==='r0'&&blocked.flowFrames.at(-1).error,'Collision highlights the actual failing instruction');
const islandEnv={};vm.runInNewContext(readFileSync(new URL('../island-map.js',import.meta.url),'utf8'),islandEnv);
const atlas=islandEnv.Lumina.IslandAtlas,home=atlas.dock(atlas.PORTS[0]);
check(atlas.afloat(home.x,home.y)&&!atlas.afloat(73,133),'Boat spawns at the dock and collides with land');
for(const p of atlas.PORTS){
 const destination=atlas.dock(p),path=atlas.route(home,destination);
 check(path.length>0&&path.every(pt=>atlas.afloat(pt.x,pt.y)),'Each port can be reached through navigable water');
 const allClear=path.every((pt,index)=>{
  const before=index?path[index-1]:home;
  return [0,.25,.5,.75,1].every(t=>atlas.afloat(before.x+(pt.x-before.x)*t,before.y+(pt.y-before.y)*t));
 });
 check(allClear,'Automatic sailing clears the actual coastline the whole way');
 check(path.at(-1).x===destination.x&&path.at(-1).y===destination.y,'Route actually arrives at '+p.id);
}
check(!atlas.discovered(Save.fresh(),atlas.PORTS[4]),'The chart does not unlock the final island early');
check(atlas.discovered({seaChart:{visited:['tower']}},atlas.PORTS[4]),'Previously discovered docks allow return travel');
check(atlas.clean({x:-1,y:9,visited:{includes:true}}).x===home.x,'Invalid saved positions recover at the first dock');
root.IslandAtlas=atlas;
check(Save.clean({version:1,seaChart:{active:true,x:91,y:170,visited:['district','fake']}}).seaChart.visited.join(',')==='district','An interrupted voyage survives save and invalid ports are removed');
const W=root.WrittenLogic,correct={condition:'(carga < meta)',whenTrue:'meta - carga',whenFalse:'0'};
for(const lang of W.LANGUAGES){
 const report=W.simulate(lang,correct);
 check(report.passed,lang+' handles below/at/above target');
 check(report.cases.every(c=>c.trace.at(-1).memory.salida===c.target),'Typed code and diagram return the same result');
 check(!W.simulate(lang,{...correct,whenTrue:'4'}).passed,'A memorized example cannot pass');
}
check(W.simulate('cpp',{condition:'carga >= meta',whenTrue:'0',whenFalse:'-(carga - meta)'}).passed,'Opposite branch plus algebraically equivalent return is accepted');
check(W.simulate('java',{...correct,condition:'meta = 3'}).field==='condition','Assignment is not a Java comparison');
check(W.simulate('pseudo',{...correct,condition:'meta = carga'}).cases.length===6,'Single equality in pseudocode is accepted');
check(W.simulate('python',{...correct,whenTrue:'meta.__class__'}).field==='whenTrue','Expressions are parsed as data');
check(W.simulate('java',{...correct,whenFalse:'1;'}).field==='whenFalse','A field contains a single expression');
check(W.simulate('cpp',{...correct,whenTrue:'9999*9999*9999'}).cases.some(c=>c.error),'Integer overflow is explained');
check(Save.clean({version:1,writtenDrafts:{java:{condition:'carga <',whenTrue:'',whenFalse:'0'}},writtenProofs:['java','bad']}).writtenDrafts.java.condition==='carga <','An unfinished function survives save');
check(!M.sanitizeDrafts({metro:[]}).metro,'Unreadable early scaffold resets to the lesson');
const loop=['READ_CHARGE','REPEAT3_ADD2','OUTPUT'];
const loopGraph=M.fromOperations(loop,L.OPS),loopRun=L.runProgram(4,loop,{initialCharge:4,target:10});
check(loopGraph.find(n=>n.id==='op1test').shape==='decision','Loop is drawn as a decision');
check(loopGraph.find(n=>n.id==='op1inc').next==='op1test','Loop back edge exists');
check(loopRun.frames.filter(f=>f.id==='op1test').map(f=>f.branch).join(',')==='yes,yes,yes,no','All three iterations and the exit are visible');
check(loopRun.frames.every(f=>loopGraph.some(n=>n.id===f.id)),'Every interpreter frame belongs to the drawn graph');
check(loopRun.frames.at(-1).memory.salida===10,'Actual interpreter supplies the preview output');

// Execute generated Java, rather than checking whether its text resembles Java.
const dir=mkdtempSync(path.join(tmpdir(),'lumina-java-'));
try{
 for(const [ops,input,expected] of [
  [['READ_CHARGE','ADD3','OUTPUT'],'4\n','7'],
  [['READ_CHARGE','REPEAT3_ADD2','OUTPUT'],'4\n','10'],
  [['SET0','SENSOR0','SENSOR1','OUTPUT'],'5\n2\n9\n','7'],
  [['ENERGY','NETWORK','AND','NOT_ALARM','AND','OUTPUT'],'1\n1\n0\n','true'],
  [['ENERGY','NETWORK','AND','NOT_ALARM','AND','OUTPUT'],'1\n1\n1\n','false'],
  [['READ_CHARGE','ADD3','TEST5','OUTPUT'],'1\n','false']
 ]){
  const source=path.join(dir,'Main.java');writeFileSync(source,L.translateProgram('java',ops));
  const run=spawnSync('java',[source],{input,encoding:'utf8',timeout:20000});
  assert.equal(run.status,0,'Java preview must compile and run: '+run.stderr);
  check(run.stdout.trim().endsWith(expected),'Java output matches interpreter: '+expected);
 }
 const javaFile=path.join(dir,'Main.java');
 writeFileSync(javaFile,'class Main { '+W.sourceFor('java',correct)+' public static void main(String[] args) {System.out.println(reserva(2,6));System.out.println(reserva(8,5));} }');
 const java=spawnSync('java',[javaFile],{encoding:'utf8',timeout:20000});
 check(java.status===0&&java.stdout.trim()==='4\n0','Written Java executes with the same results as its graph');
 const cppFile=path.join(dir,'winch.cpp'),binary=path.join(dir,'winch');
 writeFileSync(cppFile,'#include <iostream>\n'+W.sourceFor('cpp',correct)+'\nint main(){std::cout << reserva(2,6) << " " << reserva(8,5);}');
 const cpp=spawnSync('g++',['-std=c++17',cppFile,'-o',binary],{encoding:'utf8',timeout:20000});
 check(cpp.status===0&&spawnSync(binary,[],{encoding:'utf8'}).stdout==='4 0','Written C++ compiles and matches its graph');
 const py=spawnSync('python3',['-c',W.sourceFor('python',correct)+'\nprint(reserva(2,6),reserva(8,5))'],{encoding:'utf8',timeout:20000});
 check(py.status===0&&py.stdout.trim()==='4 0','Written Python executes with the same results as its graph');
}finally{rmSync(dir,{recursive:true,force:true});}
console.log('LEARNING PASS: '+checks+' checks · diagrams, branches, transfer, input validation, recovery and executable Java');
