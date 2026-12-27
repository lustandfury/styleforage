import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Check, MessageCircle, X } from 'lucide-react';
import { cn } from '../../utils/cn';
import { getChosenPref } from '../../utils/imagePref';
import { Button } from '../ui/Button';
import { RozAvatar } from '../ui/RozAvatar';
import { Wordmark } from '../variants/FoilMark';
import './GetReadySheet.css';

interface Option {
  id: string;
  label: string;
  /** How the choice reads inside the text message. Empty = keep it off the text (it's already implied). */
  phrase: string;
}

interface Question {
  id: 'who' | 'when' | 'need';
  title: string;
  options: Option[];
}

/** Questions from earlier versions of the sheet, no longer asked: the admin inbox still labels old visits' answers with them */
export const QUESTIONS: Question[] = [
  {
    id: 'who',
    title: 'Which of these is closest to your life right now?',
    options: [
      { id: 'new-role', label: 'Stepping into a bigger role or room', phrase: "I'm stepping into a bigger role or room" },
      { id: 'stage', label: 'I’m in front of people: on stage, on camera, or presenting', phrase: "I'm often on stage, on camera, or presenting" },
      { id: 'travel', label: "I'm on planes and in hotels more than at home", phrase: "I'm on planes and in hotels more than at home" },
      { id: 'changed', label: 'My body or routine has changed and my clothes don’t fit', phrase: 'my body and routine have changed and my clothes don’t fit' },
      { id: 'handled', label: "I'm busy enough that I'd happily hand it off", phrase: "I'm busy enough that I'd happily hand it off" },
      { id: 'other', label: 'None of these', phrase: '' },
    ],
  },
  {
    id: 'when',
    title: 'When do you need to look sharp?',
    options: [
      { id: 'week', label: 'This week', phrase: 'the date is this week' },
      { id: 'month', label: 'Within a month', phrase: 'the date is within a month' },
      { id: 'months', label: 'In the next few months', phrase: 'the date is a few months away' },
      { id: 'none', label: 'No date yet', phrase: "there's no fixed date yet" },
    ],
  },
  {
    id: 'need',
    title: 'What would make this a win?',
    options: [
      { id: 'occasion', label: 'Walking in and knowing I look right', phrase: 'I want to walk in knowing I look right' },
      { id: 'everyday', label: 'Less decision-making every morning', phrase: 'I want less decision-making every morning' },
      { id: 'fit', label: 'Clothes that fit the way I do now', phrase: 'I need clothes that fit the way I do now' },
      { id: 'year', label: 'Being ready without scrambling', phrase: 'I want to be ready without scrambling' },
    ],
  },
];

export type Answers = Partial<Record<Question['id'] | 'date' | 'priority' | 'piece' | 'clothes', string>>;

/**
 * The one follow-up, by what's coming up. It asks how they want to come across (the site's positioning), not for a
 * clothing preference; ongoing help, trips and gifts ask what fits them instead. Each choice is its button label
 * (at most 60 characters, the limit in netlify/functions/lib/visit.ts) and the sentence it adds to the drafted note.
 */
interface Topic {
  question: string;
  choices: [label: string, sentence: string][];
  /** Leads their own words in the note, so any phrasing reads right after it */
  own: string;
  /** How the date is asked, and how its sentence in the note begins. `null`: not asked (several dates, not one) */
  when?: { question: string; lead: string } | null;
}

const WHEN = { question: 'When is it?', lead: 'It’s' };
/** What each choice adds to the date's sentence: "It’s this week." */
const DATES: [label: string, phrase: string | null][] = [
  ['Today or tomorrow', 'today or tomorrow'],
  ['This week', 'this week'],
  ['Within a month', 'within a month'],
  ['Later than that', 'in more than a month'],
  ['No date yet', null],
];

const COME_ACROSS = 'How do you want to come across?';
const OWN_COME_ACROSS = 'How I want to come across:';

