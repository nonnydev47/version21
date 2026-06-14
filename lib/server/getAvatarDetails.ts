import "server-only";
import prismadb from "@/lib/prismadb";
import { unstable_cache, revalidateTag } from "next/cache";

export const getAvatarDetails = (clerkId?: string) =>
  unstable_cache(
    async () => {
      if (!clerkId) {
        return {
          username: null,
          clerkId: null,
          profilePicture: null,
          name: null,
          isVerified: false,
        };
      }

      const user = await prismadb.user.findUnique({
        where: { clerkId },
        select: {
          id: true,
          clerkId: true,
          username: true,
          profilePicture: true,
          name: true,
          isVerified: true,
        },
      });

      return (
        user ?? {
          username: null,
          clerkId: null,
          profilePicture: null,
          name: null,
          isVerified: false,
        }
      );
    },
    [clerkId ?? "guest"],
    {
      tags: [clerkId ? `user-avatar-${clerkId}` : "user-avatar-guest"],
      revalidate: 60,
    }
  )();

export async function revalidateAvatarCache(clerkId: string) {
  revalidateTag(`user-avatar-${clerkId}`);
}
