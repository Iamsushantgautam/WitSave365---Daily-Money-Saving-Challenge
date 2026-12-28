import { useState } from 'react';
import { CheckCircle2, Mail, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { APP_CONFIG } from '@/config/app';
import { ENV } from '@/config/env';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { PublicPageShell } from '@/features/public/components/PublicPageShell';
import { usePageMeta } from '@/utils/seo';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

const INQUIRY_TYPES = [
  { value: 'General Question', label: 'General Question' },
  { value: 'Feedback', label: 'Feedback' },
  { value: 'Bug Report', label: 'Bug Report' },
  { value: 'Feature Request', label: 'Feature Request' },
];

const ALLOWED_INQUIRY_VALUES = new Set(INQUIRY_TYPES.map((item) => item.value));

type ContactFieldErrors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactPage() {
  usePageMeta({
    title: `Contact — ${APP_CONFIG.name} | ${APP_CONFIG.parentBrand}`,
    description: `Reach ${APP_CONFIG.founder.name} and ${APP_CONFIG.parentBrand} for ${APP_CONFIG.name} support, bug reports, or feedback.`,
    path: '/contact',
  });

  const [inquiryType, setInquiryType] = useState('General Question');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});

  const clearFieldError = (field: keyof ContactFieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const resetForm = () => {
    setInquiryType('General Question');
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setBotcheck(false);
    setErrorMessage(null);
    setFieldErrors({});
    setSubmitted(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();
    const safeInquiryType = ALLOWED_INQUIRY_VALUES.has(inquiryType)
      ? inquiryType
      : 'General Question';

    const nextErrors: ContactFieldErrors = {};

    if (trimmedName.length < APP_CONFIG.minContactNameLength) {
      nextErrors.name = `Name must be at least ${APP_CONFIG.minContactNameLength} characters.`;
    } else if (trimmedName.length > APP_CONFIG.maxContactNameLength) {
      nextErrors.name = `Name must be ${APP_CONFIG.maxContactNameLength} characters or fewer.`;
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (trimmedEmail.length > APP_CONFIG.maxEmailLength) {
      nextErrors.email = `Email must be ${APP_CONFIG.maxEmailLength} characters or fewer.`;
    } else if (!EMAIL_RE.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (trimmedSubject.length > APP_CONFIG.maxContactSubjectLength) {
      nextErrors.subject = `Subject must be ${APP_CONFIG.maxContactSubjectLength} characters or fewer.`;
    }

    if (trimmedMessage.length < APP_CONFIG.minContactMessageLength) {
      nextErrors.message = `Message must be at least ${APP_CONFIG.minContactMessageLength} characters.`;
    } else if (trimmedMessage.length > APP_CONFIG.maxContactMessageLength) {
      nextErrors.message = `Message must be ${APP_CONFIG.maxContactMessageLength} characters or fewer.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setErrorMessage('Please fix the highlighted fields before sending.');
      return;
    }

    if (!ENV.web3FormsAccessKey) {
      setErrorMessage(
        'The contact form is not configured right now. Please email us directly instead.'
      );
      return;
    }

    setFieldErrors({});
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: ENV.web3FormsAccessKey,
          from_name: `${APP_CONFIG.name} Contact Form`,
          subject: trimmedSubject || `[${APP_CONFIG.name}] ${safeInquiryType} from ${trimmedName}`,
          inquiry_type: safeInquiryType,
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          botcheck,
        }),
      });

      const data = (await response.json()) as { success?: boolean; message?: string };

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to send your message right now.');
      }

      setSubmitted(true);
      toast.success('Your message has been sent.');
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Network error. Please check your connection and try again.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicPageShell
      eyebrow={APP_CONFIG.brandAttribution}
      title="Contact Us"
      description={`Questions, feedback, or bug reports for ${APP_CONFIG.name}.`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-8 lg:gap-12 items-start">
        <div className="space-y-4">
          <div className="flex items-start gap-3.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h2 className="text-[16px] font-semibold text-[var(--color-text)]">Email Support</h2>
              <a
                href={`mailto:${APP_CONFIG.supportEmail}`}
                className="text-[14px] font-medium text-[var(--color-primary)] hover:underline"
              >
                {APP_CONFIG.supportEmail}
              </a>
              <p className="text-[14px] text-[var(--color-text-secondary)]">
                For account help, feedback, privacy requests, or feature suggestions.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h2 className="text-[16px] font-semibold text-[var(--color-text)]">Security Note</h2>
              <p className="text-[14px] text-[var(--color-text-secondary)]">
                Never send passwords, bank account numbers, or UPI PINs in any email or message.{' '}
                {APP_CONFIG.name} never requests financial credentials.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-5 md:p-6">
          {submitted ? (
            <div className="py-6 text-center space-y-3" role="status">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-success-light)] text-[var(--color-success)]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
                Message sent successfully
              </h2>
              <p className="text-[14px] text-[var(--color-text-secondary)] max-w-md mx-auto">
                Thank you for reaching out about {APP_CONFIG.name}. We have received your message
                and will get back to you soon.
              </p>
              <div className="pt-2">
                <Button variant="outline" onClick={resetForm}>
                  Send another message
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
              {/* Web3Forms honeypot spam field */}
              <input
                type="checkbox"
                name="botcheck"
                checked={botcheck}
                onChange={(e) => setBotcheck(e.target.checked)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="sr-only"
              />

              <Select
                label="Message type"
                value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value)}
                options={INQUIRY_TYPES}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                  maxLength={APP_CONFIG.maxContactNameLength}
                  error={fieldErrors.name}
                  placeholder="Full name"
                  autoComplete="name"
                  required
                />
                <Input
                  label="Email address"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  maxLength={APP_CONFIG.maxEmailLength}
                  error={fieldErrors.email}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              <Input
                label="Subject (optional)"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  clearFieldError('subject');
                }}
                maxLength={APP_CONFIG.maxContactSubjectLength}
                error={fieldErrors.subject}
                placeholder="Brief summary of your message"
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="contact-message"
                  className="text-[14px] font-medium text-[var(--color-text)]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    clearFieldError('message');
                  }}
                  maxLength={APP_CONFIG.maxContactMessageLength}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? 'contact-message-error' : 'contact-message-count'}
                  placeholder="Write your message or feedback here..."
                  required
                  className={`w-full rounded-[8px] border bg-[var(--color-background)] px-3 py-2 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] resize-y ${
                    fieldErrors.message
                      ? 'border-[var(--color-danger)]'
                      : 'border-[var(--color-border)] focus:border-[var(--color-primary)]'
                  }`}
                />
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  {fieldErrors.message ? (
                    <p id="contact-message-error" role="alert" className="text-[var(--color-danger)]">
                      {fieldErrors.message}
                    </p>
                  ) : (
                    <span className="text-[var(--color-text-muted)]">
                      Minimum {APP_CONFIG.minContactMessageLength} characters
                    </span>
                  )}
                  <span
                    id="contact-message-count"
                    className="text-[var(--color-text-muted)] tabular-nums shrink-0"
                  >
                    {message.length}/{APP_CONFIG.maxContactMessageLength}
                  </span>
                </div>
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-[8px] border border-[var(--color-danger)] bg-[var(--color-danger-light)] px-3 py-2 text-[14px] text-[var(--color-danger)]"
                >
                  {errorMessage}
                </p>
              )}

              <Button type="submit" loading={submitting}>
                {submitting ? 'Sending...' : 'Send message'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </PublicPageShell>
  );
}
