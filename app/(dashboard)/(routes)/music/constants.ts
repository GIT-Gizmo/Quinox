import * as z from "zod"

// Define schemas for each feature
export const formSchema = {
    musicGeneration: z.object({
        prompt: z.string().min(1, {
            message: "Music prompt is required"
        }),
        model: z.string().min(1)
    }),

    textToSpeech: z.object({
        text: z.string().min(1, {
            message: "Text is required"
        }),
        voice: z.string().min(1)
    })
};

// Music generation models
export const musicModels = [
    {
        value: "musicgen-melody",
        label: "MusicGen Melody"
    },
    {
        value: "riffusion-sonic",
        label: "Riffusion Sonic"
    },
    {
        value: "musicgen-small",
        label: "MusicGen Small"
    }
];

// Voice options for TTS
export const voiceOptions = [
    {
        value: "natural",
        label: "Natural"
    },
    {
        value: "formal",
        label: "Formal"
    },
    {
        value: "casual",
        label: "Casual"
    },
    {
        value: "friendly",
        label: "Friendly"
    }
];