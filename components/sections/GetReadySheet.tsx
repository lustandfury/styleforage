import { tripPieces, dinnerPieces } from '../../data/occasionPieces';
import { KeynotePieces } from './KeynotePieces';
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
    title: 'Which sounds most like you?',
    options: [
      { id: 'stage', label: "I'm on stage or on camera", phrase: "I'm often on stage or on camera" },
      { id: 'new-role', label: "I'm starting a new role", phrase: "I'm starting a new role" },
      { id: 'travel', label: 'I travel a lot for work', phrase: 'I travel a lot for work' },
      { id: 'changed', label: 'My body or life has changed', phrase: 'my body and life have changed lately' },
      { id: 'handled', label: "I'd rather not think about it", phrase: "I'd rather someone else just handled it" },
      { id: 'other', label: 'Something else', phrase: '' },
    ],
  },
  {
    id: 'when',
    title: "When's the next date that matters?",
    options: [
      { id: 'week', label: 'This week', phrase: 'the date is this week' },
      { id: 'month', label: 'Within a month', phrase: 'the date is within a month' },
      { id: 'months', label: 'In the next few months', phrase: 'the date is a few months away' },
      { id: 'none', label: 'No date yet', phrase: "there's no fixed date yet" },
    ],
  },
  {
    id: 'need',
    title: 'What do you need most?',
    options: [
      { id: 'occasion', label: 'One occasion or trip', phrase: '' },
      { id: 'fit', label: 'Pieces that actually fit', phrase: 'I need pieces that actually fit' },
      { id: 'everyday', label: 'A wardrobe that works every day', phrase: 'I need a wardrobe that works every day' },
      { id: 'year', label: 'Someone to keep me ready all year', phrase: 'I want someone to keep me ready all year' },
    ],
  },
];

export type Answers = Partial<Record<Question['id'] | 'priority' | 'piece', string>>;

const prompts = {
  travel: {
    question: 'What should your travel wardrobe do best?',
    choices: [
      ['Fit in a carry-on', 'Wear the navy trousers and red wool-cashmere knit on the flight. Pack your flat leather loafers for both client dinners and walking days.'],
      ['Go from day to dinner', 'Half-tuck the cherry-red crewneck into navy wide-leg trousers for dinner. Push the sleeves back and let the gold buckle on the loafers catch the light.'],
    ],
  },
  stage: {
    question: 'What matters most on stage?',
    choices: [
      ['Standing out on camera', 'Try an ivory double-breasted blazer over a chocolate cowl-neck top. Worn open, the pale lapels frame your face while the brown top and trousers read as one column on camera.'],
      ['Moving comfortably', 'Pleated chocolate trousers give you room to stride. Tuck in a draped top, leave the ivory blazer open and try the hem with your stage shoes. It should just clear the floor.'],
    ],
  },
  other: {
    question: 'What would make the outfit work for you?',
    choices: [
      ['Comfort through a long day', 'Start with the shoes you can wear for hours. Try the whole outfit sitting down, then add a layer you can take off without losing the shape.'],
      ['Feeling a little more dressed up', 'Keep a familiar silhouette and change one finish. A polished shoe or a textured jacket can dress up pieces you already reach for.'],
    ],
  },
};

function promptFor(occasion: string) {
  if (/\b(trip|travel|flight|vacation|packing|carry-on)\b/i.test(occasion)) return prompts.travel;
  if (/\b(keynote|stage|camera|speech|presentation|panel)\b/i.test(occasion)) return prompts.stage;
  return prompts.other;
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
  const [piece, setPiece] = useState('');
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Start fresh each time it opens; slide in on the next frame
  useEffect(() => {
    if (!open) return;
    setOccasion(request);
    setPiece('');
    setPriority('');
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
    if (open) panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  }, [open, step, shown]);

  const close = () => {
    setShown(false);
    window.setTimeout(onClose, 250);
  };

  if (!open) return null;

  const prompt = promptFor(occasion);
  const direction = prompt.choices.find(([label]) => label === priority)?.[1];
  const message = [`Hi Roz! Could you help me with this? ${occasion.trim()}`, `My priority is: ${priority}.`, piece.trim() && `I'd like to wear: ${piece.trim()}.`].filter(Boolean).join(' ');
  const title = ['What are you getting dressed for?', prompt.question, 'Your styling direction'][step];
  const button = 'w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-left font-medium text-stone-900 hover:border-stone-700 cursor-pointer';
  const primary = 'w-full rounded-full bg-brand px-4 py-3 font-semibold text-white cursor-pointer disabled:opacity-40';
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="get-ready-title">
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
          <textarea aria-label="Your occasion" value={occasion} maxLength={500} onChange={e => setOccasion(e.target.value)} className={button} placeholder="My first keynote, a trip to Milan…" />
          {['A keynote', 'A work trip', 'A dinner out'].map(item => <button type="button" key={item} className={button} onClick={() => { setOccasion(item); setStep(1); }}>{item}</button>)}
          <button className={primary} disabled={!occasion.trim()}>Continue</button>
        </form>}
        {step === 1 && <div className="space-y-4">
          <p className="text-stone-600 break-words">{occasion}</p>
          <label className="block text-sm">Anything you want to wear again? (optional)
            <input value={piece} onChange={e => setPiece(e.target.value)} maxLength={60} placeholder="My navy blazer" className={button + ' mt-2'} />
          </label>
          {prompt.choices.map(([label]) => <button className={button} key={label} onClick={() => { setPriority(label); setStep(2); }}>{label}</button>)}
        </div>}
        {step === 2 && <div className="space-y-4">
          <p className="rounded-2xl bg-white p-4 text-lg text-stone-900">{piece.trim() && <>Build around {piece.trim()}. </>}{direction}</p>
          {prompt === prompts.travel ? <KeynotePieces pieces={tripPieces} /> : prompt === prompts.stage ? <KeynotePieces /> : /dinner/i.test(occasion) && <KeynotePieces pieces={dinnerPieces} />}
          <p className="text-sm text-stone-700">{assistant ? 'Roz’s AI assistant answers the first text and gathers any missing details.' : 'Your text goes to Roz and her team.'} Roz reviews your first look, with pieces for your occasion and a note on why they work together.</p>
          <p className="text-sm text-stone-700">Your first look is free. You pay only if you choose the $95 Event Edit or join the membership.</p>
          <details className="text-sm"><summary className="cursor-pointer">Preview your message</summary><p className="mt-2 break-words">{message}</p></details>
          <button className={primary} onClick={() => onDone(message, { ...preset, priority, piece: piece.trim() }, occasion.trim())}>Ask Roz to finish this look</button>
        </div>}
      </div>
    </div>, document.body
  );
};
