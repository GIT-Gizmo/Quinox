import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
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

        // Successful login, redirect to the intended destination with delay parameter
        // The delay parameter will be used client-side to ensure session is established
        return NextResponse.redirect(
            `${requestUrl.origin}${redirectedFrom}?authSuccess=true&timestamp=${Date.now()}`
        )
    } catch (error: any) {
        console.error("Unexpected error in auth callback:", error)
        return NextResponse.redirect(
            `${requestUrl.origin}/sign-in?error=${encodeURIComponent("Authentication failed")}`
        )
    }
}
