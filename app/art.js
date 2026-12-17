// Pixel coordinates are shared by the scene, the route portrait and the moving board piece.
import {drawMilo} from './milo.js?v=1.6.1';
const W=216,H=102;
const palettes=[
 ['#7776df','#afa2fa','#ffcca3','#9488cc','#696ec2','#554f98','#84cfe4','#68aacc','#b9f7f2'],
 ['#35468c','#6f83d9','#83e0ec','#718ad1','#4e71b7','#214876','#58abc8','#477faf','#b1e3f8'],
 ['#e48498','#ffb495','#ffdd9e','#d780a4','#a9639f','#664875','#b3b0dc','#767ec0','#ffe9b1'],
 ['#243a68','#336c91','#66c1c2','#527496','#33578b','#223d76','#5da6ae','#4b7eaa','#7be2d8']
];
const shifts={
  dawn:['#7e4c61','#ac6876','#fbcfa5'],
  day:['#326077','#689cac','#cde4d2'],
  dusk:['#535792','#bd7897','#fed0a2'],
  night:['#0f2332','#294a59','#6f9fa7'],
};
const regions=['Faro Norte','Muelle de Bruma','Taller Boreal','Observatorio'];
const hourName={dawn:'Amanecer',day:'Día',dusk:'Atardecer',night:'Noche'};
export function worldTheme(region=0,hour=new Date().getHours()){
  const time=document.documentElement.dataset.time || (hour>=5&&hour<9?'dawn':hour>=9&&hour<19?'day':'night');
  return {region,time,label:regions[region]||regions[0],clock:hourName[time]};
}
export function reducedMotion(){
  return document.documentElement.hasAttribute('data-still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
}
const skyCache=new Map();
function pen(ctx){
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const dot=(x,y,c)=>rect(x,y,1,1,c);
  function disk(x,y,rx,ry,c){
    for(let i=-ry;i<=ry;i++){const d=Math.round(rx*Math.sqrt(1-i*i/(ry*ry)));rect(x-d,y+i,2*d+1,1,c);}
  }
  function star(x,y,c){rect(x-1,y,3,1,c);rect(x,y-1,1,3,c);}
  return {rect,dot,disk,star};
}
function tree(p,x,y,h,dark,ice){
  const {rect}=p;rect(x-1,y-h,2,h,dark);
  for(let n=0;n<3;n++){
    const top=y-h+Math.round(n*h*.21),span=Math.round(h*(.32+n*.04));
    for(let i=0;i<span;i++){
      const half=Math.floor(i*.52);
      rect(x-half,top+i,half*2+1,1,dark);
      if(i<span*.64)rect(x-half,top+i,half+1,1,ice);
    }
  }
}
function backdrop(theme,time,width){
  const extra=width-W;
  const key=theme+'-'+time+'-'+width;
  if(skyCache.has(key))return skyCache.get(key);
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=H;
  const c=canvas.getContext('2d'),p=pen(c),{rect,disk,dot,star}=p;
  const colors=palettes[theme]||palettes[0],grad=c.createLinearGradient(0,0,0,71);
  const mix=(x,y)=>'#'+[1,3,5].map(i=>Math.round(.76*parseInt(x.slice(i,i+2),16)+.24*parseInt(y.slice(i,i+2),16)).toString(16).padStart(2,'0')).join('');
  const sky=(shifts[time]||shifts.day).map((c,i)=>mix(c,colors[i]));
  grad.addColorStop(0,sky[0]);grad.addColorStop(.56,sky[1]);grad.addColorStop(1,sky[2]);
  rect(0,0,width,H,grad);
  if(time==='night'){
    c.globalAlpha=.21;
    for(let x=0;x<width;x++)rect(x,5+Math.sin(x/22)*8,1,13+Math.cos(x/15)*6,'#6cf2cf');
    c.globalAlpha=1;
  }
  const sun=177+Math.round(extra*.78);
  disk(sun,time==='dawn'?39:25,14,14,time==='night'?'#a8d2cc':'#ffe8c3');disk(sun,time==='dawn'?38:24,12,12,'#fff5cf');
  if(time==='night')disk(sun+6,20,12,12,sky[0]);
  for(let i=0;time==='night'&&i<33;i++){
    const x=i*73%(width-5),y=i*17%46;
    if(i%7===0)star(x,y,'#fff4ce');else dot(x,y,'#f8f0ff');
  }
  for(const [x,y] of [[20,24],[83+extra*.3,33],[sun-11,45],[198+extra,13]]){
    c.globalAlpha=.5;rect(x-13,y,31,1,'#ffebeb');rect(x-9,y-2,20,2,'#fff0ec');rect(x-6,y-4,11,2,'#fff0ec');rect(x+20,y,7,1,'#ffe6d9');c.globalAlpha=1;
  }
  function peak(x,top,w,h,dark,light){
    for(let dy=0;dy<h;dy++){
      const half=Math.round(dy*w/h),xx=x+Math.floor(dy*.15)+Math.floor(Math.sin(dy*.73)*1.2);
      const snow=dy<h*.34||dy<h*.44&&dy%4!==2;
      rect(x-half,top+dy,half*2+1,1,snow?'#eeeaff':light);
      rect(xx,top+dy,Math.max(1,x+half-xx),1,snow?'#c1c9f8':dark);
      if(dy>h*.25&&dy<h*.57)rect(x-half+2,top+dy,Math.round(dy/5),1,'#dce8fe');
    }
  }
  for(let j=0;j<width;j+=224){
    for(const [x,y,w] of [[-6,32,45],[40,39,48],[64,29,49],[98,44,44],[137,32,58],[188,38,56],[218,26,48]])peak(x+j,y,w,71-y,colors[4],colors[3]);
  }
  for(let x=0;x<width;x++){const h=4+Math.round(2*Math.cos(x/15)+Math.sin(x/8)*3);rect(x,71-h,1,h,colors[5]);}
  for(let x=-2;x<width;x+=5)tree(p,x,70,6+x%9,colors[5],colors[4]);
  rect(0,70,width,32,colors[7]);rect(0,70,width,4,colors[6]);
  for(let i=0;i<70;i++)rect(i*149%width,72+(i*7)%21,3+i%14,1,i%4===0?'#c4eafa':colors[6]);
  for(let i=0;i<6;i++)rect(sun-2+Math.cos(i*3)*6,72+i*2,9+i,1,'#ffe4c4');
  tree(p,5,86,49,'#283969','#b0d6ed');tree(p,16,83,31,'#345180','#dff3fd');
  tree(p,width-8,88,54,'#2e3d70','#c5d9f3');tree(p,width-22,89,32,'#374578','#dce8ff');
  for(let x=0;x<width;x++){
    const y=85+Math.round(2*Math.sin(x/13)-3*Math.cos(x/27));
    rect(x,y,1,H-y,'#adc9ed');rect(x,y,1,6,'#f7f3ff');rect(x,y+6,1,3,'#dceafd');
  }
  for(let i=0;i<32;i++)rect(i*71%width,91+i*17%10,2+i%6,1,i%2?'#94b8e0':'#d3ecfc');
  const ink='#172b33',glow=time==='day'?'#c3a367':'#ffd887';
  c.translate(Math.round(extra*.75),0);
  if(theme===0){
    rect(156,70,11,19,ink);rect(159,53,6,22,'#647d83');rect(155,52,14,4,ink);rect(156,49,12,3,'#926c53');
    rect(159,56,6,3,glow);rect(157,68,10,3,'#ae7158');rect(157,79,10,3,'#ae7158');
    if(time!=='day'){c.globalAlpha=.25;for(let i=0;i<42;i++)rect(165+i,57-Math.floor(i/9),1,2+Math.floor(i/4),glow);c.globalAlpha=1;}
  }else if(theme===1){
    rect(135,72,76,4,ink);for(let x=140;x<210;x+=14)rect(x,76,4,15,'#3d4448');
    rect(187,49,4,24,ink);rect(178,49,24,3,ink);rect(181,54,3,4,glow);
  }else if(theme===2){
    rect(140,58,43,33,ink);rect(144,59,35,28,'#465c63');rect(139,55,46,4,'#8eaaa8');
    rect(149,63,8,6,glow);rect(167,63,8,6,glow);rect(177,48,4,9,ink);
  }else{
    rect(151,65,35,25,ink);disk(168,64,19,8,'#719393');rect(160,66,17,3,glow);
    rect(178,47,3,14,ink);rect(177,48,5,2,glow);
  }
  if(skyCache.size>16)skyCache.delete(skyCache.keys().next().value);
  skyCache.set(key,canvas);return canvas;
}
export function portrait(canvas,face='ok'){
  canvas.width=34;canvas.height=34;
  drawMilo(canvas.getContext('2d'),17,32,face);
}
// The wheels line up with the rail on the foreground layer of the bridge.
function trolley(canvas) {
  canvas.width=60;
  canvas.height=40;
  const ctx=canvas.getContext('2d');
  const {rect,disk}=pen(ctx);
  const ink='#302238',brass='#efa743';
  drawMilo(ctx,22,31);
  rect(2,24,43,12,ink);rect(4,26,40,8,'#348081');
  rect(39,20,15,16,ink);rect(41,22,11,12,'#376369');
  rect(42,13,6,8,ink);rect(40,12,10,3,ink);
  rect(5,26,38,2,brass);rect(42,22,10,2,brass);
  rect(5,29,32,3,'#234950');rect(7,29,6,3,'#9ed1c3');rect(15,29,4,3,'#579190');
  rect(52,27,5,5,brass);rect(53,27,4,3,'#fff3b7');
  for(const x of [13,40]){
    disk(x,35,5,4,ink);disk(x,35,3,2,'#806346');rect(x-1,34,2,2,'#ffdf8e');
  }
}

export function landscape(demo=false) {
  const frame=document.createElement('figure');
  frame.className=demo?'landscape panorama':'landscape';
  frame.setAttribute('role','img');
  frame.innerHTML='<div class="rail-world" aria-hidden="true">'+
    '<img src="./cuaderno/arte/puente-libre.webp" alt=""><img class="arm" src="./cuaderno/arte/tablero.webp" alt="">'+
    '<img class="original" src="./cuaderno/arte/puente.webp" alt=""><i class="signal"></i>'+
    '<div class="cart"><canvas></canvas><i class="steam"></i></div></div>'+
    '<div class="harbor" aria-hidden="true"><img src="./cuaderno/arte/muelle.webp" alt="">'+
    '<i class="beam"></i><i class="lantern"></i><i class="reflection"></i></div>'+
    '<i class="daylight" aria-hidden="true"></i><i class="snow" aria-hidden="true"></i>';
  if(demo){
    const flock=document.createElement('i');
    flock.className='snowbirds';flock.setAttribute('aria-hidden','true');
    flock.append(document.createElement('i'),document.createElement('i'),document.createElement('i'));
    frame.append(flock);
  }
  trolley(frame.querySelector('canvas'));
  return frame;
}
export function setLandscape(frame, dock, on) {
  frame.classList.toggle('dock',dock);
  frame.classList.toggle('active',Boolean(on));
  const result=dock?(on?'Faro encendido':'Faro apagado'):(on?'Puente abajo, señal verde':'Puente levantado, señal roja');
  const place=dock?'Muelle de Bruma':'Puente del Norte';
  frame.setAttribute('aria-label',frame.classList.contains('panorama')?place:result);
}
// Keep each game pixel square when a short viewport needs a wider landscape.
function playScene(canvas,draw){
  const started=performance.now(),still=reducedMotion();
  let frame=0,visible=false;
  function paint(now,resized=false){
    if(visible&&!document.hidden)draw(still?0:Math.max(0,now-started),still,resized);
  }
  function resize(){
    visible=canvas.clientHeight>0;
    if(!visible)return;
    const width=Math.max(W,Math.round(H*canvas.clientWidth/canvas.clientHeight));
    if(canvas.width!==width||canvas.height!==H){canvas.width=width;canvas.height=H;}
    canvas.getContext('2d').imageSmoothingEnabled=false;
    paint(performance.now(),true);
  }
  function tick(now){
    if(!canvas.isConnected)return;
    paint(now);frame=requestAnimationFrame(tick);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  document.addEventListener('visibilitychange',resize);
  resize();
  if(!still)frame=requestAnimationFrame(tick);
  return ()=>{
    cancelAnimationFrame(frame);observer.disconnect();
    document.removeEventListener('visibilitychange',resize);
  };
}
function scene(canvas,theme,face,t,lighting){
  const width=canvas.width;
  const c=canvas.getContext('2d'),p=pen(c),{disk,star,rect}=p;
  c.drawImage(backdrop(theme,lighting.time,width),0,0);
  for(let i=0;i<19;i++)rect((i*109+Math.floor(t/6))%width,(i*37+Math.floor(t/2))%93,i%3?1:2,1,'#f7faff');
  c.save();c.translate(Math.round((width-W)*.27),0);
  disk(55,89,18,2,'#9ebce1');disk(55,88,12,2,'#86a6da');
  const hop=face==='ok'?Math.round(Math.sin((t%30)/30*Math.PI)*3):t%48<22?1:0;
  drawMilo(c,55,89-hop,face,t);
  // The machine shows small lit keys when its program runs.
  rect(70,87,39,4,'#263362');rect(71,87,36,2,'#858bd1');rect(82,70,29,18,'#27335d');rect(84,71,25,15,'#737ac2');rect(84,71,25,1,'#a5b6f3');rect(82,73,2,9,'#555d9b');
  star(97,79,face==='ok'?'#ffe884':'#d8eeff');rect(103,89,3,1,face==='miss'?'#ff99a0':'#65ebce');
  if(face==='ok')for(let i=0;i<4;i++)star(38+(i*47)%34,49+(i*39+Math.floor(t/2))%27,'#ffed8f');
  c.restore();
}
export function animate(canvas,theme,face){
  let last=-1;
  return playScene(canvas,(ms,still,resized)=>{
    const t=17+Math.floor(ms/65);
    if(resized||last!==t){scene(canvas,theme,face,t,worldTheme(theme));last=t;}
  });
}

// The three ice floes share Milo and the mountain palette with the coding lessons.
export function animateTrail(canvas,positions,goal,face,grabbed,onStep,from=0){
  const c=canvas.getContext('2d'),{rect,disk,star}=pen(c);
  let previous=-1,lastTick=-1;
  return playScene(canvas,(ms,reduced,resized)=>{
    const width=canvas.width,center=i=>Math.round(width*(i+.5)/3);
    const t=Math.floor(ms/70)+17;
    const end=positions.length-1,step=reduced?end:Math.min(end,from+ms/510);
    const i=Math.floor(step),fraction=step-i;
    if(i!==previous){previous=i;onStep(i,step===end);}
    if(!resized&&step===end&&t===lastTick)return;
    lastTick=t;
    const x=Math.round(center(positions[i])+(center(positions[i+1]??positions[i])-center(positions[i]))*fraction);
    const jump=Math.round(11*Math.sin(Math.PI*fraction)),finished=step===end;
    c.drawImage(backdrop(0,worldTheme(0).time,width),0,0);
    for(let j=0;j<29;j++)rect((j*109+Math.floor(t/4))%width,(j*37+t)%84,j%4?1:2,1,'#faf6ff');
    rect(0,79,width,23,'#569ed2');
    for(let n=0;n<50;n++)rect((n*53+Math.floor(t/3))%width,79+n*17%23,3+n%9,1,n%3?'#78c7e9':'#afebef');
    for(let a=0;a<3;a++){
      const px=center(a),active=a===positions.at(-1)&&finished;
      rect(px-28,82,56,12,'#344684');rect(px-25,92,50,4,'#344684');
      rect(px-27,82,54,9,active?'#977ae6':'#6baada');rect(px-23,88,46,6,active?'#8061d8':'#508ecd');
      for(let j=0;j<5;j++)rect(px-24+j*10,84,5,3+j%3,active?'#cbb2ff':'#9fe4fb');
      rect(px-31,78,62,6,'#d4f2ff');rect(px-28,76,56,5,'#fdfdff');
      rect(px-15,76,23,2,active?'#e8dcff':'#ffffff');
      if(positions.slice(0,i).includes(a)&&a!==positions[i])disk(px,79,4,2,'#9c92d8');
    }
    disk(x,79,11,2,'#a1adc9');
    if(goal!==null&&!(finished&&grabbed)){
      const gx=center(goal),over=positions[i]===goal;
      const gy=(over?36:56)+Math.round(Math.sin(t*.17)*2);
      const r=over?7:13;
      if(!over)disk(gx,79,11,2,'#7fbee8');
      for(let j=-r;j<=r;j++){
        const half=Math.floor((r-Math.abs(j))*.76);
        rect(gx-half-2,gy+j,half*2+5,1,'#125875');
        rect(gx-half,gy+j,half*2+1,1,j<0?'#56ffdb':'#10c9ab');
        rect(gx+1,gy+j,half,1,j<0?'#13d9b6':'#09a4a9');
      }
      rect(gx-2,gy-r-1,5,1,'#145975');rect(gx-2,gy+r+1,5,1,'#145975');
      star(gx-Math.round(r/3),gy-3,'#ffffff');
      star(gx+r+2,gy-6,'#fff4ba');star(gx-r-1,gy+4,'#f1ffff');
    }
    const direction=(positions[i+1]??positions[i])-(positions[i]??0)
      || positions[i]-(positions[i-1]??positions[i]) || 1;
    const stride=fraction>0?(fraction<.5?1:-1):0;
    drawMilo(c,x,79-jump,finished?face:'idle',t,direction,stride);
    if(finished&&face==='miss'){
      // A failed instruction stops on the current platform, even with motion off.
      const y=reduced?30:30+Math.round(Math.sin(t/2));
      disk(x,y,8,8,'#481e30');disk(x,y,7,7,'#ac3146');
      for(let j=-3;j<=3;j++){
        rect(x+j-1,y+j-1,3,2,'#fff9e8');rect(x+j-1,y-j-1,3,2,'#fff9e8');
      }
    }
    if(finished&&face==='ok')for(let j=0;j<4;j++)star(x+(j%2?1:-1)*(9+j*2),39+((t+17*j)%25),'#ffe980');
  });
}

// A second setting for the same idea. The coin cannot pass through a closed lid.
export function animateChest(canvas,answer){
  const c=canvas.getContext('2d'),{rect,disk,star}=pen(c);
  const ink='#30233d',gold='#ffbd48',light='#fff7ad';
  let last=-1;
  return playScene(canvas,(ms,still,resized)=>{
    const tick=Math.floor(ms/75);
    if(!resized&&tick===last)return;
    last=tick;
    const width=canvas.width,x=Math.round(width*.59);
    const success=answer===1,failed=answer===0;
    const t=still?1:Math.min(ms/870,1);
    c.drawImage(backdrop(0,worldTheme(0).time,width),0,0);
    for(let j=0;j<27;j++)rect((j*87+Math.floor(tick/3))%width,(j*37+tick)%83,1+j%2,1,'#fff');
    rect(0,82,width,8,'#f9f9ff');rect(0,90,width,7,'#b9dfff');rect(0,97,width,5,'#83b9e1');
    disk(x,86,40,3,'#a5bedd');disk(x-62,86,17,2,'#a5bedd');
    drawMilo(c,x-62,85,success?'ok':failed?'miss':'idle',tick+23);
    const lift=success?Math.round(14*Math.min(1,t*2.8)):0;
    rect(x-27,50-lift,54,15+lift,ink);rect(x-25,46-lift,50,6,ink);
    rect(x-24,51-lift,48,11+lift,lift?'#74424a':'#ac5d3b');
    rect(x-22,49-lift,44,3,'#ffbe72');
    for(const dx of [-20,15]){
      rect(x+dx,49-lift,5,13,gold);
      rect(x+dx,50-lift,4,3,light);
    }
    if(lift)rect(x-22,54-lift,44,8+lift,'#4d2939');
    const bounce=failed&&t<1?Math.abs(Math.sin(Math.max(0,t-.5)*Math.PI*2))*(1-t)*22:0;
    const fall=success?Math.max(0,t-.36)/.64:failed?Math.min(1,2*t):0;
    const y=Math.round(20+fall*fall*(success?56:15)-bounce+(answer===undefined?Math.sin(tick*.32)*2:0));
    disk(x,y,10,10,ink);disk(x,y,8,8,gold);disk(x,y-1,6,6,light);disk(x,y,5,5,'#e98734');
    rect(x-2,y-4,3,7,light);rect(x+1,y-3,1,6,gold);
    if(!success)star(x-11,y-6,'#fff');
    rect(x-28,61,56,24,ink);rect(x-25,64,50,18,'#a95037');
    rect(x-25,64,50,4,'#e48c42');rect(x-25,77,50,3,'#803942');
    for(const dx of [-21,15]){
      rect(x+dx,64,6,18,gold);rect(x+dx,64,5,4,light);rect(x+dx,77,6,4,'#d67b33');
    }
    rect(x-7,60,14,13,ink);rect(x-5,62,10,9,gold);
    rect(x-2,64,4,5,ink);
    if(success&&t>.83)for(let j=0;j<4;j++)star(x+(j%2?1:-1)*(13+5*j),38+(tick+j*13)%20,light);
  });
}

// A small mountain station, with the door driven by the learner's condition.
export function animateDoor(canvas,open){
  const ctx=canvas.getContext('2d');
  const {rect,star}=pen(ctx);
  const ink='#25243e';
  let lastTick=-1;
  return playScene(canvas,(ms,still,resized)=>{
    const tick=Math.floor(ms/100);
    if(!resized&&tick===lastTick)return;
    lastTick=tick;
    const width=canvas.width,x=Math.round(width*.62);
    ctx.drawImage(backdrop(1,worldTheme(1).time,width),0,0);
    rect(0,87,width,3,'#fef9f4');
    rect(x-28,36,56,52,ink);rect(x-24,39,48,47,'#775269');
    for(let y=43;y<=81;y+=8){
      rect(x-24,y,48,2,'#4c405b');
      rect(x-20,y-4,3,4,'#a87265');rect(x+18,y-4,3,4,'#a87265');
    }
    rect(x-17,43,34,45,ink);
    rect(x-14,46,28,39,'#ffce78');rect(x-12,54,24,30,'#fff3bb');
    const rise=open?Math.round(39*Math.min(1,still?1:ms/480)):0;
    ctx.save();ctx.beginPath();ctx.rect(x-15,44,30,43);ctx.clip();
    rect(x-15,45-rise,30,42,ink);
    for(let i=0;i<5;i++){
      rect(x-13,46+i*8-rise,26,6,'#477086');
      rect(x-13,46+i*8-rise,26,2,'#96adc0');
    }
    ctx.restore();
    rect(x-33,32,66,7,ink);rect(x-32,31,64,4,'#91acd3');rect(x-30,29,60,4,'#fff8ec');
    rect(x-8,22,16,16,ink);rect(x-6,24,12,11,'#b18356');
    rect(x-4,25,8,8,open?'#8ff6ab':'#fa7568');rect(x-3,26,4,2,'#fff5cc');
    const position=x-59+Math.round(33*rise/39);
    drawMilo(ctx,position,87,open?'ok':'idle',tick+17);
    if(open)star(x+4,60+Math.round(3*Math.sin(tick/2)),'#fff');
    for(let i=0;i<19;i++)rect((i*77+Math.floor(tick/4))%width,(i*53+tick)%86,2,1,'#fffaf2');
  });
}

// Render a collectible at its native pixel grid, including its empty socket.
export function jewel(earned){
  const canvas=document.createElement('canvas');
  canvas.width=16;canvas.height=18;canvas.className='jewel';
  canvas.setAttribute('aria-hidden','true');
  const {rect}=pen(canvas.getContext('2d'));
  const palette=earned?['#19454c','#9df9db','#2bc7aa','#168882']:['#a88c71','#fff6e2','#f1dfbf','#dcc5a9'];
  for(let y=0;y<18;y++){
    const half=Math.min(y+1,18-y,7);
    rect(8-half,y,half*2,1,palette[0]);
    if(half<3)continue;
    rect(9-half,y,half-1,1,palette[y<9?1:2]);
    rect(8,y,half-1,1,palette[y<9?2:3]);
  }
  if(earned)rect(5,5,2,3,'#fff');
  return canvas;
}

export function mountainWindow(canvas){
  const ctx=canvas.getContext('2d');
  const sky=backdrop(1,'night',canvas.width);
  ctx.drawImage(sky,0,0,canvas.width,84,0,0,canvas.width,canvas.height);
  const p=pen(ctx);
  for(let i=0;i<canvas.width;i+=9){
    const h=Math.round((8+16*(1+Math.cos(i/31)))+i%13);
    tree(p,i,canvas.height+3,h,'#222c50','#6279a8');
  }
}
