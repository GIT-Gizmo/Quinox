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
    // Remove style_id extraction, only need prompt
    const { prompt } = body

    // Update to use the new RapidAPI endpoint and data structure
    const options = {
        method: 'POST',
        url: 'https://ai-text-to-image-generator-api.p.rapidapi.com/realistic', // New URL
        headers: {
            'x-rapidapi-key': apiKey,
            'x-rapidapi-host': 'ai-text-to-image-generator-api.p.rapidapi.com', // New host
            'Content-Type': 'application/json'
        },
        data: {
            inputs: prompt // Use 'inputs' field instead of 'prompt', remove style_id and size
        }
    };

    try {
        if (!user?.id) {
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        if (!apiKey) {
            return new NextResponse("RapidAPI Key is not configured", { status: 500 });
        }

        if (!prompt) {
            return new NextResponse("Prompt is required.", { status: 400 });
        }

        const freeTrial = await checkApiLimit();
        const isPremium = await checkSubscription();

        if (!freeTrial && !isPremium) {
            return new NextResponse("Free trial limit has been exceeded. Please upgrade to premium.", { status: 403 });
        }

        console.log("Sending request to RapidAPI with options:", {
            url: options.url,
            inputs: options.data.inputs // Log 'inputs'
        });

        const response = await axios.request(options);
        console.log("Response from RapidAPI:", response.data);

        // Check if we received data and if it's an object with a 'url' property
        if (!response.data || typeof response.data !== 'object' || !response.data.url) {
            console.error("Invalid or unexpected response data format from API:", response.data);
            return new NextResponse("Invalid response format from image generation API", { status: 500 });
        }

        // Extract the URL from the response object
        const imageUrl = response.data.url;

        if (typeof imageUrl !== 'string' || !imageUrl) {
            console.error("Image URL not found or not a string in API response:", response.data);
            return new NextResponse("Image URL missing in API response", { status: 500 });
        }

        if (!isPremium) {
            await increaseApiLimit();
        }

        // Return the extracted image URL, wrapped in an array for frontend compatibility
        return NextResponse.json([imageUrl]);
    } catch (error: any) {
        console.error("[IMAGE_GENERATION_ERROR]", error);

        // Log detailed error info for debugging
        if (axios.isAxiosError(error)) {
            console.error("API Error Details:", {
                status: error.response?.status,
                data: error.response?.data,
                message: error.message,
                config: error.config // Log request config as well
            });
        } else {
            console.error("Non-Axios Error:", error.message);
        }


        return new NextResponse(
            "An error occurred during image generation. " + (error.response?.data?.message || error.message || ""), // Try to get a more specific error message
            { status: error.response?.status || 500 } // Use status from API error if available
        );
    }
}