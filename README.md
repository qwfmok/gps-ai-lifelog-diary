# LifeLog Diary

GPS와 사용자 기억을 바탕으로 하루 일기 초안을 만드는 융합캡스톤디자인 프로젝트입니다. React 웹앱과 Capacitor Android 앱에서 위치를 기록하고, 장소·체류시간·사용자 확인 활동·음성 및 텍스트 기억을 FastAPI와 OpenAI에 연결합니다.

## 사용 흐름

회원가입·로그인 → 위치 기록 → 체류지·Timeline 확인 → 활동 선택 또는 직접 입력 → 음성·텍스트 기억 저장 → AI 일기 생성 → 한줄평 작성 → 저장·History 조회

생성된 일기는 사용자가 검토·수정한 뒤 저장합니다. 장소와 활동 후보는 추정 정보이며, 위치만으로 실제 행동을 확정하지 않습니다.


## 구현 기능

| 영역 | 구현 내용 |
|---|---|
| 인증 | Supabase 이메일·비밀번호 회원가입, 로그인, 세션 유지, 로그아웃 |
| 위치 기록 | Android Native GPS / 웹 Geolocation, 서버 저장 및 날짜별 조회 |
| 체류지 | 거리·체류시간·관측 간격에 따른 Stay Point 계산 |
| 장소 판정 | Kakao 주소·주변 시설 조회, OSM 기반 교내 건물 사각형 판정 |
| 활동 확인 | 장소 이름·카테고리 기반 규칙 후보, 사용자 선택·직접 입력·수정 및 서버 저장 |
| 기억 | Timeline별 텍스트 또는 음성 전사문 저장·재조회 |
| 음성 | 녹음 종료 후 WAV 업로드, 실제 OpenAI STT, 전사문 사용자 편집 |
| 일기 | 날짜별 Timeline·기억·확인 활동 기반 OpenAI 초안 생성, 수정 없는 즉시 저장 |
| 회고·History | 최대 200자 한줄평, 일기 목록·상세·수정·삭제, 해당 날짜 Timeline 조회 |
| 데이터 관리 | CSV·Google Timeline JSON 가져오기, 날짜별 서버 위치·방문·기억·확인 활동 삭제 |

날짜별 위치 기록을 삭제해도 저장된 일기와 한줄평은 유지됩니다. 기기 내 위치 상태 초기화와 서버 데이터 삭제는 서로 다른 기능입니다.

## 구성과 기술 스택

```text
React · TypeScript · Vite
  ├─ 웹: Geolocation / Web Audio API
  ├─ Android: Capacitor / Native Geolocation
  └─ Supabase Auth 세션 → Bearer Token
                    ↓
FastAPI · Pydantic · HTTPX
  ├─ 사용자 인증·접근 범위 검증
  ├─ 위치 저장·체류지·Timeline·기억·활동·일기 API
  ├─ Kakao Local API / OSM 교내 건물 좌표
  ├─ OpenAI Realtime API: 음성 전사
  └─ OpenAI Responses API: 장소 후보 선택·일기 생성
                    ↓
Supabase PostgreSQL
  ├─ location_logs
  ├─ imported_visits
  ├─ timeline_notes
  ├─ timeline_activities
  └─ diaries
```

체류지는 별도 테이블에 저장하지 않고 날짜별 조회 시 계산합니다. 자동 활동 추천은 규칙 기반이며, OpenAI의 장소 후보 선택과 구분합니다.

## 로컬 실행

아래 명령은 저장소 루트에서 시작하는 Windows PowerShell 기준입니다. Python 3.10 이상과 Node.js 24, Supabase 프로젝트가 필요합니다.

### 1. 데이터베이스 준비

기존 개발 DB에는 `location_logs`가 준비되어 있습니다. 새 DB에서는 `id`, `user_id`, `latitude`, `longitude`, `accuracy`, `recorded_at`, `address`를 갖는 위치 테이블과 서버 접근 권한을 먼저 준비해야 합니다. **현재 `backend/sql/schema.sql`은 비어 있어 전체 DB를 초기화하는 스크립트가 아닙니다.**

