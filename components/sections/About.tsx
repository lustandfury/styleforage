import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionLabel } from '../EditorialSectionLabel';

// Bio: Roz is Style Forage (her plus her team), what she's best at, then why she's qualified
const BIO = [
  "I'm Roz, and Style Forage is me plus a team I built to keep up with my clients' lives. It's the kind of wardrobe partner usually reserved for people with an entourage.",
  "What I'm best at is knowing what people want, often before they do, and exactly where to find it.",
  "Before this, I styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. An art history degree gave me a curator's eye, which I now use on wardrobes that actually work: for real bodies, real schedules and lives that refuse to sit still.",
];

/**
 * Requests coming in from clients, then picked up by Roz's team: each card arrives like a notification, and once
 * they're all in, each is handed to a role and shows what's been done. The roles are her process, not extra staff.
 */
const REQUESTS = [
  { client: 'Founder', ask: 'Milan + Lisbon, 9 days. Help me pack light?', role: 'Planner', done: '12 outfits from 6 pieces. Only 2 to buy, both from one shop.', dot: 'bg-orange-700', pos: 'left-0 top-[6%]' },
  { client: 'Speaker', ask: 'Keynote on the 12th. Sharp, not stiff.', role: 'Forager', done: 'The blazer she needs, in stock 5 minutes from her office.', dot: 'bg-emerald-700', pos: '-right-6 top-[30%]' },
  { client: 'Executive', ask: "Gift for my wife's 40th. She loves green.", role: 'Concierge', done: 'The green silk scarf she saved last spring. Wrapped, arriving Friday.', dot: 'bg-blue-700', pos: 'left-0 top-[55%]' },
  { client: 'Partner', ask: 'New role Jan 6. My closet feels dated.', role: 'Roz', done: 'Approved. Her first look is on its way.', dot: 'bg-stone-900', pos: '-right-6 bottom-0' },
];

/** Plays once when the photo is well into view: each request arrives, is handled, then files into the stack (about 4.5s in all) */
const useRequestTimeline = (count: number) => {
  const ref = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(0);
  const [handled, setHandled] = useState(0);
  const [filed, setFiled] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setArrived(count);
      setHandled(count);
      return;
    }
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        // Each card runs its own short life: arrives, gets handled, then files into the stack. Cards overlap.
        const STAGGER = 700, HANDLE_AFTER = 700, FILE_AFTER = 1100;
        for (let i = 0; i < count; i++) {
          const t = 250 + i * STAGGER;
          timers.push(window.setTimeout(() => setArrived(i + 1), t));
          timers.push(window.setTimeout(() => setHandled(i + 1), t + HANDLE_AFTER));
          timers.push(window.setTimeout(() => setFiled(i + 1), t + HANDLE_AFTER + FILE_AFTER));
        }
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [count]);
  return { ref, arrived, handled, filed };
};

/**
 * Founder: Roz, who is Style Forage (her plus her team). Text on the left; on wider screens, a photo of her at work with her crew's updates around it, on the right so the
 * section isn't a narrow column beside empty space. Paragraphs rise in one after another with the section
 * (a word-by-word reveal used to hold the bio back for over a second).
 */
