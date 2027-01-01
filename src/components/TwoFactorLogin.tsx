import React, { useState } from 'react';
import { ShieldCheck, Mail, ArrowLeft, Clock3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '../integrations/supabase/client';

interface TwoFactorLoginProps {
  onVerificationSuccess: () => void;
  onBack: () => void;
  userEmail: string;
  challengeId: string;
}

export const TwoFactorLogin: React.FC<TwoFactorLoginProps> = ({
  onVerificationSuccess, onBack, userEmail, challengeId
}) => {
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (!/^\d{4}$/.test(code)) return;
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('email-2fa-verify', {
        body: { challengeId, code, purpose: 'login' },
      });
      if (error) throw error;
      if (!data?.success || !data?.verified) throw new Error(data?.error || 'The code is invalid or expired.');
      toast({ title: 'Email verified', description: 'Enter your password again to complete sign-in.' });
      onVerificationSuccess();
    } catch (error: any) {
      toast({ title: 'Verification failed', description: error.message || 'The code is invalid or expired.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
          <ShieldCheck className="h-6 w-6 text-blue-600 dark:text-blue-400" />
        </div>
        <CardTitle>Verify it's you</CardTitle>
        <CardDescription>Enter the four-digit code we sent to your registered email address.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <Alert>
          <Mail className="h-4 w-4" />
          <AlertDescription className="break-all">Verification code sent to <strong>{userEmail}</strong>.</AlertDescription>
        </Alert>
        <div className="space-y-2">
          <Label htmlFor="login-email-otp">Four-digit security code</Label>
          <Input
            id="login-email-otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
            onKeyDown={(e) => { if (e.key === 'Enter' && code.length === 4) void handleVerify(); }}
            placeholder="0000"
            maxLength={4}
            className="text-center text-3xl tracking-[0.65em] font-mono"
            disabled={loading}
            autoFocus
          />
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock3 className="h-3.5 w-3.5" />
            This code expires in five minutes and can only be used once.
          </div>
        </div>
        <Button className="w-full" onClick={handleVerify} disabled={loading || code.length !== 4}>
          {loading ? 'Verifying…' : 'Verify code'}
        </Button>
        <Button variant="ghost" className="w-full" onClick={onBack} disabled={loading}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to sign in
        </Button>
      </CardContent>
    </Card>
  );
};
