// app/api/didit/start/route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(req: Request) {
  try {
    const { id, returnUrl } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "Missing user id" }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user: sessionUser },
      error: sessionErr,
    } = await supabase.auth.getUser();

    if (sessionErr || !sessionUser) {
      console.error("[Didit Start] Not authenticated:", sessionErr?.message);
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    if (sessionUser.id !== id) {
      console.error(
        "[Didit Start] Auth mismatch",
        { sessionId: sessionUser.id, id }
      );
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const workflowId = process.env.DIDIT_WORKFLOW_ID;
    const apiKey = process.env.DIDIT_API;

    if (!workflowId || !apiKey) {
      console.error("❌ Missing Didit configuration");
      return NextResponse.json(
        { error: "Verification service not configured" },
        { status: 500 }
      );
    }

    const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/didit/callback?userId=${id}&returnUrl=${encodeURIComponent(
      returnUrl ?? ""
    )}`;

    const diditRes = await fetch("https://verification.didit.me/v2/session/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        workflow_id: workflowId,
        vendor_data: id,
        callback: callbackUrl,
      }),
    });

    if (!diditRes.ok) {
      const errText = await diditRes.text();
      console.error("❌ Didit API error:", diditRes.status, errText);
      return NextResponse.json(
        { error: "Verification service error. Please try again later." },
        { status: diditRes.status }
      );
    }

    const data = await diditRes.json();

    return NextResponse.json({
      url: data?.url,
      workflowId,
      sessionId: data?.id ?? null,
    });
  } catch (err: any) {
    console.error("❌ Internal error:", err);
    return NextResponse.json({ error: err?.message ?? "Internal error" }, { status: 500 });
  }
}