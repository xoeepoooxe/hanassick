# 하나씩

말하면 하나씩 시켜주는 어르신용 안내 앱. 기획은 [PLAN.md](PLAN.md)를 따른다.

**체험해보기: https://hanassick.vercel.app/** (서버 없이 체험판으로 동작해요. 휴대폰 화면 크기로 보시면 좋아요.)

## 실행

```bash
npm install
cp .env.example .env.local   # 서버 주소. 비워 두면 서버 없이 체험판
npm run dev        # http://localhost:3000
npm run server     # API 서버 http://localhost:8000 (처음엔 server/README.md 참고)
npm test           # 단위·화면 테스트 (Vitest)
npm run server:test  # 서버 테스트 (pytest)
npm run api:types  # 서버 API가 바뀌면: 서버 설명서 → src/lib/api/schema.d.ts 다시 만들기
npm run typecheck
npm run lint
npm run build && npm start   # 서비스 워커(오프라인 긴급 안내)는 배포 모드에서만 켜진다
```

## 화면

| 주소 | 화면 |
|---|---|
| `/welcome` | 첫 실행 말투 선택 (화면 위 "말투"로 언제든 다시) |
| `/` | 홈: 오늘 가장 가까운 일정, 말하기, 보여주기, 자녀에게 전화, 이미 눌렀어요 |
| `/help` | 도움 고르기 (연금·건강보험·세금·달력·우편물·문자·자녀에게 전화) |
| `/calendar` | 달력: 목록, 한 달 보기, 적기·바꾸기·지우기. `?q=말`로 말하기에서 넘어온 부탁 처리 |
| `/talk` | 말하기 (음성 인식, 없으면 글로 쓰기). 몸이 위급함 → 119 버튼, 일정 → 달력, 대신 전화 → 아직 못 한다고 안내 |
| `/guide/[topic]` | 전화 안내 (`pension`, `health`, `tax`) |
| `/explain` | 이거 뭐야? (우편물 사진·문자 글) |
| `/emergency` | 이미 눌렀어요 (긴급 안내, 오프라인 가능) |
| `/settings` | 자녀용 설정 (자녀 3명까지) |
| `/call-child` | 자녀가 여럿일 때 누구에게 걸지 고르기 |
| `/medicine` | 약 먹기: 오늘 약 드셨는지 |
| `/checkin` | 안부 보내기 (글이 적힌 문자 창을 연다) |
| `/magnifier` | 돋보기 (카메라, 저장 안 함) |
| `/scam-call` | 수상한 전화 (오프라인 가능) |

## 코드 구조

```text
src/
  app/                  주소(라우트)만. page.tsx는 화면 컴포넌트를 불러오기만 한다
  components/
    ui/                 순수 UI 부품 (BigButton, CallButton, Tile, icons, SuccessMark, MicButton)
                        → features·store를 import하지 않는다
    screen/             모든 화면이 쓰는 틀 (StepScreen, ReplayButton). 소리·기억 기능을 쓴다
    layout/             앱 껍데기 (AppShell, Logo, Hydrated, ServiceWorker)
  features/<기능>/
    components/         그 기능의 화면과 부품
    queries/            데이터 읽기·바꾸기 훅 (useCalendar, useMedicine, useSettings …)
    api/                데이터 출처. 휴대폰 저장소 또는 서버 (eventsStorage, explainService, classifyService …)
    lib/                순수 로직 (날짜 계산, 말 알아듣기, 위험 신호 규칙 …) + 단위 테스트
    hooks/              데이터가 아닌 동작 훅 (useSpeak, useListen, useMessage …)
    types/              타입과 zod 스키마
  lib/                  기능과 상관없는 공통 도구 (storage/local·keys, haptic, api/client·schema)
  store/                전역 상태 (app-state: 설정·진행 단계·일정)
  test/                 테스트 도구
```

| 기능 | 하는 일 |
|---|---|
| `home` | 홈, 도움 고르기 |
| `talk` | 말하기 |
| `intent` | 들은 말 → 용건 (키워드 순서, 못 찾으면 서버 AI) |
| `guide` | 연금·건강보험·세금 전화 안내 |
| `explain` | 이거 뭐야? (우편물·문자) |
| `calendar` | 달력 |
| `medicine` | 약 먹기 |
| `family` | 자녀 전화, 안부 보내기 |
| `settings` | 자녀용 설정 |
| `dialect` | 말투, 말투별 문구 |
| `voice` | 읽어주기, 듣기, 방금 그거 다시 |
| `safety` | 이미 눌렀어요, 수상한 전화 (오프라인) |
| `magnifier` | 돋보기 |

**규칙**
- 화면 컴포넌트는 `useApp()`을 직접 쓰지 않고 각 기능의 `queries/` 훅을 쓴다. 저장 방식은 `api/`만 안다.
  - 서버가 생기면 `api/`를 서버 호출로 바꾸고, `queries/`는 그 결과를 쓰게 한다. 화면은 그대로 둔다.
- import는 언제나 `@/...` 절대 경로. 순서: 외부 → `@/test` → `@/components` → `@/features` → `@/lib` → `@/store`.
- 테스트는 대상 파일 옆에 `*.test.ts(x)`로 둔다.
- 다른 기능의 `types`, `lib`, `queries`, `components`는 가져다 써도 되지만, 다른 기능의 `api/`는 직접 부르지 않는다.

## 서버 연결

서버는 [server/](server/README.md) (Python + FastAPI). 프론트는 `NEXT_PUBLIC_API_URL`이 있을 때만 서버를 부른다.

| 프론트 | 서버 | 서버가 없을 때 |
|---|---|---|
| [explainService.ts](src/features/explain/api/explainService.ts) | `POST /explain` 글·사진 읽기 | 체험용 결과 + "체험판" 표시 |
| [classifyService.ts](src/features/intent/api/classifyService.ts) | `POST /intent` 못 알아들은 말 분류 | 바로 "못 알아들었어요" |

- 요청·응답 타입은 [schema.d.ts](src/lib/api/schema.d.ts) (서버 설명서에서 자동 생성, 직접 고치지 않는다).
- 서버 응답도 zod로 다시 검사하고, 글은 프론트에서도 위험 신호 규칙을 한 번 더 건다.
- 남은 일: AI 회사 보관 정책 확인 후 동의 문구 확정 (`ExplainFlow.tsx`의 `CONSENT_*`), 서버 배포

## 출시 전 확인할 것

- 전화번호·운영 시간: [topics.ts](src/features/guide/lib/topics.ts), [EmergencyScreen.tsx](src/features/safety/components/EmergencyScreen.tsx), [ScamCallScreen.tsx](src/features/safety/components/ScamCallScreen.tsx)
- 사투리 문구: [messages.ts](src/features/dialect/lib/messages.ts) — 지역 분 확인 필요
- 브라우저 전체 흐름 테스트(Playwright)는 아직 없음
