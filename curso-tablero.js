(function(root){
  'use strict';
  const M=root.Motor, NS='http://www.w3.org/2000/svg';
  const $=id=>document.getElementById(id);
  function html(tag,cls='',label){const el=document.createElement(tag);el.className=cls;if(label!==undefined)el.textContent=label;return el;}
  function svg(tag,attrs){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs||{}))el.setAttribute(k,v);return el;}
  const colors={terminal:['#cfebd1','#88b79e'],process:['#ffdc99','#d9a359'],io:['#b6dfeb','#77aabb'],diamond:['#ffd0a0','#e0a76d'],sub:['#ded6f1','#b7a9d1'],join:['#cfdfd9','#9db7b0'],empty:['#284956','#aecbbb']};
  function shape(kind){
    const s=svg('svg',{viewBox:'0 0 180 54',preserveAspectRatio:'none','aria-hidden':'true'}),[fill,stroke]=colors[kind]||colors.process;
    const common={fill,stroke,'stroke-width':1.5,'vector-effect':'non-scaling-stroke'};
    let p;
    if(kind==='diamond')p=svg('path',{d:'M90 1 L178 27 L90 53 L2 27 Z',...common});
    else if(kind==='io')p=svg('path',{d:'M17 2 H178 L163 52 H2 Z',...common});
    else p=svg('rect',{x:1.5,y:2,width:177,height:50,rx:kind==='terminal'?25:kind==='join'?14:5,...common});
    if(kind==='empty')p.setAttribute('stroke-dasharray','5 4');
    s.append(p);
    if(kind==='sub')for(const x of [9,171])s.append(svg('path',{d:'M'+x+' 5 V49',stroke,'stroke-width':2,'vector-effect':'non-scaling-stroke'}));
    return s;
  }
  const islandPixels=[
    ['...y...','..yyy..','..mmm..','...y...','..mmm..','..mym..','.mmmmm.'],
    ['.......','...y...','..mmm..','.m...m.','.m.y.m.','.m.y.m.','.mmmmm.'],
    ['.......','..y.y..','.......','m.....m','mmmmmmm','.m...m.','mm...mm'],
    ['...y...','..yyy..','.......','.m...m.','..m.m..','...m...','..mmm..'],
    ['...y...','..m.m..','.m...m.','...m...','..mmm..','...m...','.mmmmm.'],
    ['m.....m','m..y..m','mmmmmmm','.m.m.m.','.m.m.m.','.m.m.m.','.......'],
    ['.......','..yyy..','..m.m..','.mmmmm.','.m.y.m.','.m.y.m.','.mmmmm.'],
    ['...y...','..yyy..','.myyym.','.mmymm.','..mmm..','...m...','.......'],
    ['..m.m..','.myyym.','..mym..','...m...','..m.m..','.m...m.','.......'],
    ['...y...','.y.y.y.','..yyy..','..mmm..','...m...','..mym..','.mmmmm.']
  ];
  function badge(i){
    const s=svg('svg',{viewBox:'0 0 7 7','aria-hidden':'true'});
    islandPixels[i].forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.')s.append(svg('rect',{x,y,width:1,height:1,fill:v==='y'?'#dba85e':'currentColor'}));}));return s;
  }
  let chart=null;
  function draw(lines,opts){
    chart={lines,opts};
    const list=$('nodes');list.replaceChildren();
    if(!lines.length){list.append(html('div','drop-empty','Tablero vacío · Añade tu primera pieza'));$('wires').replaceChildren();return;}
    lines.forEach((raw,i)=>{
      const n=M.node(raw), editable=opts.editable(i), row=html('div','node-row');
      row.dataset.shape=n.shape;row.dataset.index=i;
      row.classList.toggle('selected',opts.selected===i);
      const box=html(editable?'button':'div',(editable?'node-button':'node-still')+' piece');
      box.dataset.slot=i; const label=raw?M.title(n):'＋ Colocar pieza';
      if(editable){box.type='button';box.setAttribute('aria-label','Pieza '+(i+1)+'. '+label);box.setAttribute('aria-pressed',opts.selected===i?'true':'false');box.addEventListener('click',()=>opts.pick(i));}
      box.append(shape(n.shape),html('span','',label));row.append(box);
      if(opts.grips)row.append(root.BlockDrag.handle(i));list.append(row);
    });
    wires();
  }
  function wires(){
    if(!chart||!$('board-scroll').offsetWidth||!chart.lines.length)return;
    const {lines,opts}=chart, canvas=$('wires'),rows=[...$('nodes').querySelectorAll('.piece')];
    if(rows.length!==lines.length)return;
    const b=$('board-inner').getBoundingClientRect();
    const pts=rows.map(el=>{const r=el.getBoundingClientRect();return {x:r.x-b.x,y:r.y-b.y,w:r.width,h:r.height,cx:r.x-b.x+r.width/2,cy:r.y-b.y+r.height/2};});
    canvas.replaceChildren();canvas.setAttribute('viewBox','0 0 '+b.width+' '+b.height);
    const defs=svg('defs');canvas.append(defs);
    const inks={step:'#b8d1c6',yes:'#9ae3bb',no:'#ffcb83',back:'#9fcfe9'};
    for(const [name,color] of Object.entries(inks)){
      const marker=svg('marker',{id:'tip-'+name,viewBox:'0 0 7 7',markerWidth:5,markerHeight:5,refX:6,refY:3.5,orient:'auto'});
      marker.append(svg('path',{d:'M0 0 L7 3.5 L0 7 z',fill:color}));defs.append(marker);
    }
    const g=M.diagram(lines,opts.swapped,true);
    function edge(i,j,type){
      const a=pts[i],to=pts[j];if(!a||!to||i===j)return;
      const name=type||'step',color=inks[name],unwired=opts.unwired&&['yes','no'].includes(name);
      let path,tx,ty,anchor='middle';
      if(j===i+1){path='M'+a.cx+' '+(a.y+a.h)+' V'+(to.y-2);tx=a.cx+12;ty=a.y+a.h+(to.y-a.y-a.h)/2+3;anchor='start';}
      else{
        const left=name==='back'||(j<i), lane=left?Math.max(9,a.x-16-(i%3)*5):Math.min(b.width-8,Math.max(a.x+a.w,to.x+to.w)+16+(i%3)*7);
        const sx=left?a.x:a.x+a.w,ex=left?to.x:to.x+to.w;
        path='M'+sx+' '+a.cy+' H'+lane+' V'+to.cy+' H'+(ex+(left?-2:2));
        tx=lane+(left?-2:0);ty=a.cy-7;
      }
      canvas.append(svg('path',{d:path,fill:'none',stroke:color,'stroke-width':'1.7','stroke-dasharray':unwired?'4 4':'none','marker-end':'url(#tip-'+name+')'}));
      if(name==='yes'||name==='no'){
        const t=svg('text',{x:tx,y:ty,fill:color,stroke:'#1b3745','stroke-width':3,'paint-order':'stroke','font-size':10,'font-weight':700,'font-family':'monospace','text-anchor':anchor});
        t.textContent=unwired?'?':name==='yes'?'Sí':'No';canvas.append(t);
      }
    }
    g.ns.forEach((n,i)=>{
      const e=g.links[i];
      if(n.kind==='end'||n.kind==='return'||n.kind==='endfn')return;
      if(e.yes!==undefined){edge(i,e.yes,'yes');edge(i,e.no,'no');}
      else edge(i,e.next,e.next<=i?'back':'step');
    });
  }
  function highlight(index,scroll=false){
    const r=$('nodes').querySelector('[data-index="'+index+'"]');
    $('nodes').querySelector('.traced')?.classList.remove('traced');
    if(r){r.classList.add('traced');if(scroll)reveal(index);}
  }
  function reveal(index){
    const el=$('nodes').querySelector('[data-index="'+index+'"]'),sc=$('board-scroll');
    if(!el||sc.hidden)return;
    const a=el.getBoundingClientRect(),b=sc.getBoundingClientRect();
    if(a.top<b.top+2||a.bottom>b.bottom-2)sc.scrollTop+=a.top-b.top-(sc.clientHeight-a.height)/2;
  }
  root.Tablero={html,shape,badge,draw,wires,highlight,reveal};
})(window.Lumina);
