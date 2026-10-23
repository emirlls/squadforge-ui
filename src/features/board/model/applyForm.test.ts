import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';
import { BoardApplicationStatus, PlayerPosition } from '@/shared/domain/enums';
import type { OwnBoardApplication } from '../types';
import { applyFormFrom, toApplyInput, validateApplyForm, type ApplyFormState } from './applyForm';

/** Returns the key, so the tests read which rule failed. */
const t = ((key: string) => key) as unknown as TFunction;

const form = (overrides: Partial<ApplyFormState> = {}): ApplyFormState => ({
  ...applyFormFrom(null, null),
  ...overrides,
});

describe('applyFormFrom', () => {
  it('starts a new application with the account phone and the card shared', () => {
    expect(applyFormFrom(null, ' 0532 123 45 67 ')).toEqual({
      age: '',
      position: '',
      message: '',
      contactPhone: '0532 123 45 67',
      sharesPlayerCard: true,
    });
    expect(applyFormFrom(null, null).contactPhone).toBe('');
  });

  it('opens an existing application as it was sent, even with the phone left out', () => {
    const sent: OwnBoardApplication = {
      id: 'a1',
      age: 27,
      position: PlayerPosition.Striker,
      message: 'Her cumartesi müsaitim',
      contactPhone: null,
      sharesPlayerCard: false,
      status: BoardApplicationStatus.Pending,
      creationTime: '2026-10-20T10:00:00Z',
      decidedAt: null,
    };
    expect(applyFormFrom(sent, '0532 123 45 67')).toEqual({
      age: '27',
      position: String(PlayerPosition.Striker),
      message: 'Her cumartesi müsaitim',
      contactPhone: '',
      sharesPlayerCard: false,
    });
  });
});

describe('validateApplyForm', () => {
  it('accepts an empty application', () => {
    expect(validateApplyForm(form(), t)).toEqual({});
  });

  it('checks the age range, the message length and the phone format', () => {
    expect(validateApplyForm(form({ age: '11' }), t).age).toBe('validation.range');
    expect(validateApplyForm(form({ age: '81' }), t).age).toBe('validation.range');
    expect(validateApplyForm(form({ age: '2a' }), t).age).toBe('validation.range');
    expect(validateApplyForm(form({ age: ' 30 ' }), t)).toEqual({});
    expect(validateApplyForm(form({ message: 'x'.repeat(501) }), t).message).toBe('validation.maxLength');
    expect(validateApplyForm(form({ contactPhone: 'ara beni' }), t).contactPhone).toBe('validation.phone');
    expect(validateApplyForm(form({ contactPhone: '123' }), t).contactPhone).toBe('validation.phone');
    expect(validateApplyForm(form({ contactPhone: '1'.repeat(33) }), t).contactPhone).toBe(
      'validation.maxLength',
    );
    expect(validateApplyForm(form({ contactPhone: '+90 (532) 123-4567' }), t)).toEqual({});
  });
});

describe('toApplyInput', () => {
  it('sends empty fields as null', () => {
    expect(toApplyInput(form({ contactPhone: '   ', message: '  ' }))).toEqual({
      age: null,
      position: null,
      message: null,
      contactPhone: null,
      sharesPlayerCard: true,
    });
  });

  it('trims the texts and converts the numbers', () => {
    expect(
      toApplyInput(
        form({
          age: ' 24 ',
          position: String(PlayerPosition.Goalkeeper),
          message: ' Kaleye geçerim ',
          contactPhone: '  0532 123 45 67 ',
          sharesPlayerCard: false,
        }),
      ),
    ).toEqual({
      age: 24,
      position: PlayerPosition.Goalkeeper,
      message: 'Kaleye geçerim',
      contactPhone: '0532 123 45 67',
      sharesPlayerCard: false,
    });
  });
});
