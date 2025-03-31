// Using Free Hard Limited OPEN AI API from Rapid API
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from "next/server";
import axios from "axios"

import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";

const apiKey = process.env.RAPID_API_KEY;

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const body = await req.json()
    const { messages } = body

    const options = {
        method: 'GET',
        url: 'https://gemini-ai-api.p.rapidapi.com/api001',
        params: {
            prompt: messages
        },
        headers: {
            'x-rapidapi-key': apiKey,
            'x-rapidapi-host': 'gemini-ai-api.p.rapidapi.com'
        }
    };

    try {
        if (!user?.id) {
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        if (!apiKey) {
            return new NextResponse("RapidAPI Key is not configured", { status: 500 });
        }

        if (!messages) {
            return new NextResponse("Messages are required.", { status: 400 });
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

        // Extract the actual text content from the response
        let cleanResponse = '';

        if (typeof response.data === 'string') {
            cleanResponse = response.data;
        } else if (response.data && response.data.data) {
            // If the response has a data property (which appears to be the case)
            cleanResponse = response.data.data;
        } else if (response.data && response.data.text) {
            cleanResponse = response.data.text;
        } else if (response.data && response.data.response) {
            cleanResponse = response.data.response;
        } else if (response.data && typeof response.data === 'object') {
            try {
                // Try to extract meaningful content from the response object
                const responseStr = JSON.stringify(response.data);
                const parsed = JSON.parse(responseStr);

                if (parsed.data) {
                    cleanResponse = parsed.data;
                } else {
                    // If we can't find any text content, just use a friendly message
                    cleanResponse = "I've processed your request, but I'm having trouble formatting the response.";
                }
            } catch (e) {
                cleanResponse = "I couldn't process that request properly. Please try again.";
            }
        }

        console.log("API Response:", response.data); // Log for debugging

        return NextResponse.json({
            role: "assistant",
            content: cleanResponse
        });

    } catch (error) {
        console.error("Conversation Error:", error);
        return new NextResponse("An error occurred while processing your request", { status: 500 });
    }
}