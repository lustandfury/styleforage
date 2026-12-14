import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, X, ArrowLeft, MessageCircle } from 'lucide-react';

/**
 * Three quick taps before the text opens, in the spirit of Boardy's "Who are you looking to meet?" sheet.
 * The answers segment the client (who they are, how soon, what they need most) and are folded into the
 * text they send, so Roz's first reply can be specific instead of starting with questions.
 */

interface Option {
  id: string;
  label: string;
  /** How the choice reads inside the text message */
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
      { id: 'occasion', label: 'The right look for one occasion', phrase: 'what I need most is the right look for this occasion' },
      { id: 'fit', label: 'Pieces that actually fit', phrase: 'what I need most is pieces that actually fit' },
      { id: 'everyday', label: 'A wardrobe that works every day', phrase: 'what I need most is a wardrobe that works every day' },
      { id: 'year', label: 'Someone to keep me ready all year', phrase: 'what I need most is someone to keep me ready all year' },
    ],
  },
];

export type Answers = Partial<Record<Question['id'], string>>;

/**
 * Their request in their own voice, as a first-person ask: "Help me get ready for …" (how the box and the
 * cards phrase it) becomes "I need help getting ready for …". Anything they typed another way is left alone.
 */
function asAsk(request: string): string {
  const r = request.trim().replace(/[.!?]*$/, '.');
  if (/^help me get ready for /i.test(r)) return r.replace(/^help me get ready for /i, 'I need help getting ready for ');
  if (/^help me look /i.test(r)) return r.replace(/^help me look /i, 'I need help looking ');
  // Typed straight after the box's "Help me get ready for …" placeholder: "my sister's wedding in May"
  if (/^[a-z]/.test(r) && !/^i\b/.test(r)) return `I need help getting ready for ${r}`;
  return r.charAt(0).toUpperCase() + r.slice(1);
}

/** The text they'll send: a hello to Roz, their request, then the answers as one natural sentence. */
export function composeMessage(request: string, answers: Answers): string {
  const phrases = QUESTIONS.map((q) => q.options.find((o) => o.id === answers[q.id])?.phrase).filter(Boolean) as string[];
  const first = asAsk(request);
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
  /** Called with the finished text and the answers when they tap "Text Style Forage" */
  onDone: (message: string, answers: Answers) => void;
  /** Is the AI assistant answering texts yet? (Changes the expectation line.) */
  assistant?: boolean;
  /** Answers already known (e.g. "what do you need most" from the membership card): those questions are skipped */
  preset?: Answers;
}

export const GetReadySheet: React.FC<Props> = ({ open, request, onClose, onDone, assistant = false, preset }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [shown, setShown] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Start fresh each time it opens; slide in on the next frame
  useEffect(() => {
    if (!open) return;
    setStep(0);
    setAnswers(preset ?? {});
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

  const remaining = QUESTIONS.filter((q) => !preset?.[q.id]);
  const total = remaining.length;
  const question = remaining[step];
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
        className={`absolute inset-0 touch-none bg-stone-900/40 backdrop-blur-[2px] cursor-pointer transition-opacity duration-300 motion-reduce:transition-none ${shown ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        ref={panelRef}
        className={`relative w-full md:max-w-lg max-h-[92svh] overflow-y-auto overscroll-contain bg-sand-50 rounded-t-[2rem] md:rounded-[2rem] shadow-2xl px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:p-8 transition-transform duration-300 ease-out motion-reduce:transition-none ${
          shown ? 'translate-y-0' : 'translate-y-full md:translate-y-8'
        }`}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-stone-300 md:hidden" aria-hidden />

        <div className="flex items-start gap-3.5">
          <img
            src="/images/roz-avatar.jpg"
            alt=""
            aria-hidden="true"
            width={44}
            height={44}
            className="w-11 h-11 rounded-2xl object-cover flex-shrink-0 bg-sand-200"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-900">Style Forage</p>
            <p className="text-sm text-stone-500">Roz and her team</p>
            <p className="mt-0.5 text-xs font-semibold tracking-[0.15em] text-stone-500 tabular-nums">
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
          <div key={question.id} className="mt-5 animate-fade-in">
            <h2 id="get-ready-title" className="font-serif font-bold text-[1.6rem] md:text-[1.75rem] leading-[1.15] text-stone-900" style={{ fontWeight: 700 }}>
              {question.title}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {question.options.map((o, i) => {
                const selected = answers[question.id] === o.id;
                return (
                  <li key={o.id}>
                    <button
                      type="button"
                      data-autofocus={i === 0 ? '' : undefined}
                      onClick={() => choose(question, o.id)}
                      className={`w-full min-h-[3.25rem] px-4 py-2.5 rounded-2xl border bg-white text-left text-base text-stone-900 flex items-center justify-between gap-3 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 ${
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
          <div className="mt-5 animate-fade-in">
            <h2 id="get-ready-title" className="font-serif font-bold text-[1.6rem] md:text-[1.75rem] leading-[1.15] text-stone-900" style={{ fontWeight: 700 }}>
              Here's your text to Style Forage.
            </h2>
            <div className="mt-4 flex justify-end">
              <p className="max-w-[88%] rounded-3xl rounded-br-md bg-[#2f7ef6] text-white px-4 py-3 text-[16px] leading-snug">{message}</p>
            </div>
            <button
              type="button"
              data-autofocus=""
              onClick={() => onDone(message, answers)}
              className="mt-5 w-full h-14 rounded-full bg-brand text-white text-base font-medium hover:bg-brand-dark transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle size={18} />
              Text Style Forage
            </button>
            <p className="mt-3 text-center text-xs text-stone-500">
              {assistant
                ? "That's Roz and her team. Her assistant (an AI) will check if she's free to chat."
                : "That's Roz and her team. You'll hear back personally."}
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};
