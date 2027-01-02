import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Edit, AlertCircle, ImagePlus, Loader2 } from 'lucide-react';
import { convertImageToWebp } from '@/lib/convertImageToWebp';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface ReleaseEditRequestProps {
  release: any;
  onRequestSubmitted?: () => void;
}

export function ReleaseEditRequest({ release, onRequestSubmitted }: ReleaseEditRequestProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [coverArtFile, setCoverArtFile] = useState<File | null>(null);
  const [coverArtPreview, setCoverArtPreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: release?.title || '',
    genre: release?.genre || '',
    description: release?.description || '',
    release_date: release?.release_date || '',
    explicit_content: release?.explicit_content || false,
    primary_language: release?.primary_language || 'English',
    artwork_credits: release?.artwork_credits || '',
    producer_credits: release?.producer_credits || '',
    songwriter_credits: release?.songwriter_credits || '',
    copyright_info: release?.copyright_info || '',
    reason: ''
  });

  const normalizedStatus = String(release?.status || '').toLowerCase();
  const isApproved = normalizedStatus === 'approved' || normalizedStatus === 'processing';
  const canEdit = normalizedStatus === 'pending' || normalizedStatus === 'changesrequested';
  const isCorrectionRequested = normalizedStatus === 'changesrequested';

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isCorrectionRequested && !formData.reason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for the edit request",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      if (isCorrectionRequested) {
        // Upload replacement artwork first, if the admin requested an artwork correction.
        if (coverArtFile) {
          const { data: { user }, error: userError } = await supabase.auth.getUser();
          if (userError || !user) throw new Error('Your session has expired. Please sign in again.');
          const webpFile = await convertImageToWebp(coverArtFile);
          const objectPath = `${user.id}/${release.id}/${Date.now()}-${crypto.randomUUID()}.webp`;
          const { error: uploadError } = await supabase.storage
            .from('release_artwork')
            .upload(objectPath, webpFile, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
          if (uploadError) throw uploadError;
          const { data: publicData } = supabase.storage.from('release_artwork').getPublicUrl(objectPath);
          const { error: artworkError } = await (supabase as any).rpc('update_release_cover_art', {
            p_release_id: release.id,
            p_new_cover_art_url: publicData.publicUrl,
          });
          if (artworkError) {
            await supabase.storage.from('release_artwork').remove([objectPath]);
            throw artworkError;
          }
        }

        const updateData = { ...formData };
        delete (updateData as any).reason;
        const { error } = await (supabase as any).rpc('submit_release_correction', {
          p_release_id: release.id,
          p_metadata: updateData,
          p_artist_response: formData.reason || null
        });
        if (error) throw error;
        toast({ title: 'Corrections submitted', description: 'Your release is back in Pending Review.' });
      } else if (canEdit) {
        const updateData = { ...formData };
        delete (updateData as any).reason;
        const { error } = await supabase.from('releases').update(updateData).eq('id', release.id);
        if (error) throw error;

        toast({
          title: "Success",
          description: "Release updated successfully"
        });
      } else {
        // Create edit request for approved releases
        const requestedChanges = { ...formData };
        delete requestedChanges.reason;

        const { error } = await supabase
          .from('release_edit_requests')
          .insert([{
            release_id: release.id,
            artist_id: release.artist_id,
            requested_changes: requestedChanges,
            reason: formData.reason,
            request_type: 'edit'
          }]);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Edit request submitted successfully. Admin will review your request."
        });
      }

      setIsOpen(false);
      onRequestSubmitted?.();
    } catch (error) {
      console.error('Error submitting edit request:', error);
      toast({
        title: "Error",
        description: "Failed to submit edit request",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit className="h-4 w-4 mr-2" />
          {isCorrectionRequested ? 'Correct Release' : canEdit ? 'Edit Release' : 'Request Edit'}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="h-5 w-5" />
            {isCorrectionRequested ? 'Correct Release' : canEdit ? 'Edit Release' : 'Request Release Edit'}
          </DialogTitle>
          {isCorrectionRequested && (
            <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              <p className="font-semibold">Admin requested corrections</p>
              <p className="mt-1 whitespace-pre-wrap">{release?.admin_notes || 'Please review your release and correct the requested information.'}</p>
              <p className="mt-2 text-xs">Update the requested information and replace the cover artwork below if needed. Resubmitting returns this release to Pending Review.</p>
            </div>
          )}
          {isApproved && (
            <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 p-2 rounded">
              <AlertCircle className="h-4 w-4" />
              This release is approved. Changes require admin approval.
            </div>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isCorrectionRequested && (
            <div className="space-y-3 rounded-lg border p-3">
              <div className="flex items-center gap-2">
                <ImagePlus className="h-4 w-4" />
                <Label htmlFor="correction-cover-art">Replace cover artwork (optional)</Label>
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={coverArtPreview || release?.cover_art_url || release?.coverArt || ''}
                  alt="Current or selected release cover artwork"
                  className="h-20 w-20 rounded-md border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Input
                    id="correction-cover-art"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={loading}
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0] || null;
                      event.currentTarget.value = '';
                      if (!file) return;
                      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                        toast({ title: 'Unsupported image format', description: 'Choose a JPG, PNG, or WEBP image.', variant: 'destructive' });
                        return;
                      }
                      if (file.size > 10 * 1024 * 1024) {
                        toast({ title: 'Image is too large', description: 'Cover art must be 10 MB or smaller.', variant: 'destructive' });
                        return;
                      }
                      setCoverArtFile(file);
                      setCoverArtPreview(URL.createObjectURL(file));
                    }}
                  />
                  <p className="mt-1 text-xs text-muted-foreground">JPG, PNG or WEBP · maximum 10 MB. Leave unchanged if the artwork is already correct.</p>
                  {coverArtFile && (
                    <Button type="button" variant="ghost" size="sm" className="mt-1 h-7 px-2" onClick={() => { setCoverArtFile(null); setCoverArtPreview(null); }}>
                      Remove selected image
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="genre">Genre</Label>
              <Input
                id="genre"
                value={formData.genre}
                onChange={(e) => handleInputChange('genre', e.target.value)}
                placeholder="e.g., Pop, Hip-Hop, Rock"
              />
            </div>

            <div>
              <Label htmlFor="release_date">Release Date</Label>
              <Input
                id="release_date"
                type="date"
                value={formData.release_date}
                onChange={(e) => handleInputChange('release_date', e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="primary_language">Primary Language</Label>
              <Select value={formData.primary_language} onValueChange={(value) => handleInputChange('primary_language', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Spanish">Spanish</SelectItem>
                  <SelectItem value="French">French</SelectItem>
                  <SelectItem value="German">German</SelectItem>
                  <SelectItem value="Italian">Italian</SelectItem>
                  <SelectItem value="Portuguese">Portuguese</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Brief description of your release"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="artwork_credits">Artwork Credits</Label>
              <Input
                id="artwork_credits"
                value={formData.artwork_credits}
                onChange={(e) => handleInputChange('artwork_credits', e.target.value)}
                placeholder="Artist/photographer who created the artwork"
              />
            </div>

            <div>
              <Label htmlFor="producer_credits">Producer Credits</Label>
              <Input
                id="producer_credits"
                value={formData.producer_credits}
                onChange={(e) => handleInputChange('producer_credits', e.target.value)}
                placeholder="Producer(s) of this release"
              />
            </div>

            <div>
              <Label htmlFor="songwriter_credits">Songwriter Credits</Label>
              <Input
                id="songwriter_credits"
                value={formData.songwriter_credits}
                onChange={(e) => handleInputChange('songwriter_credits', e.target.value)}
                placeholder="Songwriter(s) and composers"
              />
            </div>

            <div>
              <Label htmlFor="copyright_info">Copyright Information</Label>
              <Input
                id="copyright_info"
                value={formData.copyright_info}
                onChange={(e) => handleInputChange('copyright_info', e.target.value)}
                placeholder="e.g., ℗ 2024 Your Name"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="explicit_content"
              checked={formData.explicit_content}
              onCheckedChange={(checked) => handleInputChange('explicit_content', checked)}
            />
            <Label htmlFor="explicit_content">Explicit Content</Label>
          </div>

          <div>
            <Label htmlFor="reason">{isCorrectionRequested ? 'Optional note to the reviewer' : `Reason for ${canEdit ? 'Edit' : 'Edit Request'} *`}</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => handleInputChange('reason', e.target.value)}
              placeholder={canEdit ? "Describe what you're changing and why" : "Explain why you need to edit this approved release"}
              rows={3}
              required={!isCorrectionRequested}
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (coverArtFile ? 'Uploading artwork…' : 'Submitting...') : isCorrectionRequested ? 'Resubmit for Review' : canEdit ? 'Update Release' : 'Submit Request'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}