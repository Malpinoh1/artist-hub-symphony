import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useAccount } from '@/contexts/AccountContext';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Loader2, Plus, CheckCircle2, Clock, XCircle, GitBranch, Lock, ArrowRight, RefreshCw, Mail } from 'lucide-react';
import CreateRoyaltySplitForm from '@/components/CreateRoyaltySplitForm';

interface SplitRecipient {
  id: string;
  email: string | null;
  artist_id: string | null;
  percentage: number;
  role: string;
  status: string;
  invitation_token?: string | null;
  invitation_expires_at?: string | null;
}
interface SplitRow {
  id: string;
  status: string;
  track_id: string;
  release_id: string | null;
  owner_artist_id: string;
  recipients: SplitRecipient[];
  trackTitle?: string;
  releaseTitle?: string;
}
interface PendingInvitation {
  id: string;
  split_id: string;
  invitation_token: string;
  email: string;
  percentage: number;
  role: string;
  status: string;
  invited_at: string;
  invitation_expires_at: string | null;
  track_title: string | null;
  release_title: string | null;
  owner_name: string | null;
}

const statusBadge = (s: string) => {
  if (s === 'locked') return <Badge variant="outline" className="gap-1"><Lock className="h-3 w-3" />Locked</Badge>;
  if (s === 'active' || s === 'accepted') return <Badge className="bg-green-600 text-white gap-1"><CheckCircle2 className="h-3 w-3" />Active</Badge>;
  if (s === 'declined') return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Declined</Badge>;
  return <Badge variant="secondary" className="gap-1"><Clock className="h-3 w-3" />Pending</Badge>;
};

