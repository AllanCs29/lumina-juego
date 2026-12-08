// Pixel coordinates are shared by the scene, the route portrait and the moving board piece.
const W=216,H=102;
const palettes=[
 ['#7776df','#afa2fa','#ffcca3','#9488cc','#696ec2','#554f98','#84cfe4','#68aacc','#b9f7f2'],
 ['#35468c','#6f83d9','#83e0ec','#718ad1','#4e71b7','#214876','#58abc8','#477faf','#b1e3f8'],
 ['#e48498','#ffb495','#ffdd9e','#d780a4','#a9639f','#664875','#b3b0dc','#767ec0','#ffe9b1'],
 ['#243a68','#336c91','#66c1c2','#527496','#33578b','#223d76','#5da6ae','#4b7eaa','#7be2d8']
];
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
function backdrop(theme){
  if(skyCache.has(theme))return skyCache.get(theme);
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d'),p=pen(c),{rect,disk,dot,star}=p;
  const colors=palettes[theme],grad=c.createLinearGradient(0,0,0,71);
  grad.addColorStop(0,colors[0]);grad.addColorStop(.56,colors[1]);grad.addColorStop(1,colors[2]);
  rect(0,0,W,H,grad);
  if(theme===1||theme===3){
    c.globalAlpha=.21;
    for(let x=0;x<W;x++)rect(x,5+Math.sin(x/22)*8,1,13+Math.cos(x/15)*6,'#6cf2cf');
    c.globalAlpha=1;
  }
  disk(177,25,14,14,'#ffe8c3');disk(177,24,12,12,'#fff5cf');
  if(theme===3)disk(183,20,12,12,colors[0]);
  for(let i=0;i<33;i++){
    const x=i*73%211,y=i*17%46;
    if(i%7===0)star(x,y,'#fff4ce');else dot(x,y,'#f8f0ff');
  }
  for(const [x,y] of [[20,24],[83,33],[166,45],[198,13]]){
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
  for(const [x,y,w] of [[-6,32,45],[40,39,48],[64,29,49],[98,44,44],[137,32,58],[188,38,56],[218,26,48]])peak(x,y,w,71-y,colors[4],colors[3]);
  for(let x=0;x<W;x++){const h=4+Math.round(2*Math.cos(x/15)+Math.sin(x/8)*3);rect(x,71-h,1,h,colors[5]);}
  for(let x=-2;x<W;x+=5)tree(p,x,70,6+x%9,colors[5],colors[4]);
  rect(0,70,W,32,colors[7]);rect(0,70,W,4,colors[6]);
  for(let i=0;i<70;i++)rect(i*149%W,72+(i*7)%21,3+i%14,1,i%4===0?'#c4eafa':colors[6]);
  for(let i=0;i<6;i++)rect(175+Math.cos(i*3)*6,72+i*2,9+i,1,'#ffe4c4');
  tree(p,5,86,49,'#283969','#b0d6ed');tree(p,16,83,31,'#345180','#dff3fd');
  tree(p,208,88,54,'#2e3d70','#c5d9f3');tree(p,194,89,32,'#374578','#dce8ff');
  for(let x=0;x<W;x++){
    const y=85+Math.round(2*Math.sin(x/13)-3*Math.cos(x/27));
    rect(x,y,1,H-y,'#adc9ed');rect(x,y,1,6,'#f7f3ff');rect(x,y+6,1,3,'#dceafd');
  }
  for(let i=0;i<32;i++)rect(i*71%W,91+i*17%10,2+i%6,1,i%2?'#94b8e0':'#d3ecfc');
  skyCache.set(theme,canvas);return canvas;
}
function milo(c,x,y,zoom,face,t){
  c.save();c.translate(Math.floor(x),Math.floor(y));c.scale(zoom,zoom);
  const {rect,dot,disk,star}=pen(c);
  const ink='#35274e',berry='#d85381',rose='#fa83a6',blush='#ffb3c3',light='#ffdee1',cheek='#fa7394',snow='#fff4e8',blue='#4d46ae';
  const blink=t%117<4&&face!=='ok';
  const foot=face==='ok'&&t%24<10?1:0;
  rect(7,26,7,3,ink);rect(19,26,7,3,ink);rect(8,26-foot,5,2,blush);rect(20,26,5,2,blush);
  disk(16,21,9,6,ink);disk(16,21,8,5,rose);rect(12,21,10,5,light);
  for(let side=0;side<2;side++){
    c.save();if(side){c.translate(33,0);c.scale(-1,1);}
    const flick=t%37<10?1:0;
    rect(3,3+flick,4,6,ink);rect(4,5+flick,5,6,ink);rect(4,4+flick,2,4,rose);rect(5,7,3,3,berry);
    rect(0,9,8,5,ink);rect(1,10,6,3,berry);rect(1,10,4,1,blush);
    rect(2,14,7,4,ink);rect(1,16,5,3,ink);rect(2,16,4,2,berry);rect(4,15,4,2,rose);
    c.restore();
  }
  // Head, cheeks and luminous outline.
  const spans=[8,11,14,16,18,19,20,21,21,21,21,21,20,20,18,16,13,9];
  spans.forEach((w,i)=>{
    const xx=17-Math.ceil(w/2);rect(xx,2+i,w+1,1,ink);
    if(i>0&&i<spans.length-1)rect(xx+1,2+i,w-1,1,i<3?light:i>=14?rose:blush);
  });
  rect(11,6,3,1,light);rect(12,5,5,1,light);rect(18,4,2,1,light);
  rect(8,13,4,2,cheek);rect(22,13,4,2,cheek);
  for(const xx of [11,21]){
    if(face==='ok'){rect(xx,10,3,1,ink);dot(xx-1,11,ink);dot(xx+3,11,ink);}
    else if(blink)rect(xx,12,3,1,ink);
    else{rect(xx,9,3,4,ink);dot(xx+1,9,snow);if(face==='miss')rect(xx,8,2,1,ink);}
  }
  if(face==='miss')rect(16,14,3,1,ink);
  else{rect(16,14,3,1,ink);dot(15,13,ink);dot(19,13,ink);if(face==='ok')rect(16,15,3,1,berry);}
  // A little indigo jacket and a saffron scarf.
  rect(8,19,17,4,ink);rect(9,19,15,3,blue);rect(10,19,12,1,'#9582f6');
  rect(11,22,3,5,blue);rect(20,22,3,5,blue);rect(14,24,6,3,blue);
  rect(6,20,5,4,ink);rect(7,20,3,3,blush);
  rect(21,19,4,6,ink);rect(22,20,2,4,'#e88d40');rect(10,18,14,2,'#ffbf49');rect(12,18,7,1,'#ffe690');
  if(face==='ok'){rect(25,16,4,6,ink);rect(26,17,2,4,blush);star(30,12,'#fff390');}
  else{rect(23,21,4,4,ink);rect(24,21,2,3,blush);}
  c.restore();
}
export function portrait(canvas,face='ok'){
  canvas.width=70;canvas.height=64;
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;milo(c,2,2,2,face,19);
}
export function scene(canvas,theme=0,face='idle',t=17){
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  const c=canvas.getContext('2d'),p=pen(c),{disk,star,rect}=p;
  c.imageSmoothingEnabled=false;c.drawImage(backdrop(theme),0,0);
  for(let i=0;i<19;i++)rect((i*109+Math.floor(t/6))%W,(i*37+Math.floor(t/2))%93,i%3?1:2,1,'#f7faff');
  disk(55,89,39,4,'#9ebce1');disk(53,88,27,3,'#86a6da');
  const hop=face==='ok'?Math.round(Math.sin((t%30)/30*Math.PI)*4):t%48<22?1:0;
  milo(c,21,30-hop,2,face,t);
  // The machine shows small lit keys when its program runs.
  rect(70,87,39,4,'#263362');rect(71,87,36,2,'#858bd1');rect(82,70,29,18,'#27335d');rect(84,71,25,15,'#737ac2');rect(84,71,25,1,'#a5b6f3');rect(82,73,2,9,'#555d9b');
  star(97,79,face==='ok'?'#ffe884':'#d8eeff');rect(103,89,3,1,face==='miss'?'#ff99a0':'#65ebce');
  if(face==='ok')for(let i=0;i<7;i++)star(18+(i*47)%84,10+(i*39+Math.floor(t/2))%48,'#ffed8f');
}
export function animate(canvas,theme,face){
  let stop=false,start=performance.now(),last=-1;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(now){
    if(stop||!canvas.isConnected)return;
    const t=17+Math.floor((now-start)/65);
    if(last!==t){scene(canvas,theme,face,t);last=t;}
    if(!reduce)requestAnimationFrame(draw);
  }
  draw(start);
  return ()=>{stop=true;};
}

// The three ice floes share Milo and the mountain palette with the coding lessons.
export function animateTrail(canvas,positions,goal,face,grabbed){
  canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d'),{rect,disk,star}=pen(c);
  c.imageSmoothingEnabled=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stopped=false,frame=0;
  const begin=performance.now(),center=i=>38+70*i;
  function draw(now){
    if(stopped||!canvas.isConnected)return;
    const ms=now-begin,t=Math.floor(ms/70)+17;
    const end=positions.length-1,step=reduced?end:Math.min(end,ms/330);
    const i=Math.floor(step),fraction=step-i;
    const x=Math.round(center(positions[i])+(center(positions[i+1]??positions[i])-center(positions[i]))*fraction);
    const jump=Math.round(14*Math.sin(Math.PI*fraction)),finished=step===end;
    c.drawImage(backdrop(0),0,0);
    rect(0,79,W,23,'#569ed2');
    for(let n=0;n<50;n++)rect((n*53+Math.floor(t/3))%W,79+n*17%23,3+n%9,1,n%3?'#78c7e9':'#afebef');
    for(let a=0;a<3;a++){
      const px=center(a),active=a===positions.at(-1)&&finished;
      rect(px-28,82,56,12,'#344684');rect(px-25,92,50,4,'#344684');
      rect(px-27,82,54,9,active?'#977ae6':'#6baada');rect(px-23,88,46,6,active?'#8061d8':'#508ecd');
      for(let j=0;j<5;j++)rect(px-24+j*10,84,5,3+j%3,active?'#cbb2ff':'#9fe4fb');
      rect(px-31,78,62,6,'#d4f2ff');rect(px-28,76,56,5,'#fdfdff');
      rect(px-15,76,23,2,active?'#e8dcff':'#ffffff');
      if(positions.slice(0,i).includes(a)&&a!==positions[i])disk(px,79,4,2,'#9c92d8');
    }
    disk(x,79,22,3,'#b5b4e8');
    if(goal!==null&&!(finished&&grabbed)){
      const gx=center(goal),over=positions.at(-1)===goal&&finished;
      const gy=(over?11:53)+Math.round(Math.sin(t*.17)*2);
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
    milo(c,x-32,20-jump-(t%44<20?1:0),2,finished?face:'idle',t);
    if(finished&&face==='ok')for(let j=0;j<7;j++)star(x+(j%2?1:-1)*(13+j*3),8+((t+17*j)%55),'#ffe980');
    if(!reduced)frame=requestAnimationFrame(draw);
  }
  draw(begin);
  return ()=>{stopped=true;cancelAnimationFrame(frame);};
}
