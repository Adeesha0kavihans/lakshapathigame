import {db,collection,getDocs,doc,setDoc,deleteDoc} from "./firebase.js";

export const ADMIN="adeeshakavihansa12@gmail.com";
const CONTACT="https://t.me/HansaForge", MAX=20;
const $=id=>document.getElementById(id);
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
const btn=(text,fn,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const safe=u=>/^https:\/\//i.test(u);
const open=u=>window.open(u,'_blank','noopener,noreferrer');
const load=async()=>(await getDocs(collection(db,'ads'))).docs.map(d=>({id:d.id,...d.data()}));

// ads session එකකට එක පාරක් පමණක් read කරයි (Firestore cost අඩු කිරීමට)
let cache=null;
const cachedAds=()=>cache??=load().catch(e=>{cache=null;throw e});

/* ---------- ක්‍රීඩකයාට දැන්වීම් පෙන්වීම ---------- */
export async function showAds(){
  const back=el('div','','adback'),card=el('div','','adcard');
  back.append(card);document.body.append(back);
  const screens=[...document.querySelectorAll('.screen')];
  screens.forEach(s=>s.inert=true);
  const dots=el('div','','dots');dots.append(el('i'),el('i'),el('i'));
  card.append(dots,el('p','කෙටි විරාමයක්…'));
  const [ads]=await Promise.all([
    Promise.race([cachedAds(),new Promise((_,no)=>setTimeout(no,8000))]).catch(e=>{console.warn(e);return[]}),
    new Promise(r=>setTimeout(r,3000))
  ]);
  const pick=ads.map(a=>[Math.random(),a]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(x=>x[1]);
  for(const [i,a] of pick.entries())await new Promise(done=>{
    let left=5,t;
    const close=btn('',()=>{clearInterval(t);done()});
    const paint=()=>{close.disabled=left>0;close.textContent=left>0?`Close (${left})`:'✕ Close'};
    card.replaceChildren(el('small',`දැන්වීම ${i+1}/${pick.length}`),el('h2',a.topic),el('p',a.desc,'addesc'));
    if(a.show&&safe(a.link))card.append(btn(a.btnText,()=>open(a.link),'gold'));
    card.append(close);paint();
    t=setInterval(()=>{left--;paint();if(!left)clearInterval(t)},1000);
  });
  await new Promise(done=>{
    card.replaceChildren(
      el('p',pick.length?'For more details':'මේ අවස්ථාවේ කිසිදු දැන්වීමක් නොමැත'),
      btn('Contact us',()=>open(CONTACT),'gold'),
      btn('ඉදිරියට ▶',done));
  });
  back.remove();screens.forEach(s=>s.inert=false);
}

/* ---------- Admin panel ---------- */
export async function openAdmin(go){
  go('admin');
  const root=$('adminBody');
  root.replaceChildren(el('p','Load වෙමින්…'));
  let ads;
  try{ads=await load();cache=Promise.resolve([...ads])}catch(e){root.replaceChildren(el('p','Load කළ නොහැක: '+e.code));return}
  ads.sort((a,b)=>a.id-b.id);
  let editing=null;
  const field=(label,input)=>{const l=el('label',label);l.append(input);return l};
  const input=(max,type='text')=>{const i=el('input');i.type=type;i.maxLength=max;return i};
  const topic=input(80),desc=el('textarea'),show=el('input'),text=input(30),link=input(500,'url');
  desc.maxLength=400;desc.rows=3;show.type='checkbox';
  const extra=el('div','','form');
  extra.append(field('Button text',text),field('Button එබූ විට open වන link (https://)',link));
  extra.hidden=true;
  show.onchange=()=>extra.hidden=!show.checked;
  const showRow=el('label');showRow.append(show,' Button පෙන්වන්න');
  const fill=a=>{
    editing=a?.id??null;
    topic.value=a?.topic??'';desc.value=a?.desc??'';show.checked=!!a?.show;
    text.value=a?.btnText??'';link.value=a?.link??'';extra.hidden=!show.checked;
    save.textContent=a?'වෙනස්කම් සුරකින්න':'Ad එක Add කරන්න';
  };
  const save=btn('',async()=>{
    const ad={topic:topic.value.trim(),desc:desc.value.trim(),show:show.checked,
      btnText:show.checked?text.value.trim():'',link:show.checked?link.value.trim():''};
    if(!ad.topic||!ad.desc)return alert('Topic සහ description දෙකම පුරවන්න.');
    if(ad.show&&(!ad.btnText||!safe(ad.link)))return alert('Button text සහ https:// link එකක් දෙන්න.');
    const id=editing??Array.from({length:MAX},(_,i)=>String(i+1)).find(i=>!ads.some(a=>a.id===i));
    if(!id)return alert('උපරිම Ads 20 පිරී ඇත.');
    save.disabled=true;
    try{await setDoc(doc(db,'ads',id),ad);openAdmin(go)}
    catch(e){save.disabled=false;alert('සුරැකීම අසාර්ථකයි: '+e.code)}
  },'gold');
  root.replaceChildren(el('p',`Ads ${ads.length}/${MAX}`),field('Ad topic',topic),field('Ad description',desc),showRow,extra,save,btn('Form එක clear කරන්න',()=>fill()));
  for(const a of ads){
    const row=el('div','','adrow');
    row.append(el('b',a.topic),btn('Edit',()=>{fill(a);topic.focus()}),btn('Delete',async()=>{
      if(!confirm(`"${a.topic}" මකන්නද?`))return;
      try{await deleteDoc(doc(db,'ads',a.id));openAdmin(go)}catch(e){alert('මැකීම අසාර්ථකයි: '+e.code)}
    }));
    root.append(row);
  }
  fill();
}
