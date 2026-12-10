import {NEW_OUTFITS,newSprite} from './v17-outfits.js';
// 換裝規則：等級達標免費解鎖，同時穿戴一件。
export const OUTFITS=[{id:'none',name:'原本的模樣',level:1,style:'base',color:'#f4eadb'},{id:'bow',name:'櫻花蝴蝶結',level:2,style:'cute',color:'#f6dce1'},{id:'berry',name:'草莓小帽子',level:3,style:'cute',color:'#f4d7ce'},{id:'scarf',name:'抹茶小圍巾',level:5,style:'cute',color:'#e0ead2'},{id:'duck',name:'小鴨帽子',level:7,style:'cute',color:'#f8e8ba'},{id:'starhat',name:'星星魔法帽',level:9,style:'cute',color:'#e7dff2'},{id:'crown',name:'幸福小皇冠',level:10,style:'cute',color:'#f6e6bd'},{id:'shades',name:'黑曜墨鏡',level:2,style:'cool',color:'#e0e4e7'},{id:'cap',name:'街頭棒球帽',level:3,style:'cool',color:'#d9e4ed'},{id:'bandana',name:'牛仔領巾',level:4,style:'cool',color:'#e0e6ed'},{id:'detective',name:'英倫偵探帽',level:6,style:'cool',color:'#e9dfce'},{id:'jacket',name:'酷黑皮外套',level:8,style:'cool',color:'#e2e0df'},{id:'tophat',name:'午夜紳士帽',level:10,style:'cool',color:'#dedce5'},...NEW_OUTFITS];
export const levelOf=exp=>1+Math.floor(exp/100);
export const canWear=(id,exp)=>OUTFITS.some(o=>o.id===id&&levelOf(exp)>=o.level);
export function equip(g,s,id){if(!canWear(id,s.exp))return false;g.outfit=id;return true;}
export function sprite(type,id='none'){const extra=newSprite(type,id);if(extra)return extra;const cat=type==='gray'?'gray':'orange';return `images/${cat}-${OUTFITS.some(o=>o.id===id)&&id!=='none'?id:'pet'}.svg`;}
