import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowUpRight, Disc3, Music2, RefreshCw, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAdminRole } from '@/hooks/useAdminRole';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

type Account = { id: string; name: string; account_type: string };
type Release = { id: string; title: string; release_date: string; release_type: string | null; cover_art_url: string | null; status: string; total_tracks: number | null };
type StreamRow = { streams: number | null; release_id: string | null; period_month: number; period_year: number };
type EarningsRow = { currency: string; total_earnings: number | null };

const BRAND_LOGO = '/lovable-uploads/e567dcac-3939-45da-9177-42729283dcd9.png';
const fmt = (value: number) => new Intl.NumberFormat().format(Math.round(value || 0));

const WrappedBrand = () => (
  <div className="flex items-center gap-2">
    <img src={BRAND_LOGO} alt="MALPINOHdistro" className="h-8 w-8 object-contain" />
    <span className="text-xs font-black tracking-[.18em] text-white">MALPINOH<span className="text-fuchsia-300">DISTRO</span></span>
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (roleLoading || !isAdmin) return;
    let active = true;
    supabase.from('artists').select('id,name,account_type').order('name').then(({ data, error: queryError }) => {
      if (!active) return;
      if (queryError) { setError(queryError.message); return; }
      const list = (data || []) as Account[];
      setAccounts(list);
      if (list.length) setSelectedId((current) => current || list[0].id);
    });
    return () => { active = false; };
  }, [isAdmin, roleLoading]);

  const selected = useMemo(() => accounts.find((account) => account.id === selectedId), [accounts, selectedId]);

  const loadWrapped = async () => {
    if (!selected) return;
    setLoading(true);
    setError('');
    try {
      const [releaseResult, streamResult, earningResult] = await Promise.all([
        supabase.from('releases').select('id,title,release_date,release_type,cover_art_url,status,total_tracks').eq('artist_id', selected.id).gte('release_date', '2026-01-01').lte('release_date', '2026-12-31').order('release_date', { ascending: true }),
        supabase.from('monthly_stream_stats').select('streams,release_id,period_month,period_year').eq('artist_id', selected.id).eq('period_year', 2026),
        supabase.from('monthly_artist_earnings').select('currency,total_earnings').eq('artist_id', selected.id).eq('period_year', 2026),
      ]);
      if (releaseResult.error) throw releaseResult.error;
      if (streamResult.error) throw streamResult.error;
      if (earningResult.error) throw earningResult.error;
      setReleases((releaseResult.data || []) as Release[]);
      setStreams((streamResult.data || []) as StreamRow[]);
      setEarnings((earningResult.data || []) as EarningsRow[]);
      if (selected.account_type === 'label') {
        const { data, error: rosterError } = await supabase.from('artist_accounts').select('id').eq('owner_id', selected.id).eq('signing_status', 'signed');
        if (rosterError) throw rosterError;
        setSignedCount(data?.length || 0);
      } else setSignedCount(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Wrapped data could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (selected) void loadWrapped(); }, [selectedId, accounts.length]);

  const totalStreams = streams.reduce((sum, row) => sum + Number(row.streams || 0), 0);
  const monthly = Array.from({ length: 12 }, (_, index) => ({
    month: new Date(2026, index, 1).toLocaleString('en', { month: 'short' }),
    streams: streams.filter((row) => row.period_month === index + 1).reduce((sum, row) => sum + Number(row.streams || 0), 0),
  }));
  const strongestMonth = [...monthly].sort((a, b) => b.streams - a.streams)[0];
  const releaseStreams = releases.map((release) => ({
    ...release,
    streams: streams.filter((row) => row.release_id === release.id).reduce((sum, row) => sum + Number(row.streams || 0), 0),
  })).sort((a, b) => b.streams - a.streams);
  const earningsByCurrency = earnings.reduce<Record<string, number>>((result, row) => {
    const currency = row.currency || 'Unspecified';
    result[currency] = (result[currency] || 0) + Number(row.total_earnings || 0);
    return result;
  }, {});

  if (roleLoading) return <div className="p-8 text-sm text-muted-foreground">Checking administrator access…</div>;
  if (!isAdmin) return <div className="p-8"><Card><CardContent className="p-6">MALPINOHdistro Wrapped beta is restricted to full administrators.</CardContent></Card></div>;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-3 py-5 pb-24 sm:px-6 sm:py-8">
      <section className="relative overflow-hidden rounded-3xl bg-[#100d20] p-6 text-white sm:p-9">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-fuchsia-600/30 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div><WrappedBrand /><p className="mt-8 text-xs font-bold uppercase tracking-[.28em] text-fuchsia-200">Private administrator preview</p><h1 className="mt-2 text-4xl font-black tracking-tight sm:text-6xl">WRAPPED<br/><span className="text-fuchsia-300">2026.</span></h1><p className="mt-3 max-w-lg text-sm text-white/70">A year in music, catalogue and verified royalty reporting. Preview artist and label accounts before public release.</p></div>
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
          <Card><CardContent className="p-5"><Music2 className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">Reported music streams</p><p className="mt-1 text-2xl font-black tabular-nums">{loading ? '—' : fmt(totalStreams)}</p></CardContent></Card>
          <Card><CardContent className="p-5"><Disc3 className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">Releases dated in 2026</p><p className="mt-1 text-2xl font-black tabular-nums">{loading ? '—' : fmt(releases.length)}</p></CardContent></Card>
          <Card><CardContent className="p-5"><Users className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">{selected.account_type === 'label' ? 'Signed artist accounts' : 'Tracks / catalogue records'}</p><p className="mt-1 text-2xl font-black tabular-nums">{loading ? '—' : selected.account_type === 'label' ? fmt(signedCount) : fmt(releases.reduce((sum, item) => sum + Number(item.total_tracks || 0), 0))}</p></CardContent></Card>
          <Card><CardContent className="p-5"><Sparkles className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">Strongest reported month</p><p className="mt-1 text-2xl font-black">{loading || !streams.length ? '—' : strongestMonth.month}</p><p className="text-xs text-muted-foreground">{loading || !streams.length ? 'No monthly data' : fmt(strongestMonth.streams) + ' streams'}</p></CardContent></Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card><CardHeader><CardTitle>Stream data coverage</CardTitle><CardDescription>Music streams are based on processed monthly royalty reports.</CardDescription></CardHeader><CardContent className="space-y-3"><div className="rounded-xl border p-4"><p className="text-sm font-semibold">Music streams</p><p className="text-2xl font-black">{fmt(totalStreams)}</p><p className="text-xs text-muted-foreground">Reported totals · January–December 2026</p></div><div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"><p className="text-sm font-semibold text-amber-700 dark:text-amber-300">TikTok UGC streams</p><p className="mt-1 text-sm text-muted-foreground">UGC source not yet connected to this preview. No number is displayed until its authoritative data source is verified.</p></div><p className="text-xs text-muted-foreground">No DSP/platform ranking is shown. Music stream totals and TikTok UGC will never be combined.</p></CardContent></Card>
          <Card><CardHeader><CardTitle>Verified earnings by currency</CardTitle><CardDescription>Currency totals are kept separate; no conversion is applied.</CardDescription></CardHeader><CardContent>{Object.keys(earningsByCurrency).length ? <div className="space-y-3">{Object.entries(earningsByCurrency).map(([currency, amount]) => <div key={currency} className="flex items-center justify-between border-b pb-2 text-sm"><span className="font-medium">{currency}</span><span className="font-bold tabular-nums">{amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span></div>)}</div> : <p className="text-sm text-muted-foreground">No verified 2026 earnings found for this account.</p>}</CardContent></Card>
        </div>

        <Card><CardHeader><CardTitle>Top releases by linked music streams</CardTitle><CardDescription>Only records linked to a release are ranked. Unmatched stream records are not assigned to a release.</CardDescription></CardHeader><CardContent>{releaseStreams.length ? <div className="space-y-3">{releaseStreams.slice(0, 5).map((release, index) => <div key={release.id} className="flex items-center gap-3"><span className="w-6 text-sm font-bold text-muted-foreground">{index + 1}.</span>{release.cover_art_url ? <img src={release.cover_art_url} alt="" className="h-11 w-11 rounded-lg object-cover"/> : <div className="h-11 w-11 rounded-lg bg-muted"/>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{release.title}</p><p className="text-xs text-muted-foreground">{release.release_type || 'Release'} · {release.release_date}</p></div><span className="text-sm font-bold tabular-nums">{fmt(release.streams)}</span></div>)}</div> : <p className="text-sm text-muted-foreground">No releases found for this period.</p>}</CardContent></Card>

        <div className="rounded-2xl border border-dashed p-5"><div className="flex items-center gap-2 font-semibold"><ArrowUpRight className="h-4 w-4"/> Beta readiness</div><p className="mt-2 text-sm text-muted-foreground">This first preview validates account selection and the currently available music-stream, release and earnings records. Story playback, exportable share cards, label-wide artist rankings, and TikTok UGC are not enabled until their data and permissions are verified. This preview is not published to artists or labels.</p></div>
      </>}
    </main>
  );
};

export default Wrapped;
