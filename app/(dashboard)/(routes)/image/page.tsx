"use client"

import React, { useState } from 'react'
import Image from 'next/image'
import axios from "axios"
import * as z from "zod"
import { Download, ImageIcon } from 'lucide-react'
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"

import { usePremiumModal } from '@/hooks/use-premium-modal'
// Import updated schema and models
import { formSchema, imageModels } from "./constants"

import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form" // Added FormLabel
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardFooter } from '@/components/ui/card'
// Import Select components
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import Heading from '@/components/Heading'
import Empty from "@/components/Empty"
import { LogoSpinner } from '@/components/Loader'
import { useToast } from '@/components/Toast';

const ImageGenerationPage = () => {
    // ... existing state ...
    const router = useRouter();
    const [image, setImage] = useState<string | undefined>(undefined)
    const premiumModal = usePremiumModal()
    const { showErrorToast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>(
        {
            resolver: zodResolver(formSchema),
            defaultValues: {
                prompt: "",
                model: imageModels[0].value, // Default model
                // Keep existing defaults if they are still relevant
                amount: "1",
                resolution: "512x512",
            }
        }
    )

    const isLoading = form.formState.isSubmitting;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setImage(undefined); // Clear previous image
            // Send all form values (including model) to the API
            const response = await axios.post("/api/image", values);

            console.log("API response:", response.data);

            // Backend now returns the image URL directly (or an array if multiple)
            // Adjust based on backend implementation (assuming single URL for now)
            const imageUrl = Array.isArray(response.data) ? response.data[0] : response.data;

            if (typeof imageUrl === 'string' && imageUrl) {
                setImage(imageUrl); // Set the image URL state
            } else {
                console.error("Unexpected API response format or empty image data:", response.data);
                showErrorToast('Failed to get image data from response.');
            }

            // Keep form values, reset only prompt if needed
            form.reset({ ...values, prompt: "" });
        } catch (error: any) {
            // ... existing error handling ...
            if (error?.response?.status === 403) {
                premiumModal.onOpen();
            } else {
                const errorMessage = error.response?.data || 'An error occurred. Check your internet connection.';
                console.error("Image generation error:", error.response?.data || error.message);
                showErrorToast(typeof errorMessage === 'string' ? errorMessage : 'An unknown error occurred.');
            }
        } finally {
            router.refresh();
        }
    };

    // ... existing handleDownload ...
    const handleDownload = async (imageUrl: string | undefined) => { // Added undefined check
        if (!imageUrl) return; // Prevent download if URL is not set
        try {
            // Fetching the image directly via its URL might be blocked by CORS.
            // A server-side proxy might be needed for reliable downloads.
            // For now, attempt direct fetch or open in new tab.
            const link = document.createElement('a');
            link.href = imageUrl;
            link.target = '_blank'; // Open in new tab as fallback
            link.download = 'generated-image.png'; // Suggest filename
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Error downloading image:', error);
            showErrorToast('Failed to download image.');
        }
    };

    return (
        <div className='bg-gray-800 w-full mx-auto md:my-10 px-4 md:px-32 lg:px-64'>
            {/* ... existing Heading ... */}
            <Heading
                title='Image Generation'
                description='Think it, type it, boom—AI art magic!'
                icon={ImageIcon}
                iconColor='text-pink-600'
                bgColor='bg-pink-600/10'
            />
            <div className="px-4 gap-4 lg:px-8">
                <div className='mb-2'>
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
                                                {imageModels.map((option) => (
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
                            {/* ... existing prompt input ... */}
                            <FormField
                                name="prompt"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Prompt</FormLabel>
                                        <FormControl>
                                            <Input
                                                className="border outline-none focus-visible:ring-1 focus-visible:ring-ring bg-transparent text-zinc-200 placeholder:text-zinc-500"
                                                disabled={isLoading}
                                                placeholder="An image of my dog winning an Oscar"
                                                {...field}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />

                            {/* Consider if amount/resolution should be here or handled by API based on model */}
                            {/* Example: Conditionally show based on selected model if needed */}

                            {/* Submit Button */}
                            {/* ... existing submit button ... */}
                            <Button className="bg-pink-600 hover:bg-pink-600/80 w-full" disabled={isLoading}>
                                Summon the pixels
                            </Button>
                        </form>
                    </Form>
                </div>
                {/* ... existing loading state, empty state, and image display ... */}
                <div className="space-y-4 mt-4">
                    {isLoading && (
                        <div className="p-20">
                            <LogoSpinner />
                        </div>
                    )}
                    {image === undefined && !isLoading && ( // Check for undefined instead of empty string
                        <Empty
                            label="No images generated yet. Quinox is relaxing."
                        />
                    )}
                    {image && ( // Check if image URL exists
                        <div className="p-10">
                            <Card
                                key={image} // Add key for potential re-renders if needed
                                className="rounded-lg overflow-hidden"
                            >
                                <div className="relative aspect-square">
                                    <Image
                                        src={image} // Use the image URL directly
                                        fill
                                        alt="Generated Image" // Updated alt text
                                    />
                                </div>
                                <CardFooter className="p-2 bg-gray-700">
                                    <Button
                                        onClick={() => handleDownload(image)}
                                        variant="secondary"
                                        className="w-full bg-gray-800 text-white"
                                    >
                                        <Download className='h-4 w-4 mr-2' />
                                        Download
                                    </Button>
                                </CardFooter>
                            </Card>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ImageGenerationPage;