'use strict';
const sims=[
  [0,'TITAN','Oracle workload diagnostic','Choose a workload and compare its activity with a reference level. Run the diagnostic for a read-only recommendation.',titan],
  [4,'NemaGraph','Dependency explorer','Follow a connection from a payments service to the data and people it depends on. Select a linked entity to keep exploring.',graph],
  [6,'NemaTwin','Capacity planning','Compare higher demand with reserve capacity. Both percentages use the same starting workload of 1,000 requests per minute.',twin],
  [5,'NemaApollo','Fleet health','Change network conditions to see which sites can report their state and which need a manual check.',fleet],
  [13,'ORBITALIS','Satellite downlink','Plan a data transfer within a ground station contact window. This simplified model assumes a constant rate of 4 MB per second.',orbital],
  [15,'FORGE','Warehouse inspection','Check whether a supervised inspection robot can complete its route and return with a 20% battery reserve.',forge]
];
const tabs=$('#demo-tabs');
tabs.innerHTML=sims.map(([id,name])=>`<button role="tab" id="tab-${id}" aria-controls="demo" data-demo="${id}">${name}</button>`).join('');
function demo(id){
  const [,name,title,description,init]=sims.find(s=>s[0]===id);
  $$('[data-demo]').forEach(b=>{const active=+b.dataset.demo===id;b.setAttribute('aria-selected',active);b.tabIndex=active?0:-1});
  $('#demo').setAttribute('aria-labelledby','tab-'+id);
  $('#demo').innerHTML=`<div class="controller"><p class="sim-label">${P[id].name} · Simulation</p>
    <h3>${title}</h3><p>${description}</p>
    <div id="inputs"></div><button class="text-link" data-product="${id}">View ${P[id].name} details</button></div>
    <div class="screen" id="output" aria-live="polite"></div>`;
  init($('#inputs'),$('#output'));
}
$$('[data-demo]').forEach(b=>b.onclick=()=>demo(+b.dataset.demo));
tabs.onkeydown=e=>{
  const i=demoIDs.indexOf(+e.target.dataset.demo);
  const next={ArrowRight:(i+1)%6,ArrowLeft:(i+5)%6,Home:0,End:5}[e.key];
  if(next===undefined)return;
  e.preventDefault();demo(demoIDs[next]);$('#tab-'+demoIDs[next]).focus();
};
function selectMenu(id,label,opts){
  return `<label>${label}<select id="${id}">${opts.map((opt,i)=>`<option value="${i}">${opt}</option>`).join('')}</select></label>`;
}
function range(id,label,min,max,initial,unit,step=1){
  return `<label>${label}<output for="${id}">${initial}${unit}</output><input aria-label="${label}" id="${id}" type="range" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${initial}"></label>`;
}
function live(inputs,update){
  const recalc=()=>{
    const a=[...inputs.querySelectorAll('input')];
    a.forEach(input=>{input.previousElementSibling.textContent=input.value+input.dataset.unit});
    update(...a.map(i=>+i.value));
  };
  inputs.oninput=recalc;recalc();
}
const metrics=rows=>`<div class="metrics">${rows.map(([label,value])=>`<div><small>${label}</small><strong>${value}</strong></div>`).join('')}</div>`;
const bar=(name,value,ratio,second=false)=>`<div class="meter"><small>${name}</small><strong>${value}</strong><div><span style="width:${Math.max(0,Math.min(ratio,1))*100}%;background:var(${second?'--cyan':'--lime'})"></span></div></div>`;
const note=(title,desc,warn=false)=>`<div class="note ${warn?'warn':''}"><h4>${title}</h4><p>${desc}</p></div>`;

