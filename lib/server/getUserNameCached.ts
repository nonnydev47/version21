import prismadb from "@/lib/prismadb";
import { getUserCached } from "./getUserCached";

export const getUserNameCached = async (username: string) => {
    const user = await prismadb.user.findFirst({
        where: {
            username: {
                equals: username,
                mode: "insensitive",
            }
        },
        select: { clerkId: true },
    });

    if (!user) return null;

    const userProfileDetails = await getUserCached(user.clerkId)

    return userProfileDetails ?? null;
};
