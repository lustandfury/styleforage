import React, { useState } from 'react';
import { track } from '../utils/track';
import { Helmet } from 'react-helmet-async';
import { ArrowUpRight, Instagram, Send } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { cn } from '../utils/cn';
import { ClosingComposer, PrivacyLink } from '../components/sections/TextRoz';
import { Foot, SERVICE_NAV, TopBar, eyebrow, lede, wrap } from '../components/variants/SiteChrome';

const FORM_NAME = 'contact';
const TITLE = 'Contact | Style Forage';
const DESCRIPTION = 'Contact Style Forage, a personal stylist in Toronto and worldwide. Ask Roz about Evergreen or one event.';

/** The form's fields, in the home page's style (docs/design-system.md): white, a stone hairline that darkens on hover,
 *  and the brand ring on focus */
const fieldClass =
  'w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-[16px] text-stone-900 transition-colors duration-200 placeholder:text-stone-400 hover:border-stone-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/25';

type FieldProps = {
  name: 'name' | 'email' | 'phone' | 'message';
  label: string;
  optional?: boolean;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
} & Pick<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'autoComplete' | 'placeholder' | 'inputMode'>;

/** One labelled form field; the message is a textarea */
const Field: React.FC<FieldProps> = ({ name, label, optional, type = 'text', ...rest }) => {
  const id = `contact-${name}`;
  const shared = { id, name, required: !optional, className: fieldClass, ...rest };
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[14px] font-semibold text-stone-900">
        {label} {optional && <span className="font-normal text-stone-500">(optional)</span>}
      </label>
      {name === 'message' ? <textarea rows={6} {...shared} className={cn(fieldClass, 'resize-y')} /> : <input type={type} {...shared} />}
    </div>
  );
};

/** Where and how, as a definition list like the offer pages' "at a glance" */
const DETAILS: [string, React.ReactNode][] = [
  ['Based in', 'Toronto'],
  ['Works', 'In person in Toronto and the GTA, online everywhere else'],
  [
    'Instagram',
    <a
      href="https://instagram.com/styleforage"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 font-medium text-brand-600 transition-colors duration-200 hover:text-brand-700"
    >
      <Instagram size={16} aria-hidden /> <span className="link-thread link-thread-rest">@styleforage</span> <ArrowUpRight size={15} aria-hidden className="link-arrow-out" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>,
  ],
];

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('submitting');
    try {
      const payload = new URLSearchParams({
        'form-name': FORM_NAME,
        ...formData,
      }).toString();
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: payload,
      });
      if (res.ok) {
        setStatus('success');
        track('generate_lead', { method: 'contact_form' });
        setFormData({ name: '', email: '', phone: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="bg-sand-50 font-sans text-stone-900 antialiased">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href="https://styleforage.com/contact/" />
        <meta property="og:url" content="https://styleforage.com/contact/" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta name="twitter:url" content="https://styleforage.com/contact/" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
      </Helmet>

      {/* The marketing pages' top bar and footer (components/variants/SiteChrome.tsx), so /contact matches them */}
      <TopBar nav={SERVICE_NAV} />
      {/* No fade-in here: the heading is the page's largest paint and should show with the prerendered HTML */}
      <section className="bg-sand-50 pt-28 pb-20 md:pt-36 md:pb-28">
        <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-16`}>
          <div>
            <p className={eyebrow}>Contact</p>
            <h1 className="mt-4 max-w-[10ch] font-serif text-[clamp(3rem,12vw,5.5rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900">
              Get in touch.
            </h1>
            <p className={`${lede} mt-6 max-w-[40ch]`}>
              A question about Evergreen or one event? Send a note here and Roz will reply, or text her below.
            </p>
            <dl className="mt-10 divide-y divide-stone-200 border-y border-stone-200">
              {DETAILS.map(([term, detail]) => (
                <div key={term} className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr] sm:gap-6">
                  <dt className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-500 sm:pt-0.5">{term}</dt>
                  <dd className="text-[16px] leading-[1.5] text-stone-900">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>

          <form
            name={FORM_NAME}
            method="post"
            data-netlify="true"
            data-netlify-honeypot="bot-field"
            onSubmit={handleSubmit}
            className="mt-12 rounded-[20px] border border-stone-200 bg-white p-6 shadow-[0_12px_40px_-12px_rgba(28,25,23,0.18)] md:p-10 lg:mt-0"
          >
            <input type="hidden" name="form-name" value={FORM_NAME} />
            <p className="sr-only" aria-hidden="true">
              <label htmlFor="contact-bot">Don't fill this out</label>
              <input id="contact-bot" name="bot-field" type="text" tabIndex={-1} autoComplete="off" />
            </p>

            <h2 className="font-serif text-[1.9rem] font-semibold leading-tight text-stone-900">Send a message</h2>
            <div className="mt-6 space-y-5">
              <Field name="name" label="Name" autoComplete="name" placeholder="Your name" value={formData.name} onChange={handleChange} />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field name="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} />
                <Field name="phone" label="Phone" optional type="tel" autoComplete="tel" inputMode="tel" placeholder="(555) 000-0000" value={formData.phone} onChange={handleChange} />
              </div>
              <Field name="message" label="Message" placeholder="What’s coming up, and how can Roz help?" value={formData.message} onChange={handleChange} />
            </div>

            {/* The live region is always present, so screen readers announce the result when it appears */}
            <div aria-live="polite" className="empty:hidden">
              {status === 'success' && (
                <p className="mt-5 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-[15px] font-medium text-brand-700">
                  Thanks. Your message is on its way, and Roz will get back to you soon.
                </p>
              )}
              {status === 'error' && (
                <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[15px] font-medium text-red-700" role="alert">
                  Something went wrong. Please try again, or text Roz below.
                </p>
              )}
            </div>

            <Button type="submit" size="xl" disabled={status === 'submitting'} className="mt-8 w-full sm:w-auto">
              {status === 'submitting' ? 'Sending…' : <><Send size={16} aria-hidden /> Send message</>}
            </Button>
            <p className="mt-4 text-[14px] leading-[1.5] text-stone-600">Roz uses this to reply to you. <PrivacyLink /></p>
          </form>
        </div>
      </section>

      {/* The text box the menu's "Text Style Forage" opens, as on every other page */}
      <section className="border-t border-stone-200 bg-sand-200 py-16 md:py-24">
        <div className={wrap}>
          <p className={eyebrow}>Prefer to text?</p>
          <h2 className="mt-4 max-w-[18ch] font-serif text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.01em] text-stone-900 md:text-[3rem]">
            Tell Roz what’s coming up.
          </h2>
          <p className={`${lede} mt-4 max-w-[44ch]`}>Send the date and the occasion. You’ll hear how Roz would approach it before you pay anything.</p>
          <div className="mt-8">
            <ClosingComposer buttonLabel="Text Style Forage" />
          </div>
        </div>
      </section>
      <Foot />
    </div>
  );
};
