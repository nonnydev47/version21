/* eslint-disable @typescript-eslint/no-explicit-any */
import { formatContent } from "@/types/mbSchema";
import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { getPrivateFeed } from "@/app/actions/getPrivateFeed";
import { getPublicFeed } from "@/app/actions/getPublicFeed";


// CHECK IF USER MATCHES TARGETED CRITERIA (Synchronous)
function isTargetedMatchSync(
  resourcePack: any,
  userId: string | undefined,
  interactionUserIds: Set<string>,
  buyerUserIds: Set<string>
): boolean {
  if (resourcePack.type !== 'targeted' || !userId) return false;

  // Check if user has interacted with the content creator
  if (interactionUserIds.has(resourcePack.userId)) return true;

  // Check if user has bought from this creator
  if (buyerUserIds.has(resourcePack.userId)) return true;

  return false;
}

//  SCORING FUNCTION 
function scoreFeedItem(item: any, userId?: string) {
  const now = Date.now();
  const createdAt = new Date(item.createdAt).getTime();
  const ageHours = (now - createdAt) / (1000 * 60 * 60);
  const ageDays = ageHours / 24;

  // Engagement inputs
  const interactions = item._count?.interactions ?? 0;
  const likes = item._count?.likes ?? 0;
  const comments = item._count?.comments ?? 0;
  const buys = item._count?.buys ?? 0;
  const pageViews = item._count?.pageViews ?? 0;

  // HEAVILY WEIGHT COMMERCIAL ACTIVITY
  const commerceScore = buys * 15;
  const commentScore = comments * 4;
  const likeScore = likes * 2;
  const interactionScore = interactions * 1;
  const viewScore = pageViews * 0.3;

  const totalEngagement = commerceScore + commentScore + likeScore + interactionScore + viewScore;
  const engagement = Math.log1p(totalEngagement) + 1;

  // MINIMAL TIME DECAY
  const timeDecayPower = 0.3;
  const recency = 1 / Math.pow(ageDays + 2, timeDecayPower);

  const commerceBoost = buys > 0 ? 2.0 : 1;
  const selfPenalty = (userId && item.userId === userId) ? 0.85 : 1;
  const connectionBoost = item.isFromPrivateFeed ? 1.3 : 1;

  const score = engagement * recency * commerceBoost * selfPenalty * connectionBoost;

  return {
    score,
    engagement,
    recency,
    ageHours,
    ageDays,
    commerceScore,
    totalEngagement,
  };
}

//  RESOURCE PACK BOOST CALCULATION 
function calculateResourcePackBoost(resourcePack: any, baseScore: number, userId?: string) {
  const now = new Date();

  // Check if pack is active
  if (!resourcePack.beginTime || !resourcePack.endTime) return 0;
  if (now < new Date(resourcePack.beginTime) || now > new Date(resourcePack.endTime)) return 0;

  // Base boost multiplier based on price paid
  // Higher price = stronger boost, but with diminishing returns (log scale)
  const priceBoost = Math.log1p(resourcePack.price / 100); // Normalize by 100 units

  // Time freshness - how recently was this boost purchased?
  const purchaseAge = (now.getTime() - new Date(resourcePack.createdAt).getTime()) / (1000 * 60 * 60 * 24);
  const freshnessBoost = 1 / Math.pow(purchaseAge + 1, 0.5);

  // Remaining time bonus - packs with more time left get slight advantage
  const remainingTime = (new Date(resourcePack.endTime).getTime() - now.getTime()) / (1000 * 60 * 60);
  const timeRemainingBoost = Math.min(remainingTime / 24, 1); // Cap at 1 day

  // Type-specific multipliers
  let typeMultiplier = 1;
  if (resourcePack.type === 'visibility') {
    typeMultiplier = 1.5; // Visibility packs show to everyone
  } else if (resourcePack.type === 'targeted') {
    typeMultiplier = 2.0; // Targeted packs are more valuable (personalized)
  }

  // Calculate final boost score
  const boostScore = (priceBoost + freshnessBoost + timeRemainingBoost) * typeMultiplier;

  return boostScore;
}

