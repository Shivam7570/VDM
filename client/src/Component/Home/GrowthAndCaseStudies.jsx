import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useNearViewport } from "../../hooks/useNearViewport";

const SCROLL_STEP_VH = 55; // vertical scroll runway per case study

// result: only numbers that were already in your case study text
const CASES = [
    {
        id: "olive",
        model: "ring",
        accent: "#E8B45A",
        category: "Fine jewellery",
        title: "Olive & Chain",
        subtitle: "14k/18k Solid Gold & Gemstones",
        result: { value: "4.2x", label: "return on ad spend" },
        image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop",
        points: [
            "Achieved 4.2x ROAS on direct-to-consumer ad campaigns.",
            "Increased average order value (AOV) for solid gold pieces.",
            "Boosted organic search traffic for luxury gift keywords."
        ]
    },
    {
        id: "shs",
        model: "hotel",
        accent: "#5B9DFF",
        category: "International hospitality",
        title: "SHS Online",
        subtitle: "B2B Hotel & Hospitality E-Commerce",
        result: { value: "250%", label: "growth in commercial leads" },
        image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=800&auto=format&fit=crop",
        points: [
            "Streamlined digital ordering process for corporate buyers.",
            "High-quality commercial lead generation scaled by 250%.",
            "Strong engagement and retention across hotel partners."
        ]
    },
    {
        id: "golden",
        model: "tower",
        accent: "#A78BFA",
        category: "Commercial real estate",
        title: "Golden Grande",
        subtitle: "IT/ITES Offices & High-Street Retail Hub",
        result: { value: "High-intent", label: "buyer inquiries for retail and offices" },
        image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=800&auto=format&fit=crop",
        points: [
            "Generated high-intent buyer inquiries for retail & office spaces.",
            "Highlighted strategic location near Noida Intl Airport & Metro.",
            "Drove strong investor engagement for luxury F&B & hotel spaces."
        ]
    },
    {
        id: "pompy",
        model: "play",
        accent: "#F472A8",
        category: "Kids entertainment & play",
        title: "Pompy & Potlu",
        subtitle: "Indoor Soft Play & AI Gaming Zone",
        result: { value: "180%", label: "growth in booking conversions" },
        image: "https://images.unsplash.com/photo-1566454825481-4e48f80aa4d7?q=80&w=800&auto=format&fit=crop",
        points: [
            "Scaled birthday party & weekend booking conversions by 180%.",
            "Promoted VR cricket & trampoline attractions across social channels.",
            "Boosted local footfall for the POMPOT Brews & Bites cafe area."
        ]
    },
    {
        id: "lunap",
        model: "skincare",
        accent: "#3CC4D4",
        category: "Beauty & personal care",
        title: "LUNAP",
        subtitle: "Professional Hair, Skin & Facial Care",
        result: { value: "Multi-channel", label: "brand outreach" },
        image: "https://lunap.in/cdn/shop/files/GLUTATHIONE-FACE-WASH_653bf18c-8960-406c-890e-d360a528c2cf.png?v=1786741892&width=1200",
        points: [
            "Positioned LUNAP as a professional skincare & haircare brand for modern consumers.",
            "Strengthened online visibility across skincare, haircare, and facial care categories.",
            "Expanded digital engagement through targeted content and multi-channel brand outreach."
        ]
    },
    {
        id: "fashion",
        model: "handbag",
        accent: "#E5596F",
        category: "E-commerce brand",
        title: "Fashion Accessories",
        subtitle: "Multi-Channel Growth Strategy",
        result: { value: "Month on month", label: "consistent sales growth" },
        image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=800&auto=format&fit=crop",
        points: [
            "Organic search traffic increased steadily.",
            "Better product reach and discoverability.",
            "Consistent month-over-month sales growth."
        ]
    },
    {
        id: "electronics",
        model: "headphones",
        accent: "#34C98E",
        category: "Marketplace seller",
        title: "Electronics",
        subtitle: "Global Scale & PPC Automation",
        result: { value: "Global", label: "marketplace visibility" },
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop",
        points: [
            "Enhanced visibility across global marketplaces.",
            "Increased customer engagement and CTR.",
            "Higher repeat purchase frequency."
        ]
    }
];

