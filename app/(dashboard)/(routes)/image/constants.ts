import * as z from "zod";

// Define available image models
export const imageModels = [
    { value: "realistic-v1", label: "Realistic Vision v1 (RapidAPI)" },
    { value: "stable-diffusion-xl", label: "Stable Diffusion XL (Replicate)" }, // Example Replicate model
    // Add other image models here
] as const;

const imageModelValues = imageModels.map(model => model.value) as [string, ...string[]];

// Update form schema to include model selection
export const formSchema = z.object({
    prompt: z.string().min(1, {
        message: "Prompt is required.",
    }),
    model: z.enum(imageModelValues, {
        errorMap: () => ({ message: "Please select a valid image model." }),
    }).default(imageModels[0].value),
    // Keep existing fields if they are model-agnostic or handle them in the API
    amount: z.string().min(1), // Assuming this might be used differently by models
    resolution: z.string().min(1), // Assuming this might be used differently by models
    steps: z.number().min(10).max(50).default(30), // Added steps field
});

export const styleOptions = [
    { value: "1", label: "1 Image" },
    { value: "2", label: "2 Images" },
    { value: "4", label: "4 Images" }
];