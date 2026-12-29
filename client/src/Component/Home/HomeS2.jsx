import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useNearViewport } from '../../hooks/useNearViewport';
import './HomeS2.css';

const EXPERTISE_ITEMS = [
  {
    title: 'Real estate growth',
    desc: 'Property listings and lead generation strategies.',
  },
  {
    title: 'Developer work',
    desc: 'Custom Web3, React and 3D web solutions.',
  },
  {
    title: 'Marketplace SEO',
    desc: 'Search engine ranking and organic traffic scaling.',
  },
];

const EXPERTISE_STATS = [
  { value: '12x ROAS', label: 'Average performance scale' },
  { value: '99.9%', label: 'Uptime and campaign delivery' },
  { value: 'Real-time', label: 'ROI and conversion analytics' },
];

export default function HomeS2() {
  const rootRef = useRef(null);
  const sceneRef = useRef(null);
  const activeIndexRef = useRef(1);
  const [activeIndex, setActiveIndex] = useState(1);
  const isNear = useNearViewport(rootRef, '350px 0px');

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (!isNear) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    let cancelled = false;
    let canvas = null;
    let controller = null;

    import('../../three/expertise/createExpertiseScene')
      .then(({ createExpertiseScene }) => {
        if (cancelled) return;
        canvas = document.createElement('canvas');
        canvas.setAttribute('role', 'img');
        canvas.setAttribute(
          'aria-label',
          '3D scene with buildings, a laptop and a search chart, joined by a glowing line to a target'
        );
        root.insertBefore(canvas, root.firstChild);

        controller = createExpertiseScene({
          root,
          canvas,
          initialActive: activeIndexRef.current,
          onSelectStation: (index) => setActiveIndex(index),
        });
        sceneRef.current = controller;
      })
      .catch((error) => {
        console.warn('3D expertise scene could not start', error);
      });

    return () => {
      cancelled = true;
      controller?.dispose();
      sceneRef.current = null;
      if (canvas && canvas.parentNode === root) {
        root.removeChild(canvas);
      }
    };
  }, [isNear]);

  const handleSelect = (index) => {
    setActiveIndex(index);
    sceneRef.current?.setActive(index);
  };

  return (
    <section ref={rootRef} className="sf" id="expertise">
      <div className="sf-in">
        <div className="sf-main">
          <div className="vdm-label inline-flex items-center gap-1.5 px-3 py-1 mb-4 rounded-full bg-[#8F84E8]/10 border border-[#8F84E8]/30">
            <Sparkles className="w-3.5 h-3.5" /> Next-Gen Agency
          </div>

          <h2>
            Scale your <em className="accent-serif">digital footprint</em>
          </h2>
          <p>
            Data-driven marketing and custom web development for brands that want to lead their market.
          </p>

          <div className="sf-list">
            {EXPERTISE_ITEMS.map((item, index) => (
              <button
                key={item.title}
                type="button"
                className="sf-row"
                aria-pressed={activeIndex === index}
                onClick={() => handleSelect(index)}
              >
                <b>{item.title}</b>
                <small>
                  <i>{item.desc}</i>
                </small>
              </button>
            ))}
          </div>

          <Link className="sf-cta" to="/contact">
            <span>Book a strategy session</span>
            <span className="vdm-btn-icon">
              <ArrowUpRight size={18} />
            </span>
          </Link>
        </div>

        <div className="sf-stats">
          {EXPERTISE_STATS.map((stat) => (
            <div key={stat.value}>
              <b>{stat.value}</b>
              {stat.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
