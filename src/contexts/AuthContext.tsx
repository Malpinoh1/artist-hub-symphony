import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../integrations/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}


function scheduleLoginSecurityAlert(userId: string) {
  // Defer work until after Supabase's auth callback returns; this avoids auth-lock
  // deadlocks and does not depend on React state/effect scheduling.
  window.setTimeout(async () => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession?.user?.id || currentSession.user.id !== userId) return;
      const standalone = window.matchMedia('(display-mode: standalone)').matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      // Pass the latest session token explicitly. Auth-state callbacks can run
      // before the functions client has refreshed its cached Authorization header.
      const { error } = await supabase.functions.invoke('login-security-alert', {
        body: { platform: standalone ? 'app' : 'web' },
        headers: { Authorization: `Bearer ${currentSession.access_token}` },
      });
      if (error) console.warn('Login security alert was not sent:', error.message);
    } catch (error) {
      console.warn('Login security alert was not sent:', error);
    }
  }, 1800);
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let receivedAuthEvent = false;

    // Subscribe before restoring the session so login/logout events are not missed.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      receivedAuthEvent = true;
      if (!active) return;

      const provider = newSession?.user?.app_metadata?.provider;
      const isExternalSignIn = event === 'SIGNED_IN' && !!newSession?.user && !!provider && provider !== 'email';

      if (isExternalSignIn && newSession?.user) {
        const markerRaw = sessionStorage.getItem('malpinoh_oauth_2fa_verified');
        let verifiedMarker: { userId?: string; expiresAt?: number } | null = null;
        try { verifiedMarker = markerRaw ? JSON.parse(markerRaw) : null; } catch { verifiedMarker = null; }
        if (verifiedMarker?.userId === newSession.user.id && Number(verifiedMarker.expiresAt) > Date.now()) {
          sessionStorage.removeItem('malpinoh_oauth_2fa_verified');
          scheduleLoginSecurityAlert(newSession.user.id);
          setSession(newSession);
          setUser(newSession.user);
          setIsLoading(false);
          window.setTimeout(async () => {
            const { data: requiredProfile } = await supabase.from('profiles')
              .select('phone_number,country_of_residence').eq('user_id', newSession.user.id).maybeSingle();
            if (!requiredProfile?.phone_number?.trim() || !requiredProfile?.country_of_residence?.trim()) {
              window.location.assign('/settings?complete-profile=required');
            }
          }, 0);
          return;
        }
        if (markerRaw) sessionStorage.removeItem('malpinoh_oauth_2fa_verified');

        // Hold external-provider sessions outside the app until email OTP is verified.
        setSession(null);
        setUser(null);
        setIsLoading(true);
        const oauthSession = newSession;
        window.setTimeout(async () => {
          try {
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('two_factor_enabled,phone_number,country_of_residence')
              .eq('user_id', oauthSession.user.id)
              .maybeSingle();
            if (profileError) throw profileError;

            if (profile?.two_factor_enabled) {
              const { data: challenge, error: sendError } = await supabase.functions.invoke('email-2fa-send', {
                body: { purpose: 'login' },
              });
              if (sendError || !challenge?.success || !challenge?.challengeId) {
                throw sendError || new Error(challenge?.error || 'Could not send email verification code.');
              }
              const returnTo = window.location.pathname + window.location.search;
              sessionStorage.setItem('malpinoh_oauth_2fa_pending', JSON.stringify({
                userId: oauthSession.user.id,
                email: oauthSession.user.email,
                provider,
                challengeId: challenge.challengeId,
                returnTo: returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/dashboard',
              }));
              await supabase.auth.signOut();
              window.location.assign('/auth?mode=login&oauth2fa=1');
              return;
            }

            const { data: current } = await supabase.auth.getSession();
            if (active && current.session?.user.id === oauthSession.user.id) {
              scheduleLoginSecurityAlert(oauthSession.user.id);
              setSession(current.session);
              setUser(current.session.user);
              setIsLoading(false);
              if (!profile?.phone_number?.trim() || !profile?.country_of_residence?.trim()) {
                window.location.assign('/settings?complete-profile=required');
              }
            }
          } catch (error) {
            console.error('OAuth two-factor verification gate failed:', error);
            await supabase.auth.signOut();
            if (active) {
              setSession(null);
              setUser(null);
              setIsLoading(false);
            }
            window.location.assign('/auth?mode=login&oauth2fa_error=1');
          }
        }, 0);
        return;
      }

      if (event === 'INITIAL_SESSION' && newSession?.user && window.location.pathname !== '/settings') {
        const restoredUserId = newSession.user.id;
        window.setTimeout(async () => {
          try {
            const { data: requiredProfile, error: profileError } = await supabase.from('profiles')
              .select('phone_number,country_of_residence')
              .eq('user_id', restoredUserId)
              .maybeSingle();
            if (profileError) throw profileError;
            if (!requiredProfile?.phone_number?.trim() || !requiredProfile?.country_of_residence?.trim()) {
              window.location.assign('/settings?complete-profile=required');
            }
          } catch (error) {
            console.warn('Could not check required account details on session restore:', error);
          }
        }, 0);
      }

      if (event === 'SIGNED_IN' && newSession?.user) scheduleLoginSecurityAlert(newSession.user.id);
      setSession(newSession);
      setUser(newSession?.user ?? null);
      setIsLoading(false);
    });

    // A slow initial session lookup must not overwrite a newer auth event.
    supabase.auth.getSession().then(async ({ data: { session: existingSession }, error }) => {
      if (!active || receivedAuthEvent) return;
      if (error) console.warn('Could not restore authentication session:', error.message);
      setSession(existingSession);
      setUser(existingSession?.user ?? null);
      setIsLoading(false);

      // Also prompt users who were already signed in when this requirement was introduced.
      if (existingSession?.user && window.location.pathname !== '/settings') {
        const { data: requiredProfile, error: profileError } = await supabase.from('profiles')
          .select('phone_number,country_of_residence')
          .eq('user_id', existingSession.user.id)
          .maybeSingle();
        if (profileError) {
          console.warn('Could not check required account details:', profileError.message);
          return;
        }
        if (!requiredProfile?.phone_number?.trim() || !requiredProfile?.country_of_residence?.trim()) {
          window.location.assign('/settings?complete-profile=required');
        }
      }
    }).catch((error) => {
      if (!active || receivedAuthEvent) return;
      console.error('Could not restore authentication session:', error);
      setSession(null);
      setUser(null);
      setIsLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Check renewal eligibility whenever an artist signs in or an existing session is restored.
  // The server deduplicates notifications per subscription expiry and retries failed emails.
  useEffect(() => {
    if (!user?.id) return;
    void supabase.functions.invoke('notify-subscription-renewal', { body: {} })
      .then(({ error }) => {
        if (error) console.warn('Renewal notification check did not complete:', error.message);
      })
      .catch((error) => console.warn('Renewal notification check did not complete:', error));
  }, [user?.id]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  const value: AuthContextType = {
    user,
    session,
    isLoading,
    signOut: handleSignOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
