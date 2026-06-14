import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'

const protectedRoutes = [
  /^\/admin/,
  /^\/(en|fr)?\/dashboard/,
  /^\/(en|fr)?\/admin/
]

export async function middleware(request: NextRequest) {
  // 1. Allow ALL API routes without auth immediately
  if (request.nextUrl.pathname.startsWith('/api')) {
    return NextResponse.next()
  }

  // 2. Refresh the session and grab the current user
  const { supabaseResponse, user } = await updateSession(request)

  // 3. Check if the current path matches any of our protected routes
  const isProtected = protectedRoutes.some((pattern) => pattern.test(request.nextUrl.pathname))

  // 4. Lock it down: If it's a protected route and there is no user, redirect to sign-in
  if (isProtected && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth?mode=signup'
    return NextResponse.redirect(url)
  }

  // 5. Return the response with the refreshed cookies
  return supabaseResponse
}

export const config = {
  matcher: [
    // Match all routes except static assets and _next cache
    '/((?!_next/|.*\\.(?:jpg|jpeg|png|gif|svg|ico|css|js|json)$).*)',
  ],
}