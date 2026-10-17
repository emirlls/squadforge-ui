import type { PagedRequest } from '@/shared/api/types';
import type {
  MatchAwardType,
  PollPurpose,
  PollQuestionType,
  PollStatus,
  SkillAttribute,
} from '@/shared/domain/enums';

export interface PollQuestion {
  id: string;
  order: number;
  type: PollQuestionType;
  title: string;
  skillAttribute: SkillAttribute | null;
  awardType: MatchAwardType | null;
}

export interface PollCandidate {
  teamMemberId: string;
  displayName: string;
  shirtNumber: number | null;
}

export interface PollAnswer {
  questionId: string;
  candidateMemberId: string;
  score: number | null;
}

export interface Poll {
  id: string;
  teamId: string;
  matchId: string | null;
  purpose: PollPurpose;
  title: string;
  description: string | null;
  status: PollStatus;
  closesAt: string;
  closedAt: string | null;
  restrictVotingToCandidates: boolean;
  ballotCount: number;
  canVote: boolean;
  questions: PollQuestion[];
  candidates: PollCandidate[];
  myAnswers: PollAnswer[];
  creationTime: string;
}

export interface PollSummary {
  id: string;
  teamId: string;
  matchId: string | null;
  purpose: PollPurpose;
  title: string;
  status: PollStatus;
  closesAt: string;
  closedAt: string | null;
  questionCount: number;
  candidateCount: number;
  ballotCount: number;
  hasVoted: boolean;
  creationTime: string;
}

export interface PollCandidateResult {
  teamMemberId: string;
  displayName: string;
  voteCount: number;
  averageScore: number | null;
  rank: number;
  isWinner: boolean;
}

export interface PollQuestionResult {
  questionId: string;
  title: string;
  type: PollQuestionType;
  skillAttribute: SkillAttribute | null;
  awardType: MatchAwardType | null;
  candidates: PollCandidateResult[];
}

export interface PollResult {
  pollId: string;
  title: string;
  purpose: PollPurpose;
  status: PollStatus;
  ballotCount: number;
  closedAt: string | null;
  questions: PollQuestionResult[];
}

export interface PollListInput extends PagedRequest {
  status?: PollStatus;
  purpose?: PollPurpose;
  matchId?: string;
}

export interface SkillAssessmentPollCreateInput {
  title: string;
  description: string | null;
  closesAt: string;
  candidateMemberIds: string[];
  attributes: SkillAttribute[] | null;
  restrictVotingToCandidates: boolean;
}

export interface MatchReviewQuestionInput {
  type: PollQuestionType;
  awardType: MatchAwardType | null;
  title: string | null;
}

export interface MatchReviewPollCreateInput {
  title: string;
  description: string | null;
  closesAt: string;
  questions: MatchReviewQuestionInput[];
  candidateMemberIds: string[] | null;
  restrictVotingToCandidates: boolean;
}
