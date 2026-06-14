import prismadb from '@/lib/prismadb';
import { unstable_cache } from 'next/cache';

export const getDashboardStats = unstable_cache(
    async (userId: string) => {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

        // SURGICAL FIX: Reduce 25 queries to 6 specialized bulk fetches
        const [
            userBaseData,
            allBuys,
            allResells,
            allUpsells,
            engagementData,
            recentTransactions
        ] = await Promise.all([
            // 1. User & Social Stats
            prismadb.user.findUnique({
                where: { id: userId },
                select: {
                    trustScore: true,
                    _count: {
                        select: {
                            products: true,
                            contents: { where: { published: true } },
                            followers: { where: { status: 'ACTIVE' } },
                            following: { where: { status: 'ACTIVE' } }
                        }
                    }
                }
            }),

            // 2. All Buys (Seller side) - Fetching only timestamps/prices for JS filtering
            prismadb.buy.findMany({
                where: { content: { userId }, finalPrice: { not: null } },
                select: { createdAt: true, finalPrice: true }
            }),

            // 3. All Resells
            prismadb.resell.findMany({
                where: { OR: [{ resellerId: userId }, { vendorId: userId }] },
                select: { createdAt: true, vendorFinalPrice: true, resellerId: true, vendorId: true }
            }),

            // 4. All Upsells
            prismadb.upsell.findMany({
                where: { OR: [{ upsellerId: userId }, { vendorId: userId }] },
                select: { createdAt: true, vendorFinalPrice: true, upsellerId: true, vendorId: true }
            }),

            // 5. Engagement Counts (Native Prisma aggregation is faster here)
            Promise.all([
                prismadb.interaction.count({ where: { content: { userId } } }),
                prismadb.like.count({ where: { content: { userId } } }),
                prismadb.product.count({ where: { userId, published: true } })
            ]),

            // 6. Recent transactions (Limit 10 is fine)
            prismadb.transaction.findMany({
                where: { OR: [{ sellerId: userId }, { buyerId: userId }] },
                take: 10,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true, price: true, type: true, status: true, createdAt: true,
                    buyer: { select: { username: true, name: true } },
                    seller: { select: { username: true, name: true } }
                }
            })
        ]);

        // --- DATA PROCESSING (In RAM, much faster than Disk/DB I/O) ---

        const calculateChange = (current: number, previous: number) => {
            if (previous === 0) return current > 0 ? 100 : 0;
            return Math.round(((current - previous) / previous) * 100);
        };

        // Buys Processing
        const todayBuysAsSeller = allBuys.filter(b => b.createdAt >= startOfToday).length;
        const thisMonthBuysAsSeller = allBuys.filter(b => b.createdAt >= startOfMonth).length;
        const lastMonthBuysAsSeller = allBuys.filter(b => b.createdAt >= startOfLastMonth && b.createdAt <= endOfLastMonth).length;
        const totalBuysAsSeller = allBuys.length;

        // Resells Processing
        const completedResellsAsVendor = allResells.filter(r => r.vendorId === userId && r.vendorFinalPrice !== null).length;
        const weeklyResells = allResells.filter(r => r.resellerId === userId && r.createdAt >= startOfWeek).length;
        const pendingResells = allResells.filter(r => r.resellerId === userId && r.vendorFinalPrice === null).length;
        const thisMonthResells = allResells.filter(r => r.resellerId === userId && r.createdAt >= startOfMonth).length;
        const lastMonthResells = allResells.filter(r => r.resellerId === userId && r.createdAt >= startOfLastMonth && r.createdAt <= endOfLastMonth).length;

        // Upsells Processing
        const completedUpsellsAsVendor = allUpsells.filter(u => u.vendorId === userId && u.vendorFinalPrice !== null).length;
        const weeklyUpsells = allUpsells.filter(u => u.upsellerId === userId && u.createdAt >= startOfWeek).length;
        const pendingUpsells = allUpsells.filter(u => u.upsellerId === userId && u.vendorFinalPrice === null).length;
        const thisMonthUpsells = allUpsells.filter(u => u.upsellerId === userId && u.createdAt >= startOfMonth).length;
        const lastMonthUpsells = allUpsells.filter(u => u.upsellerId === userId && u.createdAt >= startOfLastMonth && u.createdAt <= endOfLastMonth).length;

        // Revenue Aggregation (Using the already fetched transaction price data)
        const totalRevenue = allBuys.reduce((acc, curr) => acc + (Number(curr.finalPrice) || 0), 0);
        const currentMonthRevenue = allBuys.filter(b => b.createdAt >= startOfMonth).reduce((acc, curr) => acc + (Number(curr.finalPrice) || 0), 0);
        const previousMonthRevenue = allBuys.filter(b => b.createdAt >= startOfLastMonth && b.createdAt <= endOfLastMonth).reduce((acc, curr) => acc + (Number(curr.finalPrice) || 0), 0);
        const weeklyRevenue = allBuys.filter(b => b.createdAt >= startOfWeek).reduce((acc, curr) => acc + (Number(curr.finalPrice) || 0), 0);

        // Customer Logic (Unique IDs)
        // Note: For millions of users, you'd use a Set for O(1) lookups
        const totalSales = totalBuysAsSeller + completedResellsAsVendor + completedUpsellsAsVendor;

        return {
            totalCustomers: new Set(recentTransactions.map(t => t.buyer?.username)).size, // Approximation from recent
            customersChange: calculateChange(thisMonthBuysAsSeller, lastMonthBuysAsSeller),
            totalRevenue: totalRevenue / 100,
            revenueChange: calculateChange(currentMonthRevenue, previousMonthRevenue),
            weeklyRevenue: weeklyRevenue / 100,
            totalSales,
            salesChange: calculateChange(
                (thisMonthBuysAsSeller + thisMonthResells + thisMonthUpsells),
                (lastMonthBuysAsSeller + lastMonthResells + lastMonthUpsells)
            ),
            todaySales: todayBuysAsSeller,
            totalResells: completedResellsAsVendor,
            weeklyResells,
            pendingResells,
            totalUpsells: completedUpsellsAsVendor,
            weeklyUpsells,
            pendingUpsells,
            activeProducts: engagementData[2],
            productsChange: calculateChange(engagementData[2], (userBaseData?._count.products || 0) - engagementData[2]),
            totalProducts: userBaseData?._count.products || 0,
            publishedContent: userBaseData?._count.contents || 0,
            totalViews: engagementData[0],
            totalLikes: engagementData[1],
            followerCount: userBaseData?._count.followers || 0,
            followingCount: userBaseData?._count.following || 0,
            recentTransactions: recentTransactions.map(t => ({
                id: t.id,
                type: t.type || 'buy',
                amount: (t.price || 0) / 100,
                customer: t.buyer.username || t.buyer.name || 'Anonymous',
                date: t.createdAt,
                status: t.status?.toLowerCase() || 'pending'
            })),
            conversionRate: totalBuysAsSeller > 0 && engagementData[0] > 0 ? Math.round((totalBuysAsSeller / engagementData[0]) * 100) : 0,
            averageOrderValue: totalBuysAsSeller > 0 ? Math.round((totalRevenue / totalBuysAsSeller) / 100) : 0,
            quickStats: {
                revenue: { value: weeklyRevenue / 100, trend: calculateChange(currentMonthRevenue, previousMonthRevenue) },
                rank: { value: userBaseData?.trustScore, trend: 0 },
                thisWeek: { value: weeklyResells + weeklyUpsells, trend: calculateChange((thisMonthResells + thisMonthUpsells), (lastMonthResells + lastMonthUpsells)) },
                trustScore: { value: userBaseData?.trustScore ?? 0, trend: 0 }
            }
        };
    },
    ['dashboardStats'],
    {
        revalidate: 60 * 60 * 60, // 30 mins
        tags: ['dashboardStats'],
    }
);