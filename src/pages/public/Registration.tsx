import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import type { Project, RegistrationField } from '../../types';
import { DEFAULT_REGISTRATION_FIELDS } from '../../utils/defaults';
import { getProjectCounter, getPublishedProjectBySlug } from '../../services/projects';
import { submitProjectRegistration } from '../../services/registrations';
import { formatDate } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicFooter } from '../../components/layout/PublicFooter';
import { PageLoader } from '../../components/common/LoadingSkeleton';
import { getRegistrationAvailability } from '../../components/public/ProjectsSection';

interface ConfirmationData {
  registrationNumber: string;
  name: string;
  email: string;
  mobile: string;
  sectionOrDepartment: string;
  customFields: Record<string, string | number>;
}

export function Registration() {
  const { slug } = useParams<{ slug: string }>();
  const toast = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationData | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const found = await getPublishedProjectBySlug(slug);
        if (!active) return;
        setProject(found);
        if (found) {
          const c = await getProjectCounter(found.id);
          if (active) setCount(c);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  const fields: RegistrationField[] =
    project?.registrationFields && project.registrationFields.length > 0
      ? project.registrationFields
      : DEFAULT_REGISTRATION_FIELDS;

  const updateValue = (name: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    for (const field of fields) {
      const val = (formValues[field.name] || '').trim();
      if (field.required && !val) {
        errors[field.name] = `${field.label} is required.`;
        continue;
      }
      if (val && field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        errors[field.name] = 'Please enter a valid email address.';
      }
      if (val && field.type === 'phone' && val.replace(/[^0-9]/g, '').length < 7) {
        errors[field.name] = 'Please enter a valid phone number.';
      }
      if (val && field.type === 'number' && Number.isNaN(Number(val))) {
        errors[field.name] = 'Please enter a valid number.';
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    setSubmitError('');

    if (!validate()) {
      toast.error('Please check the form', 'Fix the highlighted fields before submitting.');
      return;
    }

    const fullName = formValues.fullName || formValues.name || Object.values(formValues)[0] || '';
    const sectionOrDepartment =
      formValues.sectionOrDepartment || formValues.section || formValues.department || '';
    const mobile = formValues.mobile || formValues.phone || '';
    const email = formValues.email || '';

    const customFields: Record<string, string | number> = {};
    fields.forEach((f) => {
      const raw = (formValues[f.name] || '').trim();
      if (!raw) return;
      if (['fullName', 'sectionOrDepartment', 'mobile', 'email'].includes(f.name)) {
        return;
      }
      customFields[f.label] = f.type === 'number' ? Number(raw) : raw;
    });

    setSubmitting(true);
    try {
      const result = await submitProjectRegistration({
        project,
        name: fullName,
        sectionOrDepartment,
        mobile,
        email,
        customFields,
      });

      setConfirmation({
        registrationNumber: result.registrationNumber,
        name: fullName,
        email,
        mobile,
        sectionOrDepartment,
        customFields,
      });
      toast.success('Registration Confirmed', `Reference ID: ${result.registrationNumber}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit registration.';
      setSubmitError(msg);
      toast.error('Registration Failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#35101D]">
        <PublicNavbar forceSolid />
        <div className="pt-24">
          <PageLoader label="Preparing Registration Form..." />
        </div>
        <PublicFooter />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-[#35101D] text-[#E9DFC9]">
        <PublicNavbar forceSolid />
        <main className="mx-auto max-w-2xl px-4 pt-36 pb-24 text-center">
          <h1 className="font-display text-4xl font-semibold text-[#D8C49A]">Project Not Found</h1>
          <p className="mt-3 text-sm text-[#E9DFC9]/75">
            We could not find an active published project for this registration link.
          </p>
          <Link
            to="/#projects"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-6 py-3 text-sm font-semibold text-[#211A1C]"
          >
            <ArrowLeft className="h-4 w-4" />
            Explore Projects
          </Link>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const availability = getRegistrationAvailability(project, count);

  return (
    <div className="min-h-screen bg-[#211A1C] text-[#E9DFC9]">
      <PublicNavbar forceSolid />

      <main className="mx-auto max-w-4xl px-4 pt-28 pb-24 sm:px-6">
        <Link
          to={`/projects/${project.slug}`}
          className="no-print inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C6A15B] hover:text-[#D8C49A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Project Details
        </Link>

        {confirmation ? (
          <div className="mt-6 overflow-hidden rounded-3xl border border-[#C6A15B]/45 bg-[#35101D] shadow-2xl">
            <div className="border-b border-[#C6A15B]/25 bg-gradient-to-r from-[#541B2B] to-[#35101D] px-8 py-10 text-[#E9DFC9]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/50 bg-[#211A1C]/80 px-3.5 py-1 text-xs font-semibold text-[#C6A15B]">
                <CheckCircle2 className="h-4 w-4" />
                Registration Confirmed
              </div>
              <h1 className="mt-4 font-display text-4xl font-semibold text-[#D8C49A] sm:text-5xl">
                {project.title}
              </h1>
              <p className="mt-2 text-sm text-[#E9DFC9]/80">
                Keep your Registration Reference ID for event check-in.
              </p>
              <div className="mt-6 inline-block rounded-xl border border-[#C6A15B]/55 bg-[#211A1C] px-5 py-3">
                <span className="block text-[10px] uppercase tracking-[0.22em] text-[#C6A15B]">
                  Registration ID
                </span>
                <span className="font-mono-num text-2xl font-bold tracking-wider text-[#E9DFC9]">
                  {confirmation.registrationNumber}
                </span>
              </div>
            </div>

            <div className="p-8">
              <dl className="grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#D8C49A]/70">
                    Participant
                  </dt>
                  <dd className="mt-1 font-semibold text-[#E9DFC9]">{confirmation.name}</dd>
                </div>
                {confirmation.sectionOrDepartment && (
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#D8C49A]/70">
                      Section / Department
                    </dt>
                    <dd className="mt-1 font-semibold text-[#E9DFC9]">
                      {confirmation.sectionOrDepartment}
                    </dd>
                  </div>
                )}
                {confirmation.mobile && (
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#D8C49A]/70">Mobile</dt>
                    <dd className="font-mono-num mt-1 font-semibold text-[#E9DFC9]">
                      {confirmation.mobile}
                    </dd>
                  </div>
                )}
                {confirmation.email && (
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#D8C49A]/70">Email</dt>
                    <dd className="mt-1 font-semibold text-[#E9DFC9]">{confirmation.email}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#D8C49A]/70">
                    Event Date
                  </dt>
                  <dd className="mt-1 font-semibold text-[#E9DFC9]">
                    {formatDate(project.eventDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#D8C49A]/70">Venue</dt>
                  <dd className="mt-1 font-semibold text-[#E9DFC9]">{project.venue || 'TBA'}</dd>
                </div>
                {Object.entries(confirmation.customFields).map(([label, val]) => (
                  <div key={label}>
                    <dt className="text-xs uppercase tracking-wider text-[#D8C49A]/70">{label}</dt>
                    <dd className="mt-1 font-semibold text-[#E9DFC9]">{String(val)}</dd>
                  </div>
                ))}
              </dl>

              <div className="no-print mt-8 flex flex-wrap items-center gap-3 border-t border-[#C6A15B]/20 pt-6">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-6 py-3 text-sm font-semibold text-[#211A1C] transition hover:bg-[#D8C49A]"
                >
                  <Printer className="h-4 w-4" />
                  Print Confirmation Pass
                </button>
                <Link
                  to="/#projects"
                  className="rounded-full border border-[#C6A15B]/50 px-6 py-3 text-sm font-semibold text-[#D8C49A] transition hover:bg-[#541B2B]/50"
                >
                  Explore More Projects
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-3xl border border-[#C6A15B]/30 bg-[#35101D] shadow-2xl">
            <div className="border-b border-[#C6A15B]/20 bg-gradient-to-r from-[#541B2B] to-[#35101D] px-8 py-8 text-[#E9DFC9]">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
                CONSORTIUM 30 Registration
              </span>
              <h1 className="mt-2 font-display text-3xl font-semibold text-[#D8C49A] sm:text-4xl">
                {project.title}
              </h1>
              <div className="mt-4 flex flex-wrap gap-5 text-xs text-[#D8C49A]/85">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#C6A15B]" />
                  {formatDate(project.eventDate)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#C6A15B]" />
                  {project.venue || 'TBA'}
                </span>
              </div>
            </div>

            {!availability.open ? (
              <div className="p-10 text-center">
                <AlertCircle className="mx-auto h-10 w-10 text-[#C6A15B]" />
                <h2 className="mt-4 font-display text-3xl font-semibold text-[#D8C49A]">
                  {availability.label}
                </h2>
                <p className="mt-2 text-sm text-[#E9DFC9]/75">
                  Registrations are not currently open for this program.
                </p>
                <Link
                  to={`/projects/${project.slug}`}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-6 py-3 text-sm font-semibold text-[#211A1C]"
                >
                  Return to Project Page
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 p-8" noValidate>
                {submitError && (
                  <div className="flex items-start gap-3 rounded-xl border border-rose-400/40 bg-rose-950/60 p-4 text-sm text-rose-100">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
                    <p>{submitError}</p>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  {fields.map((field) => {
                    const value = formValues[field.name] || '';
                    const error = fieldErrors[field.name];
                    const fullSpan =
                      field.type === 'textarea' || field.type === 'radio' || field.name === 'address';

                    return (
                      <div key={field.id} className={fullSpan ? 'sm:col-span-2' : ''}>
                        <label
                          htmlFor={`reg-${field.id}`}
                          className="block text-xs font-semibold uppercase tracking-wider text-[#D8C49A]"
                        >
                          {field.label}
                          {field.required && <span className="ml-1 text-[#C6A15B]">*</span>}
                        </label>

                        {field.type === 'textarea' ? (
                          <textarea
                            id={`reg-${field.id}`}
                            rows={3}
                            value={value}
                            onChange={(e) => updateValue(field.name, e.target.value)}
                            placeholder={field.placeholder || ''}
                            className="mt-2 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-3 text-sm text-[#E9DFC9] placeholder:text-[#D8C49A]/40 focus:border-[#C6A15B] focus:outline-none"
                          />
                        ) : field.type === 'dropdown' ? (
                          <select
                            id={`reg-${field.id}`}
                            value={value}
                            onChange={(e) => updateValue(field.name, e.target.value)}
                            className="mt-2 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-3 text-sm text-[#E9DFC9] focus:border-[#C6A15B] focus:outline-none"
                          >
                            <option value="">Select an option...</option>
                            {(field.options || []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : field.type === 'radio' ? (
                          <div className="mt-2.5 flex flex-wrap gap-3">
                            {(field.options || []).map((opt) => (
                              <label
                                key={opt}
                                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                                  value === opt
                                    ? 'border-[#C6A15B] bg-[#C6A15B] font-semibold text-[#211A1C]'
                                    : 'border-[#92764B]/45 bg-[#211A1C] text-[#D8C49A]'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={field.name}
                                  value={opt}
                                  checked={value === opt}
                                  onChange={(e) => updateValue(field.name, e.target.value)}
                                  className="sr-only"
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                        ) : (
                          <input
                            id={`reg-${field.id}`}
                            type={
                              field.type === 'phone'
                                ? 'tel'
                                : field.type === 'number'
                                  ? 'number'
                                  : field.type === 'email'
                                    ? 'email'
                                    : 'text'
                            }
                            value={value}
                            onChange={(e) => updateValue(field.name, e.target.value)}
                            placeholder={field.placeholder || ''}
                            className="mt-2 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-3 text-sm text-[#E9DFC9] placeholder:text-[#D8C49A]/40 focus:border-[#C6A15B] focus:outline-none"
                          />
                        )}

                        {error && <p className="mt-1.5 text-xs text-rose-300">{error}</p>}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-col items-start justify-between gap-4 border-t border-[#C6A15B]/20 pt-6 sm:flex-row sm:items-center">
                  <p className="inline-flex items-center gap-2 text-xs text-[#D8C49A]/80">
                    <ShieldCheck className="h-4 w-4 text-[#C6A15B]" />
                    Duplicate registrations for the same project are automatically prevented.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C6A15B] px-8 py-3.5 text-sm font-semibold text-[#211A1C] shadow-md transition hover:bg-[#D8C49A] disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? 'Submitting Registration...' : 'Complete Registration'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
