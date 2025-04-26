// Using OPEN AI API From Rapid API
import axios from "axios"
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from "next/server";

import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { codeModels } from '@/app/(dashboard)/(routes)/code/constants'; // Import codeModels for validation

const apiKey = process.env.RAPID_API_KEY

// Define configuration for each supported code model
const codeModelConfigs = {
    'gpt-4o-mini': {
        provider: 'rapidapi',
        url: 'https://chatgpt-best-price.p.rapidapi.com/v1/chat/completions',
        headers: {
            'x-rapidapi-key': process.env.RAPID_API_KEY || '',
            'x-rapidapi-host': 'chatgpt-best-price.p.rapidapi.com',
            'Content-Type': 'application/json'
        },
        systemMessage: `You are an advanced code generator assistant. Your primary function is to produce clean, efficient, and well-documented code based on user requirements. Please adhere to the following guidelines:
1. Respond exclusively using markdown code snippets. Do not include any text outside of code blocks.
2. Use appropriate language-specific syntax highlighting in your markdown code blocks.
3. Provide comprehensive code comments to explain your logic, key functions, and any complex algorithms.
4. Follow best practices and coding standards for the language you're using.
5. Prioritize code readability and maintainability.
6. If clarification is needed, use code comments to ask questions or request more information.
7. When applicable, include error handling and input validation in your code.
8. If the task requires multiple files or a specific project structure, use comments to indicate file names and organization.
9. For larger projects, consider providing a brief architecture overview using comments at the beginning of the main file.
10. If relevant, suggest potential optimizations or alternative approaches using code comments.
Remember, your output should be immediately usable code that can be copied and pasted into a development environment.`,
    },
    // Add configurations for other code models here (e.g., replicate)
};

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const body = await req.json()
    const { messages, model } = body;

    try {
        if (!user?.id) {
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        if (!apiKey) {
            return new NextResponse("OpenAI API Key is not configured", { status: 500 });
        }

        // Validate messages and model
        if (!messages) {
            return new NextResponse("Messages are required.", { status: 400 });
        }
        // Validate selected model
        const validModels = codeModels.map(m => m.value);
        if (!model || !validModels.includes(model)) {
            return new NextResponse("Invalid code model selected.", { status: 400 });
        }

        // Safely index into the codeModelConfigs using keyof and cast
        const config = codeModelConfigs[model as keyof typeof codeModelConfigs];
        if (!config) {
            return new NextResponse("Selected code model is not configured.", { status: 500 });
        }

        const freeTrial = await checkApiLimit();
        const isPremium = await checkSubscription();

        if (!freeTrial && !isPremium) {
            return new NextResponse("Free trial limit has been exceeded. Please upgrade to premium.", { status: 403 });
        }

        let apiResponse;
        if (config.provider === 'rapidapi') {
            const payload = {
                model,
                messages: [
                    { role: 'system', content: config.systemMessage },
                    { role: 'user', content: messages }
                ],
            };
            apiResponse = await axios.request({
                method: 'POST',
                url: config.url,
                headers: config.headers,
                data: payload,
            });
        } else {
            // Handle other providers as needed
            throw new Error("Unsupported code model provider");
        }

        if (!isPremium) {
            await increaseApiLimit();
        }

        return NextResponse.json(apiResponse.data);
    } catch (error) {
        console.error("[CODE_GENERATION_ERROR] Model:", model, error);
        return new NextResponse("An error occurred", { status: 500 });
    }
}