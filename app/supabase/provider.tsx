'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { createClient } from './client'

const Context = createContext<{ user: User | null; loading: boolean }>({
    user: null,
    loading: true,
})

export function SupabaseProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            setUser(session?.user ?? null)
            setLoading(false)
        })

        return () => {
            subscription.unsubscribe()
        }
    }, [])

    return (
        <Context.Provider value={{ user, loading }}>
            {children}
        </Context.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(Context)
    if (context === undefined) {
        throw new Error('useAuth must be used within a SupabaseProvider')
    }
    return context
}
