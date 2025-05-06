// Replicate Riffusion API (Updated for Model Selection)
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from "next/server";
import Replicate from "replicate";

import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { musicModels } from '@/app/(dashboard)/(routes)/music/constants'; // Import models for validation

// Define types for model configurations
type ReplicateModelInput = Record<string, any>; // Flexible input type

type ReplicateModelConfig = {
    identifier: `${string}/${string}` | `${string}/${string}:${string}`; // Replicate model identifier pattern
    inputAdapter: (body: any) => ReplicateModelInput; // Function to adapt request body to model input
    responseExtractor: (output: any) => string | null; // Function to extract audio URL
};

// Define configurations for each supported music model
const replicateModelConfigs: Record<string, ReplicateModelConfig> = {
    'musicgen-melody': {
        identifier: "meta/musicgen:melody", // Using the general model name, Replicate might pick the latest version
        inputAdapter: (body) => ({
            prompt: body.prompt,
            duration: 30, // Default duration, can be customized if added to frontend
            // Add other specific params for musicgen if needed
        }),
        responseExtractor: (output) => {
            if (typeof output === 'string') return output;
            if (output && typeof output === 'object' && typeof output.audio === 'string') return output.audio;
            if (Array.isArray(output) && typeof output[0] === 'string') return output[0]; // Fallback if it returns an array
            console.error('Invalid output format from MusicGen:', output);
            return null;
        }
    },
    'riffusion-sonic': {
        identifier: "riffusion/riffusion:8cf61ea6c56afd61d8f5b9ffd14d7c216c0a93844ce2d82ac1c9ecc9c7f24e05", // Example specific version
        inputAdapter: (body) => ({
            prompt_a: body.prompt, // Riffusion uses prompt_a
            // Add other specific params for riffusion if needed (e.g., denoising, seed)
        }),
        responseExtractor: (output) => {
            if (output && typeof output === 'object' && typeof output.audio === 'string') return output.audio;
            console.error('Invalid output format from Riffusion:', output);
            return null;
        }
    },
    // Add configurations for other Replicate music models here
};

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN, // Ensure this is set in your .env
});

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const body = await req.json()
    // Extract model along with prompt
    const { prompt, model } = body

    try {
        if (!user?.id) {
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        // Validate the selected model
        const validModels = musicModels.map(m => m.value);
        if (!model || !validModels.includes(model)) {
            return new NextResponse("Invalid music model selected.", { status: 400 });
        }

        // Get the configuration for the selected model
        const config = replicateModelConfigs[model];
        if (!config) {
            console.error(`Replicate configuration not found for model: ${model}`);
            return new NextResponse("Selected music model is not configured on the server.", { status: 500 });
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

        console.log(`Sending request to Replicate model ${config.identifier} with input:`, input);
        const output = await replicate.run(config.identifier, { input });
        console.log(`Received output from Replicate model ${config.identifier}:`, output);

        // Extract the audio URL using the model-specific extractor
        const audioUrl = config.responseExtractor(output);

        if (!audioUrl) {
            console.error(`Failed to extract audio URL for model ${model} from output:`, output);
            return new NextResponse('Failed to get audio URL from Replicate API response.', { status: 500 });
        }

        if (!isPremium) {
            await increaseApiLimit();
        }

        return NextResponse.json(audioUrl); // Return the audio URL string directly

    } catch (error: any) {
        console.error(`[MUSIC_GENERATION_ERROR] Model: ${model}`, error);
        let errorMessage = "An error occurred during music generation.";
        if (error && typeof error === 'object' && error.message) {
            errorMessage = error.message;
        }
        return new NextResponse(errorMessage, { status: 500 });
    }
}