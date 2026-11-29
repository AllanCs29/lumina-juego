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
 function afloat(x,y){
  return Number.isFinite(x)&&Number.isFinite(y)&&x>=5&&x<=W-5&&y>=6&&y<=H-6&&
   !PORTS.some(p=>((x-p.x)/(p.rx+2))**2+((y-p.y)/(p.ry+2))**2<1);
 }
 function clean(value){
  const point=afloat(value?.x,value?.y)?{x:Math.round(value.x),y:Math.round(value.y)}:dock(PORTS[0]);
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
  const start=key(Math.round(from.x/cell),Math.round(from.y/cell)),end=key(Math.round(to.x/cell),Math.round(to.y/cell));
  const previous=new Int32Array(cols*rows);previous.fill(-1);previous[start]=start;
  const queue=[start];
  for(let i=0;i<queue.length&&previous[end]===-1;i++){
   const here=queue[i],x=here%cols,y=Math.floor(here/cols);
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const nx=x+dx,ny=y+dy,k=key(nx,ny);
    if(nx<0||ny<0||nx>=cols||ny>=rows||previous[k]!==-1||!afloat(nx*cell,ny*cell))continue;
    previous[k]=here;queue.push(k);
   }
  }
  if(previous[end]===-1)return [];
  const points=[];for(let k=end;k!==start;k=previous[k])points.push({x:k%cols*cell,y:Math.floor(k/cols)*cell});
  points.reverse();points.push(to);return points;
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
 #island-chart select,#island-chart button{min-height:44px;padding:6px 12px;border-radius:5px;font:700 13px system-ui}#island-chart select{display:block;background:#12384a;color:#effce8;border:1px solid #83b7b4;max-width:35vw}
 .sea-info{flex:1;display:grid;font:13px/1.35 system-ui;gap:2px}.sea-info strong{color:#ffe1a6}.sea-info span{color:#c8dedf}
 .sea-stick{display:none;position:absolute;left:max(14px,env(safe-area-inset-left));bottom:8px;width:70px;height:70px;border-radius:50%;border:2px solid #b0e4d6ad;background:#092533a8;touch-action:none;align-items:center;justify-content:center}
 .sea-stick i{width:28px;height:28px;background:#baded9bc;border:2px solid #daeee0;border-radius:50%;pointer-events:none}
 body.touch-enabled .sea-stick{display:flex}@media(pointer:coarse){.sea-stick{display:flex}}
 @media(max-height:480px){#island-chart{padding-top:2px;padding-bottom:2px}#island-chart header,#island-chart footer{padding:2px 0}.sea-info{font-size:12px}#island-chart header small{display:none}}
 `;document.head.append(style);
 const canvas=$('sea-water'),ctx=canvas.getContext('2d'),stick=$('sea-stick'),knob=stick.firstElementChild;
 const terrain=document.createElement('canvas');terrain.width=W;terrain.height=H;const art=terrain.getContext('2d');
 const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
 function pine(x,y,size){
  for(let i=0;i<size;i++){const half=Math.ceil(i/2);rect(art,x-half,y+i,half*2+1,1,i%3===0?'#b1d4cc':'#406a70');}
  rect(art,x,y+size,1,2,'#4a5058');
 }
 function buildTerrain(){
  rect(art,0,0,W,H,'#153d54');
  for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3){
   const wave=Math.sin(x/40+y/28)+Math.sin(x/27-y/18);
   if(wave>.65)rect(art,x,y,3,3,wave>1.5?'#1d5063':'#19495d');
  }
  for(let i=0;i<190;i++)rect(art,(i*97+19)%W,(i*73+31)%H,2+i%5,1,i%5===0?'#46717c':'#25576c');
  for(const p of PORTS){
   for(let y=-p.ry-4;y<=p.ry+6;y++){
    const u=(y-1)/(p.ry+4);if(Math.abs(u)>=1)continue;
    const size=Math.round((p.rx+6)*Math.sqrt(1-u*u));
    rect(art,p.x-size,p.y+y,size*2,1,'#376477');
   }
   for(let y=-p.ry;y<=p.ry;y++){
    const half=Math.round(p.rx*Math.sqrt(Math.max(0,1-(y/p.ry)**2)));if(!half)continue;
    const nick=(y+p.ry)%5===0?2:0,x=p.x-half+nick,w=half*2-nick;
    rect(art,x,p.y+y+3,w,1,'#466776');rect(art,x,p.y+y,w,1,y>p.ry*.70?'#a4c5c1':'#d1dfcd');
    if(half>14&&y<-2)rect(art,x+4,p.y+y,w-8,1,(y+p.ry)%9<3?'#b5ccd0':'#c3d9d2');
   }
   for(let i=0;i<7;i++)pine(p.x-p.rx*.54+(i%3)*5,p.y-9+Math.floor(i/3)*5,5+(i%3)*2);
   const px=p.x+3,py=p.y-7;
   if(p.kind==='tower'){
    rect(art,px-4,py-12,8,23,'#59717a');rect(art,px-3,py-9,6,17,'#f4dfbf');rect(art,px-6,py-14,12,4,'#674956');rect(art,px-3,py-15,6,3,'#ffd395');
   }else if(p.kind==='bridge'){
    rect(art,px-12,py+5,27,4,'#976e58');for(let j=0;j<5;j++)rect(art,px-12+j*6,py+1,2,9,'#725650');
   }else{
    const count=p.kind==='city'?4:2;for(let i=0;i<count;i++){const bx=px+(i%2)*9-5,by=py+Math.floor(i/2)*8;
     rect(art,bx,by,8,8,'#59717a');rect(art,bx-1,by-2,10,3,i%2?'#8d6360':'#526573');rect(art,bx+2,by+3,2,2,'#efbd84');}
   }
   const d=dock(p);rect(art,d.x-3,d.y-15,6,13,'#896f5e');for(let j=0;j<4;j++)rect(art,d.x-3,d.y-14+j*3,6,1,'#ba987d');
  }
 }
 buildTerrain();
 let game=null,position=dock(PORTS[0]),axis={x:0,y:0},path=[],frame=0,last=0,lastSave=0,stickId=null,near=null,selected=PORTS[0],direction=1;
 const keys=new Set();
 function stopInput(){keys.clear();stickId=null;axis={x:0,y:0};knob.style.transform='';}
 function save(){if(game&&!panel.hidden){const c=game.save.seaChart;c.x=Math.round(position.x);c.y=Math.round(position.y);return game.persist();}}
 function draw(time){
  ctx.imageSmoothingEnabled=false;ctx.drawImage(terrain,0,0);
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
  rect(ctx,x-6,y+2,12,3,'#254c61');rect(ctx,x-4,y+4,8,1,'#44818d');
  rect(ctx,x-6,y-1,12,3,'#654955');rect(ctx,x-4,y+2,8,2,'#9c6858');rect(ctx,x-4,y-2,8,2,'#c99a74');
  rect(ctx,x-1,y-6,3,5,'#365364');rect(ctx,x-1,y-7,3,2,'#e1c6a3');rect(ctx,x-2,y-8,4,2,'#b0d6d3');
  rect(ctx,x-1-(direction>0?3:0),y-5,5,1,'#d77269');
  const flake=game.motionReduced||game.reduceMotion?0:Math.floor(time/260);for(let i=0;i<15;i++)rect(ctx,(i*67+flake)%W,(i*43+flake)%H,1,1,'#c5d8d6');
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
  status();draw(0);save();$('sea-enter').disabled?$('sea-ports').focus():$('sea-enter').focus();frame=requestAnimationFrame(tick);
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
  const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/W,r.height/H);
  const x=(e.clientX-r.left-(r.width-scale*W)/2)/scale,y=(e.clientY-r.top-(r.height-scale*H)/2)/scale;
  const p=PORTS.find(p=>{const d=dock(p);return ((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2<1.2||Math.hypot(x-d.x,y-d.y)<12;});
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