const topics = {
  gift: {
    question: 'What should the gift say?',
    choices: [
      ['I know you well', 'It should show I know them well.'],
      ['Thank you', 'It should say thank you.'],
      ['Congratulations', 'It should say congratulations.'],
    ],
    own: 'What it should say:',
    when: { question: 'When do you need it?', lead: 'I need it' },
  },
  ongoing: {
    question: 'What would help most?',
    choices: [
      ['Not having to think about it every morning', 'What would help most is not having to think about it every morning.'],
      ['A wardrobe that matches where I’m headed', 'What would help most is a wardrobe that matches where I’m headed.'],
      ['Being ready before each date arrives', 'What would help most is being ready before each date arrives.'],
    ],
    own: 'What would help most:',
    when: null,
  },
  stage: {
    question: COME_ACROSS,
    choices: [
      ['Credible from the first minute', 'I want to come across as credible from the first minute.'],
      ['At ease with everyone watching', 'I want to look at ease with everyone watching.'],
      ['Like myself, and remembered for it', 'I want to come across like myself, and be remembered for it.'],
    ],
    own: OWN_COME_ACROSS,
  },
  meeting: {
    question: COME_ACROSS,
    choices: [
      ['Someone they trust right away', 'I want to come across as someone they trust right away.'],
      ['Like I belong at the table', 'I want to come across like I belong at the table.'],
      ['In charge, without being stiff', 'I want to come across as in charge, without being stiff.'],
    ],
    own: OWN_COME_ACROSS,
  },
  interview: {
    question: COME_ACROSS,
    choices: [
      ['Ready for the job already', 'I want to come across as ready for the job already.'],
      ['Confident, without overdoing it', 'I want to come across as confident, without overdoing it.'],
      ['Like myself, at my best', 'I want to come across like myself, at my best.'],
    ],
    own: OWN_COME_ACROSS,
  },
  newRole: {
    question: COME_ACROSS,
    choices: [
      ['Like I’ve always belonged there', 'I want to come across like I’ve always belonged there.'],
      ['In charge, and easy to talk to', 'I want to come across as in charge, and easy to talk to.'],
      ['Like myself, a step up', 'I want to come across like myself, a step up.'],
    ],
    own: OWN_COME_ACROSS,
    when: { question: 'When does it start?', lead: 'It starts' },
  },
  travel: {
    question: 'What would help most?',
    choices: [
      ['One bag that covers everything', 'What would help most is one bag that covers everything.'],
      ['Going from meetings to dinner without changing', 'What would help most is going from meetings to dinner without changing.'],
      ['Not having to plan any of it', 'What would help most is not having to plan any of it.'],
    ],
    own: 'What would help most:',
    when: { question: 'When do you leave?', lead: 'I leave' },
  },
  other: {
    question: COME_ACROSS,
    choices: [
      ['Confident and at ease', 'I want to come across as confident and at ease.'],
      ['Polished, without trying too hard', 'I want to come across as polished, without trying too hard.'],
      ['Like myself, at my best', 'I want to come across like myself, at my best.'],
    ],
    own: OWN_COME_ACROSS,
  },
} satisfies Record<string, Topic>;

/** First match wins, so the order matters: a TV interview is a stage moment, client meetings abroad are meetings */
const topicPatterns: [RegExp, Topic][] = [
  [/\b(gifts?|presents?)\b/i, topics.gift],
  [/\b(ongoing|calendar|membership|a few things)\b/i, topics.ongoing],
  [/\b(keynote|speaking|speech|(a|my|the) talk|panel|podcast|stage|camera|video|tv|television|presentation|presenting|headshots?|photo ?shoot)\b/i, topics.stage],
  [/\binterviews?\b/i, topics.interview],
  [/\b(new job|new role|first (day|week)|promotion|promoted)\b/i, topics.newRole],
  [/\b(board|meetings?|pitch|investors?|clients?|offsite)\b/i, topics.meeting],
  [/\b(trip|travel|travell?ing|flight|vacation|packing|carry-on)\b/i, topics.travel],
];

const topicFor = (occasion: string): Topic => topicPatterns.find(([pattern]) => pattern.test(occasion))?.[1] ?? topics.other;

/** Their own words already say when, so it isn't asked again ("a panel on March 3", "dinner next Friday") */
const SAYS_WHEN = /\b(today|tonight|tomorrow|(this|next) (week|weekend|month|year|spring|summer|fall|autumn|winter)|(mon|tues|wednes|thurs|fri|satur|sun)day|(jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec)[a-z]*\.? \d|\d(st|nd|rd|th)?( of)? (jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec)|in (an?|two|three|four|five|six|\d+) (days?|weeks?|months?))/i;
const whenFor = (occasion: string) => {
  const { when = WHEN } = topicFor(occasion) as Topic;
  return SAYS_WHEN.test(occasion) ? null : when;
};

