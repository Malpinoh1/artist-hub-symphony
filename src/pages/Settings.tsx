import React, { useState, useEffect } from 'react';
import { User, Settings as SettingsIcon, Shield, Bell, Palette, Key, CreditCard, Calendar, CheckCircle, XCircle, Mail } from 'lucide-react';
import AnimatedCard from '../components/AnimatedCard';
import InviteNotifications from '../components/InviteNotifications';
import { TwoFactorSetup } from '../components/TwoFactorSetup';
import { AdminTwoFactorReset } from '../components/AdminTwoFactorReset';
import ArtistAccountsManager from '../components/admin/ArtistAccountsManager';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '../integrations/supabase/client';
import { useToast } from '../hooks/use-toast';
import AccountNameField from '../components/AccountNameField';
import { COUNTRIES } from '../lib/countries';

interface UserProfile {
  id: string;
  full_name: string;
  username: string;
  avatar_url?: string;
  bio?: string;
  website?: string;
  email_notifications?: boolean;
  marketing_emails?: boolean;
  two_factor_enabled?: boolean;
  phone_number?: string;
  country_of_residence?: string;
  instagram_url?: string;
  tiktok_url?: string;
  facebook_url?: string;
}

interface SubscriptionData {
  subscribed: boolean;
  subscription_tier: string | null;
  subscription_end: string | null;
}

