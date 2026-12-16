import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Plus, Save, Trash2, Upload } from 'lucide-react';
import type { CampaignSettings } from '../../types';
import { useSettings } from '../../hooks/useSettings';
import { saveCampaignSettings } from '../../services/settings';
import { uploadToCloudinary } from '../../services/cloudinary';
import { useToast } from '../../hooks/useToast';
import { AdminLayout } from '../../components/admin/AdminLayout';

export function AdminSettings() {
  const { settings, refreshSettings } = useSettings();
  const toast = useToast();

  const [form, setForm] = useState<CampaignSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [newObjective, setNewObjective] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateField = <K extends keyof CampaignSettings>(key: K, val: CampaignSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    target: 'logoUrl' | 'heroImageUrl' | 'aboutImages'
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingField(target);
    try {
      if (target === 'aboutImages') {
        const urls: string[] = [];
        for (const file of files) {
          const res = await uploadToCloudinary(file, {
            folder: 'consortium30/about',
            resourceType: 'image',
          });
          urls.push(res.secureUrl);
        }
        updateField('aboutImages', [...(form.aboutImages || []), ...urls]);
      } else {
        const res = await uploadToCloudinary(files[0], {
          folder: 'consortium30/branding',
          resourceType: 'image',
        });
        updateField(target, res.secureUrl);
      }
      toast.success('Image uploaded');
    } catch (err) {
      toast.error('Upload failed', err instanceof Error ? err.message : undefined);
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { updatedAt: _u, ...payload } = form;
      await saveCampaignSettings(payload);
      await refreshSettings();
      toast.success('Website settings saved', 'Public website updated immediately.');
    } catch (err) {
      toast.error('Save failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-muted-blue/35 bg-surface px-4 py-2.5 text-sm text-light-grey placeholder:text-soft-grey/45 focus:border-muted-blue focus:outline-none';
  const labelClass = 'text-xs font-semibold uppercase tracking-wider text-muted-blue';

  return (
    <AdminLayout
      title="Website Settings"
      subtitle="Control hero copy, campaign dates, about narrative, branding, contact, and social links"
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Branding & Hero */}
        <section className="rounded-2xl border border-muted-blue/25 bg-card p-6 shadow-sm">
          <h2 className="font-display text-2xl font-semibold text-light-grey">
            1. Campaign Identity & Hero Section
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Campaign Name</label>
              <input
                type="text"
                value={form.campaignName}
                onChange={(e) => updateField('campaignName', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Organization Name</label>
              <input
                type="text"
                value={form.organizationName}
                onChange={(e) => updateField('organizationName', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Primary Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Secondary Tagline</label>
              <input
                type="text"
                value={form.secondaryTagline}
                onChange={(e) => updateField('secondaryTagline', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Hero Eyebrow Badge</label>
              <input
                type="text"
                value={form.heroEyebrow}
                onChange={(e) => updateField('heroEyebrow', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Venue</label>
              <input
                type="text"
                value={form.venue}
                onChange={(e) => updateField('venue', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Hero Heading</label>
              <input
                type="text"
                value={form.heroHeading}
                onChange={(e) => updateField('heroHeading', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Hero Description</label>
              <textarea
                rows={3}
                value={form.heroDescription}
                onChange={(e) => updateField('heroDescription', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Campaign Start Date</label>
              <input
                type="date"
                value={form.campaignStartDate}
                onChange={(e) => updateField('campaignStartDate', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Campaign End Date</label>
              <input
                type="date"
                value={form.campaignEndDate}
                onChange={(e) => updateField('campaignEndDate', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>
                Anniversary Conference Date & Time (Countdown Target)
              </label>
              <input
                type="datetime-local"
                value={form.conferenceDate}
                onChange={(e) => updateField('conferenceDate', e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Logo & Hero Background Image */}
            <div className="space-y-2">
              <label className={`block ${labelClass}`}>Custom Logo (Optional)</label>
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-muted-blue px-4 py-2 text-xs font-semibold text-[#EAEAEA] hover:bg-muted-blue-hover">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === 'logoUrl' ? 'Uploading...' : 'Upload Logo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageUpload(e, 'logoUrl')}
                    className="sr-only"
                  />
                </label>
                {form.logoUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('logoUrl', '')}
                    className="text-xs text-brick-red underline"
                  >
                    Use Default Logo
                  </button>
                )}
              </div>
              <input
                type="url"
                value={form.logoUrl}
                onChange={(e) => updateField('logoUrl', e.target.value)}
                placeholder="Logo image URL"
                className="w-full rounded-xl border border-muted-blue/35 bg-surface px-3 py-2 text-xs text-light-grey"
              />
            </div>

            <div className="space-y-2">
              <label className={`block ${labelClass}`}>Hero Background Visual (Optional)</label>
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-muted-blue px-4 py-2 text-xs font-semibold text-[#EAEAEA] hover:bg-muted-blue-hover">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === 'heroImageUrl' ? 'Uploading...' : 'Upload Hero Visual'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageUpload(e, 'heroImageUrl')}
                    className="sr-only"
                  />
                </label>
                {form.heroImageUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('heroImageUrl', '')}
                    className="text-xs text-brick-red underline"
                  >
                    Use Campus Default
                  </button>
                )}
              </div>
              <input
                type="url"
                value={form.heroImageUrl}
                onChange={(e) => updateField('heroImageUrl', e.target.value)}
                placeholder="Hero background image URL (defaults to campus photo)"
                className="w-full rounded-xl border border-muted-blue/35 bg-surface px-3 py-2 text-xs text-light-grey"
              />
            </div>
          </div>
        </section>

        {/* About Campaign */}
        <section className="rounded-2xl border border-muted-blue/25 bg-card p-6 shadow-sm">
          <h2 className="font-display text-2xl font-semibold text-light-grey">
            2. About The Campaign
          </h2>
          <div className="mt-5 space-y-4">
            <div>
              <label className={labelClass}>About Section Heading</label>
              <input
                type="text"
                value={form.aboutHeading}
                onChange={(e) => updateField('aboutHeading', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Consortium Introduction</label>
              <textarea
                rows={3}
                value={form.aboutIntro}
                onChange={(e) => updateField('aboutIntro', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>30-Year Journey</label>
              <textarea
                rows={3}
                value={form.aboutJourney}
                onChange={(e) => updateField('aboutJourney', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Anniversary Quote / Message</label>
              <textarea
                rows={2}
                value={form.aboutMessage}
                onChange={(e) => updateField('aboutMessage', e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Objectives */}
            <div>
              <label className={labelClass}>Campaign Objectives</label>
              <div className="mt-2 space-y-2">
                {(form.aboutObjectives || []).map((obj, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={obj}
                      onChange={(e) => {
                        const copy = [...form.aboutObjectives];
                        copy[idx] = e.target.value;
                        updateField('aboutObjectives', copy);
                      }}
                      className="flex-1 rounded-xl border border-muted-blue/35 bg-surface px-3.5 py-2 text-sm text-light-grey"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'aboutObjectives',
                          form.aboutObjectives.filter((_, i) => i !== idx)
                        )
                      }
                      className="rounded-lg border border-brick-red/40 p-2 text-brick-red hover:bg-brick-red hover:text-light-grey"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newObjective}
                    onChange={(e) => setNewObjective(e.target.value)}
                    placeholder="Add another objective..."
                    className="flex-1 rounded-xl border border-muted-blue/35 bg-surface px-3.5 py-2 text-sm text-light-grey"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newObjective.trim()) return;
                      updateField('aboutObjectives', [
                        ...(form.aboutObjectives || []),
                        newObjective.trim(),
                      ]);
                      setNewObjective('');
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-muted-blue px-4 py-2 text-xs font-semibold text-[#EAEAEA] hover:bg-muted-blue-hover"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>

            {/* Supporting Photos */}
            <div>
              <div className="flex items-center justify-between">
                <label className={labelClass}>Supporting Photographs (Up to 4)</label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-muted-blue px-4 py-2 text-xs font-semibold text-[#EAEAEA] hover:bg-muted-blue-hover">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === 'aboutImages' ? 'Uploading...' : 'Add Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => void handleImageUpload(e, 'aboutImages')}
                    className="sr-only"
                  />
                </label>
              </div>
              {(form.aboutImages || []).length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {form.aboutImages.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative overflow-hidden rounded-xl border border-muted-blue/30"
                    >
                      <img src={url} alt="" className="aspect-[4/3] w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            'aboutImages',
                            form.aboutImages.filter((_, i) => i !== idx)
                          )
                        }
                        className="absolute top-1.5 right-1.5 rounded-full bg-black/75 p-1 text-light-grey"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Contact & Social */}
        <section className="rounded-2xl border border-muted-blue/25 bg-card p-6 shadow-sm">
          <h2 className="font-display text-2xl font-semibold text-light-grey">
            3. Contact & Social Links
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Contact Email</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => updateField('contactEmail', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Contact Phone</label>
              <input
                type="text"
                value={form.contactPhone}
                onChange={(e) => updateField('contactPhone', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Instagram URL</label>
              <input
                type="url"
                value={form.instagramUrl}
                onChange={(e) => updateField('instagramUrl', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Facebook URL</label>
              <input
                type="url"
                value={form.facebookUrl}
                onChange={(e) => updateField('facebookUrl', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>YouTube URL</label>
              <input
                type="url"
                value={form.youtubeUrl}
                onChange={(e) => updateField('youtubeUrl', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-brick-red px-8 py-3.5 text-sm font-semibold text-light-grey shadow-md hover:bg-brick-red-hover"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving Settings...' : 'Save Website Settings'}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}
