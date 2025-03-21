import React from 'react'
import { DashboardSidebar } from '@/components/Sidebar';
import { getApiLimitCount } from '@/lib/api-limit';
import { checkSubscription } from '@/lib/subscription';
import { UserNav } from '@/components/UserNav';
import AuthGuardLayout from '@/components/AuthGuardLayout';

const DashboardLayout = async ({ children }: {
    children: React.ReactNode
}) => {
    const apiLimitCount = await getApiLimitCount();
    const isPremium = await checkSubscription();

    return (
        <AuthGuardLayout>
            <main>
                <div className='h-full relative'>
                    <div className="absolute right-0 top-0 hidden md:flex w-full items-center justify-end p-4 md:pl-72">
                        <UserNav />
                    </div>
                    <DashboardSidebar apiLimitCount={apiLimitCount} isPremium={isPremium}>
                        {children}
                    </DashboardSidebar>
                </div>
            </main>
        </AuthGuardLayout>
    )
}

export default DashboardLayout