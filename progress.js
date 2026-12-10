import {DECOR} from './decor.js';
import {OUTFITS} from './wardrobe.js';
import {emptyLifetime,normalizeLifetime,normalizeBadges} from './achievements.js';
export const ITEMS={
  food:{name:'鮪魚罐頭',icon:'🥫',price:20,desc:'餵食時消耗 1 個'},
  soap:{name:'香香泡泡',icon:'🧴',price:10,desc:'洗澡時消耗 1 個'},
  yarn:{name:'粉嫩毛線球',icon:'🧶',price:60,desc:'陪玩必備玩具，購買一次即可重複使用'},
  bed:{name:'柔軟小床',icon:'🛏️',price:150,desc:'睡覺時額外恢復 10 體力'},
  rug:{name:'櫻花地毯',icon:'🌸',price:100,desc:'讓小家更溫馨'},
  plant:{name:'小盆栽',icon:'🪴',price:60,desc:'為房間增添綠意'},
  ...DECOR
};

export const CARE={
  feed:{delta:{food:20,exp:10},love:3,item:'food'},
  bath:{delta:{clean:30,exp:10},love:3,item:'soap'},
  play:{delta:{mood:25,energy:-15,food:-5,clean:-5,exp:15},love:5},
  sleep:{delta:{energy:35,food:-5,exp:5},love:2}
};

const countKeys=['feed','bath','play','sleep','win','buyAny'];
const int=(v,d=0,max=999999)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):d;

const DAILY_TASKS=[['feed',1,'餵食一次'],['bath',1,'洗澡一次'],['play',1,'陪玩一次']];
export function localDate(now=new Date()){return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;}
export const DAILY_LIMIT=3;
export const SLEEP_LIMIT=3;
export const furnitureCount=g=>['bed','rug','plant'].filter(k=>g.owned[k]).length;
export const sleepRemaining=g=>Math.max(0,SLEEP_LIMIT-g.counts.sleep);
export function makeDaily(){return {date:localDate(),claimed:false,tasks:DAILY_TASKS.map(t=>[...t]),plays:0,round:null,mousePlays:0,mouseRound:null,cafePlays:0,cafeRound:null};}
export function ensureDaily(g){if(g.daily?.date===localDate())return false;g.counts=Object.fromEntries(countKeys.map(k=>[k,0]));g.daily=makeDaily();return true;}

export const fresh=()=>({
  coins:200,love:10,food:3,soap:2,outfit:"none",mouseBest:0,cafeBest:0,
  owned:{bed:false,rug:false,plant:false,yarn:false,...Object.fromEntries(Object.keys(DECOR).map(k=>[k,false]))},
  counts:Object.fromEntries(countKeys.map(k=>[k,0])),
  daily:makeDaily(),lifetime:emptyLifetime(),badges:{}
});

export function normalize(g){
  const p=fresh();
  if(!g||typeof g!=='object') return p;
  for(const k of ['coins','food','soap']) p[k]=int(g[k],p[k]);
  p.love=int(g.love,10,100);p.mouseBest=int(g.mouseBest,0,30);p.cafeBest=int(g.cafeBest,0,2000);
  p.lifetime=normalizeLifetime(g);p.badges=normalizeBadges(g);
  p.outfit=typeof g.outfit==='string'&&OUTFITS.some(o=>o.id===g.outfit)?g.outfit:'none';
  for(const k of Object.keys(p.owned)) p.owned[k]=g.owned?.[k]===true;
  for(const k of countKeys) p.counts[k]=int(g.counts?.[k]);
  // Existing V5 records have no date: migrate today's counters and reward flag once.
  if(g.daily && (!g.daily.date||g.daily.date===localDate())){
    p.daily.claimed=g.daily.claimed===true;
    p.daily.plays=int(g.daily.plays,Math.min(DAILY_LIMIT,p.counts.win),DAILY_LIMIT);
    p.daily.mousePlays=int(g.daily.mousePlays,0,DAILY_LIMIT);
    p.daily.cafePlays=int(g.daily.cafePlays,0,DAILY_LIMIT);
    if(g.daily.cafeRound===p.daily.cafePlays&&p.daily.cafePlays>0)p.daily.cafeRound=p.daily.cafePlays;
    if(g.daily.mouseRound===p.daily.mousePlays&&p.daily.mousePlays>0)p.daily.mouseRound=p.daily.mousePlays;
    const r=g.daily.round;
    if(p.daily.plays>0 && validRound(r))p.daily.round={deck:[...r.deck],matched:[...r.matched],moves:int(r.moves),done:r.done===true};
  }
  else if(g.daily?.date) p.counts=Object.fromEntries(countKeys.map(k=>[k,0]));
  return p;
}

