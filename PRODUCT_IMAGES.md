# GlowCart catalog imagery

The catalog uses **32 original, product-specific SVG mockup illustrations** in `public/product-images/` instead of the previous repeated generic stock-photo URLs. Each illustration names its fictional product and visually matches its form (cleanser, serum dropper, cream jar, sunscreen tube, makeup compact or lipstick, haircare, bodycare, or gift set). Each of the eight category cards has a separate category collage in `public/product-images/categories/`.

**Accuracy:** These are illustrative packaging mockups created for a university demonstration and **not genuine photographs of commercial goods**. Do not present the illustrations or fictional ingredient lists as actual manufactured products. Replace with licensed photos of actual inventory before converting this course demo to a real store.

The seed script now selects the local SVG assets, including when products already exist. Product images for the current production database have been updated separately to these paths. Next.js serves the local static assets without Unsplash URL dependencies.

To update imagery, replace the corresponding SVG file under `public/product-images/` while preserving the filename, or update the `products.images` array in PostgreSQL to an accurate, permissioned asset URL.
