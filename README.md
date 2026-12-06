# LifeLog Diary
## GPS 및 생성형 AI 기반 자동 일기 생성 서비스

스마트폰의 GPS 위치·시간 기록을 바탕으로 방문 장소와
체류 시간을 분석하고, 사용자가 음성이나 텍스트로 기억을
보완하면 생성형 AI가 하루의 일기 초안을 작성하는
융합캡스톤디자인 프로젝트입니다.

- 연세대학교 미래캠퍼스 소프트웨어학부
- 2026학년도 2학기 융합캡스톤디자인

## 프로젝트 목표

- GPS 로그에서 의미 있는 체류 구간을 탐지합니다.
- 체류 위치를 주소 및 방문 장소로 변환합니다.
- 장소 정보를 기반으로 활동 후보를 추천합니다.
- 사용자가 활동을 직접 확인하고 수정할 수 있도록 합니다.
- 위치 기록과 사용자 기억을 바탕으로 AI 일기를 생성합니다.
- 일기 작성 부담을 줄이면서 사용자에게 최종 결정권을 제공합니다.

## 주요 구현 기능

### 사용자 인증 및 개인정보 관리

- 회원가입, 로그인, 로그아웃 및 세션 유지
- Supabase Auth 기반 사용자 인증
- 사용자별 데이터 조회 및 접근 제한
- 날짜별 위치·방문·기억·활동 기록 삭제
- 위치 기록 삭제 시 저장된 일기 및 한줄평 유지

### GPS 위치 기록 및 체류지 탐지

- Android Native GPS 및 Web Geolocation 지원
- 최소 30초 간격의 GPS 데이터 전송
- Haversine 공식 기반 거리 계산
- Stay Point Detection 알고리즘 적용
  - 기준 위치 반경: 100m 이하
  - 최소 체류 시간: 15분
  - 최대 연속 관측 간격: 5분
  - 최소 위치 기록 수: 2개
- 날짜별 Timeline 구성 및 체류 시간 표시

### 장소 및 활동 추론

- Kakao Local API 기반 역지오코딩 및 주변 장소 조회
- OpenStreetMap 기반 교내 주요 건물 8곳 판정
- 건물 외곽 사각형 및 경계 10m 기반 공간 판정
- OpenAI API를 활용한 장소 후보 선택
- 장소 카테고리 기반 규칙 기반 활동 후보 추천
- 사용자 활동 선택, 직접 입력, 수정 및 서버 저장
- 확인된 활동을 AI 일기 생성에 반영

### 음성 기록 및 STT

- Web Audio API 기반 음성 녹음
- 24kHz, Mono, PCM16 WAV 변환
- 최대 210초 음성 녹음
- 녹음 종료 후 Backend에 음성 파일 전송
- OpenAI Realtime API 및 WebSocket 기반 음성 전사
- 전사 결과의 발화 순서 관리
- 짧은 음성 입력에 대한 무음 데이터 보완
- 사용자의 전사문 검토 및 수정
- 음성 기록을 Timeline 기억 또는 일기 생성에 활용

### LLM 기반 일기 생성

- 방문 장소 및 체류 시간 반영
- 사용자 확인 활동 및 Timeline 기억 반영
- 텍스트 메모 및 STT 전사문 활용
- 확인되지 않은 사건이나 감정을 제한하는 프롬프트 설계
- AI 일기 초안 생성 및 사용자 수정
- 오늘의 한줄평 직접 작성
- 일기 저장, 조회, 수정 및 삭제
- History를 통한 날짜별 일기 관리

### 위치 파일 가져오기

- CSV 및 Google Timeline JSON 지원
- 최대 파일 크기 10 MiB
- 위치 목록 최대 10,000개
- 가져온 위치 및 방문 기록의 서버 저장
- 체류지 탐지, 장소 판정 및 Timeline 연동
- 다양한 이동·체류 상황을 재현하여 실사용 테스트 보완

### 모바일 애플리케이션

- Capacitor 기반 Android 앱 구현
- Native GPS 및 마이크 권한 연동
- Today, Timeline, History, Settings 화면 구성
- GitHub Actions 기반 Android APK 빌드 자동화

## 시스템 아키텍처

