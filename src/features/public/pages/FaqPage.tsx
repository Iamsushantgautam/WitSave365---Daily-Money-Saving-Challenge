import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PublicPageShell } from '@/features/public/components/PublicPageShell';
import { usePageMeta } from '@/utils/seo';

const FAQS = [
  {
    q: 'Is WitSave365 a banking or payment app?',
    a: 'No. WitSave365 only tracks savings entries that you record manually. It never connects to your bank account, collects payments, or holds funds.',
  },
  {
    q: 'How is the 365-Day Money Saving Challenge calculated?',
    a: 'On Day 1 you save ₹1, Day 2 you save ₹2, increasing by ₹1 daily until Day 365 (₹365). Using the arithmetic series formula n/2 × (2a + (n-1)d), the total is exactly ₹66,795.',
  },
  {
    q: 'Can I pause a challenge or record partial savings?',
    a: 'Yes. You can pause and resume any challenge from the Challenges page, and you can record partial amounts, extra savings, or notes for any day without overwriting history.',
  },
  {
    q: 'Where is my data stored?',
    a: 'Your records are stored in Google Cloud Firestore under a WitSave365-specific namespace tied exclusively to your authenticated Firebase user ID, enforced by Firestore Security Rules.',
  },
  {
    q: 'Can I export or back up my savings history?',
    a: 'Yes. You can export individual challenges as CSV, Excel (.xlsx), or printable PDF reports, and export/import full JSON backups from Settings.',
  },
  {
    q: 'What happens when I delete my account?',
    a: 'WitSave365 deletes all of your challenges, daily savings entries, and preferences before removing your Firebase authentication account. Because a Firebase project may be shared across other apps, the confirmation dialog explains this clearly before deleting the login account.',
  },
];

const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
};

export function FaqPage() {
  usePageMeta({
    title: 'FAQ — WitSave365',
    description: 'Frequently asked questions about WitSave365 and the 365-day money saving challenge.',
    path: '/faq',
    jsonLd: FAQ_JSON_LD,
  });

  return (
    <PublicPageShell
      eyebrow="Support"
      title="Frequently asked questions"
      description="Clear answers about how WitSave365 works, privacy, and data ownership."
      actions={
        <Link to="/contact">
          <Button variant="outline">Contact support</Button>
        </Link>
      }
    >
      <div className="max-w-[820px] space-y-6">
        <div className="faq-list">
          {FAQS.map((item) => (
            <details key={item.q} className="faq-item">
              <summary className="faq-trigger">
                <span>{item.q}</span>
                <span className="faq-icon" aria-hidden="true">
                  <ChevronDown className="h-4 w-4" />
                </span>
              </summary>
              <p className="faq-answer">{item.a}</p>
            </details>
          ))}
        </div>

        <p className="text-[14px] text-[var(--color-text-secondary)]">
          Still have a question?{' '}
          <Link to="/contact" className="font-semibold text-[var(--color-primary)] hover:underline">
            Get in touch
          </Link>
          .
        </p>
      </div>
    </PublicPageShell>
  );
}
