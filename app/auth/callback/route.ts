import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
    const requestUrl = new URL(request.url)
    const code = requestUrl.searchParams.get('code')
    const redirectedFrom = requestUrl.searchParams.get('redirectedFrom') || '/dashboard'

    if (!code) {
        return NextResponse.redirect(`${requestUrl.origin}/sign-in?error=Missing+authentication+code`)
    }

    try {
        const cookieStore = cookies()
        const supabase = createRouteHandlerClient({ cookies: () => cookieStore })

        // Exchange code for session
        const { error } = await supabase.auth.exchangeCodeForSession(code)

        if (error) {
            console.error("Auth callback error:", error)
            return NextResponse.redirect(
                `${requestUrl.origin}/sign-in?error=${encodeURIComponent(error.message)}`
            )
        }

        // Verify session was created
        const { data } = await supabase.auth.getSession()
        if (!data.session) {
            return NextResponse.redirect(
                `${requestUrl.origin}/sign-in?error=${encodeURIComponent("Failed to establish session")}`
            )
        }

        // Redirect to the intended destination
        return NextResponse.redirect(new URL(redirectedFrom, requestUrl.origin))
    } catch (error: any) {
        console.error("Unexpected error in auth callback:", error)
        return NextResponse.redirect(
            `${requestUrl.origin}/sign-in?error=${encodeURIComponent("Authentication failed")}`
        )
    }
}
