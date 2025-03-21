"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"
import Link from "next/link"

export function SignInForm() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const router = useRouter()
    const searchParams = useSearchParams()
    const redirectedFrom = searchParams.get('redirectedFrom') || '/dashboard'
    const message = searchParams.get('message')
    const errorMsg = searchParams.get('error')

    // Check if user is already logged in
    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (session) {
                // User is already logged in, redirect to dashboard
                router.push('/dashboard')
            }
        }
        checkSession()
    }, [router])

    // Show error message from URL params
    useEffect(() => {
        if (errorMsg) {
            setError(decodeURIComponent(errorMsg))
        }
    }, [errorMsg])

    useEffect(() => {
        if (message) {
            setSuccess(message)
        }
    }, [message])

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setSuccess(null)

        try {
            // Clear existing sessions before signing in
            await supabase.auth.signOut()

            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            })

            if (error) throw error

            // Show success message
            setSuccess("Login successful! Redirecting...")

            // Check if we have a user and session
            if (data.user && data.session) {
                // Successful login, explicitly set session and redirect
                console.log("Login successful, redirecting to:", redirectedFrom)

                setTimeout(() => {
                    router.push(redirectedFrom)
                    router.refresh()
                }, 500) // Small delay to allow session to be established
            } else {
                throw new Error("No user or session returned from login")
            }
        } catch (error: any) {
            console.error("Login error:", error)
            setError(error.message || "Failed to sign in")
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleSignIn = async () => {
        setLoading(true)
        setError(null)

        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback?redirectedFrom=${encodeURIComponent(redirectedFrom)}`
                }
            })

            if (error) throw error
        } catch (error: any) {
            setError(error.message || "Failed to sign in with Google")
            setLoading(false)
        }
    }

    return (
        <div className="mx-auto w-full max-w-md space-y-6">
            <div className="text-center">
                <h1 className="text-3xl font-bold">Sign In</h1>
                <p className="mt-2 text-sm text-gray-500">
                    Sign in to your account to continue
                </p>
                {redirectedFrom !== '/dashboard' && (
                    <p className="mt-2 text-sm text-amber-600 font-medium">
                        You need to sign in to access {redirectedFrom}
                    </p>
                )}
            </div>

            <form className="space-y-4" onSubmit={handleSignIn}>
                {error && (
                    <div className="p-3 bg-red-100 text-red-600 text-sm rounded-md">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="p-3 bg-green-100 text-green-600 text-sm rounded-md">
                        {success}
                    </div>
                )}

                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        required
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                    />
                </div>

                <Button type="submit" className="w-full bg-purple-500" disabled={loading}>
                    {loading ? "Signing in..." : "Sign In"}
                </Button>
            </form>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or continue with</span>
                </div>
            </div>

            <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleGoogleSignIn}
                disabled={loading}
            >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 mr-2">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Sign in with Google
            </Button>

            <div className="text-center text-sm">
                <p>
                    Don&apos;t have an account?{" "}
                    <Link href="/sign-up" className="text-purple-500 hover:underline">
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    )
}
