import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Loader2, Check } from 'lucide-react';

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

/** One line setting expectations: who answers, and when. */
export const AvailabilityNote: React.FC<{ info: TextStartInfo; dark?: boolean }> = ({ info, dark }) => {
  if (info.open === null) return null;
  const muted = dark ? 'text-sage-300' : 'text-stone-500';
  return (
    <p className={`flex items-start gap-2 text-sm ${muted}`}>
      <span
        className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${info.open ? 'bg-[#7fd18a] animate-pulse motion-reduce:animate-none' : dark ? 'bg-sage-500' : 'bg-stone-400'}`}
        aria-hidden
      />
      <span>
        {info.open
          ? 'Roz is in now and replies personally.'
          : `Roz is offline right now${info.hours ? ` (she's around ${info.hours})` : ''}. Her team can get you started in the meantime.`}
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
  const muted = dark ? 'text-sage-300' : 'text-stone-500';
  const primary = dark ? 'bg-white text-stone-900 hover:bg-[#FDD245]' : 'bg-stone-900 text-white hover:bg-stone-700';
  const secondary = dark ? 'border border-sage-600 text-white hover:border-white' : 'border border-stone-300 text-stone-900 hover:border-stone-900';
  const field = `w-full h-12 px-5 rounded-full border text-base focus:outline-none focus:ring-2 focus:ring-[#FDD245] ${
    dark ? 'bg-white/10 border-sage-700 text-white placeholder-sage-300' : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400'
  }`;

  if (status === 'sent') {
    return (
      <div className={`flex items-start gap-3 ${text}`} role="status">
        <Check className="text-[#7fd18a] flex-shrink-0 mt-1" size={20} />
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
          <MessageCircle size={20} /> Text Roz
        </a>
      )}
      {canTap && !showForm && (
        <button type="button" onClick={() => setShowForm(true)} className={`block w-full text-center text-sm underline underline-offset-4 cursor-pointer ${muted}`}>
          Or have us text you first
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
              apply. Reply STOP to opt out anytime.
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

/** Occasions the hero composer cycles through: "Help me get ready for …" */
const OCCASIONS = [
  'a keynote in March',
  'a new role in finance',
  'ten days in Milan',
  'my first board meeting',
  'a wedding in June',
  'a TV interview next week',
  'a wardrobe that fits again',
];
const PREFIX = 'Help me get ready for ';

/**
 * Types each occasion out, holds, deletes, moves on. Stops while the visitor is typing.
 * Returns what's on screen and the full occasion being shown (used if they send it untouched).
 */
function useTypewriter(words: string[], paused: boolean): { text: string; word: string } {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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
 * an example request types itself out; the visitor can write their own; "Text Roz"
 * opens Messages on a phone with the request ready to send, or asks for a number elsewhere
 * (the request becomes their first message, so the reply answers it).
 */
export const HeroComposer: React.FC = () => {
  const info = useTextStart();
  const navigate = useNavigate();
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const [step, setStep] = useState<'compose' | 'number' | 'sent'>('compose');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [onPhone] = useState(isPhone);

  const typing = focused || draft.length > 0;
  const { text: typed, word: occasion } = useTypewriter(OCCASIONS, typing || step !== 'compose');
  // Untouched, they're sending the example on screen: always the whole occasion, never a half-typed one
  const message = (draft.trim() || `${PREFIX}${occasion}.`).slice(0, 500);

  const launch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!info?.enabled) {
      navigate('/book/membership');
      return;
    }
    if (onPhone && info.number) {
      window.location.href = `sms:${info.number}?&body=${encodeURIComponent(message)}`;
      return;
    }
    setStep('number');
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const field =
    'w-full h-12 px-5 rounded-full border border-stone-200 bg-white text-base text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sage-500';

  if (step === 'sent') {
    return (
      <div className="flex items-start gap-3 rounded-3xl bg-white border border-stone-200 p-5 shadow-sm" role="status">
        <Check className="text-sage-600 flex-shrink-0 mt-0.5" size={22} />
        <div>
          <p className="font-medium text-stone-900">Check your phone.</p>
          <p className="text-sm text-stone-500 mt-1">We just texted you about “{message.length > 60 ? `${message.slice(0, 60)}…` : message}”</p>
        </div>
      </div>
    );
  }

  if (step === 'number') {
    return (
      <form onSubmit={submitNumber} className="rounded-3xl bg-white border border-stone-200 p-4 md:p-5 shadow-sm space-y-3" noValidate>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-medium text-stone-900">Where should Roz text you?</p>
            <p className="text-sm text-stone-500 mt-0.5 line-clamp-2">“{message}”</p>
          </div>
          <button type="button" onClick={() => setStep('compose')} className="text-sm text-sage-700 underline underline-offset-4 flex-shrink-0 cursor-pointer">
            Edit
          </button>
        </div>
        <div className="grid sm:grid-cols-[0.7fr_1fr] gap-3">
          <input aria-label="First name" className={field} placeholder="First name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
          <input aria-label="Mobile number" className={field} type="tel" inputMode="tel" autoComplete="tel" placeholder="Mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} required autoFocus />
        </div>
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-stone-500 cursor-pointer">
          <input type="checkbox" className="mt-0.5 cursor-pointer accent-[#5c7c5c]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>
            Text me about my request. Style Forage uses an AI assistant, and Roz reviews its replies. Message and data rates may
            apply. Reply STOP to opt out anytime.
          </span>
        </label>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button
          type="submit"
          disabled={sending || !phone.trim() || !consent}
          className="w-full h-14 rounded-full bg-stone-900 text-white text-base font-medium hover:bg-stone-700 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {sending ? <Loader2 size={18} className="animate-spin" /> : <MessageCircle size={18} />}
          Text me
        </button>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <form onSubmit={launch} className="rounded-3xl bg-white border border-stone-200 shadow-[0_12px_40px_-12px_rgba(28,25,23,0.18)] p-2 md:p-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <label htmlFor="hero-request" className="sr-only">What do you need help with?</label>
            <textarea
              id="hero-request"
              rows={2}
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
                {PREFIX}
                <span className="font-semibold text-stone-900">{typed}</span>
                <span className="inline-block w-[2px] h-[1.1em] -mb-[0.2em] ml-0.5 bg-sage-600 animate-pulse motion-reduce:animate-none" />
              </div>
            )}
          </div>
          <button
            type="submit"
            className="h-14 sm:h-12 px-6 rounded-full bg-stone-900 text-white text-base font-medium hover:bg-sage-700 transition-colors inline-flex items-center justify-center gap-2 flex-shrink-0 cursor-pointer"
          >
            <MessageCircle size={18} />
            Text Roz
          </button>
        </div>
      </form>
      {info?.enabled ? <AvailabilityNote info={info} /> : null}
    </div>
  );
};

/**
 * "Just text Roz." block further down the page. Renders nothing until texting is configured.
 */
export const TextRoz: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const info = useTextStart();
  if (!info?.enabled) return null;

  const text = dark ? 'text-white' : 'text-stone-900';
  const muted = dark ? 'text-sage-300' : 'text-stone-500';
  return (
    <div id="text-roz" className={`rounded-sm p-6 md:p-10 border ${dark ? 'bg-[#122318] leather-texture border-sage-700' : 'bg-white border-stone-100'}`}>
      <div className="md:grid md:grid-cols-[1fr_1.1fr] md:gap-12 md:items-center">
        <div className="mb-6 md:mb-0 space-y-3">
          <span className={`font-sans text-xs uppercase tracking-[0.3em] ${muted}`}>The easiest way to start</span>
          <h3 className={`font-serif font-bold text-2xl md:text-4xl ${text}`} style={{ fontWeight: 700 }}>
            Just text Roz.
          </h3>
          <p className={`text-sm md:text-base leading-relaxed ${muted}`}>
            No forms, no app. Tell us what's coming up and you'll get a few quick questions, then a first look for your next
            occasion, usually the same day.
          </p>
          <AvailabilityNote info={info} dark={dark} />
        </div>
        <TextStartForm info={info} dark={dark} />
      </div>
    </div>
  );
};
