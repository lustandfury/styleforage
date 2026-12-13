import React, { useEffect, useState } from 'react';
import { MessageCircle, Loader2, Check } from 'lucide-react';

const PREFILLED_TEXT = "Hi Roz! I'd love help getting ready for what's coming up.";

/** True on phones, where an sms: link opens the Messages app. */
function isPhone(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
}

/** sms: link with a prefilled message (the ?&body form works on both iOS and Android). */
function smsHref(number: string): string {
  return `sms:${number}?&body=${encodeURIComponent(PREFILLED_TEXT)}`;
}

/**
 * Text Roz: the chat-first way in. On phones, opens Messages with a note ready to send.
 * Anywhere, the visitor can leave their number and Roz's assistant texts them first.
 * Renders nothing until texting is configured, so the site is unchanged until launch.
 */
export const TextRoz: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const [number, setNumber] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const [onPhone] = useState(isPhone);

  useEffect(() => {
    fetch('/.netlify/functions/onboarding-start')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.enabled) {
          setEnabled(true);
          setNumber(data.number || null);
        }
      })
      .catch(() => {});
  }, []);

  if (!enabled) return null;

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
  const field = `w-full h-12 px-4 rounded-full border text-base focus:outline-none focus:ring-2 focus:ring-sage-500 ${
    dark ? 'bg-white/10 border-sage-700 text-white placeholder-sage-300' : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400'
  }`;

  return (
    <div id="text-roz" className={`rounded-sm p-6 md:p-10 border ${dark ? 'bg-[#122318] leather-texture border-sage-700' : 'bg-white border-stone-100'}`}>
      <div className="md:grid md:grid-cols-[1fr_1.1fr] md:gap-12 md:items-center">
        <div className="mb-6 md:mb-0">
          <span className={`font-sans text-xs uppercase tracking-[0.3em] ${muted}`}>The easiest way to start</span>
          <h3 className={`font-serif font-bold text-2xl md:text-4xl mt-3 mb-3 ${text}`} style={{ fontWeight: 700 }}>
            Just text Roz.
          </h3>
          <p className={`text-sm md:text-base leading-relaxed ${muted}`}>
            No forms, no app. Tell us what's coming up, and Roz's assistant will ask a few quick questions. Roz reviews every reply
            personally, and you'll have a first look for your next occasion, usually the same day.
          </p>
        </div>

        {status === 'sent' ? (
          <div className={`flex items-start gap-3 ${text}`} role="status">
            <Check className="text-sage-500 flex-shrink-0 mt-1" size={20} />
            <div>
              <p className="font-medium">Check your phone.</p>
              <p className={`text-sm mt-1 ${muted}`}>We just texted you. Reply whenever it suits you.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {onPhone && number && (
              <>
                <a
                  href={smsHref(number)}
                  className={`flex items-center justify-center gap-2 h-12 rounded-full text-base font-medium transition-colors cursor-pointer ${
                    dark ? 'bg-white text-stone-900 hover:bg-[#FDD245]' : 'bg-stone-900 text-white hover:bg-stone-700'
                  }`}
                >
                  <MessageCircle size={18} /> Text Roz
                </a>
                <p className={`text-center text-xs ${muted}`}>or have us text you</p>
              </>
            )}
            <form onSubmit={submit} className="space-y-3" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-[0.8fr_1fr] gap-3">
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
                <input type="checkbox" className="mt-0.5 cursor-pointer" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>
                  Text me about my request. Style Forage uses an AI assistant, and Roz reviews its replies. Message and data rates
                  may apply. Reply STOP to opt out anytime.
                </span>
              </label>
              {error && <p className="text-sm text-red-500" role="alert">{error}</p>}
              <button
                type="submit"
                disabled={status === 'sending' || !phone.trim() || !consent}
                className={`w-full h-12 rounded-full text-base font-medium transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                  onPhone && number
                    ? dark ? 'border border-sage-600 text-white hover:border-white' : 'border border-stone-300 text-stone-900 hover:border-stone-900'
                    : dark ? 'bg-white text-stone-900 hover:bg-[#FDD245]' : 'bg-stone-900 text-white hover:bg-stone-700'
                }`}
              >
                {status === 'sending' ? <Loader2 size={18} className="animate-spin" /> : <MessageCircle size={18} />}
                Text me
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
