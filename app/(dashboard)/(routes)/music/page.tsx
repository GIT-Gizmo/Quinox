"use client"

import React, { useState } from 'react'
import * as z from "zod"
import { Music, Mic, Volume2 } from 'lucide-react'
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { useRouter } from "next/navigation"
import { Textarea } from "@/components/ui/textarea"

import { usePremiumModal } from '@/hooks/use-premium-modal'
import { formSchema, musicModels, voiceOptions } from "./constants"

import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from '@/components/ui/card'

import Empty from "@/components/Empty"
import { LogoSpinner } from '@/components/Loader'
import { useToast } from '@/components/Toast';

// Feature tabs definition
const audioFeatures = [
    { id: 'text-to-speech', label: 'Text to Speech' },
    { id: 'music-generation', label: 'Music Generation' },
];

// Audio placeholder component
const AudioPlaceholder = ({ message, icon }: { message: string, icon: React.ReactNode }) => (
    <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-gray-900 rounded-lg border border-gray-700">
        <div className="p-8">
            <div className="mb-4 mx-auto text-center">{icon}</div>
            <p className="text-center text-gray-400">{message}</p>
        </div>
    </div>
);

// Audio player component
const AudioPlayer = ({ audioUrl, isText = false }: { audioUrl: string, isText?: boolean }) => {
    return (
        <div className="flex flex-col h-full">
            <div className="flex-grow flex items-center justify-center">
                <div className="p-8 text-center">
                    <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-violet-900/30 flex items-center justify-center">
                        {isText ? (
                            <Mic className="h-16 w-16 text-violet-500" />
                        ) : (
                            <Music className="h-16 w-16 text-violet-500" />
                        )}
                    </div>
                    <p className="text-lg font-medium text-white">Your audio is ready</p>
                    <p className="text-sm text-gray-400 mt-1">Listen to your generation below</p>
                </div>
            </div>
            <div className="bg-gray-900 p-4 rounded-b-lg">
                <audio
                    controls
                    src={audioUrl}
                    className="w-full"
                ></audio>
            </div>
        </div>
    );
};