const OCCASIONS = ['A talk, a panel or a podcast', 'An interview', 'A board or client meeting', 'A few things in the months ahead', 'A gift for someone', 'A new role'];

interface Props {
  open: boolean;
  request: string;
  onClose: () => void;
  /** Called with the finished text and the answers when they tap "Text Style Forage" */
  onDone: (message: string, answers: Answers, occasion: string) => void;
  /** Answers already known (e.g. "what do you need most" from the membership card): those questions are skipped */
  preset?: Answers;
}

type Step = 'occasion' | 'date' | 'priority' | 'note';
/** How long a chosen answer shows its tick before the screen moves on */
const PICK_MS = 220;
/** How long a screen takes to leave (.is-leaving in GetReadySheet.css) */
const LEAVE_MS = 200;
/** How long the whole thing takes to fade out */
const CLOSE_MS = 300;

const stillMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Lines arrive one after another */
const line = (i: number) => ({ '--i': i }) as React.CSSProperties;
const endSentence = (text: string) => text.replace(/[.!?]?$/, (end) => end || '.');

const row = 'group flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border px-5 py-3.5 text-left text-[16px] font-medium leading-snug text-stone-900 transition-colors duration-200';
const rowRest = 'border-stone-300 bg-white hover:border-stone-700';
const rowChosen = 'border-brand-600 bg-brand-50';

/** The row that opens a text box reads the same on every question */
const OWN_LABEL = 'Something else';

/** One screen of answers: a tap picks one and moves on; the last row opens a box for their own words */
const Choices: React.FC<{
  options: string[];
  chosen: string;
  onPick: (label: string) => void;
  own: string;
  onOwn: (value: string) => void;
  onOwnSubmit: () => void;
  maxLength: number;
  placeholder?: string;
}> = ({ options, chosen, onPick, own, onOwn, onOwnSubmit, maxLength, placeholder }) => {
  const [ownOpen, setOwnOpen] = useState(own.trim() !== '');
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="mt-8 space-y-3">
      {options.map((label, i) => {
        const on = !ownOpen && label === chosen;
        return (
          <div key={label} className="quiz-in" style={line(i + 1)}>
            <button type="button" aria-pressed={on} className={cn(row, on ? rowChosen : rowRest)} onClick={() => { setOwnOpen(false); onPick(label); }}>
              {label}
              {on
                ? <Check size={20} aria-hidden className="shrink-0 text-brand-600" />
                : <ArrowRight size={20} aria-hidden className="shrink-0 text-stone-500 transition-[translate,color] duration-200 group-hover:translate-x-1 group-hover:text-brand-600 motion-reduce:group-hover:translate-x-0" />}
            </button>
          </div>
        );
      })}
      <div className="quiz-in" style={line(options.length + 1)}>
        <button
          type="button"
          aria-expanded={ownOpen}
          aria-controls="get-ready-own"
          className={cn(row, ownOpen ? rowChosen : rowRest)}
          onClick={() => {
            const next = !ownOpen;
            setOwnOpen(next);
            // Straight away, inside the tap, or phones don't bring up the keyboard
            if (next) input.current?.focus({ preventScroll: true });
          }}
        >
          {OWN_LABEL}
          <ArrowRight size={20} aria-hidden className={cn('shrink-0 transition-[rotate,color] duration-300 motion-reduce:transition-none', ownOpen ? 'rotate-90 text-brand-600' : 'text-stone-500 group-hover:text-brand-600')} />
        </button>
        <div
          id="get-ready-own"
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none',
            ownOpen ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0',
          )}
          aria-hidden={!ownOpen}
        >
          {/* The margins leave room for the focus ring, which this box would otherwise clip */}
          <form className="-mx-1 min-h-0 overflow-hidden px-1" onSubmit={(e) => { e.preventDefault(); if (own.trim()) onOwnSubmit(); }}>
            <input
              ref={input}
              aria-label={OWN_LABEL}
              value={own}
              maxLength={maxLength}
              tabIndex={ownOpen ? undefined : -1}
              onChange={(e) => onOwn(e.target.value)}
              placeholder={placeholder}
              className="mt-3 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-[16px] text-stone-900 placeholder:text-stone-500 hover:border-stone-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/25"
            />
            <Button type="submit" size="xl" fullWidth className="mt-3 mb-1" disabled={!own.trim()} tabIndex={ownOpen ? undefined : -1}>Continue</Button>
          </form>
        </div>
      </div>
    </div>
  );
};

