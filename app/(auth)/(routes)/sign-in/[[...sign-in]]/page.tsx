'use client'

import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { createClient } from '@/app/supabase/client'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useEffect, useState } from 'react'

export default function SignIn() {
    const supabase = createClient()
    const router = useRouter()
    const [redirectUrl, setRedirectUrl] = useState('')

    useEffect(() => {
        setRedirectUrl(`${window.location.origin}/auth/callback`)
    }, [])

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-900">
            <Card className="w-[400px] bg-gray-800">
                <CardHeader>
                    <CardTitle className="text-white">Welcome back</CardTitle>
                </CardHeader>
                <CardContent>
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
                            providers={['google']}
                            redirectTo={redirectUrl}
                            onlyThirdPartyProviders
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}