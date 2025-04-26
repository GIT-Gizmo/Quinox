// Replicate Riffusion API (Updated for Luma AI & Model Selection)
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from "next/server";
import Replicate from "replicate";
import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { videoModels } from '@/app/(dashboard)/(routes)/video/constants'; // Import models for validation

// Define types for model configurations
type ReplicateModelInput = Record<string, any>; // Flexible input type

type ReplicateModelConfig = {
    identifier: `${string}/${string}` | `${string}/${string}:${string}`; // Replicate model identifier
    inputAdapter: (body: any) => ReplicateModelInput; // Function to adapt request body to model input
    responseExtractor: (output: any) => string | null; // Function to extract video URL
};

// Define configurations for each supported video model
const replicateModelConfigs: Record<string, ReplicateModelConfig> = {
    'luma-v2': {
        identifier: "luma-ai/luma-dream-machine-v2:37446591a4869a9c0c0101195d1496cea1498981ba3217853c54473071b17801", // Example specific version
        inputAdapter: (body) => ({
            prompt: body.prompt,
            loop: body.loop,
            duration: parseInt(body.duration.toString(), 10),
            aspect_ratio: body.aspect_ratio
        }),
        responseExtractor: (output) => {
            if (typeof output === 'string') return output;
            if (Array.isArray(output) && typeof output[0] === 'string') return output[0];
            console.error('Invalid output format from Luma v2:', output);
            return null;
        }
    },
    'zeroscope-v2-xl': {
        identifier: "anotherjesse/zeroscope-v2-xl:9f747673945c62801b13b84701c783929c0ee784e4748ec062204894dda1a351",
        inputAdapter: (body) => ({
            prompt: body.prompt,
            num_frames: parseInt(body.duration.toString(), 10) * 8, // Example: Adjust duration to frames (assuming 8fps)
            width: body.aspect_ratio === '16:9' ? 1024 : (body.aspect_ratio === '9:16' ? 576 : 768), // Example width based on aspect ratio
            height: body.aspect_ratio === '16:9' ? 576 : (body.aspect_ratio === '9:16' ? 1024 : 768), // Example height based on aspect ratio
            // Add other specific params for zeroscope if needed (e.g., guidance_scale)
        }),
        responseExtractor: (output) => {
            if (Array.isArray(output) && typeof output[0] === 'string') return output[0];
            console.error('Invalid output format from Zeroscope:', output);
            return null;
        }
    },
    // Add configurations for other Replicate video models here
};

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN, // Ensure this is set in your .env
});

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const body = await req.json()
    // Extract model along with other parameters
    const { prompt, model, loop, duration, aspect_ratio } = body

    try {
        if (!user?.id) {
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        // Validate the selected model
        const validModels = videoModels.map(m => m.value);
        if (!model || !validModels.includes(model)) {
            return new NextResponse("Invalid video model selected.", { status: 400 });
        }

        // Get the configuration for the selected model
        const config = replicateModelConfigs[model];
        if (!config) {
            console.error(`Replicate configuration not found for model: ${model}`);
            return new NextResponse("Selected video model is not configured on the server.", { status: 500 });
        }

        // Check if the Replicate API token is configured
        if (!process.env.REPLICATE_API_TOKEN) {
            console.error("Replicate API Token is not configured.");
            return new NextResponse("Replicate API Token is not configured", { status: 500 });
        }

        if (!prompt) {
            return new NextResponse("Prompt is required.", { status: 400 });
        }

        const freeTrial = await checkApiLimit();
        const isPremium = await checkSubscription();

        if (!freeTrial && !isPremium) {
            return new NextResponse("Free trial limit has been exceeded. Please upgrade to premium.", { status: 403 });
        }

        // Adapt the input based on the selected model's configuration
        const input = config.inputAdapter(body);

        console.log(`Sending request to Replicate model ${config.identifier} with input:`, input); // Log input
        const output = await replicate.run(config.identifier, { input }); // identifier typed as template literal, inferred correctly
        console.log(`Received output from Replicate model ${config.identifier}:`, output); // Log output

        // Extract the video URL using the model-specific extractor
        const videoUrl = config.responseExtractor(output);

        if (!videoUrl) {
            console.error(`Failed to extract video URL for model ${model} from output:`, output);
            return new NextResponse('Failed to get video URL from Replicate API response.', { status: 500 });
        }

        if (!isPremium) {
            await increaseApiLimit();
        }

        return NextResponse.json(videoUrl); // Return the video URL string directly

    } catch (error: any) {
        console.error(`[VIDEO_GENERATION_ERROR] Model: ${model}`, error); // Updated log prefix
        // Check if it's a Replicate error object
        let errorMessage = "An error occurred during video generation.";
        if (error && typeof error === 'object' && error.message) {
            errorMessage = error.message;
        }
        return new NextResponse(errorMessage, { status: 500 }); // Return NextResponse on error
    }
}