/**
 * The questions before a text to Roz, full screen: one question at a time, a tap moves on, and the last screen is the
 * drafted note. Its pattern is in docs/design-system.md, "The questions". Change both together.
 */
export const GetReadySheet: React.FC<Props> = ({ open, request, onClose, onDone, preset }) => {
  const [occasion, setOccasion] = useState('');
  const [ownOccasion, setOwnOccasion] = useState('');
  const [date, setDate] = useState('');
  const [ownDate, setOwnDate] = useState('');
  const [priority, setPriority] = useState('');
  const [ownPriority, setOwnPriority] = useState('');
  const [messageDraft, setMessageDraft] = useState('');
  const [step, setStep] = useState<Step>('occasion');
  const [dir, setDir] = useState<1 | -1>(1);
  const [leaving, setLeaving] = useState(false);
  // Stays on the page while it fades out
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const topBar = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const timers = useRef<number[]>([]);
  const moving = useRef(false);
  const latestClose = useRef(onClose);
  latestClose.current = onClose;

  const stopTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    moving.current = false;
  };
  useEffect(() => stopTimers, []);

  // Start fresh each time it opens, then fade in; fade out before leaving the page
  useLayoutEffect(() => {
    if (!open) {
      setShown(false);
      const t = window.setTimeout(() => setMounted(false), CLOSE_MS);
      return () => window.clearTimeout(t);
    }
    const about = request.trim();
    setOccasion(about);
    setOwnOccasion(OCCASIONS.includes(about) ? '' : about);
    setDate('');
    setOwnDate('');
    setPriority('');
    setOwnPriority('');
    setMessageDraft('');
    setStep(!about ? 'occasion' : whenFor(about) ? 'date' : 'priority');
    setDir(1);
    setLeaving(false);
    setMounted(true);
    // Two frames, so it is painted transparent once and has something to fade from
    let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => setShown(true)); });
    return () => {
      cancelAnimationFrame(id);
      stopTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The page behind stays put. On <html>, not <body>, as in MenuOverlay; the padding stands in for the scrollbar
  useLayoutEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    return () => { Object.assign(root.style, before); };
  }, [open]);

  // A phone's keyboard covers the page without resizing it, and iPhones also slide the page up behind it. So while it is
  // open the panel takes just the part of the screen left above it, and the box being written in, with its button, is
  // scrolled into that part: when the keyboard arrives, and as the box unfolds
  useLayoutEffect(() => {
    const el = panel.current;
    if (!open || !mounted || !el || !content.current) return;
    const view = window.visualViewport;
    const reveal = () => {
      const field = document.activeElement;
      if (!field?.matches('input, textarea') || !el.contains(field)) return;
      const bottom = el.getBoundingClientRect().bottom;
      const hidden = (field.closest('form') ?? field).getBoundingClientRect().bottom + 16 - bottom;
      // Never so far that the box itself goes under the top bar (a phone on its side has little room left)
      const room = field.getBoundingClientRect().top - (topBar.current?.getBoundingClientRect().bottom ?? 0) - 12;
      const by = Math.min(hidden, room);
      if (by > 0) el.scrollBy({ top: by, behavior: 'instant' });
    };
    const fit = () => {
      // Not when pinch-zoomed: the visible part is then a magnified piece of the page, not what the keyboard left
      const keyboard = !!view && Math.abs(view.scale - 1) < 0.01 && document.documentElement.clientHeight - view.height > 100;
      el.style.top = keyboard ? `${view.offsetTop}px` : '';
      el.style.bottom = keyboard ? 'auto' : '';
      el.style.height = keyboard ? `${view.height}px` : '';
    };
    const onResize = () => { fit(); reveal(); };
    onResize();
    view?.addEventListener('resize', onResize);
    view?.addEventListener('scroll', fit);
    const unfolding = new ResizeObserver(reveal);
    unfolding.observe(content.current);
    return () => {
      view?.removeEventListener('resize', onResize);
      view?.removeEventListener('scroll', fit);
      unfolding.disconnect();
    };
  }, [open, mounted]);

  // Escape closes, Tab stays inside, and focus goes back to where it was
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') latestClose.current();
      if (e.key !== 'Tab' || !panel.current) return;
      const stops = [...panel.current.querySelectorAll<HTMLElement>('button:not(:disabled), input, textarea')].filter((el) => el.tabIndex >= 0);
      const [first, last] = [stops[0], stops[stops.length - 1]];
      const at = document.activeElement;
      const outside = !panel.current.contains(at);
      if (outside || (e.shiftKey ? at === first || at === heading.current : at === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      // Unless the next step (the number to text) has already taken it
      const at = document.activeElement;
      if (opener?.isConnected && (!at || at === document.body || panel.current?.contains(at))) opener.focus({ preventScroll: true });
    };
  }, [open]);

  // Each screen starts at its top with focus on its question, so screen readers say it. Never on a text box: on a
  // phone the keyboard would jump up in the middle of the change
  useEffect(() => {
    if (!open || !mounted) return;
    panel.current?.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [open, mounted, step]);

  if (!mounted) return null;

  const topic: Topic = topicFor(occasion);
  const when = whenFor(occasion);
  /** The screens for what's coming up. Until that's known, count the date in, as most have one */
  const steps: Step[] = when ? ['occasion', 'date', 'priority', 'note'] : ['occasion', 'priority', 'note'];
  const at = steps.indexOf(step);

  /** Let this screen leave, then bring the next one in. Taps during the change are ignored. */
  const go = (next: Step, wait = 0, back = false) => {
    if (moving.current) return;
    moving.current = true;
    const still = stillMotion();
    const later = (run: () => void, ms: number) => timers.current.push(window.setTimeout(run, ms));
    later(() => {
      setDir(back ? -1 : 1);
      setLeaving(true);
      later(() => {
        setStep(next);
        setLeaving(false);
        moving.current = false;
      }, still ? 0 : LEAVE_MS);
    }, wait);
  };

  /** The date's sentence in the note */
  const dateSentence = () => {
    if (!when || !date) return '';
    const known = DATES.find(([label]) => label === date);
    if (!known) return `When: ${endSentence(date)} `;
    return known[1] ? `${when.lead} ${known[1]}. ` : 'There’s no date yet. ';
  };
  // Woman or man, if they told the site: the clothes, which is all Roz needs from it. Not for a gift, which is for someone else
  const pref = topic === topics.gift ? null : getChosenPref();
  const clothes = pref && (pref === 'men' ? 'menswear' : 'womenswear');
  /** The drafted note: what's coming up, when, then the choice's sentence and whose clothes */
  const composeMessage = (detail: string) => {
    const about = occasion.trim();
    // "A new role" reads as something to help with; a full sentence stands as they wrote it
    const opening = /^(an?|my|our|the)\b/i.test(about) && !/[.!?]/.test(about)
      ? `I’d like help with ${about[0].toLowerCase()}${about.slice(1)}.`
      : endSentence(about);
    return `Hi Roz! ${opening} ${dateSentence()}${detail}${clothes ? ` I’m looking for ${clothes}.` : ''}`;
  };
  const pickOccasion = (value: string, wait = 0) => {
    if (moving.current) return;
    if (value !== occasion) { setDate(''); setOwnDate(''); setPriority(''); setOwnPriority(''); }
    setOccasion(value);
    go(whenFor(value) ? 'date' : 'priority', wait);
  };
  const pickDate = (value: string, wait = 0) => {
    if (moving.current) return;
    setDate(value);
    go('priority', wait);
  };
  const pickPriority = (label: string, sentence: string, wait = 0) => {
    if (moving.current) return;
    setPriority(label);
    setMessageDraft(composeMessage(sentence));
    go('note', wait);
  };

  const title = { occasion: 'What’s coming up?', date: when?.question, priority: topic.question, note: 'Your note to Roz' }[step];
  const iconButton = 'grid h-11 w-11 cursor-pointer place-items-center rounded-full transition-[background-color,opacity] duration-200 hover:bg-stone-900/[0.05]';

  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="get-ready-title"
      className={cn(
        // The white shadow covers the page around the panel while a keyboard makes it shorter
        'fixed inset-0 z-[100] flex flex-col overflow-y-auto overscroll-contain bg-white text-stone-900 shadow-[0_0_0_100vmax_white] transition-opacity duration-300 ease-out motion-reduce:transition-none',
        shown ? 'opacity-100' : 'opacity-0',
        !open && 'pointer-events-none',
      )}
    >
      <div ref={topBar} className="sticky top-0 z-10 shrink-0 bg-white">
        <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center px-3 sm:px-6 md:h-20">
          <button
            type="button"
            aria-label="Back"
            aria-hidden={at === 0}
            tabIndex={at === 0 ? -1 : undefined}
            onClick={() => go(steps[at - 1], 0, true)}
            className={cn(iconButton, at === 0 && 'pointer-events-none opacity-0')}
          >
            <ArrowLeft size={22} aria-hidden />
          </button>
          <span className="font-serif text-[1.15rem] font-semibold uppercase tracking-[0.14em] sm:text-[1.35rem]"><Wordmark hand={false} /></span>
          <button type="button" aria-label="Close" onClick={onClose} className={cn(iconButton, 'justify-self-end')}>
            <X size={22} aria-hidden />
          </button>
        </div>
        <div
          role="progressbar"
          aria-label="Progress"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={at + 1}
          aria-valuetext={`Step ${at + 1} of ${steps.length}`}
          className="h-[3px] overflow-hidden bg-brand-100"
        >
          <div
            className="h-full origin-left bg-brand transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
            style={{ transform: `scaleX(${(at + 1) / steps.length})` }}
          />
        </div>
      </div>

      {/* overflow-x-clip: the lines come in from the side */}
      <div ref={content} className="flex-[1_0_auto] overflow-x-clip px-5 pt-8 pb-[calc(2.5rem+env(safe-area-inset-bottom))] sm:px-8 md:pt-[clamp(2.5rem,9vh,6rem)]">
        <div key={step} className={cn('quiz-step mx-auto w-full max-w-[560px]', leaving && 'is-leaving')} style={{ '--dir': dir } as React.CSSProperties}>
          <div className="quiz-in" style={line(0)}>
            <h2 ref={heading} id="get-ready-title" tabIndex={-1} className="text-balance font-serif text-[clamp(2.1rem,8vw,3rem)] font-semibold leading-[1.05] outline-none">{title}</h2>
            {(step === 'date' || step === 'priority') && <p className="mt-3 break-words text-[15px] leading-snug text-stone-600">{occasion}</p>}
          </div>

          {step === 'occasion' && (
            <Choices
              options={OCCASIONS}
              chosen={occasion}
              onPick={(label) => { setOwnOccasion(''); pickOccasion(label, PICK_MS); }}
              own={ownOccasion}
              onOwn={setOwnOccasion}
              onOwnSubmit={() => pickOccasion(ownOccasion.trim())}
              maxLength={500}
              placeholder="A dinner, a trip, a photo shoot"
            />
          )}

          {step === 'date' && (
            <Choices
              options={DATES.map(([label]) => label)}
              chosen={date}
              onPick={(label) => { setOwnDate(''); pickDate(label, PICK_MS); }}
              own={ownDate}
              onOwn={setOwnDate}
              onOwnSubmit={() => pickDate(ownDate.trim())}
              maxLength={60}
              placeholder="March 14, or early spring"
            />
          )}

          {step === 'priority' && (
            <Choices
              options={topic.choices.map(([label]) => label)}
              chosen={priority}
              onPick={(label) => { setOwnPriority(''); pickPriority(label, topic.choices.find(([l]) => l === label)![1], PICK_MS); }}
              own={ownPriority}
              onOwn={setOwnPriority}
              onOwnSubmit={() => pickPriority(ownPriority.trim(), `${topic.own} ${endSentence(ownPriority.trim())}`)}
              maxLength={120}
            />
          )}

          {step === 'note' && (
            <>
              <div className="quiz-in mt-5 flex items-center gap-3" style={line(1)}>
                <RozAvatar className="h-10 w-10" />
                <p className="text-[15px] leading-relaxed text-stone-700">The note below says what’s coming up. You’ll hear how Roz would approach it before you pay anything.</p>
              </div>
              <label className="quiz-in mt-8 block text-[14px] font-semibold" style={line(2)}>
                Change anything you like
                <textarea
                  aria-label="Message to Style Forage"
                  value={messageDraft}
                  maxLength={700}
                  onChange={(e) => setMessageDraft(e.target.value)}
                  className="mt-2 block min-h-40 w-full rounded-2xl border border-stone-300 bg-white p-4 text-[16px] font-normal leading-relaxed hover:border-stone-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/25"
                />
              </label>
              <div className="quiz-in mt-4" style={line(3)}>
                <Button size="xl" fullWidth disabled={!messageDraft.trim()} onClick={() => onDone(messageDraft.trim(), { ...preset, date: when ? date : '', priority, clothes: clothes ?? '' }, occasion.trim())}>
                  <MessageCircle size={18} aria-hidden />
                  Text Style Forage
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};
