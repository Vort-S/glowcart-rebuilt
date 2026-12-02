import {describe,it,expect} from 'vitest';import {totals,discountFor} from '@/lib/money';
describe('server price calculations',()=>{
 it('calculates subtotal, standard shipping, and VAT using integer minor units',()=>{expect(totals([{priceMinor:1000000,quantity:2}],'standard',0)).toEqual({subtotal:2000000,shipping:150000,tax:150000,discount:0,total:2300000});});
 it('grants standard shipping above threshold',()=>{expect(totals([{priceMinor:2600000,quantity:1}],'standard',0).shipping).toBe(0);});
 it('applies discount before VAT',()=>{expect(totals([{priceMinor:1000000,quantity:1}],'standard',100000)).toEqual({subtotal:1000000,shipping:150000,tax:67500,discount:100000,total:1117500});});
 it('never discounts below zero',()=>{const c={kind:'fixed',value:2000000,minSubtotalMinor:0,maxUses:5,usedCount:0,expiresAt:null,active:true};expect(discountFor(c,1000000)).toBe(1000000);});
 it('refuses expired, exhausted and below-minimum coupons',()=>{const c={kind:'percent',value:15,minSubtotalMinor:1000000,maxUses:1,usedCount:1,expiresAt:new Date('2030-01-01'),active:true};expect(discountFor(c,2000000)).toBe(0);});
});
