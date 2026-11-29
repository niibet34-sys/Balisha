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
test('fixed promotion shows 2990 then planned 5490 with the real product link; never resets',()=>{
 const end=Date.parse(cfg.promotion.endsAt),a=offerState(cfg,end-1001),b=offerState(cfg,end);
 assert.equal(a.price,2990);assert.equal(a.nextPrice,5490);assert.equal(a.remaining,1001);assert.equal(a.url,cfg.checkoutUrl);
 assert.equal(b.price,5490);assert.equal(b.remaining,0);assert.equal(b.url,cfg.checkoutUrl);assert.equal(offerState(cfg,end+5*864e5).price,5490);
 assert.equal(offerState({...cfg,checkoutUrl:null},end-1).url,null);
 assert.equal(formatCountdown(1001),'00:00:02');assert.equal(formatCountdown(90061000),'25:01:01');
});
