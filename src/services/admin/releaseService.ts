import { supabase } from "../../integrations/supabase/client";
import { 
  sendReleaseApproved, 
  sendReleaseRejected,
  sendTemplateEmail,
  TEMPLATE_RELEASE_SUBMITTED
} from "../../utils/email";

export interface Release {
  id: string;
  title: string;
  cover_art_url: string;
  audio_file_url?: string;
  status: string;
  release_date: string;
  upc?: string;
  isrc?: string;
  artist_name?: string;
  artist_id?: string;
  release_type?: string;
  genre?: string;
  description?: string;
  producer_credits?: string;
  songwriter_credits?: string;
  artwork_credits?: string;
  copyright_info?: string;
  primary_language?: string;
  total_tracks?: number;
  explicit_content?: boolean;
  submission_notes?: string;
  admin_notes?: string;
  platforms?: string[];
  artists?: {
    id: string;
    name: string;
    email: string;
  }[];
  release_tracks?: {
    id: string;
    track_number: number;
    title: string;
    duration?: number | null;
    isrc?: string | null;
    explicit_content?: boolean;
    featured_artists?: string[];
    performers?: string[];
  }[];
}

export interface Artist {
  id: string;
  name: string;
  email: string;
  status?: string;
}

// Fetch all releases for admin dashboard
export async function fetchAdminReleases() {
  try {
    const { data: releasesData, error: releasesError } = await supabase
      .from('releases')
      .select(`
        id,
        title,
        cover_art_url,
        audio_file_url,
        status,
        release_date,
        upc,
        isrc,
        artist_id,
        artist_name,
        release_type,
        genre,
        description,
        producer_credits,
        songwriter_credits,
        artwork_credits,
        copyright_info,
        primary_language,
        total_tracks,
        explicit_content,
        submission_notes,
        admin_notes,
        platforms,
        artists(id, name, email),
        release_tracks(id, track_number, title, duration, isrc, explicit_content, featured_artists, performers)
      `)
      .order('release_date', { ascending: false });
      
    if (releasesError) throw releasesError;
    return releasesData || [];
  } catch (error) {
    console.error('Error fetching admin releases:', error);
    return [];
  }
}

// Update release artist name (admin only)
export async function updateReleaseArtistName(releaseId: string, artistName: string) {
  console.log(`Updating artist name for release ${releaseId}: ${artistName}`);
  
  try {
    const { error: updateError } = await supabase
      .from('releases')
      .update({ 
        artist_name: artistName,
        updated_at: new Date().toISOString()
      })
      .eq('id', releaseId);
      
    if (updateError) {
      console.error('Error updating release artist name:', updateError);
      return { success: false, error: updateError };
    }

    // Fetch the updated release
    const { data: updatedRelease, error: fetchError } = await supabase
      .from('releases')
      .select(`
        id,
        title,
        cover_art_url,
        audio_file_url,
        status,
        release_date,
        upc,
        isrc,
        artist_id,
        artist_name,
        artists(id, name, email)
      `)
      .eq('id', releaseId)
      .single();
      
    if (fetchError) {
      console.error('Error fetching updated release:', fetchError);
      return { success: false, error: fetchError };
    }
    
    console.log('Release artist name updated successfully:', updatedRelease);
    return { success: true, data: updatedRelease };
  } catch (error) {
    console.error('Error in updateReleaseArtistName:', error);
    return { success: false, error };
  }
}

// Fetch all artists for admin to select when creating releases
export async function fetchAllArtists(): Promise<Artist[]> {
  try {
    const { data, error } = await supabase
      .from('artists')
      .select('id, name, email, status')
      .order('name', { ascending: true });
      
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching artists:', error);
    return [];
  }
}

