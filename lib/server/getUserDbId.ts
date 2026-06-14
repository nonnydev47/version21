import prismadb from "../prismadb";

export const getUserDbId = async (clerkId: string) => {
    const dbUser = await prismadb.user.findUnique({
        where: { clerkId },
        select: { id: true },
    });

    if (!dbUser) return null;

    return dbUser ?? null;
}