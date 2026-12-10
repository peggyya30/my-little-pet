import {account,queueSave} from './account.js';
import {awardBadges} from './achievements.js';
import {canWear} from "./wardrobe.js";
import {normalize,localDate} from './progress.js';
export const KEY = 'little-paws-v5';
export const cats = {orange:{label:'奶油橘貓',file:'cat.glb'},gray:{label:'灰白虎斑貓',file:'gray-cat.glb'}};
export const initial = {food:65,mood:70,clean:60,energy:80,exp:0};
export function validName(name){return typeof name==='string' && name.trim().length>0 && [...name.trim()].length<=12;}
export function validateSave(s){try{if(!s||!Object.hasOwn(cats,s.type)||!validName(s.name))return null;const state={...initial};for(const k of Object.keys(initial)){const v=s.state?.[k];if(Number.isFinite(v))state[k]=Math.max(0,Math.min(k==='exp'?Number.MAX_SAFE_INTEGER:100,Math.floor(v)));}const progress=normalize(s.progress);awardBadges(progress,state,localDate());if(!canWear(progress.outfit,state.exp))progress.outfit="none";return {type:s.type,name:s.name.trim(),state,progress};}catch{return null;}}
export function readLegacySave(){try{return validateSave(JSON.parse(localStorage.getItem(KEY)));}catch{return null;}}
export function readSave(){try{return validateSave(account()?.save);}catch{return null;}}
export function writeSave(save){try{if(save.progress){if(!save.progress.lifetime||!save.progress.badges)save={...save,progress:normalize(save.progress)};awardBadges(save.progress,save.state,localDate());}const normalized=validateSave(save);return normalized?queueSave(normalized):false;}catch{return false;}}