// Admin creates release on behalf of an artist
export async function adminCreateRelease(
  artistId: string,
  releaseData: {
    title: string;
    release_date: string;
    release_type?: string;
    genre?: string;
    description?: string;
    platforms?: string[];
    explicit_content?: boolean;
    primary_language?: string;
    producer_credits?: string;
    songwriter_credits?: string;
    artwork_credits?: string;
    copyright_info?: string;
  },
  coverArtUrl?: string | null,
  audioFileUrl?: string | null
) {
  console.log('Admin creating release for artist:', artistId);
  
  try {
    // Get artist info for email notification
    const { data: artistData, error: artistError } = await supabase
      .from('artists')
      .select('id, name, email')
      .eq('id', artistId)
      .single();
      
    if (artistError) {
      console.error('Error fetching artist:', artistError);
      return { success: false, error: { message: 'Artist not found' } };
    }
    
    // Create the release
    const { data: insertedRelease, error: releaseError } = await supabase
      .from('releases')
      .insert({
        title: releaseData.title,
        artist_id: artistId,
        release_date: releaseData.release_date,
        release_type: releaseData.release_type || 'single',
        genre: releaseData.genre || null,
        description: releaseData.description || null,
        primary_language: releaseData.primary_language || 'English',
        explicit_content: releaseData.explicit_content || false,
        producer_credits: releaseData.producer_credits || null,
        songwriter_credits: releaseData.songwriter_credits || null,
        artwork_credits: releaseData.artwork_credits || null,
        copyright_info: releaseData.copyright_info || null,
        total_tracks: 1,
        status: 'Pending',
        cover_art_url: coverArtUrl || null,
        platforms: releaseData.platforms || [],
        audio_file_url: audioFileUrl || null,
      })
      .select(`
        id,
        title,
        cover_art_url,
        status,
        release_date,
        upc,
        isrc,
        artist_id,
        artists(id, name, email)
      `)
      .single();
      
    if (releaseError) {
      console.error('Error creating release:', releaseError);
      return { success: false, error: releaseError };
    }
    
    console.log('Release created successfully:', insertedRelease.id);
    
    // Send notification email to the artist/account owner
    if (artistData.email) {
      try {
        console.log('Sending notification to artist:', artistData.email);
        await sendTemplateEmail(artistData.email, TEMPLATE_RELEASE_SUBMITTED, {
          title: releaseData.title,
          artist: artistData.name,
          message: 'An admin has uploaded a new release on your behalf. It is now pending review.',
        });
        console.log('Notification email sent successfully');
      } catch (emailError) {
        console.error('Error sending notification email:', emailError);
        // Don't fail the release creation if email fails
      }
    }
    
    return { success: true, data: insertedRelease };
  } catch (error) {
    console.error('Error in adminCreateRelease:', error);
    return { success: false, error };
  }
}

// Delete one or many releases with all dependent records (admin / distribution manager)
export async function deleteReleases(releaseIds: string[]): Promise<{ success: boolean; count?: number; error?: any }> {
  if (releaseIds.length === 0) return { success: true, count: 0 };
  const { data, error } = await (supabase as any).rpc('admin_delete_releases', { p_release_ids: releaseIds });
  if (error) return { success: false, error };
  return { success: true, count: Number(data) || 0 };
}

// Delete selected royalty tracks through the admin/distribution-role checked RPC.
export async function deleteTracks(trackIds: string[]): Promise<{ success: boolean; count?: number; error?: any }> {
  if (trackIds.length === 0) return { success: true, count: 0 };
  const { data, error } = await (supabase as any).rpc('admin_delete_tracks', { p_track_ids: trackIds });
  if (error) return { success: false, error };
  return { success: true, count: Number(data) || 0 };
}

export async function deleteRelease(releaseId: string) {
  const res = await deleteReleases([releaseId]);
  return res.success ? { success: true } : res;
}

