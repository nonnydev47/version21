import { unstable_cache } from "next/cache"
import prismadb from "./prismadb"

type GetTrendingOptions = {
    limit?: number
}

export const getTrendingContentsCached = ({ limit = 3 }: GetTrendingOptions) =>
    unstable_cache(
        async () => {
            const contents = await prismadb.content.findMany({
                where: {
                    published: true,
                },
                take: limit * 4, // over-fetch for better ranking
                include: {
                    user: {
                        select: {
                            username: true,
                            profilePicture: true,
                        },
                    },

                    // 💰 MONEY SIGNALS (arrays)
                    buys: {
                        where: { finalPrice: { not: null } },
                        select: { id: true },
                    },
                    resells: {
                        where: { resellFinalPrice: { not: null } },
                        select: { id: true },
                    },
                    upsells: {
                        where: { upsellFinalPrice: { not: null } },
                        select: { id: true },
                    },

                    // 📈 ENGAGEMENT SIGNALS
                    interactions: { select: { id: true } },
                    likes: { select: { id: true } },
                    comments: { select: { id: true } },
                    pageViews: { select: { id: true } },
                },
            })

            const scored = contents.map((content) => {
                const buys = content.buys.length
                const resells = content.resells.length
                const upsells = content.upsells.length

                const interactions = content.interactions.length
                const likes = content.likes.length
                const comments = content.comments.length
                const views = content.pageViews.length

                /**
                 * ⭐ RATING-STYLE WEIGHTING
                 * - Buys = strongest signal
                 * - Upsells / Resells = strong but lower
                 * - Interactions > Likes & Comments
                 * - Views = weakest
                 */
                const trendingScore =
                    buys * 50 +
                    upsells * 30 +
                    resells * 25 +
                    interactions * 8 +
                    likes * 3 +
                    comments * 3 +
                    views * 1

                return {
                    id: content.id,
                    title: content.title,
                    description: content.description,
                    imageLinks: content.imageLinks,
                    slug: content.slug,
                    createdAt: content.createdAt,

                    user: content.user,

                    stats: {
                        buys,
                        upsells,
                        resells,
                        interactions,
                        likes,
                        comments,
                        views,
                    },

                    trendingScore,
                }
            })

            return scored
                .sort((a, b) => b.trendingScore - a.trendingScore)
                .slice(0, limit)
        },
        [`top-contents-${limit}`],
        {
            tags: ["top-contents"],
            revalidate: 60 * 60 * 2, // ⏱️ 2 hours
        }
    )()