import type { TimelineEvent } from '../../types';
import type { TimelineApiItem, TimelineApiNote } from './TimelineApiTypes';

const koreanTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Seoul',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function mapTimelineApiItem(
  item: TimelineApiItem,
  date: string,
  notes: TimelineApiNote[],
): TimelineEvent {
  const noteText = notes
    .filter((note) => note.anchor_location_id === item.id)
    .map((note) => note.note)
    .join('\n\n');

  return {
    id: item.id,
    date,
    startTime: koreanTimeFormatter.format(new Date(item.started_at)),
    endTime: koreanTimeFormatter.format(new Date(item.ended_at)),
    place: {
      id: item.id,
      name: item.address ?? '주소 정보 없음',
      category: '',
      address: item.address ?? '',
      latitude: item.latitude,
      longitude: item.longitude,
    },
    placeCategory: null,
    activity: item.confirmed_activity
      ? {
          id: `confirmed-${item.id}`,
          name: item.confirmed_activity,
          category: '사용자 확인',
          source: 'USER',
          confidence: 1,
        }
      : null,

    activityCandidates: (item.activity_candidates ?? []).map(
      (candidate, index) => ({
        id: `candidate-${item.id}-${index}`,
        name: candidate.name,
        category: '장소 기반 추천',
        source: 'INFERRED',
        confidence: candidate.confidence,
      }),
    ),

    confidence: null,
    status: item.confirmed_activity ? 'CONFIRMED' : 'UNCERTAIN',
    userConfirmed: Boolean(item.confirmed_activity),
    note: noteText || null,
    emotion: null,
    durationMinutes: item.duration_minutes,
    pointCount: item.point_count,
  };
}
