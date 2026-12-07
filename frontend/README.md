# LifeLog Diary Frontend

React·TypeScript·Vite로 구성한 웹 UI를 Capacitor Android 앱과 공유합니다. 주요 화면은 회원가입·로그인, Today, 활동 확인·음성 기억 입력, 일기 초안·한줄평, History 상세 및 Settings입니다.

전체 구성·DB SQL·Backend 설정·검증 결과는 [루트 README](../README.md)를 참고하세요.

## 실행

Node.js 24와 실행 중인 Backend가 필요합니다. 아래 명령은 `frontend` 폴더 기준입니다.

```powershell
npm ci
Copy-Item .env.example .env
```

이미 `.env`가 있다면 덮어쓰지 말고 설정을 확인합니다.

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

<http://localhost:5173>에서 회원가입 또는 로그인합니다. Supabase 이메일 확인 설정에 따라 인증 메일 확인이 필요할 수 있습니다. 기존 공개용 `VITE_SUPABASE_ANON_KEY`도 지원합니다.

## 실제 API와 Mock 구분

| Frontend 설정 | 연결 대상 | Backend 추가 설정 |
|---|---|---|
| `VITE_TIMELINE_SOURCE=api` | Timeline·기억·확인 활동 | Supabase 및 관련 SQL |
| `VITE_STT_SOURCE=api` | 녹음 후 WAV 업로드·전사 | `VOICE_TRANSCRIPTION_MODE=openai`, OpenAI 키 |
| `VITE_DIARY_SOURCE=api` | 일기 생성·CRUD·History | `DIARY_GENERATION_MODE=openai`, OpenAI 키·일기 모델 |

예제 `.env`의 세 소스 값은 `mock`입니다. 실제 연동 시 모두 `api`로 바꾸세요. **Frontend의 `api`는 Backend에 요청한다는 뜻이며, Backend가 OpenAI 모드라는 뜻은 아닙니다.** Backend의 일기 모드 기본값은 `mock`, 음성 기본값은 `disabled`입니다.

- 일기 생성 응답에는 처리 모드가 없어 앱 화면만으로 Mock/OpenAI를 구분할 수 없습니다. Backend 설정과 실제 응답을 확인하세요.
- API 오류가 나면 Mock 데이터로 자동 대체하지 않고 오류를 표시합니다. 음성 API가 `mode: mock`을 반환하면 실제 전사로 표시하지 않습니다.
- `.env` 변경 후 Vite를 재시작합니다. APK에는 빌드 시 값이 포함되므로 다시 빌드해야 합니다.
- 로그인 세션의 토큰은 공통 서비스가 자동 첨부합니다. 파일 가져오기에도 수동 토큰 입력이 필요하지 않습니다.
- OpenAI·Kakao 비밀 키와 Supabase 서버 권한 키는 `VITE_` 변수에 넣지 않습니다.

## 날짜와 위치 권한

[TodayPage.tsx](src/pages/Today/TodayPage.tsx)는 `getKoreanDateString(today)`로 한국시간 기준 오늘의 Timeline을 조회합니다. 과거 날짜를 직접 선택하는 UI는 현재 없습니다. History 상세에서는 저장된 일기 날짜의 Timeline을 조회합니다.

웹은 브라우저 Geolocation, Android는 Capacitor Native Geolocation을 사용합니다. 위치·마이크 권한을 허용해야 해당 기능을 사용할 수 있습니다. 백그라운드 GPS는 지원하지 않으며, 시연 시 PC 위치를 추가하면 실제 모바일 기록과 섞일 수 있으므로 자동 기록 상태를 확인하세요.

음성은 Web Audio API로 수집한 뒤 24kHz 모노 PCM16 WAV로 업로드합니다. 녹음 종료 후 전사하고 사용자가 결과를 확인·수정합니다. 녹음 중 실시간 자막과 자동 문장 교정은 제공하지 않습니다.

## 검사와 빌드

```powershell
npm run typecheck
npm run lint
npm run build
```

빌드 결과는 `dist/`에 생성됩니다. Windows의 한글 경로에서 네이티브 번들러가 비정상 종료되는 사례가 있었으므로 같은 코드가 영문 경로에서 빌드되는지 비교해 원인을 좁힐 수 있습니다. 경고와 종료 코드가 있는 실패를 구분하세요.

## Android

Android Studio, Android SDK와 Java 21이 필요합니다. 휴대폰에서 접근 가능한 HTTPS Backend 주소로 설정한 후 실행합니다.

```powershell
npm run android:sync
npm run android:open
# 또는 연결된 기기·에뮬레이터에서 빌드·실행
npm run android:run
```

로컬 Debug APK 빌드:

```powershell
cd android
.\gradlew.bat assembleDebug
```

결과: `android/app/build/outputs/apk/debug/app-debug.apk`

휴대폰의 `localhost`는 개발 PC가 아닙니다. 임시 터널 주소가 바뀌면 최신 주소로 웹 번들을 재빌드·동기화해야 합니다. GitHub Actions Variables 설정과 APK 다운로드 방법은 [루트 README](../README.md#github-actions)를 참고하세요.

## 데이터 관리 범위

- **기기 내 위치 상태 초기화:** 추적 중지 및 기기 임시 위치 상태 초기화. 서버 기록·일기는 유지합니다.
- **날짜별 서버 위치·기억 삭제:** 한국시간 기준 해당 날짜의 위치·가져온 방문·기억·확인 활동 삭제. 일기·한줄평은 유지합니다.
- **모든 일기 삭제:** 현재 계정의 일기를 삭제합니다. 서버 위치·기억은 유지합니다.
- 기존 기억의 개별 수정·삭제와 장소명 직접 수정은 지원하지 않습니다. 활동은 수정할 수 있습니다.
- History 상세 Timeline은 해당 날짜를 다시 조회하므로 원본 위치 삭제 후에는 비워질 수 있습니다.
