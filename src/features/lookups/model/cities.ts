import type { City } from '../types';

const turkish = new Intl.Collator('tr');

/** The cities in Turkish alphabetical order (Ç after C, Ş after S, İ after I), whatever the UI language. */
export const sortCitiesByName = (cities: City[]): City[] =>
  [...cities].sort((a, b) => turkish.compare(a.name, b.name));
