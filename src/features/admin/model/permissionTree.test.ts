import { describe, expect, it } from 'vitest';
import type { PermissionGrant, PermissionList } from '../types';
import { changesOf, depthOf, initialSelection, isLocked, setAll, toggle } from './permissionTree';

const permission = (name: string, parentName: string | null, granted: PermissionGrant['grantedProviders'] = []): PermissionGrant => ({
  name,
  displayName: name,
  parentName,
  isGranted: granted.length > 0,
  allowedProviders: [],
  grantedProviders: granted,
});

const teams = [
  permission('Teams.Default', null, [{ providerName: 'R', providerKey: 'player' }]),
  permission('Teams.Create', 'Teams.Default', [{ providerName: 'R', providerKey: 'player' }]),
  permission('Teams.Update', 'Teams.Default'),
  permission('Teams.Update.Logo', 'Teams.Update'),
];

const list: PermissionList = { entityDisplayName: 'x', groups: [{ name: 'Teams', displayName: 'Teams', permissions: teams }] };

describe('permission tree', () => {
  it('computes nesting depth from parent names', () => {
    expect(teams.map((p) => depthOf(p, teams))).toEqual([0, 1, 1, 2]);
  });

  it('locks permissions granted by another provider (a user inheriting from a role)', () => {
    expect(isLocked(teams[0]!, 'U')).toBe(true);
    expect(isLocked(teams[0]!, 'R')).toBe(false);
  });

  it('grants parents along with a child', () => {
    const selection = toggle(new Set(), teams[3]!, teams, 'R', true);
    expect([...selection].sort()).toEqual(['Teams.Default', 'Teams.Update', 'Teams.Update.Logo']);
  });

  it('revokes children along with a parent but keeps locked ones', () => {
    const selection = toggle(new Set(teams.map((p) => p.name)), teams[0]!, teams, 'U', false);
    expect([...selection].sort()).toEqual(['Teams.Create', 'Teams.Default']);
  });

  it('sends only real changes', () => {
    const selection = setAll(initialSelection(list), teams, 'R', true);
    expect(changesOf(list, selection, 'R')).toEqual([
      { name: 'Teams.Update', isGranted: true },
      { name: 'Teams.Update.Logo', isGranted: true },
    ]);
    expect(changesOf(list, initialSelection(list), 'R')).toEqual([]);
  });
});
