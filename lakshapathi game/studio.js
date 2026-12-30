import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const box=document.getElementById('stage');
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
box.append(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x08041c);
scene.fog=new THREE.Fog(0x08041c,14,28);
const camera=new THREE.PerspectiveCamera(45,2,.1,60);

scene.add(new THREE.HemisphereLight(0xaab8ff,0x1a0c3c,1.6));
const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(2,8,6);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8});scene.add(key);
for(const [c,x] of [[0x2bd9ff,-5],[0xd04bff,5]]){const l=new THREE.PointLight(c,40);l.position.set(x,3,-2);scene.add(l)}

const mats={};
const mat=c=>mats[c]??=new THREE.MeshStandardMaterial({color:c,roughness:.65});
function add(parent,geo,color,x=0,y=0,z=0){
  const m=new THREE.Mesh(geo,typeof color==='number'?mat(color):color);
  m.position.set(x,y,z);parent.add(m);return m;
}
const ball=new THREE.SphereGeometry(1,20,16);
const orb=(p,c,r,x,y,z)=>{const m=add(p,ball,c,x,y,z);m.scale.setScalar(r);return m};
const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,4,10);
const limbs={thigh:cap(.13,.45),shin:cap(.11,.5),torso:cap(.3,.45),up:cap(.09,.34),fore:cap(.075,.34)};

/* හිඳගත් 3D මිනිස් රුවක් */
function person({shirt,pants=0x222b45,skin=0xc68a62,hair=0x18100c,girl,beard,glasses}){
  const g=new THREE.Group();
  for(const s of [-1,1]){
    add(g,limbs.thigh,pants,s*.17,.95,.28).rotation.x=Math.PI/2;
    add(g,limbs.shin,pants,s*.17,.55,.58);
    add(g,new THREE.BoxGeometry(.2,.12,.38),0x0d0d12,s*.17,.18,.68);
  }
  add(g,limbs.torso,shirt,0,1.45,0).scale.z=.7;
  add(g,new THREE.CylinderGeometry(.1,.11,.18),skin,0,2.03,0);
  const head=new THREE.Group();head.position.y=2.33;g.add(head);
  orb(head,skin,.27,0,0,0);
  const top=add(head,new THREE.SphereGeometry(.29,20,12,0,Math.PI*2,0,Math.PI*.5),hair,0,.02,-.02);
  top.rotation.x=-.35;
  if(girl)add(head,cap(.2,.4),hair,0,-.2,-.16).scale.z=.6;
  for(const s of [-1,1]){
    orb(head,0x111111,.032,s*.09,.02,.255);
    orb(head,skin,.06,s*.27,0,0);
    if(glasses)add(head,new THREE.TorusGeometry(.075,.01,8,20),0x111111,s*.095,.02,.28);
  }
  orb(head,skin,.045,0,-.05,.27);
  add(head,new THREE.BoxGeometry(.1,.022,.02),0x6b2a2a,0,-.13,.245);
  if(beard)orb(head,hair,.15,0,-.18,.12).scale.set(.17,.12,.13);
  const arms=[-1,1].map(s=>{
    const a=new THREE.Group();a.position.set(s*.4,1.78,0);g.add(a);
    add(a,limbs.up,shirt,0,-.22,0);
    const f=new THREE.Group();f.position.y=-.45;a.add(f);
    add(f,limbs.fore,shirt,0,-.2,0);orb(f,skin,.09,0,-.45,0);
    a.rotation.x=-.35;f.rotation.x=-1.1;a.userData={f,s};return a;
  });
  g.traverse(o=>o.castShadow=true);
  g.userData={head,arms};scene.add(g);return g;
}

/* මැදිරිය */
const floor=add(scene,new THREE.CylinderGeometry(6,6.3,.2,64),new THREE.MeshStandardMaterial({color:0x140a40,metalness:.7,roughness:.25}),0,-.1,0);
floor.receiveShadow=true;
const glow=c=>new THREE.MeshBasicMaterial({color:c});
for(const [r,c] of [[1.2,0x8fb8ff],[3.8,0x2bd9ff],[5.9,0xd04bff]])
  add(scene,new THREE.TorusGeometry(r,.035,8,96),glow(c),0,.02,0).rotation.x=Math.PI/2;
for(let i=-6;i<=6;i++)if(i){
  const a=i*.2;add(scene,new THREE.BoxGeometry(.12,6,.12),glow(i%2?0x2bd9ff:0x7a3cff),Math.sin(a)*11,2.5,-Math.cos(a)*11);
}
const cv=document.createElement('canvas');cv.width=cv.height=512;
function drawLogo(){
  const x=cv.getContext('2d');
  x.fillStyle='#150b52';x.beginPath();x.arc(256,256,250,0,7);x.fill();
  x.strokeStyle='#8fb8ff';x.lineWidth=4;
  for(let i=0;i<12;i++){x.beginPath();x.ellipse(256,256,235,80,i*Math.PI/12,0,7);x.stroke()}
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font="700 100px Yaldevi,sans-serif";
  x.shadowColor='#000';x.shadowBlur=20;x.fillText('ලක්ෂපති',256,256);
}
drawLogo();
const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
document.fonts.load("700 100px Yaldevi",'ලක්ෂපති').then(()=>{drawLogo();tex.needsUpdate=true});
const logo=add(scene,new THREE.CircleGeometry(2,64),new THREE.MeshBasicMaterial({map:tex,transparent:true}),0,3,-5);