export function value(g,s,k){
  if(k==='mood')return s.mood;
  if(k==='clean')return s.clean;
  if(k==='food')return s.food;
  if(k==='energy')return s.energy;
  if(k==='love')return g.love;
  if(k==='furniture')return furnitureCount(g);
  return g.counts[k]||0;
}

export function tasks(g,s){
  ensureDaily(g);
  const list=DAILY_TASKS;
  return list.map(([k,target,label])=>({k,target,label,current:value(g,s,k),done:value(g,s,k)>=target}));
}

export function careBlockReason(g,action){
  const a=CARE[action]; if(!a) return '不明操作';
  if(a.item && g[a.item]<1) return action==='feed'?'沒有鮪魚罐頭了！請先到商店購買。':'沒有香香泡泡了！請先到商店購買。';
  if(action==='play'&&!g.owned.yarn) return '還沒有毛線球喔！先到商店買一顆吧。';
  if(action==='sleep'&&sleepRemaining(g)===0) return '今天已經睡了三次，明天再來休息吧！';
  return '';
}
export function care(g,s,action){
  ensureDaily(g);
  const blocked=careBlockReason(g,action); if(blocked)return blocked;
  const a=CARE[action];
  const delta={...a.delta};
  if(action==='sleep' && g.owned.bed) delta.energy+=10;
  if(Object.entries(delta).some(([k,v])=>v<0 && s[k]+v<0)) return '現在狀態不適合這個動作，先試試別的照顧吧。';
  for(const [k,v] of Object.entries(delta)) s[k]=Math.max(0,Math.min(k==='exp'?999999:100,s[k]+v));
  if(a.item) g[a.item]--;
  g.love=Math.min(100,g.love+a.love);
  g.counts[action]++;
  if(action in g.lifetime)g.lifetime[action]++;
  return '';
}

export function buy(g,k){
  ensureDaily(g);
  const i=ITEMS[k]; if(!i) return '找不到商品。';
  if(k in g.owned && g.owned[k]) return '這件物品已經擁有囉！';
  if(g.coins<i.price) return '金幣不足，先去遊樂園賺取金幣吧！';
  g.coins-=i.price;
  if(k in g.owned) g.owned[k]=true; else g[k]++;
  g.counts.buyAny++;
  return '';
}

