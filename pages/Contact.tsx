import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Instagram, Send } from 'lucide-react';
import { EditorialSectionHeader } from '../components/EditorialSectionHeader';
import { Button } from '../components/ui/Button';
import { cn } from '../utils/cn';
import { ClosingComposer } from '../components/sections/TextRoz';
import { Foot, SERVICE_NAV, TopBar, eyebrow, lede, wrap } from '../components/variants/SiteChrome';

const FORM_NAME = 'contact';
const TITLE = 'Contact | Style Forage';
const DESCRIPTION = 'Contact Style Forage, personal wardrobe care in Toronto and worldwide. Ask Roz about the Wardrobe Retainer or Event Styling.';

/** Small uppercase caption above a value or a form field */
const caption = 'block text-xs uppercase tracking-[0.15em] text-stone-600';
const card = 'rounded-sm border border-stone-100 bg-white';
const fieldClass =
  'w-full rounded-sm border-2 border-stone-50 bg-stone-50 px-4 py-3 text-stone-900 transition-all placeholder:text-stone-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500';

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
      <label htmlFor={id} className={cn(caption, 'mb-2 font-bold tracking-widest')}>
        {label} {optional && <span className="font-normal normal-case tracking-normal">(optional)</span>}
      </label>
      {name === 'message' ? <textarea rows={5} {...shared} className={cn(fieldClass, 'resize-none')} /> : <input type={type} {...shared} />}
    </div>
  );
};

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
        <link rel="canonical" href="https://styleforage.com/contact" />
        <meta property="og:url" content="https://styleforage.com/contact" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta name="twitter:url" content="https://styleforage.com/contact" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
      </Helmet>

      {/* The marketing pages' top bar and footer (components/variants/SiteChrome.tsx), so /contact matches them */}
      <TopBar nav={SERVICE_NAV} />
      {/* No fade-in here: the heading is the page's largest paint and should show with the prerendered HTML */}
      <section className="bg-sand-50 pt-28 pb-16 md:pt-36 md:pb-24">
        <div className={wrap}>
          <EditorialSectionHeader
            number="05"
            label="Contact"
            heading="Get in Touch"
            description="Have a question about the retainer or an event? Send a message below or reach out on Instagram."
            level="h1"
          />

          <div className="grid items-start gap-6 md:grid-cols-3 md:gap-8">
            {/* Left column: info and social */}
            <div className="flex flex-col gap-6">
              <a
                href="https://instagram.com/styleforage"
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex items-center gap-4 p-6 transition-all hover:border-stone-300 hover:shadow-lg ${card}`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-stone-200 text-stone-500 transition-colors group-hover:border-brand-400 group-hover:text-brand-600">
                  <Instagram size={20} aria-hidden />
                </span>
                <span>
                  <span className={`${caption} mb-0.5`}>Instagram</span>
                  <span className="font-serif text-base text-stone-900">@styleforage</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
                <span className="ml-auto text-stone-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-stone-900" aria-hidden>→</span>
              </a>

              <div className={`p-6 ${card}`}>
                <span className={`${caption} mb-3`}>Based in</span>
                <p className="font-serif text-base text-stone-900">Toronto, CA</p>
                <div className="mt-4 border-t border-stone-100 pt-4">
                  <span className={`${caption} mb-3`}>Services</span>
                  <p className="text-sm leading-relaxed text-stone-600">Online worldwide, and in person throughout the GTA.</p>
                </div>
              </div>
            </div>

            {/* Right column: the form */}
            <div className="md:col-span-2">
              <form
                name={FORM_NAME}
                method="post"
                data-netlify="true"
                data-netlify-honeypot="bot-field"
                onSubmit={handleSubmit}
                className={`p-6 shadow-sm md:p-10 ${card}`}
              >
                <input type="hidden" name="form-name" value={FORM_NAME} />
                <p className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-bot">Don't fill this out</label>
                  <input id="contact-bot" name="bot-field" type="text" tabIndex={-1} autoComplete="off" />
                </p>

                <div className="space-y-5">
                  <Field name="name" label="Name" autoComplete="name" placeholder="Your name" value={formData.name} onChange={handleChange} />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field name="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} />
                    <Field name="phone" label="Phone" optional type="tel" autoComplete="tel" inputMode="tel" placeholder="(555) 000-0000" value={formData.phone} onChange={handleChange} />
                  </div>
                  <Field name="message" label="Message" placeholder="How can I help?" value={formData.message} onChange={handleChange} />
                </div>

                {/* The live region is always present, so screen readers announce the result when it appears */}
                <div aria-live="polite" className="empty:hidden">
                  {status === 'success' && (
                    <p className="mt-4 text-sm font-medium text-brand-700">Thanks! Your message has been sent. I'll get back to you soon.</p>
                  )}
                  {status === 'error' && (
                    <p className="mt-4 text-sm font-medium text-red-700" role="alert">Something went wrong. Please try again.</p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-6">
                  <span className={caption}>Toronto, CA</span>
                  <Button type="submit" variant="primary" size="lg" disabled={status === 'submitting'}>
                    {status === 'submitting' ? 'Sending…' : <><Send size={16} className="mr-2" aria-hidden />Send message</>}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* The text box the top bar's "Text Style Forage" opens, as on every other page */}
      <section className="border-t border-stone-200 bg-sand-200 py-16 md:py-24">
        <div className={wrap}>
          <p className={eyebrow}>Prefer to text?</p>
          <h2 className="mt-4 max-w-[18ch] font-serif text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.01em] text-stone-900 md:text-[3rem]">
            Tell Roz what’s coming up.
          </h2>
          <p className={`${lede} mt-4 max-w-[44ch]`}>You’ll hear how she’d approach it before you pay anything.</p>
          <div className="mt-8">
            <ClosingComposer buttonLabel="Text Style Forage" />
          </div>
        </div>
      </section>
      <Foot />
    </div>
  );
};
