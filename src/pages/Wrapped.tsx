import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Download, Disc3, Music2, RefreshCw, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAdminRole } from '@/hooks/useAdminRole';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

type Account = { id: string; name: string; account_type: string };
type Release = { id: string; artist_id: string; title: string; release_date: string; release_type: string | null; cover_art_url: string | null; status: string; total_tracks: number | null; artist_account_id: string | null };
type ArtistAccount = { id: string; artist_name: string; signing_status: string };
type StreamRow = { streams: number | null; release_id: string | null; period_month: number; period_year: number };
type EarningsRow = { currency: string; total_earnings: number | null };

const BRAND_LOGO = '/lovable-uploads/e567dcac-3939-45da-9177-42729283dcd9.png';
const fmt = (value: number) => new Intl.NumberFormat().format(Math.round(value || 0));

const WrappedBrand = ({ dark = false }: { dark?: boolean }) => (
  <div className="flex items-center gap-2">
    <img src={BRAND_LOGO} alt="MALPINOHdistro" className="h-8 w-8 object-contain" />
    <span className={`text-xs font-black tracking-[.18em] ${dark ? 'text-white' : 'text-foreground'}`}>MALPINOH<span className="text-fuchsia-400">DISTRO</span></span>
  </div>
);

const Wrapped: React.FC = () => {
  const { isAdmin, loading: roleLoading } = useAdminRole();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [releases, setReleases] = useState<Release[]>([]);
  const [streams, setStreams] = useState<StreamRow[]>([]);
  const [earnings, setEarnings] = useState<EarningsRow[]>([]);
  const [signedCount, setSignedCount] = useState(0);
  const [roster, setRoster] = useState<ArtistAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [slideIndex, setSlideIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (roleLoading || !isAdmin) return;
    let active = true;
    supabase.rpc('get_wrapped_2026_admin_accounts').then(({ data, error: queryError }) => {
      if (!active) return;
      if (queryError) { setError(queryError.message); return; }
      const list = (data || []) as Account[];
      setAccounts(list);
      if (list.length) setSelectedId((current) => current || list[0].id);
    });
    return () => { active = false; };
  }, [isAdmin, roleLoading]);

  const selected = useMemo(() => accounts.find((account) => account.id === selectedId), [accounts, selectedId]);

  const loadWrapped = useCallback(async () => {
    if (!selected) return;
    setLoading(true);
    setError('');
    try {
      const { data, error: previewError } = await supabase.rpc('get_wrapped_2026_admin_preview', { p_artist_id: selected.id });
      if (previewError) throw previewError;
      const payload = (data || {}) as { releases?: Release[]; streams?: StreamRow[]; earnings?: EarningsRow[]; roster?: ArtistAccount[] };
      const releaseRows = payload.releases || [];
      const streamRows = payload.streams || [];
      const earningRows = payload.earnings || [];
      const rosterRows = payload.roster || [];
      setReleases(releaseRows);
      setStreams(streamRows);
      setEarnings(earningRows);
      setRoster(selected.account_type === 'label' ? rosterRows : []);
      setSignedCount(selected.account_type === 'label' ? rosterRows.length : 0);
      setSlideIndex(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Wrapped data could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [selected]);

  useEffect(() => { void loadWrapped(); }, [loadWrapped]);

  const totalStreams = streams.reduce((sum, row) => sum + Number(row.streams || 0), 0);
  const unlinkedStreamRows = streams.filter((row) => !row.release_id);
  const unlinkedStreamTotal = unlinkedStreamRows.reduce((sum, row) => sum + Number(row.streams || 0), 0);
  const yearReleases = releases.filter((release) => release.artist_id === selected?.id && release.status === 'Approved' && release.release_date >= '2026-01-01' && release.release_date <= '2026-12-31');
  const monthly = Array.from({ length: 12 }, (_, index) => ({
    month: new Date(2026, index, 1).toLocaleString('en', { month: 'long' }),
    streams: streams.filter((row) => row.period_month === index + 1).reduce((sum, row) => sum + Number(row.streams || 0), 0),
  }));
  const strongestMonth = [...monthly].sort((a, b) => b.streams - a.streams)[0];
  const releaseStreams = releases.map((release) => ({
    ...release,
    streams: streams.filter((row) => row.release_id === release.id).reduce((sum, row) => sum + Number(row.streams || 0), 0),
  })).filter((release) => release.streams > 0).sort((a, b) => b.streams - a.streams);
  const earningsByCurrency = useMemo(() => earnings.reduce<Record<string, number>>((result, row) => {
    const currency = row.currency || 'Unspecified';
    result[currency] = (result[currency] || 0) + Number(row.total_earnings || 0);
    return result;
  }, {}), [earnings]);
  const earningsText = useMemo(
    () => Object.entries(earningsByCurrency).map(([currency, amount]) => currency + ' ' + amount.toLocaleString(undefined, { maximumFractionDigits: 2 })),
    [earningsByCurrency],
  );
  const artistRankings = roster.map((artist) => ({ name: artist.artist_name, streams: releases.filter((release) => release.artist_account_id === artist.id).reduce((sum, release) => sum + streams.filter((row) => row.release_id === release.id).reduce((releaseSum, row) => releaseSum + Number(row.streams || 0), 0), 0) })).filter((artist) => artist.streams > 0).sort((a, b) => b.streams - a.streams);
  const slides = useMemo(() => [
    { eyebrow: 'YOUR YEAR IN MUSIC', title: 'WRAPPED', value: '2026', detail: selected?.name || 'MALPINOHdistro artist', kind: 'intro' },
    { eyebrow: 'THE YEAR IN NUMBERS', title: 'MUSIC STREAMS', value: fmt(totalStreams), detail: selected?.account_type === 'label' ? 'Reported streams credited to this label account · 2026 reports available so far' : 'Reported music streams · 2026 reports available so far', kind: 'stat' },
    { eyebrow: 'YOUR CATALOGUE', title: 'APPROVED RELEASES IN 2026', value: fmt(yearReleases.length), detail: 'Approved releases with a release date in 2026', kind: 'stat' },
    { eyebrow: 'YOUR PEAK', title: 'STRONGEST MONTH', value: totalStreams > 0 ? strongestMonth.month.toUpperCase() : 'NOT AVAILABLE', detail: totalStreams > 0 ? `${fmt(strongestMonth.streams)} reported music streams` : 'No monthly stream records available', kind: 'stat' },
    { eyebrow: 'YOUR BIGGEST RELEASE', title: releaseStreams[0]?.title || 'NO LINKED RELEASE DATA', value: releaseStreams[0] ? fmt(releaseStreams[0].streams) : '—', detail: '2026 reported streams linked to this release', kind: 'release' },
    { eyebrow: 'YOUR TOP RELEASES', title: 'CATALOGUE HIGHLIGHTS', value: releaseStreams.slice(0, 5).map((r, i) => `${i + 1}. ${r.title} — ${fmt(r.streams)}`).join(' • ') || 'No release-linked stream records', detail: 'Includes collaborative releases when this account is credited in the monthly stream report.', kind: 'list' },
    ...(selected?.account_type === 'label' ? [{ eyebrow: 'YOUR LABEL ROSTER', title: 'LEADING ARTISTS', value: artistRankings.slice(0, 5).map((artist, i) => `${i + 1}. ${artist.name} — ${fmt(artist.streams)}`).join(' • ') || 'NO ATTRIBUTABLE ARTIST DATA', detail: 'Based on this label account’s reported streams for releases linked to signed artist accounts.', kind: 'list' }] : []),
    { eyebrow: 'TIKTOK UGC', title: 'UGC STREAMS', value: 'NOT AVAILABLE', detail: 'TikTok UGC data source has not yet been verified. This is separate from music streams.', kind: 'notice' },
    { eyebrow: 'YOUR ROYALTIES', title: 'REPORTED ROYALTIES', value: earningsText.join(' · ') || 'NOT AVAILABLE', detail: 'Reported account-level royalty totals. Currencies are shown separately; no conversion is applied.', kind: 'list' },
    { eyebrow: 'THANK YOU FOR THE MUSIC', title: 'THAT WAS YOUR 2026', value: selected?.name || '', detail: 'Powered by MALPINOHdistro', kind: 'outro' },
  ], [selected?.name, selected?.account_type, totalStreams, yearReleases.length, streams.length, strongestMonth.month, strongestMonth.streams, releaseStreams, earningsText, artistRankings]);

  const downloadShareCard = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const gradient = ctx.createLinearGradient(0, 0, 1080, 1920);
    gradient.addColorStop(0, '#100d20');
    gradient.addColorStop(0.55, '#3b1458');
    gradient.addColorStop(1, '#111827');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.fillStyle = 'rgba(217,70,239,.18)';
    ctx.beginPath(); ctx.arc(900, 250, 300, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5d0fe';
    ctx.font = 'bold 34px Arial';
    ctx.fillText('MALPINOHdistro', 540, 210);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 76px Arial';
    ctx.fillText(slides[slideIndex].eyebrow, 540, 610, 930);
    ctx.font = '900 104px Arial';
    const value = slides[slideIndex].value;
    const lines = value.length > 20 ? value.match(/.{1,18}(?:\s|$)/g)?.slice(0, 5) || [value.slice(0, 22)] : [value];
    lines.forEach((line, index) => ctx.fillText(line.trim(), 540, 850 + index * 125, 940));
    ctx.fillStyle = '#e9d5ff';
    ctx.font = '42px Arial';
    ctx.fillText(slides[slideIndex].title, 540, 1450, 930);
    ctx.font = '30px Arial';
    ctx.fillText('MALPINOHdistro Wrapped 2026', 540, 1780);
    const logo = new Image();
    const logoReady = new Promise<boolean>((resolve) => {
      logo.onload = () => resolve(true);
      logo.onerror = () => resolve(false);
    });
    logo.src = BRAND_LOGO;
    const logoLoaded = await logoReady;
    if (!logoLoaded || !logo.naturalWidth) {
      setError('The MALPINOHdistro logo could not be loaded. The share card was not downloaded so every export keeps the required logo.');
      return;
    }
    ctx.drawImage(logo, 500, 80, 80, 80);
    const link = document.createElement('a');
    link.download = `malpinohdistro-wrapped-2026-slide-${slideIndex + 1}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (roleLoading) return <div className="p-8 text-sm text-muted-foreground">Checking administrator access…</div>;
  if (!isAdmin) return <div className="p-8"><Card><CardContent className="p-6">MALPINOHdistro Wrapped beta is restricted to full administrators.</CardContent></Card></div>;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-3 py-5 pb-24 sm:px-6 sm:py-8">
      <section className="relative overflow-hidden rounded-3xl bg-[#100d20] p-6 text-white sm:p-9">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-fuchsia-600/30 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div><WrappedBrand dark/><p className="mt-8 text-xs font-bold uppercase tracking-[.28em] text-fuchsia-200">Private administrator preview</p><h1 className="mt-2 text-4xl font-black tracking-tight sm:text-6xl">WRAPPED<br/><span className="text-fuchsia-300">2026.</span></h1><p className="mt-3 max-w-lg text-sm text-white/70">A year in music, catalogue and verified royalty reporting. Preview artist and label accounts before public release.</p></div>
          <Badge className="border border-amber-300/30 bg-amber-300/10 text-amber-200">BETA · ADMIN ONLY</Badge>
        </div>
      </section>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-primary"/> Preview an account</CardTitle><CardDescription>Choose an artist or label account to inspect its 2026 source data.</CardDescription></CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Select value={selectedId} onValueChange={setSelectedId}><SelectTrigger className="w-full sm:max-w-md"><SelectValue placeholder="Select artist or label"/></SelectTrigger><SelectContent>{accounts.map((account) => <SelectItem key={account.id} value={account.id}>{account.name} · {account.account_type}</SelectItem>)}</SelectContent></Select>
          <Button variant="outline" onClick={() => void loadWrapped()} disabled={!selected || loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}/>Refresh data</Button>
        </CardContent>
      </Card>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0"/>{error}</div>}
      {selected && <>
        <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{selected.name}</h2><p className="text-sm text-muted-foreground">2026 account preview · {selected.account_type}</p></div><Badge variant="outline">Preview only</Badge></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card><CardContent className="p-5"><Music2 className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">{selected.account_type === 'label' ? 'Streams credited to this label account' : 'Reported music streams'}</p><p className="mt-1 text-2xl font-black tabular-nums">{loading ? '—' : fmt(totalStreams)}</p></CardContent></Card>
          <Card><CardContent className="p-5"><Disc3 className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">Approved releases dated in 2026</p><p className="mt-1 text-2xl font-black tabular-nums">{loading ? '—' : fmt(yearReleases.length)}</p></CardContent></Card>
          <Card><CardContent className="p-5"><Users className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">{selected.account_type === 'label' ? 'Signed artist accounts' : 'Tracks across releases'}</p><p className="mt-1 text-2xl font-black tabular-nums">{loading ? '—' : selected.account_type === 'label' ? fmt(signedCount) : fmt(yearReleases.reduce((sum, item) => sum + Number(item.total_tracks || 0), 0))}</p></CardContent></Card>
          <Card><CardContent className="p-5"><Sparkles className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">Strongest reported month</p><p className="mt-1 text-2xl font-black">{loading || totalStreams <= 0 ? '—' : strongestMonth.month}</p><p className="text-xs text-muted-foreground">{loading || totalStreams <= 0 ? 'No monthly data' : fmt(strongestMonth.streams) + ' streams'}</p></CardContent></Card>
        </div>

        <Card className="overflow-hidden border-0 bg-[#100d20] text-white shadow-xl" onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (touchStartX.current === null) return; const delta = event.changedTouches[0]?.clientX - touchStartX.current; touchStartX.current = null; if (delta < -45) setSlideIndex((value) => (value + 1) % slides.length); if (delta > 45) setSlideIndex((value) => Math.max(0, value - 1)); }}>
          <CardContent className="p-0">
            <div className="flex gap-1 px-4 pt-4">{slides.map((slide, index) => <div key={slide.title + index} className={`h-1.5 flex-1 rounded-full ${index <= slideIndex ? 'bg-fuchsia-300' : 'bg-white/20'}`}/>)}</div>
            <div className="flex min-h-[420px] flex-col justify-between p-7 sm:min-h-[500px] sm:p-12">
              <div><WrappedBrand dark/><p className="mt-12 text-xs font-bold tracking-[.25em] text-fuchsia-200">{slides[slideIndex].eyebrow}</p><h3 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">{slides[slideIndex].title}</h3><p className="mt-8 break-words text-4xl font-black leading-tight text-fuchsia-200 sm:text-6xl">{slides[slideIndex].value}</p><p className="mt-5 max-w-2xl text-sm text-white/70 sm:text-base">{slides[slideIndex].detail}</p></div>
              <div className="mt-12 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-white/50">MALPINOHdistro Wrapped · 2026</span><div className="flex gap-2"><Button variant="secondary" size="sm" onClick={downloadShareCard}><Download className="mr-2 h-4 w-4"/>Save slide</Button><Button variant="outline" size="icon" className="border-white/20 bg-white/10 text-white hover:bg-white/20" disabled={slideIndex === 0} onClick={() => setSlideIndex((value) => Math.max(0, value - 1))}><ArrowLeft className="h-4 w-4"/></Button><Button size="icon" onClick={() => setSlideIndex((value) => (value + 1) % slides.length)}><ArrowRight className="h-4 w-4"/></Button></div></div>
            </div>
          </CardContent>
        </Card>
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted-foreground">Slide {slideIndex + 1} of {slides.length} · Use the arrows to move through the story.</p><Button variant="ghost" size="sm" onClick={() => setSlideIndex(0)}>Replay from start</Button></div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card><CardHeader><CardTitle>Stream data coverage</CardTitle><CardDescription>Music streams are based on processed monthly royalty reports.</CardDescription></CardHeader><CardContent className="space-y-3"><div className="rounded-xl border p-4"><p className="text-sm font-semibold">Music streams</p><p className="text-2xl font-black">{fmt(totalStreams)}</p><p className="text-xs text-muted-foreground">Reported totals · available 2026 monthly reports</p></div><div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"><p className="text-sm font-semibold text-amber-700 dark:text-amber-300">TikTok UGC streams</p><p className="mt-1 text-sm text-muted-foreground">UGC source not yet verified. It is intentionally shown separately and no figure is estimated.</p></div><div className="rounded-xl border p-4"><p className="text-sm font-semibold">Stream records not linked to a release</p><p className="text-xl font-bold">{fmt(unlinkedStreamTotal)}</p><p className="text-xs text-muted-foreground">{fmt(unlinkedStreamRows.length)} monthly records are not included in release rankings.</p></div><p className="text-xs text-muted-foreground">No DSP/platform ranking is shown. Music streams and TikTok UGC are never combined.</p></CardContent></Card>
          <Card><CardHeader><CardTitle>Verified earnings by currency</CardTitle><CardDescription>Currency totals are kept separate; no conversion is applied.</CardDescription></CardHeader><CardContent>{Object.keys(earningsByCurrency).length ? <div className="space-y-3">{Object.entries(earningsByCurrency).map(([currency, amount]) => <div key={currency} className="flex items-center justify-between border-b pb-2 text-sm"><span className="font-medium">{currency}</span><span className="font-bold tabular-nums">{amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span></div>)}</div> : <p className="text-sm text-muted-foreground">No reported 2026 royalty earnings found for this account.</p>}</CardContent></Card>
        </div>

        <Card><CardHeader><CardTitle>Top releases by linked music streams</CardTitle><CardDescription>All catalogue releases are considered for stream rankings. Only records linked to a release are ranked.</CardDescription></CardHeader><CardContent>{releaseStreams.length ? <div className="space-y-3">{releaseStreams.slice(0, 5).map((release, index) => <div key={release.id} className="flex items-center gap-3"><span className="w-6 text-sm font-bold text-muted-foreground">{index + 1}.</span>{release.cover_art_url ? <img src={release.cover_art_url} alt="" className="h-11 w-11 rounded-lg object-cover"/> : <div className="h-11 w-11 rounded-lg bg-muted"/>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{release.title}</p><p className="text-xs text-muted-foreground">{release.release_type || 'Release'} · {release.release_date}</p></div><span className="text-sm font-bold tabular-nums">{fmt(release.streams)}</span></div>)}</div> : <p className="text-sm text-muted-foreground">No release-linked stream records found.</p>}</CardContent></Card>
        <div className="rounded-2xl border border-dashed p-5"><div className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4"/> Beta readiness</div><p className="mt-2 text-sm text-muted-foreground">This is an administrator preview. TikTok UGC and server-side data aggregation still require verified sources and permissions. Label artist rankings use this label account’s reported streams only where a release is linked to a signed artist account. Do not publish or distribute these preview cards until the account mapping and data coverage have been reviewed.</p></div>
      </>}
    </main>
  );
};

export default Wrapped;