export const About: React.FC = () => {
  const requests = useRequestTimeline(REQUESTS.length);
  // Filing: each card shrinks into its slot in the stack (measured as it goes, so it works at every width)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stackRef = useRef<HTMLDivElement>(null);
  const [flights, setFlights] = useState<{ x: number; y: number }[]>([]);
  useLayoutEffect(() => {
    const i = requests.filed - 1;
    const card = cardRefs.current[i];
    const slot = stackRef.current?.querySelectorAll('li')[i];
    if (i < 0 || !card || !slot || flights[i]) return;
    const c = card.getBoundingClientRect();
    const t = slot.getBoundingClientRect();
    const scale = 0.35;
    const x = t.left + t.width / 2 - c.left - (c.width * scale) / 2;
    const y = t.top + t.height / 2 - c.top - (c.height * scale) / 2;
    setFlights((f) => {
      const next = [...f];
      next[i] = { x, y };
      return next;
    });
  }, [requests.filed, flights]);
  return (
  <section id="about" className="py-16 md:py-24 bg-stone-50 md:bg-transparent relative overflow-hidden scroll-mt-20">
    <FadeInOnScroll>
      <div className="container mx-auto max-w-[1400px] px-4">
        <div className="grid md:grid-cols-[1fr_auto] gap-10 lg:gap-14 xl:gap-16 items-end">
          <div className="max-w-xl">
            <EditorialSectionLabel number="03" label="Founder · Style Forage" className="mb-6 md:mb-8" />
            {/* Her name with her photo, the same avatar she texts from */}
            <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
              <img
                src="/images/roz-avatar.jpg"
                alt=""
                aria-hidden="true"
                width={80}
                height={80}
                loading="lazy"
                className="w-16 h-16 md:w-[4.5rem] md:h-[4.5rem] lg:w-20 lg:h-20 shrink-0 rounded-full object-cover ring-1 ring-black/10 shadow-[0_10px_24px_-14px_rgba(28,25,23,0.5)]"
              />
              <h2 className="font-serif font-bold text-4xl md:text-5xl lg:text-6xl text-stone-900 leading-[1.1] md:leading-tight" style={{ fontWeight: 700 }}>
                Roz
              </h2>
            </div>
            <div className="pl-4 md:pl-6 relative">
              {/* Left editorial rule */}
              <div className="absolute left-0 top-0 bottom-0 w-px bg-stone-200" />
              <div className="space-y-4 md:space-y-5 text-stone-700 text-base md:text-lg leading-relaxed md:text-stone-600 md:font-light">
                {BIO.map((para, i) => (
                  <p key={i} data-reveal-item style={{ '--i': i } as React.CSSProperties}>
                    {para}
                  </p>
                ))}
              </div>
              <div className="mt-6 md:mt-8" data-reveal-item style={{ '--i': BIO.length } as React.CSSProperties}>
                <a
                  href="https://www.instagram.com/styleforage/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center py-2 font-medium cursor-pointer"
                >
                  <span className="bg-clip-text text-transparent ig-sheen">Follow @styleforage on Instagram</span>
                  <ArrowRight size={16} className="ml-2 text-[#C13584] transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </a>
              </div>
            </div>
          </div>

          {/* Roz at work: client requests arrive around her, then her team picks each one up (wider screens only) */}
          <div ref={requests.ref} className="hidden md:block relative w-[400px] lg:w-[560px] xl:w-[640px] pb-6">
            <img
              src="/images/Roz-closet.avif"
              alt="Roz choosing pieces from a client's closet"
              width={1458}
              height={1964}
              loading="lazy"
              className="ml-auto w-[300px] lg:w-[440px] xl:w-[520px] aspect-[1458/1964] object-cover rounded-[28px] shadow-[0_24px_40px_-24px_rgba(28,25,23,0.35)]"
            />
            {REQUESTS.map((r, i) => {
              const isIn = i < requests.arrived;
              const isDone = i < requests.handled;
              const isFiled = i < requests.filed;
              const fly = flights[i];
              return (
                <div
                  key={r.client}
                  ref={(el) => { cardRefs.current[i] = el; }}
                  style={isFiled && fly ? { transform: `translate(${fly.x}px, ${fly.y}px) scale(0.35)`, opacity: 0 } : undefined}
                  className={`absolute ${r.pos} w-[260px] origin-top-left rounded-2xl bg-white/95 backdrop-blur px-3.5 py-3 text-[13px] leading-snug text-stone-800 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_18px_40px_-18px_rgba(0,0,0,0.35)] ${
                    isFiled ? 'transition-[opacity,transform] duration-[550ms] ease-[cubic-bezier(0.55,0,0.3,1)] pointer-events-none' : 'transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.2,0.9,0.3,1.2)]'
                  } ${isIn ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-95'}`}
                >
                  <div className="flex gap-2.5 items-start">
                    <span className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full bg-stone-100 ring-1 ring-stone-200 text-stone-700 text-xs font-semibold">
                      {r.client[0]}
                    </span>
                    <span>
                      <span className="block text-[11px] tracking-wide text-stone-500 uppercase">
                        {r.client} · {isDone ? 'Handled' : 'New request'}
                      </span>
                      {r.ask}
                    </span>
                  </div>
                  {/* Handed to the team: opens beneath the request */}
                  <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${isDone ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                    <div className="overflow-hidden">
                      <div className="mt-2.5 pt-2.5 border-t border-stone-100 flex gap-2.5 items-start">
                        <span className={`grid h-[26px] w-[26px] shrink-0 place-items-center rounded-lg text-white text-xs font-semibold ${r.dot}`}>
                          {r.role[0]}
                        </span>
                        <span className="text-stone-900">
                          <span className="block text-[11px] tracking-wide text-stone-500 uppercase">{r.role}</span>
                          {r.done}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Filed: the handled requests in an ordered stack, newest on top */}
            <div ref={stackRef} className="absolute left-0 bottom-0 w-[260px]" aria-hidden={requests.filed === 0}>
              <ol className="flex flex-col-reverse">
                {REQUESTS.map((r, i) => {
                  const isFiled = i < requests.filed;
                  return (
                    <li
                      key={r.client}
                      style={{ zIndex: i + 1 }}
                      className={`relative -mt-2 first:mt-0 flex items-center gap-2.5 rounded-xl bg-white/95 backdrop-blur px-3 py-2 text-[12px] text-stone-800 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_20px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/[0.04] transition-[opacity,transform] duration-300 ease-out ${
                        isFiled ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
                      }`}
                    >
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md text-white text-[10px] font-semibold ${r.dot}`}>{r.role[0]}</span>
                      <span className="flex-1 truncate">
                        <span className="font-medium text-stone-900">{r.client}</span>
                        <span className="text-stone-500"> · {r.role}</span>
                      </span>
                      <Check className="w-3.5 h-3.5 shrink-0 text-stone-500" strokeWidth={2.5} aria-hidden />
                    </li>
                  );
                })}
              </ol>
              <p className={`mt-2 pl-1 text-[11px] uppercase tracking-wide text-stone-500 transition-opacity duration-300 ${requests.filed ? 'opacity-100' : 'opacity-0'}`}>
                Handled · {requests.filed} of {REQUESTS.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </FadeInOnScroll>
  </section>
);
};
