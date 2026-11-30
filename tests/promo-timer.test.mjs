import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {offerState,formatCountdown} from '../site/assets/commerce.js';
const cfg=JSON.parse(await readFile(new URL('../site/config/commerce.json',import.meta.url),'utf8'));
const html=await readFile(new URL('../site/index.html',import.meta.url),'utf8');
test('real purchase links and synchronized countdown on the first screen',()=>{
 assert.ok(html.indexOf('class="offer-strip"')<html.indexOf('class="hero shell"'));
 assert.equal((html.match(/data-offer-countdown hidden/g)||[]).length,2);
 assert.doesNotMatch(html,/data-offer-deadline/);
 assert.equal((html.match(/data-track="checkout_intent"/g)||[]).length,4);
 assert.ok(html.includes(cfg.checkoutUrl));
 assert.doesNotMatch(html,/Оплата пока недоступна|Продажи скоро откроются|Демо: затем/);
});
test('17-hour countdown repeats without changing the current price',()=>{
 const anchor=Date.parse(cfg.promotion.cycleAnchor),period=17*3600000;
 const a=offerState(cfg,anchor-1001),b=offerState(cfg,anchor),c=offerState(cfg,anchor+period-1000),d=offerState(cfg,anchor+period);
 for(const s of [a,b,c,d,offerState(cfg,anchor+5*864e5)]){assert.equal(s.price,2990);assert.equal(s.nextPrice,5490);assert.equal(s.url,cfg.checkoutUrl);assert.equal(s.phase,'live-cycle');}
 assert.equal(a.remaining,1001);assert.equal(b.remaining,period);assert.equal(c.remaining,1000);assert.equal(d.remaining,period);
 assert.equal(offerState({...cfg,checkoutUrl:null},anchor-1).url,null);
 assert.equal(formatCountdown(period),'17:00:00');assert.equal(formatCountdown(1001),'00:00:02');
 assert.match(html,/Текущее предложение/);assert.match(html,/Цена после повышения: 5 490 ₽/);assert.doesNotMatch(html,/Отсчёт повторяется|Текущий цикл предложения|Плановая цена:/);assert.doesNotMatch(html,/До повышения цены/);
});
