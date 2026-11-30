import type { Activity, TimelineEvent } from '../../types';

export interface TimelineDataService {
  getTimelineByDate(date: string): Promise<TimelineEvent[]>;

  addNote(
    date: string,
    eventId: string,
    note: string,
  ): Promise<TimelineEvent>;

  confirmActivity?(
    date: string,
    eventId: string,
    activity: Activity,
  ): Promise<TimelineEvent>;
}