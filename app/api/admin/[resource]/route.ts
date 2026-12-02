import {NextRequest,NextResponse} from 'next/server';
import {db} from '@/db';import {products,variants,orders,orderItems,reviews,coupons,users} from '@/db/schema';
import {eq,sql,desc} from 'drizzle-orm';import {currentUser} from '@/lib/auth';import {guard,fail,jsonError} from '@/lib/http';import {productSchema,variantSchema,couponSchema} from '@/lib/validation';import {stripe} from '@/lib/stripe';import {z} from 'zod';
const resources=['products','variants','orders','customers','reviews','coupons'] as const;
type Params={params:Promise<{resource:string}>};
async function authorize(){const u=await currentUser();return u?.role==='admin';}
export async function GET(_req:NextRequest,{params}:Params){if(!await authorize())return fail('Admin only',403);const {resource}=await params;if(!resources.includes(resource as typeof resources[number]))return fail('Unknown resource',404);
 if(resource==='products')return NextResponse.json({items:await db.select().from(products).orderBy(desc(products.createdAt))});
 if(resource==='variants')return NextResponse.json({items:await db.select().from(variants)});
 if(resource==='orders')return NextResponse.json({items:await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(300)});
 if(resource==='customers')return NextResponse.json({items:await db.select({id:users.id,email:users.email,name:users.name,role:users.role,createdAt:users.createdAt}).from(users)});
 if(resource==='reviews')return NextResponse.json({items:await db.select().from(reviews).orderBy(desc(reviews.createdAt))});
 return NextResponse.json({items:await db.select().from(coupons)});
}
export async function POST(req:NextRequest,{params}:Params){const denied=guard(req);if(denied)return denied;if(!await authorize())return fail('Admin only',403);try{const {resource}=await params,d=await req.json();if(resource==='products'){const parsed=productSchema.parse(d);const [item]=await db.insert(products).values(parsed).returning();return NextResponse.json({item});}if(resource==='variants'){const parsed=variantSchema.parse(d);const [item]=await db.insert(variants).values(parsed).returning();return NextResponse.json({item});}if(resource==='coupons'){const parsed=couponSchema.parse(d);if(parsed.kind==='percent'&&parsed.value>100)return fail('Percent cannot exceed 100');const [item]=await db.insert(coupons).values({...parsed,expiresAt:parsed.expiresAt?new Date(parsed.expiresAt):null}).returning();return NextResponse.json({item});}return fail('Create unsupported for this resource',405);}catch(e){return jsonError(e);}}
export async function PATCH(req:NextRequest,{params}:Params){const denied=guard(req);if(denied)return denied;if(!await authorize())return fail('Admin only',403);try{const {resource}=await params,d=await req.json();const id=z.string().uuid().parse(d.id);
 if(resource==='products'){const update=productSchema.partial().parse(d.data);await db.update(products).set(update).where(eq(products.id,id));}
 else if(resource==='variants'){const update=variantSchema.omit({productId:true}).partial().parse(d.data);await db.update(variants).set(update).where(eq(variants.id,id));}
 else if(resource==='coupons'){const p=couponSchema.partial().parse(d.data);if(p.kind==='percent'&&p.value&&p.value>100)return fail('Invalid percentage');await db.update(coupons).set({...p,expiresAt:p.expiresAt===undefined?undefined:p.expiresAt?new Date(p.expiresAt):null}).where(eq(coupons.id,id));}
 else if(resource==='reviews'){const p=z.object({approved:z.boolean()}).parse(d.data);await db.update(reviews).set(p).where(eq(reviews.id,id));}
 else if(resource==='orders'){
 const {status}=z.object({status:z.enum(['processing','shipped','delivered','refunded'])}).parse(d.data);
 const [o]=await db.select().from(orders).where(eq(orders.id,id)).limit(1);if(!o)return fail('Order missing',404);
 if(status==='refunded'){
 if(!['paid','processing','shipped'].includes(o.status)||!o.stripePaymentIntentId)return fail('This order cannot be refunded');
 await stripe().refunds.create({payment_intent:o.stripePaymentIntentId},{idempotencyKey:`admin-refund-${o.id}`});
 await db.update(orders).set({status:'refunded'}).where(eq(orders.id,id));
 }else{const transitions:{[k:string]:string}={paid:'processing',processing:'shipped',shipped:'delivered'};if(transitions[o.status]!==status)return fail('Invalid fulfillment transition',409);await db.update(orders).set({status}).where(eq(orders.id,id));}
 }else return fail('Unsupported',405);
 return NextResponse.json({ok:true});
 }catch(e){return jsonError(e);}}
export async function DELETE(req:NextRequest,{params}:Params){const denied=guard(req);if(denied)return denied;if(!await authorize())return fail('Admin only',403);try{const {resource}=await params;const {id}=z.object({id:z.string().uuid()}).parse(await req.json());
 if(resource==='products'){// Deactivate, retain historic order snapshots and references.
 await db.update(products).set({active:false}).where(eq(products.id,id));}
 else if(resource==='variants'){const [{count}]=await db.select({count:sql<number>`count(*)::int`}).from(orderItems).where(eq(orderItems.variantId,id));if(count)return fail('Cannot delete a sold variant; set its stock to zero',409);await db.delete(variants).where(eq(variants.id,id));}
 else if(resource==='coupons')await db.update(coupons).set({active:false}).where(eq(coupons.id,id));
 else if(resource==='reviews')await db.delete(reviews).where(eq(reviews.id,id));else return fail('Delete unsupported',405);
 return NextResponse.json({ok:true});
 }catch(e){return jsonError(e);}}
