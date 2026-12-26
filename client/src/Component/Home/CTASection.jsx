import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAudit } from '../../context/AuditContext';

export default function CTASection() {
    const { openAuditModal } = useAudit();
    return (
        <section className="w-full bg-transparent text-white py-12 px-6 md:px-12 relative overflow-hidden font-sans">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">

                {/* Left Side: Headline & Buttons */}
                <div className="space-y-5 text-center lg:text-left max-w-3xl">
                    <h2 className="vdm-h2">
                        Ready to Scale Your <em className="accent-serif">Business?</em>
                    </h2>
                    <p className="vdm-body">
                        Book a free strategy call or get your marketing audit today.
                    </p>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-3">
                        <Link to="/contact" className="vdm-btn">
                            <span>Book a Strategy Call</span>
                            <span className="vdm-btn-icon">
                                <ArrowUpRight className="w-4 h-4" />
                            </span>
                        </Link>

                        <button onClick={openAuditModal} className="vdm-btn-outline">
                            <span>Get Your Free Audit</span>
                        </button>
                    </div>
                </div>

                {/* Right Side: Growth Chart Graphic */}
                <div className="relative w-full max-w-md h-40 flex items-end justify-end pointer-events-none">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 400 160" fill="none">
                        {/* Background Grid Lines */}
                        <path d="M 0 30 H 400 M 0 70 H 400 M 0 110 H 400 M 0 150 H 400" stroke="white" strokeOpacity="0.05" strokeWidth="1" />
                        <path d="M 50 0 V 160 M 120 0 V 160 M 190 0 V 160 M 260 0 V 160 M 330 0 V 160" stroke="white" strokeOpacity="0.05" strokeWidth="1" />

                        {/* Gradient Bar Chart Elements */}
                        <defs>
                            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#D9383A" stopOpacity="0.8" />
                                <stop offset="100%" stopColor="#D9383A" stopOpacity="0.05" />
                            </linearGradient>
                        </defs>

                        {/* Red Vertical Bars */}
                        <rect x="230" y="100" width="16" height="60" rx="2" fill="url(#barGradient)" />
                        <rect x="260" y="80" width="16" height="80" rx="2" fill="url(#barGradient)" />
                        <rect x="290" y="30" width="16" height="130" rx="2" fill="url(#barGradient)" />
                        <rect x="320" y="45" width="16" height="115" rx="2" fill="url(#barGradient)" />
                        <rect x="350" y="70" width="16" height="90" rx="2" fill="url(#barGradient)" />
                        <rect x="380" y="15" width="16" height="145" rx="2" fill="url(#barGradient)" />

                        {/* Trend Line */}
                        <path
                            d="M 170 125 L 210 85 L 240 105 L 260 80 L 295 30 L 325 55 L 385 15"
                            stroke="#FCA5A5"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />

                        {/* Data Points (Dots on Trend Line) */}
                        <circle cx="170" cy="125" r="4" fill="#9CA3AF" />
                        <circle cx="210" cy="85" r="4" fill="#D1D5DB" />
                        <circle cx="240" cy="105" r="4" fill="#D1D5DB" />
                        <circle cx="260" cy="80" r="4" fill="#E5E7EB" />
                        <circle cx="295" cy="30" r="5" fill="#FFFFFF" />
                        <circle cx="325" cy="55" r="4" fill="#E5E7EB" />

                        {/* Arrowhead */}
                        <path d="M 378 15 L 387 13 L 385 22" fill="none" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>

            </div>
        </section>
    );
}