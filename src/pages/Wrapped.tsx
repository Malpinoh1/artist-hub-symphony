import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Download, Disc3, Eye, Maximize2, Minimize2, Music2, RefreshCw, ShieldCheck, Sparkles, Users } from 'lucide-react';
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

const BRAND_LOGO = '/lovable-uploads/e567dcac-3939-45da-9177-42729283dcd9.png';
const fmt = (value: number) => new Intl.NumberFormat().format(Math.round(value || 0));

const WrappedBrand = ({ dark = false }: { dark?: boolean }) => (
  <div className="flex items-center gap-2">
    <img src={BRAND_LOGO} alt="MALPINOHdistro" className="h-8 w-8 object-contain" />
    <span className={`text-xs font-black tracking-[.18em] ${dark ? 'text-white' : 'text-foreground'}`}>MALPINOH<span className="text-fuchsia-400">DISTRO</span></span>
  </div>
);

const AnimatedNumber = ({ value, className = '' }: { value: string; className?: string }) => {
  const numeric = /^\d[\d,]*$/.test(value.trim()) ? Number(value.replace(/,/g, '')) : null;
  const [display, setDisplay] = useState(numeric === null ? value : '0');
  useEffect(() => {
    if (numeric === null) { setDisplay(value); return; }
    let frame = 0;
    let start = 0;
    const duration = 2600;
    const tick = (now: number) => {
      if (!start) start = now;
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(new Intl.NumberFormat().format(Math.round(numeric * eased)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [numeric, value]);
  return <span className={className}>{display}</span>;
};

const Wrapped: React.FC = () => {
  const { isAdmin, loading: roleLoading } = useAdminRole();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [releases, setReleases] = useState<Release[]>([]);
  const [streams, setStreams] = useState<StreamRow[]>([]);
  const [signedCount, setSignedCount] = useState(0);
  const [roster, setRoster] = useState<ArtistAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [slideIndex, setSlideIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (roleLoading) return;
    let active = true;
    setAccountsLoading(true);
    supabase.rpc(isAdmin ? 'get_wrapped_2026_admin_accounts' : 'get_wrapped_2026_my_accounts').then(({ data, error: queryError }) => {
      if (!active) return;
      if (queryError) { setError(queryError.message); return; }
      const list = (data || []) as Account[];
      setAccounts(list);
      if (list.length) setSelectedId((current) => current || list[0].id);
    }).catch((queryError) => {
      if (active) setError(queryError instanceof Error ? queryError.message : 'Your Wrapped accounts could not be loaded.');
    }).finally(() => { if (active) setAccountsLoading(false); });
    return () => { active = false; };
  }, [isAdmin, roleLoading]);

  const selected = useMemo(() => accounts.find((account) => account.id === selectedId), [accounts, selectedId]);

  const loadWrapped = useCallback(async () => {
    if (!selected) return;
    setLoading(true);
    setError('');
    try {
      const { data, error: previewError } = await supabase.rpc(isAdmin ? 'get_wrapped_2026_admin_preview' : 'get_wrapped_2026_my_preview', { p_artist_id: selected.id });
      if (previewError) throw previewError;
      const payload = (data || {}) as { releases?: Release[]; streams?: StreamRow[]; roster?: ArtistAccount[] };
      const releaseRows = payload.releases || [];
      const streamRows = payload.streams || [];
      const rosterRows = payload.roster || [];
      setReleases(releaseRows);
      setStreams(streamRows);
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
  const artistRankings = roster.map((artist) => ({ name: artist.artist_name, streams: releases.filter((release) => release.artist_account_id === artist.id).reduce((sum, release) => sum + streams.filter((row) => row.release_id === release.id).reduce((releaseSum, row) => releaseSum + Number(row.streams || 0), 0), 0) })).filter((artist) => artist.streams > 0).sort((a, b) => b.streams - a.streams);
  const topRelease = releaseStreams[0];
  const shareSummary = (selected?.name || 'Your music') + ' — MALPINOHdistro Wrapped 2026: ' + fmt(totalStreams) + ' reported music streams, ' + fmt(yearReleases.length) + ' approved releases, strongest month ' + (totalStreams > 0 ? strongestMonth.month : 'not available') + (topRelease ? ', biggest linked release ' + topRelease.title : '') + '.';
  const slides = useMemo(() => [
    { eyebrow: 'YOUR YEAR IN MUSIC', title: 'WRAPPED', value: '2026', detail: selected?.name || 'MALPINOHdistro artist', kind: 'intro' },
    { eyebrow: 'THE YEAR IN NUMBERS', title: 'MUSIC STREAMS', value: fmt(totalStreams), detail: selected?.account_type === 'label' ? 'Reported streams credited to this label account · 2026 reports available so far' : 'Reported music streams · 2026 reports available so far', kind: 'stat' },
    { eyebrow: 'YOUR CATALOGUE', title: 'APPROVED RELEASES IN 2026', value: fmt(yearReleases.length), detail: 'Approved releases with a release date in 2026', kind: 'releases' },
    { eyebrow: 'YOUR PEAK', title: 'STRONGEST MONTH', value: totalStreams > 0 ? strongestMonth.month.toUpperCase() : 'NOT AVAILABLE', detail: totalStreams > 0 ? `${fmt(strongestMonth.streams)} reported music streams` : 'No monthly stream records available', kind: 'stat' },
    { eyebrow: 'YOUR BIGGEST RELEASE', title: releaseStreams[0]?.title || 'NO LINKED RELEASE DATA', value: releaseStreams[0] ? fmt(releaseStreams[0].streams) : '—', detail: '2026 reported streams linked to this release', kind: 'release' },
    { eyebrow: 'YOUR TOP RELEASES', title: 'CATALOGUE HIGHLIGHTS', value: releaseStreams.slice(0, 5).map((r, i) => `${i + 1}. ${r.title} — ${fmt(r.streams)}`).join('\n') || 'No release-linked stream records', detail: 'Includes collaborative releases when this account is credited in the monthly stream report.', kind: 'list' },
    ...(selected?.account_type === 'label' ? [{ eyebrow: 'YOUR LABEL ROSTER', title: 'LEADING ARTISTS', value: artistRankings.slice(0, 5).map((artist, i) => `${i + 1}. ${artist.name} — ${fmt(artist.streams)}`).join(' • ') || 'NO ATTRIBUTABLE ARTIST DATA', detail: 'Based on this label account’s reported streams for releases linked to signed artist accounts.', kind: 'list' }] : []),
    { eyebrow: 'MADE TO SHARE', title: 'YOUR YEAR AT A GLANCE', value: fmt(totalStreams), detail: fmt(yearReleases.length) + ' approved releases · ' + (totalStreams > 0 ? strongestMonth.month : 'No peak month available'), kind: 'summary' },
  ], [selected?.name, selected?.account_type, totalStreams, yearReleases.length, strongestMonth.month, strongestMonth.streams, releaseStreams, artistRankings]);

  const downloadShareCard = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const slide = slides[slideIndex];
    const palettes = [['#09051b','#4c1d95','#ec4899'],['#071a25','#0e7490','#67e8f9'],['#1b1020','#9d174d','#f9a8d4'],['#101b16','#166534','#bef264'],['#1d1029','#6d28d9','#f0abfc'],['#151126','#4338ca','#a5b4fc'],['#21140a','#9a3412','#fdba74'],['#101522','#334155','#cbd5e1'],['#160d24','#701a75','#f0abfc']];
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
    const [base, mid, accent] = palettes[slideIndex % palettes.length];
    const gradient = ctx.createLinearGradient(0,0,1080,1920);
    gradient.addColorStop(0,base); gradient.addColorStop(.58,mid); gradient.addColorStop(1,'#070711');
    ctx.fillStyle=gradient; ctx.fillRect(0,0,1080,1920);
    const glow=ctx.createRadialGradient(850,350,20,850,350,650);
    glow.addColorStop(0,accent+'66'); glow.addColorStop(1,accent+'00');
    ctx.fillStyle=glow; ctx.fillRect(0,0,1080,1250);
    ctx.save();
    ctx.globalAlpha = 0.16;
    for (let row = -1; row < 5; row++) {
      for (let col = -1; col < 4; col++) {
        ctx.save();
        ctx.translate(col * 390 + (row % 2 ? 150 : 0), row * 430);
        ctx.rotate(-0.22);
        ctx.drawImage(logo, 0, 0, 190, 190);
        ctx.restore();
      }
    }
    ctx.restore();
    ctx.save(); ctx.translate(540,920); ctx.rotate(-.24); ctx.strokeStyle=accent+'35'; ctx.lineWidth=3;
    for(let i=0;i<9;i++){ctx.beginPath();ctx.arc(0,0,240+i*48,0,Math.PI*2);ctx.stroke();} ctx.restore();
    ctx.fillStyle='rgba(255,255,255,.045)'; for(let i=0;i<22;i++)ctx.fillRect(0,i*92,1080,1);
    ctx.textAlign='left'; ctx.fillStyle='#fff'; ctx.font='800 34px system-ui,sans-serif'; ctx.fillText('MALPINOH',82,145);
    ctx.fillStyle=accent; ctx.fillText('DISTRO',285,145);
    ctx.fillStyle='rgba(255,255,255,.65)'; ctx.font='700 25px system-ui,sans-serif'; ctx.fillText(String(slide.eyebrow).toUpperCase(),84,390,900);
    ctx.fillStyle='#fff'; ctx.font='900 82px system-ui,sans-serif';
    const words=String(slide.title).split(' '); let titleLine='',titleY=500;
    words.forEach(word=>{const test=titleLine?titleLine+' '+word:word;if(ctx.measureText(test).width>900&&titleLine){ctx.fillText(titleLine,82,titleY);titleLine=word;titleY+=94;}else titleLine=test;});
    if(titleLine)ctx.fillText(titleLine,82,titleY);
    ctx.fillStyle=accent; ctx.font='900 116px system-ui,sans-serif';
    const value=String(slide.value); const valueLines=value.length>22?(value.match(/.{1,18}(?:\\s|$)/g)||[value.slice(0,22)]).slice(0,5):[value];
    valueLines.forEach((line,index)=>ctx.fillText(line.trim(),82,Math.max(790,titleY+210)+index*142,920));
    if (slide.kind === 'releases') {
      ctx.fillStyle='rgba(255,255,255,.72)'; ctx.font='700 22px system-ui,sans-serif'; ctx.fillText('YOUR RELEASE ARTWORK',82,1230);
      const artworks = yearReleases.filter((release) => release.cover_art_url).slice(0,5);
      for (let index=0; index<artworks.length; index++) {
        const cover = new Image(); cover.crossOrigin='anonymous'; cover.src=artworks[index].cover_art_url as string;
        try {
          await new Promise<void>((resolve,reject)=>{cover.onload=()=>resolve();cover.onerror=()=>reject();});
          ctx.drawImage(cover,82+index*184,1260,160,160);
        } catch { ctx.fillStyle='rgba(255,255,255,.12)'; ctx.fillRect(82+index*184,1260,160,160); }
      }
    }
    for(let i=0;i<32;i++){const h=35+Math.abs(Math.sin(i*.72+slideIndex)*Math.cos(i*.19))*185;ctx.fillStyle=i%3===0?accent:'rgba(255,255,255,.34)';ctx.fillRect(82+i*29,1510-h/2,12,h);}
    ctx.fillStyle='rgba(255,255,255,.78)';ctx.font='32px system-ui,sans-serif';
    const detail=String(slide.detail||''); const detailLines=(detail.match(/.{1,48}(?:\\s|$)/g)||[detail]).slice(0,3);
    detailLines.forEach((line,index)=>ctx.fillText(line.trim(),82,1660+index*48,900));
    ctx.fillStyle='rgba(255,255,255,.58)';ctx.font='26px system-ui,sans-serif';ctx.fillText('MALPINOHdistro  /  WRAPPED 2026',82,1840);
    ctx.drawImage(logo, 500, 80, 80, 80);
    const link = document.createElement('a');
    link.download = `malpinohdistro-wrapped-2026-slide-${slideIndex + 1}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const createSummaryBlob = async (): Promise<Blob | null> => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const logo = new Image();
    const logoReady = new Promise<boolean>((resolve) => { logo.onload = () => resolve(true); logo.onerror = () => resolve(false); });
    logo.src = BRAND_LOGO;
    const logoLoaded = await logoReady;
    if (!logoLoaded || !logo.naturalWidth) { setError("The MALPINOHdistro logo could not be loaded. The summary image was not created."); return null; }
    const background = ctx.createLinearGradient(0, 0, 1080, 1350);
    background.addColorStop(0, "#090b16"); background.addColorStop(.58, "#18223c"); background.addColorStop(1, "#090b16");
    ctx.fillStyle = background; ctx.fillRect(0, 0, 1080, 1350);
    const glow = ctx.createRadialGradient(900, 150, 20, 900, 150, 620);
    glow.addColorStop(0, "rgba(236,72,153,.42)"); glow.addColorStop(1, "rgba(236,72,153,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, 1080, 900);
    ctx.save();
    ctx.globalAlpha = 0.16;
    for (let row = -1; row < 4; row++) {
      for (let col = -1; col < 4; col++) {
        ctx.save();
        ctx.translate(col * 390 + (row % 2 ? 140 : 0), row * 390);
        ctx.rotate(-0.22);
        ctx.drawImage(logo, 0, 0, 180, 180);
        ctx.restore();
      }
    }
    ctx.restore();
    ctx.fillStyle = "rgba(255,255,255,.06)";
    for (let i = 0; i < 15; i++) ctx.fillRect(0, i * 90, 1080, 1);
    ctx.drawImage(logo, 78, 58, 76, 76);
    ctx.fillStyle = "#fff"; ctx.font = "800 30px system-ui,sans-serif"; ctx.fillText("MALPINOH", 174, 104);
    ctx.fillStyle = "#f0abfc"; ctx.fillText("DISTRO", 380, 104);
    ctx.fillStyle = "rgba(255,255,255,.65)"; ctx.font = "700 24px system-ui,sans-serif"; ctx.fillText("YOUR 2026 MUSIC RECAP", 80, 225);
    ctx.fillStyle = "#fff"; ctx.font = "800 54px system-ui,sans-serif"; ctx.fillText((selected?.name || "YOUR MUSIC").slice(0, 28), 80, 300, 900);
    ctx.fillStyle = "#f0abfc"; ctx.font = "900 150px system-ui,sans-serif"; ctx.fillText(fmt(totalStreams), 72, 500, 930);
    ctx.fillStyle = "rgba(255,255,255,.82)"; ctx.font = "700 28px system-ui,sans-serif"; ctx.fillText("REPORTED MUSIC STREAMS", 84, 552);
    ctx.fillStyle = "rgba(255,255,255,.10)"; ctx.fillRect(80, 610, 920, 2);
    const metrics = [{ label: "APPROVED RELEASES", value: fmt(yearReleases.length) }, { label: "STRONGEST MONTH", value: totalStreams > 0 ? strongestMonth.month.toUpperCase() : "—" }];
    metrics.forEach((metric, index) => {
      const x = 82 + index * 470;
      ctx.fillStyle = "rgba(255,255,255,.62)"; ctx.font = "700 19px system-ui,sans-serif"; ctx.fillText(metric.label, x, 690);
      ctx.fillStyle = "#fff"; ctx.font = "800 48px system-ui,sans-serif"; ctx.fillText(metric.value, x, 755, 430);
    });
    ctx.fillStyle = "rgba(255,255,255,.62)"; ctx.font = "700 20px system-ui,sans-serif"; ctx.fillText("RELEASE ARTWORK", 82, 840);
    const artworks = yearReleases.filter((release) => release.cover_art_url).slice(0, 5);
    for (let index = 0; index < artworks.length; index++) {
      const image = new Image(); image.crossOrigin = "anonymous"; image.src = artworks[index].cover_art_url as string;
      try {
        await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(); });
        ctx.drawImage(image, 82 + index * 184, 875, 160, 160);
      } catch {
        ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(82 + index * 184, 875, 160, 160);
      }
    }
    if (topRelease) {
      ctx.fillStyle = "rgba(255,255,255,.62)"; ctx.font = "700 19px system-ui,sans-serif"; ctx.fillText("TOP LINKED RELEASE", 82, 1110);
      ctx.fillStyle = "#fff"; ctx.font = "800 34px system-ui,sans-serif"; ctx.fillText(topRelease.title.slice(0, 42), 82, 1160, 900);
      ctx.fillStyle = "#f0abfc"; ctx.font = "700 26px system-ui,sans-serif"; ctx.fillText(fmt(topRelease.streams) + " reported streams", 82, 1205);
    }
    ctx.fillStyle = "rgba(255,255,255,.52)"; ctx.font = "20px system-ui,sans-serif"; ctx.fillText("Your sound. Your year. Your story.  ·  malpinohdistro.com.ng", 82, 1290, 920);
    return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  };

  const downloadSummaryCard = async () => {
    try {
      const blob = await createSummaryBlob();
      if (!blob) throw new Error("Could not create the share image.");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href = url; link.download = "malpinohdistro-wrapped-2026-summary.png"; link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not download the share summary."); }
  };

  const shareSummaryCard = async () => {
    try {
      const blob = await createSummaryBlob();
      if (!blob) throw new Error("Could not create the share image.");
      const file = new File([blob], "malpinohdistro-wrapped-2026-summary.png", { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) await navigator.share({ title: "My MALPINOHdistro Wrapped 2026", text: shareSummary, files: [file] });
      else await downloadSummaryCard();
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Could not share the summary.");
    }
  };

  const toggleFullscreen = async () => {
    const target = previewRef.current;
    if (!target) return;
    if (isFullscreen) {
      if (document.fullscreenElement) await document.exitFullscreen();
      else setIsFullscreen(false);
      return;
    }
    try {
      if (target.requestFullscreen) await target.requestFullscreen();
      else setIsFullscreen(true);
    } catch {
      // CSS full-viewport fallback for mobile browsers without element fullscreen support.
      setIsFullscreen(true);
    }
  };

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === previewRef.current);
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [isFullscreen]);

  if (roleLoading || accountsLoading) return <div className="p-8 text-sm text-muted-foreground">Loading your Wrapped access…</div>;
  if (!accounts.length && !error) return <main className="wrapped-page mx-auto w-full max-w-4xl px-4 py-10"><Card><CardContent className="p-8 text-center"><WrappedBrand/><h1 className="mt-6 text-2xl font-black">Your Wrapped is not ready yet</h1><p className="mt-2 text-sm text-muted-foreground">We could not find an artist or label account linked to your login. Contact MALPINOHdistro support if you think this is a mistake.</p></CardContent></Card></main>;

  return (
    <main className="wrapped-page mx-auto w-full max-w-none space-y-5 px-3 py-3 pb-24 sm:space-y-6 sm:px-4 sm:py-5 lg:px-6">
      <section className="relative overflow-hidden rounded-3xl bg-[#100d20] p-6 text-white sm:p-9">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-fuchsia-600/30 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div><WrappedBrand dark/><p className="mt-8 text-xs font-bold uppercase tracking-[.28em] text-fuchsia-200">Your personal music recap</p><h1 className="mt-2 text-4xl font-black tracking-tight sm:text-6xl">WRAPPED<br/><span className="text-fuchsia-300">2026.</span></h1><p className="mt-3 max-w-lg text-sm text-white/70">Your 2026 music story, built from the reports and releases available to your account.</p></div>
          <Badge className="border border-amber-300/30 bg-amber-300/10 text-amber-200">2026 · YOUR RECAP</Badge>
        </div>
      </section>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-primary"/> Your Wrapped account</CardTitle><CardDescription>Choose an account you own or have permission to view.</CardDescription></CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Select value={selectedId} onValueChange={setSelectedId}><SelectTrigger className="w-full sm:max-w-md"><SelectValue placeholder="Select artist or label"/></SelectTrigger><SelectContent>{accounts.map((account) => <SelectItem key={account.id} value={account.id}>{account.name} · {account.account_type}</SelectItem>)}</SelectContent></Select>
          <Button variant="outline" onClick={() => void loadWrapped()} disabled={!selected || loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}/>Refresh data</Button>
        </CardContent>
      </Card>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0"/>{error}</div>}
      {selected && <>
        <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{selected.name}</h2><p className="text-sm text-muted-foreground">2026 recap · {selected.account_type}</p></div><Badge variant="outline">Personal recap</Badge></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card><CardContent className="p-5"><Music2 className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">{selected.account_type === 'label' ? 'Streams credited to this label account' : 'Reported music streams'}</p><p className="mt-1 text-2xl font-black tabular-nums">{loading ? '—' : fmt(totalStreams)}</p></CardContent></Card>
          <Card><CardContent className="p-5"><Disc3 className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">Approved releases dated in 2026</p><p className="mt-1 text-2xl font-black tabular-nums">{loading ? '—' : fmt(yearReleases.length)}</p></CardContent></Card>
          <Card><CardContent className="p-5"><Users className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">{selected.account_type === 'label' ? 'Signed artist accounts' : 'Tracks across releases'}</p><p className="mt-1 text-2xl font-black tabular-nums">{loading ? '—' : selected.account_type === 'label' ? fmt(signedCount) : fmt(yearReleases.reduce((sum, item) => sum + Number(item.total_tracks || 0), 0))}</p></CardContent></Card>
          <Card><CardContent className="p-5"><Sparkles className="mb-3 h-5 w-5 text-primary"/><p className="text-xs text-muted-foreground">Strongest reported month</p><p className="mt-1 text-2xl font-black">{loading || totalStreams <= 0 ? '—' : strongestMonth.month}</p><p className="text-xs text-muted-foreground">{loading || totalStreams <= 0 ? 'No monthly data' : fmt(strongestMonth.streams) + ' streams'}</p></CardContent></Card>
        </div>

        <Card ref={previewRef} className={`wrapped-preview overflow-hidden border-0 bg-[#100d20] text-white shadow-xl ${isFullscreen ? "fixed inset-0 z-[100] h-[100dvh] w-screen max-w-none rounded-none" : "w-full"}`} onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (touchStartX.current === null) return; const deltaX = event.changedTouches[0]?.clientX - touchStartX.current; touchStartX.current = null; if (Math.abs(deltaX) < 55) return; if (deltaX < 0) setSlideIndex((value) => Math.min(slides.length - 1, value + 1)); if (deltaX > 0) setSlideIndex((value) => Math.max(0, value - 1)); }}>
          <CardContent className={`p-0 ${isFullscreen ? "h-full overflow-hidden" : ""}`}>
            <nav aria-label="Wrapped story progress" className="flex gap-1.5 px-4 pt-4 sm:gap-2">{slides.map((slide, index) => <button key={slide.title + index} type="button" aria-label={`Go to slide ${index + 1}: ${slide.title}`} aria-current={index === slideIndex ? 'step' : undefined} onClick={() => setSlideIndex(index)} className={`h-2 min-w-0 flex-1 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#100d20] ${index <= slideIndex ? 'bg-fuchsia-300' : 'bg-white/25 hover:bg-white/45'}`}/>)}</nav>
            <div key={slideIndex} role="region" aria-label={`Wrapped slide ${slideIndex + 1} of ${slides.length}`} aria-live="polite" tabIndex={0} onKeyDown={(event) => { if (event.key === 'ArrowRight') setSlideIndex((value) => Math.min(slides.length - 1, value + 1)); if (event.key === 'ArrowLeft') setSlideIndex((value) => Math.max(0, value - 1)); }} className={`wrapped-slide-enter relative isolate flex flex-col justify-between overflow-hidden p-4 pb-5 sm:p-8 lg:p-12 ${isFullscreen ? "h-[calc(100dvh-2.25rem)] min-h-0" : "min-h-[min(76svh,760px)] sm:min-h-[min(72svh,820px)]"}`} style={{background:['radial-gradient(circle at 85% 15%,rgba(236,72,153,.38),transparent 34%),linear-gradient(145deg,#09051b,#4c1d95 58%,#070711)','radial-gradient(circle at 80% 18%,rgba(103,232,249,.35),transparent 32%),linear-gradient(145deg,#071a25,#0e7490 58%,#070711)','radial-gradient(circle at 85% 20%,rgba(249,168,212,.35),transparent 34%),linear-gradient(145deg,#1b1020,#9d174d 58%,#070711)','radial-gradient(circle at 85% 20%,rgba(190,242,100,.3),transparent 34%),linear-gradient(145deg,#101b16,#166534 58%,#070711)'][slideIndex%4]}}>
              <div aria-hidden className="wrapped-orbit pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full border border-white/15 shadow-[0_0_0_28px_rgba(255,255,255,.025),0_0_0_68px_rgba(255,255,255,.02)]"/>
              <div aria-hidden className="wrapped-logo-watermarks pointer-events-none absolute inset-0 z-0 overflow-hidden">
                {Array.from({ length: 7 }, (_, index) => <img key={index} src={BRAND_LOGO} alt="" className="wrapped-logo-watermark" style={{ left: `${(index % 3) * 38 - 8}%`, top: `${Math.floor(index / 3) * 39 - 5}%`, animationDelay: `${index * -2.7}s` }} />)}
              </div>
              <div aria-hidden className="wrapped-wave pointer-events-none absolute bottom-24 left-0 right-0 flex h-24 items-center justify-center gap-1 opacity-25">{Array.from({length:42},(_,i)=><span key={i} className="w-1 rounded-full bg-white" style={{height:`${18+Math.abs(Math.sin(i*.7+slideIndex)*72)}px`}}/>)}</div>
              <div className={`relative z-10 min-h-0 ${isFullscreen ? "flex-1 overflow-hidden" : ""}`}>
                <div className="flex items-center justify-between gap-3"><WrappedBrand dark/><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[.2em] text-white/75">2026 / THE RECAP</span></div>
                <p className={`wrapped-copy-reveal wrapped-copy-delay-1 text-[10px] font-bold uppercase tracking-[.24em] text-white/65 sm:text-xs sm:tracking-[.32em] ${slides[slideIndex].kind === 'list' ? 'mt-6 sm:mt-8' : 'mt-8 sm:mt-12'}`}>{slides[slideIndex].eyebrow}</p>
                <h3 className={`wrapped-copy-reveal wrapped-copy-delay-2 mt-2 max-w-4xl break-words font-black uppercase leading-[1.04] ${slides[slideIndex].kind === 'list' ? 'text-[clamp(1.3rem,3.6vw,2.6rem)] tracking-[-.025em] sm:mt-3' : 'text-[clamp(1.75rem,4.8vw,3.75rem)] tracking-[-.035em] sm:mt-4'}`}>{slides[slideIndex].title}</h3>
                <p className={`wrapped-number-enter mt-5 max-w-full break-words text-white ${slides[slideIndex].kind === 'list' ? 'whitespace-pre-line text-[clamp(1rem,2.8vw,1.45rem)] font-semibold leading-relaxed tracking-normal sm:mt-6' : 'text-[clamp(2.5rem,10vw,7rem)] font-black leading-[.98] tracking-[-.055em] sm:mt-10'}`}><AnimatedNumber key={slideIndex} value={slides[slideIndex].value}/></p>
                <p className="wrapped-copy-reveal wrapped-copy-delay-3 mt-4 max-w-xl break-words text-sm leading-relaxed text-white/75 sm:mt-6 sm:text-base">{slides[slideIndex].detail}</p>
                {slides[slideIndex].kind === 'releases' && <div className="wrapped-release-marquee mt-4 sm:mt-5" aria-label={yearReleases.length + ' approved releases in 2026'}>{yearReleases.length ? [0, 1].map((lane) => <div key={lane} className={'wrapped-release-lane ' + (lane === 1 ? 'wrapped-release-lane-reverse' : '')}><div className="wrapped-release-track">{[...yearReleases, ...yearReleases].map((release, index) => <div key={lane + '-' + release.id + '-' + index} className="wrapped-release-item" title={release.title}><div className="wrapped-release-cover">{release.cover_art_url ? <img src={release.cover_art_url} alt={release.title + ' cover artwork'} /> : <span>No art</span>}</div><p>{release.title}</p></div>)}</div></div>) : <p className="text-xs text-white/60">No approved releases found for 2026.</p>}</div>}
                {slides[slideIndex].kind === 'summary' && <div className="mt-8 grid max-w-xl grid-cols-2 gap-3"><div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-[10px] font-bold tracking-widest text-white/60">APPROVED RELEASES</p><p className="mt-1 text-3xl font-black wrapped-number-enter"><AnimatedNumber key={`release-count-${slideIndex}`} value={fmt(yearReleases.length)}/></p></div><div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-[10px] font-bold tracking-widest text-white/60">STRONGEST MONTH</p><p className="mt-1 text-2xl font-black wrapped-number-enter">{totalStreams > 0 ? strongestMonth.month : '—'}</p></div></div>}
              </div>
              <div className={`relative z-10 mt-auto flex flex-col gap-3 border-t border-white/10 pt-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:border-0 sm:pt-0 ${isFullscreen ? "shrink-0" : "mt-8 sm:mt-12"}`}>
                <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-white/45">MALPINOHdistro</p><p className="mt-1 text-xs text-white/70">Your sound. Your year. Your story.</p></div>
                <div className="flex flex-wrap items-center justify-end gap-2"><Button variant="secondary" size="sm" className="min-h-10" onClick={toggleFullscreen} aria-label={isFullscreen ? "Exit preview" : "Open preview"}>{isFullscreen ? <Minimize2 className="h-4 w-4"/> : <><Eye className="mr-2 h-4 w-4"/>Preview</>}</Button><Button variant="secondary" size="sm" className="min-h-10" onClick={downloadShareCard}><Download className="mr-2 h-4 w-4"/>Save slide</Button><Button variant="outline" size="sm" className="hidden min-h-10 border-white/20 bg-white/10 text-white hover:bg-white/20 sm:inline-flex" disabled={slideIndex===0} onClick={()=>setSlideIndex(value=>Math.max(0,value-1))}><ArrowLeft className="mr-2 h-4 w-4"/>Previous</Button><Button size="sm" className="hidden min-h-10 sm:inline-flex" disabled={slideIndex===slides.length-1} onClick={()=>setSlideIndex(value=>Math.min(slides.length-1,value+1))}>Next<ArrowRight className="ml-2 h-4 w-4"/></Button></div>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="flex flex-wrap items-center justify-between gap-2 px-1"><p className="text-sm text-muted-foreground"><span className="sm:hidden">Slide {slideIndex + 1} of {slides.length} · Swipe to navigate.</span><span className="hidden sm:inline">Slide {slideIndex + 1} of {slides.length} · Use Previous and Next.</span></p><Button variant="ghost" size="sm" onClick={() => setSlideIndex(0)}>Replay from start</Button></div>

        <Card className="overflow-hidden border-0 bg-[#0b1020] text-white shadow-xl">
          <CardContent className="grid min-w-0 gap-5 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:p-7">
            <div><p className="text-xs font-bold uppercase tracking-[.24em] text-fuchsia-200">Your shareable recap</p><h3 className="mt-2 text-2xl font-black sm:text-3xl">{selected.name}, this was your 2026.</h3><p className="mt-2 max-w-2xl text-sm text-white/70">{shareSummary}</p><div className="mt-4 flex flex-wrap gap-2">{yearReleases.filter((release) => release.cover_art_url).slice(0, 5).map((release) => <img key={release.id} src={release.cover_art_url as string} alt={release.title + ' artwork'} className="wrapped-artwork-reveal h-14 w-14 rounded-lg object-cover ring-1 ring-white/20 transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-1 hover:scale-105" />)}</div></div>
            <div className="grid grid-cols-2 gap-2 sm:min-w-44 sm:grid-cols-1"><Button onClick={() => void shareSummaryCard()} className="min-h-11 w-full">Share summary</Button><Button variant="secondary" onClick={() => void downloadSummaryCard()} className="min-h-11 w-full"><Download className="mr-2 h-4 w-4"/>Download PNG</Button></div>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card><CardHeader><CardTitle>Stream data coverage</CardTitle><CardDescription>Music streams are based on processed monthly royalty reports.</CardDescription></CardHeader><CardContent className="space-y-3"><div className="rounded-xl border p-4"><p className="text-sm font-semibold">Music streams</p><p className="text-2xl font-black">{fmt(totalStreams)}</p><p className="text-xs text-muted-foreground">Reported totals · available 2026 monthly reports</p></div><div className="rounded-xl border p-4"><p className="text-sm font-semibold">Stream records not linked to a release</p><p className="text-xl font-bold">{fmt(unlinkedStreamTotal)}</p><p className="text-xs text-muted-foreground">{fmt(unlinkedStreamRows.length)} monthly records are not included in release rankings.</p></div></CardContent></Card>
          
        </div>

        <Card><CardHeader><CardTitle>Top releases by linked music streams</CardTitle><CardDescription>All catalogue releases are considered for stream rankings. Only records linked to a release are ranked.</CardDescription></CardHeader><CardContent>{releaseStreams.length ? <div className="space-y-3">{releaseStreams.slice(0, 5).map((release, index) => <div key={release.id} className="flex items-center gap-3"><span className="w-6 text-sm font-bold text-muted-foreground">{index + 1}.</span>{release.cover_art_url ? <img src={release.cover_art_url} alt="" className="wrapped-artwork-reveal h-11 w-11 rounded-lg object-cover"/> : <div className="h-11 w-11 rounded-lg bg-muted"/>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{release.title}</p><p className="text-xs text-muted-foreground">{release.release_type || 'Release'} · {release.release_date}</p></div><span className="text-sm font-bold tabular-nums">{fmt(release.streams)}</span></div>)}</div> : <p className="text-sm text-muted-foreground">No release-linked stream records found.</p>}</CardContent></Card>
        <div className="rounded-2xl border border-dashed p-5"><div className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4"/> Beta readiness</div><p className="mt-2 text-sm text-muted-foreground">Preview data reflects currently available 2026 reports. Artwork appears when a release has a cover image. Share cards are generated in your browser.</p></div>
      </>}
    </main>
  );
};

export default Wrapped;
