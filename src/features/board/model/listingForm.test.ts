import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';
import { PositionLine } from '@/shared/domain/enums';
import { toDateTimeLocalInput } from '@/shared/lib/datetime';
import { emptyListingForm, toListingInput, validateListingForm, type ListingFormState } from './listingForm';

const NOW = Date.parse('2026-10-23T12:00:00Z');
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

const input = (offsetMs: number) => toDateTimeLocalInput(new Date(NOW + offsetMs));

/** Returns the key, so the tests read which rule failed. */
const t = ((key: string) => key) as unknown as TFunction;

const form = (overrides: Partial<ListingFormState> = {}): ListingFormState => ({
  ...emptyListingForm('Oyuncu aranıyor'),
  ...overrides,
});

describe('validateListingForm', () => {
  it('accepts a listing without a game time', () => {
    expect(validateListingForm(form(), t, NOW)).toEqual({});
  });

  it('needs a title and keeps the texts within their limits', () => {
    expect(validateListingForm(form({ title: '  ' }), t, NOW).title).toBe('validation.required');
    expect(validateListingForm(form({ title: 'x'.repeat(129) }), t, NOW).title).toBe('validation.maxLength');
    expect(validateListingForm(form({ description: 'x'.repeat(1001) }), t, NOW).description).toBe(
      'validation.maxLength',
    );
    expect(validateListingForm(form({ location: 'x'.repeat(129) }), t, NOW).location).toBe(
      'validation.maxLength',
    );
  });

  it('takes a game time ahead and at most 60 days away', () => {
    expect(validateListingForm(form({ startsAt: input(2 * DAY) }), t, NOW)).toEqual({});
    expect(validateListingForm(form({ startsAt: input(-HOUR) }), t, NOW).startsAt).toBe('validation.future');
    expect(validateListingForm(form({ startsAt: input(61 * DAY) }), t, NOW).startsAt).toBe(
      'validation.maxDaysAhead',
    );
  });

  it('asks for 1 to 20 players', () => {
    expect(validateListingForm(form({ playersNeeded: 0 }), t, NOW).playersNeeded).toBe('validation.range');
    expect(validateListingForm(form({ playersNeeded: 21 }), t, NOW).playersNeeded).toBe('validation.range');
    expect(validateListingForm(form({ playersNeeded: 20 }), t, NOW)).toEqual({});
  });
});

describe('toListingInput', () => {
  it('sends empty fields as null', () => {
    expect(toListingInput(form({ title: ' Oyuncu aranıyor ', description: ' ', location: '' }))).toEqual({
      title: 'Oyuncu aranıyor',
      description: null,
      location: null,
      startsAt: null,
      playersNeeded: 1,
      wantedLine: null,
    });
  });

  it('sends the game time in UTC and the wanted line as a number', () => {
    expect(
      toListingInput(
        form({ startsAt: input(DAY), playersNeeded: 2, wantedLine: String(PositionLine.Goalkeeper) }),
      ),
    ).toMatchObject({ startsAt: new Date(NOW + DAY).toISOString(), playersNeeded: 2, wantedLine: 1 });
  });
});
