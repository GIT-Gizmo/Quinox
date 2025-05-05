import * as z from "zod";

// Define available code models
export const codeModels = [
    { value: "gpt-4o-mini", label: "CodeMax" },
    { value: "gemini-pro", label: "CodeGen Pro" },
    { value: "claude-3-opus", label: "Claude Opus" },
] as const;

const codeModelValues = codeModels.map(model => model.value) as [string, ...string[]];

export const languageOptions = [
    { value: "javascript", label: "JavaScript" },
    { value: "typescript", label: "TypeScript" },
    { value: "python", label: "Python" },
    { value: "java", label: "Java" },
    { value: "csharp", label: "C#" },
    { value: "cpp", label: "C++" },
    { value: "php", label: "PHP" },
    { value: "ruby", label: "Ruby" },
    { value: "go", label: "Go" },
    { value: "rust", label: "Rust" },
    { value: "swift", label: "Swift" },
    { value: "kotlin", label: "Kotlin" },
];

// Update form schema to include model selection
export const formSchema = z.object({
    prompt: z.string().min(1, {
        message: "Prompt is required.",
    }),
    model: z.enum(codeModelValues, {
        errorMap: () => ({ message: "Please select a valid code model." }),
    }).default(codeModels[0].value),
    language: z.string().min(1, {
        message: "Language is required.",
    }),
});