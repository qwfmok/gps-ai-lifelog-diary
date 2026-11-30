import { useCallback, useEffect, useState } from 'react';
import type { Activity, TimelineEvent } from '../types';
import { services, timelineDataSource } from '../services';

type CandidateLoadStatus = 'loading' | 'success' | 'empty' | 'error';

interface CandidateState {
  status: CandidateLoadStatus;
  candidates: Activity[];
}

interface UseActivityCandidatesResult extends CandidateState {
  retry: () => void;
}

export function useActivityCandidates(
  event: TimelineEvent,
): UseActivityCandidatesResult {
  const [state, setState] = useState<CandidateState>({
    status: 'loading',
    candidates: [],
  });
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  useEffect(() => {
    let active = true;

    setState({
      status: 'loading',
      candidates: [],
    });

    const request = timelineDataSource === 'mock'
      ? services.activity.getActivityCandidates(event.id)
      : Promise.resolve(event.activityCandidates ?? []);

    request
      .then((candidates) => {
        if (!active) return;

        setState({
          status: candidates.length > 0 ? 'success' : 'empty',
          candidates,
        });
      })
      .catch(() => {
        if (!active) return;

        setState({
          status: 'error',
          candidates: [],
        });
      });

    return () => {
      active = false;
    };
  }, [attempt, event]);

  return {
    ...state,
    retry,
  };
}