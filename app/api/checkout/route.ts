import {NextRequest,NextResponse} from 'next/server';
import {db} from '@/db';import {cartItems,variants,products,coupons,orders,orderItems} from '@/db/schema';
import {eq,sql} from 'drizzle-orm';import {checkoutSchema} from '@/lib/validation';import {totals,discountFor} from '@/lib/money';import {getCart,currentUser,allowRequest} from '@/lib/auth';import {guard,fail,getIp,jsonError} from '@/lib/http';import {stripe} from '@/lib/stripe';
export async function POST(req:NextRequest){const denied=guard(req);if(denied)return denied;try{
 if(!await allowRequest('checkout:'+getIp(req),8,900))return fail('Checkout temporarily rate limited',429);
 const input=checkoutSchema.parse(await req.json()),cart=await getCart(false),u=await currentUser();if(!cart)return fail('Your cart is empty');
 // All prices, availability, quantities, shipping and taxes are queried server-side, never from browser inputs.
 const items=await db.select({variantId:variants.id,productId:products.id,name:products.name,label:variants.label,sku:variants.sku,priceMinor:variants.priceMinor,quantity:cartItems.quantity,stock:variants.stock}).from(cartItems).innerJoin(variants,eq(variants.id,cartItems.variantId)).innerJoin(products,eq(products.id,variants.productId)).where(eq(cartItems.cartId,cart.id));
 if(!items.length)return fail('Your cart is empty');if(items.some(i=>i.quantity<=0||i.quantity>i.stock))return fail('Some items are no longer available',409);
 const subtotal=items.reduce((n,i)=>n+i.priceMinor*i.quantity,0);let coupon=null;
 if(input.couponCode){[coupon]=await db.select().from(coupons).where(eq(coupons.code,input.couponCode.toUpperCase())).limit(1);if(!coupon||!coupon.active||coupon.usedCount>=coupon.maxUses||(coupon.expiresAt&&coupon.expiresAt<=new Date())||subtotal<coupon.minSubtotalMinor)return fail('Coupon is invalid, expired or ineligible',400);}
 const discount=discountFor(coupon,subtotal),amount=totals(items,input.shippingMethod,discount);if(amount.total<100)return fail('Order total too low');
 const [order]=await db.insert(orders).values({userId:u?.id,email:input.email,status:'pending',shippingAddress:input.shipping,shippingMethod:input.shippingMethod,subtotalMinor:amount.subtotal,shippingMinor:amount.shipping,taxMinor:amount.tax,discountMinor:amount.discount,totalMinor:amount.total,couponId:coupon?.id}).returning();
 await db.insert(orderItems).values(items.map(i=>({orderId:order.id,variantId:i.variantId,productId:i.productId,name:i.name,variantLabel:i.label,sku:i.sku,priceMinor:i.priceMinor,quantity:i.quantity})));
 const base=new URL(process.env.NEXT_PUBLIC_APP_URL||req.nextUrl.origin);
 try{
 const session=await stripe().checkout.sessions.create({mode:'payment',client_reference_id:order.id,customer_email:input.email,currency:'ngn',line_items:[{price_data:{currency:'ngn',product_data:{name:`GlowCart order ${order.id.slice(0,8).toUpperCase()}`,description:`${items.reduce((s,i)=>s+i.quantity,0)} items · shipping, tax and discounts included`},unit_amount:amount.total},quantity:1}],metadata:{orderId:order.id},success_url:`${base.origin}/order-success?session_id={CHECKOUT_SESSION_ID}`,cancel_url:`${base.origin}/checkout?cancelled=1`},{idempotencyKey:`glowcart-checkout-${order.id}`});
 if(!session.url)throw new Error('Stripe did not return a checkout URL');await db.update(orders).set({stripeSessionId:session.id}).where(eq(orders.id,order.id));return NextResponse.json({url:session.url,orderId:order.id});
 }catch(err){await db.update(orders).set({status:'cancelled'}).where(eq(orders.id,order.id));throw err;}
 }catch(e){return jsonError(e);}}
