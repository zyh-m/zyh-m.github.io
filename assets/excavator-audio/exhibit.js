(()=>{
const $ = (s) => document.querySelector(s);
const names = {'健康':'Healthy','液压故障':'Hydraulic fault','发动机故障':'Engine fault','空调故障':'Air-conditioning fault','机械故障':'Mechanical fault'};
const faultNames=['Hydraulic','Engine','Air conditioning','Mechanical'];
const state={clips:[],query:null,reference:null,players:[],step:0};
$('.exhibit-tabs').setAttribute('role','tablist');
document.querySelectorAll('[data-panel]').forEach((b,i)=>{b.id=`tab-${b.dataset.panel}`;b.setAttribute('role','tab');b.setAttribute('aria-controls',b.dataset.panel);b.tabIndex=i===0?0:-1;const panel=$(`#${b.dataset.panel}`);panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',b.id);b.addEventListener('keydown',e=>{const tabs=[...document.querySelectorAll('[data-panel]')];let next=null;if(e.key==='ArrowRight')next=tabs[(i+1)%tabs.length];if(e.key==='ArrowLeft')next=tabs[(i+tabs.length-1)%tabs.length];if(e.key==='Home')next=tabs[0];if(e.key==='End')next=tabs.at(-1);if(next){e.preventDefault();next.click();next.focus();}});});
const steps=[
  ['Represent the sound','The paper frames audio into 4-second segments with 1-second overlap. A Mel spectrogram maps changing energy across frequency; model input images are resized to 224 × 224 RGB pixels. The images above are display reconstructions of the selected excerpts.', '<span>4-second audio</span><span>Mel spectrogram</span><span>224 × 224 RGB input</span>'],
  ['One feature extractor, used twice','Both branches share their parameters. Each input is processed by the same VGG16 feature extractor, followed by a 4,096-unit fully connected layer. Sharing weights puts both recordings into a comparable learned representation.', '<span>Query · shared VGG16</span><span>Reference · shared VGG16</span>'],
  ['Learn similarity between the pair','The model takes the element-wise absolute difference of the two feature vectors (L1), followed by a dense sigmoid output trained with binary cross-entropy. A pairwise similarity output is not a calibrated probability of an individual fault. This exhibit illustrates the comparison process using real recordings and recorded labels.', '<span>Absolute feature difference</span><span>Dense + sigmoid</span><span>Pair similarity</span>']
];
function setStep(i){state.step=i;document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.step===i)));$('#step-detail').innerHTML=`<h3>${steps[i][0]}</h3><p>${steps[i][1]}</p><div class="step-visual">${steps[i][2]}</div>`;}
function stopAudio(){state.players.forEach(p=>p.audio.pause());}
document.querySelectorAll('[data-panel]').forEach(b=>b.addEventListener('click',()=>{stopAudio();document.querySelectorAll('[data-panel]').forEach(x=>{x.setAttribute('aria-selected',String(x===b));x.tabIndex=x===b?0:-1;});document.querySelectorAll('.exhibit-panel').forEach(x=>x.hidden=x.id!==b.dataset.panel);}));
document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>setStep(+b.dataset.step)));
function metrics(split){const values=split==='test'?[88.08,89.86,85.85]:[74.71,71.72,81.61];$('#metrics').innerHTML=values.map((v,i)=>`<div><strong>${v.toFixed(2)}%</strong><span>${['Accuracy','Precision','Recall'][i]}</span></div>`).join('');document.querySelectorAll('[data-split]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.split===split)));}
document.querySelectorAll('[data-split]').forEach(b=>b.addEventListener('click',()=>metrics(b.dataset.split)));
$('#distribution').innerHTML=[['Healthy',187],['Hydraulic',83],['Engine',23],['Aircon',9],['Mechanical',16]].map(([label,n])=>`<div class="distribution-row"><span>${label}</span><div class="distribution-bar"><i style="width:${n/187*100}%"></i></div><strong>${n}</strong></div>`).join('');
function renderPlayer(target,clip,role){
  const host=$(target);const path=clip.peaks.map(([lo,hi],i)=>`M${i} ${(1-hi)*36}V${(1-lo)*36}`).join('');
  host.innerHTML=`<div class="transport"><button class="play" aria-label="Play ${role}">▶ Play</button><time>0.00 / 4.00 s</time></div><div class="plot-label"><span>Waveform</span><span>Amplitude · −1 to +1</span></div><div class="plot wave-plot"><svg viewBox="0 0 600 72" preserveAspectRatio="none" role="img" aria-label="Waveform of ${role}"><path d="${path}" stroke="#377d75" stroke-width="1" fill="none"/><path d="M0 36H600" stroke="#86ada7" stroke-width=".4"/></svg><i class="cursor"></i></div><div class="plot-label"><span>Mel spectrogram</span><span>Frequency · kHz</span></div><div class="plot mel-plot"><div class="frequency"><span style="top:0">11</span><span style="top:29.6%">4</span><span style="top:49.8%">2</span><span style="top:69.8%">1</span><span style="top:100%">0</span></div><img src="${clip.mel}" alt="Reconstructed Mel spectrogram of ${role}"/><i class="cursor"></i></div><div class="axis"><span>0 s</span><span>1</span><span>2</span><span>3</span><span>4 s</span></div><input class="scrubber" type="range" min="0" max="4" step="0.01" value="0" aria-label="Seek ${role} in seconds"/><audio preload="metadata" src="${clip.url}"></audio><p class="clip-note">${role==='query'?'Source ID hidden until reveal':clip.id} · source 0.00–4.00 s</p>`;
  const audio=host.querySelector('audio'),play=host.querySelector('.play'),seek=host.querySelector('.scrubber');
  let frame=0;
  function sync(){const t=Math.min(4,audio.currentTime||0);host.querySelector('time').textContent=`${t.toFixed(2)} / 4.00 s`;seek.value=t;host.querySelectorAll('.cursor').forEach(x=>x.style.left=`${Math.min(99.7,t/4*100)}%`);}
  function animate(){sync();if(!audio.paused)frame=requestAnimationFrame(animate);}
  play.addEventListener('click',async()=>{if(!audio.paused){audio.pause();return;}stopAudio();if(audio.currentTime>=3.99)audio.currentTime=0;try{await audio.play();}catch{host.querySelector('time').textContent='Playback unavailable';}});
  audio.addEventListener('play',()=>{play.textContent='Ⅱ Pause';play.setAttribute('aria-label',`Pause ${role}`);cancelAnimationFrame(frame);animate();});
  audio.addEventListener('pause',()=>{play.textContent='▶ Play';play.setAttribute('aria-label',`Play ${role}`);cancelAnimationFrame(frame);sync();});
  audio.addEventListener('timeupdate',sync);audio.addEventListener('ended',sync);
  audio.addEventListener('error',()=>{host.querySelector('time').textContent='Audio could not be loaded';play.disabled=true;});
  seek.addEventListener('input',()=>{audio.currentTime=+seek.value;sync();});
  state.players.push({audio,role});
}
function updateMethod(){if(!state.query)return;$('#method-query').src=state.query.mel;$('#method-reference').src=state.reference.mel;$('#method-query-label').textContent='Featured recording · label hidden';$('#method-reference-label').textContent=names[state.reference.label];}
function loadPlayer(role,clip){state.players.filter(p=>p.role===role).forEach(p=>p.audio.pause());state.players=state.players.filter(p=>p.role!==role);state[role]=clip;renderPlayer(`#${role}-player`,clip,role);}
$('#reference-select').addEventListener('change',()=>{stopAudio();loadPlayer('reference',state.clips.find(c=>c.id===$('#reference-select').value));updateMethod();});
$('#reveal').addEventListener('click',()=>{if(!$('#reveal-result').hidden){$('#reveal-result').hidden=true;$('.query-panel .small-tag').textContent='Label hidden';$('#reveal').textContent='Reveal recorded label';return;}const c=state.query;const result=$('#reveal-result');result.hidden=false;result.innerHTML=`<strong>Recorded condition: ${names[c.label]}</strong><div class="label-chips">${c.flags.map((f,i)=>`<span class="${f?'active':''}">${faultNames[i]}: ${f?'fault recorded':'no fault label'}</span>`).join('')}</div><p>Source note: “${c.reason}”.</p><p>${c.id} · ${c.brand} · original duration ${c.sourceDuration.toFixed(2)} s · label workbook row ${c.labelRow}. This is a source label, not a model prediction.</p>`;$('.query-panel .small-tag').textContent='Label revealed';$('#reveal').textContent='Hide recorded label';});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio();});
metrics('test');setStep(0);
fetch('/assets/excavator-audio/clips.json').then(r=>{if(!r.ok)throw Error('metadata');return r.json();}).then(data=>{
  state.clips=data.clips;
  const queryIds=['audio_46'];const refIds=['audio_50','audio_105','audio_187'];
  $('#reference-select').innerHTML=refIds.map(id=>`<option value="${id}">${names[state.clips.find(c=>c.id===id).label]}</option>`).join('');
  loadPlayer('query',state.clips.find(c=>c.id===queryIds[0]));loadPlayer('reference',state.clips.find(c=>c.id===refIds[0]));
  $('#load-status').hidden=true;$('#reference-select').disabled=false;$('#reveal').disabled=false;updateMethod();
}).catch(()=>{$('#load-status').textContent='Recordings could not be loaded. Please refresh the page; the method and paper evidence remain available.';});

})();
