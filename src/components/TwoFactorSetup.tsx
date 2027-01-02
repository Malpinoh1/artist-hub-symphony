import React, { useEffect, useState } from 'react';
import { Mail, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '../integrations/supabase/client';

interface TwoFactorSetupProps {
  isOpen: boolean;
  onClose: () => void;
  currentlyEnabled: boolean;
  onStatusChange: (enabled: boolean) => void;
}

export const TwoFactorSetup: React.FC<TwoFactorSetupProps> = ({
  isOpen, onClose, currentlyEnabled, onStatusChange
}) => {
  const { toast } = useToast();
  const [step, setStep] = useState<'sending' | 'verify' | 'disable'>('sending');
  const [challengeId, setChallengeId] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCode('');
    setPassword('');
    if (currentlyEnabled) {
      setStep('disable');
      return;
    }
    void sendEnableCode();
  }, [isOpen, currentlyEnabled]);

  const sendEnableCode = async () => {
    try {
      setLoading(true);
      setStep('sending');
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user?.email) throw new Error('Please sign in again before enabling email verification.');
      setEmail(user.email);
      const { data, error } = await supabase.functions.invoke('email-2fa-send', {
        body: { purpose: 'enable' },
      });
      if (error) {
        const functionError = error as any;
        let serverMessage: string | undefined;
        try {
          const response = functionError?.context;
          if (response && typeof response.clone === 'function') {
            const body = await response.clone().json();
            serverMessage = body?.error || body?.message;
          }
        } catch {
          // Use the fallback below when the response is not JSON.
        }
        throw new Error(serverMessage || 'Could not send the verification code. Please try again shortly.');
      }
      if (!data?.success || !data?.challengeId) throw new Error(data?.error || 'Could not send the verification code.');
      setChallengeId(data.challengeId);
      setStep('verify');
      toast({ title: 'Verification email sent', description: `A four-digit code was sent to ${user.email}.` });
    } catch (error: any) {
      toast({ title: 'Could not send code', description: error.message || 'Please try again.', variant: 'destructive' });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleEnable = async () => {
    if (!/^\d{4}$/.test(code)) return;
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('email-2fa-verify', {
        body: { challengeId, code, purpose: 'enable' },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'The code is invalid or expired.');
      toast({ title: 'Email two-factor authentication enabled', description: 'Your next sign-in will require a four-digit code sent to your email.' });
      onStatusChange(true);
      onClose();
    } catch (error: any) {
      toast({ title: 'Verification failed', description: error.message || 'The code is invalid or expired.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async () => {
    if (!password) {
      toast({ title: 'Password required', description: 'Enter your password to disable two-factor authentication.', variant: 'destructive' });
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('disable-2fa', { body: { password } });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Could not disable two-factor authentication.');
      toast({ title: 'Two-factor authentication disabled', description: 'Your account will no longer require an email code at sign-in.' });
      onStatusChange(false);
      onClose();
    } catch (error: any) {
      toast({ title: 'Unable to disable 2FA', description: error.message || 'Check your password and try again.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open && !loading) onClose(); }}>
      <DialogContent className="w-[95vw] max-w-md">
        <DialogHeader>
          <DialogTitle>{currentlyEnabled ? 'Disable Two-Factor Authentication' : 'Enable Email Two-Factor Authentication'}</DialogTitle>
          <DialogDescription>
            {currentlyEnabled
              ? 'Confirm your password to remove the extra sign-in protection.'
              : 'Protect your account with a one-time code sent to your registered email address.'}
          </DialogDescription>
        </DialogHeader>

        {!currentlyEnabled && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-4">
              <Mail className="h-6 w-6 text-primary shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium">Email verification</p>
                <p className="text-sm text-muted-foreground break-all">{email || 'Sending to your account email…'}</p>
              </div>
            </div>
            {step === 'sending' ? (
              <p className="text-sm text-muted-foreground text-center py-3">Sending your verification code…</p>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="email-2fa-setup-code">Four-digit verification code</Label>
                  <Input
                    id="email-2fa-setup-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="0000"
                    maxLength={4}
                    className="text-center text-2xl tracking-[0.6em] font-mono"
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground">The code expires in five minutes and can only be used once.</p>
                </div>
                <Button className="w-full" onClick={handleEnable} disabled={loading || code.length !== 4}>
                  {loading ? 'Verifying…' : 'Verify and Enable'}
                </Button>
              </>
            )}
            <Button variant="outline" className="w-full" onClick={onClose} disabled={loading}>Cancel</Button>
          </div>
        )}

        {currentlyEnabled && (
          <div className="space-y-5">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>Disabling this feature means your password will be the only sign-in check.</AlertDescription>
            </Alert>
            <div className="space-y-2">
              <Label htmlFor="disable-2fa-password">Account password</Label>
              <Input id="disable-2fa-password" type="password" value={password}
                onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" disabled={loading} />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={onClose} disabled={loading}>Cancel</Button>
              <Button variant="destructive" className="flex-1" onClick={handleDisable} disabled={loading || !password}>
                {loading ? 'Disabling…' : 'Disable 2FA'}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
