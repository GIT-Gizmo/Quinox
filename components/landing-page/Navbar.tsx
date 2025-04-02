"use client"

import { Montserrat } from "next/font/google"
import Image from "next/image";
import Link from "next/link";
import { Button } from "../ui/button";
import { useAuth } from "@/app/supabase/provider";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";

const font = Montserrat({
    weight: "600",
    subsets: ["latin"],
});

const Navbar = () => {
    const { user } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    // Handle scroll effect
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 10) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <header className={`py-4 px-6 border-b-[0.5px] border-slate-800 fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-background/90 backdrop-blur-sm' : ''}`}>
            <nav className="container mx-auto flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="relative rounded-full w-8 h-8 bg-primary flex items-center justify-center">
                        <Image
                            src="/assets/logo.png"
                            alt="Logo"
                            fill
                        />
                    </div>
                    <h1 className="text-xl text-white font-bold">Quinox <span className="text-primary">AI</span></h1>
                </div>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex gap-6 items-center text-neutral-200">
                    <a href="#features" className="text-sm hover:text-primary transition-colors">Features</a>
                    <a href="#pricing" className="text-sm hover:text-primary transition-colors">Pricing</a>
                    <a href="#faq" className="text-sm hover:text-primary transition-colors">FAQ</a>
                </nav>

                {/* Mobile menu button */}
                <button
                    className="md:hidden text-white"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

                {/* Desktop CTA */}
                <div className="hidden md:flex items-center gap-4">
                    <Link href={user ? "/dashboard" : "/sign-in"}>
                        <Button className="bg-purple-500">
                            {user ? 'Dashboard' : 'Get Started'}
                        </Button>
                    </Link>
                </div>
            </nav>

            {/* Mobile Navigation */}
            {isMenuOpen && (
                <div className="md:hidden bg-background/95 backdrop-blur-sm py-4 px-6 absolute top-full left-0 w-full border-b border-slate-800">
                    <nav className="flex flex-col gap-4 text-neutral-200">
                        <a href="#features" className="text-sm hover:text-primary transition-colors py-2">Features</a>
                        <a href="#pricing" className="text-sm hover:text-primary transition-colors py-2">Pricing</a>
                        <a href="#faq" className="text-sm hover:text-primary transition-colors py-2">FAQ</a>
                        <Link href={user ? "/dashboard" : "/sign-in"} className="mt-2">
                            <Button className="bg-purple-500 w-full">
                                {user ? 'Dashboard' : 'Get Started'}
                            </Button>
                        </Link>
                    </nav>
                </div>
            )}
        </header>
    )
}

export default Navbar