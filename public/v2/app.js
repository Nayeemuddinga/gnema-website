'use strict';
const icons = {
  menu:'M3 6h18M3 12h18M3 18h18',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  close:'m5 5 14 14M5 19 19 5',
  play:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM10 8l6 4-6 4Z',
  search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0ZM15 15l6 6',
  chat:'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-6 4ZM8 9h8M8 13h5',
  enterprise:'M3 21h18M5 21V3h10v18M15 9h4v12M9 7h2m-2 4h2m-2 4h2',
  sovereign:'m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  space:'M19.5 12a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM17 6C27 1 22 11 12 16S-2 18 5 11',
  robotics:'M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2ZM12 7V3M10 3h4M8 12v2m8-2v2M10 17h4',
  security:'m12 2 8 3v6q0 6-8 11-8-5-8-11V5ZM8 12l3 3 5-6',
  database:'M20 6c0 4-16 4-16 0s16-4 16 0ZM4 6v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',
  graph:'M14 5A2 2 0 1 1 10 5a2 2 0 1 1 4 0ZM7 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM21 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM11 7 6 16M13 7l5 9M7 18h10'
};
const icon = id => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
$$('i[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));

const nav=$('#nav'), menu=$('#menu');
function toggleMenu(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.innerHTML=icon(open?'close':'menu');
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{
  if(!e.composedPath().includes(menu)&&nav.classList.contains('open'))toggleMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}
});
function headerState(){
  $('header').classList.toggle('solid',scrollY>20);
  let current='';
  $$('main > section[id]').forEach(el=>{if(el.getBoundingClientRect().top<150)current=el.id});
  $$('nav a').forEach(link=>link.hash==='#'+current?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
}
window.addEventListener('scroll',headerState,{passive:true});
headerState();

const demoIDs=[0,4,6,5,13,15];
const categories=['enterprise','sovereign','space','robotics','security'];
let category='all';
const selection=new Set();
const dialog=$('#product-dialog'), detail=$('#product-detail'), guide=$('#concierge');
function modal(markup){
  if(guide.open)guide.close();
  detail.innerHTML=markup;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
$('.close').onclick=()=>dialog.close();
$$('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}));
function visit(id){
  if(dialog.open)dialog.close();
  if(guide.open)guide.close();
  if(location.hash!=='#'+id)location.hash=id;
  else $('#'+id).scrollIntoView();
}
const productButton=p=>`<button data-product="${p.id}">${p.name}</button>`;
const mini=ids=>`<div class="mini-products">${ids.map(i=>productButton(P[i])).join('')}</div>`;
const demoButton=id=>demoIDs.includes(id)?`<button class="btn outline" data-jump="${id}">${icon('play')}Try demo</button>`:'';
function openProduct(id){
  const p=P[id];
  modal(`<p class="eyebrow">${catNames[p.cat]}</p>
    <h2 id="detail-title">${p.name}</h2><p class="desc">${p.desc}</p>
    <div class="actions"><button class="btn" data-ask="${id}">Discuss this product</button>${demoButton(id)}</div>
    <h3>Capabilities</h3><ul>${p.caps.map(c=>'<li>'+c+'</li>').join('')}</ul>
    <h3>Development status</h3><p>${p.status}. Confirm availability and release evidence with G-NeMa before planning a deployment.</p>
    <div class="actions"><a class="text-link" href="https://gnema.in/products/${p.slug}" rel="noopener" target="_blank">Official product page</a>
    <button class="text-link" id="pick">${selection.has(id)?'Remove from comparison':selection.size===3?'Review comparison':'Add to comparison'}</button></div>
    ${p.image?'<details><summary>View concept illustration</summary><img src="v2/assets/'+p.image+'" alt="'+p.name+' concept"></details>':''}`);
  $('#pick').onclick=()=>{
    if(!selection.has(id)&&selection.size===3)return compare();
    toggleChoice(id);
    $('#pick').textContent=selection.has(id)?'Remove from comparison':'Add to comparison';
    if(selection.size>=2&&!$('#review'))$('#pick').insertAdjacentHTML('afterend','<button class="text-link" id="review">Compare now</button>');
    if($('#review')){$('#review').hidden=selection.size<2;$('#review').onclick=compare}
  };
}
function compare(){
  const rows=[...selection].map(id=>P[id]);
  if(rows.length<2)return;
  modal(`<p class="eyebrow">Product universe</p><h2 id="detail-title">Compare products</h2>
    <div class="comparison" style="--n:${rows.length}">${rows.map(p=>`<article>
      ${icon(p.cat)}<h3>${p.name}</h3><p>${p.desc}</p>
      <h4>Capabilities</h4><ul>${p.caps.map(c=>'<li>'+c+'</li>').join('')}</ul>
      <h4>Development status</h4><p>${p.status}</p>
      <div class="actions"><button class="text-link" data-product="${p.id}">Product details</button>${demoButton(p.id)}</div>
    </article>`).join('')}</div><button id="change-compare" class="btn outline">Edit selection</button>`);
  $('#change-compare').onclick=()=>{visit('products');$('#compare').focus({preventScroll:true})};
}
function toggleChoice(id){
  if(selection.has(id))selection.delete(id);
  else if(selection.size<3)selection.add(id);
  syncChoices();
}
function syncChoices(){
  $$('.choice').forEach(el=>{
    el.checked=selection.has(+el.value);
    el.disabled=!el.checked&&selection.size===3;
  });
  $('#choice-count').textContent=selection.size?selection.size+' of 3 selected':'Select 2 or 3 to compare';
  $('#compare').disabled=selection.size<2;
  $('#clear-selection').hidden=!selection.size;
  $('#selected').innerHTML=[...selection].map(id=>`<button aria-label="Remove ${P[id].name}" data-remove="${id}">${P[id].name} ${icon('close')}</button>`).join('');
}
$('#product-grid').after(Object.assign(document.createElement('div'),{id:'selected'}));
$('#clear-selection').onclick=()=>{selection.clear();syncChoices()};
$('#compare').onclick=compare;

const byCategory=cat=>P.filter(p=>cat==='all'||p.cat===cat);
$('#domains').innerHTML=`<button class="core" data-cat="all"><strong>22</strong>All products</button>`+
  categories.map((cat,i)=>`<button class="domain d${i}" data-cat="${cat}">${icon(cat)}<span>${catNames[cat]}</span><small>${byCategory(cat).length} products</small></button>`).join('');
// Every point uses the same product ID as the searchable index and demos.
const sky=$('#sky'),canvas=$('#orbits'),ctx=canvas.getContext('2d');
const pointName=$('#node-name');
let focusedProduct=null;
const points=P.map(p=>{
  const node=document.createElement('button');
  node.className='node';node.setAttribute('aria-label','Open '+p.name);
  node.dataset.product=p.id;
  const focus=()=>{
    focusedProduct=p;
    pointName.textContent=p.name;pointName.hidden=false;
    pointName.style.left=Math.min(sky.clientWidth-pointName.offsetWidth/2-1,Math.max(pointName.offsetWidth/2+1,node.offsetLeft))+'px';
    pointName.style.top=(node.offsetTop+(node.offsetTop>sky.clientHeight*.5?-34:34))+'px';
    drawMap();
  };
  const blur=()=>{if(focusedProduct===p){pointName.hidden=true;focusedProduct=null;drawMap()}};
  node.onfocus=focus;node.onblur=blur;
  node.onpointerenter=e=>{if(e.pointerType==='mouse')focus()};
  node.onpointerleave=blur;
  $('#nodes').appendChild(node);return node;
});
function drawMap(){
  if(!ctx || !canvas.getClientRects().length)return;
  const w=sky.clientWidth,h=sky.clientHeight,r=Math.min(devicePixelRatio||1,2);
  if(!w||!h)return;
  canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);
  ctx.scale(r,r);ctx.translate(w/2,h/2);
  const TAU=Math.PI*2;
  function dot(x,y,s,c){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,s,0,TAU);ctx.fill();
  }
  function track(x,y,angle,color,dash=[]){
    ctx.setLineDash(dash);ctx.beginPath();ctx.strokeStyle=color;
    ctx.ellipse(0,0,x,y,angle,0,TAU);ctx.stroke();
  }
  for(let i=1;i<=610;i++){
    const x=(Math.sin(i*38.7)*117%1)*w/2,y=(Math.cos(i*56.4)*137%1)*h/2;
    dot(x,y,i%12===1?.96:.53,i%6?'#c2efe550':'#eefca899');
  }
  const s=Math.min(w,h);
  track(.43*s,.24*s,-.51,'#9fe5d02b');
  track(.38*s,.27*s,.75,'#a6e19330');
  track(.455*w,.455*h,0,'#cee9de3b',[1.5,5]);
  track(.31*w,.31*h,0,'#d0f89337');
  track(.321*w,.321*h,0,'#c1ebe717');
  track(.183*s,.183*s,0,'#ddf7d13d',[2,5]);
  for(let i=0;i<120;i++){
    const a=i*TAU/120,dist=i%5===0?.442:.45;
    ctx.setLineDash([]);ctx.strokeStyle=i%5===0?'#e6ff9b89':'#c8f9f333';
    ctx.beginPath();ctx.moveTo(dist*w*Math.cos(a),dist*h*Math.sin(a));ctx.lineTo(.455*w*Math.cos(a),.455*h*Math.sin(a));ctx.stroke();
  }
  const term=$('#search').value.trim();
  categories.forEach((c,i)=>{
    const btn=$('.d'+i),x=btn.offsetLeft-w/2,y=btn.offsetTop-h/2;
    const hot=c===category,active=hot||category==='all',center=Math.atan2(y/h,x/w);
    const members=byCategory(c);
    // Expand crowded arcs on small phones to leave room for fingertips.
    const half=c==='sovereign'?Math.max(.52,Math.min(.87,267/h)):c==='enterprise'?.535:.39;
    const arcCenter=c==='sovereign'?-0.08:c==='space'?1.15:center;
    const spread=2*half/members.length;
    ctx.strokeStyle=hot?'#d8ff81ce':active?'#c2fc676e':'#82b1a332';
    ctx.beginPath();ctx.ellipse(0,0,w*.456,h*.456,0,arcCenter-half,arcCenter+half);ctx.stroke();
    members.forEach((p,k)=>{
      const a=arcCenter+(k-(members.length-1)/2)*spread;
      const px=w*.456*Math.cos(a),py=h*.456*Math.sin(a),lit=active&&searchMatch(p,term);
      const node=points[p.id];
      node.style.left=(px+w/2)+'px';node.style.top=(py+h/2)+'px';
      node.classList.toggle('lit',lit);
      if(focusedProduct===p){
        ctx.setLineDash([3,4]);ctx.strokeStyle='#d9ff83';
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.lineTo(0,0);ctx.stroke();
      }
    });
  });
}
new ResizeObserver(drawMap).observe(sky);
document.fonts.ready.then(drawMap);
const clean=v=>v.toLowerCase().replace(/[^a-z0-9]+/g,'');
function searchMatch(p,q){
  const index=[p.name,p.desc,p.status,...p.caps,catNames[p.cat],p.id===21?'knowledge distillation and supervised fine tuning':'',[4,11,20].includes(p.id)?'RAG retrieval augmented generation':'',p.id===0?'Oracle DBA tuning SQL performance monitoring assessment slow queries':p.id===13?'satellite downlink operations':''].join(' ');
  return q.toLowerCase().split(/\s+/).every(t=>clean(index).includes(clean(t)));
}
// Keep product links in the document. Filters and comparison enhance those links.
const productRows = [...$$('#product-grid .row')];
const emptyResults = document.createElement('p');
emptyResults.className = 'empty';
emptyResults.textContent = 'No results. Try a different search or reset the filters.';
$('#product-grid').append(emptyResults);
productRows.forEach(row=>{
  const p=P[Number(row.dataset.id)];
  if(!p)return;
  const preview=document.createElement('button');
  preview.className='quick-look';
  preview.dataset.product=String(p.id);
  preview.setAttribute('aria-label','Preview '+p.name);
  preview.textContent='Preview';
  preview.setAttribute('aria-haspopup','dialog');
  const label=document.createElement('label');
  label.className='tick';
  label.title='Select for comparison';
  const choice=document.createElement('input');
  choice.type='checkbox';
  choice.className='choice';
  choice.value=String(p.id);
  choice.setAttribute('aria-label','Compare '+p.name);
  choice.onchange=()=>toggleChoice(p.id);
  label.append(choice);
  row.append(preview,label);
  if(demoIDs.includes(p.id)){
    const link=row.querySelector('a span');
    link.insertAdjacentHTML('beforeend','<span class="has-demo" title="Demo available">'+icon('play')+'</span>');
  }
});
function render(){
  const term=$('#search').value.trim(),box=$('#product-grid');
  const list=byCategory(category).filter(p=>searchMatch(p,term));
  const visible=new Set(list.map(p=>p.id));
  productRows.forEach(row=>{row.hidden=!visible.has(Number(row.dataset.id))});
  emptyResults.hidden=!!list.length;
  $$('#domains button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===category));
  $('#result-count').textContent=(category==='all'?'All domains':catNames[category])+' · '+list.length+(list.length===1?' product':' products');
  $('#show-all').hidden=category==='all'&&!term;
  box.scrollTop=0;
  syncChoices();drawMap();
}
function setCategory(c,reset=true){category=c;if(reset)$('#search').value='';render()}
$$('#domains button').forEach(b=>b.onclick=()=>setCategory(b.dataset.cat,b.dataset.cat==='all'));
$('#show-all').onclick=()=>setCategory('all');
$('#search').oninput=render;
$$('.division-btn').forEach(b=>b.onclick=()=>{setCategory(b.dataset.cat);visit('products')});
render();


const form=$('#contact-form');
$('#enquiry-product').innerHTML='<option value="">General enquiry</option>'+P.map(p=>`<option>${p.name}</option>`).join('');
function enquire(interest,id){
  $('#interest').value=interest;
  $('#enquiry-product').value=id===undefined?'':P[id].name;
  visit('contact');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const a=b.dataset;
  if('product'in a)openProduct(+a.product);
  if('remove'in a)toggleChoice(+a.remove);
  if('jump'in a){demo(+a.jump);visit('experience')}
  if('ask'in a)enquire('Product enquiry',+a.ask);
  if(a.interest)enquire(a.interest);
  if(a.visit)visit(a.visit);
});
$('#layers').innerHTML=layers.map((l,i)=>`<button class="layer">${icon(['enterprise','graph','database','security','space'][i])}<span><strong>${l[1]}</strong><small>${l[2]}</small></span></button>`).join('');
function layer(i){
  const l=layers[i];
  $$('.layer').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
  $('#layer-detail').innerHTML=`<p class="eyebrow">Proposed architecture</p><h3>${l[1]}</h3><p>${l[3]}</p>${mini(l[4])}<a class="text-link" href="#trust">Review deployment criteria</a>`;
}
$$('.layer').forEach((b,i)=>b.onclick=()=>layer(i));
layer(0);
$('#research-list').innerHTML=research.map(([title,desc])=>`<article><h3>${title}</h3><p>${desc}</p></article>`).join('');
$('#beyond-list').innerHTML=['Goal-driven agents','Self-driving infrastructure','Quantum computing','Neuromorphic computing','Brain-computer interfaces','Cognitive augmentation','Synthetic biology','DNA data storage','Bioconvergence','Systems of agency'].map(s=>`<span>${s}</span>`).join('');
$('#pricing').innerHTML=prices.map(([name,price,detail,desc,interest])=>`<article class="panel price"><h3>${name}</h3><strong>${price}</strong><p class="fine">${detail}</p><p>${desc}</p><button class="btn outline" aria-label="Discuss ${name}" data-interest="${interest}">Discuss engagement</button></article>`).join('');
form.onsubmit=e=>{
  e.preventDefault();
  const f=new FormData(form),product=f.get('product');
  const subject='G-NeMa enquiry · '+f.get('interest')+(product?' · '+product:'');
  const body=['Hello G-NeMa,','',f.get('message').trim(),'',f.get('interest'),product||'General enquiry',f.get('name'),f.get('company'),f.get('email')].join('\n');
  modal(`<p class="eyebrow">To sales@gnema.in</p><h2 id="detail-title">Review your enquiry</h2>
    <h3 id="subject"></h3><pre id="draft"></pre>
    <div class="actions"><a class="btn" id="send">Open email app</a><button class="btn outline" id="copy">Copy draft</button><button class="text-link" id="edit">Edit</button></div>
    <p class="fine" id="draft-info" role="status">Send the draft from your email app when you are ready.</p>`);
  $('#subject').textContent=subject;
  $('#draft').textContent=body;
  $('#send').href='mailto:sales@gnema.in?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  $('#edit').onclick=()=>dialog.close();
  $('#copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(subject+'\n\n'+body);$('#draft-info').textContent='Draft copied.'}
    catch{const r=document.createRange();r.selectNodeContents($('#draft'));getSelection().removeAllRanges();getSelection().addRange(r);$('#draft-info').textContent='The message is selected. Use Copy on your device.'}
  };
};
$('#concierge-toggle').onclick=()=>{
  guide.showModal();$('#guide-input').focus();$('#concierge-toggle').setAttribute('aria-expanded',true);
};
$('#close-guide').onclick=()=>guide.close();
guide.onclose=()=>$('#concierge-toggle').setAttribute('aria-expanded',false);
function answer(q){
  const t=q.toLowerCase();
  if(/pric|cost|fees|quot|budget/.test(t))return 'Assessments start at ₹49,000, pilots at ₹1,99,000 and managed intelligence at ₹99,000 per month. Enterprise programmes are quoted by scope.<button class="text-link" data-visit="engagement">View pricing</button>';
  if(/demo|experience/.test(t))return 'Explore six simulations using sample data.<button class="text-link" data-visit="experience">Try the demos</button>';
  const exact=P.find(p=>clean(t).includes(clean(p.name))||/^Nema|^AgentTrace|^AegisDB|^VeriFlow|^BankAI/.test(p.name)&&clean(t).includes(clean(p.name.split(' ')[0])));
  if(exact)return exact.desc+mini([exact.id]);
  const k=/database|oracle|sql/.test(t)?'database':/knowledge|\brag\b|graph/.test(t)?'knowledge':/sovereign|private|edge/.test(t)?'private':/agent|workflow/.test(t)?'agents':/cyber|security|resilien/.test(t)?'resilience':/simul|scenario/.test(t)?'simulation':/robot/.test(t)?'robotics':/satellite|orbit|space/.test(t)?'space':'';
  const ids=matches[k]||(/bank/.test(t)?[19,11]:P.filter(p=>searchMatch(p,t)).map(p=>p.id).slice(0,4));
  return ids.length?'Explore these products.'+mini(ids):'Try a product name or a topic such as robotics or private AI.<button class="text-link" data-visit="finder">Find a solution</button>';
}
function chat(q){
  if(!q.trim())return;
  const m=$('#messages'),user=document.createElement('p'),bot=document.createElement('div');
  user.className='user';user.textContent=q;bot.className='bot';bot.innerHTML=answer(q);
  m.append(user,bot);$('#guide-input').value='';m.scrollTop=m.scrollHeight;
}
$('#guide-form').onsubmit=e=>{e.preventDefault();chat($('#guide-input').value)};
$$('[data-query]').forEach(b=>b.onclick=()=>chat(b.dataset.query));
