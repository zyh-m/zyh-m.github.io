(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const NS='http://www.w3.org/2000/svg', STORAGE='yuhan-conceptual-graph-studio-v1';
  const canvas=$('#cg-canvas'), nodeLayer=$('#cg-nodes'), edgeLayer=$('#cg-edges'), scopeLayer=$('#cg-scopes');
  const notation=window.CGNotation, isScope=n=>['exception','negation'].includes(n.kind);
  let linkKind='arrow', linkLogic='';
  let graph={name:'Untitled graph',nodes:[],edges:[]}, selected=null, pending=null, drag=null, history=[];
  let serial=0,lastTap=null;
  const uid=p=>p+'-'+Date.now().toString(36)+'-'+(++serial);
  const clone=x=>JSON.parse(JSON.stringify(x));
  const svg=(name,attrs={},parent)=>{const n=document.createElementNS(NS,name);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));if(parent)parent.append(n);return n;};
  const say=text=>$('#cg-status').textContent=text;
  const size=n=>n.kind==='label'?{w:110,h:36}:isScope(n)?{w:n.w||360,h:n.h||200}:n.kind==='function'?{w:214,h:86}:n.kind==='relation'?{w:158,h:66}:{w:188,h:58};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function bounded(n){const {w,h}=size(n);n.x=clamp(n.x,w/2+14,900-w/2-14);n.y=clamp(n.y,h/2+12,670-h/2-12);return n;}
  function saveLocal(){try{localStorage.setItem(STORAGE,JSON.stringify(graph));}catch{}}
  function checkpoint(){history.push(clone(graph));if(history.length>50)history.shift();$('#cg-undo').disabled=false;}
  function drawText(parent,text,maxWidth,y=0){
    const limit=Math.max(9,Math.floor(maxWidth/8)),words=text.split(/\s+/);let lines=[],line='';
    words.forEach(word=>{while(word.length>limit){if(line){lines.push(line);line='';}lines.push(word.slice(0,limit));word=word.slice(limit);}if((line+' '+word).trim().length>limit){lines.push(line);line=word;}else line=(line+' '+word).trim();});if(line)lines.push(line);
    if(lines.length>3)lines=[...lines.slice(0,2),lines[2].slice(0,limit-1)+'…'];
    const t=svg('text',{'text-anchor':'middle',y:y-(lines.length-1)*9+5},parent);lines.forEach((str,i)=>{const span=svg('tspan',{x:0,dy:i?18:0},t);span.textContent=str;});
  }
  function endpoint(n,other){
    const {w,h}=size(n),dx=other.x-n.x,dy=other.y-n.y;
    if(!dx&&!dy)return{x:n.x,y:n.y};
    let scale;
    if(n.kind==='relation')scale=1/Math.sqrt(dx*dx/(w*w/4)+dy*dy/(h*h/4));
    else if(n.kind==='function')scale=1/(Math.abs(dx)/(w/2)+Math.abs(dy)/(h/2));
    else scale=Math.min(dx===0?Infinity:(w/2)/Math.abs(dx),dy===0?Infinity:(h/2)/Math.abs(dy));
    const len=Math.hypot(dx,dy);return{x:n.x+dx*scale+dx/len*3,y:n.y+dy*scale+dy/len*3};
  }
  function fitScopes(){
    graph.nodes.filter(isScope).forEach(scope=>{
      const members=graph.nodes.filter(n=>!isScope(n)&&(scope.members||[]).includes(n.id));if(!members.length)return;
      const left=Math.min(...members.map(n=>n.x-size(n).w/2))-22,right=Math.max(...members.map(n=>n.x+size(n).w/2))+22;
      const top=Math.min(...members.map(n=>n.y-size(n).h/2))-(scope.kind==='negation'?12:28),bottom=Math.max(...members.map(n=>n.y+size(n).h/2))+(scope.kind==='negation'?10:18);
      scope.x=(left+right)/2;scope.y=(top+bottom)/2;scope.w=right-left;scope.h=bottom-top;
    });
  }
  function render(){
    fitScopes();nodeLayer.replaceChildren();edgeLayer.replaceChildren();scopeLayer.replaceChildren();
    graph.edges.forEach(e=>{
      const from=graph.nodes.find(n=>n.id===e.from),to=graph.nodes.find(n=>n.id===e.to);if(!from||!to)return;
      const a=endpoint(from,to),b=endpoint(to,from),d=`M${a.x} ${a.y}L${b.x} ${b.y}`;
      const g=svg('g',{class:'cg-edge'+(selected?.id===e.id?' cg-selected':''),'data-edge':e.id,'data-link-kind':e.kind||'arrow',tabindex:0,role:'button','aria-label':`Connection from ${from.label} to ${to.label}${e.label?': '+e.label:''}`},edgeLayer);
      svg('path',{d,class:'cg-edge-hit'},g);
      const edgeStyle=e.kind==='coreference'?'stroke-dasharray:7 5;marker-end:none':e.kind==='dependency'?'stroke-dasharray:1 5;stroke-linecap:round;marker-end:none':'';
      svg('path',{d,class:'cg-edge-line',style:edgeStyle},g);
      const caption=[e.logic,e.label].filter(Boolean).join(' · ');
      if(caption){const t=svg('text',{x:(a.x+b.x)/2,y:(a.y+b.y)/2-9,'text-anchor':'middle'},g);t.textContent=caption;if(e.logic)t.setAttribute('text-decoration','underline');}
    });
    graph.nodes.forEach(n=>{
      const {w,h}=size(n),g=svg('g',{class:'cg-node'+(isScope(n)?' cg-scope':'')+(selected?.id===n.id?' cg-selected':''),'data-node':n.id,'data-kind':n.kind,'data-role':n.role||'','data-constraint':!!n.constraint,transform:`translate(${n.x} ${n.y})`,role:'button',tabindex:0,'aria-label':`${n.kind}: ${n.label}. Select to edit; arrow keys move; C starts a connection.`},isScope(n)?scopeLayer:nodeLayer);
      if(isScope(n)){
        svg('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:n.kind==='exception'?20:0,class:'cg-scope-outline',style:n.kind==='exception'?'stroke-dasharray:7 5':''},g);
        const title=svg('text',{x:-w/2+12,y:-h/2-5,class:'cg-scope-label'},g);title.textContent=n.label;
        const handle=svg('rect',{x:w/2-8,y:h/2-8,width:16,height:16,class:'cg-resize','data-resize':n.id},g);
      }
      const style=[n.bold||n.role==='core'?'stroke-width:3.5':'',n.constraint?'fill:#c6d0ca':''].filter(Boolean).join(';');
      if(n.kind==='label')svg('rect',{x:-w/2,y:-h/2,width:w,height:h,class:'cg-label-hit',fill:'transparent',stroke:'none'},g);
      if(n.kind==='concept')svg('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:1,class:'cg-node-shape',style},g);
      if(n.kind==='rule'){svg('rect',{x:-w/2,y:-h/2,width:w,height:h,class:'cg-node-shape',style},g);svg('rect',{x:-w/2+13,y:-h/2+11,width:w-26,height:h-22,class:'cg-node-shape',style},g);}
      if(n.kind==='relation')svg('ellipse',{cx:0,cy:0,rx:w/2,ry:h/2,class:'cg-node-shape',style},g);
      if(n.kind==='function')svg('path',{d:`M0 ${-h/2}L${w/2} 0L0 ${h/2}L${-w/2} 0Z`,class:'cg-node-shape',style},g);
      if(!isScope(n))drawText(g,n.label,n.kind==='function'?w*.63:w-18);
      if(n.kind==='label')return;
      const port=svg('g',{class:'cg-port','data-port':n.id,transform:`translate(${w/2+10} 0)`,role:'button',tabindex:selected?.id===n.id?0:-1,'aria-label':`Connect from ${n.label}`},g);
      svg('circle',{r:12},port);const t=svg('text',{'text-anchor':'middle',y:6},port);t.textContent='+';
    });
    $('#cg-empty').hidden=graph.nodes.length>0;
    $('#cg-count').textContent=`${graph.nodes.filter(n=>!isScope(n)&&n.kind!=='label').length} nodes · ${graph.nodes.filter(n=>n.kind==='label').length} labels · ${graph.nodes.filter(isScope).length} frames`;
    $('#cg-canvas-name').textContent=graph.name;
    $('#cg-undo').disabled=history.length===0;
    canvas.classList.toggle('cg-connecting',!!pending);
    if(!pending)$('#cg-ghost').setAttribute('d','');
  }
  function inspector(){
    const panel=$('#cg-inspector'),wasAdvanced=!!panel.querySelector('details[open]');panel.replaceChildren();
    const title=document.createElement('span');title.className='cg-palette-label';title.textContent='EDIT SELECTED ELEMENT';panel.append(title);
    if(!selected){const p=document.createElement('p');p.className='cg-inspector-empty';p.textContent='Double-click any node or frame title to rename it. Or select it and edit the text here.';panel.append(p);return;}
    const item=(selected.type==='node'?graph.nodes:graph.edges).find(x=>x.id===selected.id);if(!item){selected=null;inspector();return;}
    function field(label,id){const el=document.createElement('label');el.htmlFor=id;el.textContent=label;panel.append(el);}
    function choices(label,id,options,value,change){field(label,id);const el=document.createElement('select');el.id=id;options.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;el.append(o);});el.value=value;panel.append(el);el.addEventListener('change',()=>{checkpoint();change(el.value);render();inspector();saveLocal();});return el;}
    function check(label,value,change){const row=document.createElement('label');row.className='cg-bold';const el=document.createElement('input');el.type='checkbox';el.checked=value;row.append(el,document.createTextNode(label));panel.append(row);el.addEventListener('change',()=>{checkpoint();change(el.checked);render();saveLocal();});}
    function action(label,fn,cls=''){const el=document.createElement('button');el.type='button';el.className=cls;el.textContent=label;el.addEventListener('click',fn);panel.append(el);return el;}
    field(selected.type==='node'?'Text — enter your own name':'Connection text (optional)','cg-label');
    const input=document.createElement('input');input.id='cg-label';input.placeholder='Type a concept, rule or label…';input.maxLength=120;input.value=item.label||'';panel.append(input);let editing=false;
    input.addEventListener('input',()=>{if(!editing){checkpoint();editing=true;}item.label=input.value;render();saveLocal();});input.addEventListener('blur',()=>{editing=false;});
    if(selected.type==='node'){
      if(isScope(item)){
        const help=document.createElement('small');help.textContent='Choose the nodes inside this scope. Drag its border to move them together; drag its corner to resize an empty scope.';panel.append(help);
        const list=document.createElement('div');list.className='cg-members';panel.append(list);
        graph.nodes.filter(n=>!isScope(n)).forEach(n=>{const row=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=(item.members||[]).includes(n.id);box.setAttribute('data-member',n.id);row.append(box,document.createTextNode(n.label));list.append(row);box.addEventListener('change',()=>{checkpoint();item.members=box.checked?[...(item.members||[]),n.id]:(item.members||[]).filter(id=>id!==n.id);render();saveLocal();});});
      }else if(item.kind==='label'){
        const hint=document.createElement('small');hint.textContent='Plain text only — no enclosing shape. Type OR or NOT, or edit the text directly.';panel.append(hint);
        action('OR',()=>{checkpoint();item.label='OR';render();inspector();saveLocal();});
        action('NOT',()=>{checkpoint();item.label='NOT';render();inspector();saveLocal();});
      }else{
        choices('Notation','cg-kind',[['concept','Concept'],['relation','Relation'],['function','Function'],['rule','Dependency box']],item.kind,value=>{item.kind=value;item.role='';item.bold=false;bounded(item);});
        if(item.kind==='concept'){
          choices('Concept role','cg-role',[['','Ordinary concept'],['core','Core concept'],['coreferent','Coreferent node']],item.role|| (item.bold?'core':''),value=>{item.role=value;item.bold=value==='core';});
          check('Bold border (core concept)',!!item.bold||item.role==='core',v=>{item.bold=v;if(!v&&item.role==='core')item.role='';});
          action('Make coreferent copy',()=>addTool('coreferent'), 'cg-connect');
        }
        check('Shaded node (constraint)',!!item.constraint,v=>{item.constraint=v;});
      }
      action('Edit on canvas ✎',()=>beginInline(item.id),'cg-connect');
      if(item.kind!=='label')action('Connect →',()=>startConnection(item.id,item.kind==='rule'?'dependency':'arrow'),'cg-connect');
    }else{
      choices('Connection type','cg-edge-kind',[['arrow','Directed connection'],['coreference','Coreference · dashed'],['dependency','Dependency · dotted']],item.kind||'arrow',value=>{item.kind=value;});
      choices('Logical label','cg-edge-logic',[['','None'],['OR','OR'],['NOT','NOT']],item.logic||'',value=>{item.logic=value;});
      const help=document.createElement('small');help.textContent='Dashed links express coreference; dotted links express dependency. OR / NOT are logical labels, not extra concept nodes.';panel.append(help);
    }
    action(selected.type==='node'?(isScope(item)?'Delete scope':'Delete node'):'Delete connection',deleteSelected);
    if(selected.type==='node'&&item.kind!=='label'){const advanced=document.createElement('details');advanced.className='cg-advanced';advanced.open=wasAdvanced;const summary=document.createElement('summary');summary.textContent=isScope(item)?'Frame contents & options':'Style & connections';advanced.append(summary);[...panel.children].slice(3).forEach(el=>advanced.append(el));panel.append(advanced);}
  }
  function beginInline(id){
    const old=$('#cg-inline');if(old)old.querySelector('input').blur();
    const item=graph.nodes.find(n=>n.id===id);if(!item)return;
    selected={type:'node',id};render();inspector();
    const wrap=$('#cg-dropzone'),bounds=wrap.getBoundingClientRect(),point=canvas.createSVGPoint();
    point.x=item.x;point.y=isScope(item)?item.y-size(item).h/2-8:item.y;
    const screen=point.matrixTransform(canvas.getScreenCTM());
    const editor=document.createElement('div');editor.id='cg-inline';editor.className='cg-inline-editor';
    editor.style.left=Math.max(110,Math.min(bounds.width-110,screen.x-bounds.left+wrap.scrollLeft))+'px';
    editor.style.top=Math.max(35,screen.y-bounds.top+wrap.scrollTop)+'px';
    const input=document.createElement('input');input.type='text';input.maxLength=120;input.value=item.label;input.setAttribute('aria-label','Edit element text');input.placeholder=item.kind==='label'?'OR / NOT':'Enter a name…';
    const hint=document.createElement('small');hint.textContent='Enter to save · Esc to cancel';editor.append(input,hint);wrap.append(editor);
    let done=false;const finish=(commit,refresh=true)=>{if(done)return;done=true;if(commit&&input.value!==item.label){checkpoint();item.label=input.value;saveLocal();}editor.remove();render();if(refresh)inspector();else if(selected?.id===id&&$('#cg-label'))$('#cg-label').value=item.label;};
    input.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();finish(true);}if(e.key==='Escape'){e.preventDefault();finish(false);}});
    input.addEventListener('blur',()=>finish(true,false));input.focus({preventScroll:true});input.select();
  }
  canvas.addEventListener('dblclick',e=>{const element=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-node]');if(element&&!e.target.closest('[data-port]')){e.preventDefault();beginInline(element.dataset.node);}});
  function startConnection(id,kind='arrow',logic=''){pending=id;linkKind=kind;linkLogic=logic;selected={type:'node',id};render();inspector();say(`Choose the destination for this ${logic||kind} connection. Esc cancels.`);}
  function connectTo(id){
    const source=graph.nodes.find(n=>n.id===pending),dest=graph.nodes.find(n=>n.id===id);
    if(source?.kind==='label'||dest?.kind==='label'){say('A specific label is text, not a connected concept node.');return;}
    if(linkKind==='arrow'&&(source?.kind==='rule'||dest?.kind==='rule'))linkKind='dependency';
    if(linkKind==='arrow'&&source?.kind==='concept'&&dest?.kind==='concept'&&(source.role==='coreferent'||dest.role==='coreferent'))linkKind='coreference';
    if(id===pending){say('Choose a different node as the destination.');return;}
    if(linkKind==='coreference' && graph.nodes.filter(n=>[pending,id].includes(n.id)).some(n=>n.kind!=='concept')){say('Coreference links connect concept nodes. Choose a concept destination.');return;}
    if(graph.edges.some(e=>e.from===pending&&e.to===id&&(e.kind||'arrow')===linkKind)){pending=null;render();say('These nodes are already connected in this direction.');return;}
    checkpoint();graph.edges.push({id:uid('edge'),from:pending,to:id,label:'',kind:linkKind,logic:linkLogic});pending=null;selected={type:'node',id};render();inspector();saveLocal();say('Connected. Select a line to edit or delete the connection.');
  }
  function addTool(id,position,target=null){
    const tool=notation.tools.find(t=>t.id===id);if(!tool)return;
    if(id==='labels'&&(target?.type==='edge'||(!position&&selected?.type==='edge'))){const edge=graph.edges.find(e=>e.id===(target||selected).id);checkpoint();edge.logic='OR';selected={type:'edge',id:edge.id};render();inspector();saveLocal();say('Text label added to the connection. Select OR or NOT in the editor.');return;}
    if(tool.edge||tool.logic){
      if(target?.type==='edge'||(!target&&selected?.type==='edge')){const edge=graph.edges.find(e=>e.id===(target||selected).id);checkpoint();if(tool.edge)edge.kind=tool.edge;if(tool.logic)edge.logic=tool.logic;selected={type:'edge',id:edge.id};render();inspector();saveLocal();say('Connection notation updated.');return;}
      const source=target?.type==='node'?target:selected?.type==='node'?selected:null;
      if(source){startConnection(source.id,tool.edge||'arrow',tool.logic||'');return;}
      say(`Select a source node to draw a ${tool.name.toLowerCase()}, or drop this tool onto an existing connection.`);return;
    }
    if(graph.nodes.length>=200){say('This prototype supports up to 200 elements.');return;}
    const original=selected?.type==='node'?graph.nodes.find(n=>n.id===selected.id):null;
    checkpoint();const i=graph.nodes.filter(n=>!isScope(n)).length;
    const n=bounded({id:uid('node'),kind:tool.kind,label:tool.name,x:position?.x??(180+(i%3)*260),y:position?.y??(100+(Math.floor(i/3)%5)*115),role:tool.role||'',bold:!!tool.bold,constraint:!!tool.constraint});
    if(tool.id==='coreferent'&&original?.kind==='concept'){
      n.label=original.label;n.x=position?.x??clamp(original.x+240,120,780);n.y=position?.y??clamp(original.y+110,60,610);bounded(n);
      graph.edges.push({id:uid('edge'),from:original.id,to:n.id,kind:'coreference',label:''});
    }
    if(isScope(n)){n.members=[];n.w=360;n.h=200;n.label=n.kind==='negation'?'NOT':'Exception';bounded(n);}
    if(n.kind==='label')n.label='OR';
    if(n.kind==='rule'){n.label='Rule reference';if(original&&original.kind!=='label'){n.x=position?.x??clamp(original.x+230,120,780);n.y=position?.y??clamp(original.y+110,60,610);bounded(n);graph.edges.push({id:uid('edge'),from:original.id,to:n.id,kind:'dependency',label:''});}}
    graph.nodes.push(n);selected={type:'node',id:n.id};pending=null;render();inspector();saveLocal();
    say(isScope(n)?'Frame added. Edit its title, then choose any member nodes.':`${tool.name} added. Type its name; Enter or click outside to finish.`);
    beginInline(n.id);
  }
  function deleteSelected(){if(!selected)return;checkpoint();if(selected.type==='node'){graph.nodes=graph.nodes.filter(n=>n.id!==selected.id);graph.nodes.filter(isScope).forEach(n=>{n.members=(n.members||[]).filter(id=>id!==selected.id);});graph.edges=graph.edges.filter(e=>e.from!==selected.id&&e.to!==selected.id);}else graph.edges=graph.edges.filter(e=>e.id!==selected.id);selected=null;pending=null;render();inspector();saveLocal();say('Deleted. Undo restores the previous graph.');}
  function template(which){
    if(which==='notation')return notation.example();
    const info=which==='chamber'?{name:'Depth · SSW 4.2.1(a) · Fig. 6(c)',type1:'Inspection Chamber',type2:'Discharge Pipe',c1:'IfcDistributionChamberElement',c2:'IfcPipeSegment'}:which==='manhole'?{name:'Depth · SSW 3.2.2(a) · Fig. 6(d)',type1:'Manhole',type2:'Public Sewer',c1:'Distribution Chamber Element',c2:'Flow Segment'}:{name:'Depth · reusable pattern · Fig. 5',type1:'Type A',type2:'Type B',c1:'Concept 1',c2:'Concept 2'};
    const nodes=[];const n=(id,kind,label,x,y,bold=false)=>nodes.push({id,kind,label,x,y,bold});
    n('type1','concept',info.type1,210,60);n('type2','concept',info.type2,690,60);
    n('rel1','relation','Object type',210,150);n('rel2','relation','Object type',690,150);
    n('concept1','concept',info.c1,210,240,true);n('concept2','concept',info.c2,690,240);
    n('highfn','function','Get Highest Point',210,340);n('lowfn','function','Get Lowest Point',690,340);
    n('high','concept','Highest Point',210,450);n('low','concept','Lowest Point',690,450);
    n('distance','function','Get Distance = Highest Point − Lowest Point',450,505);n('depth','concept','Depth',450,620);
    const links=[['concept1','rel1'],['rel1','type1'],['concept2','rel2'],['rel2','type2'],['concept1','highfn'],['concept2','lowfn'],['highfn','high'],['lowfn','low'],['high','distance'],['low','distance'],['distance','depth']];
    return {name:info.name,nodes,edges:links.map(([from,to],i)=>({id:'template-edge-'+i,from,to,label:''})),source:{paper:'Zhou, Solihin & Yeoh (2023)',doi:'10.1061/JCCEE5.CPENG-4884',figure:which==='chamber'?'6(c)':which==='manhole'?'6(d)':'5'}};
  }
  function loadTemplate(){checkpoint();graph=validate(template($('#cg-template').value));selected=null;pending=null;render();inspector();saveLocal();say('Paper pattern loaded. All nodes and connections are editable; Undo restores your previous canvas.');}
  function coords(e){const pt=canvas.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(canvas.getScreenCTM().inverse());}
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    const resize=e.target.closest('[data-resize]');if(resize){e.preventDefault();const n=graph.nodes.find(n=>n.id===resize.dataset.resize);if(n.members?.length){say('This scope fits its member nodes automatically. Move the members to change its extent.');return;}checkpoint();drag={id:n.id,resize:true,start:coords(e),w:n.w,h:n.h,x:n.x,y:n.y,changed:true};canvas.setPointerCapture(e.pointerId);return;}
    const port=e.target.closest('[data-port]');if(port){e.preventDefault();startConnection(port.dataset.port);return;}
    const ng=e.target.closest('[data-node]');
    if(ng){e.preventDefault();const id=ng.dataset.node;if(pending){connectTo(id);return;}const now=performance.now(),doubleTap=lastTap?.id===id&&now-lastTap.time<400;lastTap={id,time:now};selected={type:'node',id};const node=graph.nodes.find(n=>n.id===id),p=coords(e);drag={id,start:p,x:node.x,y:node.y,changed:false,doubleTap,members:(node.members||[]).map(mid=>graph.nodes.find(n=>n.id===mid)).filter(Boolean).map(n=>({id:n.id,x:n.x,y:n.y}))};canvas.setPointerCapture(e.pointerId);render();inspector();return;}
    const eg=e.target.closest('[data-edge]');if(eg){selected={type:'edge',id:eg.dataset.edge};render();inspector();return;}
    selected=null;pending=null;render();inspector();
  });
  canvas.addEventListener('pointermove',e=>{
    const p=coords(e);
    if(drag){const dx=p.x-drag.start.x,dy=p.y-drag.start.y;if(drag.resize){const n=graph.nodes.find(n=>n.id===drag.id);n.w=clamp(drag.w+dx,180,800);n.h=clamp(drag.h+dy,90,580);n.x=drag.x+(n.w-drag.w)/2;n.y=drag.y+(n.h-drag.h)/2;bounded(n);render();return;}if(!drag.changed&&Math.hypot(dx,dy)>3){checkpoint();drag.changed=true;lastTap=null;}if(drag.changed){const n=graph.nodes.find(n=>n.id===drag.id);if(drag.members?.length){const limits=drag.members.map(m=>{const child=graph.nodes.find(n=>n.id===m.id),z=size(child);return{left:14+z.w/2-m.x,right:886-z.w/2-m.x,top:12+z.h/2-m.y,bottom:658-z.h/2-m.y};});const mx=clamp(dx,Math.max(...limits.map(l=>l.left)),Math.min(...limits.map(l=>l.right))),my=clamp(dy,Math.max(...limits.map(l=>l.top)),Math.min(...limits.map(l=>l.bottom)));drag.members.forEach(m=>{const child=graph.nodes.find(n=>n.id===m.id);child.x=m.x+mx;child.y=m.y+my;});}else{n.x=drag.x+dx;n.y=drag.y+dy;bounded(n);}render();}}
    else if(pending){const n=graph.nodes.find(n=>n.id===pending),a=endpoint(n,p);$('#cg-ghost').setAttribute('d',`M${a.x} ${a.y}L${p.x} ${p.y}`);}
  });
  const endDrag=()=>{const rename=drag?.doubleTap&&!drag.changed?drag.id:null;if(drag?.changed)saveLocal();drag=null;if(rename){lastTap=null;beginInline(rename);}};canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
  let section='';
  $('#cg-notations').innerHTML=notation.tools.map(t=>{let heading='';if(section!==t.section){section=t.section;heading=`<span class="cg-palette-label">${section}</span>`;}return heading+`<button type="button" class="cg-palette-item" draggable="true" data-tool="${t.id}" data-tool-section="${t.section.startsWith('EXTENSIONS')?'extension':'basic'}" ${['concept','relation','function'].includes(t.id)?`data-kind="${t.kind}"`:''} title="${t.hint}">${notation.icon(t.id)}<span><strong>${t.name}</strong><small>${t.hint}</small></span><b>${t.edge||t.logic?'↗':'+'}</b></button>`;}).join('');
  $$('.cg-palette-item').forEach(el=>{el.addEventListener('click',()=>addTool(el.dataset.tool));el.addEventListener('dragstart',e=>{e.dataTransfer.setData('application/x-cg-tool',el.dataset.tool);e.dataTransfer.setData('text/plain',el.dataset.tool);e.dataTransfer.effectAllowed='copy';});});
  $('#cg-pattern').addEventListener('dragstart',e=>{e.dataTransfer.setData('application/x-cg-pattern','depth');e.dataTransfer.setData('text/plain','depth-pattern');e.dataTransfer.effectAllowed='copy';});
  function loadDepth(){if($('#cg-template').value==='notation')$('#cg-template').value='generic';loadTemplate();}
  $('#cg-pattern').addEventListener('click',loadDepth);$('#cg-start').addEventListener('click',loadDepth);$('#cg-load').addEventListener('click',loadTemplate);
  $('#cg-show-notation').addEventListener('click',()=>{$('#cg-template').value='notation';loadTemplate();});
  function library(which){for(const name of ['notations','patterns']){$('#cg-'+name).hidden=name!==which;$('#cg-tab-'+name).setAttribute('aria-selected',String(name===which));$('#cg-tab-'+name).tabIndex=name===which?0:-1;}}
  for(const which of ['notations','patterns'])$('#cg-tab-'+which).addEventListener('click',()=>library(which));
  $('.cg-library-tabs').addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const which=e.key==='Home'?'notations':e.key==='End'?'patterns':e.target.id==='cg-tab-notations'?'patterns':'notations';library(which);$('#cg-tab-'+which).focus();}});
  $('#cg-dropzone').addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';$('#cg-dropzone').classList.add('cg-dropzone-active');});
  $('#cg-dropzone').addEventListener('dragleave',e=>{if(!$('#cg-dropzone').contains(e.relatedTarget))$('#cg-dropzone').classList.remove('cg-dropzone-active');});
  $('#cg-dropzone').addEventListener('drop',e=>{e.preventDefault();$('#cg-dropzone').classList.remove('cg-dropzone-active');if(e.dataTransfer.getData('application/x-cg-pattern')==='depth'){loadDepth();return;}const id=e.dataTransfer.getData('application/x-cg-tool')||e.dataTransfer.getData('text/plain');const edge=e.target.closest('[data-edge]'),node=e.target.closest('[data-node]');addTool(id,coords(e),edge?{type:'edge',id:edge.dataset.edge}:node?{type:'node',id:node.dataset.node}:null);});
  $('#cg-undo').addEventListener('click',()=>{if(!history.length)return;graph=history.pop();selected=null;pending=null;render();inspector();saveLocal();say('Previous state restored.');});
  $('#cg-clear').addEventListener('click',()=>{checkpoint();graph={name:'Untitled graph',nodes:[],edges:[]};selected=null;pending=null;render();inspector();saveLocal();say('Blank canvas ready. Undo restores the previous graph.');});
  function download(content,type,name){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
  $('#cg-save').addEventListener('click',()=>{download(JSON.stringify({format:'conceptual-graph-studio',version:2,graph},null,2),'application/json','conceptual-graph.json');say('Saved an editable JSON file. Use Open to continue editing it.');});
  $('#cg-export').addEventListener('click',()=>{
    const out=canvas.cloneNode(true);out.setAttribute('xmlns',NS);out.setAttribute('width','900');out.setAttribute('height','670');out.querySelectorAll('.cg-port,.cg-edge-hit,.cg-resize,.cg-label-hit,#cg-ghost').forEach(el=>el.remove());out.querySelectorAll('[tabindex]').forEach(el=>el.removeAttribute('tabindex'));out.querySelectorAll('.cg-selected').forEach(el=>el.classList.remove('cg-selected'));
    const style=svg('style',{},out);style.textContent='.cg-scope-outline{fill:none;stroke:#8f998e;stroke-width:1.5}.cg-scope-label{font:15px Arial;fill:#455943;paint-order:stroke;stroke:#fafcf9;stroke-width:5}.cg-node-shape{fill:#fff;stroke:#91aa8b;stroke-width:1.5}.cg-node[data-kind="relation"] .cg-node-shape{fill:#fff;stroke:#91aabb}.cg-node[data-kind="function"] .cg-node-shape{fill:#fff;stroke:#baaa84}.cg-node[data-kind=label] text{font-weight:600}.cg-node text{fill:#314a38;font-family:Arial,sans-serif;font-size:15px}.cg-edge-line{stroke:#84978e;stroke-width:1.6;fill:none;marker-end:url(#cg-arrow)}.cg-edge text{fill:#688269;font-family:Arial,sans-serif;font-size:13px;paint-order:stroke;stroke:#fafcf9;stroke-width:6;stroke-linejoin:round}';
    const title=svg('title',{},out);title.textContent=graph.name;const desc=svg('desc',{},out);desc.textContent='Drawn in the conceptual graph studio. Paper templates are based on Zhou, Solihin & Yeoh (2023), DOI: 10.1061/JCCEE5.CPENG-4884. User edits are not validated.';
    download(new XMLSerializer().serializeToString(out),'image/svg+xml','conceptual-graph.svg');say('Exported an SVG image. Use Save for a file you can reopen in this editor.');
  });
  function validate(raw){
    const g=raw?.format==='conceptual-graph-studio'?raw.graph:raw;if(!g||!Array.isArray(g.nodes)||!Array.isArray(g.edges)||g.nodes.length>200||g.edges.length>500)throw new Error('Invalid graph structure or size.');
    const kinds=['concept','relation','function','exception','negation','rule','label'],ids=new Set();
    const nodes=g.nodes.map(n=>{if(typeof n.id!=='string'||!n.id||ids.has(n.id)||!kinds.includes(n.kind)||typeof n.label!=='string'||!Number.isFinite(n.x)||!Number.isFinite(n.y))throw new Error('Invalid node.');ids.add(n.id);const clean={id:n.id,kind:n.kind,label:n.label.slice(0,120),x:n.x,y:n.y,bold:!!n.bold,constraint:!!n.constraint,role:['core','coreferent'].includes(n.role)?n.role:''};if(isScope(n)){clean.w=clamp(Number(n.w)||360,180,850);clean.h=clamp(Number(n.h)||200,90,620);clean.members=Array.isArray(n.members)?[...new Set(n.members.filter(id=>typeof id==='string'))]:[];}return bounded(clean);});
    nodes.filter(isScope).forEach(scope=>{scope.members=scope.members.filter(id=>nodes.some(n=>n.id===id&&!isScope(n)));});
    const edgeIds=new Set();const edges=g.edges.map(e=>{if(typeof e.id!=='string'||edgeIds.has(e.id)||!ids.has(e.from)||!ids.has(e.to)||e.from===e.to)throw new Error('Invalid connection.');edgeIds.add(e.id);return{id:e.id,from:e.from,to:e.to,label:typeof e.label==='string'?e.label.slice(0,120):'',kind:['coreference','dependency'].includes(e.kind)?e.kind:'arrow',logic:['OR','NOT'].includes(e.logic)?e.logic:''};});
    return{name:typeof g.name==='string'?g.name.slice(0,160):'Imported graph',nodes,edges,source:g.source&&typeof g.source==='object'?{paper:String(g.source.paper||'').slice(0,200),figure:String(g.source.figure||'').slice(0,30)}:undefined};
  }
  $('#cg-import').addEventListener('click',()=>$('#cg-file').click());
  $('#cg-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>2000000)throw new Error('File too large.');const next=validate(JSON.parse(await f.text()));checkpoint();graph=next;selected=null;pending=null;render();inspector();saveLocal();say('Graph opened. You can edit every node and connection.');}catch{say('Could not open this graph. Choose a valid JSON file saved by this editor.');}e.target.value='';});
  $('#cg-expand').addEventListener('click',()=>{const on=$('#builder-view').classList.toggle('cg-expanded');document.body.classList.toggle('cg-fullscreen',on);$('#cg-expand').setAttribute('aria-pressed',String(on));$('#cg-expand').innerHTML=on?'⤡ <span>Close expanded view</span>':'⤢ <span>Expand</span>';document.body.style.overflow=on?'hidden':'';});
  $('#builder-view').addEventListener('keydown',e=>{
    if(e.key==='Escape'){if(pending){pending=null;render();say('Connection cancelled.');}else if($('#builder-view').classList.contains('cg-expanded'))$('#cg-expand').click();return;}
    if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
    const port=e.target.closest('[data-port]');if(port&&['Enter',' '].includes(e.key)){e.preventDefault();startConnection(port.dataset.port);return;}
    const node=e.target.closest('[data-node]'),edge=e.target.closest('[data-edge]');
    if(node){const id=node.dataset.node;if(['Enter',' '].includes(e.key)){e.preventDefault();if(pending)connectTo(id);else{selected={type:'node',id};render();inspector();$('#cg-label').focus();}return;}if(e.key.toLowerCase()==='c'){e.preventDefault();startConnection(id);return;}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();checkpoint();const n=graph.nodes.find(n=>n.id===id),step=e.shiftKey?20:5;const dx=e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0,dy=e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0;if(isScope(n)&&n.members?.length){graph.nodes.filter(child=>n.members.includes(child.id)).forEach(child=>{child.x+=dx;child.y+=dy;bounded(child);});}else{n.x+=dx;n.y+=dy;bounded(n);}selected={type:'node',id};render();saveLocal();canvas.querySelector(`[data-node="${CSS.escape(id)}"]`).focus();return;}}
    if(edge&&['Enter',' '].includes(e.key)){e.preventDefault();selected={type:'edge',id:edge.dataset.edge};render();inspector();$('#cg-label').focus();}
    if(['Delete','Backspace'].includes(e.key)&&selected){e.preventDefault();deleteSelected();}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('#cg-undo').click();}
  });
  function mode(which){const build=which==='build';$('#builder-view').hidden=!build;$('#explore-view').hidden=build;['build','explore'].forEach(m=>{$('#mode-'+m).setAttribute('aria-selected',String(m===which));$('#mode-'+m).tabIndex=m===which?0:-1;});}
  $('#mode-build').addEventListener('click',()=>mode('build'));$('#mode-explore').addEventListener('click',()=>mode('explore'));
  $('.kg-view-switch').addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();const which=e.key==='Home'?'build':e.key==='End'?'explore':e.target.id==='mode-build'?'explore':'build';mode(which);$('#mode-'+which).focus();}});
  $('#cg-paper').addEventListener('click',()=>{$('#paper-title').textContent='Original paper · Figs. 5 & 6';$('#paper-caption').textContent='Depth: reusable pattern and two context-specific representations.';$('#paper-image').src='/assets/conceptual-graphs/depth-source.png';$('#paper-image').alt='Paper page 7, showing the Depth conceptual graph and its inspection-chamber and manhole contexts.';$('#paper-dialog').showModal();});
  $('#cg-notation-source').addEventListener('click',()=>{$('#paper-title').textContent='Extended CG notations · Fig. 1';$('#paper-caption').textContent='Paper p. 3. Adapted from Solihin and Eastman (2016).';$('#paper-image').src='/images/project_1.png';$('#paper-image').alt='Original paper page 3 and Figure 1, Extended CG notations.';$('#paper-dialog').showModal();});
  try{const local=localStorage.getItem(STORAGE);if(local){graph=validate(JSON.parse(local));if(graph.nodes.length)say('Restored your last local draft. Clear starts a blank canvas.');}}catch{}
  render();inspector();
})();
