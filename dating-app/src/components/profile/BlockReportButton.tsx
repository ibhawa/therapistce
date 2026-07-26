import { useState } from 'react';
import { Flag } from 'lucide-react';
import { backend } from '../../lib/backend';
import { useAuth } from '../../contexts/AuthContext';

const REASONS = ['Inappropriate photos', 'Harassment', 'Fake profile', 'Spam or scam', 'Other'];

interface Props {
  targetUserId: string;
  targetName: string;
  onBlocked?: () => void;
  variant?: 'icon' | 'text';
}

export default function BlockReportButton({ targetUserId, targetName, onBlocked, variant = 'icon' }: Props) {
  const { authUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function confirmBlock() {
    if (!authUser) return;
    setSubmitting(true);
    try {
      await backend.blockAndUnmatch(authUser.id, targetUserId, reason ?? undefined);
      setOpen(false);
      onBlocked?.();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === 'icon'
            ? 'flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60'
            : 'flex items-center gap-2 text-sm font-semibold text-coral-600'
        }
        aria-label="Block and report"
      >
        <Flag size={variant === 'icon' ? 16 : 15} />
        {variant === 'text' && 'Block & report'}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 animate-fade-in sm:items-center sm:p-6">
          <div className="w-full max-w-sm rounded-t-3xl bg-white p-6 animate-slide-up sm:rounded-3xl">
            <h2 className="text-lg font-bold">Block &amp; report {targetName}?</h2>
            <p className="mt-1 text-sm text-ink/60">
              They won't be notified. This instantly ends your match and hides their profile from you permanently.
            </p>

            <div className="mt-4 space-y-2">
              {REASONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  className={`w-full rounded-xl border-2 px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                    reason === r ? 'border-coral-500 bg-coral-50 text-coral-700' : 'border-ink/10 text-ink/70'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setOpen(false)} className="btn-outline flex-1 py-3">
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmBlock}
                disabled={submitting}
                className="btn flex-1 bg-coral-500 py-3 text-white hover:bg-coral-600"
              >
                {submitting ? 'Blocking…' : 'Block & report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
