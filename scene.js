import {scheduleSync} from './account.js';
import * as THREE from 'three';
import {readSave,writeSave,initial,validName,cats} from './save.js';
import {resetProgress,care as applyCare,careBlockReason,sleepRemaining,ensureDaily} from './progress.js';
import {setupJourney} from './journey-ui.js';
const profile=readSave();
if(!profile){location.replace('index.html');throw new Error('請先領養貓咪');}
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// 1. 建立場景、相機、繪圖器。所有 3D 物件均放進 scene。
const $ = id => document.getElementById(id);
const viewport = $('viewport');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#f2e8dc');
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
const startCamera = new THREE.Vector3(8.9, 7.1, 10.8);
const target = new THREE.Vector3(0, 0.9, 0);
camera.position.copy(startCamera);
let renderer;
try {
  renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
} catch (error) {
  $('loading').textContent = '無法啟動 WebGL。請使用新版 Chrome / Edge 並開啟硬體加速。';
  throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
viewport.prepend(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(target);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 7;
controls.maxDistance = 19;
controls.minPolarAngle = Math.PI / 7;
controls.maxPolarAngle = Math.PI / 2.2;
// 限制在開放的兩側，避免轉到牆外看不到寵物。
controls.minAzimuthAngle = -0.23;
controls.maxAzimuthAngle = 1.42;
controls.update();
function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
new ResizeObserver(resize).observe(viewport);resize();
$('resetView').addEventListener('click',()=>{camera.position.copy(startCamera);controls.target.copy(target);controls.update();});

// 2. 光影：半球環境光、主日光與柔和補光。
scene.add(new THREE.HemisphereLight('#fff6e7','#d7b8b6',2.0));
const sun = new THREE.DirectionalLight('#fff2d9',3.2);
sun.position.set(-3,8,5);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-7;sun.shadow.camera.right=7;sun.shadow.camera.top=7;sun.shadow.camera.bottom=-7;
sun.shadow.camera.near=.5;sun.shadow.camera.far=25;sun.shadow.normalBias=.025;sun.shadow.bias=-.00015;sun.shadow.radius=4;
scene.add(sun);
const fill = new THREE.DirectionalLight('#fff1ed',0.65);fill.position.set(5,4,-1);scene.add(fill);

// 3. 房間建模工具。手繪風來自暖色材質、紙張細紋與不規則筆觸。
const mat=(color,map=null)=>new THREE.MeshStandardMaterial({color, map, roughness:1, metalness:0});
function mesh(geometry, material, x,y,z,parent=scene){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function box(w,h,d,x,y,z,color,parent=scene){return mesh(new THREE.BoxGeometry(w,h,d),typeof color==='string'?mat(color):color,x,y,z,parent);}
function ball(rx,ry,rz,x,y,z,color,parent=scene){const m=mesh(new THREE.SphereGeometry(1,28,20),mat(color),x,y,z,parent);m.scale.set(rx,ry,rz);return m;}
function cylinder(rt,rb,h,x,y,z,color,parent=scene){return mesh(new THREE.CylinderGeometry(rt,rb,h,40),mat(color),x,y,z,parent);}
function line(points,color,parent=scene){const g=new THREE.BufferGeometry().setFromPoints(points.map(v=>new THREE.Vector3(...v)));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color,transparent:true,opacity:.55}));parent.add(l);return l;}
function texture(draw,size=512){const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d');draw(ctx,size);const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
const paper=texture((c,s)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,s,s);let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};for(let i=0;i<9000;i++){c.fillStyle=i%2?'rgba(135,100,80,.035)':'rgba(255,255,255,.15)';c.fillRect(rnd()*s,rnd()*s,1+rnd()*3,1);}});
const wood=texture((c,s)=>{c.fillStyle='#e8cbb0';c.fillRect(0,0,s,s);for(let i=0;i<8;i++){c.fillStyle=i%2?'#e3c2a4':'#efd4ba';c.fillRect(i*64,0,64,s);c.strokeStyle='#bc957e55';c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,s);c.stroke();for(let j=0;j<4;j++){let x=i*64+12+j*10;c.strokeStyle='#b58b6b28';c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+10,180,x-8,340,x+3,s);c.stroke();}}});
// 地板、兩面牆、踢腳板。
box(8,.22,6.8,0,-.13,0,mat('#ffffff',wood));
box(8,3.5,.15,0,1.75,-3.4,mat('#fff3e4',paper));
box(.15,3.5,6.8,-4,1.75,0,mat('#edc9c8',paper));
box(8,.12,.11,0,.1,-3.29,'#d6ae99');box(.11,.12,6.8,-3.89,.1,0,'#d6ae99');
// 窗戶：手繪風天空、山丘、雲朵，以 Canvas 紋理畫出。
const sky=texture((c,s)=>{c.fillStyle='#cce2df';c.fillRect(0,0,s,s);c.fillStyle='#f9e8b2';c.beginPath();c.arc(386,105,52,0,Math.PI*2);c.fill();c.fillStyle='#fff9e9';for(const [x,y,r] of [[95,112,42],[145,102,52],[198,125,35],[300,62,30]]){c.beginPath();c.ellipse(x,y,r,r*.6,0,0,7);c.fill();}c.fillStyle='#b2c6a2';c.beginPath();c.moveTo(0,320);c.quadraticCurveTo(150,160,280,330);c.quadraticCurveTo(410,200,512,300);c.lineTo(512,512);c.lineTo(0,512);c.fill();c.fillStyle='#92b19a';c.beginPath();c.moveTo(0,390);c.quadraticCurveTo(270,260,512,380);c.lineTo(512,512);c.lineTo(0,512);c.fill();});
box(2.55,1.95,.12,0,2.16,-3.25,'#ba927b');box(2.36,1.76,.06,0,2.16,-3.16,mat('#ffffff',sky));box(.065,1.77,.08,0,2.16,-3.11,'#c39c86');box(2.38,.065,.08,0,2.16,-3.1,'#c39c86');box(2.76,.1,.28,0,1.16,-3.14,'#c6a18a');
// 粉紅窗簾（多條圓柱做出柔軟摺痕）。
const curtain=new THREE.Group();scene.add(curtain);
for(const side of [-1,1]){for(let i=0;i<5;i++){const x=side*(1.12+i*.115);const p=cylinder(.074,.094,1.97,x,2.16,-3.04,i%2?'#e8b8b7':'#efc7c3',curtain);p.rotation.z=side*.035;}}
const rod=cylinder(.045,.045,3.28,0,3.18,-3.02,'#a9826d');rod.rotation.z=Math.PI/2;
// 圓形地毯，套兩圈細邊線。
const rug=new THREE.Group();scene.add(rug);cylinder(1.8,1.8,.055,.2,.025,.65,'#e8b8b6',rug);cylinder(1.61,1.61,.059,.2,.03,.65,'#f3d5cd',rug);cylinder(1.48,1.48,.062,.2,.035,.65,'#edc5c2',rug);
// 寵物床：橢圓形墊子和環狀靠背。
const bed=new THREE.Group();bed.position.set(-2.45,0,.15);scene.add(bed);
ball(.91,.23,.72,0,.22,0,'#c99599',bed);ball(.79,.14,.61,0,.38,0,'#f5dbd0',bed);
for(let i=0;i<14;i++){let a=(i/13)*Math.PI*1.64+.25;ball(.22,.21,.19,Math.cos(a)*.76,.39,Math.sin(a)*.60,'#e5b1b5',bed);}
ball(.34,.12,.26,-.11,.48,-.2,'#fff3de',bed);
// 初始紙箱小窩；買床之後才切換為柔軟小床。
const cardboard=new THREE.Group();cardboard.position.copy(bed.position);scene.add(cardboard);
box(1.5,.08,1.12,0,.05,0,'#c7a27c',cardboard);box(1.5,.43,.08,0,.24,-.54,'#d5b38e',cardboard);box(.08,.43,1.12,-.71,.24,0,'#d8b894',cardboard);box(.08,.43,1.12,.71,.24,0,'#d8b894',cardboard);box(1.5,.18,.08,0,.13,.54,'#d5b38e',cardboard);box(1.25,.07,.93,0,.12,0,'#f6e5d1',cardboard);
// 小櫃、書本、檯燈。
box(1.65,.92,.7,2.65,.48,-2.66,'#c49b80');box(1.77,.12,.8,2.65,1,-2.66,'#dbb69b');
for(let i=0;i<2;i++){box(1.46,.32,.045,2.65,.29+i*.39,-2.28,'#e1bfa4');ball(.07,.035,.035,2.65,.29+i*.39,-2.23,'#9e7964');}
for(let i=0;i<4;i++){let b=box(.14,.43+i*.045,.27,2.15+i*.155,1.26+i*.022,-2.7,['#b8c7a6','#e5b7b4','#ddc6a0','#a9c1c4'][i]);b.rotation.z=(i-1)*.04;}
cylinder(.19,.23,.08,3.13,1.09,-2.66,'#b38d75');cylinder(.04,.04,.55,3.13,1.39,-2.66,'#b38d75');cylinder(.22,.38,.43,3.13,1.75,-2.66,'#f9e5ba');
// 植物與畫框。
const plant=new THREE.Group();plant.position.set(-2.92,0,-2.45);scene.add(plant);cylinder(.28,.21,.52,0,.26,0,'#c58e77',plant);cylinder(.26,.26,.035,0,.53,0,'#8f7059',plant);for(let i=0;i<7;i++){let a=i*2.4;let x=Math.cos(a)*.28,z=Math.sin(a)*.28,y=.78+i*.085;const leaf=ball(.17,.36,.08,x,y,z,i%2?'#8ea782':'#b0be91',plant);leaf.rotation.z=-x*1.9;leaf.rotation.y=a;line([[0,.51,0],[x,y,z]],'#6d8a63',plant);}
const frame=new THREE.Group();frame.position.set(-3.89,2.15,-.8);frame.rotation.y=Math.PI/2;scene.add(frame);box(1.05,1.12,.055,0,0,0,'#b88d76',frame);box(.93,1,.065,0,0,.02,'#fff1da',frame);ball(.16,.13,.015,0,-.12,.065,'#dca5a2',frame);for(let i=0;i<4;i++)ball(.061,.075,.015,-.2+i*.13,.08+Math.sin(i*Math.PI/3)*.07,.065,'#dca5a2',frame);
// 飼料碗、毛線球：在操作時作為情境道具。
const bowl=new THREE.Group();bowl.position.set(.25,.055,2.03);scene.add(bowl);cylinder(.34,.25,.19,0,.1,0,'#a6b99a',bowl);cylinder(.28,.28,.035,0,.205,0,'#927259',bowl);for(let i=0;i<10;i++){let a=i*2.4,r=.06+.15*(i%3)/2;ball(.055,.028,.05,Math.cos(a)*r,.24,Math.sin(a)*r,'#c69464',bowl);}
const yarn=new THREE.Group();yarn.position.set(1.85,.25,1.55);scene.add(yarn);ball(.25,.25,.25,0,0,0,'#d99da8',yarn);for(let i=0;i<4;i++){const t=mesh(new THREE.TorusGeometry(.242,.009,8,40),mat('#ba8294'),0,0,0,yarn);t.rotation.set(i*.55,i*.8,0);}
// 地面附近的手繪裝飾線。
for(let i=0;i<7;i++)line([[-3.65+i*1.07,.006,2.85],[-3.3+i*1.07,.006,2.9]],'#af8a75');

