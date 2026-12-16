export const dailyGoal=5;
export const dayKey=(date=new Date())=>[date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');

// Compare local calendar days, including on days with a clock change.
function dayNumber(date){
  return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
}

export function scheduleReview(state,item,id,needsPractice,date=new Date()){
  const k=id+'.'+item.index;
  const due=state.reviews??={};
  const last=due[k];
  const today=dayNumber(date);
  const delay=[1,3,7,14];
  let level=last?.level??0;
  if(needsPractice)level=0;
  else if(last && today>=last.due)level=Math.min(level+1,delay.length-1);
  if(last && last.due>today && !needsPractice){
    last.seed=item.seed;
    return;
  }
  due[k]={id,index:item.index,seed:item.seed,level,due:today+delay[level],reinforce:needsPractice};
}

export function dueReview(state,date=new Date()){
  const today=dayNumber(date);
  if(state.lastReview===today)return;
  return Object.values(state.reviews||{})
    .filter(entry=>entry.due<=today && state.done[entry.id])
    .sort((a,b)=>Number(b.reinforce)-Number(a.reinforce)||a.due-b.due||a.level-b.level)[0];
}

export function rememberPlace(state){
  if(state.sessions[state.key]?.single)return;
  state.beforeReview={key:state.key,active:state.active,track:state.track,tab:state.tab,lastTask:state.lastTask};
}

export function leaveReview(state,completed=false){
  const review=state.sessions[state.key];
  if(!review?.single)return;
  if(completed && review.daily)state.lastReview=dayNumber(new Date());
  delete state.sessions[state.key];
  const previous=state.beforeReview;
  state.key='';
  if(previous){
    Object.assign(state,previous);
    if(!state.sessions[state.key])state.key='';
    delete state.beforeReview;
  }
}
