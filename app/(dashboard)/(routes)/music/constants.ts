import * as z from "zod";

// Define available music models
export const musicModels = [
    { value: "musicgen-melody", label: "MusicGen Melody (Replicate)" },
    { value: "riffusion-sonic", label: "Riffusion Sonic (Replicate)" }, // Example additional model
    // Add other music models here
] as const;

const musicModelValues = musicModels.map(model => model.value) as [string, ...string[]];

// Update form schema to include model selection
export const formSchema = z.object({
    prompt: z.string().min(1, {
        message: "Prompt is required.",
    }),
    model: z.enum(musicModelValues, {
        errorMap: () => ({ message: "Please select a valid music model." }),
    }).default(musicModels[0].value),
    amount: z.string().min(1),
    resolution: z.string().min(1),
});