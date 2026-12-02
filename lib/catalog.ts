import 'server-only';
import {db} from '@/db';
import {products,variants,reviews,users} from '@/db/schema';
import {and,asc,desc,eq,ilike,or,gte,lte,sql} from 'drizzle-orm';
export const CATEGORIES=['Cleansers','Serums','Moisturizers','Sunscreen','Makeup','Hair care','Body care','Gift sets'];
export async function queryProducts(opts:{q?:string,category?:string,brand?:string,skinType?:string,concern?:string,min?:number,max?:number,sort?:string,page?:number,featured?:boolean,bestseller?:boolean}={}){
 const conditions=[eq(products.active,true)];if(opts.q)conditions.push(or(ilike(products.name,`%${opts.q}%`),ilike(products.brand,`%${opts.q}%`))!);if(opts.category)conditions.push(eq(products.category,opts.category));if(opts.brand)conditions.push(eq(products.brand,opts.brand));if(opts.skinType)conditions.push(or(eq(products.skinType,opts.skinType),eq(products.skinType,'All'))!);if(opts.concern)conditions.push(sql`${opts.concern} = ANY(${products.concerns})`);if(opts.featured)conditions.push(eq(products.featured,true));if(opts.bestseller)conditions.push(eq(products.bestSeller,true));
 const where=and(...conditions);let found=await db.select().from(products).where(where).orderBy(desc(products.createdAt));
 if(!found.length)return {items:[],total:0,pages:0,page:1};
 const ids=found.map(p=>p.id);const vars=await db.select().from(variants).where(sql`${variants.productId} in (${sql.join(ids.map(id=>sql`${id}::uuid`),sql`, `)})`);
 let items=found.map(p=>({...p,variants:vars.filter(v=>v.productId===p.id),priceMinor:Math.min(...vars.filter(v=>v.productId===p.id).map(v=>v.priceMinor)),stock:vars.filter(v=>v.productId===p.id).reduce((s,v)=>s+v.stock,0)})).filter(p=>Number.isFinite(p.priceMinor)).filter(p=>(opts.min===undefined||p.priceMinor>=opts.min)&&(opts.max===undefined||p.priceMinor<=opts.max));
 if(opts.sort==='price_asc')items.sort((a,b)=>a.priceMinor-b.priceMinor);else if(opts.sort==='price_desc')items.sort((a,b)=>b.priceMinor-a.priceMinor);else if(opts.sort==='popular')items.sort((a,b)=>Number(b.bestSeller)-Number(a.bestSeller));
 const total=items.length,pages=Math.ceil(total/12),page=Math.min(Math.max(1,opts.page||1),Math.max(1,pages));return {items:items.slice((page-1)*12,page*12),total,pages,page};
}
export async function getProduct(slug:string){const [p]=await db.select().from(products).where(and(eq(products.slug,slug),eq(products.active,true))).limit(1);if(!p)return null;const vs=await db.select().from(variants).where(eq(variants.productId,p.id));const rs=await db.select({rating:reviews.rating,comment:reviews.comment,skinType:reviews.skinType,name:users.name,createdAt:reviews.createdAt}).from(reviews).innerJoin(users,eq(users.id,reviews.userId)).where(and(eq(reviews.productId,p.id),eq(reviews.approved,true)));return {...p,variants:vs,reviews:rs,priceMinor:Math.min(...vs.map(v=>v.priceMinor)),stock:vs.reduce((s,v)=>s+v.stock,0)};}
