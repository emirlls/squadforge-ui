/**
 * Permission names defined by the API (SquadForge.Domain.Shared/Permissions). The granted set comes from
 * /api/abp/application-configuration (auth.grantedPolicies); the API enforces them on every endpoint and the
 * UI uses them to hide what the user cannot do.
 */
const feature = <const T extends string>(group: T) => ({
  Default: `SquadForge.${group}.Default`,
  Create: `SquadForge.${group}.Create`,
  Update: `SquadForge.${group}.Update`,
  Delete: `SquadForge.${group}.Delete`,
}) as const;

export const TeamPermissions = {
  ...feature('Teams'),
  ManageMembers: 'SquadForge.Teams.ManageMembers',
  ViewAll: 'SquadForge.Teams.ViewAll',
} as const;

export const TeamInvitationPermissions = {
  Default: 'SquadForge.TeamInvitations.Default',
  Create: 'SquadForge.TeamInvitations.Create',
  Delete: 'SquadForge.TeamInvitations.Delete',
  Accept: 'SquadForge.TeamInvitations.Accept',
} as const;

export const LineupPermissions = {
  ...feature('Lineups'),
  Suggest: 'SquadForge.Lineups.Suggest',
} as const;

export const PollPermissions = {
  Default: 'SquadForge.Polls.Default',
  Create: 'SquadForge.Polls.Create',
  Vote: 'SquadForge.Polls.Vote',
  Manage: 'SquadForge.Polls.Manage',
} as const;

export const MatchPermissions = {
  Default: 'SquadForge.Matches.Default',
  Create: 'SquadForge.Matches.Create',
  Accept: 'SquadForge.Matches.Accept',
  Update: 'SquadForge.Matches.Update',
  Result: 'SquadForge.Matches.Result',
  Cancel: 'SquadForge.Matches.Cancel',
} as const;

export const StatisticsPermissions = {
  Default: 'SquadForge.Statistics.Default',
} as const;

/** "Who is coming?" polls; opening and managing one also needs the head coach role (the API checks both). */
export const AttendancePollPermissions = {
  Default: 'SquadForge.AttendancePolls.Default',
  Create: 'SquadForge.AttendancePolls.Create',
  Respond: 'SquadForge.AttendancePolls.Respond',
  Manage: 'SquadForge.AttendancePolls.Manage',
} as const;

/** Score predictions; every member of a team playing the match may predict, and only teammates see them. */
export const ScorePredictionPermissions = {
  Default: 'SquadForge.ScorePredictions.Default',
  Predict: 'SquadForge.ScorePredictions.Predict',
} as const;

/**
 * The open board ("İlan panosu"): following it and applying (every player); publishing listings and deciding on
 * applications also needs the team's head coach role (the API checks both).
 */
export const BoardPermissions = {
  Default: 'SquadForge.Board.Default',
  Apply: 'SquadForge.Board.Apply',
  Manage: 'SquadForge.Board.Manage',
} as const;

/** The user's own photo; every player has them, uploads also need the admin switch to be on. */
export const ProfilePhotoPermissions = {
  Default: 'SquadForge.ProfilePhotos.Default',
  Update: 'SquadForge.ProfilePhotos.Update',
} as const;

/** Platform-wide feature switches; only the admin role has them. */
export const FeatureSettingPermissions = {
  Default: 'SquadForge.FeatureSettings.Default',
  Update: 'SquadForge.FeatureSettings.Update',
} as const;

/** ABP Identity module permissions (users, roles and their permission grants); only the admin role has them. */
export const IdentityPermissions = {
  Users: {
    Default: 'AbpIdentity.Users',
    Create: 'AbpIdentity.Users.Create',
    Update: 'AbpIdentity.Users.Update',
    ManageRoles: 'AbpIdentity.Users.Update.ManageRoles',
    Delete: 'AbpIdentity.Users.Delete',
    ManagePermissions: 'AbpIdentity.Users.ManagePermissions',
  },
  Roles: {
    Default: 'AbpIdentity.Roles',
    Create: 'AbpIdentity.Roles.Create',
    Update: 'AbpIdentity.Roles.Update',
    Delete: 'AbpIdentity.Roles.Delete',
    ManagePermissions: 'AbpIdentity.Roles.ManagePermissions',
  },
} as const;

type PermissionsOf<T> = T[keyof T];

export type PermissionName =
  | PermissionsOf<typeof TeamPermissions>
  | PermissionsOf<typeof TeamInvitationPermissions>
  | PermissionsOf<typeof LineupPermissions>
  | PermissionsOf<typeof PollPermissions>
  | PermissionsOf<typeof MatchPermissions>
  | PermissionsOf<typeof StatisticsPermissions>
  | PermissionsOf<typeof AttendancePollPermissions>
  | PermissionsOf<typeof ScorePredictionPermissions>
  | PermissionsOf<typeof BoardPermissions>
  | PermissionsOf<typeof ProfilePhotoPermissions>
  | PermissionsOf<typeof FeatureSettingPermissions>
  | PermissionsOf<typeof IdentityPermissions.Users>
  | PermissionsOf<typeof IdentityPermissions.Roles>;
