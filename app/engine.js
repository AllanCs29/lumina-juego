// Small deterministic teaching runtime. The learner's source never runs as host JavaScript.
export const languages={py:'Python',java:'Java',cpp:'C++'};
export const show=(v,lang='py')=>Array.isArray(v)?'['+v.map(x=>show(x,lang)).join(', ')+']':
  typeof v==='boolean'&&lang==='py'?(v?'True':'False'):String(v);
const fail=message=>{throw new Error(message);};
const isName=s=>typeof s==='string'&&/^[a-zA-Z_]\w*$/.test(s);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const number=v=>{if(typeof v!=='number'||!Number.isFinite(v)||Math.abs(v)>1e12)fail('Aquí se necesita un número válido. Revisa si tiene comillas.');return v;};
const bool=v=>{if(typeof v!=='boolean')fail('La condición necesita una pregunta que se responda con verdadero o falso.');return v;};
const priority={or:1,'||':1,and:2,'&&':2,'==':3,'!=':3,'>':4,'<':4,'>=':4,'<=':4,'+':5,'-':5,'*':6,'/':6,'%':6};
const types={int:'entero',double:'decimal',float:'decimal',String:'texto',string:'texto',bool:'lógico',boolean:'lógico'};
function split(expr){
  if(expr.length>220)fail('Divide el cálculo en dos líneas más sencillas.');
  const regex=/\s+|"(?:[^"\\]|\\["\\n])*"|'(?:[^'\\]|\\['\\n])*'|\d+(?:\.\d+)?|[a-zA-Z_]\w*|>=|<=|==|!=|&&|\|\||[+\-*/%<>()!.[\]]/gy;
  const tokens=[];
  for(let at=0;at<expr.length;){
    regex.lastIndex=at;
    const part=regex.exec(expr);
    if(!part)fail(expr[at]==='='?'Para comparar usa ==. Un solo = guarda un valor.':'Revisa «'+expr[at]+'». Si es texto, enciérralo entre comillas.');
    if(part[0].trim())tokens.push(part[0]);
    at=regex.lastIndex;
  }
  return tokens;
}
function expression(source,lang){
  const ts=split(source);let k=0;
  const eat=token=>{if(ts[k++]!==token)fail('Falta '+token+' en tu cálculo.');};
  function part(min=0){
    const t=ts[k++];let a;
    if(t==='('){a=part();eat(')');}
    else if(t==='-'||t==='!'||t==='not'){
      if((t==='!'&&lang==='py')||(t==='not'&&lang!=='py'))fail('En '+languages[lang]+' escribe '+(lang==='py'?'not':'!')+' para invertir una condición.');
      a={op:'unary',t,arg:part(t==='not'?3:7)};
    }else if(t==='len'&&ts[k]==='('){
      if(lang!=='py')fail('En este lenguaje usa '+(lang==='java'?'datos.length':'datos.size()')+'.');
      k++;a={op:'len',arg:part()};eat(')');
    }else if(t&&/^\d/.test(t))a={op:'literal',v:number(Number(t))};
    else if(t&&/^["']/.test(t)){
      if(lang!=='py'&&t[0]==="'")fail('Para escribir texto en '+languages[lang]+' usa comillas dobles.');
      a={op:'literal',v:t.slice(1,-1).replace(/\\(["'\\n])/g,(_,c)=>c==='n'?'\n':c)};
    }else if((lang==='py'?['True','False']:['true','false']).includes(t))a={op:'literal',v:t.toLowerCase()==='true'};
    else if(isName(t))a={op:'name',name:t};
    else fail('Falta un valor. Prueba con un número, texto entre comillas o una variable.');
    while(ts[k]==='['||ts[k]==='.'){
      if(ts[k++]==='['){a={op:'get',arg:a,index:part()};eat(']');}
      else{
        if(lang==='java')eat('length');
        else if(lang==='cpp'){eat('size');eat('(');eat(')');}
        else fail('En Python puedes contar los elementos con len(datos).');
        a={op:'len',arg:a};
      }
    }
    while(own(priority,ts[k])&&priority[ts[k]]>=min){
      const op=ts[k++];
      if((lang==='py'&&['&&','||'].includes(op))||(lang!=='py'&&['and','or'].includes(op)))fail('En '+languages[lang]+' combina las condiciones con '+(lang==='py'?'and u or.':'&& o ||.'));
      a={op,left:a,right:part(priority[op]+1)};
    }
    return a;
  }
  const result=part();
  if(k<ts.length)fail('Revisa «'+ts[k]+'». Cada valor necesita una operación o su propia línea.');
  return result;
}
function calculate(node,vars,lang){
  const get=n=>calculate(n,vars,lang);
  switch(node.op){
    case 'literal':return node.v;
    case 'name':if(lang==='pseudo'&&!own(vars,node.name))fail('La caja «'+node.name+'» está vacía. Lee o guarda el dato antes de usarlo. Si quieres mostrar la palabra, ponla entre comillas.');if(!own(vars,node.name))fail('«'+node.name+'» aún no tiene valor. Revisa el nombre o asígnale uno antes.');return vars[node.name];
    case 'len':{const list=get(node.arg);if(!Array.isArray(list))fail('Cuenta los elementos de la lista de entrada.');return list.length;}
    case 'get':{
      const list=get(node.arg),i=get(node.index);
      if(!Array.isArray(list)||!Number.isInteger(i)||i<0||i>=list.length)fail('La posición '+i+' cae fuera de la lista. La primera posición es 0.');
      return list[i];
    }
    case 'unary':return node.t==='-'?-number(get(node.arg)):!bool(get(node.arg));
    case 'and':case '&&':return bool(get(node.left))&&bool(get(node.right));
    case 'or':case '||':return bool(get(node.left))||bool(get(node.right));
  }
  const a=get(node.left),b=get(node.right);
  if(node.op==='==')return a===b;
  if(node.op==='!=')return a!==b;
  if(node.op==='+'&&typeof a==='string'&&typeof b==='string'){
    if(a.length+b.length>300)fail('El mensaje se hizo demasiado largo.');
    return a+b;
  }
  number(a);number(b);
  switch(node.op){
    case '+':return number(a+b);
    case '-':return number(a-b);
    case '*':return number(a*b);
    case '/':case '%':
      if(b===0)fail('No puedes dividir entre cero. Comprueba el divisor.');
      if(node.op==='%')return lang==='py'?((a%b)+b)%b:a%b;
      return lang!=='py'&&lang!=='pseudo'&&Number.isInteger(a)&&Number.isInteger(b)?Math.trunc(a/b):number(a/b);
    case '>':return a>b;case '<':return a<b;case '>=':return a>=b;case '<=':return a<=b;
    default:fail('Operación desconocida.');
  }
}
function statement(line,lang){
  let raw=line.trim(),m;
  const py=lang==='py';
  if(raw===(py?'else:':'else {'))return {op:'else'};
  const condition=py?/^(if|while)\s+(.+):$/:/^(if|while)\s*\((.+)\)\s*\{$/;
  if((m=condition.exec(raw)))return {op:m[1],expr:expression(m[2],lang)};
  if(!py&&!raw.endsWith(';'))fail('Termina esta instrucción con ;');
  if(raw.endsWith(';'))raw=raw.slice(0,-1).trim();
  if((m=/^return\s+(.+)$/.exec(raw)))return {op:'return',expr:expression(m[1],lang)};
  const print=py?/^print\s*\((.*)\)$/:lang==='java'?/^System\.out\.println\s*\((.*)\)$/:/^(?:std::)?cout\s*<<\s*(.+?)(?:\s*<<\s*(?:(?:std::)?endl|'\\n'))?$/;
  if((m=print.exec(raw)))return {op:'print',expr:expression(m[1],lang)};
  if(!py&&(m=/^([a-zA-Z_]\w*)\+\+$/.exec(raw)))raw=m[1]+' += 1';
  if((m=/^([a-zA-Z_]\w*)\s*([+\-])=\s*(.+)$/.exec(raw)))raw=m[1]+' = '+m[1]+' '+m[2]+' ('+m[3]+')';
  if((m=/^(?:(int|double|float|String|string|bool|boolean)\s+)?([a-zA-Z_]\w*)\s*=(?!=)\s*(.+)$/.exec(raw))){
    const [,type,name,expr]=m;
    if(type&&(py||(lang==='java'&&['string','bool'].includes(type))||(lang==='cpp'&&['String','boolean'].includes(type))))fail('Revisa el tipo de esta variable en '+languages[lang]+'.');
    return {op:'set',name,type,expr:expression(expr,lang)};
  }
  fail('Revisa la instrucción. Escribe una orden por línea y respeta sus paréntesis.');
}
// Spanish teaching notation. We reuse the expression evaluator but parse the control
// structure explicitly, so a line in the trace is always a line the learner can see.
function parsePseudo(source){
  const root={body:[]},stack=[root];
  for(const [i,line] of source.replace(/\r/g,'').split('\n').entries()){
    const raw=line.trim();if(!raw)continue;
    try{
      let m;
      const group=stack.at(-1);
      const add=props=>group.body.push({line:i+1,raw,...props});
      if((m=/^LEER\s+([a-zA-Z_]\w*)$/i.exec(raw)))add({op:'read',name:m[1]});
      else if((m=/^MOSTRAR\s+(.+)$/i.exec(raw)))add({op:'print',expr:expression(m[1],'py')});
      else if((m=/^GUARDAR\s+(.+)\s+EN\s+([a-zA-Z_]\w*)$/i.exec(raw)))add({op:'set',name:m[2],expr:expression(m[1],'py')});
      else if((m=/^SI\s+(.+)\s+ENTONCES$/i.exec(raw))){
        const item={op:'if',expr:expression(m[1],'py'),body:[]};
        add(item);stack.push(group.body.at(-1));
      }else if(/^SI\s*NO$/i.test(raw)){
        if(group.op!=='if'||group.alt)fail('SINO corresponde a una pregunta SI anterior.');
        if(!group.body.length)fail('Escribe qué pasa cuando la pregunta se cumple.');
        group.alt=[];stack[stack.length-1]={op:'else',body:group.alt};
      }else if(/^FIN\s*SI$/i.test(raw)){
        if(stack.length<2)fail('Para cerrar una decisión, primero escribe SI.');
        if(!group.body.length)fail('Escribe qué ocurre en este camino antes de cerrarlo.');
        stack.pop();
      }else if(/^MOSTRAR\b/i.test(raw))fail('Deja un espacio después de MOSTRAR y escribe el mensaje entre comillas.');
      else if(/^GUARDAR\b/i.test(raw))fail('Usa GUARDAR, el cálculo y EN seguido del nombre de la caja.');
      else if(/^SI\b/i.test(raw))fail('Escribe SI, la pregunta y luego ENTONCES.');
      else if(/^["']/.test(raw))fail('Ese es el mensaje. Añade MOSTRAR antes del texto para dar la orden.');
      else fail('Aquí usamos pseudocódigo. Prueba con MOSTRAR "Hola".');
      if(stack.length>10)fail('Divide el plan en partes más pequeñas.');
    }catch(e){e.line=i+1;throw e;}
  }
  if(stack.length>1)fail('Falta FIN SI para cerrar la decisión.');
  if(!root.body.length)fail('Escribe tu primera instrucción.');
  return root.body;
}
function parse(source,lang){
  if(source.length>3200)fail('Este ejercicio acepta programas de hasta 3200 caracteres.');
  if(lang==='pseudo')return parsePseudo(source);
  const py=lang==='py',root={body:[],indent:0},stack=[root];
  let lineNo=0;
  for(const line of source.replace(/\r/g,'').split('\n')){
    lineNo++;let raw=line.trim();
    if(!raw||raw.startsWith(py?'#':'//'))continue;
    try{
      const spaces=line.replace(/\t/g,'    ').match(/^ */)[0].length;
      if(py){
        while(stack.length>1&&spaces<=stack.at(-1).header){
          if(!stack.at(-1).body.length)fail('Sangra las órdenes que pertenecen al bloque.');
          stack.pop();
        }
        const block=stack.at(-1);
        if(block.indent===undefined)block.indent=spaces;
        if(spaces!==block.indent)fail('Alinea las líneas de este bloque. La sangría señala cuáles van juntas.');
      }else if(raw.startsWith('}')){
        if(stack.length===1)fail('Esta llave no tiene bloque que cerrar.');
        stack.pop();raw=raw.slice(1).trimStart();if(!raw)continue;
      }
      const parent=stack.at(-1),s=statement(raw,lang);
      s.line=lineNo;s.raw=raw;
      if(s.op==='else'){
        const previous=parent.body.at(-1);
        if(previous?.op!=='if'||previous.alt)fail('Coloca else después de un if.');
        previous.alt=[];stack.push({body:previous.alt,header:spaces});
      }else{
        parent.body.push(s);
        if(s.op==='if'||s.op==='while'){s.body=[];stack.push({body:s.body,header:spaces});}
      }
      if(stack.length>10)fail('Divide el programa en bloques más pequeños.');
    }catch(e){e.line=lineNo;throw e;}
  }
  if(!py&&stack.length>1)fail('Falta cerrar un bloque con }.');
  if(py&&stack.length>1&&!stack.at(-1).body.length)fail('Escribe dentro del último bloque con una sangría.');
  if(!root.body.length)fail('Primero escribe o arma tu instrucción.');
  return root.body;
}
export function run(source,lang='py',input={},functionBody=false,maxSteps=260){
  const vars=Object.assign(Object.create(null),lang==='pseudo'?{}:input);
  const out=[],trace=[],declared=new Map(Object.keys(input).map(k=>[k,'entrada']));
  let answer,at=1,steps=0;
  function emit(s,detail){
    if(++steps>maxSteps)fail('Se alcanzó el límite de pasos. Comprueba que el contador avance hacia la salida.');
    if(trace.length>=260)return;
    trace.push({line:s.line,op:s.op,raw:s.raw,detail,vars:{...vars},out:[...out]});
  }
  function execute(list){
    for(const s of list){
      at=s.line;
      if(s.op==='while'||s.op==='if'){
        do{
          at=s.line;
          const take=bool(calculate(s.expr,vars,lang));
          emit(s,take?'Sí':'No');
          if(execute(take?s.body:s.alt||[]))return true;
          if(!take)break;
        }while(s.op==='while');
        continue;
      }
      if(s.op==='read'){
        if(!own(input,s.name))fail('Falta el dato de entrada para la caja «'+s.name+'».');
        vars[s.name]=input[s.name];emit(s,'Recibe '+show(vars[s.name],lang));continue;
      }
      const v=calculate(s.expr,vars,lang);
      if(s.op==='return'){
        if(!functionBody)fail('Aquí necesitas mostrar el resultado en pantalla. Usa la instrucción de salida.');
        answer=v;emit(s,'Devuelve '+show(v,lang));return true;
      }
      if(s.op==='print'){out.push(v);emit(s,'Salida · '+show(v,lang));continue;}
      if(lang!=='py'&&lang!=='pseudo'){
        if(!s.type&&!declared.has(s.name))fail('Declara '+s.name+' con su tipo antes de usarla.');
        if(s.type&&declared.has(s.name))fail('Ya declaraste '+s.name+'. Actualízala sin repetir el tipo.');
        if(s.type)declared.set(s.name,s.type);
        const t=declared.get(s.name);
        if(t!=='entrada'&&!(t==='int'?Number.isInteger(v):['double','float'].includes(t)?typeof v==='number':['String','string'].includes(t)?typeof v==='string':typeof v==='boolean'))fail('El valor de '+s.name+' debe ser de tipo '+types[t]+'.');
      }
      vars[s.name]=v;emit(s,s.name+' ← '+show(v,lang));
    }
    return false;
  }
  try{
    execute(parse(source,lang));
    if(functionBody&&answer===undefined)fail('La función llegó al final sin devolver el resultado.');
    return {value:functionBody?answer:out,trace,out,vars};
  }catch(e){return {error:e.message,line:e.line||at,trace,out,vars};}
}
function typeOf(v,lang){
  if(Array.isArray(v))return lang==='java'?'int[]':'vector<int>';
  if(typeof v==='string')return lang==='java'?'String':'string';
  if(typeof v==='boolean')return lang==='java'?'boolean':'bool';
  return Number.isInteger(v)?'int':'double';
}
export function printLine(expr,lang){
  if(lang==='java')return 'System.out.println('+expr+');';
  if(lang==='cpp')return 'cout << '+(/[<>=!]|&&|\|\|/.test(expr)&&!expr.startsWith('"')?'('+expr+')':expr)+' << endl;';
  return 'print('+expr+')';
}
export function convertExpr(s,lang){
  if(lang==='py')return s;
  return s.replace(/"[^"]*"|len\((\w+)\)|\b(?:and|or|not|True|False)\b/g,(match,name)=>{
    if(name)return name+(lang==='cpp'?'.size()':'.length');
    return ({and:'&&',or:'||',not:'!',True:'true',False:'false'})[match]||match;
  });
}
export function translate(source,lang,inputs={}){
  if(lang==='py')return source;
  const known=new Set(Object.keys(inputs)),output=[];let depth=0;
  for(const row of source.split('\n')){
    const line=row.trim();if(!line)continue;
    const level=Math.floor((row.length-row.trimStart().length)/2),space='  '.repeat(level);
    while(depth>level){depth--;output.push('  '.repeat(depth)+'}');}
    let m;
    if(line==='else:'){output[output.length-1]+=' else {';depth++;}
    else if((m=/^(if|while) (.+):$/.exec(line))){output.push(space+m[1]+' ('+convertExpr(m[2],lang)+') {');depth++;}
    else if((m=/^print\((.+)\)$/.exec(line)))output.push(space+printLine(convertExpr(m[1],lang),lang));
    else{
      let prefix='';
      if((m=/^(\w+) = (.+)$/.exec(line))&&!known.has(m[1])){
        known.add(m[1]);
        const v=m[2].startsWith('"')?'':/^(True|False)$/.test(m[2])?true:/^\d+\.\d+$/.test(m[2])?1.1:0;
        prefix=typeOf(v,lang)+' ';
      }
      output.push(space+prefix+convertExpr(line,lang)+';');
    }
  }
  while(depth>0){depth--;output.push('  '.repeat(depth)+'}');}
  return output.join('\n');
}
export const indent=(s,n)=>s.split('\n').map(l=>' '.repeat(n)+l).join('\n');
function literal(v,lang){
  if(Array.isArray(v)&&lang!=='py')return (lang==='java'?'new int[]':'vector<int>')+'{'+v.join(', ')+'}';
  return typeof v==='string'?JSON.stringify(v):show(v,lang);
}
export function signature(name,input,lang){
  const params=Object.entries(input).map(([k,v])=>lang==='py'?k:typeOf(v,lang)+' '+k).join(', ');
  return (lang==='py'?'def ':lang==='java'?'static int ':'int ')+name+'('+params+')'+(lang==='py'?':':' {');
}
export function completeSource({name,input={},source,lang}){
  const args=Object.values(input).map(v=>literal(v,lang)).join(', ');
  const fn=name?signature(name,input,lang)+'\n'+indent(source,lang==='py'?4:2)+(lang==='py'?'\n':'\n}\n'):'';
  const body=name?printLine(name+'('+args+')',lang):source;
  if(lang==='py')return fn+(name?'\n':'')+body+'\n';
  if(lang==='java')return 'public class Main {\n'+(name?indent(fn,2)+'\n':'')+'  public static void main(String[] args) {\n'+indent(body,4)+'\n  }\n}\n';
  return '#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\n'+fn+'int main() {\n  cout << boolalpha;\n'+indent(body,2)+'\n  return 0;\n}\n';
}