const IMAGE_LOGOS = {
    golden: { src: "https://goldengrande.com/images/golden_grande_logo.png", alt: "Golden Grande logo", box: "bg-black/60" },
    pompy: { src: "https://pompyandpotlu.com/wp-content/uploads/2024/07/logo.png", alt: "Pompy & Potlu logo", box: "bg-white" },
    lunap: { src: "https://lunap.in/wp-content/uploads/2023/05/lunap-logo.png", alt: "Lunap logo", box: "bg-slate-900" }
};

function ClientLogo({ id }) {
    const [failed, setFailed] = useState(false);

    if (id === "olive") {
        return (
            <div className="flex w-fit items-center gap-2 rounded-lg bg-black/50 px-3 py-2">
                <svg width="22" height="22" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                    <path d="M50 15 L68 32 L50 48 L32 32 Z" fill="#FA8072" />
                    <path d="M22 82 C22 55, 45 50, 48 50 C48 55, 48 82, 22 82 Z" fill="#708238" />
                    <path d="M78 82 C78 55, 55 50, 52 50 C52 55, 52 82, 78 82 Z" fill="#4B5320" />
                </svg>
                <span className="text-sm font-light uppercase tracking-[0.2em] text-[#9DB05A]">
                    Olive <span className="font-semibold text-[#FA8072]">&</span> Chain
                </span>
            </div>
        );
    }
    if (id === "shs") {
        return (
            <div className="flex w-fit items-center gap-2.5 rounded-lg bg-white px-3 py-2">
                <span className="font-serif text-lg font-black leading-none tracking-tighter text-[#8B1A1A]">SHS</span>
                <span className="flex flex-col border-l border-slate-300 pl-2.5 font-serif uppercase leading-tight text-[#003B73]">
                    <span className="text-[11px] font-bold tracking-wider">Shannon Hotel</span>
                    <span className="text-[9px] font-medium tracking-[0.22em]">Supplies Ltd</span>
                </span>
            </div>
        );
    }
    const logo = IMAGE_LOGOS[id];
    if (!logo || failed) return null; // the title below already names the client
    return (
        <div className={`flex w-fit items-center rounded-lg px-3 py-2 ${logo.box}`}>
            <img src={logo.src} alt={logo.alt} className="h-8 w-auto object-contain" onError={() => setFailed(true)} />
        </div>
    );
}

