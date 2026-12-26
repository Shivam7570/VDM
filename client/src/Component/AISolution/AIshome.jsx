import { useState, useEffect } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  X,
  User,
  Bot,
  Zap,
  Share2,
  Phone,
  Mail,
  MessageSquare,
  MessageCircle,
  Globe,
  Megaphone,
  Send,
  Check,
  Sparkles,
} from 'lucide-react';

/**
 * Scoped styles for the AI Solutions hero section.
 */
const ThemeStyles = () => (
  <style>{`
    .ai-home-shell {
      background: transparent;
      color: #F4F4F2;
      font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
    }

    .gold-gradient-btn {
      background: linear-gradient(135deg, #D4A449 0%, #C6923A 52%, #9E6F21 100%);
      transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .gold-gradient-btn:hover {
      background: linear-gradient(135deg, #DEB056 0%, #CE9A42 52%, #AA7926 100%);
      box-shadow: 0 14px 32px -6px rgba(198, 146, 58, 0.48);
    }

    .shadow-luxury {
      box-shadow: 0 20px 50px -12px rgba(140, 98, 28, 0.14), 0 4px 16px -2px rgba(29, 28, 26, 0.08);
    }

    .shadow-gold-glow {
      box-shadow: 0 10px 28px -5px rgba(198, 146, 58, 0.38);
    }

    .ai-showcase-card {
      background: rgba(255, 253, 248, 0.96);
      border: 1px solid rgba(212, 164, 73, 0.36);
      box-shadow: 0 12px 28px -8px rgba(45, 43, 39, 0.16), 0 2px 6px rgba(198, 146, 58, 0.12);
      border-radius: 16px;
    }
  `}</style>
);

/**
 * 2. Static AI Modules Showcase Grid (replaces Three.js WebGL 3D stage)
 */
