"use client"

import React, { useState } from 'react'
import * as z from "zod"
import { Video } from 'lucide-react'
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { useRouter } from "next/navigation"

import { usePremiumModal } from '@/hooks/use-premium-modal'
import { formSchema, aspectRatioOptions, durationOptions, videoModels } from "./constants"

import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from '@/components/ui/card'

import Empty from "@/components/Empty"
import { LogoSpinner } from '@/components/Loader'
import { useToast } from '@/components/Toast';

// Feature tabs definition
const videoFeatures = [
    { id: 'generation', label: 'Video Creation' },
    { id: 'processing', label: 'Video Processing' },
    { id: 'ads', label: 'Ad Videos' },
    { id: 'upscaling', label: 'Video Upscaling' }
];

// Video creation tips
const videoCreationTips = [
    "Be descriptive about scenes, camera movements, and transitions",
    "Specify style: realistic, animated, cinematic, etc.",
    "Mention subjects, actions, and environments clearly",
    "For best results, keep prompts concise but detailed"
];

// Enhanced video placeholder component
const VideoPlaceholder = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center h-full min-h-[350px] bg-gray-900 rounded-lg border border-gray-700">
        <div className="p-8">
            <Video className="h-16 w-16 text-gray-600 mb-4 mx-auto" />
            <p className="text-center text-gray-400">{message}</p>
        </div>
    </div>
);

const VideoGenerationPage = () => {
    const router = useRouter();
    const [video, setVideo] = useState<string>()
    const [activeTab, setActiveTab] = useState('generation');
    const premiumModal = usePremiumModal()
    const { showErrorToast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            prompt: "",
            model: videoModels[0].value,
            loop: false,
            duration: "5", // Default value in seconds as string
            aspect_ratio: aspectRatioOptions[0].value
        }
    })

    const isLoading = form.formState.isSubmitting;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setVideo(undefined)
            const response = await axios.post("/api/video", values);
            setVideo(response.data)
        } catch (error: any) {
            if (error?.response?.status === 403) {
                premiumModal.onOpen();
            } else {
                console.error("Video generation error:", error);
                showErrorToast(error.response?.data || 'An error occurred during video generation.');
            }
        } finally {
            router.refresh();
        }
    }

    // Get numeric duration for display
    const numericDuration = parseInt(form.watch('duration') || '5');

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
                        {videoFeatures.map(feature => (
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

                {/* Video Generation Content */}
                <TabsContent value="generation" className="mt-0 p-0">
                    <div className="p-6">
                        <div className="flex flex-col justify-between mb-6">
                            <h1 className="text-2xl font-bold text-white">Video Creator</h1>
                            <p className="text-gray-400">Transform your ideas into engaging video content</p>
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
                                                            placeholder="A cinematic scene of mountains at sunset"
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
                                                            {videoModels.map((option) => (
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

                                        {/* Resolution/Aspect Ratio */}
                                        <FormField
                                            control={form.control}
                                            name="aspect_ratio"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-gray-300">Resolution</FormLabel>
                                                    <Select
                                                        disabled={isLoading}
                                                        onValueChange={field.onChange}
                                                        value={field.value}
                                                        defaultValue={field.value}
                                                    >
                                                        <FormControl>
                                                            <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                                                                <SelectValue placeholder="Select resolution" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="bg-gray-800 border-gray-700 text-white">
                                                            {aspectRatioOptions.map((option) => (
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

                                        {/* Duration Slider */}
                                        <FormField
                                            control={form.control}
                                            name="duration"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex items-center justify-between">
                                                        <FormLabel className="text-gray-300">Duration (seconds)</FormLabel>
                                                        <span className="text-sm text-gray-400">{field.value}s</span>
                                                    </div>
                                                    <FormControl>
                                                        <div className="py-4">
                                                            <Slider
                                                                min={2}
                                                                max={15}
                                                                step={1}
                                                                value={[parseInt(field.value)]}
                                                                onValueChange={(vals) => field.onChange(vals[0].toString())}
                                                                disabled={isLoading}
                                                                className="w-full"
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <div className="flex justify-between text-xs text-gray-400">
                                                        <span>Short</span>
                                                        <span>Long</span>
                                                    </div>
                                                </FormItem>
                                            )}
                                        />

                                        {/* Loop Checkbox */}
                                        <FormField
                                            control={form.control}
                                            name="loop"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 py-1">
                                                    <FormControl>
                                                        <Checkbox
                                                            checked={field.value}
                                                            onCheckedChange={field.onChange}
                                                            disabled={isLoading}
                                                            className="data-[state=checked]:bg-violet-600 data-[state=checked]:border-violet-600"
                                                        />
                                                    </FormControl>
                                                    <FormLabel className="font-normal text-gray-300">
                                                        Loop video playback
                                                    </FormLabel>
                                                </FormItem>
                                            )}
                                        />

                                        {/* Generate Button */}
                                        <Button
                                            type="submit"
                                            className="w-full bg-violet-600 hover:bg-violet-700 text-white"
                                            disabled={isLoading || !form.watch("prompt")}
                                        >
                                            Generate Video
                                        </Button>

                                        {/* Credits usage information */}
                                        <p className="text-xs text-center text-gray-400">
                                            This will use approximately {100 + (numericDuration * 10)}-{200 + (numericDuration * 15)} credits
                                            depending on length
                                        </p>

                                        {/* Tips Section */}
                                        <div className="mt-6">
                                            <h3 className="text-sm font-medium text-gray-300 mb-2">Video Creation Tips</h3>
                                            <ul className="space-y-1">
                                                {videoCreationTips.map((tip, index) => (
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
                                        <div className="flex items-center justify-center h-[350px]">
                                            <LogoSpinner />
                                        </div>
                                    )}

                                    {!isLoading && !video && (
                                        <VideoPlaceholder message="No videos created yet. Enter a prompt and click Generate Video to get started." />
                                    )}

                                    {video && !isLoading && (
                                        <div className="relative">
                                            <video
                                                controls
                                                autoPlay={false}
                                                loop={form.watch('loop')}
                                                className="w-full aspect-video bg-black"
                                            >
                                                <source src={video} type="video/mp4" />
                                                Your browser does not support the video tag.
                                            </video>
                                        </div>
                                    )}
                                </Card>
                            </div>
                        </div>
                    </div>
                </TabsContent>

                {/* Placeholder content for other tabs */}
                {videoFeatures.filter(f => f.id !== 'generation').map(feature => (
                    <TabsContent key={feature.id} value={feature.id} className="mt-0 p-6">
                        <div className="flex flex-col justify-between mb-6">
                            <h1 className="text-2xl font-bold text-white">{feature.label}</h1>
                            <p className="text-gray-400">This feature is coming soon!</p>
                        </div>

                        <div className="flex items-center justify-center p-12 bg-gray-800 border border-gray-700 rounded-lg">
                            <div className="text-center">
                                <Video className="h-16 w-16 text-gray-600 mb-4 mx-auto" />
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

export default VideoGenerationPage;