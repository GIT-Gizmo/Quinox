// Replicate Riffusion API (Updated for Luma AI)
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from "next/server";
import Replicate from "replicate";
// Removed: import { writeFile } from "node:fs/promises";
import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN, // Ensure this is set in your .env
});

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const body = await req.json()
    // Extract new parameters along with prompt
    const { prompt, loop = false, duration = 5, aspect_ratio = "16:9" } = body

    // Construct the input object with all parameters
    const input = {
        prompt: prompt,
        loop: loop,
        duration: parseInt(duration.toString(), 10), // Ensure duration is a number
        aspect_ratio: aspect_ratio
    };

    try {
        if (!user?.id) {
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        // Check if the Replicate API token is configured
        if (!process.env.REPLICATE_API_TOKEN) {
            console.error("Replicate API Token is not configured.");
            return new NextResponse("Replicate API Token is not configured", { status: 500 });
        }

        if (!prompt) {
            return new NextResponse("Prompt is required.", { status: 400 }); // Updated error message
        }

        const freeTrial = await checkApiLimit();
        const isPremium = await checkSubscription();

        if (!freeTrial && !isPremium) {
            return new NextResponse("Free trial limit has been exceeded. Please upgrade to premium.", { status: 403 });
        }

        console.log("Sending request to Replicate with input:", input); // Log input
        // Use the correct model identifier if needed, e.g., "anotherjesse/zeroscope-v2-xl" or the specific Luma AI model
        const output = await replicate.run("luma-ai/luma-dream-machine-v2", { input }); // Example model, adjust if needed
        console.log("Received output from Replicate:", output); // Log output

        // The output is expected to be a string (URL) or an array containing the URL
        let videoUrl: string | null = null;
        if (typeof output === 'string') {
            videoUrl = output;
        } else if (Array.isArray(output) && typeof output[0] === 'string') {
            videoUrl = output[0]; // Handle cases where it might return an array
        } else {
            console.error('Invalid output format from Replicate API:', output);
            throw new Error('Invalid output format from Replicate API');
        }

        // Removed: await writeFile("output.mp4", output); // Not needed for frontend display

        if (!isPremium) {
            await increaseApiLimit();
        }

        return NextResponse.json(videoUrl); // Return the video URL string directly

    } catch (error) {
        console.error("[VIDEO_GENERATION_ERROR]", error); // Updated log prefix
        return new NextResponse("An error occurred during video generation.", { status: 500 }); // Return NextResponse on error
    }
}