"use client"

import React, { useState } from 'react'
import * as z from "zod"
import { Music } from 'lucide-react'
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { useRouter } from "next/navigation"

import { usePremiumModal } from '@/hooks/use-premium-modal'
// Import updated schema and models
import { formSchema, musicModels } from "./constants"

import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form" // Added FormLabel
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
// Import Select components
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import Heading from '@/components/Heading'
import Empty from "@/components/Empty"
import { LogoSpinner } from '@/components/Loader'
import { useToast } from '@/components/Toast';

const MusicGenerationPage = () => {
    const router = useRouter();
    const [music, setMusic] = useState<string>()
    const premiumModal = usePremiumModal()
    const { showErrorToast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>(
        {
            resolver: zodResolver(formSchema),
            defaultValues: {
                prompt: "",
                model: musicModels[0].value // Default model
            }
        }
    )

    const isLoading = form.formState.isSubmitting;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setMusic(undefined)

            // Send all form values (including model) to the API
            const response = await axios.post("/api/music", values);

            // API should return the audio URL string directly
            setMusic(response.data)

            // Keep form values, reset only prompt if needed
            form.reset({ ...values, prompt: "" });
        } catch (error: any) {
            if (error?.response?.status === 403) {
                premiumModal.onOpen();
            } else {
                console.error("Music generation error:", error);
                showErrorToast(error.response?.data || 'An error occurred during music generation.');
            }
        } finally {
            router.refresh();
        }
    }

    return (
        <main className='bg-gray-800 w-full mx-auto md:my-10 px-4 md:px-32 lg:px-64'>
            <Heading
                title='Music Generation'
                description='Hum a tune? Nah, just type it—let our AI drop the beat!'
                icon={Music}
                iconColor='text-pink-500'
                bgColor='bg-pink-500/10'
            />
            <div className="px-4 lg:px-8">
                <div>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="rounded-lg border w-full p-4 px-3 md:px-6 focus-within:shadow-sm space-y-4" // Use space-y
                        >
                            {/* Model Selector Dropdown */}
                            <FormField
                                control={form.control}
                                name="model"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Model</FormLabel>
                                        <Select
                                            disabled={isLoading}
                                            onValueChange={field.onChange}
                                            value={field.value}
                                            defaultValue={field.value}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue defaultValue={field.value} />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {musicModels.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormItem>
                                )}
                            />

                            {/* Prompt Input */}
                            <FormField
                                name="prompt"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Prompt</FormLabel>
                                        <FormControl>
                                            <Input
                                                className="border outline-none focus-visible:ring-1 focus-visible:ring-ring bg-transparent text-zinc-200 placeholder:text-zinc-500"
                                                disabled={isLoading}
                                                placeholder="A soundtrack for a squirrel on a mission"
                                                {...field}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />

                            {/* Submit Button */}
                            <Button className="w-full bg-violet-500 hover:bg-violet-500/90" disabled={isLoading}>
                                Summon the melody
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
                    {!music && !isLoading && (
                        <Empty
                            label="No music generated yet. Quinox is relaxing."
                        />
                    )}
                    {music && (
                        <audio controls src={music} className="w-full mt-8"></audio>
                    )}
                </div>
            </div>
        </main>
    )
}

export default MusicGenerationPage