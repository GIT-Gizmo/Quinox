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
import { formSchema, imageModels } from "./constants"

import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import Empty from "@/components/Empty"
import { LogoSpinner } from '@/components/Loader'
import { useToast } from '@/components/Toast';

// Feature tabs definition
const imageFeatures = [
    { id: 'generation', label: 'Image Generation' },
    { id: 'faceswap', label: 'Face Swapping' },
    { id: 'beauty', label: 'Makeup & Beauty' },
    { id: 'removal', label: 'Object Removal' },
    { id: 'upscaling', label: 'Image Upscaling' }
];

// Image generation tips
const generationTips = [
    "Be specific with details like style, colors, and mood",
    "Use descriptive adjectives for better results",
    "Specify image type: painting, photo, 3D, etc.",
    "Try different models for unique artistic styles"
];

// Enhanced placeholder component
const ImagePlaceholder = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] bg-gray-900 rounded-lg border border-gray-700">
        <div className="p-8">
            <ImageIcon className="h-16 w-16 text-gray-600 mb-4 mx-auto" />
            <p className="text-center text-gray-400">{message}</p>
        </div>
    </div>
);

const ImageGenerationPage = () => {
    const router = useRouter();
    const [image, setImage] = useState<string | undefined>(undefined);
    const [activeTab, setActiveTab] = useState('generation');
    const premiumModal = usePremiumModal();
    const { showErrorToast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            prompt: "",
            model: imageModels[0].value,
            amount: "1",
            resolution: "1024x1024",
            steps: 30, // Default steps value for slider
        }
    });

    const isLoading = form.formState.isSubmitting;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setImage(undefined);

            // Create a copy of the values to send to the API
            const apiValues = {
                prompt: values.prompt,
                model: values.model,
                amount: values.amount,
                resolution: values.resolution,
                // Only include steps if your API supports it
                // If not, you can omit it from the API call
                // steps: values.steps
            };

            const response = await axios.post("/api/image", apiValues);
            const imageUrl = Array.isArray(response.data) ? response.data[0] : response.data;

            if (typeof imageUrl === 'string' && imageUrl) {
                setImage(imageUrl);
            } else {
                showErrorToast('Failed to get image data from response.');
            }
        } catch (error: any) {
            if (error?.response?.status === 403) {
                premiumModal.onOpen();
            } else {
                showErrorToast(error.response?.data || 'An error occurred during image generation.');
            }
        } finally {
            router.refresh();
        }
    };

    const handleDownload = async (imageUrl: string | undefined) => {
        if (!imageUrl) return;
        try {
            const link = document.createElement('a');
            link.href = imageUrl;
            link.target = '_blank';
            link.download = 'generated-image.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            showErrorToast('Failed to download image.');
        }
    };

    return (
        <div className='flex flex-col h-full w-full bg-gray-800'>
            {/* Tabs Navigation */}
            <Tabs
                defaultValue="generation"
                value={activeTab}
                onValueChange={setActiveTab}
                className="w-full"
            >
                <div className="border-b border-gray-700 px-6 py-2">
                    <TabsList className="bg-gray-800">
                        {imageFeatures.map(feature => (
                            <TabsTrigger
                                key={feature.id}
                                value={feature.id}
                                className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
                            >
                                {feature.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </div>

                {/* Image Generation Content */}
                <TabsContent value="generation" className="mt-0 p-0">
                    <div className="p-6">
                        <div className="flex flex-col justify-between mb-6">
                            <h1 className="text-2xl font-bold text-white">Image Generator</h1>
                            <p className="text-gray-400">Create stunning visuals from text descriptions</p>
                        </div>

                        <div className="flex flex-col md:flex-row gap-6">
                            {/* Left Column - Controls */}
                            <div className="w-full md:w-[320px] flex-shrink-0 space-y-4">
                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                        {/* Prompt Input */}
                                        <FormField
                                            control={form.control}
                                            name="prompt"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-gray-300">Prompt</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="A stunning landscape with mountains..."
                                                            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                                                            {...field}
                                                            disabled={isLoading}
                                                        />
                                                    </FormControl>
                                                </FormItem>
                                            )}
                                        />

                                        {/* Model Selection */}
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
                                                            {imageModels.map((option) => (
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

                                        {/* Size/Resolution */}
                                        <FormField
                                            control={form.control}
                                            name="resolution"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-gray-300">Size</FormLabel>
                                                    <Select
                                                        disabled={isLoading}
                                                        onValueChange={field.onChange}
                                                        value={field.value}
                                                        defaultValue={field.value}
                                                    >
                                                        <FormControl>
                                                            <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                                                                <SelectValue placeholder="Select size" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="bg-gray-800 border-gray-700 text-white">
                                                            <SelectItem value="512x512" className="hover:bg-gray-700">512x512</SelectItem>
                                                            <SelectItem value="768x768" className="hover:bg-gray-700">768x768</SelectItem>
                                                            <SelectItem value="1024x1024" className="hover:bg-gray-700">1024x1024</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}
                                        />

                                        {/* Steps Slider */}
                                        <FormField
                                            control={form.control}
                                            name="steps"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex items-center justify-between">
                                                        <FormLabel className="text-gray-300">Steps</FormLabel>
                                                        <span className="text-sm text-gray-400">{field.value}</span>
                                                    </div>
                                                    <FormControl>
                                                        <div className="flex items-center">
                                                            <span className="text-xs mr-2 text-gray-400">Fast</span>
                                                            <Slider
                                                                min={10}
                                                                max={50}
                                                                step={1}
                                                                value={[field.value]}
                                                                onValueChange={(vals) => field.onChange(vals[0])}
                                                                disabled={isLoading}
                                                                className="flex-1"
                                                            />
                                                            <span className="text-xs ml-2 text-gray-400">Quality</span>
                                                        </div>
                                                    </FormControl>
                                                </FormItem>
                                            )}
                                        />

                                        {/* Generate Button */}
                                        <Button
                                            type="submit"
                                            className="w-full bg-violet-600 hover:bg-violet-700 text-white"
                                            disabled={isLoading || !form.watch("prompt")}
                                        >
                                            Generate Image
                                        </Button>

                                        {/* Credits usage information */}
                                        <p className="text-xs text-center text-gray-400">
                                            This will use approximately 30 credits
                                        </p>

                                        {/* Tips Section */}
                                        <div className="mt-6">
                                            <h3 className="text-sm font-medium text-gray-300 mb-2">Image Generation Tips</h3>
                                            <ul className="space-y-1">
                                                {generationTips.map((tip, index) => (
                                                    <li key={index} className="text-xs text-gray-400">• {tip}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </form>
                                </Form>
                            </div>

                            {/* Right Column - Preview */}
                            <div className="flex-1">
                                <Card className="bg-gray-800 border-gray-700 overflow-hidden h-full">
                                    {isLoading && (
                                        <div className="flex items-center justify-center h-[500px]">
                                            <LogoSpinner />
                                        </div>
                                    )}

                                    {!isLoading && !image && (
                                        <ImagePlaceholder message="No images generated yet. Enter a prompt and click Generate Image to get started." />
                                    )}

                                    {image && !isLoading && (
                                        <div className="relative">
                                            <div className="relative aspect-square w-full">
                                                <Image
                                                    src={image}
                                                    fill
                                                    alt="Generated image"
                                                    className="object-contain"
                                                />
                                            </div>
                                            <div className="absolute bottom-4 right-4">
                                                <Button
                                                    onClick={() => handleDownload(image)}
                                                    variant="secondary"
                                                    size="sm"
                                                    className="bg-black/60 hover:bg-black/80 text-white"
                                                >
                                                    <Download className="h-4 w-4 mr-2" />
                                                    Download
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </Card>
                            </div>
                        </div>
                    </div>
                </TabsContent>

                {/* Placeholder content for other tabs */}
                {imageFeatures.filter(f => f.id !== 'generation').map(feature => (
                    <TabsContent key={feature.id} value={feature.id} className="mt-0 p-6">
                        <div className="flex flex-col justify-between mb-6">
                            <h1 className="text-2xl font-bold text-white">{feature.label}</h1>
                            <p className="text-gray-400">This feature is coming soon!</p>
                        </div>

                        <div className="flex items-center justify-center p-12 bg-gray-800 border border-gray-700 rounded-lg">
                            <div className="text-center">
                                <ImageIcon className="h-16 w-16 text-gray-600 mb-4 mx-auto" />
                                <h3 className="text-lg font-medium text-white mb-2">Feature under development</h3>
                                <p className="text-gray-400 max-w-md">
                                    We&apos;re working hard to bring you {feature.label.toLowerCase()} capabilities.
                                    Check back soon for updates!
                                </p>
                            </div>
                        </div>
                    </TabsContent>
                ))}
            </Tabs>
        </div>
    );
};

export default ImageGenerationPage;