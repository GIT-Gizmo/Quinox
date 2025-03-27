import React from 'react'
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { DashboardSidebar } from '@/components/Sidebar'
import { getApiLimitCount } from '@/lib/api-limit'
import { checkSubscription } from '@/lib/subscription'
import { UserButton } from '@/components/UserButton'

const DashboardLayout = async ({ children }: {
    children: React.ReactNode
}) => {
    const supabase = createServerComponentClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const apiLimitCount = await getApiLimitCount()
    const isPremium = await checkSubscription()

    return (
        <main>
            <div className='h-full relative'>
                <div className="absolute right-0 top-0 hidden md:flex w-full items-center justify-end p-4 md:pl-72">
                    <UserButton user={user} />
                </div>
                <DashboardSidebar apiLimitCount={apiLimitCount} isPremium={isPremium}>
                    {children}
                </DashboardSidebar>
            </div>
        </main>
    )
}

export default DashboardLayout