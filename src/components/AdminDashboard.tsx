import { useCallback, useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Download,
  FileText,
  GripVertical,
  Image as ImageIcon,
  Images,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Music,
  RotateCcw,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AuthStatusPayload,
  CampaignSong,
  EnquiryStatus,
  EnquirySubmission,
  GalleryItem,
  MediaSlot,
  MediaSlotId,
  PublicSitePayload,
  SiteContent,
} from '../types';
import {
  changeAdminPassword,
  deleteEnquiry,
  deleteGalleryItem,
  deleteSongAudio,
  fetchAuthStatus,
  fetchEnquiries,
  loginAdmin,
  logoutAdmin,
  reorderGalleryItems,
  replaceGalleryFile,
  resetMediaSlot,
  setupAdminPassword,
  updateCampaignSong,
  updateEnquiry,
  updateGalleryMeta,
  updateMediaSlotMeta,
  updateSiteContent,
  uploadGalleryFiles,
  uploadMediaSlotFile,
  uploadSongAudio,
} from '../utils/api';

type AdminTab = 'media' | 'gallery' | 'song' | 'content' | 'enquiries' | 'security';

interface AdminDashboardProps {
  siteData: PublicSitePayload;
  onSiteDataChange: (next: PublicSitePayload) => void;
  onClose: () => void;
}

const SLOT_ORDER: MediaSlotId[] = [
  'hero_bg',
  'reality_main',
  'about_feature',
  'empowerment_bg',
  'global_bg',
  'campaign_art',
  'final_bg',
  'logo_primary',
  'logo_monochrome',
];

