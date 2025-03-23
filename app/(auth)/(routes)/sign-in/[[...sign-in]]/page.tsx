"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { SignInForm } from '@/components/auth/SignInForm'
import { supabase } from "@/lib/supabase"
import { Loader2Icon } from "lucide-react"

export default function Page() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkSession = async () => {
            const { data } = await supabase.auth.getSession()
            if (data.session) {
                router.push('/dashboard')
            } else {
                setLoading(false)
            }
        }

        checkSession()
    }, [router])

    // Show loading state
    if (loading) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center">
                <Loader2Icon className="h-4 w-4 animate-spin" />
                <p className="mt-4 text-sm text-gray-500">Checking authentication...</p>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <SignInForm />
        </div>
    )
}