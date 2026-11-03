export function compareMonthly({oldPayment,newPayment,oldCosts,newCosts}) {
 const values=[oldPayment,newPayment,...oldCosts,...newCosts];
 if(values.some(n=>!Number.isFinite(n)||n<0))throw new Error('Ingresa valores válidos, iguales o mayores que cero.');
 const oldOperating=oldCosts.reduce((a,b)=>a+b,0),newOperating=newCosts.reduce((a,b)=>a+b,0);
 const operatingSaving=oldOperating-newOperating;
 return {oldOperating,newOperating,operatingSaving,oldTotal:oldPayment+oldOperating,newTotal:newPayment+newOperating,saving:oldPayment+oldOperating-newPayment-newOperating,adjustedPayment:newPayment-operatingSaving};
}
