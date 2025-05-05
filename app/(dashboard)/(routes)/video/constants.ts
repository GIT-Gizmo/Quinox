import * as z from "zod";

// Define available video models
export const videoModels = [
    { value: "luma-v2", label: "Luma Dream Machine v2 (Replicate)" },
    { value: "zeroscope-v2-xl", label: "Zeroscope v2 XL (Replicate)" },
    { value: "gen-2", label: "Gen-2" },
    { value: "gen-1", label: "Gen-1" },
    { value: "pika-1.0", label: "Pika 1.0" },
    // Add other video models here
] as const;

const videoModelValues = videoModels.map(model => model.value) as [string, ...string[]];

// Define options for Select components
export const durationOptions = [
    { value: "1", label: "1 Second" },
    { value: "3", label: "3 Seconds" },
    { value: "5", label: "5 Seconds" },
    { value: "10", label: "10 Seconds" },
    { value: "15", label: "15 Seconds" },
];

export const aspectRatioOptions = [
    { value: "16:9", label: "16:9 (Widescreen)" },
    { value: "9:16", label: "9:16 (Vertical)" },
    { value: "1:1", label: "1:1 (Square)" },
    { value: "4:3", label: "4:3 (Standard)" },
];

// Update form schema to include model selection
export const formSchema = z.object({
    prompt: z.string().min(1, {
        message: "Video prompt is required",
    }),
    model: z.enum(videoModelValues, {
        errorMap: () => ({ message: "Please select a valid video model." }),
    }).default(videoModels[0].value),
    loop: z.boolean().default(false),
    duration: z.string().refine(val => durationOptions.some(opt => opt.value === val), {
        message: "Invalid duration selected."
    }).default(durationOptions[2].value), // Default to 5 seconds
    aspect_ratio: z.string().refine(val => aspectRatioOptions.some(opt => opt.value === val), {
        message: "Invalid aspect ratio selected."
    }).default(aspectRatioOptions[0].value), // Default to 16:9
});