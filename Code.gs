// 貓咪小日子 V11：Google Sheets 雲端存檔 API
const HEADERS = ['save_id_hash','pet_name','pet_type','level','coins','food','mood','clean','energy','save_json','revision','created_at','updated_at'];
// 在 Apps Script 編輯器手動執行一次（必須從試算表的「擴充功能」開啟）。
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('請從 Google 試算表開啟 Apps Script');
  let sh = ss.getSheetByName('Pets');
  if (!sh) sh = ss.insertSheet('Pets');
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS); sh.setFrozenRows(1);
    sh.getRange(1,1,1,HEADERS.length).setBackground('#e8c4b5').setFontWeight('bold');
  } else if (JSON.stringify(sh.getRange(1,1,1,HEADERS.length).getValues()[0]) !== JSON.stringify(HEADERS)) {
    throw new Error('Pets 工作表欄位不符，請使用新的試算表');
  }
  PropertiesService.getScriptProperties().setProperty('DB_ID', ss.getId());
}
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return json_({ok:true,service:'Little Paws',version:11}); }
function fail_(message) { return {ok:false,error:message}; }
function hash_(token) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,token,Utilities.Charset.UTF_8).map(b=>('0'+(b&255).toString(16)).slice(-2)).join(''); }
function valid_(s) {
  if (!s || typeof s.name !== 'string' || !s.name.trim() || Array.from(s.name.trim()).length>12 || !['orange','gray'].includes(s.type) || !s.state || !s.progress) return false;
  if (!['food','mood','clean','energy'].every(k=>Number.isInteger(s.state[k])&&s.state[k]>=0&&s.state[k]<=100)) return false;
  return Number.isInteger(s.state.exp)&&s.state.exp>=0&&s.state.exp<=999999 && Number.isInteger(s.progress.coins)&&s.progress.coins>=0&&s.progress.coins<=999999 && JSON.stringify(s).length<=30000;
}
function row_(id,s,rev,created,updated) {
  // 固定前綴避免試算表公式注入；不保存原始存檔密碼。
  return [id,'貓咪：'+s.name.trim(),s.type,Math.floor(s.state.exp/100)+1,s.progress.coins,s.state.food,s.state.mood,s.state.clean,s.state.energy,JSON.stringify(s),rev,created,updated];
}
function doPost(e) {
  let lock;
  try {
    const raw=e && e.postData && e.postData.contents;
    if (!raw || raw.length>35000) return json_(fail_('請求格式錯誤或資料過大'));
    const p=JSON.parse(raw);
    if (p.action==='ping') { const db=PropertiesService.getScriptProperties().getProperty('DB_ID'); if (!db || !SpreadsheetApp.openById(db).getSheetByName('Pets')) return json_(fail_('請先執行 setup 建立資料庫')); return doGet(); }
    if (!['create','read','update','delete'].includes(p.action) || typeof p.token!=='string' || !/^[a-f0-9]{32}$/.test(p.token)) return json_(fail_('操作或存檔密碼格式不正確'));
    if (['create','update'].includes(p.action)&&!valid_(p.save)) return json_(fail_('存檔資料格式不正確'));
    lock=LockService.getScriptLock(); lock.waitLock(10000);
    const db=PropertiesService.getScriptProperties().getProperty('DB_ID');
    if (!db) return json_(fail_('請先在 Apps Script 執行 setup'));
    const sh=SpreadsheetApp.openById(db).getSheetByName('Pets');
    if (!sh) return json_(fail_('找不到 Pets 工作表'));
    const id=hash_(p.token), last=sh.getLastRow();
    const cell=last>1?sh.getRange(2,1,last-1,1).createTextFinder(id).matchEntireCell(true).findNext():null;
    const n=cell?cell.getRow():0, now=new Date().toISOString();
    if (p.action==='create') {
      if(n) return json_(fail_('此存檔已存在，請先讀取雲端存檔'));
      sh.appendRow(row_(id,p.save,1,now,now)); SpreadsheetApp.flush();
      return json_({ok:true,revision:1,updatedAt:now});
    }
    if(!n) return json_(fail_('找不到雲端存檔，請確認存檔密碼'));
    const old=sh.getRange(n,1,1,HEADERS.length).getValues()[0], rev=Number(old[10]);
    if(p.action==='read') return json_({ok:true,save:JSON.parse(old[9]),revision:rev,updatedAt:old[12]});
    if(p.revision!==rev) return json_(fail_('雲端已有新版本，請先讀取最新存檔再操作'));
    if(p.action==='update') { sh.getRange(n,1,1,HEADERS.length).setValues([row_(id,p.save,rev+1,old[11],now)]); SpreadsheetApp.flush(); return json_({ok:true,revision:rev+1,updatedAt:now}); }
    sh.deleteRow(n); SpreadsheetApp.flush(); return json_({ok:true});
  } catch(err) { return json_(fail_('後端執行失敗，請確認部署、試算表與 Apps Script 執行紀錄')); }
  finally { if(lock && lock.hasLock()) lock.releaseLock(); }
}
