/* Original low-resolution scenery for the five machines at Radio Aurora. */
(function(root){
 'use strict';
 const W=288,H=121;
 const palettes=[
  ['#202441','#3c3856','#805167','#e89976','#9a6682','#585479','#3b496b','#253b56'],
  ['#173044','#2e505e','#668086','#e3ac82','#8d9292','#527180','#354f63','#21394c'],
  ['#1f293f','#334856','#757b79','#dfa978','#888889','#566773','#384b63','#293b50'],
  ['#26263f','#454660','#8b6e80','#efad8a','#938099','#605873','#454966','#2c3954'],
  ['#1b2943','#353f61','#7c6d88','#f3bd93','#918ca5','#5a6687','#3f4e70','#253c56']
 ];
 const ice='#d6ddd5',shade='#86a6ac',steel='#55868e',metal='#263f50',copper='#c68261',gold='#ffcf83',mint='#a4efd0';
 const cached=[];
 function artist(ctx){
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
  function poly(points,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0],points[1]);
   for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
   ctx.closePath();ctx.fill();
  }
  function line(x,y,xx,yy,color){
   x=Math.round(x);y=Math.round(y);xx=Math.round(xx);yy=Math.round(yy);
   const dx=Math.abs(xx-x),dy=-Math.abs(yy-y),sx=x<xx?1:-1,sy=y<yy?1:-1;let e=dx+dy;
   for(;;){rect(x,y,1,1,color);if(x===xx&&y===yy)break;const twice=e*2;if(twice>=dy){e+=dy;x+=sx;}if(twice<=dx){e+=dx;y+=sy;}}
  }
  return {rect,poly,line};
 }
 function pine(a,x,y,h,far=false){
  const {rect,poly}=a,w=Math.ceil(h*.25);rect(x-1,y-h,2,h,far?'#3f5666':'#293d48');
  for(let i=0;i<3;i++){
   const tip=y-h+i*h*.2,base=tip+h*.43,half=w*(.55+i*.2);
   poly([x,tip,x-half,base,x+half,base],far?'#536578':'#355662');
   poly([x,tip,x-half,base,x-1,base-2,x+1,tip+3],far?'#8294a2':'#a7bab8');
  }
 }
 function cabin(a,x,ground,w,lit){
  const {rect,poly,line}=a,y=ground-11;
  rect(x,y,w,11,'#77565b');rect(x+1,y+1,w-3,9,'#a2786b');
  for(let row=3;row<10;row+=3)rect(x,y+row,w,1,'#805e5c');
  rect(x+w-5,y-8,3,7,'#805e60');rect(x+w-6,y-8,5,1,ice);
  poly([x-3,y+1,x+4,y-6,x+w-2,y-6,x+w+3,y+1],'#465569');
  poly([x-3,y,x+4,y-7,x+w-2,y-7,x+w,y-4,x+4,y-4,x+1,y],ice);
  rect(x+3,y+3,4,5,lit?gold:'#455768');rect(x+8,y+3,3,5,lit?'#e0ab70':'#455768');
  rect(x+w-6,y+3,4,8,'#51434a');line(x+1,ground,x+w,ground,'#2c434e');
 }
 function tower(a,x,ground,lit,tall){
  const {rect,poly,line}=a,h=tall?38:29,y=ground-h;
  rect(x-11,ground-1,23,3,'#465364');rect(x-9,ground-3,18,2,shade);
  poly([x-4,y+2,x+4,y+2,x+8,ground-3,x-7,ground-3],'#c9bba7');
  poly([x+2,y+2,x+4,y+2,x+8,ground-3,x+3,ground-3],'#8e8b88');
  for(const k of [9,21]){const n=k>16?5:4;rect(x-n,y+k,n*2+2,4,'#ae6557');rect(x+n-1,y+k,3,4,'#795459');}
  rect(x-2,ground-9,4,6,'#34404b');rect(x-7,y+1,15,2,'#384251');
  rect(x-5,y-5,11,7,'#34404d');rect(x-3,y-4,7,4,lit?gold:'#7d9694');
  rect(x,y-4,1,4,lit?'#fff0b9':'#596b76');line(x-7,y-6,x,y-11,'#d3b99c');line(x,y-11,x+7,y-6,'#ce906e');
  rect(x-6,y-6,13,2,'#774e52');rect(x,y-13,1,3,gold);
  return {x,y:y-3};
 }
 function backdrop(id){
  if(cached[id])return cached[id];
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d'),a=artist(ctx),{rect,poly,line}=a;
  const p=palettes[id];const sky=ctx.createLinearGradient(0,0,0,84);
  [0,.37,.72,1].forEach((v,i)=>sky.addColorStop(v,p[i]));ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  for(let i=0;i<61;i++){
   const x=(i*73+id*11)%W,y=(i*29+Math.floor(i/7)*3)%44;rect(x,y,i%13?1:2,1,i%4?'#aeabb2':'#ead8c5');
  }
  const moonX=52+id*14;rect(moonX-3,17,7,9,'#e7ba99');rect(moonX-5,19,11,5,'#f2caa4');rect(moonX-3,18,6,4,'#f6d8b6');
  for(let i=0;i<8;i++){
   const x=(i*69+19+id*7)%W,y=21+(i*17)%32;rect(x,y,9+i%4*5,1,'#b08c97');rect(x+4,y-1,11,1,'#978092');
  }
  const hills=[[0,54,22,46,37,49,64,32,75,42,98,22,119,44,146,32,169,56,197,40,225,18,247,43,261,35,288,54],
   [0,65,22,49,30,52,54,35,71,57,82,49,98,61,122,39,133,43,158,20,186,54,204,47,232,64,260,44,288,54]];
  for(let layer=0;layer<2;layer++){
   const linePts=hills[layer].map((v,i)=>i%2?v+(id%2?3:0):v);
   poly([...linePts,288,90,0,90],p[4+layer]);
   for(let j=2;j<linePts.length-3;j+=2){
    const x=linePts[j],y=linePts[j+1],prevY=linePts[j-1],nextY=linePts[j+3];
    if(y>prevY-6||y>nextY-4)continue;
    poly([x,y,x+9,y+11,x+4,y+8,x+3,y+10,x,y+5,x-4,y+9,x-7,y+8,x-14,y+14],layer?'#b7b4b5':'#c4a9ae');
    poly([x,y,x+9,y+11,x+4,y+8,x+3,y+10],layer?'#83929f':'#a18ea0');
   }
  }
  poly([0,70,26,63,53,73,87,63,112,73,139,63,172,73,197,60,216,69,243,61,288,71,288,88,0,88],p[6]);
  for(let i=0;i<46;i++){const x=(i*71+id*3)%W,y=73+(i*3)%6;pine(a,x,y,6+(i*7)%12,true);}
  rect(0,77,W,44,p[7]);for(let i=0;i<83;i++){const x=(i*47)%W,y=79+(i*17)%40;rect(x,y,2+i%8,1,i%3?'#456075':'#69808b');}
  poly([0,93,29,91,57,94,75,91,96,94,111,91,122,95,107,100,81,103,62,110,27,106,0,112],'#384d5e');
  poly([0,91,29,89,58,91,76,88,96,91,110,89,122,93,108,96,85,96,62,101,32,100,0,104],shade);
  poly([0,89,28,87,55,89,76,85,96,88,110,86,122,91,103,93,84,92,61,96,25,97,0,101],ice);
  poly([200,99,214,93,231,94,242,89,263,91,288,87,288,121,184,121,176,116,188,109],'#354954');
  poly([200,97,214,91,231,92,242,87,263,89,288,85,288,96,265,99,239,96,219,101,202,103,187,111,176,113,187,105],shade);
  poly([200,96,214,90,231,91,242,86,263,88,288,84,288,89,261,93,241,91,223,96,204,99,188,105],ice);
  for(const t of [[4,94,18],[14,93,25],[32,90,14],[262,91,19],[275,90,26],[283,90,18]])pine(a,...t);
  cabin(a,38,91,16,true);
  if(id===0||id===4){tower(a,90,90,false,id===4);cabin(a,224,93,15,false);}
  if(id===1){cabin(a,63,90,29,true);rect(95,76,8,13,'#567582');rect(97,74,4,3,copper);}
  if(id===2){cabin(a,62,90,18,true);for(const [x,y] of [[97,89],[187,102]]){rect(x,y-16,3,17,metal);rect(x-1,y-17,5,2,copper);}}
  if(id===3){cabin(a,71,90,18,true);rect(100,87,3,7,metal);rect(197,89,3,13,metal);}
  for(let i=0;i<4;i++){const x=109+i*9;rect(x,94,2,9-i%2,metal);}
  rect(102,92,37,3,'#795d5a');rect(102,91,37,1,'#d5a988');
  line(243,76,266,77,metal);rect(242,74,1,16,metal);rect(266,75,1,13,metal);
  cached[id]=cv;return cv;
 }
 function nix(a,x,y,t){
  const {rect}=a;rect(x-5,y+7,10,1,'#64787c');rect(x-3,y+3,6,3,'#56666a');rect(x-6,y-4,13,8,'#293d4d');
  rect(x-5,y-5,10,2,'#ebb68a');rect(x-4,y-4,9,2,'#bd9076');rect(x-5,y-1,11,4,'#64888e');
  rect(x-3,y-2,8,4,'#263f4c');rect(x-2,y-1,2,t%24===17?1:2,mint);rect(x+2,y-1,2,t%24===17?1:2,mint);
  rect(x+3,y-8,1,3,'#9ba6a3');rect(x+3,y-9,2,2,gold);rect(x-7,y,2,3,copper);rect(x+6,y,2,3,copper);
 }
 function boat(a,x,y,signal){
  const {rect,poly,line}=a;poly([x-11,y,x+14,y,x+9,y+5,x-6,y+5],'#493d4d');rect(x-8,y,18,2,copper);rect(x-5,y-5,9,5,'#9b7d72');
  rect(x-4,y-4,3,2,signal?gold:'#485766');rect(x-6,y-6,11,1,ice);rect(x+6,y-13,1,14,'#65565c');
  poly([x+7,y-13,x+13,y-10,x+7,y-9],signal?gold:copper);line(x+6,y-12,x+11,y-2,'#c4aca0');
 }
 function draw(canvas,s,world,t=0){
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const id=s.station,a=artist(ctx),{rect,poly,line}=a;ctx.imageSmoothingEnabled=false;ctx.drawImage(backdrop(id),0,0);
  if(id===0||id===4){
   const lit=world.light||(id===4&&world.token==='end'),tall=id===4,top=90-(tall?38:29)-3;
   if(lit){
    ctx.save();ctx.globalAlpha=.19;poly([92,top-1,288,top-13,288,top+14,92,top+1],'#ffd77e');ctx.globalAlpha=.12;poly([90,top,0,top+3,0,top-10],'#fff3b0');ctx.restore();
    for(let i=0;i<5;i++)rect(145+i*7,88+i*3,4+(t+i)%5,1,'#a8957c');
   }
   tower(a,90,90,lit,tall);boat(a,172+(world.sent?7:0),86+(t%12<6?0:1),world.sent||lit&&id===4);
  }
  if(id===1||id===4&&world.gate===null){
   const x=id===4?205:150,y=id===4?98:91;
   rect(x-3,y-12,29,14,metal);rect(x-2,y-13,26,1,ice);rect(x+25,y-8,3,5,copper);
   rect(x,y-9,23,8,'#243b49');for(let i=0;i<6;i++)rect(x+i*4,y-8,3,6,i<Math.ceil(world.charge/2)?mint:'#4c5f6a');
  }
  if(id===2||id===4&&world.gate!==null){
   const x=114,y=91;rect(x,y-10,5,12,copper);rect(x-1,y-12,7,6,metal);
   if(world.gate){rect(x+1,y-31,3,22,ice);for(let k=0;k<3;k++)rect(x+1,y-28+k*7,3,3,copper);}
   else{rect(x+2,y-10,30,3,ice);for(let k=0;k<4;k++)rect(x+5+k*7,y-10,3,3,'#b5665c');}
   rect(x+1,y-10,3,2,world.gate?mint:'#e5a07b');
  }
  if(id===3){
   const start=116,span=77,goal=Math.max(1,world.goal),w=Math.floor(span/goal);
   line(start,98,start+w*goal,98,'#435867');
   for(let i=0;i<Math.max(goal,world.rails);i++){
    const x=start+w*i;rect(x,94,1,5,shade);
    if(i<world.rails){rect(x,89,w-1,4,'#ac8671');rect(x,88,w-1,1,ice);rect(x+2,93,2,5,metal);}
    else{rect(x+2,91,Math.max(2,w-5),1,'#718a8d');}
   }
  }
  const robotX=id===2&&world.gate?143:id===3?Math.min(208,108+world.rails*77/Math.max(1,world.goal)):id===0?67:111;
  nix(a,Math.round(robotX),83+(t%14<7?0:1),t);
  for(let i=0;i<8;i++){
   const x=(i*47+Math.floor(t/3))%W,y=78+(i*11)%36;rect(x,y,3,1,'#93a6aa');
  }
 }
 root.RadioArt={draw};
})(window.Lumina=window.Lumina||{});
