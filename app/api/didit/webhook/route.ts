// app/api/didit/webhook/route.ts
import prismadb from "@/lib/prismadb";
import crypto from "crypto";
import { revalidateTag } from "next/cache";

const WEBHOOK_SECRET = process.env.DIDIT_WEBHOOK_SECRET;

function normalizeStatus(raw?: string | null) {
  if (!raw) return { status: "pending", isVerified: false };
  const s = String(raw).toLowerCase();
  if (s.includes("approved")) return { status: "verified", isVerified: true };
  if (s.includes("declined") || s.includes("rejected")) return { status: "rejected", isVerified: false };
  if (s.includes("expired") || s.includes("abandoned")) return { status: "expired", isVerified: false };
  return { status: "pending", isVerified: false };
}

export async function POST(req: Request) {
  if (!WEBHOOK_SECRET) {
    console.error("❌ Missing DIDIT webhook secret (DIDIT_WEBHOOK_SECRET).");
    return new Response("Server misconfigured", { status: 500 });
  }

  const rawBody = await req.text();
  const signatureHeader = req.headers.get("x-signature") || req.headers.get("x-hub-signature") || "";

  const expectedSig = crypto.createHmac("sha256", WEBHOOK_SECRET).update(rawBody).digest("hex");

  try {
    const sigBuf = Buffer.from(signatureHeader, "hex");
    const expectedBuf = Buffer.from(expectedSig, "hex");
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      console.error("❌ Invalid webhook signature");
      return new Response("Invalid signature", { status: 403 });
    }
  } catch (err) {
    console.error("❌ Signature verification error:", err);
    return new Response("Invalid signature", { status: 403 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch (err) {
    console.error("❌ Invalid JSON payload:", err);
    return new Response("Bad payload", { status: 400 });
  }

  // vendor_data may be at root or in data object; support both and different key names
  let vendor = event.vendor_data ?? event.data?.vendor_data ?? event.vendorData ?? event.data?.vendorData ?? null;
  // support legacy fields
  vendor = vendor ?? event.userId ?? event.id ?? null;

  if (!vendor) {
    console.error("❌ Missing vendor_data / user id in webhook payload");
    return new Response("Missing vendor id", { status: 400 });
  }

  // If Didit was given the id as 'supabase_<id>' strip that prefix
  if (typeof vendor === "string" && vendor.startsWith("supabase_")) {
    vendor = vendor.replace(/^supabase_/, "");
  }

  // Attempt to find user by id first, then fall back to clerkId matching
  let user = await prismadb.user.findUnique({ where: { id: vendor } });
  if (!user) {
    // try match against clerkId (legacy)
    user = await prismadb.user.findUnique({ where: { clerkId: vendor } });
  }

  if (!user) {
    console.warn(`⚠️ No user found for vendor_data: ${vendor}`);
    return new Response("User not found", { status: 404 });
  }

  // Resolve status from event (support many shapes)
  const rawStatus = event.status ?? event.data?.status ?? event.type ?? event.event_type ?? event.state ?? null;
  const { status: normalized, isVerified } = normalizeStatus(rawStatus);

  // Idempotency: if nothing changed, short-circuit
  const currentStatus = user.verificationStatus ?? null;
  const currentVerified = !!user.isVerified;
  if (currentStatus === normalized && currentVerified === isVerified) {
    // still revalidate to ensure caches are up-to-date
    await revalidateTag(`rootUser-${user.id}`);
    return new Response(JSON.stringify({ updated: false }), { status: 200 });
  }

  // Prepare update payload
  const updateData: any = {
    verificationStatus: rawStatus ?? normalized,
    isVerified,
  };
  // Reset the modal flag on any status transition so user sees the result
  updateData.hasSeenVerifiedModal = false;

  try {
    const updated = await prismadb.user.update({
      where: { id: user.id },
      data: updateData,
    });

    // Create notification only for finished states (verified/rejected/expired)
    let notifMsg = "Your verification is pending.";
    if (normalized === "verified") notifMsg = "Your identity verification was successful!";
    else if (normalized === "rejected") notifMsg = "Your identity verification was rejected.";
    else if (normalized === "expired") notifMsg = "Your verification session expired. Please try again.";

    if (["verified", "rejected", "expired"].includes(normalized)) {
      await prismadb.notification.create({
        data: {
          recipientId: updated.id,
          title: "Verification Update",
          message: notifMsg,
          type: "verification",
          isRead: false,
        },
      });
    }

    await revalidateTag(`rootUser-${updated.id}`);

    const redirectUrl = event.decision?.callback ?? null;
    return new Response(JSON.stringify({ ok: true, redirect: redirectUrl ?? null }), { status: 200 });
  } catch (err) {
    console.error("❌ Failed to update user from webhook:", err);
    return new Response("Internal error", { status: 500 });
  }
}