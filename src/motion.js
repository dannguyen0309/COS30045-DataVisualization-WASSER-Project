// GenAI-assisted. One-shot scene reveals preserve final data geometry; native
// scrolling, keyboard inspection and reduced-motion always have a static path.
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const visited=new Set();
const active=new Set();
let observer,keyboard=false;
const ease='cubic-bezier(.16,1,.3,1)';
export const motionAllowed=()=>!reduce.matches&&!keyboard;
export function playPanel(element,closing=false){
  if(!motionAllowed())return null;
  const mobile=matchMedia('(max-width:700px)').matches;
  const offset=mobile?'translateY(35px)':'translateX(35px)';
  return element.animate(closing?[{opacity:1,transform:'none'},{opacity:0,transform:offset}]:[{opacity:0,transform:offset},{opacity:1,transform:'none'}],{duration:250,easing:ease});
}
function play(element,frames,duration,delay=0,fill='backwards',curve=ease){
  const animation=element.animate(frames,{duration,delay,easing:curve,fill});
  active.add(animation);animation.finished.catch(()=>{}).finally(()=>active.delete(animation));return animation;
}
function reveal(element){
  element.classList.remove('motion-pending');
  const id=element.dataset.motionKey;
  if(visited.has(id))return;
  visited.add(id);
  if(!motionAllowed())return;
  if(element.classList.contains('chart')){
    const svg=element.querySelector('svg');
    if(svg)play(svg,[{clipPath:'inset(0 100% 0 0)',opacity:.5},{clipPath:'inset(0 0 0 0)',opacity:1}],700);
  }else if(element.classList.contains('hero-scene'))playCrash(element);
  else play(element,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],500);
}
export async function playCrash(scene){
  stopCrash(scene);
  scene.classList.add('scene-started');
  if(!motionAllowed())return;
  const run=scene._motionRun;scene.dataset.loading='true';
  await Promise.all([...scene.querySelectorAll('image')].map(image=>new Promise(resolve=>{const probe=new Image();probe.onload=resolve;probe.onerror=resolve;probe.src=image.href.baseVal;})));
  if(run!==scene._motionRun||!scene.isConnected||!motionAllowed())return;
  scene.dataset.loading='false';
  scene.dataset.startedAt=String(performance.now());
  scene.querySelectorAll('animateMotion').forEach(animation=>{
    animation.parentElement.removeAttribute('transform');
    animation.setAttribute('fill','freeze');animation.beginElement();
  });
  const point=scene.querySelector('.road-route').getPointAtLength(scene.querySelector('.road-route').getTotalLength()*.6425);
  scene.querySelector('.collision-effects').setAttribute('transform',`translate(${point.x} ${point.y})`);
  play(scene.querySelector('.impact-burst'),[{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'scale(1.05)',offset:.22},{opacity:.9,transform:'scale(1.1)',offset:.55},{opacity:0,transform:'scale(1.2)'}],500,3250,'backwards','linear');
  play(scene.querySelector('.impact-ring'),[{opacity:0,transform:'scale(.9)'},{opacity:.7,offset:.18},{opacity:0,transform:'scale(1.9)'}],650,3250,'backwards','linear');
  play(scene.querySelector('.impact-sparks'),[{opacity:0,transform:'scale(.9)'},{opacity:1,offset:.18},{opacity:0,transform:'scale(1.35)'}],500,3270,'backwards','linear');
  play(scene.querySelector('.impact-dust'),[{opacity:0,transform:'translateY(0) scale(.9)'},{opacity:.35,offset:.25},{opacity:0,transform:'translateY(15px) scale(1.25)'}],850,3350,'backwards','linear');
  play(scene.querySelector('.moving-car .car-jolt'),[{transform:'none'},{transform:'translate(-6px,3px) rotate(-8deg)',offset:.3},{transform:'translate(-3px,1px) rotate(-3deg)'}],600,3250,'forwards');
  play(scene.querySelector('.stopped-car .car-jolt'),[{transform:'none'},{transform:'translate(5px,-2px) rotate(6deg)',offset:.3},{transform:'translate(2px,-1px) rotate(2deg)'}],600,3250,'forwards');
}
function stopCrash(scene){
  scene._motionRun=(scene._motionRun||0)+1;scene.dataset.loading='false';
  scene.getAnimations({subtree:true}).forEach(a=>a.cancel());
  const path=scene.querySelector('.road-route'),length=path.getTotalLength();
  scene.querySelectorAll('animateMotion').forEach(animation=>{animation.endElement();animation.setAttribute('fill','remove');});
  scene.querySelectorAll('[data-distance]').forEach(car=>{
    const distance=Number(car.dataset.distance)*length,point=path.getPointAtLength(distance),ahead=path.getPointAtLength(distance+1);
    const angle=Math.atan2(ahead.y-point.y,ahead.x-point.x)*180/Math.PI+(car.dataset.reverse?180:0);
    car.setAttribute('transform',`translate(${point.x} ${point.y}) rotate(${angle})`);
  });
  scene.dataset.prepared='true';
}
export function refreshMotion(host=document){
  observer?.disconnect();
  document.querySelectorAll('.hero-scene').forEach(scene=>{if(!scene.dataset.prepared||reduce.matches)stopCrash(scene);});
  document.documentElement.dataset.motion=!reduce.matches?'on':'off';
  const targets=[...host.querySelectorAll('#story-screen .story-copy,#story-screen .story-figure,#story-screen .chart,#story-screen .evidence-ending,#story-screen .hero-scene,#road-story-screen .story-copy,#road-story-screen .story-figure,#road-story-screen .chart,#road-story-screen .road-action')];
  observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){reveal(target);observer.unobserve(target);}}),{rootMargin:'0px 0px -8% 0px',threshold:0.08});
  for(const element of targets){
    const parent=element.closest('section[id]');
    const id=element.id||`${parent?.id||'opening'}-${element.classList[0]}`;
    element.dataset.motionKey=id;
    if(visited.has(id)||reduce.matches){element.classList.remove('motion-pending');if(element.classList.contains('hero-scene'))element.classList.add('scene-started');}
    else{element.classList.add('motion-pending');observer.observe(element);}
  }
}
export function initMotion(){
  document.addEventListener('keydown',()=>{keyboard=true;});
  document.addEventListener('pointerdown',()=>{keyboard=false;});
  document.addEventListener('wheel',()=>{keyboard=false;},{passive:true});
  document.addEventListener('focusin',e=>{const target=e.target.closest?.('.motion-pending');if(target)reveal(target);const parent=e.target.closest?.('.story-figure');if(parent?.classList.contains('motion-pending'))reveal(parent);});
  reduce.addEventListener('change',()=>{active.forEach(a=>a.finish());refreshMotion();});
}