// Legacy client-side deletion (unused)
async function legacyDeleteRelease(releaseId: string) {
  console.log('Deleting release:', releaseId);
  
  try {
    // First get release info for logging
    const { data: releaseData, error: fetchError } = await supabase
      .from('releases')
      .select('id, title, artist_id')
      .eq('id', releaseId)
      .maybeSingle();
      
    if (fetchError) {
      console.error('Error fetching release:', fetchError);
      return { success: false, error: fetchError };
    }
    
    if (!releaseData) {
      return { success: false, error: { message: 'Release not found' } };
    }
    
    // Delete related records first (tracks, streaming links, etc.)
    const { error: tracksError } = await supabase
      .from('release_tracks')
      .delete()
      .eq('release_id', releaseId);
      
    if (tracksError) {
      console.error('Error deleting release tracks:', tracksError);
      // Continue anyway
    }
    
    const { error: linksError } = await supabase
      .from('streaming_links')
      .delete()
      .eq('release_id', releaseId);
      
    if (linksError) {
      console.error('Error deleting streaming links:', linksError);
      // Continue anyway
    }
    
    const { error: statsError } = await supabase
      .from('performance_statistics')
      .delete()
      .eq('release_id', releaseId);
      
    if (statsError) {
      console.error('Error deleting performance statistics:', statsError);
      // Continue anyway
    }
    
    // Delete the release
    const { error: deleteError } = await supabase
      .from('releases')
      .delete()
      .eq('id', releaseId);
      
    if (deleteError) {
      console.error('Error deleting release:', deleteError);
      return { success: false, error: deleteError };
    }
    
    console.log('Release deleted successfully:', releaseId);
    return { success: true };
  } catch (error) {
    console.error('Error in deleteRelease:', error);
    return { success: false, error };
  }
}

// Update release status with proper error handling
/** Resend the existing correction notice without changing release status. */
export async function resendReleaseCorrectionEmail(releaseId: string) {
  try {
    const { data: release, error } = await supabase
      .from('releases')
      .select('id,title,status,admin_notes,artist_id,artists(id,name,email)')
      .eq('id', releaseId)
      .single();

    if (error) return { success: false, error };
    if (!release) return { success: false, error: { message: 'Release not found.' } };
    if (release.status !== 'ChangesRequested') {
      return { success: false, error: { message: 'Correction emails can only be resent for releases in ChangesRequested status.' } };
    }

    const artist = Array.isArray(release.artists) ? release.artists[0] : release.artists;
    if (!artist?.email) {
      return { success: false, error: { message: 'The artist account does not have a registered email address.' } };
    }

    const reason = release.admin_notes?.trim();
    if (!reason) {
      return { success: false, error: { message: 'No correction notes are saved for this release. Add correction notes before resending.' } };
    }

    const { sendReleaseChangesRequested } = await import('../../utils/email');
    const result = await sendReleaseChangesRequested(
      { title: release.title, artist: artist.name || 'Artist' },
      { email: artist.email, name: artist.name || 'Artist' },
      reason
    );

    if (!result.success) return { success: false, error: { message: result.error || 'Email service rejected the correction email.' } };
    return { success: true, messageId: result.messageId, recipient: artist.email };
  } catch (error: any) {
    console.error('Error resending release correction email:', error);
    return { success: false, error: { message: error?.message || 'Unable to resend correction email.' } };
  }
}

