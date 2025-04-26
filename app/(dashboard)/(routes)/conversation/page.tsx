"use client"

import React, { useState, useRef, useEffect } from 'react' // Added useRef, useEffect
import * as z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { useRouter } from "next/navigation"
// Removed MessageSquare, Added Send
import { Send } from 'lucide-react'

import { usePremiumModal } from '@/hooks/use-premium-modal'
import { cn } from "@/lib/utils"
import { formSchema, conversationModels } from "./constants"

import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AIAvatar, UserAvatar } from '@/components/Avatar'

// Removed Heading component import
import Empty from "@/components/Empty"
import { LogoSpinner } from '@/components/Loader'
import { useToast } from '@/components/Toast';

type Message = {
    role: "user" | "assistant";
    content: string;
}

// Updated Empty component props to accept description
const UpdatedEmpty = ({ label, description }: { label: string, description?: string }) => (
    <div className="h-full p-20 flex flex-col items-center justify-center">
        <div className="relative h-72 w-72">
            {/* You can add an icon here if desired, like the purple bot icon */}
            {/* <Image alt="Empty" fill src="/empty.png" /> */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16 text-violet-500 mx-auto mb-4">
                <path d="M11.984 1.5c1.85 0 3.58.59 5.015 1.778A10.45 10.45 0 0 1 21.222 8.3a10.45 10.45 0 0 1 .278 5.198 10.45 10.45 0 0 1-1.778 5.015 10.45 10.45 0 0 1-5.015 4.222 10.45 10.45 0 0 1-5.198.278A10.45 10.45 0 0 1 4.5 18.997a10.45 10.45 0 0 1-2.722-5.015A10.45 10.45 0 0 1 1.5 8.784a10.45 10.45 0 0 1 1.778-5.015A10.45 10.45 0 0 1 8.3 1.5a10.45 10.45 0 0 1 3.684 0Zm-3.48 6.75h.75v.75h-.75v-.75Zm6.99 0h.75v.75h-.75v-.75Zm-3.75 3.75a.75.75 0 0 0-.75.75v3a.75.75 0 0 0 1.5 0v-3a.75.75 0 0 0-.75-.75Z" />
            </svg>
        </div>
        <p className="text-muted-foreground text-lg text-center font-semibold">
            {label}
        </p>
        {description && (
            <p className="text-muted-foreground text-sm text-center mt-2">
                {description}
            </p>
        )}
    </div>
);


const ConversationPage = () => {
    const router = useRouter();
    const [messages, setMessages] = useState<Message[]>([])
    const premiumModal = usePremiumModal()
    const { showErrorToast } = useToast();
    const messagesEndRef = useRef<null | HTMLDivElement>(null); // Ref for scrolling

    // Scroll to bottom effect
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const form = useForm<z.infer<typeof formSchema>>(
        {
            resolver: zodResolver(formSchema),
            defaultValues: {
                prompt: "",
                model: conversationModels[0].value
            }
        }
    )

    const isLoading = form.formState.isSubmitting;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            const userMessage: Message = {
                role: "user",
                content: values.prompt,
            }

            const newMessages = [...messages, userMessage];
            setMessages(newMessages);

            const response = await axios.post("/api/conversation", {
                prompt: values.prompt,
                model: values.model,
            });

            const responseContent = typeof response.data.content === 'string'
                ? response.data.content
                : 'Sorry, I could not generate a proper response.';

            const aiMessage: Message = {
                role: "assistant",
                content: responseContent
            }

            setMessages(currentMessages => [...currentMessages, aiMessage]);
            form.reset({ ...values, prompt: "" });
        } catch (error: any) {
            setMessages(messages); // Revert optimistic update on error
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

    return (
        // Wrap the entire structure with the Form provider
        <Form {...form}>
            {/* Main container with flex column layout */}
            <div className='flex flex-col h-full w-full bg-gray-900 text-zinc-200'>
                {/* Header Section - Now inside Form context */}
                <div className='flex justify-between items-center p-4 border-b border-gray-700'>
                    <h1 className='text-xl font-semibold'>AI Chat</h1>
                    {/* Model Selector Dropdown */}
                    <div className="flex items-center gap-x-2">
                        {/* Use FormLabel here as it's now within context */}
                        <FormLabel className="text-sm text-zinc-400 whitespace-nowrap">Model:</FormLabel>
                        <FormField
                            control={form.control}
                            name="model"
                            render={({ field }) => (
                                <FormItem className="w-[150px] md:w-[180px]">
                                    <Select
                                        disabled={isLoading}
                                        onValueChange={field.onChange}
                                        value={field.value}
                                        defaultValue={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger className="bg-gray-800 border-gray-600 text-zinc-200 focus:ring-violet-500">
                                                <SelectValue defaultValue={field.value} />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="bg-gray-800 border-gray-600 text-zinc-200">
                                            {conversationModels.map((option) => (
                                                <SelectItem key={option.value} value={option.value} className="hover:bg-gray-700 focus:bg-gray-700 cursor-pointer">
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            )}
                        />
                    </div>
                </div>

                {/* Chat Area - Takes remaining space and scrolls */}
                <div className="flex-grow overflow-y-auto p-4 space-y-4">
                    {isLoading && messages.length === 0 && ( // Show spinner only if loading initial message
                        <div className="p-8 rounded-lg w-full flex items-center justify-center bg-muted">
                            <LogoSpinner />
                        </div>
                    )}
                    {messages.length === 0 && !isLoading && (
                        // Use UpdatedEmpty with new props
                        <UpdatedEmpty
                            label="How can I help you today?"
                            description="Ask me anything from casual questions to complex tasks. I'm here to assist with information, creative content, and more."
                        />
                    )}
                    {/* Messages */}
                    {messages.map((message, index) => (
                        <div
                            key={index}
                            className={cn(
                                "p-4 md:p-6 w-full flex items-start gap-x-4 rounded-lg", // Adjusted padding
                                message.role === "user" ? "bg-gray-800 border border-gray-700" : "bg-gray-950" // Adjusted colors
                            )}>
                            {message.role === "user" ? <UserAvatar /> : <AIAvatar />}
                            {/* Use pre-wrap for text formatting */}
                            <p className="text-sm text-zinc-300 whitespace-pre-wrap overflow-wrap break-word w-full">
                                {message.content}
                            </p>
                        </div>
                    ))}
                    {isLoading && messages.length > 0 && ( // Show spinner below messages when loading subsequent messages
                        <div className="p-4 flex items-center justify-center">
                            <LogoSpinner />
                        </div>
                    )}
                    {/* Invisible div to scroll to */}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area - Fixed at the bottom */}
                <div className="p-4 border-t border-gray-700">
                    {/* The <form> element handles the actual submission */}
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="flex items-center gap-2"
                    >
                        <FormField
                            name="prompt"
                            render={({ field }) => (
                                <FormItem className="flex-grow">
                                    <FormControl>
                                        <Input
                                            className="border-0 outline-none focus-visible:ring-0 focus-visible:ring-transparent bg-gray-800 text-zinc-200 placeholder:text-zinc-500 p-3 rounded-lg"
                                            disabled={isLoading}
                                            placeholder="Type your message..."
                                            {...field}
                                            autoComplete="off"
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white p-3 rounded-lg" disabled={isLoading || !form.watch("prompt")}>
                            <Send className="h-5 w-5" />
                        </Button>
                    </form>
                </div>
            </div>
        </Form> // Close the Form provider wrapper
    )
}

export default ConversationPage