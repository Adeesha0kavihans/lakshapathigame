import {showAds,openAdmin,ADMIN} from "./ads.js";
import {auth,db,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,doc,getDoc,setDoc} from "./firebase.js";
import {PRIZE,CATS} from "./questions.js";
import {pickQuestions} from "./picker.js";
import {sfx,toggleSound,unlockSounds,stopSounds} from "./audio.js";
import {setCam,setCheer,setPlayer} from "./studio.js";

const $=id=>document.getElementById(id);
const all=s=>[...document.querySelectorAll(s)];
const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const go=id=>all('.screen').forEach(s=>s.classList.toggle('on',s.id===id));
let user=null,me=null,ready=false,list=[],n=0,pick=null,locked=false,timers=[];
const later=(f,ms)=>timers.push(setTimeout(f,ms));
const stop=()=>{timers.forEach(clearTimeout);timers=[]};

$('cats').innerHTML=CATS.map(c=>`<label><input type="checkbox" value="${c}"> ${c}</label>`).join('');
all('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));

/* ගිණුම */
function refresh(){
  $('login').hidden=!!user;
  $('hello').textContent=user?(me?`ආයුබෝවන් ${me.gender==='girl'?'👧':'👦'} ${me.name}!`:'ක්‍රීඩා කිරීමට පෙර ඔබේ ගිණුම සාදන්න.'):'ක්‍රීඩා කිරීමට Google ගිණුමෙන් sign in වන්න.';
}
// sign in වෙමින් පවතින අතරතුර loader එක පෙන්වයි
function busy(v){
  $('loading').hidden=!v;$('hello').hidden=v;
  $('login').hidden=v||!!user;$('play').disabled=v;
}
async function login(){
  busy(true);
  try{await signInWithPopup(auth,new GoogleAuthProvider())}
  catch(e){busy(false);alert('Sign in අසාර්ථකයි: '+e.code)}
}
function openProfile(){
  if(!user)return login();
  $('name').value=me?.name||user.displayName?.slice(0,24)||'';
  $('bday').value=me?.bday||'';
  all('[name=gender]').forEach(r=>r.checked=r.value===me?.gender);
  all('#cats input').forEach(c=>c.checked=!!me?.cats.includes(c.value));
  go('profile');
}
onAuthStateChanged(auth,async u=>{
  $('adminBtn').hidden=u?.email!==ADMIN;
  user=u;me=null;ready=false;stop();go('home');refresh();
  busy(!!u);
  if(!u)return;
  try{const s=await getDoc(doc(db,'users',u.uid));if(user!==u)return;me=s.exists()?s.data():null}
  catch(e){busy(false);alert('ගිණුම load කළ නොහැක: '+e.code);return}
  ready=true;refresh();busy(false);if(!me)openProfile();
});
$('login').onclick=login;
$('edit').onclick=openProfile;
$('adminBtn').onclick=()=>openAdmin(go);
$('logout').onclick=()=>signOut(auth);
$('save').onclick=async()=>{
  const data={name:$('name').value.trim(),gender:document.querySelector('[name=gender]:checked')?.value,bday:$('bday').value,cats:all('#cats input:checked').map(c=>c.value)};
  if(!data.name||!data.gender||!data.bday||!data.cats.length)return alert('සියලු තොරතුරු පුරවන්න.');
  try{await setDoc(doc(db,'users',user.uid),data);me=data;ready=true;refresh();go('home')}
  catch(e){alert('සුරැකීම අසාර්ථකයි: '+e.code)}
};
$('sound').onclick=()=>{$('sound').textContent=toggleSound()?'🔊 ශබ්දය: On':'🔇 ශබ්දය: Off'};

/* ක්‍රීඩාව */
const cam=setCam;
function start(){
  if(!user)return login();
  if(!ready)return alert('ගිණුම load වෙමින් පවතී. ටිකකින් නැවත උත්සාහ කරන්න.');
  if(!me)return openProfile();
  stop();
  list=pickQuestions(me.cats);
  n=0;setPlayer(me.gender);
  go('game');show();
}
function show(){
  pick=null;locked=false;$('confirm').hidden=true;cam('wide');
  const [q,...a]=list[n];
  $('q').textContent=q;
  $('prize').textContent=`ප්‍රශ්න ${n+1}/15 | රු. ${PRIZE[n].toLocaleString()}`;
  $('opts').replaceChildren(...mix(a.slice(0,4)).map((t,i)=>{
    const b=document.createElement('button');
    b.textContent='ABCD'[i]+': '+t;b.dataset.right=t===a[0]?'1':'';
    b.onclick=()=>{
      if(locked)return;
      all('#opts button').forEach(x=>x.classList.remove('sel'));
      b.classList.add('sel');pick=b;$('confirm').hidden=false;cam('me');
    };
    return b;
  }));
}
function end(title,money){
  $('endTitle').textContent=title;
  $('endText').textContent=`${me.name}, ඔබ දිනූ මුදල: රු. ${money.toLocaleString()} (ක්‍රීඩා මුදල්)`;
  go('end');
}
$('confirm').onclick=()=>{
  if(!pick||locked)return;
  locked=true;unlockSounds();$('confirm').hidden=true;cam('host');
  later(()=>{
    const right=pick.dataset.right==='1';
    pick.classList.replace('sel',right?'ok':'no');
    if(!right)all('#opts button').find(b=>b.dataset.right).classList.add('ok');
    cam('top');sfx(right?'win':'lose');
    if(right)setCheer(true);
    later(async()=>{
      setCheer(false);
      if(!right){await showAds();return end('තරඟය අවසන්',n>=10?PRIZE[9]:n>=5?PRIZE[4]:0)}
      if(++n===15){await showAds();return end('🏆 ඔබ ලක්ෂපතියෙක්!',PRIZE[14])}
      if(n===5||n===10)await showAds();
      show();
    },right?4500:3000);
  },1500);
};
let c=0;
$('cam').onclick=()=>cam(['wide','host','me','crowd','top'][++c%5]);
$('play').onclick=start;$('again').onclick=start;
$('quit').onclick=async()=>{if(locked)return;stop();stopSounds();setCheer(false);await showAds();end('ඔබ ඉවත් වුණා',n?PRIZE[n-1]:0)};
