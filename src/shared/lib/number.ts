/** A whole number within min-max; anything that is not a finite number becomes the minimum. */
export const clampInteger = (value: number, min: number, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, Math.trunc(value))) : min;

/** What the user typed into a number box: digits only, empty as the minimum, kept within min-max. */
export const parseIntegerInput = (text: string, min: number, max: number) => {
  const digits = text.replace(/\D/g, '');
  return digits ? clampInteger(Number(digits), min, max) : min;
};
