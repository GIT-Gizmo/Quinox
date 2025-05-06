"use client"

import React, { useState } from 'react'
import * as z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { useRouter } from "next/navigation"
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Code, Copy, Check, ChevronLeft, ChevronRight } from 'lucide-react'

import { usePremiumModal } from '@/hooks/use-premium-modal'
import { formSchema, codeModels, languageOptions } from "./constants"
import { cn } from "@/lib/utils"

import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card } from '@/components/ui/card'

import { LogoSpinner } from '@/components/Loader'
import { useToast } from '@/components/Toast';

type Message = {
    content: string;
    role: "user" | "assistant"
}

// Code placeholder component
const CodePlaceholder = () => (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] bg-gray-900 rounded-lg border border-gray-700">
        <div className="p-8 text-center">
            <Code className="h-16 w-16 text-gray-600 mb-4 mx-auto" />
            <p className="text-gray-400 text-lg font-medium">No code generated yet</p>
            <p className="text-gray-500 mt-2">Enter a prompt and click Generate Code to get started</p>
        </div>
    </div>
);

const CodeGenerationPage = () => {
    const router = useRouter();
    const [output, setOutput] = useState<string | null>(null);
    const [copied, setCopied] = useState<string | null>(null);
    const premiumModal = usePremiumModal();
    const { showErrorToast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            prompt: "",
            model: codeModels[0].value,
            language: languageOptions[0].value
        }
    });

    const isLoading = form.formState.isSubmitting;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setOutput(null);

            const response = await axios.post("/api/code", {
                prompt: values.prompt,
                model: values.model,
                language: values.language
            });

            // API should return a consistent structure with content
            const responseContent = response.data?.content || 'Sorry, I could not generate the code.';

            setOutput(responseContent);
            // Don't reset the form to keep the prompt for potential modifications

        } catch (error: any) {
            if (error?.response?.status === 403) {
                premiumModal.onOpen();
            } else {
                console.error(error);
                showErrorToast(error.response?.data || 'An error occurred. Check your internet connection.');
            }
        } finally {
            router.refresh();
        }
    };

    const handleCopy = (content: string) => {
        navigator.clipboard.writeText(content)
            .then(() => {
                setCopied(content);
                setTimeout(() => setCopied(null), 2000);
            })
            .catch(err => {
                console.error('Failed to copy: ', err);
                showErrorToast('Failed to copy to clipboard');
            });
    };

    return (
        <div className='flex flex-col h-full w-full bg-gray-800'>
            {/* Header */}
            <div className="text-center py-6 border-b border-gray-800">
                <h1 className="text-3xl font-bold text-white mb-1">Code Assistant</h1>
                <p className="text-gray-400">Generate, debug, and optimize code with AI</p>
            </div>

            {/* Main Content */}
            <div className="flex flex-col lg:flex-row flex-1 overflow-hidden p-6 gap-6">
                {/* Left Column - Input */}
                <div className="w-full lg:w-1/2 flex flex-col">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 h-full flex flex-col">
                            {/* Prompt Input */}
                            <div className="flex-1">
                                <FormField
                                    control={form.control}
                                    name="prompt"
                                    render={({ field }) => (
                                        <FormItem className="h-full">
                                            <FormLabel className="text-gray-300">What would you like to code?</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Create a function that calculates Fibonacci sequence..."
                                                    className="resize-none h-[calc(100%-30px)] min-h-[300px] bg-gray-800 border-gray-700 focus:border-gray-600 text-white placeholder:text-gray-500"
                                                    {...field}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                            </div>

                            {/* Language & Model Selection */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="language"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-gray-300">Language</FormLabel>
                                            <Select
                                                disabled={isLoading}
                                                onValueChange={field.onChange}
                                                value={field.value}
                                                defaultValue={field.value}
                                            >
                                                <FormControl>
                                                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                                                        <SelectValue placeholder="Select language" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="bg-gray-800 border-gray-700 text-white">
                                                    {languageOptions.map((option) => (
                                                        <SelectItem
                                                            key={option.value}
                                                            value={option.value}
                                                            className="hover:bg-gray-700"
                                                        >
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="model"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-gray-300">Model</FormLabel>
                                            <Select
                                                disabled={isLoading}
                                                onValueChange={field.onChange}
                                                value={field.value}
                                                defaultValue={field.value}
                                            >
                                                <FormControl>
                                                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                                                        <SelectValue placeholder="Select model" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="bg-gray-800 border-gray-700 text-white">
                                                    {codeModels.map((option) => (
                                                        <SelectItem
                                                            key={option.value}
                                                            value={option.value}
                                                            className="hover:bg-gray-700"
                                                        >
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormItem>
                                    )}
                                />
                            </div>

                            {/* Generate Button */}
                            <Button
                                type="submit"
                                className="w-full bg-violet-600 hover:bg-violet-700 text-white"
                                disabled={isLoading || !form.watch("prompt")}
                            >
                                Generate Code
                            </Button>

                            {/* Credits info */}
                            <p className="text-xs text-center text-gray-400">
                                This will use approximately 15 credits
                            </p>
                        </form>
                    </Form>
                </div>

                {/* Right Column - Generated Code */}
                <div className="w-full lg:w-1/2">
                    <Card className="bg-gray-800 border-gray-700 overflow-hidden h-full">
                        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                            <h2 className="text-white font-medium">Generated Code</h2>
                            {output && (
                                <div className="flex space-x-2">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-gray-400 hover:text-white"
                                        onClick={() => handleCopy(output)}
                                    >
                                        {copied === output ? <Check size={16} /> : <Copy size={16} />}
                                        <span className="ml-1">{copied === output ? 'Copied' : 'Copy'}</span>
                                    </Button>
                                </div>
                            )}
                        </div>

                        <div className="p-0 h-[calc(100%-52px)] overflow-auto">
                            {isLoading && (
                                <div className="flex items-center justify-center h-full">
                                    <LogoSpinner />
                                </div>
                            )}

                            {!isLoading && !output && (
                                <CodePlaceholder />
                            )}

                            {output && !isLoading && (
                                <div className="p-4">
                                    <ReactMarkdown
                                        components={{
                                            // @ts-ignore
                                            code({ node, inline, className, children, ...props }) {
                                                const match = /language-(\w+)/.exec(className || '');
                                                const codeContent = String(children).replace(/\n$/, '');

                                                return !inline && match ? (
                                                    <div className="relative bg-[#2d2d2d] rounded-md overflow-hidden my-4">
                                                        <div className="bg-gray-900 px-4 py-2 text-xs text-gray-400 flex justify-between">
                                                            <span>{match[1].toUpperCase()}</span>
                                                            <button
                                                                className="hover:text-white"
                                                                aria-label="Copy code to clipboard"
                                                                onClick={() => handleCopy(codeContent)}
                                                            >
                                                                {copied === codeContent ? <Check size={14} /> : <Copy size={14} />}
                                                            </button>
                                                        </div>
                                                        <SyntaxHighlighter
                                                            // @ts-ignore
                                                            style={atomDark}
                                                            language={match[1]}
                                                            PreTag="div"
                                                            {...props}
                                                        >
                                                            {codeContent}
                                                        </SyntaxHighlighter>
                                                    </div>
                                                ) : (
                                                    <code {...props} className={cn("bg-gray-900 text-violet-200 px-1 py-0.5 rounded", className)}>
                                                        {children}
                                                    </code>
                                                )
                                            }
                                        }}
                                        className="text-gray-300 text-sm leading-7"
                                    >
                                        {output}
                                    </ReactMarkdown>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}

export default CodeGenerationPage;