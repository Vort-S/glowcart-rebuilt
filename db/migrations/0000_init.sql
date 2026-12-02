CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE TABLE IF NOT EXISTS "users" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "email" varchar(255) NOT NULL UNIQUE, "name" text NOT NULL, "password_hash" text NOT NULL, "role" varchar(20) NOT NULL DEFAULT 'customer', "created_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "sessions" (
 "token_hash" varchar(64) PRIMARY KEY, "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade, "expires_at" timestamptz NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "products" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "slug" varchar(200) NOT NULL UNIQUE, "name" text NOT NULL, "brand" text NOT NULL, "category" text NOT NULL, "description" text NOT NULL, "ingredients" text NOT NULL, "how_to_use" text NOT NULL, "skin_type" text NOT NULL DEFAULT 'All', "concerns" text[] NOT NULL DEFAULT '{}'::text[], "images" text[] NOT NULL DEFAULT '{}'::text[], "featured" boolean NOT NULL DEFAULT false, "best_seller" boolean NOT NULL DEFAULT false, "active" boolean NOT NULL DEFAULT true, "created_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "products_category_idx" ON "products" ("category");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "variants" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE cascade, "label" text NOT NULL, "sku" varchar(120) NOT NULL UNIQUE, "price_minor" integer NOT NULL CHECK("price_minor">0), "stock" integer NOT NULL DEFAULT 0 CHECK("stock">=0)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "carts" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "user_id" uuid REFERENCES "users"("id") ON DELETE cascade, "guest_hash" varchar(64) UNIQUE, "created_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "one_user_cart" ON "carts" ("user_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "cart_items" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "cart_id" uuid NOT NULL REFERENCES "carts"("id") ON DELETE cascade, "variant_id" uuid NOT NULL REFERENCES "variants"("id") ON DELETE cascade, "quantity" integer NOT NULL CHECK("quantity">0 AND "quantity"<=20), CONSTRAINT "one_cart_variant" UNIQUE("cart_id","variant_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "wishlist" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade, "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE cascade, CONSTRAINT "one_user_wishlist_product" UNIQUE("user_id","product_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "addresses" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade, "label" text NOT NULL DEFAULT 'Home', "recipient" text NOT NULL, "line1" text NOT NULL, "line2" text NOT NULL DEFAULT '', "city" text NOT NULL, "state" text NOT NULL, "postal_code" text NOT NULL, "country" text NOT NULL DEFAULT 'NG', "phone" text NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "coupons" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "code" varchar(40) NOT NULL UNIQUE, "kind" varchar(10) NOT NULL, "value" integer NOT NULL CHECK("value">0), "min_subtotal_minor" integer NOT NULL DEFAULT 0 CHECK("min_subtotal_minor">=0), "max_uses" integer NOT NULL DEFAULT 100 CHECK("max_uses">0), "used_count" integer NOT NULL DEFAULT 0 CHECK("used_count">=0), "expires_at" timestamptz, "active" boolean NOT NULL DEFAULT true
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "orders" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "user_id" uuid REFERENCES "users"("id") ON DELETE set null, "email" text NOT NULL, "status" varchar(20) NOT NULL DEFAULT 'pending', "stripe_session_id" text UNIQUE, "stripe_payment_intent_id" text, "shipping_address" jsonb NOT NULL, "shipping_method" text NOT NULL, "subtotal_minor" integer NOT NULL, "shipping_minor" integer NOT NULL, "tax_minor" integer NOT NULL, "discount_minor" integer NOT NULL, "total_minor" integer NOT NULL, "coupon_id" uuid REFERENCES "coupons"("id") ON DELETE set null, "created_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "orders_user_idx" ON "orders" ("user_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "order_items" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE cascade, "variant_id" uuid REFERENCES "variants"("id") ON DELETE set null, "product_id" uuid REFERENCES "products"("id") ON DELETE set null, "name" text NOT NULL, "variant_label" text NOT NULL, "sku" text NOT NULL, "price_minor" integer NOT NULL, "quantity" integer NOT NULL CHECK("quantity">0)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "reviews" (
 "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE cascade, "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade, "rating" integer NOT NULL CHECK("rating" BETWEEN 1 AND 5), "skin_type" text NOT NULL, "comment" text NOT NULL, "approved" boolean NOT NULL DEFAULT false, "created_at" timestamptz NOT NULL DEFAULT now(), CONSTRAINT "one_user_review_product" UNIQUE("user_id","product_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "payment_events" ("id" text PRIMARY KEY, "created_at" timestamptz NOT NULL DEFAULT now());
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "password_resets" ("token_hash" varchar(64) PRIMARY KEY, "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade, "expires_at" timestamptz NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "newsletters" ("email" varchar(255) PRIMARY KEY, "created_at" timestamptz NOT NULL DEFAULT now());
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "rate_limits" ("key" varchar(64) PRIMARY KEY, "count" integer NOT NULL DEFAULT 0, "window_start" timestamptz NOT NULL);
