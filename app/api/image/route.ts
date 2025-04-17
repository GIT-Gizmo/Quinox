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
    const { prompt, style_id = 2 } = body // Extract style_id with default value of 2

    // Update to use the new RapidAPI endpoint
    const options = {
        method: 'POST',
        url: 'https://ai-text-to-image-generator-api-ai-image-generator.p.rapidapi.com/aaaaaaaaaaaaaaaaaiimagegenerator/quick.php',
        headers: {
            'x-rapidapi-key': apiKey,
            'x-rapidapi-host': 'ai-text-to-image-generator-api-ai-image-generator.p.rapidapi.com',
            'Content-Type': 'application/json'
        },
        data: {
            prompt: prompt,
            style_id: parseInt(style_id), // Convert to number if coming as string
            size: '1-1' // Default square aspect ratio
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
            prompt: options.data.prompt,
            style_id: options.data.style_id
        });

        const response = await axios.request(options);
        console.log("Response from RapidAPI:", response.data);

        // Check if we received the expected response structure
        if (!response.data.final_result || !Array.isArray(response.data.final_result)) {
            console.error("Unexpected response structure:", response.data);
            return new NextResponse("Invalid response from image generation API", { status: 500 });
        }

        if (!isPremium) {
            await increaseApiLimit();
        }

        // Return the entire final_result array containing image objects
        return NextResponse.json(response.data.final_result);
    } catch (error: any) {
        console.error("[IMAGE_GENERATION_ERROR]", error);

        // Log detailed error info for debugging
        if (axios.isAxiosError(error)) {
            console.error("API Error Details:", {
                status: error.response?.status,
                data: error.response?.data
            });
        }

        return new NextResponse(
            "An error occurred during image generation. " + (error.message || ""),
            { status: 500 }
        );
    }
}