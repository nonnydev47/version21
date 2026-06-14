import prismadb from "@/lib/prismadb";
import { unstable_cache } from "next/cache";

export type UserCounts = {
    unreadNotifications: number;
    unreadMessages: number;
};

export const getUserCountsCached = (dbUserId: string, clerkId: string) =>
    unstable_cache(
        async () => {
            const [unreadNotifications, unreadMessages, unReadBusinessMsg] = await Promise.all([
                prismadb.notification.count({
                    where: {
                        recipientId: dbUserId,
                        isRead: false,
                    },
                }),
                prismadb.message.count({
                    where: {
                        recipientId: dbUserId,
                        isRead: false,
                    },
                }),
                prismadb.transactionMessage.count({
                    where: {
                        recipientId: dbUserId,
                        isRead: false,
                    },
                }),
            ]);

            const unReadMsgCount = unreadMessages + unReadBusinessMsg;

            return {
                unreadNotifications,
                unreadMessages: unReadMsgCount,
            };
        },
        [`user-counts-${clerkId}`],
        {
            tags: [
                `userCounts-${clerkId}`,
            ],
            revalidate: 30,
        }
    )();
