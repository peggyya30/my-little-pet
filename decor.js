// V16: original matching storybook props; positions use the room SVG's 860×440 grid.
const paw=`<g fill="#fdf1db" stroke="none"><ellipse cx="-12" cy="-8" rx="4" ry="6"/><ellipse cx="0" cy="-13" rx="4" ry="6"/><ellipse cx="12" cy="-8" rx="4" ry="6"/><path d="M0 -3Q-17 4 -11 13Q-6 17 0 12Q6 17 11 13Q17 4 0 -3Z"/></g>`;
const star=`<path d="M50 11L61 36L88 39L68 57L74 84L50 70L26 84L32 57L12 39L39 36Z" fill="#f2d08c"/><path d="M43 36L49 23" stroke="#fff6d7" stroke-width="5"/>`;
const pictures={
 portrait:`<rect x="12" y="7" width="76" height="86" rx="5" fill="#c5a17f"/><rect x="19" y="14" width="62" height="72" rx="2" fill="#fff2db"/><path d="M30 47L29 30L44 40M70 47L71 30L56 40" fill="#edbe80"/><ellipse cx="50" cy="52" rx="25" ry="21" fill="#edbe80"/><path d="M28 58Q39 50 50 60Q61 50 72 58Q65 72 50 72Q35 72 28 58" fill="#fff4e5" stroke="none"/><g fill="#71594b" stroke="none"><circle cx="41" cy="51" r="3"/><circle cx="59" cy="51" r="3"/><circle cx="50" cy="58" r="2"/></g><path d="M49 60q-4 5-8 1M51 60q4 5 8 1" fill="none"/>`,
 cushion:`<path d="M50 29C21 1 1 32 27 48C-1 69 26 94 49 73C75 96 99 69 73 48C99 28 76 2 50 29Z" fill="#e7b0bb"/><circle cx="50" cy="50" r="20" fill="#f5d9c9"/><g transform="translate(50 50) scale(.7)">${paw}</g><path d="M23 28q-6 8 0 15" stroke="#f9dce1" stroke-width="4" fill="none"/>`,
 cups:`<ellipse cx="50" cy="81" rx="45" ry="8" fill="#d8c7ad" stroke="none"/><path d="M13 34H53L49 78H20Z" fill="#c5d7b3"/><path d="M53 40Q76 37 67 57Q60 65 51 59" fill="none" stroke-width="5"/><ellipse cx="33" cy="34" rx="20" ry="7" fill="#fff0d8"/><path d="M48 44H85L80 80H53Z" fill="#e7b2bd"/><path d="M84 50Q99 48 94 62Q90 69 83 65" fill="none" stroke-width="5"/><ellipse cx="66" cy="44" rx="19" ry="6" fill="#fff0d8"/><g transform="translate(33 58) scale(.55)">${paw}</g><g transform="translate(66 64) scale(.5)">${paw}</g>`,
 diningmat:`<ellipse cx="50" cy="56" rx="46" ry="32" fill="#b9cda7"/><ellipse cx="50" cy="56" rx="38" ry="25" fill="#e3e8ce" stroke-dasharray="3 4"/><g transform="translate(50 56) scale(1.2)">${paw}</g>`,
 duck:`<ellipse cx="50" cy="82" rx="40" ry="8" fill="#a8c8c6" stroke="none" opacity=".4"/><path d="M21 60Q13 48 10 63Q13 85 50 85Q85 85 89 65Q79 54 70 57" fill="#f0c86f"/><circle cx="61" cy="38" r="25" fill="#f5d58b"/><path d="M77 39L96 45Q91 54 76 51" fill="#e6a277"/><circle cx="66" cy="33" r="3.8" fill="#70564a" stroke="none"/><ellipse cx="53" cy="47" rx="7" ry="4" fill="#e9a3a0" stroke="none"/><path d="M31 66Q44 53 56 68Q46 80 31 66" fill="#f8df9c"/>`,
 bathmat:`<path d="M13 49Q0 37 17 25Q26 19 36 31Q49 14 63 30Q74 20 87 30Q100 42 87 54Q101 71 84 80H19Q0 72 13 49Z" fill="#add0cf"/><path d="M19 51Q8 39 22 33Q30 28 37 39Q50 23 63 38Q75 27 84 37Q94 44 80 54Q94 68 80 73H23Q7 67 19 51Z" fill="#cce3dc" stroke-dasharray="3 4"/><g transform="translate(50 56) scale(1.1)">${paw}</g>`,
 moonlamp:`<ellipse cx="50" cy="89" rx="29" ry="6" fill="#cbb6a4"/><path d="M50 83V56" fill="none" stroke-width="5"/><path d="M58 10C14 12 12 67 51 70Q74 73 87 51Q54 60 43 31Q41 17 58 10Z" fill="#f4d88c"/><path d="M32 40q5 5 10 0" fill="none"/><ellipse cx="42" cy="51" rx="5" ry="3" fill="#e7a5a3" stroke="none"/><path d="M75 8l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="#fff1ce" stroke="none"/>`,
 starstring:`<path d="M7 11Q50 31 93 11M22 17V48M50 23V65M78 17V42" fill="none"/><g transform="translate(5 35) scale(.34)">${star}</g><g transform="translate(34 52) scale(.34)">${star}</g><g transform="translate(62 29) scale(.34)">${star}</g><circle cx="22" cy="28" r="3" fill="#e6b1bc"/><circle cx="78" cy="27" r="3" fill="#e6b1bc"/>`
};
export const DECOR={
 portrait:{name:'貓咪小掛畫',price:45,room:'home',desc:'客廳牆面的小小收藏'},
 cushion:{name:'櫻花軟抱枕',price:55,room:'home',desc:'客廳的粉嫩小角落'},
 cups:{name:'雙色貓掌杯',price:35,room:'kitchen',desc:'廚房的可愛杯組'},
 diningmat:{name:'抹茶餐墊',price:50,room:'kitchen',desc:'給小貓的專屬用餐區'},
 duck:{name:'奶油小鴨',price:40,room:'bathroom',desc:'浴室的小小玩伴'},
 bathmat:{name:'雲朵浴室墊',price:60,room:'bathroom',desc:'柔軟的浴室裝飾'},
 moonlamp:{name:'月亮小夜燈',price:75,room:'bedroom',desc:'臥室的溫柔月光'},
 starstring:{name:'星星吊飾',price:65,room:'bedroom',desc:'臥室的星空小角落'}
};
const wrap=s=>`<g stroke="#9c7b67" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
export function itemImage(k){return pictures[k]?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${wrap(pictures[k])}</svg>`):`images/${k}.svg`;}
export const decorCount=g=>Object.keys(DECOR).filter(k=>g.owned[k]).length;
const prop=(k,x,y,s=1,sy=s)=>`<g transform="translate(${x} ${y}) scale(${s} ${sy})">${wrap(pictures[k])}</g>`;
// Default details are small and free, separate from purchases.
const defaults={
 home:`<g transform="translate(770 243) scale(.72)"><rect width="96" height="78" rx="8" fill="#dbc09f"/><rect x="-5" y="-5" width="106" height="13" rx="4" fill="#efd4b0"/><path d="M8 40H88" fill="none"/><circle cx="48" cy="22" r="3" fill="#a78369"/><circle cx="48" cy="58" r="3" fill="#a78369"/><path d="M32 -8L27 -38H65L60 -8Z" fill="#f6e2c8"/><path d="M46 -39V-60M46 -51Q30 -67 28 -54M46 -48Q66 -68 68 -54" stroke="#8ca474" fill="none" stroke-width="4"/><circle cx="46" cy="-64" r="7" fill="#e4a9b5"/></g>`,
 kitchen:`<g transform="translate(110 93)"><path d="M0 0H160V8H0Z" fill="#c8a383"/><rect x="12" y="-35" width="25" height="35" rx="5" fill="#e8b8b4"/><rect x="48" y="-29" width="31" height="29" rx="5" fill="#d8c59a"/><path d="M106 -2v-23h31v23" fill="#b8ccad"/><path d="M18 -35h13M54 -29h19M112 -25h19" stroke="#fff0da" stroke-width="4"/></g>`,
 bathroom:`<g transform="translate(102 91)"><rect width="97" height="47" rx="12" fill="#e8d8be"/><ellipse cx="48" cy="23" rx="37" ry="16" fill="#c2dcdf"/><path d="M24 22Q31 10 43 17" stroke="#fff8e9" stroke-width="3" fill="none"/></g><g transform="translate(212 111)"><circle r="8" fill="#fff9ea"/><path d="M0 -8v-13" fill="none"/></g>`,
 bedroom:`<g transform="translate(730 258)"><rect width="78" height="68" rx="6" fill="#d8b99b"/><path d="M0 13H78M9 41H69" fill="none"/><circle cx="39" cy="27" r="3" fill="#a78369"/><path d="M20 -5V-29H56V-5" fill="#e6c4d0"/><path d="M24 -29Q37 -46 52 -29" fill="#f6e2b7"/></g>`
};
export function roomDecor(id,owned){let s=defaults[id]||'';if(id==='home'){if(owned.portrait)s+=prop('portrait',292,115,.64);if(owned.cushion)s+=prop('cushion',265,323,.80,.62);}if(id==='kitchen'){if(owned.cups)s+=prop('cups',192,112,.75);if(owned.diningmat)s+=prop('diningmat',632,375,1.22,.48);}if(id==='bathroom'){if(owned.duck)s+=prop('duck',735,321,.72);if(owned.bathmat)s+=prop('bathmat',566,373,1.30,.60);}if(id==='bedroom'){if(owned.moonlamp)s+=prop('moonlamp',746,205,.55);if(owned.starstring)s+=prop('starstring',255,103,1.04,.86);}return s;}
