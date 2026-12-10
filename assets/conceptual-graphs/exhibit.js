(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const initial = () => ({case:'depth', context:'chamber', focus:'depth', expanded:true, offset:0, sameLevel:false, element:'Slab', projection:100});
  let state = initial();
  const meta = {
    depth:{question:'Where does “depth” begin and end?',reference:'Paper pp. 6–7 · Figs. 5 & 6 · SSW 4.2.1(a) and 3.2.2(a)',page:'07',caption:'Fig. 5: reusable Depth pattern. Fig. 6: two different measurement contexts.'},
    covered:{question:'What does “covered” need us to know?',reference:'Paper pp. 11, 13 · Fig. 11 · Covered / uncovered pattern',page:'13',caption:'Fig. 11: projection collision and the comparison of reference heights.'},
    gfa:{question:'How does an upper element define an area below?',reference:'Paper pp. 11–12 · Fig. 10(a) · GFA pattern',page:'12',caption:'Fig. 10(a): upper elements, their projection and its intersection. Fig. 10(b) is outside this exhibit.'}
  };
  const ctx = () => state.context === 'chamber' ? {
    upper:'Chamber top',lower:'Pipe invert',object:'Inspection chamber',pipe:'Discharge pipe',code:'SSW 4.2.1(a)',ifc1:'IfcDistributionChamberElement',ifc2:'IfcPipeSegment',source:'Fig. 6(a, c)'
  } : {upper:'Ground level',lower:'Sewer invert',object:'Manhole',pipe:'Public sewer',code:'SSW 3.2.2(a)',ifc1:'Distribution Chamber Element',ifc2:'Flow Segment',source:'Fig. 6(b, d)'};
  const word = (id,text) => `<button type="button" data-focus="${id}">${text}</button>`;
  const node = (id,title,small='',cls='') => `<button type="button" class="kg-node ${cls}" data-focus="${id}" aria-pressed="false">${small?`<small>${small}</small>`:''}<strong>${title}</strong></button>`;
  const arrow = '<div class="kg-arrow" aria-hidden="true">↓</div>';
  const pair = (a,b) => `<div class="kg-pair">${a}${b}</div>`;
  const button = (attr,id,text,on) => `<button type="button" ${attr}="${id}" aria-pressed="${on}">${text}</button>`;
  const svgStart = label => `<svg viewBox="0 0 300 315" role="group" aria-label="${label}"><defs><pattern id="soil" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 9L9 0" stroke="#e0e7e1" stroke-width=".7"/></pattern><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#e6ece7" stroke-width=".6"/></pattern><marker id="tip" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#24786d"/></marker></defs><rect x="0" y="20" width="300" height="275" fill="url(#grid)" opacity=".6"/>`;
  const svgGroup = (id,label,content) => `<g class="focus-shape" data-geo="${id}" data-focus="${id}" role="button" tabindex="0" aria-label="${label}">${content}</g>`;
  function sourceContent() {
    if(state.case==='depth'){
      const c=ctx();
      return `<div class="kg-source-label">${c.code} · ${c.source}</div><div class="kg-quote">${word('depth','Depth')} is measured between ${word('upper',c.upper.toLowerCase())} and the ${word('lower',c.lower.toLowerCase())}.</div><span class="kg-quote-cite">Paraphrase of the paper’s explanation, p. 6.</span><p class="kg-meaning">The word stays the same. The ${word('upper','upper reference')} and ${word('lower','lower reference')} depend on the rule’s context.</p>`;
    }
    if(state.case==='covered')return `<div class="kg-source-label">GFA code 5.09 · excerpt in paper</div><blockquote class="kg-quote">“${word('covered','Covered')} catwalk within a building constitutes gross floor area.”</blockquote><span class="kg-quote-cite">Quoted in the paper, pp. 8 &amp; 13.</span><p class="kg-meaning">Open “covered”: the pattern makes ${word('projection','projection overlap')} and ${word('height','different reference heights')} explicit.</p>`;
    return `<div class="kg-source-label">Reusable GFA pattern · Fig. 10(a)</div><div class="kg-quote">${word('elements','Upper elements')} define a ${word('projection','projected area')}. Intersect that projection to obtain the ${word('area','resulting area')}.</div><span class="kg-quote-cite">Explanatory paraphrase of p. 11 and Fig. 10(a).</span><p class="kg-meaning">Which elements count as input, and how does an object become an area? Follow the ${word('projection','projection')} step.</p>`;
  }
  function graphContent(){
    if(!state.expanded)return `<div class="kg-collapsed">${node(state.case==='gfa'?'area':state.case,state.case==='depth'?'Get depth':state.case==='covered'?'Is covered?':'Compute GFA','Opaque concept')}<p>The name alone does not explain the references or operations.</p><button type="button" data-expand>Open the reusable pattern →</button></div>`;
    let body='';
    if(state.case==='depth'){
      const c=ctx();
      body=pair(node('upper',c.object,'CONCEPT 1'),node('lower',c.pipe,'CONCEPT 2'))+pair('<div class="kg-arrow" aria-hidden="true">↓</div>','<div class="kg-arrow" aria-hidden="true">↓</div>')+pair(node('upper','Get highest point','','kg-operation'),node('lower','Get lowest point','','kg-operation'))+pair('<div class="kg-arrow" aria-hidden="true">↓</div>','<div class="kg-arrow" aria-hidden="true">↓</div>')+pair(node('upper',c.upper,'UPPER REFERENCE'),node('lower',c.lower,'LOWER REFERENCE'))+'<div class="kg-join" aria-hidden="true"></div>'+arrow+node('depth','Upper − lower','GET DISTANCE','kg-operation')+arrow+node('depth','Depth','','kg-result');
    }else if(state.case==='covered'){
      body=pair(node('projection','Concept 1','TARGET'),node('projection','Concept 2','OTHER ELEMENT'))+arrow+node('projection','Get projection','','kg-operation')+arrow+pair(node('projection','Projections overlap?','isCollided','kg-operation'),node('height','Height 1 ≠ Height 2','REFERENCE HEIGHTS','kg-operation'))+'<div class="kg-join" aria-hidden="true"></div>'+arrow+node('covered','Covered / uncovered','RELATED CONDITIONS','kg-result');
    }else{
      body=node('elements',state.element,'IN UPPER STOREYS')+arrow+node('projection','Get projection','','kg-operation')+arrow+node('projection','Cover element projection')+arrow+node('area','Intersect projection','WITH THE TARGET PROJECTION','kg-operation')+arrow+node('area','Resulting area','FINAL GFA IN THE PAPER’S PATTERN','kg-result');
    }
    return `<div class="kg-graph">${body}</div><div class="kg-graph-caption">Reading view · simplified from the paper’s CG</div>`;
  }
  function depthSVG(){
    const c=ctx(), chamber=state.context==='chamber';
    return svgStart(`${c.object}: ${c.upper} to ${c.lower}`)+`<text x="12" y="16" letter-spacing="1.3" style="font-size:8px">SECTION · ${c.code}</text><rect x="20" y="92" width="260" height="195" fill="url(#soil)"/><path d="M98 92V258H223V92" fill="#e2e8e3" stroke="#9caaa2" stroke-width="1.4"/><path d="M111 100V244H210V100" fill="#fcfdfb" stroke="#c0cdc5"/><path d="M20 92H280" stroke="#9bab9f" stroke-width="1.5"/>${chamber?'<path d="M97 92H224" stroke="#80988a" stroke-width="9"/>':'<path d="M95 92H123V77H198V92H226" fill="#d1ded5" stroke="#8da398" stroke-width="2"/>'}<path d="M56 222H250V242H56Z" fill="#fff" stroke="#9caaa2" stroke-width="1.5"/><path d="M59 232H247" stroke="#d4dfd7" stroke-width="2" stroke-dasharray="5 4"/>`+
      svgGroup('upper',`Highlight ${c.upper}`,`<path class="svg-hit" d="M43 92H225"/><path d="M43 92H225" stroke="#24786d" stroke-width="2" stroke-dasharray="4 3"/><circle cx="105" cy="92" r="5" fill="#24786d"/><text x="114" y="64" style="fill:#24786d">${c.upper}</text><path d="M113 69L105 85" stroke="#24786d" fill="none"/>`)+
      svgGroup('lower',`Highlight ${c.lower}`,`<path class="svg-hit" d="M43 242H250"/><path d="M43 242H250" stroke="#b76c32" stroke-width="2" stroke-dasharray="4 3"/><circle cx="111" cy="242" r="5" fill="#b76c32"/><text x="130" y="275" style="fill:#a35d2c">${c.lower}</text><path d="M125 269L112 248" stroke="#b76c32" fill="none"/>`)+
      svgGroup('depth','Highlight depth measurement',`<path class="svg-hit" d="M45 97V237"/><path class="dim-line" d="M45 97V237" marker-start="url(#tip)" marker-end="url(#tip)"/><rect x="28" y="145" width="33" height="44" rx="5" fill="#f2f8f3"/><text x="45" y="167" transform="rotate(-90 45 167)" text-anchor="middle" style="fill:#24786d;font-size:11px">Depth</text>`)+`<text x="161" y="162" text-anchor="middle" class="big-label">${chamber?'Inspection':'Manhole'}</text>${chamber?'<text x="161" y="178" text-anchor="middle">chamber</text>':''}<text x="161" y="309" text-anchor="middle" style="font-size:9px">${c.pipe} · schematic section</text></svg>`;
  }
  function coveredSVG(){
    const x=64+Number(state.offset)*1.1,y=state.sameLevel?213:88;
    const overlap=x<210;
    return svgStart('Two elements: projection overlap and different reference heights')+'<text x="12" y="16" letter-spacing="1.3" style="font-size:8px">SECTION + PROJECTED FOOTPRINT</text>'+svgGroup('projection','Highlight projection overlap',`<rect x="60" y="263" width="150" height="28" rx="2" fill="#edf1ed" stroke="#b6c6bd"/><rect x="${x}" y="263" width="82" height="28" fill="#24786d20" stroke="#24786d" stroke-dasharray="3 3"/>${overlap?`<rect x="${Math.max(60,x)}" y="263" width="${Math.min(210,x+82)-Math.max(60,x)}" height="28" class="area"/>`:''}<path d="M${x} ${y+12}V263M${x+82} ${y+12}V263" stroke="#24786d" stroke-dasharray="4 4" fill="none"/>`)+
      svgGroup('height','Highlight reference heights',`<path d="M32 213H220M32 ${y}H${x+82}" stroke="#a7b8ad" stroke-dasharray="3 4"/><text x="18" y="${y-12}" style="fill:#24786d">h₂</text><text x="18" y="234" style="fill:#b76c32">h₁</text>${!state.sameLevel?'<path d="M37 94V207" class="dim-line" marker-start="url(#tip)" marker-end="url(#tip)"/>':''}`)+
      svgGroup('covered','Highlight the two elements',`<rect x="60" y="213" width="150" height="13" rx="2" fill="#cad7cf" stroke="#8da497"/><rect x="${x}" y="${y}" width="82" height="12" rx="2" fill="#6ba18c" stroke="#24786d"/><text x="${Math.min(x+41,243)}" y="${y-22}" text-anchor="middle" style="fill:#24786d">Concept 2</text><text x="139" y="246" text-anchor="middle">Concept 1</text>`)+`<text x="139" y="309" text-anchor="middle" style="font-size:9px">Overlap of the two footprints</text></svg>`;
  }
  function gfaSVG(){
    const v=state.projection/100, bottom=104+126*v;
    const upper=state.element==='Roof'?'<path d="M74 100L147 60L247 84L176 125Z" fill="#6f9e8d" stroke="#24786d"/><path d="M147 60L159 97L176 125" stroke="#d8e8dd" fill="none"/>':state.element==='Stair'?'<path d="M74 104L74 95L98 95L98 84L122 84L122 73L146 73L146 62L173 62L246 89L246 101L222 101L222 112L198 112L198 123L174 123L174 137Z" fill="#7fa895" stroke="#24786d"/>':'<path d="M74 93L170 62L247 90L151 122Z" fill="#8ab09d" stroke="#24786d"/><path d="M74 93V103L151 132L247 100V90L151 122Z" fill="#66927f" stroke="#24786d"/>';
    return svgStart('Upper element projected onto a target area and intersected')+'<text x="12" y="16" letter-spacing="1.3" style="font-size:8px">SPATIAL SCHEMATIC · FIG. 10(a)</text><path d="M42 231L164 188L267 227L145 272Z" fill="#e8eee8" stroke="#a6b8ac"/><text x="148" y="300" text-anchor="middle" style="font-size:9px">Target projection</text>'+svgGroup('projection','Highlight projection from the upper element',`<path d="M74 104L74 ${bottom}L151 ${bottom+29}L247 ${bottom-3}L247 101L151 133Z" fill="#24786d0d"/><path d="M74 104V${bottom}M151 133V${bottom+29}M247 101V${bottom-3}" stroke="#24786d" stroke-dasharray="4 4" fill="none"/><path d="M74 ${bottom}L170 ${bottom-32}L247 ${bottom-3}L151 ${bottom+29}Z" class="projection"/>`)+svgGroup('area','Highlight the intersected area',`<path d="M74 230L170 198L247 227L151 259Z" class="area" opacity="${v===1?1:0}"/>${v===1?'<text x="157" y="231" text-anchor="middle" style="font-size:10px;fill:#24786d">Intersection</text>':''}`)+svgGroup('elements',`Highlight upper ${state.element.toLowerCase()}`,upper+`<text x="166" y="47" text-anchor="middle" style="fill:#24786d">${state.element} · upper storey</text>`)+ '</svg>';
  }
  function controls(){
    if(state.case==='depth'){
      $('#context-controls').innerHTML='<span class="kg-control-label">TRY THE TWO PAPER CONTEXTS</span><div class="kg-contexts">'+button('data-context','chamber','<strong>Inspection chamber</strong><small>SSW 4.2.1(a)</small>',state.context==='chamber')+button('data-context','manhole','<strong>Manhole</strong><small>SSW 3.2.2(a)</small>',state.context==='manhole')+'</div>';
      $('#spatial-controls').innerHTML='<span class="kg-control-label">TRACE A REFERENCE</span><div class="kg-toggle">'+button('data-focus','upper','Upper point',state.focus==='upper')+button('data-focus','lower','Lower point',state.focus==='lower')+button('data-focus','depth','Depth',state.focus==='depth')+'</div>';
      $('#reading-note').textContent='Click a highlighted term, graph node or point in the section. The same reference lights up across all three views.';
      const c=ctx();$('#reuse').innerHTML=`<p>The two objects supply an upper and a lower point. Their difference gives depth. This structure stays fixed; the object types and reference meaning change.</p><p>In ${c.source}, the paper labels the objects <code>${c.ifc1}</code> and <code>${c.ifc2}</code>. The reading view uses their everyday names.</p><p>Source: Figs. 5–6. The section is redrawn, without a dimensional or compliance result.</p>`;
    }else if(state.case==='covered'){
      $('#context-controls').innerHTML='<span class="kg-control-label">TRY A DIFFERENT HEIGHT RELATION</span><div class="kg-contexts">'+button('data-level','different','<strong>Different levels</strong><small>Height 1 ≠ Height 2</small>',!state.sameLevel)+button('data-level','same','<strong>Same level</strong><small>Height 1 = Height 2</small>',state.sameLevel)+'</div>';
      $('#spatial-controls').innerHTML=`<label for="offset" class="kg-control-label">MOVE CONCEPT 2 HORIZONTALLY</label><input class="kg-range" id="offset" type="range" min="0" max="140" value="${state.offset}" aria-label="Horizontal position of concept 2"/><div class="kg-range-labels"><span>Overlapping</span><span>Separated</span></div><div id="condition-state" class="kg-state"></div>`;
      $('#reading-note').textContent='This excerpt introduces “covered”. Width, maintenance use and other GFA conditions are outside this concept demonstration. No whole-rule decision is made.';
      $('#reuse').innerHTML='<p>Fig. 11 uses Get Projection → isCollided, plus reference heights derived through Get Lowest Slab → Get Highest Point → Get Relative Location. The height equality is negated.</p><p>The two branches are shown here as projection overlap and unequal reference heights. The paper describes covered and uncovered as inverses using the same pattern.</p><p>Moving the schematic elements explores these relationships; it does not implement a BIM geometry engine or resolve partial coverage rules.</p>';
    }else{
      $('#context-controls').innerHTML='<span class="kg-control-label">CHOOSE AN INPUT FROM FIG. 10(a)</span><div class="kg-toggle">'+['Slab','Roof','Stair'].map(x=>button('data-element',x,x,state.element===x)).join('')+'</div>';
      $('#spatial-controls').innerHTML=`<label for="projection" class="kg-control-label">REVEAL THE PROJECTION</label><input id="projection" class="kg-range" type="range" min="0" max="100" value="${state.projection}" aria-label="Reveal the projection from the upper element"/><div class="kg-range-labels"><span>Upper element</span><span>Target plane</span></div><div id="projection-state" class="kg-state"></div>`;
      $('#reading-note').textContent='Fig. 10(a) also lists beams, ramps, canopy coverings, and skylight / bay-window types. This view follows one input at a time through the shared projection structure.';
      $('#reuse').innerHTML='<p>Building storey → Get All Upper Storey identifies the upper storeys. Eligible elements feed Get Projection, producing Cover Element Projection. Intersect Projection produces the Final GFA node.</p><p>The exhibit focuses on the geometric chain. The second input to Intersect Projection is unlabeled in Fig. 10(a); it is shown as a generic target projection here. No new eligibility rule or numerical GFA is inferred.</p>';
    }
  }
  function insight(){
    const c=ctx();
    let title='', text='';
    if(!state.expanded){title='A label can hide the knowledge needed to use it.';text='Open the pattern to see the objects, references and operations behind this concept.';}
    else if(state.case==='depth'){
      if(state.focus==='upper'){title=`Upper reference: ${c.upper.toLowerCase()}.`;text=`For ${c.code}, the upper reference belongs to the ${c.object.toLowerCase()} context. Reusing the pattern still requires choosing the right reference.`;}
      else if(state.focus==='lower'){title=`Lower reference: ${c.lower.toLowerCase()}.`;text=`The paper uses the invert level of the ${c.pipe.toLowerCase()}. A generic pipe centreline would not express this same definition.`;}
      else {title='Same structure. Different reference objects.';text=`${c.upper} minus ${c.lower.toLowerCase()} defines this depth. Switch the context to see what changes and which part of the pattern stays reusable.`;}
    }else if(state.case==='covered'){
      const overlap=64+Number(state.offset)*1.1<210;
      if(state.focus==='height'){title=state.sameLevel?'Equal heights change the relation.':'The height relation is explicit.';text='Fig. 11 compares reference heights and negates equality. These heights come from the highest points of the selected lowest slabs.';}
      else if(state.focus==='projection'){title=overlap?'The projected footprints overlap.':'The projected footprints are separated.';text='The isCollided operation is made visible as overlap in the footprint view. This condition is considered together with the height relation.';}
      else {title=overlap&&!state.sameLevel?'Both illustrated conditions are present.':'One of the illustrated conditions is absent.';text='The paper exposes projection collision and unequal reference heights behind “covered”. Try moving Concept 2 or changing the height relation to inspect them separately.';}
    }else{
      if(state.focus==='elements'){title=`${state.element} is one of the inputs listed in the paper.`;text='The object changes, but Get Projection → Cover Element Projection → Intersect Projection remains the same chain.';}
      else if(state.focus==='projection'){title='An upper element becomes a projected footprint.';text='Drag the control to reveal the projection. This animation explains the operation; it is not a model measurement or a new rule.';}
      else{title=state.projection<100?'Follow the projection to the target plane.':'The intersection yields an area.';text='The paper’s pattern ends with Final GFA. Here the shaded intersection only illustrates that geometric step; exceptions and a complete GFA calculation are not evaluated.';}
    }
    $('#insight-title').textContent=title;$('#insight-text').textContent=text;
  }
  function highlight(){
    $$('.kg [data-focus]').forEach(el=>{const on=el.dataset.focus===state.focus;el.classList.toggle('is-active',on);if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(on));});
    $$('.kg [data-geo]').forEach(el=>el.classList.toggle('muted-shape',el.dataset.geo!==state.focus && !(state.case==='depth'&&state.focus==='depth') && !(state.case==='covered'&&state.focus==='covered')));
    insight();
  }
  function geometry(){
    $('#geometry').innerHTML=state.case==='depth'?depthSVG():state.case==='covered'?coveredSVG():gfaSVG();
    if(state.case==='covered'){
      const overlap=64+Number(state.offset)*1.1<210;
      $('#condition-state').innerHTML=`<div><span>Projection overlap</span><b class="${overlap?'':'no'}">${overlap?'Present':'Absent'}</b></div><div><span>Unequal reference heights</span><b class="${state.sameLevel?'no':''}">${state.sameLevel?'Absent':'Present'}</b></div>`;
    }
    if(state.case==='gfa')$('#projection-state').textContent=state.projection===100?'Projection meets the target plane. Intersection shown.':'Move to the target plane to reveal the intersection.';
    highlight();
  }
  function render(){
    const m=meta[state.case];
    $$('.kg-tabs [data-case]').forEach(el=>{const on=el.dataset.case===state.case;el.setAttribute('aria-selected',String(on));el.tabIndex=on?0:-1;});
    $('#exhibit-panel').setAttribute('aria-labelledby',`tab-${state.case}`);
    $('#question').textContent=m.question;$('#source').innerHTML=sourceContent();$('#graph').innerHTML=graphContent();
    $('#expand').textContent=state.expanded?'Collapse':'Expand';$('#expand').setAttribute('aria-expanded',String(state.expanded));
    $('#source-reference').textContent=m.reference;controls();geometry();
  }
  $('.kg').addEventListener('click',e=>{
    const el=e.target.closest('button,[data-geo]');if(!el)return;
    if(el.dataset.case){state={...initial(),case:el.dataset.case,focus:el.dataset.case==='gfa'?'area':el.dataset.case};render();}
    else if(el.dataset.context){state.context=el.dataset.context;render();}
    else if(el.dataset.level){state.sameLevel=el.dataset.level==='same';state.focus='height';render();}
    else if(el.dataset.element){state.element=el.dataset.element;state.focus='elements';render();}
    else if(el.hasAttribute('data-expand')||el.id==='expand'){state.expanded=!state.expanded;render();}
    else if(el.dataset.focus){state.focus=el.dataset.focus;highlight();}
    else if(el.id==='reset'){const current=state.case;state={...initial(),case:current,focus:current==='gfa'?'area':current};render();}
    else if(el.id==='open-source'){
      const m=meta[state.case];$('#paper-title').textContent=`Original paper · ${state.case==='depth'?'Figs. 5 & 6':state.case==='covered'?'Fig. 11':'Fig. 10(a)'}`;
      $('#paper-caption').textContent=m.caption;$('#paper-image').src=({depth:'/assets/conceptual-graphs/depth-source.png',covered:'/images/project_1_3.png',gfa:'/images/project_1_5.png'})[state.case];$('#paper-image').alt=m.caption;$('#paper-dialog').showModal();
    }
  });
  $('.kg').addEventListener('input',e=>{
    if(e.target.id==='offset'){state.offset=Number(e.target.value);state.focus='projection';geometry();}
    if(e.target.id==='projection'){state.projection=Number(e.target.value);state.focus=state.projection===100?'area':'projection';geometry();}
  });
  $('.kg').addEventListener('keydown',e=>{
    const tab=e.target.closest('[role=tab]');
    if(tab&&['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
      e.preventDefault();const tabs=$$('.kg-tabs [role=tab]'),i=tabs.indexOf(tab),next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;tabs[next].click();tabs[next].focus();
    }
    const geo=e.target.closest('[data-geo]');if(geo&&['Enter',' '].includes(e.key)){e.preventDefault();state.focus=geo.dataset.focus;highlight();}
  });
  $('#close-source').addEventListener('click',()=>$('#paper-dialog').close());
  $('#paper-dialog').addEventListener('click',e=>{if(e.target===$('#paper-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
  render();
})();
