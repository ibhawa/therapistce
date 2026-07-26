import { useState } from 'react';
import { Check, Crown, X, Zap, Rocket, EyeOff } from 'lucide-react';
import { PlanType } from '../../types';
import { backend } from '../../lib/backend';
import { useAuth } from '../../contexts/AuthContext';

interface Props {
  onClose: () => void;
}

const PERKS = [
  { icon: Zap, label: 'Unlimited swipes', desc: 'No daily limit on who you can like.' },
  { icon: Rocket, label: 'Boost your profile', desc: 'Get seen first by people nearby for 30 minutes.' },
  { icon: EyeOff, label: 'See who likes you', desc: "Skip the guessing — see your admirers instantly." },
];

const PLANS: { id: PlanType; label: string; price: string; sub: string; badge?: string }[] = [
  { id: 'monthly', label: 'Monthly', price: '$9.99', sub: 'billed monthly' },
  { id: 'annual', label: 'Annual', price: '$59.99', sub: '$5/mo · billed yearly', badge: 'Save 50%' },
];

export default function PaywallModal({ onClose }: Props) {
  const { authUser, profile, setProfile } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('annual');
  const [purchasing, setPurchasing] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handlePurchase() {
    if (!authUser) return;
    setPurchasing(true);
    try {
      // --- Simulated purchase flow -------------------------------------
      // Swap this call for a real Stripe Checkout session (Stripe Web SDK
      // `redirectToCheckout` / Payment Element) or a RevenueCat purchase
      // (`Purchases.purchasePackage`). On success, both providers should
      // ultimately confirm the entitlement server-side and the backend
      // should persist it the same way `purchaseSubscription` does here.
      const subscription = await backend.purchaseSubscription(authUser.id, selectedPlan);
      if (profile) {
        setProfile({ ...profile, isPremium: true, premiumUntil: subscription.currentPeriodEnd });
      }
      setSuccess(true);
      setTimeout(onClose, 1400);
    } finally {
      setPurchasing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 animate-fade-in sm:items-center sm:p-6">
      <div className="relative w-full max-w-md rounded-t-3xl bg-white p-6 pb-8 animate-slide-up sm:rounded-3xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-ink/5 text-ink/50"
          aria-label="Close"
        >
          <X size={16} />
        </button>

        {success ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Check size={32} />
            </div>
            <p className="text-lg font-bold">You're Premium!</p>
            <p className="text-sm text-ink/60">Enjoy unlimited swipes and profile boosts.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-coral-500 text-white">
                <Crown size={20} />
              </div>
              <h2 className="text-xl font-extrabold">Spark Premium</h2>
            </div>

            <div className="mt-5 space-y-3">
              {PERKS.map((perk) => (
                <div key={perk.label} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                    <perk.icon size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{perk.label}</p>
                    <p className="text-xs text-ink/50">{perk.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {PLANS.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`relative rounded-2xl border-2 p-4 text-left transition-colors ${
                    selectedPlan === plan.id ? 'border-coral-500 bg-coral-50' : 'border-ink/10'
                  }`}
                >
                  {plan.badge && (
                    <span className="absolute -top-2.5 right-3 rounded-full bg-coral-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      {plan.badge}
                    </span>
                  )}
                  <p className="text-xs font-semibold uppercase text-ink/50">{plan.label}</p>
                  <p className="mt-1 text-xl font-extrabold">{plan.price}</p>
                  <p className="text-xs text-ink/40">{plan.sub}</p>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handlePurchase}
              disabled={purchasing}
              className="btn-primary mt-6 w-full py-3.5 text-base"
            >
              {purchasing ? 'Processing…' : `Continue — ${PLANS.find((p) => p.id === selectedPlan)?.price}`}
            </button>
            <p className="mt-3 text-center text-[11px] text-ink/40">
              Simulated purchase for demo purposes. No payment is collected.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
