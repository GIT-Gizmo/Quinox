import * as z from "zod"

export const formSchema = z.object({
    prompt: z.string().min(1, {
        message: "Image prompt is required."
    }),
    style_id: z.string().default("2") // Default to generate 2 images
})

export const styleOptions = [
    { value: "1", label: "1 Image" },
    { value: "2", label: "2 Images" },
    { value: "4", label: "4 Images" }
]