function escapeCsvCell(val: string): string {
  const neutralized = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
  const safe = neutralized.replace(/"/g, '""');
  return `"${safe}"`;
}

export function AdminDashboard({ siteData, onSiteDataChange, onClose }: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatusPayload | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [tab, setTab] = useState<AdminTab>('media');
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Local editable drafts
  const [slotDrafts, setSlotDrafts] = useState<Record<MediaSlotId, MediaSlot>>(siteData.mediaSlots);
  const [galleryDrafts, setGalleryDrafts] = useState<GalleryItem[]>(siteData.gallery);
  const [songDraft, setSongDraft] = useState<CampaignSong>(siteData.song);
  const [contentDraft, setContentDraft] = useState<SiteContent>(siteData.content);
  const [enquiries, setEnquiries] = useState<EnquirySubmission[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');
  const [enquirySearch, setEnquirySearch] = useState('');

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [uploadDropActive, setUploadDropActive] = useState(false);

  // Password change form
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [newPwdConfirm, setNewPwdConfirm] = useState('');

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, kind: 'success' | 'error' = 'success') => {
    setToast({ text, kind });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, [onClose]);

  useEffect(() => {
    setSlotDrafts(siteData.mediaSlots);
  }, [siteData.mediaSlots]);

  useEffect(() => {
    setGalleryDrafts(siteData.gallery);
  }, [siteData.gallery]);

  useEffect(() => {
    setSongDraft(siteData.song);
  }, [siteData.song]);

  useEffect(() => {
    setContentDraft(siteData.content);
  }, [siteData.content]);

  const loadEnquiries = useCallback(async () => {
    setEnquiriesLoading(true);
    try {
      const res = await fetchEnquiries();
      setEnquiries(res.enquiries);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load enquiries.', 'error');
    } finally {
      setEnquiriesLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetchAuthStatus()
      .then((status) => {
        if (!active) return;
        setAuthStatus(status);
        if (status.authenticated) {
          void loadEnquiries();
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({
          authenticated: false,
          needsSetup: false,
          envPasscodeActive: false,
        });
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadEnquiries]);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      await setupAdminPassword(password);
      setAuthStatus({
        authenticated: true,
        needsSetup: false,
        envPasscodeActive: false,
      });
      setPassword('');
      setConfirmPassword('');
      showToast('Administrator password configured and signed in.');
      void loadEnquiries();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!password) {
      setAuthError('Please enter the administrator password.');
      return;
    }
    setAuthSubmitting(true);
    try {
      await loginAdmin(password);
      setAuthStatus((prev) => ({
        authenticated: true,
        needsSetup: false,
        envPasscodeActive: prev?.envPasscodeActive ?? false,
      }));
      setPassword('');
      showToast('Signed in to Administrator Console.');
      void loadEnquiries();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setAuthStatus((prev) => ({
      authenticated: false,
      needsSetup: prev?.needsSetup ?? false,
      envPasscodeActive: prev?.envPasscodeActive ?? false,
    }));
    setEnquiries([]);
    showToast('Signed out securely.');
  };

  // --- Media slot handlers ---
  const handleSlotUpload = async (slotId: MediaSlotId, file: File) => {
    setBusyKey(`slot-upload-${slotId}`);
    try {
      const { slot } = await uploadMediaSlotFile(slotId, file);
      const nextSlots = { ...siteData.mediaSlots, [slotId]: slot };
      setSlotDrafts(nextSlots);
      onSiteDataChange({ ...siteData, mediaSlots: nextSlots });
      showToast(`Updated image for ${slot.label}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  const handleSlotSave = async (slotId: MediaSlotId) => {
    const draft = slotDrafts[slotId];
    setBusyKey(`slot-save-${slotId}`);
    try {
      const { slot } = await updateMediaSlotMeta(slotId, {
        title: draft.title,
        caption: draft.caption,
        alt: draft.alt,
        focalX: draft.focalX,
        focalY: draft.focalY,
        zoom: draft.zoom,
      });
      const nextSlots = { ...siteData.mediaSlots, [slotId]: slot };
      setSlotDrafts(nextSlots);
      onSiteDataChange({ ...siteData, mediaSlots: nextSlots });
      showToast(`Saved & published ${slot.label}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save image settings.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  const handleSlotReset = async (slotId: MediaSlotId) => {
    setBusyKey(`slot-reset-${slotId}`);
    try {
      const { slot } = await resetMediaSlot(slotId);
      const nextSlots = { ...siteData.mediaSlots, [slotId]: slot };
      setSlotDrafts(nextSlots);
      onSiteDataChange({ ...siteData, mediaSlots: nextSlots });
      showToast(`Restored supplied default for ${slot.label}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Reset failed.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  // --- Gallery handlers ---
  const handleGalleryMultiUpload = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast('Please select one or more image files.', 'error');
      return;
    }
    setBusyKey('gallery-upload');
    try {
      const { gallery, added } = await uploadGalleryFiles(files);
      setGalleryDrafts(gallery);
      onSiteDataChange({ ...siteData, gallery });
      showToast(`Published ${added.length} new gallery ${added.length === 1 ? 'photo' : 'photos'}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gallery upload failed.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  const handleGalleryReplace = async (id: string, file: File) => {
    setBusyKey(`gal-replace-${id}`);
    try {
      const { gallery } = await replaceGalleryFile(id, file);
      setGalleryDrafts(gallery);
      onSiteDataChange({ ...siteData, gallery });
      showToast('Gallery photograph replaced.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Replacement failed.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  const handleGallerySave = async (item: GalleryItem) => {
    setBusyKey(`gal-save-${item.id}`);
    try {
      const { gallery } = await updateGalleryMeta(item.id, {
        title: item.title,
        caption: item.caption,
        alt: item.alt,
        focalX: item.focalX,
        focalY: item.focalY,
        zoom: item.zoom ?? 100,
      });
      setGalleryDrafts(gallery);
      onSiteDataChange({ ...siteData, gallery });
      showToast(`Saved "${item.title}".`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update photo.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  const handleGalleryDelete = async (id: string) => {
    setBusyKey(`gal-del-${id}`);
    try {
      const { gallery } = await deleteGalleryItem(id);
      setGalleryDrafts(gallery);
      onSiteDataChange({ ...siteData, gallery });
      showToast('Removed photograph from gallery.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  const commitGalleryOrder = async (nextOrder: GalleryItem[]) => {
    setGalleryDrafts(nextOrder);
    setBusyKey('gallery-reorder');
    try {
      const { gallery } = await reorderGalleryItems(nextOrder.map((g) => g.id));
      setGalleryDrafts(gallery);
      onSiteDataChange({ ...siteData, gallery });
      showToast('Gallery order published.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not reorder gallery.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  const moveGalleryItem = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= galleryDrafts.length || fromIndex === toIndex) return;
    const next = [...galleryDrafts];
    const [moved] = next.splice(fromIndex, 1);
    if (!moved) return;
    next.splice(toIndex, 0, moved);
    void commitGalleryOrder(next);
  };

  const handleDropOnGalleryItem = (e: DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== targetIndex) {
      moveGalleryItem(dragIndex, targetIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  // --- Campaign song handlers ---
  const handleSongSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusyKey('song-save');
    try {
      const { song } = await updateCampaignSong({
        title: songDraft.title,
        artist: songDraft.artist,
        subtitle: songDraft.subtitle,
        tagline: songDraft.tagline,
        lyrics: songDraft.lyrics,
      });
      setSongDraft(song);
      onSiteDataChange({ ...siteData, song });
      showToast('Campaign song details & lyrics published.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save song.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  const handleAudioUpload = async (file: File) => {
    setBusyKey('song-audio');
    try {
      const { song } = await uploadSongAudio(file);
      setSongDraft(song);
      onSiteDataChange({ ...siteData, song });
      showToast('Master audio recording uploaded and live.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Audio upload failed.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  const handleAudioRemove = async () => {
    setBusyKey('song-audio-del');
    try {
      const { song } = await deleteSongAudio();
      setSongDraft(song);
      onSiteDataChange({ ...siteData, song });
      showToast('Master audio recording removed.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not remove audio.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  // --- Site content handler ---
  const handleContentSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusyKey('content-save');
    try {
      const { content } = await updateSiteContent(contentDraft);
      setContentDraft(content);
      onSiteDataChange({ ...siteData, content });
      showToast('Website content & contact details published.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save content.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  // --- Enquiries handlers ---
  const handleEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    try {
      const { enquiry } = await updateEnquiry(id, { status });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? enquiry : e)));
      showToast('Enquiry status updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleEnquiryDelete = async (id: string) => {
    try {
      await deleteEnquiry(id);
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      showToast('Enquiry deleted.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Reference',
      'Date',
      'Status',
      'Full Name',
      'Email',
      'Country',
      'Organisation',
      'Interest',
      'Message',
    ];
    const rows = enquiries.map((e) =>
      [
        e.referenceId,
        e.createdAt,
        e.status,
        e.fullName,
        e.email,
        e.country,
        e.organisation,
        e.interest,
        e.message,
      ]
        .map((c) => escapeCsvCell(String(c ?? '')))
        .join(','),
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plights-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (newPwd.length < 8) {
      showToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (newPwd !== newPwdConfirm) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setBusyKey('pwd-change');
    try {
      await changeAdminPassword(currentPwd, newPwd);
      setCurrentPwd('');
      setNewPwd('');
      setNewPwdConfirm('');
      showToast('Administrator password updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Password change failed.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  const filteredEnquiries = enquiries.filter((e) => {
    if (statusFilter !== 'all' && e.status !== statusFilter) return false;
    const q = enquirySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      e.fullName.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.country.toLowerCase().includes(q) ||
      e.interest.toLowerCase().includes(q) ||
      e.organisation.toLowerCase().includes(q) ||
      e.referenceId.toLowerCase().includes(q)
    );
  });

  // Loading gate
  if (authLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F0D] text-[#FAF8F4]">
        <Loader2 className="h-6 w-6 animate-spin text-[#C8921A]" />
      </div>
    );
  }

  // Unauthenticated gate (First-run setup or Sign-In)
  if (!authStatus?.authenticated) {
    return (
      <div className="fixed inset-0 z-50 flex min-h-screen flex-col items-center justify-center overflow-y-auto bg-[#0F0F0D] px-5 py-12 text-[#FAF8F4]">
        <div className="w-full max-w-md border border-white/15 bg-[#171612] p-8 sm:p-10">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 text-[#E0B34C]" />
              <div>
                <p className="text-xs tracking-[0.18em] uppercase text-[#E0B34C]">
                  Administrator Portal
                </p>
                <h1 className="font-editorial text-2xl text-white">
                  {authStatus?.needsSetup ? 'Initial Setup' : 'Sign In'}
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-xs tracking-[0.12em] uppercase text-[#E4DCCB]/70 hover:text-white"
            >
              Exit
            </button>
          </div>

          {authStatus?.needsSetup ? (
            <form onSubmit={handleSetup} className="mt-6 space-y-5">
              <p className="text-sm leading-relaxed text-[#E4DCCB]/80">
                No administrator password has been configured yet. Create a strong password now to claim and lock this private dashboard. (Alternatively, configure <code className="text-[#E0B34C]">ADMIN_PASSCODE</code> in environment secrets.)
              </p>
              <div>
                <label className="block text-xs tracking-[0.14em] uppercase text-[#E4DCCB]/75">
                  New Administrator Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 w-full border border-white/20 bg-[#0F0F0D] px-4 py-3 text-sm text-white focus:border-[#C8921A] focus:outline-none"
                  placeholder="At least 8 characters"
                />
              </div>
              <div>
                <label className="block text-xs tracking-[0.14em] uppercase text-[#E4DCCB]/75">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-2 w-full border border-white/20 bg-[#0F0F0D] px-4 py-3 text-sm text-white focus:border-[#C8921A] focus:outline-none"
                  placeholder="Re-enter password"
                />
              </div>
              {authError && <p className="text-sm text-[#F87171]">{authError}</p>}
              <button
                type="submit"
                disabled={authSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C8921A] text-xs font-semibold tracking-[0.16em] uppercase text-[#0F0F0D] transition-colors hover:bg-[#E0B34C] disabled:opacity-60"
              >
                {authSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Create Password & Enter</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-5">
              <p className="text-sm leading-relaxed text-[#E4DCCB]/75">
                Enter the administrator password to manage website photographs, gallery ordering, campaign song audio, editorial text, and submitted enquiries.
              </p>
              <div>
                <label className="block text-xs tracking-[0.14em] uppercase text-[#E4DCCB]/75">
                  Administrator Password
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 w-full border border-white/20 bg-[#0F0F0D] px-4 py-3 text-sm text-white focus:border-[#C8921A] focus:outline-none"
                  placeholder="Enter password"
                />
              </div>
              {authError && <p className="text-sm text-[#F87171]">{authError}</p>}
              <button
                type="submit"
                disabled={authSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C8921A] text-xs font-semibold tracking-[0.16em] uppercase text-[#0F0F0D] transition-colors hover:bg-[#E0B34C] disabled:opacity-60"
              >
                {authSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Sign In</span>
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof ImageIcon; count?: number }> = [
    { id: 'media', label: 'All Images', icon: ImageIcon },
    { id: 'gallery', label: 'Gallery', icon: Images, count: galleryDrafts.length },
    { id: 'song', label: 'Campaign Song', icon: Music },
    { id: 'content', label: 'Site Content', icon: FileText },
    {
      id: 'enquiries',
      label: 'Enquiries',
      icon: Inbox,
      count: enquiries.filter((e) => e.status === 'new').length,
    },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#FAF8F4] text-[#171614]">
      {/* Top Admin Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-[#DED5C4] bg-[#0F0F0D] px-5 py-3.5 text-[#FAF8F4] sm:px-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-white/25 px-3.5 text-xs font-medium tracking-[0.1em] uppercase text-[#F2EDE3] hover:border-[#E0B34C] hover:text-[#E0B34C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>View Live Site</span>
          </button>
          <span className="hidden font-editorial text-xl text-white sm:inline">
            Plights Administrator Console
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-white/25 px-4 text-xs font-medium tracking-[0.1em] uppercase text-[#F2EDE3] hover:border-[#E0B34C] hover:text-[#E0B34C]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </header>

      {/* Navigation Tabs */}
      <nav
        aria-label="Administrator sections"
        className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#DED5C4] bg-[#F2EDE3] px-5 pt-2 sm:px-8"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold tracking-[0.1em] uppercase transition-colors ${
                active
                  ? 'border-[#9C6F0F] bg-[#FAF8F4] text-[#171614]'
                  : 'border-transparent text-[#615B50] hover:text-[#171614]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
              {typeof t.count === 'number' && t.count > 0 && (
                <span className="text-[11px] font-semibold text-[#9C6F0F] tabular-nums">
                  ({t.count})
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed inset-x-4 bottom-4 z-[60] flex items-center gap-2 border px-5 py-3 text-sm font-medium shadow-lg sm:inset-x-auto sm:right-5 sm:bottom-5 ${
            toast.kind === 'success'
              ? 'border-[#1B5E3A] bg-[#0F0F0D] text-[#FAF8F4]'
              : 'border-[#8F1D1D] bg-[#8F1D1D] text-white'
          }`}
        >
          {toast.kind === 'success' && <Check className="h-4 w-4 text-[#E0B34C]" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Main Scrollable Content */}
      <main className="min-h-0 flex-1 overflow-y-auto px-5 py-8 sm:px-8 lg:px-10">
        <div className="mx-auto w-full max-w-[min(94vw,1760px)] pb-16">
          {/* Storage honesty banner */}
          <div className="mb-8 border border-[#DED5C4] bg-[#F2EDE3] px-5 py-3.5 text-xs leading-relaxed text-[#4C473E]">
            <strong>Storage Note:</strong> Uploaded images, audio, content changes, and enquiries are saved securely on this server (<code className="text-[#171614]">data/db.json</code> and <code className="text-[#171614]">data/uploads/</code>) and persist across browser refreshes and restarts.{' '}
            {siteData.emailNotificationsConfigured
              ? 'Webhook email notifications are enabled.'
              : 'To forward new enquiry notifications externally, configure ENQUIRY_WEBHOOK_URL in environment secrets.'}
          </div>

          {/* TAB 1: ALL IMAGE SLOTS */}
          {tab === 'media' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-editorial text-3xl font-medium text-[#171614]">
                  Centralised Image Manager
                </h2>
                <p className="mt-1 text-sm text-[#615B50]">
                  Upload, replace, reposition, zoom, and caption every photograph across the live website.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3 2xl:gap-8">
                {SLOT_ORDER.map((slotId) => {
                  const slot = slotDrafts[slotId];
                  if (!slot) return null;
                  const isUploading = busyKey === `slot-upload-${slotId}`;
                  const isSaving = busyKey === `slot-save-${slotId}`;
                  const isResetting = busyKey === `slot-reset-${slotId}`;

                  return (
                    <div
                      key={slotId}
                      className="border border-[#DED5C4] bg-white p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#9C6F0F]">
                            {slot.section}
                          </p>
                          <h3 className="mt-1 font-editorial text-2xl font-medium text-[#171614]">
                            {slot.label}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#615B50]">
                            Recommended: {slot.recommendedAspect}
                          </p>
                        </div>
                        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#615B50]">
                          {slot.isUploaded ? 'Custom Upload' : 'Supplied Default'}
                        </span>
                      </div>

                      {/* Live Crop/Focal Preview */}
                      <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden border border-[#E6DEC9] bg-[#141310]">
                        <img
                          src={slot.url}
                          alt={slot.alt}
                          className="h-full w-full object-cover transition-transform duration-150"
                          style={{
                            objectPosition: `${slot.focalX}% ${slot.focalY}%`,
                            transform: `scale(${Math.max(1, slot.zoom / 100)})`,
                          }}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#C8921A]/80 shadow"
                          style={{ left: `${slot.focalX}%`, top: `${slot.focalY}%` }}
                        />
                      </div>

                      {/* Upload / Reset Actions */}
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#0F0F0D] px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#FAF8F4] hover:bg-[#9C6F0F]">
                          {isUploading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" />
                          )}
                          <span>{isUploading ? 'Uploading' : 'Upload / Replace'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                            className="hidden"
                            disabled={isUploading}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handleSlotUpload(slotId, file);
                              e.target.value = '';
                            }}
                          />
                        </label>

                        {slot.isUploaded && (
                          <button
                            type="button"
                            disabled={isResetting}
                            onClick={() => void handleSlotReset(slotId)}
                            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#D4CAB6] px-4 text-xs font-medium text-[#4C473E] hover:bg-[#F2EDE3]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Restore Default</span>
                          </button>
                        )}
                      </div>

                      {/* Focal Point & Zoom Controls */}
                      <div className="mt-5 grid grid-cols-3 gap-4 border-t border-[#ECE4D4] pt-4 text-xs text-[#4C473E]">
                        <label className="block">
                          <span className="flex justify-between">
                            <span>Horizontal</span>
                            <span className="tabular-nums">{slot.focalX}%</span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={slot.focalX}
                            onChange={(e) =>
                              setSlotDrafts((prev) => ({
                                ...prev,
                                [slotId]: { ...slot, focalX: Number(e.target.value) },
                              }))
                            }
                            className="plights-range mt-2 w-full"
                          />
                        </label>
                        <label className="block">
                          <span className="flex justify-between">
                            <span>Vertical</span>
                            <span className="tabular-nums">{slot.focalY}%</span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={slot.focalY}
                            onChange={(e) =>
                              setSlotDrafts((prev) => ({
                                ...prev,
                                [slotId]: { ...slot, focalY: Number(e.target.value) },
                              }))
                            }
                            className="plights-range mt-2 w-full"
                          />
                        </label>
                        <label className="block">
                          <span className="flex justify-between">
                            <span>Zoom</span>
                            <span className="tabular-nums">{slot.zoom}%</span>
                          </span>
                          <input
                            type="range"
                            min={100}
                            max={160}
                            value={slot.zoom}
                            onChange={(e) =>
                              setSlotDrafts((prev) => ({
                                ...prev,
                                [slotId]: { ...slot, zoom: Number(e.target.value) },
                              }))
                            }
                            className="plights-range mt-2 w-full"
                          />
                        </label>
                      </div>

                      {/* Metadata Fields */}
                      <div className="mt-4 space-y-3">
                        <input
                          type="text"
                          value={slot.title}
                          onChange={(e) =>
                            setSlotDrafts((prev) => ({
                              ...prev,
                              [slotId]: { ...slot, title: e.target.value },
                            }))
                          }
                          placeholder="Image title"
                          className="w-full border border-[#D4CAB6] px-3 py-2 text-sm text-[#171614] focus:border-[#9C6F0F] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={slot.alt}
                          onChange={(e) =>
                            setSlotDrafts((prev) => ({
                              ...prev,
                              [slotId]: { ...slot, alt: e.target.value },
                            }))
                          }
                          placeholder="SEO alternative text (describe what is shown)"
                          className="w-full border border-[#D4CAB6] px-3 py-2 text-sm text-[#171614] focus:border-[#9C6F0F] focus:outline-none"
                        />
                        <textarea
                          rows={2}
                          value={slot.caption}
                          onChange={(e) =>
                            setSlotDrafts((prev) => ({
                              ...prev,
                              [slotId]: { ...slot, caption: e.target.value },
                            }))
                          }
                          placeholder="Optional editorial caption"
                          className="w-full resize-none border border-[#D4CAB6] px-3 py-2 text-sm text-[#171614] focus:border-[#9C6F0F] focus:outline-none"
                        />
                      </div>

                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => void handleSlotSave(slotId)}
                          className="inline-flex h-9 items-center gap-2 rounded-full border border-[#171614] px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#171614] hover:bg-[#171614] hover:text-white disabled:opacity-60"
                        >
                          {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          <span>Save & Publish</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: GALLERY MANAGER */}
          {tab === 'gallery' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-editorial text-3xl font-medium text-[#171614]">
                  Carousel Gallery Manager
                </h2>
                <p className="mt-1 text-sm text-[#615B50]">
                  Upload multiple photographs at once, edit titles and captions, drag to reorder, and publish live.
                </p>
              </div>

              {/* Multi-image dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setUploadDropActive(true);
                }}
                onDragLeave={() => setUploadDropActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setUploadDropActive(false);
                  if (e.dataTransfer.files?.length) {
                    void handleGalleryMultiUpload(e.dataTransfer.files);
                  }
                }}
                className={`border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  uploadDropActive
                    ? 'border-[#C8921A] bg-[#F2EDE3]'
                    : 'border-[#CFC5B0] bg-white'
                }`}
              >
                <Upload className="mx-auto h-7 w-7 text-[#9C6F0F]" />
                <p className="mt-3 font-editorial text-2xl text-[#171614]">
                  Drop Multiple Photographs Here
                </p>
                <p className="mt-1 text-sm text-[#615B50]">
                  JPEG, PNG, WebP, GIF, or AVIF — up to 15 MB per photograph, up to 20 per upload batch.
                </p>
                <label className="mt-5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#0F0F0D] px-6 text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF8F4] hover:bg-[#9C6F0F]">
                  {busyKey === 'gallery-upload' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>
                    {busyKey === 'gallery-upload' ? 'Uploading...' : 'Choose Multiple Images'}
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    className="hidden"
                    disabled={busyKey === 'gallery-upload'}
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        void handleGalleryMultiUpload(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              {/* Draggable Gallery Items */}
              <div className="space-y-4">
                {galleryDrafts.map((item, idx) => (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverIndex(idx);
                    }}
                    onDragLeave={() => setDragOverIndex(null)}
                    onDrop={(e) => handleDropOnGalleryItem(e, idx)}
                    className={`grid grid-cols-1 gap-5 border bg-white p-5 transition-colors md:grid-cols-12 ${
                      dragOverIndex === idx
                        ? 'border-[#C8921A] bg-[#FAF5EA]'
                        : 'border-[#DED5C4]'
                    }`}
                  >
                    {/* Drag handle + preview */}
                    <div className="flex items-start gap-3 md:col-span-4">
                      <div className="flex flex-col items-center gap-1 pt-1 text-[#8A8275]">
                        <GripVertical className="h-5 w-5 cursor-grab" />
                        <span className="text-[11px] font-semibold tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveGalleryItem(idx, idx - 1)}
                          aria-label="Move photograph earlier"
                          className="rounded p-1 hover:bg-[#F2EDE3] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === galleryDrafts.length - 1}
                          onClick={() => moveGalleryItem(idx, idx + 1)}
                          aria-label="Move photograph later"
                          className="rounded p-1 hover:bg-[#F2EDE3] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E6DEC9] bg-[#141310]">
                        <img
                          src={item.url}
                          alt={item.alt || item.title}
                          className="h-full w-full object-cover transition-transform duration-150"
                          style={{
                            objectPosition: `${item.focalX}% ${item.focalY}%`,
                            transform:
                              (item.zoom ?? 100) > 100
                                ? `scale(${(item.zoom ?? 100) / 100})`
                                : undefined,
                            transformOrigin: `${item.focalX}% ${item.focalY}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Editable fields */}
                    <div className="space-y-3 md:col-span-8">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={item.title}
                          placeholder="Photograph title"
                          onChange={(e) =>
                            setGalleryDrafts((prev) =>
                              prev.map((g) => (g.id === item.id ? { ...g, title: e.target.value } : g)),
                            )
                          }
                          className="w-full border border-[#D4CAB6] px-3 py-2 text-sm text-[#171614] focus:border-[#9C6F0F] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={item.alt}
                          placeholder="Alt text for accessibility & SEO"
                          onChange={(e) =>
                            setGalleryDrafts((prev) =>
                              prev.map((g) => (g.id === item.id ? { ...g, alt: e.target.value } : g)),
                            )
                          }
                          className="w-full border border-[#D4CAB6] px-3 py-2 text-sm text-[#171614] focus:border-[#9C6F0F] focus:outline-none"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={item.caption}
                        placeholder="Caption shown beneath this slide in the carousel"
                        onChange={(e) =>
                          setGalleryDrafts((prev) =>
                            prev.map((g) => (g.id === item.id ? { ...g, caption: e.target.value } : g)),
                          )
                        }
                        className="w-full resize-none border border-[#D4CAB6] px-3 py-2 text-sm text-[#171614] focus:border-[#9C6F0F] focus:outline-none"
                      />

                      <div className="grid grid-cols-1 gap-4 text-xs text-[#4C473E] sm:grid-cols-3">
                        <label className="block">
                          <span className="flex justify-between">
                            <span>Horizontal</span>
                            <span className="tabular-nums">{item.focalX}%</span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={item.focalX}
                            onChange={(e) =>
                              setGalleryDrafts((prev) =>
                                prev.map((g) =>
                                  g.id === item.id ? { ...g, focalX: Number(e.target.value) } : g,
                                ),
                              )
                            }
                            className="plights-range mt-1.5 w-full"
                          />
                        </label>
                        <label className="block">
                          <span className="flex justify-between">
                            <span>Vertical</span>
                            <span className="tabular-nums">{item.focalY}%</span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={item.focalY}
                            onChange={(e) =>
                              setGalleryDrafts((prev) =>
                                prev.map((g) =>
                                  g.id === item.id ? { ...g, focalY: Number(e.target.value) } : g,
                                ),
                              )
                            }
                            className="plights-range mt-1.5 w-full"
                          />
                        </label>
                        <label className="block">
                          <span className="flex justify-between">
                            <span>Zoom</span>
                            <span className="tabular-nums">{item.zoom ?? 100}%</span>
                          </span>
                          <input
                            type="range"
                            min={100}
                            max={160}
                            value={item.zoom ?? 100}
                            onChange={(e) =>
                              setGalleryDrafts((prev) =>
                                prev.map((g) =>
                                  g.id === item.id ? { ...g, zoom: Number(e.target.value) } : g,
                                ),
                              )
                            }
                            className="plights-range mt-1.5 w-full"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#D4CAB6] px-4 text-xs font-medium text-[#3A362E] hover:bg-[#F2EDE3]">
                            <Upload className="h-3.5 w-3.5" />
                            <span>Replace File</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void handleGalleryReplace(item.id, file);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            disabled={busyKey === `gal-del-${item.id}`}
                            onClick={() => void handleGalleryDelete(item.id)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#8F1D1D]/40 px-4 text-xs font-medium text-[#8F1D1D] hover:bg-[#8F1D1D]/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={busyKey === `gal-save-${item.id}`}
                          onClick={() => void handleGallerySave(item)}
                          className="inline-flex h-9 items-center gap-2 rounded-full bg-[#0F0F0D] px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#FAF8F4] hover:bg-[#9C6F0F]"
                        >
                          {busyKey === `gal-save-${item.id}` && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          )}
                          <span>Save Details</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CAMPAIGN SONG */}
          {tab === 'song' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-editorial text-3xl font-medium text-[#171614]">
                  Campaign Song & Master Audio
                </h2>
                <p className="mt-1 text-sm text-[#615B50]">
                  Upload the official master recording and manage the exact lyrics displayed in Section 7.
                </p>
              </div>

              {/* Audio Upload Card */}
              <div className="border border-[#DED5C4] bg-white p-6 sm:p-8">
                <h3 className="font-editorial text-2xl font-medium text-[#171614]">
                  Master Audio Recording
                </h3>
                <p className="mt-1 text-sm text-[#615B50]">
                  Accepts MP3, WAV, M4A, OGG, AAC, or FLAC (max 60 MB). To update the song cover artwork, use the <strong>Campaign Song Artwork</strong> slot in the <strong>All Images</strong> tab.
                </p>

                {songDraft.audioUrl && (
                  <div className="mt-5 border border-[#E6DEC9] bg-[#FAF8F4] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm font-medium text-[#171614]">
                        {songDraft.audioFileName || 'Uploaded Master Recording'}
                      </span>
                      <button
                        type="button"
                        disabled={busyKey === 'song-audio-del'}
                        onClick={() => void handleAudioRemove()}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8F1D1D] hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove Audio</span>
                      </button>
                    </div>
                    <audio controls src={songDraft.audioUrl} className="mt-3 w-full" />
                  </div>
                )}

                <label className="mt-5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#0F0F0D] px-6 text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF8F4] hover:bg-[#9C6F0F]">
                  {busyKey === 'song-audio' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>
                    {songDraft.audioUrl ? 'Replace Master Recording' : 'Upload Master Recording'}
                  </span>
                  <input
                    type="file"
                    accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/x-m4a,audio/aac,audio/flac,audio/webm"
                    className="hidden"
                    disabled={busyKey === 'song-audio'}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleAudioUpload(file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              {/* Metadata & Lyrics Form */}
              <form onSubmit={handleSongSave} className="border border-[#DED5C4] bg-white p-6 sm:p-8 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                      Track Title
                    </span>
                    <input
                      type="text"
                      value={songDraft.title}
                      onChange={(e) => setSongDraft({ ...songDraft, title: e.target.value })}
                      className="mt-1.5 w-full border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                      Artist Attribution
                    </span>
                    <input
                      type="text"
                      value={songDraft.artist}
                      onChange={(e) => setSongDraft({ ...songDraft, artist: e.target.value })}
                      className="mt-1.5 w-full border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                      Section Label
                    </span>
                    <input
                      type="text"
                      value={songDraft.subtitle}
                      onChange={(e) => setSongDraft({ ...songDraft, subtitle: e.target.value })}
                      className="mt-1.5 w-full border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                      Featured Message
                    </span>
                    <input
                      type="text"
                      value={songDraft.tagline}
                      onChange={(e) => setSongDraft({ ...songDraft, tagline: e.target.value })}
                      className="mt-1.5 w-full border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                    Official Song Lyrics
                  </span>
                  <textarea
                    rows={12}
                    value={songDraft.lyrics}
                    onChange={(e) => setSongDraft({ ...songDraft, lyrics: e.target.value })}
                    placeholder="Paste the exact official lyrics from your song document here..."
                    className="mt-1.5 w-full resize-y border border-[#D4CAB6] px-4 py-3 font-editorial text-lg leading-relaxed focus:border-[#9C6F0F] focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busyKey === 'song-save'}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0F0F0D] px-7 text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF8F4] hover:bg-[#9C6F0F]"
                >
                  {busyKey === 'song-save' && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Save & Publish Song Details</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: SITE CONTENT & CONTACT */}
          {tab === 'content' && (
            <form onSubmit={handleContentSave} className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-3xl font-medium text-[#171614]">
                    Text Content & Organisational Details
                  </h2>
                  <p className="mt-1 text-sm text-[#615B50]">
                    Edit campaign headlines, statements, official contact details, registration information, and social links. Leave optional details blank to hide them publicly.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={busyKey === 'content-save'}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0F0F0D] px-7 text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF8F4] hover:bg-[#9C6F0F]"
                >
                  {busyKey === 'content-save' && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Publish All Changes</span>
                </button>
              </div>

              <div className="space-y-6 border border-[#DED5C4] bg-white p-6 sm:p-8">
                <h3 className="font-editorial text-2xl font-medium">Headlines & Messaging</h3>
                {(
                  [
                    ['heroHeadline', 'Hero Headline', false],
                    ['heroBody', 'Hero Supporting Copy', true],
                    ['realityHeadline', 'Section 2 (The Reality) Headline', false],
                    ['realityIntro', 'Section 2 Intro', true],
                    ['aboutHeadline', 'Section 3 (About) Headline', false],
                    ['aboutIntro', 'Section 3 Intro', true],
                    ['visionStatement', 'Vision Statement', true],
                    ['empowermentHeadline', 'Section 4 (Empowerment) Headline', false],
                    ['empowermentIntro', 'Section 4 Intro', true],
                    ['globalHeadline', 'Section 5 (Global Movement) Headline', false],
                    ['globalIntro', 'Section 5 Intro', true],
                    ['galleryHeadline', 'Section 6 (Gallery) Headline', false],
                    ['galleryIntro', 'Section 6 Intro', true],
                    ['getInvolvedHeadline', 'Section 8 (Get Involved) Headline', false],
                    ['getInvolvedIntro', 'Section 8 Intro', true],
                    ['finalHeadline', 'Section 9 (Final Statement) Headline', false],
                    ['finalBody', 'Section 9 Supporting Statement', true],
                    ['finalClosing', 'Section 9 Closing Motto', false],
                  ] as Array<[keyof SiteContent, string, boolean]>
                ).map(([field, label, multiline]) => (
                  <label key={field} className="block">
                    <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                      {label}
                    </span>
                    {multiline ? (
                      <textarea
                        rows={3}
                        value={contentDraft[field]}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, [field]: e.target.value })
                        }
                        className="mt-1.5 w-full resize-y border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                      />
                    ) : (
                      <input
                        type="text"
                        value={contentDraft[field]}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, [field]: e.target.value })
                        }
                        className="mt-1.5 w-full border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                      />
                    )}
                  </label>
                ))}
              </div>

              <div className="space-y-5 border border-[#DED5C4] bg-white p-6 sm:p-8">
                <h3 className="font-editorial text-2xl font-medium">
                  Contact, Registration & Social Links (Optional)
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                      Official Contact Emails (comma-separated)
                    </span>
                    <input
                      type="text"
                      value={contentDraft.contactEmail}
                      placeholder="samryt26@gmail.com, samvolume1@gmail.com"
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, contactEmail: e.target.value })
                      }
                      className="mt-1.5 w-full border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                      WhatsApp / Telephone Lines (one per line)
                    </span>
                    <textarea
                      rows={3}
                      value={contentDraft.contactPhone}
                      placeholder="+260769614559 – C.E.O (WhatsApp)"
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, contactPhone: e.target.value })
                      }
                      className="mt-1.5 w-full resize-y border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                    />
                  </label>
                  {(
                    [
                      ['contactAddress', 'Postal / Office Address', 'Leave blank until confirmed'],
                      ['registrationDetails', 'Registration / Charity Number', 'Leave blank until registered'],
                      ['copyrightText', 'Footer Copyright Text', '© Year Organisation'],
                      ['socialInstagram', 'Instagram URL', 'https://instagram.com/...'],
                      ['socialFacebook', 'Plights Official Facebook URL', 'https://www.facebook.com/...'],
                      ['socialRoyaltyFacebook', 'Royalty Facebook Page URL', 'https://www.facebook.com/...'],
                      ['socialYoutube', 'YouTube URL', 'https://youtube.com/...'],
                      ['socialX', 'X (Twitter) URL', 'https://x.com/...'],
                    ] as Array<[keyof SiteContent, string, string]>
                  ).map(([field, label, placeholder]) => (
                    <label key={field} className="block">
                      <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                        {label}
                      </span>
                      <input
                        type="text"
                        value={contentDraft[field]}
                        placeholder={placeholder}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, [field]: e.target.value })
                        }
                        className="mt-1.5 w-full border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                      />
                    </label>
                  ))}
                </div>
                <label className="block">
                  <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                    Footer Description
                  </span>
                  <textarea
                    rows={3}
                    value={contentDraft.footerDescription}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, footerDescription: e.target.value })
                    }
                    className="mt-1.5 w-full resize-y border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                  />
                </label>
              </div>
            </form>
          )}

          {/* TAB 5: ENQUIRIES INBOX */}
          {tab === 'enquiries' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-3xl font-medium text-[#171614]">
                    Enquiries & Participation Inbox
                  </h2>
                  <p className="mt-1 text-sm text-[#615B50]">
                    Contact messages, volunteer offers, mentorship requests, and partnership enquiries.
                  </p>
                </div>
                {enquiries.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-[#171614] px-5 text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#171614] hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export CSV</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-wrap gap-1 bg-[#F2EDE3] p-1">
                  {(['all', 'new', 'reviewed', 'responded', 'archived'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusFilter(s)}
                      className={`px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.1em] transition-colors ${
                        statusFilter === s
                          ? 'bg-[#0F0F0D] text-white'
                          : 'text-[#4C473E] hover:text-[#171614]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  placeholder="Search name, email, country, or reference..."
                  className="w-full min-w-0 flex-1 border border-[#D4CAB6] bg-white px-4 py-2 text-sm focus:border-[#9C6F0F] focus:outline-none sm:min-w-[240px]"
                />
              </div>

              {enquiriesLoading ? (
                <div className="flex justify-center py-16">
                  <Loader2 className="h-6 w-6 animate-spin text-[#9C6F0F]" />
                </div>
              ) : filteredEnquiries.length === 0 ? (
                <div className="border border-[#DED5C4] bg-white p-12 text-center text-sm text-[#615B50]">
                  No enquiries match this filter yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredEnquiries.map((item) => (
                    <div key={item.id} className="border border-[#DED5C4] bg-white p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECE4D4] pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#615B50] tabular-nums">
                            <span className="font-semibold text-[#9C6F0F]">{item.referenceId}</span>
                            <span>·</span>
                            <span>{item.interest}</span>
                            <span>·</span>
                            <span>{new Date(item.createdAt).toLocaleString()}</span>
                          </div>
                          <h3 className="mt-1 font-editorial text-2xl font-medium text-[#171614]">
                            {item.fullName}
                          </h3>
                          <p className="text-sm text-[#4C473E]">
                            <a href={`mailto:${item.email}`} className="underline decoration-[#C8921A] underline-offset-2">
                              {item.email}
                            </a>{' '}
                            · {item.country}
                            {item.organisation ? ` · ${item.organisation}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              void handleEnquiryStatus(item.id, e.target.value as EnquiryStatus)
                            }
                            aria-label="Update enquiry status"
                            className="border border-[#D4CAB6] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.08em]"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="responded">Responded</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => void handleEnquiryDelete(item.id)}
                            aria-label="Delete enquiry"
                            className="inline-flex h-8 w-8 items-center justify-center border border-[#8F1D1D]/30 text-[#8F1D1D] hover:bg-[#8F1D1D]/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#2F2C26]">
                        {item.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: SECURITY */}
          {tab === 'security' && (
            <div className="max-w-xl space-y-6">
              <div>
                <h2 className="font-editorial text-3xl font-medium text-[#171614]">
                  Administrator Security
                </h2>
                <p className="mt-1 text-sm text-[#615B50]">
                  Manage your private dashboard password.
                </p>
              </div>

              {authStatus.envPasscodeActive ? (
                <div className="border border-[#DED5C4] bg-white p-6 text-sm leading-relaxed text-[#4C473E]">
                  Your administrator password is currently managed by the <code className="text-[#171614]">ADMIN_PASSCODE</code> environment variable. Update it in your hosting platform’s environment secrets panel to change it.
                </div>
              ) : (
                <form onSubmit={handlePasswordChange} className="space-y-4 border border-[#DED5C4] bg-white p-6 sm:p-8">
                  <label className="block">
                    <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                      Current Password
                    </span>
                    <input
                      type="password"
                      required
                      value={currentPwd}
                      onChange={(e) => setCurrentPwd(e.target.value)}
                      className="mt-1.5 w-full border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                      New Password
                    </span>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      className="mt-1.5 w-full border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]">
                      Confirm New Password
                    </span>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPwdConfirm}
                      onChange={(e) => setNewPwdConfirm(e.target.value)}
                      className="mt-1.5 w-full border border-[#D4CAB6] px-3 py-2.5 text-sm focus:border-[#9C6F0F] focus:outline-none"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={busyKey === 'pwd-change'}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0F0F0D] px-7 text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF8F4] hover:bg-[#9C6F0F]"
                  >
                    {busyKey === 'pwd-change' && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Update Password</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