const FACES=['orangeCat','grayCat','fish','yarn','bubble','moon'];
function validRound(r){return !!r&&Array.isArray(r.deck)&&r.deck.length===12&&FACES.every(k=>r.deck.filter(x=>x===k).length===2)&&Array.isArray(r.matched)&&new Set(r.matched).size===r.matched.length&&r.matched.every(i=>Number.isInteger(i)&&i>=0&&i<12)&&FACES.every(k=>[0,2].includes(r.matched.filter(i=>r.deck[i]===k).length))&&r.done===(r.matched.length===12);}
export function startRound(g){ensureDaily(g);if(g.daily.plays>=DAILY_LIMIT)return false;g.daily.plays++;g.daily.round={deck:shuffle(),matched:[],moves:0,done:false};return true;}
// A pair attempt is recorded in the persistent round; only its last correct pair awards coins/XP.
export function matchPair(g,s,a,b){ensureDaily(g);const r=g.daily.round;if(!r||r.done||a===b||![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<12&&!r.matched.includes(i)))return 'invalid';r.moves++;if(r.deck[a]!==r.deck[b])return 'miss';r.matched.push(a,b);if(r.matched.length!==12)return 'match';r.done=true;g.coins+=50;g.counts.win++;g.lifetime.win++;g.lifetime.earned+=50;s.exp=Math.min(999999,s.exp+20);return 'win';}
// Restarting the pet's progress must not grant another quota on the same day.
export function resetProgress(g){ensureDaily(g);const next=fresh();next.daily.plays=g.daily.plays;next.daily.mousePlays=g.daily.mousePlays;next.mouseBest=g.mouseBest;next.cafeBest=g.cafeBest;next.daily.cafePlays=g.daily.cafePlays;next.daily.claimed=g.daily.claimed;next.counts={...g.counts};next.lifetime={...g.lifetime};next.badges={...g.badges};return next;}


export function claimDaily(g,s){
  ensureDaily(g);
  if(g.daily?.claimed) return false;
  const list=tasks(g,s); if(!list.every(t=>t.done)) return false;
  g.coins+=100; g.lifetime.daily++;g.lifetime.earned+=100; g.love=Math.min(100,g.love+10); g.daily.claimed=true; s.exp=Math.min(999999,s.exp+20);
  return true;
}

export function shuffle(){
  const a=['orangeCat','grayCat','fish','yarn','bubble','moon','orangeCat','grayCat','fish','yarn','bubble','moon'];
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}

// Mouse game: separate daily quota, one reward per started round.
export const MOUSE_SECONDS=30;
export function startMouse(g){ensureDaily(g);if(g.daily.mousePlays>=DAILY_LIMIT)return null;g.daily.mousePlays++;g.daily.mouseRound=g.daily.mousePlays;return {date:g.daily.date,id:g.daily.mouseRound};}
function activeMouse(g,round){return !!round&&round.date===g.daily.date&&round.id===g.daily.mouseRound&&g.daily.mouseRound!==null;}
export function abandonMouse(g,round){ensureDaily(g);if(!activeMouse(g,round))return false;g.daily.mouseRound=null;return true;}
export function finishMouse(g,s,round,score){ensureDaily(g);if(!activeMouse(g,round)||!Number.isInteger(score)||score<0||score>MOUSE_SECONDS)return null;g.daily.mouseRound=null;g.mouseBest=Math.max(g.mouseBest,score);const coins=Math.min(50,score*2,999999-g.coins),exp=score===0?0:score>=15?20:10;g.coins+=coins;g.lifetime.earned+=coins;s.exp=Math.min(999999,s.exp+exp);return {coins,exp};}

// Café quota is independent. Round tokens are single-use and date-bound.
export const CAFE_SECONDS=60;
export function startCafe(g){ensureDaily(g);if(g.daily.cafePlays>=DAILY_LIMIT)return null;g.daily.cafePlays++;g.daily.cafeRound=g.daily.cafePlays;return {date:g.daily.date,id:g.daily.cafeRound};}
export const activeCafe=(g,r)=>!!r&&r.date===g.daily.date&&r.id===g.daily.cafeRound&&g.daily.cafeRound!==null;
export function abandonCafe(g,r){ensureDaily(g);if(!activeCafe(g,r))return false;g.daily.cafeRound=null;return true;}
export function finishCafe(g,s,r,score){ensureDaily(g);if(!activeCafe(g,r)||!Number.isInteger(score)||score<0||score>2000)return null;g.daily.cafeRound=null;g.cafeBest=Math.max(g.cafeBest,score);const coins=Math.max(0,Math.min(90,Math.floor(score/5),999999-g.coins)),exp=score>=250?30:score>=100?20:score>0?10:0;g.coins+=coins;g.lifetime.earned+=coins;s.exp=Math.min(999999,s.exp+exp);return {coins,exp};}
