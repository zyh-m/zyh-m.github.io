/* Symbols and their meanings are transcribed from paper Fig. 1 (p. 3). */
window.CGNotation = (() => {
  const tools = [
    {id:'concept', section:'BASIC NODES · 3', name:'Concept', hint:'Name the object or value', kind:'concept'},
    {id:'relation', section:'BASIC NODES · 3', name:'Relation', hint:'Name the relationship', kind:'relation'},
    {id:'function', section:'BASIC NODES · 3', name:'Function', hint:'Name the operation', kind:'function'},
    {id:'coreferent', section:'EXTENSIONS · 6', name:'Coreferent node', hint:'Same referent · dashed link', kind:'concept', role:'coreferent'},
    {id:'core', section:'EXTENSIONS · 6', name:'Bold rectangle', hint:'Core concept', kind:'concept', role:'core', bold:true},
    {id:'constraint', section:'EXTENSIONS · 6', name:'Shaded node', hint:'Constraint', kind:'concept', constraint:true},
    {id:'labels', section:'EXTENSIONS · 6', name:'Specific labels', hint:'OR / NOT · text only', kind:'label'},
    {id:'exception', section:'EXTENSIONS · 6', name:'Exception frame', hint:'Thin dashed rounded rectangle', kind:'exception'},
    {id:'dependency', section:'EXTENSIONS · 6', name:'Dependency', hint:'Editable rule box · dotted link', kind:'rule'}
  ];
  function icon(id){
    const box='<rect x="6" y="8" width="50" height="24"/>';
    const inner=id==='relation'?'<ellipse cx="31" cy="20" rx="25" ry="13"/>':id==='function'?'<path d="M31 3L60 20L31 37L2 20Z"/>':id==='core'?'<rect x="6" y="8" width="50" height="24" style="stroke-width:3.5"/>':id==='constraint'?'<rect x="6" y="8" width="50" height="24" style="fill:#c6d0ca"/>':id==='coreferent'?'<rect x="3" y="4" width="22" height="14"/><path d="M16 18V27H36" style="stroke-dasharray:3 2"/><rect x="36" y="24" width="22" height="13"/>':id==='exception'?'<rect x="3" y="5" width="56" height="30" rx="7" style="stroke-dasharray:4 3;fill:none"/>':id==='rule'?'<rect x="2" y="5" width="58" height="30"/>'+box:id==='coreference'?'<path d="M3 20H59" style="stroke-dasharray:5 4"/>':id==='dependency'?'<path d="M2 20H18" style="stroke-dasharray:1 4;stroke-linecap:round;fill:none"/><rect x="19" y="8" width="40" height="24"/>':id==='labels'?'<text x="7" y="24" style="font-size:12px">OR / NOT</text>':id==='or'||id==='not'?`<path d="M3 30H59"/><text x="21" y="20">${id.toUpperCase()}</text>`:box;
    return `<svg viewBox="0 0 62 40" aria-hidden="true">${inner}</svg>`;
  }
  function example(){
    const nodes=[],edges=[];
    const n=(id,kind,label,x,y,extra={})=>nodes.push({id,kind,label,x,y,...extra});
    const e=(from,to,extra={})=>edges.push({id:'notation-'+edges.length,from,to,label:'',kind:'arrow',...extra});
    n('c1','concept','Concept Node',130,65);n('r1','relation','Relation',350,65);n('c2','concept','Concept Node',570,65);n('r2','relation','Relation',790,65);
    n('c3','concept','Concept Node',790,160);n('f1','function','Function',350,175);n('d1','concept','Concept Node (extension)',590,175);
    n('co','concept','Coreferent Node',130,330,{role:'coreferent',bold:true});
    n('er','relation','Relation',410,300);n('ec','concept','Concept Node',680,300);
    n('ef','function','Function',410,410);n('ed','concept','Concept Node (extension)',680,410);
    n('ex','exception','Exception #1',550,355,{members:['er','ec','ef','ed'],w:530,h:205});
    n('nr','relation','Relation',410,535);n('nc','concept','Concept Node',680,535);
    n('not','negation','NOT',550,545,{members:['nr','nc'],w:530,h:95});
    n('ref','rule','IBC905',680,637);
    e('c1','r1');e('r1','c2');e('c2','r2');e('r2','c3');e('c1','f1');e('f1','d1');e('c1','co',{kind:'coreference'});
    e('co','er');e('er','ec');e('co','ef',{logic:'OR'});e('ef','ed');e('co','nr');e('nr','nc');e('not','ref',{kind:'dependency'});
    return {name:'Extended CG notation · Fig. 1',nodes,edges,source:{paper:'Zhou, Solihin & Yeoh (2023)',figure:'1',attribution:'Adapted from Solihin and Eastman (2016)'}};
  }
  return {tools,icon,example};
})();
