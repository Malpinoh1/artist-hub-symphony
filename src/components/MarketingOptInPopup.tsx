
import React, { useState, useEffect } from 'react';
import { X, Mail, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '../integrations/supabase/client';
import { useToast } from '../hooks/use-toast';

interface MarketingOptInPopupProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
}

const MarketingOptInPopup: React.FC<MarketingOptInPopupProps> = ({ 
  isOpen, 
  onClose, 
  userEmail 
}) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleOptIn = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        localStorage.setItem('malpinoh_marketing_choice', 'accepted');
        toast({ title: 'Preference saved', description: 'Your choice will be applied when you next sign in.' });
        onClose();
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .update({ marketing_emails: true, email_opt_in: true })
        .eq('user_id', session.user.id);

      if (error) throw error;

      toast({
        title: "Thank you!",
        description: "You're now subscribed to our marketing updates. We'll keep you informed about the latest features and opportunities.",
      });
      
      onClose();
    } catch (error) {
      console.error('Error updating marketing preferences:', error);
      toast({
        title: "Error",
        description: "Failed to update preferences. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOptOut = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        localStorage.setItem('malpinoh_marketing_choice', 'rejected');
        toast({ title: 'Preference saved', description: 'Your choice will be applied when you next sign in.' });
        onClose();
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .update({ marketing_emails: false, email_opt_in: false })
        .eq('user_id', session.user.id);

      if (error) throw error;

      toast({
        title: "Preferences updated",
        description: "You can change this setting anytime in your profile.",
      });
      
      onClose();
    } catch (error) {
      console.error('Error updating marketing preferences:', error);
      toast({
        title: "Error",
        description: "Failed to update preferences. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Stay Connected with MALPINOHDISTRO LTD
          </h2>
          <p className="text-gray-600 text-sm">
            Choose whether to receive optional marketing emails. You can reject them and still receive essential account, security and release notifications.
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-blue-800 text-sm font-medium">
                Secure & Professional Delivery
              </p>
              <p className="text-blue-700 text-xs mt-1">
                Your choice is optional and can be changed later in your account settings. It does not affect essential service emails.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Button 
            onClick={handleOptIn}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {loading ? 'Updating...' : 'Accept marketing emails'}
          </Button>
          
          <Button 
            onClick={handleOptOut}
            disabled={loading}
            variant="outline"
            className="w-full"
          >
            {loading ? 'Updating...' : 'Reject marketing emails'}
          </Button>
        </div>

        <a
          href="https://www.tiktok.com/@malpinoh_"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
        >
          Follow MALPINOHDISTRO LTD on TikTok
        </a>
        <p className="text-xs text-gray-500 text-center mt-3">
          You can change this preference anytime in your account settings.
        </p>
      </div>
    </div>
  );
};

export default MarketingOptInPopup;
