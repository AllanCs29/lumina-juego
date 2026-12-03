/* Traduce las estructuras escritas en la misión de código al mismo grafo que usan las piezas. */
(function(root){
  'use strict';
  const M=root.Motor,C=root.Codigo;
  function parse(text,lang,input='datos'){
    const py=lang==='python',out=['inicio','leer '+input],stack=[],known=new Set([input]);
    let row=0,expectedIndent=false,prevIndent=0;
    function fail(message){const e=Error('Línea '+Math.max(1,row)+' · '+message);e.partial=[...out,'','fin'];throw e;}
    function close(){const top=stack.pop();if(!top)fail('Hay un cierre sin bloque.');out.push(top.kind==='cond'?'cerrar si':'cerrar ciclo');}
    function checkExpr(s){const n=C.nativeExpr(s,lang);try{M.expression(n);}catch(e){fail(e.message);}return n;}
    if(text.length>2200)fail('Usa hasta 2200 caracteres en este programa.');
    for(const line of text.replace(/\r/g,'').split('\n')){
      row++;const raw=line.replace(/\t/g,'    '),s=raw.trim();
      if(!s||s.startsWith(py?'#':'//'))continue;
      if(out.length>44)fail('Usa hasta 44 instrucciones.');
      const indent=raw.length-raw.trimStart().length;
      const isElse=py?s==='else:':/^}\s*else\s*\{$/.test(s);
      if(py){
        if(expectedIndent&&indent<=prevIndent)fail('Sangra el cuerpo de la condición o del ciclo.');
        if(!expectedIndent&&indent>prevIndent)fail('Esta sangría no sigue a una condición o ciclo.');
        while(stack.length&&indent<=stack.at(-1).indent){
          if(isElse&&indent===stack.at(-1).indent&&stack.at(-1).kind==='cond')break;
          close();
        }
        const context=stack.at(-1);
        if(context&&indent>context.indent){
          if(context.body===undefined)context.body=indent;
          else if(context.body!==indent)fail('Alinea las instrucciones del mismo bloque.');
        }else if(indent!==0&&!isElse)fail('Alinea esta instrucción con el bloque que la contiene.');
      }
      expectedIndent=false;prevIndent=indent;
      if(isElse){
        if(stack.at(-1)?.kind!=='cond'||stack.at(-1).other)fail('Revisa a qué if pertenece else.');
        out.push('sino');stack.at(-1).other=true;expectedIndent=py;continue;
      }
      if(!py&&s==='}'){close();continue;}
      const header=py?/^(if|while)\s+(.+):$/.exec(s):/^(if|while)\s*\((.+)\)\s*\{$/.exec(s);
      if(header){
        const cond=checkExpr(header[2]),kind=header[1]==='if'?'cond':'loop';
        out.push((kind==='cond'?'si ':'mientras ')+cond);stack.push({kind,indent});expectedIndent=py;continue;
      }
      let body=s,decl;
      if(!py&&(decl=/^(int|auto|boolean|bool)\s+([a-z][a-z_0-9]*)\s*=(?!=)/.exec(body))){
        if((lang==='java'&&['auto','bool'].includes(decl[1]))||(lang==='cpp'&&decl[1]==='boolean'))fail('Revisa el tipo usado en '+C.langs[lang]+'.');
        if(known.has(decl[2]))fail('Esta variable ya está declarada.');
        known.add(decl[2]);body=body.slice(decl[1].length).trimStart();
      }
      const inc=!py&&/^([a-z][a-z_0-9]*)\+\+;$/.exec(body);
      if(inc)body=inc[1]+' = '+inc[1]+' + 1;';
      const add=/^([a-z][a-z_0-9]*)\s*([+\-])=\s*(.+)$/.exec(body);
      if(add)body=add[1]+' = '+add[1]+' '+add[2]+' '+add[3];
      let rawLine;try{rawLine=C.fromLine(body,lang);}catch(e){fail(e.message);}
      const n=M.node(rawLine);
      if(n.kind==='return')fail('Muestra el resultado del programa en la salida.');
      if(n.kind==='set'&&!py&&!known.has(n.name))fail('Declara '+n.name+' con un tipo antes de asignarle un valor.');
      if(n.kind==='set')known.add(n.name);
      out.push(rawLine);
    }
    if(expectedIndent)fail('Escribe la primera instrucción del bloque.');
    if(stack.length&&!py)fail('Falta una llave de cierre.');
    while(stack.length)close();
    if(out.length===2)fail('Escribe las instrucciones que usan la lista de entrada.');
    out.push('fin');return out;
  }
  function body(lines,lang,inputs){
    const snippet=C.source(lines,lang,inputs);
    return snippet.split('\n').filter(s=>!s.includes('estacion.leer')).join('\n');
  }
  root.Programa={parse,body};
})(typeof window==='undefined'?globalThis.Lumina:window.Lumina);
