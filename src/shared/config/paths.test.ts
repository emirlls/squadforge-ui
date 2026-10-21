import { describe, expect, it } from 'vitest';
import { loginWithReturn, safeReturnUrl } from './paths';

describe('return urls', () => {
  it('keeps in-app paths', () => {
    expect(safeReturnUrl('/teams/1/polls?x=1')).toBe('/teams/1/polls?x=1');
  });

  it('rejects anything that could leave the app (open redirect)', () => {
    expect(safeReturnUrl('https://evil.example')).toBe('/');
    expect(safeReturnUrl('//evil.example')).toBe('/');
    expect(safeReturnUrl(null)).toBe('/');
  });

  it('builds login and register links with the encoded target', () => {
    expect(loginWithReturn('/join/team/abc')).toBe('/login?returnUrl=%2Fjoin%2Fteam%2Fabc');
    expect(loginWithReturn('/join/team/abc', 'register')).toBe('/register?returnUrl=%2Fjoin%2Fteam%2Fabc');
  });
});
