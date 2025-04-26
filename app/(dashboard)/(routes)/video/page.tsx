"use client"

import React, { useState } from 'react'
import * as z from "zod"
import { Video } from 'lucide-react'
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { useRouter } from "next/navigation"

import { usePremiumModal } from '@/hooks/use-premium-modal'
// Update formSchema import if it's in a separate constants file
import { formSchema, aspectRatioOptions, durationOptions, videoModels } from "./constants" // Import videoModels

import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form" // Added FormLabel
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox" // Added Checkbox
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select" // Added Select components

import Heading from '@/components/Heading'
import Empty from "@/components/Empty"
import { LogoSpinner } from '@/components/Loader'
import { useToast } from '@/components/Toast';

const VideoGenerationPage = () => {
    const router = useRouter();
    const [video, setVideo] = useState<string>()
    const premiumModal = usePremiumModal()
    const { showErrorToast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>(
        {
            resolver: zodResolver(formSchema),
            defaultValues: {
                prompt: "",
                model: videoModels[0].value, // Default model
                loop: false, // Default value for loop
                duration: durationOptions[2].value, // Default value for duration (5s)
                aspect_ratio: aspectRatioOptions[0].value // Default value for aspect ratio (16:9)
            }
        }
    )

    const isLoading = form.formState.isSubmitting;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setVideo(undefined)

            console.log("Submitting values:", values); // Log submitted values
            // Send all form values to the API
            const response = await axios.post("/api/video", values);
            console.log("API response:", response.data); // Log API response

            // API now returns the URL string directly
            setVideo(response.data)

            // Keep form values for potential re-submission or modification
            // form.reset(); // Optional: reset form if desired after successful submission
        } catch (error: any) {
            if (error?.response?.status === 403) {
                premiumModal.onOpen();
            } else {
                console.error("Video generation error:", error); // Log the actual error
                showErrorToast('An error occurred during video generation.'); // Updated message
            }
        } finally {
            router.refresh();
        }
    }

    return (
        <main className='bg-gray-800 w-full mx-auto md:my-10 px-4 md:px-32 lg:px-64'>
            <Heading
                title='Video Generation'
                description='Your director, producer, and special effects wizard all in one.'
                icon={Video}
                iconColor='text-orange-700'
                bgColor='bg-orange-700/10'
            />
            <div className="px-4 lg:px-8">
                <div>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="rounded-lg border w-full p-4 px-3 md:px-6 focus-within:shadow-sm space-y-4" // Use space-y for vertical spacing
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
                                                {videoModels.map((option) => (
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
                                                className="border outline-none focus-visible:ring-1 focus-visible:ring-ring" // Standard input style
                                                disabled={isLoading}
                                                placeholder="Generate a video of a turtle training for a marathon"
                                                {...field}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />

                            {/* Additional Options Row */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* Duration Select */}
                                <FormField
                                    control={form.control}
                                    name="duration"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Duration (seconds)</FormLabel>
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
                                                    {durationOptions.map((option) => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormItem>
                                    )}
                                />
                                {/* Aspect Ratio Select */}
                                <FormField
                                    control={form.control}
                                    name="aspect_ratio"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Aspect Ratio</FormLabel>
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
                                                    {aspectRatioOptions.map((option) => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormItem>
                                    )}
                                />
                                {/* Loop Checkbox */}
                                <FormField
                                    control={form.control}
                                    name="loop"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-end space-x-3 pb-2">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                                Loop Video
                                            </FormLabel>
                                        </FormItem>
                                    )}
                                />
                            </div>

                            {/* Submit Button */}
                            <Button className="w-full bg-orange-600 hover:bg-orange-600/90" disabled={isLoading}>
                                Summon the frames
                            </Button>
                        </form>
                    </Form>
                </div>
                {/* ... existing code for loading state, empty state, and video display ... */}
                <div className="space-y-4 mt-4">
                    {isLoading && (
                        <div className="p-8 rounded-lg w-full flex items-center justify-center bg-muted">
                            <LogoSpinner />
                        </div>
                    )}
                    {!video && !isLoading && (
                        <Empty
                            label="No video generated yet. Quinox is relaxing."
                        />
                    )}
                    {video && (
                        <video controls // Added controls for playback
                            src={video}
                            className="w-full aspect-video mt-8 rounded-lg border bg-black"> {/* Changed bg-video to bg-black */}
                            Your browser does not support the video tag.
                        </video>
                    )}
                </div>
            </div>
        </main>
    )
}

export default VideoGenerationPage