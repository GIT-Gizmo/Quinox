"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { User } from "@supabase/supabase-js"

interface AuthContextProps {
    user: User | null
    isAuthenticated: boolean
    isLoading: boolean
    signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextProps>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    signOut: async () => { },
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    // Improved session handling
    useEffect(() => {
        const getInitialSession = async () => {
            try {
                // Get initial session
                const { data: { session }, error } = await supabase.auth.getSession()

                if (error) {
                    console.error("Auth session error:", error)
                    setIsLoading(false)
                    return
                }

                // Set user if we have a session
                setUser(session?.user || null)
            } catch (err) {
                console.error("Unexpected error in auth:", err)
            } finally {
                setIsLoading(false)
            }
        }

        getInitialSession()

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user || null)
                setIsLoading(false)
            }
        )

        // Cleanup subscription
        return () => {
            subscription.unsubscribe()
        }
    }, [])

    const signOut = async () => {
        try {
            await supabase.auth.signOut()
            setUser(null)
        } catch (error) {
            console.error("Error signing out:", error)
        }
    }

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated: !!user,
            isLoading,
            signOut
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}
