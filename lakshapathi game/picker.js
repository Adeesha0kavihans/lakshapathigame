import {BANK} from "./questions.js";
const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);

/* ප්‍රශ්න 15 තේරීමේ algorithm එක. ප්‍රතිඵලය: [ප්‍රශ්නය, නිවැරදි, වැරදි 3] */
export function pickQuestions(cats){
  let seen=[];
  try{seen=JSON.parse(localStorage.getItem('seen'))||[]}catch{}
  const used=new Set();
  const take=(n,ok)=>{
    // කලින් නොඇසූ ප්‍රශ්න වලට මුල් තැන
    const p=mix(BANK.filter(q=>!used.has(q[0])&&ok(q))).sort((a,b)=>seen.includes(a[0])-seen.includes(b[0])).slice(0,n);
    p.forEach(q=>used.add(q[0]));return p;
  };
  const g=name=>q=>q[1]===name;
  const mine=q=>q[7]?.some(t=>cats.includes(t));
  // 1-5: සාහිත්‍යය 2, සංගීතය 1, ක්‍රීඩා 2
  const t1=mix([...take(2,g('lit')),...take(1,g('music')),...take(2,g('sport'))]);
  // 6-10: වෘත්තියට අදාළ 2, ඉතිරිය සාමාන්‍ය/තාක්ෂණ/විද්‍යා
  const job=take(2,mine);
  const t2=mix([...job,...take(5-job.length,g('gen'))]);
  // 11-15: ගණිත 2, දීර්ඝ සාමාන්‍ය දැනුම 3
  const t3=mix([...take(2,g('math')),...take(3,g('long'))]);
  try{localStorage.setItem('seen',JSON.stringify([...used,...seen.filter(i=>!used.has(i))].slice(0,90)))}catch{}
  return [...t1,...t2,...t3].map(q=>q.slice(2,7));
}
