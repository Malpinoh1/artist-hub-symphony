
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  User, 
  LogIn, 
  UserPlus,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AnimatedCard from '../components/AnimatedCard';
import MarketingOptInPopup from '../components/MarketingOptInPopup';
import Notification from '../components/Notification';
import { TwoFactorLogin } from '../components/TwoFactorLogin';
import { TwoFactorRecovery } from '../components/TwoFactorRecovery';
import { supabase } from '../integrations/supabase/client';
import { useToast } from '../hooks/use-toast';
import { sendWelcomeEmail } from '../services/emailService';
import { storePendingReferral, claimPendingReferral } from '../services/collectiveReferralService';
import { COUNTRIES } from '../lib/countries';

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextParam = (() => {
    const n = searchParams.get('next');
    if (n && n.startsWith('/') && !n.startsWith('//')) return n;
    return null;
  })();
  const referralParam = (searchParams.get('ref') || '').toLowerCase().trim() || null;
  const { toast } = useToast();
  const [isLogin, setIsLogin] = useState(
    searchParams.get('mode') === 'login' ? true : !referralParam
  );
  const [referrerName, setReferrerName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryOfResidence, setCountryOfResidence] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [tiktokUrl, setTiktokUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [accountType, setAccountType] = useState<'artist' | 'label'>('artist');
  const [emailOptIn, setEmailOptIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showMarketingPopup, setShowMarketingPopup] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [error, setError] = useState('');
  const [needsTwoFactor, setNeedsTwoFactor] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);
  const [pendingSession, setPendingSession] = useState<any>(null);
  const [verifiedTwoFactorEmail, setVerifiedTwoFactorEmail] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    show: boolean;
    type: 'success' | 'error' | 'info';
    title: string;
    message: string;
  }>({ show: false, type: 'info', title: '', message: '' });
  
  useEffect(() => {
    if (searchParams.get('oauth2fa_error') === '1') {
      setError('We could not complete the extra email verification for your external sign-in. Please try again.');
      return;
    }
    if (searchParams.get('oauth2fa') !== '1') return;
    const pendingRaw = sessionStorage.getItem('malpinoh_oauth_2fa_pending');
    try {
      const pending = pendingRaw ? JSON.parse(pendingRaw) : null;
      if (pending?.userId && pending?.challengeId && pending?.provider && pending?.email) {
        setPendingSession({ ...pending, oauth: true });
        setEmail(pending.email);
        setNeedsTwoFactor(true);
      } else {
        setError('Your sign-in verification session has expired. Please sign in again.');
      }
    } catch {
      setError('Your sign-in verification session is invalid. Please sign in again.');
    }
  }, [searchParams]);

  // Preserve an incoming Collective referral through signup / login / email confirmation.
  useEffect(() => {
    if (!referralParam) return;
    storePendingReferral(referralParam);
    supabase
      .rpc('get_collective_public_profile', { p_handle: referralParam })
      .then(({ data }) => {
        const profile = data as { display_name?: string } | null;
        if (profile?.display_name) setReferrerName(profile.display_name);
      });
  }, [referralParam]);

  const showNotification = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    setNotification({ show: true, type, title, message });
    setTimeout(() => setNotification(prev => ({ ...prev, show: false })), 5000);
  };
  
  const handleGoogleAuth = async () => {
    setLoading(true);
    setError('');
    
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${nextParam ?? '/dashboard'}`
        }
      });
      
      if (error) throw error;
      
    } catch (error: any) {
      console.error('Error with Google auth:', error);
      setError('Google authentication failed. Please try again.');
      showNotification('error', 'Authentication Failed', 'Google sign-in encountered an error. Please try again.');
      toast({
        title: "Google authentication failed",
        description: error.message || "An error occurred during Google authentication",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validation
    if (!email || !password || !fullName || !phoneNumber.trim() || !countryOfResidence) {
      setError("Please fill in all required fields, including your phone number and country of residence.");
      return;
    }

    if (!termsAccepted) {
      setError('Please accept the Terms of Service and Privacy Policy to create an account.');
      return;
    }
    const socialUrls = [instagramUrl, tiktokUrl, facebookUrl].filter(Boolean);
    for (const value of socialUrls) {
      try {
        const parsed = new URL((value.startsWith('http://') || value.startsWith('https://')) ? value : 'https://' + value);
        if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Invalid URL');
      } catch {
        setError('Please enter valid social profile URLs.');
        return;
      }
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }
    
    setLoading(true);
    
    try {
      // First check if user already exists
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', email)
        .maybeSingle();
        
      if (existingUser) {
        setError('An account with this email already exists. Please sign in instead.');
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            account_type: accountType,
            email_opt_in: emailOptIn,
            phone_number: phoneNumber.trim(),
            country_of_residence: countryOfResidence,
            instagram_url: instagramUrl.trim(),
            tiktok_url: tiktokUrl.trim(),
            facebook_url: facebookUrl.trim(),
            terms_accepted: termsAccepted,
            privacy_policy_accepted: termsAccepted,
          }
        }
      });
      
      if (error) {
        // Handle specific Supabase errors
        if (error.message.includes('already registered')) {
          setError('An account with this email already exists. Please sign in instead.');
          showNotification('info', 'Account Exists', 'Please use the sign in form instead.');
          return;
        } else if (error.message.includes('confirmation email')) {
          // Email confirmation error - still allow signup to complete
          console.warn('Email confirmation failed:', error);
          showNotification('info', 'Account Created', 'Your account was created successfully. You can sign in now.');
        } else {
          throw error;
        }
      }
      
      if (data.user) {
        // Send welcome email (don't fail signup if this fails)
        try {
          const emailResult = await sendWelcomeEmail(email, fullName);
          if (!emailResult.success) {
            console.error('Error sending welcome email:', emailResult.error);
          }
        } catch (emailError) {
          console.error('Error sending welcome email:', emailError);
        }
        
        // Send double opt-in confirmation email if user agreed to emails
        if (emailOptIn) {
          try {
            const response = await supabase.functions.invoke('send-confirmation-email', {
              body: {
                userId: data.user.id,
                email: email,
                fullName: fullName,
              },
            });
            if (response.error) {
              console.error('Error sending confirmation email:', response.error);
            } else {
              console.log('Confirmation email sent successfully');
            }
          } catch (confirmError) {
            console.error('Error sending confirmation email:', confirmError);
          }
        }
        
        showNotification('success', 'Account Created!', 'Welcome to MALPINOHdistro! You can now sign in.');
        
        toast({
          title: "Account created successfully!",
          description: "Welcome to MALPINOHdistro! You can now sign in to your account.",
          variant: "default"
        });
        
        // Show marketing opt-in popup for new users
        setNewUserEmail(email);
        setShowMarketingPopup(true);
        
        // Switch to login mode after a short delay
        setTimeout(() => {
          setIsLogin(true);
          setError('');
        }, 2000);
      }
    } catch (error: any) {
      console.error('Error signing up:', error);
      setError(error.message || "An error occurred during sign up");
      showNotification('error', 'Sign Up Failed', error.message || 'Please try again.');
      toast({
        title: "Sign up failed",
        description: error.message || "An error occurred during sign up",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }
    
    setLoading(true);
    // Keep /auth mounted while Supabase briefly establishes the password session.
    // PublicRoute must not redirect until the second factor has been completed.
    sessionStorage.setItem('malpinoh_password_2fa_flow', '1');
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) {
        sessionStorage.removeItem('malpinoh_password_2fa_flow');
        if (error.message.includes('Invalid login credentials')) {
          setError('Invalid email or password. Please check your credentials and try again.');
          showNotification('error', 'Login Failed', 'Please check your email and password.');
        } else if (error.message.includes('Email not confirmed')) {
          setError('Please check your email and click the confirmation link before signing in.');
          showNotification('info', 'Email Verification Required', 'Please confirm your email address first.');
        } else {
          setError(error.message);
          showNotification('error', 'Login Error', error.message);
        }
        return;
      }
      
      if (data.user) {
        // Check if user has 2FA enabled
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('two_factor_enabled')
          .eq('user_id', data.user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        if (profile?.two_factor_enabled && verifiedTwoFactorEmail !== email.trim().toLowerCase()) {
          // Password was validated by Supabase. Issue the email OTP before clearing the
          // temporary password-authenticated session so the user cannot enter the app yet.
          const { data: challenge, error: sendError } = await supabase.functions.invoke('email-2fa-send', {
            body: { purpose: 'login' },
          });
          if (sendError) {
            const functionError = sendError as any;
            const status = functionError?.context?.status;
            let serverMessage: string | undefined;
            try {
              const response = functionError?.context;
              if (response && typeof response.clone === 'function') {
                const body = await response.clone().json();
                serverMessage = body?.error || body?.message;
              }
            } catch {
              // Keep the safe fallback message if the response is not JSON.
            }
            if (status === 429) {
              throw new Error(serverMessage || 'Too many verification code requests. Please wait before requesting another code, then sign in again.');
            }
            throw new Error(serverMessage || 'We could not send your verification code right now. Please try again shortly.');
          }
          if (!challenge?.success || !challenge?.challengeId) {
            throw new Error(challenge?.error || 'Could not send your email verification code.');
          }
          const { error: signOutError } = await supabase.auth.signOut();
          if (signOutError) throw signOutError;
          setPendingSession({ email: email.trim().toLowerCase(), challengeId: challenge.challengeId });
          setNeedsTwoFactor(true);
          setLoading(false);
          return;
        }

        if (profile?.two_factor_enabled) setVerifiedTwoFactorEmail(null);
        sessionStorage.removeItem('malpinoh_password_2fa_flow');
        await completeLogin(data.user);
      }
    } catch (error: any) {
      // Never leave a password-authenticated session active when the second factor
      // could not be issued or the login flow did not complete.
      sessionStorage.removeItem('malpinoh_password_2fa_flow');
      await supabase.auth.signOut();
      console.error('Error logging in:', error);
      setError(error.message || "An error occurred during login");
      showNotification('error', 'Login Failed', 'Please try again.');
      toast({
        title: "Login failed",
        description: error.message || "Invalid email or password",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  
  const completeLogin = async (user: any) => {
    showNotification('success', 'Welcome Back!', 'Successfully signed in to your account.');

    // Apply an optional marketing choice made before email confirmation, if present.
    const pendingMarketingChoice = localStorage.getItem('malpinoh_marketing_choice');
    if (pendingMarketingChoice === 'accepted' || pendingMarketingChoice === 'rejected') {
      const { error: preferenceError } = await supabase.from('profiles')
        .update({ marketing_emails: pendingMarketingChoice === 'accepted', email_opt_in: pendingMarketingChoice === 'accepted' })
        .eq('user_id', user.id);
      if (!preferenceError) localStorage.removeItem('malpinoh_marketing_choice');
      else console.warn('Could not apply saved marketing preference:', preferenceError);
    }

    // Attribute any pending Collective referral to this account (server-side, idempotent).
    await claimPendingReferral();

    // Existing artist and label accounts must complete the new required profile fields.
    const { data: requiredProfile, error: requiredProfileError } = await supabase
      .from('profiles')
      .select('phone_number,country_of_residence')
      .eq('user_id', user.id)
      .maybeSingle();
    if (requiredProfileError) throw requiredProfileError;
    if (!requiredProfile?.phone_number?.trim() || !requiredProfile?.country_of_residence?.trim()) {
      navigate('/settings?complete-profile=required');
      return;
    }

    if (nextParam) {
      navigate(nextParam);
      return;
    }

    // Route by role: super admin → /admin, distribution → /admin/distribution, finance → /admin/finance
    const { data: roleRows } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .in('role', ['admin', 'finance_manager', 'distribution_manager']);

    const roles = (roleRows || []).map((r: any) => r.role);
    if (roles.includes('admin')) navigate('/admin');
    else if (roles.includes('distribution_manager')) navigate('/admin/distribution');
    else if (roles.includes('finance_manager')) navigate('/admin/finance');
    else navigate('/dashboard');
  };


  const handle2FAVerificationSuccess = async () => {
    if (pendingSession?.oauth) {
      const pending = pendingSession;
      sessionStorage.removeItem('malpinoh_oauth_2fa_pending');
      sessionStorage.setItem('malpinoh_oauth_2fa_verified', JSON.stringify({
        userId: pending.userId,
        expiresAt: Date.now() + 2 * 60 * 1000,
      }));
      setNeedsTwoFactor(false);
      setPendingSession(null);
      setLoading(true);
      try {
        const { error: oauthError } = await supabase.auth.signInWithOAuth({
          provider: pending.provider as any,
          options: {
            redirectTo: `${window.location.origin}${pending.returnTo || '/dashboard'}`,
          },
        });
        if (oauthError) throw oauthError;
      } catch (error: any) {
        sessionStorage.removeItem('malpinoh_oauth_2fa_verified');
        setLoading(false);
        setError(error.message || 'Could not resume your external sign-in.');
      }
      return;
    }

    // The user must re-enter the password after OTP verification. This creates a
    // fresh authenticated session only after both factors have been proven.
    sessionStorage.removeItem('malpinoh_password_2fa_flow');
    setVerifiedTwoFactorEmail(pendingSession?.email || email.trim().toLowerCase());
    setNeedsTwoFactor(false);
    setPendingSession(null);
    setPassword('');
    showNotification('success', 'Email verified', 'Enter your password again to complete sign-in.');
  };

  const handleBack2FA = () => {
    sessionStorage.removeItem('malpinoh_password_2fa_flow');
    if (pendingSession?.oauth) sessionStorage.removeItem('malpinoh_oauth_2fa_pending');
    setNeedsTwoFactor(false);
    setShowRecovery(false);
    setPendingSession(null);
    setError('');
  };

  const handleShowRecovery = () => {
    setShowRecovery(true);
  };

  const handleRecoverySuccess = () => {
    sessionStorage.removeItem('malpinoh_password_2fa_flow');
    if (pendingSession?.oauth) sessionStorage.removeItem('malpinoh_oauth_2fa_pending');
    setShowRecovery(false);
    setNeedsTwoFactor(false);
    setPendingSession(null);
    toast({
      title: '2FA Disabled',
      description: 'You can now log in with your password only. Remember to set up 2FA again for security.'
    });
  };

  const handleMarketingPopupClose = () => {
    setShowMarketingPopup(false);
  };
  
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-purple-50">
      <Navbar />
      
      {/* Notification */}
      {notification.show && (
        <div className="fixed top-24 right-4 z-50 animate-in slide-in-from-right">
          <Notification
            type={notification.type}
            title={notification.title}
            message={notification.message}
            onClose={() => setNotification(prev => ({ ...prev, show: false }))}
          />
        </div>
      )}
      
      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-4">
          <AnimatedCard>
            <div className="max-w-md mx-auto">

              {needsTwoFactor && !showRecovery ? (
                <div className="space-y-4">
                  <TwoFactorLogin
                    onVerificationSuccess={handle2FAVerificationSuccess}
                    onBack={handleBack2FA}
                    userEmail={pendingSession?.email || email}
                    challengeId={pendingSession?.challengeId || ''}
                  />
                  <button
                    type="button"
                    onClick={handleShowRecovery}
                    className="w-full text-sm text-muted-foreground hover:text-foreground underline text-center py-2"
                  >
                    Need an account recovery code?
                  </button>
                </div>
              ) : showRecovery ? (
                <TwoFactorRecovery
                  userEmail={pendingSession?.email || email}
                  onBack={handleBack2FA}
                  onRecoverySuccess={handleRecoverySuccess}
                />
              ) : (
                <>
                  <div className="mb-8 text-center">
                <h1 className="text-3xl md:text-4xl font-semibold text-black mb-4">
                  {isLogin ? 'Welcome Back' : 'Create Account'}
                </h1>
                <p className="text-gray-600">
                  {isLogin 
                    ? 'Sign in to your MALPINOHdistro account' 
                    : 'Join MALPINOHdistro for music distribution'}
                </p>
                {referralParam && (
                  <div className="mt-4 mx-auto max-w-md rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-gray-700">
                    You were invited to MALPINOHdistro
                    {referrerName ? <> by <strong>{referrerName}</strong></> : null}. Create your free
                    account below — your invite stays linked to you.
                  </div>
                )}
              </div>
              
              <div className="p-8 bg-white border border-gray-200 rounded-xl shadow-lg">
                {/* Error Display */}
                {error && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2 text-red-700">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span className="text-sm font-medium">{error}</span>
                    </div>
                  </div>
                )}

                {/* Google Auth Button */}
                <button
                  hidden={!isLogin}
                  onClick={handleGoogleAuth}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 mb-6 bg-white border border-gray-300 text-gray-700 font-medium py-3 px-4 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#fbbc05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                  )}
                  {loading ? 'Please wait...' : `Continue with Google`}
                </button>

                <div hidden={!isLogin} className="relative mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or</span>
                  </div>
                </div>

                <form onSubmit={isLogin ? handleLogin : handleSignUp}>
                  {!isLogin && (
                    <>
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-black mb-2">Account Type *</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button type="button" onClick={() => setAccountType('artist')} disabled={loading} aria-pressed={accountType === 'artist'} className={`rounded-lg border p-3 text-left transition-colors ${accountType === 'artist' ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-gray-300 hover:border-blue-300'}`}>
                          <span className="block font-semibold text-sm text-gray-900">Artist Account</span>
                          <span className="block mt-1 text-xs text-gray-600">For an individual artist releasing their own music.</span>
                        </button>
                        <button type="button" onClick={() => setAccountType('label')} disabled={loading} aria-pressed={accountType === 'label'} className={`rounded-lg border p-3 text-left transition-colors ${accountType === 'label' ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-gray-300 hover:border-blue-300'}`}>
                          <span className="block font-semibold text-sm text-gray-900">Label Account</span>
                          <span className="block mt-1 text-xs text-gray-600">For labels managing signed artists.</span>
                        </button>
                      </div>
                    </div>
                    <div className="mb-6">
                      <label htmlFor="fullName" className="block text-sm font-medium text-black mb-1">Full Name *</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <User className="w-5 h-5 text-gray-400" />
                        </div>
                        <input
                          id="fullName"
                          type="text"
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter your full name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>
                    </div>
                    <div className="mb-5">
                      <label htmlFor="phoneNumber" className="block text-sm font-medium text-black mb-1">Phone Number *</label>
                      <input id="phoneNumber" type="tel" autoComplete="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required disabled={loading} placeholder="+234 800 000 0000" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div className="mb-5">
                      <label htmlFor="countryOfResidence" className="block text-sm font-medium text-black mb-1">Country/Region of Residence *</label>
                      <select id="countryOfResidence" value={countryOfResidence} onChange={(e) => setCountryOfResidence(e.target.value)} required disabled={loading} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                        <option value="">Select your country or region</option>
                        {COUNTRIES.map((country) => <option key={country.code} value={country.name}>{country.name}</option>)}
                      </select>
                    </div>
                    <div className="mb-5">
                      <p className="text-sm font-semibold text-gray-900 mb-1">Social profiles <span className="font-normal text-gray-500">(optional)</span></p>
                      <p className="text-xs text-gray-500 mb-3">Add your public artist or label profile links so our team can identify and connect with you.</p>
                      <label htmlFor="instagramUrl" className="block text-xs font-medium text-gray-700 mb-1">Instagram URL</label>
                      <input id="instagramUrl" type="url" value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} disabled={loading} placeholder="https://www.instagram.com/yourhandle" className="w-full px-3 py-2 mb-3 border border-gray-300 rounded-md" />
                      <label htmlFor="tiktokUrl" className="block text-xs font-medium text-gray-700 mb-1">TikTok URL</label>
                      <input id="tiktokUrl" type="url" value={tiktokUrl} onChange={(e) => setTiktokUrl(e.target.value)} disabled={loading} placeholder="https://www.tiktok.com/@yourhandle" className="w-full px-3 py-2 mb-3 border border-gray-300 rounded-md" />
                      <label htmlFor="facebookUrl" className="block text-xs font-medium text-gray-700 mb-1">Facebook URL</label>
                      <input id="facebookUrl" type="url" value={facebookUrl} onChange={(e) => setFacebookUrl(e.target.value)} disabled={loading} placeholder="https://www.facebook.com/yourprofile" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                    </div>
                    </>
                  )}
                  
                  <div className="mb-6">
                    <label htmlFor="email" className="block text-sm font-medium text-black mb-1">Email Address *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Mail className="w-5 h-5 text-gray-400" />
                      </div>
                      <input
                        id="email"
                        type="email"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <label htmlFor="password" className="block text-sm font-medium text-black mb-1">Password *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Lock className="w-5 h-5 text-gray-400" />
                      </div>
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        className="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder={isLogin ? "Enter your password" : "Create a secure password (min 6 characters)"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 flex items-center pr-3"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={loading}
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <Eye className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                    {isLogin && (
                      <div className="mt-2 text-right">
                        <a href="/password-reset" className="text-sm text-blue-600 hover:text-blue-700">
                          Forgot password?
                        </a>
                      </div>
                    )}
                  </div>
                  
                  {!isLogin && (
                    <div className="mb-5 rounded-lg border border-gray-200 bg-gray-50 p-4">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} className="mt-1 w-4 h-4" disabled={loading} required />
                        <span className="text-sm text-gray-700">I have read and agree to the <a href="/terms" target="_blank" rel="noreferrer" className="text-blue-600 underline">Terms of Service</a> and <a href="/privacy" target="_blank" rel="noreferrer" className="text-blue-600 underline">Privacy Policy</a>. *</span>
                      </label>
                    </div>
                  )}

                  {/* Optional marketing consent - independent of required legal acceptance */}
                  {!isLogin && (
                    <div className="mb-6">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={emailOptIn}
                          onChange={(e) => setEmailOptIn(e.target.checked)}
                          className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          disabled={loading}
                        />
                        <span className="text-sm text-gray-700">
                          I agree to receive optional updates and marketing emails from MALPINOHDISTRO.
                        </span>
                      </label>
                    </div>
                  )}
                  
                  <div className="mb-6">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : isLogin ? (
                        <>
                          <LogIn className="w-5 h-5" />
                          Sign In
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-5 h-5" />
                          Create Account
                        </>
                      )}
                    </button>
                  </div>

                  {/* SSL Security Notice */}
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2 text-green-700 text-sm">
                      <CheckCircle className="w-4 h-4 flex-shrink-0" />
                      <span>Your data is protected with SSL encryption</span>
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-sm text-gray-600">
                      {isLogin ? "Don't have an account? " : "Already have an account? "}
                      <button
                        type="button"
                        className="text-blue-600 font-medium hover:text-blue-700"
                        onClick={() => {
                          setIsLogin(!isLogin);
                          setError('');
                        }}
                        disabled={loading}
                      >
                        {isLogin ? "Sign up" : "Sign in"}
                      </button>
                    </p>
                  </div>
                </form>
                  </div>
                </>
              )}
            </div>
          </AnimatedCard>
        </div>
      </main>
      
      <MarketingOptInPopup
        isOpen={showMarketingPopup}
        onClose={handleMarketingPopupClose}
        userEmail={newUserEmail}
      />
      
      <Footer />
    </div>
  );
};

export default Auth;
