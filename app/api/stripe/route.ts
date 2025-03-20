import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from "next/server"

import prismadb from "@/lib/prismadb"
import { stripe } from "@/lib/stripe"
import { absoluteUrl } from "@/lib/utils"

const settingsUrl = absoluteUrl("/subscription")

export async function GET() {
    try {
        const cookieStore = cookies();
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            { cookies: { get: name => cookieStore.get(name)?.value } }
        );
        const { data: { session } } = await supabase.auth.getSession();
        const userId = session?.user.id;
        const userEmail = session?.user.email;

        if (!userId || !userEmail) {
            return new NextResponse("Unathorized access", { status: 400 });
        }

        const userSubscription = await prismadb.userSubscription.findUnique({
            where: { userId }
        });

        if (userSubscription && userSubscription.stripeCustomerId) {
            const stripeSession = await stripe.billingPortal.sessions.create({
                customer: userSubscription.stripeCustomerId,
                return_url: settingsUrl,
            })

            return new NextResponse(JSON.stringify({ url: stripeSession.url }));
        }

        const stripeSession = await stripe.checkout.sessions.create({
            success_url: settingsUrl,
            cancel_url: settingsUrl,
            payment_method_types: ["card"],
            mode: "subscription",
            billing_address_collection: "auto",
            customer_email: userEmail,
            line_items: [
                {
                    price_data: {
                        currency: "USD",
                        product_data: {
                            name: "Quinox Premium",
                            description: "With Quinox Premium subscription, get access to unlimited conversation queries and code generations, 75 AI - generated images, 3 short videos, and 50 music tracks monthly. Perfect for creators and developers!",
                        },
                        unit_amount: 500,
                        recurring: {
                            interval: "month"
                        }
                    },
                    quantity: 1,
                }
            ],
            metadata: {
                userId,
            },
        })

        return new NextResponse(JSON.stringify({ url: stripeSession.url }));
    } catch (error) {
        console.log("[STRIPE_ERROR]", error)
        return new NextResponse("Internal server error", { status: 500 });
    }
}