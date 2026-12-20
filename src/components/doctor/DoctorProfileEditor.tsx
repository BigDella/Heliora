'use client';

import { useState, type FormEvent } from 'react';

export interface DoctorProfileDraft {
  bio: string;
  feeXlm: number;
  languages: string[];
  videoEnabled: boolean;
}

export type DoctorProfileErrors = Partial<Record<'bio' | 'feeXlm' | 'languages', string>>;

export const DOCTOR_BIO_MAX_LENGTH = 500;
export const DOCTOR_MAX_LANGUAGES = 10;
export const DOCTOR_MAX_FEE_XLM = 10000;

/** Splits a comma-separated language field into trimmed, non-empty entries. */
export function parseLanguages(text: string): string[] {
  return text
    .split(',')
    .map((language) => language.trim())
    .filter((language) => language.length > 0);
}

/** Validates a doctor profile draft. Returns an empty object when the draft is valid. */
export function validateDoctorProfile(draft: DoctorProfileDraft): DoctorProfileErrors {
  const errors: DoctorProfileErrors = {};

  if (draft.bio.trim().length > DOCTOR_BIO_MAX_LENGTH) {
    errors.bio = `Bio must be ${DOCTOR_BIO_MAX_LENGTH} characters or fewer.`;
  }

  if (!Number.isFinite(draft.feeXlm) || draft.feeXlm < 0 || draft.feeXlm > DOCTOR_MAX_FEE_XLM) {
    errors.feeXlm = `Fee must be between 0 and ${DOCTOR_MAX_FEE_XLM} XLM.`;
  }

  const languages = draft.languages.map((language) => language.trim()).filter((language) => language.length > 0);
  if (languages.length === 0) {
    errors.languages = 'Add at least one language.';
  } else if (languages.length > DOCTOR_MAX_LANGUAGES) {
    errors.languages = `Add no more than ${DOCTOR_MAX_LANGUAGES} languages.`;
  } else if (new Set(languages.map((language) => language.toLowerCase())).size !== languages.length) {
    errors.languages = 'Languages must be unique.';
  }

  return errors;
}

interface DoctorProfileEditorProps {
  displayName: string;
  initial: DoctorProfileDraft;
  /**
   * Verification status must come from the server (medical board registry record).
   * This component only renders it; it does not decide it.
   */
  boardVerified: boolean;
  onSave: (draft: DoctorProfileDraft) => void;
}

export default function DoctorProfileEditor({ displayName, initial, boardVerified, onSave }: DoctorProfileEditorProps) {
  const [bio, setBio] = useState(initial.bio);
  const [feeXlm, setFeeXlm] = useState(String(initial.feeXlm));
  const [languagesText, setLanguagesText] = useState(initial.languages.join(', '));
  const [videoEnabled, setVideoEnabled] = useState(initial.videoEnabled);
  const [errors, setErrors] = useState<DoctorProfileErrors>({});

  const buildDraft = (): DoctorProfileDraft => ({
    bio,
    feeXlm: feeXlm.trim() === '' ? Number.NaN : Number(feeXlm),
    languages: parseLanguages(languagesText),
    videoEnabled,
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const draft = buildDraft();
    const found = validateDoctorProfile(draft);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      onSave(draft);
    }
  };

  const preview = buildDraft();

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="doctor-profile-bio" className="block text-xs text-text-2">Bio</label>
          <textarea
            id="doctor-profile-bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
            className="w-full rounded-[8px] p-2 text-sm"
          />
          {errors.bio && <p role="alert" className="text-xs text-red-400 mt-1">{errors.bio}</p>}
        </div>

        <div>
          <label htmlFor="doctor-profile-fee" className="block text-xs text-text-2">Consultation fee (XLM)</label>
          <input
            id="doctor-profile-fee"
            type="number"
            min={0}
            max={DOCTOR_MAX_FEE_XLM}
            value={feeXlm}
            onChange={(e) => setFeeXlm(e.target.value)}
            className="w-full rounded-[8px] p-2 text-sm"
          />
          {errors.feeXlm && <p role="alert" className="text-xs text-red-400 mt-1">{errors.feeXlm}</p>}
        </div>

        <div>
          <label htmlFor="doctor-profile-languages" className="block text-xs text-text-2">Languages</label>
          <input
            id="doctor-profile-languages"
            type="text"
            value={languagesText}
            onChange={(e) => setLanguagesText(e.target.value)}
            placeholder="English, French"
            className="w-full rounded-[8px] p-2 text-sm"
          />
          {errors.languages && <p role="alert" className="text-xs text-red-400 mt-1">{errors.languages}</p>}
        </div>

        <label className="flex items-center justify-between text-xs text-text-2">
          <span>Video consultations</span>
          <input type="checkbox" checked={videoEnabled} onChange={(e) => setVideoEnabled(e.target.checked)} />
        </label>

        <button type="submit" className="rounded-[8px] px-4 py-2 text-sm font-semibold">Save profile</button>
      </form>

      <section aria-label="Public booking card preview" className="rounded-[14px] p-5" style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,.07)' }}>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-text-1">{displayName}</h3>
          {boardVerified && (
            <span className="text-2xs rounded-full px-2 py-0.5" style={{ background: 'var(--bg-inset)' }}>Verified medical board</span>
          )}
        </div>
        <p className="text-xs text-text-3 mt-2 whitespace-pre-line">{preview.bio || 'No bio yet.'}</p>
        <p className="text-xs text-text-2 mt-3">Fee: {Number.isFinite(preview.feeXlm) ? `${preview.feeXlm} XLM` : 'not set'}</p>
        <p className="text-xs text-text-2 mt-1">Languages: {preview.languages.length > 0 ? preview.languages.join(', ') : 'none'}</p>
        <p className="text-xs text-text-2 mt-1">Video: {videoEnabled ? 'available' : 'not offered'}</p>
      </section>
    </div>
  );
}
