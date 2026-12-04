/* Motor de un diagrama estructurado. Cada paso de la vista usa las mismas aristas que la evaluación. */
(function (root) {
  'use strict';
  const fail = message => { throw new Error(message); };
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const id = /^[a-z][a-z0-9_]*$/;
  const fmt = value => Array.isArray(value) ? '[' + value.map(fmt).join(', ') + ']' :
    typeof value === 'boolean' ? (value ? 'verdadero' : 'falso') : String(value);
  const precedence = {o:1, y:2, '==':3, '!=':3, '<':4, '>':4, '<=':4, '>=':4, '+':5, '-':5, '*':6, '%':6};
  function tokens(source) {
    if (source.length > 160) fail('Acorta esta expresión a 160 caracteres.');
    const regex = /\s+|"(?:[^"\\]|\\["\\])*"|\d+|[a-zA-Z_][a-zA-Z_0-9]*|<=|>=|==|!=|[+\-*%<>()[\]]/gy;
    const list = [];
    for (let pos = 0; pos < source.length;) {
      regex.lastIndex = pos;
      const match = regex.exec(source);
      if (!match) fail('Revisa el signo «' + source[pos] + '».');
      if (match[0].trim()) list.push(match[0]);
      pos = regex.lastIndex;
    }
    return list;
  }
  function expression(source) {
    const ts = tokens(source); let at = 0;
    const expect = t => { if (ts[at++] !== t) fail('Falta «' + t + '» en la expresión.'); };
    function parse(min) {
      const t = ts[at++]; let node;
      if (t === '(') { node = parse(0); expect(')'); }
      else if (t === '-' || t === 'no') node = {op:'unary', t, a:parse(t === 'no' ? 3 : 7)};
      else if (t === 'verdadero' || t === 'falso') node = {op:'value', v:t === 'verdadero'};
      else if (t && /^\d+$/.test(t)) node = {op:'value', v:Number(t)};
      else if (t && t[0] === '"') node = {op:'value', v:JSON.parse(t)};
      else if (t && id.test(t)) {
        node = {op:'name', t};
        if (ts[at] === '(') { at++; node = {op:'call', t, a:parse(0)}; expect(')'); }
      } else fail('Escribe un valor, una variable o un cálculo.');
      while (ts[at] === '[') { at++; node = {op:'index', a:node, b:parse(0)}; expect(']'); }
      while (own(precedence, ts[at]) && precedence[ts[at]] >= min) {
        const op = ts[at++]; node = {op, a:node, b:parse(precedence[op] + 1)};
      }
      return node;
    }
    const result = parse(0);
    if (at !== ts.length) fail('Sobra «' + ts[at] + '». Une los valores con una operación.');
    return result;
  }
  function numeric(value) {
    if (!Number.isSafeInteger(value)) fail('Este cálculo necesita un número entero.');
    return value;
  }
  function logical(value) {
    if (typeof value !== 'boolean') fail('La pregunta del rombo debe dar verdadero o falso.');
    return value;
  }
  function value(node, memory, call) {
    const run = a => value(a, memory, call);
    switch (node.op) {
      case 'value': return typeof node.v === 'number' ? numeric(node.v) : node.v;
      case 'name':
        if (!own(memory, node.t)) fail('«' + node.t + '» está vacía. Primero lee o guarda un valor.');
        return memory[node.t];
      case 'unary': return node.t === 'no' ? !logical(run(node.a)) : -numeric(run(node.a));
      case 'call': {
        const arg = run(node.a);
        if (node.t !== 'largo') return call(node.t, arg);
        if (!Array.isArray(arg) && typeof arg !== 'string') fail('Largo necesita una lista o un texto.');
        return arg.length;
      }
      case 'index': {
        const a = run(node.a), b = numeric(run(node.b));
        if (!Array.isArray(a) || b < 0 || b >= a.length) fail('La posición ' + b + ' queda fuera de la lista. La primera es 0.');
        return a[b];
      }
      case 'y': return logical(run(node.a)) && logical(run(node.b));
      case 'o': return logical(run(node.a)) || logical(run(node.b));
    }
    const a = run(node.a), b = run(node.b);
    if (node.op === '==' || node.op === '!=') return node.op === '==' ? a === b : a !== b;
    numeric(a); numeric(b);
    switch (node.op) {
      case '+': return numeric(a+b);
      case '-': return numeric(a-b);
      case '*': return numeric(a*b);
      case '%': if (b === 0) fail('El divisor debe ser distinto de cero.'); return a%b;
      case '<': return a<b;
      case '>': return a>b;
      case '<=': return a<=b;
      case '>=': return a>=b;
      default: fail('Operación desconocida.');
    }
  }
  const simple = {inicio:'start', fin:'end', encender:'on', apagar:'off', emitir:'send', sino:'else',
    'cerrar si':'join', 'cerrar ciclo':'back', 'cerrar funcion':'endfn'};
  const shapes = {start:'terminal',end:'terminal',read:'io',print:'io',cond:'diamond',loop:'diamond',
    fn:'sub',return:'sub',join:'join',back:'join',else:'join',endfn:'join',empty:'empty'};
  function node(raw) {
    raw = (raw || '').trim();
    let kind = own(simple,raw)?simple[raw]:undefined, name = '', expr = '', arg = '', m;
    if (!raw) kind = 'empty';
    else if (!kind) {
      if ((m = /^leer ([a-z][a-z_0-9]*)$/.exec(raw))) { kind='read'; name=m[1]; }
      else if ((m = /^([a-z][a-z_0-9]*)\s*=\s*(.+)$/.exec(raw))) { kind='set'; name=m[1]; expr=m[2]; }
      else if ((m = /^(mostrar|si|mientras|devolver) (.+)$/.exec(raw))) {
        kind = {mostrar:'print',si:'cond',mientras:'loop',devolver:'return'}[m[1]]; expr=m[2];
      } else if ((m = /^funcion ([a-z][a-z_0-9]*)\(([a-z][a-z_0-9]*)\)$/.exec(raw))) {
        kind='fn'; name=m[1]; arg=m[2];
      } else kind='bad';
    }
    return {raw,kind,name,expr,arg,shape:shapes[kind] || 'process'};
  }
  function title(n) {
    const labels={start:'Inicio',end:'Fin',on:'Encender faro',off:'Apagar faro',send:'Emitir señal',else:'Sino',join:'Unir caminos',back:'Volver al rombo',endfn:'Fin de función',empty:'Colocar pieza'};
    if (labels[n.kind]) return labels[n.kind];
    if (n.kind==='set') return n.name+' ← '+n.expr;
    if (n.kind==='cond'||n.kind==='loop') return (n.kind==='loop'?'Mientras ':'¿')+n.expr+(n.kind==='cond'?'?':'');
    return n.raw.charAt(0).toUpperCase()+n.raw.slice(1);
  }
  function diagram(lines, swapped = false, loose = false) {
    if (lines.length > 50) fail('Usa hasta 50 piezas por diagrama.');
    const ns = lines.map(node), links = ns.map((n,i)=>({next:i+1})), stack = [], branches = [], functions = Object.create(null);
    const issue = msg => { if (!loose) fail(msg); };
    if (ns[0]?.kind!=='start' || ns.at(-1)?.kind!=='end') issue('Coloca Inicio arriba y Fin al final del recorrido.');
    for (let i=0;i<ns.length;i++) {
      const n=ns[i], top=stack.at(-1), e=links[i];
      if (n.kind==='empty' || n.kind==='bad') issue(n.kind==='empty'?'Todavía hay un espacio sin pieza.':'Revisa la instrucción «'+n.raw+'».');
      if ((n.kind==='start' && i!==0) || (n.kind==='end' && i!==ns.length-1)) issue('El recorrido tiene un solo Inicio y un solo Fin.');
      if (n.expr && !loose) n.ast=expression(n.expr);
      if (['cond','loop','fn'].includes(n.kind)) {
        if (n.kind==='fn' && (stack.length || own(functions,n.name) || n.name==='largo')) issue('Dale a cada función su propio nombre y colócala fuera de las decisiones.');
        stack.push({i,kind:n.kind});
      } else if (n.kind==='else') {
        if (top?.kind!=='cond' || top.other!==undefined) issue('Sino necesita un Si abierto.');
        else top.other=i;
      } else if (['join','back','endfn'].includes(n.kind)) {
        if (top?.kind!==({join:'cond',back:'loop',endfn:'fn'}[n.kind])) { issue('Revisa qué decisión, ciclo o función cierra esta pieza.'); continue; }
        stack.pop();const opening=links[top.i];
        if (n.kind==='endfn') { opening.next=i+1; functions[ns[top.i].name]={at:top.i,end:i,arg:ns[top.i].arg}; }
        else {
          opening.yes=top.i+1; opening.no=n.kind==='back'?i+1:top.other===undefined?i:top.other+1;
          if (top.other!==undefined) branches.push({header:top.i,divider:top.other,merge:i});
          if (n.kind==='back') e.next=top.i;
        }
      } else if (n.kind==='return' && !stack.some(s=>s.kind==='fn')) issue('Devolver debe quedar dentro de una función.');
    }
    if (stack.length) issue('Falta cerrar un Si, un ciclo o una función.');
    for (const {header,divider,merge} of branches) {
      for (const edge of links) for (const key of ['next','yes','no']) if (edge[key]===divider) edge[key]=merge;
      links[header].no=divider;
      if (swapped) [links[header].yes,links[header].no]=[links[header].no,links[header].yes];
    }
    return {ns,links,functions};
  }
  function simulate(lines, inputs={}, swapped=false) {
    const trace=[], out=[], memory=Object.create(null), world={light:false,sent:false};
    let position=0, ticks=0;
    const snapshot = (i, mem, note) => trace.push({i,mem:{...mem},out:[...out],world:{...world},note});
    try {
      const {ns,links,functions} = diagram(lines, swapped);
      function walk(first,end,mem,depth) {
        if (depth>8) fail('La función se llamó demasiadas veces.');
        for (let i=first; i<end;) {
          position=i;
          if (++ticks>180) fail('El recorrido superó 180 pasos. Revisa qué valor acerca el ciclo a su salida.');
          const n=ns[i], e=links[i];let next=e.next, note=title(n);
          function call(name,arg) {
            if (!own(functions,name)) fail('Define primero la función «'+name+'».');
            const f=functions[name], local=Object.create(null);local[f.arg]=arg;
            snapshot(f.at,local,'Llamada a '+name);const res=walk(f.at+1,f.end,local,depth+1);position=i;
            if (res===undefined) fail('La función «'+name+'» debe devolver un valor.');
            return res;
          }
          const get = () => value(n.ast,mem,call);
          switch(n.kind) {
            case 'on': world.light=true; break;
            case 'off': world.light=false; break;
            case 'send': if (world.light) world.sent=true; note=world.light?'Señal recibida':'El barco no vio luz'; break;
            case 'read':
              if (!own(inputs,n.name)) fail('La estación no entrega una entrada llamada «'+n.name+'».');
              mem[n.name]=inputs[n.name];note='Leer '+n.name+' → '+fmt(mem[n.name]);break;
            case 'set': mem[n.name]=get();note=n.name+' ← '+fmt(mem[n.name]); break;
            case 'print': {const result=get();out.push(result);note='Salida → '+fmt(result);break;}
            case 'cond': case 'loop': {const yes=logical(get());next=yes?e.yes:e.no;note=title(n)+' → '+(yes?'Sí':'No');break;}
            case 'return': {const res=get();snapshot(i,mem,'Devuelve '+fmt(res));return res;}
          }
          snapshot(i,mem,note);i=next;
        }
      }
      walk(0,ns.length,memory,0);
      return {trace,out,world,mem:memory};
    } catch (e) { return {trace,out,world,mem:memory,error:e.message,at:position}; }
  }
  root.Motor={node,title,diagram,simulate,fmt,expression,tokens,own};
})(typeof window==='undefined'?(globalThis.Lumina=globalThis.Lumina||{}):(window.Lumina=window.Lumina||{}));
