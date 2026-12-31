import { NextResponse } from 'next/server';
import { currentCustomer } from '@/lib/customer-auth';
export async function GET() { return NextResponse.json({ customer: await currentCustomer() }, { headers: { 'Cache-Control': 'no-store, max-age=0' } }); }
