import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const publicRoutes = ['/', '/sign-in', '/sign-up', '/api/webhook']

export async function middleware(req: NextRequest) {
    const res = NextResponse.next()
    const supabase = createMiddlewareClient({ req, res })
    const { data: { session } } = await supabase.auth.getSession()
    const { pathname } = req.nextUrl

    // Check if it's a public route
    if (publicRoutes.includes(pathname)) {
        return res
    }

    // Protect all other routes
    if (!session) {
        return NextResponse.redirect(new URL('/sign-in', req.url))
    }

    return res
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}