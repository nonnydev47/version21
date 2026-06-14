import { getTrendingContentsCached } from "@/lib/getTrendingContents"
import { NextResponse } from "next/server"

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url)
    const limit = Number(searchParams.get("limit")) || 3

    const contents = await getTrendingContentsCached({ limit })

    return NextResponse.json(contents)
}
