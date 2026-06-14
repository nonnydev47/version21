import { unstable_cache } from "next/cache";
import prismadb from "../prismadb";

export const getAffiliateUserCached = (id: string) =>
    unstable_cache(
        async () => {
            const result = await prismadb.user.findUnique({
                where: { id },
                select: {
                    isAffiliateParent: true,
                },
            });
            return result;
        },
        [`userAffiliateDetails-${id}`],
        {
            tags: [`userAffiliateDetails-${id}`],
            revalidate: 60,
        }
    )();