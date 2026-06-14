import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { revalidateTag } from "next/cache";
import { notifyStoreActivation } from "@/lib/notifications/dynamic";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { buyerId } = body;

        if (!buyerId) {
            return new NextResponse("Please sign in and try again. If signed in, please refresh the page.", { status: 400 });
        }

        const startDate = new Date();
        const endDate = new Date();
        // Set the free plan to be active for 1 year
        endDate.setFullYear(startDate.getFullYear() + 1);

        const updatedUser = await prismadb.user.update({
            where: { id: buyerId },
            data: {
                storeSubscriptionStatus: "ACTIVE",
                storeSubscriptionPlan: "HUSTLER PLAN",
                storeSubscriptionStart: startDate,
                storeSubscriptionEnd: endDate,
            },
            select: { id: true }
        });

        // Revalidate the userDetails cache tag and the raw-data path
        revalidateTag(`rootUser-${buyerId}`);

        notifyStoreActivation({
            userId: buyerId,
            planName: 'Hustler Plan'
        }).catch(err => console.error("Notification background failure:", err));

        return NextResponse.json({ message: "Store created successfully!" });

    } catch (error) {
        console.error("[CREATE_FREE_STORE_ERROR]", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}