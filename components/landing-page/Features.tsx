import { Check, ImageIcon, Headphones, Code, Film, Zap, Shield, Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const Features = () => {
    const features = [
        {
            icon: <ImageIcon className="h-10 w-10 text-purple-500" />,
            title: "Image Generation",
            description: "Create stunning visuals with our state-of-the-art image generation models."
        },
        {
            icon: <Film className="h-10 w-10 text-indigo-500" />,
            title: "Video Creation",
            description: "Transform ideas into professional videos with AI-powered video generation."
        },
        {
            icon: <Headphones className="h-10 w-10 text-violet-500" />,
            title: "Audio Synthesis",
            description: "Generate realistic voices, music, and sound effects for your projects."
        },
        {
            icon: <Code className="h-10 w-10 text-purple-500" />,
            title: "Code Assistant",
            description: "Get help with coding tasks and generate working code snippets instantly."
        }
    ];

    const benefits = [
        {
            icon: <Zap className="h-6 w-6 text-yellow-500" />,
            title: "Lightning Fast",
            description: "Get results in seconds with our optimized AI infrastructure."
        },
        {
            icon: <Shield className="h-6 w-6 text-green-500" />,
            title: "Secure & Private",
            description: "Your data and creations remain private and protected."
        },
        {
            icon: <Clock className="h-6 w-6 text-blue-500" />,
            title: "Time-Saving",
            description: "Accomplish in minutes what would take hours or days manually."
        }
    ];

    return (
        <section id="features" className="py-20 bg-primary/10">
            <div className="container px-4 md:px-6">
                <div className="text-center mb-16">
                    <h2 className="text-white text-3xl md:text-4xl font-bold mb-4">
                        All-in-One AI Creative Suite
                    </h2>
                    <p className="text-xl text-neutral-400 max-w-[800px] mx-auto">
                        Powerful tools to bring your creative vision to life, all in one platform
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    {features.map((feature, index) => (
                        <Card key={index} className="bg-primary/30 backdrop-blur-sm border">
                            <CardHeader>
                                {feature.icon}
                                <CardTitle className="text-secondary mt-4">{feature.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="text-sm text-neutral-300">
                                    {feature.description}
                                </CardDescription>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="bg-[#000319] rounded-xl border shadow-sm p-8 md:p-12">
                    <div className="text-center mb-12">
                        <h3 className="text-secondary text-2xl md:text-3xl font-bold mb-4">
                            Why Choose Quinox?
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {benefits.map((benefit, index) => (
                            <div key={index} className="flex flex-col items-center text-center">
                                <div className="mb-4 p-3 rounded-full bg-muted/90">
                                    {benefit.icon}
                                </div>
                                <h4 className="text-secondary text-xl font-medium mb-2">{benefit.title}</h4>
                                <p className="text-muted-foreground">{benefit.description}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 pt-8 border-t">
                        <h4 className="text-secondary text-xl font-medium mb-6 text-center">All plans include:</h4>
                        <div className="text-neutral-300 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {[
                                "Access to multiple AI models",
                                "High-resolution outputs",
                                "Commercial usage rights",
                                "Regular feature updates",
                                "Cloud storage for creations",
                                "Priority customer support"
                            ].map((item, i) => (
                                <div key={i} className="flex items-center">
                                    <Check className="h-5 w-5 text-green-500 mr-2" />
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Features;