const Settings = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [accountType, setAccountType] = useState<'artist' | 'label'>('artist');
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionData | null>(null);
  const [loadingSubscription, setLoadingSubscription] = useState(false);
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [showProfileCompletion, setShowProfileCompletion] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    phone_number: '',
    country_of_residence: '',
    instagram_url: '',
    tiktok_url: '',
    facebook_url: '',
    bio: '',
    website: '',
    email_notifications: true,
    marketing_emails: true,
    dark_mode: false,
    two_factor_enabled: false
  });

  useEffect(() => {
    fetchUserProfile();
    fetchSubscriptionData();
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', session.user.id)
        .eq('role', 'admin')
        .maybeSingle();
        
      setIsAdmin(!!roleData);
    } catch (error) {
      console.error('Error checking admin status:', error);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        console.log("No user logged in");
        setLoading(false);
        return;
      }

      setCurrentUser(session.user);
      const { data: accountRow } = await supabase.from('artists').select('account_type').eq('id', session.user.id).maybeSingle();
      const resolvedAccountType = accountRow?.account_type === 'label' || session.user.user_metadata?.account_type === 'label' ? 'label' : 'artist';
      setAccountType(resolvedAccountType);
      console.log("Fetching profile for user:", session.user.id);

      // Try to fetch existing profile
      const { data: profileData, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', session.user.id)
        .maybeSingle();

      if (fetchError && fetchError.code !== 'PGRST116') {
        console.error("Error fetching profile:", fetchError);
        throw fetchError;
      }

      if (profileData) {
        console.log("Profile found:", profileData);
        setUserProfile(profileData);
        setFormData({
          full_name: profileData.full_name || '',
          username: profileData.username || '',
          phone_number: profileData.phone_number || '',
          country_of_residence: profileData.country_of_residence || '',
          instagram_url: profileData.instagram_url || '',
          tiktok_url: profileData.tiktok_url || '',
          facebook_url: profileData.facebook_url || '',
          bio: profileData.bio || '',
          website: profileData.website || '',
          email_notifications: profileData.email_notifications ?? true,
          marketing_emails: profileData.marketing_emails ?? true,
          dark_mode: false,
          two_factor_enabled: profileData.two_factor_enabled ?? false
        });
        setShowProfileCompletion(!profileData.phone_number?.trim() || !profileData.country_of_residence?.trim());
      } else {
        console.log("No profile found, creating one with default settings");
        // Create profile with proper defaults
        const newProfileData = {
          id: session.user.id,
          user_id: session.user.id,
          username: session.user.email || '',
          full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || '',
          email_notifications: true,
          marketing_emails: true,
          phone_number: session.user.user_metadata?.phone_number || '',
          country_of_residence: session.user.user_metadata?.country_of_residence || '',
          instagram_url: session.user.user_metadata?.instagram_url || '',
          tiktok_url: session.user.user_metadata?.tiktok_url || '',
          facebook_url: session.user.user_metadata?.facebook_url || '',
          bio: '',
          website: '',
          avatar_url: null
        };

        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .upsert([newProfileData], { 
            onConflict: 'id',
            ignoreDuplicates: false 
          })
          .select()
          .single();

        if (createError) {
          console.error("Error creating profile:", createError);
          // Set default form data anyway
          setFormData({
            full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || '',
            username: session.user.email || '',
            phone_number: session.user.user_metadata?.phone_number || '',
            country_of_residence: session.user.user_metadata?.country_of_residence || '',
            bio: '',
            website: '',
            email_notifications: true,
            marketing_emails: true,
            dark_mode: false,
            two_factor_enabled: false
          });
        } else {
          console.log("Profile created successfully:", newProfile);
          setUserProfile(newProfile);
          setFormData({
            full_name: newProfile.full_name || '',
            username: newProfile.username || '',
            phone_number: newProfile.phone_number || '',
            country_of_residence: newProfile.country_of_residence || '',
            instagram_url: newProfile.instagram_url || '',
            tiktok_url: newProfile.tiktok_url || '',
            facebook_url: newProfile.facebook_url || '',
            bio: newProfile.bio || '',
            website: newProfile.website || '',
            email_notifications: newProfile.email_notifications ?? true,
            marketing_emails: newProfile.marketing_emails ?? true,
            dark_mode: false,
            two_factor_enabled: newProfile.two_factor_enabled ?? false
          });
          setShowProfileCompletion(!newProfile.phone_number?.trim() || !newProfile.country_of_residence?.trim());
        }
      }

      setLoading(false);
    } catch (error) {
      console.error("Error loading user profile:", error);
      toast({
        title: "Failed to load profile",
        description: "There was an error loading your profile data. Using default values.",
        variant: "destructive"
      });
      
      setLoading(false);
      if (currentUser) {
        setFormData({
          full_name: currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || '',
          username: currentUser.email || '',
          bio: '',
          website: '',
          email_notifications: true,
          marketing_emails: true,
          dark_mode: false,
          two_factor_enabled: false
        });
      }
    }
  };

  const fetchSubscriptionData = async () => {
    try {
      setLoadingSubscription(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        console.log("No user logged in for subscription check");
        setLoadingSubscription(false);
        return;
      }

      // First try to get from local database
      const { data: localSub } = await supabase
        .from('subscribers')
        .select('*')
        .eq('user_id', session.user.id)
        .maybeSingle();

      if (localSub) {
        setSubscriptionData({
          subscribed: localSub.subscribed,
          subscription_tier: localSub.subscription_tier,
          subscription_end: localSub.subscription_end
        });
      } else {
        // No local data, set default
        setSubscriptionData({
          subscribed: false,
          subscription_tier: null,
          subscription_end: null
        });
      }

      setLoadingSubscription(false);
    } catch (error) {
      console.error("Error fetching subscription data:", error);
      setLoadingSubscription(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    if (!currentUser) {
      toast({
        title: "Authentication Error",
        description: "Please log in to save your profile.",
        variant: "destructive"
      });
      return;
    }

    if (!formData.phone_number.trim() || !formData.country_of_residence) {
      toast({ title: 'Required account information', description: 'Please add your phone number and country of residence.', variant: 'destructive' });
      setShowProfileCompletion(true);
      return;
    }

    try {
      setSaving(true);
      console.log("Saving profile data:", formData);

      const profileData = {
        full_name: formData.full_name.trim() || currentUser.email?.split('@')[0] || '',
        username: formData.username.trim() || currentUser.email || '',
        bio: formData.bio.trim(),
        website: formData.website.trim(),
        phone_number: formData.phone_number.trim(),
        country_of_residence: formData.country_of_residence,
        instagram_url: formData.instagram_url.trim(),
        tiktok_url: formData.tiktok_url.trim(),
        facebook_url: formData.facebook_url.trim(),
        email_notifications: formData.email_notifications,
        marketing_emails: formData.marketing_emails
      };

      const { data: updatedProfile, error } = await supabase
        .from('profiles')
        .update(profileData)
        .eq('user_id', currentUser.id)
        .select()
        .single();

      if (error) {
        console.error("Error saving profile:", error);
        throw error;
      }

      console.log("Profile saved successfully:", updatedProfile);
      setUserProfile(updatedProfile);
      setShowProfileCompletion(false);
      await supabase.from('artists').update({ phone: formData.phone_number.trim() }).eq('id', currentUser.id);

      // Show specific message for marketing email changes
      if (formData.marketing_emails !== userProfile?.marketing_emails) {
        toast({
          title: formData.marketing_emails ? "Marketing emails enabled" : "Marketing emails disabled",
          description: formData.marketing_emails 
            ? "You'll now receive marketing updates and exclusive opportunities." 
            : "You won't receive marketing emails, but will still get important notifications.",
        });
      } else {
        toast({
          title: "Profile updated",
          description: "Your profile and preferences have been updated successfully."
        });
      }

    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Update failed",
        description: "Could not update your profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentUser?.email) {
      toast({
        title: "Error",
        description: "No email address found for your account.",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error } = await supabase.functions.invoke('request-password-reset', {
        body: { email: currentUser.email },
      });

      if (error) throw error;

      toast({
        title: "Password Reset Email Sent",
        description: "Check your email for instructions to reset your password.",
      });
    } catch (error) {
      console.error('Error sending password reset email:', error);
      toast({
        title: "Error",
        description: "Failed to send password reset email. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleEnable2FA = () => {
    setShow2FASetup(true);
  };

  const handle2FAStatusChange = async (enabled: boolean) => {
    // Update local state immediately for UI
    setFormData(prev => ({ ...prev, two_factor_enabled: enabled }));
    if (userProfile) {
      setUserProfile({ ...userProfile, two_factor_enabled: enabled });
    }
    
    // Refetch from database to ensure consistency
    await fetchUserProfile();
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading settings...</p>
      </div>
    );
  }

  return (
    <div>
      <section className="container mx-auto px-4 py-8">
          <h1 className="text-3xl md:text-4xl font-display font-semibold text-slate-900 dark:text-white mb-2">Settings</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-3">Manage your account preferences and settings.</p>
          <div className="mb-8 flex items-center gap-2"><Badge variant={accountType === 'label' ? 'default' : 'secondary'}>{accountType === 'label' ? 'Label Account' : 'Artist Account'}</Badge><span className="text-xs text-muted-foreground">Account type</span></div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Settings */}
            <AnimatedCard className="lg:col-span-2">
              <div className="glass-panel p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Profile Information</h2>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="full_name" className="text-slate-700 dark:text-slate-300">Full Name</Label>
                      <Input
                        id="full_name"
                        value={formData.full_name}
                        onChange={(e) => handleInputChange('full_name', e.target.value)}
                        placeholder="Enter your full name"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="username" className="text-slate-700 dark:text-slate-300">Username</Label>
                      <Input
                        id="username"
                        value={formData.username}
                        onChange={(e) => handleInputChange('username', e.target.value)}
                        placeholder="Enter your username"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <AccountNameField userId={currentUser?.id} />

                  <div>
                    <Label htmlFor="bio" className="text-slate-700 dark:text-slate-300">Bio</Label>
                    <Input
                      id="bio"
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      placeholder="Tell us about yourself"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone_number" className="text-slate-700 dark:text-slate-300">Phone Number *</Label>
                    <Input id="phone_number" type="tel" autoComplete="tel" value={formData.phone_number} onChange={(e) => handleInputChange('phone_number', e.target.value)} placeholder="+234 800 000 0000" className="mt-1" />
                  </div>

                  <div>
                    <Label htmlFor="country_of_residence" className="text-slate-700 dark:text-slate-300">Country/Region of Residence *</Label>
                    <select id="country_of_residence" value={formData.country_of_residence} onChange={(e) => handleInputChange('country_of_residence', e.target.value)} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="">Select your country or region</option>
                      {COUNTRIES.map((country) => <option key={country.code} value={country.name}>{country.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="instagram_url" className="text-slate-700 dark:text-slate-300">Instagram URL (optional)</Label>
                    <Input id="instagram_url" type="url" value={formData.instagram_url} onChange={(e) => handleInputChange('instagram_url', e.target.value)} placeholder="https://instagram.com/yourhandle" className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="tiktok_url" className="text-slate-700 dark:text-slate-300">TikTok URL (optional)</Label>
                    <Input id="tiktok_url" type="url" value={formData.tiktok_url} onChange={(e) => handleInputChange('tiktok_url', e.target.value)} placeholder="https://tiktok.com/@yourhandle" className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="facebook_url" className="text-slate-700 dark:text-slate-300">Facebook URL (optional)</Label>
                    <Input id="facebook_url" type="url" value={formData.facebook_url} onChange={(e) => handleInputChange('facebook_url', e.target.value)} placeholder="https://facebook.com/yourprofile" className="mt-1" />
                  </div>

                  <div>
                    <Label htmlFor="website" className="text-slate-700 dark:text-slate-300">Website</Label>
                    <Input
                      id="website"
                      value={formData.website}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      placeholder="https://yourwebsite.com"
                      className="mt-1"
                    />
                  </div>

                  <Button 
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="w-full md:w-auto"
                  >
                    {saving ? 'Saving...' : 'Save Profile'}
                  </Button>
                </div>
              </div>
            </AnimatedCard>

            {/* Subscription Status */}
            <AnimatedCard>
              <div className="glass-panel p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Subscription</h2>
                </div>

                {loadingSubscription ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-purple-500 mx-auto mb-2"></div>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">Loading subscription...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      {subscriptionData?.subscribed ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {subscriptionData?.subscribed ? 'Active' : 'Inactive'}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Subscription Status
                        </p>
                      </div>
                    </div>

                    {subscriptionData?.subscription_tier && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-700 dark:text-slate-300">Plan:</span>
                        <Badge variant="secondary">
                          {subscriptionData.subscription_tier}
                        </Badge>
                      </div>
                    )}

                    {subscriptionData?.subscription_end && (
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 text-slate-500" />
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            Next Billing
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {new Date(subscriptionData.subscription_end).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Subscription details are managed by administrators. 
                        Contact support if you have questions about your subscription.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </AnimatedCard>

            {/* Communication Preferences */}
            <AnimatedCard>
              <div className="glass-panel p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <Bell className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Email Preferences</h2>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">Email Notifications</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Receive updates about your releases</p>
                    </div>
                    <Switch
                      checked={formData.email_notifications}
                      onCheckedChange={(checked) => handleInputChange('email_notifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">Marketing Emails</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Receive promotional content and updates</p>
                    </div>
                    <Switch
                      checked={formData.marketing_emails}
                      onCheckedChange={(checked) => handleInputChange('marketing_emails', checked)}
                    />
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      <strong>Secure Email Delivery:</strong> All emails are delivered using SSL encryption and proper authentication to ensure they reach your inbox, not spam folder.
                    </p>
                  </div>

                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                    <p className="text-xs text-green-700 dark:text-green-300">
                      Marketing Status: <strong>{formData.marketing_emails ? 'Opted In ✓' : 'Opted Out'}</strong>
                    </p>
                  </div>
                </div>
              </div>
            </AnimatedCard>

            {/* Team Invitations */}
            {currentUser && (
              <AnimatedCard className="lg:col-span-3">
                <InviteNotifications 
                  userEmail={currentUser.email}
                  onInvitationUpdate={fetchUserProfile}
                />
              </AnimatedCard>
            )}

            {/* Security Settings */}
            <AnimatedCard className="lg:col-span-3">
              <div className="glass-panel p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-red-600 dark:text-red-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Security</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-medium mb-2 text-slate-900 dark:text-white">Change Password</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Update your account password</p>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={handleChangePassword}
                    >
                      <Key className="w-4 h-4 mr-2" />
                      Change Password
                    </Button>
                  </div>

                  <div>
                    <h3 className="font-medium mb-2 text-slate-900 dark:text-white">Email Two-Factor Authentication</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                      {formData.two_factor_enabled
                        ? 'Enabled: a four-digit, one-time code will be sent to your registered email every time you sign in.'
                        : 'Protect your account. After your password, you will enter a four-digit code sent to your registered email.'}
                    </p>
                    <div className="mb-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <Mail className="h-3.5 w-3.5" />
                      <span className="break-all">{currentUser?.email || 'Your account email'}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant={formData.two_factor_enabled ? "default" : "secondary"}>
                        {formData.two_factor_enabled ? 'Enabled' : 'Disabled'}
                      </Badge>
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={handleEnable2FA}
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      {formData.two_factor_enabled ? 'Manage Email 2FA' : 'Enable Email 2FA'}
                    </Button>
                  </div>
                </div>
              </div>
            </AnimatedCard>
          </div>
        </section>

        {/* Artist Accounts Section */}
        <section className="container mx-auto px-4 py-8">
          <ArtistAccountsManager />
        </section>

        {/* Admin 2FA Reset Section */}
        {isAdmin && (
          <section className="container mx-auto px-4 py-8">
            <AdminTwoFactorReset />
          </section>
        )}
      
      
      {showProfileCompletion && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="profile-completion-title">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"><User className="h-6 w-6" /></div>
            <h2 id="profile-completion-title" className="text-xl font-semibold text-slate-900 dark:text-white">Complete your account information</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">To continue using MALPINOHDISTRO, all artist and label accounts must add a phone number and country/region of residence. Social media links are optional. Please update the required details below.</p>
            <div className="mt-5 space-y-4">
              <div><Label htmlFor="required-phone">Phone number *</Label><Input id="required-phone" type="tel" autoComplete="tel" value={formData.phone_number} onChange={(e) => handleInputChange('phone_number', e.target.value)} placeholder="+234 800 000 0000" /></div>
              <div><Label htmlFor="required-country">Country/Region of residence *</Label><select id="required-country" value={formData.country_of_residence} onChange={(e) => handleInputChange('country_of_residence', e.target.value)} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"><option value="">Select your country or region</option>{COUNTRIES.map((country) => <option key={country.code} value={country.name}>{country.name}</option>)}</select></div>
              <p className="text-xs text-slate-500">Instagram, TikTok and Facebook links can be added later under Profile Information.</p>
            </div>
            <Button className="mt-6 w-full" onClick={handleSaveProfile} disabled={saving || !formData.phone_number.trim() || !formData.country_of_residence}>{saving ? 'Saving account details…' : 'Save and continue'}</Button>
          </div>
        </div>
      )}

      <TwoFactorSetup
        isOpen={show2FASetup}
        onClose={() => setShow2FASetup(false)}
        currentlyEnabled={formData.two_factor_enabled}
        onStatusChange={handle2FAStatusChange}
      />
      
    </div>
  );
};

export default Settings;
