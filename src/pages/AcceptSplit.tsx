import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, CheckCircle2, XCircle, Music, AlertTriangle, LogIn, Clock } from 'lucide-react';

type Invitation = {
  id: string;
  split_id: string;
  invitation_token: string;
  email: string;
  percentage: number;
  role: string;
  status: string;
  invitation_expires_at: string | null;
  track_title: string | null;
  release_title: string | null;
  owner_name: string | null;
};

const AcceptSplit: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const token = params.get('token');
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!token) { setError('No invitation token provided.'); setLoading(false); return; }
    if (!user) { setLoading(false); return; }
    (async () => {
      try {
        const { data, error: lookupError } = await (supabase as any)
          .rpc('get_split_invitation_by_token', { p_token: token });
        if (lookupError) throw lookupError;
        const row = Array.isArray(data) ? data[0] : data;
        if (!row) throw new Error('This invitation link is invalid. Ask the sender to resend the invitation.');
        if (!cancelled) setInvitation(row as Invitation);
      } catch (e: any) {
        if (!cancelled) setError(e.message || 'Unable to load this invitation.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [token, user?.id, user?.email]);

  const respond = async (accept: boolean) => {
    if (!invitation || !user || !token) return;
    if (user.email?.toLowerCase().trim() !== invitation.email?.toLowerCase().trim()) {
      toast.error(`Please sign in with ${invitation.email} to accept this invitation.`);
      return;
    }
    setProcessing(true);
    try {
      const { error: responseError } = await (supabase as any).rpc('respond_to_split_invitation', {
        p_token: token,
        p_accept: accept,
      });
      if (responseError) throw responseError;
      toast.success(accept ? 'Royalty invitation accepted successfully.' : 'Invitation declined.');
      setInvitation({ ...invitation, status: accept ? 'accepted' : 'declined' });
    } catch (e: any) {
      toast.error(e.message || 'Unable to respond to this invitation.');
      if (/expired|invalid|already used/i.test(e.message || '')) {
        setError(e.message);
      }
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4 bg-background">
        <Card className="max-w-md w-full">
          <CardContent className="py-12 text-center space-y-4">
            <Music className="h-10 w-10 mx-auto text-primary" />
            <h2 className="font-semibold text-lg">Sign in to view your royalty invitation</h2>
            <p className="text-sm text-muted-foreground">Sign in using the email address that received this invitation. For security, only that account can view and accept the split.</p>
            <Button onClick={() => navigate(`/auth?redirect=${encodeURIComponent(`/accept-split?token=${token}`)}`)} className="min-h-[44px]">
              <LogIn className="h-4 w-4 mr-2" />Sign In / Create Account
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="max-w-md w-full">
          <CardContent className="py-12 text-center space-y-4">
            <AlertTriangle className="h-12 w-12 mx-auto text-destructive" />
            <h2 className="font-semibold text-lg">Invitation unavailable</h2>
            <p className="text-sm text-muted-foreground">{error || 'This invitation could not be found.'}</p>
            <p className="text-sm text-muted-foreground">The sender can resend the invitation from Royalty Splits to generate a fresh secure link.</p>
            <Button variant="outline" onClick={() => navigate('/')} className="min-h-[44px]">Go Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const expired = !!invitation.invitation_expires_at && new Date(invitation.invitation_expires_at).getTime() <= Date.now();
  const done = invitation.status !== 'pending';

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-background">
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center">
          <Music className="h-10 w-10 mx-auto text-primary mb-2" />
          <CardTitle className="text-xl">Royalty Split Invitation</CardTitle>
          <CardDescription>You've been invited to receive royalties</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-muted/50 rounded-lg p-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Track</span><span className="font-medium text-right">{invitation.track_title || '—'}</span></div>
            {invitation.release_title && <div className="flex justify-between gap-3"><span className="text-muted-foreground">Release</span><span className="font-medium text-right">{invitation.release_title}</span></div>}
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Your Share</span><span className="font-semibold text-primary">{invitation.percentage}%</span></div>
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Role</span><span className="capitalize">{invitation.role}</span></div>
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">From</span><span>{invitation.owner_name || 'Artist'}</span></div>
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Invited email</span><span className="text-right break-all">{invitation.email}</span></div>
          </div>

          {done ? (
            <div className="text-center space-y-3">
              {invitation.status === 'accepted' ? (
                <><CheckCircle2 className="h-10 w-10 mx-auto text-green-600" /><p className="font-medium text-green-600">Split accepted!</p></>
              ) : (
                <><XCircle className="h-10 w-10 mx-auto text-destructive" /><p className="font-medium text-destructive">Invitation declined.</p></>
              )}
              <Button variant="outline" onClick={() => navigate('/royalty-splits')} className="min-h-[44px]">Go to Royalty Splits</Button>
            </div>
          ) : expired ? (
            <div className="text-center space-y-3">
              <Clock className="h-9 w-9 mx-auto text-amber-500" />
              <p className="font-medium">This invitation has expired.</p>
              <p className="text-sm text-muted-foreground">Ask the sender to resend it. A new link will be generated.</p>
            </div>
          ) : !user ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">Sign in using {invitation.email} to accept this royalty split.</p>
              <Button onClick={() => navigate(`/auth?redirect=${encodeURIComponent(`/accept-split?token=${token}`)}`)} className="min-h-[44px]">
                <LogIn className="h-4 w-4 mr-2" />Sign In / Create Account
              </Button>
            </div>
          ) : user.email?.toLowerCase().trim() !== invitation.email?.toLowerCase().trim() ? (
            <div className="text-center space-y-3">
              <p className="text-sm text-muted-foreground">This invitation was sent to {invitation.email}. You are signed in as {user.email}.</p>
              <Button variant="outline" onClick={() => navigate('/auth')} className="min-h-[44px]">Switch account</Button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3">
              <Button className="flex-1 min-h-[48px]" onClick={() => respond(true)} disabled={processing}>
                {processing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}Accept
              </Button>
              <Button variant="outline" className="flex-1 min-h-[48px]" onClick={() => respond(false)} disabled={processing}>
                <XCircle className="h-4 w-4 mr-2" />Decline
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AcceptSplit;
