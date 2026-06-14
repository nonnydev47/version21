import prismadb from '../prismadb';

export async function processReferralEarnings(buyerId: string) {
  // Prevent duplicate payouts
  const alreadyPaid = await prismadb.affiliateEarning.findFirst({
    where: { referredUserId: buyerId },
  });

  if (alreadyPaid) return;

  // Fetch buyer
  const buyer = await prismadb.user.findUnique({
    where: { id: buyerId },
    select: { referredBy: true, affiliateParentId: true },
  });

  if (!buyer?.referredBy) return;

  // Prevent self-referral
  if (buyerId === buyer.referredBy) return;

  // Fetch the referrer
  const referrer = await prismadb.user.findUnique({
    where: { id: buyer.referredBy },
    select: {
      id: true,
      isAffiliateParent: true,
      affiliateParentId: true,
    },
  });

  if (!referrer) return;

  /* -------------------------------------------
     CASE A — Referrer is NORMAL
  -------------------------------------------- */
  if (!referrer.isAffiliateParent && !referrer.affiliateParentId) {
    // Normal referral payout
    await prismadb.affiliateEarning.create({
      data: {
        userId: referrer.id,
        referredUserId: buyerId,
        amount: 1500,
        type: 'NORMAL_REFERRAL',
      },
    });

    // NEW: also pay affiliate parent (override) if buyer belongs to one
    if (buyer.affiliateParentId) {
      await prismadb.affiliateEarning.create({
        data: {
          userId: buyer.affiliateParentId,
          referredUserId: buyerId,
          amount: 500,
          type: 'AFFILIATE_PARENT_OVERRIDE',
        },
      });
    }

    return;
  }

  /* -------------------------------------------
     CASE B — Referrer is Affiliate Parent
  -------------------------------------------- */
  if (referrer.isAffiliateParent) {
    return await prismadb.affiliateEarning.create({
      data: {
        userId: referrer.id,
        referredUserId: buyerId,
        amount: 2500,
        type: 'AFFILIATE_PARENT_DIRECT',
      },
    });
  }

  /* -------------------------------------------
     CASE C — Referrer is Affiliate Child
  -------------------------------------------- */
  if (referrer.affiliateParentId) {
    // Pay child
    await prismadb.affiliateEarning.create({
      data: {
        userId: referrer.id,
        referredUserId: buyerId,
        amount: 2500,
        type: 'AFFILIATE_CHILD_DIRECT',
      },
    });

    // Pay parent override
    return await prismadb.affiliateEarning.create({
      data: {
        userId: referrer.affiliateParentId,
        referredUserId: buyerId,
        amount: 500,
        type: 'AFFILIATE_PARENT_OVERRIDE',
      },
    });
  }
}
