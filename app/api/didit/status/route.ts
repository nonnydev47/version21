// app/api/didit/status/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import prismadb from "@/lib/prismadb";

export async function GET(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Try to find by primary id first, then fall back to legacy clerkId variants
    const record = await prismadb.user.findFirst({
      where: {
        OR: [
          { id: user.id },
        ],
      },
      select: { verificationStatus: true },
    });

    return NextResponse.json({ status: record?.verificationStatus ?? "pending" });
  } catch (err: any) {
    console.error("❌ Verification status error:", err);
    return NextResponse.json({ error: err?.message ?? "Internal error" }, { status: 500 });
  }
}