// app/api/users/raw-data/route.ts
import { createClient } from '@/utils/supabase/server'
import { getUserCached } from '@/lib/server/getUserCached'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic' // ✅ Always fresh on client request

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json(null, { status: 401 })
        }

        const userData = await getUserCached(user.id)

        // ✅ HTTP cache headers for edge caching
        return NextResponse.json(userData, {
            headers: {
                'Cache-Control': 'private, s-maxage=300, stale-while-revalidate=600',
                'CDN-Cache-Control': 'public, s-maxage=300',
            },
        })
    } catch (error) {
        console.error('[GET /api/users/raw-data]', error)
        return NextResponse.json(
            { error: 'Failed to fetch user' },
            { status: 500 }
        )
    }
}