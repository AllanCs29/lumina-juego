(function(root){
  'use strict';
  const M=root.Motor;
  const langs={python:'Python',java:'Java',cpp:'C++',pseudo:'Pseudocódigo'};
  function translated(expr,lang){
    if(lang==='pseudo')return expr;
    const py=lang==='python';
    const operators={y:py?'and':'&&',o:py?'or':'||'};
    function render(a,inside=false){
      let s;
      switch(a.op){
        case 'value': return typeof a.v==='string'?JSON.stringify(a.v):typeof a.v==='boolean'?(py?(a.v?'True':'False'):String(a.v)):String(a.v);
        case 'name': return a.t;
        case 'index': return render(a.a)+'['+render(a.b)+']';
        case 'call': return a.t==='largo'?(py?'len('+render(a.a)+')':render(a.a)+(lang==='java'?'.length':'.size()')):a.t+'('+render(a.a)+')';
        case 'unary': s=(a.t==='no'?(py?'not ':'!'):'-')+render(a.a,true);break;
        default:s=render(a.a,true)+' '+(operators[a.op]||a.op)+' '+render(a.b,true);
      }
      return inside?'('+s+')':s;
    }
    try{return render(M.expression(expr));}catch{return expr;}
  }
  function typeOf(v,lang){
    if(Array.isArray(v))return lang==='java'?'int[]':'std::vector<int>';
    if(typeof v==='string')return lang==='java'?'String':'std::string';
    if(typeof v==='boolean')return lang==='java'?'boolean':'bool';
    return 'int';
  }
  function line(raw,lang,ctx={}){
    const n=M.node(raw),x=translated(n.expr,lang),py=lang==='python',java=lang==='java',end=py?'':';';
    if(lang==='pseudo'){
      const words={start:'Inicio',end:'Fin',join:'FinSi',back:'FinMientras',endfn:'FinFunción',else:'Sino'};
      return words[n.kind]||M.title(n).replace(/^¿(.*)\?$/,'Si $1');
    }
    switch(n.kind){
      case 'start':case 'end':return '';
      case 'endfn':case 'join':case 'back':return py?'':'}';
      case 'read':{
        const t=typeOf(ctx.inputs?.[n.name],lang),suffix=({'int[]':'Lista','std::vector<int>':'Lista',String:'Texto','std::string':'Texto',boolean:'Logico',bool:'Logico'})[t]||'Entero';
        return (py?'':t+' ')+n.name+' = '+(py?'estacion.leer':('estacion.leer'+suffix))+'("'+n.name+'")'+end;
      }
      case 'set':return (ctx.declare&&!py?(java?typeOf(ctx.val,lang):'auto')+' ':'')+n.name+' = '+x+end;
      case 'print': return py?'print('+x+')':java?'System.out.println('+x+');':'std::cout << '+x+" << '\\n';";
      case 'return':return 'return '+x+end;
      case 'cond':case 'loop':{
        const kw=n.kind==='cond'?'if':'while',cond=ctx.swap?(py?'not ('+x+')':'!('+x+')'):x;
        return py?kw+' '+cond+':':kw+' ('+cond+') {';
      }
      case 'else':return py?'else:':'} else {';
      case 'fn':return py?'def '+n.name+'('+n.arg+'):':(java?'static ':'')+'int '+n.name+'(int '+n.arg+') {';
      case 'on':case 'off':case 'send':return 'estacion.'+({on:'encender',off:'apagar',send:'emitir'}[n.kind])+'()'+end;
      default:return py?'# …':'// …';
    }
  }
  function source(lines,lang,inputs={},swapped=false){
    const output=[], known=new Set(), locals=new Set();
    const frames=M.simulate(lines,inputs,swapped).trace;
    let level=0,inFunc=false;
    for(const raw of lines){
      const n=M.node(raw),close=['else','join','back','endfn'].includes(n.kind);
      if(close)level=Math.max(0,level-1);
      if(n.kind==='fn'){inFunc=true;locals.clear();locals.add(n.arg);}
      const seen=inFunc?locals:known;
      const val=frames.find(f=>Object.hasOwn(f.mem,n.name))?.mem[n.name];
      const s=line(raw,lang,{inputs,declare:!seen.has(n.name),val,swap:n.kind==='cond'&&swapped});
      if(s)output.push('  '.repeat(level)+s);
      if(n.kind==='read'||n.kind==='set')seen.add(n.name);
      if(n.kind==='endfn')inFunc=false;
      if(['cond','loop','else','fn'].includes(n.kind))level++;
    }
    return output.join('\n') || '…';
  }
  function nativeExpr(text,lang){
    const words={True:'verdadero',False:'falso',true:'verdadero',false:'falso',and:'y',or:'o',not:'no',len:'largo'};
    const body=text.replace(/"(?:[^"\\]|\\.)*"|\b[a-zA-Z_]\w*\b|&&|\|\||!(?!=)/g,
      t=>t[0]==='"'?t:(words[t]||({'&&':' y ','||':' o ','!':'no '}[t])||t));
    return body.replace(/\b([a-z][a-z_0-9]*)\.length\b/g,'largo($1)').replace(/\b([a-z][a-z_0-9]*)\.size\(\)/g,'largo($1)').trim();
  }
  function fromLine(text,lang){
    let s=text.trim();
    if(!s)throw Error('Escribe una instrucción en '+langs[lang]+'.');
    if(s.length>180 || /[\n\r]/.test(s))throw Error('Este espacio admite una sola instrucción.');
    const py=lang==='python', pseudo=lang==='pseudo';
    if(!py&&!pseudo && !s.endsWith(';'))throw Error('Cierra la instrucción con punto y coma.');
    if(!py&&!pseudo)s=s.slice(0,-1).trim();
    let m,raw;
    if(pseudo)raw=s.replace('←','=').replace(/^Mostrar /i,'mostrar ').replace(/^Devolver /i,'devolver ');
    else if((m=/^return\s+(.+)$/.exec(s)))raw='devolver '+nativeExpr(m[1],lang);
    else if(py&&(m=/^print\((.+)\)$/.exec(s)))raw='mostrar '+nativeExpr(m[1],lang);
    else if(lang==='java'&&(m=/^System\.out\.println\((.+)\)$/.exec(s)))raw='mostrar '+nativeExpr(m[1],lang);
    else if(lang==='cpp'&&(m=/^std::cout\s*<<\s*(.+?)(?:\s*<<\s*(?:'\\n'|std::endl))?$/.exec(s)))raw='mostrar '+nativeExpr(m[1],lang);
    else if((m=/^([a-z][a-z_0-9]*)\s*=\s*(.+)$/.exec(s)))raw=m[1]+' = '+nativeExpr(m[2],lang);
    else throw Error('Revisa el ejemplo de sintaxis y el nombre de la instrucción.');
    const n=M.node(raw);
    if(!['set','print','return'].includes(n.kind))throw Error('Usa una asignación, una salida o un retorno.');
    M.expression(n.expr);return raw;
  }
  root.Codigo={langs,line,source,fromLine,nativeExpr};
})(typeof window==='undefined'?globalThis.Lumina:window.Lumina);
