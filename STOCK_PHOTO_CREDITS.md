# Product stock-photo sources and accuracy

GlowCart is a **fictional CSC 415 course project**. The images displayed on products and category pages are **real-world stock photographs** from Unsplash, not original GlowCart pack shots. Photos may depict third-party brand labels, and do **not** establish a relationship, endorsement, or product identity. The fictional product descriptions, labels, brands, SPF claims and prices belong to the educational demo only.

The stock URLs are mapped in `db/stock-photos.ts`; the seed script uses those same URLs, and the production database was updated accordingly. There are 32 unique photos for 32 catalog products, plus a distinct photo for each homepage category tile (some category images show one product also present in the catalog). This corrects the previous reuse of generic skincare photos and replaces the intermediate product SVG illustrations.

**Photo source:** [Unsplash License](https://unsplash.com/license). The selected photo pages are linked below. Unsplash permits free use of photos subject to license terms. Review terms and permissions if using photos beyond a university demonstration, especially where visible real-world trademarks might imply the pictured product is actually offered for sale. Real commercial sites should use licensed photos of the exact products stocked.

- Cloud Milk Gentle Cleanser: https://unsplash.com/photos/a-tube-of-gel-face-cleanser-sitting-on-a-wall-W5nDXs8w1wU
- Green Tea Foam Cleanser: https://unsplash.com/photos/foaming-cleanser-bottle-with-natural-elements-vZUuN08D8L8
- Rosewater Cleansing Balm: https://unsplash.com/photos/turmeric-scrub-jar-and-face-wash-pump-bottle-RVg8q37bsAM
- Citrus Brightening Wash: https://unsplash.com/photos/a-bottle-of-gel-facial-cleanser-ppk8KD_CS-w
- Vitamin C Glow Drops: https://unsplash.com/photos/serum-is-being-poured-from-a-dropper-bottle-j24HPh0Q84g
- Barrier Repair Niacinamide: https://unsplash.com/photos/niacinamide-serum-bottle-with-dropper-and-small-flask-Oamh_ZWioZU
- Midnight Retinol Serum: https://unsplash.com/photos/retinol-serum-bottle-with-dropper-on-display-stand-tOv0V_U-qTs
- Hydra Dew Hyaluronic Serum: https://unsplash.com/photos/clear-serum-bottle-with-dropper-on-reflective-surface-tuLAz4SBaCs
- Ceramide Cloud Cream: https://unsplash.com/photos/cream-jar-with-open-lid-JB8hxCd1Ai8
- Oil-Free Daily Gel: https://unsplash.com/photos/white-cream-jar-with-gold-accents-on-tiered-display-CsXj29MoJts
- Calm Skin Recovery Lotion: https://unsplash.com/photos/a-woman-is-putting-a-lotion-on-her-face-zoYLGk2oULA
- Peptide Firming Night Cream: https://unsplash.com/photos/jar-of-luxurious-white-face-cream-with-silver-lid-7Cbs1ZJaPb0
- Everyday Mineral SPF 50: https://unsplash.com/photos/a-bottle-of-sunscreen-and-a-tube-of-sunscreen-on-a-bed-ozIM9hq5dyo
- Invisible Sun Gel SPF 50: https://unsplash.com/photos/a-tube-of-sunscreen-in-the-water-pcLurxyZy0M
- Glow Tint SPF 30: https://unsplash.com/photos/a-tube-of-sunscreen-sitting-on-top-of-a-table-vPCk_jmeRy0
- Silky Sun Fluid SPF 45: https://unsplash.com/photos/a-tube-of-sunscreen-on-a-white-surface-UvxGbB04PKk
- Petal Cream Blush: https://unsplash.com/photos/assorted-cosmetic-products-K4vGUuX1jtQ
- Satin Lip Ritual: https://unsplash.com/photos/red-lipstick-on-white-surface-NnsqpLjiA94
- Fresh Face Skin Tint: https://unsplash.com/photos/estee-lauder-foundation-bottle-with-dried-flowers-SUgWobrSgvs
- Golden Hour Highlighter: https://unsplash.com/photos/brown-and-white-makeup-brush--mL_wjfact0
- Scalp Reset Shampoo: https://unsplash.com/photos/shampoo-bottle-on-bamboo-with-green-background-Gp3s0bquEkE
- Silk Repair Hair Mask: https://unsplash.com/photos/a-table-topped-with-a-jar-of-hair-mask-next-to-a-plant-omY18KP7_Cw
- Rosemary Root Elixir: https://unsplash.com/photos/a-bottle-of-hair-care-sitting-on-top-of-a-table-SuA17rX4fy8
- Coconut Leave-In Mist: https://unsplash.com/photos/a-close-up-of-a-bottle-on-the-counter-TvOKn6nV4Jc
- Lavender Body Wash: https://unsplash.com/photos/a-bottle-of-body-wash-sitting-on-a-counter-next-to-a-pink-flower-PIaZTuDvGDo
- Shea Velvet Body Butter: https://unsplash.com/photos/three-jars-of-body-butter-sitting-on-top-of-a-wooden-board-P8Pv7kyxZTo
- Sugar Rose Body Polish: https://unsplash.com/photos/a-jar-of-himalayan-rose-body-scrub-on-a-pink-cloth-jVUzwl1v0yE
- Soft Hands Recovery Cream: https://unsplash.com/photos/three-tubes-of-hand-cream-and-a-tube-of-lotion-ualflLgr6nc
- The Morning Ritual Set: https://unsplash.com/photos/skincare-gift-set-with-cleanser-and-serum-pDBxHgbTGzM
- Calm & Restore Gift Box: https://unsplash.com/photos/pink-herborist-box-with-wild-rose-hand-cream-and-tin-mFldiUWSM2M
- Weekend Glow Essentials: https://unsplash.com/photos/various-skincare-bottles-and-jars-arranged-on-a-shelf-lGxeKOA6aps
- The Nighttime Edit: https://unsplash.com/photos/skincare-bottles-and-jar-on-shelf-with-plant-2c5R1rXF3sQ

## Black and brown skin representation update

All intentionally human-focused GlowCart homepage imagery now shows Black or brown-skinned models. The hero image is a Black woman applying cream by Leighann Blackwood (https://unsplash.com/photos/a-woman-is-putting-a-lotion-on-her-face-OSC6FLeoEOE); the skin-quiz lifestyle photograph is a Black woman by Ben Masora (https://unsplash.com/photos/a-black-woman-with-a-smile-on-her-face-vdFuXosnMGY).

Product images with unverified or light-skinned hands and faces were replaced either with Black/brown-skinned skin-care imagery (e.g. Calm Skin Recovery Lotion, photograph by Leighann Blackwood) or with non-human packaging and product still lifes (for sunscreen, hair mist, hand cream, and gift collections). This retains actual stock photographs rather than generated art.

The fictional product names and packaging may not match the real products in the representative photos. Check the stock-photo licensing conditions for commercial use, and replace with genuine product photography if this becomes an operating shop.
