"use client"

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Session } from '@supabase/supabase-js'

export default function SessionCheck() {
    const [session, setSession] = useState<Session | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function checkSession() {
            try {
                const { data, error } = await supabase.auth.getSession()
                if (error) {
                    console.error('Error checking session:', error)
                }
                setSession(data.session)
            } catch (err) {
                console.error('Unexpected error checking session:', err)
            } finally {
                setLoading(false)
            }
        }

        checkSession()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session)
        })

        return () => subscription.unsubscribe()
    }, [])

    if (loading) return <p className="text-sm text-gray-500">Checking session...</p>

    if (!session) {
        return <p className="text-sm text-red-500">⚠️ No active session</p>
    }

    // Show minimal session info
    return (
        <div className="text-xs bg-gray-100 p-2 my-2 rounded">
            <p className="font-medium">Session active ✓</p>
            <p>User: {session.user?.email}</p>
        </div>
    )
}
