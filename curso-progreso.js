(function(root){
  'use strict';
  const M=root.Motor, R=root.Ruta, C=root.Codigo;
  const KEY='lumina-curso-diagramas-v1', LEGACY='lumina-ecos-hielo-independent-v1';
  const ids=new Set(R.all.map(l=>l.id)), languages=['python','cpp','java'];
  const int=(v,lo,hi,base=lo)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:base;
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function fresh(old={}){
    const known=['Secuencias','Variables','Condiciones','Ciclos','Diagramas'].slice(0,Math.floor(int(old.radio?.cursor,0,15)/3));
    return {v:1,lang:languages.includes(old.learningLanguage)?old.learningLanguage:'python',known,scene:'home',current:R.all[0].id,
      begun:false,done:{},drafts:{},errors:{},visits:{}};
  }
  function blank(l,round=0){
    let lines=[...l.program];
    if(l.kind==='build'&&!l.slots)lines=[];
    else if(l.slots)for(const i of l.slots)lines[i]='';
    return {lines,round,choice:null,wire:null,entry:l.seed||'',typed:{},selected:l.slots?.[0]??-1,attempts:0,mark:'',hint:false,sample:0};
  }
  function cleanDraft(l,o){
    const d=blank(l);if(!o||typeof o!=='object')return d;
    if(['fit','build'].includes(l.kind)&&Array.isArray(o.lines)&&o.lines.length<=50&&o.lines.every(s=>typeof s==='string'&&s.length<=180)){
      if(l.slots&&o.lines.length===l.program.length)for(const i of l.slots)d.lines[i]=o.lines[i];
      else if(!l.slots)d.lines=[...o.lines];
    }
    if(typeof o.entry==='string')d.entry=o.entry.slice(0,160);
    for(const lang of languages)if(typeof o.typed?.[lang]==='string')d.typed[lang]=o.typed[lang].slice(0,l.kind==='program'?2200:180);
    d.round=int(o.round,0,999999);d.attempts=int(o.attempts,0,9999);d.selected=int(o.selected,-1,Math.max(-1,d.lines.length-1),d.selected);
    d.mark=['ok','miss'].includes(o.mark)?o.mark:'';d.hint=o.hint===true;d.sample=int(o.sample,0,l.tests.length-1);
    if(typeof o.choice==='string'||Number.isInteger(o.choice))d.choice=o.choice;
    if(typeof o.wire==='boolean')d.wire=o.wire;return d;
  }
  function load(storage){
    function read(key){try{return JSON.parse(storage?.getItem(key)||'null');}catch{return null;}}
    const base=fresh(read(LEGACY)||{}),o=read(KEY);
    if(!o||o.v!==1)return base;
    base.lang=languages.includes(o.lang)?o.lang:base.lang;
    if(Array.isArray(o.known))base.known=o.known.filter(x=>['Secuencias','Variables','Condiciones','Ciclos','Diagramas'].includes(x));
    for(const l of R.all){
      const k=l.id;
      if(o.done?.[k]===true)base.done[k]=true;
      if(o.drafts?.[k])base.drafts[k]=cleanDraft(l,o.drafts[k]);
      if(o.errors?.[k])base.errors[k]=int(o.errors[k],0,9999);
      if(o.visits?.[k])base.visits[k]=int(o.visits[k],0,999999);
    }
    base.begun=o.begun===true;
    base.current=ids.has(o.current)?o.current:base.current;
    base.scene=['home','lesson','review','book'].includes(o.scene)?o.scene:'home';
    return base;
  }
  function save(storage,s){try{if(!storage)return false;storage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
  function material(l,d,lang){
    if(l.kind==='program')return root.Programa.parse(d.typed[lang]||'',lang);
    const lines=[...d.lines];
    if(l.kind==='write')lines[l.at]=d.entry.trim()?l.prefix+d.entry.trim():'';
    if(l.kind==='code')lines[l.at]=d.typed[lang]?.trim()?C.fromLine(d.typed[lang],lang):'';
    return lines;
  }
  const sample=(l,d)=>l.tests[(d.round+d.sample)%l.tests.length];
  function observed(t,kind){return kind==='light'?(t.light?'Encendido':'Apagado'):t.out.map(M.fmt).join(', ');}
  function passes(t,result){
    return !result.error&&(!('out' in t)||same(t.out,result.out))&&(!('light' in t)||t.light===result.world.light)&&(!('sent' in t)||t.sent===result.world.sent);
  }
  function describe(result){
    if(result.error)return result.error;
    if(result.out.length)return result.out.map(v=>typeof v==='string'?'“'+v+'”':M.fmt(v)).join(' · ');
    return result.world.sent?'Señal recibida':result.world.light?'Faro encendido':'Sin salida';
  }
  function grade(l,d,lang){
    let lines;
    try{lines=material(l,d,lang);}catch(e){return {ok:false,message:e.message};}
    if(l.kind==='tap')return {ok:d.choice===l.at,message:d.choice===l.at?l.idea:'Esa pieza representa '+(d.choice===null?'otro paso':M.title(M.node(lines[d.choice])))+'. '+l.goal};
    if(l.kind==='predict'){
      const t=sample(l,d),target=observed(t,l.observe);
      return {ok:d.choice===target,message:d.choice===target?'Tu predicción coincide con el resultado del recorrido.':'Tu predicción y la máquina dieron resultados distintos. Usa Paso a paso para seguir cada cambio.'};
    }
    if(l.kind==='wire'&&d.wire===null)return {ok:false,message:'Toca el destino al que quieres conectar la salida Sí.'};
    const cases=l.tests.map((t,i)=>{const run=M.simulate(lines,t.en,d.wire===true);return {t,i,run,ok:passes(t,run)};});
    const bad=cases.find(c=>!c.ok);
    if(bad){
      let message=bad.run.error;
      if(!message&&'out' in bad.t){
        const expected=bad.t.out.length?bad.t.out.map(v=>typeof v==='string'?'“'+v+'”':M.fmt(v)).join(' · '):'ninguna salida';
        message='La prueba esperaba '+expected+' y obtuvo '+describe(bad.run)+'.';
      }
      if(!message)message=bad.t.sent&&!bad.run.world.sent?'El barco no recibió la señal. Mira el estado del faro cuando se ejecuta Emitir.':'El faro terminó '+(bad.run.world.light?'encendido':'apagado')+'. Revisa la orden que recibió.';
      return {ok:false,message,bad:bad.i,cases};
    }
    return {ok:true,message:cases.length>1?'Tu diagrama resolvió las '+cases.length+' entradas.':'La máquina llegó al resultado que buscabas.',cases};
  }
  function record(s,l,d,res){
    if(d.mark==='ok'&&res.ok)return;
    d.mark=res.ok?'ok':'miss';
    if(res.ok){s.done[l.id]=true;s.errors[l.id]=Math.max(0,(s.errors[l.id]||0)-1);}
    else{d.attempts=Math.min(9999,d.attempts+1);s.errors[l.id]=Math.min(9999,(s.errors[l.id]||0)+1);}
  }
  function next(s){return R.all.find(l=>!s.done[l.id]);}
  function review(s){return R.all.filter(l=>s.done[l.id]).sort((a,b)=>(s.errors[b.id]||0)-(s.errors[a.id]||0)||(s.visits[a.id]||0)-(s.visits[b.id]||0)||a.ui-b.ui||a.li-b.li);}
  function palette(l){
    const needed=l.slots?l.slots.map(i=>l.program[i]):l.program;
    const all=[...new Set([...needed,...(l.extras||[])])];
    const score=str=>Array.from(l.id+str).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
    return all.sort((a,b)=>score(a)-score(b));
  }
  root.Progreso={KEY,LEGACY,blank,load,save,fresh,material,sample,observed,passes,grade,record,describe,next,review,palette};
})(typeof window==='undefined'?globalThis.Lumina:window.Lumina);
