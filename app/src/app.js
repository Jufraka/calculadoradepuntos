const $=id=>document.getElementById(id);
import {CORTE2,CORTE3,RSHLIM,MINS,BASE,SEMESTRES,ahorroPts,permanencia,elegibilidad,puntaje,puntajeFuturo,depositoNecesario} from './calculo.js';
import {leerCSV,ufDelDia,variacion12m,proyectar,VARIACION_RESPALDO} from './uf.js';
const fmt=n=>Math.round(n).toLocaleString('es-CL'),pts=n=>(Math.round(n*100)/100).toLocaleString('es-CL');
const today=new Date();const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
$('region').innerHTML=Object.keys(CORTE2).map(r=>`<option>${r}</option>`).join('');
$('sems').innerHTML=SEMESTRES.map((s,i)=>`<label class="f">${s[0]} ($)<input id="s${i}" type="number" min="0" inputmode="numeric" placeholder="Saldo promedio"><small id="sh${i}">Debe ser al menos el ${String(s[1]*100).replace('.',',')}% de tu saldo</small></label>`).join('');
const FIELDS=['tramo','rsh','region','edad60','integ','m5','m618','disc','may60','mil','bomb','solt','gend','valech','destr','pers','dorm','saldo','uf','min','s0','s1','s2','s3','llam','arr','dep','fecha','llamF','ufproy'];
const SAMPLE={tramo:'2',rsh:'80',region:'Valparaíso',integ:0,m5:0,m618:0,disc:0,may60:0,mil:0,bomb:0,pers:1,dorm:2,saldo:455000,uf:41517.96,min:40,llam:0,arr:0,dep:15000,fecha:'2027-10-31',llamF:1,ufproy:true};
const KEY='ds1calc-v1';
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}apply(s||SAMPLE)}
function apply(s){for(const k of FIELDS){const el=$(k);if(!el)continue;const v=s[k];if(el.type==='checkbox')el.checked=k==='ufproy'&&v===undefined?true:!!v;else el.value=v??''}}
function save(){const s={};for(const k of FIELDS){const el=$(k);s[k]=el.type==='checkbox'?el.checked:el.value}try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
const num=id=>{const v=parseFloat($(id).value);return isFinite(v)&&v>0?v:0};
const leer=()=>({tramo:$('tramo').value,rsh:$('rsh').value,region:$('region').value,edad60:$('edad60').checked,integ:$('integ').value,m5:$('m5').value,m618:$('m618').value,disc:$('disc').value,may60:$('may60').value,mil:$('mil').value,bomb:$('bomb').value,solt:$('solt').checked,gend:$('gend').checked,valech:$('valech').checked,destr:$('destr').checked,pers:$('pers').value,dorm:$('dorm').value,saldo:$('saldo').value,uf:$('uf').value,min:$('min').value,sems:[0,1,2,3].map(i=>$('s'+i).value),llam:$('llam').value,arr:$('arr').value});
function calc(){
  const E=leer(),R=puntaje(E),{t,uf,min,saldo,ufs,b,ant,ap,tot,el,c}=R,pm=R.pm.total;
  R.pm.detalle.forEach((d,i)=>{$('sh'+i).textContent=`Debe ser al menos $${fmt(d.minimo)}`+(d.ok?' · cumple':'')});
  $('minhint').textContent=`En 2026 se pidió ${MINS[t]} UF ($${fmt(MINS[t]*uf)}). El decreto fija ${BASE[t]} UF como base.`;
  $('tot').textContent=ap===null?'—':pts(tot);
  const v=$('verd');
  if(el!=='Sí'){v.className='verd no';v.textContent=el==='Falta ahorro'?`Aún no alcanzas el mínimo: te faltan $${fmt((min-ufs)*uf)}.`:`${el}: no puedes postular a este tramo.`}
  else if(c===undefined){v.className='verd';v.textContent='Cumples ahorro y RSH. No hay corte de referencia para este tramo y región.'}
  else if(tot>=c){v.className='verd ok';v.textContent=`Pasarías el corte de 2026 por ${pts(tot-c)} puntos.`}
  else{v.className='verd no';v.textContent=`Te faltan ${pts(c-tot)} puntos para el corte de 2026.`}
  const max=Math.max(c||0,tot,100)*1.15;
  $('rule').innerHTML=`<div class="tr"></div><div class="fl" style="width:${Math.min(100,tot/max*100)}%"></div><span class="lim" style="left:0">0</span><span class="lim" style="right:0">${fmt(max)}</span>`+(c?`<div class="ct" style="left:${c/max*100}%"></div><span class="ctl" style="left:${Math.min(85,Math.max(15,c/max*100))}%">corte ${pts(c)}</span>`:'');
  $('corteinfo').textContent=c?`Corte: ${$('region').value}, tramo ${t}, primer llamado 2026.`:'';
  const parts=[['Grupo familiar',b.fam],['Hacinamiento',b.hac],['Monto de ahorro',ap||0],['Permanencia del ahorro',pm],['Antigüedad de postulación',ant],['Subsidio de arriendo',b.arr]];
  const top=Math.max(1,...parts.map(p=>p[1]));
  $('rows').innerHTML=parts.map(p=>`<div class="row"><span>${p[0]}</span><b>${pts(p[1])}</b><i style="width:${p[1]/top*100}%;${p[1]?'':'opacity:.15;width:100%'}"></i></div>`).join('');
  $('cmp').innerHTML=[1,2,3,4].map(k=>{const m=k==t?min:MINS[k],a=ahorroPts(ufs,m,k),e=elegibilidad(E,k,ufs,m);return`<tr${k==t?' style="font-weight:600"':''}><td>${k}${k==t?' (el tuyo)':''}</td><td class="n">${a===null?'—':pts(b.fam+b.hac+a+pm+ant+b.arr)}</td><td>${e}</td></tr>`}).join('');
  $('nfam').textContent=(b.conflict?'Gendarmería y servicio militar no se suman juntos: se cuenta el mayor. ':'')+($('solt').checked&&num('integ')>0?'Ojo: el puntaje de padre o madre soltero no aplica si declaras a tu conviviente.':'');
  const P=plan(E,t,uf,min,b,c);recs(t,uf,min,b,c,pm,P);save();
}
function recs(t,uf0,min,b,c,pm,P){
  const box=$('recs');
  if(!P.ok){box.innerHTML='<p class="note">Elige una fecha futura en el plan de ahorro para ver recomendaciones.</p>';return}
  const uf=P.ufF;
  const dep=num('dep'),saldo=num('saldo'),s=P.s,gap=(c!==undefined&&s!==null)?c-s:null,fd=P.f.toLocaleDateString('es-CL');
  const L=[],lim=RSHLIM[t]?($('edad60').checked?90:RSHLIM[t]):null,rsh=+$('rsh').value;
  // alertas
  if(lim&&rsh>lim)L.push({al:1,txt:`Tu RSH (${rsh}%) supera el límite del tramo ${t} (${lim}%).`,sub:'El tramo 3 y el 4 solo exigen tener RSH: revisa la tabla de tramos.'});
  else if(lim&&rsh===lim)L.push({al:1,txt:`Tu RSH está en el límite del tramo ${t} (${lim}%).`,sub:'Si sube de tramo, quedas fuera: mantén tu RSH al día.'});
  // ahorro
  if(s===null){const d=Math.ceil(Math.max(0,(min*uf-saldo)/P.n)/100)*100;L.push({al:1,txt:`Con $${fmt(dep)} diarios no llegas al mínimo de ${min} UF al ${fd}. Deposita al menos <b>$${fmt(d)} diarios</b>.`,sub:'Sin el mínimo no puedes postular.'})}
  else{
    const exc=P.fin/uf-min;
    if(exc>=160)L.push({pts:0.05,txt:'Ya ahorras más de 160 UF sobre el mínimo: cada UF extra suma solo 0,05 puntos. No conviene ahorrar más por puntaje.',sub:'Los puntos por ahorro casi no crecen.'});
    else if(gap!==null&&gap>0&&P.needDep){const g=P.score(P.needDep)-s;L.push({pts:g,txt:`Sube tu depósito a <b>$${fmt(P.needDep)} diarios</b> (hoy $${fmt(dep)}): llegas a $${fmt(saldo+P.needDep*P.n)} al ${fd}.`,sub:`Cuesta $${fmt((P.needDep-dep)*P.n)} más en total. Revisa que sea sostenible con tus ingresos.`})}
    else if(gap===null||gap<=0){const g=P.score(dep+5000)-s;if(g>=0.5)L.push({pts:g,txt:`Si subes tu depósito en $5.000 diarios, sumas ${pts(g)} puntos.`,sub:'Sirve como colchón si el corte sube.'})}
  }
  // antigüedad
  if(num('llamF')===0)L.push({pts:25,txt:'Postula al llamado anterior aunque no alcances el corte: sumas 25 puntos para el siguiente.',sub:'Cada llamado en que eres hábil y no sales vale 25.'});
  // permanencia
  if(pm<100&&saldo>0)L.push({pts:100-pm,txt:`Mantén tu saldo estable: la permanencia te da hoy ${pts(pm)} de 100 puntos.`,sub:'Cada semestre con saldo promedio de al menos 75%, 50%, 25% y 12,5% del saldo final suma 25. Evita depositar todo al final.'});
  // condiciones (solo si es real)
  if(gap===null||gap>0){
    const cond=[];
    if(!num('mil')&&!$('gend').checked)cond.push(['servicio militar acuartelado desde 2004',20]);
    if(!num('bomb'))cond.push(['bombero voluntario activo',40]);
    if(!num('disc'))cond.push(['discapacidad inscrita',30]);
    if(cond.length)L.push({pts:0.5,cond:1,txt:'Acredita condiciones que tengas: '+cond.map(x=>`${x[0]} (+${x[1]})`).join(', ')+'.',sub:'Solo si es real y puedes acreditarlo.'});
    L.push({pts:0.4,cond:1,txt:'Declara tu núcleo completo: 40 puntos por integrante, más 30 por menor de hasta 5 años y 20 por menor de 6 a 18.',sub:'Solo si es real y están en tu RSH.'});
  }
  // región y tramo
  const r=$('region').value;
  if(CORTE2[r]!==undefined&&CORTE3[r]!==undefined&&(t==2||t==3)){const o=t==2?3:2,d=CORTE3[r]-CORTE2[r];L.push({al:0,info:1,txt:`En ${r}, el corte del tramo 2 (${pts(CORTE2[r])}) es ${pts(Math.abs(d))} puntos ${d>0?'menor':'mayor'} que el del tramo 3 (${pts(CORTE3[r])}).`,sub:`Revisa en la tabla de tramos si puedes postular al tramo ${o}.`})}
  const al=L.filter(x=>x.al),ptsL=L.filter(x=>!x.al&&!x.info).sort((a,b)=>b.pts-a.pts),inf=L.filter(x=>x.info);
  const li=x=>`<li class="${x.al?'al':''}">${x.pts>=1?`<b class="p">+${pts(x.pts)}</b> `:''}${x.txt}${x.sub?`<small>${x.sub}</small>`:''}</li>`;
  const head=gap===null?'':gap>0?`<p class="note">Con tus datos proyectados al ${fd} te faltan <b>${pts(gap)}</b> puntos.</p>`:`<p class="note">Con tus datos proyectados al ${fd} pasarías el corte por <b>${pts(-gap)}</b> puntos.</p>`;
  const top=ptsL.slice(0,3),rest=ptsL.slice(3).concat(inf);
  box.innerHTML=head+`<ol class="recs">${al.concat(top).map(li).join('')}</ol>`+(rest.length?`<details><summary>Otras ideas</summary><ol class="recs">${rest.map(li).join('')}</ol></details>`:'')+'<p class="note">El corte es del llamado anterior y puede cambiar. Estimación sin contar permanencia.</p>';
}
function days(a,b){return Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5)}
let varUF=VARIACION_RESPALDO;
function plan(E0,t,uf,min,b,c){
  const box=$('plan'),f=$('fecha').value?new Date($('fecha').value+'T12:00'):null,dep=num('dep'),saldo=num('saldo');
  if(!f||f<=today){box.innerHTML='<p class="warn">Elige una fecha futura.</p>';return{ok:false}}
  const n=days(today,f),llamF=num('llamF'),proy=$('ufproy').checked;
  const ufAt=k=>proy?proyectar(uf,varUF,k):uf,ufF=ufAt(n),E={...E0,uf:ufF};
  const score=d=>puntajeFuturo(E,saldo+d*n,llamF);
  const fin=saldo+dep*n,s=score(dep);
  let need='',needDep=null;
  if(c!==undefined){needDep=depositoNecesario(E,n,llamF,c);need=needDep===null?`Con estos datos, ahorrar más no alcanza para el corte de ${pts(c)} a esa fecha.`:`Para igualar el corte de ${pts(c)} necesitas depositar unos <b>$${fmt(needDep)} diarios</b>.`}
  const ms=[];let d=new Date(today.getFullYear(),today.getMonth()+1,0);
  while(d<=f&&ms.length<24){ms.push(new Date(d));d=new Date(d.getFullYear(),d.getMonth()+2,0)}
  if(!ms.length||days(ms[ms.length-1],f)!==0)ms.push(f);
  box.innerHTML=`<p style="margin:14px 0 4px">Al ${f.toLocaleDateString('es-CL')} tendrías <b>$${fmt(fin)}</b> (${pts(fin/ufF)} UF${proy?`, con la UF proyectada a $${fmt(ufF)}`:''}) y un puntaje de <b>${s===null?'— (no alcanzas el mínimo)':pts(s)}</b>, sin contar permanencia.</p><p class="note">${need}</p>
  <div class="tbl"><table><thead><tr><th>Fin de mes</th><th class="n">Saldo meta</th><th class="n">UF</th><th class="n">Puntos por ahorro</th></tr></thead><tbody>${ms.map(m=>{const v=saldo+dep*days(today,m),um=ufAt(days(today,m)),a=ahorroPts(v/um,min,t);return`<tr><td>${m.toLocaleDateString('es-CL',{month:'short',year:'numeric',day:'numeric'})}</td><td class="n">$${fmt(v)}</td><td class="n">${pts(v/um)}</td><td class="n">${a===null?'bajo el mínimo':pts(a)}</td></tr>`}).join('')}</tbody></table></div>
  <p class="note">${proy?`La UF se proyecta con la variación de los últimos 12 meses (${pts(varUF*100)}%) y puede ser distinta.`:'Supone que la UF no cambia.'} Revisa tu cartola a fin de cada mes y completa si quedaste bajo el saldo meta.</p>`;
  return{ok:true,n,score,s,fin,needDep,f,ufF};
}
const MANUAL='ds1calc-ufmanual';
$('f').addEventListener('input',e=>{if(e.target.id==='uf'&&e.isTrusted){try{localStorage.setItem(MANUAL,'1')}catch(x){}}if(e.target.id==='tramo'){$('min').value=MINS[$('tramo').value]}calc()});
$('f').addEventListener('change',calc);
$('reset').addEventListener('click',()=>{try{localStorage.removeItem(KEY);localStorage.removeItem(MANUAL)}catch(e){}apply({tramo:'2',rsh:'80',region:'Valparaíso',pers:1,dorm:1,uf:41517.96,min:40,fecha:iso(new Date(today.getFullYear()+1,9,31))});calc();cargarUF()});
function cargarUF(){fetch('./uf.csv').then(r=>r.ok?r.text():Promise.reject()).then(t=>{
  const filas=leerCSV(t),hoy=ufDelDia(filas,iso(today));if(!hoy)return;
  varUF=variacion12m(filas,iso(today));
  let manual=false;try{manual=localStorage.getItem(MANUAL)==='1'}catch(e){}
  if(!manual)$('uf').value=hoy.valor;
  const [y,m,d]=hoy.fecha.split('-');
  $('ufhint').textContent=(manual?'Valor escrito por ti. ':'')+`UF del ${d}-${m}-${y} (${hoy.fuente}).`;
  calc();
}).catch(()=>{$('ufhint').textContent='No se pudo cargar la UF del día: escríbela a mano.'});}
load();calc();cargarUF();