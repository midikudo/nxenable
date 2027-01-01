import { NextResponse } from 'next/server';
import { measurementId } from '@/lib/analytics';
export const dynamic='force-dynamic';
export function GET(){
 return NextResponse.json({measurementId:measurementId(process.env.EXNABLE_GA4_ID)},{headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
}
