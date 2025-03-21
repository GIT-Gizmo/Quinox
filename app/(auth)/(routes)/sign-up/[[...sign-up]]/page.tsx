"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { SignUpForm } from '@/components/auth/SignUpForm'
import { useAuth } from "@/hooks/useAuth"

export default function Page() {
    const { isAuthenticated, isLoading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        // If already authenticated, redirect to dashboard
        if (!isLoading && isAuthenticated) {
            router.push('/dashboard')
        }
    }, [isAuthenticated, isLoading, router])

    // Don't show form while checking auth
    if (isLoading) return null

    return (
        <div className="flex min-h-screen flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <SignUpForm />
        </div>
    )
}