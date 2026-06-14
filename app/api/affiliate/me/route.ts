import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { createClient } from "@/utils/supabase/server";

export interface AffiliateDashboardPageProps {
  isAffiliateParent: boolean;
  affiliateCode: string | null;
  refCode: string | null;
  affiliateParentId: string | null;
  totalEarnings: number;
  earnings: ({
    referredUser: {
      id: string;
      email: string;
      username: string | null;
    };
  } & {
    id: string;
    createdAt: Date;
    amount: number;
    type: string;
    userId: string;
    referredUserId: string;
  })[];
  allReferrals: {
    id: string;
    email: string;
    username: string | null;
    createdAt: Date;
    storeSubscriptionStatus: string | null;
  }[];
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!user.id)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userDetails = await prismadb.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        refCode: true,
        affiliateCode: true,
        isAffiliateParent: true,
        affiliateParentId: true,
      },
    });

    if (!userDetails)
      return NextResponse.json({ error: "Not found" }, { status: 404 });

    // ✅ Run both queries in parallel using Promise.all
    const [earnings, allReferrals] = await Promise.all([
      prismadb.affiliateEarning.findMany({
        where: { userId: user.id },
        include: {
          referredUser: { select: { id: true, email: true, username: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prismadb.user.findMany({
        where: {
          referredBy: userDetails?.refCode,
        },
        select: {
          id: true,
          email: true,
          username: true,
          createdAt: true,
          storeSubscriptionStatus: true,
        },
      }),
    ]);

    const totalEarnings = earnings.reduce((s, e) => s + e.amount, 0);

    return NextResponse.json({
      isAffiliateParent: userDetails.isAffiliateParent,
      affiliateCode: userDetails.affiliateCode,
      refCode: userDetails.refCode,
      affiliateParentId: userDetails.affiliateParentId,
      totalEarnings,
      earnings,
      allReferrals,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}
