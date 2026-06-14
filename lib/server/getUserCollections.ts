import prismadb from "@/lib/prismadb";
import { unstable_cache } from "next/cache";
import { UserCollections } from "@/components/custom-ui/wrappers/navbar-wrapper";

export const getUserCollectionsCached = (userId: string) =>
    unstable_cache(
        async (): Promise<UserCollections> => {
            const [packs, bundles] = await Promise.all([
                prismadb.resourcePack.findMany({
                    where: { userId },
                    include: { content: true },
                    orderBy: { createdAt: "desc" },
                }),

                prismadb.resourceBundlePack.findMany({
                    where: {
                        resourcePacks: {
                            some: { userId },
                        },
                    },
                    include: { resourcePacks: true },
                    orderBy: { createdAt: "desc" },
                }),
            ]);

            return { packs, bundles };
        },
        [`userCollections-${userId}`],
        {
            revalidate: 30,
            tags: [`userCollections-${userId}`],
        }
    );