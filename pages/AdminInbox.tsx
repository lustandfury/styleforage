import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Loader2, RefreshCw, Send, Settings, Sparkles, Trash2, X, ExternalLink } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { QUESTIONS } from '../components/sections/GetReadySheet';

const PASSCODE_KEY = 'admin_passcode';

type Stage = 'intake' | 'first_look' | 'offer' | 'won' | 'lost';

interface IndexEntry {
  phone: string;
  name?: string;
  stage: Stage;
  status: 'active' | 'stopped';
  lastMessage?: string;
  lastAt: string;
  pendingDraft: boolean;
}

interface Message {
  id: string;
  direction: 'in' | 'out';
  body: string;
  at: string;
  author: 'client' | 'assistant' | 'roz';
  edited?: boolean;
}

interface Draft {
  id: string;
  code: string;
  body: string;
  purpose: string;
  status: 'pending' | 'sent' | 'discarded' | 'superseded';
  createdAt: string;
}

interface Conversation {
  phone: string;
  status: 'active' | 'stopped';
  stage: Stage;
  consent: { at: string; source: 'web' | 'text-in' };
  intake: Record<string, string | undefined>;
  recommendedTier?: string;
  lookbookSlug?: string;
  visit?: Visit;
  messages: Message[];
  drafts: Draft[];
  events: { type: string; at: string }[];
}

/** The website visit a text came from (see netlify/functions/lib/visit.ts) */
interface Visit {
  ref: string;
  at: string;
  request?: string;
  answers?: Record<string, string>;
  look?: string;
  accent?: string;
  landing?: string;
  referrer?: string;
  utm?: Record<string, string>;
  device?: 'phone' | 'computer';
}

