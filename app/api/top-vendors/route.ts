import prismadb from '@/lib/prismadb';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '5');

        // Get all users with any commercial activity
        const allVendors = await prismadb.user.findMany({
            where: {
                OR: [
                    // Has completed transactions
                    {
                        transactions: {
                            some: {
                                status: 'completed'
                            }
                        }
                    },
                    // Has contents with buys
                    {
                        contents: {
                            some: {
                                buys: {
                                    some: {}
                                }
                            }
                        }
                    },
                    // Has contents with upsells
                    {
                        contents: {
                            some: {
                                upsells: {
                                    some: {}
                                }
                            }
                        }
                    },
                    // Has contents with resells
                    {
                        contents: {
                            some: {
                                resells: {
                                    some: {}
                                }
                            }
                        }
                    },
                    // Is a reseller
                    {
                        resells: {
                            some: {}
                        }
                    },
                    // Is an upseller
                    {
                        upsells: {
                            some: {}
                        }
                    }
                ]
            },
            select: {
                id: true,
                username: true,
                profilePicture: true,
                name: true,
                isVerifiedSeller: true,
                trustScore: true,
                transactions: {
                    where: {
                        status: 'completed'
                    },
                    select: {
                        price: true
                    }
                },
                // Get contents with their sales activities
                contents: {
                    select: {
                        id: true,
                        title: true,
                        imageLinks: true,
                        buys: {
                            select: {
                                finalPrice: true
                            }
                        },
                        upsells: {
                            select: {
                                upsellFinalPrice: true
                            }
                        },
                        resells: {
                            select: {
                                resellFinalPrice: true
                            }
                        }
                    }
                },

                // Count resells where user is the reseller
                resells: {
                    select: {
                        resellFinalPrice: true
                    }
                },
                // Count upsells where user is the upseller
                upsells: {
                    select: {
                        upsellFinalPrice: true
                    }
                }
            }
        });

        // Calculate points and stats for each vendor
        const vendorsWithStats = allVendors.map(vendor => {
            let totalRevenue = 0;
            let completedSales = 0;
            let totalUpsells = 0;
            let totalResells = 0;
            const contentCount = vendor.contents.length;
            let points = 0;

            // Calculate from completed transactions
            vendor.transactions.forEach(transaction => {
                if (transaction.price) {
                    totalRevenue += transaction.price;
                    completedSales += 1;
                }
            });

            // Calculate from content buys
            vendor.contents.forEach(content => {
                content.buys.forEach(buy => {
                    if (buy.finalPrice) {
                        totalRevenue += buy.finalPrice;
                        completedSales += 1;
                    }
                });

                // Count and sum upsells
                content.upsells.forEach(upsell => {
                    totalUpsells += 1;
                    if (upsell.upsellFinalPrice) {
                        totalRevenue += upsell.upsellFinalPrice;
                        completedSales += 1;
                    }
                });

                // Count and sum resells
                content.resells.forEach(resell => {
                    totalResells += 1;
                    if (resell.resellFinalPrice) {
                        totalRevenue += resell.resellFinalPrice;
                        completedSales += 1;
                    }
                });
            });

            // Add resells where user is the reseller
            vendor.resells.forEach(resell => {
                if (resell.resellFinalPrice && !vendor.contents.some(c =>
                    c.resells.some(r => r.resellFinalPrice === resell.resellFinalPrice)
                )) {
                    totalRevenue += resell.resellFinalPrice;
                    completedSales += 1;
                }
            });

            // Add upsells where user is the upseller
            vendor.upsells.forEach(upsell => {
                if (upsell.upsellFinalPrice && !vendor.contents.some(c =>
                    c.upsells.some(u => u.upsellFinalPrice === upsell.upsellFinalPrice)
                )) {
                    totalRevenue += upsell.upsellFinalPrice;
                    completedSales += 1;
                }
            });

            // POINT SYSTEM
            // Completed sales are worth the most
            points += completedSales * 100;

            // Revenue contributes to points (1 point per 1000 units of currency)
            points += Math.floor(totalRevenue / 1000);

            // Resells and upsells show engagement (even if not completed)
            points += totalResells * 10;
            points += totalUpsells * 10;

            // Having content shows activity
            points += contentCount * 5;

            // Verified sellers get bonus points
            if (vendor.isVerifiedSeller) {
                points += 50;
            }

            // ✅ UPDATED TRUST SCORE CALCULATION
            const trustScore = Math.min(
                100,
                Math.max(
                    40,
                    // Base score from database (scale 200 -> 100)
                    (vendor.trustScore || 200) / 2 +
                    // Activity bonuses
                    completedSales * 4 +
                    Math.floor(totalRevenue / 5000) +
                    contentCount * 2 +
                    (totalUpsells + totalResells) +
                    (vendor.isVerifiedSeller ? 15 : 0)
                )
            );

            let topContent = null;
            let topContentScore = -1;

            vendor.contents.forEach(content => {
                const buyCount = content.buys.length;
                const upsellCount = content.upsells.length;
                const resellCount = content.resells.length;

                const revenue =
                    content.buys.reduce((s, b) => s + (b.finalPrice ?? 0), 0) +
                    content.upsells.reduce((s, u) => s + (u.upsellFinalPrice ?? 0), 0) +
                    content.resells.reduce((s, r) => s + (r.resellFinalPrice ?? 0), 0);

                const score =
                    buyCount * 3 +
                    upsellCount * 2 +
                    resellCount * 2 +
                    Math.floor(revenue / 2000);

                if (score > topContentScore) {
                    topContentScore = score;
                    topContent = {
                        id: content.id,
                        title: content.title || 'Featured content',
                        image: content.imageLinks?.[0] ?? null
                    };
                }
            });

            return {
                id: vendor.id,
                username: vendor.username,
                name: vendor.name,
                avatar: vendor.profilePicture,
                isVerifiedSeller: vendor.isVerifiedSeller,
                totalRevenue,
                completedSales,
                totalUpsells,
                totalResells,
                contentCount,
                points,
                trustScore,
                topContent,
            };
        });

        // Sort by points (highest first), then by revenue as tiebreaker
        const sortedVendors = vendorsWithStats
            .sort((a, b) => {
                if (b.points !== a.points) {
                    return b.points - a.points;
                }
                return b.totalRevenue - a.totalRevenue;
            })
            .slice(0, limit);

        // Format response
        const response = sortedVendors.map(vendor => ({
            id: vendor.id,
            username: vendor.username || 'Anonymous',
            name: vendor.name,
            avatar: vendor.avatar,
            isVerifiedSeller: vendor.isVerifiedSeller,
            stats: {
                totalRevenue: vendor.totalRevenue,
                completedSales: vendor.completedSales,
                totalUpsells: vendor.totalUpsells,
                totalResells: vendor.totalResells,
                contentCount: vendor.contentCount,
                points: vendor.points
            },
            trustScore: vendor.trustScore,
            topContent: vendor.topContent ?? null
        }));

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching top vendors:', error);
        return NextResponse.json(
            { error: 'Failed to fetch top vendors' },
            { status: 500 }
        );
    }
}