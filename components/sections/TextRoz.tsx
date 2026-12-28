import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Loader2, Check, Copy } from 'lucide-react';
import { GetReadySheet, type Answers } from './GetReadySheet';
import { track } from '../../utils/track';
import { recordVisit } from '../../utils/visit';

/**
 * Roz's number for the message boxes until the texting service is set up. Once it is, the number
 * comes from the server instead (and computers get the "where should Roz text you?" step).
 */
export const ROZ_NUMBER = '+16472924851';
const ROZ_NUMBER_LABEL = '(647) 292-4851';

const PREFILLED_TEXT = "Hi Roz! I'd love help getting ready for what's coming up.";

export interface TextStartInfo {
  enabled: boolean;
  number: string | null;
  /** Is Roz in right now (business hours)? */
  open: boolean | null;
  /** e.g. "weekdays, 9am–6pm" */
  hours: string | null;
}

let cached: Promise<TextStartInfo> | null = null;

/** Whether texting is live, the number to text, and whether Roz is in. Fetched once per page. */
export function useTextStart(): TextStartInfo | null {
  const [info, setInfo] = useState<TextStartInfo | null>(null);
  useEffect(() => {
    if (!cached) {
      cached = fetch('/.netlify/functions/onboarding-start')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => ({ enabled: !!d?.enabled, number: d?.number || null, open: d?.open ?? null, hours: d?.hours || null }))
        .catch(() => ({ enabled: false, number: null, open: null, hours: null }));
    }
    let alive = true;
    cached.then((d) => alive && setInfo(d));
    return () => {
      alive = false;
    };
  }, []);
  return info;
}

/** True on phones, where an sms: link opens the Messages app. */
function isPhone(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
}

/** sms: link with a prefilled message (the ?&body form works on both iOS and Android). */
function smsHref(number: string): string {
  return `sms:${number}?&body=${encodeURIComponent(PREFILLED_TEXT)}`;
}

/** Beside a request for someone's details. In a new tab, so what they've typed stays */
export const PrivacyLink: React.FC = () => (
  <a href="/privacy/" target="_blank" className="underline underline-offset-2 transition-opacity duration-200 hover:opacity-75">
    Privacy<span className="sr-only"> (opens in a new tab)</span>
  </a>
);

