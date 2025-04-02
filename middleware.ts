import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
    const res = NextResponse.next()
    const supabase = createMiddlewareClient({ req, res })
    const { pathname } = req.nextUrl

    // Refresh session if it exists
    const { data: { session } } = await supabase.auth.getSession()

    // Auth routes handling
    if (pathname.startsWith('/auth')) {
        return res
    }

    // Auth page redirects
    if (pathname === '/sign-in' || pathname === '/sign-up') {
        if (session) {
            return NextResponse.redirect(new URL('/dashboard', req.url))
        }
        return res
    }

    // Protected routes
    if (!session && pathname !== '/') {
        return NextResponse.redirect(new URL('/sign-in', req.url))
    }

    return res
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico|api/webhook).*)']
}