나머지 테이블·변경은 Supabase SQL Editor에서 아래 순서로 적용합니다. 이미 적용된 환경에서는 테이블 생성 SQL을 무조건 재실행하지 말고 현재 스키마를 확인하세요.

1. [일기 테이블](backend/sql/diaries.sql)
2. [가져온 방문 테이블](backend/sql/imported_visits.sql)
3. [Timeline 기억 테이블](backend/sql/timeline_notes.sql)
4. [확인 활동 테이블](backend/sql/timeline_activities.sql)
5. [한줄평 필드](backend/sql/diary_reflection.sql)
6. [날짜별 삭제 함수](backend/sql/delete_location_day.sql)

Backend가 인증 사용자 ID로 조회·변경 범위를 제한합니다. DB 서버 권한 키는 Backend에서만 사용합니다.

### 2. Backend 설정 및 실행

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

기존 `.env`가 있다면 복사하지 말고 필요한 항목만 수정하세요.

```dotenv
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_KEY=YOUR_BACKEND_SECRET_OR_SERVICE_ROLE_KEY
KAKAO_REST_API_KEY=YOUR_KAKAO_REST_API_KEY
OPENAI_API_KEY=YOUR_OPENAI_API_KEY
OPENAI_DIARY_MODEL=YOUR_SUPPORTED_MODEL_ID
DIARY_GENERATION_MODE=openai
VOICE_TRANSCRIPTION_MODE=openai
```

`OPENAI_DIARY_MODEL`은 계정에서 사용 가능하며 Responses API의 구조화된 출력을 지원하는 모델 ID로 설정합니다.

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- 서버 확인: <http://127.0.0.1:8000/health>
- API 문서: <http://127.0.0.1:8000/docs>

**실제 AI 연결에는 위 두 모드 설정이 모두 필요합니다.** 예제 환경은 일기 `mock`, 음성 `disabled`로 되어 있습니다. Frontend를 API 모드로 설정해도 Backend의 일기 모드가 `mock`이면 입력 사실을 나열한 초안이 반환됩니다. `.env`를 변경한 뒤에는 Backend를 재시작하세요.

### 3. Frontend 설정 및 실행

새 터미널을 열고 저장소 루트에서 실행합니다.

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
```

기존 `.env`는 덮어쓰지 말고 아래 항목을 확인하세요.

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
VITE_TIMELINE_SOURCE=api
VITE_STT_SOURCE=api
VITE_DIARY_SOURCE=api
```

```powershell
npm run dev
```

<http://localhost:5173>에서 회원가입 또는 로그인합니다. Supabase의 이메일 확인 설정이 켜져 있다면 인증 메일 확인이 필요합니다. 위치·마이크 사용 시 브라우저 권한을 허용하세요.

- `.env` 변경 후 Vite 개발 서버를 다시 실행합니다.
- `VITE_` 값은 클라이언트에 포함됩니다. OpenAI·Kakao 비밀 키와 Supabase 서버 권한 키를 넣지 마세요.
- API 요청에는 로그인 세션의 토큰이 자동 첨부됩니다. 사용자가 토큰을 직접 입력하지 않습니다.
- `.env`와 실제 계정 정보는 커밋하지 않습니다.

## Android APK

### 로컬 빌드

Android Studio, Android SDK와 Java 21이 필요합니다. 휴대폰에서 접근 가능한 HTTPS Backend 주소를 `frontend/.env`의 `VITE_API_BASE_URL`에 설정합니다. 휴대폰의 `localhost`는 개발 PC를 가리키지 않습니다.

```powershell
# frontend 폴더
npm run android:sync
npm run android:open
# Android Studio에서 빌드하거나 다음 명령 사용
cd android
.\gradlew.bat assembleDebug
```

