import {API_URL} from './cloud-config.js';
export const configured=()=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API_URL);
export async function request(action,params={}){
 if(!configured())throw new Error('尚未設定 API：請先依照部署教學修改 cloud-config.js。');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
  const response=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action,...params}),redirect:'follow',credentials:'omit',signal:controller.signal});
  if(!response.ok)throw new Error('HTTP '+response.status+'，請檢查部署權限');
  let data;try{data=await response.json();}catch{throw new Error('回傳不是 JSON，請檢查 /exec 網址與「任何人」存取權限。');}
  if(!data.ok)throw new Error(data.error||'操作失敗');return data;
 }catch(e){if(e.name==='AbortError')throw new Error('連線逾時：操作可能已寫入，請先讀取雲端確認。');if(e instanceof TypeError)throw new Error('無法連線：請檢查網路、部署權限或瀏覽器 CORS 錯誤。');throw e;}finally{clearTimeout(timer);}
}
export function newToken(){return [...crypto.getRandomValues(new Uint8Array(16))].map(n=>n.toString(16).padStart(2,'0')).join('');}
