import * as z from "zod"

// Define the available models
export const conversationModels = [
    { value: "gemini", label: "Gemini (RapidAPI)" },
    // Add other models here as needed, e.g.:
    // { value: "gpt-4o-mini", label: "GPT-4o Mini (RapidAPI)" },
] as const; // Use "as const" for stricter typing

// Extract model values for Zod enum
// Cast to the specific tuple type Zod expects
const modelValues = conversationModels.map(model => model.value) as [string, ...string[]];

export const formSchema = z.object({
    prompt: z.string().min(1, {
        message: "Prompt is required.",
    }),
    // Add model field to the schema
    model: z.enum(modelValues, {
        errorMap: () => ({ message: "Please select a valid model." }),
    }).default(conversationModels[0].value), // Default to the first model
})