APK: `frontend/android/app/build/outputs/apk/debug/app-debug.apk`

### GitHub Actions

[APK 워크플로](.github/workflows/android-apk.yml)는 타입 검사·린트·웹 빌드·Capacitor 동기화·Debug APK 생성을 수행합니다. 저장소의 **Settings → Secrets and variables → Actions → Variables**에 다음 값을 등록합니다.

- `VITE_API_BASE_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

세 `VITE_*_SOURCE` 값은 워크플로에서 `api`로 지정합니다. Actions의 **Build Android APK** 실행이 성공하면 `lifelog-diary-debug-apk` Artifact를 내려받아 압축을 풀고 APK를 설치합니다.

Backend가 PC에서 실행 중이라면 별도 터미널에서 터널을 열 수 있습니다.

```powershell
cloudflared tunnel --url http://127.0.0.1:8000
```

Quick Tunnel 주소는 다시 열 때 바뀔 수 있습니다. URL 앞뒤 공백을 제거하고, 주소 변경 시 APK를 새로 빌드하세요. 빌드·테스트 동안 Backend와 터널을 유지해야 합니다. 코드 병합만으로 DB SQL이나 Actions Variables가 적용되지는 않습니다.

## 데이터 처리 기준

- **체류지:** 첫 좌표(anchor)에서 100m 이내, 최소 15분, 관측 간격 최대 5분. Haversine 거리로 그룹을 나누고 평균 좌표를 반환합니다. 기준은 [stay_points.py](backend/app/services/stay_points.py)에 있습니다.
- **교내 장소:** 중앙도서관·학생회관·정의관·창조관·미래관·백운관·청송관·컨버전스홀의 사각형 내부 또는 경계 밖 10m 이내를 판정합니다. 복수 매칭은 확인이 필요합니다. [좌표와 판정 코드](backend/app/services/campus_places.py), [OSM 출처](https://www.openstreetmap.org/copyright).
- **음성:** 최대 210초 녹음, 24kHz 모노 PCM16 WAV 업로드. 녹음 종료 후 Backend에서 Realtime API로 전사합니다. 녹음 중 실시간 자막이나 자동 문장 교정은 현재 앱 경로에 포함하지 않습니다.
- **파일 가져오기:** UTF-8 CSV 및 지원되는 Google Timeline JSON, 최대 10 MiB. CSV 필수 열은 `latitude,longitude,recorded_at`, `accuracy`는 선택입니다. 시각에는 `+09:00` 또는 `Z` 등 시간대를 포함하세요. JSON 위치 목록과 방문 구간은 각각 최대 10,000개입니다.
- **날짜:** 서버의 날짜별 조회·삭제는 한국시간 하루를 UTC 범위로 변환합니다.

## 주요 API

`/health`를 제외한 아래 기능 API는 인증된 사용자의 Bearer Token을 사용합니다.

| Method | Endpoint | 기능 |
|---|---|---|
| GET | `/health` | 서버 상태 |
| POST / GET | `/api/locations` | 위치 저장 / `?date=YYYY-MM-DD` 조회 |
| POST | `/api/locations/import` | multipart `file` 가져오기 |
| DELETE | `/api/locations?date=YYYY-MM-DD&confirm=true` | 해당 날짜 위치·방문·기억·활동 삭제 |
| GET | `/api/stay-points?date=YYYY-MM-DD` | 체류지 조회 |
| GET | `/api/timeline?date=YYYY-MM-DD` | Timeline 및 확인 활동 조회 |
| POST / GET | `/api/timeline/notes` | 기억 추가 / `?date=YYYY-MM-DD` 조회 |
| PUT | `/api/timeline/activities/{anchor_location_id}` | 활동 저장·수정 |
| POST | `/api/voice/transcribe` | multipart `audio` 전사 |
| POST | `/api/diaries/generate` | 일기 초안 생성 |
| POST / GET | `/api/diaries` | 일기 저장·목록 |
| GET / PATCH / DELETE | `/api/diaries/{id}` | 일기 상세·수정·삭제 |

## 검증과 시연

2026년 12월 3일 연동 확인 기준입니다. 개별 시연 결과이며 장소·행동 추론의 정확도를 측정한 벤치마크는 아닙니다.

- Android에서 수집한 **12월 1일 실제 위치 433개와 체류 구간 5개**를 PC 웹앱에서 조회했습니다.
- 한국어 **AI 합성음성**을 앱 녹음 경로에 입력하여 실제 STT의 `mode: openai` 응답과 기억 저장을 확인했습니다. 사람의 실사용 녹음과 구분합니다.
- 실제 OpenAI 일기 생성 → 한줄평 저장 → History 상세 재조회를 확인했습니다.
- 별도 테스트 날짜에 추가한 위치 4개를 삭제하고 원본 위치 433개·기존 기억·저장된 일기가 유지됨을 확인했습니다.
- Frontend 개발 검사는 `frontend`에서 `npm run typecheck`, `npm run lint`, `npm run build`로 수행합니다. 사용자 데이터 삭제 테스트는 분리된 테스트 계정·날짜를 사용하세요.

## 현재 한계

- 백그라운드 GPS는 지원하지 않습니다. 앱이 활성 상태일 때 위치를 기록합니다.
- Today는 한국시간 기준 오늘의 Timeline을 조회합니다. 과거 날짜의 Timeline을 직접 선택하는 UI는 현재 없습니다.
- GPS 오차·주변 시설 후보 때문에 집이 인근 시설로 추정될 수 있습니다. 규칙 후보 점수는 실제 행동의 확률이나 검증된 정확도가 아닙니다.
- 일반 체류지 처리에서는 GPS 정확도가 장소 선택 입력까지 전달되지 않습니다. 정확도 기반 필터링·추론은 보완 과제입니다.
- 일기 프롬프트가 추측을 제한해도 장소·시간·감정의 사실 일치를 보장하지 않습니다. 저장 전에 사용자가 확인해야 합니다.
- 기존 Timeline 기억의 개별 수정·삭제와 장소명 직접 수정은 현재 지원하지 않습니다. 활동 수정과 구분하세요.
- 일기 상세의 Timeline은 저장 시점 스냅샷이 아니라 해당 날짜 데이터를 다시 조회합니다. 원본 위치 삭제 시 본문·한줄평은 남지만 Timeline은 비워질 수 있습니다.
- 주소 조회에 실패하면 신규 위치 저장도 실패할 수 있습니다. Timeline의 주소 조회 실패 시 체류 기록 유지와는 다른 경로입니다.
- 현재 운영은 로컬 Backend와 임시 터널 기반입니다. 상시 배포·오프라인 재전송·보관 기간에 따른 자동 삭제는 추가 구현이 필요합니다.

## 저장소와 역할

```text
frontend/       React 웹 UI · Capacitor Android 프로젝트
backend/app/    FastAPI 라우터 · 스키마 · 서비스
backend/sql/    테이블·한줄평·날짜별 삭제 SQL
backend/stt/    OpenAI 음성 전사 모듈과 테스트
backend/diary/  별도 일기 CLI
backend/tests/  테스트 관련 자료
docs/           기존 개발 로드맵
```

| 이름 | 담당 |
|---|---|
| 김시연 | 프로젝트 총괄, Frontend UI/UX, Android 앱 및 API 통합 |
| 박정우 | Backend·Supabase, 인증·위치·체류지·장소 및 데이터 처리 |
| 정효림 | STT·LLM 연동, 프롬프트 및 AI 모듈 |

Frontend 세부 실행은 [frontend/README.md](frontend/README.md), 초기 개발 일정은 [docs/ROADMAP.md](docs/ROADMAP.md)를 참고하세요. 로드맵·설계 문서의 계획 항목과 현재 구현 범위는 구분합니다.
