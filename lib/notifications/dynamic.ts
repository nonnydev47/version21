import { sendWebpushrToUser } from "../notifications";
import prismadb from "../prismadb";

// Store Activation Payload Interface
export interface StoreActivationPayload {
    userId: string;
    planName: string;
}

/**
 * Persists an in-app notification directly to your Prisma database.
 */
export async function createInAppNotification(
    recipientId: string,
    payload: { title: string; message: string; link?: string; type?: string }
) {
    try {
        return await prismadb.notification.create({
            data: {
                recipientId,
                title: payload.title,
                message: payload.message,
                link: payload.link || null,
                type: payload.type || 'SYSTEM',
                isRead: false,
            },
        });
    } catch (err) {
        console.error('[Database Notification] Error creating record:', err);
        throw err;
    }
}

/**
 * Fire all store activation alerts.
 * 1. Creates an in-app database Notification record.
 * 2. Webpushr: Targeted push to specific user by their registered webpushrSid.
 */
export async function notifyStoreActivation(payload: StoreActivationPayload): Promise<void> {
    try {
        // Fetch the target user's Webpushr SID
        const user = await prismadb.user.findUnique({
            where: { id: payload.userId },
            select: { webpushrSid: true },
        });

        const title = '🚀 Store Activated Successfully!';
        const message = `Your storefront is live on the ${payload.planName}. You can now start adding products!`;
        const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`;

        // Run db write and third-party push operations concurrently
        await Promise.allSettled([
            // 1. Write inside your local database for the UI notifications panel
            createInAppNotification(payload.userId, {
                title,
                message,
                link: '/dashboard', // Internal path routing
                type: 'STORE_ACTIVATION',
            }),

            // 2. Dispatch push to device via Webpushr if they accepted permissions
            user?.webpushrSid
                ? sendWebpushrToUser(user.webpushrSid, {
                    title,
                    message,
                    target_url: dashboardUrl,
                })
                : Promise.resolve(),
        ]);
    } catch (err) {
        console.error('[Notifications] notifyStoreActivation error:', err);
    }
}