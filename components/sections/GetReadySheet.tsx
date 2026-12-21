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

const preferences = {
  gift: {
    question: 'What matters most in the gift?',
    choices: ['Something they’ll use often', 'A personal surprise'],
  },
  newJob: {
    question: 'What matters most on your first day?',
    choices: ['Feel polished and like myself', 'Stay comfortable all day'],
  },
  travel: {
    question: 'What matters most for this look?',
    choices: ['Easy to pack', 'From day to dinner'],
  },
  stage: {
    question: 'What matters most for this look?',
    choices: ['Confident on camera', 'Comfortable to move in'],
  },
  other: {
    question: 'What matters most for this look?',
    choices: ['Comfort all day', 'A little more polished'],
  },
};

/** How each preset choice reads in the drafted text (a bare "My priority is …" doesn't fit every label) */
const choiceSentences: Record<string, string> = {
  'Something they’ll use often': 'I’d like it to be something they’ll use often.',
  'A personal surprise': 'I’d like it to be a personal surprise.',
  'Feel polished and like myself': 'I want to feel polished and like myself.',
  'Easy to pack': 'My priority is a look that’s easy to pack.',
  'From day to dinner': 'My priority is a look that goes from day to dinner.',
  'Confident on camera': 'My priority is feeling confident on camera.',
  'Comfortable to move in': 'My priority is being comfortable to move in.',
  'A little more polished': 'My priority is being a little more polished.',
};

function preferencesFor(occasion: string) {
  if (/\b(gift|present)\b/i.test(occasion)) return preferences.gift;
  if (/\b(new job|new role|first day)\b/i.test(occasion)) return preferences.newJob;
  if (/\b(trip|travel|flight|vacation|packing|carry-on)\b/i.test(occasion)) return preferences.travel;
  if (/\b(keynote|public speaking|stage|camera|speech|presentation|panel)\b/i.test(occasion)) return preferences.stage;
  return preferences.other;
}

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

  const preference = preferencesFor(occasion);
  const messageOccasion = /^a\b/i.test(occasion.trim())
    ? occasion.trim().replace(/^a/i, 'a')
    : occasion.trim();
  const isGift = /\b(gift|present)\b/i.test(occasion);
  const composeMessage = (selectedPriority: string) => {
    const detail = choiceSentences[selectedPriority]
      ?? (/comfort/i.test(selectedPriority)
        ? 'I need a look I can wear comfortably all day.'
        : `My priority is ${selectedPriority.toLowerCase()}.`);
    const opening = /^a /i.test(messageOccasion)
      ? `I’d like help with ${messageOccasion}.`
      : messageOccasion.replace(/[.!?]?$/, '.');
    return `Hi Roz! ${opening} ${detail}`;
  };
  const title = ['What are you getting dressed for?', preference.question, 'Your note for Style Forage'][step];
  const button = 'w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-left font-medium text-stone-900 hover:border-stone-700 cursor-pointer';
  const primary = 'w-full rounded-full bg-brand px-4 py-3 font-semibold text-white cursor-pointer disabled:opacity-40';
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
          {['A public speaking event', 'A trip abroad', 'A gift for someone', 'A new job'].map(item => <button type="button" key={item} className={button} onClick={() => { setOccasion(item); setStep(1); }}>{item}</button>)}
          <label className="block text-sm font-medium text-stone-800">
            Other
            <input
              aria-label="Other occasion"
              value={occasion}
              maxLength={500}
              onChange={event => setOccasion(event.target.value)}
              placeholder="Tell us what you’re getting dressed for"
              className={button + ' mt-2'}
            />
          </label>
          <button className={primary} disabled={!occasion.trim()}>Continue</button>
        </form>}
        {step === 1 && <div className="space-y-4">
          <p className="ph-no-capture text-stone-600 break-words">{occasion}</p>
          {preference.choices.map(label => <button className={button} key={label} onClick={() => { setPriority(label); setMessageDraft(composeMessage(label)); setStep(2); }}>{label}</button>)}
          <label className="block text-sm font-medium text-stone-800">
            Other
            <input value={customPriority} maxLength={120} onChange={event => setCustomPriority(event.target.value)} placeholder="Tell us what matters most" className={button + ' mt-2'} />
          </label>
          <button type="button" className={primary} disabled={!customPriority.trim()} onClick={() => { setPriority(customPriority.trim()); setMessageDraft(composeMessage(customPriority.trim())); setStep(2); }}>Continue with my answer</button>
        </div>}
        {step === 2 && <div className="space-y-4">
          <div className="rounded-2xl bg-white p-4 text-stone-800 space-y-2">
            <p className="ph-no-capture"><span className="font-semibold">{isGift ? 'Gift request' : 'Occasion'}</span> · {occasion}</p>
            <p><span className="font-semibold">Your priority</span> · {priority}</p>
          </div>
          <p className="text-sm text-stone-700">Your first text is free. Roz confirms the scope and timing before sending a payment link.</p>
          <label className="block text-sm font-medium text-stone-800">
            Edit your message to Style Forage
            <textarea
              aria-label="Message to Style Forage"
              value={messageDraft}
              maxLength={700}
              onChange={event => setMessageDraft(event.target.value)}
              className="mt-2 min-h-28 w-full rounded-2xl border border-stone-300 bg-white p-4 text-base font-normal leading-relaxed text-stone-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </label>
          <button className={primary} disabled={!messageDraft.trim()} onClick={() => onDone(messageDraft.trim(), { ...preset, priority }, occasion.trim())}>Text Style Forage with my preferences</button>
        </div>}
      </div>
    </div>, document.body
  );
};
