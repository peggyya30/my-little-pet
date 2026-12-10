// 永久成就：以實際成功操作累計，與每日任務分開。
import {OUTFITS,levelOf,canWear} from './wardrobe.js';
import {NEW_OUTFITS} from './v17-outfits.js';
export const ACHIEVEMENTS=[
 {id:'adopt',name:'命中註定',desc:'領養第一隻貓咪',icon:'paw',tone:'peach',goal:1,metric:(g,s)=>1},
 {id:'feed',name:'小小美食家',desc:'成功餵食 10 次',icon:'food',tone:'gold',goal:10,metric:g=>g.lifetime.feed},
 {id:'bath',name:'香香初體驗',desc:'第一次幫貓咪洗澡',icon:'soap',tone:'mint',goal:1,metric:g=>g.lifetime.bath},
 {id:'play',name:'最佳拍檔',desc:'成功陪玩 10 次',icon:'yarn',tone:'pink',goal:10,metric:g=>g.lifetime.play},
 {id:'win',name:'翻牌小高手',desc:'第一次完成記憶翻牌',icon:'fish',tone:'blue',goal:1,metric:g=>g.lifetime.win},
 {id:'daily',name:'每日的約定',desc:'領取今日任務獎勵 3 次',icon:'moon',tone:'lavender',goal:3,metric:g=>g.lifetime.daily},
 {id:'earned',name:'小小富翁',desc:'累積賺取 1,000 金幣',icon:'coin-badge',tone:'gold',goal:1000,metric:g=>g.lifetime.earned},
 {id:'home',name:'幸福的小家',desc:'集齊小床、地毯、盆栽',icon:'bed',tone:'peach',goal:3,metric:g=>['bed','rug','plant'].filter(k=>g.owned[k]).length},
 {id:'level5',name:'一起長大',desc:'貓咪達到 Lv.5',icon:'star',tone:'mint',goal:5,metric:(g,s)=>levelOf(s.exp)},
 {id:'level10',name:'閃耀的夥伴',desc:'貓咪達到 Lv.10',icon:'crown-badge',tone:'gold',goal:10,metric:(g,s)=>levelOf(s.exp)},
 {id:'closet',name:'百變時尚家',desc:'解鎖初代 12 款配件',icon:'wardrobe',tone:'blue',goal:12,metric:(g,s)=>OUTFITS.filter(o=>o.id!=='none'&&!NEW_OUTFITS.some(n=>n.id===o.id)&&canWear(o.id,s.exp)).length},
 {id:'closet20',name:'小貓造型大師',desc:'解鎖全部 20 款配件',icon:'wardrobe',tone:'pink',goal:OUTFITS.length-1,metric:(g,s)=>OUTFITS.filter(o=>o.id!=='none'&&canWear(o.id,s.exp)).length}
];
export const emptyLifetime=()=>({feed:0,bath:0,play:0,win:0,daily:0,earned:0});
export function normalizeLifetime(g){const l=emptyLifetime();for(const k of Object.keys(l)){const old=g?.lifetime?.[k];const seed=k==='daily'?Number(g?.daily?.claimed===true):k==='earned'?50*(Number(g?.counts?.win)||0)+100*Number(g?.daily?.claimed===true):g?.counts?.[k];const v=Number.isFinite(old)?old:seed;l[k]=Number.isFinite(v)?Math.min(999999999,Math.max(0,Math.floor(v))):0;}return l;}
export function normalizeBadges(g){return Object.fromEntries(ACHIEVEMENTS.filter(a=>typeof g?.badges?.[a.id]==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(g.badges[a.id])).map(a=>[a.id,g.badges[a.id]]));}
export function awardBadges(g,s,date){const earned=[];for(const a of ACHIEVEMENTS){if(!g.badges[a.id]&&a.metric(g,s)>=a.goal){g.badges[a.id]=date;earned.push(a);}}return earned;}
export function badgeList(g,s){return ACHIEVEMENTS.map(a=>({...a,current:Math.min(a.goal,g.badges[a.id]?a.goal:a.metric(g,s)),date:g.badges[a.id]||null}));}