// 4. 載入 GLB。若檔案缺失或格式錯誤，保留內建幾何小貓。
const pet=new THREE.Group();pet.position.set(.2,.065,.55);scene.add(pet);
const body=new THREE.Group();pet.add(body);
function fallbackCat(){const g=new THREE.Group();const orange=profile.type==='gray'?'#aab3bc':'#e7a26b',cream='#fff0d5';ball(.53,.43,.59,0,.49,-.1,orange,g);ball(.64,.52,.52,0,1.1,.19,orange,g);for(const s of [-1,1]){const ear=mesh(new THREE.ConeGeometry(.23,.48,24),mat(orange),s*.36,1.64,.18,g);ear.rotation.z=-s*.17;ball(.1,.13,.04,s*.35,1.56,.27,'#dda19f',g);ball(.24,.17,.29,s*.27,.18,.43,cream,g);ball(.25,.17,.10,s*.14,.99,.65,cream,g);ball(.07,.10,.035,s*.25,1.19,.67,'#563f36',g);ball(.08,.04,.025,s*.42,1.045,.56,'#dda19f',g);}ball(.065,.045,.024,0,1.05,.76,'#c98787',g);for(let i=0;i<6;i++)ball(.14,.15,.14,.42+i*.065,.35+i*.11,-.5+i*.04,orange,g);return g;}
const backup=fallbackCat();body.add(backup);
$('modelStatus').textContent='內建貓咪預覽';
const loader=new GLTFLoader();
loader.load('./models/'+cats[profile.type].file,gltf=>{const model=gltf.scene;const bounds=new THREE.Box3().setFromObject(model);const size=bounds.getSize(new THREE.Vector3());if(!Number.isFinite(size.y)||size.y<.001)return;model.scale.setScalar(1.88/size.y);const adjusted=new THREE.Box3().setFromObject(model);const center=adjusted.getCenter(new THREE.Vector3());model.position.set(-center.x,-adjusted.min.y,-center.z);model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});body.remove(backup);body.add(model);$('modelStatus').textContent='✓ '+cats[profile.type].label+'已載入';},undefined,()=>{$('modelStatus').textContent='使用內建貓咪（GLB 未載入）';});