const AIHeroShowcase = () => {
  return (
    <div className="w-full rounded-3xl border border-[#D4A449]/30 bg-[#0a0b12]/70 p-4 sm:p-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* 1) CRM Dashboard */}
        <div className="ai-showcase-card p-3.5 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#1D1C1A]">
              CRM Dashboard
            </span>
            <span className="text-[10px] font-semibold text-[#8C621C] bg-[#D4A449]/15 px-1.5 py-0.5 rounded">
              Live
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 mb-2.5">
            <div className="bg-[#FAF5EA] rounded-lg p-1.5">
              <div className="text-[8.5px] text-[#6E6A62]">Total Leads</div>
              <div className="text-xs font-bold text-[#1D1C1A]">1,248</div>
            </div>
            <div className="bg-[#FAF5EA] rounded-lg p-1.5">
              <div className="text-[8.5px] text-[#6E6A62]">New Leads</div>
              <div className="text-xs font-bold text-[#9E6F21]">368</div>
            </div>
            <div className="bg-[#FAF5EA] rounded-lg p-1.5">
              <div className="text-[8.5px] text-[#6E6A62]">Won Deals</div>
              <div className="text-xs font-bold text-emerald-700">142</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="13"
                fill="none"
                stroke="#EAE0CC"
                strokeWidth="4.5"
              />
              <circle
                cx="18"
                cy="18"
                r="13"
                fill="none"
                stroke="#C6923A"
                strokeWidth="4.5"
                strokeDasharray="56 82"
                strokeLinecap="round"
                transform="rotate(-90 18 18)"
              />
            </svg>
            <div className="flex items-end gap-1.5 h-8 flex-1 pt-1">
              {[42, 65, 54, 82, 70, 96].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-[#C6923A] to-[#E8C57B]"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 2) Chatbot */}
        <div className="ai-showcase-card p-3.5 text-left">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-bold text-[#1D1C1A]">
                Chatbot
              </span>
            </div>
            <span className="text-[9px] text-[#6E6A62]">Instant Reply</span>
          </div>
          <div className="space-y-1.5 mb-2">
            <div className="flex items-start gap-1.5">
              <div className="w-5 h-5 rounded-full bg-[#C6923A] text-white flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-3 h-3" />
              </div>
              <div className="bg-[#FAF5EA] border border-[#D4A449]/25 rounded-xl rounded-tl-none px-2 py-1 text-[10px] text-[#2D2B27] leading-snug">
                Hi! How can I help you today?
              </div>
            </div>
            <div className="flex justify-end">
              <div className="bg-[#C6923A]/15 border border-[#D4A449]/35 rounded-xl rounded-tr-none px-2 py-1 text-[10px] text-[#1D1C1A] font-medium">
                I&apos;m interested in your services.
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between bg-white border border-[#EAE0CC] rounded-lg px-2 py-1 text-[9px] text-[#6E6A62]">
            <span>Type your message...</span>
            <span className="w-4 h-4 rounded bg-[#C6923A] text-white flex items-center justify-center">
              <Send className="w-2.5 h-2.5" />
            </span>
          </div>
        </div>

        {/* 3) Voice Calling */}
        <div className="ai-showcase-card p-3.5 text-left">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-[#1D1C1A]">
              Voice Calling
            </span>
            <span className="text-[10px] font-mono font-semibold text-[#8C621C]">
              00:24
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-[4px] h-6 flex-1">
              {[
                { h: 'h-3', c: 'bg-[#D4A449]' },
                { h: 'h-5', c: 'bg-[#C6923A]' },
                { h: 'h-6', c: 'bg-[#9E6F21]' },
                { h: 'h-4', c: 'bg-[#D4A449]' },
                { h: 'h-6', c: 'bg-[#C6923A]' },
                { h: 'h-3', c: 'bg-[#D4A449]' },
                { h: 'h-5', c: 'bg-[#9E6F21]' },
                { h: 'h-4', c: 'bg-[#C6923A]' },
              ].map((bar, i) => (
                <span key={i} className={`w-1.5 ${bar.h} ${bar.c} rounded-full`} />
              ))}
            </div>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#D4A449] to-[#9E6F21] text-white flex items-center justify-center shadow-sm shrink-0">
              <Phone className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* 4) Lead Pipeline */}
        <div className="ai-showcase-card p-3.5 text-left">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-[#1D1C1A]">
              Lead Pipeline
            </span>
            <span className="text-[9px] font-semibold text-[#8C621C]">
              +28% Conv.
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#F5EFE2] overflow-hidden flex mb-2">
            <div className="bg-[#E8C57B] h-full" style={{ width: '32%' }} />
            <div className="bg-[#D4A449] h-full" style={{ width: '24%' }} />
            <div className="bg-[#C6923A] h-full" style={{ width: '20%' }} />
            <div className="bg-[#9E6F21] h-full" style={{ width: '14%' }} />
            <div className="bg-emerald-600 h-full" style={{ width: '10%' }} />
          </div>
          <div className="grid grid-cols-5 gap-1 text-center">
            {[
              { stage: 'New', val: '320', color: 'text-[#1D1C1A]' },
              { stage: 'Contacted', val: '180', color: 'text-[#1D1C1A]' },
              { stage: 'Qualified', val: '98', color: 'text-[#1D1C1A]' },
              { stage: 'Proposal', val: '45', color: 'text-[#1D1C1A]' },
              { stage: 'Won', val: '21', color: 'text-emerald-700' },
            ].map((col) => (
              <div key={col.stage}>
                <div className="text-[7.5px] text-[#6E6A62] truncate">
                  {col.stage}
                </div>
                <div className={`text-[10px] font-bold ${col.color}`}>
                  {col.val}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5) Marketing Automation (full width) */}
        <div className="ai-showcase-card p-3.5 text-left sm:col-span-2">
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#9E6F21]" />
            <span className="text-[11px] font-bold text-[#1D1C1A]">
              Marketing Automation
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2 text-center">
            {[
              { Icon: Mail, label: 'Email', color: 'text-[#9E6F21]' },
              { Icon: MessageSquare, label: 'SMS', color: 'text-[#9E6F21]' },
              { Icon: MessageCircle, label: 'WhatsApp', color: 'text-emerald-600' },
              { Icon: Globe, label: 'Social', color: 'text-[#9E6F21]' },
              { Icon: Megaphone, label: 'Ads', color: 'text-[#9E6F21]' },
            ].map(({ Icon, label, color }) => (
              <div
                key={label}
                className="bg-[#FAF5EA] rounded-lg py-2 px-1 flex flex-col items-center"
              >
                <Icon className={`w-4 h-4 ${color}`} />
                <div className="text-[9.5px] font-semibold text-[#524F49] mt-1">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 3. Hero Section Component
 */
const HeroSection = ({ onOpenModal }) => {
  return (
    <section
      id="home"
      className="relative pt-24 sm:pt-28 lg:pt-32 pb-10 lg:pb-12 overflow-hidden"
    >
      {/* Subtle Radial Golden Glows */}
      <div className="pointer-events-none absolute -top-24 right-1/4 w-[520px] h-[520px] rounded-full bg-[#D4A449]/10 blur-3xl" />
      <div className="pointer-events-none absolute top-40 -left-24 w-[380px] h-[380px] rounded-full bg-[#8E7BFF]/10 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Editorial Typography & CTAs */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-[#D4A449]/40 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#E8C57B]" />
              <span className="text-xs font-semibold tracking-wide uppercase text-[#FDE68A]">
                Enterprise AI &amp; Workflow Automation
              </span>
            </div>

            <h1 className="text-[clamp(2.2rem,4.4vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#F4F4F2]">
              AI Solutions &amp; Automation Services for{' '}
              <em className="accent-serif block sm:inline">
                Smarter Business Growth
              </em>
            </h1>

            <p className="vdm-body max-w-xl">
              Transform the way your business operates with intelligent AI
              solutions, automated workflows, and smart customer engagement
              systems. From AI-powered CRM and lead management to chatbots, AI
              calling, and marketing automation,{' '}
              <strong className="font-semibold text-[#F4F4F2]">VDigimarks</strong>{' '}
              helps businesses simplify operations, improve customer
              interactions, and build scalable growth systems.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenModal('Full AI Solutions & Automation')}
                className="vdm-btn"
              >
                <span>Get a Free Consultation</span>
                <span className="vdm-btn-icon" aria-hidden="true">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </button>

              <a
                href="#ai-solutions"
                className="vdm-btn-outline"
              >
                <span>Explore Solutions</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>

          {/* Right Column: Static AI Modules Showcase */}
          <div className="lg:col-span-6 relative">
            <AIHeroShowcase />
          </div>
        </div>

        {/* Full-Width Live Status Strip */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Badge 1: New Lead */}
          <div className="flex items-center gap-3 bg-[#0a0b12]/80 backdrop-blur-md border border-[#D4A449]/35 rounded-xl px-4 py-2.5 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-[#D4A449]/20 text-[#E8C57B] flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold text-white">New Lead</div>
              <div className="text-[11px] text-slate-300">
                John Doe •{' '}
                <span className="text-emerald-400 font-medium">(Just now)</span>
              </div>
            </div>
          </div>

          {/* Badge 2: AI Assistant */}
          <div className="flex items-center gap-3 bg-[#0a0b12]/80 backdrop-blur-md border border-[#D4A449]/35 rounded-xl px-4 py-2.5 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-[#D4A449]/20 text-[#E8C57B] flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                AI Assistant
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
              </div>
              <div className="text-[11px] text-slate-300">Always On</div>
            </div>
          </div>

          {/* Badge 3: Workflow Active */}
          <div className="flex items-center gap-3 bg-[#0a0b12]/80 backdrop-blur-md border border-[#D4A449]/35 rounded-xl px-4 py-2.5 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-[#D4A449]/20 text-[#E8C57B] flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold text-white">
                Workflow Active
              </div>
              <div className="text-[11px] text-[#E8C57B] font-medium">
                Auto-Routing
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Feature Strip (3 Horizontal Pillars) */}
        <div
          id="ai-solutions"
          className="mt-4 scroll-mt-24 bg-[#0a0b12]/80 backdrop-blur-md border border-[#D4A449]/35 rounded-2xl shadow-luxury p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-[#D4A449]/25">
            {/* Pillar 1 */}
            <div className="flex items-start gap-4 pt-2 md:pt-0">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4A449] to-[#9E6F21] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base leading-snug">
                  Smarter Workflows
                </h3>
                <p className="text-sm text-slate-300 mt-0.5 leading-relaxed">
                  Automate repetitive tasks and focus on growth.
                </p>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="flex items-start gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4A449] to-[#9E6F21] text-white flex items-center justify-center shrink-0 shadow-sm">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base leading-snug">
                  Faster Lead Response
                </h3>
                <p className="text-sm text-slate-300 mt-0.5 leading-relaxed">
                  Engage leads instantly and close more deals.
                </p>
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="flex items-start gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4A449] to-[#9E6F21] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base leading-snug">
                  Connected Customer Journeys
                </h3>
                <p className="text-sm text-slate-300 mt-0.5 leading-relaxed">
                  Deliver seamless experiences across every touchpoint.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * 4. Consultation Booking Modal Component
 */
const ConsultationModal = ({ selectedService, onClose }) => {
  const [service, setService] = useState(
    selectedService || 'Full AI Solutions & Automation'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-consultation-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D1C1A]/60 backdrop-blur-sm"
    >
      <div className="bg-[#FBF8F1] border border-[#D4A449]/45 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Modal"
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white border border-[#EAE0CC] text-[#524F49] hover:text-[#1D1C1A] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!submitted ? (
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#8C621C] bg-[#D4A449]/15 px-3 py-1 rounded-full mb-2">
              Free Strategy Session
            </span>
            <h3
              id="ai-consultation-title"
              className="text-2xl sm:text-3xl font-bold text-[#1D1C1A]"
            >
              Get a Free AI Consultation
            </h3>
            <p className="text-sm text-[#524F49] mt-1 mb-5">
              Tell us about your business workflows and our AI specialists will
              tailor a roadmap for you.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="ai-consult-name"
                  className="block text-xs font-bold text-[#2D2B27] mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="ai-consult-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full rounded-xl bg-white border border-[#EAE0CC] focus:border-[#C6923A] focus:outline-none px-3.5 py-2.5 text-sm text-[#1D1C1A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="ai-consult-email"
                    className="block text-xs font-bold text-[#2D2B27] mb-1"
                  >
                    Work Email *
                  </label>
                  <input
                    id="ai-consult-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@company.com"
                    className="w-full rounded-xl bg-white border border-[#EAE0CC] focus:border-[#C6923A] focus:outline-none px-3.5 py-2.5 text-sm text-[#1D1C1A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ai-consult-company"
                    className="block text-xs font-bold text-[#2D2B27] mb-1"
                  >
                    Company / Website
                  </label>
                  <input
                    id="ai-consult-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="company.com"
                    className="w-full rounded-xl bg-white border border-[#EAE0CC] focus:border-[#C6923A] focus:outline-none px-3.5 py-2.5 text-sm text-[#1D1C1A]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ai-consult-service"
                  className="block text-xs font-bold text-[#2D2B27] mb-1"
                >
                  Primary Area of Interest
                </label>
                <select
                  id="ai-consult-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#EAE0CC] focus:border-[#C6923A] focus:outline-none px-3.5 py-2.5 text-sm text-[#1D1C1A]"
                >
                  <option value="Full AI Solutions & Automation">
                    Full AI Solutions &amp; Automation
                  </option>
                  <option value="AI-Powered CRM & Lead Management">
                    AI-Powered CRM &amp; Lead Management
                  </option>
                  <option value="AI Chatbot Development & Integration">
                    AI Chatbot Development &amp; Integration
                  </option>
                  <option value="AI Voice Calling & Marketing Automation">
                    AI Voice Calling &amp; Marketing Automation
                  </option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full gold-gradient-btn text-white font-semibold py-3.5 rounded-xl shadow-gold-glow text-sm mt-2 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Confirm Free Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <Check className="w-7 h-7" />
            </div>
            <h3
              id="ai-consultation-title"
              className="text-2xl font-bold text-[#1D1C1A]"
            >
              Consultation Request Received!
            </h3>
            <p className="text-sm text-[#524F49] max-w-sm mx-auto">
              Thank you{name ? `, ${name}` : ''}! A VDigimarks AI Solutions
              Architect will reach out shortly regarding{' '}
              <strong className="text-[#1D1C1A]">{service}</strong>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="gold-gradient-btn text-white text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
            >
              Return to Page
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Main AI Solutions Hero Component
 */
export default function AIshome() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(
    'Full AI Solutions & Automation'
  );

  const handleOpenModal = (serviceName) => {
    setSelectedService(serviceName || 'Full AI Solutions & Automation');
    setModalOpen(true);
  };

  return (
    <div className="ai-home-shell flex flex-col">
      <ThemeStyles />
      <HeroSection onOpenModal={handleOpenModal} />
      {modalOpen && (
        <ConsultationModal
          key={selectedService}
          selectedService={selectedService}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