export async function updateReleaseStatus(
  releaseId: string,
  newStatus: "Pending" | "Approved" | "Rejected" | "ChangesRequested" | "TakeDown" | "TakeDownRequested",
  rejectionReason?: string
) {
  try {
    if (newStatus === 'ChangesRequested') {
      const { error } = await (supabase as any).rpc('admin_request_release_corrections', { p_release_id: releaseId, p_reason: rejectionReason || '' });
      if (error) return { success: false, error };
    } else {
      const updateData: Record<string, any> = { status: newStatus, updated_at: new Date().toISOString() };
      if (newStatus === 'Rejected' && rejectionReason) updateData.admin_notes = rejectionReason;
      const { error } = await supabase.from('releases').update(updateData).eq('id', releaseId);
      if (error) return { success: false, error };
    }
    const { data: updatedRelease, error: fetchError } = await supabase.from('releases').select('id,title,cover_art_url,status,release_date,upc,isrc,artist_id,admin_notes,artists(id,name,email)').eq('id', releaseId).single();
    if (fetchError) return { success: false, error: fetchError };
    const artist = Array.isArray(updatedRelease.artists) ? updatedRelease.artists[0] : updatedRelease.artists;
    let correctionEmailSent = false;
    if (artist?.email && artist?.name) {
      try {
        if (newStatus === 'Approved') await sendReleaseApproved({ title: updatedRelease.title, artist: artist.name }, { email: artist.email, name: artist.name });
        else if (newStatus === 'Rejected') await sendReleaseRejected({ title: updatedRelease.title, artist: artist.name }, { email: artist.email, name: artist.name }, rejectionReason || updatedRelease.admin_notes || 'Your release did not meet our quality guidelines.');
        else if (newStatus === 'ChangesRequested') {
          const { sendReleaseChangesRequested } = await import('../../utils/email');
          const result = await sendReleaseChangesRequested({ title: updatedRelease.title, artist: artist.name }, { email: artist.email, name: artist.name }, rejectionReason || updatedRelease.admin_notes || 'Please review and correct your release.');
          correctionEmailSent = result.success;
          if (!result.success) console.error('Correction email could not be sent:', result.error);
        }
      } catch (emailError) { console.error('Error sending release status notification:', emailError); }
    }
    return { success: true, data: updatedRelease, correctionEmailSent };
  } catch (error) { console.error('Error in updateReleaseStatus:', error); return { success: false, error }; }
}

// A release has one UPC; each row in release_tracks owns its own ISRC.
export interface TrackIdentifierInput {
  id: string;
  isrc: string;
}

export async function updateReleaseIdentifiers(
  releaseId: string,
  upc: string,
  trackIdentifiers: TrackIdentifierInput[]
) {
  try {
    const { data: existingRelease, error: checkError } = await supabase
      .from('releases')
      .select('id')
      .eq('id', releaseId)
      .maybeSingle();

    if (checkError) return { success: false, error: checkError };
    if (!existingRelease) {
      return { success: false, error: { message: 'Release not found' } };
    }

    const { data: existingTracks, error: tracksError } = await supabase
      .from('release_tracks')
      .select('id')
      .eq('release_id', releaseId);

    if (tracksError) return { success: false, error: tracksError };

    const validTrackIds = new Set((existingTracks || []).map(track => track.id));
    const submittedTrackIds = trackIdentifiers.map(track => track.id);
    if (new Set(submittedTrackIds).size !== submittedTrackIds.length || submittedTrackIds.some(id => !validTrackIds.has(id))) {
      return { success: false, error: { message: 'One or more tracks do not belong to this release. Refresh and try again.' } };
    }

    const updates = await Promise.all([
      supabase.from('releases')
        .update({ upc: upc.trim() || null, updated_at: new Date().toISOString() })
        .eq('id', releaseId),
      ...trackIdentifiers.map(track => supabase.from('release_tracks')
        .update({ isrc: track.isrc.trim() || null })
        .eq('id', track.id)
        .eq('release_id', releaseId)),
    ]);

    const failedUpdate = updates.find(result => result.error);
    if (failedUpdate?.error) {
      console.error('Error updating release/track identifiers:', failedUpdate.error);
      return { success: false, error: failedUpdate.error };
    }

    const { data: updatedRelease, error: fetchError } = await supabase
      .from('releases')
      .select(`
        id, title, cover_art_url, audio_file_url, status, release_date, upc, isrc,
        artist_id, artist_name, release_type, genre, description, producer_credits,
        songwriter_credits, artwork_credits, copyright_info, primary_language,
        total_tracks, explicit_content, submission_notes, admin_notes, platforms,
        artists(id, name, email),
        release_tracks(id, track_number, title, duration, isrc, explicit_content, featured_artists, performers)
      `)
      .eq('id', releaseId)
      .single();

    if (fetchError) return { success: false, error: fetchError };
    return { success: true, data: updatedRelease };
  } catch (error) {
    console.error('Error in updateReleaseIdentifiers:', error);
    return { success: false, error };
  }
}