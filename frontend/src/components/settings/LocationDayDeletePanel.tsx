import { useRef, useState } from 'react';
import { services } from '../../services';
import { useLocation } from '../../hooks/useLocation';

interface LocationDayDeletePanelProps {
  onDeleted: () => Promise<void>;
}

function todayInKorea(): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? '';

  return `${part('year')}-${part('month')}-${part('day')}`;
}

export default function LocationDayDeletePanel({
  onDeleted,
}: LocationDayDeletePanelProps) {
  const location = useLocation();
  const [date, setDate] = useState(todayInKorea);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const deletingRef = useRef(false);

  const deleteDay = async () => {
    if (!date || deletingRef.current) return;

    const confirmed = window.confirm(
      `${date}의 서버 위치·방문 기록과 Timeline 기억·확인한 활동을 삭제할까요?\n\n`
      + '한국시간 기준이며, 저장된 일기는 유지됩니다.\n'
      + '위치 자동 기록은 중지됩니다. 삭제한 데이터는 복구할 수 없습니다.',
    );

    if (!confirmed) return;

    deletingRef.current = true;
    setIsDeleting(true);
    setError(null);
    setMessage(null);

    try {
      await location.stopTracking();

      if (await services.location.getTrackingStatus()) {
        throw new Error(
          '위치 기록을 중지하지 못했습니다. 중지 후 다시 시도해 주세요.',
        );
      }

      const result = await services.locationApi.deleteLocationDay(date);

      setMessage(
        `${result.date} 삭제 완료: `
        + `위치 ${result.deleted_locations}개, `
        + `방문 ${result.deleted_visits}개, `
        + `기억 ${result.deleted_notes}개, 활동 ${result.deleted_activities}개. `
        + '저장된 일기는 유지됩니다.',
      );

      // 삭제 성공과 화면 갱신 실패를 구분합니다.
      try {
        await onDeleted();
      } catch {
        setError(
          '삭제는 완료됐지만 화면을 갱신하지 못했습니다. 새로고침해 주세요.',
        );
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : '삭제 요청을 처리하지 못했습니다.',
      );
    } finally {
      deletingRef.current = false;
      setIsDeleting(false);
    }
  };

  return (
    <section aria-labelledby="location-day-delete-title">
      <h3 id="location-day-delete-title">
        날짜별 서버 위치 기록 삭제
      </h3>

      <p id="location-day-delete-description">
        선택한 날짜의 GPS·CSV 위치, 가져온 방문 기록과
        Timeline 기억과 확인한 활동을 삭제합니다. 저장된 일기는 유지됩니다.
        날짜는 한국시간 기준입니다.
      </p>

      <label className="location-import__field">
        <span>삭제할 날짜</span>
        <input
          aria-describedby="location-day-delete-description"
          disabled={isDeleting}
          onChange={(event) => {
            setDate(event.target.value);
            setError(null);
            setMessage(null);
          }}
          required
          type="date"
          value={date}
        />
      </label>

      <button
        className="settings-danger-button"
        disabled={
          !date
          || isDeleting
          || location.isUpdatingTracking
          || location.locationSaveStatus === 'SAVING'
        }
        onClick={() => { void deleteDay(); }}
        type="button"
      >
        {isDeleting ? '삭제 중...' : '선택 날짜의 서버 기록 삭제'}
      </button>

      {location.locationSaveStatus === 'SAVING' && (
        <p role="status">
          위치 저장이 끝난 후 삭제할 수 있습니다.
        </p>
      )}

      {message && (
        <p className="settings-feedback" role="status">
          {message}
        </p>
      )}

      {error && (
        <p
          className="settings-feedback settings-feedback--error"
          role="alert"
        >
          {error}
        </p>
      )}
    </section>
  );
}