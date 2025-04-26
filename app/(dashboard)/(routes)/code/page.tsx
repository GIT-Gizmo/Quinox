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
import { Code, Copy, Check } from 'lucide-react'

import { usePremiumModal } from '@/hooks/use-premium-modal'
// Import updated schema and models
import { formSchema, codeModels } from "./constants"
import { cn } from "@/lib/utils"

import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form" // Added FormLabel
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
// Import Select components
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AIAvatar, UserAvatar } from '@/components/Avatar'

import Heading from '@/components/Heading'
import Empty from "@/components/Empty"
import { LogoSpinner } from '@/components/Loader'
import { useToast } from '@/components/Toast';

type Message = {
    content: string;
    role: "user" | "assistant"
}

const CodeGenerationPage = () => {
    const router = useRouter();
    const [messages, setMessages] = useState<Message[]>([])
    const [copied, setCopied] = useState<string | null>(null)
    const premiumModal = usePremiumModal()
    const { showErrorToast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>(
        {
            resolver: zodResolver(formSchema),
            defaultValues: {
                prompt: "",
                model: codeModels[0].value // Default model
            }
        }
    )

    const isLoading = form.formState.isSubmitting;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            const userMessage: Message = {
                content: values.prompt,
                role: "user"
            }

            const newMessages = [...messages, userMessage];
            setMessages(newMessages); // Optimistic update

            // Send all form values (including model) to the API
            const response = await axios.post("/api/code", {
                prompt: values.prompt,
                model: values.model, // Pass selected model
            });

            // API should return a consistent structure with content
            const responseContent = response.data?.content || 'Sorry, I could not generate a proper response.';

            const aiMessage: Message = {
                content: responseContent,
                role: "assistant"
            }

            setMessages(currentMessages => [...currentMessages, aiMessage]); // Update with AI response

            form.reset({ ...values, prompt: "" }); // Reset prompt, keep model
        } catch (error: any) {
            // Revert optimistic update on error
            setMessages(messages);
            if (error?.response?.status === 403) {
                premiumModal.onOpen();
            } else {
                console.log(error);
                showErrorToast(error.response?.data || 'An error occurred. Check your internet connection.');
            }
        } finally {
            router.refresh();
        }
    }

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
        <div className='bg-gray-800 w-full mx-auto md:my-10 px-4 md:px-32 lg:px-64'>
            <Heading
                title='Code Generation'
                description='Got a coding itch? Scratch it with your coding sidekick'
                icon={Code}
                iconColor='text-[#00DDFF]'
                bgColor='bg-[#00DDFF]/10'
            />
            <div className="px-4 lg:px-8">
                {/* Model Selector Dropdown - Placed above the form */}
                <div className="mb-4 flex justify-end items-center gap-x-2">
                    <FormLabel className="text-sm text-zinc-400">Model:</FormLabel>
                    <FormField
                        control={form.control}
                        name="model"
                        render={({ field }) => (
                            <FormItem className="w-[220px]"> {/* Adjusted width */}
                                <Select
                                    disabled={isLoading}
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    defaultValue={field.value}
                                >
                                    <FormControl>
                                        <SelectTrigger className="bg-gray-700 border-gray-600 text-zinc-200">
                                            <SelectValue defaultValue={field.value} />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent className="bg-gray-700 border-gray-600 text-zinc-200">
                                        {codeModels.map((option) => (
                                            <SelectItem key={option.value} value={option.value} className="hover:bg-gray-600 focus:bg-gray-600">
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormItem>
                        )}
                    />
                </div>

                <div>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="rounded-lg border w-full p-4 px-3 md:px-6 focus-within:shadow-sm grid grid-cols-12 gap-2"
                        >
                            <FormField
                                name="prompt"
                                render={({ field }) => (
                                    <FormItem className="col-span-12 lg:col-span-10">
                                        <FormControl className="m-0 p-0">
                                            <Input
                                                className="border-0 outline-none focus-visible:ring-transparent bg-transparent text-zinc-200 placeholder:text-zinc-500"
                                                disabled={isLoading}
                                                placeholder="Code to convince my cat to stop sitting on my keyboard."
                                                {...field}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" className="col-span-12 lg:col-span-2 w-full bg-[#00DDFF]/30 hover:bg-[#00DDFF]/10" disabled={isLoading}>
                                Summon the code
                            </Button>
                        </form>
                    </Form>
                </div>
                <div className="space-y-4 mt-4">
                    {isLoading && (
                        <div className="p-8 rounded-lg w-full flex items-center justify-center bg-muted">
                            <LogoSpinner />
                        </div>
                    )}
                    {messages.length === 0 && !isLoading && (
                        <Empty
                            label="No prompt yet. Quinox is relaxing."
                        />
                    )}
                    <div className="flex flex-col-reverse gap-y-4">
                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={cn(
                                    "w-full flex items-start gap-x-1 rounded-lg", message.role === "user" ? "gap-x-8 py-8 bg-black/10 border-black/10" : ""
                                )}>
                                {message.role === "user" ? <UserAvatar /> : <AIAvatar />}
                                <div className="w-full text-sm flex-1 overflow-hidden">
                                    {message.role === "user" ? (
                                        <p className='text-zinc-300 whitespace-pre-wrap font-sans'>{message.content}</p>
                                    ) : (
                                        <ReactMarkdown
                                            components={{
                                                // @ts-ignore
                                                code({ node, inline, className, children, ...props }) {
                                                    const match = /language-(\w+)/.exec(className || '')
                                                    const codeContent = String(children).replace(/\n$/, '');
                                                    return !inline && match ? (
                                                        <div className="relative bg-[#2d2d2d] rounded-md overflow-hidden">
                                                            <SyntaxHighlighter
                                                                // @ts-ignore
                                                                style={atomDark}
                                                                language={match[1]}
                                                                PreTag="div"
                                                                {...props}
                                                            >
                                                                {codeContent}
                                                            </SyntaxHighlighter>
                                                            <button
                                                                className="absolute top-2 right-2 p-1 text-xs bg-gray-800 text-white rounded hover:bg-gray-700"
                                                                aria-label="Copy code to clipboard"
                                                                onClick={() => handleCopy(codeContent)}
                                                            >
                                                                {copied === codeContent ? <Check size={16} /> : <Copy size={16} />}
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <code {...props} className={cn(className, "bg-black/10 rounded-sm p-1")}>
                                                            {children}
                                                        </code>
                                                    )
                                                }
                                            }}
                                            className="text-sm overflow-hidden leading-7"
                                        >
                                            {message.content}
                                        </ReactMarkdown>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CodeGenerationPage;