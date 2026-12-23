'use strict';
const scenes = [
  {section:'Galactic Nexus of Machines',title:['Sovereign','AI systems.'],
    text:'G-NeMa builds enterprise AI, robotics and space systems. Investigate slow Oracle queries, trace decisions or plan a satellite downlink.',
    cta:'Explore products',preview:'Try a demo',demo:0,group:'all'},
  {section:'FORGE Robotics & ATLAS Autonomy',title:['Supervised','robotics.'],
    text:'Explore how machines can plan inspections, coordinate a fleet and pause for human approval.',
    cta:'Explore robotics',preview:'Try FORGE',demo:15,group:'robotics'},
  {section:'ORBITALIS & Sentinel Orbit',title:['Decisions','in orbit.'],
    text:'Explore how mission teams can monitor satellites and plan data transfers within a limited contact window.',
    cta:'Explore space',preview:'Try ORBITALIS',demo:13,group:'space'},
  {section:'G-NeMa research labs',title:['Machine','reasoning.'],
    text:'Investigate how AI systems model cause and effect, test possible futures and explain their decisions.',
    cta:'Explore research',preview:'Try NemaTwin',demo:6,group:'all',target:'#research'}
];
const opening=$('.hero'), heroCopy=$('.hero-copy'), chapterControls=[...$$('[data-scene-key]')];
let chapter=0;
function changeScene(i){
  if(i===chapter)return;
  scanCore(false);chapter=i;
  if(opening.getBoundingClientRect().top<-85)opening.scrollIntoView({block:'start'});
  const entry=scenes[i];
  opening.dataset.scene=chapterControls[i].dataset.sceneKey;
  $$('.scene').forEach((el,n)=>{el.classList.toggle('current',i===n);el.inert=i!==n});
  chapterControls.forEach((el,n)=>el.setAttribute('aria-pressed',i===n));
  $('#scene-topic').textContent=entry.section;
  $('h1 span').textContent=entry.title[0];
  $('h1 em').textContent=entry.title[1];
  $('.subtitle').textContent=entry.text;
  $('#explore span').textContent=entry.cta;
  $('#explore').href=entry.target||'#products';
  $('#preview-demo span:last-child').textContent=entry.preview;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    heroCopy.getAnimations().forEach(a=>a.cancel());
    heroCopy.animate([{opacity:.12,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:510,easing:'cubic-bezier(.18,.7,.22,1)'});
  }
}
chapterControls.forEach((b,i)=>{
  b.onclick=()=>changeScene(i);
  b.onkeydown=e=>{
    const next={ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,Home:0,End:3}[e.key];
    if(next===undefined)return;
    e.preventDefault();chapterControls[next].focus();changeScene(next);
  };
});
$('#explore').onclick=()=>{if(!scenes[chapter].target)setCategory(scenes[chapter].group)};
$('#preview-demo').onclick=()=>demo(scenes[chapter].demo);
let start;
opening.addEventListener('touchstart',e=>{
  const finger=e.touches[0];
  start=e.touches.length===1?[finger.clientX,finger.clientY]:null;
},{passive:true});
opening.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];
  if(Math.abs(dx)>65&&Math.abs(dy)<Math.abs(dx)/2)changeScene((chapter+(dx<0?1:3))%4);
  start=null;
},{passive:true});


const coreScene=$('.machine'), chamber=$('.chamber'), scan=$('#scan');
function scanCore(open){
  coreScene.classList.toggle('scanned',open);
  chamber.classList.remove('lens');
  $('#scan-results').inert=!open;
  scan.setAttribute('aria-expanded',open);
  $('#scan span').textContent=open?'Close scan':'Scan core';
}
scan.onclick=()=>scanCore(!coreScene.classList.contains('scanned'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&coreScene.classList.contains('scanned')&&!document.querySelector('dialog[open]')){
    scanCore(false);scan.focus({preventScroll:true});
  }
});
chamber.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||chapter!==0||coreScene.classList.contains('scanned')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const b=chamber.getBoundingClientRect();
  chamber.style.setProperty('--lx',(e.clientX-b.left)+'px');
  chamber.style.setProperty('--ly',(e.clientY-b.top)+'px');
  chamber.classList.add('lens');
});
chamber.addEventListener('pointerleave',()=>chamber.classList.remove('lens'));

