import {NextRequest,NextResponse} from 'next/server';import {endSession} from '@/lib/auth';import {guard} from '@/lib/http';
export async function POST(req:NextRequest){const denied=guard(req);if(denied)return denied;await endSession();return NextResponse.json({ok:true});}
