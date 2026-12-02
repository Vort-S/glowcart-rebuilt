import 'server-only';
import {cookies} from 'next/headers';
import {createHash,randomBytes} from 'crypto';
import {eq,gt,sql} from 'drizzle-orm';
import {db} from '@/db';
import {sessions,users,carts,cartItems,rateLimits} from '@/db/schema';
import bcrypt from 'bcryptjs';
const sessionName='gc_session',guestName='gc_guest';
export const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
export const token=()=>randomBytes(32).toString('hex');
export const passwordHash=(password:string)=>bcrypt.hash(password,12);
export const verifyPassword=(p:string,h:string)=>bcrypt.compare(p,h);
export async function currentUser(){const jar=await cookies();const t=jar.get(sessionName)?.value;if(!t)return null;const rows=await db.select({id:users.id,name:users.name,email:users.email,role:users.role}).from(sessions).innerJoin(users,eq(sessions.userId,users.id)).where(sql`${sessions.tokenHash}=${hash(t)} and ${sessions.expiresAt}>now()`).limit(1);return rows[0]||null;}
export async function requireUser(){const u=await currentUser();if(!u)throw new Error('UNAUTHORIZED');return u;}
export async function createSession(userId:string){const jar=await cookies();const t=token();await db.insert(sessions).values({tokenHash:hash(t),userId,expiresAt:new Date(Date.now()+14*864e5)});jar.set(sessionName,t,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:14*86400});await mergeGuestCart(userId);}
export async function endSession(){const jar=await cookies();const t=jar.get(sessionName)?.value;if(t)await db.delete(sessions).where(eq(sessions.tokenHash,hash(t)));jar.delete(sessionName);}
export async function getCart(create=true){const user=await currentUser();const jar=await cookies();if(user){const existing=await db.select().from(carts).where(eq(carts.userId,user.id)).limit(1);if(existing[0]||!create)return existing[0]||null;const [cart]=await db.insert(carts).values({userId:user.id}).returning();return cart;}
 let t=jar.get(guestName)?.value;if(!t&&create){t=token();jar.set(guestName,t,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:30*86400});}
 if(!t)return null;const existing=await db.select().from(carts).where(eq(carts.guestHash,hash(t))).limit(1);if(existing[0]||!create)return existing[0]||null;const [cart]=await db.insert(carts).values({guestHash:hash(t)}).returning();return cart;
}
async function mergeGuestCart(userId:string){const jar=await cookies();const t=jar.get(guestName)?.value;if(!t)return;
 await db.transaction(async tx=>{const [guest]=await tx.select().from(carts).where(eq(carts.guestHash,hash(t))).limit(1);if(!guest)return;
 const existing=await tx.select().from(carts).where(eq(carts.userId,userId)).limit(1);const destination=existing[0]||(await tx.insert(carts).values({userId}).returning())[0];
 const items=await tx.select().from(cartItems).where(eq(cartItems.cartId,guest.id));for(const item of items){await tx.insert(cartItems).values({cartId:destination.id,variantId:item.variantId,quantity:item.quantity}).onConflictDoUpdate({target:[cartItems.cartId,cartItems.variantId],set:{quantity:sql`least(20,${cartItems.quantity}+${item.quantity})`}});}await tx.delete(carts).where(eq(carts.id,guest.id));});jar.delete(guestName);
}
// Durable Postgres rate limits work across multiple Vercel instances.
export async function allowRequest(rawKey:string,limit:number,windowSeconds:number){const key=hash(rawKey);const rows=await db.execute(sql`insert into rate_limits (key,count,window_start) values (${key},1,now()) on conflict (key) do update set count=case when rate_limits.window_start < now()-(${windowSeconds} * interval '1 second') then 1 else rate_limits.count+1 end, window_start=case when rate_limits.window_start < now()-(${windowSeconds} * interval '1 second') then now() else rate_limits.window_start end returning count`);return Number(rows[0]?.count||1)<=limit;}
