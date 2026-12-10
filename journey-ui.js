import {itemImage} from './decor.js';
import {ITEMS,tasks,buy,claimDaily,startRound,matchPair,ensureDaily,DAILY_LIMIT,furnitureCount} from './progress.js';
const $=id=>document.getElementById(id);

const CARD_ART={orangeCat:['orange-pet','奶油橘貓'],grayCat:['gray-pet','灰白虎斑貓'],fish:['fish','小魚'],yarn:['yarn','毛線球'],bubble:['bubble','泡泡'],moon:['moon','月亮']};
export function setupJourney(get,commit,isBusy,onPurchase=()=>{}){
  const say=(id,msg)=>{if($(id))$(id).textContent=msg;};

  function render(){
    const {g,s}=get(), list=tasks(g,s), completed=list.filter(t=>t.done).length;
    syncRound();
    say('chapterTitle','今日任務');
    say('coins',`🪙 ${g.coins} 金幣`);
    say('love',`♡ ${g.love} / 100`);
    $('days').hidden=true;
    say('story','收集三枚小小的陪伴徽章，留下今天的幸福回憶。');
    say('missionCount',`${completed} / ${list.length}`);
    say('missionDate',g.daily.date.replaceAll('-',' / '));
    $('missionRing')?.style.setProperty('--progress',`${completed/list.length*100}%`);
    const badges={feed:['food','餵飽小肚肚','餵食一次','peach'],bath:['soap','香香小貓','洗澡一次','mint'],play:['yarn','最佳玩伴','陪玩一次','pink']};
    $('missions').replaceChildren(...list.map(t=>{
      const el=document.createElement('article'), [image,title,desc,tone]=badges[t.k];
      el.className=`mission badge-card ${tone}`+(t.done?' done':'');
      el.innerHTML=`<div class="badge-picture"><span class="badge-sparkle">✧</span><img src="images/${image}.svg" alt=""><span class="badge-check">${t.done?'✓':'○'}</span></div><strong>${title}</strong><small>${desc}</small><span class="badge-state">${t.done?'已完成':'未完成'} · ${Math.min(t.current,t.target)}/${t.target}</span>`;
      return el;
    }));
    $('nextDay').disabled=g.daily?.claimed===true||completed!==list.length||isBusy();
    $('nextDay').textContent=g.daily?.claimed===true?'今天的獎勵已領取':'領取今日獎勵';
    say('rewardNote',g.daily?.claimed===true?'今天的任務已完成，明天再來領取新獎勵吧 ♡':'完成獎勵：100 金幣＋10 好感度＋20 成長星星');
    $('storyEvent').hidden=true;
    $('ending').hidden=true;
    say('inventory',`🎒 背包：罐頭 ${g.food} 個・泡泡 ${g.soap} 個・毛線球 ${g.owned.yarn?'✓':'未購買'}｜家具 ${furnitureCount(g)}/3`);
    $('products').replaceChildren(...Object.entries(ITEMS).map(([key,item])=>{
      const el=document.createElement('article'); el.className='product'+(item.premium?' premium-product':'');
      const icon=document.createElement('img'); icon.className='product-icon item-art'; icon.src=itemImage(key); icon.alt='';
      const name=document.createElement('strong'); name.textContent=item.name;
      const desc=document.createElement('small'); desc.textContent=item.desc;
      const b=document.createElement('button'); b.className='small purchase';
      const owned=g.owned[key]; b.textContent=owned?'✓ 已擁有':`🪙 ${item.price} 購買`;
      b.disabled=!!owned||g.coins<item.price||isBusy();
      b.addEventListener('click',()=>{ if(isBusy()) return; const err=buy(get().g,key); say('shopMessage',err||`已購買 ${item.name}！`); if(!err){commit();onPurchase(key,item);} });
      if(item.premium){const tag=document.createElement('span');tag.className='premium-tag';tag.textContent='✦ 珍藏系列';el.append(tag);}el.append(icon,name,desc,b); return el;
    }));
  }

  $('nextDay').addEventListener('click',()=>{
    if(isBusy()) return;
    const {g,s}=get();
    if(claimDaily(g,s)){
      say('message','今日徽章收集完成！獲得 100 金幣、10 好感度、20 成長星星 ♡');
      commit();
    }
  });

  let opened=[], locked=false, seenRound=null, timer=null;
  function syncRound(){
    const {g}=get(); const r=g.daily.round;
    if(seenRound!==r){clearTimeout(timer);opened=[];locked=false;seenRound=r;
      say('gameMessage',r?.done?'這局已完成，獎勵已入帳 ♡':r?'繼續尋找成雙成對的小可愛。':g.daily.plays>=DAILY_LIMIT?'今天的遊玩次數已用完，明天再來吧！':'按下開始遊戲，挑戰今日的翻牌。');}
    draw();
  }
  function draw(){
    const {g}=get(),r=g.daily.round,remaining=DAILY_LIMIT-g.daily.plays;
    say('quotaText',`剩餘 ${remaining} / ${DAILY_LIMIT} 次`);
    if($('quotaDots'))$('quotaDots').replaceChildren(...Array.from({length:DAILY_LIMIT},(_,i)=>{const img=document.createElement('img');img.src='images/paw.svg';img.alt=i<g.daily.plays?'已使用':'可遊玩';img.className=i<g.daily.plays?'used':'';return img;}));
    say('moves',`步數 ${r?.moves||0}`);say('pairs',`配對 ${(r?.matched.length||0)/2} / 6`);
    $('newRound').disabled=remaining===0||isBusy()||locked;
    $('newRound').textContent=remaining===0?'今日次數已用完':!r?'開始遊戲':r.done?'開始下一局':'放棄本局，開始新局';
    $('memoryBoard').classList.toggle('waiting',!r);
    if(!r){$('memoryBoard').innerHTML='<div class="game-welcome"><img src="images/orange-pet.svg" alt=""><p>準備好翻開小小的幸福了嗎？</p></div>';return;}
    $('memoryBoard').replaceChildren(...r.deck.map((face,i)=>{
      const b=document.createElement('button'),matched=r.matched.includes(i),shown=opened.includes(i)||matched;
      b.className='memory-card'+(matched?' matched':shown?' flipped':'');
      b.innerHTML=shown?`<div class="memory-face"><img src="images/${CARD_ART[face][0]}.svg" alt=""></div>`:'<div class="memory-back"><img src="images/paw.svg" alt=""></div>';
      b.setAttribute('aria-label',shown?`卡片 ${i+1}：${CARD_ART[face][1]}`:`翻開卡片 ${i+1}`);b.disabled=locked||shown||r.done||isBusy();
      b.addEventListener('click',()=>flip(i));return b;
    }));
  }
  function flip(i){
    if(isBusy())return;
    const {g,s}=get();if(ensureDaily(g)){commit();return;}
    const r=g.daily.round;if(!r||r.done||locked||r.matched.includes(i)||opened.includes(i))return;
    opened.push(i);if(opened.length===1){draw();return;}
    const before=Math.floor(s.exp/100),result=matchPair(g,s,opened[0],opened[1]);
    if(result==='miss'){
      locked=true;commit();say('gameMessage','這兩張不一樣，再試試看 ♡');
      timer=setTimeout(()=>{if(get().g.daily.round!==r)return;opened=[];locked=false;draw();},780);
    }else{opened=[];commit();say('gameMessage',result==='win'?'全部配對成功！+50 金幣、+20 成長星星'+(Math.floor(s.exp/100)>before?' ✨ 升級了！':''): '配對成功！繼續找下一組。');}
  }
  function restart(){clearTimeout(timer);seenRound=null;opened=[];locked=false;syncRound();}
  $('newRound').addEventListener('click',()=>{if(isBusy()||locked)return;const {g}=get();if(ensureDaily(g)){commit();}if(g.daily.plays>=DAILY_LIMIT)return;if(g.daily.round&&!g.daily.round.done&&!confirm('放棄這局不會退還遊玩次數，確定開始下一局？'))return;if(startRound(g))commit();});
  syncRound();return {render,restart};
}
