// Using Free Hard Limited OPEN AI API from Rapid API
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from "next/server";
import axios, { AxiosRequestConfig } from "axios" // Import AxiosRequestConfig

import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { conversationModels } from '@/app/(dashboard)/(routes)/conversation/constants'; // Import models for validation

// Define types for model configurations
type ModelConfig = {
    method: 'GET' | 'POST';
    url: string;
    params?: Record<string, any>;
    headers: Record<string, string>;
    data?: Record<string, any>; // For POST requests
    responseExtractor: (data: any) => string; // Function to extract content
};

// Define configurations for each supported model
const modelApiConfigs: Record<string, ModelConfig> = {
    'gemini': {
        method: 'GET',
        url: 'https://gemini-ai-api.p.rapidapi.com/api001',
        params: { prompt: '' }, // Prompt will be added dynamically
        headers: {
            'x-rapidapi-key': process.env.RAPID_API_KEY || '',
            'x-rapidapi-host': 'gemini-ai-api.p.rapidapi.com'
        },
        responseExtractor: (data) => {
            if (typeof data === 'string') return data;
            if (data && data.data) return data.data;
            if (data && data.text) return data.text;
            if (data && data.response) return data.response;
            if (data && typeof data === 'object') {
                try {
                    const responseStr = JSON.stringify(data);
                    const parsed = JSON.parse(responseStr);
                    if (parsed.data) return parsed.data;
                } catch (e) { /* Ignore parsing errors */ }
            }
            throw new Error("Could not extract response content from Gemini API");
        }
    },
    // Example for adding another model (e.g., GPT-4o Mini from the code generation route)
    // 'gpt-4o-mini': {
    //     method: 'POST',
    //     url: 'https://chatgpt-best-price.p.rapidapi.com/v1/chat/completions',
    //     headers: {
    //         'x-rapidapi-key': process.env.RAPID_API_KEY || '',
    //         'x-rapidapi-host': 'chatgpt-best-price.p.rapidapi.com',
    //         'Content-Type': 'application/json'
    //     },
    //     data: {
    //         model: 'gpt-4o-mini',
    //         messages: [] // Messages will be added dynamically
    //     },
    //     responseExtractor: (data) => {
    //         if (data?.choices?.[0]?.message?.content) {
    //             return data.choices[0].message.content;
    //         }
    //         throw new Error("Could not extract response content from GPT-4o Mini API");
    //     }
    // },
};

// Validate the RapidAPI key at startup
if (!process.env.RAPID_API_KEY) {
    console.warn("RAPID_API_KEY environment variable is not set. Conversation API might not work.");
}

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const body = await req.json()
    // Extract prompt and model from the body
    const { prompt, model } = body

    try {
        if (!user?.id) {
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        // Validate the selected model
        const validModels = conversationModels.map(m => m.value);
        if (!model || !validModels.includes(model)) {
            return new NextResponse("Invalid model selected.", { status: 400 });
        }

        // Get the configuration for the selected model
        const config = modelApiConfigs[model];
        if (!config) {
            console.error(`API configuration not found for model: ${model}`);
            return new NextResponse("Selected model is not configured on the server.", { status: 500 });
        }

        // Check API Key specifically for the selected config
        if (!config.headers['x-rapidapi-key']) {
            console.error(`RapidAPI Key is missing for model: ${model}`);
            return new NextResponse("API Key is not configured for the selected model", { status: 500 });
        }

        if (!prompt) {
            return new NextResponse("Prompt is required.", { status: 400 });
        }

        const freeTrial = await checkApiLimit();
        const isPremium = await checkSubscription();

        if (!freeTrial && !isPremium) {
            return new NextResponse("Free trial limit has been exceeded. Please upgrade to premium.", { status: 403 });
        }

        // Prepare the Axios request options dynamically
        const axiosOptions: AxiosRequestConfig = {
            method: config.method,
            url: config.url,
            headers: config.headers,
        };

        // Add params or data based on the method and model config
        if (config.method === 'GET' && config.params) {
            axiosOptions.params = { ...config.params, prompt: prompt };
        } else if (config.method === 'POST' && config.data) {
            // Adapt data structure based on model requirements
            if (model === 'gpt-4o-mini') { // Example specific handling
                axiosOptions.data = {
                    ...config.data,
                    messages: [{ role: 'user', content: prompt }]
                };
            } else {
                axiosOptions.data = { ...config.data, prompt: prompt }; // Default POST data structure
            }
        }

        console.log(`Sending request to ${model} API:`, axiosOptions);
        const response = await axios.request(axiosOptions);
        console.log(`Received response from ${model} API:`, response.data);

        if (!isPremium) {
            await increaseApiLimit();
        }

        // Use the model-specific extractor to get the content
        let cleanResponse = '';
        try {
            cleanResponse = config.responseExtractor(response.data);
        } catch (extractError: any) {
            console.error(`Error extracting response for model ${model}:`, extractError);
            cleanResponse = "Sorry, I received a response but couldn't process it properly.";
        }

        return NextResponse.json({
            role: "assistant",
            content: cleanResponse
        });

    } catch (error: any) {
        console.error(`[CONVERSATION_API_ERROR] Model: ${model}`, error);

        // Provide more specific error feedback if possible
        let errorMessage = "An error occurred while processing your request";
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
        } else {
            errorMessage = error.message || errorMessage;
        }

        return new NextResponse(errorMessage, { status: errorStatus });
    }
}