```text
사용자
  │
  ▼
Frontend / Android App
  ├─ React / TypeScript
  ├─ Capacitor / Geolocation
  ├─ Web Audio API
  └─ Supabase Auth
  │
  │ HTTPS / REST API / Bearer Token
  ▼
FastAPI Backend
  ├─ 사용자 인증 검증
  ├─ GPS 위치 데이터 처리
  ├─ Stay Point Detection
  ├─ 교내 건물 판정
  ├─ 장소 및 활동 후보 생성
  ├─ STT 음성 전사
  └─ LLM 일기 생성
  │
  ├── Kakao Local API
  ├── OpenStreetMap 기반 건물 좌표
  ├── OpenAI Realtime API
  ├── OpenAI Responses API
  │
  ▼
Supabase PostgreSQL
  ├─ location_logs
  ├─ imported_visits
  ├─ timeline_notes
  ├─ timeline_activities
  └─ diaries
```

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| Frontend | React, TypeScript, Vite |
| Mobile | Capacitor, Android SDK, Geolocation |
| Backend | Python, FastAPI, Pydantic, HTTPX |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| STT | OpenAI Realtime API, WebSocket |
| LLM | OpenAI Responses API |
| Location | Kakao Local API, OpenStreetMap |
| Network | HTTPS, Cloudflare Tunnel |
| CI/CD | GitHub Actions |
| Collaboration | Git, GitHub, Pull Request |

## 서비스 이용 흐름

```text
회원가입 및 로그인
        ↓
GPS 위치 기록 시작
        ↓
체류지 탐지 및 장소 판정
        ↓
날짜별 Timeline 구성
        ↓
활동 확인 및 기억 추가
        ↓
음성 전사 또는 텍스트 입력
        ↓
AI 일기 초안 생성
        ↓
사용자 검토 및 수정
        ↓
오늘의 한줄평 작성
        ↓
일기 저장 및 History 조회
```

## 팀원별 담당 역할

| 팀원 | 담당 역할 |
|---|---|
| 김시연 | 프로젝트 총괄, Frontend UI/UX, Android 앱 구현, GPS 수집 및 API 통합 |
| 박정우 | Backend, FastAPI, Supabase, GPS 및 체류지 처리, 장소 판정, 서비스 연동 |
| 정효림 | STT, LLM, OpenAI API 연동, 프롬프트 설계 및 AI 처리 |

## 개발 일정

- 10월: 서비스 설계 및 Frontend 프로토타입 구현
- 10월 중순~11월: Backend, GPS, STT 및 LLM 기능 구현
- 11월: Android 앱 전환 및 전체 API 통합
- 11월 말: 활동 확인, 장소 추론 및 일기 관리 기능 개선
- 12월 1일: 실제 GPS 수집 및 서비스 연동 테스트
- 12월: 최종보고서, 발표자료 및 시연 영상 제작

## 테스트 및 검증

### 실제 사용 테스트

2026년 12월 1일 Android 앱에서 수집한 실제 GPS 기록을
기반으로 서비스의 주요 기능을 검증하였습니다.

| 검증 항목 | 결과 |
|---|---|
| GPS 위치 기록 | 433개 |
| 체류 구간 탐지 | 5개 |
| 사용자 인증 | 로그인 및 세션 유지 확인 |
| Timeline | 실제 수집 기록 조회 |
| 활동 관리 | 활동 확인 및 수정 |
| STT | 한국어 합성음성 입력 및 실제 API 전사 확인 |
| 기억 관리 | 전사문 기반 기억 저장 및 조회 |
| 일기 생성 | 실제 위치 및 기억 기반 AI 일기 생성 |
| 일기 관리 | 한줄평 저장 및 History 조회 |

최종 시연은 Android 앱에서 수집한 위치 기록을
PC 웹앱에서 조회하는 방식으로 진행합니다.

### 자동 테스트 및 개발 검증

- 체류지 탐지 알고리즘
- 사용자별 데이터 접근 권한
- 외부 API 오류 처리
- STT 발화 순서 및 짧은 음성 처리
- 장소 후보 선택
- 활동 저장 및 재조회
- 한줄평 저장 및 수정
- TypeScript 타입 검사
- ESLint 및 Production Build
- Android APK 빌드

실제 기기 테스트, 파일 기반 테스트 및 Mock 테스트는
서로 구분하여 검증하였습니다.

## 저장소 구조

