const common = ['Crédito superior a $10.000.000.', 'Pie registrado: superior a $2.000.000 (20%); condición ambigua, pendiente de confirmar.', 'Inventario seleccionado. Pago antes del 15 de diciembre de 2026. Entrega antes de Navidad de 2026.'];
export const banks = [{id:'santander',name:'Santander Consumer',offers:[
  {id:'model3',name:'Promoción Model 3',rate:0.89,bonus:1500000,until:'2026-12-14',details:['Precio promocional publicado desde $28.400.000. Aplica a todos los Model 3.',...common]},
  {id:'modely',name:'Promoción Model Y',rate:0.89,bonus:3000000,until:'2026-12-14',details:['Precio promocional publicado desde $33.900.000. Aplica a SR RWD y LR AWD. Excluye LR RWD y Model Y L.',...common]},
  {id:'auto',name:'Crédito automotriz',rate:0.99,bonus:0,until:'2026-10-31',details:['Permite financiar el Wall Connector. Gestión mediante ejecutivo Santander.']},
  {id:'insured',name:'Crédito con seguro',rate:0.89,bonus:0,until:'2026-10-31',details:['Requiere contratar seguro. Gestión mediante ejecutivo Santander.']}
]}];
export function chileDate() {return new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
export function expired(offer, today=chileDate()) {return today > offer.until;}
