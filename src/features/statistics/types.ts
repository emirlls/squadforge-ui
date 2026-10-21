import type { MatchParticipant, MatchTeam } from '@/features/matches/types';
import type { MatchAwardType, MatchOutcome, MatchStatus, PlayerPosition } from '@/shared/domain/enums';

export interface TeamRecord {
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  cleanSheets: number;
  points: number;
  winRate: number;
}

export interface PlayerStatistics {
  teamMemberId: string;
  displayName: string;
  shirtNumber: number | null;
  primaryPosition: PlayerPosition | null;
  overallRating: number;
  appearances: number;
  starts: number;
  awards: number;
  manOfTheMatchAwards: number;
  averageMatchRating: number | null;
  ratedMatches: number;
}

export interface AwardLeader {
  awardType: MatchAwardType;
  title: string;
  teamMemberId: string;
  displayName: string;
  count: number;
}

export interface TeamStatistics {
  teamId: string;
  teamName: string;
  record: TeamRecord;
  /** Most recent first. */
  form: MatchOutcome[];
  squadStrength: number;
  players: PlayerStatistics[];
  awardLeaders: AwardLeader[];
  generatedAt: string;
}

export interface AwardWinner {
  teamMemberId: string;
  displayName: string;
  voteCount: number;
}

export interface MatchAwardResult {
  pollId: string;
  questionId: string;
  awardType: MatchAwardType;
  title: string;
  totalVotes: number;
  winners: AwardWinner[];
}

export interface PlayerMatchRating {
  teamMemberId: string;
  displayName: string;
  averageScore: number;
  voteCount: number;
}

export interface TeamMatchStatistics {
  team: MatchTeam;
  outcome: MatchOutcome | null;
  teamStrength: number | null;
  teamSheet: MatchParticipant[];
  awards: MatchAwardResult[];
  playerRatings: PlayerMatchRating[];
  averageTeamRating: number | null;
}

export interface HeadToHead {
  played: number;
  homeTeamWins: number;
  awayTeamWins: number;
  draws: number;
}

export interface MatchStatistics {
  matchId: string;
  status: MatchStatus;
  homeScore: number | null;
  awayScore: number | null;
  home: TeamMatchStatistics;
  away: TeamMatchStatistics | null;
  headToHead: HeadToHead | null;
}
