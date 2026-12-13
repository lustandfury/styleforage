import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, X, ArrowLeft, MessageCircle } from 'lucide-react';

/**
 * Three quick taps before the text opens, in the spirit of Boardy's "Who are you looking to meet?" sheet.
 * The answers segment the client (who they are, how soon, how much to hand off) and are folded into the
 * text they send, so Roz's first reply can be specific instead of starting with questions.
 */

interface Option {
  id: string;
  label: string;
  /** How the choice reads inside the text message */
  phrase: string;
}

interface Question {
  id: 'who' | 'when' | 'scope';
  title: string;
  subtitle: string;
  options: Option[];
}

const QUESTIONS: Question[] = [
  {
    id: 'who',
    title: 'Which sounds most like you?',
    subtitle: 'So Roz knows where your wardrobe has to work.',
    options: [
      { id: 'stage', label: "I'm on stage or on camera", phrase: "I'm often on stage or on camera" },
      { id: 'new-role', label: "I'm starting a new role", phrase: "I'm starting a new role" },
      { id: 'travel', label: 'I travel a lot for work', phrase: 'I travel a lot for work' },
      { id: 'changed', label: 'My body or life has changed', phrase: 'my body and life have changed lately' },
      { id: 'other', label: 'Something else', phrase: '' },
    ],
  },
  {
    id: 'when',
    title: "When's the next date that matters?",
    subtitle: 'Roz plans backwards from it.',
    options: [
      { id: 'week', label: 'This week', phrase: 'the date is this week' },
      { id: 'month', label: 'Within a month', phrase: 'the date is within a month' },
      { id: 'months', label: 'In the next few months', phrase: 'the date is a few months away' },
      { id: 'none', label: 'No date yet', phrase: "there's no fixed date yet" },
    ],
  },
  {
    id: 'scope',
    title: 'How much would you like to hand off?',
    subtitle: 'Either way, it starts with a first look.',
    options: [
      { id: 'one', label: 'Just this occasion', phrase: "I'd love help with this one" },
      { id: 'year', label: 'My whole year', phrase: "I'd love help with my whole year" },
      { id: 'unsure', label: 'Not sure yet', phrase: "I'm not sure yet how much I'd hand off" },
    ],
  },
];

export type Answers = Partial<Record<Question['id'], string>>;

/** The text they'll send: their request, then the answers as one natural sentence. */
export function composeMessage(request: string, answers: Answers): string {
  const phrases = QUESTIONS.map((q) => q.options.find((o) => o.id === answers[q.id])?.phrase).filter(Boolean) as string[];
  const first = request.trim().replace(/[.!?]*$/, '.');
  if (!phrases.length) return `Hi Roz! ${first}`;
  const joined =
    phrases.length === 1
      ? phrases[0]
      : `${phrases.slice(0, -1).join(', ')}${phrases.length > 2 ? ',' : ''} and ${phrases[phrases.length - 1]}`;
  return `Hi Roz! ${first} ${joined.charAt(0).toUpperCase()}${joined.slice(1)}.`;
}

interface Props {
  open: boolean;
  request: string;
  onClose: () => void;
  /** Called with the finished text and the answers when they tap "Text Roz" */
  onDone: (message: string, answers: Answers) => void;
  /** Is the AI assistant answering texts yet? (Changes the expectation line.) */
  assistant?: boolean;
}

export const GetReadySheet: React.FC<Props> = ({ open, request, onClose, onDone, assistant = false }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [shown, setShown] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Start fresh each time it opens; slide in on the next frame
  useEffect(() => {
    if (!open) return;
    setStep(0);
    setAnswers({});
    const id = requestAnimationFrame(() => setShown(true));
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(id);
      document.body.style.overflow = prevOverflow;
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

  const total = QUESTIONS.length;
  const question = QUESTIONS[step];
  const message = composeMessage(request, answers);

  const choose = (q: Question, optionId: string) => {
    setAnswers((a) => ({ ...a, [q.id]: optionId }));
    setStep((s) => s + 1);
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="get-ready-title">
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className={`absolute inset-0 bg-stone-900/40 backdrop-blur-[2px] cursor-pointer transition-opacity duration-300 motion-reduce:transition-none ${shown ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        ref={panelRef}
        className={`relative w-full md:max-w-lg max-h-[92svh] overflow-y-auto bg-sand-50 rounded-t-[2rem] md:rounded-[2rem] shadow-2xl px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:p-8 transition-transform duration-300 ease-out motion-reduce:transition-none ${
          shown ? 'translate-y-0' : 'translate-y-full md:translate-y-8'
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-stone-300 md:hidden" aria-hidden />

        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-sage-600 text-white font-serif font-bold text-xl flex items-center justify-center flex-shrink-0" aria-hidden>
            R
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-900">Roz · Style Forage</p>
            <p className="text-sm text-stone-500">Your style team</p>
            <p className="mt-1 text-xs font-semibold tracking-[0.15em] text-stone-500 tabular-nums">
              {String(Math.min(step + 1, total)).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
          </div>
          <div className="flex items-center gap-1 -mr-2">
            {step > 0 && (
              <button type="button" onClick={() => setStep((s) => s - 1)} aria-label="Back" className="p-2 rounded-full text-stone-500 hover:text-stone-900 cursor-pointer">
                <ArrowLeft size={20} />
              </button>
            )}
            <button type="button" onClick={close} aria-label="Close" className="p-2 rounded-full text-stone-500 hover:text-stone-900 cursor-pointer">
              <X size={20} />
            </button>
          </div>
        </div>

        {question ? (
          <div key={question.id} className="mt-6 animate-fade-in">
            <h2 id="get-ready-title" className="font-serif font-bold text-[1.9rem] md:text-3xl leading-[1.15] text-stone-900" style={{ fontWeight: 700 }}>
              {question.title}
            </h2>
            <p className="mt-2 text-base text-stone-600">{question.subtitle}</p>
            <ul className="mt-6 space-y-3">
              {question.options.map((o, i) => {
                const selected = answers[question.id] === o.id;
                return (
                  <li key={o.id}>
                    <button
                      type="button"
                      data-autofocus={i === 0 ? '' : undefined}
                      onClick={() => choose(question, o.id)}
                      className={`w-full min-h-[3.75rem] px-5 rounded-2xl border bg-white text-left text-[17px] text-stone-900 flex items-center justify-between gap-3 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 ${
                        selected ? 'border-stone-900' : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <span>{o.label}</span>
                      <ChevronRight size={20} className="text-stone-400 flex-shrink-0" aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="mt-6 animate-fade-in">
            <h2 id="get-ready-title" className="font-serif font-bold text-[1.9rem] md:text-3xl leading-[1.15] text-stone-900" style={{ fontWeight: 700 }}>
              Here's your text to Roz.
            </h2>
            <p className="mt-2 text-base text-stone-600">Send it as is, or change anything in Messages.</p>
            <div className="mt-6 flex justify-end">
              <p className="max-w-[88%] rounded-3xl rounded-br-md bg-[#2f7ef6] text-white px-4 py-3 text-[16px] leading-snug">{message}</p>
            </div>
            <button
              type="button"
              data-autofocus=""
              onClick={() => onDone(message, answers)}
              className="mt-6 w-full h-14 rounded-full bg-stone-900 text-white text-base font-medium hover:bg-sage-700 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle size={18} />
              Text Roz
            </button>
            <p className="mt-3 text-center text-xs text-stone-500">
              {assistant ? 'Roz replies personally. Her AI assistant may ask a quick question first.' : 'Roz replies personally.'}
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};
