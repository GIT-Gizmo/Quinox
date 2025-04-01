"use client"

import { Montserrat } from "next/font/google"
import Image from "next/image";
import Link from "next/link";
import { Button } from "../ui/button";
import { useAuth } from "@/app/supabase/provider";

const font = Montserrat({
    weight: "600",
    subsets: ["latin"],
});

const Navbar = () => {
    const { user } = useAuth();

    return (
        <header className="py-4 px-6 border-b-[0.5px] border-slate-800">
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

                <nav className="hidden md:flex gap-6 items-center text-neutral-200">
                    <a href="#features" className="text-sm hover:text-primary transition-colors">Features</a>
                    <a href="#pricing" className="text-sm hover:text-primary transition-colors">Pricing</a>
                    <a href="#faq" className="text-sm hover:text-primary transition-colors">FAQ</a>
                </nav>

                <div className="flex items-center gap-4">
                    <Link href={user ? "/dashboard" : "/sign-in"}>
                        <Button className="bg-purple-500">
                            {user ? 'Dashboard' : 'Get Started'}
                        </Button>
                    </Link>
                </div>
            </nav>
        </header>
    )
}

export default Navbar