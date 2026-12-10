// V12: one random login key per player; keep local pending changes per account.
import {request,newToken} from './api.js';
const SESSION='little-paws-v12-session';
const PREFIX='little-paws-v12-pending:';
const valid=t=>typeof t==='string'&&/^[a-f0-9]{32}$/.test(t);
export const validToken=valid;
function get(storage,k){try{return JSON.parse(storage.getItem(k));}catch{return null;}}
export function account(){const a=get(sessionStorage,SESSION);return a&&valid(a.token)&&Number.isInteger(a.revision)&&a.revision>0?a:null;}
const pending=t=>get(localStorage,PREFIX+t);
function store(a){sessionStorage.setItem(SESSION,JSON.stringify(a));}
function snapshot(s){return JSON.parse(JSON.stringify(s));}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function clearPending(t,s){const p=pending(t);if(p&&same(p.save,s))localStorage.removeItem(PREFIX+t);}
export function queueSave(save){const a=account();if(!a)return false;const s=snapshot(save);if(same(a.save,s))return true;const next={...a,save:s,dirty:true};store(next);localStorage.setItem(PREFIX+a.token,JSON.stringify({save:s,revision:a.revision}));return true;}
export async function register(save){if(account())throw Error('請先登出目前玩家');const s=snapshot(save);const previous=pendingRegistration();if(previous&&!same(previous.save,s))throw Error('上次建立尚未確認，請先使用先前的登入碼登入，或以原本相同資料重試');const token=previous?.token||newToken();
 sessionStorage.setItem('little-paws-v12-register',JSON.stringify({token,save:s}));
 let r;try{r=await request('create',{token,save:s});}catch(e){let old;try{old=await request('read',{token});}catch{throw e;}if(!same(old.save,s))throw e;r=old;}const a={token,save:s,revision:r.revision,updatedAt:r.updatedAt,dirty:false};store(a);sessionStorage.removeItem('little-paws-v12-register');return a;}
export function pendingRegistration(){return get(sessionStorage,'little-paws-v12-register');}
export async function login(token,discard=false){if(account())throw Error('請先登出目前玩家');if(!valid(token))throw Error('請輸入完整的 32 字元登入碼');const r=await request('read',{token});const p=pending(token);let a={token,save:r.save,revision:r.revision,updatedAt:r.updatedAt,dirty:false};if(p&&!same(p.save,r.save)&&!discard){if(p.revision!==r.revision)throw Error('此帳號有未同步的本機進度，但雲端已有新版本。請先確認，再選擇使用雲端版本。');a={...a,save:p.save,dirty:true};}else if(p){localStorage.removeItem(PREFIX+token);}store(a);if(pendingRegistration()?.token===token)sessionStorage.removeItem('little-paws-v12-register');return a;}
let flight=null;
export function flush(){if(flight)return flight;flight=perform().finally(()=>{flight=null;});return flight;}
async function perform(){let a=account();if(!a||!a.dirty)return a;
 while(a?.dirty){const sent=snapshot(a.save), token=a.token, rev=a.revision;let r;
 try{r=await request('update',{token,revision:rev,save:sent});}catch(err){ // recover an acknowledged write whose response was lost
   let remote;try{remote=await request('read',{token});}catch{throw err;}
   if(!same(remote.save,sent))throw err;r=remote;
 }
 const now=account();if(!now||now.token!==token)throw Error('帳號已切換');const dirty=!same(now.save,sent);a={...now,revision:r.revision,updatedAt:r.updatedAt,dirty};store(a);
 if(dirty)localStorage.setItem(PREFIX+token,JSON.stringify({save:a.save,revision:a.revision}));else clearPending(token,sent);
 }
 return a;
}
export async function logout(){await flush();sessionStorage.removeItem(SESSION);}
export async function reloadCloud(){const a=account();if(!a)throw Error('請先登入');if(flight)await flight.catch(()=>{});const r=await request('read',{token:a.token});store({...a,save:r.save,revision:r.revision,updatedAt:r.updatedAt,dirty:false});localStorage.removeItem(PREFIX+a.token);return account();}
export async function deleteAccount(){const a=await flush();if(!a)throw Error('請先登入');await request('delete',{token:a.token,revision:a.revision});localStorage.removeItem(PREFIX+a.token);sessionStorage.removeItem(SESSION);}
let timer;
export function showSync(){const el=document.getElementById('saveStatus');const a=account();if(el)el.textContent=a?.dirty?'♡ 已保存於本機，等待雲端同步':'✓ 雲端進度已同步';const badge=document.getElementById('syncBadge');if(badge)badge.textContent=a?.dirty?'☁ 同步中':'☁ 已同步';}
export function scheduleSync(){showSync();clearTimeout(timer);timer=setTimeout(async()=>{try{await flush();showSync();}catch(e){const el=document.getElementById('saveStatus');if(el)el.textContent='尚未同步：'+e.message+'（可到雲端小手帳重試）';const b=document.getElementById('syncBadge');if(b)b.textContent='☁ 待同步';}},900);}
