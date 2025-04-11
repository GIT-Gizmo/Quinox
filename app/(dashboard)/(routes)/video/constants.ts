import * as z from "zod";

// Updated schema to include all form fields
export const formSchema = z.object({
    prompt: z.string().min(1, {
        message: "Video prompt is required.",
    }),
    loop: z.boolean().default(false),
    duration: z.string().default("5"), // Use string for Select compatibility
    aspect_ratio: z.string().default("16:9")
});

// Define and export duration options
export const durationOptions = [
    { value: "5", label: "5 Seconds" },
    { value: "10", label: "10 Seconds" },
];

// Define and export aspect ratio options
export const aspectRatioOptions = [
    { value: "16:9", label: "16:9 (Widescreen)" },
    { value: "9:16", label: "9:16 (Vertical)" },
];