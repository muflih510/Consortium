import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import type { ProjectStatus, RegistrationField } from '../../types';
import {
  DEFAULT_REGISTRATION_FIELDS,
  PROJECT_CATEGORY_SUGGESTIONS,
} from '../../utils/defaults';
import { slugify } from '../../utils/format';
import { createProject, getProjectById, updateProject } from '../../services/projects';
import { uploadToCloudinary } from '../../services/cloudinary';
import { useToast } from '../../hooks/useToast';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { RegistrationFieldBuilder } from '../../components/forms/RegistrationFieldBuilder';
import { PageLoader } from '../../components/common/LoadingSkeleton';

export function ProjectEditor() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Academic');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('16:00');
  const [venue, setVenue] = useState('');
  const [registrationStartDate, setRegistrationStartDate] = useState('');
  const [registrationDeadline, setRegistrationDeadline] = useState('');
  const [maxParticipants, setMaxParticipants] = useState(0);
  const [registrationEnabled, setRegistrationEnabled] = useState(true);
  const [instructions, setInstructions] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('draft');
  const [registrationFields, setRegistrationFields] = useState<RegistrationField[]>(
    DEFAULT_REGISTRATION_FIELDS
  );

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const proj = await getProjectById(id!);
        if (!active) return;
        if (!proj) {
          toast.error('Project not found');
          navigate('/admin/projects');
          return;
        }
        setTitle(proj.title);
        setSlug(proj.slug);
        setSlugTouched(true);
        setCategory(proj.category || 'Academic');
        setShortDescription(proj.shortDescription || '');
        setFullDescription(proj.fullDescription || '');
        setCoverImage(proj.coverImage || '');
        setEventDate(proj.eventDate || '');
        setStartTime(proj.startTime || '');
        setEndTime(proj.endTime || '');
        setVenue(proj.venue || '');
        setRegistrationStartDate(proj.registrationStartDate || '');
        setRegistrationDeadline(proj.registrationDeadline || '');
        setMaxParticipants(proj.maxParticipants || 0);
        setRegistrationEnabled(proj.registrationEnabled ?? true);
        setInstructions(proj.instructions || '');
        setStatus(proj.status || 'draft');
        setRegistrationFields(
          proj.registrationFields && proj.registrationFields.length > 0
            ? proj.registrationFields
            : DEFAULT_REGISTRATION_FIELDS
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id, navigate]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadPct(0);
    try {
      const res = await uploadToCloudinary(file, {
        folder: 'consortium30/projects',
        resourceType: 'image',
        onProgress: setUploadPct,
      });
      setCoverImage(res.secureUrl);
      toast.success('Cover image uploaded');
    } catch (err) {
      toast.error('Image upload failed', err instanceof Error ? err.message : undefined);
    } finally {
      setUploadPct(null);
      e.target.value = '';
    }
  };

  const submitWithStatus = async (targetStatus: ProjectStatus, e?: FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) {
      toast.error('Project title is required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slugify(slug || title),
        category: category.trim() || 'Academic',
        shortDescription: shortDescription.trim(),
        fullDescription: fullDescription.trim(),
        coverImage: coverImage.trim(),
        eventDate,
        startTime,
        endTime,
        venue: venue.trim(),
        registrationStartDate,
        registrationDeadline,
        maxParticipants: Math.max(0, Number(maxParticipants) || 0),
        registrationEnabled,
        registrationFields,
        instructions: instructions.trim(),
        status: targetStatus,
      };

      if (isEditing && id) {
        await updateProject(id, payload);
        toast.success('Project updated', `${payload.title} (${targetStatus})`);
      } else {
        await createProject(payload);
        toast.success('Project created', `${payload.title} (${targetStatus})`);
      }
      navigate('/admin/projects');
    } catch (err) {
      toast.error('Failed to save project', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Loading Project...">
        <PageLoader />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title={isEditing ? 'Edit Project' : 'Create Project'}
      subtitle="Configure program details, schedule logistics, and bespoke registration fields"
      actions={
        <Link
          to="/admin/projects"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A15B]/45 px-4 py-2 text-xs font-semibold text-[#D8C49A] hover:bg-[#541B2B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Projects
        </Link>
      }
    >
      <form onSubmit={(e) => submitWithStatus(status, e)} className="space-y-8">
        {/* Core Info */}
        <section className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-6 shadow-sm">
          <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
            1. Project Identity & Descriptions
          </h2>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., National Academic Conclave"
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Project Slug (URL)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="national-academic-conclave"
                className="font-mono-num mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Category
              </label>
              <input
                list="project-categories"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
              <datalist id="project-categories">
                {PROJECT_CATEGORY_SUGGESTIONS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Publication Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              >
                <option value="draft">Draft (Hidden from public)</option>
                <option value="published">Published (Live on website)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Short Description (Card Summary)
              </label>
              <textarea
                rows={2}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Concise 1-2 sentence summary shown on project cards..."
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Full Description
              </label>
              <textarea
                rows={5}
                value={fullDescription}
                onChange={(e) => setFullDescription(e.target.value)}
                placeholder="Detailed overview, themes, eligibility, and highlights..."
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Instructions & Guidelines
              </label>
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Reporting time, dress code, submission rules, or prerequisites..."
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>
          </div>
        </section>

        {/* Cover Image */}
        <section className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-6 shadow-sm">
          <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
            2. Cover Visual (Cloudinary)
          </h2>
          <div className="mt-4 grid items-center gap-6 sm:grid-cols-12">
            <div className="space-y-3 sm:col-span-7">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C6A15B] px-5 py-2.5 text-xs font-semibold text-[#211A1C] hover:bg-[#D8C49A]">
                <Upload className="h-4 w-4" />
                {uploadPct !== null ? `Uploading ${uploadPct}%...` : 'Upload Cover Image'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="sr-only"
                />
              </label>
              <div>
                <label className="block text-xs text-[#D8C49A]/75">Or paste image URL</label>
                <input
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://res.cloudinary.com/..."
                  className="mt-1 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2 text-xs text-[#E9DFC9]"
                />
              </div>
            </div>
            <div className="sm:col-span-5">
              {coverImage ? (
                <img
                  src={coverImage}
                  alt="Cover preview"
                  className="aspect-[16/10] w-full rounded-xl border border-[#C6A15B]/30 object-cover"
                />
              ) : (
                <div className="flex aspect-[16/10] items-center justify-center rounded-xl border border-dashed border-[#C6A15B]/30 bg-[#211A1C] text-xs text-[#D8C49A]/50">
                  No cover image uploaded
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Event & Registration Logistics */}
        <section className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-6 shadow-sm">
          <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
            3. Event & Registration Windows
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Event Date
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Venue
              </label>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="e.g., Main Auditorium, Consortium Campus"
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Registration Start Date
              </label>
              <input
                type="date"
                value={registrationStartDate}
                onChange={(e) => setRegistrationStartDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Registration Deadline
              </label>
              <input
                type="date"
                value={registrationDeadline}
                onChange={(e) => setRegistrationDeadline(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Max Participants (0 = Unlimited)
              </label>
              <input
                type="number"
                min={0}
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <input
              id="reg-enabled"
              type="checkbox"
              checked={registrationEnabled}
              onChange={(e) => setRegistrationEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#C6A15B]"
            />
            <label htmlFor="reg-enabled" className="text-sm font-medium text-[#E9DFC9]">
              Enable online registration for this project
            </label>
          </div>
        </section>

        {/* Dynamic Registration Field Builder */}
        <section className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-6 shadow-sm">
          <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
            4. Dynamic Registration Form Builder
          </h2>
          <p className="mt-1 text-xs text-[#E9DFC9]/70">
            Customize fields collected when participants register for this specific project.
          </p>
          <div className="mt-5">
            <RegistrationFieldBuilder
              fields={registrationFields}
              onChange={setRegistrationFields}
            />
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => submitWithStatus('draft')}
            className="rounded-full border border-[#C6A15B]/50 px-6 py-3 text-sm font-semibold text-[#D8C49A] hover:bg-[#541B2B]"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => submitWithStatus('published')}
            className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-7 py-3 text-sm font-semibold text-[#211A1C] shadow-md hover:bg-[#D8C49A]"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save & Publish Project'}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}
