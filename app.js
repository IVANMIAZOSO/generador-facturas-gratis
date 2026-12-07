
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('es-ES',{style:'currency',currency:'EUR'});
const KEY='factura-gratis-v1';
let st={}; try{st=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
document.querySelectorAll('[data-k]').forEach(el=>{ if(st[el.dataset.k]!==undefined) el.value=st[el.dataset.k]; });
$('fec').value=new Date().toISOString().slice(0,10);
let lines=st.lines||[{c:'Servicios profesionales',q:1,p:500}];
function save(){ document.querySelectorAll('[data-k]').forEach(el=>st[el.dataset.k]=el.value); st.lines=lines; try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){} }
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function drawLines(){ const tb=document.querySelector('#lines tbody'); tb.innerHTML='';
 lines.forEach((l,i)=>{ const tr=document.createElement('tr'); tr.innerHTML=`<td><input value="${esc(l.c)}" data-f="c"></td><td><input type="number" step="any" value="${l.q}" data-f="q"></td><td><input type="number" step="any" value="${l.p}" data-f="p"></td><td><button class="secondary" type="button" aria-label="Eliminar" style="padding:.4rem .6rem">×</button></td>`;
  tr.querySelectorAll('input').forEach(inp=>inp.addEventListener('input',()=>{ l[inp.dataset.f]= inp.dataset.f==='c'?inp.value:(+inp.value||0); render(); }));
  tr.querySelector('button').addEventListener('click',()=>{ lines.splice(i,1); drawLines(); render(); }); tb.appendChild(tr); }); }
function render(){
 ['num','em-n','em-nif','em-d','em-e','cl-n','cl-nif','cl-d'].forEach(k=>$('p-'+k).textContent=$(k).value);
 const f=$('fec').value; $('p-fec').textContent=f?f.split('-').reverse().join('/'):'';
 let base=0; $('p-lines').innerHTML=lines.map(l=>{const imp=(+l.q||0)*(+l.p||0); base+=imp; return `<tr><td>${esc(l.c)}</td><td class="num">${l.q}</td><td class="num">${fmt(+l.p||0)}</td><td class="num">${fmt(imp)}</td></tr>`}).join('');
 const iva=+$('iva').value, irpf=+$('irpf').value, ci=base*iva/100, cr=base*irpf/100;
 $('p-base').textContent=fmt(base); $('p-iva-l').textContent=`IVA (${iva}%)`; $('p-iva').textContent=fmt(ci);
 $('p-irpf-l').textContent=`Retención IRPF (${irpf}%)`; $('p-irpf').textContent=irpf?('−'+fmt(cr)):fmt(0);
 $('p-total').textContent=fmt(base+ci-cr); $('p-notas').textContent=$('notas').value; save(); }
document.addEventListener('input',e=>{ if(e.target.closest('#lines')) return; render(); });
$('add').addEventListener('click',()=>{ lines.push({c:'',q:1,p:0}); drawLines(); render(); });
$('pdf').addEventListener('click',()=>{ window.siteTrack&&siteTrack('pdf'); window.print(); });
$('nueva').addEventListener('click',()=>{ const m=$('num').value.match(/^(.*?)(\d+)$/); if(m){ $('num').value=m[1]+String(+m[2]+1).padStart(m[2].length,'0'); } $('cl-n').value='';$('cl-nif').value='';$('cl-d').value=''; lines=[{c:'',q:1,p:0}]; drawLines(); render(); });
drawLines(); render();
