# 서버(Supabase) 연결 계획 — 초안

지금 앱은 `src/services/mockBackend.ts`(기기 안 가짜 서버)로 돌아가요. 실제 서버로 바꾸는 순서예요.
아래 계정·결제·클라우드는 **사용자가 직접 만들어야 하는 것**이고, 이 PR은 아무 계정도 만들지 않았어요.

## 1. 프로젝트 만들기 (사용자)
1. supabase.com 에서 프로젝트 생성 (무료로 시작, 출시할 때 Pro 월 25달러 권장 — 무료는 1주일 안 쓰면 멈춰요)
2. Authentication > Providers 에서 **Anonymous sign-ins** 켜기 (게스트 계정)
3. SQL Editor 에 `schema.sql` 실행
4. `.env` 에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 넣기 (service_role 키는 앱에 절대 넣지 않아요)

## 2. 엣지 함수 4개 (다음 작업)
| 함수 | 하는 일 |
| --- | --- |
| `find-match` | 레이팅 ±50→±100→±200→±300 범위로 상대 스냅샷 찾기, 차단·최근 상대 제외, 없으면 봇 생성. 시드를 만들어 `matches`에 저장하고 상대 사진만 돌려줌 |
| `submit-match` | `matches`의 시드·상대 사진과 서버에 있는 내 최신 스냅샷으로 `src/core/battle.ts`를 그대로 돌려 승패 계산 → 레이팅 갱신 |
| `submit-climb` | 무한 도전 기록 저장 (같은 주 최고 층만). 다음 단계에서 층별 시드를 서버가 발급해 검증 |
| `delete-account` | `auth.admin.deleteUser` → 표는 `on delete cascade`로 같이 지워짐. 구매 기록은 법정 보관분만 익명으로 남김 |

`src/core/*` 는 DOM·저장소를 쓰지 않는 순수 TypeScript라서 Deno 엣지 함수에서 그대로 import할 수 있어요.

## 3. 결제 웹훅 (RevenueCat → Supabase)
- RevenueCat 대시보드 > Integrations > Webhooks 에 `revenuecat-webhook` 엣지 함수 주소 등록
- `INITIAL_PURCHASE`, `NON_RENEWING_PURCHASE` → `purchases`에 넣고 젬 지급 (transaction_id 가 이미 있으면 무시)
- `CANCELLATION`(환불) → status=refunded, 지급한 젬 회수 (`src/game/state.ts`의 revokePurchase와 같은 규칙)

## 4. 앱에서 바꿀 곳
`src/services/index.ts` 의 `case 'supabase'` 자리에 `SupabaseBackend`(Backend 인터페이스 구현)를 넣고 `.env`에 `VITE_BACKEND=supabase`.

## 아직 남는 위험
- 지금은 코인·젬·능력치가 기기에 저장돼 있어서, 마음먹고 조작하면 스냅샷을 부풀릴 수 있어요. 1차 방어는 서버가 '계정 나이 대비 최대 전투력'을 넘는 스냅샷을 거르는 것, 근본 해결은 경제(코인·젬·강화)를 서버로 옮기는 것이에요.
