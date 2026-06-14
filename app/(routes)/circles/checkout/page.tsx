// app/circles/checkout/page.tsx
import React from 'react'
import { CheckOutClient } from './_components/checkoutClient'
import prismadb from '@/lib/prismadb';
import { Prisma } from '@/lib/generated/prisma/client';
import { createClient } from '@/utils/supabase/server';
import CheckoutError from './_components/checkoutError';

export type TransactionChatRoomForCheckout = Prisma.TransactionChatRoomGetPayload<{
    select: {
        id: true,
        participants: {
            select: {
                user: {
                    select: {
                        username: true,
                        clerkId: true,
                        id: true,
                        profilePicture: true,
                        name: true,
                        email: true,
                        isVerified: true,
                    }
                },
                role: true,
            };
        };
        transactionMessages: {
            select: {
                id: true,
                sender: {
                    select: {
                        username: true,
                        clerkId: true,
                        id: true,
                        profilePicture: true,
                        name: true,
                        isVerified: true,
                    }
                },
                recipient: {
                    select: {
                        username: true,
                        clerkId: true,
                        id: true,
                        profilePicture: true,
                        name: true,
                        isVerified: true,
                    }
                },
                content: true,
                createdAt: true,
                status: true,
                recipientId: true,
                senderId: true,
            };
        };
        upsell: {
            select: {
                id: true,
                content: {
                    select: {
                        user: {
                            select: {
                                username: true,
                                clerkId: true,
                                id: true,
                                profilePicture: true,
                                name: true,
                                isVerified: true,
                            }
                        },
                        product: {
                            select: {
                                id: true,
                                quantity: true,
                                images: true,
                                createdAt: true,
                                returnPolicy: true,
                                colors: true,
                                name: true,
                            }
                        },
                        price: true,
                        salePrice: true,
                        title: true,
                        description: true,
                        location: true,
                    };
                },
                originalPrice: true,
                upsellPrice: true,
                vendorFinalPrice: true,
                upsellerId: true,
            };
        };
        resell: {
            select: {
                id: true,
                content: {
                    select: {
                        user: {
                            select: {
                                username: true,
                                clerkId: true,
                                id: true,
                                profilePicture: true,
                                name: true,
                                isVerified: true,
                            }
                        },
                        product: {
                            select: {
                                id: true,
                                quantity: true,
                                images: true,
                                createdAt: true,
                                returnPolicy: true,
                                colors: true,
                                name: true,
                            }
                        },
                        price: true,
                        salePrice: true,
                        title: true,
                        description: true,
                        location: true,
                    };
                },
                resellFinalPrice: true,
                originalPrice: true,
                fixedCommission: true,
                vendorFinalPrice: true,
                resellerId: true,
            }
        };
        buy: {
            select: {
                content: {
                    select: {
                        user: {
                            select: {
                                username: true,
                                clerkId: true,
                                id: true,
                                profilePicture: true,
                                name: true,
                                isVerified: true,
                            }
                        },
                        product: {
                            select: {
                                id: true,
                                quantity: true,
                                images: true,
                                createdAt: true,
                                returnPolicy: true,
                                colors: true,
                                name: true,
                            }
                        },
                        price: true,
                        salePrice: true,
                        title: true,
                        description: true,
                        location: true,
                    };
                },
                buyerCustomerId: true,
            }
        }
    };
}>;

const CheckoutPage = async ({
    searchParams,
}: {
    searchParams: Promise<{ room?: string }>;
}) => {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.id) {
        return <CheckoutError error={'Authorization Error'} />
    }

    const { room } = await searchParams;
    if (!room) {
        return <CheckoutError error={'missing-room'} />
    }

    const transactionRoom: TransactionChatRoomForCheckout | null = await prismadb.transactionChatRoom.findFirst({
        where: { id: room },
        select: {
            id: true,
            participants: {
                select: {
                    user: {
                        select: {
                            username: true,
                            clerkId: true,
                            id: true,
                            profilePicture: true,
                            name: true,
                            isVerified: true,
                            email: true,
                        }
                    },
                    role: true,
                },
            },
            transactionMessages: {
                select: {
                    id: true,
                    sender: {
                        select: {
                            username: true,
                            clerkId: true,
                            id: true,
                            profilePicture: true,
                            name: true,
                            isVerified: true,
                        }
                    },
                    recipient: {
                        select: {
                            username: true,
                            clerkId: true,
                            id: true,
                            profilePicture: true,
                            name: true,
                            isVerified: true,
                        }
                    },
                    content: true,
                    createdAt: true,
                    recipientId: true,
                    senderId: true,
                    status: true,
                },
                orderBy: {
                    createdAt: 'asc',
                },
            },
            upsell: {
                select: {
                    id: true,
                    content: {
                        select: {
                            user: {
                                select: {
                                    username: true,
                                    clerkId: true,
                                    id: true,
                                    profilePicture: true,
                                    name: true,
                                    isVerified: true,
                                }
                            },
                            product: {
                                select: {
                                    id: true,
                                    quantity: true,
                                    images: true,
                                    createdAt: true,
                                    returnPolicy: true,
                                    colors: true,
                                    name: true,
                                }
                            },
                            price: true,
                            salePrice: true,
                            title: true,
                            description: true,
                            location: true,
                        },
                    },
                    upsellPrice: true,
                    originalPrice: true,
                    vendorFinalPrice: true,
                    upsellerId: true,
                }
            },
            resell: {
                select: {
                    id: true,
                    content: {
                        select: {
                            user: {
                                select: {
                                    username: true,
                                    clerkId: true,
                                    id: true,
                                    profilePicture: true,
                                    name: true,
                                    isVerified: true,
                                }
                            },
                            product: {
                                select: {
                                    id: true,
                                    quantity: true,
                                    images: true,
                                    createdAt: true,
                                    returnPolicy: true,
                                    colors: true,
                                    name: true,
                                }
                            },
                            price: true,
                            salePrice: true,
                            title: true,
                            description: true,
                            location: true,
                        },
                    },
                    resellFinalPrice: true,
                    originalPrice: true,
                    fixedCommission: true,
                    vendorFinalPrice: true,
                    resellerId: true,
                }
            },
            buy: {
                select: {
                    content: {
                        select: {
                            user: {
                                select: {
                                    username: true,
                                    clerkId: true,
                                    id: true,
                                    profilePicture: true,
                                    name: true,
                                    isVerified: true,
                                }
                            },
                            product: {
                                select: {
                                    id: true,
                                    quantity: true,
                                    images: true,
                                    createdAt: true,
                                    returnPolicy: true,
                                    colors: true,
                                    name: true,
                                }
                            },
                            price: true,
                            salePrice: true,
                            title: true,
                            description: true,
                            location: true,
                        },
                    },
                    buyerCustomerId: true,
                }
            }
        },
    });

    if (!transactionRoom) {
        return <CheckoutError error={'missing-room'} />
    }

    const isParticipant = transactionRoom.participants.some(
        (participant) => participant.user.id === user.id
    );

    if (!isParticipant) {
        return <CheckoutError error={'unauthorized'} />
    }

    const transactionType = transactionRoom?.upsell?.id ? 'Upsell' : transactionRoom?.resell?.id ? 'Resell' : 'Buy';

    return (
        <CheckOutClient transactionRoom={transactionRoom} buyerId={user.id} transactionType={transactionType} />
    )
}

export default CheckoutPage