/** One line setting expectations: who answers, and when. */
export const AvailabilityNote: React.FC<{ info: TextStartInfo; dark?: boolean }> = ({ info, dark }) => {
  if (info.open === null) return null;
  const muted = dark ? 'text-brand-300' : 'text-stone-500';
  return (
    <p className={`flex items-start gap-2 text-sm ${muted}`}>
      <span
        className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${info.open ? 'bg-[var(--color-brand-300)] animate-pulse motion-reduce:animate-none' : dark ? 'bg-brand-500' : 'bg-stone-400'}`}
        aria-hidden
      />
      <span>
        {info.open
          ? 'Roz is in now and replies personally.'
          : `Roz is offline right now${info.hours ? ` (she’s around ${info.hours})` : ''}. Her AI assistant can get you started in the meantime.`}
      </span>
    </p>
  );
};

interface FormProps {
  info: TextStartInfo;
  dark?: boolean;
  /** Primary placement (hero): bigger buttons, form tucked behind a link on phones */
  hero?: boolean;
}

/** Tap-to-text on phones, or leave your number and we text first. */
export const TextStartForm: React.FC<FormProps> = ({ info, dark = false, hero = false }) => {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const [onPhone] = useState(isPhone);
  const canTap = onPhone && !!info.number;
  const [showForm, setShowForm] = useState(!canTap || !hero);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('sending');
    try {
      const res = await fetch('/.netlify/functions/onboarding-start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, name, consent }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setStatus('sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setStatus('idle');
    }
  };

  const text = dark ? 'text-white' : 'text-stone-900';
  const muted = dark ? 'text-brand-300' : 'text-stone-500';
  const primary = dark ? 'bg-white text-stone-900 hover:bg-brand-100' : 'bg-brand text-white hover:bg-brand-dark';
  const secondary = 'site-outline-button';
  const field = `w-full h-12 px-5 rounded-full border text-base focus:outline-none focus:ring-2 focus:ring-[#FDD245] ${
    dark ? 'bg-white/10 border-brand-700 text-white placeholder-brand-300' : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400'
  }`;

  if (status === 'sent') {
    return (
      <div className={`flex items-start gap-3 ${text}`} role="status">
        <Check className="text-[var(--color-brand-300)] flex-shrink-0 mt-1" size={20} />
        <div>
          <p className="font-medium">Check your phone.</p>
          <p className={`text-sm mt-1 ${muted}`}>We just texted you. Reply whenever it suits you.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {canTap && (
        <a href={smsHref(info.number!)} className={`flex items-center justify-center gap-2 h-14 rounded-full text-base font-medium transition-colors cursor-pointer ${primary}`}>
          <MessageCircle size={20} /> Text Style Forage - Have It Handled
        </a>
      )}
      {canTap && !showForm && (
        <button type="button" onClick={() => setShowForm(true)} className={`block w-full text-center text-sm cursor-pointer ${muted}`}>
          <span className="link-thread link-thread-rest">Or have us text you first</span>
        </button>
      )}
      {showForm && (
        <form onSubmit={submit} className="space-y-3" noValidate>
          <div className={`grid gap-3 ${hero ? 'sm:grid-cols-[0.7fr_1fr]' : 'grid-cols-1 sm:grid-cols-[0.8fr_1fr]'}`}>
            <input aria-label="First name" className={field} placeholder="First name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
            <input
              aria-label="Mobile number"
              className={field}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <label className={`flex items-start gap-2.5 text-xs leading-relaxed cursor-pointer ${muted}`}>
            <input type="checkbox" className="mt-0.5 cursor-pointer accent-[#FDD245]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              Text me about my request. Style Forage uses an AI assistant, and Roz reviews its replies. Message and data rates may
              apply. Reply STOP to opt out anytime. <PrivacyLink />
            </span>
          </label>
          {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
          <button
            type="submit"
            disabled={status === 'sending' || !phone.trim() || !consent}
            className={`w-full h-14 rounded-full text-base font-medium transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${canTap ? secondary : primary}`}
          >
            {status === 'sending' ? <Loader2 size={18} className="animate-spin" /> : <MessageCircle size={18} />}
            {canTap ? 'Text me instead' : 'Text me'}
          </button>
        </form>
      )}
    </div>
  );
};

/** Occasions the hero composer cycles through: "Help me get ready for …". Each has to fit one line at 320px (about 27 characters) */
const OCCASIONS = [
  'a keynote in March',
  'a podcast taping next month',
  'my first board meeting',
  'client meetings in New York',
  'new company headshots',
  'a TV interview next week',
  'a promotion to partner',
  'a new role in finance',
];
const PREFIX = 'Help me get ready for ';

/**
 * Types each occasion out, holds, deletes, moves on. Stops while the visitor is typing.
 * Returns what's on screen and the full occasion being shown.
 */
function useTypewriter(words: string[], paused: boolean): { text: string; word: string } {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // A new list (the hero's countdown occasion arrives just after load): start over with its first word
  const first = words[0];
  useEffect(() => {
    setIndex(0);
    setText('');
    setDeleting(false);
  }, [first]);

  useEffect(() => {
    if (paused) return;
    if (reduced) {
      setText(words[0]);
      return;
    }
    const word = words[index % words.length];
    let delay = deleting ? 28 : 55;
    if (!deleting && text === word) delay = 1900;
    if (deleting && text === '') delay = 250;
    const t = window.setTimeout(() => {
      if (!deleting && text === word) setDeleting(true);
      else if (deleting && text === '') {
        setDeleting(false);
        setIndex((i) => i + 1);
      } else setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1));
    }, delay);
    return () => window.clearTimeout(t);
  }, [text, deleting, index, paused, words, reduced]);

  return { text, word: words[index % words.length] };
}

/**
 * Hero composer, in the spirit of Boardy's prompt box and Instinct's "just text us":
 * an example request types itself out; the visitor can write their own; "Get my first look"
 * opens Messages on a phone with the request ready to send, or asks for a number elsewhere
 * (the request becomes their first message, so the reply answers it).
 */
interface ComposerProps {
  /** id for the text box (two composers can be on the page) */
  inputId?: string;
  /** Shrunk to just the button (the floating button). Tapping it opens the sheet (and calls onExpand). */
  collapsed?: boolean;
  onExpand?: () => void;
  /** True while the visitor is typing or giving their number, so the floating version stays open. */
  onActiveChange?: (active: boolean) => void;
  /** Marks this as a primary call to action, so the floating button hides while it's on screen. */
  primary?: boolean;
  /** Show the "Roz is in now" line under the box (off while it floats over the page) */
  showNote?: boolean;
  stackOnDesktop?: boolean;
  /** Handles "start a chat" requests from elsewhere on the page (the membership cards). Only one box should. */
  handlesStart?: boolean;
  /** The send button's words (the /c variant leads with Roz, not the $195 event) */
  buttonLabel?: string;
}

/** Ask the page to start a chat (two quick questions, then the drafted note), e.g. from a membership card */
export const START_CHAT_EVENT = 'sf-start-chat';
export interface StartChat {
  /** Their first line, e.g. "Help me get ready for the year ahead." */
  request: string;
  /** Answers already known, so those questions are skipped */
  answers?: Answers;
  /**
   * When to bring the message box into view: 'now' (default, for starts near it, like the membership cards),
   * or 'after' for starts far up the page (the "Who are you?" cards), so the page doesn't jump to the footer
   * behind the sheet: it scrolls only if the visitor sends and there's a next step to show by the box.
   */
  scroll?: 'now' | 'after';
}
export function startChat(detail: StartChat) {
  window.dispatchEvent(new CustomEvent<StartChat>(START_CHAT_EVENT, { detail }));
}

export const HeroComposer: React.FC<ComposerProps> = ({
  inputId = 'hero-request',
  collapsed = false,
  onExpand,
  onActiveChange,
  primary = true,
  showNote = true,
  stackOnDesktop = false,
  handlesStart = false,
  buttonLabel = 'Start with one upcoming event ($195)',
}) => {
  const info = useTextStart();
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const [step, setStep] = useState<'compose' | 'number' | 'sent' | 'direct'>('compose');
  const [copied, setCopied] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  // The text they actually send: their request plus their answers from the sheet
  const [outgoing, setOutgoing] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [onPhone] = useState(isPhone);

  const [preset, setPreset] = useState<Answers | undefined>();
  const boxRef = useRef<HTMLDivElement>(null);
  const scrollAfterSend = useRef(false);

  // Started from elsewhere (a membership card): take their request, skip what we already know, and bring this
  // box into view so anything that follows on a computer (the number to text) is right there
  useEffect(() => {
    if (!handlesStart) return;
    const onStart = (e: Event) => {
      const { request: req, answers, scroll = 'now' } = (e as CustomEvent<StartChat>).detail;
      setDraft(req);
      setPreset(answers);
      setOutgoing('');
      setStep('compose');
      scrollAfterSend.current = scroll === 'after';
      if (scroll === 'now') boxRef.current?.scrollIntoView({ block: 'center' });
      setSheetOpen(true);
    };
    window.addEventListener(START_CHAT_EVENT, onStart);
    return () => window.removeEventListener(START_CHAT_EVENT, onStart);
  }, [handlesStart]);

  // A start from far up the page: once they've sent and there's a next step (the number to text), show it
  useEffect(() => {
    if (scrollAfterSend.current && step !== 'compose') {
      scrollAfterSend.current = false;
      boxRef.current?.scrollIntoView({ block: 'center' });
    }
  }, [step]);

  const typing = focused || draft.length > 0;
  const { text: typed } = useTypewriter(OCCASIONS, typing || collapsed || sheetOpen || step !== 'compose');
  const active = typing || sheetOpen || step !== 'compose';
  useEffect(() => {
    onActiveChange?.(active);
  }, [active, onActiveChange]);
  const marker = primary ? { 'data-text-start': '' } : {};
  // Untouched, the cycling occasion was only an example: send what we know (that they want help), never
  // an occasion they didn't pick, like "my first board meeting"
  const request = draft.trim().slice(0, 500);
  const message = (outgoing || request).slice(0, 700);

  const launch = (e: React.FormEvent) => {
    e.preventDefault();
    // Always straight to the questions (what's coming up, how they want to come across), then the drafted note.
    // The floating pill too.
    onExpand?.();
    setSheetOpen(true);
  };

  const send = (composed: string, answers: Answers, occasion: string) => {
    // Note what this visit did (request, answers, look, source). The text itself carries no reference code:
    // it read as odd in a personal hello (decided Dec 14), so visits are no longer linked to texts automatically
    setDraft(occasion);
    recordVisit({ request: occasion, answers, device: onPhone ? 'phone' : 'computer' });
    const text = composed.slice(0, 700);
    setOutgoing(text);
    setSheetOpen(false);
    setPreset(undefined);
    const live = !!info?.enabled;
    const number = (live && info?.number) || ROZ_NUMBER;
    if (onPhone || !live) {
      // Open a text to Style Forage with their request filled in (Messages on phones and Macs)
      track('generate_lead', { method: 'messages' });
      window.location.href = `sms:${number}?&body=${encodeURIComponent(text)}`;
      // On a computer nothing may open, so also show the number and the message to copy
      if (!onPhone) setStep('direct');
      return;
    }
    setStep('number');
  };

  useEffect(() => { if (sheetOpen) track('text_open', {}); }, [sheetOpen]);

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the message is on screen to copy by hand */
    }
  };

  const submitNumber = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const res = await fetch('/.netlify/functions/onboarding-start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, name, consent, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setStep('sent');
      track('generate_lead', { method: 'web_text' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const field =
    'w-full h-12 px-5 rounded-full border border-stone-200 bg-white text-base text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-500';

  const view = () => {
    if (step === 'sent') {
      return (
        <div {...marker} className="flex items-start gap-3 rounded-3xl bg-white border border-stone-200 p-5 shadow-lg" role="status">
          <Check className="text-brand-600 flex-shrink-0 mt-0.5" size={22} />
          <div>
            <p className="font-medium text-stone-900">Check your phone.</p>
            <p className="text-sm text-stone-500 mt-1">We just texted you about “{message.length > 60 ? `${message.slice(0, 60)}…` : message}”</p>
          </div>
        </div>
      );
    }

    if (step === 'direct') {
      return (
        <div {...marker} className="rounded-3xl bg-white border border-stone-200 p-4 md:p-5 shadow-lg space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium text-stone-900">Text Style Forage at {ROZ_NUMBER_LABEL}</p>
              <p className="text-sm text-stone-500 mt-0.5">If Messages didn't open, send her this from your phone:</p>
            </div>
            <button type="button" onClick={() => { setOutgoing(''); setStep('compose'); }} className="text-sm text-brand-700 flex-shrink-0 cursor-pointer">
              <span className="link-thread link-thread-rest">Edit</span>
            </button>
          </div>
          <p className="rounded-2xl bg-stone-50 px-4 py-3 text-stone-800">“{message}”</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <a
              href={`sms:${ROZ_NUMBER}?&body=${encodeURIComponent(message)}`}
              className="h-12 rounded-full bg-brand text-white text-base font-medium hover:bg-brand-dark transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle size={18} />
              Open Messages
            </a>
            <button
              type="button"
              onClick={copyMessage}
              className="site-outline-button h-12 text-base"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? 'Copied' : 'Copy message'}
            </button>
          </div>
        </div>
      );
    }

    if (step === 'number') {
      return (
        <form {...marker} onSubmit={submitNumber} className="rounded-3xl bg-white border border-stone-200 p-4 md:p-5 shadow-lg space-y-3" noValidate>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium text-stone-900">Where should Roz text you?</p>
              <p className="text-sm text-stone-500 mt-0.5 line-clamp-2">“{message}”</p>
            </div>
            <button type="button" onClick={() => { setOutgoing(''); setStep('compose'); }} className="text-sm text-brand-700 flex-shrink-0 cursor-pointer">
              <span className="link-thread link-thread-rest">Edit</span>
            </button>
          </div>
          <div className="grid sm:grid-cols-[0.7fr_1fr] gap-3">
            <input aria-label="First name" className={field} placeholder="First name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
            <input aria-label="Mobile number" className={field} type="tel" inputMode="tel" autoComplete="tel" placeholder="Mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} required autoFocus />
          </div>
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-stone-500 cursor-pointer">
            <input type="checkbox" className="mt-0.5 cursor-pointer accent-brand" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              Text me about my request. Style Forage uses an AI assistant, and Roz reviews its replies. Message and data rates may
              apply. Reply STOP to opt out anytime. <PrivacyLink />
            </span>
          </label>
          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
          <button
            type="submit"
            disabled={sending || !phone.trim() || !consent}
            className="w-full h-14 rounded-full bg-brand text-white text-base font-medium hover:bg-brand-dark transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {sending ? <Loader2 size={18} className="animate-spin" /> : <MessageCircle size={18} />}
            Text me
          </button>
        </form>
      );
    }

    return (
      <div {...marker} ref={boxRef} className={collapsed ? '' : 'space-y-4'}>
        <form
          onSubmit={launch}
          className={`rounded-3xl border transition-[background-color,border-color,box-shadow,padding] duration-300 motion-reduce:transition-none ${
            collapsed
              ? 'bg-transparent border-transparent shadow-none p-0'
              : 'bg-white border-stone-200 shadow-[0_12px_40px_-12px_rgba(28,25,23,0.18)] p-2 md:p-2.5'
          }`}
        >
          <div className={`flex flex-col sm:flex-row sm:items-center ${stackOnDesktop ? 'lg:flex-col lg:items-stretch' : ''} ${collapsed ? 'gap-0' : 'gap-2'}`}>
            {/* Collapses to nothing for the floating pill, then opens up (height on phones, width on wider screens) */}
            <div
              className={`grid flex-1 min-w-0 transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none ${
                collapsed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
              }`}
              aria-hidden={collapsed || undefined}
            >
              <div className="relative min-h-0 overflow-hidden">
                <label htmlFor={inputId} className="sr-only">What do you need help with?</label>
                <textarea
                  id={inputId}
                  rows={2}
                  tabIndex={collapsed ? -1 : undefined}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, 500))}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      (e.currentTarget.form as HTMLFormElement).requestSubmit();
                    }
                  }}
                  className="block w-full resize-none bg-transparent px-4 py-3 text-base md:text-lg text-stone-900 leading-snug focus:outline-none cursor-text"
                />
                {!typing && (
                  <div aria-hidden className="pointer-events-none absolute inset-0 px-4 py-3 text-base md:text-lg leading-snug text-stone-500">
                    {/* The occasion always gets the second line, so the box never shows a blank one while it types */}
                    {PREFIX}<br />
                    <span className="font-semibold text-stone-900">{typed}</span>
                    <span className="inline-block w-[2px] h-[1.1em] -mb-[0.2em] ml-0.5 bg-brand-600 animate-pulse motion-reduce:animate-none" />
                  </div>
                )}
              </div>
            </div>
            <button
              type="submit"
              className={`px-3 sm:px-6 rounded-full bg-brand text-white text-sm sm:text-base font-medium hover:bg-brand-dark transition-colors inline-flex items-center justify-center gap-2 flex-shrink-0 cursor-pointer text-balance ${
                collapsed ? 'h-14 w-full shadow-[0_10px_30px_-8px_rgba(31,95,214,0.55)]' : 'h-14 sm:h-12'
              }`}
            >
              <MessageCircle size={18} />
              <span>{buttonLabel}</span>
            </button>
          </div>
        </form>
      </div>
    );
  };

  // Beside the box, not inside it: the box changes as they send, and the questions need to stay to fade out
  return (
    <>
      {view()}
      <GetReadySheet
        open={sheetOpen}
        request={request}
        preset={preset}
        onClose={() => {
          setSheetOpen(false);
          setPreset(undefined);
          scrollAfterSend.current = false;
        }}
        onDone={send}
      />
    </>
  );
};

/**
 * Floating message button.
 *
 * Once the entire hero has scrolled above the viewport, the pill rises gently from the bottom of the screen.
 * Tapping it opens the message box right there. It fades away whenever another message box is on screen
 * (the hero, "Just text us.", and the one under "Let me handle the year ahead."), so near the end of the
 * page it quietly hands over to the box in the closing section.
 */
export const FloatingComposer: React.FC = () => {
  const tapScrollY = useRef(0);
  const [tapped, setTapped] = useState(false);
  const [active, setActive] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [othersVisible, setOthersVisible] = useState(true);

  useEffect(() => {
    const hero = document.getElementById('start');
    if (!hero) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) {
          setPastHero(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
        } else if (entry.isIntersecting) {
          visible.add(entry.target);
        } else {
          visible.delete(entry.target);
        }
      }
      setOthersVisible(visible.size > 0);
    });
    io.observe(hero);
    // The footer too: past the closing message box, the pill shouldn't sit over the footer
    const observe = () => document.querySelectorAll('[data-text-start], footer').forEach((el) => io.observe(el));
    observe();
    // The boxes swap elements as their steps change, and the "Just text us." block appears once texting info loads
    const mo = new MutationObserver(observe);
    mo.observe(document.getElementById('main-content') || document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  // A tapped-open box closes again once they scroll on without using it
  useEffect(() => {
    if (!tapped) return;
    const onScroll = () => {
      if (Math.abs(window.scrollY - tapScrollY.current) > 160) setTapped(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [tapped]);

  const expanded = tapped || active;
  const hidden = !pastHero || (!active && othersVisible);

  // Let the page know when the floating button is showing (Roz's look messages sit just above it)
  useEffect(() => {
    const html = document.documentElement;
    html.toggleAttribute('data-floating-cta', !hidden);
    window.dispatchEvent(new Event('sf-floating-cta'));
  }, [hidden]);
  useEffect(
    () => () => {
      document.documentElement.removeAttribute('data-floating-cta');
      window.dispatchEvent(new Event('sf-floating-cta'));
    },
    []
  );

  return (
    <div
      className={`fixed z-40 left-4 right-4 mx-auto bottom-[calc(1rem+env(safe-area-inset-bottom))] transition-[max-width] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${
        expanded ? 'max-w-2xl' : 'max-w-[24rem]'
      }`}
    >
      <div
        className={`transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
          hidden ? 'invisible opacity-0 translate-y-3 pointer-events-none' : 'opacity-100 translate-y-0'
        }`}
        aria-hidden={hidden || undefined}
      >
        <HeroComposer
          inputId="floating-request"
          primary={false}
          showNote={false}
          collapsed={!expanded}
          onExpand={() => {
            tapScrollY.current = window.scrollY;
            setTapped(true);
          }}
          onActiveChange={setActive}
        />
      </div>
    </div>
  );
};

/** The message box under "Let me handle the year ahead.": settles in softly as it scrolls into view. */
export const ClosingComposer: React.FC<{ buttonLabel?: string }> = ({ buttonLabel }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShown(true), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`max-w-2xl transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${
        shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      }`}
    >
      <HeroComposer inputId="closing-request" handlesStart buttonLabel={buttonLabel} />
    </div>
  );
};

/**
 * "Just text us." block further down the page. Renders nothing until texting is configured.
 */
export const TextRoz: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const info = useTextStart();
  if (!info?.enabled) return null;

  const text = dark ? 'text-white' : 'text-stone-900';
  const muted = dark ? 'text-brand-300' : 'text-stone-500';
  return (
    <div id="text-roz" data-text-start className={`rounded-sm p-6 md:p-10 border ${dark ? 'bg-brand-900 leather-texture border-brand-700' : 'bg-white border-stone-100'}`}>
      <div className="md:grid md:grid-cols-[1fr_1.1fr] md:gap-12 md:items-center">
        <div className="mb-6 md:mb-0 space-y-3">
          <span className={`font-sans text-xs uppercase tracking-[0.3em] ${muted}`}>The easiest way to start</span>
          <h3 className={`font-serif font-bold text-2xl md:text-4xl ${text}`} style={{ fontWeight: 700 }}>
            Just text us.
          </h3>
          <p className={`text-sm md:text-base leading-relaxed ${muted}`}>
            Tell us what’s coming up. We’ll confirm how we can help before you pay.
          </p>
          <AvailabilityNote info={info} dark={dark} />
        </div>
        <TextStartForm info={info} dark={dark} />
      </div>
    </div>
  );
};
