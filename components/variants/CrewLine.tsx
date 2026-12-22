import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { cn } from '../../utils/cn';

/**
 * The line between Roz and her crew (BehindStory + RozCrew). Side by side (lg), one hairline leaves the bottom of
 * Roz's video, passes behind the Instagram link and the crew's heading, and splits to the three cards. Stacked, her
 * story sits between the two, so the line leaves the video's left side and runs down the margin, past the story, to
 * the cards' left edges.
 *
 * It follows the scroll: it draws down as the page scrolls, and its ends stay on the cards while they deal out of
 * their stack, so the split opens with them. It also carries the cards' status: a blue glint runs down when Roz hands
 * a card its job, a gold one runs up when the card reaches Roz, and that card's branch stays gold while it is there.
 * Reduced motion shows the finished line without glints. Decorative: hidden from screen readers.
 *
 * It fills the nearest positioned ancestor (the section) and finds its way by attribute: `data-crew-from` on the
 * video, `data-crew-gap` on anything it passes behind side by side, `data-crew-clear` on anything the margin line must
 * stay left of.
 */

/** How far down the screen the drawn end of the line sits, as a share of its height */
const TIP = 0.82;
const BEND = 14;

type Props = {
  listRef: React.RefObject<HTMLUListElement | null>;
  /** Each card's status, in order */
  states: readonly number[];
  /** The status that means "with Roz"; status 0 is a job just handed over */
  withRoz: number;
  reduced: boolean;
};

export const CrewLine: React.FC<Props> = ({ listRef, states, withRoz, reduced }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  const paint = useCallback(() => {
    const svg = svgRef.current;
    const list = listRef.current;
    const section = svg?.closest('section');
    if (!svg || !list || !section) return;
    const wide = window.matchMedia('(min-width: 1024px)').matches;
    const from = section.querySelector('[data-crew-from]');
    if (!from) return;

    // Read everything first, then write
    const o = svg.getBoundingClientRect();
    const start = from.getBoundingClientRect();
    const listBox = list.getBoundingClientRect();
    const cards = Array.from(list.querySelectorAll<HTMLElement>(':scope > li'));
    const boxes = cards.map((card) => {
      const r = card.getBoundingClientRect();
      // In place: no longer part of the stack the cards deal out of
      const settled = Math.abs(r.left - listBox.left - card.offsetLeft) + Math.abs(r.top - listBox.top - card.offsetTop) < 8;
      return { x: r.left - o.left, y: r.top - o.top, w: r.width, settled };
    });
    const gaps = wide
      ? Array.from(section.querySelectorAll('[data-crew-gap]')).map((el) => {
          const r = el.getBoundingClientRect();
          return { y: r.top - o.top, h: r.height };
        })
      : [];
    const clear = Array.from(section.querySelectorAll('[data-crew-clear]')).map((el) => el.getBoundingClientRect().left);
    const tip = reduced ? o.height : Math.min(o.height, Math.max(0, window.innerHeight * TIP - o.top));

    let trunk: string;
    let ends: { x: number; y: number }[];
    let branches: { lead: string; path: string }[];
    if (wide) {
      const x = start.left - o.left + start.width / 2;
      const split = listBox.top - o.top - BEND * 2;
      ends = boxes.map((b) => ({ x: b.x + b.w / 2, y: b.y }));
      trunk = `M${x} ${start.bottom - o.top}V${split - BEND}`;
      branches = ends.map((e) => {
        const dx = e.x - x;
        const r = Math.min(BEND, Math.abs(dx) / 2);
        const s = Math.sign(dx);
        const path = r < 1 ? `V${e.y}` : `V${split - r}Q${x} ${split} ${x + s * r} ${split}H${e.x - s * r}Q${e.x} ${split} ${e.x} ${split + r}V${e.y}`;
        return { lead: `M${x} ${split - BEND}`, path };
      });
    } else {
      const x = Math.min(listBox.left, ...clear) - o.left - 11; // the rail, in the margin beside the story and the cards
      const sx = start.left - o.left;
      const sy = start.bottom - o.top - 72;
      ends = boxes.map((b) => ({ x: b.x, y: b.y + 34 }));
      trunk = `M${sx} ${sy}H${x + BEND}Q${x} ${sy} ${x} ${sy + BEND}V${Math.max(...ends.map((e) => e.y)) - BEND}`;
      branches = ends.map((e) => ({ lead: `M${x} ${e.y - BEND}`, path: `V${e.y - BEND}Q${x} ${e.y} ${e.x} ${e.y}` }));
    }
    const stem = wide ? trunk : trunk.slice(0, trunk.lastIndexOf('V'));

    svg.querySelector('[data-trunk]')?.setAttribute('d', trunk);
    branches.forEach(({ lead, path }, i) => {
      svg.querySelector(`[data-branch="${i}"]`)?.setAttribute('d', lead + path);
      svg.querySelector(`[data-glint="${i}"]`)?.setAttribute('d', stem + path);
    });
    svg.querySelector('[data-tip]')?.setAttribute('height', String(tip));
    svg.querySelectorAll('[data-gap]').forEach((rect, i) => {
      rect.setAttribute('y', String((gaps[i]?.y ?? 0) - 2));
      rect.setAttribute('height', String(gaps[i] ? gaps[i].h + 4 : 0));
    });
    cards.forEach((card, i) => {
      card.toggleAttribute('data-joined', boxes[i].settled && tip >= ends[i].y);
    });
  }, [listRef, reduced]);

  // A status change mounts a fresh glint, which needs its path before it shows
  useLayoutEffect(paint, [paint, states]);

  useEffect(() => {
    const section = svgRef.current?.closest('section');
    if (!section) return;
    let frame = 0;
    // Runs after the cards' own scroll handler (useCollectAndSpread), so it reads where they are in this frame
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    const resize = new ResizeObserver(onScroll);
    resize.observe(section);
    let listening = false;
    const listen = (on: boolean) => {
      if (on === listening) return;
      listening = on;
      if (on) window.addEventListener('scroll', onScroll, { passive: true });
      else window.removeEventListener('scroll', onScroll);
      onScroll();
    };
    const near = new IntersectionObserver(([entry]) => listen(entry.isIntersecting));
    near.observe(section);
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      near.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [paint]);

  return (
    <svg ref={svgRef} className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden>
      <mask id="crew-line-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
        <rect data-tip width="100%" height="0" fill="#fff" />
        <rect data-gap width="100%" height="0" fill="#000" />
        <rect data-gap width="100%" height="0" fill="#000" />
      </mask>
      <g mask="url(#crew-line-mask)" strokeWidth="1.25">
        <path data-trunk className="stroke-stone-400/60" />
        {states.map((state, i) => (
          <path
            key={i}
            data-branch={i}
            className={cn(
              'transition-[stroke] duration-700 motion-reduce:transition-none',
              // Gold arrives with the glint, once it has run up to Roz
              state === withRoz ? 'stroke-gold-400 delay-700' : 'stroke-stone-400/60',
            )}
          />
        ))}
        {!reduced &&
          states.map((state, i) => (
            <path
              key={`${i}-${state}`}
              data-glint={i}
              pathLength={1}
              className={cn('crew-glint', state === 0 && 'crew-glint-down stroke-brand-600', state === withRoz && 'crew-glint-up stroke-gold-400')}
            />
          ))}
      </g>
    </svg>
  );
};
