import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
    const res = NextResponse.next();

    // Create a Supabase client configured to use cookies
    const supabase = createMiddlewareClient({ req: request, res });

    // Refresh session if expired - necessary for proper server-side auth
    await supabase.auth.getSession();

    // Check if we're on a protected route
    const protectedRoutes = ['/dashboard', '/video', '/subscription', '/conversation', '/image', '/music', '/code'];
    const isProtectedRoute = protectedRoutes.some(route =>
        request.nextUrl.pathname === route ||
        request.nextUrl.pathname.startsWith(`${route}/`)
    );

    // Get session after potential refresh
    const { data: { session } } = await supabase.auth.getSession();

    // If on a protected route and no session, redirect to sign-in
    if (isProtectedRoute && !session) {
        const redirectUrl = new URL('/sign-in', request.url);
        redirectUrl.searchParams.set('redirectedFrom', request.nextUrl.pathname);
        return NextResponse.redirect(redirectUrl);
    }

    // If on auth pages and already logged in, redirect to dashboard
    if ((request.nextUrl.pathname.startsWith('/sign-in') ||
        request.nextUrl.pathname.startsWith('/sign-up')) &&
        session) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return res;
}

// Apply middleware to specific paths
export const config = {
    matcher: [
        '/dashboard/:path*',
        '/video/:path*',
        '/subscription/:path*',
        '/conversation/:path*',
        '/image/:path*',
        '/music/:path*',
        '/code/:path*',
        '/sign-in/:path*',
        '/sign-up/:path*',
        '/api/:path*'  // Include API routes in middleware to ensure auth
    ],
};
