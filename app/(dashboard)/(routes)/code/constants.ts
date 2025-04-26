import * as z from "zod";

// Define available code models
export const codeModels = [
    { value: "gpt-4o-mini", label: "GPT-4o Mini (RapidAPI)" },
    // Add other code models here, e.g., from Replicate or other providers
    // { value: "codellama-7b", label: "Code Llama 7B (Replicate)" },
] as const;

const codeModelValues = codeModels.map(model => model.value) as [string, ...string[]];

// Update form schema to include model selection
export const formSchema = z.object({
    prompt: z.string().min(1, {
        message: "Prompt is required.",
    }),
    model: z.enum(codeModelValues, {
        errorMap: () => ({ message: "Please select a valid code model." }),
    }).default(codeModels[0].value),
});