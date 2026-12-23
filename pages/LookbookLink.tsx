import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Loader2 } from 'lucide-react';
import { Wordmark } from '../components/variants/FoilMark';
import { saveSessionCredential, savePersistedLinkToken } from '../utils/lookbookAccess';

/**
 * LookbookLink - Opens a client's lookbook from their private link (/p/:token).
 * No code to type: the token in the link is the credential.
 */
export const LookbookLink: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setError('This link is incomplete.');
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch('/api/cms-auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'link', token }),
        });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;

        if (!res.ok || !data.slug) {
          setError(data.error || 'This link has expired or been replaced.');
          return;
        }

        saveSessionCredential(data.slug, token);
        savePersistedLinkToken(data.slug, token);
        // Replace history so the token isn't left in the back stack
        navigate(`/lookbook/${data.slug}`, { replace: true });
      } catch {
        if (!cancelled) setError('Unable to connect. Please try again.');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, navigate]);

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
      <Helmet>
        <title>Your Lookbook | Style Forage</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="referrer" content="no-referrer" />
      </Helmet>
      <div className="w-full max-w-md text-center">
        <h1 className="mb-2 font-serif text-2xl font-semibold uppercase tracking-[0.14em] text-stone-900"><Wordmark hand={false} /></h1>
        <p className="text-stone-500 text-sm tracking-wide uppercase mb-10">Personal Lookbook</p>

        {error ? (
          <div className="bg-white rounded-2xl shadow-xl shadow-stone-200/50 border border-stone-100 p-8">
            <p className="text-stone-800 font-medium mb-2">{error}</p>
            <p className="text-stone-500 text-sm">
              Ask Roz for a new link, or{' '}
              <a href="/contact" className="text-brand-600 hover:text-brand-700 underline underline-offset-2 cursor-pointer">
                get in touch
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-stone-500">
            <Loader2 className="w-6 h-6 animate-spin" />
            <p className="text-sm">Opening your lookbook…</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LookbookLink;
