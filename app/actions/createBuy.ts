"use server";

import prismadb from "@/lib/prismadb";
import { Buy } from "@/lib/generated/prisma";
import { buyFormClient } from "@/lib/data";

export const createBuy = async (data: buyFormClient): Promise<Buy | null> => {
  const buy = await prismadb.buy.create({
    data,
  });

  // Notify the content owner (seller) if possible
  if (buy?.contentId) {
    const content = await prismadb.content.findUnique({
      where: { id: buy.contentId },
      select: { userId: true, title: true, price: true },
    });
    if (content?.userId) {
      await prismadb.notification.create({
        data: {
          recipientId: content.userId,
          title: `New Purchase: ${content.title}`,
          message: `Your content "${content.title
            }" was being added to a checkout room for purchase.!\n\nAmount: ₦${content.price?.toLocaleString?.() ?? content.price
            }`,
          link: `/content/${buy.contentId}`,
          type: "transaction_message",
          isRead: false,
        },
      });
    }
  }

  return buy;
};
