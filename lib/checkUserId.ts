"use server"

import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

export const checkUserId = async () => {
    const cookieStore = cookies();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { cookies: { get: name => cookieStore.get(name)?.value } }
    );

    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user.id;
    if (userId) {
        console.log("Here waiting for userId client", userId)
    } else {
        console.log("No user Id returned")
    }
}