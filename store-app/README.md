# 프로게이머 키우기: 팀 리그 (스토어 출시용)

앱스토어·플레이스토어 출시를 목표로 새로 만든 버전이에요. 토스 버전(`../apps-in-toss/`)은 그대로 두었어요.
웹 코드(TypeScript + Vite)를 [Capacitor](https://capacitorjs.com)로 감싸 iOS·안드로이드 앱으로 만들어요.

## 게임
- **선수 5명 팀**: 포지션(딜러·탱커·서포터·정글러·스나이퍼)마다 한 명, 처음 고른 포지션이 에이스
- **1:1 랭크전**: 내 에이스 vs 비슷한 레이팅 상대의 에이스. 엘로 레이팅(배치 10판 K=40, 그 뒤 K=24)
- **5:5 팀전**: 같은 포지션끼리 5판, 3판 이상 이기면 승리. 서포터 전략·탱커 체력이 팀 시너지
- **무한 도전**: 1층부터 연승으로 끝없이, 10층마다 보스. 주간 최고 층 순위, 체크포인트
- **전술 카드**: 공격형 > 속공형 > 수비형 > 공격형 (상성 우위면 주는 피해 +12%)
- **시즌**: 4주, 끝나면 레이팅이 1000점 쪽으로 절반 초기화, 최고 티어로 보상
- **경기권**: 최대 5장, 15분마다 1장
- **유료화**: 젬 팩 4종, 스타터 팩, 시즌 패스, 광고 제거. 확률형(뽑기) 상품 없음, 능력치·장비 판매 없음

## 폴더
| 경로 | 내용 |
| --- | --- |
| `src/core/` | 전투·레이팅·시즌·무한 도전·상품 목록. DOM을 안 써서 서버(엣지 함수)에서도 그대로 써요 |
| `src/game/state.ts` | 게임 상태와 행동(강화, 결제 반영, 미션, 패스, 시즌 넘김) |
| `src/services/` | 서버·결제·광고 인터페이스와 모의(mock) 구현. **`index.ts`가 실제 서비스로 바꾸는 지점** |
| `src/ui/` | 화면 |
| `server/supabase/` | 실제 서버 스키마 초안과 연결 계획 |
| `test/` | 규칙 시험 (vitest) |

## 실행
```bash
cd store-app
npm install
npm run dev        # 브라우저에서 열기 (모의 서버·모의 결제)
npm test           # 규칙 시험
npm run build      # dist/ 만들기
```

모의 모드에서는 상대가 모두 **AI**(화면에 표시)이고, 결제는 **테스트 결제**(돈이 나가지 않음)예요.

## 앱으로 만들기 (계정이 생긴 뒤)
```bash
npm run build
npx cap add ios        # 맥 + Xcode 27 이상 필요 (맥이 없으면 Codemagic 같은 클라우드 빌드)
npx cap add android    # Android Studio 필요, targetSdk 36 이상
npx cap sync
```
`capacitor.config.json`의 `appId`(`com.example.progamerleague`)는 출시 전에 본인 도메인 기준으로 바꿔야 해요. 한 번 출시하면 못 바꿔요.

## 실제 서비스로 바꾸기
1. 결제: `npm i @revenuecat/purchases-capacitor` → `.env`에 `VITE_STORE=revenuecat`, 키 입력 (`src/services/revenueCatStore.ts` 초안)
2. 서버: `server/supabase/README.md` 순서대로 → `VITE_BACKEND=supabase`
3. 광고: AdMob 플러그인으로 `AdsService` 구현 (안 쓰면 `VITE_ADS=none`)

## 알려진 한계
- 저장은 아직 기기(localStorage)예요. iOS는 저장소를 비울 수 있어서 `@capacitor/preferences`나 서버 저장으로 바꿔야 해요.
- 서버를 붙이기 전까지 코인·젬은 기기에서 계산돼요(조작 가능). 랭크 결과는 서버가 다시 계산하도록 구조만 맞춰 두었어요.
- `npm audit`에 나오는 경고는 `@capacitor/cli`가 쓰는 개발용 도구(xcode, simple-plist) 쪽이라 앱 안에는 들어가지 않아요.
