'use server';

import prismadb from '@/lib/prismadb';
import { EmailSubscriber } from '@/lib/generated/prisma';

export const createEmailSubscriber = async (
    email: string
): Promise<EmailSubscriber | null> => {
    try {
        const subscriber = await prismadb.emailSubscriber.create({
            data: { email },
        });
        return subscriber;
    } catch (err) {
        console.error('❌ Error creating subscriber:', err);
        return null;
    }
};
