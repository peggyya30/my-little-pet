// V13 original local audio; settings are device preferences, not account data.
const KEY='little-paws-audio-v13';
let prefs={music:true,effects:true,volume:0.32};try{const p=JSON.parse(localStorage.getItem(KEY));if(p){prefs.music=p.music!==false;prefs.effects=p.effects!==false;if(Number.isFinite(p.volume))prefs.volume=Math.min(1,Math.max(0,p.volume));}}catch{}
const music=new Audio(new URL('./pet-bgm.mp3',import.meta.url));music.loop=true;music.preload='none';
const meow=new Audio(new URL('./pet-meow.mp3',import.meta.url));meow.preload='auto';
let unlocked=false;
const $=id=>document.getElementById(id);
function update(){music.volume=prefs.volume*.55;meow.volume=prefs.volume;const b=$('musicToggle');if(b){b.setAttribute('aria-pressed',String(prefs.music));b.setAttribute('aria-label',prefs.music?'關閉背景音樂':'開啟背景音樂');b.innerHTML=prefs.music?'♫ <span class="sound-word">音樂開</span>':'♪ <span class="sound-word">音樂關</span>';}if($('musicEnabled'))$('musicEnabled').checked=prefs.music;if($('effectsEnabled'))$('effectsEnabled').checked=prefs.effects;if($('audioVolume'))$('audioVolume').value=String(Math.round(prefs.volume*100));}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch{}update();}
function start(){if(unlocked&&prefs.music&&!document.hidden)music.play().catch(()=>{});else music.pause();}
function unlock(){if(unlocked)return;unlocked=true;start();}
export function playMeow(){unlock();if(!prefs.effects)return;meow.currentTime=0;meow.play().catch(()=>{});}
export function setupAudio(){update();document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});$('musicToggle')?.addEventListener('click',()=>{prefs.music=!prefs.music;unlocked=true;save();start();});$('musicEnabled')?.addEventListener('change',e=>{prefs.music=e.target.checked;unlocked=true;save();start();});$('effectsEnabled')?.addEventListener('change',e=>{prefs.effects=e.target.checked;if(!prefs.effects)meow.pause();save();});$('audioVolume')?.addEventListener('input',e=>{prefs.volume=Number(e.target.value)/100;save();});document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();meow.pause();}else start();});window.addEventListener('pagehide',()=>{music.pause();meow.pause();});}
