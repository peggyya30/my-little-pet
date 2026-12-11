import {account,register,login,loginPassword} from './account.js';
import {configured} from './api.js';
import {readSave,readLegacySave,validateSave,initial,validName,cats} from './save.js';
import {fresh} from './progress.js';
import {sprite} from './wardrobe.js';
const $=id=>document.getElementById(id);let busy=false;
const say=t=>$('entryStatus').textContent=t;
function tab(create){$('loginPanel').hidden=create;$('createPanel').hidden=!create;$('loginTab').setAttribute('aria-pressed',String(!create));$('createTab').setAttribute('aria-pressed',String(create));}
function render(){const a=account(),p=readSave();$('logged').hidden=!p;$('guest').hidden=!!p;$('configNote').textContent=configured()?'每位玩家都有獨立存檔。':'尚未設定 Google Apps Script 網址，請先設定 cloud-config.js。';if(p){$('currentName').textContent=p.name+' · '+cats[p.type].label+(a.username?' · '+a.username:' · 舊玩家');$('currentCat').src=sprite(p.type,p.progress.outfit);}else{const old=readLegacySave();$('legacy').hidden=!old;if(old)$('legacyText').textContent='發現舊版小貓：'+old.name;}}
function toggleBusy(){document.querySelectorAll('form button[type="submit"],#importLegacy,#loginTab,#createTab').forEach(b=>b.disabled=busy||!configured());}
async function run(fn){if(busy)return;busy=true;toggleBusy();say('正在連接雲端…');try{await fn();}catch(e){say(e.message);}finally{busy=false;toggleBusy();}}
async function create(p){const s=validateSave(p);if(!s)throw Error('小貓資料不正確');const a=await register(s,$('newName').value,$('newPassword').value,$('confirmPassword').value);$('newPassword').value=$('confirmPassword').value='';$('guest').hidden=true;$('logged').hidden=true;$('welcome').hidden=false;$('newAccountLabel').textContent=a.username;say('✓ 已建立獨立的雲端玩家存檔');}
$('loginTab').onclick=()=>tab(false);$('createTab').onclick=()=>tab(true);
$('loginForm').onsubmit=e=>{e.preventDefault();run(async()=>{const a=await loginPassword($('loginName').value,$('loginPassword').value,$('discard').checked);$('loginPassword').value='';if(!validateSave(a.save))throw Error('雲端存檔格式不正確');location.href='pet.html';});};
$('legacyForm').onsubmit=e=>{e.preventDefault();run(async()=>{const a=await login($('loginCode').value.trim().toLowerCase(),$('discard').checked);$('loginCode').value='';if(!validateSave(a.save))throw Error('雲端存檔格式不正確');location.href='cloud.html';});};
$('adoptForm').onsubmit=e=>{e.preventDefault();const name=$('catName').value.trim(),type=new FormData(e.currentTarget).get('type');if(!validName(name)){say('請輸入1～12個字的名字');return;}run(()=>create({name,type,state:{...initial},progress:fresh()}));};
$('importLegacy').onclick=()=>{if(confirm('將舊本機資料複製為一個新的雲端帳號？不會修改舊存檔。'))run(()=>create(readLegacySave()));};
$('enterGame').onclick=()=>location.href='pet.html';
for(const b of document.querySelectorAll('[data-reveal]'))b.onclick=()=>{const el=$(b.dataset.reveal);el.type=el.type==='password'?'text':'password';b.textContent=el.type==='password'?'顯示':'隱藏';};
render();tab(false);toggleBusy();
