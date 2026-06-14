// app/api/didit/callback/route.ts
import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { revalidateTag } from "next/cache";

function mapStatus(raw?: string) {
  if (!raw) return { normalized: "pending", isVerified: false };
  const s = raw.toLowerCase();
  if (s === "approved" || s.includes("approved")) return { normalized: "verified", isVerified: true };
  if (s === "declined" || s.includes("declined") || s.includes("rejected")) return { normalized: "rejected", isVerified: false };
  if (s === "expired" || s === "abandoned") return { normalized: "expired", isVerified: false };
  return { normalized: "pending", isVerified: false };
}

function sanitizeReturnUrl(returnUrl?: string) {
  if (!returnUrl) return "/";
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const validated = new URL(returnUrl, base);
    return validated.href;
  } catch {
    return "/";
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    // Accept multiple names for compatibility: vendor_data (preferred), userId, id
    const userId = searchParams.get("vendor_data") ?? searchParams.get("userId") ?? searchParams.get("id");
    const rawStatus = searchParams.get("status") ?? searchParams.get("event_type") ?? undefined;
    const returnUrlEncoded = searchParams.get("returnUrl") ?? "/";

    if (!userId) {
      console.warn("[Didit Callback] Missing user id (vendor_data/userId/id)");
      return NextResponse.redirect(new URL("/", req.url));
    }

    const { normalized, isVerified } = mapStatus(rawStatus);

    try {
      // Update user record
      const updated = await prismadb.user.update({
        where: { id: userId },
        data: {
          verificationStatus: rawStatus ?? normalized,
          isVerified,
        },
      });

      // Create a notification for the user
      const notifTitle = "Verification Update";
      let notifMsg = "Your verification is pending.";
      if (isVerified) notifMsg = "Your identity verification was successful!";
      else if (normalized === "rejected") notifMsg = "Your identity verification was rejected.";
      else if (normalized === "expired") notifMsg = "Your verification session expired. Please try again.";

      await prismadb.notification.create({
        data: {
          recipientId: updated.id,
          title: notifTitle,
          message: notifMsg,
          type: "verification",
          isRead: false,
        },
      });

      revalidateTag(`rootUser-${updated.id}`);
    } catch (err) {
      console.error("[Didit Callback] DB update/notify failed:", err);
      // proceed to redirect anyway
    }

    const returnUrl = sanitizeReturnUrl(returnUrlEncoded);
    return NextResponse.redirect(returnUrl);
  } catch (err: any) {
    console.error("❌ Didit callback GET error:", err);
    return NextResponse.redirect(new URL("/", req.url));
  }
}