function titan(inputs,out){
  const data=[
    ['Execution plan regression','Query time',' s',1.4,[1.1,1,1.2,1,1.3,1.4,1.1,1.2,1.3,1.4,1.7,2.4,2.2,2.1,2.6,3.1,2.9,3.4,3.2,3.8],'Review the execution plan','Compare the previous plan and index statistics before considering any change.'],
    ['CPU pressure','CPU usage','%',70,[43,54,60,52,45,55,62,54,67,72,66,61,74,86,76,78,81,79,88,84],'Review high-CPU statements','Check which statements consumed the most CPU during the spike.'],
    ['Storage latency','Read time',' ms',10,[6,6,5,4,8,9,6,7,8,9,16,17,15,11,9,10,11,13,17,21],'Review storage activity','Compare read latency by workload group and check for overlapping batch jobs.']
  ];
  inputs.innerHTML=selectMenu('workload','Workload',data.map(v=>v[0]))+'<button class="btn" id="run">Run diagnostic</button>';
  function display(report=false){
    const [,metric,unit,limit,series,recommendation,why]=data[+$('#workload').value];
    const maximum=Math.max(...series)*1.08,over=series.filter(v=>v>limit).length;
    out.innerHTML=metrics([[metric,series.at(-1)+unit],['Reference',limit+unit],['Above reference',over+'/20']])+
      `<div class="chart" role="img" aria-label="${metric} over 20 samples, increasing from ${series[0]}${unit} to ${series.at(-1)}${unit}">${series.map(n=>`<span title="${n}${unit}" class="${n>limit?'high':''}" style="height:${100*n/maximum}%"></span>`).join('')}<div style="bottom:${100*limit/maximum}%"></div></div><small>20 samples · Lime bars exceed the reference</small>`+
      (report?note(recommendation,why+' No SQL was executed.'):'');
    $('#run').textContent=report?'Reset report':'Run diagnostic';
    $('#run').onclick=()=>display(!report);
  }
  $('#workload').onchange=()=>display();display();
}
function graph(inputs,out){
  const entities=['Payments app','Core database','DB operations','Private cloud','Payments team','Change board'];
  const links=[
    [['Depends on',1],['Owned by',4],['Runs in',3]],
    [['Supports',0],['Managed by',2],['Hosted in',3]],
    [['Manages',1],['Escalates to',5],['Coordinates with',4]],
    [['Hosts',0],['Stores',1],['Maintained by',2]],
    [['Owns',0],['Collaborates with',2],['Reports changes to',5]],
    [['Reviews changes to',1],['Advises',4],['Advises',2]]
  ];
  inputs.innerHTML=selectMenu('entity','Starting entity',entities);
  function show(n,from=''){
    $('#entity').value=n;
    out.innerHTML=`<div class="graph"><strong>${icon('graph')} ${entities[n]}</strong><div>${links[n].map(([r,j])=>`<button data-link="${j}"><small>${r}</small>${entities[j]}</button>`).join('')}</div></div>`+note('Dependency review',from||'Select a connection to inspect the linked entity.');
    $$('[data-link]').forEach((b,k)=>b.onclick=()=>{const j=+b.dataset.link;show(j,entities[n]+' · '+links[n][k][0].toLowerCase()+' · '+entities[j]);$$('[data-link]')[k].focus({preventScroll:true})});
  }
  $('#entity').onchange=e=>show(+e.target.value);show(0);
}
function twin(inputs,out){
  inputs.innerHTML=range('demand','Demand increase',0,100,25,'%')+range('capacity','Reserve capacity',0,100,30,'%');
  live(inputs,(d,c)=>{
    const diff=(c-d)*10;
    out.innerHTML=bar('Projected demand',1000+d*10,(100+d)/200)+bar('Available capacity',1000+c*10,(100+c)/200,true)+note(diff<0?'Capacity shortfall':diff===0?'No spare capacity':'Within capacity',Math.abs(diff)+' requests per minute '+(diff<0?'above available capacity. Review scaling options.':'of spare capacity remain.'),diff<=0);
  });
}
function fleet(inputs,out){
  inputs.innerHTML=selectMenu('connectivity','Connectivity',['Normal','Intermittent links','One isolated node']);
  function refresh(){
    const values=[['Online','Online','Online','Online'],['Online','Delayed','Delayed','Online'],['Online','Online','Online','Isolated']][+$('#connectivity').value];
    const count=values.filter(x=>x==='Online').length;
    out.innerHTML=metrics([['Reporting',count+'/4'],['Need review',4-count],['Dispatches',0]])+
      ['India edge','Private cloud','Regional site','Remote lab'].map((n,i)=>`<div class="site-row">${n}<span class="${values[i]==='Online'?'ok':'warn'}">${values[i]}</span></div>`).join('')+'<small>Only reporting sites have a current status.</small>';
  }
  $('#connectivity').onchange=refresh;refresh();
}
function orbital(inputs,out){
  inputs.innerHTML=range('window','Contact window',1,15,6,' min')+range('payload','Data volume',120,3600,1800,' MB',60);
  live(inputs,(w,size)=>{
    const available=w*240,remaining=Math.max(size-available,0);
    out.innerHTML=metrics([['Window',w+' min'],['Time needed',+(size/240).toFixed(2)+' min']])+bar('Transferable data',Math.min(size,available)+' of '+size+' MB',available/size)+note(remaining?'Schedule another pass':'Transfer fits',remaining?remaining+' MB will remain after this pass. Extend the window or defer part of the transfer.':((available-size)/4)+' seconds remain for other activity.',!!remaining);
  });
}
function forge(inputs,out){
  inputs.innerHTML=range('charge','Starting charge',20,100,80,'%')+range('aisles','Aisles to inspect',1,12,6,'');
  live(inputs,(charge,n)=>{
    const cost=n*6+10,margin=charge-cost,ok=margin>=20;
    out.innerHTML=bar('Required including reserve',cost+20+'%',(cost+20)/100)+bar('Starting charge',charge+'%',charge/100,true)+note(ok?'Ready for supervisor review':'Hold the inspection',ok?margin+'% charge would remain after return.':(cost+20-charge)+' more percentage points are needed. Shorten the route or recharge.',!ok)+'<small>Each aisle uses 6% charge. The return trip uses 10%.</small>';
  });
}
demo(0);