export default function GrowthAndCaseStudies() {
    const [active, setActive] = useState(0);
    const [no3D, setNo3D] = useState(false);
    const reduceMotion = useReducedMotion();
    const scrollSectionRef = useRef(null);
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const sceneRef = useRef(null);
    const item = CASES[active];
    const itemRef = useRef(item);
    const isNear = useNearViewport(scrollSectionRef, "400px 0px");

    useEffect(() => {
        itemRef.current = item;
    }, [item]);

    const scrollToCase = useCallback((index) => {
        const clamped = (index + CASES.length) % CASES.length;
        const section = scrollSectionRef.current;
        if (section) {
            const sectionTop = section.getBoundingClientRect().top + window.scrollY;
            const totalScrollable = Math.max(1, section.offsetHeight - window.innerHeight);
            const fraction = CASES.length > 1 ? (clamped + 0.12) / CASES.length : 0;
            const targetY = sectionTop + Math.min(totalScrollable, fraction * totalScrollable);
            window.scrollTo({ top: targetY, behavior: reduceMotion ? "auto" : "smooth" });
        }
        setActive(clamped);
    }, [reduceMotion]);

    const go = useCallback((step) => {
        scrollToCase(active + step);
    }, [active, scrollToCase]);

    // Sync active case study to vertical page scroll
    useEffect(() => {
        let rafId = 0;
        const updateFromScroll = () => {
            rafId = 0;
            const section = scrollSectionRef.current;
            if (!section) return;
            const rect = section.getBoundingClientRect();
            const totalScrollable = Math.max(1, section.offsetHeight - window.innerHeight);
            const scrolled = Math.max(0, Math.min(totalScrollable, -rect.top));
            const ratio = scrolled / totalScrollable;
            const nextIndex = Math.min(CASES.length - 1, Math.floor(ratio * CASES.length));

            setActive((prev) => (prev === nextIndex ? prev : nextIndex));
        };

        const onScroll = () => {
            if (!rafId) rafId = requestAnimationFrame(updateFromScroll);
        };

        updateFromScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    useEffect(() => {
        if (!isNear) return undefined;
        let cancelled = false;

        import("../../three/caseStudies/createShowcaseScene")
            .then(({ createShowcaseScene }) => {
                if (cancelled || !containerRef.current || !canvasRef.current) return;
                const controller = createShowcaseScene({
                    container: containerRef.current,
                    canvas: canvasRef.current,
                });
                sceneRef.current = controller;
                controller.show(itemRef.current.model, itemRef.current.accent);
            })
            .catch((error) => {
                console.warn("3D stage could not start", error);
                if (!cancelled) setNo3D(true);
            });

        return () => {
            cancelled = true;
            sceneRef.current?.dispose();
            sceneRef.current = null;
        };
    }, [isNear]);

    useEffect(() => {
        sceneRef.current?.show(item.model, item.accent);
    }, [item]);

    const roundButton =
        "flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

    return (
        <section
            ref={scrollSectionRef}
            id="case-studies"
            className="relative w-full font-sans text-white overflow-x-clip"
            style={{ height: `calc(100vh + ${(CASES.length - 1) * SCROLL_STEP_VH}vh)` }}
        >
            <div className="sticky top-0 min-h-screen flex flex-col justify-center mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-12">
                <div className="mb-5 sm:mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-2">
                        <span className="vdm-label block">CASE STUDIES</span>
                        <h2 className="vdm-h2">
                            Real Results. Real <em className="accent-serif">Impact.</em>
                        </h2>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold tracking-widest text-stone-300 tabular-nums px-3 py-1.5 rounded-full border border-white/15 bg-white/[0.04]">
                            {String(active + 1).padStart(2, "0")} / {String(CASES.length).padStart(2, "0")}
                        </span>
                        <button type="button" className={roundButton} onClick={() => go(-1)} aria-label="Previous case study">
                            <ArrowLeft size={19} />
                        </button>
                        <button type="button" className={roundButton} onClick={() => go(1)} aria-label="Next case study">
                            <ArrowRight size={19} />
                        </button>
                    </div>
                </div>

                <div>
                    <div className="relative grid overflow-hidden rounded-[28px] border border-white/10 bg-[#101116] lg:grid-cols-[1.15fr_1fr]">
                        {/* Light behind the 3D object, in the client's color */}
                        <motion.div
                            aria-hidden="true"
                            className="pointer-events-none absolute -left-[10%] -top-[20%] h-[130%] w-[75%] rounded-full opacity-25 blur-3xl"
                            animate={{ backgroundColor: item.accent }}
                            transition={{ duration: 0.9 }}
                        />

                        {/* 3D stage */}
                        <div
                            ref={containerRef}
                            role="img"
                            aria-label={`3D ${item.model} for ${item.title}`}
                            className="relative h-[260px] cursor-grab active:cursor-grabbing sm:h-[320px] lg:h-[430px] xl:h-[470px]"
                        >
                            {no3D && <img src={item.image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                            <canvas ref={canvasRef} className={no3D ? "hidden" : "block h-full w-full"} />
                        </div>

                        {/* Case study */}
                        <div className="relative flex min-h-[360px] flex-col justify-center p-6 sm:p-8 lg:min-h-0 lg:p-10">
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: reduceMotion ? 0 : -14 }}
                                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <ClientLogo id={item.id} />
                                    <p className="mt-4 text-sm font-medium" style={{ color: item.accent }}>{item.category}</p>
                                    <h3 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{item.title}</h3>
                                    <p className="mt-1 text-sm text-stone-300">{item.subtitle}</p>

                                    <div className="my-5 border-y border-white/10 py-4">
                                        <p
                                            className={`font-bold leading-none tracking-tight ${item.result.value.length > 5 ? "text-3xl sm:text-4xl" : "text-5xl sm:text-6xl"}`}
                                            style={{ color: item.accent }}
                                        >
                                            {item.result.value}
                                        </p>
                                        <p className="mt-2 text-sm text-stone-300">{item.result.label}</p>
                                    </div>

                                    <ul className="space-y-2.5">
                                        {item.points.map((point) => (
                                            <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-stone-200">
                                                <Check size={17} className="mt-0.5 shrink-0" style={{ color: item.accent }} aria-hidden="true" />
                                                <span>{point}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                     
                </div>
            </div>
        </section>
    );
}