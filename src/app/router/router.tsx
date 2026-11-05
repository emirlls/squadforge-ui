import { lazy, Suspense, type ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import {
  AttendancePollPermissions,
  BoardPermissions,
  FeatureSettingPermissions,
  IdentityPermissions,
  LineupPermissions,
  MatchPermissions,
  PollPermissions,
  ScorePredictionPermissions,
  StatisticsPermissions,
  TeamPermissions,
} from '@/shared/domain/permissions';
import { PageLoader } from '@/shared/ui/Spinner';
import { AppShell } from '../layouts/AppShell';
import { AuthLayout } from '../layouts/AuthLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { RootLayout } from '../layouts/RootLayout';
import { NotFoundPage, RouteErrorPage } from '../pages/StatusPages';
import { AdminIndexRedirect } from './AdminIndexRedirect';
import { GuestOnly, RequireAuth, RequireAuthOrLanding, RequirePermission } from './guards';

/** Code-split page: each route downloads its own chunk on first visit. */
const page = (load: () => Promise<{ default: ComponentType }>) => {
  const Page = lazy(load);
  return (
    <Suspense fallback={<PageLoader />}>
      <Page />
    </Suspense>
  );
};

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: '/login', element: page(() => import('@/features/auth/pages/LoginPage')) },
              { path: '/register', element: page(() => import('@/features/auth/pages/RegisterPage')) },
              { path: '/forgot-password', element: page(() => import('@/features/auth/pages/ForgotPasswordPage')) },
              { path: '/reset-password', element: page(() => import('@/features/auth/pages/ResetPasswordPage')) },
            ],
          },
        ],
      },
      {
        // Opened from the emailed link, signed in or not (a signed-in user may be confirming a changed address).
        element: <AuthLayout />,
        children: [{ path: '/confirm-email', element: page(() => import('@/features/auth/pages/ConfirmEmailPage')) }],
      },
      {
        element: <PublicLayout />,
        children: [
          // Anonymous preview; joining asks the visitor to sign in first.
          { path: '/join/team/:token', element: page(() => import('@/features/invitations/pages/JoinTeamPage')) },
          {
            path: '/join/match/:token',
            element: (
              <RequireAuth>
                <RequirePermission permission={MatchPermissions.Default}>
                  {page(() => import('@/features/matches/pages/JoinMatchPage'))}
                </RequirePermission>
              </RequireAuth>
            ),
          },
        ],
      },
      {
        element: <RequireAuthOrLanding landing={page(() => import('@/features/landing/pages/LandingPage'))} />,
        children: [
          {
            element: <AppShell />,
            errorElement: <RouteErrorPage />,
            children: [
              { index: true, element: page(() => import('@/features/dashboard/pages/DashboardPage')) },
              { path: '/profile', element: page(() => import('@/features/auth/pages/ProfilePage')) },
              {
                path: '/teams',
                element: <RequirePermission permission={TeamPermissions.Default} />,
                children: [
                  { index: true, element: page(() => import('@/features/teams/pages/MyTeamsPage')) },
                  {
                    path: ':teamId',
                    element: page(() => import('@/features/teams/pages/TeamLayout')),
                    children: [
                      { index: true, element: page(() => import('@/features/teams/pages/SquadPage')) },
                      {
                        path: 'lineups',
                        element: <RequirePermission permission={LineupPermissions.Default} />,
                        children: [
                          { index: true, element: page(() => import('@/features/lineups/pages/LineupsPage')) },
                          { path: ':lineupId', element: page(() => import('@/features/lineups/pages/LineupEditorPage')) },
                        ],
                      },
                      {
                        path: 'polls',
                        element: <RequirePermission permission={PollPermissions.Default} />,
                        children: [
                          { index: true, element: page(() => import('@/features/polls/pages/PollsPage')) },
                          { path: ':pollId', element: page(() => import('@/features/polls/pages/PollDetailPage')) },
                        ],
                      },
                      {
                        path: 'matches',
                        element: <RequirePermission permission={MatchPermissions.Default} />,
                        children: [
                          { index: true, element: page(() => import('@/features/matches/pages/MatchesPage')) },
                          { path: ':matchId', element: page(() => import('@/features/matches/pages/MatchDetailPage')) },
                        ],
                      },
                      {
                        path: 'attendance',
                        element: <RequirePermission permission={AttendancePollPermissions.Default} />,
                        children: [
                          {
                            index: true,
                            element: page(() => import('@/features/attendance/pages/AttendancePage')),
                          },
                          {
                            path: ':pollId',
                            element: page(() => import('@/features/attendance/pages/AttendanceDetailPage')),
                          },
                        ],
                      },
                      {
                        path: 'predictions',
                        element: (
                          <RequirePermission permission={ScorePredictionPermissions.Default}>
                            {page(() => import('@/features/predictions/pages/PredictionsPage'))}
                          </RequirePermission>
                        ),
                      },
                      {
                        path: 'board',
                        element: <RequirePermission permission={BoardPermissions.Default} />,
                        children: [
                          { index: true, element: page(() => import('@/features/board/pages/TeamBoardPage')) },
                          {
                            path: ':listingId',
                            element: page(() => import('@/features/board/pages/BoardListingPage')),
                          },
                        ],
                      },
                      {
                        path: 'stats',
                        element: (
                          <RequirePermission permission={StatisticsPermissions.Default}>
                            {page(() => import('@/features/statistics/pages/TeamStatsPage'))}
                          </RequirePermission>
                        ),
                      },
                      {
                        path: 'settings',
                        element: (
                          <RequirePermission permission={TeamPermissions.Update}>
                            {page(() => import('@/features/teams/pages/TeamSettingsPage'))}
                          </RequirePermission>
                        ),
                      },
                    ],
                  },
                ],
              },
              {
                path: '/board',
                element: (
                  <RequirePermission permission={BoardPermissions.Default}>
                    {page(() => import('@/features/board/pages/BoardPage'))}
                  </RequirePermission>
                ),
              },
              {
                path: '/admin',
                children: [
                  { index: true, element: <AdminIndexRedirect /> },
                  {
                    path: 'users',
                    element: (
                      <RequirePermission permission={IdentityPermissions.Users.Default}>
                        {page(() => import('@/features/admin/pages/AdminUsersPage'))}
                      </RequirePermission>
                    ),
                  },
                  {
                    path: 'roles',
                    element: (
                      <RequirePermission permission={IdentityPermissions.Roles.Default}>
                        {page(() => import('@/features/admin/pages/AdminRolesPage'))}
                      </RequirePermission>
                    ),
                  },
                  {
                    path: 'teams',
                    element: (
                      <RequirePermission permission={TeamPermissions.ViewAll}>
                        {page(() => import('@/features/admin/pages/AdminTeamsPage'))}
                      </RequirePermission>
                    ),
                  },
                  {
                    path: 'settings',
                    element: (
                      <RequirePermission permission={FeatureSettingPermissions.Default}>
                        {page(() => import('@/features/admin/pages/AdminSettingsPage'))}
                      </RequirePermission>
                    ),
                  },
                ],
              },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