const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
function estimate(){
  const numbers=[...$$('#estimator input[type=number]')],invalid=numbers.find(i=>!i.validity.valid);
  const percent=+$('#reduction').value;
  $('#percent').textContent=percent+'%';
  if(invalid){
    $('#estimate').textContent='Enter '+invalid.parentElement.firstChild.textContent.toLowerCase()+' between '+invalid.min+' and '+invalid.max+(invalid.id==='dbs'?' as a whole number.':'.');return;
  }
  const [count,hours,rate,cost]=numbers.map(el=>+el.value),gross=count*hours*rate*percent/100;
  $('#estimate').innerHTML=metrics([['Monthly gross',money(gross)],['Annual gross',money(gross*12)],['Annual net',money(gross*12-cost)]]);
}
$$('#estimator input').forEach(input=>input.oninput=estimate);
estimate();
const sectors=[
  [19,'Review banking workflows and approval requirements.'],
  [12,'Trace software agent activity and replay incidents.'],
  [7,'Check resilience across physical infrastructure.'],
  [9,'Evaluate local processing for sensitive data.'],
  [6,'Model disruption to demand and logistics.'],
  [13,'Explore planning constraints for space missions.']
];
$('#recommend').onclick=()=>{
  const [id,context]=sectors[$('#industry').selectedIndex],list=matches[$('#challenge').value];
  $('#recommend-result').innerHTML=`<h4>For your challenge</h4>${mini(list)}<h4>Industry focus</h4><p>${context}</p>${list.includes(id)?'<p class="fine">'+P[id].name+' is included above.</p>':mini([id])}`;
};
$$('#industry,#challenge').forEach(el=>el.onchange=()=>{$('#recommend-result').replaceChildren()});
