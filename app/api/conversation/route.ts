import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from "next/server";
import axios from "axios";

import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";

export const dynamic = 'force-dynamic'; // Force dynamic to prevent caching issues

export async function POST(req: Request) {
    try {
        // Initialize Supabase client correctly using createRouteHandlerClient
        const cookieStore = cookies();
        const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

        // Get the user session
        const { data: { session } } = await supabase.auth.getSession();

        if (!session || !session.user) {
            console.error("No authenticated session found");
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        const userId = session.user.id;
        console.log("Session found, user ID:", userId);

        // Parse request body
        const body = await req.json();
        const { messages } = body;

        if (!messages) {
            return new NextResponse("Messages are required.", { status: 400 });
        }

        // Check API limits
        const freeTrial = await checkApiLimit();
        const isPremium = await checkSubscription();

        if (!freeTrial && !isPremium) {
            return new NextResponse("Free trial limit has been exceeded. Please upgrade to premium.", { status: 403 });
        }

        // Use Gemini AI API from RapidAPI
        const options = {
            method: 'GET',
            url: 'https://gemini-ai-api.p.rapidapi.com/api003',
            params: {
                prompt: messages
            },
            headers: {
                'x-rapidapi-key': process.env.RAPID_API_KEY,
                'x-rapidapi-host': 'gemini-ai-api.p.rapidapi.com'
            }
        };

        const response = await axios.request(options);

        // If not on pro plan, increment the API limit counter
        if (!isPremium) {
            await increaseApiLimit();
        }

        // Return the response in the expected format for the client
        return NextResponse.json({
            role: "assistant",
            content: response.data.answer || response.data
        });

    } catch (error: any) {
        console.error("[CONVERSATION_ERROR]", error?.response?.data || error?.message || error);
        return new NextResponse("Internal Error. Please try again later.", { status: 500 });
    }
}