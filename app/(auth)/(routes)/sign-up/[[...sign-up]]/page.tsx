"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { SignUpForm } from '@/components/auth/SignUpForm'
import { supabase } from "@/lib/supabase"
import { LogoSpinner } from '@/components/Loader'
import { Loader2Icon } from "lucide-react"

export default function Page() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Check session directly without using the hook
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
                <Loader2Icon />
                <p className="mt-4 text-sm text-gray-500">Checking authentication...</p>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <SignUpForm />
        </div>
    )
}