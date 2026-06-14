// lib/fetch-user-details.ts
import prismadb from '@/lib/prismadb';
import { unstable_cache } from 'next/cache';
import {
  basicUserDetailsSelect,
  transformPrismaToUserDetails,
  createDefaultUserDetails,
  UserDetails,
} from './user-select';

interface FetchUserDetailsParams {
  clerkId?: string;
  username?: string;
  cache?: boolean;
}

/**
 * Fetch user details by clerkId or username
 * Works both server-side and client-side (via API)
 */
export async function fetchUserDetails(
  params: FetchUserDetailsParams
): Promise<UserDetails> {
  // always return canonical UserDetails
  const { clerkId: initialClerkId, username, cache = true } = params;

  let clerkId = initialClerkId;

  // If username is provided but clerkId missing, look up clerkId first
  if (!clerkId && username) {
    const user = await prismadb.user.findFirst({
      where: {
        username: { equals: username, mode: 'insensitive' },
      },
      select: { clerkId: true },
    });

    clerkId = user?.clerkId;
  }

  // If no clerkId found, return guest
  if (!clerkId) {
    return createDefaultUserDetails();
  }

  // Fetch either cached or fresh
  const fetchFromDb = async (): Promise<UserDetails> => {
    const prismaData = await prismadb.user.findFirst({
      where: { clerkId },
      select: basicUserDetailsSelect,
    });

    if (!prismaData) return createDefaultUserDetails();

    // Transform to canonical UserDetails
    return transformPrismaToUserDetails(prismaData);
  };

  if (cache) {
    const cacheKey = `userDetails-${clerkId}`;
    return unstable_cache(fetchFromDb, [cacheKey], {
      revalidate: 60,
      tags: [`userDetails-${clerkId}`],
    })();
  }

  return fetchFromDb();
}
