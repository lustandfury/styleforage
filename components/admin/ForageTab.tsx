import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, Loader2, Check, X, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../ui/Button';

type ShoppingCategory = 'tops' | 'bottoms' | 'accessories' | 'footwear' | 'outerwear' | 'uncategorized';

interface Candidate {
  id: string;
  title: string;
  source?: string;
  price?: string;
  link: string;
  image?: string;
  category: ShoppingCategory;
  reason: string;
  query: string;
}

interface ForageRun {
  id: string;
  status: 'running' | 'done' | 'error';
  brief: { occasion: string; date?: string; dressCode?: string; notes?: string };
  queries?: string[];
  outfits?: string[];
  error?: string;
  startedAt: string;
  stats?: { searched: number; found: number; picked: number; seconds: number };
}

interface ClientProfile {
  sizes?: string;
  budget?: string;
  avoid?: string;
  owned?: string;
  notes?: string;
}

interface ForageTabProps {
  slug: string;
  adminPasscode: () => string;
  /** Called with the new shopping item after Roz approves a pick */
  onApproved: (item: unknown) => void;
}

const inputClass =
  'w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm';
const labelClass = 'block text-xs font-bold text-stone-500 uppercase tracking-widest mb-1.5';

/**
 * AI Picks: Roz describes the event, the system searches Google Shopping (Canada) and
 * shortlists pieces with a reason for each. Nothing reaches the client until Roz approves
 * a pick into the shopping list.
 */
