/* The archipelago is a playable hub. Side-scrolling missions keep their own checkpoints. */
(function(root){
 'use strict';
 const W=384,H=214;
 const PORTS=[
  {id:'district',name:'Distrito Aurora',x:73,y:133,rx:49,ry:27,kind:'city',hint:'Restaura la energía de la ciudad.'},
  {id:'harbor',name:'Puerto de la Bruma',x:184,y:155,rx:44,ry:21,kind:'port',hint:'Explora el puerto del norte.'},
  {id:'workshop',name:'Taller de NIX',x:245,y:91,rx:39,ry:19,kind:'workshop',hint:'Pon en marcha las máquinas del taller.'},
  {id:'bridge',name:'Pasarela Boreal',x:128,y:48,rx:36,ry:17,kind:'bridge',hint:'Atraviesa la pasarela de hielo.'},
  {id:'tower',name:'Faro del Silencio',x:323,y:38,rx:33,ry:18,kind:'tower',hint:'Investiga la señal del faro.'}
 ];
 const portFor=scene=>PORTS.find(p=>p.id===scene)||(['district','metro','archive','rooftops'].includes(scene)?PORTS[0]:null);
 const dock=p=>({x:p.x+8,y:p.y+p.ry+9});
 // The same rasterised shoreline supports the art, collisions and tap routes.
 const shores={
  district:[[-46,-8],[-37,-15],[-26,-15],[-22,-23],[-8,-26],[1,-20],[13,-23],[21,-18],[33,-17],[34,-10],[46,-7],[48,1],[38,6],[35,14],[22,16],[16,24],[4,25],[-6,19],[-19,20],[-27,14],[-39,13],[-44,7],[-35,1]],
  harbor:[[-42,-7],[-31,-16],[-19,-14],[-9,-19],[3,-18],[11,-12],[22,-14],[39,-8],[42,0],[31,5],[24,3],[19,9],[26,15],[14,20],[2,17],[-7,12],[-18,17],[-32,13],[-27,5],[-40,1]],
  workshop:[[-37,-6],[-30,-13],[-21,-12],[-13,-18],[2,-19],[11,-12],[23,-15],[35,-9],[36,0],[26,6],[24,13],[10,18],[-2,14],[-13,18],[-25,12],[-34,12],[-32,5]],
  bridge:[[-35,-4],[-28,-11],[-18,-11],[-8,-16],[-2,-13],[6,-16],[18,-13],[23,-8],[34,-9],[36,-2],[28,3],[25,12],[15,16],[6,12],[-2,16],[-12,9],[-26,12],[-27,6],[-35,4]],
  tower:[[-32,-3],[-23,-13],[-11,-12],[-3,-17],[9,-15],[15,-11],[26,-10],[32,-2],[23,5],[23,10],[11,16],[1,14],[-7,16],[-15,9],[-25,8]]
 };
 function shoreline(p,scale=1,dy=0){
  return shores[p.id].map(([x,y])=>[p.x+Math.round(x*scale),p.y+Math.round(y*scale)+dy]);
 }
 function spans(points,paint){
  const ys=points.map(pt=>pt[1]);
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   const crosses=[],scan=y+.5;
   for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [x1,y1]=points[j],[x2,y2]=points[i];
    if((y1>scan)!==(y2>scan))crosses.push(x1+(scan-y1)*(x2-x1)/(y2-y1));
   }
   crosses.sort((a,b)=>a-b);
   for(let j=0;j+1<crosses.length;j+=2)paint(Math.ceil(crosses[j]-.5),Math.ceil(crosses[j+1]-.5),y);
  }
 }
 const land=new Uint8Array(W*H);
 for(const p of PORTS){
  spans(shoreline(p),(left,right,y)=>{
   for(let row=y-1;row<=y+4;row++)land.fill(1,row*W+left-2,row*W+right+2);
  });
 }
 function afloat(x,y){
  return Number.isFinite(x)&&Number.isFinite(y)&&x>=5&&x<=W-5&&y>=6&&y<=H-6&&!land[Math.round(y)*W+Math.round(x)];
 }
 function clearPassage(a,b){
  const distance=Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
  const parts=Math.max(1,Math.ceil(distance));
  for(let i=0;i<=parts;i++)if(!afloat(a.x+(b.x-a.x)*i/parts,a.y+(b.y-a.y)*i/parts))return false;
  return true;
 }
 function clean(value){
  let point=dock(PORTS[0]);
  if(afloat(value?.x,value?.y))point={x:Math.round(value.x),y:Math.round(value.y)};
  else if(value?.x>=5&&value.x<=W-5&&value?.y>=6&&value.y<=H-6){
   const nearest=PORTS.reduce((a,b)=>Math.hypot(a.x-value.x,a.y-value.y)<Math.hypot(b.x-value.x,b.y-value.y)?a:b);
   point=dock(nearest);
  }
  return {...point,active:value?.active===true,visited:PORTS.filter(p=>Array.isArray(value?.visited)&&value.visited.includes(p.id)).map(p=>p.id)};
 }
 function discovered(save,p){
  return p.id==='district'||portFor(save.scene)?.id===p.id||save.seaChart?.visited?.includes(p.id)||
   !!save.checkpoints?.[p.id]||(p.id==='harbor'&&(save.robot||save.beacon))||
   (p.id==='workshop'&&(save.labDiscovered||save.robot))||(p.id==='bridge'&&(save.bridgeCheckpoint||save.bridgeMiniCheckpoint))||
   (p.id==='tower'&&save.beacon);
 }
 // Tap navigation follows connected water cells, using the same coast as the joystick.
 function route(from,to){
  const cell=4,cols=W/cell,rows=Math.floor(H/cell),key=(x,y)=>y*cols+x;
  if(!afloat(from.x,from.y)||!afloat(to.x,to.y))return [];
  function closestCell(point){
   const cx=Math.round(point.x/cell),cy=Math.round(point.y/cell);
   let best=-1,distance=Infinity;
   for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){
    const candidate={x:x*cell,y:y*cell},gap=Math.hypot(candidate.x-point.x,candidate.y-point.y);
    if(gap<distance&&clearPassage(point,candidate)){best=key(x,y);distance=gap;}
   }
   return best;
  }
  const start=closestCell(from),end=closestCell(to);
  if(start<0||end<0)return [];
  const previous=new Int32Array(cols*rows);previous.fill(-1);previous[start]=start;
  const queue=[start];
  for(let i=0;i<queue.length&&previous[end]===-1;i++){
   const here=queue[i],x=here%cols,y=Math.floor(here/cols);
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const nx=x+dx,ny=y+dy,k=key(nx,ny);
    if(nx<0||ny<0||nx>=cols||ny>=rows||previous[k]!==-1||!clearPassage({x:x*cell,y:y*cell},{x:nx*cell,y:ny*cell}))continue;
    previous[k]=here;queue.push(k);
   }
  }
  if(previous[end]===-1)return [];
  const points=[];for(let k=end;k!==start;k=previous[k])points.push({x:k%cols*cell,y:Math.floor(k/cols)*cell});
  points.push({x:start%cols*cell,y:Math.floor(start/cols)*cell});points.reverse();points.push(to);return points;
 }
 root.IslandAtlas={PORTS,dock,afloat,clean,discovered,route};
 if(typeof document==='undefined')return;
 const $=id=>document.getElementById(id);
 const panel=document.createElement('section');panel.id='island-chart';panel.className='modal sea-chart';panel.hidden=true;
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','sea-heading');
 panel.innerHTML=`<header><div><small>LÚMINA · ISLAS DEL NORTE</small><h2 id="sea-heading">Carta de navegación</h2></div><button type="button" id="sea-pause" aria-label="Pausar navegación">Pausa</button></header>
 <div class="sea-stage"><canvas id="sea-water" width="384" height="214" aria-label="Archipiélago helado visto desde arriba. Usa el timón, las flechas o el selector de puertos."></canvas>
 <div class="sea-stick" id="sea-stick" aria-label="Timón táctil"><i></i></div></div>
 <footer><label>Puerto<select id="sea-ports" aria-label="Navegar hasta un puerto"></select></label><div class="sea-info"><strong id="sea-near"></strong><span id="sea-guide"></span></div>
 <button type="button" class="primary" id="sea-enter">Desembarcar</button></footer>`;
 document.body.append(panel);
 const menuEntry=document.createElement('div');menuEntry.hidden=true;menuEntry.id='sea-menu-entry';
 menuEntry.innerHTML='<button type="button" id="sea-open" class="secondary">Explorar las islas</button>';
 $('training-open').after(menuEntry);
 const style=document.createElement('style');style.textContent=`
 #sea-menu-entry button{width:100%;min-height:44px}#sea-menu-entry[hidden],#island-chart[hidden]{display:none}
 #island-chart{z-index:245;position:fixed;inset:0;background:#071d2e;display:flex;align-items:stretch;justify-content:center;flex-direction:column;color:#edf8eb;padding:max(5px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(5px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}
 #island-chart header,#island-chart footer{display:flex;align-items:center;gap:12px;width:min(920px,100%);margin:0 auto;padding:5px 0}
 #island-chart header{justify-content:space-between}#island-chart h2{margin:0;font:800 clamp(17px,3.5vw,26px)/1.12 system-ui}#island-chart small{font:700 10px/1.3 monospace;color:#91ddcc}
 .sea-stage{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#0d3146}
 #sea-water{height:100%;width:100%;max-width:none;max-height:none;object-fit:contain;image-rendering:pixelated;display:block;touch-action:manipulation}
 #island-chart footer{min-height:52px}#island-chart footer label{font:600 11px system-ui}
 #island-chart select,#island-chart button{min-height:44px;padding:6px 12px;border-radius:5px;font:700 13px system-ui}#sea-pause{color:#d8eee8;background:#19394a;border:1px solid #7eaaae}#island-chart select{display:block;background:#12384a;color:#effce8;border:1px solid #83b7b4;max-width:35vw}
 .sea-info{flex:1;display:grid;font:13px/1.35 system-ui;gap:2px}.sea-info strong{color:#ffe1a6}.sea-info span{color:#c8dedf}
 .sea-stick{display:none;position:absolute;left:max(14px,env(safe-area-inset-left));bottom:8px;width:70px;height:70px;border-radius:50%;border:2px solid #b0e4d6ad;background:#092533a8;touch-action:none;align-items:center;justify-content:center}
 .sea-stick i{width:28px;height:28px;background:#baded9bc;border:2px solid #daeee0;border-radius:50%;pointer-events:none}
 body.touch-enabled .sea-stick{display:flex}@media(pointer:coarse){.sea-stick{display:flex}}
 @media(max-height:480px){#island-chart{padding-top:2px;padding-bottom:2px}#island-chart header,#island-chart footer{padding:2px 0}.sea-info{font-size:12px}#island-chart header small{display:none}}
 `;document.head.append(style);
 const canvas=$('sea-water'),ctx=canvas.getContext('2d'),stick=$('sea-stick'),knob=stick.firstElementChild;
 const terrain=document.createElement('canvas');terrain.width=W;terrain.height=H;const art=terrain.getContext('2d');
 const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
 function polygon(c,points,color){
  c.fillStyle=color;spans(points,(left,right,y)=>c.fillRect(left,y,right-left,1));
 }
 function stroke(c,x1,y1,x2,y2,color,size=1){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))));
  for(let i=0;i<=steps;i++)rect(c,x1+(x2-x1)*i/steps,y1+(y2-y1)*i/steps,size,size,color);
 }
 // Every object is anchored at its foot so taller silhouettes rise above the coast.
 function pine(x,y,h){
  const w=Math.max(3,Math.round(h*.32));
  rect(art,x-1,y,Math.ceil(h*.52),2,'#8eaaad');rect(art,x-1,y-4,2,5,'#555865');
  for(const [height,half] of [[h*.64,w],[h*.83,w*.8],[h,w*.55]]){
   const tip=Math.round(y-height),base=tip+Math.ceil(height*.57),r=Math.ceil(half);
   polygon(art,[[x,tip],[x+r,base-1],[x+1,base+1],[x-r,base]],'#315461');
   polygon(art,[[x,tip],[x-1,base-1],[x-r,base]],'#487475');
   stroke(art,x,tip,x-Math.max(1,r-1),base-2,'#f0ebd5');
   rect(art,x-1,tip+2,3,1,'#b9d7cd');
  }
 }
 function mountain(x,y,w,h){
  const peak=[x-Math.round(w*.12),y-h],ridge=[x+Math.round(w*.27),y-Math.round(h*.56)];
  polygon(art,[[x-w,y],peak,ridge,[x+w,y-1],[x+w-6,y+3],[x-w+4,y+3]],'#52697f');
  polygon(art,[[x-w,y],peak,[x-2,y-6],[x-7,y]],'#98b5bd');
  polygon(art,[peak,ridge,[x+w,y-1],[x+4,y-4]],'#738ba0');
  polygon(art,[[x-w*.64,y-h*.42],peak,ridge,[x+w*.49,y-h*.31],[x+w*.19,y-h*.44],[x+1,y-h*.36],[x-3,y-h*.61],[x-w*.32,y-h*.46]],'#ebe9d9');
  stroke(art,x-2,y-h*.43,x-7,y-3,'#bccbc8');rect(art,x+w-7,y,5,1,'#b3c6bf');
 }
 function cabin(x,y,w,roof){
  const h=Math.max(7,Math.round(w*.55)),side=Math.max(3,Math.round(w*.3));
  rect(art,x-w/2+2,y-1,w+side+1,3,'#879da1');
  rect(art,x-w/2,y-h,w,h,'#a88a72');rect(art,x+w/2-side,y-h,side,h,'#756f74');
  rect(art,x-w/2,y-1,w,2,'#536773');rect(art,x+1,y-4,3,4,'#514f5a');
  rect(art,x-w/2+2,y-h+2,2,3,'#ffd293');
  polygon(art,[[x-w/2-2,y-h+1],[x-w/2+2,y-h-5],[x+w/2,y-h-5],[x+w/2+2,y-h],[x+w/2-1,y-h+1]],roof);
  stroke(art,x-w/2+2,y-h-5,x+w/2,y-h-5,'#f1ead0');
  rect(art,x-w/2+1,y-h-3,Math.max(3,w-4),1,'#ced9c9');
  rect(art,x+w/2-3,y-h-8,2,5,'#69616a');rect(art,x+w/2-4,y-h-8,4,1,'#e2dfd3');
 }
 function lantern(x,y){
  rect(art,x,y-5,1,6,'#685c61');rect(art,x-1,y-7,3,3,'#d8935a');rect(art,x,y-6,1,1,'#fff1b0');
 }
 function wharf(x,y,width,height){
  rect(art,x,y,width,height,'#724f50');
  for(let i=1;i<height;i+=3)rect(art,x,y+i,width,1,'#bd966e');
  for(const side of [x-1,x+width-1]){rect(art,side,y-1,2,3,'#4c535e');rect(art,side,y+height-2,2,4,'#4c535e');}
 }
 function landmark(p){
  const {x,y}=p;
  if(p.kind==='city'){
   mountain(x-13,y-7,15,19);mountain(x-24,y-5,9,13);
   for(const [dx,dy,h] of [[-30,-2,12],[-20,1,11],[-33,8,14],[-25,11,12],[29,-6,11]])pine(x+dx,y+dy,h);
   cabin(x+2,y-7,13,'#8c625a');cabin(x+17,y-4,13,'#947565');
   cabin(x-9,y+4,14,'#885e61');cabin(x+6,y+7,18,'#9b6658');cabin(x+25,y+9,11,'#657b83');
   rect(art,x-16,y-8,5,7,'#72858a');rect(art,x-16,y-9,5,2,'#c4d5cb');
   lantern(x+5,y+16);
  }else if(p.kind==='port'){
   for(const [dx,dy,h] of [[-30,-3,12],[-17,-6,13],[-23,4,10],[28,-4,10]])pine(x+dx,y+dy,h);
   cabin(x-14,y+5,17,'#986e61');cabin(x+6,y-4,15,'#677780');
   wharf(x+3,y+5,23,5);wharf(x+3,y+6,6,13);
   rect(art,x+16,y-6,3,13,'#725b51');stroke(art,x+15,y-7,x+29,y-11,'#b8815b',2);
   stroke(art,x+17,y+2,x+26,y-9,'#8b6d55');stroke(art,x+29,y-9,x+29,y-3,'#4c5964');rect(art,x+27,y-3,3,2,'#b58457');
   rect(art,x-2,y+4,4,4,'#bb8d62');rect(art,x-4,y+7,5,4,'#9b775d');lantern(x+10,y+11);
  }else if(p.kind==='workshop'){
   mountain(x-13,y-5,17,21);mountain(x+2,y-7,13,17);
   for(const [dx,dy,h] of [[-23,4,14],[-28,9,11],[26,-4,11],[27,7,13]])pine(x+dx,y+dy,h);
   cabin(x+6,y+7,23,'#986256');rect(art,x+12,y-16,4,13,'#71595a');rect(art,x+11,y-17,6,2,'#dbc5a2');
   rect(art,x-9,y+3,6,9,'#60767b');rect(art,x-11,y+5,10,5,'#ab805f');rect(art,x-8,y+4,4,7,'#c59770');rect(art,x-7,y+6,2,3,'#58686d');
   lantern(x+7,y+12);
  }else if(p.kind==='bridge'){
   mountain(x-15,y-2,15,23);mountain(x+10,y-5,17,21);
   stroke(art,x-5,y-6,x-1,y+2,'#779eae',3);stroke(art,x-1,y+2,x-8,y+11,'#83b3bd',3);
   for(let i=-13;i<=13;i++)rect(art,x+i,y+3-Math.round(i*.16),1,4,i%3===0?'#735d54':'#af855f');
   for(const dx of [-13,-6,6,13])rect(art,x+dx,y-1-Math.round(dx*.16),1,7,'#715b56');
   stroke(art,x-13,y+1,x+13,y-3,'#d2ad7e');pine(x-24,y+7,11);pine(x+22,y+8,13);
  }else{
   mountain(x-9,y+1,14,17);pine(x-16,y+8,11);pine(x-10,y+10,9);
   const tx=x+7,ty=y+5;
   polygon(art,[[tx-7,ty],[tx-4,ty-23],[tx+3,ty-23],[tx+6,ty],[tx+4,ty+2],[tx-5,ty+2]],'#dad4bd');
   polygon(art,[[tx+1,ty-23],[tx+3,ty-23],[tx+6,ty],[tx+2,ty+1]],'#8e9399');
   rect(art,tx-5,ty-12,10,4,'#a45f58');rect(art,tx-4,ty-20,8,3,'#a45f58');rect(art,tx-1,ty-4,3,5,'#4d626e');
   rect(art,tx-5,ty-27,10,5,'#435565');rect(art,tx-3,ty-26,5,3,'#b4b5a2');
   polygon(art,[[tx-7,ty-27],[tx,ty-31],[tx+6,ty-27]],'#754e5b');rect(art,tx-6,ty-22,12,2,'#674e59');
   cabin(x+18,y+8,9,'#936259');
  }
 }
 function ocean(c,width,height,offset=0){
  rect(c,0,0,width,height,'#13334c');
  for(let y=0;y<height;y+=2)for(let x=0;x<width;x+=3){
   const wx=x-offset;
   const band=Math.sin(wx/37+y/28)+.65*Math.sin(wx/22-y/21)+.35*Math.sin(wx/92-y/12);
   if(band>-.35)rect(c,x,y,3,2,band>1.22?'#205265':band>.42?'#1b485e':'#173c54');
   if(((x*79+y*37)%947)<9)rect(c,x,y,2+(x+y)%4,1,band>.55?'#416b76':'#2d5367');
  }
 }
 function floe(x,y,w,h){
  polygon(art,[[x-w,y],[x-2,y-h],[x+w*.6,y-h+1],[x+w,y],[x+w*.15,y+h],[x-w*.7,y+h-1]],'#759ea9');
  polygon(art,[[x-w,y-1],[x-2,y-h-1],[x+w*.6,y-h],[x+w,y-1],[x+w*.12,y+h-2],[x-w*.7,y+h-2]],'#c3d8d1');
 }
 function buildTerrain(){
  ocean(art,W,H);
  for(const [x,y,w,h] of [[25,48,8,3],[40,43,3,2],[66,77,5,2],[182,22,10,3],[195,23,3,2],[196,82,7,3],[282,138,9,3],[306,141,4,2],[231,191,8,3],[33,189,5,2],[366,106,7,2],[9,100,3,2]])floe(x,y,w,h);
  for(const p of PORTS){
   polygon(art,shoreline(p,1.17,3),'#23566a');polygon(art,shoreline(p,1.09,4),'#386d7a');
   polygon(art,shoreline(p,1.035,5),'#91bbb9');polygon(art,shoreline(p,1.01,4),'#536b79');
   polygon(art,shoreline(p,1,2),'#7c8c9b');polygon(art,shoreline(p),'#d1ddd5');
   polygon(art,shoreline(p,.95,-1),'#e3e3cf');
   spans(shoreline(p,.94,-1),(left,right,y)=>{
    for(let x=left;x<right;x++){
     const band=Math.sin((x+y)*.14)+Math.sin((x-y*1.7)*.09);
     if(band>1.15)rect(art,x,y,1,1,'#bfcdcc');
     else if((x*37+y*29)%167===1)rect(art,x,y,1,1,'#eceddc');
    }
   });
   const d=dock(p);stroke(art,p.x+3,p.y+5,d.x,d.y-11,'#b5bcb4',3);
   landmark(p);wharf(d.x-3,d.y-14,6,12);
  }
 }
 buildTerrain();
 let game=null,position=dock(PORTS[0]),axis={x:0,y:0},path=[],frame=0,last=0,lastSave=0,stickId=null,near=null,selected=PORTS[0],direction=1;
 const keys=new Set();
 let paddingX=0,paddingY=0;
 const waterBackdrop=document.createElement('canvas');
 function fitSea(){
  if(!canvas.clientWidth||!canvas.clientHeight)return;
  const ratio=canvas.clientWidth/canvas.clientHeight;
  const width=Math.round(Math.max(W,H*ratio)),height=Math.round(Math.max(H,W/ratio));
  if(canvas.width===width&&canvas.height===height&&waterBackdrop.width===width)return;
  canvas.width=width;canvas.height=height;paddingX=Math.floor((width-W)/2);paddingY=Math.floor((height-H)/2);
  waterBackdrop.width=width;waterBackdrop.height=height;
  const scenery=waterBackdrop.getContext('2d');ocean(scenery,width,height,paddingX);
  // Pack ice frames the navigable channel on very wide displays.
  for(let i=0;i<Math.floor(paddingX/13);i++){
   const x=Math.round((i*27+9)%Math.max(1,paddingX-4)),y=Math.round((i*53+27)%height);
   for(const side of [x,width-1-x]){
    polygon(scenery,[[side-7,y],[side-3,y-3],[side+5,y-4],[side+10,y],[side+3,y+3],[side-6,y+2]],'#7297a4');
    polygon(scenery,[[side-7,y-1],[side-3,y-4],[side+5,y-5],[side+9,y-1],[side+3,y+1]],'#b3c9c7');
   }
  }
 }
 new ResizeObserver(()=>{if(!panel.hidden){fitSea();draw(0);}}).observe(canvas);
 function stopInput(){keys.clear();stickId=null;axis={x:0,y:0};knob.style.transform='';}
 function save(){if(game&&!panel.hidden){const c=game.save.seaChart;c.x=Math.round(position.x);c.y=Math.round(position.y);return game.persist();}}
 function draw(time){
  ctx.imageSmoothingEnabled=false;ctx.drawImage(waterBackdrop,0,0);
  ctx.save();ctx.translate(paddingX,paddingY);ctx.drawImage(terrain,0,0);
  for(const p of PORTS){
   const d=dock(p),lit=discovered(game.save,p);
   rect(ctx,d.x+3,d.y-13,1,6,'#493d45');rect(ctx,d.x+4,d.y-13,4,3,lit?'#e5ac6c':'#789399');
   if(lit)rect(ctx,d.x+4,d.y-14,2,1,'#fff0b1');
  }
  if(selected){
   const tag=discovered(game.save,selected)?selected.name:'Costa sin descubrir';
   ctx.font='bold 8px monospace';ctx.textAlign='center';
   const width=Math.ceil(ctx.measureText(tag).width)+8,tx=Math.max(width/2+2,Math.min(W-width/2-2,selected.x)),ty=selected.y-selected.ry-7;
   rect(ctx,tx-width/2,ty-7,width,10,'#0c293c');ctx.fillStyle='#eee3b4';ctx.fillText(tag,tx,ty);
  }
  if(path.length)for(let i=1;i<path.length;i+=3)rect(ctx,path[i].x,path[i].y,2,1,'#c3d8b2');
  const x=Math.round(position.x),y=Math.round(position.y);
  polygon(ctx,[[x-8,y],[x-4,y-3],[x+5,y-3],[x+9,y-1],[x+5,y+3],[x-4,y+3]],'#543e4b');
  stroke(ctx,x-5,y+2,x+4,y+2,'#af7554');rect(ctx,x-5,y-2,10,2,'#d7aa76');
  rect(ctx,x-1,y-6,3,5,'#375b66');rect(ctx,x-1,y-8,3,2,'#edc399');rect(ctx,x-2,y-9,4,2,'#a8ccca');rect(ctx,x+1,y-7,2,1,'#404c60');
  rect(ctx,x-(direction>0?4:0),y-5,5,2,'#cb6c5e');
  if(game.save.beacon){const tower=PORTS[4];rect(ctx,tower.x+5,tower.y-21,4,2,'#ffe6a1');}
  const flake=game.reduceMotion?0:Math.floor(time/260);for(let i=0;i<13;i++)rect(ctx,(i*67+flake)%W,(i*43+flake)%H,1,1,'#b7ccca');
  ctx.restore();
 }
 function nearby(){return PORTS.find(p=>{const d=dock(p);return Math.hypot(position.x-d.x,position.y-d.y)<14;})||null;}
 function status(){
  const p=nearby();if(p===near)return;near=p;
  $('sea-enter').disabled=!p||!discovered(game.save,p);
  $('sea-near').textContent=p?p.name:'Mar de Lúmina';
  $('sea-guide').textContent=p?(discovered(game.save,p)?p.hint:'Descubre este puerto durante la historia.'):'Mueve el timón, usa las flechas o elige un puerto.';
  $('sea-enter').textContent=p&&discovered(game.save,p)?'Desembarcar':'Acércate al muelle';
 }
 function tick(now){
  if(panel.hidden)return;
  const dt=Math.min((now-(last||now))/1000,.05);last=now;
  let dx=axis.x+(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);
  let dy=axis.y+(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);
  const manual=Math.hypot(dx,dy)>.08;
  if(manual)path=[];let speed=44*dt;
  if(!manual&&path.length){
   const pt=path[0];dx=pt.x-position.x;dy=pt.y-position.y;const length=Math.hypot(dx,dy);
   if(length<=speed){position={...pt};path.shift();dx=dy=0;}else if(length){dx/=length;dy/=length;}
  }
  const scale=Math.max(1,Math.hypot(dx,dy));dx=dx/scale*speed;dy=dy/scale*speed;
  if(afloat(position.x+dx,position.y))position.x+=dx;
  if(afloat(position.x,position.y+dy))position.y+=dy;
  if(Math.abs(dx)>.01)direction=Math.sign(dx);
  status();draw(now);
  if(now-lastSave>1300){lastSave=now;if(game.save.seaChart.x!==Math.round(position.x)||game.save.seaChart.y!==Math.round(position.y))save();}
  frame=requestAnimationFrame(tick);
 }
 function sail(p){
  selected=p;$('sea-ports').value=p.id;path=route(position,dock(p));
  const name=discovered(game.save,p)?p.name:'Costa sin descubrir';$('sea-near').textContent='Rumbo a '+name;
  $('sea-guide').textContent='El timón te devuelve el control en cualquier momento.';near=undefined;
 }
 function open(g){
  if(!panel.hidden)return;
  game=g;const c=g.save.seaChart=clean(g.save.seaChart);
  if(!c.active){position=dock(portFor(g.scene)||PORTS[0]);}else position={x:c.x,y:c.y};
  c.active=true;g.el.menu.hidden=true;g.locked=true;g.input.reset();panel.hidden=false;stopInput();path=[];near=undefined;last=0;lastSave=0;
  $('sea-ports').replaceChildren(...PORTS.map(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=discovered(g.save,p)?p.name:p.name+' · sin descubrir';return o;}));
  selected=nearby()||portFor(g.scene)||PORTS[0];$('sea-ports').value=selected.id;
  fitSea();status();draw(0);save();$('sea-enter').disabled?$('sea-ports').focus():$('sea-enter').focus();frame=requestAnimationFrame(tick);
 }
 function leave(pause){
  cancelAnimationFrame(frame);stopInput();path=[];save();panel.hidden=true;game.save.seaChart.active=pause;
  game.input.reset();game.locked=pause;game.el.menu.hidden=!pause;game.persist();if(pause)game.updateMenuState();
 }
 function enter(){
  const p=nearby();if(!p||!discovered(game.save,p))return;
  leave(false);
  if(portFor(game.scene)?.id!==p.id){game.sceneChange(p.id);game.showSceneIntro();}
  game.refreshNotebook();game.updateObjective();game.updateHud();game.sfx('menu');game.flashCaption(p.hint,2.3);
 }
 $('sea-enter').addEventListener('click',enter);$('sea-pause').addEventListener('click',()=>leave(true));
 $('sea-open').addEventListener('click',()=>open(root.game));
 $('sea-ports').addEventListener('change',e=>{const p=PORTS.find(p=>p.id===e.target.value);if(p)sail(p);});
 canvas.addEventListener('click',e=>{
  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)*canvas.width/r.width-paddingX,y=(e.clientY-r.top)*canvas.height/r.height-paddingY;
  const p=PORTS.find(p=>{const d=dock(p);return (Math.abs(x-p.x)<=p.rx+3&&Math.abs(y-p.y)<=p.ry+5&&!afloat(x,y))||Math.hypot(x-d.x,y-d.y)<12;});
  if(p)sail(p);else if(afloat(x,y))path=route(position,{x,y});
 });
 function aim(e){
  const r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/25,y=(e.clientY-r.top-r.height/2)/25;
  const length=Math.max(1,Math.hypot(x,y));axis={x:x/length,y:y/length};knob.style.transform='translate('+axis.x*19+'px,'+axis.y*19+'px)';
 }
 stick.addEventListener('pointerdown',e=>{if(stickId!==null)return;stickId=e.pointerId;stick.setPointerCapture(stickId);aim(e);});
 stick.addEventListener('pointermove',e=>{if(stickId===e.pointerId)aim(e);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(stickId===e.pointerId)stopInput();});
 const codes=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'];
 window.addEventListener('keydown',e=>{
  if(panel.hidden||e.target===$('sea-ports')&&e.key!=='Escape')return;
  if(codes.includes(e.code)){e.preventDefault();e.stopImmediatePropagation();keys.add(e.code);}
  if(e.code==='KeyE'||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(e.key==='Escape')leave(true);else enter();}}
 },true);
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',stopInput);window.addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!panel.hidden){save();stopInput();}});
 const oldMenu=root.Game.prototype.updateMenuState;
 root.Game.prototype.updateMenuState=function(){oldMenu.call(this);menuEntry.hidden=!this.save.started;};
 const oldScene=root.Game.prototype.sceneChange;
 root.Game.prototype.sceneChange=function(scene,x){
  const p=portFor(scene);if(p){const chart=this.save.seaChart=clean(this.save.seaChart);if(!chart.visited.includes(p.id))chart.visited.push(p.id);}
  return oldScene.call(this,scene,x);
 };
 root.IslandMap={open};
})(typeof window!=='undefined'?(window.Lumina=window.Lumina||{}):(globalThis.Lumina=globalThis.Lumina||{}));
