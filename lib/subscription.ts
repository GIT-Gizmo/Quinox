import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import prismadb from "@/lib/prismadb"

const DAYS_IN_MS = 86_400_000;

export const checkSubscription = async () => {
    const cookieStore = cookies();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { cookies: { get: name => cookieStore.get(name)?.value } }
    );
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user.id;

    if (!userId) {
        return false
    }

    const userSubscription = await prismadb.userSubscription.findUnique({
        where: { userId: userId },
        select: {
            stripeSubscriptionId: true,
            stripeCurrentPeriodEnd: true,
            stripeCustomerId: true,
            stripePriceId: true,
        }
    });

    if (!userSubscription) {
        return false
    }

    const isValidSubscription =
        userSubscription.stripePriceId &&
        userSubscription.stripeCurrentPeriodEnd?.getTime()! + DAYS_IN_MS > Date.now();

    return !!isValidSubscription;
}