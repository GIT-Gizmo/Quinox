"use client";

import Link from 'next/link';
import { Button } from "@/components/ui/button";
import {
    MessageSquare,
    Image,
    Video,
    Headphones,
    Code,
    ArrowRight,
    Sparkles
} from "lucide-react";
import { useAuth } from '@/app/supabase/provider';

const LandingSections = () => {
    const { user } = useAuth();

    return (
        <div className="min-h-screen flex flex-col">
            {/* Pricing Section */}
            <section id="pricing" className="py-20 px-6">
                <div className="container mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-secondary text-3xl md:text-4xl font-bold mb-4">
                            Simple, Transparent <span className="text-primary">Pricing</span>
                        </h2>
                        <p className="text-lg text-neutral-400 max-w-2xl mx-auto">
                            Choose the plan that works best for you. No hidden fees or complicated tiers.
                        </p>
                    </div>

                    <div className="text-neutral-300 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {/* Free Tier */}
                        <div className="glass-card border border-slate-800 rounded-lg overflow-hidden">
                            <div className="p-6">
                                <h3 className="text-lg font-medium mb-2">Free Tier</h3>
                                <div className="mb-4">
                                    <span className="text-4xl font-bold">$0</span>
                                    <span className="text-foreground/70">/month</span>
                                </div>
                                <p className="text-sm text-foreground/70 mb-6">
                                    Get started with basic AI features and limited monthly usage.
                                </p>

                                <ul className="space-y-3 mb-6">
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">50 Chat messages</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">5 Image generations</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">Basic models only</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">Standard response speed</span>
                                    </li>
                                </ul>

                                <Link href="/dashboard">
                                    <Button variant="outline" className="text-slate-800 w-full">
                                        Get Started
                                    </Button>
                                </Link>
                            </div>
                        </div>

                        {/* Pro Tier */}
                        <div className="glass-card rounded-lg overflow-hidden relative border border-primary">
                            <div className="absolute top-0 left-0 right-0 px-3 py-1 bg-primary text-primary-foreground text-center text-sm font-medium">
                                Most Popular
                            </div>
                            <div className="p-6 pt-10">
                                <h3 className="text-lg font-medium mb-2">Pro</h3>
                                <div className="mb-4">
                                    <span className="text-4xl font-bold">$10</span>
                                    <span className="text-foreground/70">/month</span>
                                </div>
                                <p className="text-sm text-foreground/70 mb-6">
                                    Perfect for regular users who need reliable AI assistance.
                                </p>

                                <ul className="space-y-3 mb-6">
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">Unlimited chat messages</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">100 Image generations</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">30 Video generations</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">Advanced models</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">Priority processing</span>
                                    </li>
                                </ul>

                                <Link href="/dashboard">
                                    <Button className="w-full">
                                        Subscribe Now
                                    </Button>
                                </Link>
                            </div>
                        </div>

                        {/* Pay As You Go */}
                        <div className="glass-card border border-slate-800 rounded-lg overflow-hidden">
                            <div className="p-6">
                                <h3 className="text-lg font-medium mb-2">Pay As You Go</h3>
                                <div className="mb-4">
                                    <span className="text-4xl font-bold">$0</span>
                                    <span className="text-foreground/70">+ credits</span>
                                </div>
                                <p className="text-sm text-foreground/70 mb-6">
                                    Only pay for what you use. Perfect for occasional users.
                                </p>

                                <ul className="space-y-3 mb-6">
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">Buy credits as needed</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">Access to all models</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">Credits never expire</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="ml-2 text-sm">Bulk discounts available</span>
                                    </li>
                                </ul>

                                <Link href="/dashboard">
                                    <Button variant="outline" className="text-slate-800 w-full">
                                        Buy Credits
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-6 bg-primary/10">
                <div className="container mx-auto text-center">
                    <h2 className="text-secondary text-3xl md:text-4xl font-bold mb-6">
                        Start Creating with AI Today
                    </h2>
                    <p className="text-lg text-neutral-400 max-w-2xl mx-auto mb-10">
                        Join thousands of creators, developers, and businesses using our AI platform to bring their ideas to life.
                    </p>

                    <Link href="/dashboard">
                        <Button size="lg">
                            Get Started Free
                            <ArrowRight size={16} className="ml-2" />
                        </Button>
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default LandingSections;