const ArtistRoyaltySplits: React.FC = () => {
  const { user } = useAuth();
  const { currentAccountId } = useAccount();
  const navigate = useNavigate();
  const accountId = currentAccountId || user?.id || null;

  const [splits, setSplits] = useState<SplitRow[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [resending, setResending] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!accountId) { setLoading(false); return; }
    setLoading(true);
    try {
      const [ownedResult, invitationResult] = await Promise.all([
        supabase.from('splits').select('*').eq('owner_artist_id', accountId).order('created_at', { ascending: false }),
        (supabase as any).rpc('get_my_split_invitations'),
      ]);
      if (invitationResult.error) console.warn('Could not load pending royalty invitations:', invitationResult.error);
      setPendingInvitations((invitationResult.data || []) as PendingInvitation[]);

      const owned = ownedResult.data || [];
      const recipientQueries = await Promise.all([
        user?.id
          ? supabase.from('split_recipients').select('split_id').eq('artist_id', user.id)
          : Promise.resolve({ data: [] as { split_id: string }[] }),
        accountId !== user?.id
          ? supabase.from('split_recipients').select('split_id').eq('artist_id', accountId)
          : Promise.resolve({ data: [] as { split_id: string }[] }),
      ]);
      const asRecipient = recipientQueries.flatMap(q => q.data || []);
      const allIds = new Set<string>([
        ...owned.map((s: any) => s.id),
        ...asRecipient.map((r: any) => r.split_id),
      ]);
      if (allIds.size === 0) { setSplits([]); return; }

      const { data: allSplits } = await supabase.from('splits').select('*').in('id', Array.from(allIds));
      const { data: allRecips } = await supabase.from('split_recipients').select('*').in('split_id', Array.from(allIds));
      const trackIds = [...new Set((allSplits || []).map((s: any) => s.track_id))];
      const releaseIds = [...new Set((allSplits || []).map((s: any) => s.release_id).filter(Boolean))];
      const [trackRes, releaseRes] = await Promise.all([
        trackIds.length ? supabase.from('tracks').select('id, title').in('id', trackIds) : Promise.resolve({ data: [] }),
        releaseIds.length ? supabase.from('releases').select('id, title').in('id', releaseIds) : Promise.resolve({ data: [] }),
      ]);
      const tMap = new Map((trackRes.data as any[] || []).map(t => [t.id, t.title]));
      const rMap = new Map((releaseRes.data as any[] || []).map(r => [r.id, r.title]));
      const rows: SplitRow[] = (allSplits || []).map((s: any) => ({
        ...s,
        trackTitle: tMap.get(s.track_id) || '—',
        releaseTitle: s.release_id ? (rMap.get(s.release_id) || '—') : '',
        recipients: (allRecips || []).filter((r: any) => r.split_id === s.id),
      }));
      setSplits(rows);
    } catch (e) {
      console.error('Failed to load royalty splits:', e);
      toast.error('Unable to load royalty splits. Please refresh.');
    } finally { setLoading(false); }
  }, [accountId, user?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const resendInvitation = async (split: SplitRow, recipient: SplitRecipient) => {
    if (!recipient.email || !recipient.id) return;
    setResending(recipient.id);
    try {
      const freshToken = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      const { error: updateError } = await supabase.from('split_recipients').update({
        invitation_token: freshToken,
        invited_at: new Date().toISOString(),
        invitation_expires_at: expiresAt,
        status: 'pending',
      }).eq('id', recipient.id);
      if (updateError) throw updateError;

      const acceptUrl = `${window.location.origin}/accept-split?token=${freshToken}`;
      const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#222">
        <div style="background:#17172b;padding:24px;text-align:center"><h1 style="color:#fff;margin:0">MALPINOHDISTRO</h1></div>
        <div style="padding:28px 24px"><h2>Royalty Split Invitation</h2>
        <p>You have been invited to receive a share of royalties for this release.</p>
        <div style="background:#f5f5f7;padding:16px;border-radius:8px">
          <p><strong>Track:</strong> ${split.trackTitle || 'Music release'}</p>
          <p><strong>Release:</strong> ${split.releaseTitle || '—'}</p>
          <p><strong>Your share:</strong> ${recipient.percentage}%</p>
          <p><strong>Role:</strong> ${recipient.role}</p>
        </div>
        <p style="text-align:center;margin:28px 0"><a href="${acceptUrl}" style="background:#4f46e5;color:#fff;padding:13px 26px;border-radius:6px;text-decoration:none;font-weight:bold">Review & Accept Invitation</a></p>
        <p style="font-size:12px;color:#666">This secure invitation link expires in 30 days. If you did not expect this invitation, you can ignore this email.</p></div></div>`;
      const { error: emailError } = await supabase.functions.invoke('send-email', {
        body: { to: recipient.email, subject: 'Your MALPINOHDISTRO royalty invitation has been renewed', html },
      });
      if (emailError) throw emailError;
      toast.success(`A fresh invitation has been sent to ${recipient.email}`);
      await fetchData();
    } catch (e: any) {
      toast.error(e.message || 'Unable to resend invitation.');
      await fetchData();
    } finally { setResending(null); }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-4 sm:space-y-6 px-1">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold flex items-center gap-2">
            <GitBranch className="h-5 w-5 sm:h-6 sm:w-6" />Royalty Splits
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage royalty allocations, resend invitations and accept pending shares.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="min-h-[44px] w-full sm:w-auto"><Plus className="h-4 w-4 mr-2" />New Split</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Royalty Split</DialogTitle></DialogHeader>
            <CreateRoyaltySplitForm onSuccess={() => { setOpen(false); fetchData(); }} />
          </DialogContent>
        </Dialog>
      </div>

      {pendingInvitations.length > 0 && (
        <section className="space-y-3">
          <div><h2 className="font-semibold text-base">Invitations for you</h2><p className="text-xs text-muted-foreground">Royalty invitations sent to your signed-in email address.</p></div>
          {pendingInvitations.map(invite => {
            const expired = !!invite.invitation_expires_at && new Date(invite.invitation_expires_at).getTime() <= Date.now();
            return (
              <Card key={invite.id} className="border-primary/30">
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold truncate">{invite.release_title || invite.track_title || 'Royalty invitation'}</p>
                    <p className="text-xs text-muted-foreground">{invite.track_title || 'Track'} · From {invite.owner_name || 'MALPINOHDISTRO artist'}</p>
                    <p className="text-sm mt-1">{invite.percentage}% · <span className="capitalize">{invite.role}</span></p>
                  </div>
                  {expired ? <Badge variant="destructive">Expired — ask sender to resend</Badge> : (
                    <Button className="min-h-[42px]" onClick={() => navigate(`/accept-split?token=${invite.invitation_token}`)}>
                      Review & Accept <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </section>
      )}

      {splits.length === 0 ? (
        <Card><CardContent className="py-12 text-center">
          <GitBranch className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground text-sm">{pendingInvitations.length ? 'Your pending invitations are shown above.' : 'No royalty splits or pending invitations yet.'}</p>
        </CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {splits.map(s => (
            <Card key={s.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold truncate">{s.trackTitle}</p>
                    {s.releaseTitle && <p className="text-xs text-muted-foreground truncate">{s.releaseTitle}</p>}
                  </div>
                  {statusBadge(s.status)}
                </div>
                <div className="space-y-2">
                  {s.recipients.map(r => {
                    const isCurrentRecipient = (!!user?.id && r.artist_id === user.id) ||
                      (!!user?.email && r.email?.toLowerCase() === user.email.toLowerCase());
                    const expired = !!r.invitation_expires_at && new Date(r.invitation_expires_at).getTime() <= Date.now();
                    const isOwner = s.owner_artist_id === accountId;
                    return (
                      <div key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm py-2 border-b last:border-0">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs sm:text-sm">{r.email || r.artist_id?.slice(0, 8)}</p>
                          <p className="text-[10px] text-muted-foreground capitalize">{r.role}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm">{r.percentage}%</span>
                          {statusBadge(r.status)}
                        </div>
                        {r.status === 'pending' && isOwner && (
                          <Button variant="outline" className="min-h-[40px]" disabled={resending === r.id} onClick={() => resendInvitation(s, r)}>
                            {resending === r.id ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                            {expired ? 'Resend invite' : 'Send again'}
                          </Button>
                        )}
                        {r.status === 'pending' && isCurrentRecipient && r.invitation_token && !expired && (
                          <Button className="min-h-[40px]" onClick={() => navigate(`/accept-split?token=${r.invitation_token}`)}>
                            Review & Accept <ArrowRight className="h-4 w-4 ml-2" />
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ArtistRoyaltySplits;
