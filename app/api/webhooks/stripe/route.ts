import {NextRequest,NextResponse} from 'next/server';import Stripe from 'stripe';
import {db} from '@/db';import {orders,orderItems,variants,coupons,paymentEvents} from '@/db/schema';import {and,eq,sql} from 'drizzle-orm';import {stripe} from '@/lib/stripe';import {sendEmail} from '@/lib/email';import {formatMoney} from '@/lib/money';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 const signature=req.headers.get('stripe-signature'),secret=process.env.STRIPE_WEBHOOK_SECRET;if(!signature||!secret)return NextResponse.json({error:'Webhook authentication unavailable'},{status:400});
 let event:Stripe.Event;try{event=stripe().webhooks.constructEvent(await req.text(),signature,secret);}catch{return NextResponse.json({error:'Invalid signature'},{status:400});}
 const isSuccess=['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type);
 const isFailure=event.type==='checkout.session.async_payment_failed'||event.type==='checkout.session.expired';
 if(!isSuccess&&!isFailure)return NextResponse.json({received:true});
 const session=event.data.object as Stripe.Checkout.Session;
 if(isSuccess&&session.payment_status!=='paid')return NextResponse.json({received:true,awaitingPayment:true});
 const id=session.metadata?.orderId;
 if(!id)return NextResponse.json({error:'Missing order reference'},{status:400});
 let confirmed:{email:string;id:string;totalMinor:number}|null=null;
 try{
 await db.transaction(async tx=>{
 // Claim event in same DB transaction as fulfillment so retries are safely idempotent.
 const inserted=await tx.insert(paymentEvents).values({id:event.id}).onConflictDoNothing().returning({id:paymentEvents.id});if(!inserted.length)return;
 const locked=await tx.execute(sql`select * from orders where id=${id}::uuid for update`);const order=locked[0] as unknown as {id:string;email:string;status:string;total_minor:number;coupon_id:string|null};
 if(!order||order.status!=='pending')return;
 if(isFailure){await tx.update(orders).set({status:'cancelled'}).where(eq(orders.id,id));return;}
 if(session.currency?.toLowerCase()!=='ngn'||session.amount_total!==order.total_minor||session.client_reference_id!==id)throw new Error('Webhook payment amount/currency mismatch');
 const items=await tx.select().from(orderItems).where(eq(orderItems.orderId,id));let valid=items.length>0;
 // Lock inventory rows in deterministic order to minimize deadlock risk. The final updates are still conditional.
 for(const item of [...items].sort((a,b)=>String(a.variantId).localeCompare(String(b.variantId)))){
  if(!item.variantId){valid=false;break;}
  const row=await tx.execute(sql`select stock from variants where id=${item.variantId}::uuid for update`);
  if(!row.length||Number(row[0].stock)<item.quantity){valid=false;break;}
 }
 if(order.coupon_id){const row=await tx.execute(sql`select active,used_count,max_uses,expires_at from coupons where id=${order.coupon_id}::uuid for update`);if(!row.length||!row[0].active||Number(row[0].used_count)>=Number(row[0].max_uses)||(row[0].expires_at&&new Date(String(row[0].expires_at))<=new Date()))valid=false;}
 if(!valid){
  // Payment provider already captured funds. Refund with a stable idempotency key; if refund fails, throw
  // so DB rolls back the event claim and Stripe retries the webhook rather than losing the refund obligation.
  const paymentIntent=typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id;
  if(!paymentIntent)throw new Error('Missing payment intent to refund');
  await stripe().refunds.create({payment_intent:paymentIntent,reason:'requested_by_customer'},{idempotencyKey:`glowcart-stock-refund-${id}`});
  await tx.update(orders).set({status:'refunded',stripePaymentIntentId:paymentIntent}).where(eq(orders.id,id));return;
 }
 for(const item of items){const result=await tx.update(variants).set({stock:sql`${variants.stock}-${item.quantity}`}).where(and(eq(variants.id,item.variantId!),sql`${variants.stock}>=${item.quantity}`)).returning({id:variants.id});if(!result.length)throw new Error('Inventory changed during payment confirmation');}
 if(order.coupon_id)await tx.update(coupons).set({usedCount:sql`${coupons.usedCount}+1`}).where(eq(coupons.id,order.coupon_id));
 const paymentIntent=typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id;
 await tx.update(orders).set({status:'paid',stripePaymentIntentId:paymentIntent}).where(eq(orders.id,id));confirmed={email:order.email,id,totalMinor:order.total_minor};
 });
 // Email after committed DB state; a transient email failure must never undo payment fulfillment.
 if(confirmed){const c=confirmed as {email:string;id:string;totalMinor:number};try{await sendEmail(c.email,`GlowCart order ${c.id.slice(0,8)} confirmed`,`<h1>Your order is confirmed</h1><p>Order ${c.id} paid successfully: ${formatMoney(c.totalMinor)}.</p>`);}catch(e){console.error('Order confirmation email failed');}}
 return NextResponse.json({received:true});
 }catch(e){console.error('Stripe webhook processing failed',e instanceof Error?e.message:'unknown');return NextResponse.json({error:'Webhook processing failed; please retry'},{status:500});}
}