//  CHECK IF USER MATCHES TARGETED CRITERIA 
async function isTargetedMatch(resourcePack: any, userId?: string): Promise<boolean> {
  if (resourcePack.type !== 'targeted' || !userId) return false;

  // Check if user has interacted with the content creator
  const hasInteracted = await prismadb.interaction.findFirst({
    where: {
      userId: userId,
      content: {
        userId: resourcePack.userId,
      },
    },
  });

  if (hasInteracted) return true;

  // Check if user has bought from this creator
  const hasBought = await prismadb.buy.findFirst({
    where: {
      buyerCustomerId: userId,
      content: {
        userId: resourcePack.userId,
      },
    },
  });

  if (hasBought) return true;

  return false;
}

//  MERGED FEED 
export async function getMergedFeed(
  userId?: string,
  cursor?: string,
  limit = 20,
  search = "",
  filter = "all"
) {

  const cursorScore = cursor ? parseFloat(cursor) : null;
  const now = new Date();

  const interactionUserIds = new Set<string>();
  const buyerUserIds = new Set<string>();

  if (userId) {
    const [interactions, purchases] = await Promise.all([
      prismadb.interaction.findMany({
        where: { userId },
        select: { content: { select: { userId: true } } }
      }),
      prismadb.buy.findMany({
        where: { buyerCustomerId: userId },
        select: { content: { select: { userId: true } } }
      })
    ]);

    interactions.forEach(i => i.content?.userId && interactionUserIds.add(i.content.userId));
    purchases.forEach(p => p.content?.userId && buyerUserIds.add(p.content.userId));
  }

  // Fetch feeds
  const [privateFeedData, publicFeedData] = await Promise.all([
    userId
      ? getPrivateFeed(userId, undefined, 500, search, filter)
      : { contents: [], nextCursor: null },
    getPublicFeed(undefined, 500, search, filter),
  ]);

  // Mark private feed items
  const privateContents = privateFeedData.contents.map(item => ({
    ...item,
    isFromPrivateFeed: true,
  }));

  const publicContents = publicFeedData.contents.map(item => ({
    ...item,
    isFromPrivateFeed: false,
  }));

  // Merge and deduplicate
  const mergedMap = new Map<string, any>();
  [...privateContents, ...publicContents].forEach((item) => {
    if (!mergedMap.has(item.id)) {
      mergedMap.set(item.id, item);
    }
  });

  //  FETCH ACTIVE RESOURCE PACKS 
  const activeResourcePacks = await prismadb.resourcePack.findMany({
    where: {
      beginTime: { lte: now },
      endTime: { gte: now },
      contentId: { not: null },
    },
    include: { content: { select: { id: true } } },
  });

  // Build a map of contentId -> resourcePacks
  const boostMap = new Map<string, any[]>();
  for (const pack of activeResourcePacks) {
    if (!pack.contentId) continue;

    if (pack.type === 'targeted' && userId) {
      // Use the pre-fetched Sets instead of hitting the DB in a loop
      const matches = isTargetedMatchSync(pack, userId, interactionUserIds, buyerUserIds);
      if (!matches) continue;
    }

    if (!boostMap.has(pack.contentId)) {
      boostMap.set(pack.contentId, []);
    }
    boostMap.get(pack.contentId)!.push(pack);
  }

  //  SCORE ALL POSTS WITH BOOSTS 
  let allPosts = Array.from(mergedMap.values()).map(item => {
    const scoring = scoreFeedItem(item, userId);
    let finalScore = scoring.score;
    let boostAmount = 0;
    let isBoosted = false;
    let boostDetails = null;

    // Check if this post has active resource packs
    const resourcePacks = boostMap.get(item.id);
    if (resourcePacks && resourcePacks.length > 0) {
      // If multiple packs exist for same content, use the strongest one
      let maxBoost = 0;
      let bestPack = null;

      for (const pack of resourcePacks) {
        const boost = calculateResourcePackBoost(pack, scoring.score, userId);
        if (boost > maxBoost) {
          maxBoost = boost;
          bestPack = pack;
        }
      }

      if (maxBoost > 0) {
        boostAmount = maxBoost;
        isBoosted = true;
        boostDetails = bestPack;

        // Apply boost multiplier to base score
        finalScore = scoring.score * (1 + boostAmount);
      }
    }

    return {
      ...item,
      _score: finalScore,
      _baseScore: scoring.score,
      _boostAmount: boostAmount,
      _isBoosted: isBoosted,
      _boostDetails: boostDetails,
      _engagement: scoring.engagement,
      _recency: scoring.recency,
      _ageHours: scoring.ageHours,
      _ageDays: scoring.ageDays,
      _commerceScore: scoring.commerceScore,
      _totalEngagement: scoring.totalEngagement,
    };
  });

  // Filter out anonymous posts
  allPosts = allPosts.filter(item => item.clerkId && item.clerkId !== 'anonymous');

  //  USER RECENT POST (PRIORITY) 
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  let userRecentPost: any = null;

  if (userId) {
    const userRecentPosts = allPosts.filter(
      item => item.userId === userId && new Date(item.createdAt) > oneHourAgo
    );

    if (userRecentPosts.length > 0) {
      userRecentPosts.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      userRecentPost = userRecentPosts[0];
      allPosts = allPosts.filter(item => item.id !== userRecentPost.id);
    }
  }

  //  SORT BY SCORE (with boost) 
  allPosts.sort((a, b) => {
    const scoreDiff = b._score - a._score;
    if (Math.abs(scoreDiff) > 0.001) return scoreDiff;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  //  ENFORCE BOOST SLOT LIMITS 
  // Maximum 3 boosted posts per 20 posts (15% max)
  const maxBoostedPerBatch = Math.floor(limit * 0.15);

  let boostedCount = 0;
  const balancedPosts: any[] = [];
  const unboostedQueue: any[] = [];

  for (const post of allPosts) {
    if (post._isBoosted && boostedCount < maxBoostedPerBatch) {
      balancedPosts.push(post);
      boostedCount++;
    } else if (post._isBoosted) {
      // Too many boosted posts - convert to regular score
      unboostedQueue.push({
        ...post,
        _score: post._baseScore, // Revert to base score
        _isBoosted: false,
      });
    } else {
      balancedPosts.push(post);
    }
  }

  // Merge unboosted overflow back in, sorted by base score
  if (unboostedQueue.length > 0) {
    const combined = [...balancedPosts, ...unboostedQueue];
    combined.sort((a, b) => {
      const scoreDiff = b._score - a._score;
      if (Math.abs(scoreDiff) > 0.001) return scoreDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    allPosts = combined;
  } else {
    allPosts = balancedPosts;
  }


  //  CURSOR FILTERING 
  if (cursorScore !== null) {
    allPosts = allPosts.filter(post => post._score < cursorScore);
  }

  //  PAGINATION 
  const postsToReturn = allPosts.slice(0, limit);
  const hasMore = allPosts.length > limit;

  const nextCursor = hasMore && postsToReturn.length > 0
    ? String(postsToReturn[postsToReturn.length - 1]._score)
    : null;

  // Prepend user's recent post if exists (only on first page)
  let finalContents = postsToReturn;
  if (userRecentPost && !cursorScore) {
    finalContents = [userRecentPost, ...postsToReturn.slice(0, limit - 1)];
  }

  // Clean up scoring metadata before returning
  const cleanedContents = finalContents.map(item => {
    const {
      _score, _baseScore, _boostAmount, _isBoosted, _boostDetails,
      _engagement, _recency, _ageHours, _ageDays,
      _commerceScore, _totalEngagement, isFromPrivateFeed, ...rest
    } = item;
    return rest;
  });

  return {
    contents: cleanedContents.map(formatContent),
    nextCursor,
    totalPosts: mergedMap.size,
    debugInfo: {
      publicFetched: publicFeedData.contents.length,
      privateFetched: privateFeedData.contents.length,
      uniquePosts: mergedMap.size,
      activeBoosts: activeResourcePacks.length,
      boostedInFeed: finalContents.filter(p => p._isBoosted).length,
      topScores: finalContents.slice(0, 5).map(p => ({
        id: p.id,
        title: p.title?.substring(0, 30),
        score: p._score?.toFixed(4),
        baseScore: p._baseScore?.toFixed(4),
        boosted: p._isBoosted || false,
        boostAmount: p._boostAmount ? `+${(p._boostAmount * 100).toFixed(0)}%` : '0%',
        ageDays: Math.round(p._ageDays || 0),
        buys: p._count?.buys || 0,
      })),
    },
  };
}

//  GET API 
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const cursor = searchParams.get("cursor") || undefined;
    const userId = searchParams.get("userId") || undefined;
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    const data = await getMergedFeed(userId, cursor, limit);
    console.log('[MergedFeed Response]', {
      contentCount: data.contents.length,
      nextCursor: data.nextCursor,
      debugInfo: data.debugInfo,
    });

    return NextResponse.json(data);
  } catch (err) {
    console.error("Merged feed GET Error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}