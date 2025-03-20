"use client"

import { SignInForm } from '@/components/auth/SignInForm'

export default function Page() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <SignInForm />
        </div>
    )
}