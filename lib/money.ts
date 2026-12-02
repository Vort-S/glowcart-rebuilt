// All amounts are NGN kobo. Client totals are display-only; the server recalculates everything.
export const formatMoney=(minor:number)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:2}).format(minor/100);
export function discountFor(coupon:{kind:string,value:number,minSubtotalMinor:number,maxUses:number,usedCount:number,expiresAt:Date|null,active:boolean}|null,subtotal:number){
 if(!coupon||!coupon.active||coupon.usedCount>=coupon.maxUses||(coupon.expiresAt&&coupon.expiresAt<=new Date())||subtotal<coupon.minSubtotalMinor)return 0;
 const raw=coupon.kind==='percent'?Math.floor(subtotal*Math.min(coupon.value,100)/100):coupon.value;
 return Math.max(0,Math.min(subtotal,raw));
}
export function totals(items:{priceMinor:number,quantity:number}[],shippingMethod:'standard'|'express',discount:number){
 const subtotal=items.reduce((sum,item)=>sum+item.priceMinor*item.quantity,0);
 const shipping=subtotal>=2500000&&shippingMethod==='standard'?0:shippingMethod==='express'?350000:150000;
 const taxable=Math.max(0,subtotal-discount);
 const tax=Math.round(taxable*0.075); // 7.5% illustrative NG VAT, confirm obligations for production
 return {subtotal,shipping,tax,discount,total:subtotal+shipping+tax-discount};
}