const MusicGenerationPage = () => {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('text-to-speech'); // Default to Text to Speech
    const [audioUrl, setAudioUrl] = useState<string>();
    const premiumModal = usePremiumModal();
    const { showErrorToast } = useToast();

    // Form for Text to Speech
    const ttsForm = useForm<z.infer<typeof formSchema.textToSpeech>>({
        resolver: zodResolver(formSchema.textToSpeech),
        defaultValues: {
            text: "",
            voice: voiceOptions[0].value
        }
    });

    // Form for Music Generation
    const musicForm = useForm<z.infer<typeof formSchema.musicGeneration>>({
        resolver: zodResolver(formSchema.musicGeneration),
        defaultValues: {
            prompt: "",
            model: musicModels[0].value
        }
    });

    // Determine which form is active
    const isTextToSpeech = activeTab === 'text-to-speech';
    const currentForm = isTextToSpeech ? ttsForm : musicForm;
    const isLoading = currentForm.formState.isSubmitting;

    // Handle tab change
    const handleTabChange = (value: string) => {
        setActiveTab(value);
        setAudioUrl(undefined); // Clear audio when switching tabs
    };

    // Submit handler for Text to Speech
    const onSubmitTTS = async (values: z.infer<typeof formSchema.textToSpeech>) => {
        try {
            setAudioUrl(undefined);
            // This is a placeholder - you would replace with actual API call
            // For now, we'll simulate an API call to demonstrate UI functionality
            const response = await axios.post("/api/text-to-speech", values);
            setAudioUrl(response.data);
            ttsForm.reset({ ...values, text: "" });
        } catch (error: any) {
            handleError(error);
        } finally {
            router.refresh();
        }
    };

    // Submit handler for Music Generation
    const onSubmitMusic = async (values: z.infer<typeof formSchema.musicGeneration>) => {
        try {
            setAudioUrl(undefined);
            const response = await axios.post("/api/music", values);
            setAudioUrl(response.data);
            musicForm.reset({ ...values, prompt: "" });
        } catch (error: any) {
            handleError(error);
        } finally {
            router.refresh();
        }
    };

    // Common error handler
    const handleError = (error: any) => {
        if (error?.response?.status === 403) {
            premiumModal.onOpen();
        } else {
            console.error("Audio generation error:", error);
            showErrorToast(error.response?.data || 'An error occurred during audio generation.');
        }
    };

    return (
        <div className="flex flex-col h-full w-full bg-gray-800">
            {/* Main Header */}
            <div className="text-center py-6">
                <h1 className="text-3xl font-bold text-white mb-2">Audio Generation</h1>
                <p className="text-gray-400">Create realistic speech and original music using advanced AI models.</p>
            </div>

            {/* Tabs Navigation */}
            <Tabs
                defaultValue="text-to-speech"
                value={activeTab}
                onValueChange={handleTabChange}
                className="w-full"
            >
                <div className="px-6">
                    <TabsList className="grid grid-cols-2 max-w-[400px] mx-auto mb-6">
                        {audioFeatures.map(feature => (
                            <TabsTrigger
                                key={feature.id}
                                value={feature.id}
                                className="data-[state=active]:bg-violet-600 data-[state=active]:text-white"
                            >
                                {feature.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </div>

                {/* Text to Speech Content */}
                <TabsContent value="text-to-speech" className="mt-0 p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Left Column - Controls */}
                        <div className="w-full md:w-[400px] flex-shrink-0 space-y-4">
                            <Card className="bg-gray-800 border-gray-700 p-6">
                                <h2 className="text-xl font-semibold text-white mb-1">Create Speech</h2>
                                <p className="text-sm text-gray-400 mb-4">Convert text to natural-sounding speech</p>

                                <Form {...ttsForm}>
                                    <form onSubmit={ttsForm.handleSubmit(onSubmitTTS)} className="space-y-4">
                                        {/* Text Input */}
                                        <FormField
                                            control={ttsForm.control}
                                            name="text"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-gray-300">Text to convert</FormLabel>
                                                    <FormControl>
                                                        <Textarea
                                                            placeholder="Enter the text you want to convert to speech..."
                                                            className="bg-gray-900 border-gray-700 text-white placeholder:text-gray-500 min-h-[150px]"
                                                            {...field}
                                                            disabled={isLoading}
                                                        />
                                                    </FormControl>
                                                </FormItem>
                                            )}
                                        />

                                        {/* Voice Selection */}
                                        <FormField
                                            control={ttsForm.control}
                                            name="voice"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-gray-300">Voice</FormLabel>
                                                    <Select
                                                        disabled={isLoading}
                                                        onValueChange={field.onChange}
                                                        value={field.value}
                                                        defaultValue={field.value}
                                                    >
                                                        <FormControl>
                                                            <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                                                                <SelectValue placeholder="Select voice" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="bg-gray-900 border-gray-700 text-white">
                                                            {voiceOptions.map((option) => (
                                                                <SelectItem
                                                                    key={option.value}
                                                                    value={option.value}
                                                                    className="hover:bg-gray-800"
                                                                >
                                                                    {option.label}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}
                                        />

                                        {/* Generate Button */}
                                        <Button
                                            type="submit"
                                            className="w-full bg-violet-600 hover:bg-violet-700 text-white"
                                            disabled={isLoading || !ttsForm.watch("text")}
                                        >
                                            Generate Speech
                                        </Button>

                                        {/* Credits info */}
                                        <p className="text-xs text-center text-gray-400">
                                            This will use approximately 5-10 credits
                                        </p>
                                    </form>
                                </Form>
                            </Card>
                        </div>

                        {/* Right Column - Preview */}
                        <div className="flex-1">
                            <Card className="bg-gray-800 border-gray-700 overflow-hidden h-full min-h-[350px]">
                                {isLoading && (
                                    <div className="flex items-center justify-center h-full">
                                        <LogoSpinner />
                                    </div>
                                )}

                                {!isLoading && !audioUrl && (
                                    <AudioPlaceholder
                                        message="No speech generated yet. Enter text and select a voice to get started."
                                        icon={<Mic className="h-16 w-16 text-gray-600" />}
                                    />
                                )}

                                {audioUrl && !isLoading && (
                                    <AudioPlayer audioUrl={audioUrl} isText={true} />
                                )}
                            </Card>
                        </div>
                    </div>
                </TabsContent>

                {/* Music Generation Content */}
                <TabsContent value="music-generation" className="mt-0 p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Left Column - Controls */}
                        <div className="w-full md:w-[400px] flex-shrink-0 space-y-4">
                            <Card className="bg-gray-800 border-gray-700 p-6">
                                <h2 className="text-xl font-semibold text-white mb-1">Music Generator</h2>
                                <p className="text-sm text-gray-400 mb-4">Create original music from text descriptions</p>

                                <Form {...musicForm}>
                                    <form onSubmit={musicForm.handleSubmit(onSubmitMusic)} className="space-y-4">
                                        {/* Prompt Input */}
                                        <FormField
                                            control={musicForm.control}
                                            name="prompt"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-gray-300">Music prompt</FormLabel>
                                                    <FormControl>
                                                        <Textarea
                                                            placeholder="E.g., A relaxing jazz piece with piano and saxophone..."
                                                            className="bg-gray-900 border-gray-700 text-white placeholder:text-gray-500 min-h-[150px]"
                                                            {...field}
                                                            disabled={isLoading}
                                                        />
                                                    </FormControl>
                                                </FormItem>
                                            )}
                                        />

                                        {/* Model Selection */}
                                        <FormField
                                            control={musicForm.control}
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
                                                            <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                                                                <SelectValue placeholder="Select model" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="bg-gray-900 border-gray-700 text-white">
                                                            {musicModels.map((option) => (
                                                                <SelectItem
                                                                    key={option.value}
                                                                    value={option.value}
                                                                    className="hover:bg-gray-800"
                                                                >
                                                                    {option.label}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}
                                        />

                                        {/* Generate Button */}
                                        <Button
                                            type="submit"
                                            className="w-full bg-violet-600 hover:bg-violet-700 text-white"
                                            disabled={isLoading || !musicForm.watch("prompt")}
                                        >
                                            Generate Music
                                        </Button>

                                        {/* Credits info */}
                                        <p className="text-xs text-center text-gray-400">
                                            This will use approximately 30-50 credits
                                        </p>
                                    </form>
                                </Form>
                            </Card>
                        </div>

                        {/* Right Column - Preview */}
                        <div className="flex-1">
                            <Card className="bg-gray-800 border-gray-700 overflow-hidden h-full min-h-[350px]">
                                {isLoading && (
                                    <div className="flex items-center justify-center h-full">
                                        <LogoSpinner />
                                    </div>
                                )}

                                {!isLoading && !audioUrl && (
                                    <AudioPlaceholder
                                        message="No music generated yet. Enter a prompt and select a model to get started."
                                        icon={<Music className="h-16 w-16 text-gray-600" />}
                                    />
                                )}

                                {audioUrl && !isLoading && (
                                    <AudioPlayer audioUrl={audioUrl} />
                                )}
                            </Card>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default MusicGenerationPage;