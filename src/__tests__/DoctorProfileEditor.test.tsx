import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import DoctorProfileEditor, {
  DOCTOR_BIO_MAX_LENGTH,
  DOCTOR_MAX_FEE_XLM,
  DOCTOR_MAX_LANGUAGES,
  parseLanguages,
  validateDoctorProfile,
  type DoctorProfileDraft,
} from '@/components/doctor/DoctorProfileEditor';

const validDraft: DoctorProfileDraft = {
  bio: 'Cardiologist with 10 years of experience.',
  feeXlm: 25,
  languages: ['English', 'French'],
  videoEnabled: true,
};

describe('validateDoctorProfile', () => {
  it('accepts a valid draft', () => {
    expect(validateDoctorProfile(validDraft)).toEqual({});
  });

  it('rejects a bio longer than the maximum', () => {
    const errors = validateDoctorProfile({ ...validDraft, bio: 'x'.repeat(DOCTOR_BIO_MAX_LENGTH + 1) });
    expect(errors.bio).toBeDefined();
  });

  it('rejects negative, non-numeric and excessive fees', () => {
    expect(validateDoctorProfile({ ...validDraft, feeXlm: -1 }).feeXlm).toBeDefined();
    expect(validateDoctorProfile({ ...validDraft, feeXlm: Number.NaN }).feeXlm).toBeDefined();
    expect(validateDoctorProfile({ ...validDraft, feeXlm: DOCTOR_MAX_FEE_XLM + 1 }).feeXlm).toBeDefined();
  });

  it('accepts a zero fee and the maximum fee', () => {
    expect(validateDoctorProfile({ ...validDraft, feeXlm: 0 }).feeXlm).toBeUndefined();
    expect(validateDoctorProfile({ ...validDraft, feeXlm: DOCTOR_MAX_FEE_XLM }).feeXlm).toBeUndefined();
  });

  it('requires at least one language and rejects duplicates and too many entries', () => {
    expect(validateDoctorProfile({ ...validDraft, languages: [] }).languages).toBeDefined();
    expect(validateDoctorProfile({ ...validDraft, languages: ['English', ' english '] }).languages).toBeDefined();
    const many = Array.from({ length: DOCTOR_MAX_LANGUAGES + 1 }, (_, i) => `Lang${i}`);
    expect(validateDoctorProfile({ ...validDraft, languages: many }).languages).toBeDefined();
  });
});

describe('parseLanguages', () => {
  it('splits on commas and drops empty entries', () => {
    expect(parseLanguages(' English, French ,, ')).toEqual(['English', 'French']);
  });
});

describe('DoctorProfileEditor component', () => {
  it('shows the verified badge only when the server reports board verification', () => {
    const { rerender } = render(
      <DoctorProfileEditor displayName="Dr Smith" initial={validDraft} boardVerified={false} onSave={jest.fn()} />,
    );
    expect(screen.queryByText('Verified medical board')).not.toBeInTheDocument();

    rerender(<DoctorProfileEditor displayName="Dr Smith" initial={validDraft} boardVerified onSave={jest.fn()} />);
    expect(screen.getByText('Verified medical board')).toBeInTheDocument();
  });

  it('shows a validation error and does not save when languages are empty', () => {
    const onSave = jest.fn();
    render(<DoctorProfileEditor displayName="Dr Smith" initial={validDraft} boardVerified={false} onSave={onSave} />);

    fireEvent.change(screen.getByLabelText('Languages'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save profile' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Add at least one language.');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves the parsed draft when the form is valid', () => {
    const onSave = jest.fn();
    render(<DoctorProfileEditor displayName="Dr Smith" initial={validDraft} boardVerified={false} onSave={onSave} />);

    fireEvent.change(screen.getByLabelText('Languages'), { target: { value: 'English, Spanish' } });
    fireEvent.click(screen.getByLabelText('Video consultations'));
    fireEvent.click(screen.getByRole('button', { name: 'Save profile' }));

    expect(onSave).toHaveBeenCalledWith({
      bio: validDraft.bio,
      feeXlm: 25,
      languages: ['English', 'Spanish'],
      videoEnabled: false,
    });
  });
});
