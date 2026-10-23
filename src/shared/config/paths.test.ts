import { describe, expect, it } from 'vitest';
import { loginWithReturn, paths, safeReturnUrl } from './paths';

describe('return urls', () => {
  it('keeps in-app paths', () => {
    expect(safeReturnUrl('/teams/1/polls?x=1')).toBe('/teams/1/polls?x=1');
  });

  it('rejects anything that could leave the app (open redirect)', () => {
    expect(safeReturnUrl('https://evil.example')).toBe('/');
    expect(safeReturnUrl('//evil.example')).toBe('/');
    expect(safeReturnUrl('/\\evil.example')).toBe('/');
    expect(safeReturnUrl('\\\\evil.example')).toBe('/');
    expect(safeReturnUrl('/\t/evil.example')).toBe('/');
    expect(safeReturnUrl('evil.example')).toBe('/');
    expect(safeReturnUrl('')).toBe('/');
    expect(safeReturnUrl(null)).toBe('/');
  });

  it('keeps the root and paths that merely contain a backslash later on', () => {
    expect(safeReturnUrl('/')).toBe('/');
    expect(safeReturnUrl('/teams/a\\b')).toBe('/teams/a\\b');
  });

  it('builds login and register links with the encoded target', () => {
    expect(loginWithReturn('/join/team/abc')).toBe('/login?returnUrl=%2Fjoin%2Fteam%2Fabc');
    expect(loginWithReturn('/join/team/abc', 'register')).toBe('/register?returnUrl=%2Fjoin%2Fteam%2Fabc');
  });
});

describe('team paths', () => {
  it('match the /teams/:teamId/attendance routes', () => {
    expect(paths.teamAttendance('t1')).toBe('/teams/t1/attendance');
    expect(paths.teamAttendancePoll('t1', 'p1')).toBe('/teams/t1/attendance/p1');
  });

  it('match the /teams/:teamId/predictions route', () => {
    expect(paths.teamPredictions('t1')).toBe('/teams/t1/predictions');
  });

  it('match the /teams/:teamId/board routes', () => {
    expect(paths.teamBoard('t1')).toBe('/teams/t1/board');
    expect(paths.teamBoardListing('t1', 'l1')).toBe('/teams/t1/board/l1');
  });
});

describe('board path', () => {
  it('matches the global /board route and opens its applications tab', () => {
    expect(paths.board).toBe('/board');
    expect(paths.myBoardApplications).toBe('/board?view=mine');
  });
});

describe('administration paths', () => {
  it('match the /admin routes', () => {
    expect(paths.adminUsers).toBe('/admin/users');
    expect(paths.adminRoles).toBe('/admin/roles');
    expect(paths.adminTeams).toBe('/admin/teams');
    expect(paths.adminSettings).toBe('/admin/settings');
  });
});
