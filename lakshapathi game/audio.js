const sounds={win:new Audio('cheer.mp3'),lose:new Audio('fail.mp3')};
Object.values(sounds).forEach(a=>a.preload='auto');
let on=true,unlocked=false;

export function stopSounds(){
  Object.values(sounds).forEach(a=>{a.pause();a.currentTime=0});
}
export const toggleSound=()=>{on=!on;if(!on)stopSounds();return on};

// phone browsers: button click එකකදී audio අවසර ලබාගැනීම
export function unlockSounds(){
  if(unlocked)return;
  unlocked=true;
  Object.values(sounds).forEach(a=>{
    a.muted=true;
    a.play().then(()=>{a.pause();a.currentTime=0;a.muted=false}).catch(()=>{a.muted=false;unlocked=false});
  });
}
export function sfx(kind){
  if(!on||!sounds[kind])return;
  stopSounds();
  sounds[kind].muted=false;
  sounds[kind].play().catch(e=>console.warn('sound:',e.message));
}
