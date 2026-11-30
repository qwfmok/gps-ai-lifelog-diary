import type { Activity } from './activity';
import type { Place } from './location';

export type TimelineEventStatus =
  | 'CONFIRMED'
  | 'INFERRED'
  | 'UNCERTAIN'
  | 'EMPTY'
  | 'LOCATION';

export interface TimelineEvent {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  place: Place | null;
  placeCategory: string | null;
  activity: Activity | null;
  activityCandidates?: Activity[];
  confidence: number | null;
  status: TimelineEventStatus;
  userConfirmed: boolean;
  note: string | null;
  emotion: string | null;
  durationMinutes?: number;
  pointCount?: number;
}

export type TimelineLoadStatus =
  | 'loading'
  | 'success'
  | 'empty'
  | 'error'
  | 'auth-required'
  | 'configuration-error';