export const ForageTab: React.FC<ForageTabProps> = ({ slug, adminPasscode, onApproved }) => {
  const [loaded, setLoaded] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [run, setRun] = useState<ForageRun | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [profile, setProfile] = useState<ClientProfile>({});
  const [brands, setBrands] = useState('');
  const [error, setError] = useState('');

  const [occasion, setOccasion] = useState('');
  const [date, setDate] = useState('');
  const [dressCode, setDressCode] = useState('');
  const [briefNotes, setBriefNotes] = useState('');

  const [showProfile, setShowProfile] = useState(false);
  const [showBrands, setShowBrands] = useState(false);
  const [savedNote, setSavedNote] = useState('');
  const [starting, setStarting] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // Per-candidate edits before approving
  const [edits, setEdits] = useState<Record<string, { reason: string; size: string }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const pollRef = useRef<number | null>(null);
  const headers = useCallback(
    () => ({ 'Content-Type': 'application/json', 'X-Admin-Passcode': adminPasscode() }),
    [adminPasscode]
  );

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/.netlify/functions/forage?slug=${encodeURIComponent(slug)}`, { headers: headers() });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setRun(data.run);
      setCandidates(data.candidates || []);
      setConfigured(!!data.configured);
      if (!loaded) {
        setProfile(data.profile || {});
        setBrands(data.brands || '');
        setShowProfile(!data.profile || Object.values(data.profile).every(v => !v));
      }
      setLoaded(true);
      return data.run as ForageRun | null;
    } catch {
      setError('Could not load AI picks.');
      setLoaded(true);
      return null;
    }
  }, [slug, headers, loaded]);

  useEffect(() => {
    load();
    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Poll while a search is running
  useEffect(() => {
    if (run?.status !== 'running') {
      if (pollRef.current) window.clearInterval(pollRef.current);
      pollRef.current = null;
      return;
    }
    const started = new Date(run.startedAt).getTime();
    setElapsed(Math.round((Date.now() - started) / 1000));
    pollRef.current = window.setInterval(async () => {
      setElapsed(Math.round((Date.now() - started) / 1000));
      const latest = await load();
      // Give up after 3 minutes so the screen never spins forever
      if (latest?.status === 'running' && Date.now() - started > 180_000) {
        setRun({ ...latest, status: 'error', error: 'The search is taking too long. Please try again.' });
      }
    }, 3000);
    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run?.status, run?.id]);

  const flashSaved = (note: string) => {
    setSavedNote(note);
    window.setTimeout(() => setSavedNote(''), 2000);
  };

  const saveProfile = async () => {
    setError('');
    const res = await fetch('/.netlify/functions/forage', {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify({ slug, profile }),
    });
    if (res.ok) flashSaved('Profile saved');
    else setError('Could not save the profile.');
  };

  const saveBrands = async () => {
    setError('');
    const res = await fetch('/.netlify/functions/forage', {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify({ brands }),
    });
    if (res.ok) flashSaved('Brand list saved');
    else setError('Could not save the brand list.');
  };

  const startSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!occasion.trim()) return;
    setStarting(true);
    setError('');
    try {
      const brief = {
        occasion: occasion.trim(),
        date: date.trim() || undefined,
        dressCode: dressCode.trim() || undefined,
        notes: briefNotes.trim() || undefined,
      };
      const res = await fetch('/.netlify/functions/forage-background', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ slug, brief }),
      });
      if (res.status !== 202 && !res.ok) throw new Error();
      // Show "running" right away; polling picks up the stored run
      setRun({ id: `pending-${Date.now()}`, status: 'running', brief, startedAt: new Date().toISOString() });
    } catch {
      setError('Could not start the search.');
    } finally {
      setStarting(false);
    }
  };

  const editFor = (c: Candidate) => edits[c.id] || { reason: c.reason, size: '' };

  const approve = async (c: Candidate) => {
    const edit = editFor(c);
    setBusyId(c.id);
    setError('');
    try {
      const res = await fetch('/.netlify/functions/cms-shopping', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          slug,
          name: c.title,
          price: c.price,
          category: c.category,
          reason: edit.reason,
          size: edit.size,
          links: [
            {
              url: c.link,
              linkPreview: { url: c.link, title: c.title, image: c.image, siteName: c.source },
            },
          ],
        }),
      });
      if (!res.ok) throw new Error();
      const item = await res.json();
      await fetch('/.netlify/functions/forage', {
        method: 'PATCH',
        headers: headers(),
        body: JSON.stringify({ slug, id: c.id, status: 'approved' }),
      });
      setCandidates(prev => prev.filter(x => x.id !== c.id));
      onApproved(item);
    } catch {
      setError('Could not add that pick. Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  const dismiss = async (c: Candidate) => {
    setBusyId(c.id);
    try {
      await fetch('/.netlify/functions/forage', {
        method: 'PATCH',
        headers: headers(),
        body: JSON.stringify({ slug, id: c.id, status: 'dismissed' }),
      });
      setCandidates(prev => prev.filter(x => x.id !== c.id));
    } finally {
      setBusyId(null);
    }
  };

  if (!loaded) {
    return <div className="text-center py-12 text-stone-500">Loading…</div>;
  }

  const isRunning = run?.status === 'running';

  return (
    <section className="space-y-5">
      {!configured && (
        <div className="p-4 rounded-xl bg-sand-50 border border-stone-200 text-sm text-stone-700">
          AI picks need two keys in Netlify's environment settings: <code>ANTHROPIC_API_KEY</code> and{' '}
          <code>SERPAPI_API_KEY</code>. Searches won't run until both are set.
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
          {error}
        </div>
      )}
      {savedNote && <p className="text-sm text-brand-600">{savedNote}</p>}

      {/* Brief */}
      <form onSubmit={startSearch} className="bg-white p-4 md:p-5 rounded-2xl border border-stone-100 shadow-sm space-y-4">
        <div>
          <h2 className="font-serif text-lg text-stone-900">Find options</h2>
          <p className="text-sm text-stone-500 mt-1">
            Describe the event. AI searches stores in Canada and shortlists pieces with a reason for each. Nothing goes to the
            client until you add it to the shopping list.
          </p>
        </div>
        <div>
          <label htmlFor="forage-occasion" className={labelClass}>Occasion</label>
          <input
            id="forage-occasion"
            className={inputClass}
            value={occasion}
            onChange={e => setOccasion(e.target.value)}
            placeholder="e.g., Keynote at a fintech conference"
            required
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="forage-date" className={labelClass}>Date and place</label>
            <input id="forage-date" className={inputClass} value={date} onChange={e => setDate(e.target.value)} placeholder="e.g., March 12, Toronto" />
          </div>
          <div>
            <label htmlFor="forage-dress" className={labelClass}>Dress code</label>
            <input id="forage-dress" className={inputClass} value={dressCode} onChange={e => setDressCode(e.target.value)} placeholder="e.g., Business, on stage" />
          </div>
        </div>
        <div>
          <label htmlFor="forage-notes" className={labelClass}>What they need</label>
          <textarea
            id="forage-notes"
            rows={2}
            className={`${inputClass} resize-none`}
            value={briefNotes}
            onChange={e => setBriefNotes(e.target.value)}
            placeholder="e.g., Wants a jacket that works on camera; has black trousers already"
          />
        </div>
        <Button type="submit" variant="primary" size="md" className="gap-2 rounded-full" disabled={!occasion.trim() || isRunning || starting || !configured}>
          {isRunning || starting ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {isRunning ? 'Searching…' : 'Find options'}
        </Button>
      </form>

      {/* Client profile */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm">
        <button
          type="button"
          onClick={() => setShowProfile(v => !v)}
          className="w-full flex items-center justify-between px-4 md:px-5 py-3 text-left cursor-pointer"
        >
          <span className="text-sm font-medium text-stone-800">Client profile</span>
          {showProfile ? <ChevronUp size={18} className="text-stone-400" /> : <ChevronDown size={18} className="text-stone-400" />}
        </button>
        {showProfile && (
          <div className="px-4 md:px-5 pb-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="p-sizes" className={labelClass}>Sizes</label>
                <input id="p-sizes" className={inputClass} value={profile.sizes || ''} onChange={e => setProfile(p => ({ ...p, sizes: e.target.value }))} placeholder="e.g., Tops M, pants 8, shoes 8.5" />
              </div>
              <div>
                <label htmlFor="p-budget" className={labelClass}>Budget per piece</label>
                <input id="p-budget" className={inputClass} value={profile.budget || ''} onChange={e => setProfile(p => ({ ...p, budget: e.target.value }))} placeholder="e.g., $150–$400" />
              </div>
            </div>
            <div>
              <label htmlFor="p-avoid" className={labelClass}>Avoid</label>
              <input id="p-avoid" className={inputClass} value={profile.avoid || ''} onChange={e => setProfile(p => ({ ...p, avoid: e.target.value }))} placeholder="e.g., Yellow, cropped jackets, wool against skin" />
            </div>
            <div>
              <label htmlFor="p-owned" className={labelClass}>Key pieces they own</label>
              <textarea id="p-owned" rows={2} className={`${inputClass} resize-none`} value={profile.owned || ''} onChange={e => setProfile(p => ({ ...p, owned: e.target.value }))} placeholder="e.g., Black wide-leg trousers, grey cashmere crew, white sneakers" />
            </div>
            <div>
              <label htmlFor="p-notes" className={labelClass}>Other notes</label>
              <input id="p-notes" className={inputClass} value={profile.notes || ''} onChange={e => setProfile(p => ({ ...p, notes: e.target.value }))} placeholder="Style, fit preferences" />
            </div>
            <Button type="button" onClick={saveProfile} variant="secondary" size="sm">Save profile</Button>
          </div>
        )}
      </div>

      {/* Brand list (shared across all clients) */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm">
        <button
          type="button"
          onClick={() => setShowBrands(v => !v)}
          className="w-full flex items-center justify-between px-4 md:px-5 py-3 text-left cursor-pointer"
        >
          <span className="text-sm font-medium text-stone-800">
            Your go-to brands {brands.trim() ? '' : <span className="text-stone-400 font-normal">(not set yet)</span>}
          </span>
          {showBrands ? <ChevronUp size={18} className="text-stone-400" /> : <ChevronDown size={18} className="text-stone-400" />}
        </button>
        {showBrands && (
          <div className="px-4 md:px-5 pb-4 space-y-3">
            <p className="text-xs text-stone-500">One per line, favourites first. Notes help: "Theory – great tailoring, runs small". Used for every client.</p>
            <textarea rows={6} className={`${inputClass} font-mono`} value={brands} onChange={e => setBrands(e.target.value)} placeholder={'Theory – tailoring\nCOS – minimal basics\nAritzia – Babaton suiting'} />
            <Button type="button" onClick={saveBrands} variant="secondary" size="sm">Save brands</Button>
          </div>
        )}
      </div>

      {/* Run status */}
      {isRunning && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-stone-100 text-sm text-stone-600">
          <Loader2 size={18} className="animate-spin text-brand-600" />
          <span>
            Searching stores and shortlisting… {elapsed > 0 && `${elapsed}s`}
            {run?.queries && run.queries.length > 0 && (
              <span className="block text-xs text-stone-400 mt-1">Searches: {run.queries.join(' · ')}</span>
            )}
          </span>
        </div>
      )}
      {run?.status === 'error' && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700">
          Search didn't finish: {run.error}
        </div>
      )}
      {run?.status === 'done' && run.stats && (
        <div className="p-4 rounded-2xl bg-white border border-stone-100 text-sm text-stone-600 space-y-2">
          <p>
            Last search ({run.brief.occasion}): {run.stats.searched} searches, {run.stats.found} products found,{' '}
            {run.stats.picked} shortlisted in {run.stats.seconds}s.
          </p>
          {run.outfits && run.outfits.length > 0 && (
            <div>
              <p className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-1">Suggested outfits</p>
              <ul className="list-disc pl-5 space-y-1 text-stone-700">
                {run.outfits.map((o, i) => <li key={i}>{o}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Review queue */}
      {candidates.length > 0 && (
        <div>
          <h3 className="font-serif text-base md:text-lg text-stone-900 mb-3">
            To review <span className="text-stone-400">({candidates.length})</span>
          </h3>
          <div className="space-y-3">
            {candidates.map(c => {
              const edit = editFor(c);
              const busy = busyId === c.id;
              return (
                <div key={c.id} className="bg-white p-3 md:p-4 rounded-2xl border border-stone-100 shadow-sm flex flex-col sm:flex-row gap-3">
                  {c.image ? (
                    <img src={c.image} alt={c.title} className="w-full sm:w-24 h-40 sm:h-24 object-cover rounded-xl bg-stone-100 flex-shrink-0" />
                  ) : (
                    <div className="hidden sm:block w-24 h-24 rounded-xl bg-stone-100 flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div>
                      <a href={c.link} target="_blank" rel="noopener noreferrer" className="font-medium text-stone-900 hover:text-brand-700 inline-flex items-start gap-1 cursor-pointer">
                        {c.title} <ExternalLink size={14} className="mt-1 flex-shrink-0 text-stone-400" />
                      </a>
                      <p className="text-xs text-stone-500">
                        {[c.source, c.price, c.category !== 'uncategorized' ? c.category : null].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <input
                      aria-label="Why it works"
                      className={inputClass}
                      value={edit.reason}
                      onChange={e => setEdits(prev => ({ ...prev, [c.id]: { ...edit, reason: e.target.value } }))}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        aria-label="Size to order"
                        className={`${inputClass} w-32`}
                        value={edit.size}
                        onChange={e => setEdits(prev => ({ ...prev, [c.id]: { ...edit, size: e.target.value } }))}
                        placeholder="Size to order"
                      />
                      <Button type="button" onClick={() => approve(c)} variant="primary" size="sm" className="gap-1.5 rounded-full" disabled={busy}>
                        {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Add to shopping list
                      </Button>
                      <Button type="button" onClick={() => dismiss(c)} variant="ghost" size="sm" className="gap-1.5 text-stone-500" disabled={busy}>
                        <X size={14} /> Dismiss
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {run?.status === 'done' && candidates.length === 0 && (
        <p className="text-sm text-stone-500 text-center py-6">All caught up. Every pick has been added or dismissed.</p>
      )}
    </section>
  );
};

export default ForageTab;