```text
gps-ai-lifelog-diary/
├─ frontend/          React 기반 웹 및 모바일 클라이언트
│  ├─ src/            화면, 컴포넌트 및 API 연동
│  ├─ android/        Capacitor Android 프로젝트
│  └─ .env.example    Frontend 환경변수 예시
├─ backend/           FastAPI 서버 및 AI 처리
│  ├─ sql/            Supabase 데이터베이스 설정 SQL
│  └─ .env.example    Backend 환경변수 예시
├─ .github/
│  └─ workflows/      자동화 및 APK 빌드 설정
├─ .gitignore
└─ README.md
```

## 실행 방법

### Frontend

```bash
cd frontend
npm ci
```

`frontend/.env.example`을 참고하여
`frontend/.env.local` 파일을 구성합니다.

주요 환경변수:

```env
VITE_API_BASE_URL=
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_TIMELINE_SOURCE=api
VITE_STT_SOURCE=api
VITE_DIARY_SOURCE=api
```

개발 서버 실행:

```bash
npm run dev
```

Production Build:

```bash
npm run build
```

### Backend

Python 실행 환경을 준비한 후 Backend 의존성을 설치합니다.
`backend/.env.example`을 참고하여 환경변수를 구성하고
FastAPI 서버를 실행합니다.

주요 설정 항목:

- Supabase 접속 및 서버 인증 설정
- OpenAI API Key
- Kakao REST API Key
- STT 및 일기 생성 모델 설정

실제 API Key는 저장소에 포함하지 않습니다.
외부 API 및 데이터베이스 연결을 위해서는
실행 환경에 맞는 별도 설정이 필요합니다.

### 데이터베이스 설정

Supabase PostgreSQL 및 Supabase Auth를 사용합니다.

`backend/sql/`에 포함된 SQL 파일을 참고하여
서비스에 필요한 테이블과 데이터 처리 함수를 구성합니다.

주요 설정 대상:

- 위치 기록
- 가져온 방문 기록
- Timeline 기억
- 사용자 확인 활동
- 일기 및 한줄평
- 날짜별 위치 데이터 삭제

일부 초기 테이블 생성 SQL은 저장소에 완전하게 포함되어
있지 않으므로 새로운 Supabase 프로젝트에서 실행하는 경우
추가적인 데이터베이스 설정이 필요합니다.

### Android APK 빌드

Frontend 및 Backend 환경 설정을 완료한 후
Android 개발 환경에서 다음 명령어를 실행합니다.

```bash
cd frontend
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

빌드된 APK 경로:

```text
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

GitHub Actions의 Build Android APK workflow를 통해서도
APK를 생성할 수 있습니다.

빌드 성공 시 Artifacts에서
lifelog-diary-debug-apk를 다운로드할 수 있습니다.

Android 앱의 API 기능을 사용하려면
연결된 Backend 서버가 실행 중이어야 합니다.

## 개발 원칙 및 보안

- 위치 정보만으로 사용자의 실제 행동을 확정하지 않습니다.
- 시스템의 추정 결과와 사용자가 확인한 사실을 구분합니다.
- AI 일기 생성과 최종 저장을 분리합니다.
- 사용자별 인증 및 데이터 접근 제한을 적용합니다.
- API 비밀 키는 Backend에서 관리합니다.
- 실제 API Key와 사용자 데이터는 커밋하지 않습니다.
- 환경변수 파일은 .gitignore를 통해 관리합니다.

## 현재 한계 및 향후 발전 방향

- 앱 활성 상태에서의 GPS 수집을 백그라운드 방식으로 확장
- 실내 GPS 오차 및 건물 판정 정확도 개선
- 장소·활동 추론의 정확도 향상
- 사용자 기록을 활용한 개인화 AI 일기 생성
- STT 소음 처리 및 연결 복구 개선
- 주간·월간 라이프로그 통계 제공
- 일기 검색 및 데이터 내보내기
- 안정적인 클라우드 서버 배포
- iOS 등 다양한 모바일 환경 지원

## 데이터 출처

교내 건물 판정에 활용한 공간 정보:

© OpenStreetMap contributors
https://www.openstreetmap.org/copyright

## 최종 결과

LifeLog Diary는 GPS 위치 기록, 체류지 탐지,
장소 판정, 사용자 활동 확인, 음성 인식 및 생성형 AI를
하나의 모바일 라이프로그 서비스로 통합하였습니다.

기록 작성의 부담을 줄이면서 AI의 추정과 사용자가
확인한 사실을 구분하고, 사용자가 자신의 하루를 직접
검토하고 회고할 수 있도록 구현하였습니다.
