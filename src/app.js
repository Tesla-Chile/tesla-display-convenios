import {simulate} from './finance.js';
import {compareMonthly} from './ownership.js';
const form=document.querySelector('#form');
const money=n=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(n);
const digits=n=>new Intl.NumberFormat('es-CL',{maximumFractionDigits:0}).format(n);
const input=(name,label,value,unit='$')=>`<label>${label}<div class="input-wrap"><span>${unit}</span><input name="${name}" aria-label="${label}" ${unit==='$'?'type="text" inputmode="numeric" data-currency="true"':'type="number" min="0" step="any"'} value="${unit==='$'?digits(value):value}" required></div></label>`;
// Format currency before recalculating, preserving the caret's digit position.
form.addEventListener('input',event=>{
 const el=event.target;if(!el.matches('[data-currency]'))return;
 const count=el.value.slice(0,el.selectionStart).replace(/\D/g,'').length;
 const raw=el.value.replace(/\D/g,'');
 el.value=raw?raw.replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,'.'):'';
 let position=0,seen=0;while(position<el.value.length&&seen<count){if(/\d/.test(el.value[position]))seen++;position++;}
 el.setSelectionRange(position,position);
});

document.querySelector('#credit-fields').innerHTML=input('price','Valor del vehículo',35000000)+`<div class="two">${input('down','Pie inicial',20,'%')}${input('months','Plazo',60,'meses')}</div>`+input('rate','Tasa de interés mensual',0.89,'%')+`<div class="segmented"><label><input type="radio" name="type" value="conventional" checked> Convencional</label><label><input type="radio" name="type" value="intelligent"> Inteligente</label></div><div id="balloon-fields" hidden>${input('balloon','Cuotón final',40,'%')}<label>Vencimiento<select name="timing"><option value="same">Con la última cuota</option><option value="next">Un mes después</option></select></label></div>`;
document.querySelector('#fees').innerHTML=['notary','pledge','admin'].map((k,i)=>input(k,['Notaría','Prenda','Administración'][i],0)+`<label class="check"><input type="checkbox" name="${k}Financed"> Financiar este gasto</label>`).join('');
document.querySelector('#credit-fields').insertAdjacentHTML('beforeend', '<div class="divider"></div><h3>Tu vehículo actual</h3>'+input('oldPayment','Cuota mensual actual',500000)+input('ownershipSaving','Ahorro mensual de propiedad al cambiar a Tesla',300000));
document.querySelector('#fees').insertAdjacentHTML('afterbegin',input('insurance','Seguro automotriz Tesla mensual',0));
document.querySelector('#comparison-inputs').remove();
const row=(label,value)=>`<div class="result-row"><span>${label}</span><strong>${money(value)}</strong></div>`;
let period=1;
document.querySelectorAll('[data-period]').forEach(button=>button.addEventListener('click',()=>{period=Number(button.dataset.period);document.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));update();}));
function update(){
 const raw=Object.fromEntries(new FormData(form)),v={...raw};
 for(const el of form.querySelectorAll('input[type=number],input[data-currency]'))v[el.name]=el.value===''?NaN:Number(el.hasAttribute('data-currency')?el.value.replaceAll('.',''):el.value);
 v.bonus=0;v.bonusIncluded=true;v.downUnit='%';v.balloonUnit='%';v.nextMonth=v.timing==='next';
 for(const k of ['taxFinanced','notaryFinanced','pledgeFinanced','adminFinanced'])v[k]=form.elements[k].checked;
 document.querySelector('#balloon-fields').hidden=v.type!=='intelligent';
 const error=document.querySelector('#error'),result=document.querySelector('#result-content'),chart=document.querySelector('#comparison-chart');
 try{const r=simulate(v);const c=compareMonthly({oldPayment:v.oldPayment,newPayment:r.payment,oldCosts:[v.ownershipSaving],newCosts:[0]});error.hidden=true;result.hidden=false;
 result.innerHTML=`<details><summary>Ver detalle del crédito</summary>${row('Valor del vehículo',v.price)}${row('Pie',r.down)}${row('Financiado',r.principal)}${row('Intereses',r.interest)}${row('Impuesto',r.tax)}${row('Gastos',r.upfrontFees+r.financedFees)}${row('Seguro total',r.insuranceTotal)}${row('Desembolso inicial',r.initial)}${row('Costo del financiamiento',r.financingCost)}${row('Total desembolsado',r.total)}</details>`;
 const displayMoney=value=>money(value*period);
 const periodLabel=period===12?'al año':'al mes';
 const values=[v.oldPayment,c.adjustedPayment];
 const high=Math.max(...values,1),low=Math.min(...values,0),span=high-low;
 const zero=high/span*100;
 const bar=(label,value,kind)=>{const top=(high-Math.max(value,0))/span*100,height=Math.abs(value)/span*100;return `<div class="vertical-column"><div class="vertical-plot"><div class="zero-line" style="top:${zero}%"></div><div class="vertical-bar ${kind}" style="top:${top}%;height:${height}%"><strong>${displayMoney(value)}</strong></div></div><span class="vertical-label">${label}</span></div>`;};
 chart.innerHTML=`<div class="savings-hero"><span>${c.saving>=0?'Ahorras '+periodLabel:'Gasto adicional '+periodLabel}</span><strong>${displayMoney(Math.abs(c.saving))}</strong></div><div class="vertical-chart" role="img" aria-label="Cuota actual ${displayMoney(v.oldPayment)}, cuota Tesla ${displayMoney(r.payment)}, cuota Tesla menos ahorro ${displayMoney(c.adjustedPayment)}">${bar('Otro vehículo',v.oldPayment,'current-column')}${bar('Tesla menos ahorro',c.adjustedPayment,'adjusted-column')}</div><div class="chart-equation"><span class="equation-term"><span>${period===12?'Cuotas Tesla / año':'Cuota real Tesla'}</span><b>${displayMoney(r.payment)}</b></span><span class="equation-operator">−</span><span class="equation-term"><span>${period===12?'Ahorro / año':'Ahorro mensual'}</span><b>${displayMoney(v.ownershipSaving)}</b></span><span class="equation-operator">=</span><span class="equation-term equation-result"><span>Tesla menos ahorro</span><b>${displayMoney(c.adjustedPayment)}</b></span></div><p class="hint chart-note">${period===12?'Proyección de 12 meses equivalentes; no incluye cuotón. ':''}Cuota bancaria: ${money(r.payment)}/mes · ${v.months} cuotas · ${v.rate.toLocaleString('es-CL')}% mensual${r.balloon?' · Cuotón mes '+r.maturity+': '+money(r.balloon):''}</p>`;

 }catch(e){error.hidden=false;error.textContent=e.message;result.hidden=true;chart.innerHTML='<p class="hint">Completa los valores para actualizar el gráfico.</p>';}
}
form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('input',()=>{document.querySelector('.example-badge').textContent='Tu simulación';update();});form.addEventListener('change',update);update();