// 5. 寵物數值、七日任務、商店與本機存檔。
let state={...profile.state},progress=profile.progress;
let active=null,start=0;
const buttons=[...document.querySelectorAll('[data-action]')];
function renderName(){ $('petName').textContent=profile.name;$('roomTitle').textContent=profile.name+'的小房間';$('daytag').textContent='☀ '+profile.name+'的日常';$('petType').textContent=cats[profile.type].label;$('renameInput').value=profile.name;}
function persist(){ if(writeSave({...profile,state,progress}))scheduleSync();else $('saveStatus').textContent='儲存失敗，請檢查瀏覽器設定';}
$('renameButton').addEventListener('click',()=>{const name=$('renameInput').value.trim();if(!validName(name)){$('saveStatus').textContent='請輸入1～12個字的名字。';return;}profile.name=name;renderName();persist();});
const statInfo=[['food','🍙 飽食度','#dcb478'],['mood','♡ 心情','#dfa2aa'],['clean','🫧 清潔度','#9cbec5'],['energy','☀ 體力','#a9bf92']];
$('stats').innerHTML=statInfo.map(([k,n,c])=>`<div><div class="statline"><span>${n}</span><b id="${k}Text"></b></div><div class="bar" style="--fill:${c}"><i id="${k}Bar"></i></div></div>`).join('');
function renderStats(){for(const [k] of statInfo){$(`${k}Text`).textContent=`${state[k]} / 100`;$(`${k}Bar`).style.width=`${state[k]}%`;}const exp=state.exp%100;$('xpText').textContent=`${exp} / 100`;$('xpBar').style.width=`${exp}%`;$('level').textContent=`Lv. ${Math.floor(state.exp/100)+1}`;}
function renderFurniture(){bed.visible=progress.owned.bed;cardboard.visible=!bed.visible;rug.visible=progress.owned.rug;plant.visible=progress.owned.plant;yarn.visible=progress.owned.yarn;}
function commit(){ensureDaily(progress);renderStats();renderFurniture();persist();journey.render();renderCare();}
const journey=setupJourney(()=>({g:progress,s:state}),commit,()=>!!active);
function renderCare(){buttons.forEach(b=>{b.disabled=!!active||!!careBlockReason(progress,b.dataset.action);});document.querySelector('[data-action=play] small').textContent=progress.owned.yarn?'心情 +25 · EXP +15':'先購買毛線球';document.querySelector('[data-action=sleep] small').textContent=`剩 ${sleepRemaining(progress)}/3 次 · EXP +5`;}
function lock(locked){renderCare();$('resetGame').disabled=locked;journey.render();}
const actions={feed:{delta:{food:20,exp:10},main:'food',msg:'好好吃！謝謝主人準備點心。',icons:['♡','🍙','✦'],duration:2.4},bath:{delta:{clean:30,exp:10},main:'clean',msg:'泡泡好多，洗得香香的！',icons:['🫧','○','✧'],duration:2.5},play:{delta:{mood:25,energy:-15,food:-5,clean:-5,exp:15},main:'mood',msg:'和主人一起玩，最開心了！',icons:['♡','✦','🌸'],duration:2.4},sleep:{delta:{energy:35,food:-5},main:'energy',msg:'呼嚕……在陽光下睡個午覺。',icons:['Z','z','☾'],duration:3.2}};
function particles(icons){const root=$('effect');root.replaceChildren();for(let i=0;i<7;i++){const el=document.createElement('span');el.className='particle';el.textContent=icons[i%icons.length];el.style.setProperty('--dx',`${(i-3)*25}px`);el.style.setProperty('--delay',`${i*.10}s`);root.append(el);}}

