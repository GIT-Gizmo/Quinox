import axios, { AxiosRequestConfig } from "axios";
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from "next/server";
import Replicate from "replicate";

import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { imageModels } from '@/app/(dashboard)/(routes)/image/constants'; // Import models for validation

// --- Model Configuration --- //

type ModelInput = Record<string, any>;
type ModelOutput = any;

type ModelConfig = {
    apiProvider: 'rapidapi' | 'replicate';
    identifier?: `${string}/${string}` | `${string}/${string}:${string}`; // For Replicate
    url?: string; // For RapidAPI
    headers?: Record<string, string>; // For RapidAPI
    inputAdapter: (body: any) => ModelInput;
    responseExtractor: (output: ModelOutput) => string[] | null; // Return array of URLs
};

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
});

const imageModelConfigs: Record<string, ModelConfig> = {
    'realistic-v1': {
        apiProvider: 'rapidapi',
        url: 'https://ai-text-to-image-generator-api.p.rapidapi.com/realistic',
        headers: {
            'x-rapidapi-key': process.env.RAPID_API_KEY || '',
            'x-rapidapi-host': 'ai-text-to-image-generator-api.p.rapidapi.com',
            'Content-Type': 'application/json'
        },
        inputAdapter: (body) => ({
            inputs: body.prompt // RapidAPI endpoint uses 'inputs'
            // Note: Amount and resolution from the form are ignored for this specific RapidAPI model
        }),
        responseExtractor: (output) => {
            if (output && typeof output === 'object' && typeof output.url === 'string') {
                return [output.url]; // Return URL in an array
            }
            console.error("Invalid or unexpected response data format from RapidAPI:", output);
            return null;
        }
    },
    'stable-diffusion-xl': {
        apiProvider: 'replicate',
        identifier: "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b", // Example SDXL version
        inputAdapter: (body) => ({
            prompt: body.prompt,
            // Replicate SDXL might support num_outputs (amount) and width/height (resolution)
            // Example: Map resolution string "512x512" to width/height
            // width: parseInt(body.resolution.split('x')[0], 10) || 1024,
            // height: parseInt(body.resolution.split('x')[1], 10) || 1024,
            // num_outputs: parseInt(body.amount, 10) || 1,
        }),
        responseExtractor: (output) => {
            if (Array.isArray(output) && output.every(item => typeof item === 'string')) {
                return output; // Replicate often returns an array of URLs
            }
            console.error('Invalid output format from Replicate SDXL:', output);
            return null;
        }
    },
    // Add configurations for other image models here
};

// --- API Route Handler --- //

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const body = await req.json()
    // Extract model along with other parameters
    const { prompt, model, amount, resolution } = body // Include amount and resolution

    try {
        if (!user?.id) {
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        // Validate the selected model
        const validModels = imageModels.map(m => m.value);
        if (!model || !validModels.includes(model)) {
            return new NextResponse("Invalid image model selected.", { status: 400 });
        }

        // Get the configuration for the selected model
        const config = imageModelConfigs[model];
        if (!config) {
            console.error(`Configuration not found for image model: ${model}`);
            return new NextResponse("Selected image model is not configured on the server.", { status: 500 });
        }

        // Check API keys based on provider
        if (config.apiProvider === 'rapidapi' && !process.env.RAPID_API_KEY) {
            console.error("RapidAPI Key is not configured for model:", model);
            return new NextResponse("API Key is not configured for the selected model", { status: 500 });
        }
        if (config.apiProvider === 'replicate' && !process.env.REPLICATE_API_TOKEN) {
            console.error("Replicate API Token is not configured for model:", model);
            return new NextResponse("API Token is not configured for the selected model", { status: 500 });
        }

        if (!prompt) {
            return new NextResponse("Prompt is required.", { status: 400 });
        }

        const freeTrial = await checkApiLimit();
        const isPremium = await checkSubscription();

        if (!freeTrial && !isPremium) {
            return new NextResponse("Free trial limit has been exceeded. Please upgrade to premium.", { status: 403 });
        }

        let apiResponse: ModelOutput;
        const input = config.inputAdapter(body);

        // Call the appropriate API based on the provider
        if (config.apiProvider === 'rapidapi') {
            if (!config.url || !config.headers) {
                throw new Error(`RapidAPI config incomplete for model ${model}`);
            }
            const axiosOptions: AxiosRequestConfig = {
                method: 'POST', // Assuming POST for RapidAPI image gen
                url: config.url,
                headers: config.headers,
                data: input
            };
            console.log(`Sending request to RapidAPI (${model}) with options:`, axiosOptions);
            const response = await axios.request(axiosOptions);
            apiResponse = response.data;
            console.log(`Response from RapidAPI (${model}):`, apiResponse);
        } else if (config.apiProvider === 'replicate') {
            if (!config.identifier) {
                throw new Error(`Replicate config incomplete for model ${model}`);
            }
            console.log(`Sending request to Replicate model ${config.identifier} with input:`, input);
            apiResponse = await replicate.run(config.identifier, { input });
            console.log(`Received output from Replicate model ${config.identifier}:`, apiResponse);
        } else {
            throw new Error(`Unsupported API provider: ${config.apiProvider}`);
        }

        // Extract image URLs using the model-specific extractor
        const imageUrls = config.responseExtractor(apiResponse);

        if (!imageUrls || imageUrls.length === 0) {
            console.error(`Failed to extract image URLs for model ${model} from output:`, apiResponse);
            return new NextResponse('Failed to get image URLs from API response.', { status: 500 });
        }

        if (!isPremium) {
            await increaseApiLimit();
        }

        // Return the array of image URLs (consistent format)
        return NextResponse.json(imageUrls[0]); // Return only the first image URL for now

    } catch (error: any) {
        console.error(`[IMAGE_GENERATION_ERROR] Model: ${model}`, error);
        let errorMessage = "An error occurred during image generation.";
        let errorStatus = 500;

        if (axios.isAxiosError(error)) {
            errorMessage = error.response?.data?.message || error.response?.data || error.message || errorMessage;
            errorStatus = error.response?.status || errorStatus;
            console.error("Axios Error Details:", {
                status: error.response?.status,
                data: error.response?.data,
                message: error.message,
                config: error.config
            });
        } else if (error && typeof error === 'object' && error.message) { // Handle Replicate errors
            errorMessage = error.message;
        } else {
            errorMessage = error.message || errorMessage;
        }

        return new NextResponse(errorMessage, { status: errorStatus });
    }
}