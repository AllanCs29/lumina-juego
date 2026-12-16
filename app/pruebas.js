import {run} from './engine.js?v=1.6.0';

export function doorPlan(limit,sign) {
  return 'LEER fichas\nSI fichas '+sign+' '+limit+' ENTONCES\n  MOSTRAR "Abre"\nSINO\n  MOSTRAR "Espera"\nFIN SI';
}

export function doorValues(limit) {
  return [limit-2,limit-1,limit,limit+1,limit+2];
}

// The result column runs the same pseudocode as the step-by-step view.
export function doorTrial(limit,fichas,sign='>') {
  const result=run(doorPlan(limit,sign),'pseudo',{fichas});
  const actual=result.out[0];
  const wanted=fichas>=limit?'Abre':'Espera';
  return {fichas,actual,wanted,mismatch:actual!==wanted};
}

export function evaluateDoor(q,d) {
  const {limit}=q;
  const inputs=doorValues(limit);
  const fail=(message,step,index)=>({ok:false,message,step,index});
  if(d.picks.length!==2 || new Set(d.picks).size!==2 || !d.picks.every(n=>inputs.includes(n))){
    return fail('Elige dos cantidades distintas para comparar lo que hace la puerta.','pick');
  }
  const trials=d.picks.map(n=>doorTrial(limit,n));
  const wrong=trials.findIndex((test,i)=>test.actual!==d.predictions?.[i]);
  if(wrong>=0){
    const {fichas}=trials[wrong];
    const reason=fichas===limit?'Las dos cantidades son iguales.':fichas>limit?'La cantidad supera el límite.':'La cantidad se queda por debajo del límite.';
    return fail('Con '+fichas+' fichas, revisa tu predicción. '+reason+' El signo > pregunta si superas el límite.','predict',wrong);
  }
  if(!trials.some(test=>test.mismatch)){
    return fail('Acertaste las dos rutas. En ambos casos la máquina cumple el pedido. Prueba justo la cantidad mínima para buscar el fallo.','pick');
  }
  if(!['>','>=','=='].includes(d.choice)){
    return {ready:true,ok:false,message:'Tus dos predicciones coinciden con la máquina.'};
  }
  const failed=inputs.map(n=>doorTrial(limit,n,d.choice)).find(r=>r.mismatch);
  if(failed){
    return fail('Con '+failed.fichas+' fichas, tu puerta espera y debería abrir. '+(d.choice==='=='?'La igualdad sola deja fuera a quien trae más fichas.':'El pedido incluye la cantidad exacta.'),'repair');
  }
  return {ok:true,message:'La puerta pasó las cinco pruebas. Probar justo '+limit+' reveló el fallo. Es lo que llamamos un caso límite.'};
}