const host=person({shirt:0x9aa3b5,pants:0xe4e4ea,hair:0xb9b9bd,beard:true,glasses:true});
host.position.set(2.6,0,0);host.rotation.y=-1.2;
let player;
export function setPlayer(gender){
  if(player)scene.remove(player);
  const girl=gender==='girl';
  player=person({shirt:girl?0xc2417a:0x2f8f8a,girl});
  player.position.set(-2.6,0,0);player.rotation.y=1.2;
}
setPlayer('boy');
for(const s of [-1,1]){
  add(scene,new THREE.BoxGeometry(.9,.12,.8),0x1b1b24,s*2.6,.78,0);
  add(scene,new THREE.CylinderGeometry(.08,.35,.75),0x8892aa,s*2.6,.38,0);
  const desk=add(scene,new THREE.BoxGeometry(.1,.06,.8),glow(0x8fb8ff),s*1.45,1.25,.3);
  desk.rotation.z=s*.4;
  add(scene,new THREE.CylinderGeometry(.06,.2,1.25),0x8892aa,s*1.45,.62,.3);
}

/* ප්‍රේක්ෂකයෝ */
const crowd=[],colors=[0x30343f,0x7a2e3a,0x1f4e79,0x555b6e,0x3d5a40,0xd8d8e0];
for(const s of [-1,1])for(let row=0;row<3;row++)for(let i=0;i<6;i++){
  const a=s*(.42+i*.17),r=7.2+row*1.1;
  const p=person({shirt:colors[(i+row*2+s+1)%6],girl:(i+row)%3===0});
  p.position.set(Math.sin(a)*r,row*.6,-Math.cos(a)*r);
  p.rotation.y=Math.atan2(-p.position.x,-p.position.z);
  p.traverse(o=>o.castShadow=false);
  add(scene,new THREE.BoxGeometry(1.1,row*.6+.7,.9),0x1a1148,p.position.x,row*.3+.3,p.position.z).rotation.y=p.rotation.y;
  crowd.push(p);
}

/* කැමරා */
const VIEWS={
  wide:[[0,3.6,9.2],[0,1.6,-1]],
  host:[[-.1,2.3,2.2],[2.5,1.8,0]],
  me:[[.1,2.3,2.2],[-2.5,1.8,0]],
  crowd:[[1,2.8,1],[-4.5,2,-6]],
  top:[[0,7.5,7],[0,.8,-1]]
};
let view='wide',cheering=false,lift=0,fov=45;
const WIDTH={wide:.35,host:.28,me:.28,crowd:.5,top:.38};
const look=new THREE.Vector3(0,1.6,-1),to=new THREE.Vector3(),at=new THREE.Vector3();
camera.position.set(0,6,14);
export const setCam=v=>view=v;
export const setCheer=v=>cheering=v;

renderer.setAnimationLoop(ms=>{
  const w=box.clientWidth,h=box.clientHeight;
  if(!w)return;
  const t=ms/1000,size=renderer.getSize(new THREE.Vector2());
  if(size.x!==w||size.y!==h)renderer.setSize(w,h,false);
  // යට ප්‍රශ්න panel එකට ඉහළින් රූප පේන ලෙස camera එක සකසයි
  const panel=document.getElementById('panel').offsetHeight;
  lift+=(panel/2-lift)*.1;
  const tanV=Math.min(1.3,Math.max(.41*h/Math.max(h-panel,h*.35),WIDTH[view]*h/w));
  fov+=(2*Math.atan(tanV)*180/Math.PI-fov)*.08;
  camera.fov=fov;camera.aspect=w/h;
  camera.setViewOffset(w,h,0,lift,w,h);
  to.set(...VIEWS[view][0]);at.set(...VIEWS[view][1]);
  to.x+=Math.sin(t*.4)*(view==='wide'?.8:.12);
  camera.position.lerp(to,.035);look.lerp(at,.05);camera.lookAt(look);
  [host,player,...crowd].forEach((p,i)=>{
    p.userData.head.rotation.y=Math.sin(t*.7+i)*.15;
    const clap=cheering&&i>1;
    for(const a of p.userData.arms){
      const {f,s}=a.userData;
      a.rotation.x=clap?-.9:-.35;f.rotation.x=clap?-1.2:-1.1;
      a.rotation.z=clap?-s*(.25+Math.abs(Math.sin(t*14+i))*.3):0;
    }
  });
  logo.rotation.z=Math.sin(t*.5)*.05;
  renderer.render(scene,camera);
});
