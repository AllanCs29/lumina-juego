import {run} from '../app/engine.js?v=1.6.1';

export const bridgeLoads = [1, 2, 3];
export const harborLoads = [0, 1, 2, 3, 4, 5, 6];
export const operators = ['>', '>=', '=='];
export const hours = ['auto', 'dawn', 'day', 'dusk', 'night'];
export const languages = {py: 'Python', cpp: 'C++', java: 'Java'};
export const answerText = {down: 'Baja', wait: 'Espera'};
export const bridgeRule = 'carga >= 2';
export const names = ['Predicción', 'Reparación', 'Diagrama', 'Muelle de Bruma', 'Resumen'];

export function readRule(value) {
  let text = String(value ?? '').trim().replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/≠/g, '!=').replace(/\s+/g, ' ').toLowerCase();
  if (!text) throw new Error('Escribe la comparación que decidirá si se enciende el faro.');
  if (text.length > 90) throw new Error('En esta guardia basta una comparación con carga y un número.');
  while (text.startsWith('(') && text.endsWith(')') && !/\)\s*[<>=!]/.test(text)) text=text.slice(1,-1).trim();
  text = text.replace(/\(\s*(carga|-?\d+)\s*\)/g, '$1');
  const match = /^(carga|-?\d+)\s*(>=|<=|==|!=|>|<)\s*(carga|-?\d+)$/.exec(text);
  if (!match) throw new Error(/(^|[^<>=!])=([^=]|$)/.test(text) ? 'Para preguntar si dos cantidades son iguales se escribe ==. También puedes probar > o <.' : 'Usa carga, un signo de comparación y un número. Las teclas de abajo insertan los símbolos.');
  if ((match[1]==='carga') === (match[3]==='carga')) throw new Error('Compara la cantidad guardada en carga con un número de baterías.');
  return [match[1], match[2], match[3]].join(' ');
}

export function gate(condition, load) {
  const program = 'LEER carga\nSI '+condition+' ENTONCES\nMOSTRAR "down"\nSINO\nMOSTRAR "wait"\nFIN SI';
  const result = run(program, 'pseudo', {carga:load});
  if (result.error) throw new Error(result.error);
  return result.out[0];
}
export function checks(condition, loads, required, branches = {yes:'down',no:'wait'}) {
  return loads.map(load=>{
    const branch=gate(condition,load)==='down' ? 'yes' : 'no';
    const actual=branches[branch];
    const wanted = required(load) ? 'down' : 'wait';
    return {load,branch,actual,wanted,pass:actual===wanted};
  });
}
export function harborTest(text) {
  try {
    const condition=readRule(text);
    const rows=checks(condition,harborLoads,n=>n>3);
    const limits=[3,4,0,1,2,5,6];
    const mismatch=limits.map(n=>rows[n]).find(row=>!row.pass);
    return {condition, rows, mismatch, ok:!mismatch};
  } catch(e) {return {error:e.message, ok:false};}
}
export function snippet(condition, lang) {
  if (lang==='py') return 'if '+condition+':\n    print("Encender")\nelse:\n    print("Esperar")';
  const print=lang==='cpp' ? (s=>'std::cout << "'+s+'" << std::endl;') : (s=>'System.out.println("'+s+'");');
  return 'if ('+condition+') {\n    '+print('Encender')+'\n} else {\n    '+print('Esperar')+'\n}';
}
export function period(hour) {
  if(hour<5 || hour>=21) return 'night';
  if(hour<9) return 'dawn';
  if(hour<17) return 'day';
  return 'dusk';
}
export function fresh() {
  return {version:1, page:0, unlocked:0, time:'auto', lang:'py', mistakes:[0,0,0,0],
    prediction:{load:2, pick:null},
    repair:{load:2, found:false, last:null, op:'>', report:false},
    flow:{yes:null, no:null, target:'yes', trace:2, report:false},
    harbor:{draft:'',report:false,experiment:0,reason:0,words:'',guess:''}};
}
export function restore(raw) {
  const s=fresh();
  if (!raw || raw.version!==1) return s;
  const bounded=(v,max,def=0)=>Number.isInteger(v)&&v>=0&&v<=max?v:def;
  const action=v=>Object.hasOwn(answerText,v)?v:null;
  s.unlocked=bounded(raw.unlocked,4);
  s.page=bounded(raw.page,s.unlocked);
  if(hours.includes(raw.time)) s.time=raw.time;
  if(Object.hasOwn(languages,raw.lang)) s.lang=raw.lang;
  if(Array.isArray(raw.mistakes)) s.mistakes=s.mistakes.map((_,i)=>bounded(raw.mistakes[i],1000));
  const p=raw.prediction??{}, r=raw.repair??{}, d=raw.flow??{}, h=raw.harbor??{};
  s.prediction={load:bridgeLoads.includes(p.load)?p.load:2,pick:action(p.pick)};
  s.repair={load:bridgeLoads.includes(r.load)?r.load:2,found:r.found===true,last:bridgeLoads.includes(r.last)?r.last:null,op:operators.includes(r.op)?r.op:'>',report:r.found===true&&r.report===true};
  const yes=action(d.yes),no=action(d.no);
  s.flow={yes,no,target:d.target==='no'?'no':'yes',trace:bridgeLoads.includes(d.trace)?d.trace:2,report:Boolean(yes&&no&&d.report===true)};
  const draft=typeof h.draft==='string'?h.draft.slice(0,90):'';
  const report=h.report===true;
  s.harbor={draft,report,experiment:bounded(h.experiment,3,draft||report||s.unlocked===4?3:0),
    reason:bounded(h.reason,3),
    words:typeof h.words==='string'?h.words.slice(0,280):'',guess:['three','four','both'].includes(h.guess)?h.guess:''};
  return s;
}
