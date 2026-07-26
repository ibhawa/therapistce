import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useGeolocation } from '../../hooks/useGeolocation';
import { backend } from '../../lib/backend';
import { Gender, OnboardingData, Preference, Profile } from '../../types';
import { encodeGeohash } from '../../lib/geohash';
import ProgressBar from '../ui/ProgressBar';
import AuthStep from './steps/AuthStep';
import NameStep from './steps/NameStep';
import BirthdateStep from './steps/BirthdateStep';
import GenderStep from './steps/GenderStep';
import PreferenceStep from './steps/PreferenceStep';
import BioStep from './steps/BioStep';
import PhotosStep from './steps/PhotosStep';

const STEPS = ['auth', 'name', 'birthdate', 'gender', 'preference', 'bio', 'photos'] as const;
type Step = (typeof STEPS)[number];

export default function OnboardingFlow() {
  const { authUser, setProfile } = useAuth();
  const { requestLocation } = useGeolocation();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>(authUser ? 'name' : 'auth');
  const [data, setData] = useState<Partial<OnboardingData>>({
    fullName: '',
    birthdate: '',
    gender: null,
    preference: null,
    bio: '',
    photos: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [finishError, setFinishError] = useState<string | null>(null);

  const stepIndex = STEPS.indexOf(step);
  const totalSteps = STEPS.length - 1; // auth doesn't count toward progress once signed in

  function goTo(next: Step) {
    setStep(next);
  }

  async function handleFinish(photos: string[]) {
    if (!authUser) return;
    setSubmitting(true);
    setFinishError(null);
    try {
      const location = await requestLocation();

      const profile: Profile = {
        id: authUser.id,
        fullName: data.fullName ?? '',
        birthdate: data.birthdate ?? '',
        gender: (data.gender as Gender) ?? 'other',
        preference: (data.preference as Preference) ?? 'everyone',
        bio: data.bio ?? '',
        photos,
        lat: location?.lat ?? null,
        lng: location?.lng ?? null,
        geohash: location ? encodeGeohash(location.lat, location.lng, 7) : null,
        isPremium: false,
        premiumUntil: null,
        createdAt: new Date().toISOString(),
      };

      const saved = await backend.saveProfile(profile);
      setProfile(saved);
      navigate('/discover', { replace: true });
    } catch (err: any) {
      setFinishError(err.message ?? 'Could not save your profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-cloud px-6 py-10 sm:flex sm:items-center sm:justify-center">
      <div className="mx-auto w-full max-w-md">
        {step !== 'auth' && (
          <div className="mb-8">
            <ProgressBar step={stepIndex} total={totalSteps} />
          </div>
        )}

        {step === 'auth' && <AuthStep onAuthenticated={() => goTo('name')} />}

        {step === 'name' && (
          <NameStep
            initialValue={data.fullName ?? ''}
            onNext={(fullName) => {
              setData((d) => ({ ...d, fullName }));
              goTo('birthdate');
            }}
          />
        )}

        {step === 'birthdate' && (
          <BirthdateStep
            initialValue={data.birthdate ?? ''}
            onBack={() => goTo('name')}
            onNext={(birthdate) => {
              setData((d) => ({ ...d, birthdate }));
              goTo('gender');
            }}
          />
        )}

        {step === 'gender' && (
          <GenderStep
            initialValue={(data.gender as Gender) ?? null}
            onBack={() => goTo('birthdate')}
            onNext={(gender) => {
              setData((d) => ({ ...d, gender }));
              goTo('preference');
            }}
          />
        )}

        {step === 'preference' && (
          <PreferenceStep
            initialValue={(data.preference as Preference) ?? null}
            onBack={() => goTo('gender')}
            onNext={(preference) => {
              setData((d) => ({ ...d, preference }));
              goTo('bio');
            }}
          />
        )}

        {step === 'bio' && (
          <BioStep
            initialValue={data.bio ?? ''}
            onBack={() => goTo('preference')}
            onNext={(bio) => {
              setData((d) => ({ ...d, bio }));
              goTo('photos');
            }}
          />
        )}

        {step === 'photos' && authUser && (
          <PhotosStep
            userId={authUser.id}
            initialPhotos={data.photos ?? []}
            submitting={submitting}
            error={finishError}
            onBack={() => goTo('bio')}
            onFinish={handleFinish}
          />
        )}
      </div>
    </div>
  );
}
