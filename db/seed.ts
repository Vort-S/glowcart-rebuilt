import {drizzle} from 'drizzle-orm/postgres-js';import postgres from 'postgres';import bcrypt from 'bcryptjs';import {products,variants,users,coupons,reviews,orders,orderItems} from './schema';import {eq} from 'drizzle-orm';import {STOCK_PHOTOS} from './stock-photos';
if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL must be set before seeding');
const client=postgres(process.env.DATABASE_URL,{prepare:false,ssl:'require'});const db=drizzle(client);
const cats=['Cleansers','Serums','Moisturizers','Sunscreen','Makeup','Hair care','Body care','Gift sets'];
const entries:[string,string,string,string,number,string][]=[
['Cloud Milk Gentle Cleanser','Cleansers','Bloom Theory','Dry',650000,'Dryness'],
['Green Tea Foam Cleanser','Cleansers','Pureleaf','Oily',580000,'Acne'],
['Rosewater Cleansing Balm','Cleansers','Maison Sol','Sensitive',790000,'Sensitivity'],
['Citrus Brightening Wash','Cleansers','Everdew','Combination',530000,'Dullness'],
['Vitamin C Glow Drops','Serums','Bloom Theory','All',1150000,'Dullness'],
['Barrier Repair Niacinamide','Serums','Pureleaf','Oily',990000,'Acne'],
['Midnight Retinol Serum','Serums','Maison Sol','Normal',1490000,'Aging'],
['Hydra Dew Hyaluronic Serum','Serums','Everdew','Dry',1290000,'Dryness'],
['Ceramide Cloud Cream','Moisturizers','Pureleaf','Dry',1140000,'Dryness'],
['Oil-Free Daily Gel','Moisturizers','Everdew','Oily',890000,'Acne'],
['Calm Skin Recovery Lotion','Moisturizers','Bloom Theory','Sensitive',980000,'Sensitivity'],
['Peptide Firming Night Cream','Moisturizers','Maison Sol','Normal',1590000,'Aging'],
['Everyday Mineral SPF 50','Sunscreen','Pureleaf','Sensitive',1090000,'Sun protection'],
['Invisible Sun Gel SPF 50','Sunscreen','Everdew','Oily',1250000,'Sun protection'],
['Glow Tint SPF 30','Sunscreen','Bloom Theory','All',1190000,'Sun protection'],
['Silky Sun Fluid SPF 45','Sunscreen','Maison Sol','Combination',1390000,'Sun protection'],
['Petal Cream Blush','Makeup','Bloom Theory','All',760000,'Glow'],
['Satin Lip Ritual','Makeup','Maison Sol','All',690000,'Glow'],
['Fresh Face Skin Tint','Makeup','Everdew','All',1250000,'Glow'],
['Golden Hour Highlighter','Makeup','Pureleaf','All',920000,'Glow'],
['Scalp Reset Shampoo','Hair care','Pureleaf','All',850000,'Scalp care'],
['Silk Repair Hair Mask','Hair care','Bloom Theory','All',1100000,'Dryness'],
['Rosemary Root Elixir','Hair care','Everdew','All',995000,'Scalp care'],
['Coconut Leave-In Mist','Hair care','Maison Sol','All',820000,'Dryness'],
['Lavender Body Wash','Body care','Bloom Theory','All',760000,'Dryness'],
['Shea Velvet Body Butter','Body care','Pureleaf','Dry',1020000,'Dryness'],
['Sugar Rose Body Polish','Body care','Maison Sol','All',900000,'Glow'],
['Soft Hands Recovery Cream','Body care','Everdew','Dry',590000,'Dryness'],
['The Morning Ritual Set','Gift sets','Bloom Theory','All',2750000,'Glow'],
['Calm & Restore Gift Box','Gift sets','Pureleaf','Sensitive',3190000,'Sensitivity'],
['Weekend Glow Essentials','Gift sets','Everdew','All',2980000,'Dullness'],
['The Nighttime Edit','Gift sets','Maison Sol','Dry',3450000,'Aging']
];
const slug=(x:string)=>x.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function run(){
 const adminEmail=(process.env.SEED_ADMIN_EMAIL||'admin@glowcart.test').toLowerCase(),adminPassword=process.env.SEED_ADMIN_PASSWORD;
 if(!adminPassword||adminPassword==='CHANGE_ME_BEFORE_SEEDING'||adminPassword.length<12)throw new Error('Set a strong SEED_ADMIN_PASSWORD (12+ chars) before seeding');
 await db.insert(users).values({email:adminEmail,name:'GlowCart Administrator',passwordHash:await bcrypt.hash(adminPassword,12),role:'admin'}).onConflictDoNothing();
 const demoEmail='demo.customer@glowcart.test';const [demo]=await db.insert(users).values({email:demoEmail,name:'Amara Okonkwo',passwordHash:await bcrypt.hash(process.env.SEED_DEMO_PASSWORD||'DemoCustomer!2026',12)}).onConflictDoUpdate({target:users.email,set:{name:'Amara Okonkwo'}}).returning();
 for(let i=0;i<entries.length;i++){
 const [name,category,brand,skinType,price,concern]=entries[i],s=slug(name);
 const [p]=await db.insert(products).values({slug:s,name,brand,category,skinType,description:`Discover ${name.toLowerCase()}, a thoughtfully crafted ${category.toLowerCase()} essential from ${brand}. A gentle everyday formula for hydrated, radiant-looking skin and effortless self-care.`,ingredients:'Aqua, glycerin, niacinamide, panthenol, botanical extracts (sample ingredient list; see packaging before use).',howToUse:'Apply a small amount as directed to clean skin. Patch test before first use. Follow product label instructions.',concerns:[concern],images:[STOCK_PHOTOS[s]],featured:i%3===0,bestSeller:i%5===0,active:true}).onConflictDoUpdate({target:products.slug,set:{name,brand,category,skinType,concerns:[concern],images:[STOCK_PHOTOS[s]]}}).returning();
 const labels=category==='Makeup'?['Rose','Nude']:category==='Gift sets'?['Complete set']:['Standard','Large'];
 for(let j=0;j<labels.length;j++)await db.insert(variants).values({productId:p.id,label:labels[j],sku:`GC-${String(i+1).padStart(3,'0')}-${j+1}`,priceMinor:price+ (j?Math.floor(price*.4):0),stock:22+i+j}).onConflictDoUpdate({target:variants.sku,set:{priceMinor:price+(j?Math.floor(price*.4):0)}});
 if(i<6){const [v]=await db.select().from(variants).where(eq(variants.sku,`GC-${String(i+1).padStart(3,'0')}-1`));const [existing]=await db.select().from(orders).where(eq(orders.email,demoEmail)).limit(1);
 let order=existing;if(!order){[order]=await db.insert(orders).values({userId:demo.id,email:demoEmail,status:'delivered',shippingAddress:{recipient:'Amara Okonkwo',line1:'Demo address',city:'Lagos',state:'Lagos',postalCode:'100001',country:'NG',phone:'08000000000'},shippingMethod:'standard',subtotalMinor:0,shippingMinor:0,taxMinor:0,discountMinor:0,totalMinor:0}).returning();}
 if(v){const existingItem=await db.select().from(orderItems).where(eq(orderItems.variantId,v.id)).limit(1);if(!existingItem.length)await db.insert(orderItems).values({orderId:order.id,variantId:v.id,productId:p.id,name:p.name,variantLabel:v.label,sku:v.sku,priceMinor:v.priceMinor,quantity:1});}
 await db.insert(reviews).values({productId:p.id,userId:demo.id,skinType:skinType==='All'?'Normal':skinType,rating:4+i%2,comment:'My skin feels comfortable and nourished. Great addition to my everyday routine.',approved:true}).onConflictDoNothing();
 }
 }
 for(const [code,kind,value,min] of [['GLOW10','percent',10,500000],['WELCOME15','percent',15,1000000],['SAVE2000','fixed',200000,1800000]] as const)await db.insert(coupons).values({code,kind,value,minSubtotalMinor:min,maxUses:1000,active:true,expiresAt:new Date('2030-12-31T23:59:59Z')}).onConflictDoNothing();
 console.log(`Seeded ${entries.length} beauty products, variants, promotions, one admin and sample customer reviews.`);console.log(`Admin email: ${adminEmail}; password: value in SEED_ADMIN_PASSWORD (never printed)`);
}
run().then(()=>client.end()).catch(async e=>{console.error(e);await client.end();process.exit(1);});
