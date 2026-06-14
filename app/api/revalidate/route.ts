import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const tag = searchParams.get('tag');
  if (tag) revalidateTag(tag);
  return NextResponse.json({ revalidated: true });
}
