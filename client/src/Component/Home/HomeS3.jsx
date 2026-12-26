import React from "react";
import {
    Target,
    Users,
    TrendingUp,
    Eye,
    ShieldCheck,
    Crosshair
} from "lucide-react";

export default function HomeS3() {
    const features = [
        {
            icon: Target,
            title: "Data-Driven Strategies",
            description: "Performance-focused campaigns that drive real results."
        },
        {
            icon: Users,
            title: "Qualified Leads",
            description: "We attract high-intent leads that convert into customers."
        },
        {
            icon: TrendingUp,
            title: "Increased Sales",
            description: "Optimized funnels and ads that boost revenue consistently."
        },
        {
            icon: Eye,
            title: "Marketplace Visibility",
            description: "Improve rankings, visibility & conversions across platforms."
        },
        {
            icon: ShieldCheck,
            title: "Brand Presence",
            description: "Build trust, credibility & authority in your industry."
        },
        {
            icon: Crosshair,
            title: "Maximize ROAS",
            description: "Get the best returns from your marketing investment."
        }
    ];

    return (
        <section className="bg-transparent py-16 px-4 sm:px-6 lg:px-12 font-sans">
            <div className="max-w-7xl mx-auto text-center">
                {/* Subtitle */}
                <p className="vdm-label mb-3">
                    WHY CHOOSE US
                </p>

                {/* Main Heading */}
                <h2 className="vdm-h2 mb-5">
                    Marketing That <em className="accent-serif">Delivers</em>
                </h2>

                {/* Accent Line */}
                <div className="w-12 h-0.5 bg-[#8F84E8] mx-auto rounded-full mb-6" />

                {/* Description */}
                <p className="vdm-body max-w-3xl mx-auto mb-16">
                    We focus on what matters most – measurable growth. Our strategies are built to
                    increase visibility, generate qualified leads, and maximize sales & ROI.
                </p>

                {/* 6 Feature Items Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 sm:gap-6">
                    {features.map((item, index) => {
                        const IconComponent = item.icon;
                        return (
                            <div
                                key={index}
                                className="flex flex-col items-center text-center group"
                            >
                                {/* Icon Container with Transparent Glass */}
                                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/[0.04] backdrop-blur-md rounded-2xl shadow-[0_10px_25px_rgba(0,0,0,0.45)] flex items-center justify-center mb-6 border border-white/15 group-hover:border-red-500/40 group-hover:-translate-y-1 transition-all duration-300">
                                    <IconComponent className="w-9 h-9 text-red-500 stroke-[1.5]" />
                                </div>

                                {/* Title */}
                                <h3 className="text-base sm:text-lg font-bold text-white leading-snug mb-2 px-1">
                                    {item.title}
                                </h3>

                                {/* Description */}
                                <p className="text-stone-400 text-xs leading-relaxed px-2">
                                    {item.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}