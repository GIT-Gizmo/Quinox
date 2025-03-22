import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

// Create a single instance of the Supabase client to be used across the client components
export const supabase = createClientComponentClient()

export const getUser = async () => {
    try {
        const { data: { session } } = await supabase.auth.getSession()
        return session?.user || null
    } catch (error) {
        console.error('Error getting user:', error)
        return null
    }
}

export const signOut = async () => {
    try {
        await supabase.auth.signOut()
        return true
    } catch (error) {
        console.error('Error signing out:', error)
        return false
    }
}
