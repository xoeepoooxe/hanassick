# 하나씩

말하면 하나씩 시켜주는 어르신용 안내 앱. 기획은 [PLAN.md](PLAN.md)를 따른다.

## 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 단위·화면 테스트 (Vitest)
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
    api/                데이터 출처. 지금은 휴대폰 저장소, 나중에 서버 (eventsStorage, explainService …)
    lib/                순수 로직 (날짜 계산, 말 알아듣기, 위험 신호 규칙 …) + 단위 테스트
    hooks/              데이터가 아닌 동작 훅 (useSpeak, useListen, useMessage …)
    types/              타입과 zod 스키마
  lib/                  기능과 상관없는 공통 도구 (storage/local·keys, haptic)
  store/                전역 상태 (app-state: 설정·진행 단계·일정)
  test/                 테스트 도구
```

| 기능 | 하는 일 |
|---|---|
| `home` | 홈, 도움 고르기 |
| `talk` | 말하기 |
| `intent` | 들은 말 → 용건 (키워드 순서) |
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

## 현재 상태: 프론트엔드 완료, 서버 없음

- "이거 뭐야?"는 **체험용 서비스**([explainService.ts](src/features/explain/api/explainService.ts))로 동작한다. 화면에 "체험판" 표시가 나온다.
  - 글: 규칙 검사([safety.ts](src/features/explain/lib/safety.ts))로 `danger`/`check` 판정
  - 사진: 예시 고지서 결과
- 백엔드 단계에서 할 일
  - `src/app/api/explain/route.ts`, `src/lib/ai/provider.ts` 추가, `explainService.ts`의 `explainService`를 서버 호출로 교체하고 `IS_MOCK = false`
  - 키워드로 못 찾은 말 AI 분류: `src/app/api/intent/route.ts` ([TalkFlow.tsx](src/features/talk/components/TalkFlow.tsx)의 `handle`)
  - 고지서 날짜를 달력에 적기(동의 시 제목·날짜·시간·금액만 저장, [calendar/types](src/features/calendar/types/index.ts)의 `amount`)
  - AI 제공자 보관 정책 확인 후 동의 문구 확정 (`ExplainFlow.tsx`의 `CONSENT_*`)

## 출시 전 확인할 것

- 전화번호·운영 시간: [topics.ts](src/features/guide/lib/topics.ts), [EmergencyScreen.tsx](src/features/safety/components/EmergencyScreen.tsx), [ScamCallScreen.tsx](src/features/safety/components/ScamCallScreen.tsx)
- 사투리 문구: [messages.ts](src/features/dialect/lib/messages.ts) — 지역 분 확인 필요
- 브라우저 전체 흐름 테스트(Playwright)는 아직 없음
