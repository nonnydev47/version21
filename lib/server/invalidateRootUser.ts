import { revalidateTag } from "next/cache"

export const invalidateRootUserCache = async (userId: string) => {
    revalidateTag(`rootUser-${userId}`)
}