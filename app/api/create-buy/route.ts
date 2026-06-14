import { NextResponse } from 'next/server';
import { buyFormClient } from '@/lib/data';
import { createBuy } from '@/app/actions/createBuy';

export async function POST(req: Request) {
  try {
    const body: buyFormClient = await req.json();
    const buy = await createBuy(body);
    return NextResponse.json(buy);
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
