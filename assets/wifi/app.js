import {points,router,distance,comparison} from './model.js';
const $=id=>document.getElementById(id);
const ns='http://www.w3.org/2000/svg';
let selected='F9',d=2,w=1;
const fmt=(v)=>Math.abs(v)<.005?'0.00':`${v>0?'+':'−'}${Math.abs(v).toFixed(2)}`;
function svg(tag,attrs,parent,text) {const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;if(parent)parent.append(e);return e;}
const xy=p=>[80+40*p.x,20+40*p.y];
for(let i=0;i<8;i++)svg('text',{x:80+40*i,y:27},$('grid-labels'),String.fromCharCode(65+i));
for(let i=1;i<=12;i++)svg('text',{x:59,y:24+40*i},$('grid-labels'),i);
for(const p of points){
  const button=document.createElement('button');button.textContent=p.id;button.type='button';button.dataset.point=p.id;button.addEventListener('click',()=>selectPoint(p.id));$('point-buttons').append(button);
  const [x,y]=xy(p),g=svg('g',{class:'point-mark',role:'button',tabindex:'0','aria-label':`${p.id}, ${p.room}, ${distance(p).toFixed(2)} metres, ${p.walls} partition${p.walls===1?'':'s'}`,'data-point':p.id},$('point-markers'));
  svg('circle',{cx:x,cy:y,r:12},g);svg('text',{x,y:p.y===9?y-19:y+28},g,p.id);
  g.addEventListener('click',()=>selectPoint(p.id));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectPoint(p.id);}});
}
function selectPoint(id){
  selected=id;const p=points.find(x=>x.id===id),q=points.find(x=>x.id===p.pair);
  for(const el of document.querySelectorAll('[data-point]')){const active=el.dataset.point===id,partner=el.dataset.point===p.pair;el.setAttribute('aria-pressed',String(active));el.classList.toggle('active',active);el.classList.toggle('partner',partner);}
  $('paths').replaceChildren();const [rx,ry]=xy(router);
  for(const item of [q,p]){const [x,y]=xy(item);svg('line',{x1:rx,y1:ry,x2:x,y2:y,stroke:item.id===id?'#456d50':'#9c7342','stroke-width':2,'stroke-dasharray':item.id===id?'none':'5 4'},$('paths'));}
  $('point-reading').innerHTML=`<h3 class="point-title">${p.id}<small>${p.room}</small></h3><div class="metrics"><div class="metric"><strong>${distance(p).toFixed(2)} <small>m</small></strong><span>Distance from D9</span></div><div class="metric"><strong>${p.walls} <small>${p.walls===1?'partition':'partitions'}</small></strong><span>On the direct line</span></div></div><p class="pair-note">Compare <strong>${p.id}</strong> with <strong>${q.id}</strong>: both are <strong>${distance(p).toFixed(2)} m</strong> from the router, but ${p.id} crosses ${p.walls} partition${p.walls===1?'':'s'} and ${q.id} crosses ${q.walls}.</p><div class="baseline-readout"><strong>A distance-only model gives them the same result.</strong><br>Geometry reveals a difference that distance alone cannot describe.</div>`;
  $('use-point').textContent=`Use ${id} distance & walls`;
  const explore=document.createElement('button');explore.className='explore-location';explore.textContent=`Explore distance & wall effects ↓`;
  explore.addEventListener('click',()=>{useSelected();document.querySelector('.model-section').scrollIntoView({behavior:'instant',block:'start'});$('distance').focus({preventScroll:true});});
  $('point-reading').append(explore);
}
$('source-overlay').addEventListener('change',e=>{$('original-plan').setAttribute('opacity',e.target.checked?'1':'0');$('traced-plan').setAttribute('opacity',e.target.checked?'0':'1');});
$('reset-plan').addEventListener('click',()=>{selectPoint('F9');$('source-overlay').checked=false;$('original-plan').setAttribute('opacity','0');$('traced-plan').setAttribute('opacity','1');});
for(let i=0;i<=3;i++){const b=document.createElement('button');b.type='button';b.textContent=i;b.setAttribute('aria-label',`${i} walls`);b.dataset.walls=i;b.addEventListener('click',()=>{w=i;renderModel();});$('wall-buttons').append(b);}
$('distance').addEventListener('input',e=>{d=Number(e.target.value);renderModel();});
function useSelected(){const p=points.find(x=>x.id===selected);d=distance(p);w=p.walls;$('distance').value=d;renderModel();}
$('use-point').addEventListener('click',useSelected);
$('reset-model').addEventListener('click',()=>{d=2;w=1;$('distance').value=d;renderModel();});
function renderModel(){
  const v=comparison(d,w);$('distance-value').textContent=`${d.toFixed(2)} m`;
  for(const b of $('wall-buttons').children)b.setAttribute('aria-pressed',String(Number(b.dataset.walls)===w));
  $('baseline-value').innerHTML=`${fmt(v.baseline)} <small>dB</small>`;$('design-value').innerHTML=`${fmt(v.nonlinear)} <small>dB</small>`;
  $('model-explanation').textContent=`At ${d.toFixed(2)} m, the nonlinear distance term changes by ${fmt(v.distance)} dB. The ${w}-wall term adds ${v.walls.toFixed(2)} dB. Together: ${fmt(v.nonlinear)} dB relative to the reference, with all other inputs fixed.`;
  const chart=$('model-chart');chart.replaceChildren();const X=x=>48+(x-1)/7*490,Y=y=>176-(y+12)/42*142;
  svg('title',{},chart,`Conditional loss change at ${d.toFixed(2)} metres and ${w} walls: baseline ${fmt(v.baseline)} dB; nonlinear terms ${fmt(v.nonlinear)} dB.`);
  svg('text',{x:48,y:15,fill:'#69756e','font-size':11},chart,'Change from 2 m / 0 walls (dB)');
  for(const tick of [-10,0,10,20,30]){svg('line',{x1:48,x2:538,y1:Y(tick),y2:Y(tick),stroke:tick===0?'#becac1':'#e8ece8','stroke-width':1},chart);svg('text',{x:39,y:Y(tick)+4,'text-anchor':'end',fill:'#69756e','font-size':11},chart,tick);}
  for(const x of [1,2,4,6,8])svg('text',{x:X(x),y:198,'text-anchor':'middle',fill:'#69756e','font-size':11},chart,x);
  svg('text',{x:538,y:216,'text-anchor':'end',fill:'#69756e','font-size':11},chart,'Distance (m)');
  for(const [key,color,dash]of [['baseline','#929aa0','5 4'],['nonlinear','#456d50','none']]){
    let path='';for(let i=0;i<=140;i++){const x=1+i*.05;path+=`${i?'L':'M'}${X(x).toFixed(2)},${Y(comparison(x,w)[key]).toFixed(2)} `;}
    svg('path',{d:path,fill:'none',stroke:color,'stroke-width':2.3,'stroke-dasharray':dash},chart);
  }
  svg('line',{x1:X(d),x2:X(d),y1:34,y2:176,stroke:'#b8c4b9','stroke-dasharray':'2 4'},chart);
  svg('circle',{cx:X(d),cy:Y(v.baseline),r:4,fill:'#929aa0',stroke:'white','stroke-width':1.5},chart);
  svg('circle',{cx:X(d),cy:Y(v.nonlinear),r:5,fill:'#456d50',stroke:'white','stroke-width':1.5},chart);
}
selectPoint(selected);renderModel();