/** What the visitor did on the site before texting: their request, answers, look and where they came from */
const VisitDetails: React.FC<{ visit: Visit }> = ({ visit }) => {
  const rows: [string, string][] = [];
  if (visit.request) rows.push(['Asked for', visit.request]);
  for (const q of QUESTIONS) {
    const id = visit.answers?.[q.id];
    const label = q.options.find((o) => o.id === id)?.label;
    if (label) rows.push([q.title, label]);
  }
  if (visit.answers?.date) rows.push(['When', visit.answers.date]);
  if (visit.answers?.clothes) rows.push(['Clothes', visit.answers.clothes]);
  if (visit.answers?.priority) rows.push(['What matters most', visit.answers.priority]);
  if (visit.answers?.piece) rows.push(['Wants to wear again', visit.answers.piece]);
  // Visits from before the two-theme site recorded 'classic' (light) and 'editorial' (dark)
  const theme = visit.look === 'classic' ? 'light' : visit.look === 'editorial' ? 'dark' : visit.look;
  if (theme === 'light' || theme === 'dark') rows.push(['Picked the theme', theme === 'dark' ? 'Dark' : 'Light']); // older visits, from before dark mode was removed
  const source = [visit.utm?.source, visit.utm?.medium, visit.utm?.campaign].filter(Boolean).join(' / ');
  rows.push(['Came from', source || visit.referrer || 'Direct, or a link with no source']);
  if (visit.landing && visit.landing !== '/') rows.push(['Landed on', visit.landing]);
  if (visit.device) rows.push(['On a', visit.device]);
  const hasDetails = rows.length > 1 || !!visit.request;
  return (
    <div className="rounded-xl bg-stone-50 border border-stone-100 p-3">
      <p className="text-xs text-stone-500 mb-2">
        From the website · ref <span className="font-mono text-stone-700">{visit.ref}</span> ·{' '}
        {new Date(visit.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
      </p>
      {hasDetails ? (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-stone-400">{k}</dt>
              <dd className="text-stone-700">{v}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm text-stone-500">The text had a reference, but no visit was recorded for it.</p>
      )}
    </div>
  );
};

interface Settings {
  assistantName: string;
  hours: { timezone: string; days: number[]; start: string; end: string; afterHoursAutoReply: boolean };
  welcomeWeb: string;
  welcomeTextIn: string;
  welcomeCheck: string;
  busyText: string;
  bookingLink?: string;
  paymentLinks: { eventReadiness?: string; retainerUpgrade?: string; retainer?: string };
}

interface Overview {
  conversations: IndexEntry[];
  funnel: Record<string, number>;
  draftsSent: number;
  draftsSentUnedited: number;
  settings: Settings;
  open: boolean;
  hoursLabel: string;
  setup: { provider: string | null; messaging: boolean; rozPhone: boolean; ai: boolean };
}

const STAGES: { id: Stage; label: string }[] = [
  { id: 'intake', label: 'Getting to know' },
  { id: 'first_look', label: 'First look' },
  { id: 'offer', label: 'Offer sent' },
  { id: 'won', label: 'Member' },
  { id: 'lost', label: 'Not a fit' },
];
const stageLabel = (s: Stage) => STAGES.find((x) => x.id === s)?.label || s;

const FUNNEL_STEPS: { key: string; label: string }[] = [
  { key: 'started', label: 'Started' },
  { key: 'replied', label: 'Replied' },
  { key: 'intake_complete', label: 'Intake done' },
  { key: 'first_look_sent', label: 'First look' },
  { key: 'offer_sent', label: 'Offer' },
  { key: 'won', label: 'Won' },
];

const INTAKE_LABELS: Record<string, string> = {
  name: 'Name',
  upcoming: 'Coming up',
  work: 'Their work',
  frustration: 'Frustration',
  nextDate: 'Next date',
  scope: 'How much to hand off',
  sizes: 'Sizes',
  loves: 'Pieces they love',
  shops: 'Where they shop',
  avoids: "What doesn't work",
  dressCode: 'Dress code',
  yearAhead: 'Year ahead',
  companyCovers: 'Company covers it?',
  notes: 'Notes',
};

function displayPhone(phone: string): string {
  const m = phone.match(/^\+1(\d{3})(\d{3})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : phone;
}

function timeAgo(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

const inputClass =
  'w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm';
const labelClass = 'block text-xs font-bold text-stone-500 uppercase tracking-widest mb-1.5';

/**
 * Inbox: chat-first onboarding conversations. The AI drafts every reply after the welcome;
 * Roz sends as is, edits, or discards. Also shows the conversion funnel and settings.
 */
export const AdminInbox: React.FC = () => {
  const navigate = useNavigate();
  const passcode = typeof window !== 'undefined' ? sessionStorage.getItem(PASSCODE_KEY) || '' : '';
  const headers = useMemo(() => ({ 'Content-Type': 'application/json', 'X-Admin-Passcode': passcode }), [passcode]);

  const [overview, setOverview] = useState<Overview | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [convo, setConvo] = useState<Conversation | null>(null);
  const [draftText, setDraftText] = useState('');
  const [freeText, setFreeText] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<Settings | null>(null);
  const [lookbooks, setLookbooks] = useState<{ slug: string; clientName: string }[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [refQuery, setRefQuery] = useState('');
  const [refResult, setRefResult] = useState<Visit | 'missing' | null>(null);

  // Look up a "(ref K7Q2)" from a text, e.g. one that went straight to Roz's phone
  const lookUpRef = async (e: React.FormEvent) => {
    e.preventDefault();
    const ref = refQuery.replace(/^.*ref\s*/i, '').replace(/[^a-z0-9]/gi, '').toUpperCase();
    if (!ref) return;
    try {
      const res = await fetch(`/.netlify/functions/visit?ref=${encodeURIComponent(ref)}`, { headers });
      setRefResult(res.ok ? await res.json() : 'missing');
    } catch {
      setRefResult('missing');
    }
  };

  useEffect(() => {
    if (!passcode) navigate('/admin', { replace: true });
  }, [passcode, navigate]);

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch('/.netlify/functions/inbox', { headers });
      if (res.status === 401) {
        navigate('/admin', { replace: true });
        return;
      }
      if (!res.ok) throw new Error();
      setOverview(await res.json());
    } catch {
      setError('Could not load the inbox.');
    }
  }, [headers, navigate]);

  const loadConvo = useCallback(
    async (phone: string) => {
      try {
        const res = await fetch(`/.netlify/functions/inbox?phone=${encodeURIComponent(phone)}`, { headers });
        if (!res.ok) throw new Error();
        const data: Conversation = await res.json();
        setConvo((prev) => {
          // Only reset the draft editor when a different draft arrives
          const pending = data.drafts.find((d) => d.status === 'pending');
          const prevPending = prev?.drafts.find((d) => d.status === 'pending');
          if (prev?.phone !== data.phone || pending?.id !== prevPending?.id) setDraftText(pending?.body || '');
          return data;
        });
      } catch {
        setError('Could not load that conversation.');
      }
    },
    [headers]
  );

  useEffect(() => {
    if (!passcode) return;
    loadOverview();
    fetch('/.netlify/functions/cms-lookbooks', { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setLookbooks(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [passcode, loadOverview, headers]);

  // Keep things fresh while Roz has the inbox open
  useEffect(() => {
    const id = window.setInterval(() => {
      loadOverview();
      if (selected) loadConvo(selected);
    }, 15000);
    return () => window.clearInterval(id);
  }, [selected, loadOverview, loadConvo]);

  const open = (phone: string) => {
    setSelected(phone);
    setConvo(null);
    setConfirmDelete(false);
    setError('');
    loadConvo(phone);
  };

  const act = async (action: string, extra: Record<string, unknown> = {}) => {
    if (!convo) return;
    setBusy(action);
    setError('');
    try {
      const res = await fetch('/.netlify/functions/inbox', {
        method: 'POST',
        headers,
        body: JSON.stringify({ phone: convo.phone, action, ...extra }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      if (action === 'delete') {
        setSelected(null);
        setConvo(null);
      } else if (action === 'regenerate') {
        // Drafting runs in the background; check back shortly
        window.setTimeout(() => loadConvo(convo.phone), 6000);
      } else {
        setConvo(data);
        if (action === 'send' || action === 'discard') setDraftText('');
        if (action === 'message') setFreeText('');
      }
      loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(null);
    }
  };

  const saveSettings = async () => {
    if (!settingsDraft) return;
    setBusy('settings');
    try {
      const res = await fetch('/.netlify/functions/inbox', { method: 'PUT', headers, body: JSON.stringify({ settings: settingsDraft }) });
      if (!res.ok) throw new Error();
      setShowSettings(false);
      loadOverview();
    } catch {
      setError('Could not save settings.');
    } finally {
      setBusy(null);
    }
  };

  const createLookbook = async () => {
    if (!convo) return;
    setBusy('lookbook');
    try {
      const res = await fetch('/.netlify/functions/cms-lookbooks', {
        method: 'POST',
        headers,
        body: JSON.stringify({ clientName: convo.intake.name || displayPhone(convo.phone) }),
      });
      if (!res.ok) throw new Error();
      const lb = await res.json();
      setLookbooks((prev) => [lb, ...prev]);
      await act('link-lookbook', { slug: lb.slug });
    } catch {
      setError('Could not create a lookbook.');
    } finally {
      setBusy(null);
    }
  };

  const pending = convo?.drafts.find((d) => d.status === 'pending');
  const setup = overview?.setup;
  const missing = setup
    ? [
        !setup.messaging && 'a messaging provider (Sendblue or Twilio)',
        !setup.rozPhone && "Roz's phone number (ROZ_PHONE) for approvals by text",
        !setup.ai && 'the Claude API key (ANTHROPIC_API_KEY) for drafts',
      ].filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-stone-50">
      <Helmet>
        <title>Inbox | Style Forage Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <header className="bg-white border-b border-stone-100 sticky top-0 z-10">
        <div className="px-4 py-3 md:py-4 flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="text-stone-500 hover:text-brand-600 transition-colors p-1 cursor-pointer" aria-label="Back to lookbooks">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="font-serif text-lg md:text-xl text-stone-900">Inbox</h1>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="gap-1.5 text-stone-500" onClick={() => { loadOverview(); if (selected) loadConvo(selected); }}>
              <RefreshCw size={16} /> <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-stone-500"
              onClick={() => {
                setSettingsDraft(overview?.settings ? JSON.parse(JSON.stringify(overview.settings)) : null);
                setShowSettings(true);
              }}
              disabled={!overview}
            >
              <Settings size={16} /> <span className="hidden sm:inline">Settings</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 md:py-6 max-w-6xl mx-auto space-y-4">
        {missing.length > 0 && (
          <div className="p-4 rounded-xl bg-sand-50 border border-stone-200 text-sm text-stone-700">
            Before this goes live, add {missing.join(', ')} in Netlify's environment settings.
          </div>
        )}
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">{error}</div>
        )}

        {overview && (
          <p className="text-sm text-stone-600 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${overview.open ? 'bg-brand-500' : 'bg-stone-400'}`} aria-hidden />
            {overview.open
              ? `You're in (${overview.hoursLabel}). New clients: ${overview.settings.assistantName} checks if you're free to chat and texts you. Drafts are texted to you for approval.`
              : overview.settings.hours.afterHoursAutoReply
                ? `After hours (you're in ${overview.hoursLabel}). ${overview.settings.assistantName} asks getting-to-know-you questions on its own; everything else waits for your morning text.`
                : `After hours (you're in ${overview.hoursLabel}). Drafts wait for your morning text.`}
          </p>
        )}

        {/* Look up a visit by the reference at the end of a text */}
        <section className="bg-white rounded-2xl border border-stone-100 p-4 md:p-5 space-y-3" aria-label="Look up a reference">
          <form onSubmit={lookUpRef} className="flex flex-wrap items-center gap-2">
            <label htmlFor="ref-lookup" className="text-sm text-stone-600">
              Older texts from the site end with <span className="font-mono">(ref K7Q2)</span>; new ones don&apos;t. Look one up:
            </label>
            <input
              id="ref-lookup"
              value={refQuery}
              onChange={(e) => {
                setRefQuery(e.target.value);
                setRefResult(null);
              }}
              placeholder="K7Q2"
              className="w-28 px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm font-mono uppercase"
              autoComplete="off"
            />
            <Button type="submit" variant="secondary" size="sm" disabled={!refQuery.trim()}>Look up</Button>
          </form>
          {refResult === 'missing' && <p className="text-sm text-stone-500">No visit with that reference.</p>}
          {refResult && refResult !== 'missing' && <VisitDetails visit={refResult} />}
        </section>

        {/* Funnel */}
        {overview && (
          <section className="bg-white rounded-2xl border border-stone-100 p-4 md:p-5" aria-label="Conversion funnel">
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-xs font-bold text-stone-500 uppercase tracking-widest">Funnel</h2>
              <p className="text-xs text-stone-400">
                {overview.draftsSent > 0
                  ? `${overview.draftsSentUnedited} of ${overview.draftsSent} drafts sent without edits`
                  : 'No drafts sent yet'}
                {overview.funnel.stopped ? ` · ${overview.funnel.stopped} opted out` : ''}
                {overview.funnel.lost ? ` · ${overview.funnel.lost} not a fit` : ''}
              </p>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {FUNNEL_STEPS.map((step) => {
                const count = overview.funnel[step.key] || 0;
                const started = overview.funnel.started || 0;
                return (
                  <div key={step.key} className="rounded-xl bg-stone-50 px-3 py-2.5">
                    <div className="font-serif text-2xl text-stone-900">{count}</div>
                    <div className="text-xs text-stone-500">{step.label}</div>
                    {step.key !== 'started' && started > 0 && (
                      <div className="text-xs text-stone-400">{Math.round((count / started) * 100)}%</div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="grid md:grid-cols-[18rem_1fr] gap-4 items-start">
          {/* Conversation list */}
          <section className={`bg-white rounded-2xl border border-stone-100 overflow-hidden ${selected ? 'hidden md:block' : ''}`} aria-label="Conversations">
            {!overview ? (
              <div className="p-6 text-center text-stone-400"><Loader2 className="animate-spin mx-auto" size={20} /></div>
            ) : overview.conversations.length === 0 ? (
              <p className="p-6 text-sm text-stone-500 text-center">No conversations yet. They'll appear here when someone texts or signs up on the site.</p>
            ) : (
              <ul className="divide-y divide-stone-100">
                {overview.conversations.map((c) => (
                  <li key={c.phone}>
                    <button
                      type="button"
                      onClick={() => open(c.phone)}
                      className={`w-full text-left px-4 py-3 cursor-pointer transition-colors ${selected === c.phone ? 'bg-brand-50' : 'hover:bg-stone-50'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-stone-900 truncate flex items-center gap-2">
                          {c.pendingDraft && <span className="w-2 h-2 rounded-full bg-[#FDD245] flex-shrink-0" aria-label="Draft waiting" />}
                          {c.name || displayPhone(c.phone)}
                        </span>
                        <span className="text-xs text-stone-400 flex-shrink-0">{timeAgo(c.lastAt)}</span>
                      </div>
                      <div className="text-xs text-stone-500 mt-0.5">
                        {c.status === 'stopped' ? 'Opted out' : stageLabel(c.stage)}
                      </div>
                      {c.lastMessage && <p className="text-sm text-stone-500 truncate mt-1">{c.lastMessage}</p>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Conversation */}
          <section className={`${selected ? '' : 'hidden md:block'}`} aria-label="Conversation">
            {!selected ? (
              <div className="bg-white rounded-2xl border border-stone-100 p-10 text-center text-sm text-stone-400">
                Pick a conversation to read it and approve replies.
              </div>
            ) : !convo ? (
              <div className="bg-white rounded-2xl border border-stone-100 p-10 text-center text-stone-400"><Loader2 className="animate-spin mx-auto" size={20} /></div>
            ) : (
              <div className="space-y-4">
                {/* Header + controls */}
                <div className="bg-white rounded-2xl border border-stone-100 p-4 md:p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <button type="button" onClick={() => setSelected(null)} className="md:hidden text-sm text-brand-700 mb-2 cursor-pointer">← All conversations</button>
                      <h2 className="font-serif text-xl text-stone-900">{convo.intake.name || displayPhone(convo.phone)}</h2>
                      <p className="text-xs text-stone-500">
                        {displayPhone(convo.phone)} · {convo.consent.source === 'web' ? 'Signed up on the website' : 'Texted in'}
                        {convo.status === 'stopped' && <span className="text-red-600"> · Opted out</span>}
                        {convo.recommendedTier && <> · Suggested: {convo.recommendedTier === 'membership' ? 'retainer' : convo.recommendedTier === 'event-edit' ? 'event styling' : convo.recommendedTier.replace('-', ' ')}</>}
                      </p>
                    </div>
                    <select
                      aria-label="Stage"
                      value={convo.stage}
                      onChange={(e) => act('stage', { stage: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm cursor-pointer"
                    >
                      {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </div>

                  {/* What we know */}
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    {Object.entries(INTAKE_LABELS).map(([key, label]) =>
                      convo.intake[key] ? (
                        <div key={key}>
                          <dt className="text-xs text-stone-400">{label}</dt>
                          <dd className="text-stone-700">{convo.intake[key]}</dd>
                        </div>
                      ) : null
                    )}
                  </dl>

                  {convo.visit && <VisitDetails visit={convo.visit} />}

                  {/* Lookbook for the first look */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <select
                      aria-label="Linked lookbook"
                      value={convo.lookbookSlug || ''}
                      onChange={(e) => act('link-lookbook', { slug: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm cursor-pointer max-w-full"
                    >
                      <option value="">No lookbook linked</option>
                      {lookbooks.map((lb) => <option key={lb.slug} value={lb.slug}>{lb.clientName}</option>)}
                    </select>
                    {convo.lookbookSlug ? (
                      <Link to={`/admin/${convo.lookbookSlug}/ai`} className="text-sm text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 cursor-pointer">
                        <Sparkles size={14} /> Find picks for the first look
                      </Link>
                    ) : (
                      <Button variant="secondary" size="sm" onClick={createLookbook} disabled={busy === 'lookbook'}>
                        {busy === 'lookbook' ? 'Creating…' : 'Create lookbook'}
                      </Button>
                    )}
                  </div>
                  {convo.lookbookSlug && (
                    <p className="text-xs text-stone-400">Drafts will include this client's private lookbook link when it's time for the first look.</p>
                  )}
                </div>

                {/* Thread */}
                <div className="bg-white rounded-2xl border border-stone-100 p-4 md:p-5 space-y-3 max-h-[60vh] overflow-y-auto">
                  {convo.messages.map((m) => (
                    <div key={m.id} className={`flex ${m.direction === 'in' ? 'justify-start' : 'justify-end'}`}>
                      <div className="max-w-[85%]">
                        <div
                          className={`px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
                            m.direction === 'in' ? 'bg-stone-100 text-stone-800 rounded-bl-md' : 'bg-[#122318] text-white rounded-br-md'
                          }`}
                        >
                          {m.body}
                        </div>
                        <p className={`text-[11px] text-stone-400 mt-1 ${m.direction === 'in' ? '' : 'text-right'}`}>
                          {m.author === 'assistant' ? `${overview?.settings.assistantName || 'Assistant'} (AI)` : m.author === 'roz' ? (m.edited ? 'Roz (edited draft)' : 'Approved by Roz') : ''}
                          {m.author !== 'client' && ' · '}
                          {new Date(m.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Draft approval */}
                {convo.status !== 'stopped' && (
                  <div className="bg-white rounded-2xl border border-stone-100 p-4 md:p-5 space-y-3">
                    {pending ? (
                      <>
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold text-stone-500 uppercase tracking-widest flex items-center gap-1.5">
                            <Sparkles size={14} className="text-brand-600" /> Draft reply
                          </h3>
                          <span className="text-xs text-stone-400">By text: reply 1 to send · code {pending.code}</span>
                        </div>
                        <textarea
                          aria-label="Draft reply"
                          rows={4}
                          className={`${inputClass} resize-y`}
                          value={draftText}
                          onChange={(e) => setDraftText(e.target.value)}
                        />
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            className="gap-1.5 rounded-full"
                            disabled={!!busy || !draftText.trim()}
                            onClick={() => act('send', { draftId: pending.id, body: draftText })}
                          >
                            {busy === 'send' ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                            {draftText.trim() === pending.body ? 'Send' : 'Send my version'}
                          </Button>
                          <Button variant="ghost" size="sm" className="gap-1.5" disabled={!!busy} onClick={() => act('regenerate')}>
                            <RefreshCw size={14} /> {busy === 'regenerate' ? 'Redrafting…' : 'Redraft'}
                          </Button>
                          <Button variant="ghost" size="sm" className="gap-1.5 text-stone-500" disabled={!!busy} onClick={() => act('discard', { draftId: pending.id })}>
                            <X size={14} /> Discard
                          </Button>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="text-xs font-bold text-stone-500 uppercase tracking-widest">Write a message</h3>
                        <textarea
                          aria-label="Message"
                          rows={3}
                          className={`${inputClass} resize-y`}
                          value={freeText}
                          onChange={(e) => setFreeText(e.target.value)}
                          placeholder="Send something yourself, or ask for a draft."
                        />
                        <div className="flex flex-wrap gap-2">
                          <Button variant="primary" size="sm" className="gap-1.5 rounded-full" disabled={!!busy || !freeText.trim()} onClick={() => act('message', { body: freeText })}>
                            <Send size={14} /> Send
                          </Button>
                          <Button variant="ghost" size="sm" className="gap-1.5" disabled={!!busy} onClick={() => act('regenerate')}>
                            <Sparkles size={14} /> {busy === 'regenerate' ? 'Drafting…' : 'Draft a reply'}
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div className="flex justify-end">
                  {confirmDelete ? (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-stone-600">Delete this conversation and everything in it?</span>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => act('delete')}>Delete</Button>
                      <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>Cancel</Button>
                    </div>
                  ) : (
                    <Button variant="ghost" size="sm" className="gap-1.5 text-stone-400 hover:text-red-600" onClick={() => setConfirmDelete(true)}>
                      <Trash2 size={14} /> Delete conversation
                    </Button>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Settings */}
      {showSettings && settingsDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowSettings(false)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-5 max-h-[90vh] overflow-y-auto space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg text-stone-900">Inbox settings</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowSettings(false)} aria-label="Close"><X size={20} /></Button>
            </div>
            <div>
              <label htmlFor="s-name" className={labelClass}>Assistant's name</label>
              <input id="s-name" className={inputClass} value={settingsDraft.assistantName} onChange={(e) => setSettingsDraft({ ...settingsDraft, assistantName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <p className={labelClass}>Your hours</p>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Days">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label, day) => {
                  const on = settingsDraft.hours.days.includes(day);
                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setSettingsDraft({
                          ...settingsDraft,
                          hours: { ...settingsDraft.hours, days: on ? settingsDraft.hours.days.filter((d) => d !== day) : [...settingsDraft.hours.days, day] },
                        })
                      }
                      className={`px-3 py-1.5 rounded-full text-sm border-2 cursor-pointer ${on ? 'border-stone-900 bg-white text-stone-900' : 'border-transparent bg-stone-50 text-stone-500'}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2">
                <input aria-label="Start time" type="time" className={`${inputClass} w-auto`} value={settingsDraft.hours.start} onChange={(e) => setSettingsDraft({ ...settingsDraft, hours: { ...settingsDraft.hours, start: e.target.value } })} />
                <span className="text-stone-400 text-sm">to</span>
                <input aria-label="End time" type="time" className={`${inputClass} w-auto`} value={settingsDraft.hours.end} onChange={(e) => setSettingsDraft({ ...settingsDraft, hours: { ...settingsDraft.hours, end: e.target.value } })} />
                <span className="text-xs text-stone-400">Toronto time</span>
              </div>
              <label className="flex items-start gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1 cursor-pointer"
                  checked={settingsDraft.hours.afterHoursAutoReply}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, hours: { ...settingsDraft.hours, afterHoursAutoReply: e.target.checked } })}
                />
                <span>
                  When you're away (after hours, or busy when a new client texts), let {settingsDraft.assistantName} ask getting-to-know-you questions on its own.
                  <span className="block text-xs text-stone-400">First looks, prices and offers always wait for you.</span>
                </span>
              </label>
            </div>
            <div>
              <label htmlFor="s-check" className={labelClass}>In hours: checking if you're free</label>
              <textarea id="s-check" rows={3} className={inputClass} value={settingsDraft.welcomeCheck} onChange={(e) => setSettingsDraft({ ...settingsDraft, welcomeCheck: e.target.value })} />
              <p className="text-xs text-stone-400 mt-1">
                Sent right away in business hours; you get a text: 1 to chat now, 0 if you're busy, or type your own hello. If you don't answer in 5 minutes, the message below goes out and {settingsDraft.assistantName} starts getting details. Keep the AI disclosure and the STOP line.
              </p>
            </div>
            <div>
              <label htmlFor="s-busy" className={labelClass}>When you're busy</label>
              <textarea id="s-busy" rows={2} className={inputClass} value={settingsDraft.busyText} onChange={(e) => setSettingsDraft({ ...settingsDraft, busyText: e.target.value })} />
            </div>
            <div>
              <label htmlFor="s-web" className={labelClass}>After hours welcome: signed up on the site</label>
              <textarea id="s-web" rows={4} className={inputClass} value={settingsDraft.welcomeWeb} onChange={(e) => setSettingsDraft({ ...settingsDraft, welcomeWeb: e.target.value })} />
              <p className="text-xs text-stone-400 mt-1">{'{name}'}, {'{assistant}'} and {'{availability}'} (whether you're in right now) are filled in. Keep the AI disclosure and the STOP line.</p>
            </div>
            <div>
              <label htmlFor="s-in" className={labelClass}>After hours welcome: texted in first</label>
              <textarea id="s-in" rows={4} className={inputClass} value={settingsDraft.welcomeTextIn} onChange={(e) => setSettingsDraft({ ...settingsDraft, welcomeTextIn: e.target.value })} />
            </div>
            <div className="space-y-3">
              <p className={labelClass}>Payment links (Stripe), used in offers</p>
              {([
                ['eventReadiness', 'One event ($195)'],
                ['retainerUpgrade', 'Evergreen, first quarter after One event ($1,305)'],
                ['retainer', 'Evergreen, quarterly ($1,500)'],
              ] as const).map(([key, label]) => (
                <div key={key}>
                  <label htmlFor={`s-${key}`} className="text-xs text-stone-500">{label}</label>
                  <input
                    id={`s-${key}`}
                    className={inputClass}
                    placeholder="https://buy.stripe.com/…"
                    value={settingsDraft.paymentLinks[key] || ''}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, paymentLinks: { ...settingsDraft.paymentLinks, [key]: e.target.value } })}
                  />
                </div>
              ))}
              <div>
                <label htmlFor="s-booking" className="text-xs text-stone-500">Wardrobe Plan booking</label>
                <input id="s-booking" className={inputClass} value={settingsDraft.bookingLink || ''} onChange={(e) => setSettingsDraft({ ...settingsDraft, bookingLink: e.target.value })} />
              </div>
            </div>
            {overview?.setup.provider && (
              <p className="text-xs text-stone-400 flex items-center gap-1">
                Sending through {overview.setup.provider === 'sendblue' ? 'Sendblue (iMessage, with SMS fallback)' : 'Twilio (SMS)'}.
                <a href={overview.setup.provider === 'sendblue' ? 'https://dashboard.sendblue.com' : 'https://console.twilio.com'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-brand-700 cursor-pointer">
                  Dashboard <ExternalLink size={12} />
                </a>
              </p>
            )}
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" size="sm" onClick={() => setShowSettings(false)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={saveSettings} disabled={busy === 'settings'}>{busy === 'settings' ? 'Saving…' : 'Save'}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInbox;
