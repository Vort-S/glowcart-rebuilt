import 'server-only';
import Stripe from 'stripe';
let instance:Stripe|null=null;
export function stripe(){if(!process.env.STRIPE_SECRET_KEY)throw new Error('STRIPE_SECRET_KEY not configured');if(!process.env.STRIPE_SECRET_KEY.startsWith('sk_test_'))throw new Error('GlowCart requires Stripe test mode credentials');return instance||=new Stripe(process.env.STRIPE_SECRET_KEY,{apiVersion:'2025-03-31.basil'});}
