'use client'

import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { createClient } from '@/app/supabase/client'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useEffect, useState } from 'react'

export default function SignIn() {
    const supabase = createClient()
    const router = useRouter()
    const [redirectUrl, setRedirectUrl] = useState('')

    useEffect(() => {
        setRedirectUrl(`${window.location.origin}/auth/callback`)
    }, [])

    return (
        <div className="flex items-center justify-center h-screen w-screen bg-gradient-to-br from-gray-900 via-gray-800 to-indigo-900 p-4">
            <Card className="w-full max-w-md bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg shadow-xl">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold text-white">One Click Sign-in!</CardTitle>
                    <CardDescription className="text-gray-300 pt-2">Sign in using your Google account to continue.</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    {redirectUrl && (
                        <Auth
                            supabaseClient={supabase}
                            appearance={{
                                theme: ThemeSupa,
                                variables: {
                                    default: {
                                        colors: {
                                            brand: '#6366f1',
                                            brandAccent: '#4f46e5',
                                        },
                                    },
                                },
                            }}
                            providers={['google', 'apple', 'facebook']}
                            redirectTo={redirectUrl}
                            onlyThirdPartyProviders
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}