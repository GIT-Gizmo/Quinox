"use client"

import { ArrowRight, Sparkles } from "lucide-react"
import { BackgroundLines } from "../ui/background-lines"
import { FlipWords } from "../ui/flip-words"
import Link from "next/link"
import { Button } from "../ui/button"
import { useAuth } from "@/app/supabase/provider"

const Hero = () => {
    const { user } = useAuth();
    const words = ["Chatting", "Coding", "Artistic", "Cinematic", "Musical"]

    return (
        <>
            <BackgroundLines className="flex h-screen items-center justify-center w-full flex-col px-4 text-center pt-16">
                <section className="pt-20 px-6">
                    <div className="container mx-auto text-center">
                        <div className="inline-flex items-center bg-primary/10 rounded-full px-3 py-1 mb-6 text-primary text-sm font-medium">
                            <Sparkles size={16} className="mr-2" />
                            All AI tools in one place
                        </div>

                        <h1 className="text-white text-4xl md:text-6xl font-bold mb-6 leading-tight">
                            Unlock the <FlipWords words={words} />
                            <br className="hidden md:block" />
                            Power of AI
                        </h1>

                        <p className="text-neutral-400 text-lg md:text-xl text-foreground/80 max-w-2xl mx-auto mb-10">
                            Generate chat responses, images, videos, audio, and code with our all-in-one AI platform.
                            Unlimited creativity at your fingertips.
                        </p>

                        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
                            <Link href={user ? "/dashboard" : "/sign-in"}>
                                <Button size="lg" className="w-full sm:w-auto">
                                    Get Started Free
                                    <ArrowRight size={16} className="ml-2" />
                                </Button>
                            </Link>
                            <a href="#pricing">
                                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                                    View Plans
                                </Button>
                            </a>
                        </div>
                    </div>
                </section>
            </BackgroundLines>

            {/* Hero Graphics */}
            <div className="container mb-20 px-6 flex justify-center items-center">
                <div className="mt-16 p-8 bg-neutral-200 rounded-xl border shadow-sm">
                    <div className="flex flex-wrap justify-center gap-8">
                        <div className="flex items-center space-x-2">
                            <div className="h-3 w-3 rounded-full bg-green-500"></div>
                            <span>No credit card required</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                            <span>14-day free trial</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="h-3 w-3 rounded-full bg-purple-500"></div>
                            <span>Cancel anytime</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Hero