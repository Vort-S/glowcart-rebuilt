import {NextRequest,NextResponse} from 'next/server';
import {ZodError} from 'zod';
export function fail(message:string,status=400){return NextResponse.json({error:message},{status});}
export function jsonError(e:unknown){if(e instanceof ZodError)return fail(e.flatten().formErrors.join('; ')||'Invalid fields',400);console.error('Request failed:',e instanceof Error?e.name:'unexpected');return fail('Unable to complete request',500);}
// Same-origin verification guards all cookie-authenticated state-changing requests against CSRF.
export function checkOrigin(req:NextRequest){const origin=req.headers.get('origin');const host=req.headers.get('x-forwarded-host')||req.headers.get('host');if(!origin||!host)return false;try{const url=new URL(origin);return url.host===host&&(url.protocol==='https:'||url.hostname==='localhost'||url.hostname==='127.0.0.1');}catch{return false;}}
export function guard(req:NextRequest){return checkOrigin(req)?null:fail('Request origin is not allowed',403);}
export function getIp(req:NextRequest){return (req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim().slice(0,80);}
