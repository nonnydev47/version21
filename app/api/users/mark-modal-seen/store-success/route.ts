import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { userId } = body;

        if (!userId) {
            return new NextResponse("User ID is required", { status: 400 });
        }

        await prismadb.user.update({
            where: { id: userId },
            data: { hasSeenStoreModal: true },
            select: { id: true },
        });

        return NextResponse.json({ message: "Modal status updated successfully" });
    } catch (error) {
        console.error("[MARK_MODAL_SEEN_ERROR]", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}