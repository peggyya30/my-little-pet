import {readSave,writeSave,validateSave,cats} from './save.js';
import {configured,request,newToken} from './api.js';
import {sprite} from './wardrobe.js';
const $=id=>document.getElementById(id), KEY='little-paws-cloud-v11';
let cred=null,busy=false;
try{const c=JSON.parse(localStorage.getItem(KEY));if(c&&/^[a-f0-9]{32}$/.test(c.token))cred=c;}catch{}
function store(c){localStorage.setItem(KEY,JSON.stringify(c));cred=c;}
function say(t){$('cloudStatus').textContent=t;}
function render(){const p=readSave();$('localSummary').textContent=p?`${p.name} · ${cats[p.type].label} · Lv. ${Math.floor(p.state.exp/100)+1}`:'尚未領養小貓';$('petPreview').hidden=!p;if(p)$('petPreview').src=sprite(p.type,p.progress.outfit);$('back').href=p?'pet.html':'index.html';$('connection').textContent=configured()?'已設定 API，請測試連線':'尚未設定 Google Apps Script 網址';$('secret').value=cred?.token||'';$('version').textContent=cred?.revision?`已確認雲端版本 ${cred.revision}・${cred.updatedAt||''}`:cred?'尚未確認新增成功，請保留密碼；若新增曾逾時，先讀取確認。':'尚未建立雲端存檔';for(const k of ['ping','create','update','read','delete'])$(k).disabled=busy||!configured()||((k==='create')&&(!p||!!cred?.revision))||((k==='update')&&(!p||!cred?.revision))||((k==='delete')&&!cred?.revision);}
async function run(fn){if(busy)return;busy=true;render();say('正在與雲端連線…');try{await fn();}catch(e){say(e.message||'操作失敗');}finally{busy=false;render();}}
$('ping').onclick=()=>run(async()=>{await request('ping');say('✓ API 連線成功！接著新增一筆存檔。');});
$('create').onclick=()=>run(async()=>{const p=readSave();if(!p)throw Error('請先領養小貓');if(!cred)store({token:newToken(),revision:0});const r=await request('create',{token:cred.token,save:p});store({...cred,revision:r.revision,updatedAt:r.updatedAt});say('✓ Create 成功！請複製並私下保存存檔密碼。');});
$('update').onclick=()=>run(async()=>{const p=readSave();if(!p||!cred?.revision)throw Error('尚未建立存檔');const r=await request('update',{token:cred.token,revision:cred.revision,save:p});store({...cred,revision:r.revision,updatedAt:r.updatedAt});say('✓ Update 成功！最新遊戲進度已寫入 Google Sheets。');});
$('read').onclick=()=>{const token=$('restoreCode').value.trim().toLowerCase()||cred?.token;if(!token||!/^[a-f0-9]{32}$/.test(token)){say('請輸入 32 字元的存檔密碼。');return;}if(readSave()&&!confirm('讀取雲端會覆蓋此瀏覽器目前的遊戲進度，確定嗎？'))return;run(async()=>{const r=await request('read',{token});const p=validateSave(r.save);if(!p||!writeSave(p))throw Error('讀取資料成功，但本機存檔無法寫入。');store({token,revision:r.revision,updatedAt:r.updatedAt});$('restoreCode').value='';say('✓ Read 成功！按返回遊戲查看已恢復的貓咪。');});};
$('delete').onclick=()=>{if(!cred?.revision||!confirm('確定永久刪除這筆雲端存檔？本機遊戲仍保留。'))return;run(async()=>{await request('delete',{token:cred.token,revision:cred.revision});store(null);say('✓ Delete 成功！雲端紀錄已刪除，本機進度仍保留。');});};
$('showCode').onclick=()=>{$('secret').type=$('secret').type==='password'?'text':'password';$('showCode').textContent=$('secret').type==='password'?'顯示':'隱藏';};
$('copyCode').onclick=async()=>{if(!cred?.token){say('請先建立雲端存檔');return;}try{await navigator.clipboard.writeText(cred.token);say('已複製存檔密碼，請勿公開。');}catch{$('secret').type='text';$('secret').select();say('請按 Ctrl+C 複製密碼。');}};
render();say('本機遊戲不受雲端連線影響；請玩完後手動更新雲端存檔。');
