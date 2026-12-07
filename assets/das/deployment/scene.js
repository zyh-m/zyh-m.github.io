import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const stage=document.querySelector('#stage'),canvas=document.querySelector('#scene');
if(window.self!==window.top)document.body.classList.add('embedded');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});}catch(e){document.querySelector('#fallback').style.display='block';throw e;}
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setClearColor(0xf5f8f7,1);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xf5f8f7);
const camera=new THREE.OrthographicCamera(-30,30,15,-15,.1,250);camera.position.set(-8,30,36);
const controls=new OrbitControls(camera,canvas);controls.target.set(24,0,0);controls.enableDamping=true;controls.enablePan=false;controls.minZoom=.7;controls.maxZoom=3.5;controls.minPolarAngle=.04;controls.maxPolarAngle=Math.PI*.47;controls.update();
scene.add(new THREE.HemisphereLight(0xffffff,0xc0ceca,1.8));const sun=new THREE.DirectionalLight(0xffffff,2.0);sun.position.set(12,40,24);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-40;sun.shadow.camera.right=40;sun.shadow.camera.top=40;sun.shadow.camera.bottom=-40;sun.shadow.bias=-.0003;sun.target.position.set(25,0,0);scene.add(sun,sun.target);
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.82});
const floor=mat(0xc9d6cf),wall=mat(0xe4e9e4),edge=mat(0xd4ddd7),teal=new THREE.MeshStandardMaterial({color:0x007e85,emissive:0x00696b,emissiveIntensity:.22,roughness:.5}),dark=mat(0x28424c),amber=mat(0xc48c42),blue=mat(0x6588ab);
function box(w,h,d,x,y,z,m,parent=scene){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function line(points,color,width=.04,parent=scene){const curve=new THREE.CurvePath();for(let i=1;i<points.length;i++)curve.add(new THREE.LineCurve3(new THREE.Vector3(...points[i-1]),new THREE.Vector3(...points[i])));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(8,points.length*8),width,8,false),color);parent.add(mesh);return mesh;}
const passage=mat(0xf6f4e9);
// Architectural backdrop remains schematic. Latest user-approved placement
// moves the 50 m endpoint two room bays toward the interrogator.
const roomBay=6.25, fiberEndX=50-2*roomBay;
const sensorX=metres=>metres*(fiberEndX/50);
const turnX=52.5, liftZ=2.2;
box(55.9,.28,11,25.95,-.18,0,floor);
box(turnX,.035,2.64,turnX/2,.006,0,passage);
box(2.64,.035,liftZ+1.32,turnX,.007,(liftZ-1.32)/2,passage);
// Simplified rooms, with the last partitions stopping before the corner.
box(turnX,2.1,.12,turnX/2,1.05,-5.1,wall);
box(turnX-1.4,.5,.12,(turnX-1.4)/2,.25,5.1,wall);
for(let i=0;i<=8;i++){box(.12,2.1,3.7,i*6.25,1.05,-3.2,wall);if(i<8)box(.12,.5,3.7,i*6.25,.25,3.2,wall);}
for(let i=0;i<8;i++){const x=i*6.25;box(4.8,1.6,.12,x+2.4,.8,-1.39,wall);box(4.8,.22,.12,x+2.4,.11,1.39,edge);}
for(let x=0;x<=50;x+=2.5)line([[x,.035,-1.29],[x,.035,1.29]],mat(0xe1e5dd),.008);
box(.14,1.25,liftZ+1.46,turnX+1.39,.625,(liftZ-1.32)/2,wall);
box(.14,.55,liftZ-1.32,turnX-1.39,.275,(liftZ+1.32)/2,edge);
const liftFrame=mat(0x758c90),liftDoor=mat(0xaebdbd);
box(2.72,2.55,.22,turnX,1.275,liftZ+.14,liftFrame);
box(1.95,2.18,.04,turnX,1.09,liftZ,liftDoor);
line([[turnX,.04,liftZ-.035],[turnX,2.17,liftZ-.035]],dark,.014);
box(.5,.16,.045,turnX,2.35,liftZ-.01,dark);
box(.13,.24,.045,turnX+1.14,1.15,liftZ-.01,teal);
line([[50,.055,0],[turnX,.055,0],[turnX,.055,1.1]],mat(0xb8c6bd),.035);
line([[turnX-.2,.055,.85],[turnX,.055,1.1],[turnX+.2,.055,.85]],mat(0xb8c6bd),.035);
const fiber=new THREE.Group();scene.add(fiber);
line([[-2,.1,3.2],[-2,.1,1.1],[0,.1,1.1],[fiberEndX,.1,1.1]],teal,.12,fiber);
// Virtual spatial sampling marks: rendered sparingly to keep the physical cable readable.
for(let i=0;i<125;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.078,8,6),teal);m.position.set(sensorX(.2+i*.4),.11,1.1);fiber.add(m);}
box(1.6,.65,1.1,-2,.4,3.2,dark);box(.9,.28,.015,-2,.43,3.76,mat(0x88c7c0));
// All longitudinal positions share the same metre-based x axis as the fiber.
const geophoneGaps=[7.9,7.5,7.9];
const geophoneMetres=geophoneGaps.reduce((positions,gap)=>[...positions,positions.at(-1)+gap],[0]);
const geophoneX=geophoneMetres.map(sensorX);
const benchmarks=new THREE.Group();scene.add(benchmarks);benchmarks.visible=false;
geophoneX.forEach(x=>{box(.52,.26,.52,x,.17,-1.03,amber,benchmarks);});
const dimensionMaterial=mat(0xb89970);
geophoneX.forEach(x=>line([[x,2.25,-4.1],[x,2.25,-4.7]],dimensionMaterial,.018,benchmarks));
line([[0,2.25,-4.4],[geophoneX.at(-1),2.25,-4.4]],dimensionMaterial,.018,benchmarks);
// Project SP01 onto the fiber start to make the shared origin visible.
for(let z=-.8;z<1.1;z+=.3)line([[0,.1,z],[0,.1,Math.min(z+.14,1.1)]],dimensionMaterial,.018,benchmarks);
// Camera near the start; its orientation indicates the monitored corridor.
box(.45,.3,.35,-1.1,1.7,-.45,blue,benchmarks);
line([[-1.1,1.55,-.45],[-1.1,.05,-.85]],dark,.025,benchmarks);line([[-1.1,1.55,-.45],[-1.55,.05,-.15]],dark,.025,benchmarks);line([[-1.1,1.55,-.45],[-.65,.05,-.15]],dark,.025,benchmarks);
const lens=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.25,12),dark);lens.rotation.z=Math.PI/2;lens.position.set(-.79,1.7,-.45);benchmarks.add(lens);
// Length reference outside the cutaway.
// Mark the 50 m fiber endpoint near the corridor end, not at mid-span.
line([[fiberEndX,.14,1.1],[fiberEndX,.14,6.1]],mat(0x739c97),.022);
const endpoint=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),teal);endpoint.position.set(fiberEndX,.14,1.1);fiber.add(endpoint);
const labelRoot=document.querySelector('#labels'),labels=[];
function label(text,pos,cls='',benchmark=false){const el=document.createElement('span');el.className='label '+cls;el.textContent=text;labelRoot.appendChild(el);labels.push({el,pos:new THREE.Vector3(...pos),benchmark});}
label('DAS interrogator',[-2,1.15,3.3]);label('Floor-mounted optical fiber',[sensorX(35),.5,1.1],'fiber');label('50 m',[fiberEndX,.15,6.5]);
geophoneX.forEach((x,i)=>label('SP0'+(i+1),[x,.7,-1.6],'geo',true));
geophoneGaps.forEach((gap,i)=>label(gap.toFixed(1)+' m',[(geophoneX[i]+geophoneX[i+1])/2,2.45,-4.4],'geo',true));label('Ground-truth camera',[-2,.15,7.6],'camera',true);
let top=false;const topBtn=document.querySelector('#top');
function reset(){top=false;topBtn.setAttribute('aria-pressed','false');camera.zoom=1;camera.position.set(-8,30,36);controls.target.set(24,0,0);camera.updateProjectionMatrix();controls.update();}
document.querySelector('#reset').onclick=reset;
topBtn.onclick=()=>{top=!top;topBtn.setAttribute('aria-pressed',String(top));if(top){camera.position.set(24,55,.001);controls.target.set(24,0,0);camera.zoom=1;camera.updateProjectionMatrix();controls.update();}else reset();};
const benchmarkBtn=document.querySelector('#benchmark');benchmarkBtn.onclick=()=>{benchmarks.visible=!benchmarks.visible;benchmarkBtn.setAttribute('aria-pressed',String(benchmarks.visible));};
const fiberBtn=document.querySelector('#fiber');fiberBtn.onclick=()=>{fiber.visible=!fiber.visible;fiberBtn.setAttribute('aria-pressed',String(fiber.visible));};
document.querySelector('#photo').onclick=()=>{const show=document.querySelector('#site-photo').classList.toggle('show');document.querySelector('#photo').setAttribute('aria-expanded',String(show));resizeParent();};
function resize(){const w=stage.clientWidth,h=stage.clientHeight,half=Math.max(29*h/w,8);camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
function resizeParent(){window.parent.postMessage({type:'das-deployment-height',height:Math.ceil(document.querySelector('main').getBoundingClientRect().height)+2},location.origin);}
new ResizeObserver(()=>{resize();resizeParent();}).observe(stage);new ResizeObserver(resizeParent).observe(document.querySelector('main'));
function draw(){requestAnimationFrame(draw);controls.update();renderer.render(scene,camera);for(const l of labels){l.el.hidden=(l.benchmark&&!benchmarks.visible)||(!fiber.visible&&l.el.classList.contains('fiber'));const p=l.pos.clone().project(camera);const half=l.el.offsetWidth/2+3;l.el.style.left=Math.max(half,Math.min(stage.clientWidth-half,(p.x*.5+.5)*stage.clientWidth))+'px';l.el.style.top=Math.max(24,Math.min(stage.clientHeight-32,(-p.y*.5+.5)*stage.clientHeight))+'px';}}
resize();draw();
