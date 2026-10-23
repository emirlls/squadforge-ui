export const paths = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  confirmEmail: '/confirm-email',
  profile: '/profile',
  teams: '/teams',
  board: '/board',
  /** The board's "Başvurularım" tab. */
  myBoardApplications: '/board?view=mine',
  team: (teamId: string) => `/teams/${teamId}`,
  teamLineups: (teamId: string) => `/teams/${teamId}/lineups`,
  lineup: (teamId: string, lineupId: string) => `/teams/${teamId}/lineups/${lineupId}`,
  teamPolls: (teamId: string) => `/teams/${teamId}/polls`,
  poll: (teamId: string, pollId: string) => `/teams/${teamId}/polls/${pollId}`,
  teamMatches: (teamId: string) => `/teams/${teamId}/matches`,
  match: (teamId: string, matchId: string) => `/teams/${teamId}/matches/${matchId}`,
  teamAttendance: (teamId: string) => `/teams/${teamId}/attendance`,
  teamAttendancePoll: (teamId: string, pollId: string) => `/teams/${teamId}/attendance/${pollId}`,
  teamPredictions: (teamId: string) => `/teams/${teamId}/predictions`,
  teamBoard: (teamId: string) => `/teams/${teamId}/board`,
  teamBoardListing: (teamId: string, listingId: string) => `/teams/${teamId}/board/${listingId}`,
  teamStats: (teamId: string) => `/teams/${teamId}/stats`,
  teamSettings: (teamId: string) => `/teams/${teamId}/settings`,
  joinTeam: (token: string) => `/join/team/${token}`,
  joinMatch: (token: string) => `/join/match/${token}`,
  adminTeams: '/admin/teams',
  adminUsers: '/admin/users',
  adminRoles: '/admin/roles',
  adminSettings: '/admin/settings',
} as const;

/** Builds /login?returnUrl=… so the user comes back to where they were. */
export const loginWithReturn = (returnUrl: string, page: 'login' | 'register' = 'login') =>
  `${page === 'login' ? paths.login : paths.register}?returnUrl=${encodeURIComponent(returnUrl)}`;

/**
 * Only same-app relative paths are accepted as return targets. Browsers read "/\" like "//" (protocol-relative)
 * and drop tabs/newlines from URLs ("/\t/x" becomes "//x"), so both are rejected after the leading "/".
 */
export const safeReturnUrl = (value: string | null) =>
  value && /^\/(?![/\\])/.test(value) && !/[\t\n\r]/.test(value) ? value : paths.home;
