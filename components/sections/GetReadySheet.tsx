import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowLeft } from 'lucide-react';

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

export type Answers = Partial<Record<Question['id'] | 'priority' | 'piece', string>>;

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
}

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
  },
  ongoing: {
    question: 'What would help most?',
    choices: [
      ['Not having to think about it every morning', 'What would help most is not having to think about it every morning.'],
      ['A wardrobe that matches where I’m headed', 'What would help most is a wardrobe that matches where I’m headed.'],
      ['Being ready before each date arrives', 'What would help most is being ready before each date arrives.'],
    ],
    own: 'What would help most:',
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
  },
  travel: {
    question: 'What would help most?',
    choices: [
      ['One bag that covers everything', 'What would help most is one bag that covers everything.'],
      ['Going from meetings to dinner without changing', 'What would help most is going from meetings to dinner without changing.'],
      ['Not having to plan any of it', 'What would help most is not having to plan any of it.'],
    ],
    own: 'What would help most:',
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

const OCCASIONS = ['A talk, a panel or a podcast', 'An interview', 'A new role', 'A board or client meeting', 'A few things in the months ahead', 'A gift for someone'];

interface Props {
  open: boolean;
  request: string;
  onClose: () => void;
  /** Called with the finished text and the answers when they tap "Text Style Forage" */
  onDone: (message: string, answers: Answers, occasion: string) => void;
  /** Is the AI assistant answering texts yet? (Changes the expectation line.) */
  assistant?: boolean;
  /** Answers already known (e.g. "what do you need most" from the membership card): those questions are skipped */
  preset?: Answers;
}

export const GetReadySheet: React.FC<Props> = ({ open, request, onClose, onDone, assistant = false, preset }) => {
  const [occasion, setOccasion] = useState('');
  const [priority, setPriority] = useState('');
  const [customPriority, setCustomPriority] = useState('');
  const [messageDraft, setMessageDraft] = useState('');
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Start fresh each time it opens; slide in on the next frame
  useEffect(() => {
    if (!open) return;
    setOccasion(request);
    setCustomPriority('');
    setPriority('');
    setMessageDraft('');
    setStep(request.trim() ? 1 : 0);
    const id = requestAnimationFrame(() => setShown(true));
    const scrollY = window.scrollY;
    const body = document.body.style;
    const prev = { position: body.position, top: body.top, left: body.left, right: body.right, width: body.width, overflow: body.overflow };
    Object.assign(body, { position: 'fixed', top: `-${scrollY}px`, left: '0', right: '0', width: '100%', overflow: 'hidden' });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(id);
      Object.assign(body, prev);
      // Put the page back exactly where it was (instantly, not with the site's smooth scrolling)
      const html = document.documentElement;
      const prevBehavior = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      window.scrollTo(0, scrollY);
      html.style.scrollBehavior = prevBehavior;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Move focus into the sheet on each step, for keyboard and screen reader users
  useEffect(() => {
    if (!open) return;
    const target = step === 2
      ? panelRef.current?.querySelector<HTMLTextAreaElement>('textarea[aria-label="Message to Style Forage"]')
      : panelRef.current?.querySelector<HTMLElement>('[data-autofocus]');
    target?.focus();
  }, [open, step, shown]);

  const close = () => {
    setShown(false);
    window.setTimeout(onClose, 250);
  };

  if (!open) return null;

  const topic = topicFor(occasion);
  /** The drafted note: what's coming up, then the choice's sentence */
  const composeMessage = (detail: string) => {
    const about = occasion.trim();
    // "A new role" reads as something to help with; a full sentence stands as they wrote it
    const opening = /^(an?|my|our|the)\b/i.test(about) && !/[.!?]/.test(about)
      ? `I’d like help with ${about[0].toLowerCase()}${about.slice(1)}.`
      : about.replace(/[.!?]?$/, (end) => end || '.');
    return `Hi Roz! ${opening} ${detail}`;
  };
  const choose = (label: string, sentence: string) => {
    setPriority(label);
    setMessageDraft(composeMessage(sentence));
    setStep(2);
  };
  const ownWords = customPriority.trim();
  const title = ['What’s coming up?', topic.question, 'Your note to Roz'][step];
  const button = 'w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-left font-medium text-stone-900 hover:border-stone-700 transition-colors duration-200 cursor-pointer';
  const primary = 'w-full rounded-full bg-brand px-4 py-3 font-semibold text-white transition-colors duration-200 hover:bg-brand-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-brand';
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="get-ready-title">
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className={`absolute inset-0 touch-none bg-stone-900/40 backdrop-blur-[2px] cursor-pointer transition-opacity duration-300 motion-reduce:transition-none ${shown ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        ref={panelRef}
        className={`relative w-full md:max-w-lg max-h-[92svh] overflow-y-auto overscroll-contain bg-sand-50 rounded-t-[2rem] md:rounded-[2rem] shadow-2xl px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:p-8 transition-transform duration-300 ease-out motion-reduce:transition-none ${
          shown ? 'translate-y-0' : 'translate-y-full md:translate-y-8'
        }`}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-stone-300 md:hidden" aria-hidden />

        <div className="flex items-center justify-between mb-5">
          <span className="text-sm font-semibold">Style Forage</span>
          <div className="flex gap-2">
            {step > 0 && <button aria-label="Back" onClick={() => setStep(step - 1)} className="p-2 cursor-pointer"><ArrowLeft size={20} /></button>}
            <button aria-label="Close" onClick={close} className="p-2 cursor-pointer"><X size={20} /></button>
          </div>
        </div>
        <h2 id="get-ready-title" tabIndex={-1} data-autofocus="" className="font-serif text-3xl text-stone-900 mb-5">{title}</h2>
        {step === 0 && <form className="space-y-4" onSubmit={e => { e.preventDefault(); if (occasion.trim()) setStep(1); }}>
          {OCCASIONS.map(item => <button type="button" key={item} className={button} onClick={() => { setOccasion(item); setStep(1); }}>{item}</button>)}
          <label className="block text-sm font-medium text-stone-800">
            Something else
            <input
              aria-label="Something else coming up"
              value={occasion}
              maxLength={500}
              onChange={event => setOccasion(event.target.value)}
              placeholder="A dinner, a trip, a photo shoot"
              className={button + ' mt-2'}
            />
          </label>
          <button className={primary} disabled={!occasion.trim()}>Continue</button>
        </form>}
        {step === 1 && <div className="space-y-4">
          <p className="text-stone-600 break-words">{occasion}</p>
          {topic.choices.map(([label, sentence]) => <button type="button" className={button} key={label} onClick={() => choose(label, sentence)}>{label}</button>)}
          <form className="space-y-4" onSubmit={e => { e.preventDefault(); if (ownWords) choose(ownWords, `${topic.own} ${ownWords.replace(/[.!?]?$/, (end) => end || '.')}`); }}>
            <label className="block text-sm font-medium text-stone-800">
              In your own words
              <input value={customPriority} maxLength={120} onChange={event => setCustomPriority(event.target.value)} className={button + ' mt-2'} />
            </label>
            <button className={primary} disabled={!ownWords}>Continue</button>
          </form>
        </div>}
        {step === 2 && <div className="space-y-4">
          <p className="text-sm text-stone-700">You’ll hear how Roz would approach it first. Nothing goes ahead until you say so.</p>
          <label className="block text-sm font-medium text-stone-800">
            Change anything you like
            <textarea
              aria-label="Message to Style Forage"
              value={messageDraft}
              maxLength={700}
              onChange={event => setMessageDraft(event.target.value)}
              className="mt-2 min-h-28 w-full rounded-2xl border border-stone-300 bg-white p-4 text-base font-normal leading-relaxed text-stone-900 focus:outline-none focus:ring-2 focus:ring-brand-600"
            />
          </label>
          <button className={primary} disabled={!messageDraft.trim()} onClick={() => onDone(messageDraft.trim(), { ...preset, priority }, occasion.trim())}>Text Style Forage</button>
        </div>}
      </div>
    </div>, document.body
  );
};
