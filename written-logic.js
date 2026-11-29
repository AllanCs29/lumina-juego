/* The winch reads three learner-written expressions shared by every language route. */
(function(root){
 'use strict';
 const LANGUAGES=['pseudo','python','java','cpp','javascript'];
 const EXAMPLES=[{carga:2,meta:6},{carga:8,meta:5},{carga:4,meta:4},{carga:0,meta:7},{carga:9,meta:0},{carga:11,meta:15}];
 const FIELDS=['condition','whenTrue','whenFalse'];
 const MAX_LENGTH=96;
 function cleanDrafts(drafts){
  const result={};
  for(const lang of LANGUAGES){
   const item=drafts?.[lang];
   if(!item||typeof item!=='object'||Array.isArray(item))continue;
   result[lang]=Object.fromEntries(FIELDS.map(key=>[key,typeof item[key]==='string'?item[key].slice(0,MAX_LENGTH):'']));
  }
  return result;
 }
 function tokenize(source){
  if(typeof source!=='string'||!source.trim())throw Error('Escribe una expresión.');
  if(source.length>MAX_LENGTH)throw Error('La expresión es demasiado larga.');
  const tokens=[],pattern=/\s+|[A-Za-z_][A-Za-z_0-9]*|\d+|<=|>=|==|!=|<>|[=<>+*()-]/gy;
  for(let index=0;index<source.length;){
   pattern.lastIndex=index;const found=pattern.exec(source);
   if(!found)throw Error('Símbolo desconocido: '+source[index]);
   index=pattern.lastIndex;if(found[0].trim())tokens.push(found[0]);
  }
  return tokens;
 }
 function parse(source,condition,lang){
  if(['java','cpp','javascript'].includes(lang)&&String(source).includes('--'))throw Error('Separa la resta y el signo negativo con un espacio.');
  const tokens=tokenize(source);let position=0;
  function atom(){
   const token=tokens[position++];
   if(token==='('){
    const tree=sum();
    if(tokens[position++]!==')')throw Error('Cierra el paréntesis.');
    return tree;
   }
   if(token==='-')return {op:'neg',left:atom()};
   if(token==='carga'||token==='meta')return {name:token};
   if(/^\d+$/.test(token||'')){
    if(!/^(0|[1-9]\d*)$/.test(token)||Number(token)>9999)throw Error('Usa enteros de 0 a 9999 sin ceros iniciales.');
    return {value:Number(token)};
   }
   throw Error('Usa carga, meta o un número entero.');
  }
  function product(){
   let result=atom();
   while(tokens[position]==='*'){position++;result={op:'*',left:result,right:atom()};}
   return result;
  }
  function sum(){
   let result=product();
   while(['+','-'].includes(tokens[position])){const op=tokens[position++];result={op,left:result,right:product()};}
   return result;
  }
  // Parentheses around the entire comparison are optional in the editable condition.
  if(condition){
   while(tokens[0]==='('&&tokens.at(-1)===')'){
    let depth=0;const closes=tokens.findIndex(t=>{depth+=t==='('?1:t===')'?-1:0;return depth===0;});
    if(closes!==tokens.length-1)break;
    tokens.shift();tokens.pop();
   }
  }
  let result=sum();
  if(condition){
   let op=tokens[position++];
   if(lang==='pseudo'&&op==='=')op='==';
   if(lang==='pseudo'&&op==='<>')op='!=';
   if(!['<','>','<=','>=','==','!='].includes(op))throw Error('Compara dos cantidades con <, >, <=, >=, '+(lang==='pseudo'?'= o <>.':'== o !=.'));
   result={op,left:result,right:sum()};
  }
  if(position!==tokens.length)throw Error('Revisa el operador o el paréntesis junto a «'+tokens[position]+'».');
  return result;
 }
 function evaluate(node,env){
  if(node.name)return env[node.name];
  if(node.value!==undefined)return node.value;
  const a=evaluate(node.left,env),b=node.right?evaluate(node.right,env):null;
  let result;
  switch(node.op){
   case 'neg':result=-a;break;case '+':result=a+b;break;case '-':result=a-b;break;case '*':result=a*b;break;
   case '<':return a<b;case '>':return a>b;case '<=':return a<=b;case '>=':return a>=b;case '==':return a===b;case '!=':return a!==b;
  }
  if(!Number.isSafeInteger(result)||Math.abs(result)>2147483647)throw Error('El cálculo excede el rango entero del torno.');
  return result;
 }
 function sourceFor(lang,draft){
  const {condition:c,whenTrue:t,whenFalse:f}=draft;
  const condition=c||'___',yes=t||'___',no=f||'___';
  if(lang==='python')return 'def reserva(carga, meta):\n    if '+condition+':\n        return '+yes+'\n    return '+no;
  if(lang==='pseudo')return 'FUNCIÓN reserva(carga, meta)\n  SI '+condition+' ENTONCES\n    DEVOLVER '+yes+'\n  FIN SI\n  DEVOLVER '+no+'\nFIN FUNCIÓN';
  const signature=lang==='java'?'static int reserva(int carga, int meta)':lang==='cpp'?'int reserva(int carga, int meta)':'function reserva(carga, meta)';
  return signature+' {\n    if ('+condition+') {\n        return '+yes+';\n    }\n    return '+no+';\n}';
 }
 function simulate(lang,draft){
  const trees={};
  for(const field of FIELDS){
   try{trees[field]=parse(draft[field],field==='condition',lang);}
   catch(err){return {passed:false,error:err.message,field,cases:[]};}
  }
  const block=(id,shape,label,next)=>({id,op:'display',shape,label,next});
  const graph=[{id:'start',op:'start',next:'read'},block('read','io','Leer carga y meta','choose'),
   {...block('choose','decision',draft.condition,''),yes:'yes',no:'no'},
   {...block('yes','io','Devolver '+draft.whenTrue,'end'),lane:'left'},
   {...block('no','io','Devolver '+draft.whenFalse,'end'),lane:'right'},
   {id:'end',op:'end'}];
  const cases=EXAMPLES.map(env=>{
   const target=Math.max(0,env.meta-env.carga),trace=[{id:'start',memory:{}},{id:'read',memory:env}];let value=null,at='choose';
   try{
    const yes=evaluate(trees.condition,env);
    trace.push({id:'choose',memory:env,branch:yes?'yes':'no'});at=yes?'yes':'no';
    value=evaluate(yes?trees.whenTrue:trees.whenFalse,env);
    const memory={...env,salida:value};trace.push({id:at,memory},{id:'end',memory});
    return {value,target,env,correct:value===target,trace};
   }catch(err){trace.push({id:at,memory:env,error:err.message});return {value,target,env,correct:false,trace,error:err.message};}
  });
  return {passed:cases.every(c=>c.correct),error:'',graph,cases};
 }
 root.WrittenLogic={LANGUAGES,FIELDS,MAX_LENGTH,EXAMPLES,cleanDrafts,sourceFor,simulate};
})(typeof window!=='undefined'?(window.Lumina=window.Lumina||{}):(globalThis.Lumina=globalThis.Lumina||{}));
