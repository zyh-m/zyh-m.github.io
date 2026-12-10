(() => {
'use strict';
const root=document.getElementById('carpark-story');
if (!root) return;

const DATA={"assets":{"n1a":"plans/n1a.png","n1b":"plans/n1b.png","n2a":"plans/n2a.png","n2b":"plans/n2b.png","n3a":"plans/n3a.png","n3b":"plans/n3b.png","n4a":"plans/n4a.png","n4b":"plans/n4b.png","long2":"plans/long2.png","long4":"plans/long4.png","tall2":"plans/tall2.png","tall4":"plans/tall4.png","triangle2":"plans/triangle2.png","triangle4":"plans/triangle4.png","circle2":"plans/circle2.png","circle4":"plans/circle4.png"},"networks":[{"name":"Type 1","short":"Dead ends","description":"Three main aisles, with dead ends and reserved equipment areas.","a":42,"b":53},{"name":"Type 2","short":"Perimeter connections","description":"Connections around the perimeter open up more edges for parking.","a":46,"b":57},{"name":"Type 3","short":"One-way loop","description":"A single one-way route weaves between the columns.","a":40,"b":49},{"name":"Type 4","short":"Long parallel aisles","description":"Long parallel aisles reduce the number of connections between aisles.","a":44,"b":60}],"footprints":[{"id":"long","name":"Long rectangle","a":82,"b":93,"figure":23,"note":"Type 4 accommodates 11 more spaces in this footprint."},{"id":"tall","name":"Tall rectangle","a":85,"b":81,"figure":26,"note":"The result reverses here: Type 2 accommodates 4 more spaces."},{"id":"triangle","name":"Triangle","a":15,"b":22,"figure":24,"note":"Type 4 accommodates 7 more spaces in this footprint."},{"id":"circle","name":"Circle","a":67,"b":70,"figure":25,"note":"Type 4 accommodates 3 more spaces in this footprint."}]};
for (const key of Object.keys(DATA.assets)) DATA.assets[key] = new URL(DATA.assets[key], new URL(root.dataset.assets, location.href)).href;
const views={};let active=null;
const $=s=>root.querySelector(s);
function makeView(key){
 const host=$(`[data-visual="${key}"]`);
 host.innerHTML=`<div class="view-head"><p>Two complete plans, one comparison</p><div class="mode"><button data-mode="side" aria-pressed="true">Side by side</button><button data-mode="wipe" aria-pressed="false">Drag reveal</button></div></div><div class="stage side" role="img"><div class="layer a"><span class="plan-badge">A</span><img alt=""></div><div class="layer b"><span class="plan-badge">B</span><img alt=""></div><div class="divider"></div></div><div class="planlabels"><span class="label-a"><span class="plan-name"></span><button class="zoom-plan" data-zoom="0">Enlarge A</button></span><span class="label-b"><span class="plan-name"></span><button class="zoom-plan" data-zoom="1">Enlarge B</button></span></div><div class="playbar"><button class="play" aria-label="Play ${key} comparison">Play comparison</button><input type="range" min="0" max="100" value="50" aria-label="${key} comparison reveal"></div><p class="animation-note"></p>`;
 const v=views[key]={key,host,stage:host.querySelector('.stage'),range:host.querySelector('input'),button:host.querySelector('.play'),p:50,raf:0,playing:false,mode:'side'};
 setMode(v,'side');
 host.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>openPlan(key,+b.dataset.zoom)));
 host.querySelectorAll('.layer').forEach((layer,i)=>layer.addEventListener('click',()=>{if(v.mode==='side')openPlan(key,i)}));
 v.stage.style.touchAction='pan-y';
 v.stage.querySelectorAll('img').forEach(img=>img.draggable=false);
 const drag=e=>{const r=v.stage.getBoundingClientRect();progress(v,Math.max(0,Math.min(100,100*(e.clientX-r.left)/r.width)))};
 v.stage.addEventListener('pointerdown',e=>{if(v.mode!=='wipe')return;stop(v);v.dragging=true;v.stage.setPointerCapture(e.pointerId);drag(e)});
 v.stage.addEventListener('pointermove',e=>{if(v.dragging)drag(e)});
 v.stage.addEventListener('pointerup',()=>v.dragging=false);
 v.stage.addEventListener('pointercancel',()=>v.dragging=false);
 v.range.addEventListener('input',()=>{stop(v);setMode(v,'wipe');progress(v,+v.range.value)});
 v.button.addEventListener('click',()=>v.playing?stop(v):play(v));
 host.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{stop(v);setMode(v,b.dataset.mode)}));
}
function progress(v,p){v.p=p;v.stage.style.setProperty('--progress',p+'%');v.range.value=p;v.range.setAttribute('aria-valuetext',`${Math.round(p)} percent of layout A visible`)}
function setMode(v,mode){v.mode=mode;v.stage.classList.toggle('side',mode==='side');v.host.classList.toggle('side-mode',mode==='side');v.host.querySelector('.animation-note').textContent=mode==='side'?'A and B show the complete published plans. Enlarge either plan to inspect the details.':'A is on the left; B is on the right. Drag the white divider or play the reveal.';v.host.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))}
function stop(v){cancelAnimationFrame(v.raf);v.playing=false;v.button.textContent='Play comparison';v.button.setAttribute('aria-label',`Play ${v.key} comparison`);if(active===v)active=null}
function play(v){stopGA();if(active)stop(active);active=v;setMode(v,'wipe');v.playing=true;v.button.textContent='Pause';v.button.setAttribute('aria-label',`Pause ${v.key} comparison`);const start=performance.now();progress(v,100);function tick(now){const t=(now-start)/6200;const q=Math.min(1,Math.max(0,(t-.12)/.76));const eased=q*q*(3-2*q);progress(v,100*(1-eased));if(t<1)v.raf=requestAnimationFrame(tick);else stop(v)}v.raf=requestAnimationFrame(tick)}
function configure(key,a,b,labelA,labelB){const v=views[key];stop(v);v.labels=[labelA,labelB];const imgs=v.host.querySelectorAll('img');imgs[0].src=DATA.assets[a];imgs[1].src=DATA.assets[b];imgs[0].alt=`Published plan: ${labelA}`;imgs[1].alt=`Published plan: ${labelB}`;v.stage.setAttribute('aria-label',`${labelA} compared with ${labelB}`);v.host.querySelector('.label-a .plan-name').textContent='A · '+labelA;v.host.querySelector('.label-b .plan-name').textContent='B · '+labelB;progress(v,50)}
let zoomKey='columns';
function openPlan(key,index){zoomKey=key;const v=views[key];stop(v);stopGA();const original=v.host.querySelectorAll('img')[index];$('#zoom-title').textContent=`${index===0?'A':'B'} · ${v.labels[index]}`;$('#zoom-image').src=original.src;$('#zoom-image').alt=original.alt;$('#zoom-a').setAttribute('aria-pressed',String(index===0));$('#zoom-b').setAttribute('aria-pressed',String(index===1));if(!$('#plan-zoom').open)$('#plan-zoom').showModal()}
$('#zoom-a').onclick=()=>openPlan(zoomKey,0);$('#zoom-b').onclick=()=>openPlan(zoomKey,1);$('#zoom-close').onclick=()=>$('#plan-zoom').close();
function scores(key,a,b,labelA,labelB){$(`[data-score="${key}"]`).innerHTML=`<div class="scorepair"><div class="score"><span>${labelA}</span><strong>${a}</strong><small>spaces</small></div><div class="score"><span>${labelB}</span><strong>${b}</strong><small>spaces</small></div></div>`}
for(const key of ['networks','footprints','columns'])makeView(key);
for(const s of [$('#network-a'),$('#network-b')]){DATA.networks.forEach((n,i)=>s.add(new Option(n.name,i)));s.addEventListener('change',network)}
$('#network-a').value=1;$('#network-b').value=3;
function network(){const ia=+$('#network-a').value,ib=+$('#network-b').value,a=DATA.networks[ia],b=DATA.networks[ib];configure('networks',`n${ia+1}a`,`n${ib+1}a`,a.name,b.name);scores('networks',a.a,b.a,a.name,b.name);const d=b.a-a.a;$('#network-takeaway').innerHTML=`<strong>${d===0?'The same capacity':`${d>0?b.name:a.name} fits ${Math.abs(d)} more spaces`}</strong><p>${ia===ib?'Choose another layout to compare different aisle arrangements.':'With the original column positions, Type 2 has the highest published capacity of the four networks.'}</p>`;$('#network-context').textContent=ia===ib?a.description:`${a.name}: ${a.description} ${b.name}: ${b.description}`}
function choices(id,items,selected,callback){items.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n.name;b.setAttribute('aria-pressed',String(i===selected));b.onclick=()=>{root.querySelectorAll(`#${id} button`).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));callback(i)};$('#'+id).append(b)})}
function footprint(i){const x=DATA.footprints[i];configure('footprints',x.id+'2',x.id+'4','Type 2','Type 4');scores('footprints',x.a,x.b,'Type 2','Type 4');$('#footprint-takeaway').innerHTML=`<strong>${x.b>x.a?'Type 4':'Type 2'} fits ${Math.abs(x.b-x.a)} more spaces</strong><p>${x.note}</p>`;$('#footprint-source').textContent=`Table 3 · Fig. ${x.figure} · ${x.name}. Column positions are unadjusted.`}
function column(i){const x=DATA.networks[i],delta=x.b-x.a;configure('columns',`n${i+1}a`,`n${i+1}b`,'Original columns','Adjusted columns');scores('columns',x.a,x.b,'Original columns','Adjusted columns');$('#column-takeaway').innerHTML=`<strong>${delta} additional spaces</strong><p>${x.name}: capacity rises from ${x.a} to ${x.b} after column adjustment${i===3?', the largest gain among the four networks':''}.</p>`;$('#column-source').textContent=`Table 2 · Fig. ${27+i} · ${x.name}. Column adjustment is a design-stage comparison.`}
choices('footprint-choices',DATA.footprints,0,footprint);choices('column-choices',DATA.networks,3,column);network();footprint(0);column(3);
// Figure 11, final published PDF p. 6, image xref 173 (906 x 497 pixels).
// Coordinates trace the displayed rectangles, not measured construction dimensions.
// Scenario 2 is translated left by 482 image pixels to share Scenario 1's frame.
// Only the two source arrangements are shown. Their timing and transition are illustrative.
const FIGURE11 = {
 lower1: Array.from({length:5},(_,i)=>[30+i*62.6,225,62.6,125]),
 upper1: [[39,99,64,126],[103,99,63,126],[166,99,62,126]],
 right1: [[236,135,126,63]],
 lower2: Array.from({length:5},(_,i)=>[29+i*62.8,225,62.8,125]),
 upper2: Array.from({length:5},(_,i)=>[29+i*62.8,99,62.8,126])
};
const FIG11_A=[...FIGURE11.lower1,...FIGURE11.right1,...FIGURE11.upper1];
const FIG11_B=[...FIGURE11.lower2,...FIGURE11.upper2];
const motion={time:0,last:0,raf:0,playing:false,visible:false,started:false,userPaused:false};
const NS='http://www.w3.org/2000/svg';
function motionNode(tag,attrs){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el}
const motionSvg=$('#ga-map');
// The shared U-shaped aisle and two fixed obstructions in Fig. 11.
motionSvg.innerHTML='<title>Two arrangements from Figure 11</title><path d="M8 61H421V383H21V350H362V99H8Z" fill="#dce4e9" stroke="#8195a1" stroke-width="1.5"/><rect x="343" y="99" width="19" height="36" fill="#243e4c"/><rect x="343" y="313" width="19" height="37" fill="#243e4c"/>';
const motionGroups=[motionNode('g',{}),motionNode('g',{})];
const motionBays=[FIG11_A,FIG11_B].map((plan,index)=>plan.map(([x,y,width,height])=>{const el=motionNode('rect',{x,y,width,height,rx:1.5,fill:'#d4ece3',stroke:'#087c68','stroke-width':1.5,opacity:0});motionGroups[index].append(el);return el}));
motionGroups.forEach(g=>motionSvg.append(g));
const movingBay=motionNode('rect',{x:-63,y:-31.5,width:126,height:63,rx:2,fill:'#f4dfbb',stroke:'#b57730','stroke-width':2,opacity:0});motionSvg.append(movingBay);
const clamp=x=>Math.min(1,Math.max(0,x));
function drawMotion(){
 const t=motion.time,first=t<6.1,turn=t>=6.1&&t<7.8,second=t>=7.8;
 // The order of aisle processing follows the two orders pictured in Fig. 11.
 const base=first?.5:7.9,spacing=.37;
 const current=first?0:1;
 motionGroups[0].setAttribute('opacity',turn?1-clamp((t-6.1)/.6):first?1:0);
 motionGroups[1].setAttribute('opacity',second?1:0);
 let visible=0;
 motionBays.forEach((list,index)=>list.forEach((el,i)=>{
  const age=t-(index===0?.5:7.9)-i*spacing;
  const opacity=clamp(age/.16);el.setAttribute('opacity',opacity);
  el.setAttribute('fill',age>=0&&age<.35?'#78c7a8':'#d4ece3');
  el.setAttribute('stroke',age>=0&&age<.35?'#006b51':'#087c68');
  if(index===current&&age>=.16)visible++;
 }));
 movingBay.setAttribute('opacity',turn?Math.sin(clamp((t-6.1)/1.7)*Math.PI):0);
 if(turn){const q=clamp((t-6.1)/1.7),ease=q*q*(3-2*q);movingBay.setAttribute('transform',`translate(${299+13*ease} ${166.5-4.5*ease}) rotate(${90*ease})`)}
 $('#ga-plan-label').textContent=turn?'Trying another placement order…':first?'Scenario 1':'Scenario 2';
 // Only completed source layouts receive a capacity label; no partial count is reported as a result.
 $('#ga-plan-count').textContent=first&&t>4.4?'9 bays':second&&t>11.6?'10 bays · one more':'';
 motionSvg.setAttribute('aria-label',turn?'Illustrative transition between the two arrangements in Figure 11':`${first?'Scenario 1':'Scenario 2'} from Figure 11${first&&t>4.4?', nine bays':second&&t>11.6?', ten bays':''}`);
}
function stopGA(){cancelAnimationFrame(motion.raf);motion.playing=false;motion.last=0;$('#ga-play').textContent='Play';$('#ga-play').setAttribute('aria-label','Play placement animation')}
function runMotion(){if(motion.playing)return;if(active)stop(active);motion.playing=true;motion.started=true;motion.last=0;$('#ga-play').textContent='Pause';$('#ga-play').setAttribute('aria-label','Pause placement animation');function tick(now){if(!motion.playing)return;if(motion.last)motion.time+=(now-motion.last)/1000;motion.last=now;if(motion.time>15.4)motion.time=0;drawMotion();motion.raf=requestAnimationFrame(tick)}motion.raf=requestAnimationFrame(tick)}
$('#ga-play').onclick=()=>{motion.userPaused=motion.playing;if(motion.playing)stopGA();else runMotion()};
$('#ga-reset').onclick=()=>{motion.time=0;motion.last=0;motion.userPaused=false;drawMotion();runMotion()};
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
new IntersectionObserver(entries=>{motion.visible=entries[0].isIntersecting;if(!motion.visible)stopGA();else if(!motion.userPaused&&!reducedMotion&&!document.hidden)runMotion()},{threshold:.25}).observe($('#ga-example'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGA();else if(motion.visible&&!motion.userPaused&&!reducedMotion)runMotion()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){motion.userPaused=true;stopGA()}});
if(reducedMotion)motion.time=12;
drawMotion();

document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stop(active)});
})();
