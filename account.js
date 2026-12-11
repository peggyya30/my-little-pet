// V18: signed sessions and compatible legacy saves; pending changes per account.
import {request} from './api.js';
import {passwordProof,checkCredentials,normalizeUsername} from './auth18.js';
const SESSION='little-paws-v12-session';
const PREFIX='little-paws-v12-pending:';
const legacy=t=>typeof t==='string'&&/^[a-f0-9]{32}$/.test(t);
const valid=t=>legacy(t)||(typeof t==='string'&&/^v18\.[a-f0-9]{64}\.\d{13}\.[a-f0-9]{64}$/.test(t));
const pendingKey=t=>PREFIX+(legacy(t)?t:'id:'+t.split('.')[1]);
export const validToken=valid;
function get(storage,k){try{return JSON.parse(storage.getItem(k));}catch{return null;}}
export function account(){const a=get(sessionStorage,SESSION);return a&&valid(a.token)&&Number.isInteger(a.revision)&&a.revision>0?a:null;}
const pending=t=>get(localStorage,pendingKey(t));
function store(a){sessionStorage.setItem(SESSION,JSON.stringify(a));}
function snapshot(s){return JSON.parse(JSON.stringify(s));}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function clearPending(t,s){const p=pending(t);if(p&&same(p.save,s))localStorage.removeItem(pendingKey(t));}
export function queueSave(save){const a=account();if(!a)return false;const s=snapshot(save);if(same(a.save,s))return true;const next={...a,save:s,dirty:true};store(next);localStorage.setItem(pendingKey(a.token),JSON.stringify({save:s,revision:a.revision}));return true;}
async function require18(){const r=await request('ping');if(Number(r.version)<18)throw Error('後端仍是舊版本，請先更新 Apps Script 並部署 V18');}
function accept(r,token,discard=false){if(!valid(token)||!r.save||!Number.isInteger(r.revision)||r.revision<1)throw Error('雲端登入回傳不完整');const p=pending(token);let a={token,username:r.username||'',save:r.save,revision:r.revision,updatedAt:r.updatedAt,dirty:false};if(p&&!same(p.save,r.save)&&!discard){if(p.revision!==r.revision)throw Error('此帳號有未同步的本機進度，但雲端已有新版本。請確認後選擇讀取雲端版本。');a={...a,save:p.save,dirty:true};}else if(p)localStorage.removeItem(pendingKey(token));store(a);return a;}
export async function register(save,name,password,confirmation){if(account())throw Error('請先登出目前玩家');const username=checkCredentials(name,password,confirmation);await require18();const proof=await passwordProof(username,password);const r=await request('register18',{username,proof,save:snapshot(save)});return accept(r,r.token);}
export async function login(token,discard=false){if(account())throw Error('請先登出目前玩家');if(!legacy(token))throw Error('請輸入原本完整的32碼登入碼');const r=await request('read',{token});return accept(r,token,discard);}
export async function loginPassword(name,password,discard=false){if(account())throw Error('請先登出目前玩家');const username=normalizeUsername(name);await require18();const proof=await passwordProof(username,password);const r=await request('login18',{username,proof});return accept(r,r.token,discard);}
export async function upgrade(name,password,confirmation){const a=await flush();if(!a||!legacy(a.token))throw Error('請先以舊登入碼登入');const username=checkCredentials(name,password,confirmation);await require18();const proof=await passwordProof(username,password);const r=await request('upgrade18',{username,proof,token:a.token,revision:a.revision});const next=accept(r,r.token);localStorage.removeItem(pendingKey(a.token));return next;}
// If cloud is unreachable or the session expired, leave locally without losing queued progress.
export function leaveLocally(){sessionStorage.removeItem(SESSION);}
let flight=null;
export function flush(){if(flight)return flight;flight=perform().finally(()=>{flight=null;});return flight;}
async function perform(){let a=account();if(!a||!a.dirty)return a;
 while(a?.dirty){const sent=snapshot(a.save), token=a.token, rev=a.revision;let r;
 try{r=await request('update',{token,revision:rev,save:sent});}catch(err){ // recover an acknowledged write whose response was lost
   let remote;try{remote=await request('read',{token});}catch{throw err;}
   if(!same(remote.save,sent))throw err;r=remote;
 }
 const now=account();if(!now||now.token!==token)throw Error('帳號已切換');const dirty=!same(now.save,sent);a={...now,revision:r.revision,updatedAt:r.updatedAt,dirty};store(a);
 if(dirty)localStorage.setItem(pendingKey(token),JSON.stringify({save:a.save,revision:a.revision}));else clearPending(token,sent);
 }
 return a;
}
export async function logout(){await flush();sessionStorage.removeItem(SESSION);}
export async function reloadCloud(){const a=account();if(!a)throw Error('請先登入');if(flight)await flight.catch(()=>{});const r=await request('read',{token:a.token});store({...a,save:r.save,revision:r.revision,updatedAt:r.updatedAt,dirty:false});localStorage.removeItem(pendingKey(a.token));return account();}
export async function deleteAccount(){const a=await flush();if(!a)throw Error('請先登入');await request('delete',{token:a.token,revision:a.revision});localStorage.removeItem(pendingKey(a.token));sessionStorage.removeItem(SESSION);}
let timer;
export function showSync(){const el=document.getElementById('saveStatus');const a=account();if(el)el.textContent=a?.dirty?'♡ 已保存於本機，等待雲端同步':'✓ 雲端進度已同步';const badge=document.getElementById('syncBadge');if(badge)badge.textContent=a?.dirty?'☁ 同步中':'☁ 已同步';}
export function scheduleSync(){showSync();clearTimeout(timer);timer=setTimeout(async()=>{try{await flush();showSync();}catch(e){const el=document.getElementById('saveStatus');if(el)el.textContent='尚未同步：'+e.message+'（可到雲端小手帳重試）';const b=document.getElementById('syncBadge');if(b)b.textContent='☁ 待同步';}},900);}
