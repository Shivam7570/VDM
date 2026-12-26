import React from 'react';

export default function Service2H() {
    return (
        <div className="w-full bg-black/35 text-white py-17 pb-0 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background network dots/lines effect */}
            <div className="absolute inset-0 opacity-30 pointer-events-none bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:24px_24px]"></div>

            {/* Decorative ambient lighting glows */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-900/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-yellow-900/20 rounded-full blur-3xl pointer-events-none"></div>

            <div className="max-w-4xl mx-auto text-center relative z-10">

                {/* Top Tagline with side lines */}
                <div className="flex items-center justify-center space-x-3 vdm-label mb-4">
                    <span className="w-8 sm:w-12 h-[1px] bg-[#8F84E8]/60"></span>
                    <span>WHAT WE DO</span>
                    <span className="w-8 sm:w-12 h-[1px] bg-[#8F84E8]/60"></span>
                </div>

                {/* Main Heading */}
                <h1 className="vdm-heading mb-6">
                    Our <em className="accent-serif">Services</em>
                </h1>

                {/* Description Text */}
                <p className="vdm-body max-w-3xl mx-auto mb-6">
                    End-to-end digital solutions that empower businesses, <br className="hidden sm:inline" />
                    enhance customer experiences, and drive measurable growth.
                </p>

                {/* Bottom Accent Line */}
                <div className="w-16 h-1 bg-amber-500 mx-auto rounded-full"></div>

            </div>
        </div>
    );
}