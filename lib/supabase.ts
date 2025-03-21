import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables. Please check your .env.local file.')
}

// Configure Supabase client with enhanced persistence settings
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'supabase.auth.token',
        // Set longer-lived cookies
        storage: {
            getItem: (key) => {
                if (typeof window !== 'undefined') {
                    return JSON.parse(window.localStorage.getItem(key) || 'null')
                }
                return null
            },
            setItem: (key, value) => {
                if (typeof window !== 'undefined') {
                    window.localStorage.setItem(key, JSON.stringify(value))
                }
            },
            removeItem: (key) => {
                if (typeof window !== 'undefined') {
                    window.localStorage.removeItem(key)
                }
            },
        },
    }
})

export const getUser = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    return session?.user
}

export const signOut = async () => {
    await supabase.auth.signOut()
}
