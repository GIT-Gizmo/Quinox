import axios from "axios"
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from "next/server";

import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";

const apiKey = process.env.RAPID_API_KEY

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const body = await req.json()
    const { prompt } = body

    const options = {
        method: 'POST',
        url: 'https://open-ai21.p.rapidapi.com/texttoimage2',
        headers: {
            'x-rapidapi-key': apiKey,
            'x-rapidapi-host': 'open-ai21.p.rapidapi.com',
            'Content-Type': 'application/json'
        },
        data: { text: prompt }
    };

    try {
        if (!user?.id) {
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        if (!apiKey) {
            return new NextResponse("OpenAI API Key is not configured", { status: 500 });
        }

        if (!prompt) {
            return new NextResponse("Prompt is required.", { status: 400 });
        }

        const freeTrial = await checkApiLimit();
        const isPremium = await checkSubscription();

        if (!freeTrial && !isPremium) {
            return new NextResponse("Free trial limit has been exceeded. Please upgrade to premium.", { status: 403 });
        }

        const response = await axios.request(options);

        if (!isPremium) {
            await increaseApiLimit();
        }

        return NextResponse.json(response.data);
    } catch (error: any) {
        console.error("[IMAGE_GENERATION_ERROR]", error); // Use console.error for errors

        // Log specific details if it's an Axios error
        if (axios.isAxiosError(error)) {
            console.error("Axios Error Details:", {
                message: error.message,
                code: error.code,
                status: error.response?.status,
                data: error.response?.data,
                config: error.config, // Be cautious logging full config if it contains sensitive info
            });
        } else {
            // Log general error details
            console.error("General Error Details:", {
                message: error.message,
                stack: error.stack,
            });
        }

        return new NextResponse("Internal Server Error", { status: 500 }); // Keep generic message for the client
    }
}