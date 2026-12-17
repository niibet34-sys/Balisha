import {offerState,formatCountdown,formatPrice} from './commerce.js';
const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const menu=$('#menu'), burger=$('#burger');
function menuOpen(open){
  burger.setAttribute('aria-expanded',String(open));
  menu.classList.toggle('open',open);
}
burger.onclick=()=>menuOpen(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)});
const shelf=$('#shelf'), cards=all('#shelf a');
all('[data-step]').forEach(button=>button.onclick=()=>{
 const dx=cards[1].offsetLeft-cards[0].offsetLeft;
 const direction=Number(button.dataset.step);
 const last=shelf.scrollWidth-shelf.clientWidth;
 const left=direction>0&&shelf.scrollLeft>=last-2?0:direction<0&&shelf.scrollLeft<2?last:shelf.scrollLeft+dx*direction;
 shelf.scrollTo({left});
});
const reader=$('#reader'),sheet=$('#sheet'),paper=$('#paper'),zoom=$('#zoom');
let current=0, start=null;
function magnify(enabled){
 paper.classList.toggle('large',enabled);
 zoom.textContent=enabled?'−':'＋';
 zoom.setAttribute('aria-label',enabled?'Уменьшить страницу':'Увеличить страницу');
 paper.scrollTo(0,0);
}
function show(index){
 current=(index+cards.length)%cards.length;
 const card=cards[current];
 magnify(false);
 sheet.src=card.querySelector('img').src;
 sheet.alt=card.innerText;
 $('#counter').textContent=(current+1)+' / '+cards.length+'   ·   Стр. '+card.dataset.page;
}
all('[data-page]').forEach(a=>a.onclick=e=>{
 if(!reader.showModal||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();
 show(cards.findIndex(c=>c.dataset.page===a.dataset.page));
 reader.showModal();
});
$('#close').onclick=()=>reader.close();
reader.onclick=e=>{if(e.target===reader)reader.close()};
zoom.onclick=sheet.onclick=()=>magnify(!paper.classList.contains('large'));
all('[data-turn]').forEach(b=>b.onclick=()=>show(current+Number(b.dataset.turn)));
reader.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1))}
};
paper.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
paper.ontouchend=e=>{
 if(!start||paper.classList.contains('large'))return;
 const dx=e.changedTouches[0].clientX-start.clientX;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))show(current+(dx<0?1:-1));
 start=null;
};
function group(id,update){
 const buttons=all(id+' button');
 buttons.forEach((b,i)=>b.onclick=()=>{
   buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));update(i);
 });
}
const plans=[
 ['7 дней, 6 ночей',['Убуд · 3 ночи','Санур · 3 ночи'],$('#tip').textContent],
 ['10 дней, 9 ночей',['Убуд · 4 ночи','Букит · 3 ночи','Санур · 2 ночи'],'Начните с окрестностей Убуда, затем отправляйтесь на юг к скалам Букита. Последние два вечера оставьте для прогулок по набережной Санура.'],
 ['14 дней, 13 ночей',['Санур · 3 ночи','Убуд · 5 ночей','Букит · 5 ночей'],'После перелёта отдохните у моря. С пятью ночами в Убуде можно выделить отдельный день на храмы, а на Буките чередовать пляжи и выезды к закату.'],
 ['21 день, 20 ночей',['Санур · 3 ночи','Убуд · 4 ночи','Мундук · 3 ночи','Сидемен · 3 ночи','Амед · 4 ночи','Санур · 3 ночи'],'Добавьте горы и восточное побережье. Вернитесь в Санур заранее, чтобы не ехать из Амеда в аэропорт в день вылета.']
];
group('#days',i=>{
 const [headline,stops,tip]=plans[i];
 $('#planTitle').textContent=headline;
 $('#stops').replaceChildren(...stops.map(s=>{const b=document.createElement('b');b.textContent=s;return b}));
 $('#tip').textContent=tip;
});
const cases=[
 [$('#question').textContent,$('#reply').textContent],
 ['Прилетаем 12 мая в 00:30. С какого числа бронировать отель?','Если хотите сразу лечь спать, бронируйте с 11 мая и подтвердите ночной заезд. Вот что можно отправить в отель: “We land at 00:30 on May 12. Please hold our room for late arrival and confirm how to check in at night.”'],
 ['Один водитель просит 700 тысяч рупий за 8 часов, второй — 850 за 10. Кого выбрать на 10 часов?','Сначала спросите первого о доплате. Если час стоит 100 тысяч, поездка выйдет в 900 тысяч. Второй дешевле на 50 тысяч, если топливо и парковки входят у обоих. Спросите: “Does the price include fuel and parking? How much is each extra hour?”']
];
group('#cases',i=>{ $('#question').textContent=cases[i][0];$('#reply').textContent=cases[i][1] });
async function pricing(){
 const response=await fetch('/config/commerce.json',{cache:'no-store'});
 if(!response.ok)return;
 const cfg=await response.json();
 function update(){
  const state=offerState(cfg);
  if(!state.url)return;
  all('[data-price]').forEach(n=>n.textContent=formatPrice(state.price));
  all('[data-buy]').forEach(n=>n.href=state.url);
  $('#future').hidden=!state.nextPrice;
  if(state.nextPrice)$('#future b').textContent=formatPrice(state.nextPrice);
  $('#timer').hidden=!state.remaining;
  if(state.remaining){$('#timer b').textContent=formatCountdown(state.remaining);setTimeout(update,1000)}
 }
 update();
}
pricing().catch(()=>{ /* Static price and checkout remain available offline. */ });
