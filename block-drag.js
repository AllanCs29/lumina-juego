/* Pointer-based block movement with the existing tap and arrow controls as alternatives. */
(function(root){
 'use strict';
 function attach({palette,list,onDrop}){
  if(!palette||!list)return;
  let drag=null,suppressUntil=0;
  function start(event){
   if(event.button!==0||event.isPrimary===false||drag)return;
   suppressUntil=0;
   const source=event.target.closest('[data-drag-index],button[data-op],button[data-operation]');
   if(!source||source.disabled)return;
   const index=source.dataset.dragIndex;
   if(index===undefined&&!palette.contains(source))return;
   drag={source,pointer:event.pointerId,x:event.clientX,y:event.clientY,moved:false,
    index:index===undefined?null:Number(index),op:source.dataset.op||source.dataset.operation};
   source.setPointerCapture?.(event.pointerId);
  }
  function move(event){
   if(!drag||drag.pointer!==event.pointerId)return;
   if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<8&&!drag.moved)return;
   drag.moved=true;drag.source.classList.add('block-dragging');list.classList.add('block-drop-ready');
   const rect=list.getBoundingClientRect();
   if(event.clientY<rect.top+35)list.scrollTop-=14;
   if(event.clientY>rect.bottom-35)list.scrollTop+=14;
   if(event.cancelable)event.preventDefault();
  }
  function end(event){
   if(!drag||drag.pointer!==event.pointerId)return;
   const active=drag;drag=null;
   active.source.classList.remove('block-dragging');list.classList.remove('block-drop-ready');
   if(active.source.hasPointerCapture?.(event.pointerId))active.source.releasePointerCapture(event.pointerId);
   if(!active.moved)return;
   suppressUntil=Date.now()+450;
   if(event.type!=='pointerup')return;
   const rect=list.getBoundingClientRect();
   if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)return;
   const rows=[...list.children];let target=rows.findIndex(row=>{const r=row.getBoundingClientRect();return event.clientY<r.top+r.height/2;});
   if(target<0)target=rows.length;
   if(active.index!==null&&target>active.index)target--;
   onDrop({op:active.op,from:active.index,to:target});
  }
  for(const el of new Set([palette,list])){
   el.addEventListener('pointerdown',start);
   el.addEventListener('pointermove',move);
   el.addEventListener('pointerup',end);
   el.addEventListener('pointercancel',end);
   el.addEventListener('lostpointercapture',end);
   el.addEventListener('click',event=>{if(Date.now()<suppressUntil){event.preventDefault();event.stopImmediatePropagation();}},true);
  }
  window.addEventListener('blur',()=>{if(drag)end({pointerId:drag.pointer,type:'cancel'});});
 }
 function handle(index){
  const button=document.createElement('button');button.type='button';button.className='block-grip';
  button.dataset.dragIndex=String(index);button.textContent='⠿';button.title='Arrastrar para cambiar el orden';
  button.setAttribute('aria-label','Arrastrar bloque '+(index+1)+'. También puedes usar Subir y Bajar.');
  return button;
 }
 root.BlockDrag={attach,handle};
})(window.Lumina=window.Lumina||{});
