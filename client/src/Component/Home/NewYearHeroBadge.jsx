import { Sparkles } from 'lucide-react';

export default function NewYearHeroBadge() {
  const handleCelebrate = () => {
    window.dispatchEvent(new Event('vdm:celebrate'));
  };

  return (
    <button
      type="button"
      onClick={handleCelebrate}
      title="Launch New Year 2027 fireworks"
      className="ny-shimmer group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-[#D4AF37]/40 bg-[#101014]/75 px-4 py-1.5 backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.45),0_0_22px_rgba(212,175,55,0.12)] transition-colors hover:border-[#E8CFA0]/75 cursor-pointer"
    >
      <Sparkles
        className="w-3.5 h-3.5 text-[#E8CFA0] shrink-0 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
        aria-hidden="true"
      />
      <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CFA0]">
        Happy New Year
      </span>
      <span
        className="text-lg sm:text-xl italic leading-none text-[#FFF1C9] pr-0.5"
        style={{ fontFamily: 'var(--font-serif-accent)' }}
      >
        2027
      </span>
      <span className="hidden sm:inline-block h-3 w-px bg-[#D4AF37]/35" aria-hidden="true" />
      <span className="hidden sm:inline text-xs font-medium text-[#D0D0D0]">
        Wishing you bold growth
      </span>
    </button>
  );
}
