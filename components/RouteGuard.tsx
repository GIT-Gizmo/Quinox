"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Loader } from '@/components/ui/loader'

interface RouteGuardProps {
    children: React.ReactNode
}

export function RouteGuard({ children }: RouteGuardProps) {
    const { isAuthenticated, isLoading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        // Only redirect after loading completes and we know user is not authenticated
        if (!isLoading && !isAuthenticated) {
            // Get current path for redirect after login
            const path = window.location.pathname
            router.push(`/sign-in?redirectedFrom=${encodeURIComponent(path)}`)
        }
    }, [isAuthenticated, isLoading, router])

    // Show loading state while checking authentication
    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader className="h-8 w-8 animate-spin text-purple-500" />
                <span className="ml-2 text-gray-700">Checking authentication...</span>
            </div>
        )
    }

    // If authenticated, show children
    return isAuthenticated ? <>{children}</> : null
}
