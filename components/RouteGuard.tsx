"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { LogoSpinner } from "./Loader"
import { Loader2Icon } from "lucide-react"

interface RouteGuardProps {
    children: React.ReactNode
}

export function RouteGuard({ children }: RouteGuardProps) {
    const router = useRouter()
    const [authorized, setAuthorized] = useState(false)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession()

                if (session) {
                    setAuthorized(true)
                } else {
                    setAuthorized(false)
                    const currentPath = window.location.pathname
                    router.replace(`/sign-in?redirectedFrom=${encodeURIComponent(currentPath)}`)
                }
            } catch (error) {
                console.error('Error checking authentication:', error)
                setAuthorized(false)
            } finally {
                setLoading(false)
            }
        }

        // Check auth on mount
        checkAuth()

        // Setup listener for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' && session) {
                setAuthorized(true)
            } else if (event === 'SIGNED_OUT') {
                setAuthorized(false)
                router.replace('/sign-in')
            }
        })

        return () => {
            subscription.unsubscribe()
        }
    }, [router])

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2Icon className="h-4 w-4 animate-spin" />
            </div>
        )
    }

    return authorized ? <>{children}</> : null
}
