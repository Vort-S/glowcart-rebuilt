import {drizzle} from 'drizzle-orm/postgres-js';import postgres from 'postgres';import bcrypt from 'bcryptjs';import {products,variants,users,coupons,reviews,orders,orderItems} from './schema';import {eq} from 'drizzle-orm';
if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL must be set before seeding');
const client=postgres(process.env.DATABASE_URL,{prepare:false,ssl:'require'});const db=drizzle(client);
const cats=['Cleansers','Serums','Moisturizers','Sunscreen','Makeup','Hair care','Body care','Gift sets'];
const entries:[string,string,string,string,number,string,string][]=[
['Cloud Milk Gentle Cleanser','Cleansers','Bloom Theory','Dry',650000,'Dryness','photo-1556228578-0d85b1a4d571'],
['Green Tea Foam Cleanser','Cleansers','Pureleaf','Oily',580000,'Acne','photo-1556229010-6c3f2c9ca5f8'],
['Rosewater Cleansing Balm','Cleansers','Maison Sol','Sensitive',790000,'Sensitivity','photo-1608248543803-ba4f8c70ae0b'],
['Citrus Brightening Wash','Cleansers','Everdew','Combination',530000,'Dullness','photo-1620916566398-39f1143ab7be'],
['Vitamin C Glow Drops','Serums','Bloom Theory','All',1150000,'Dullness','photo-1601049541289-9b1b7bbbfe19'],
['Barrier Repair Niacinamide','Serums','Pureleaf','Oily',990000,'Acne','photo-1620916566398-39f1143ab7be'],
['Midnight Retinol Serum','Serums','Maison Sol','Normal',1490000,'Aging','photo-1608248543803-ba4f8c70ae0b'],
['Hydra Dew Hyaluronic Serum','Serums','Everdew','Dry',1290000,'Dryness','photo-1556228578-0d85b1a4d571'],
['Ceramide Cloud Cream','Moisturizers','Pureleaf','Dry',1140000,'Dryness','photo-1601049541289-9b1b7bbbfe19'],
['Oil-Free Daily Gel','Moisturizers','Everdew','Oily',890000,'Acne','photo-1608248543803-ba4f8c70ae0b'],
['Calm Skin Recovery Lotion','Moisturizers','Bloom Theory','Sensitive',980000,'Sensitivity','photo-1556229010-6c3f2c9ca5f8'],
['Peptide Firming Night Cream','Moisturizers','Maison Sol','Normal',1590000,'Aging','photo-1620916566398-39f1143ab7be'],
['Everyday Mineral SPF 50','Sunscreen','Pureleaf','Sensitive',1090000,'Sun protection','photo-1556228578-0d85b1a4d571'],
['Invisible Sun Gel SPF 50','Sunscreen','Everdew','Oily',1250000,'Sun protection','photo-1601049541289-9b1b7bbbfe19'],
['Glow Tint SPF 30','Sunscreen','Bloom Theory','All',1190000,'Sun protection','photo-1608248543803-ba4f8c70ae0b'],
['Silky Sun Fluid SPF 45','Sunscreen','Maison Sol','Combination',1390000,'Sun protection','photo-1556229010-6c3f2c9ca5f8'],
['Petal Cream Blush','Makeup','Bloom Theory','All',760000,'Glow','photo-1596462502278-27bfdc403348'],
['Satin Lip Ritual','Makeup','Maison Sol','All',690000,'Glow','photo-1586495777744-4413f21062fa'],
['Fresh Face Skin Tint','Makeup','Everdew','All',1250000,'Glow','photo-1524504388940-b1c1722653e1'],
['Golden Hour Highlighter','Makeup','Pureleaf','All',920000,'Glow','photo-1512496015851-a90fb38ba796'],
['Scalp Reset Shampoo','Hair care','Pureleaf','All',850000,'Scalp care','photo-1527799820374-dcf8d9d4a388'],
['Silk Repair Hair Mask','Hair care','Bloom Theory','All',1100000,'Dryness','photo-1527799820374-dcf8d9d4a388'],
['Rosemary Root Elixir','Hair care','Everdew','All',995000,'Scalp care','photo-1608248543803-ba4f8c70ae0b'],
['Coconut Leave-In Mist','Hair care','Maison Sol','All',820000,'Dryness','photo-1556229010-6c3f2c9ca5f8'],
['Lavender Body Wash','Body care','Bloom Theory','All',760000,'Dryness','photo-1608571423902-eed4a5ad8108'],
['Shea Velvet Body Butter','Body care','Pureleaf','Dry',1020000,'Dryness','photo-1608248543803-ba4f8c70ae0b'],
['Sugar Rose Body Polish','Body care','Maison Sol','All',900000,'Glow','photo-1556228578-0d85b1a4d571'],
['Soft Hands Recovery Cream','Body care','Everdew','Dry',590000,'Dryness','photo-1601049541289-9b1b7bbbfe19'],
['The Morning Ritual Set','Gift sets','Bloom Theory','All',2750000,'Glow','photo-1608248543803-ba4f8c70ae0b'],
['Calm & Restore Gift Box','Gift sets','Pureleaf','Sensitive',3190000,'Sensitivity','photo-1556228578-0d85b1a4d571'],
['Weekend Glow Essentials','Gift sets','Everdew','All',2980000,'Dullness','photo-1601049541289-9b1b7bbbfe19'],
['The Nighttime Edit','Gift sets','Maison Sol','Dry',3450000,'Aging','photo-1556229010-6c3f2c9ca5f8']
];
const slug=(x:string)=>x.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function run(){
 const adminEmail=(process.env.SEED_ADMIN_EMAIL||'admin@glowcart.test').toLowerCase(),adminPassword=process.env.SEED_ADMIN_PASSWORD;
 if(!adminPassword||adminPassword==='CHANGE_ME_BEFORE_SEEDING'||adminPassword.length<12)throw new Error('Set a strong SEED_ADMIN_PASSWORD (12+ chars) before seeding');
 await db.insert(users).values({email:adminEmail,name:'GlowCart Administrator',passwordHash:await bcrypt.hash(adminPassword,12),role:'admin'}).onConflictDoNothing();
 const demoEmail='demo.customer@glowcart.test';const [demo]=await db.insert(users).values({email:demoEmail,name:'Amara Okonkwo',passwordHash:await bcrypt.hash(process.env.SEED_DEMO_PASSWORD||'DemoCustomer!2026',12)}).onConflictDoUpdate({target:users.email,set:{name:'Amara Okonkwo'}}).returning();
 for(let i=0;i<entries.length;i++){
 const [name,category,brand,skinType,price,concern,photo]=entries[i],s=slug(name);
 const [p]=await db.insert(products).values({slug:s,name,brand,category,skinType,description:`Discover ${name.toLowerCase()}, a thoughtfully crafted ${category.toLowerCase()} essential from ${brand}. A gentle everyday formula for hydrated, radiant-looking skin and effortless self-care.`,ingredients:'Aqua, glycerin, niacinamide, panthenol, botanical extracts (sample ingredient list; see packaging before use).',howToUse:'Apply a small amount as directed to clean skin. Patch test before first use. Follow product label instructions.',concerns:[concern],images:[`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1200&q=82`],featured:i%3===0,bestSeller:i%5===0,active:true}).onConflictDoUpdate({target:products.slug,set:{name,brand,category,skinType,concerns:[concern]}}).returning();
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
