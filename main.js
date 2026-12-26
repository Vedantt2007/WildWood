import * as THREE from 'three';
import './style.css';

// WILDWOOD playable vertical slice. Procedural assets are original code-generated geometry.
const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8ba995);
scene.fog = new THREE.FogExp2(0x9aaE9d, 0.0085);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 700);
camera.position.set(0, 4.2, 8);
const clock = new THREE.Clock();
const hemi = new THREE.HemisphereLight(0xc9e1ee, 0x3b4a31, 1.45); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0ae, 2.2); sun.position.set(-45, 75, 35); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-90; sun.shadow.camera.right=90; sun.shadow.camera.top=90; sun.shadow.camera.bottom=-90; scene.add(sun);
const fill = new THREE.DirectionalLight(0x9cb6d0, .45); fill.position.set(30,25,-45); scene.add(fill);

const mat = (color, roughness=.9) => new THREE.MeshStandardMaterial({color, roughness});
const groundMat=mat(0x526d43), trunkMat=mat(0x4b3525), leafMats=[mat(0x244a32),mat(0x315a38),mat(0x3d633d),mat(0x496b40)], rockMat=mat(0x646c60), woodMat=mat(0x735035), roofMat=mat(0x343d36), trimMat=mat(0x2a3029), windowMat=new THREE.MeshStandardMaterial({color:0xffd28a,emissive:0x8e5424,emissiveIntensity:.2,roughness:.35}), waterMat=new THREE.MeshStandardMaterial({color:0x3c7880,roughness:.18,metalness:.25,transparent:true,opacity:.82});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(520,520,1,1),groundMat); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
const world = new THREE.Group(); scene.add(world);
const obstacles=[]; const interactables=[]; const discoverables=[];
function addBox(parent, size, position, material, opts={}) { const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material); m.position.set(...position); m.castShadow=opts.shadow!==false; m.receiveShadow=true; parent.add(m); return m; }
function addTree(x,z,scale=1,kind=0) {
 const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(scale);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,4.2,7),trunkMat); trunk.position.y=2.1; trunk.castShadow=true; g.add(trunk);
 if(kind===0){ for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(2.15-i*.42,3.4,7),leafMats[(Math.random()*leafMats.length)|0]);c.position.y=3.6+i*1.45;c.castShadow=true;g.add(c);} }
 else {const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.3,1),leafMats[(Math.random()*leafMats.length)|0]);crown.position.y=5.1;crown.scale.y=.8;crown.castShadow=true;g.add(crown);}
 world.add(g); obstacles.push({x,z,r:.78*scale}); return g;
}
function addRock(x,z,s=1){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(s,1),rockMat);r.position.set(x,s*.55,z);r.scale.set(1.3,.75,1);r.castShadow=true;r.receiveShadow=true;world.add(r);obstacles.push({x,z,r:s*.95});}
function addGrassPatch(x,z,count=8){for(let i=0;i<count;i++){const h=.3+Math.random()*.55;const b=new THREE.Mesh(new THREE.ConeGeometry(.08,h,3),mat([0x687c48,0x829052,0x526e40][i%3]));b.position.set(x+(Math.random()-.5)*2,h/2,z+(Math.random()-.5)*2);b.rotation.z=(Math.random()-.5)*.4;world.add(b);}}
function addPath(points){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],.025,p[1])));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,90,1.35,8,false),mat(0x88785a));mesh.position.y=0;world.add(mesh);}
addPath([[-4,18],[-10,10],[-5,0],[0,-9],[9,-19],[18,-30]]);
// Forest clusters leave a navigable central valley.
for(let i=0;i<300;i++){let x=(Math.random()-.5)*210,z=(Math.random()-.5)*210;if(Math.abs(x)<14&&z>-26&&z<24)continue; if(Math.hypot(x-45,z+15)<20)continue;addTree(x,z,.72+Math.random()*.9,Math.random()<.22?1:0);}
for(let i=0;i<85;i++){let x=(Math.random()-.5)*170,z=(Math.random()-.5)*170;if(Math.abs(x)<12&&z>-25&&z<22)continue;addRock(x,z,.5+Math.random()*1.1);}
for(let i=0;i<180;i++)addGrassPatch((Math.random()-.5)*110,(Math.random()-.5)*110,4);
// Cabin: porch, walls, gable roof, door, glowing windows.
const cabin=new THREE.Group(); cabin.position.set(0,0,-9); world.add(cabin);
addBox(cabin,[9,.45,7],[0, .3,0],woodMat);
addBox(cabin,[8.4,3.5, .35],[0,2.1,-3.25],woodMat);
addBox(cabin,[.35,3.5,6.2],[-4.05,2.1,0],woodMat);
addBox(cabin,[.35,3.5,6.2],[4.05,2.1,0],woodMat);
addBox(cabin,[8.4,3.5,.35],[0,2.1,3.25],woodMat);
const roof1=addBox(cabin,[5.2,.28,7.8],[-2.15,4.1,0],roofMat);roof1.rotation.z=-.56;
const roof2=addBox(cabin,[5.2,.28,7.8],[2.15,4.1,0],roofMat);roof2.rotation.z=.56;
addBox(cabin,[2.3,2.8,.2],[0,1.75,3.47],trimMat);
const door=addBox(cabin,[1.25,2.4,.15],[0,1.5,3.62],mat(0x4a3223));door.userData.door=true;
for(const x of [-2.65,2.65]){addBox(cabin,[1.25,1.15,.13],[x,2.25,3.48],windowMat);addBox(cabin,[.08,1.3,.2],[x,2.25,3.55],trimMat);addBox(cabin,[1.35,.08,.2],[x,2.25,3.55],trimMat);}
addBox(cabin,[10,.25,2.2],[0,.45,4.45],woodMat);for(let x=-4.2;x<=4.2;x+=1.4)addBox(cabin,[.12,1.2,.12],[x, .95,5.35],trimMat);
const chimney=addBox(cabin,[.8,2,.8],[2.8,5.1,-1.8],mat(0x625b4e));
const cabinLamp=new THREE.PointLight(0xffb76d,1.4,15);cabinLamp.position.set(0,2.4,1);cabin.add(cabinLamp);
interactables.push({x:0,z:-4.8,r:4,label:'THE CABIN',hint:'E  ENTER CABIN',action:()=>{showToast('The cabin is a safe place. Rest here to recover.');state.health=Math.min(100,state.health+10);state.stamina=100;save();}});
interactables.push({x:0,z:-4.2,r:2.2,label:'CABIN DOOR',hint:'E  OPEN / CLOSE',action:()=>{door.rotation.y=door.rotation.y===0?-.9:0;showToast('You move the cabin door.');}});
discoverables.push({x:18,z:-31,name:'Old forest trail',done:false},{x:-38,z:35,name:'Mossy overlook',done:false},{x:47,z:-8,name:'Crystal pond',done:false});
// Pond and dock.
const pond=new THREE.Mesh(new THREE.CircleGeometry(12,48),waterMat);pond.rotation.x=-Math.PI/2;pond.position.set(45,.08,-15);world.add(pond);
for(let i=0;i<7;i++)addBox(world,[2.2,.22,.5],[42+i*.85,.35,-3.5],woodMat);
for(let i=0;i<15;i++){const a=Math.random()*Math.PI*2,r=12+Math.random()*2;addRock(45+Math.cos(a)*r,-15+Math.sin(a)*r,.6+Math.random()*.5);}
// Horse placeholder assembled from code geometry, with functional mount state.
const horse=new THREE.Group();horse.position.set(7,0,1);world.add(horse);
const horseBody=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.05,2.15),mat(0x6a4028));horseBody.position.y=1.55;horseBody.castShadow=true;horse.add(horseBody);
const neck=new THREE.Mesh(new THREE.BoxGeometry(.55,1.25,.65),mat(0x75482c));neck.position.set(0,2.05,-.85);neck.rotation.x=-.28;horse.add(neck);
const head=new THREE.Mesh(new THREE.BoxGeometry(.48,.72,.65),mat(0x59351f));head.position.set(0,2.55,-1.1);horse.add(head);
for(const x of [-.38,.38])for(const z of [-.72,.72]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.19,1.25,.2),mat(0x39291f));leg.position.set(x,.68,z);horse.add(leg);}
const mane=addBox(horse,[.3,.7,1.15], [0,2.5,-.65],mat(0x241c18));mane.rotation.x=-.2;
interactables.push({x:7,z:1,r:3,label:'WANDERING HORSE',hint:'E  MOUNT HORSE',action:()=>{state.riding=!state.riding;showToast(state.riding?'You mounted the horse. WASD to ride.':'You dismounted.');}});
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.9,5,10),mat(0x344c3c));body.position.y=1.05;body.castShadow=true;player.add(body);
const headMesh=new THREE.Mesh(new THREE.SphereGeometry(.29,16,12),mat(0xc59a72));headMesh.position.y=1.9;player.add(headMesh);
const pack=addBox(player,[.55,.62,.25],[0,1.15,.36],mat(0x594b35));pack.castShadow=true;
player.position.set(0,0,3);
const rainGroup=new THREE.Group();scene.add(rainGroup);const rainGeo=new THREE.BufferGeometry();const rainCount=700;const rainPositions=new Float32Array(rainCount*3);for(let i=0;i<rainCount;i++){rainPositions[i*3]=(Math.random()-.5)*90;rainPositions[i*3+1]=Math.random()*35;rainPositions[i*3+2]=(Math.random()-.5)*90;}rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xc7d8dd,size:.09,transparent:true,opacity:.55}));rainGroup.add(rain);rain.visible=false;
const keys={};let yaw=0,pitch=.25,dragging=false,lastX=0,lastY=0,near=null,gamePaused=false,elapsed=0,weatherIndex=0,weatherTimer=0,toastTimer=0;
const weather=[{name:'CLEAR SKIES',icon:'☀',fog:0x9aae9d,rain:false},{name:'CLOUDY',icon:'☁',fog:0x85958b,rain:false},{name:'LIGHT RAIN',icon:'☂',fog:0x758c88,rain:true},{name:'MIST',icon:'≋',fog:0x9aa99d,rain:false}];
const state={health:100,stamina:100,hunger:100,thirst:100,wood:0,berries:0,discoveries:0,riding:false,time:8.5,region:'CABIN VALLEY',savedAt:null};
function showToast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');toastTimer=2.8;}
function updateHUD(){for(const [k,v] of Object.entries({health:state.health,stamina:state.stamina,hunger:state.hunger,thirst:state.thirst})){document.querySelector(`#${k}-bar`).style.width=`${v}%`;document.querySelector(`#${k}-val`).textContent=Math.round(v);}document.querySelector('#quest-count').textContent=`${state.discoveries} / 3 DISCOVERIES`;document.querySelector('#quest-progress').style.width=`${state.discoveries/3*100}%`;document.querySelector('#heading').textContent=`${String(Math.round((yaw*180/Math.PI+360)%360)).padStart(3,'0')}°`;document.querySelector('#weather-label').textContent=weather[weatherIndex].name;document.querySelector('#weather-icon').textContent=weather[weatherIndex].icon;const h=Math.floor(state.time)%24,m=Math.floor((state.time%1)*60);document.querySelector('#clock-label').textContent=`${String(h%12||12).padStart(2,'0')}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`;}
function save(){const payload={...state,player:[player.position.x,player.position.y,player.position.z],yaw};localStorage.setItem('wildwood-save',JSON.stringify(payload));document.querySelector('#save-status').textContent='Journey saved on this device.';}
function load(){try{const d=JSON.parse(localStorage.getItem('wildwood-save'));if(!d)return;Object.assign(state,d);if(d.player)player.position.set(...d.player);yaw=d.yaw||0;}catch{}}
load();
function nearestInteraction(){let best=null,dist=Infinity;for(const item of interactables){const d=Math.hypot(player.position.x-item.x,player.position.z-item.z);if(d<item.r&&d<dist){best=item;dist=d;}}return best;}
function interact(){if(near){near.action();return;}for(const d of discoverables){if(!d.done&&Math.hypot(player.position.x-d.x,player.position.z-d.z)<5){d.done=true;state.discoveries++;showToast(`DISCOVERED: ${d.name.toUpperCase()}`);if(state.discoveries===3){document.querySelector('#quest-title').textContent='A valley revealed';document.querySelector('#quest-desc').textContent='You have discovered the valley. The wider wilderness awaits.';}save();return;}}if(Math.hypot(player.position.x,player.position.z-3)<4){state.wood+=1;showToast('Collected 1 piece of driftwood.');save();return;}showToast('Nothing to interact with nearby.');}
function openPanel(type){const panel=document.querySelector('#panel'),title=document.querySelector('#panel-title'),content=document.querySelector('#panel-content');panel.classList.remove('hidden');let html='';if(type==='map'){title.textContent='World map';html=`<div class="map-visual"><span class="map-marker" style="left:49%;top:53%"></span><span class="map-label" style="left:53%;top:52%">YOU · CABIN VALLEY</span><span class="map-marker" style="left:72%;top:27%"></span><span class="map-label" style="left:75%;top:26%">CRYSTAL POND</span><span class="map-marker" style="left:24%;top:70%"></span><span class="map-label" style="left:8%;top:74%">MOSSY OVERLOOK</span><span class="map-label" style="left:40%;top:12%">THE NORTHERN WOOD</span></div><div class="panel-grid" style="margin-top:14px"><div class="info-tile"><small>KNOWN REGION</small><b>Cabin Valley</b><p>Home, trails and the first discoveries.</p></div><div class="info-tile"><small>DISCOVERIES</small><b>${state.discoveries} / 3</b><p>Explore landmarks to reveal the valley.</p></div><div class="info-tile"><small>WORLD STATUS</small><b>Frontier open</b><p>More regions planned for the full release.</p></div></div>`;}else if(type==='inventory'){title.textContent='Field inventory';html=`<div class="panel-grid"><div class="info-tile"><small>RAW MATERIAL</small><b>🪵 Timber · ${state.wood}</b><p>Useful for camp and cabin repairs.</p></div><div class="info-tile"><small>FOOD</small><b>◉ Wild berries · ${state.berries}</b><p>Restore hunger when consumed.</p></div><div class="info-tile"><small>TOOLS</small><b>— Empty</b><p>Tools and crafting will unlock as you explore.</p></div></div><div class="action-row"><button class="small-action" id="eat-berries">EAT BERRIES (+20 HUNGER)</button><button class="small-action secondary" id="gather-berries">GATHER BERRIES</button></div>`;}else if(type==='journal'){title.textContent='Explorer journal';html=`<div class="info-tile"><small>MAIN QUEST · VALLEY 01</small><b>A place to begin</b><p>Explore the cabin valley. Discover the old forest trail, mossy overlook and crystal pond. Progress: ${state.discoveries}/3.</p></div><div class="panel-grid" style="margin-top:12px"><div class="info-tile"><small>DISCOVERED</small><b>${discoverables.filter(x=>x.done).map(x=>x.name).join(', ')||'Nothing yet'}</b><p>Landmarks are recorded automatically.</p></div><div class="info-tile"><small>FIELD NOTES</small><b>Stay prepared</b><p>Keep an eye on stamina, hunger and thirst as you travel.</p></div></div>`;}else{title.textContent='Settings';html=`<div class="panel-grid"><div class="info-tile"><small>GRAPHICS</small><b>Balanced · High detail</b><p>Renderer uses adaptive pixel ratio and real-time shadows.</p></div><div class="info-tile"><small>CAMERA</small><b>Third person</b><p>Drag mouse or touch to orbit. Scroll or pinch support planned.</p></div><div class="info-tile"><small>AUDIO</small><b>Ambient sound · Coming soon</b><p>Soundscape hooks are reserved for the production build.</p></div></div><div class="action-row"><button class="small-action" id="reset-save">RESET LOCAL SAVE</button></div>`;}content.innerHTML=html;content.querySelector('#eat-berries')?.addEventListener('click',()=>{if(state.berries>0){state.berries--;state.hunger=Math.min(100,state.hunger+20);updateHUD();openPanel('inventory');save();}});content.querySelector('#gather-berries')?.addEventListener('click',()=>{state.berries++;updateHUD();openPanel('inventory');save();});content.querySelector('#reset-save')?.addEventListener('click',()=>{localStorage.removeItem('wildwood-save');location.reload();});}
document.querySelectorAll('.bottom-nav button').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.panel)));
document.querySelector('#panel-close').addEventListener('click',()=>document.querySelector('#panel').classList.add('hidden'));
function pause(v){gamePaused=v;document.querySelector('#pause-screen').classList.toggle('hidden',!v);}
document.querySelector('#pause-btn').addEventListener('click',()=>pause(true));document.querySelector('#resume-btn').addEventListener('click',()=>pause(false));document.querySelector('#save-btn').addEventListener('click',save);document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'){pause(!gamePaused);document.querySelector('#panel').classList.add('hidden');}if(e.code==='KeyE'&&!gamePaused)interact();if(e.code==='KeyI')openPanel('inventory');if(e.code==='KeyM')openPanel('map');if(e.code==='KeyJ')openPanel('journal');});document.addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw-=dx*.004;pitch=THREE.MathUtils.clamp(pitch+dy*.003,-.05,.85);});canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('wheel',e=>{camera.userData.distance=THREE.MathUtils.clamp((camera.userData.distance||7)+e.deltaY*.006,3,13);},{passive:true});
let joy={x:0,y:0},joyActive=false;const joyEl=document.querySelector('#joystick'),stick=document.querySelector('#stick');
joyEl.addEventListener('pointerdown',e=>{joyActive=true;joyEl.setPointerCapture(e.pointerId);moveJoy(e);});joyEl.addEventListener('pointermove',e=>{if(joyActive)moveJoy(e);});joyEl.addEventListener('pointerup',()=>{joyActive=false;joy.x=joy.y=0;stick.style.transform='translate(0,0)';});function moveJoy(e){const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=34;if(len>max){dx=dx/len*max;dy=dy/len*max;}joy.x=dx/max;joy.y=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`;}
document.querySelector('#mobile-jump').addEventListener('pointerdown',()=>keys.Space=true);document.querySelector('#mobile-jump').addEventListener('pointerup',()=>keys.Space=false);document.querySelector('#mobile-run').addEventListener('pointerdown',()=>keys.ShiftLeft=true);document.querySelector('#mobile-run').addEventListener('pointerup',()=>keys.ShiftLeft=false);document.querySelector('#mobile-use').addEventListener('click',interact);
let vertical=0,onGround=true;
function collides(x,z){for(const o of obstacles){if(Math.hypot(x-o.x,z-o.z)<o.r+.55)return true;}if(Math.abs(x)>245||Math.abs(z)>245)return true;return false;}
function updatePlayer(dt){const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;const strafe=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;const moving=Math.abs(forward)+Math.abs(strafe)>.08;const sprint=keys.ShiftLeft||keys.ShiftRight;const speed=state.riding?(sprint?12:7):(sprint?8:4.3);if(moving){const len=Math.hypot(forward,strafe)||1;const f=forward/len,s=strafe/len;const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed*dt;const dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed*dt;const nx=player.position.x+dx,nz=player.position.z+dz;if(!collides(nx,player.position.z))player.position.x=nx;if(!collides(player.position.x,nz))player.position.z=nz;player.rotation.y=Math.atan2(dx,dz)+Math.PI; if(sprint&&state.stamina>0)state.stamina=Math.max(0,state.stamina-18*dt);else state.stamina=Math.min(100,state.stamina+12*dt);}else state.stamina=Math.min(100,state.stamina+16*dt);
if(keys.Space&&onGround){vertical=6.5;onGround=false;}vertical-=18*dt;player.position.y+=vertical*dt;if(player.position.y<=0){player.position.y=0;vertical=0;onGround=true;}
if(state.riding){horse.position.x=THREE.MathUtils.lerp(horse.position.x,player.position.x,.18);horse.position.z=THREE.MathUtils.lerp(horse.position.z,player.position.z,.18);player.position.y=0;player.visible=false;horse.visible=true;}else{player.visible=true;horse.visible=true;}
}
function updateCamera(dt){const target=state.riding?horse.position:player.position;const dist=camera.userData.distance||7;const desired=new THREE.Vector3(target.x+Math.sin(yaw)*dist, target.y+2.5+pitch*5, target.z+Math.cos(yaw)*dist);const ray=new THREE.Raycaster(target.clone().add(new THREE.Vector3(0,1.6,0)),desired.clone().sub(target).normalize(),.5,dist);const hits=ray.intersectObjects(world.children,true).filter(h=>h.object!==ground);let actual=desired;if(hits.length){const d=Math.max(1,hits[0].distance-.45);actual=target.clone().add(new THREE.Vector3(0,1.6,0)).add(desired.clone().sub(target).normalize().multiplyScalar(d));}camera.position.lerp(actual,1-Math.exp(-8*dt));camera.lookAt(target.x,target.y+1.25,target.z);}
function updateWorld(dt){elapsed+=dt;weatherTimer+=dt;state.time=(state.time+dt*.035)%24;const sunHeight=Math.sin((state.time/24)*Math.PI*2-Math.PI/2);sun.position.set(Math.cos(state.time/24*Math.PI*2)*70,Math.max(8,sunHeight*85),Math.sin(state.time/24*Math.PI*2)*60);const night=THREE.MathUtils.clamp((sunHeight+.15)*1.4,0,1);hemi.intensity=.35+night*1.15;sun.intensity=.15+night*2.2;sun.color.setHSL(.11,.42,.55+.3*night);scene.background.setHSL(.57,.18,.12+.42*night);scene.fog.color.copy(scene.background);cabinLamp.intensity=.4+(1-night)*2.2;
if(weatherTimer>95){weatherTimer=0;weatherIndex=(weatherIndex+1)%weather.length;rain.visible=weather[weatherIndex].rain;scene.fog.density=weatherIndex===3?.018:.0085;showToast(`WEATHER SHIFT: ${weather[weatherIndex].name}`);}
if(rain.visible){const p=rain.geometry.attributes.position;for(let i=0;i<rainCount;i++){p.array[i*3+1]-=dt*18;if(p.array[i*3+1]<0)p.array[i*3+1]=30;}p.needsUpdate=true;rain.position.set(player.position.x,0,player.position.z);}
state.hunger=Math.max(0,state.hunger-dt*.025);state.thirst=Math.max(0,state.thirst-dt*.04);if(state.hunger===0||state.thirst===0)state.health=Math.max(10,state.health-dt*.5);}
function updateRegion(){const p=player.position;let r='CABIN VALLEY';if(p.x>30&&p.z<-5)r='CRYSTAL POND';else if(p.x<-30)r='MOSSY OVERLOOK';else if(p.z<-55)r='NORTHERN WOOD';else if(p.z>55)r='SOUTHERN TRAIL';document.querySelector('#region-name').textContent=r;}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(!gamePaused&&document.querySelector('#panel').classList.contains('hidden')){updatePlayer(dt);updateWorld(dt);near=nearestInteraction();const interaction=document.querySelector('#interaction');interaction.classList.toggle('visible',!!near);if(near){document.querySelector('#interaction-label').textContent=near.hint;document.querySelector('#nearby-label').textContent=near.label;document.querySelector('#nearby-hint').textContent='E / USE TO INTERACT';}else{document.querySelector('#nearby-label').textContent='Explore the valley';document.querySelector('#nearby-hint').textContent='Look for landmarks';}if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)document.querySelector('#toast').classList.remove('show');}if(elapsed%4<dt){updateHUD();save();}updateRegion();}updateCamera(dt);renderer.render(scene,camera);}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.35:1.8));renderer.setSize(innerWidth,innerHeight);}
addEventListener('resize',resize);
updateHUD();setTimeout(()=>{const l=document.querySelector('#loading');l.style.opacity='0';setTimeout(()=>l.remove(),850);showToast('Welcome to the valley. Find your way around.');},650);
animate();
