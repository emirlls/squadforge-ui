import { describe, expect, it } from 'vitest';
import type { City } from '../types';
import { sortCitiesByName } from './cities';

const city = (code: number, name: string): City => ({ code, name, latitude: 0, longitude: 0 });

describe('sortCitiesByName', () => {
  it('follows the Turkish alphabet, where Ş comes after every S and Ç after every C', () => {
    const cities = [
      city(73, 'Şırnak'),
      city(58, 'Sivas'),
      city(63, 'Şanlıurfa'),
      city(55, 'Samsun'),
      city(18, 'Çankırı'),
      city(20, 'Denizli'),
      city(16, 'Bursa'),
    ];
    expect(sortCitiesByName(cities).map((c) => c.name)).toEqual([
      'Bursa',
      'Çankırı',
      'Denizli',
      'Samsun',
      'Sivas',
      'Şanlıurfa',
      'Şırnak',
    ]);
  });

  it('puts the dotless I before the dotted İ and leaves the input untouched', () => {
    const cities = [city(35, 'İzmir'), city(76, 'Iğdır'), city(34, 'İstanbul'), city(32, 'Isparta')];
    expect(sortCitiesByName(cities).map((c) => c.code)).toEqual([76, 32, 34, 35]);
    expect(cities.map((c) => c.code)).toEqual([35, 76, 34, 32]);
  });
});