function playAnimation(action){const a=actions[action];if(active||!a)return;const before=Math.floor(state.exp/100);const err=applyCare(progress,state,action);if(err){$('message').textContent=err;return;}active=action;start=performance.now()/1000;commit();$('message').textContent=a.msg+(Math.floor(state.exp/100)>before?' ✨ 升級了！':'');lock(true);particles(a.icons);}
buttons.forEach(b=>b.addEventListener('click',()=>playAnimation(b.dataset.action)));
$('resetGame').textContent='重置遊戲進度';
$('resetGame').addEventListener('click',()=>{if(!confirm('確定重置遊戲進度？金幣、家具及照顧數值將重置，名字、品種及今日遊玩限制保留。'))return;state={...initial};progress=resetProgress(progress);journey.restart();commit();$('message').textContent='新的一天開始了，歡迎回家！';});
window.playAnimation=playAnimation;
renderName();commit();lock(false);$('resetView').disabled=false;$('loading').hidden=true;

// 6. 動畫迴圈。使用整體位置、旋轉與縮放，不要求模型有骨架。
renderer.setAnimationLoop(()=>{const now=performance.now()/1000;let t=active?now-start:0;
  pet.position.set(.2,.065,.55);pet.rotation.set(0,0,0);body.scale.set(1,1,1);body.rotation.set(0,0,0);yarn.rotation.set(0,0,0);
  if(!active){body.scale.set(1+.009*Math.sin(now*2.2),1+.018*Math.sin(now*2.2),1+.009*Math.sin(now*2.2));}
  else if(t>=actions[active].duration){active=null;lock(false);$('effect').replaceChildren();}
  else if(active==='feed'){body.rotation.x=.24*Math.sin(Math.PI*Math.min(t/.45,1)/2)*(.78+.22*Math.sin(t*10));pet.position.z+=.20*Math.sin(Math.PI*t/actions.feed.duration);}
  else if(active==='bath'){body.rotation.z=.10*Math.sin(t*12);body.scale.set(1+.035*Math.sin(t*12),1-.045*Math.sin(t*12),1);}
  else if(active==='play'){pet.position.y+=.55*Math.abs(Math.sin(t*4.5));body.rotation.z=.13*Math.sin(t*7);yarn.rotation.x=t*3;}
  else if(active==='sleep'){const f=Math.sin(Math.PI*Math.min(1,t/actions.sleep.duration));body.scale.set(1+.16*f,1-.28*f+.014*Math.sin(t*4),1+.10*f);body.rotation.z=.12*f;}
  controls.update();renderer.render(scene,camera);
});

window.addEventListener("focus",()=>{if(ensureDaily(progress))commit();});setInterval(()=>{if(ensureDaily(progress))commit();},30000);

window.addEventListener("online",scheduleSync);window.addEventListener("focus",scheduleSync);
