import type { PermissionGrant, PermissionList, PermissionProviderName, PermissionUpdate } from '../types';

/**
 * Permission editor rules, the same as ABP's own permission modal:
 * - granting a permission also grants its parents, revoking one also revokes its children;
 * - a permission granted by another provider (a user's role) is shown granted and cannot be changed here.
 */
export const grantedByOthers = (permission: PermissionGrant, providerName: PermissionProviderName) =>
  permission.grantedProviders.filter((p) => p.providerName !== providerName);

export const isLocked = (permission: PermissionGrant, providerName: PermissionProviderName) =>
  grantedByOthers(permission, providerName).length > 0;

export const initialSelection = (list: PermissionList) =>
  new Set(list.groups.flatMap((g) => g.permissions.filter((p) => p.isGranted).map((p) => p.name)));

export const depthOf = (permission: PermissionGrant, permissions: PermissionGrant[]) => {
  const byName = new Map(permissions.map((p) => [p.name, p]));
  let depth = 0;
  let parent = permission.parentName ? byName.get(permission.parentName) : undefined;
  while (parent) {
    depth += 1;
    parent = parent.parentName ? byName.get(parent.parentName) : undefined;
  }
  return depth;
};

const ancestors = (name: string, permissions: PermissionGrant[]) => {
  const byName = new Map(permissions.map((p) => [p.name, p]));
  const result: string[] = [];
  let parent = byName.get(name)?.parentName;
  while (parent) {
    result.push(parent);
    parent = byName.get(parent)?.parentName;
  }
  return result;
};

const descendants = (name: string, permissions: PermissionGrant[]): string[] =>
  permissions.filter((p) => p.parentName === name).flatMap((child) => [child.name, ...descendants(child.name, permissions)]);

export const toggle = (
  selection: Set<string>,
  permission: PermissionGrant,
  permissions: PermissionGrant[],
  providerName: PermissionProviderName,
  granted: boolean,
) => {
  const next = new Set(selection);
  if (granted) {
    for (const name of [permission.name, ...ancestors(permission.name, permissions)]) next.add(name);
  } else {
    const locked = new Set(permissions.filter((p) => isLocked(p, providerName)).map((p) => p.name));
    for (const name of [permission.name, ...descendants(permission.name, permissions)]) {
      if (!locked.has(name)) next.delete(name);
    }
  }
  return next;
};

/** Grants or revokes every editable permission of a group (or of all groups). */
export const setAll = (
  selection: Set<string>,
  permissions: PermissionGrant[],
  providerName: PermissionProviderName,
  granted: boolean,
) => {
  const next = new Set(selection);
  for (const permission of permissions) {
    if (isLocked(permission, providerName)) continue;
    if (granted) next.add(permission.name);
    else next.delete(permission.name);
  }
  return next;
};

/** Only what actually changed is sent to the API. */
export const changesOf = (
  list: PermissionList,
  selection: Set<string>,
  providerName: PermissionProviderName,
): PermissionUpdate[] =>
  list.groups
    .flatMap((g) => g.permissions)
    .filter((p) => !isLocked(p, providerName) && selection.has(p.name) !== p.isGranted)
    .map((p) => ({ name: p.name, isGranted: selection.has(p.name) }));
