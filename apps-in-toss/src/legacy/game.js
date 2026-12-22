"use strict";
/* ---------- data ---------- */
var LEAGUES=[
 {name:"동네 PC방 대회",title:"PC방 고인물",place:"동네 PC방"},
 {name:"지역 아마추어 리그",title:"아마추어 유망주",place:"동네 대회장"},
 {name:"아카데미 리그",title:"아카데미 연습생",place:"팀 합숙소"},
 {name:"국내 2부 리그",title:"2부 리그 프로",place:"작은 경기장"},
 {name:"국내 1부 리그",title:"1부 리그 주전",place:"대형 아레나"},
 {name:"아시아 컵",title:"국가대표 후보",place:"대표팀 훈련장"},
 {name:"월드 챔피언십 예선",title:"아시아 챔피언",place:"해외 경기장"},
 {name:"월드 챔피언십 결승",title:"월드챔피언",place:"월드 결승 무대"}
];
var POSITIONS=[
 {id:"dealer",name:"딜러",icon:"🎯",desc:"화력 담당",bonus:{aim:4,reflex:2},
  passive:{name:"화력 집중",icon:"🔥",desc:"크리티컬 확률이 18%에서 30%로 올라가고, 에임이 높을수록 크리 확률이 조금 더 올라가요."},
  ability:{name:"풀버스트",icon:"💥",desc:"상대에게 기본 공격의 약 2배 이상 큰 피해를 줘요."}},
 {id:"tanker",name:"탱커",icon:"🛡️",desc:"앞라인 버티기",bonus:{hp:4,mental:2},
  passive:{name:"철벽",icon:"🛡️",desc:"받는 피해가 25% 줄고, 패배 위로금이 50% 늘어나요."},
  ability:{name:"방벽 전개",icon:"🔰",desc:"체력을 20 회복하고 2턴 동안 받는 피해가 절반이 돼요."}},
 {id:"support",name:"서포터",icon:"💚",desc:"팀을 살리는 손",bonus:{strategy:4,mental:2},
  passive:{name:"응원 버프",icon:"💚",desc:"경기 중 매 턴 체력을 2 회복하고, 승리 팬 보상이 20% 늘어나요."},
  ability:{name:"버프 오버드라이브",icon:"✨",desc:"체력을 12 회복하고 남은 경기 동안 공격 피해가 40% 늘어나요."}},
 {id:"jungle",name:"정글러",icon:"🌿",desc:"맵 전체를 읽는 눈",bonus:{strategy:3,reflex:3},
  passive:{name:"갱킹 루트",icon:"🌿",desc:"경기 첫 공격 피해가 70% 늘어나고, 연습 수익이 20% 늘어나요."},
  ability:{name:"기습 갱킹",icon:"🗡️",desc:"상대에게 피해를 주고 다음 반격을 1회 무효로 만들어요."}},
 {id:"sniper",name:"스나이퍼",icon:"",desc:"한 발의 집중력",bonus:{aim:5,mental:1},
  passive:{name:"약점 조준",icon:"👁️",desc:"상대 체력이 35% 이하일 때 피해가 50% 늘어나고, 크리티컬 피해가 2.2배가 돼요."},
  ability:{name:"헤드샷",icon:"🎯",desc:"확정으로 큰 피해를 줘요. 상대 체력이 35% 이하면 피해가 50% 더 늘어나요."}}
];
var SNIPER_SVG='<svg class="pos-ic" viewBox="0 0 64 32" role="img" aria-label="저격총" xmlns="http://www.w3.org/2000/svg">'+'<path d="M2 13.5 15 11.5 19 15.5 17 21.5 6 22.5 2.5 18.5Z" fill="#7d92bd"/>'+'<path d="M4 13.8 13 12.4 14.5 15 5 16Z" fill="#aebfe0"/>'+'<rect x="16" y="12.5" width="19" height="5.5" rx="1.6" fill="#c7d4f2"/>'+'<rect x="34" y="13" width="15" height="4.4" rx="1.2" fill="#8fa3c8"/>'+'<path d="M38 14.2v2M42 14.2v2M46 14.2v2" stroke="#33477a" stroke-width="1.6" stroke-linecap="round"/>'+'<rect x="48" y="14.4" width="11" height="1.9" fill="#e6edff"/>'+'<rect x="57.5" y="13.2" width="5.5" height="4.2" rx="1" fill="#5b6f9e"/>'+'<path d="M59.5 14v2.6M61.5 14v2.6" stroke="#1ee6ff" stroke-width="1.1" stroke-linecap="round"/>'+'<rect x="22.5" y="9.8" width="2.6" height="3.2" fill="#5b6f9e"/><rect x="31" y="9.8" width="2.6" height="3.2" fill="#5b6f9e"/>'+'<rect x="19" y="5.8" width="17" height="4.6" rx="2.3" fill="#46598c"/>'+'<path d="M35 5.8h3.2l1.6 2.3-1.6 2.3H35Z" fill="#22335e"/>'+'<circle cx="38.6" cy="8.1" r="1.5" fill="#1ee6ff"/>'+'<rect x="16.6" y="6.6" width="3.2" height="3" rx="1.2" fill="#22335e"/>'+'<rect x="25.8" y="3.4" width="4.2" height="2.8" rx="1" fill="#5b6f9e"/>'+'<path d="M20 18h4.4l-1.6 8.2-3.4-.7Z" fill="#5b6f9e"/>'+'<path d="M28 18h5.4l-1.2 7.4-4.6-.8Z" fill="#7d92bd"/>'+'<path d="M44 17.6 40 27M44 17.6 48.4 27" stroke="#aebfe0" stroke-width="2.1" stroke-linecap="round"/>'+'<path d="M37.8 27.4h4.4M46.2 27.4h4.4" stroke="#aebfe0" stroke-width="2" stroke-linecap="round"/>'+'</svg>';
function posIcon(p){return p.id==="sniper"?SNIPER_SVG:p.icon}
function bonusText(p){
  return Object.keys(p.bonus).map(function(k){
    var st=STATS.filter(function(x){return x.id===k})[0];
    return (st?st.name:k)+" +"+p.bonus[k];
  }).join(" · ");
}
function skillRowsHTML(p){
  return '<div class="skill-row"><span class="skill-ic">'+p.passive.icon+'</span><div class="skill-mid">'
    +'<span class="skill-name">'+p.passive.name+'</span><span class="skill-tag">기본 패시브</span>'
    +'<div class="skill-desc">'+p.passive.desc+'</div></div></div>'
    +'<div class="skill-row"><span class="skill-ic">'+p.ability.icon+'</span><div class="skill-mid">'
    +'<span class="skill-name">'+p.ability.name+'</span><span class="skill-tag ability">어빌리티 · 2턴 충전 · 경기당 1회</span>'
    +'<div class="skill-desc">'+p.ability.desc+'</div></div></div>';
}
var STATS=[
 {id:"reflex",name:"반응속도",icon:"⚡",color:"#1ee6ff"},
 {id:"aim",name:"에임",icon:"🎯",color:"#ff3ea5"},
 {id:"strategy",name:"전략",icon:"🧠",color:"#5cb8ff"},
 {id:"mental",name:"멘탈",icon:"🔥",color:"#9d6bff"},
 {id:"hp",name:"체력",icon:"💪",color:"#2ee6a8"}
];
var EQUIP=[
 {id:"keyboard",name:"키보드",icon:"⌨️",grades:["동네 PC방 키보드","기계식 청축","프로 게이밍 키보드","레전드 커스텀 키보드","신화 룬 각인 키보드","초월 광축 키보드","불멸 티타늄 키보드","월드챔피언 키보드"]},
 {id:"mouse",name:"마우스",icon:"🖱️",grades:["기본 마우스","무선 게이밍 마우스","초경량 프로 마우스","레전드 시그니처 마우스","신화 정밀 마우스","초월 8K 폴링 마우스","불멸 카본 마우스","월드챔피언 마우스"]},
 {id:"headset",name:"헤드셋",icon:"🎧",grades:["PC방 헤드셋","노이즈캔슬링 헤드셋","대회용 헤드셋","레전드 오디오 헤드셋","신화 공간음향 헤드셋","초월 사운드 헤드셋","불멸 스튜디오 헤드셋","월드챔피언 헤드셋"]},
 {id:"chair",name:"게이밍 의자",icon:"🪑",grades:["플라스틱 의자","쿠션 의자","프로 게이밍 체어","레전드 챔피언 체어","신화 인체공학 체어","초월 마사지 체어","불멸 카본 체어","월드챔피언 체어"]}
];
/* 장비 등급 8단계: 일반 → 고급 → 희귀 → 레전드 → 신화 → 초월 → 불멸 → 월드챔피언 */
var GRADE_NAMES=["일반","고급","희귀","레전드","신화","초월","불멸","월드챔피언"];
var GRADE_COLORS=["#9fb0d8","#2ee6a8","#9d6bff","#ffc94d","#ff3ea5","#1ee6ff","#ff8a3d","#f5f7ff"];
var GRADE_BONUS=[0,6,12,18,26,36,48,62]; /* 등급별 누적 전투력 보너스 (높은 등급일수록 상승폭 확대) */
var EQUIP_COSTS=[220,650,1600,3000,5500,10000,18000]; /* 다음 등급 업그레이드 비용 */
var EQUIP_TROPHY_COSTS=[0,0,0,0,1,2,3,0]; /* 승급 대상 등급 기준 트로피 재료: 초월(인덱스 5) 1개 · 불멸(6) 2개 · 월드챔피언(7) 3개. 현재 등급 인덱스로 조회 (신화 lv4→초월=1, 초월 lv5→불멸=2, 불멸 lv6→월드챔피언=3) */
var OPP_A=["번개","새벽","폭풍","그림자","불꽃","얼음","질풍","무적","황금","심야","폭주","고요한","날쌘","묵직한","반짝이는","잠자는"];
var OPP_B=["늑대","매","호랑이","여우","용","곰","독수리","표범","기사","해적","닌자","로봇","유령","왕","검사","사수"];
/* v16: 64스테이지 상대 이름을 전부 다르게 — 스테이지 16개 블록(4라운드)마다 형용사 순환은 같고 명사만 +3씩 이동해 A×B 조합 64개가 절대 겹치지 않음 */
var OPP_NAMES=(function(){
  var arr=[];
  for(var st=0;st<64;st++){
    var r=st%16,q=Math.floor(st/16);
    arr.push(OPP_A[(r*7+3)%16]+OPP_B[(r*11+5+q*3)%16]);
  }
  return arr;
})();
var CHOICE_POOL=[
 {q:"결승 전날 밤, 어떻게 보낼까?",opts:[
   {ic:"🌙",t:"밤샘 연습",d:"마지막까지 손을 푼다",g:"에임 +2",fx:{aim:2}},
   {ic:"😴",t:"푹 자기",d:"컨디션이 곧 실력",g:"멘탈 +2",fx:{mental:2}},
   {ic:"📺",t:"상대 경기 복기",d:"약점을 찾아낸다",g:"전략 +2",fx:{strategy:2}}]},
 {q:"팬이 응원 메시지를 보냈다!",opts:[
   {ic:"💬",t:"답장하기",d:"팬과 가까워진다",g:"팬 +120",fx:{fans:120}},
   {ic:"🎥",t:"짧은 방송 켜기",d:"소통 방송 30분",g:"코인 +150",fx:{coin:150}},
   {ic:"🏋️",t:"훈련에 집중",d:"결과로 보여준다",g:"반응속도 +2",fx:{reflex:2}}]},
 {q:"장비에서 이상한 소리가 난다",opts:[
   {ic:"🔧",t:"직접 점검하기",d:"꼼꼼히 살펴본다",g:"전략 +1 · 코인 +60",fx:{strategy:1,coin:60}},
   {ic:"🛒",t:"새 부품 주문",d:"투자라고 생각하자",g:"에임 +2",fx:{aim:2}},
   {ic:"🧘",t:"스트레칭 하기",d:"몸부터 챙긴다",g:"체력 +2",fx:{hp:2}}]},
 {q:"코치가 특별 훈련을 제안했다",opts:[
   {ic:"⚡",t:"반응속도 훈련",d:"0.1초를 줄인다",g:"반응속도 +2",fx:{reflex:2}},
   {ic:"🧠",t:"전술 공부",d:"판 전체를 읽는다",g:"전략 +2",fx:{strategy:2}},
   {ic:"🏃",t:"체력 단련",d:"후반에도 흔들림 없이",g:"체력 +2",fx:{hp:2}}]},
 {q:"라이벌이 도발 메시지를 보냈다",opts:[
   {ic:"🔥",t:"정면 승부 선언",d:"팬들이 열광한다",g:"팬 +150",fx:{fans:150}},
   {ic:"😌",t:"쿨하게 무시",d:"멘탈이 단단해진다",g:"멘탈 +2",fx:{mental:2}},
   {ic:"🎯",t:"연습량 늘리기",d:"말보다 실력으로",g:"에임 +2",fx:{aim:2}}]},
 {q:"쉬는 날, 무엇을 할까?",opts:[
   {ic:"🍜",t:"맛집 탐방",d:"잘 먹어야 잘한다",g:"체력 +2",fx:{hp:2}},
   {ic:"🎮",t:"다른 게임 즐기기",d:"새로운 감각을 얻는다",g:"반응속도 +1 · 멘탈 +1",fx:{reflex:1,mental:1}},
   {ic:"📱",t:"팬 소통 방송",d:"일상을 공유한다",g:"팬 +100 · 코인 +80",fx:{fans:100,coin:80}}]},
 {cat:"위기",q:"손목이 찌릿하게 아프다. 내일 경기인데…",opts:[
   {ic:"🏥",t:"병원 다녀오기",d:"무리하지 않는 게 프로",g:"체력 +3",fx:{hp:3}},
   {ic:"🧊",t:"찜질하고 가볍게 연습",d:"감각만 유지한다",g:"체력 +1 · 에임 +1",fx:{hp:1,aim:1}},
   {ic:"💪",t:"그냥 풀 연습 강행",d:"오늘만 버티자",g:"에임 +3",fx:{aim:3}}]},
 {cat:"경기",q:"새 패치로 메타가 완전히 바뀌었다!",opts:[
   {ic:"🧪",t:"새 조합 실험하기",d:"먼저 적응하는 사람이 이긴다",g:"전략 +3",fx:{strategy:3}},
   {ic:"📊",t:"상위권 경기 분석",d:"데이터부터 모은다",g:"전략 +2 · 반응속도 +1",fx:{strategy:2,reflex:1}},
   {ic:"🎯",t:"내 주특기 더 파기",d:"메타가 뭐든 내 플레이로",g:"에임 +2 · 멘탈 +1",fx:{aim:2,mental:1}}]},
 {cat:"팬",q:"내 하이라이트 클립이 갑자기 바이럴됐다!",opts:[
   {ic:"🎬",t:"후속 영상 올리기",d:"물 들어올 때 노 젓기",g:"팬 +260",fx:{fans:260}},
   {ic:"🙏",t:"감사 인사 글 쓰기",d:"겸손한 모습이 더 좋다",g:"팬 +150 · 멘탈 +1",fx:{fans:150,mental:1}},
   {ic:"🏋️",t:"훈련 영상 찍기",d:"실력으로 증명한다",g:"팬 +100 · 코인 +120",fx:{fans:100,coin:120}}]},
 {cat:"일상",q:"부모님이 응원하러 경기장에 오신다고 한다",opts:[
   {ic:"💐",t:"좋은 자리 예약하기",d:"가장 잘 보이는 곳으로",g:"멘탈 +3",fx:{mental:3}},
   {ic:"🍽️",t:"경기 후 식사 약속",d:"이기고 맛있게 먹자",g:"체력 +2 · 멘탈 +1",fx:{hp:2,mental:1}},
   {ic:"🎥",t:"부모님께 방송 보여드리기",d:"내 세계를 소개한다",g:"팬 +80 · 멘탈 +2",fx:{fans:80,mental:2}}]},
 {cat:"팀",q:"팀 회식 자리, 주장 형이 고민 상담을 청했다",opts:[
   {ic:"🍻",t:"끝까지 이야기 듣기",d:"팀워크가 쌓인다",g:"멘탈 +2 · 전략 +1",fx:{mental:2,strategy:1}},
   {ic:"🏠",t:"일찍 귀가해 휴식",d:"내일 훈련이 먼저",g:"체력 +3",fx:{hp:3}},
   {ic:"🎤",t:"노래방에서 분위기 띄우기",d:"팀의 에너자이저",g:"팬 +60 · 멘탈 +2",fx:{fans:60,mental:2}}]},
 {cat:"위기",q:"3연패 슬럼프… 손이 예전 같지 않다",opts:[
   {ic:"📓",t:"복기 노트 처음부터 읽기",d:"기본으로 돌아간다",g:"전략 +2 · 멘탈 +1",fx:{strategy:2,mental:1}},
   {ic:"🌳",t:"하루 완전히 쉬기",d:"머리를 비우는 것도 훈련",g:"멘탈 +3",fx:{mental:3}},
   {ic:"🥊",t:"연습 경기 10판 돌리기",d:"양으로 슬럼프를 뚫는다",g:"반응속도 +2 · 에임 +1",fx:{reflex:2,aim:1}}]},
 {cat:"스폰서",q:"게이밍 기어 브랜드에서 협찬 제안이 왔다",opts:[
   {ic:"🤝",t:"협찬 받기",d:"장비도, 인지도도 업",g:"코인 +320",fx:{coin:320}},
   {ic:"📸",t:"제품 리뷰 방송 하기",d:"팬들과 함께 언박싱",g:"코인 +180 · 팬 +120",fx:{coin:180,fans:120}},
   {ic:"🚫",t:"경기에만 집중하기",d:"아직은 때가 아니다",g:"멘탈 +2 · 에임 +1",fx:{mental:2,aim:1}}]},
 {cat:"경기",q:"올스타 투표 후보에 내 이름이 올랐다!",opts:[
   {ic:"🗳️",t:"팬들에게 투표 부탁하기",d:"함께 만드는 올스타",g:"팬 +200",fx:{fans:200}},
   {ic:"⭐",t:"올스타전 대비 연습",d:"쇼맨십도 실력이다",g:"반응속도 +2 · 팬 +80",fx:{reflex:2,fans:80}},
   {ic:"😎",t:"담담하게 일상 유지",d:"흔들리지 않는 루틴",g:"멘탈 +2 · 체력 +1",fx:{mental:2,hp:1}}]},
 {cat:"팬",q:"팬미팅에서 어린 팬이 사인을 부탁했다",opts:[
   {ic:"✍️",t:"정성껏 사인하고 사진 찍기",d:"이 팬은 평생 간다",g:"팬 +180",fx:{fans:180}},
   {ic:"🎁",t:"내 키캡 선물하기",d:"작은 선물의 큰 감동",g:"팬 +140 · 멘탈 +1",fx:{fans:140,mental:1}},
   {ic:"💬",t:"프로 되는 법 조언하기",d:"꿈을 응원하는 선배",g:"팬 +100 · 전략 +1",fx:{fans:100,strategy:1}}]},
 {cat:"팀",q:"코치가 새로운 전술을 시험해보자고 한다",opts:[
   {ic:"🧩",t:"전술 연습에 올인",d:"팀의 새 무기가 된다",g:"전략 +3",fx:{strategy:3}},
   {ic:"🗣️",t:"내 의견도 제안하기",d:"선수 시점의 아이디어",g:"전략 +2 · 멘탈 +1",fx:{strategy:2,mental:1}},
   {ic:"🎯",t:"기존 플레이 다듬기",d:"완성도를 높인다",g:"에임 +2 · 반응속도 +1",fx:{aim:2,reflex:1}}]}
];


/* ---------- 출시 설정 ----------
   토스 앱(앱인토스)에서는 빌드 단계에서 아래 Platform 어댑터에
   @apps-in-toss/web-framework의 네이티브 저장소·보상형 광고·게임센터
   리더보드·닉네임 중복확인(checkNickname) 함수를 연결해요.
   별도 구매 상품은 없고, 코인은 보상형 광고와 게임 플레이로만 얻어요.
   연결이 없는 환경에서는 임의의 보상이나 순위를 만들지 않고,
   저장은 localStorage → 메모리 순 폴백으로 동작해요. */
var APP_VERSION="1.2.0";
var SAVE_KEY="progamer-save-v1";
var _memStore={};
/* localStorage 폴백: 샌드박스 iframe·시크릿 모드처럼 막힌 환경에서는 null을 돌려줘요 */
function _lsStore(){
  try{
    if(typeof window!=="undefined"&&window.localStorage){
      var k="__pg_test__";window.localStorage.setItem(k,"1");window.localStorage.removeItem(k);
      return window.localStorage;
    }
  }catch(e){}
  return null;
}
/* ---------- window.ProgamerPlatform 브리지 계약 (앱인토스 웹뷰 연결용) ----------
   브리지가 있으면 아래 함수를 우선 사용하고, 없으면 웹 폴백으로 동작해요.
   각 함수는 값을 직접 돌려주거나 Promise를 돌려줘도 돼요.
   - storageGet(key): string | null           저장된 문자열 읽기
   - storageSet(key, value)                    문자열 저장 (JSON 문자열)
   - storageRemove(key)                        저장값 삭제
   - showRewardedAd(): Promise<boolean>        보상형 광고. 끝까지 본 경우에만 true
   - submitScore(score)                        게임센터 리더보드 점수 제출
   - openLeaderboard()                         전체 순위(리더보드) 열기
   - checkNickname(nick): Promise<boolean|null> 사용 가능 true · 중복 false · 확인 불가 null
   - requestReview()                           앱 평가 요청
   - logEvent(name, params)                    분석 이벤트 기록
   - haptic()                                  짧은 진동
   브리지가 없는 일반 웹/미리보기에서는 localStorage → _memStore 순으로 저장해요. */
var Platform={
  bridge:function(){return (typeof window!=="undefined"&&window.ProgamerPlatform)||null},
  storageGet:function(key){
    var b=this.bridge();
    if(b&&b.storageGet)return Promise.resolve().then(function(){return b.storageGet(key)});
    var ls=_lsStore();
    if(ls){try{var v=ls.getItem(key);if(v!==null&&v!==undefined)return Promise.resolve(v)}catch(e){}}
    return Promise.resolve(Object.prototype.hasOwnProperty.call(_memStore,key)?_memStore[key]:null);
  },
  storageSet:function(key,value){
    var b=this.bridge();
    if(b&&b.storageSet)return Promise.resolve().then(function(){return b.storageSet(key,value)});
    _memStore[key]=value;
    var ls=_lsStore();
    if(ls){try{ls.setItem(key,value)}catch(e){}}
    return Promise.resolve();
  },
  storageRemove:function(key){
    var b=this.bridge();
    if(b&&b.storageRemove)return Promise.resolve().then(function(){return b.storageRemove(key)});
    delete _memStore[key];
    var ls=_lsStore();
    if(ls){try{ls.removeItem(key)}catch(e){}}
    return Promise.resolve();
  },
  /* 보상형 광고: 끝까지 본 경우(userEarnedReward)에만 true로 resolve */
  showRewardedAd:function(){
    var b=this.bridge();
    if(b&&b.showRewardedAd)return Promise.resolve(b.showRewardedAd());
    return Promise.resolve(false);
  },
  adsAvailable:function(){var b=this.bridge();if(!b)return false;if(typeof b.adsAvailable==="function"){try{return !!b.adsAvailable()}catch(e){return false}}return !!b.showRewardedAd},
  submitScore:function(score){
    var b=this.bridge();
    if(b&&b.submitScore)return Promise.resolve(b.submitScore(score)).catch(function(){});
    return Promise.resolve();
  },
  openLeaderboard:function(){
    var b=this.bridge();
    if(b&&b.openLeaderboard){b.openLeaderboard();return true}
    return false;
  },
  /* 닉네임 중복확인: 서버 기준 사용 가능하면 true, 이미 쓰이고 있으면 false.
     브리지가 없으면 null을 돌려주고, 화면에서는 기기 내 기록·예약어·
     상대 선수 이름과의 중복만 검사해요. 전체 이용자 중복은 서버 연결이 필요해요. */
  checkNickname:function(nick){
    var b=this.bridge();
    if(b&&b.checkNickname)return Promise.resolve(b.checkNickname(nick));
    return Promise.resolve(null);
  },
  nicknameCheckAvailable:function(){var b=this.bridge();return !!(b&&b.checkNickname)},
  requestReview:function(){
    var b=this.bridge();
    if(b&&b.requestReview){b.requestReview();return true}
    return false;
  },
  log:function(name,params){
    var b=this.bridge();
    if(b&&b.logEvent){try{b.logEvent(name,params||{})}catch(e){}}
  },
  haptic:function(){
    var b=this.bridge();
    if(b&&b.haptic){try{b.haptic();return}catch(e){}}
    if(navigator.vibrate)navigator.vibrate(18);
  },
  /* 모달/시트 열림 상태를 알려 토스 뒤로가기(backEvent)로 먼저 닫히게 해요 */
  modalState:function(open){
    var b=this.bridge();
    if(b&&b.setModalOpen){try{b.setModalOpen(!!open)}catch(e){}}
  }
};
/* ---------- 컨디션 · 광고 일일 제한 · 주간 시즌 상수 (밸런스 조정은 여기서) ---------- */
var COND_MAX=3,COND_REGEN_MIN=20,COND_AD_PER_DAY=2; /* 컨디션 최대 칸 · 회복 주기(분) · 광고 회복 하루 횟수 */
var TICKET_COND_COST=2; /* 리롤권 2장으로 컨디션 +1 즉시 회복 (광고 회복 횟수를 다 썼을 때도 사용 가능) */
var AD_COIN_PER_DAY=3,AD_OFFLINE_PER_DAY=2,AD_CHOICE_PER_DAY=1; /* 광고 일일 한도 (KST 자정 초기화) */
var AD_TIMEOUT_MS=180000; /* 광고 세션 최후 안전제한(3분) — 로드·표시 시작 15초 타임아웃은 platform.ts가 처리하고,
   광고가 화면에 뜨면 사용자가 보는 시간은 자유라서 콜백 이벤트로 판단(콜백이 영영 안 올 때만 실패 처리) */
var AD_FAIL_MSG="지금은 광고를 불러올 수 없어요. 잠시 후 다시 시도해 주세요.";
var AD_EXHAUSTED_MSG="오늘 광고 횟수를 다 썼어요 (자정 초기화)";
var SEASON_BASE=300,SEASON_WIN_PTS=30,SEASON_BOSS_PTS=60,SEASON_MISSION_PTS=100,SEASON_DAILY_WIN_CAP=10; /* 주간 시즌 점수 공식(꾸준함 기준): 기본 300 + 하루 최대 10승까지 승리×30 + 보스 첫 격파×60 + 일일 미션 3개 올클리어 완료일×100 */
var FINAL_REPLAY_DAILY_CAP=5,FINAL_REPLAY_COIN_RATE=0.2; /* 최종 보스(64스테이지) 반복 승리: 하루 5판까지 코인 20%·트로피 0, 초과 시 보상 없음 */
var FAN_BONUS_UNIT=1000,FAN_BONUS_PER_UNIT=0.02,FAN_BONUS_MAX=0.30; /* 팬 1,000명당 연습 수익 +2%, 상한 +30%(15,000명에서 최대) */
var RETIRE_MIN_STAGE=16,INHERIT_COIN_PER_STAGE=20; /* 은퇴 가능 최소 스테이지 인덱스: 17스테이지(아카데미 리그) 이상 · 계승 시작 코인 = 최고 스테이지(표시 번호)×20 */
/* ---------- v13 초반 이탈 방지 상수 ---------- */
var FIRST_BOSS_POWER=140; /* 1리그 보스(스테이지 8, st===7) 전투력 188→140 (첫 접속 안에 첫 보스 격파 가능) */
var PRACTICE_DAILY_CAP=3,PRACTICE_COIN_RATE=0.3; /* 연습 경기: 하루 3판 · 컨디션 소모 0 · 승리 코인 30% · 스테이지/시즌 점수 없음 */
var BOSS_RETRY_STEP=10,BOSS_RETRY_MAX=30; /* 보스 재도전 보정: 같은 보스에게 질 때마다 다음 판 체력 -10% (최대 -30%, 승리·스테이지 변경 시 초기화, 일반 스테이지 제외) */
var ROOKIE_FRAME_TITLE="루키 오브 더 위크";
var ROOKIE_GOALS=[
 {n:1,lb:"보스",t:"첫 보스 격파 (지역 아마추어 리그 승급)",rewardText:"🎟️ 리롤권 3장",reward:{ticket:3},done:function(){return Math.max(S.stage||0,S.bestStage||0)>=8}},
 {n:2,lb:"장비",t:"장비 하나 고급으로 올리기",rewardText:"🪙 200",reward:{coin:200},done:function(){return EQUIP.some(function(e){return (S.equip[e.id]||0)>=1})}},
 {n:3,lb:"미션",t:"일일 미션 3개 모두 완료",rewardText:"🪙 200",reward:{coin:200},done:function(){return (S.missionFullDays||0)>=1}},
 {n:4,lb:"12S",t:"12스테이지 도달",rewardText:"🎟️ 리롤권 3장",reward:{ticket:3},done:function(){return Math.max(S.stage||0,S.bestStage||0)>=11}},
 {n:5,lb:"연습",t:"연습 수익 두 번 받기",rewardText:"🪙 200",reward:{coin:200},done:function(){return (S.offlineClaims||0)>=2}},
 {n:6,lb:"카드",t:"선택 카드 누적 6번 고르기",rewardText:"🎟️ 리롤권 3장",reward:{ticket:3},done:function(){return (S.choicePicks||0)>=6}},
 {n:7,lb:"16S",t:"아카데미 리그 진출 (16스테이지 보스 격파)",rewardText:"🏆 칭호 '루키 오브 더 위크' + 전용 프레임",reward:{title:ROOKIE_FRAME_TITLE,frame:true},done:function(){return Math.max(S.stage||0,S.bestStage||0)>=16}}
];
var FIRST_SEASON_ROOKIE_BONUS=300; /* 가입 후 첫 주간 시즌이 3일 미만 남았을 때 1회 지급하는 루키 참가 보상 */
var _sessionBattles=0,_adOfferLogged={},_createViewLogged=false;

/* 한국 시간 기준 날짜 (일일 미션·출석·선택 카드 초기화 기준) */
function kstNow(){return new Date(Date.now()+9*3600000)}
function todayKey(){
  var d=kstNow();
  return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0")+"-"+String(d.getUTCDate()).padStart(2,"0");
}
function daySeed(){
  var t=todayKey().split("-");
  return (+t[0])*372+(+t[1])*31+(+t[2]);
}
/* KST 날짜 키(YYYY-MM-DD) — 가입일 이후 지난 일수 계산용 */
function kstKeyOf(ms){
  var d=new Date(ms+9*3600000);
  return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0")+"-"+String(d.getUTCDate()).padStart(2,"0");
}
/* 가입 후 지난 일수 (가입 당일 0 · 다음 날 1 ...) */
function daysSinceJoin(){
  if(!S||!S.createdAt)return 0;
  var diff=Math.round((Date.parse(todayKey()) - Date.parse(kstKeyOf(S.createdAt)))/86400000);
  return Math.max(0,isNaN(diff)?0:diff);
}
/* KST 시각 HH:MM 표기 */
function formatHM(ms){
  var d=new Date(ms+9*3600000);
  return String(d.getUTCHours()).padStart(2,"0")+":"+String(d.getUTCMinutes()).padStart(2,"0");
}

/* ---------- 게임 상태 ---------- */
var S=null;
function defaultUI(){
  return {tab:"home",battle:null,choiceIdx:0,choiceDone:false,adChoiceUsed:false,toastTimer:null,
    dailyDate:"",missionsClaimed:{},attendDay:1,lastAttendDate:"",welcomeGift:true,
    rankTab:"season",rankJoined:true,hall:[],
    giftHistory:[],eventTab:"attend",eventHideDate:"",
    dealsBought:{},shopCounts:{},rating:0,rankId:"#PG"+Math.floor(1000+Math.random()*9000),
    settings:{bright:false,sound:true,bgm:true},battleSpeed:1,
    condAdUsed:0,adCoinUsed:0,adOfflineUsed:0,
    seasonKey:"",seasonPaid:{},seasonGifts:[]};
}
var ui=defaultUI();
var draft={nick:"",pos:"dealer",accent:"#1ee6ff",stage:0,skillOpen:false};
/* 이탈 지점 분석 로그: Platform.log(토스 분석) + window.__pgLogHist(로컬 기록, 토스 외 환경에서도 검증 가능) */
var _pgLogHist=[];
if(typeof window!=="undefined")window.__pgLogHist=_pgLogHist;
function safeLog(name,payload){
  try{
    _pgLogHist.push({name:name,payload:payload||{},at:Date.now()});
    if(_pgLogHist.length>400)_pgLogHist.shift();
  }catch(e){}
  try{Platform.log(name,payload);}catch(e){}
}
function _markAdOffer(placement){
  try{
    if(_adOfferLogged[placement])return;
    _adOfferLogged[placement]=true;
    safeLog("ad_offer",{placement:placement});
  }catch(e){}
}

/* ---------- 닉네임 입력 · 중복확인 ----------
   닉네임을 입력하고 중복확인을 통과해야만 게임을 시작할 수 있어요.
   입력값을 바꾸면 확인 결과가 초기화돼 다시 확인해야 해요. */
var RESERVED_NICKS=["운영자","관리자","시스템","고객센터","공지","프로게이머키우기","무명게이머",
  "admin","administrator","gm","system","toss","토스","앱인토스"];
/* ---------- 닉네임 욕설·비속어 필터 ----------
   공백·기호·숫자(리트 표기)를 걷어내고 소문자로 맞춘 뒤 비교해요.
   초성 변형(ㅅㅂ, ㅂㅅ)과 영문 표기도 함께 막아요. */
var BAD_WORDS=["시발","씨발","씨빨","시빨","씨팔","시팔","개새끼","개새키","개색끼","개쉐끼","병신","븅신","빙신","지랄","좆","좃","썅","엠창","니엄마","느금마","꺼져","닥쳐","후레자식","호로자식","개같","걸레같",
  "ㅅㅂ","ㅆㅂ","ㅂㅅ","ㅈㄹ","ㄱㅅㄲ","ㅁㅊㄴ","ㅆㅅㅌ","ㅅㅍ","ㅂㅈ","ㅈㅈ","ㅗㅗ","ㄲㅈ",
  "fuck","fck","fuk","phuck","shit","bitch","asshole","dickhead","cunt","pussy","whore","slut","sex","nigger","nigga","faggot","retard","rapist",
  "tlqkf","qudtls","sibal","shibal","ssibal","byungshin","jiral","jonna","jot"];
var BAD_WORD_SEP=/[\s_\-\.\,\!\?\@\#\$\%\^\&\*\(\)\[\]\{\}\~\+\=\|\\\/\:\;\'"]/g;
var LEET_MAP={0:"o",1:"i",3:"e",4:"a",5:"s",7:"t",8:"b"};
function normalizeBadWord(s){
  return String(s==null?"":s).normalize("NFC").toLowerCase()
    .replace(/[0134578]/g,function(c){return LEET_MAP[c]})
    .replace(BAD_WORD_SEP,"");
}
function containsBadWord(raw){
  var n=normalizeBadWord(raw);
  if(!n)return false;
  var collapsed=n.replace(/(.)\1+/g,"$1");
  return BAD_WORDS.some(function(w){return n.indexOf(w)>=0||collapsed.indexOf(w)>=0});
}
var nickCheck={value:"",status:"idle",reason:""}; /* idle|checking|ok|dup|error */
var nickStarting=false;
function validateNick(raw){
  var nick=String(raw==null?"":raw).trim().normalize("NFC");
  if(!nick)return{ok:false,nick:nick,msg:"닉네임을 입력해주세요."};
  if(nick.length<2)return{ok:false,nick:nick,msg:"닉네임을 2자 이상 입력해주세요."};
  if(nick.length>10)return{ok:false,nick:nick,msg:"닉네임은 10자까지 쓸 수 있어요."};
  if(containsBadWord(nick))return{ok:false,nick:nick,msg:"사용할 수 없는 표현이 포함돼 있어요."};
  if(!/^[가-힣a-zA-Z0-9_]+$/.test(nick))return{ok:false,nick:nick,msg:"닉네임은 한글·영문·숫자·_ 만 쓸 수 있어요. (공백 불가)"};
  return{ok:true,nick:nick,msg:""};
}
/* 대소문자와 _ 위치만 다른 닉네임도 같은 이름으로 봐요 */
function nickKey(nick){return String(nick).trim().normalize("NFC").toLowerCase().replace(/_/g,"")}
function localNickConflict(nick,allowNick){
  var key=nickKey(nick);
  if(allowNick&&nickKey(allowNick)===key)return "";
  if(RESERVED_NICKS.some(function(r){return nickKey(r)===key}))return "reserved";
  for(var st=0;st<64;st++)if(nickKey(oppName(st))===key)return "taken";
  if((ui.hall||[]).some(function(h){return nickKey(h.name)===key}))return "taken";
  if(S&&nickKey(S.nick)===key)return "taken";
  return "";
}
function checkNicknameAvailable(nick,allowNick){
  var conflict=localNickConflict(nick,allowNick);
  if(conflict)return Promise.resolve({ok:false,reason:conflict});
  return Platform.checkNickname(nick).then(function(res){
    if(res===false)return{ok:false,reason:"taken"};
    return{ok:true,reason:res===true?"server":"local"};
  }).catch(function(){return{ok:false,reason:"error"}});
}
function syncCreateNickUI(){
  var input=document.getElementById("nick"),msg=document.getElementById("nick-msg"),
      check=document.getElementById("nick-check"),start=document.getElementById("start");
  if(!input||!msg||!check||!start)return;
  var v=validateNick(draft.nick),state="warn",text="",canCheck=false,canStart=false;
  var checked=nickCheck.value===v.nick;
  if(checked&&nickCheck.status==="checking"){
    text="중복 확인 중…";
  }else if(!v.ok){
    text=v.nick?v.msg:"닉네임을 입력하고 중복확인을 해주세요. 닉네임 없이는 시작할 수 없어요.";
    state=v.nick?"bad":"warn";
  }else if(checked&&nickCheck.status==="ok"){
    text=nickCheck.reason==="server"?"✓ 사용 가능한 닉네임이에요."
      :"✓ 이 기기 기록에서는 사용 가능한 닉네임이에요.";
    state="ok";canStart=true;
  }else if(checked&&nickCheck.status==="dup"){
    text=nickCheck.reason==="reserved"
      ?"사용할 수 없는 닉네임이에요. 다른 닉네임을 입력해주세요."
      :"이미 사용 중인 닉네임이에요. 다른 닉네임을 입력해주세요.";
    state="bad";canCheck=true;
  }else if(checked&&nickCheck.status==="error"){
    text="중복확인에 실패했어요. 다시 시도해주세요.";state="bad";canCheck=true;
  }else{
    text="중복확인 버튼을 눌러주세요. 확인이 끝나야 시작할 수 있어요.";canCheck=true;
  }
  msg.textContent=text;
  msg.className="nick-msg "+state;
  input.className=state==="ok"?"nick-ok":state==="bad"?"nick-bad":"";
  input.setAttribute("aria-invalid",state==="bad"?"true":"false");
  check.disabled=!canCheck;
  check.textContent=(checked&&nickCheck.status==="checking")?"확인 중…":"중복확인";
  start.disabled=!canStart||nickStarting;
}
function runNickCheck(isAuto){
  var v=validateNick(draft.nick);
  if(!v.ok){
    syncCreateNickUI();
    var input=document.getElementById("nick");if(input)input.focus();
    return;
  }
  if(nickCheck.status==="checking"&&nickCheck.value===v.nick)return;
  nickCheck={value:v.nick,status:"checking",reason:""};
  syncCreateNickUI();
  checkNicknameAvailable(v.nick).then(function(res){
    if(validateNick(draft.nick).nick!==v.nick)return; /* 확인 중 입력이 바뀜 */
    nickCheck={value:v.nick,status:res.ok?"ok":(res.reason==="error"?"error":"dup"),reason:res.reason||""};
    syncCreateNickUI();
    safeLog("nick_check",{ok:!!res.ok,reason:res.reason||"",auto:!!isAuto});
  });
}
/* #9 추천 닉네임: 상대 이름 목록(형용사×명사) 조합 + 숫자 2자리 (10자 이하) */
function recommendNick(){
  for(var t=0;t<30;t++){
    var nick=OPP_A[Math.floor(Math.random()*OPP_A.length)]+OPP_B[Math.floor(Math.random()*OPP_B.length)]+String(Math.floor(Math.random()*90)+10);
    if(validateNick(nick).ok&&!localNickConflict(nick))return nick;
  }
  return "새벽늑대"+String(Math.floor(Math.random()*90)+10);
}

function newState(){
  var pos=POSITIONS.filter(function(p){return p.id===draft.pos})[0];
  var stats={reflex:12,aim:12,strategy:12,mental:12,hp:12};
  Object.keys(pos.bonus).forEach(function(k){stats[k]+=pos.bonus[k]});
  return {
    nick:draft.nick.trim().normalize("NFC"),pos:pos,accent:draft.accent,
    age:17,coin:350,trophy:0,ticket:0,fans:32,stage:0,stats:stats,createdAt:Date.now(),lastOfflineAt:Date.now(),
    cond:COND_MAX,condAt:Date.now(),seasonWins:0,seasonStages:0,seasonBoss:0,seasonDays:{},
    champion:false,championAt:0,bestStage:0,finalReplay:{date:"",count:0},
    equip:{keyboard:0,mouse:0,headset:0,chair:0},
    wins:0,losses:0,inherit:0,abilityUses:0,lossStreak:0,title:"",ownedTitles:[],frame:false,rookieFrame:false,
    missions:{match:0,upgrade:0,choice:0},
    /* v13: 보스 재도전 보정 · 연습 경기 일일 기록 · 루키 7일 목표 · 첫 시즌 루키 보상 */
    bossRetry:{stage:-1,count:0},practice:{date:"",count:0},rookie:{claimed:{}},
    missionFullDays:0,offlineClaims:0,choicePicks:0,abilityTipDone:false,
    joinSeasonKey:seasonKeyNow(),firstSeasonRookieDone:false,
    career:[{t:"PC방에서 첫 발을 떼다",d:"동네 PC방 대회에 출전 신청을 했다. 여기서부터 시작이다.",chip:"프로 데뷔"}]
  };
}
function leagueIdx(){return Math.min(7,Math.floor(S.stage/8))}
function isBoss(st){return st%8===7}
function equipBonus(){var b=0;EQUIP.forEach(function(e){b+=GRADE_BONUS[S.equip[e.id]]||0});return b}
function power(){return calcPower(S.stats,S.equip);}
function oppName(st){return OPP_NAMES[st]}
function oppPower(st){if(st===7)return FIRST_BOSS_POWER;return Math.round(58+st*13+0.2*st*st+(isBoss(st)?26+0.4*st:0))} /* v10 곡선 유지 · v13: 1리그 보스(스테이지 8)만 140 고정 */
/* 보스 재도전 보정: 같은 보스에게 진 횟수 × 10% (최대 -30%) · 일반 스테이지에는 절대 적용하지 않음 */
function bossRetryPct(st){
  if(!S||!isBoss(st))return 0;
  var r=S.bossRetry;
  if(!r||r.stage!==st)return 0;
  return Math.min(BOSS_RETRY_MAX,Math.max(0,(+r.count||0))*BOSS_RETRY_STEP);
}
function oppPowerEff(st){
  var base=oppPower(st),pct=bossRetryPct(st);
  if(pct>0)base=Math.max(1,Math.round(base*(1-pct/100)));
  return base;
}
function calcPower(stats,equip){
  var t=0;
  EQUIP.forEach(function(e){t+=GRADE_BONUS[(equip&&equip[e.id])||0]||0});
  STATS.forEach(function(s){t+=(stats&&stats[s.id])||0});
  return t;
}
function fmt(n){return n.toLocaleString("ko-KR")}
function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
/* ---------- 한글 조사 자동 판별 ----------
   josa("번개늑대","을","를") → "를" · josa("새벽매","을","를") → "을"
   마지막 글자의 받침 유무로 조사를 고르고, 숫자는 읽는 소리 기준으로 판별해요. */
function hasBatchim(word){
  var s=String(word==null?"":word).trim();
  if(!s)return false;
  var ch=s.charAt(s.length-1),c=ch.charCodeAt(0);
  if(c>=0xAC00&&c<=0xD7A3)return ((c-0xAC00)%28)!==0;
  if(c>=48&&c<=57){var map=[true,true,false,true,false,false,true,true,true,false];return map[c-48];}
  if(/[a-z]/i.test(ch))return ["l","m","n","r"].indexOf(ch.toLowerCase())>=0;
  return false;
}
function josa(word,a,b){return hasBatchim(word)?a:b}
function josaRo(word){
  var s=String(word==null?"":word).trim(),ch=s.charAt(s.length-1),c=ch.charCodeAt(0);
  if(c>=0xAC00&&c<=0xD7A3){var last=(c-0xAC00)%28;return (last===0||last===8)?"로":"으로"}
  return hasBatchim(s)?"으로":"로";
}
/* ---------- 패배 모달 아이콘 (이모지 깨짐 방지용 SVG) ---------- */
var DEFEAT_SVG='<svg width="58" height="58" viewBox="0 0 64 64" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'
  +'<rect x="12" y="8" width="40" height="48" rx="7" fill="#101736" stroke="#1ee6ff" stroke-width="2.5"/>'
  +'<path d="M12 18h8M12 26h8M12 34h8M12 42h8M12 50h8" stroke="#1ee6ff" stroke-width="2.5" stroke-linecap="round"/>'
  +'<path d="M27 22h17M27 30h17M27 38h11" stroke="#9fb0d8" stroke-width="2.5" stroke-linecap="round"/>'
  +'<path d="M38 47l11-11 4 4-11 11-5 1 1-5z" fill="#ffc94d"/>'
  +'</svg>';
/* ---------- 능력치 5종 역할 보정 ---------- */
function offlineCapHours(){
  if(!S)return 8;
  return Math.min(12,8+Math.min(4,Math.floor(Math.max(0,(S.stats.hp-12))/12))); /* 체력: 기본 8시간 + 최대 4시간 */
}
function oppReflex(st){return 10+Math.floor(st*0.45)} /* 반응속도 의존 선공 판정 */
function aimCritBonus(){return Math.min(0.12,Math.max(0,(S.stats.aim-12))*0.003)} /* 에임: 크리 확률 보정(상한 +12%p) */
function reflexDodge(){return Math.min(0.15,Math.max(0,(S.stats.reflex-12))*0.004)} /* 반응속도: 회피 확률(상한 15%) */
function strategyBossBonus(){return Math.min(0.30,Math.max(0,(S.stats.strategy-12))*0.01)} /* 전략: 보스전 추가 데미지(상한 +30%) */
function mentalSlumpBonus(){return Math.min(0.20,Math.max(0,(S.lossStreak||0))*0.05)} /* 멘탈: 연패 보정(최대 +20%) */
function matchupText(my,op){
  var d=my-op;
  if(d>=15)return "💡 전투력이 확실히 앞서요. 안정적으로 이길 수 있어요!";
  if(d>=1)return "💡 전투력이 살짝 앞서요. 근소한 우세예요!";
  if(d===0)return "💡 전투력이 막상막하예요. 선공을 잡으면 유리해요!";
  if(d>=-14)return "💡 상대가 조금 강해요. 강화하면 승률이 올라가요!";
  return "💡 상대가 많이 강해요. 성장 탭에서 강화가 필요해요!";
}

/* ---------- 경기 전 예상 승률 (경량 시뮬레이션) ----------
   실제 전투(battleTick·useAbility)와 같은 대매지·패시브·어빌리티 공식을 따라가는
   간이 시뮬레이션 48판을 전용 시드 난수로 돌려 승률을 계산해요.
   Math.random()은 건드리지 않고, 렌더 중에도 수 ms 안에 끝나요. */
var WIN_EST_SIMS=48;
function _estRng(seed){
  var a=seed>>>0;
  return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
function _simBattleWin(seed,st,myPowOverride){
  var rng=_estRng(seed);
  var pid=S.pos.id,my=(myPowOverride==null?power():myPowOverride),op=oppPowerEff(st),boss=isBoss(st),ratio=my/op;
  var myHP=100,opHP=100,turn=0,shieldTurns=0,oppStun=false,atkBuff=false,abilityUsed=false;
  var first=S.stats.reflex>=oppReflex(st);
  var critChance=(pid==="dealer"?0.30:0.18)+aimCritBonus();
  var dodge=reflexDodge(),bossBonus=boss?strategyBossBonus():0,slump=mentalSlumpBonus();
  var playerHit=function(){
    if(turn>=2&&!abilityUsed){ /* 어빌리티는 2턴 충전 후 자동 사용한다고 가정 */
      abilityUsed=true;
      if(pid==="dealer"){opHP=Math.max(0,opHP-Math.round(15+ratio*9))}
      else if(pid==="tanker"){myHP=Math.min(100,myHP+Math.min(20,100-myHP));shieldTurns=2}
      else if(pid==="support"){myHP=Math.min(100,myHP+Math.min(12,100-myHP));atkBuff=true}
      else if(pid==="jungle"){opHP=Math.max(0,opHP-Math.round(11+ratio*6));oppStun=true}
      else{var sd=Math.round(17+ratio*8);if(opHP<=35)sd=Math.round(sd*1.5);opHP=Math.max(0,opHP-sd)}
      if(opHP<=0)return;
    }
    var dmg=Math.max(4,Math.round(ratio*12*(0.92+rng()*0.16)));
    if(pid==="jungle"&&turn===1)dmg=Math.round(dmg*1.7);
    if(pid==="sniper"&&opHP<=35)dmg=Math.round(dmg*1.5);
    if(atkBuff)dmg=Math.round(dmg*1.4);
    if(bossBonus>0)dmg=Math.round(dmg*(1+bossBonus));
    if(slump>0)dmg=Math.round(dmg*(1+slump));
    if(rng()<critChance)dmg=Math.round(dmg*(pid==="sniper"?2.2:1.7));
    opHP=Math.max(0,opHP-dmg);
  };
  var oppHit=function(){
    if(oppStun){oppStun=false;return}
    if(dodge>0&&rng()<dodge)return;
    var dmg=Math.max(3,Math.round((op/my)*11*(0.92+rng()*0.16)));
    if(pid==="tanker")dmg=Math.max(2,Math.round(dmg*0.75));
    if(shieldTurns>0){dmg=Math.max(1,Math.round(dmg*0.5));shieldTurns--}
    myHP=Math.max(0,myHP-dmg);
  };
  while(turn<14&&opHP>0&&myHP>0){
    turn++;
    if(turn===1&&!first){oppHit();if(myHP>0)playerHit()}
    else{playerHit();if(opHP>0)oppHit()}
    if(opHP>0&&myHP>0&&pid==="support"&&myHP<100)myHP=Math.min(100,myHP+2);
  }
  return opHP<=0||myHP>opHP;
}
function estimateWinPct(st,myPowOverride){
  if(!S)return 0;
  var stg=(st==null?S.stage:st);
  var myP=(myPowOverride==null?power():myPowOverride);
  var seedBase=(((stg+1)*2654435761)^(myP*40503)^((S.stats.reflex*97)+(S.stats.aim*89)+(S.stats.strategy*83)+(S.stats.mental*79)+(S.stats.hp*73)))>>>0;
  var wins=0;
  for(var i=0;i<WIN_EST_SIMS;i++)if(_simBattleWin((seedBase+i*1013904223)>>>0,stg,myP))wins++;
  return Math.max(1,Math.min(99,Math.round(wins/WIN_EST_SIMS*100)));
}
function winEstColor(p){return p>=70?"var(--mint)":p>=40?"var(--gold)":"var(--red)"}
function winEstHTML(){
  var p=estimateWinPct(S.stage),c=winEstColor(p);
  return '<div id="win-est" class="win-est" style="color:'+c+';border-color:'+c+'" aria-label="예상 승률 약 '+p+'퍼센트">예상 승률 약 <b style="margin-left:3px">'+p+'%</b></div>';
}
function winEstChipHTML(id,p){
  var c=winEstColor(p);
  return '<div id="'+id+'" class="win-est" style="color:'+c+';border-color:'+c+'" aria-label="예상 승률 약 '+p+'퍼센트">예상 승률 약 <b style="margin-left:3px">'+p+'%</b></div>';
}

/* ---------- v13: 이탈 방지 도우미 ---------- */
/* 광고 가능 여부 — 브리지가 없거나 토스 광고 SDK 미지원이면 false */
function adsOn(){try{return !!Platform.adsAvailable()}catch(e){return false}}
/* 광고 노출 단계: 첫 접속(1일차)엔 광고를 권하지 않고, 2일차부터 '더 받기'형(연습 수익 2배·선택 카드) /
   패배 직후 컨디션 광고는 3일차 이후(일수 2+) 또는 루키 7일 목표 3칸 이상 완료 시에만 */
function adStageBonusOK(){return daysSinceJoin()>=1}
function adStageCondOK(){return daysSinceJoin()>=2||rookieCompletedCount()>=3}

/* ---------- #1 원탭 추천 강화 ----------
   현재 코인으로 살 수 있는 능력치 +2·장비 승급 중 '전투력 상승/코인 효율'이 가장 높은 순서로
   묶음을 골라 한 번에 구매해요. 트로피 재료가 부족한 장비 승급은 후보에서 제외.
   calculate(coin,stats,equip,trophy)는 실제 상태를 건드리지 않는 가상 계산이라 미리보기에도 써요. */
function planRecommendedUpgrades(coin,stats,equip,trophy){
  var st={},eq={};
  STATS.forEach(function(s){st[s.id]=(stats&&stats[s.id])||0});
  EQUIP.forEach(function(e){eq[e.id]=(equip&&equip[e.id])||0});
  var tr=(trophy==null?0:Math.max(0,+trophy||0)),rem=Math.max(0,Math.floor(coin||0)),items=[];
  while(items.length<40){
    var best=null;
    STATS.forEach(function(s){
      var cost=Math.round(40+st[s.id]*3+0.25*st[s.id]*st[s.id]);
      if(cost<=rem){
        var eff=2/cost;
        if(!best||eff>best.eff+1e-12||(Math.abs(eff-best.eff)<=1e-12&&cost<best.cost))best={type:"stat",id:s.id,cost:cost,gain:2,eff:eff};
      }
    });
    EQUIP.forEach(function(e){
      var lv=eq[e.id];if(lv>=GRADE_NAMES.length-1)return;
      var cost=EQUIP_COSTS[lv],tcost=EQUIP_TROPHY_COSTS[lv]||0;
      if(cost>rem||tr<tcost)return;
      var gain=GRADE_BONUS[lv+1]-GRADE_BONUS[lv],eff=gain/cost;
      if(!best||eff>best.eff+1e-12||(Math.abs(eff-best.eff)<=1e-12&&cost<best.cost))best={type:"equip",id:e.id,cost:cost,tcost:tcost,gain:gain,eff:eff};
    });
    if(!best)break;
    items.push(best);rem-=best.cost;
    if(best.type==="stat")st[best.id]+=2;else{eq[best.id]++;tr-=best.tcost||0;}
  }
  var gain=0;items.forEach(function(it){gain+=it.gain});
  return {items:items,cost:Math.max(0,Math.floor(coin||0))-rem,gain:gain,power:calcPower(st,eq),remaining:rem,stats:st,equip:eq,trophy:tr};
}
function executeRecUpgrade(){
  if(!S)return null;
  var plan=planRecommendedUpgrades(S.coin,S.stats,S.equip,S.trophy);
  if(!plan.items.length)return plan;
  plan.items.forEach(function(it){
    if(it.type==="stat"){S.coin-=it.cost;S.stats[it.id]+=2;S.missions.upgrade++;}
    else{S.coin-=it.cost;if(it.tcost)S.trophy-=it.tcost;S.equip[it.id]++;S.missions.upgrade++;}
    safeLog("upgrade",{kind:it.type,id:it.id,cost:it.cost,isRecommended:true});
  });
  playSfx("upgrade");Platform.haptic();
  return plan;
}
function recUpBtnHTML(plan,id){
  var pid=id||"rec-up";
  if(!plan||!plan.items.length)return '<button class="rec-up-btn" id="'+pid+'" disabled>⚡ 추천 강화 (코인 부족)</button>';
  return '<button class="rec-up-btn" id="'+pid+'">⚡ 추천 강화 ×'+plan.items.length+' · 🪙 '+fmt(plan.cost)+'</button>';
}

/* ---------- #12 루키 7일 목표 ---------- */
function rookieUnlocked(g){return daysSinceJoin()>=(g.n-1)}
function rookieStates(){
  var claimed=(S&&S.rookie&&S.rookie.claimed)||{};
  return ROOKIE_GOALS.map(function(g){
    var unlocked=rookieUnlocked(g),done=unlocked&&!!g.done(),isClaimed=!!claimed[g.n];
    return {n:g.n,lb:g.lb,t:g.t,reward:g.reward,rewardText:g.rewardText,unlocked:unlocked,done:done,claimed:isClaimed,claimable:unlocked&&done&&!isClaimed};
  });
}
function rookieCompletedCount(){return rookieStates().filter(function(x){return x.unlocked&&x.done}).length}
function rookieClaimableAny(){return rookieStates().some(function(x){return x.claimable})}
function claimRookieGoal(n){
  if(!S)return false;
  if(!S.rookie)S.rookie={claimed:{}};
  var gs=rookieStates().filter(function(x){return x.n===n})[0];
  if(!gs||!gs.claimable)return false;
  S.rookie.claimed[n]=true;
  var r=gs.reward||{};
  if(r.coin)S.coin+=r.coin;
  if(r.ticket)S.ticket+=r.ticket;
  if(r.title){addOwnedTitle(r.title);S.title=r.title;}
  if(r.frame)S.rookieFrame=true;
  playSfx("coin");Platform.haptic();
  ui.giftHistory.unshift({title:"루키 7일 목표 "+n+"일차",reward:gs.rewardText});
  safeLog("gift_claim",{amount:r.coin||0,ticket:r.ticket||0,source:"rookie",goal:n});
  render();
  toast("🎁 루키 7일 목표 달성! "+gs.rewardText);
  return true;
}
function rookieCardHTML(){
  if(!S)return "";
  var list=rookieStates();
  if(list.every(function(x){return x.claimed})){
    return '<div class="card rookie-card rookie-done" id="rookie-card"><div class="rg-done">🏆 <b>루키 7일 목표 완료!</b> <span class="chip gold">'+ROOKIE_FRAME_TITLE+'</span></div></div>';
  }
  var claimedN=list.filter(function(x){return x.claimed}).length;
  var anyClaim=rookieClaimableAny();
  var html='<div class="card rookie-card" id="rookie-card"><div class="rg-head"><b>🌱 루키 7일 목표</b><span class="rg-prog">'+claimedN+'/7</span>'+(anyClaim?'<span class="rg-dot" id="rookie-dot" aria-label="받을 보상 있음"></span>':'')+'</div><div class="rg-bar">';
  list.forEach(function(g){
    var cls=g.claimed?"claimed":g.claimable?"claim":g.done?"done":g.unlocked?"open":"locked";
    html+='<button class="rg-cell '+cls+'" data-rookie="'+g.n+'"'+(g.claimable?' data-claim="1"':'')+' aria-label="'+g.n+'일차 '+esc(g.t)+'">'
      +'<span class="rg-n">'+(g.claimed?"✓":g.n)+'</span><span class="rg-lb">'+g.lb+'</span>'
      +(g.claimable?'<span class="rg-cdot"></span>':'')+'</button>';
  });
  html+='</div>';
  var next=list.filter(function(x){return x.unlocked&&!x.claimed})[0];
  if(next){
    html+='<div class="rg-next">'+(next.done?'🎁 받을 보상: ':'🎯 ')+'<b>'+esc(next.t)+'</b> · '+esc(next.rewardText)
      +(next.claimable?'<button class="small-btn" id="rookie-claim" data-rookie-claim="'+next.n+'">받기</button>':'')+'</div>';
  }else{
    html+='<div class="rg-next">내일 새 목표가 열려요 · 놓쳐도 다음 접속에 이어서 할 수 있어요</div>';
  }
  return html+'</div>';
}

/* ---------- #5 연습 경기 ---------- */
function ensurePracticeRec(){
  if(!S.practice||typeof S.practice!=="object"||S.practice.date!==todayKey())S.practice={date:todayKey(),count:0};
  return S.practice;
}
function practiceCount(){return ensurePracticeRec().count||0}
function practiceLeft(){return Math.max(0,PRACTICE_DAILY_CAP-practiceCount())}
function practiceEligible(){return !!S&&!ui.battle&&S.cond===1&&estimateWinPct(S.stage)<40}
function practiceBtnHTML(cls,id){
  var left=practiceLeft(),pid=id||"practice-btn";
  if(left<=0)return '<button class="'+cls+' practice-btn" id="'+pid+'" disabled>🧪 연습 경기 · 오늘 3판 완료 (내일 다시 열려요)</button>';
  return '<button class="'+cls+' practice-btn" id="'+pid+'">🧪 연습 경기 <span style="font-size:12px;opacity:.9">컨디션 0 · 승리 코인 30% · 오늘 '+left+'/'+PRACTICE_DAILY_CAP+'판</span></button>';
}
function startPracticeBattle(){
  if(!S||ui.battle)return;
  ensurePracticeRec();
  if(practiceLeft()<=0){toast("🧪 오늘 연습 경기 3판을 모두 마쳤어요 · 내일 다시 열려요");playSfx("error");render();return}
  if(S.cond!==1||estimateWinPct(S.stage)>=40){toast("🧪 연습 경기는 컨디션 1칸 · 예상 승률 40% 미만일 때 열려요");playSfx("error");render();return}
  S.practice.count=(S.practice.count||0)+1;
  saveGame(true);
  var pst=Math.max(0,S.stage-1),my=power(),op=oppPowerEff(pst),pid=S.pos.id;
  var first=S.stats.reflex>=oppReflex(pst);
  var log="🧪 <b>연습 경기</b> · "+esc(S.nick)+" vs <b>"+oppName(pst)+"</b> (지난 스테이지 상대)<br>컨디션 소모 없음 · 스테이지 진행·시즌 점수 없음 · 승리 시 코인 30%<br>";
  ui.battle={myHP:100,opHP:100,turn:0,myPow:my,opPow:op,abilityUsed:false,shieldTurns:0,oppStun:false,atkBuff:false,finished:false,timer:null,speed:ui.battleSpeed||1,first:first,skipDelay:0,log:log,isPractice:true,practiceStage:pst};
  safeLog("practice_start",{stage:pst});
  renderHome();syncBgm();
  var bc=document.getElementById("battle-card");
  if(bc){var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;bc.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});}
  scheduleBattleTimer();
}
function finishPractice(win,pst){
  ui.battle=null;S.missions.match++;
  var coin=0;
  if(win){coin=Math.round((60+pst*8+(isBoss(pst)?150:0))*PRACTICE_COIN_RATE);S.coin+=coin;}
  playSfx(win?"win":"lose");Platform.haptic();
  safeLog("practice_result",{stage:pst,win:win,coin:coin});
  var extra=(win?'🧪 <b>연습 경기 승리!</b> 🪙 +'+fmt(coin)+' 코인 (승리 코인의 30%)':'🧪 연습 경기 패배 · 코인 없음 · 컨디션은 그대로예요')
    +'<div class="muted" style="font-size:12px;margin-top:3px">오늘 연습 경기 '+practiceCount()+'/'+PRACTICE_DAILY_CAP+'판'+(practiceLeft()<=0?' · 오늘 3판 모두 완료':'')+'</div>';
  render(true);
  showModal(nextVisitHTML(extra,true));
  var mc=document.getElementById("m-close");if(mc)mc.onclick=function(){closeModal();render()};
}

/* ---------- #6 다음 접속 예고 카드 ---------- */
function nextVisitInfo(){
  var cap=offlineCapHours();
  var needMs=Math.max(0,(S.condAt||Date.now())+(COND_MAX-S.cond)*COND_REGEN_MIN*60000-Date.now());
  var condMin=Math.min(60,Math.ceil(needMs/60000));
  var offlineFullAt=(S.lastOfflineAt||Date.now())+cap*3600000;
  var bossSt=leagueIdx()*8+7;
  var bossPow=oppPowerEff(bossSt),myPow=power(),needPow=Math.max(0,bossPow-myPow);
  var fullCoin=Math.floor(cap*offlineRatePerHour());
  var proj=planRecommendedUpgrades(S.coin+fullCoin,S.stats,S.equip,S.trophy);
  var estAfter=estimateWinPct(bossSt,proj.power),estNow=estimateWinPct(bossSt,myPow);
  var nextAttend=ATTEND[((ui.attendDay-1)+(attendClaimable()?1:0))%14];
  var nextChoiceQ=CHOICE_POOL[(daySeed()+1)%CHOICE_POOL.length].q;
  return {condMin:condMin,offlineFullAt:offlineFullAt,capHours:cap,fullCoin:fullCoin,bossSt:bossSt,bossPow:bossPow,needPow:needPow,estNow:estNow,estAfter:estAfter,projCost:proj.cost,nextAttend:nextAttend,nextChoiceQ:nextChoiceQ};
}
function nextVisitHTML(extra,withClose){
  if(!S)return "";
  var i=nextVisitInfo();
  return '<div class="next-card" id="next-card"><div class="nc-head">🔮 다음 접속 예고</div>'
    +(extra?'<div class="nc-extra">'+extra+'</div>':'')
    +'<div class="nc-row"><span>🔋 컨디션 가득까지</span><b>약 '+i.condMin+'분</b></div>'
    +'<div class="nc-row"><span>💤 연습 수익 가득 차는 시각</span><b>'+formatHM(i.offlineFullAt)+' ('+i.capHours+'시간 뒤)</b></div>'
    +'<div class="nc-row"><span>👑 다음 보스('+(i.bossSt+1)+'스테이지)까지</span><b>'+(i.needPow>0?'전투력 '+i.needPow+' 부족':'전투력 우세')+'</b><small>'+i.capHours+'시간 쌓이면 🪙 '+fmt(i.fullCoin)+' → 추천 강화 후 예상 승률 약 '+i.estAfter+'% (지금 '+i.estNow+'%)</small></div>'
    +'<div class="nc-row"><span>📅 내일 출석 보상</span><b>'+i.nextAttend.day+'일차 · '+rewardText(i.nextAttend)+'</b></div>'
    +'<div class="nc-row"><span>🃏 내일 선택 카드</span><b style="font-weight:800">'+esc(i.nextChoiceQ)+'</b></div>'
    +(withClose?'<button class="big-btn" id="m-close" style="margin-top:12px">확인</button>':'')+'</div>';
}

/* ---------- #14 첫 시즌 루키 보상 (첫 시즌이 3일 미만 남았을 때 300코인 1회) ---------- */
function seasonDaysLeft(){return Math.max(0,(seasonEndMs()-Date.now())/86400000)}
function maybeGrantRookieSeasonBonus(){
  if(!S||S.firstSeasonRookieDone)return false;
  if(!S.joinSeasonKey)S.joinSeasonKey=seasonKeyNow();
  if(seasonKeyNow()!==S.joinSeasonKey)return false;
  if(seasonDaysLeft()>=3)return false;
  S.firstSeasonRookieDone=true;
  S.coin+=FIRST_SEASON_ROOKIE_BONUS;
  ui.giftHistory.unshift({title:"루키 참가 보상",reward:"🪙 "+fmt(FIRST_SEASON_ROOKIE_BONUS)});
  safeLog("gift_claim",{amount:FIRST_SEASON_ROOKIE_BONUS,source:"first_season_rookie"});
  return true;
}

/* ---------- #15 커리어 카드 공유 (보상 없음) ---------- */
function careerShareText(){
  var lg=LEAGUES[leagueIdx()];
  return "🎧 프로게이머 키우기\n"+S.nick+" ("+S.pos.name+") · "+lg.title+"\n패시브 「"+S.pos.passive.name+"」 · 어빌리티 「"+S.pos.ability.name+"」\n"+lg.name+" 스테이지 "+(S.stage+1)+"/64 · "+S.wins+"승 "+S.losses+"패 · 팬 "+fmt(S.fans)+"명\nPC방에서 월드챔피언까지, 하루 3분씩 키우는 중!";
}
function shareCareer(){
  if(!S)return Promise.resolve("failed");
  var text=careerShareText();
  var b=Platform.bridge();
  if(b&&b.share){
    return Promise.resolve().then(function(){return b.share({title:"프로게이머 키우기",text:text})}).then(function(r){
      if(r==="copied")toast("📋 커리어 카드 문구를 복사했어요");
      else if(r==="shared")toast("📣 커리어 카드를 공유했어요");
      else if(r==="failed"){showCopySheet(text);toast("복사가 막혀 있어요. 내용 시트에서 직접 복사해주세요")}
      return r;
    }).catch(function(){return "failed"});
  }
  if(typeof navigator!=="undefined"&&navigator.share){
    return navigator.share({title:"프로게이머 키우기",text:text}).then(function(){toast("📣 커리어 카드를 공유했어요");return "shared"}).catch(function(){return "cancelled"});
  }
  copyText(text,"📋 커리어 카드 문구를 복사했어요");
  return Promise.resolve("copied");
}

/* ---------- #3 첫 승 직후 선물(데뷔 선물 + 1일차 출석) 바로 받기 ---------- */
function firstWinGiftPending(){
  if(!S||(S.wins||0)<1)return null;
  var parts=[],coin=0,ticket=0;
  if(ui.welcomeGift){parts.push("데뷔 선물");coin+=300;ticket+=5;}
  var dayNum=((ui.attendDay-1)%14)+1;
  if(attendClaimable()&&dayNum===1){parts.push("1일차 출석");coin+=ATTEND[0].coin||0;ticket+=ATTEND[0].ticket||0;}
  if(!parts.length)return null;
  return {parts:parts,coin:coin,ticket:ticket,label:parts.join(" + ")+" 받기"};
}
function firstWinGiftBtnHTML(){
  var p=firstWinGiftPending();
  if(!p)return "";
  var rw=[];if(p.coin)rw.push("🪙 "+fmt(p.coin));if(p.ticket)rw.push("🎟️ "+p.ticket+"장");
  return '<button class="big-btn gold" id="m-first-gift">🎁 '+p.label+' ('+rw.join(" · ")+')</button>';
}
function claimFirstWinGift(){
  var p=firstWinGiftPending();
  if(!p)return;
  if(ui.welcomeGift){ui.welcomeGift=false;applyReward({coin:300,ticket:5});ui.giftHistory.unshift({title:"데뷔 선물",reward:"🪙 300 · 🎟️ 5장"});}
  var dayNum=((ui.attendDay-1)%14)+1;
  if(attendClaimable()&&dayNum===1){ui.lastAttendDate=todayKey();applyReward(ATTEND[0]);ui.giftHistory.unshift({title:"출석 선물 1일차",reward:rewardText(ATTEND[0])});ui.attendDay=2;safeLog("attendance_claim",{day:1});}
  playSfx("coin");Platform.haptic();
  safeLog("gift_claim",{amount:p.coin,ticket:p.ticket,source:"first_win_pack"});
  closeModal();render();
  toast("🎁 "+p.label+" · 🪙 +"+fmt(p.coin)+(p.ticket?" · 🎟️ +"+p.ticket+"장":""));
  var plan=planRecommendedUpgrades(S.coin,S.stats,S.equip,S.trophy);
  showModal('<div class="big-ic">⚡</div><h3>선물 수령 완료!</h3>'
    +'<p class="muted">지금 보유 코인으로 바로 전투력을 올려보세요.<br>보유 🪙 '+fmt(S.coin)+' · 전투력 '+power()+'</p>'
    +recUpBtnHTML(plan,"m-rec-up")
    +'<div style="height:9px"></div><button class="ghost-btn" id="m-close">계속하기</button>');
  var mr=document.getElementById("m-rec-up");
  if(mr)mr.onclick=function(){
    if(mr.disabled)return;
    var pl=executeRecUpgrade();if(!pl||!pl.items.length)return;
    toast("⚡ 추천 강화 ×"+pl.items.length+" 완료 · 전투력 +"+pl.gain+" (🪙 -"+fmt(pl.cost)+")");
    closeModal();render();
  };
  document.getElementById("m-close").onclick=function(){closeModal();render()};
}

/* ---------- 패배 모달 (#1 추천 강화 · #4 광고 순서/숨김 · #5 연습 경기 · #6 예고 · #8 1리그 컨디션 유지 · #10 보스 재도전 보정) ---------- */
function defeatModalHTML(st,consolation){
  var league1=st<=7;
  var est=estimateWinPct(st);
  var pct=bossRetryPct(st);
  var plan=planRecommendedUpgrades(S.coin,S.stats,S.equip,S.trophy);
  var allowAd=adsOn()&&adStageCondOK()&&condAdLeft()>0&&S.cond<COND_MAX;
  if(allowAd)_markAdOffer("defeat");
  var pract=practiceEligible();
  var html='<div class="big-ic">'+DEFEAT_SVG+'</div><h3>아쉽게 패배…</h3>'
    +'<p class="muted">복기 노트에 배운 점을 적었어요. 참가 보상 🪙 +'+fmt(consolation)
    +(S.pos.id==="tanker"?"<br>🛡️ 철벽 패시브로 위로금이 50% 늘었어요":"")
    +(league1
      ?'<br>첫 리그는 연습이라 져도 컨디션이 줄지 않아요 · 남은 컨디션 <b style="color:var(--txt)">'+S.cond+'/'+COND_MAX+'</b>'
      :'<br>🔋 컨디션 -1 · 남은 컨디션 <b style="color:var(--txt)">'+S.cond+'/'+COND_MAX+'</b>')
    +(!league1&&S.cond<=0?'<br>'+COND_REGEN_MIN+'분마다 1씩 회복돼요 · 다음 회복까지 <span class="cond-timer" data-cond-timer>'+condNextText()+'</span><br>그동안 강화하면 다음 판이 쉬워져요.':'<br>강화하고 다시 붙으면 이길 수 있어요.')
    +(pct>0?'<br><span class="retry-note">🔻 보스 재도전 보정 -'+pct+'% 적용 중</span>':'')
    +(S.lossStreak>0?"<br>🔥 연패 보정 +"+Math.round(mentalSlumpBonus()*100)+"%가 다음 경기에 적용돼요!":"")+'</p>'
    +winEstChipHTML("defeat-est",est)
    +recUpBtnHTML(plan,"m-rec-up")
    +(allowAd?'<div style="height:9px"></div><button class="big-btn purple" id="m-ad" style="font-size:14px;padding:15px 10px">📺 광고 보고 컨디션 +1 · 멘탈 +1 · 즉시 재도전<br><span style="font-size:12px;opacity:.85">'+adLeftText(condAdLeft(),COND_AD_PER_DAY)+'</span></button>':'')
    +(pract?'<div style="height:9px"></div>'+practiceBtnHTML("big-btn green","m-practice"):'')
    +'<div style="height:9px"></div>'+condTicketBtnHTML((!allowAd||S.cond>=COND_MAX)?"big-btn purple":"ghost-btn","m-ticket","🎟️ 리롤권 "+TICKET_COND_COST+"장으로 컨디션 +1 · 즉시 재도전")
    +'<div style="height:9px"></div><button class="ghost-btn" id="m-growth">📈 강화하러 가기</button>'
    +'<div style="height:9px"></div><button class="ghost-btn" id="m-close">닫기</button>'
    +(S.cond<=0?nextVisitHTML("",false):"");
  return html;
}
function openDefeatModal(st,consolation){
  showModal(defeatModalHTML(st,consolation));
  document.getElementById("m-close").onclick=function(){closeModal();render()};
  document.getElementById("m-growth").onclick=function(){closeModal();ui.tab="growth";render()};
  var mrec=document.getElementById("m-rec-up");
  if(mrec)mrec.onclick=function(){
    if(mrec.disabled)return;
    var plan=executeRecUpgrade();
    if(!plan||!plan.items.length)return;
    render(true);
    openDefeatModal(st,consolation);
    toast("⚡ 추천 강화 ×"+plan.items.length+" 완료 · 전투력 +"+plan.gain+" (🪙 -"+fmt(plan.cost)+")");
  };
  var mad=document.getElementById("m-ad");
  if(mad)mad.onclick=function(){
    recoverCondByAd(function(){
      S.stats.mental+=1;
      if(ui.tab!=="home")ui.tab="home";
      closeModal();
      startBattle();
    },"🔥 멘탈 +1 · 🔋 컨디션 +1 회복! 같은 스테이지에 바로 재도전!");
  };
  var mtk=document.getElementById("m-ticket");
  if(mtk)mtk.onclick=function(){
    recoverCondByTicket(function(){
      if(ui.tab!=="home")ui.tab="home";
      closeModal();
      startBattle();
    });
  };
  var mp=document.getElementById("m-practice");
  if(mp)mp.onclick=function(){closeModal();startPracticeBattle()};
}

/* ---------- 저장 · 불러오기 · 일일 초기화 ---------- */
var _saveTimer=null;
function saveGame(immediate){
  if(!S)return;
  var payload=JSON.stringify({v:1,savedAt:Date.now(),
    S:Object.assign({},S,{pos:S.pos.id}),
    ui:{dailyDate:ui.dailyDate,choiceIdx:ui.choiceIdx,choiceDone:ui.choiceDone,
      adChoiceUsed:ui.adChoiceUsed,missionsClaimed:ui.missionsClaimed,
      attendDay:ui.attendDay,lastAttendDate:ui.lastAttendDate,welcomeGift:ui.welcomeGift,
      rankJoined:ui.rankJoined,hall:ui.hall,giftHistory:ui.giftHistory,
      dealsBought:ui.dealsBought,shopCounts:ui.shopCounts,rating:ui.rating,
      rankId:ui.rankId,settings:ui.settings,
      condAdUsed:ui.condAdUsed,adCoinUsed:ui.adCoinUsed,adOfflineUsed:ui.adOfflineUsed,
      seasonKey:ui.seasonKey,seasonPaid:ui.seasonPaid,seasonGifts:ui.seasonGifts}});
  clearTimeout(_saveTimer);
  if(immediate){Platform.storageSet(SAVE_KEY,payload).catch(function(){});return}
  _saveTimer=setTimeout(function(){Platform.storageSet(SAVE_KEY,payload).catch(function(){})},250);
}
/* KST 자정이 지나면 일일 미션·출석·선택 카드·광고 일일 횟수를 초기화해요. 바뀌었으면 true */
function applyDailyReset(){
  var today=todayKey();
  if(ui.dailyDate===today)return false;
  ui.dailyDate=today;
  ui.choiceDone=false;ui.adChoiceUsed=false;
  ui.choiceIdx=daySeed()%CHOICE_POOL.length;
  ui.missionsClaimed={};
  ui.condAdUsed=0;ui.adCoinUsed=0;ui.adOfflineUsed=0;
  if(S)S.missions={match:0,upgrade:0,choice:0};
  return true;
}
/* ---------- 컨디션 (경배 대가) ----------
   경기를 시작할 때 1칸을 걸고(예치) 이기면 돌려받아요. 지면 그대로 잃어요.
   COND_REGEN_MIN분마다 1칸 회복(오프라인 경과 시간 반영)되고, 광고로 하루 COND_AD_PER_DAY번 바로 회복할 수 있어요. */
function syncCondition(){
  if(!S)return false;
  var now=Date.now(),step=COND_REGEN_MIN*60000,changed=false;
  if(typeof S.cond!=="number"||isNaN(S.cond))S.cond=COND_MAX;
  if(!S.condAt||S.condAt>now)S.condAt=now; /* 기기 시계를 되돌린 경우 안전 처리 */
  if(S.cond>=COND_MAX){if(S.cond!==COND_MAX){S.cond=COND_MAX;changed=true}S.condAt=now;return changed}
  var n=Math.floor((now-S.condAt)/step);
  if(n>0){
    S.cond=Math.min(COND_MAX,S.cond+n);
    S.condAt+=n*step;
    if(S.cond>=COND_MAX)S.condAt=now;
    changed=true;
  }
  return changed;
}
function condNextText(){
  if(!S)return "00:00";
  var ms=Math.max(0,(S.condAt||Date.now())+COND_REGEN_MIN*60000-Date.now());
  var m=Math.floor(ms/60000),sec=Math.floor(ms%60000/1000);
  return (m<10?"0":"")+m+":"+(sec<10?"0":"")+sec;
}
/* 컨디션 회복 카운트다운 실시간 갱신 — 화면 전체 render() 대신 [data-cond-timer] 텍스트 노드만 바꾸어요.
   (입력 포커스·애니메이션·버튼 깜빡임 없이 홈 버튼·배지·대회 버튼·패배 모달의 남은 시간이 함께 줄어들어요) */
function updateCondTimers(){
  if(!S)return;
  var t=condNextText();
  var els=document.querySelectorAll("[data-cond-timer]");
  for(var i=0;i<els.length;i++){
    if(els[i].textContent!==t)els[i].textContent=t;
  }
}
/* 1초 간격 표시 갱신을 '남은 시간의 초 경계'에 맞춰 다시 예약해요.
   (고정 setInterval 시점에 맞춰 갱신하면 화면 값이 실제보다 최대 1초 늦게 보여서, 초가 2.5초 동안 1초만 줄어드는 일이 생김) */
var _condTimerTO=null;
function tickCondTimers(){
  if(!S)return;
  updateCondTimers();
  if(_condTimerTO){clearTimeout(_condTimerTO);_condTimerTO=null}
  if(!S||S.cond>=COND_MAX)return;
  var ms=Math.max(0,(S.condAt||Date.now())+COND_REGEN_MIN*60000-Date.now());
  _condTimerTO=setTimeout(tickCondTimers,(ms%1000)+20);
}
function condAdLeft(){return Math.max(0,COND_AD_PER_DAY-(ui.condAdUsed||0))}
function adLeftCoin(){return Math.max(0,AD_COIN_PER_DAY-(ui.adCoinUsed||0))}
function adLeftOffline(){return Math.max(0,AD_OFFLINE_PER_DAY-(ui.adOfflineUsed||0))}
function adLeftChoice(){return ui.adChoiceUsed?0:AD_CHOICE_PER_DAY}
function adLeftText(left,limit){return left>0?("오늘 남은 횟수 ("+left+"/"+limit+")"):AD_EXHAUSTED_MSG}
function condRecoverOnce(){
  syncCondition();
  S.cond=Math.min(COND_MAX,S.cond+1);
  if(S.cond>=COND_MAX)S.condAt=Date.now();
  ui.condAdUsed=(ui.condAdUsed||0)+1;
}
function recoverCondByAd(after,toastMsg){
  if(condAdLeft()<=0){toast("📺 "+AD_EXHAUSTED_MSG);playSfx("error");return}
  syncCondition();
  if(S.cond>=COND_MAX){toast("🔋 컨디션이 이미 가득 찼어요 ("+S.cond+"/"+COND_MAX+")");playSfx("error");return}
  showAd(function(){
    condRecoverOnce();
    if(after)after();
    render();
    toast(toastMsg||("🔋 컨디션 +1 회복 ("+S.cond+"/"+COND_MAX+")"));
  },"cond");
}
/* 리롤권으로 컨디션 +1 즉시 회복 — 광고 회복 횟수를 다 썼거나 리롤권이 TICKET_COND_COST장 이상 있을 때 바로 쓸 수 있어요.
   성공하면 true, 실패(이미 가득 참 · 리롤권 부족)하면 false를 돌려줘요. */
function recoverCondByTicket(after){
  syncCondition();
  if(S.cond>=COND_MAX){toast("🔋 컨디션이 이미 가득 찼어요 ("+S.cond+"/"+COND_MAX+")");playSfx("error");return false}
  if(S.ticket<TICKET_COND_COST){toast("🎟️ 리롤권이 부족해요 · "+TICKET_COND_COST+"장 필요 (보유 "+S.ticket+"장)");playSfx("error");return false}
  S.ticket-=TICKET_COND_COST;
  S.cond=Math.min(COND_MAX,S.cond+1);
  if(S.cond>=COND_MAX)S.condAt=Date.now();
  saveGame();
  if(after)after();
  render();
  toast("🔋 리롤권 "+TICKET_COND_COST+"장 사용 · 컨디션 +1 회복 (남은 🎟️ "+S.ticket+"장)");
  return true;
}
/* 컨디션 회복 영역(홈·대회·패배 모달) 공용 — 리롤권으로 컨디션 +1 즉시 회복 버튼 */
function condTicketBtnHTML(cls,id,label){
  var can=S.ticket>=TICKET_COND_COST;
  return '<button class="'+cls+' cond-ticket-btn" id="'+(id||"cond-ticket")+'"'+(can?"":" disabled")+(cls.indexOf("big-btn")===0?' style="font-size:14px;padding:15px 10px"':"")+'>'
    +(label||("🎟️ 리롤권 "+TICKET_COND_COST+"장으로 컨디션 +1 즉시 회복"))+' (보유 '+fmt(S.ticket)+'장)</button>';
}
/* ---------- 주간 시즌 (매주 월요일 00:00 KST) ----------
   시즌 점수는 그 주의 활동(시즌 승리·스테이지 진행·보스 격파)으로만 계산하고,
   시즌이 바뀌면 지난 시즌 티어 보상을 선물함에 1회 자동 지급한 뒤 주간 누적치를 초기화해요. */
function seasonKeyNow(){
  var d=kstNow(),day=(d.getUTCDay()+6)%7;
  var mon=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-day));
  return mon.getUTCFullYear()+"-"+String(mon.getUTCMonth()+1).padStart(2,"0")+"-"+String(mon.getUTCDate()).padStart(2,"0");
}
function seasonKeyLabel(key){
  var p=String(key||"").split("-");
  if(p.length<3)return "지난 시즌";
  return (+p[1])+"월 "+(+p[2])+"일 주간 시즌";
}
function checkSeasonChange(){
  if(!S)return false;
  var key=seasonKeyNow();
  if(!ui.seasonKey){ui.seasonKey=key;return false}
  if(ui.seasonKey===key)return false;
  var oldKey=ui.seasonKey;
  var prevScore=rankScore(),prevTier=tierOf(prevScore);
  if(!ui.seasonPaid)ui.seasonPaid={};
  if(!Array.isArray(ui.seasonGifts))ui.seasonGifts=[];
  if(!ui.seasonPaid[oldKey]){
    if(prevScore>SEASON_BASE){
      var rw=TIER_REWARDS[prevTier.name]||TIER_REWARDS["브론즈"];
      var reward={coin:rw.coin,ticket:rw.ticket,trophy:rw.trophy};
      ui.seasonPaid[oldKey]={seasonKey:oldKey,tier:prevTier.name,score:prevScore,reward:reward,at:Date.now()};
      if(!ui.seasonGifts.some(function(g){return g.seasonKey===oldKey})){
        ui.seasonGifts.push({id:"season:"+oldKey,seasonKey:oldKey,tier:prevTier.name,tierIcon:prevTier.img,tierColor:prevTier.color,
          score:prevScore,reward:reward,title:"주간 시즌 보상 · "+prevTier.name+" 티어",
          desc:seasonKeyLabel(oldKey)+" 마감 · "+fmt(prevScore)+"점"});
      }
    }else{
      ui.seasonPaid[oldKey]={seasonKey:oldKey,tier:prevTier.name,score:prevScore,reward:null,noActivity:true,at:Date.now()};
    }
  }
  ui.seasonKey=key;
  S.seasonWins=0;S.seasonStages=0;S.seasonBoss=0;S.seasonDays={};
  return true;
}
function loadGame(){
  return Platform.storageGet(SAVE_KEY).then(function(raw){
    if(!raw)return false;
    try{
      var data=JSON.parse(raw);
      if(!data||data.v!==1||!data.S)return false;
      S=data.S;
      var savedNick=validateNick(S.nick);
      if(!savedNick.ok){S=null;return false}
      S.nick=savedNick.nick;
      S.pos=POSITIONS.filter(function(p){return p.id===data.S.pos})[0]||POSITIONS[0];
      if(!S.equip)S.equip={};
      EQUIP.forEach(function(e){var v=+S.equip[e.id];S.equip[e.id]=isNaN(v)?0:Math.max(0,Math.min(GRADE_NAMES.length-1,v))});
      S.lossStreak=Math.max(0,+S.lossStreak||0);
      S.abilityUses=Math.max(0,+S.abilityUses||0);
      S.inherit=Math.max(0,+S.inherit||0);
      S.title=S.title||"";S.frame=!!S.frame;
      /* v14: 보유 칭호 목록 — 구버전 세이브에 S.title만 있으면 [S.title]로 복원 */
      if(!Array.isArray(S.ownedTitles))S.ownedTitles=[];
      S.ownedTitles=S.ownedTitles.filter(function(t,i){return typeof t==="string"&&t&&S.ownedTitles.indexOf(t)===i});
      if(S.title&&S.ownedTitles.indexOf(S.title)<0)S.ownedTitles.push(S.title);
      /* v13 마이그레이션: 보스 재도전 보정 · 연습 경기 · 루키 7일 목표 · 첫 시즌 루키 보상 · 누적 카운터 */
      S.rookieFrame=!!S.rookieFrame;
      S.bossRetry=(S.bossRetry&&typeof S.bossRetry==="object"&&isFinite(+S.bossRetry.stage))?{stage:+S.bossRetry.stage,count:Math.max(0,Math.min(3,+S.bossRetry.count||0))}:{stage:-1,count:0};
      S.practice=(S.practice&&typeof S.practice==="object"&&S.practice.date===todayKey())?{date:S.practice.date,count:Math.max(0,+S.practice.count||0)}:{date:todayKey(),count:0};
      S.rookie=(S.rookie&&typeof S.rookie==="object"&&S.rookie.claimed)?S.rookie:{claimed:{}};
      if(!S.rookie.claimed||typeof S.rookie.claimed!=="object")S.rookie.claimed={};
      S.missionFullDays=Math.max(0,+S.missionFullDays||0);
      S.offlineClaims=Math.max(0,+S.offlineClaims||0);
      S.choicePicks=Math.max(0,+S.choicePicks||0);
      S.abilityTipDone=!!S.abilityTipDone;
      S.joinSeasonKey=S.joinSeasonKey||seasonKeyNow();
      S.firstSeasonRookieDone=!!S.firstSeasonRookieDone;
      /* 구버전 세이브 호환: 컨디션·시즌 누적 필드가 없으면 기본값으로 보정 */
      if(typeof S.cond!=="number"||isNaN(S.cond))S.cond=COND_MAX;
      S.cond=Math.max(0,Math.min(COND_MAX,Math.floor(S.cond)));
      S.condAt=+S.condAt||0;
      S.seasonWins=Math.max(0,+S.seasonWins||0);
      S.seasonStages=Math.max(0,+S.seasonStages||0);
      S.seasonBoss=Math.max(0,+S.seasonBoss||0);
      /* v10: 주간 시즌 일별 기록(하루 승리 상한) · 월드챔피언 엔딩/최종 보스 반복 보상 · 최고 스테이지 */
      if(!S.seasonDays||typeof S.seasonDays!=="object"){S.seasonDays={};if(S.seasonWins>0)S.seasonDays[todayKey()]={wins:Math.min(SEASON_DAILY_WIN_CAP,S.seasonWins),boss:0,mission:0}}
      S.champion=!!S.champion;S.championAt=+S.championAt||0;
      S.bestStage=Math.max(0,Math.min(63,Math.max(+S.bestStage||0,+S.stage||0)));
      if(!S.finalReplay||typeof S.finalReplay!=="object")S.finalReplay={date:"",count:0};
      draft.nick=S.nick;draft.pos=S.pos.id;draft.accent=S.accent;draft.stage=0;
      nickCheck={value:S.nick,status:"ok",reason:"local"};
      Object.keys(data.ui||{}).forEach(function(k){ui[k]=data.ui[k]});
      /* v11: 설정에 배경음악(bgm) 추가 — 구버전 세이브에 없으면 기본 ON으로 마이그레이션 */
      if(!ui.settings||typeof ui.settings!=="object")ui.settings={bright:false,sound:true,bgm:true};
      if(typeof ui.settings.bright!=="boolean")ui.settings.bright=false;
      if(typeof ui.settings.sound!=="boolean")ui.settings.sound=true;
      if(typeof ui.settings.bgm!=="boolean")ui.settings.bgm=true;
      ui.condAdUsed=Math.max(0,+ui.condAdUsed||0);
      ui.adCoinUsed=Math.max(0,+ui.adCoinUsed||0);
      ui.adOfflineUsed=Math.max(0,+ui.adOfflineUsed||0);
      if(!ui.seasonPaid||typeof ui.seasonPaid!=="object")ui.seasonPaid={};
      if(!Array.isArray(ui.seasonGifts))ui.seasonGifts=[];
      applyDailyReset();
      syncCondition();
      checkSeasonChange();
      return true;
    }catch(e){S=null;return false}
  }).catch(function(){return false});
}


/* ---------- character art (growth stages 1-9) ---------- */
function charSrc(tier){return "assets/char-"+(tier+1)+".webp"} /* tier 0..7 leagues, 8 = legend */
/* v15 호환: 상대 캐릭터 리그 단계 (v16부터 일반 상대는 rival-1~8.webp 8종을 씀) */
function oppTier(st){
  if(isBoss(st))return Math.min(8,Math.floor(st/8)+1);
  return Math.min(7,Math.floor(st/8));
}
/* v16: 라이벌 선수 8종(rival-1~8.webp) 배정
   - 각 리그 8스테이지(일반 7명 + 보스 1명)가 rival-1~8을 정확히 한 번씩 씀 (리그 안 중복 0)
   - 보스는 같은 리그 일반 7명이 쓰지 않은 나머지 1개 라이벌 (금빛 크라운 테두리)
   - 최종 보스(st 63)만 전설 char-9.webp 유지 */
function oppRivalIdx(st){
  var lg=Math.min(7,Math.floor(st/8));
  if(isBoss(st))return st===63?-1:(7+lg*3)%8;
  return ((st%8)+lg*3)%8;
}
function oppSrc(st){
  var ri=oppRivalIdx(st);
  return ri<0?charSrc(8):"assets/rival-"+(ri+1)+".webp";
}
/* v16: 서로 다른 얼굴·헤어·유니폼이 이미 들어 있어 hue-rotate 없이 아주 미세한 채도·밝기만 변주 (피부톤 원색 유지) */
function oppFilter(st){
  var sat=(0.98+((st*13)%3)*0.02).toFixed(2); /* 0.98 / 1.00 / 1.02 */
  var bri=(1.00+((st*7)%3)*0.01).toFixed(2); /* 1.00 / 1.01 / 1.02 */
  return "saturate("+sat+") brightness("+bri+")";
}
/* v16: 아바타 프레임에 리그 테마 색 테두리·보스 왕관 배지용 클래스 */
function oppFrameCls(st){
  return "lg-"+Math.min(7,Math.floor(st/8))+(isBoss(st)?" boss-av":"");
}
function oppImg(st,cls){
  return '<img class="char rival '+(cls?cls+" ":"")+oppFrameCls(st)+'" src="'+oppSrc(st)+'" alt="상대 선수 '+oppName(st)+'" data-stage="'+st+'" data-rival="'+oppRivalIdx(st)+'" style="filter:'+oppFilter(st)+'">';
}
/* ---------- team color: recolor my character's uniform/trim ----------
   Each stage art has its own accent hue; rotate only clearly saturated
   pixels (uniform, trim, frame) to the chosen team hue so skin, hair
   and eyes keep their colors. Result is cached per stage+color. */
var TEAM_COLORS=[
 {hex:"#1ee6ff",name:"아쿠아",hue:187,ink:"#03222b"},
 {hex:"#ff3ea5",name:"핑크",hue:332,ink:"#ffffff"},
 {hex:"#9d6bff",name:"퍼플",hue:262,ink:"#ffffff"},
 {hex:"#2ee6a8",name:"민트",hue:160,ink:"#03291c"},
 {hex:"#ffc94d",name:"골드",hue:42,ink:"#3a2700"},
 {hex:"#5cb8ff",name:"블루",hue:206,ink:"#03222b"}
];
var CHAR_ACCENT_HUE=[275,110,210,290,190,215,45,45,45]; /* stage 1..9 uniform accent */
var teamArtCache={};
function teamColor(hex){
  for(var i=0;i<TEAM_COLORS.length;i++)if(TEAM_COLORS[i].hex===hex)return TEAM_COLORS[i];
  return TEAM_COLORS[0];
}
function currentAccent(){return S?S.accent:draft.accent}
function syncAccentVars(){
  var tc=teamColor(currentAccent());
  document.documentElement.style.setProperty("--accent",tc.hex);
  document.documentElement.style.setProperty("--accent-ink",tc.ink);
}
function recolorArt(im,srcHue,tgtHue){
  var scale=Math.min(1,640/im.naturalWidth);
  var w=Math.max(1,Math.round(im.naturalWidth*scale)),h=Math.max(1,Math.round(im.naturalHeight*scale));
  var cv=document.createElement("canvas");cv.width=w;cv.height=h;
  var ctx=cv.getContext("2d");ctx.drawImage(im,0,0,w,h);
  var data=ctx.getImageData(0,0,w,h),px=data.data;
  var delta=((tgtHue-srcHue)%360+360)%360;
  if(delta!==0){
    for(var i=0;i<px.length;i+=4){
      var r=px[i]/255,g=px[i+1]/255,b=px[i+2]/255;
      var mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
      if(mx<=0.22||d===0)continue;
      var sat=d/mx;
      if(sat<=0.38)continue;
      var hue;
      if(mx===r)hue=60*(((g-b)/d)%6);else if(mx===g)hue=60*((b-r)/d+2);else hue=60*((r-g)/d+4);
      if(hue<0)hue+=360;
      var t=Math.min(1,(sat-0.38)/0.25)*Math.min(1,(mx-0.22)/0.18);
      var nh=((hue+delta)%360)/60,ns=Math.min(1,sat*1.15);
      var c=mx*ns,x=c*(1-Math.abs(nh%2-1)),m=mx-c,nr,ng,nb;
      if(nh<1){nr=c;ng=x;nb=0}else if(nh<2){nr=x;ng=c;nb=0}else if(nh<3){nr=0;ng=c;nb=x}
      else if(nh<4){nr=0;ng=x;nb=c}else if(nh<5){nr=x;ng=0;nb=c}else{nr=c;ng=0;nb=x}
      px[i]=Math.round((r+((nr+m)-r)*t)*255);
      px[i+1]=Math.round((g+((ng+m)-g)*t)*255);
      px[i+2]=Math.round((b+((nb+m)-b)*t)*255);
    }
    ctx.putImageData(data,0,0);
  }
  return cv.toDataURL("image/webp",0.92);
}
function applyTeamArt(){
  var hex=currentAccent(),tc=teamColor(hex);
  document.querySelectorAll("img[data-mine]").forEach(function(img){
    var tier=+img.dataset.mine,key=tier+"|"+hex;
    if(teamArtCache[key]){
      if(img.getAttribute("src")!==teamArtCache[key])img.src=teamArtCache[key];
      return;
    }
    if(teamArtCache[key+"|loading"])return;
    teamArtCache[key+"|loading"]=true;
    var im=new Image();
    im.onload=function(){
      try{teamArtCache[key]=recolorArt(im,CHAR_ACCENT_HUE[tier],tc.hue)}
      catch(e){teamArtCache[key]=charSrc(tier)}
      delete teamArtCache[key+"|loading"];
      if(currentAccent()===hex)applyTeamArt();
    };
    im.onerror=function(){delete teamArtCache[key+"|loading"]};
    im.src=charSrc(tier);
  });
}
function myImg(cls,tier,alt){
  var t=(tier==null?leagueIdx():tier);
  var src=teamArtCache[t+"|"+currentAccent()]||charSrc(t);
  return '<img class="char '+(cls||"")+'" data-mine="'+t+'" src="'+src+'" alt="'+(alt||("내 선수 "+(S?esc(S.nick):"")))+'">';
}

/* ---------- helpers ---------- */
var app=document.getElementById("app"),tabsEl=document.getElementById("tabs"),overlay=document.getElementById("overlay");
function toast(msg){
  var old=document.querySelector(".toast");if(old)old.remove();
  var t=document.createElement("div");t.className="toast";t.textContent=msg;document.body.appendChild(t);
  clearTimeout(ui.toastTimer);ui.toastTimer=setTimeout(function(){t.remove()},2600);
}
/* 팬 보너스: 팬 1,000명당 연습 수익 +2%, 상한 +30%(15,000명에서 최대) */
function fanBonusRate(){return Math.min(FAN_BONUS_MAX,Math.floor(Math.max(0,S?S.fans||0:0)/FAN_BONUS_UNIT)*FAN_BONUS_PER_UNIT)}
function fanBonusPct(){return Math.round(fanBonusRate()*100)}
function offlineRatePerHour(){
  var r=120+S.stage*6; /* 기본 연습 수익(시간당) = 120 + 스테이지×6 */
  if(S.pos.id==="jungle")r=Math.round(r*1.2); /* 정글러 패시브: 연습 수익 +20% */
  return Math.round(r*(1+fanBonusRate())); /* 팬 보너스 곱적용 */
}
/* 광고 코인 보상 = 현재 스테이지 연습 수익(기본) 2시간 치 (1스테이지 240 · 32스테이지 612 · 64스테이지 996) */
function adCoinReward(){return Math.round((120+S.stage*6)*2)}
function offlineAmt(){
  if(!S)return 0;
  var hours=Math.min(offlineCapHours(),Math.max(0,(Date.now()-S.lastOfflineAt)/3600000));
  return Math.floor(hours*offlineRatePerHour());
}
function condChipHTML(cls){
  var full=S.cond>=COND_MAX;
  return '<button class="pill cond-mini'+(full?"":" not-full")+(cls?" "+cls:"")+'" id="cond-pill" aria-label="컨디션 '+S.cond+' / '+COND_MAX+'">🔋 '+S.cond+'/'+COND_MAX
    +(full?' <span class="cc-sub">가득</span>':' <span id="cond-pill-timer" data-cond-timer>'+condNextText()+'</span>')+'</button>';
}
function topbarHTML(){
  var lg=LEAGUES[leagueIdx()];
  return '<div class="topbar"><div class="avatar-mini'+(S.frame?" framed":"")+(S.rookieFrame?" rookie-framed":"")+'">'+myImg()+'</div><div class="who">'
    +'<div class="nick">'+esc(S.nick)+' <span style="color:var(--sub);font-size:12px;font-weight:800">'+posIcon(S.pos)+' '+S.pos.name+' · '+S.age+'세</span>'+(S.title?' <span class="title-tag">👑 '+esc(S.title)+'</span>':"")+'</div>'
    +'<div class="title">'+lg.title+' · 팬 '+fmt(S.fans)+'명 · 연습 수익 +'+fanBonusPct()+'%</div></div>'+condChipHTML()+'</div>';
}
function missionDot(){return missionList().some(function(m){return m.done&&!ui.missionsClaimed[m.id]})||!ui.choiceDone}
function renderTabs(){
  var tabs=[["home","🏠","홈"],["growth","📈","성장"],["league","🏟️","대회"],["ranking","🏅","랭킹"],["mission","🎁","미션"],["career","📖","커리어"]];
  tabsEl.hidden=false;
  tabsEl.innerHTML=tabs.map(function(t){
    var dot=(t[0]==="mission"&&missionDot())?'<span class="dot"></span>':"";
    return '<button class="'+(ui.tab===t[0]?"on":"")+'" data-tab="'+t[0]+'"><span class="tic2">'+t[1]+'</span>'+t[2]+dot+'</button>';
  }).join("");
  tabsEl.querySelectorAll("button").forEach(function(b){b.onclick=function(){ui.tab=b.dataset.tab;render()}});
}
/* 같은 탭 안에서의 재렌더(스탯·장비 강화, 선택 카드 교체 등)는 스크롤 위치를 유지하고,
   탭을 실제로 옮겼을 때만 맨 위로 올려요.
   app.innerHTML 교체 순간 문서 높이가 0이 되면서 iOS WKWebView/모바일 브라우저가 스크롤을
   맨 위로 되돌리는 현상을 막으려고, 같은 탭 재렌더일 때는 교체 전 #app 높이를 min-height로
   잠시 고정한 뒤 교체 직후 이전 scrollY를 즉시 복원하고, 레이아웃 확정 후 한 번 더 보정해요. */
var _lastRenderedTab=null,_scrollRestoreRaf=0,_scrollRestoreTO=0;
function cancelScrollRestore(){
  if(_scrollRestoreRaf){cancelAnimationFrame(_scrollRestoreRaf);_scrollRestoreRaf=0}
  if(_scrollRestoreTO){clearTimeout(_scrollRestoreTO);_scrollRestoreTO=0}
}
function render(forceTop){
  applyDailyReset();
  if(S){syncCondition();checkSeasonChange()}
  syncAccentVars();
  document.body.classList.toggle("bright",!!ui.settings.bright);
  if(!S){_lastRenderedTab=null;cancelScrollRestore();document.getElementById("utilbar").hidden=true;renderCreate();return}
  var tabAtRender=ui.tab;
  var sameTab=_lastRenderedTab===tabAtRender&&!forceTop;
  var prevY=window.scrollY;
  var appEl=document.getElementById("app");
  var prevMinH="";
  if(sameTab&&appEl){
    prevMinH=appEl.style.minHeight;
    appEl.style.minHeight=appEl.offsetHeight+"px"; /* 교체 중 문서 높이 붕괴 → 스크롤 0 튐 방지 */
  }
  renderUtilbar();
  renderTabs();
  if(ui.tab==="home")renderHome();
  else if(ui.tab==="growth")renderGrowth();
  else if(ui.tab==="league")renderLeague();
  else if(ui.tab==="ranking")renderRanking();
  else if(ui.tab==="mission")renderMission();
  else renderCareer();
  var cp=document.getElementById("cond-pill");
  if(cp)cp.onclick=function(){
    syncCondition();
    toast(S.cond>=COND_MAX?"🔋 컨디션이 가득 찼어요 ("+COND_MAX+"/"+COND_MAX+")"
      :"🔋 컨디션 "+S.cond+"/"+COND_MAX+" · 다음 회복 "+condNextText()+" · 광고 회복 오늘 "+condAdLeft()+"번 남음");
  };
  applyTeamArt();
  saveGame();
  _lastRenderedTab=tabAtRender;
  cancelScrollRestore();
  if(sameTab){
    if(appEl)appEl.style.minHeight=prevMinH;
    window.scrollTo(0,prevY);
    _scrollRestoreRaf=requestAnimationFrame(function(){
      _scrollRestoreRaf=0;
      if(ui.tab===tabAtRender&&Math.abs(window.scrollY-prevY)>1)window.scrollTo(0,prevY);
    });
    _scrollRestoreTO=setTimeout(function(){
      _scrollRestoreTO=0;
      if(ui.tab===tabAtRender&&Math.abs(window.scrollY-prevY)>1)window.scrollTo(0,prevY);
    },60);
  }else{
    if(appEl)appEl.style.minHeight="";
    window.scrollTo(0,0);
  }
  syncBgm(); /* 현재 화면(홈/전투)에 맞는 BGM 트랙 유지 */
}
function statRowsHTML(withButton){
  return STATS.map(function(s){
    var v=S.stats[s.id],pct=Math.max(5,Math.min(100,v));
    var btn="";
    if(withButton){
      var cost=statCost(s.id);
      btn='<button class="up-btn" data-up="'+s.id+'" '+(S.coin<cost?"disabled":"")+'>+2 · 🪙'+fmt(cost)+'</button>';
    }
    return '<div class="stat-row"><span class="sic">'+s.icon+'</span><div class="smid">'
      +'<div class="shead"><span class="sname">'+s.name+'<span class="lv">Lv.'+Math.floor(v/2)+'</span></span>'
      +'<span class="spct" style="color:'+s.color+'" aria-label="'+s.name+' 능력치 '+v+'">'+v+'</span></div>'
      +'<div class="sbar"><div class="sfill" style="width:'+pct+'%;background:'+s.color+';box-shadow:0 0 10px '+s.color+'"></div></div></div>'
      +btn+'</div>';
  }).join("");
}

/* ---------- create ---------- */
function renderCreate(){
  tabsEl.hidden=true;
  if(!_createViewLogged){_createViewLogged=true;safeLog("create_view",{});}
  /* #9: 닉네임 칸을 비워 두면 추천 닉네임(형용사×명사+숫자 2자리)을 미리 채워요 */
  if(!draft.nick){draft.nick=recommendNick();}
  var tc=teamColor(draft.accent);
  var pv=Math.max(0,Math.min(7,draft.stage||0));
  var strip="";
  for(var i=0;i<8;i++)strip+='<button type="button" class="gs'+(i===pv?" on":"")+'" data-stage="'+i+'" aria-label="성장 '+(i+1)+'단계 미리보기" aria-pressed="'+(i===pv)+'">'+myImg("",i,"성장 "+(i+1)+"단계 캐릭터")+'</button>';
  app.innerHTML=
   '<div class="intro-hero"><div class="stage-hero floaty" style="margin:0">'
   +myImg("",pv,LEAGUES[pv].title+" 단계 캐릭터")
   +'<div class="hero-tag">성장 '+(pv+1)+'단계 · <b>'+LEAGUES[pv].title+'</b></div></div>'
   +'<div class="growth-strip">'+strip+'</div>'
   +'<p class="muted" style="margin:2px 0 0">리그가 오를 때마다 캐릭터도 함께 성장해요</p>'
   +'<h1>PC방 알바생에서<br><em>월드챔피언</em>까지</h1>'
   +'<p class="muted">하루 3분씩 키우는 e스포츠 커리어 방치형<br>내 선수를 만들고 첫 경기에 나가보세요.</p></div>'
   +'<div class="label">닉네임<span class="req">*필수</span></div>'
   +'<div class="nick-row"><input type="text" id="nick" maxlength="10" placeholder="예: 새벽늑대" value="'+esc(draft.nick)+'" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="nick-msg">'
   +'<button class="nick-check-btn" id="nick-check" disabled>중복확인</button></div>'
   +'<p class="nick-msg warn" id="nick-msg" role="status" aria-live="polite"></p>'
   +'<p class="muted" style="margin:5px 2px 0;font-size:12px">2~10자 · 한글·영문·숫자·_ 사용 가능'
   +(Platform.nicknameCheckAvailable()?"":" · 전체 이용자 중복은 서버 연결 후 확인돼요")+'</p>'
   +'<div class="label">포지션 선택</div><div class="pos-grid">'
   +POSITIONS.map(function(p){return '<button class="pos-btn '+(draft.pos===p.id?"on":"")+'" data-pos="'+p.id+'">'+(p.id==="dealer"?'<span class="pos-badge">처음이라면 추천</span>':"")+'<span class="pic">'+posIcon(p)+'</span>'+p.name+'</button>'}).join("")
   +'</div><div id="posdesc"></div>'
   +'<div class="label">팀 컬러 <span style="color:'+tc.hex+'">'+tc.name+'</span></div><div class="swatches">'
   +TEAM_COLORS.map(function(c){return '<button class="swatch '+(draft.accent===c.hex?"on":"")+'" data-accent="'+c.hex+'" style="background:'+c.hex+';--sw:'+c.hex+'" aria-label="팀 컬러 '+c.name+'" aria-pressed="'+(draft.accent===c.hex)+'"></button>'}).join("")
   +'</div><div style="height:24px"></div>'
   +'<button class="big-btn" id="start" disabled>선수 만들기 · 첫 경기로 🎮</button>'
   +'<p class="muted" style="text-align:center;margin-top:12px">'+(Platform.bridge()?"진행 상황은 자동으로 저장돼요.":"토스 앱에서는 진행 상황이 자동으로 저장돼요.")+' 시작하면 <button id="terms-link" style="background:none;color:var(--cyan);font-weight:900;padding:2px;min-height:24px;font-size:13px">이용약관</button>에 동의한 것으로 봐요.</p>';
  var desc=function(){var p=POSITIONS.filter(function(x){return x.id===draft.pos})[0];
    var open=!!draft.skillOpen;
    document.getElementById("posdesc").innerHTML='<div class="pos-skill">'
      +'<div class="pos-line">'+posIcon(p)+" <b>"+p.name+"</b> — "+p.desc
      +' <span class="muted" style="font-weight:800;font-size:12px">시작 보너스 '+bonusText(p)+'</span></div>'
      +'<button type="button" class="skill-toggle" id="pos-skill-toggle" aria-expanded="'+open+'">'+(open?'스킬 접기 ▴':'스킬 보기 ▾')+'</button>'
      +(open?skillRowsHTML(p):'')+'</div>';
    var tg=document.getElementById("pos-skill-toggle");
    if(tg)tg.onclick=function(){draft.skillOpen=!draft.skillOpen;desc()};
  };
  desc();
  syncCreateNickUI();
  if(draft.nick&&!(nickCheck.value===draft.nick&&(nickCheck.status==="ok"||nickCheck.status==="checking")))runNickCheck(true);
  document.getElementById("nick").oninput=function(e){draft.nick=e.target.value;syncCreateNickUI()};
  document.getElementById("nick").onkeydown=function(e){
    if(e.key!=="Enter")return;
    e.preventDefault();
    var v=validateNick(draft.nick);
    if(v.ok&&nickCheck.value===v.nick&&nickCheck.status==="ok")document.getElementById("start").click();
    else runNickCheck();
  };
  document.getElementById("nick-check").onclick=runNickCheck;
  app.querySelectorAll("[data-pos]").forEach(function(b){b.onclick=function(){draft.pos=b.dataset.pos;renderCreate()}});
  app.querySelectorAll("[data-accent]").forEach(function(b){b.onclick=function(){
    draft.accent=b.dataset.accent;
    syncAccentVars();
    renderCreate();
  }});
  app.querySelectorAll("[data-stage]").forEach(function(b){b.onclick=function(){
    draft.stage=+b.dataset.stage;
    renderCreate();
  }});
  applyTeamArt();
  document.getElementById("terms-link").onclick=function(){showLegal("terms")};
  document.getElementById("start").onclick=function(){
    if(nickStarting)return;
    var v=validateNick(draft.nick);
    if(!v.ok){toast(v.msg);syncCreateNickUI();document.getElementById("nick").focus();return}
    if(nickCheck.value!==v.nick||nickCheck.status!=="ok"){
      toast("닉네임 중복확인을 먼저 해주세요");runNickCheck();return;
    }
    nickStarting=true;syncCreateNickUI();
    checkNicknameAvailable(v.nick).then(function(res){
      nickStarting=false;
      if(!res.ok){
        nickCheck={value:v.nick,status:res.reason==="error"?"error":"dup",reason:res.reason};
        syncCreateNickUI();
        toast(res.reason==="error"?"중복확인에 실패했어요. 다시 시도해주세요"
          :res.reason==="reserved"?"사용할 수 없는 닉네임이에요":"이미 사용 중인 닉네임이에요");
        return;
      }
      draft.nick=v.nick;
      S=newState();ui.tab="home";applyDailyReset();
      var grantedRookie=maybeGrantRookieSeasonBonus();
      _sessionBattles=0;_adOfferLogged={};
      safeLog("session_start",{stage:0,daysSinceJoin:0,cond:S.cond});
      render();
      safeLog("player_created",{position:S.pos.id});
      if(grantedRookie)toast("🎁 루키 참가 보상 · 🪙 "+fmt(FIRST_SEASON_ROOKIE_BONUS)+" (첫 시즌이 3일 미만 남아서)");
      else toast("🎉 "+S.nick+" 선수 데뷔! 첫 경기를 시작합니다");
      startBattle();
    });
  };
}

/* ---------- home ---------- */
function renderHome(){
  var lg=LEAGUES[leagueIdx()],st=S.stage,boss=isBoss(st);
  var choice=CHOICE_POOL[ui.choiceIdx%CHOICE_POOL.length];
  var b=ui.battle;
  var myHP=b?b.myHP:100,opHP=b?b.opHP:100;
  var pct=Math.round((st%8)/8*100);
  var offlineReady=offlineAmt()>=40&&!b;
  var recPlan=planRecommendedUpgrades(S.coin,S.stats,S.equip,S.trophy);
  var condAdShow=!b&&S.cond<=0&&adsOn()&&adStageCondOK()&&condAdLeft()>0;
  var choiceAdShow=adsOn()&&adStageBonusOK()&&!ui.adChoiceUsed&&adLeftChoice()>0;
  var pract=practiceEligible();
  if(condAdShow)_markAdOffer("cond");
  if(choiceAdShow)_markAdOffer("choice");

  var html=rookieCardHTML()
   +'<div class="greet"><div class="gthumb'+(S.frame?" framed":"")+(S.rookieFrame?" rookie-framed":"")+'">'+myImg()+'</div><div>'
    +'<h1>안녕하세요,<br>'+esc(S.nick)+'님!</h1>'
    +(S.title?'<div class="title-tag home-title" id="home-title">👑 '+esc(S.title)+'</div>':'')
    +'<p>오늘도 성장할 준비 됐어요 🔥</p>'
    +'<button class="cond-chip'+(S.cond>0?'':' empty')+'" id="cond-chip" aria-label="컨디션 '+S.cond+' / '+COND_MAX+'">🔋 '+S.cond+'/'+COND_MAX
    +(S.cond>=COND_MAX?' <span class="cc-sub">가득 참</span>':' · 다음 회복 <span class="cond-timer" data-cond-timer>'+condNextText()+'</span>')
    +'</button></div></div>'

   +'<div class="stage-hero floaty">'+myImg()
   +'<div class="hero-tag">'+lg.place+' · <b>'+lg.name+'</b></div>'
   +'<div class="hero-fans">💗 팬 '+fmt(S.fans)+'명</div></div>'
   +'<p class="muted" id="fan-bonus-line" style="margin:-4px 2px 12px;text-align:right">💗 팬 '+fmt(S.fans)+'명 · 연습 수익 +'+fanBonusPct()+'% (1,000명당 +2% · 최대 +30%)</p>'

   +'<div class="card"><div class="grade-head">현재 리그 <span class="chip">'+lg.name+'</span>'
   +'<span style="margin-left:auto">'+posIcon(S.pos)+' '+S.pos.name+' · '+S.age+'세</span></div>'
   +'<div class="grade-big">등급: '+lg.title+'</div>'
   +'<div class="progress-row"><div class="progress-line"><div style="width:'+pct+'%"></div></div><span class="pct">'+pct+'%</span></div>'
   +'<p class="muted" style="margin:2px 0 14px">스테이지 '+(st+1)+' / 64 · 다음 승급까지 '+(8-(st%8))+'경기 · 전투력 <b style="color:var(--cyan)">'+power()+'</b></p>'
   +(b?"":winEstHTML())
   +(b?'':(S.cond>0
     ?'<button class="big-btn" id="fight">'+(boss?"👑 보스전 도전하기":"바로 플레이 ▶")+' <span style="font-size:13px;opacity:.85">🔋 '+S.cond+'/'+COND_MAX+'</span></button>'
      +(pract?'<div style="height:9px"></div>'+practiceBtnHTML("big-btn green","practice-btn"):'')
     :'<button class="big-btn" id="fight" disabled style="opacity:.55">🔋 다음 회복 <span class="cond-timer" data-cond-timer>'+condNextText()+'</span> 후 컨디션 +1</button>'
      +(condAdShow
        ?'<div style="height:9px"></div><button class="ghost-btn" id="cond-ad">📺 광고 보고 컨디션 +1 · '+adLeftText(condAdLeft(),COND_AD_PER_DAY)+'</button>'
        :'')
      +'<div style="height:9px"></div>'+condTicketBtnHTML(condAdShow?"ghost-btn":"big-btn purple","cond-ticket"))
    +'<p class="muted" style="margin:9px 0 0;font-size:12px">경기마다 컨디션 1을 걸어요. 이기면 돌려받고, 지면 잃어요. '+COND_REGEN_MIN+'분마다 1씩 회복되고'+(adsOn()?'광고 회복은 하루 '+COND_AD_PER_DAY+'번까지예요. ':'')+'리롤권 '+TICKET_COND_COST+'장으로 바로 회복할 수 있어요.</p>')
   +'</div>'

   +'<div class="card battle-card'+(boss?" pink":"")+'" id="battle-card">'
   +(b&&bossRetryPct(st)>0?'<div class="retry-badge" id="retry-badge">🔻 재도전 보정 -'+bossRetryPct(st)+'%</div>':"")
   +(boss&&b?'<div class="boss-flash">👑 BOSS 전투 · '+oppName(st)+'</div>':"")
   +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">'
   +'<b style="font-size:15.5px">'+(boss?"👑 보스전":"⚔️ 스테이지 "+(st+1))+' · '+lg.name+'</b>'
   +'<span class="muted" style="font-weight:900">'+(st%8+1)+' / 8</span></div>'
   +'<div class="vs-row"><div class="fighter" id="fighter-me"><div class="fimg">'+myImg()+'</div>'
   +'<div class="fname">'+esc(S.nick)+'</div><div class="fpow">전투력 '+power()+'</div>'
   +'<div class="hpbar"><div class="hpfill" id="myhp" style="width:'+myHP+'%;background:linear-gradient(90deg,#0fb8d8,#1ee6ff)"></div></div></div>'
   +'<div class="vs-badge">VS</div>'
   +'<div class="fighter opp" id="fighter-opp"><div class="fimg '+oppFrameCls(st)+'">'+oppImg(st)+'</div>'
   +'<div class="fname">'+oppName(st)+(boss?" 👑":"")+'</div><div class="fpow">전투력 '+oppPowerEff(st)+'</div>'
   +'<div class="hpbar"><div class="hpfill" id="ophp" style="width:'+opHP+'%;background:linear-gradient(90deg,#ff6b6b,#ff3ea5)"></div></div></div></div>'
   +'<p class="muted" style="text-align:center;margin:13px 0 0">'+matchupText(power(),oppPowerEff(st))+'</p>'
   +skillBattleHTML(b)
   +battleControlsHTML(b)
   +(b?'<div style="height:13px"></div><div class="battle-log" id="blog">'+b.log+'</div>':"")
   +'</div>'

   +'<button class="card home-rank" id="home-rank" style="margin-bottom:12px"><span style="font-size:28px">🏅</span>'
   +'<span class="hr-mid"><b style="font-size:15px">'+seasonLabel()+' 랭킹</b> '+tierBadgeHTML(rankScore())
   +'<span class="muted" style="display:block;margin-top:4px">'
   +(ui.rankJoined?"내 점수 "+fmt(rankScore())+"점 · "+seasonLeftText():"랭킹 참여 꺼짐 · 켜면 점수가 리더보드에 제출돼요")
   +'</span></span><span style="color:var(--cyan);font-weight:900;font-size:18px">›</span></button>'

   +'<div class="tiles">'
   +'<button class="tile '+(offlineReady?"ready":"")+'" id="tile-offline"><span class="tic3">🎁</span>'
   +'<div class="tt2">연습 수익</div><div class="td2">쌓인 코인 <b>🪙 <span id="offline-amt">'+fmt(offlineAmt())+'</span></b>'
   +(offlineReady?" · 받기 가능!":" · 40코인부터 · 최대 "+offlineCapHours()+"시간")+'</div>'
   +'<div class="td2" id="offline-rate">시간당 🪙 '+fmt(offlineRatePerHour())+' · 팬 보너스 +'+fanBonusPct()+'%</div></button>'
   +'<button class="tile" id="tile-attend"><span class="tic3">📅</span>'
   +'<div class="tt2">출석 보상 <span style="color:var(--gold)">'+((ui.attendDay-1)%14+1)+'일차</span></div><div class="td2">'
   +(attendClaimable()?"<b>"+rewardText(ATTEND[(ui.attendDay-1)%14])+"</b> · 수령 가능":"오늘 완료 ✓ · "+rewardText(ATTEND[(ui.attendDay-1)%14]))+'</div></button>'
   +'</div>';

  if(!ui.choiceDone){
    html+='<h2 class="sec">🃏 오늘의 <span class="cyan">선택 카드</span> <span class="muted" style="font-size:12px;font-weight:900">'+((ui.choiceIdx%CHOICE_POOL.length)+1)+' / '+CHOICE_POOL.length+'</span></h2><div class="card" style="margin-bottom:0">'
      +'<span class="chip purple">'+(choice.cat||"일상")+'</span>'
      +'<button class="reroll-btn" id="choice-reroll" style="float:right">🎟️ 리롤 · '+fmt(S.ticket)+'장</button>'
      +'<div style="clear:both;height:9px"></div>'
      +'<b style="font-size:15.5px">'+choice.q+'</b><div style="height:12px"></div><div class="choice-grid">'
      +choice.opts.map(function(o,i){return '<button class="choice" data-choice="'+i+'"><span class="ic">'+o.ic+'</span><span><span class="ct">'+o.t+'</span><div class="cd">'+o.d+'</div></span><span class="cg">'+o.g+'</span></button>'}).join("")
      +'</div></div>';
  }else if(choiceAdShow){
    html+='<div class="card" style="display:flex;align-items:center;gap:12px"><div style="font-size:26px">🃏</div>'
      +'<div style="flex:1"><b>선택 카드 한 장 더?</b><div class="muted">광고를 보면 오늘 카드가 한 번 더 열려요 (선택)<br>'+adLeftText(adLeftChoice(),AD_CHOICE_PER_DAY)+'</div></div>'
      +'<button class="small-btn" id="ad-choice" style="background:var(--purple);color:#fff">광고 보기</button></div>';
  }

  html+='<h2 class="sec">캐릭터 <span class="cyan">스탯</span></h2><div class="card">'
    +'<div class="rec-up-wrap">'+recUpBtnHTML(recPlan,"rec-up")+'</div>'
    +statRowsHTML(false)
    +'<div style="height:13px"></div><button class="ghost-btn" id="go-growth">📈 코인으로 강화하러 가기</button></div>';

  app.innerHTML=html;

  var recBtn=document.getElementById("rec-up");
  if(recBtn)recBtn.onclick=function(){
    if(recBtn.disabled)return;
    var plan=executeRecUpgrade();
    if(!plan||!plan.items.length)return;
    render();
    toast("⚡ 추천 강화 ×"+plan.items.length+" 완료 · 전투력 +"+plan.gain+" (🪙 -"+fmt(plan.cost)+")");
  };
  app.querySelectorAll("[data-rookie]").forEach(function(btn){
    btn.onclick=function(){
      var n=+btn.dataset.rookie;
      if(btn.dataset.claim==="1"){claimRookieGoal(n);return;}
      var gs=rookieStates().filter(function(x){return x.n===n})[0];
      if(!gs)return;
      if(!gs.unlocked)toast("🌱 "+n+"일차에 열리는 목표예요 · "+gs.t);
      else if(gs.claimed)toast("✓ 이미 받았어요 · "+gs.t);
      else toast("🎯 "+gs.t+" · 보상 "+gs.rewardText);
    };
  });
  var rc=document.getElementById("rookie-claim");
  if(rc)rc.onclick=function(){claimRookieGoal(+rc.dataset.rookieClaim)};
  var pracBtn=document.getElementById("practice-btn");
  if(pracBtn)pracBtn.onclick=startPracticeBattle;
  document.getElementById("tile-offline").onclick=function(){
    if(offlineAmt()>=40&&!ui.battle)claimOffline(false);
    else toast("💤 연습 수익이 쌓이는 중이에요 (🪙 "+fmt(offlineAmt())+")");
  };
  document.getElementById("tile-attend").onclick=function(){showEvent("attend")};
  document.getElementById("home-rank").onclick=function(){ui.tab="ranking";render()};
  var fight=document.getElementById("fight");
  if(fight)fight.onclick=startBattle;
  var condAd=document.getElementById("cond-ad");
  if(condAd)condAd.onclick=function(){recoverCondByAd()};
  var condTicket=document.getElementById("cond-ticket");
  if(condTicket)condTicket.onclick=function(){recoverCondByTicket()};
  var condChip=document.getElementById("cond-chip");
  if(condChip)condChip.onclick=function(){
    syncCondition();
    toast(S.cond>=COND_MAX?"🔋 컨디션이 가득 찼어요 ("+COND_MAX+"/"+COND_MAX+")"
      :"🔋 컨디션 "+S.cond+"/"+COND_MAX+" · 다음 회복 "+condNextText()+" · 광고 회복 오늘 "+condAdLeft()+"번 남음");
  };
  var abBtn=document.getElementById("ability-btn");
  if(abBtn)abBtn.onclick=useAbility;
  var spdBtn=document.getElementById("speed-btn");
  if(spdBtn)spdBtn.onclick=function(){
    var b=ui.battle;if(!b||b.finished)return;
    b.speed=b.speed===2?1:2;ui.battleSpeed=b.speed;
    scheduleBattleTimer();syncBattleControls(b);
    toast(b.speed===2?"⏩ 배속 2x":"▶ 배속 1x");
  };
  var skipBtn=document.getElementById("skip-btn");
  if(skipBtn)skipBtn.onclick=skipBattle;
  app.querySelectorAll("[data-choice]").forEach(function(btn){btn.onclick=function(){pickChoice(+btn.dataset.choice)}});
  var reroll=document.getElementById("choice-reroll");
  if(reroll)reroll.onclick=function(){
    if(S.ticket<=0){toast("🎟️ 리롤권이 없어요 · 이벤트 출석 선물에서 받아보세요");playSfx("error");return}
    S.ticket--;ui.choiceIdx++;render();
    toast("🎟️ 리롤권 1장 사용 · 새 선택 카드예요 (남은 "+S.ticket+"장)");
  };
  var adc=document.getElementById("ad-choice");
  if(adc)adc.onclick=function(){
    if(adLeftChoice()<=0){toast("📺 "+AD_EXHAUSTED_MSG);playSfx("error");return}
    showAd(function(){ui.adChoiceUsed=true;ui.choiceDone=false;ui.choiceIdx++;render();toast("🃏 새 선택 카드가 열렸어요 · 오늘 남은 횟수 ("+adLeftChoice()+"/"+AD_CHOICE_PER_DAY+")")},"choice");
  };
  document.getElementById("go-growth").onclick=function(){ui.tab="growth";render()};
}
function claimOffline(doubled){
  var amt=offlineAmt()*(doubled?2:1);
  if(amt<=0)return;
  S.coin+=amt;S.lastOfflineAt=Date.now();
  if(!doubled){S.offlineClaims=(S.offlineClaims||0)+1;safeLog("offline_claim",{amount:amt});}
  playSfx("coin");
  render();
  if(!doubled){
    var left=adLeftOffline();
    var offlineAdShow=adsOn()&&adStageBonusOK()&&left>0;
    if(offlineAdShow)_markAdOffer("offline");
    var adBtn=offlineAdShow
      ?'<button class="big-btn purple" id="m-ad">📺 광고 보고 연습 수익 2배 · +'+fmt(amt)+' 코인 더 받기<br><span style="font-size:12px;opacity:.85">'+adLeftText(left,AD_OFFLINE_PER_DAY)+'</span></button>'
      :'';
    var dismissOffline=function(){closeModal();render()};
    showModal('<div class="big-ic">🪙</div><h3>+'+fmt(amt)+' 코인 획득!</h3>'
      +(offlineAdShow?'<p class="muted">광고를 보면 방금 받은 연습 수익을 한 번 더 받을 수 있어요 (하루 '+AD_OFFLINE_PER_DAY+'번).<br>안 봐도 진행에는 문제없어요.</p>':'')
      +adBtn
      +(offlineAdShow?'<div style="height:9px"></div>':'')+'<button class="ghost-btn" id="m-close">괜찮아요</button>',"",{lockBackdrop:true,onDismiss:dismissOffline});
    document.getElementById("m-close").onclick=dismissOffline;
    var mad=document.getElementById("m-ad");
    if(mad)mad.onclick=function(){
      if(adLeftOffline()<=0){toast("📺 "+AD_EXHAUSTED_MSG);return}
      showAd(function(){
        ui.adOfflineUsed=(ui.adOfflineUsed||0)+1;
        S.coin+=amt;render();
        playSfx("coin");
        toast("🪙 연습 수익 2배 +"+fmt(amt)+" 코인 · "+adLeftText(adLeftOffline(),AD_OFFLINE_PER_DAY));
      },"offline");
    };
  }
}
function pickChoice(i){
  var o=CHOICE_POOL[ui.choiceIdx%CHOICE_POOL.length].opts[i];
  Object.keys(o.fx).forEach(function(k){
    if(k==="coin")S.coin+=o.fx[k];
    else if(k==="fans")S.fans+=o.fx[k];
    else S.stats[k]+=o.fx[k];
  });
  ui.choiceDone=true;S.missions.choice++;S.choicePicks=(S.choicePicks||0)+1;
  safeLog("choice_pick",{index:i,option:o.t,coin:o.fx.coin||0});
  render();toast(o.ic+" "+o.t+" — "+o.g);
}

/* ---------- battle ---------- */
function abilityBtnInner(b){
  var state=b.abilityUsed?"사용 완료":(b.turn>=2?"지금 사용!":"충전 중 "+b.turn+"/2턴");
  return '<span class="ab-ic">'+S.pos.ability.icon+'</span><span class="ab-mid">'
    +'<b>어빌리티 · '+S.pos.ability.name+'</b><small>'+S.pos.ability.desc+'</small></span>'
    +'<span class="ab-state">'+state+'</span>';
}
function abilityBtnClass(b){
  return "ability-btn"+(b.abilityUsed?" used":(b.turn>=2?" ready":""));
}
function skillBattleHTML(b){
  if(!b)return '<div class="pos-skill">'+skillRowsHTML(S.pos)+'</div>';
  var tip=abilityTipActive(b)?'<div class="ability-tip" id="ability-tip">💬 지금 눌러요!</div>':'';
  return '<div class="passive-line"><span>'+S.pos.passive.icon+'</span><span>패시브 <b>「'+S.pos.passive.name+'」</b> 적용 중 · '+S.pos.passive.desc+'</span></div>'
    +'<div class="ability-wrap" id="ability-wrap">'+tip+'<button class="'+abilityBtnClass(b)+(tip?' tip-pulse':'')+'" id="ability-btn" aria-label="어빌리티 '+S.pos.ability.name+' 사용">'+abilityBtnInner(b)+'</button></div>';
}
/* #16 첫 경기 2턴째 어빌리티 안내: 누적 0승·첫 어빌리티 사용 전 첫 경기에서 1회만 */
function abilityTipActive(b){
  return !!b&&!b.abilityUsed&&!!b.tip&&(S.abilityUses||0)===0;
}
function syncAbilityTip(b){
  var wrap=document.getElementById("ability-wrap"),btn=document.getElementById("ability-btn");
  if(!wrap||!btn)return;
  var show=abilityTipActive(b);
  var tip=document.getElementById("ability-tip");
  btn.classList.toggle("tip-pulse",show);
  if(show&&!tip){var d=document.createElement("div");d.id="ability-tip";d.className="ability-tip";d.textContent="💬 지금 눌러요!";wrap.insertBefore(d,btn);}
  else if(!show&&tip)tip.remove();
}
function syncBattleDOM(b){
  var logEl=document.getElementById("blog"),myEl=document.getElementById("myhp"),opEl=document.getElementById("ophp");
  if(logEl){logEl.innerHTML=b.log;logEl.scrollTop=logEl.scrollHeight}
  if(myEl)myEl.style.width=b.myHP+"%";
  if(opEl)opEl.style.width=b.opHP+"%";
  var ab=document.getElementById("ability-btn");
  if(ab){ab.className=abilityBtnClass(b);ab.innerHTML=abilityBtnInner(b)}
  syncAbilityTip(b);
}
function shakeFighter(id){
  var el=document.getElementById(id);
  if(el){el.classList.remove("hit");void el.offsetWidth;el.classList.add("hit")}
}
function useAbility(){
  var b=ui.battle;
  if(!b||b.finished)return;
  if(b.abilityUsed){toast("어빌리티는 경기당 1회만 쓸 수 있어요");playSfx("error");return}
  if(b.turn<2){toast("⏳ 어빌리티 충전 중이에요 ("+b.turn+"/2턴)");playSfx("error");return}
  b.abilityUsed=true;
  S.abilityUses=(S.abilityUses||0)+1;
  var pid=S.pos.id,ratio=b.myPow/b.opPow,dmg=0,heal=0,msg="";
  if(pid==="dealer"){
    dmg=Math.round(15+ratio*9);
    msg="💥 <b>풀버스트!</b> 상대에게 <b>-"+dmg+"</b>";
  }else if(pid==="tanker"){
    heal=Math.min(20,100-b.myHP);b.myHP+=heal;b.shieldTurns=2;
    msg="🔰 <b>방벽 전개!</b> 체력 +"+heal+" · 2턴간 받는 피해 절반";
  }else if(pid==="support"){
    heal=Math.min(12,100-b.myHP);b.myHP+=heal;b.atkBuff=true;
    msg="✨ <b>버프 오버드라이브!</b> 체력 +"+heal+" · 남은 경기 공격 +40%";
  }else if(pid==="jungle"){
    dmg=Math.round(11+ratio*6);b.oppStun=true;
    msg="🗡️ <b>기습 갱킹!</b> 상대에게 <b>-"+dmg+"</b> · 다음 반격 무효";
  }else{ /* sniper */
    dmg=Math.round(17+ratio*8);
    var execute=b.opHP<=35;
    if(execute)dmg=Math.round(dmg*1.5);
    msg="🎯 <b>헤드샷!</b> 상대에게 <b>-"+dmg+"</b>"+(execute?" 👁️약점 처형!":"");
  }
  if(dmg>0){b.opHP=Math.max(0,b.opHP-dmg);shakeFighter("fighter-opp")}
  b.log+=msg+"<br>";
  syncBattleDOM(b);
  playSfx("ability");
  Platform.haptic();safeLog("ability_used",{position:pid});
  saveGame();
  if(b.opHP<=0){
    b.finished=true;clearInterval(b.timer);
    setTimeout(function(){finishBattle(true)},b.skipDelay||650);
  }
}
function battleControlsHTML(b){
  if(!b)return "";
  return '<div class="battle-controls">'
    +'<button class="bc-btn'+(b.speed===2?' on':'')+'" id="speed-btn" aria-label="전투 배속 전환">⏩ 배속 '+(b.speed===2?'2x':'1x')+'</button>'
    +'<button class="bc-btn" id="skip-btn" '+(b.finished?'disabled':'')+'>⏭ 결과 바로 보기</button></div>';
}
function syncBattleControls(b){
  var spd=document.getElementById("speed-btn");
  if(spd){spd.classList.toggle("on",b.speed===2);spd.textContent="⏩ 배속 "+(b.speed===2?"2x":"1x")}
  var sk=document.getElementById("skip-btn");if(sk)sk.disabled=!!b.finished;
}
function startBattle(){
  if(ui.battle)return;
  syncCondition();
  if(S.cond<=0){toast("🔋 컨디션이 없어요 · 다음 회복까지 "+condNextText());render();return}
  S.cond--;if(S.cond===COND_MAX-1)S.condAt=Date.now();
  var st=S.stage;
  /* 보스 재도전 보정: 같은 보스에게 계속 도전할 때만 유지, 스테이지가 바뀌면 초기화 */
  if(!S.bossRetry||typeof S.bossRetry!=="object"||S.bossRetry.stage!==st)S.bossRetry={stage:st,count:0};
  saveGame(true); /* 경기 중 새로고침해도 건 컨디션은 돌아오지 않도록 시작 시점에 바로 저장 */
  _sessionBattles++;
  var my=power(),op=oppPowerEff(st),pid=S.pos.id;
  var first=S.stats.reflex>=oppReflex(st); /* 반응속도 선공 판정: 동률이면 유저 우선 */
  var startLog="⚔️ <b>"+esc(S.nick)+"</b> vs <b>"+oppName(st)+"</b> 경기 시작!<br>"
    +S.pos.passive.icon+" 패시브 「"+S.pos.passive.name+"」 적용 중 · 어빌리티 「"+S.pos.ability.name+"」는 2턴 충전 후 사용할 수 있어요<br>";
  if((S.lossStreak||0)>0)startLog+="🔥 멘탈 보정 +"+Math.round(mentalSlumpBonus()*100)+"% (연패 "+S.lossStreak+"회)<br>";
  if(isBoss(st)&&strategyBossBonus()>0)startLog+="🧠 전략 보정 +"+Math.round(strategyBossBonus()*100)+"% (보스전)<br>";
  if(bossRetryPct(st)>0)startLog+="🔻 보스 재도전 보정 -"+bossRetryPct(st)+"% (상대 전투력 "+oppPower(st)+" → "+op+")<br>";
  safeLog("battle_start",{stage:st,estWinPct:estimateWinPct(st),boss:isBoss(st)});
  ui.battle={myHP:100,opHP:100,turn:0,myPow:my,opPow:op,abilityUsed:false,
    shieldTurns:0,oppStun:false,atkBuff:false,finished:false,timer:null,speed:ui.battleSpeed||1,
    first:first,skipDelay:0,log:startLog,tip:false};
  renderHome();
  syncBgm(); /* 홈 BGM → 전투 BGM 전환 (전투 트랙은 처음부터 재생) */
  var bc=document.getElementById("battle-card");
  if(bc){
    var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bc.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});
  }
  scheduleBattleTimer();
}
function scheduleBattleTimer(){
  var b=ui.battle;if(!b||b.finished)return;
  clearInterval(b.timer);
  b.timer=setInterval(battleTick,b.speed===2?310:620);
}
function battleTick(){
  var b=ui.battle;
  if(!b||b.finished)return;
  var st=b.isPractice?b.practiceStage:S.stage,pid=S.pos.id,my=b.myPow,op=b.opPow;
  b.turn++;
  /* #16 첫 경기(누적 0승·첫 어빌리티 사용 전) 2턴째에 어빌리티 말풍선 1회 표시 */
  if(b.turn===2&&!b.isPractice&&!S.abilityTipDone&&(S.wins||0)===0&&(S.abilityUses||0)===0&&!b.abilityUsed){b.tip=true;S.abilityTipDone=true;}
  var doPlayer=function(){
    var myDmg=Math.max(4,Math.round((my/op)*12*(0.92+Math.random()*0.16)));
    var tags="";
    if(pid==="jungle"&&b.turn===1){myDmg=Math.round(myDmg*1.7);tags+=" 🌿갱킹 루트!"}
    if(pid==="sniper"&&b.opHP<=35){myDmg=Math.round(myDmg*1.5);tags+=" 👁️약점 조준!"}
    if(b.atkBuff){myDmg=Math.round(myDmg*1.4);tags+=" ✨버프!"}
    if(isBoss(st)&&strategyBossBonus()>0){myDmg=Math.round(myDmg*(1+strategyBossBonus()));tags+=" 🧠전략 보정!"}
    if(mentalSlumpBonus()>0){myDmg=Math.round(myDmg*(1+mentalSlumpBonus()));tags+=" 🔥멘탈 보정!"}
    var crit=Math.random()<((pid==="dealer"?0.30:0.18)+aimCritBonus()); /* 딜러 패시브 + 에임 보정 */
    if(crit)myDmg=Math.round(myDmg*(pid==="sniper"?2.2:1.7)); /* 스나이퍼 패시브: 크리 2.2배 */
    b.opHP=Math.max(0,b.opHP-myDmg);
    var lines=["🎯 정확한 에임!","⚡ 번개 같은 반응!","🧠 빈틈을 파고들었다!","🔥 과감한 진입!"];
    b.log+=lines[b.turn%lines.length]+" 상대에게 <b>-"+myDmg+"</b>"+(crit?" 크리티컬!":"")+tags+"<br>";
    shakeFighter("fighter-opp");
    playSfx(crit?"crit":"hit");
  };
  var doOpp=function(){
    if(b.oppStun){b.oppStun=false;b.log+="🗡️ 기습에 걸려 상대가 반격하지 못했다!<br>";return;}
    if(reflexDodge()>0&&Math.random()<reflexDodge()){
      b.log+="💨 반응속도로 회피! 상대의 공격을 흘려보냈다<br>";return;
    }
    var opDmg=Math.max(3,Math.round((op/my)*11*(0.92+Math.random()*0.16)));
    var otags="";
    if(pid==="tanker"){opDmg=Math.max(2,Math.round(opDmg*0.75));otags+=" 🛡️철벽"}
    if(b.shieldTurns>0){opDmg=Math.max(1,Math.round(opDmg*0.5));b.shieldTurns--;otags+=" 🔰방벽"}
    b.myHP=Math.max(0,b.myHP-opDmg);
    b.log+="💥 상대의 반격 <b>-"+opDmg+"</b>"+otags+"<br>";
    shakeFighter("fighter-me");
    playSfx("hit");
  };
  if(b.turn===1&&!b.first){
    b.log+="⚡ 상대가 반응속도로 선공!<br>";
    doOpp();
    if(b.myHP>0)doPlayer();
  }else{
    if(b.turn===1){
      b.log+=(S.stats.reflex>oppReflex(st)?"⚡ 반응속도 선공! ":"⚡ 선공 판정 동률 → 내 선공! ")+"<br>";
    }
    doPlayer();
    if(b.opHP>0)doOpp();
  }
  if(b.opHP>0&&b.myHP>0&&pid==="support"&&b.myHP<100){
    var heal=Math.min(2,100-b.myHP);b.myHP+=heal;
    b.log+="💚 응원 버프 체력 +"+heal+"<br>";
  }
  syncBattleDOM(b);
  if(b.opHP<=0||b.myHP<=0||b.turn>=14){
    b.finished=true;
    clearInterval(b.timer);
    var win=b.opHP<=0||(b.myHP>b.opHP);
    setTimeout(function(){finishBattle(win)},b.skipDelay||650);
  }
}
function skipBattle(){
  var b=ui.battle;if(!b||b.finished)return;
  clearInterval(b.timer);b.skipDelay=120;
  var guard=0;
  while(ui.battle&&!ui.battle.finished&&guard++<20)battleTick();
}
function finishBattle(win){
  var pb=ui.battle;
  if(pb&&pb.isPractice){finishPractice(win,pb.practiceStage);return;}
  var st=S.stage,boss=isBoss(st),prevLeague=leagueIdx(),prevTier=tierOf(rankScore());
  var wasChampion=!!S.champion; /* 이미 월드챔피언(엔딩) 달성 이후인지 → 64스테이지 재도전 판정 */
  var finalReplay=st===63&&wasChampion;
  ui.battle=null;S.missions.match++;
  syncBgm(); /* 전투 종료 → 홈 BGM 복귀 */
  if(win){
    S.wins++;S.lossStreak=0;S.bossRetry={stage:-1,count:0}; /* 승리 시 보스 재도전 보정 초기화 */
    syncCondition();S.cond=Math.min(COND_MAX,S.cond+1);if(S.cond>=COND_MAX)S.condAt=Date.now(); /* 이기면 건 컨디션을 돌려받아요 */
    var srec=seasonDayRec();srec.wins=(srec.wins||0)+1; /* 주간 시즌: 하루 최대 10승까지만 점수 반영 (최종 보스 반복 승리도 포함) */
    S.seasonWins=(S.seasonWins||0)+1;
    var coin=60+st*8+(boss?150:0),fansBase=14+st*4+(boss?90:0);
    var fans=S.pos.id==="support"?Math.round(fansBase*1.2):fansBase; /* 서포터 패시브: 팬 보상 +20% */
    var trophyGain=boss?2:0;
    var promoted=false,champion=false,finalFarmUsed=0,finalFarmBlocked=false;
    if(finalReplay){
      /* 엔딩 이후 최종 보스 재도전: 하루 5판까지 코인·팬 20%, 트로피 0 / 초과 시 보상 없음 */
      var farm=finalReplayRec();
      if(farm.count<FINAL_REPLAY_DAILY_CAP){
        farm.count++;finalFarmUsed=farm.count;
        coin=Math.round(coin*FINAL_REPLAY_COIN_RATE);fans=Math.round(fans*FINAL_REPLAY_COIN_RATE);trophyGain=0;
      }else{coin=0;fans=0;trophyGain=0;finalFarmBlocked=true}
    }
    S.coin+=coin;S.fans+=fans;
    if(trophyGain)S.trophy+=trophyGain;
    if(boss&&!finalReplay){ /* 첫 격파 보스만 시즌 점수 +60 (재도전 반복 격파는 제외) */
      S.seasonBoss=(S.seasonBoss||0)+1;srec.boss=(srec.boss||0)+1;
    }
    if(st<63){S.stage++;S.seasonStages=(S.seasonStages||0)+1;S.bestStage=Math.max(S.bestStage||0,S.stage);promoted=leagueIdx()>prevLeague;if(promoted)S.age=Math.min(30,17+leagueIdx())}
    else if(!wasChampion){champion=true;S.champion=true;S.championAt=Date.now()}
    if(promoted){
      var lg=LEAGUES[leagueIdx()];
      S.career.unshift({t:lg.title+" 승급!",d:lg.name+"에 진출했다. 유니폼도, 상대도 한 단계 위로.",chip:"승급"});
      ui.choiceDone=false;ui.choiceIdx++;
    }
    var newTier=tierOf(rankScore()),tierUp=newTier!==prevTier;
    if(champion)S.career.unshift({t:"월드챔피언 달성!",d:"PC방에서 시작해 세계 정상에 올랐다. 커리어 탭에서 명예의 전당에 등록할 수 있다.",chip:"챔피언"}); /* 첫 엔딩 달성 단 1회만 (wasChampion 가드) */
    if(boss&&!champion&&!finalReplay)S.career.unshift({t:oppName(st)+" 격파",d:LEAGUES[prevLeague].name+" 보스전을 이겼다. 트로피 +2",chip:"보스전"});
    if(ui.rankJoined)Platform.submitScore(rankScore());
    playSfx((boss||champion)?"boss_win":"win");
    Platform.haptic();safeLog("battle_win",{stage:st,boss:boss});
    render(true); /* 경기 결과 모달을 띄우기 전에는 항상 맨 위로 */
    var beaten=oppName(st);
    var banner="";
    if(champion)banner+='<div class="announce gold">🏆 월드챔피언</div>';
    if(finalReplay)banner+='<div class="announce gold">👑 월드챔피언 재도전</div>';
    if(boss&&!champion&&!finalReplay)banner+='<div class="announce gold">👑 보스전 승리</div>';
    if(promoted)banner+='<div class="announce">🎉 '+LEAGUES[leagueIdx()].name+' 승급</div>';
    var rewardLine;
    if(finalReplay){
      if(finalFarmBlocked)rewardLine='<b style="color:var(--gold)">오늘 최종 보스 반복 승리 보상 '+FINAL_REPLAY_DAILY_CAP+'판을 모두 받았어요.</b><br>내일 자정(한국 시간) 이후 다시 보상을 받을 수 있어요 · 이번 판은 코인·트로피 보상이 없어요 · 🔋 컨디션 반환 ('+S.cond+'/'+COND_MAX+')';
      else rewardLine='🪙 +'+fmt(coin)+' 코인 · 팬 +'+fmt(fans)+'명 · 🏆 트로피 0 · 🔋 컨디션 반환 ('+S.cond+'/'+COND_MAX+')<br><span style="color:var(--gold);font-weight:800">👑 최종 보스 반복 승리 보상 (오늘 '+finalFarmUsed+'/'+FINAL_REPLAY_DAILY_CAP+'판) — 반복 승리는 코인 20%·트로피 0</span>';
    }else{
      rewardLine='🪙 +'+fmt(coin)+' 코인 · 팬 +'+fmt(fans)+'명'+(trophyGain?' · 🏆 트로피 +'+trophyGain:'')+' · 🔋 컨디션 반환 ('+S.cond+'/'+COND_MAX+')';
    }
    var fwGift=firstWinGiftBtnHTML();
    showModal('<div class="mchar">'+myImg("",(champion||finalReplay)?8:leagueIdx(),"승리한 내 선수")+'</div>'
      +banner
      +'<h3>'+(champion?"🏆 월드챔피언!":finalReplay?"👑 재도전 승리!":promoted?"🎉 "+LEAGUES[leagueIdx()].title+" 승급!":boss?"👑 보스전 승리!":"🎉 승리!")+'</h3>'
      +'<p class="muted">'+esc(beaten)+josa(beaten,"을","를")+' 꺾었어요.<br>'+rewardLine
      +(promoted?"<br>캐릭터가 <b style='color:var(--cyan)'>"+LEAGUES[leagueIdx()].title+"</b> 모습으로 성장했어요! 새 선택 카드도 열렸어요 🃏":"")
      +(S.pos.id==="support"?"<br>💚 응원 버프 패시브로 팬 보상이 20% 늘었어요":"")
      +(tierUp?"<br>🏅 랭킹 티어 승급! <b style='color:"+newTier.color+"'>"+tierSym(newTier,"inline")+" "+newTier.name+" 티어</b> · "+fmt(rankScore())+"점":"")+'</p>'
      +(fwGift?fwGift+'<div style="height:9px"></div>':(S.wins===1?'<div class="first-guide">🎁 <b>데뷔 선물</b>이 선물함에 도착했어요 · 홈에서 <b>오늘의 선택 카드</b>와 <b>📈 성장 강화</b>도 확인해보세요!</div>':""))
      +'<button class="big-btn" id="m-close">계속하기</button>'
      +(promoted?'<div style="height:9px"></div><button class="ghost-btn" id="m-share">📣 내 선수 자랑하기</button>':''),(promoted||champion||boss)?"glow":"");
    document.getElementById("m-close").onclick=function(){closeModal();render()};
    var fg=document.getElementById("m-first-gift");
    if(fg)fg.onclick=claimFirstWinGift;
    var msh=document.getElementById("m-share");
    if(msh)msh.onclick=function(){shareCareer()};
  }else{
    S.losses++;S.lossStreak=(S.lossStreak||0)+1;
    playSfx("lose");
    var consolation=Math.round((15+st*2)*(S.pos.id==="tanker"?1.5:1)); /* 탱커 패시브: 위로금 +50% */
    S.coin+=consolation;
    /* #8 1리그(스테이지 1~8) 패배는 컨디션 유지 (건 컨디션 반환) */
    if(st<=7){S.cond=Math.min(COND_MAX,S.cond+1);if(S.cond>=COND_MAX)S.condAt=Date.now();}
    /* #10 보스 재도전 보정: 같은 보스에게 질 때마다 다음 판 체력 -10% (최대 -30%) */
    if(isBoss(st)){
      if(!S.bossRetry||S.bossRetry.stage!==st)S.bossRetry={stage:st,count:0};
      S.bossRetry.count=Math.min(3,(+S.bossRetry.count||0)+1);
    }else{S.bossRetry={stage:st,count:0};}
    safeLog("battle_loss",{stage:st,estWinPct:estimateWinPct(st),lossStreak:S.lossStreak,league1:st<=7});
    if(S.cond<=0)safeLog("cond_empty",{stage:st,sessionBattles:_sessionBattles});
    render(true); /* 경기 결과 모달을 띄우기 전에는 항상 맨 위로 */
    openDefeatModal(st,consolation);
  }
}

/* ---------- growth ---------- */
function statCost(id){var v=S.stats[id];return Math.round(40+v*3+0.25*v*v)}
function equipCost(e){var lv=S.equip[e.id];return lv>=GRADE_NAMES.length-1?null:EQUIP_COSTS[lv]}
function equipTrophyCost(e){var lv=S.equip[e.id];return lv>=GRADE_NAMES.length-1?0:(EQUIP_TROPHY_COSTS[lv]||0)}
function renderGrowth(){
  var html=topbarHTML()
   +'<div class="stage-hero">'+myImg()
   +'<div class="hero-tag">성장 '+(leagueIdx()+1)+'단계 · <b>'+LEAGUES[leagueIdx()].title+'</b></div>'
   +'<div class="hero-fans">⚔️ 전투력 '+power()+'</div></div>'
   +'<p class="muted" id="fan-bonus-line" style="margin:-4px 2px 12px;text-align:right">💗 팬 '+fmt(S.fans)+'명 · 연습 수익 +'+fanBonusPct()+'% (1,000명당 +2% · 최대 +30%)</p>'
   +'<h2 class="sec" style="margin-top:4px">'+posIcon(S.pos)+' '+S.pos.name+' <span class="cyan">포지션 스킬</span></h2>'
   +'<div class="card">'+skillRowsHTML(S.pos)
   +'<p class="muted" style="margin:10px 0 0">어빌리티는 경기 중 2턴 충전 후 경기당 1회 사용할 수 있어요. 지금까지 '+(S.abilityUses||0)+'회 사용했어요.</p></div>'
   +'<h2 class="sec">캐릭터 <span class="cyan">스탯</span></h2>'
   +'<p class="muted" style="margin:0 2px 10px">강화는 항상 성공해요. 실패·하락은 없어요.</p>'
   +'<div class="card">'+statRowsHTML(true)+'</div>'
   +'<h2 class="sec">🎒 장비 <span class="cyan">업그레이드</span></h2>'
   +'<p class="muted" style="margin:0 2px 10px">뽑기 없이 코인으로 확정 구매해요. 장비마다 8단계 등급까지 올릴 수 있고, 높은 등급일수록 전투력 보너스가 커져요.</p>'
   +'<div class="grade-ladder">'+GRADE_NAMES.map(function(g,i){
      return (i?'<span class="arr">›</span>':"")+'<span class="chip" style="background:'+GRADE_COLORS[i]+';color:#0a1030">'+g+'</span>';
    }).join("")+'</div>'
   +'<div class="equip-grid">'
   +EQUIP.map(function(e){
      var lv=S.equip[e.id],cost=equipCost(e),tcost=equipTrophyCost(e),max=lv>=GRADE_NAMES.length-1;
      var lackCoin=!max&&S.coin<cost,lackTrophy=!max&&S.trophy<tcost,dis=max||lackCoin||lackTrophy;
      var miss=[];if(lackCoin)miss.push("코인 부족");if(lackTrophy)miss.push("트로피 "+tcost+"개 부족");
      var pips="";for(var i=0;i<GRADE_NAMES.length;i++)pips+='<i'+(i<=lv?' style="background:'+GRADE_COLORS[lv]+'"':"")+'></i>';
      return '<button class="equip" data-equip="'+e.id+'" data-trophy-cost="'+tcost+'" aria-label="'+GRADE_NAMES[lv]+' '+e.name+' 업그레이드" style="border-color:'+GRADE_COLORS[lv]
        +(lv>=4?';box-shadow:0 0 16px '+GRADE_COLORS[lv]+'55':"")
        +(dis?';opacity:.55':"")+'"'+(dis?" disabled":"")+'>'
        +'<span class="chip" style="background:'+GRADE_COLORS[lv]+';color:#0a1030">'+GRADE_NAMES[lv]+' · '+(lv+1)+'/'+GRADE_NAMES.length+'단계</span>'
        +'<div class="eic" style="margin-top:8px">'+e.icon+'</div><div class="en">'+e.grades[lv]+'</div>'
        +'<div class="eg" style="color:'+GRADE_COLORS[lv]+'">전투력 +'+GRADE_BONUS[lv]+(max?"":" → +"+GRADE_BONUS[lv+1])+'</div>'
        +'<div class="gpips">'+pips+'</div>'
        +'<div class="ec">'+(cost===null?"최고 등급 달성 🏆":GRADE_NAMES[lv+1]+' 업그레이드 <b>🪙 '+fmt(cost)+'</b>'+(tcost?' · <b>🏆 '+tcost+'개</b>':"")+(dis?'<div class="ec-miss" style="color:var(--red);font-size:11px;margin-top:3px">'+miss.join(" · ")+'</div>':""))+'</div></button>';
    }).join("")+'</div>'
   +'<p class="muted" style="margin-top:12px">코인이 부족하면 홈에서 경기를 돌리거나 연습 수익을 받아보세요. 자리가 비어 있는 동안에도 연습 수익이 쌓여요. 초월 승급에는 🏆 트로피 1개, 불멸 2개, 월드챔피언 3개가 함께 들어요.</p>';
  app.innerHTML=html;
  app.querySelectorAll("[data-up]").forEach(function(b){b.onclick=function(){
    var id=b.dataset.up,cost=statCost(id);
    if(S.coin<cost)return;
    S.coin-=cost;S.stats[id]+=2;S.missions.upgrade++;
    safeLog("upgrade",{kind:"stat",id:id,cost:cost,isRecommended:false});
    playSfx("upgrade");
    render();toast("📈 "+STATS.filter(function(s){return s.id===id})[0].name+" +2 (전투력 "+power()+")");
  }});
  app.querySelectorAll("[data-equip]").forEach(function(b){b.onclick=function(){
    var e=EQUIP.filter(function(x){return x.id===b.dataset.equip})[0],cost=equipCost(e),tcost=equipTrophyCost(e);
    if(cost===null||S.coin<cost||S.trophy<tcost)return;
    var gain=GRADE_BONUS[S.equip[e.id]+1]-GRADE_BONUS[S.equip[e.id]];
    S.coin-=cost;if(tcost)S.trophy-=tcost;S.equip[e.id]++;S.missions.upgrade++;
    safeLog("upgrade",{kind:"equip",id:e.id,cost:cost,isRecommended:false});
    playSfx("upgrade");
    render();toast(e.icon+" "+e.grades[S.equip[e.id]]+" 장착! "+GRADE_NAMES[S.equip[e.id]]+" 등급 · 전투력 +"+gain+(tcost?" · 🏆 -"+tcost:""));
  }});
}

/* ---------- league ---------- */
function renderLeague(){
  var st=S.stage,lg=LEAGUES[leagueIdx()],bossStage=leagueIdx()*8+7;
  var condAdShow=S.cond<=0&&adsOn()&&adStageCondOK()&&condAdLeft()>0;
  var pract=practiceEligible();
  if(condAdShow)_markAdOffer("cond");
  var html=topbarHTML()
   +'<h2 class="sec" style="margin-top:2px;text-align:center;font-size:22px">대회</h2>'
   +'<p class="muted" style="text-align:center;margin:0 0 14px;color:var(--cyan);font-weight:900">시즌 대회 참가하기</p>'
   +'<div class="card pink"><div style="display:flex;align-items:center;gap:10px">'
   +'<span style="font-size:30px">🏆</span><b style="font-size:18px">'+lg.name+(isBoss(st)?" · 보스전":"")+'</b></div>'
   +'<div style="margin:10px 0"><span class="chip">스테이지 '+(st+1)+' / 64</span> '
   +'<span class="chip purple">보스까지 '+(bossStage-st)+'경기</span></div>'
   +'<p class="muted" style="margin:0 0 14px">다음 상대 <b style="color:var(--txt)">'+oppName(st)+'</b> · 전투력 '+oppPowerEff(st)
   +(bossRetryPct(st)>0?' <b style="color:var(--gold)">(재도전 보정 -'+bossRetryPct(st)+'%)</b>':'')
   +' · 승리 보상 🪙 '+fmt(60+st*8+(isBoss(st)?150:0))+(isBoss(st)?" · 🏆 트로피 +2":"")+'</p>'
   +(st===63&&S.champion?'<p class="muted" style="margin:0 0 12px">👑 최종 보스 재도전 · 오늘 반복 승리 보상 '+(S.finalReplay&&S.finalReplay.date===todayKey()?S.finalReplay.count:0)+'/'+FINAL_REPLAY_DAILY_CAP+'판 (반복 승리는 코인 20%·트로피 0)</p>':"")
   +winEstHTML()
   +(S.cond>0
     ?'<button class="big-btn pink" id="go-fight">참가하기 <span style="font-size:13px;opacity:.85">🔋 '+S.cond+'/'+COND_MAX+'</span></button>'
      +(pract?'<div style="height:9px"></div>'+practiceBtnHTML("big-btn green","league-practice"):'')
     :'<button class="big-btn pink" id="go-fight" disabled style="opacity:.55">🔋 다음 회복 <span class="cond-timer" data-cond-timer>'+condNextText()+'</span> 후 컨디션 +1</button>'
      +(condAdShow?'<div style="height:9px"></div><button class="ghost-btn" id="cond-ad">📺 광고 보고 컨디션 +1 · '+adLeftText(condAdLeft(),COND_AD_PER_DAY)+'</button>':'')
      +'<div style="height:9px"></div>'+condTicketBtnHTML(condAdShow?"ghost-btn":"big-btn purple","cond-ticket"))
   +'<p class="muted" style="margin:9px 0 0;font-size:12px">경기마다 컨디션 1을 걸어요. 이기면 돌려받고, 지면 잃어요. '+COND_REGEN_MIN+'분마다 1씩 회복돼요. 리롤권 '+TICKET_COND_COST+'장으로 바로 회복할 수 있어요.</p></div>'
   +'<div class="card"><b style="font-size:15.5px">리그 기록</b>'
   +'<p class="muted" style="margin:6px 0 0">통산 '+S.wins+'승 '+S.losses+'패 · 팬 '+fmt(S.fans)+'명 · 전투력 <b style="color:var(--cyan)">'+power()+'</b></p></div>'
   +'<h2 class="sec">🏟️ 대회 <span class="cyan">사다리</span></h2>'
   +'<p class="muted" style="margin:0 2px 4px">총 64스테이지 · 8개 리그. 각 리그 마지막은 보스전이에요.</p>';
  for(var l=0;l<8;l++){
    var L=LEAGUES[l];
    html+='<div class="league-head">'+(l===leagueIdx()?"▶ ":"")+L.name+'<span class="chip">'+L.title+'</span></div><div class="ladder">';
    for(var i=0;i<8;i++){
      var s=l*8+i,boss=isBoss(s);
      var cls=s<S.stage?"done":s===S.stage?"now":"";
      html+='<div class="node '+cls+(boss?" boss":"")+'"><div class="nimg '+oppFrameCls(s)+'">'+oppImg(s)+'</div>'
        +'<div><div class="nname">'+oppName(s)+(boss?" 👑 보스전":"")+'</div>'
        +'<div class="nsub">스테이지 '+(s+1)+' · 전투력 '+oppPower(s)+(boss?" · 승리 시 트로피 +2":"")+'</div></div>'
        +'<div class="nright">'+(s<S.stage?"✓ 클리어":s===S.stage?"도전 중":"")+'</div></div>';
    }
    html+='</div>';
  }
  app.innerHTML=html;
  var gf=document.getElementById("go-fight");
  if(gf)gf.onclick=function(){ui.tab="home";render();startBattle()};
  var lpr=document.getElementById("league-practice");
  if(lpr)lpr.onclick=startPracticeBattle;
  var cad=document.getElementById("cond-ad");
  if(cad)cad.onclick=function(){recoverCondByAd()};
  var ct=document.getElementById("cond-ticket");
  if(ct)ct.onclick=function(){recoverCondByTicket()};
}

/* ---------- 랭킹 · 주간 시즌 ----------
   전체 순위는 토스 게임센터 리더보드가 담당해요. 이 화면에서는 주간 시즌 점수·티어와
   매주 월요일 자동 지급되는 주간 티어 보상을 보여주고, 점수를 리더보드에 제출해요. */
var TIERS=[
 {name:"챌린저",icon:"👑",img:"assets/tier-challenger.webp",min:2900,color:"#ff3ea5",desc:"이번 주 최정상, 시즌 챔피언 후보"},
 {name:"다이아",icon:"💎",img:"assets/tier-diamond.webp",min:2600,color:"#5cb8ff",desc:"프로 중의 프로"},
 {name:"플래티넘",icon:"🛡️",img:"assets/tier-platinum.webp",min:2300,color:"#2ee6a8",desc:"상위권 고정 멤버"},
 {name:"골드",icon:"🥇",img:"assets/tier-gold.webp",min:1900,color:"#ffc94d",desc:"리그에서 인정받는 실력"},
 {name:"실버",icon:"🥈",img:"assets/tier-silver.webp",min:1400,color:"#c9d6f5",desc:"성장 궤도에 오른 선수"},
 {name:"브론즈",icon:"🥉",img:"assets/tier-bronze.webp",min:0,color:"#eda76a",desc:"모든 전설의 시작"}
];
/* 지금 지급되는 보상: 주간 티어 보상 (매주 월요일 00:00 KST, 지난 시즌 티어 기준 선물함 자동 지급) */
var TIER_REWARDS={
 "챌린저":{coin:2500,ticket:12,trophy:8},
 "다이아":{coin:1500,ticket:8,trophy:4},
 "플래티넘":{coin:1000,ticket:5,trophy:2},
 "골드":{coin:700,ticket:3,trophy:1},
 "실버":{coin:400,ticket:2,trophy:0},
 "브론즈":{coin:200,ticket:0,trophy:0}
};
/* 순위권 보상: 순위 조회 API(전체 순위 리더보드) 연동 후 오픈 예정 — 지금은 지급하지 않아요 */
var RANK_REWARDS_PREVIEW=[
 {label:"1위 · 시즌 챔피언",coin:5000,trophy:30,extra:"챌린저 프레임 + 칭호 '시즌 챔피언' + 명예의 전당 등록"},
 {label:"2~3위",coin:3000,trophy:20,extra:"그랜드마스터·마스터 프레임 + 칭호 '시즌 포디움'"},
 {label:"4~10위",coin:1500,trophy:10,extra:"다이아몬드 프레임 + 칭호 'TOP 10'"},
 {label:"상위 10%",coin:700,trophy:5,extra:"플래티넘 프레임"},
 {label:"상위 30%",coin:350,trophy:2,extra:"골드 프레임"}
];
var RANK_REWARD_SOON_BADGE="전체 순위 리더보드(토스 게임센터) 연동 후 오픈 예정";
/* 주간 시즌 점수 (진행 속도 → 꾸준함 기준, v10)
   기본 300 + 하루 최대 10승까지 승리×30 + 보스 첫 격파×60 + 일일 미션 3개 올클리어 완료일×100.
   일별 기록(S.seasonDays[YYYY-MM-DD])으로 합산해 하루 승리 상한이 적용되고,
   매주 월요일 00:00 KST에 새 시즌으로 초기화돼요. 통산 기록·스테이지·장비·계승 포인트는 유지돼요. */
function seasonDayRec(key){
  if(!S.seasonDays||typeof S.seasonDays!=="object")S.seasonDays={};
  var k=key||todayKey();
  if(!S.seasonDays[k])S.seasonDays[k]={wins:0,boss:0,mission:0};
  return S.seasonDays[k];
}
function seasonTally(){
  var wins=0,rawWins=0,boss=0,missionDays=0;
  if(S&&S.seasonDays){
    Object.keys(S.seasonDays).forEach(function(k){
      var r=S.seasonDays[k]||{};
      rawWins+=(+r.wins||0);
      wins+=Math.min(SEASON_DAILY_WIN_CAP,+r.wins||0);
      boss+=(+r.boss||0);
      if(r.mission)missionDays++;
    });
  }
  return {wins:wins,rawWins:rawWins,boss:boss,missionDays:missionDays};
}
function rankScore(){
  var t=seasonTally();
  return SEASON_BASE+t.wins*SEASON_WIN_PTS+t.boss*SEASON_BOSS_PTS+t.missionDays*SEASON_MISSION_PTS;
}
/* 최종 보스 반복 승리 보상 일일 기록 (KST 날짜가 바뀌면 자동 초기화) */
function finalReplayRec(){
  if(!S.finalReplay||typeof S.finalReplay!=="object")S.finalReplay={date:"",count:0};
  if(S.finalReplay.date!==todayKey())S.finalReplay={date:todayKey(),count:0};
  return S.finalReplay;
}
function tierOf(score){
  for(var i=0;i<TIERS.length;i++)if(score>=TIERS[i].min)return TIERS[i];
  return TIERS[TIERS.length-1];
}
function nextTier(score){
  var cur=tierOf(score),idx=TIERS.indexOf(cur);
  return idx>0?TIERS[idx-1]:null;
}
/* 시즌은 매주 월요일 00시(한국 시간)에 새로 시작해요 */
function seasonLabel(){
  var d=kstNow(),day=(d.getUTCDay()+6)%7;
  var mon=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-day));
  return (mon.getUTCMonth()+1)+"월 "+mon.getUTCDate()+"일 주간 시즌";
}
function seasonEndMs(){
  var d=kstNow(),day=(d.getUTCDay()+6)%7;
  var nextMonUtc=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-day+7);
  return nextMonUtc-9*3600000;
}
function seasonLeftText(){
  var ms=Math.max(0,seasonEndMs()-Date.now());
  var d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000);
  return "마감까지 "+d+"일 "+h+"시간";
}
function tierSym(t,cls){
  return '<img class="tier-sym'+(cls?" "+cls:"")+'" src="'+t.img+'" alt="" aria-hidden="true">';
}
function tierByName(name){
  for(var i=0;i<TIERS.length;i++)if(TIERS[i].name===name)return TIERS[i];
  return null;
}
function tierBadgeHTML(score){
  var t=tierOf(score);
  return '<span class="tier-badge" style="color:'+t.color+';border-color:'+t.color+';background:rgba(255,255,255,.04)">'+tierSym(t,"badge-sym")+'<span>'+t.name+" 티어</span></span>";
}
function showScoreInfo(){
  var t=seasonTally(),todayRec=(S.seasonDays&&S.seasonDays[todayKey()])||{wins:0,boss:0,mission:0};
  var todayWins=Math.min(SEASON_DAILY_WIN_CAP,+todayRec.wins||0);
  showModal('<div class="big-ic">🧮</div><h3>주간 시즌 점수 계산</h3>'
    +'<p class="muted" style="text-align:left">시즌 점수는 <b>이번 주 시즌 활동</b>만으로 계산해요. 빠른 진행보다 꾸준함 기준이에요.<br><br>'
    +'· <b>기본 '+fmt(SEASON_BASE)+'점</b><br>'
    +'· 승리 × '+SEASON_WIN_PTS+' <span style="color:var(--sub)">(하루 최대 '+SEASON_DAILY_WIN_CAP+'승까지만 합산 · 이번 주 '+fmt(t.wins)+'승 반영 → '+fmt(t.wins*SEASON_WIN_PTS)+'점)</span><br>'
    +'· 보스 첫 격파 × '+SEASON_BOSS_PTS+' <span style="color:var(--sub)">(이번 주 '+fmt(t.boss)+'회 → '+fmt(t.boss*SEASON_BOSS_PTS)+'점)</span><br>'
    +'· 일일 미션 3개 올클리어 × '+SEASON_MISSION_PTS+' <span style="color:var(--sub)">(이번 주 '+fmt(t.missionDays)+'일 → '+fmt(t.missionDays*SEASON_MISSION_PTS)+'점)</span><br><br>'
    +'합계 <b style="color:var(--gold)">'+fmt(rankScore())+'점</b> · 오늘 승리 점수 반영 '+todayWins+'/'+SEASON_DAILY_WIN_CAP+'승'+(todayRec.mission?' · 오늘 미션 올클리어 ✓':'')+'<br>'
    +'최종 보스 반복 승리도 하루 '+SEASON_DAILY_WIN_CAP+'승 안에 포함되고, 스테이지 진행이나 휴식은 점수에 들어가지 않아요.<br>'
    +'시즌 점수와 시즌 티어는 매주 월요일 00:00(한국 시간)에 초기화되고, 지난 시즌 티어 보상이 선물함에 자동으로 들어와요.</p>'
    +'<button class="big-btn" id="m-close">확인</button>');
  document.getElementById("m-close").onclick=closeModal;
}
function rewardRowsHTML(){
  var cur=tierOf(rankScore());
  return TIERS.map(function(t){
    var rw=TIER_REWARDS[t.name],isMine=t===cur,parts=["🪙 "+fmt(rw.coin)];
    if(rw.ticket)parts.push("🎟️ "+rw.ticket+"장");
    if(rw.trophy)parts.push("🏆 "+rw.trophy);
    return '<div class="reward-row"'+(isMine?' style="background:rgba(255,201,77,.08);border-radius:12px;padding-left:6px;padding-right:6px"':"")+'>'
      +tierSym(t,"rr-tier")
      +'<div class="rr-mid"><div class="rr-name" style="color:'+t.color+'">'+t.name+' 티어'+(isMine?' <span class="chip gold">내 티어</span>':"")+'</div>'
      +'<div class="muted" style="font-size:12px">'+fmt(t.min)+(t.min===0?" ~ "+fmt(TIERS[TIERS.indexOf(t)-1].min-1)+"점":"점 이상")+'</div></div>'
      +'<div style="text-align:right;font-weight:900;font-size:13px">'+parts.join("<br>")+'</div></div>';
  }).join("");
}
function rankRewardRowsHTML(){
  return RANK_REWARDS_PREVIEW.map(function(r){
    return '<div class="reward-row" style="opacity:.72"><div style="font-size:22px">'+(r.label.indexOf("1위")===0?"👑":r.label.indexOf("2~3")===0?"🏅":r.label.indexOf("4~10")===0?"⭐":"🎁")+'</div>'
      +'<div class="rr-mid"><div class="rr-name">'+r.label+'</div>'
      +'<div class="muted" style="font-size:12px">'+r.extra+'</div></div>'
      +'<div style="text-align:right;font-weight:900;font-size:13px">🪙 '+fmt(r.coin)+(r.trophy?"<br>🏆 "+r.trophy:"")+'</div></div>';
  }).join("")
  +'<p class="muted" style="margin:10px 0 0;font-size:12px">🔒 '+RANK_REWARD_SOON_BADGE+'</p>';
}
function showRewardInfo(){
  var score=rankScore(),tier=tierOf(score);
  showModal('<div class="big-ic">🎁</div><h3>'+seasonLabel()+" 보상</h3>"
    +'<p class="muted">'+seasonLeftText()+' · 매주 월요일 00:00(한국 시간)에 지난 시즌 점수·티어 기준으로 <b>주간 티어 보상</b>이 선물함에 자동 지급돼요.<br>'
    +'내 점수 <b style="color:var(--gold)">'+fmt(score)+'점 · '+tierSym(tier,"inline")+' '+tier.name+' 티어</b> → 이번 주 예상 보상 '+rewardText(TIER_REWARDS[tier.name])+'</p>'
    +'<div class="set-sec" style="margin:12px 2px 4px;font-size:15px">🏅 지금 받는 보상 · 주간 티어 보상</div>'
    +'<div style="text-align:left">'+rewardRowsHTML()+'</div>'
    +'<div class="set-sec" style="margin:16px 2px 4px;font-size:15px">🔒 순위권 보상 · 오픈 예정</div>'
    +'<div style="text-align:left">'+rankRewardRowsHTML()+'</div>'
    +'<div style="height:12px"></div><button class="big-btn" id="m-close">확인</button>');
  document.getElementById("m-close").onclick=closeModal;
}
function renderRanking(){
  var score=rankScore(),tier=tierOf(score),nt=nextTier(score),tally=seasonTally();
  var html=topbarHTML()
   +'<div class="rank-head"><h2>랭킹</h2><button class="score-link" id="score-info">점수 계산</button></div>'
   +'<div class="rank-subtabs">'
   +[["season","시즌 랭킹"],["tier","내 티어"],["hall","명예의 전당"]].map(function(t){
      return '<button class="'+(ui.rankTab===t[0]?"on":"")+'" data-ranktab="'+t[0]+'">'+t[1]+"</button>";
    }).join("")+"</div>";

  if(ui.rankTab==="tier"){
    var prog=nt?Math.min(100,Math.round((score-tier.min)/(nt.min-tier.min)*100)):100;
    html+='<div class="card my-rank-card"><div class="my-rank-grid"><div class="mr-thumb">'+myImg()+'</div>'
      +'<div class="mr-mid"><b style="font-size:17px">'+esc(S.nick)+"</b> "+tierBadgeHTML(score)
      +'<div class="muted" style="margin-top:5px">현재 점수 <b style="color:var(--gold)">'+fmt(score)+"점</b></div></div></div>"
      +'<div class="progress-row"><div class="progress-line"><div style="width:'+prog+'%"></div></div><span class="pct">'+prog+"%</span></div>"
      +'<p class="muted" style="margin:2px 0 0">'+(nt?"다음 티어 <b style='color:"+nt.color+"'>"+tierSym(nt,"inline")+" "+nt.name+"</b>까지 "+fmt(nt.min-score)+"점 남았어요. 매일 승리(하루 최대 "+SEASON_DAILY_WIN_CAP+"승)와 일일 미션 올클리어로 점수를 모아보세요."
        :"최고 티어에 도달했어요. 시즌 1위를 노려보세요!")+"</p></div>"
      +'<h2 class="sec">티어 <span class="cyan">사다리</span></h2><div class="card">'
      +TIERS.map(function(t,i){
        var range=t.min===0?"0 ~ "+fmt(TIERS[i-1].min-1)+"점":fmt(t.min)+"점 이상";
        var isMine=t===tier;
        return '<div class="tier-row">'+tierSym(t,"tic-img")
          +'<div style="flex:1;min-width:0"><b style="color:'+t.color+'">'+t.name+" 티어</b>"
          +(isMine?' <span class="chip gold">현재 내 티어</span>':"")
          +'<div class="muted" style="font-size:12.5px">'+t.desc+"</div></div>"
          +'<b style="font-size:13px">'+range+"</b></div>";
      }).join("")+"</div>"
      +'<p class="muted">매주 월요일 00:00(한국 시간)에 시즌 점수와 티어가 초기화되고, 지난 시즌 티어 보상이 선물함에 지급돼요.</p>';
  }else if(ui.rankTab==="hall"){
    html+='<p class="muted" style="margin:0 2px 12px">은퇴한 선수의 기록이 여기에 남아요. 새 선수는 계승 포인트와 최고 스테이지 기준 시작 코인 보너스로 강하게 시작해요.</p>';
    if(ui.hall.length){
      html+='<div class="card">'+ui.hall.map(function(h){
        return '<div class="reward-row"><div style="font-size:24px">👑</div>'
          +'<div class="rr-mid"><div class="rr-name">'+esc(h.name)+'</div><div class="muted" style="font-size:12px">'
          +h.date+" · "+h.league+" · "+h.wins+"승</div></div><b>"+fmt(h.score)+"점</b></div>";
      }).join("")+"</div>";
    }else{
      html+='<div class="card"><div class="empty-box"><div class="big-ic">🏛️</div>'
        +'<b style="color:var(--txt)">아직 등록된 선수가 없어요</b>'
        +'<p class="muted">커리어 탭에서 은퇴하면 첫 기록이 여기에 남아요.</p></div></div>';
    }
  }else{
    var hasSeasonGift=(ui.seasonGifts||[]).length>0;
    html+='<div class="season-banner"><div class="sb-main">'
      +'<div class="sb-title">'+seasonLabel()+"<b>"+seasonLeftText()+"</b></div>"
      +'<div class="muted" style="margin-top:3px">매주 월요일 00:00(한국 시간)에 새 시즌 시작 · 시즌 점수 초기화</div></div>'
      +'<button class="reward-btn" id="reward-btn">🎁 보상 보기</button></div>'

      +(hasSeasonGift?'<button class="card first-guide" id="season-gift-link" style="width:100%;text-align:left;margin-bottom:12px">🎁 지난 시즌 주간 티어 보상이 선물함에 도착했어요 · <b>확인하기 ›</b></button>':"")

      +'<div class="card my-rank-card"><div class="my-rank-grid"><div class="mr-thumb">'+myImg()+'</div>'
      +'<div class="mr-mid"><b style="font-size:16.5px">'+esc(S.nick)+"</b> "+tierBadgeHTML(score)
      +(ui.rankJoined
        ?'<div style="margin-top:5px;font-weight:900">주간 시즌 점수 <span style="color:var(--gold);font-size:18px">'+fmt(score)+'점</span></div>'
          +'<div class="muted" style="margin-top:2px">이번 시즌 '+fmt(tally.wins)+'승 반영(하루 최대 '+SEASON_DAILY_WIN_CAP+'승) · 보스 '+fmt(tally.boss)+'회 · 미션 올클리어 '+fmt(tally.missionDays)+'일'
          +(nt?"<br>"+nt.name+" 티어까지 "+fmt(nt.min-score)+"점 남았어요":"")+"</div>"
        :'<div class="muted" style="margin-top:5px">랭킹 참여가 꺼져 있어 점수가 리더보드에 제출되지 않아요.<br>아래에서 켜면 바로 제출되고, 주간 티어 보상은 참여 여부와 관계없이 지급돼요.</div>')
      +"</div></div>"
      +'<div style="height:13px"></div><button class="big-btn" id="open-board">🏅 전체 순위 보기</button></div>'

      +'<h2 class="sec">지금 받는 <span class="cyan">주간 티어 보상</span></h2><div class="card">'
      +rewardRowsHTML()
      +'<p class="muted" style="margin:12px 0 0">매주 월요일 00:00(한국 시간)에 지난 시즌 점수·티어 기준으로 선물함에 자동 지급돼요. 이번 주 활동이 없으면 지급되지 않아요.</p></div>'

      +'<h2 class="sec">순위권 보상 <span class="muted" style="font-size:12px;font-weight:900">오픈 예정</span></h2><div class="card">'
      +rankRewardRowsHTML()+'</div>'

      +'<div class="card"><div class="toggle-row"><div><b>랭킹 참여</b>'
      +'<div class="muted" style="font-size:12.5px">켜면 점수가 리더보드에 제출돼요 · 주간 티어 보상은 자동 지급</div></div>'
      +'<button class="switch '+(ui.rankJoined?"on":"")+'" id="rank-toggle" aria-label="랭킹 참여 토글" aria-pressed="'+ui.rankJoined+'"></button></div>'
      +'<div style="text-align:right;margin-top:6px"><b style="color:'+(ui.rankJoined?"var(--mint)":"var(--sub)")+'">'+(ui.rankJoined?"켜짐":"꺼짐")+"</b></div></div>";
  }
  app.innerHTML=html;
  document.getElementById("score-info").onclick=showScoreInfo;
  app.querySelectorAll("[data-ranktab]").forEach(function(b){b.onclick=function(){ui.rankTab=b.dataset.ranktab;render()}});
  var rb=document.getElementById("reward-btn");if(rb)rb.onclick=showRewardInfo;
  var sgl=document.getElementById("season-gift-link");
  if(sgl)sgl.onclick=function(){showGift(false)};
  var board=document.getElementById("open-board");
  if(board)board.onclick=function(){
    if(ui.rankJoined)Platform.submitScore(score);
    if(!Platform.openLeaderboard())toast("🏅 전체 순위 리더보드는 준비 중이에요");
  };
  var tog=document.getElementById("rank-toggle");
  if(tog)tog.onclick=function(){
    ui.rankJoined=!ui.rankJoined;
    if(ui.rankJoined)Platform.submitScore(rankScore());
    render();
    toast(ui.rankJoined?"🏅 랭킹 참여 켜짐 · "+fmt(rankScore())+"점 제출했어요":"랭킹 참여를 껐어요 · 주간 티어 보상은 그대로 지급돼요");
  };
}

/* ---------- missions ---------- */
function missionList(){
  return [
    {id:"match",ic:"⚔️",t:"경기 3회 하기",cur:Math.min(3,S.missions.match),goal:3,reward:180,done:S.missions.match>=3},
    {id:"upgrade",ic:"📈",t:"능력치·장비 1회 강화하기",cur:Math.min(1,S.missions.upgrade),goal:1,reward:120,done:S.missions.upgrade>=1},
    {id:"choice",ic:"🃏",t:"오늘의 선택 카드 고르기",cur:Math.min(1,S.missions.choice),goal:1,reward:120,done:S.missions.choice>=1}
  ];
}
function renderMission(){
  var ms=missionList();
  var allDone=ms.every(function(m){return m.done});
  var html=topbarHTML()
   +'<h2 class="sec" style="margin-top:2px;text-align:center;font-size:22px">미션</h2>'
   +'<p class="muted" style="text-align:center;margin:0 0 14px;color:var(--cyan);font-weight:900">일일 미션을 완료하고 보상 획득!</p>'
   +'<div class="card"><div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">'
   +'<div class="avatar-mini" style="width:58px;height:58px;border-radius:50%">'+myImg()+'</div>'
   +'<div><b style="font-size:16px">'+LEAGUES[leagueIdx()].name+'</b>'
   +'<div style="color:var(--mint);font-weight:900;font-size:13px">매칭 가능</div>'
   +'<div class="muted" style="font-size:12px">현재 등급 '+LEAGUES[leagueIdx()].title+' · 스테이지 '+(S.stage+1)+'</div></div></div>'
   +ms.map(function(m){
      var claimed=ui.missionsClaimed[m.id];
      return '<div class="mission'+(m.done?" done":"")+'"><span class="checkbox">✓</span>'
        +'<div style="flex:1"><div class="mt">'+m.ic+" "+m.t+'</div>'
        +'<div class="mp">'+m.cur+' / '+m.goal+' 완료 · 보상 <b>+'+m.reward+' 코인</b></div></div>'
        +(claimed?'<span style="color:var(--cyan);font-weight:900;font-size:13px">완료 ✓</span>'
          :'<button class="small-btn" data-mission="'+m.id+'" '+(m.done?"":"disabled style=background:var(--panel2);color:var(--sub)")+'>받기</button>')
        +'</div>';
    }).join("")
   +'<p class="muted" style="margin:12px 0 0">'+(allDone?"🎉 오늘 미션 전부 완료! 내일 새 미션이 열려요.":("미션 3개를 전부 끝내면 트로피 +1과 주간 시즌 점수 +"+SEASON_MISSION_PTS+" (하루 1회)를 받아요."))+'</p></div>'
   +'<h2 class="sec">📅 출석 <span class="cyan">(14일 주기 · 놓쳐도 이어져요)</span></h2><div class="card">'
   +'<div style="display:flex;align-items:center;gap:12px"><span style="font-size:30px">📅</span>'
   +'<div style="flex:1"><b>'+ui.attendDay+'일차 출석 선물</b>'
   +'<div class="muted">'+(attendClaimable()?"오늘 선물 "+rewardText(ATTEND[(ui.attendDay-1)%14])+" 받을 수 있어요":"오늘 출석 완료 · 내일 다음 선물이 열려요")+'</div></div></div>'
   +'<div style="height:13px"></div><button class="big-btn" id="attend">'+(attendClaimable()?"출석 선물 받으러 가기":"출석 선물 보기")+'</button></div>'
   +'<div class="card"><b>🏅 업적</b>'
   +'<div class="kv"><span>통산 승리</span><b>'+S.wins+'승 '+S.losses+'패</b></div>'
   +'<div class="kv"><span>현재 리그</span><b>'+LEAGUES[leagueIdx()].name+'</b></div>'
   +'<div class="kv"><span>팬 수</span><b>'+fmt(S.fans)+'명</b></div>'
   +'<div class="kv"><span>전투력</span><b>'+power()+'</b></div></div>';
  app.innerHTML=html;
  app.querySelectorAll("[data-mission]").forEach(function(b){b.onclick=function(){
    var m=ms.filter(function(x){return x.id===b.dataset.mission})[0];
    if(!m.done||ui.missionsClaimed[m.id])return;
    ui.missionsClaimed[m.id]=true;S.coin+=m.reward;
    playSfx("coin");
    if(ms.every(function(x){return ui.missionsClaimed[x.id]})){
      S.trophy+=1;S.missionFullDays=(S.missionFullDays||0)+1;
      var mrec=seasonDayRec();
      if(!mrec.mission){mrec.mission=1;toast("🏆 미션 전부 완료! 트로피 +1 · 주간 시즌 점수 +"+SEASON_MISSION_PTS)}
      else toast("🏆 미션 전부 완료! 트로피 +1");
    }
    else toast("🪙 미션 보상 +"+m.reward+" 코인");
    safeLog("gift_claim",{amount:m.reward,source:"mission",id:m.id});
    render();
  }});
  var at=document.getElementById("attend");
  if(at)at.onclick=function(){showEvent("attend")};
}

/* ---------- career ---------- */
function retirePoints(){return Math.floor(power()/10)+(S.trophy||0)*2}
function inheritTotal(){return Math.max(+S.inherit||0,retirePoints())}
function inheritCoinBonus(){return (Math.max(0,S.bestStage||0)+1)*INHERIT_COIN_PER_STAGE}
function renderCareer(){
  var lg=LEAGUES[leagueIdx()],canRetire=S.stage>=RETIRE_MIN_STAGE;
  var html=topbarHTML()
   +'<div class="stage-hero">'+myImg()
   +'<div class="hero-tag"><b>'+esc(S.nick)+'</b> · '+lg.title+'</div>'
   +'<div class="hero-fans">💗 팬 '+fmt(S.fans)+'명</div></div>'
   +'<p class="muted" id="fan-bonus-line" style="margin:-4px 2px 12px;text-align:right">💗 팬 '+fmt(S.fans)+'명 · 연습 수익 +'+fanBonusPct()+'% (1,000명당 +2% · 최대 +30%)</p>'
   +'<div class="card"><div class="kv"><span>포지션</span><b>'+posIcon(S.pos)+" "+S.pos.name+'</b></div>'
   +'<div class="kv"><span>시작 보너스</span><b>'+bonusText(S.pos)+'</b></div>'
   +'<div class="kv"><span>기본 패시브</span><b>'+S.pos.passive.icon+" "+S.pos.passive.name+'</b></div>'
   +'<div class="kv"><span>패시브 효과</span><b style="font-weight:800;font-size:12.5px;text-align:right">'+S.pos.passive.desc+'</b></div>'
   +'<div class="kv"><span>어빌리티</span><b>'+S.pos.ability.icon+" "+S.pos.ability.name+' · '+(S.abilityUses||0)+'회 사용</b></div>'
   +'<div class="kv"><span>어빌리티 효과</span><b style="font-weight:800;font-size:12.5px;text-align:right">'+S.pos.ability.desc+'</b></div>'
   +(S.title?'<div class="kv"><span>칭호</span><b style="color:var(--gold)">👑 '+esc(S.title)+'</b></div>':"")
   +'<div class="kv"><span>나이</span><b>'+S.age+'세</b></div>'
   +'<div class="kv"><span>현재 리그</span><b>'+lg.name+' (스테이지 '+(S.stage+1)+'/64)</b></div>'
   +'<div class="kv"><span>전적</span><b>'+S.wins+'승 '+S.losses+'패</b></div>'
   +'<div class="kv"><span>전투력</span><b>'+power()+'</b></div>'
   +'<div class="kv"><span>최고 스테이지</span><b>'+(Math.max(0,S.bestStage||0)+1)+'스테이지</b></div>'
   +'<div class="kv"><span>계승 포인트</span><b>'+S.inherit+'점</b></div></div>'
   +'<button class="big-btn purple" id="share">📣 커리어 카드 공유하기</button>'
   +'<h2 class="sec">경력 <span class="cyan">타임라인</span></h2><div class="card"><div class="timeline">'
   +S.career.map(function(c){
      return '<div class="tl"><span class="dot2"></span><div style="flex:1">'
        +'<div class="tt">'+esc(c.t)+(c.chip?' <span class="chip" style="float:right">'+esc(c.chip)+'</span>':"")+'</div>'
        +'<div class="td">'+esc(c.d)+'</div></div></div>';
    }).join("")
   +'</div></div>'
   +'<h2 class="sec">🌅 은퇴와 <span class="cyan">새 시즌</span></h2><div class="card">'
   +'<p class="muted" style="margin-top:0">은퇴하면 명예의 전당에 기록이 남고, 새 선수는 계승 포인트와 최고 스테이지 기준 시작 코인 보너스를 갖고 시작해요. 강제 은퇴는 없어요 — 원할 때만.</p>'
   +(canRetire?'':'<p class="muted" style="margin:0 0 9px;color:var(--gold);font-weight:800">🔒 17스테이지(아카데미 리그) 이상 달성 시 은퇴 가능</p>')
   +'<button class="ghost-btn" id="retire"'+(canRetire?'':' disabled style="opacity:.5"')+'>은퇴하고 새 선수 시작하기</button>'
   +'<div style="height:9px"></div><button class="ghost-btn" id="reset" style="color:var(--red)">게임 데이터 초기화</button></div>';
  app.innerHTML=html;
  document.getElementById("share").onclick=function(){shareCareer()};
  document.getElementById("retire").onclick=function(){
    if(S.stage<RETIRE_MIN_STAGE){toast("🔒 17스테이지(아카데미 리그) 이상 달성 시 은퇴 가능");return}
    var inherit=inheritTotal(),bonusCoin=inheritCoinBonus(),bestNum=Math.max(0,S.bestStage||0)+1;
    showModal('<div class="mchar">'+myImg("",8,"레전드 단계 캐릭터")+'</div>'
      +'<h3>명예의 전당에 등록할까요?</h3>'
      +'<p class="muted">'+esc(S.nick)+' 선수의 기록이 남고, 새 선수는 계승 <b style="color:var(--gold)">'+inherit+'점</b>과 최고 스테이지('+bestNum+'스테이지) 기준 시작 코인 <b style="color:var(--gold)">🪙 '+fmt(bonusCoin)+'</b>을 더 갖고 시작해요.</p>'
      +'<button class="big-btn" id="m-yes">은퇴하고 새 시즌 시작</button>'
      +'<div style="height:9px"></div><button class="ghost-btn" id="m-close">아직 현역이에요</button>');
    document.getElementById("m-close").onclick=closeModal;
    document.getElementById("m-yes").onclick=function(){
      closeModal();
      var oldNick=S.nick,keepCond=S.cond,keepCondAt=S.condAt;
      ui.hall.unshift({name:oldNick,score:rankScore(),league:LEAGUES[leagueIdx()].name,wins:S.wins,date:todayKey()});
      S=newState();S.inherit=inherit;S.coin+=bonusCoin;
      /* 은퇴해도 계정 단위 컨디션·회복 타이머는 유지해요 (게임 데이터 초기화 때만 리셋) */
      S.cond=keepCond;S.condAt=keepCondAt;
      S.career.unshift({t:"전설의 뒤를 잇다",d:"명예의 전당의 "+oldNick+" 선수를 보고 자란 새 유망주가 데뷔했다. 계승 "+inherit+"점 · 시작 코인 +"+fmt(bonusCoin)+" 적용.",chip:"새 시즌"});
      ui.choiceDone=false;ui.adChoiceUsed=false;ui.missionsClaimed={};ui.dealsBought={};
      ui.tab="home";render();toast("🌟 새 시즌 시작! 계승 보너스 적용됐어요");
    };
  };
  document.getElementById("reset").onclick=function(){
    showModal('<div class="big-ic">⚠️</div><h3>게임 데이터를 초기화할까요?</h3>'
      +'<p class="muted">선수 기록, 코인, 명예의 전당까지 모두 지워지고<br>처음부터 다시 시작해요. 되돌릴 수 없어요.</p>'
      +'<button class="big-btn pink" id="m-yes">초기화하기</button>'
      +'<div style="height:9px"></div><button class="ghost-btn" id="m-close">취소</button>');
    document.getElementById("m-close").onclick=closeModal;
    document.getElementById("m-yes").onclick=function(){
      closeModal();
      Platform.storageRemove(SAVE_KEY).then(function(){
        S=null;
        ui=defaultUI();
        draft={nick:"",pos:"dealer",accent:"#1ee6ff",stage:0,skillOpen:false};
        nickCheck={value:"",status:"idle",reason:""};nickStarting=false;
        if(_condTimerTO){clearTimeout(_condTimerTO);_condTimerTO=null}
        _createViewLogged=false;_adOfferLogged={};_sessionBattles=0;
        render();toast("게임 데이터를 초기화했어요");
      });
    };
  };
}

/* ---------- top utility: 선물함 · 이벤트 · 설정 ---------- */
/* 출석 선물 14일 주기: 하루에 한 칸씩 열리고, 놓친 날은 다음 접속 때 이어서 받아요 */
var ATTEND=[
 {day:1,coin:500,ticket:5},
 {day:2,coin:400},
 {day:3,coin:300,ticket:5},
 {day:4,coin:100},
 {day:5,coin:300,ticket:5},
 {day:6,coin:200},
 {day:7,coin:500,ticket:10},
 {day:8,coin:200,ticket:5},
 {day:9,ticket:10},
 {day:10,coin:300},
 {day:11,ticket:10},
 {day:12,coin:200},
 {day:13,ticket:15},
 {day:14,coin:1000,ticket:20,trophy:1}
]; /* v13: 2·3일차 보상 앞당기기 (14일 코인 합계 4,000 불변) */
function attendClaimable(){return ui.lastAttendDate!==todayKey()}
var DEALS=[
 {id:"deal-ticket",ic:"🎟️",t:"리롤권 패키지",d:"선택 카드를 바꿀 수 있는 리롤권 10장",cost:900,reward:{ticket:10}},
 {id:"deal-fans",ic:"💗",t:"팬 응원 패키지",d:"응원 배너로 팬 300명 모으기",cost:600,reward:{fans:300}},
 {id:"deal-cond",ic:"🧣",t:"컨디션 패키지",d:"멘탈 +3 · 체력 +3, 큰 경기에서도 흔들림 없이",cost:800,reward:{mental:3,hp:3}}
];
var SHOP=[
 {id:"shop-coin",ic:"🪙",t:"코인 400",d:"리롤권 5장과 교환",costTicket:5,reward:{coin:400}},
 {id:"shop-fans",ic:"💗",t:"팬 300명",d:"리롤권 10장과 교환",costTicket:10,reward:{fans:300}},
 {id:"shop-trophy",ic:"🏆",t:"트로피 1개",d:"리롤권 12장과 교환",costTicket:12,reward:{trophy:1}}
];
/* 트로피 소비처: 보스전·시즌으로 모은 트로피를 한정 칭호·프로필 프레임·코인·리롤권으로 교환 */
var TROPHY_SHOP=[
 {id:"trophy-coin",ic:"🪙",t:"코인",d:"트로피 1개를 현재 스테이지 기준 코인으로 교환",cost:1}, /* 지급량은 렌더·교환 시 trophyCoinReward()로 계산 */
 {id:"trophy-ticket",ic:"🎟️",t:"리롤권 5장",d:"트로피 1개를 리롤권으로 교환",cost:1,reward:{ticket:5}},
 {id:"trophy-frame",ic:"💠",t:"네온 프로필 프레임",d:"프로필에 금빛 프레임 장착 (1회)",cost:2,once:"frame"},
 {id:"trophy-title",ic:"👑",t:"한정 칭호 '트로피 사냥꾼'",d:"프로필에 표시되는 한정 칭호 (1회)",cost:3,once:"title"}
];
var TROPHY_SHOP_TITLE="트로피 사냥꾼";
/* v14: 보유 칭호는 ownedTitles에 누적 보관하고, S.title은 지금 장착 중인 칭호만 가리켜요. */
function ownedTitlesList(){
  if(!S)return [];
  var list=Array.isArray(S.ownedTitles)?S.ownedTitles.slice():[];
  if(S.title&&list.indexOf(S.title)<0)list.push(S.title);
  return list.filter(function(t,i){return t&&list.indexOf(t)===i});
}
function addOwnedTitle(t){
  if(!S||!t)return;
  if(!Array.isArray(S.ownedTitles))S.ownedTitles=[];
  if(S.ownedTitles.indexOf(t)<0)S.ownedTitles.push(t);
}
function hasOwnedTitle(t){
  if(!S||!t)return false;
  return (Array.isArray(S.ownedTitles)&&S.ownedTitles.indexOf(t)>=0)||S.title===t;
}
function equipTitle(t){
  if(!hasOwnedTitle(t))return false;
  S.title=t;
  return true;
}
function titleSettingsHTML(){
  if(!S.title)return "";
  var list=ownedTitlesList();
  if(list.length<2)return '<div class="set-row"><span class="s-name">칭호</span><span class="s-val" style="color:var(--gold)">👑 '+esc(S.title)+'</span></div>';
  return '<div class="set-row" style="flex-wrap:wrap;row-gap:9px"><span class="s-name">칭호</span><span class="s-val" style="color:var(--gold)">👑 '+esc(S.title)+'</span>'
    +'<div class="title-pick" role="group" aria-label="보유 칭호 교체">'+list.map(function(t){var on=t===S.title;
      return '<button class="title-opt'+(on?" on":"")+'" data-equip-title="'+esc(t)+'" aria-pressed="'+on+'"'+(on?" disabled":"")+'>'+(on?"✓ ":"")+esc(t)+'</button>';
    }).join("")+'</div></div>';
}
function trophyShopOwned(item){return (item.once==="frame"&&S.frame)||(item.once==="title"&&hasOwnedTitle(TROPHY_SHOP_TITLE))}
/* 이벤트 모달 좌측 메뉴 빨간 점: 지금 바로 받거나 교환할 수 있는 보상이 있는 메뉴에만 켜요.
   · 출석 선물(attend): 오늘 출석 보상을 아직 받지 않았을 때
   · 이벤트 상점(shop): 보유 리롤권·트로피로 바로 교환할 수 있는 보상이 있을 때
   · 시즌 패키지(deal)는 코인으로 사는 구매, 은퇴 보상(retire)은 되돌릴 수 없는 커리어 선택,
     공지(notice)는 읽지 않음 상태가 없어 빨간 점을 띄우지 않아요. */
function shopExchangeReady(){
  if(SHOP.some(function(sh){return S.ticket>=sh.costTicket}))return true;
  return TROPHY_SHOP.some(function(t){return !trophyShopOwned(t)&&S.trophy>=t.cost});
}
function eventNavDots(){
  return {deal:false,attend:attendClaimable(),shop:shopExchangeReady(),retire:false,notice:false};
}
function eventNavHasDot(){
  var d=eventNavDots();
  return !!(d.deal||d.attend||d.shop||d.retire||d.notice);
}
/* 트로피 1개 → 코인 교환 보상: 현재 스테이지 비례 (200 + 스테이지×12). S.stage는 0-indexed(0 = 1스테이지) */
function trophyStageNum(){return Math.max(1,Math.min(64,(S.stage||0)+1))}
function trophyCoinReward(){var stNum=trophyStageNum();return 200+stNum*12}
function rewardParts(r){
  var p=[];
  if(r.coin)p.push("🪙 "+fmt(r.coin));
  if(r.ticket)p.push("🎟️ "+fmt(r.ticket)+"장");
  if(r.trophy)p.push("🏆 "+fmt(r.trophy)+"개");
  if(r.fans)p.push("💗 팬 "+fmt(r.fans)+"명");
  if(r.mental)p.push("🔥 멘탈 +"+r.mental);
  if(r.hp)p.push("💪 체력 +"+r.hp);
  return p;
}
function rewardText(r){return rewardParts(r).join(" · ")}
function applyReward(r){
  if(r.coin)S.coin+=r.coin;
  if(r.ticket)S.ticket+=r.ticket;
  if(r.trophy)S.trophy+=r.trophy;
  if(r.fans)S.fans+=r.fans;
  if(r.mental)S.stats.mental+=r.mental;
  if(r.hp)S.stats.hp+=r.hp;
}
function giftItems(){
  var items=[];
  if(ui.welcomeGift)items.push({id:"welcome",title:"데뷔 선물이 도착했어요",
    desc:"첫 경기를 응원하는 코인과 리롤권이에요",reward:{coin:300,ticket:5}});
  if(attendClaimable())items.push({id:"attend",title:"출석 선물이 도착했어요",
    desc:((ui.attendDay-1)%14+1)+"일차 출석 선물이에요",reward:ATTEND[(ui.attendDay-1)%14]});
  (ui.seasonGifts||[]).forEach(function(g){
    items.push({id:g.id,title:g.title,desc:g.desc,reward:g.reward,seasonKey:g.seasonKey,tier:g.tier});
  });
  return items;
}
function renderUtilbar(){
  var bar=document.getElementById("utilbar");
  if(!S){bar.hidden=true;return}
  bar.hidden=false;
  var gifts=giftItems().length;
  /* 상단 이벤트 빨간 점은 이벤트 모달 좌측 메뉴 빨간 점(출석 선물·이벤트 상점)과 1:1로 동기화해요.
     (선물함에 쌓인 데뷔·시즌 보상은 선물함 버튼 숫자 배지로 따로 표시) */
  var eventDot=eventNavHasDot()&&ui.eventHideDate!==todayKey();
  bar.innerHTML='<div class="util-left">'
    +'<button class="pill" id="util-coin" aria-label="코인 충전"><span>🪙</span><span class="pnum">'+fmt(S.coin)+'</span><span class="plus">+</span></button>'
    +'<button class="pill" id="util-trophy" aria-label="트로피와 랭킹 보기"><span>🏆</span><span class="pnum">'+fmt(S.trophy)+'</span></button>'
    +(S.ticket>0?'<span class="pill" aria-label="리롤권 '+S.ticket+'장"><span>🎟️</span><span class="pnum">'+fmt(S.ticket)+'</span></span>':"")
    +'</div><div class="util-right">'
    +'<button class="icon-btn" id="util-gift" aria-label="선물함 열기, 받을 선물 '+gifts+'개"><span class="iic">🎁</span><span class="ilb">선물함</span>'
    +(gifts>0?'<span class="badge">'+gifts+'</span>':"")+'</button>'
    +'<button class="icon-btn" id="util-event" aria-label="이벤트 열기"><span class="iic">📣</span><span class="ilb">이벤트</span>'
    +(eventDot?'<span class="rdot"></span>':"")+'</button>'
    +'<button class="icon-btn" id="util-settings" aria-label="설정 열기"><span class="iic">⚙️</span><span class="ilb">설정</span></button>'
    +'</div>';
  document.getElementById("util-coin").onclick=function(){showCoinSheet()};
  document.getElementById("util-trophy").onclick=function(){ui.tab="ranking";render()};
  document.getElementById("util-gift").onclick=function(){showGift(false)};
  document.getElementById("util-event").onclick=function(){showEvent("attend")};
  document.getElementById("util-settings").onclick=function(){showSettings("main")};
}
function refreshUnderlying(){
  var y=window.scrollY;
  render();
  window.scrollTo(0,y);
}
function _execCopy(text){
  try{
    var ta=document.createElement("textarea");
    ta.value=text;ta.setAttribute("readonly","");
    ta.style.position="fixed";ta.style.top="-1000px";ta.style.opacity="0";
    document.body.appendChild(ta);ta.focus();ta.select();
    var ok=false;try{ok=document.execCommand("copy")}catch(e){ok=false}
    ta.remove();return ok;
  }catch(e){return false}
}
function showCopySheet(text){
  showModal('<div class="grab"></div><div class="sheet-head"><div class="sh-mid"><h3>복사할 내용</h3>'
    +'<p class="muted" style="margin:6px 0 0">아래 내용을 길게 눌러 직접 복사해주세요.</p></div>'
    +'<button class="sheet-close" id="copy-close" aria-label="닫기">✕</button></div>'
    +'<textarea id="copy-text" readonly style="min-height:150px">'+esc(text)+'</textarea>'
    +'<div style="height:10px"></div><button class="big-btn" id="copy-select">전체 선택</button>',"sheet");
  document.getElementById("copy-close").onclick=closeModal;
  var ta=document.getElementById("copy-text");
  document.getElementById("copy-select").onclick=function(){
    ta.focus();ta.select();try{ta.setSelectionRange(0,ta.value.length)}catch(e){}
  };
}
function copyText(text,msg){
  var done=function(){toast(msg)};
  var fail=function(){
    if(_execCopy(text)){done()}
    else{showCopySheet(text);toast("복사가 막혀 있어요. 내용 시트에서 직접 복사해주세요")}
  };
  var b=Platform.bridge();
  if(b&&b.copyText){
    Promise.resolve().then(function(){return b.copyText(text)}).then(function(ok){ok?done():fail()},fail);
    return;
  }
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done,fail);
    }else fail();
  }catch(e){fail()}
}

/* ---------- 코인 충전 (광고로 무료 획득만 제공) ---------- */
function showCoinSheet(){
  var coinLeft=adLeftCoin(),adAmt=adCoinReward();
  var coinAdShow=adsOn()&&coinLeft>0;
  if(coinAdShow)_markAdOffer("coin");
  var html='<div class="grab"></div><div class="sheet-head"><div class="sh-mid">'
    +'<h3>코인 충전</h3><p class="muted" style="margin:6px 0 0">보유 코인 🪙 '+fmt(S.coin)+' · 리롤권 🎟️ '+fmt(S.ticket)+'장</p></div>'
    +'<button class="sheet-close" id="coin-close" aria-label="닫기">✕</button></div>'
    +'<div class="set-sec">무료로 모으기</div>'
    +(coinAdShow?'<div class="deal-row"><span style="font-size:28px">📺</span><div class="d-mid">'
    +'<b>광고 보고 코인 '+fmt(adAmt)+'</b><div class="muted" style="font-size:12.5px">현재 스테이지 연습 수익 2시간 치예요. 선택형 광고라 안 봐도 진행할 수 있어요</div>'
    +'<div class="ad-left">'+adLeftText(coinLeft,AD_COIN_PER_DAY)+'</div></div>'
    +'<button class="attend-claim" id="coin-ad">광고 보기</button></div>':'')
    +'<div class="deal-row"><span style="font-size:28px">🎁</span><div class="d-mid">'
    +'<b>연습 수익</b><div class="muted" style="font-size:12.5px">자리 비운 동안 쌓인 코인을 받아요 (최대 '+offlineCapHours()+'시간 · 시간당 🪙 '+fmt(offlineRatePerHour())+' · 팬 보너스 +'+fanBonusPct()+'%)</div></div>'
    +'<button class="attend-claim" id="coin-offline">확인</button></div>'
    +'<div class="deal-row"><span style="font-size:28px">🎯</span><div class="d-mid">'
    +'<b>일일 미션 · 출석 선물</b><div class="muted" style="font-size:12.5px">매일 미션 3개와 출석 선물로 코인을 받아요</div></div>'
    +'<button class="attend-claim" id="coin-mission">보러 가기</button></div>'
    +'<p class="muted">코인과 리롤권은 게임 플레이'+(adsOn()?'와 보상형 광고':'')+'로만 얻을 수 있고, 게임 안에서만 쓸 수 있어요. 현금으로 바꿀 수 없어요.</p>';
  showModal(html,"sheet");
  document.getElementById("coin-close").onclick=closeModal;
  var cad=document.getElementById("coin-ad");
  if(cad)cad.onclick=function(){
    if(adLeftCoin()<=0){toast("📺 "+AD_EXHAUSTED_MSG);playSfx("error");return}
    var amt=adCoinReward();
    showAd(function(){
      ui.adCoinUsed=(ui.adCoinUsed||0)+1;
      S.coin+=amt;render();showCoinSheet();
      playSfx("coin");
      toast("🪙 광고 보상 +"+fmt(amt)+" 코인 · "+adLeftText(adLeftCoin(),AD_COIN_PER_DAY));
    },"coin");
  };
  document.getElementById("coin-offline").onclick=function(){
    closeModal();
    if(ui.battle){toast("경기 중에는 연습 수익을 받을 수 없어요");return;}
    if(offlineAmt()>=40)claimOffline(false);
    else{ui.tab="home";render();toast("💤 연습 수익이 쌓이는 중이에요 (🪙 "+fmt(offlineAmt())+")");}
  };
  document.getElementById("coin-mission").onclick=function(){closeModal();ui.tab="mission";render()};
}

function claimAttend(reopen){
  if(!attendClaimable())return;
  if(ui.attendDay>14)ui.attendDay=1;
  var a=ATTEND[ui.attendDay-1];
  var pane=document.querySelector(".event-pane"),paneY=pane?pane.scrollTop:0;
  var sheet=document.querySelector(".modal.sheet"),sheetY=sheet?sheet.scrollTop:0;
  ui.lastAttendDate=todayKey();
  applyReward(a);
  playSfx("coin");
  ui.giftHistory.unshift({title:"출석 선물 "+a.day+"일차",reward:rewardText(a)});
  ui.attendDay=a.day+1; /* 15면 이번 주기 완료, 다음 날 1일차부터 */
  Platform.haptic();safeLog("attendance_claim",{day:a.day});
  safeLog("gift_claim",{amount:a.coin||0,ticket:a.ticket||0,source:"attend",day:a.day});
  refreshUnderlying();
  if(reopen==="gift")showGift(false,sheetY);
  else if(reopen==="event")showEvent("attend",paneY);
  toast("🎁 "+a.day+"일차 출석 선물 · "+rewardText(a));
}
function claimWelcome(reopen){
  if(!ui.welcomeGift)return;
  var sheet=document.querySelector(".modal.sheet"),sheetY=sheet?sheet.scrollTop:0;
  ui.welcomeGift=false;
  applyReward({coin:300,ticket:5});
  playSfx("coin");
  ui.giftHistory.unshift({title:"데뷔 선물",reward:"🪙 300 · 🎟️ 5장"});
  Platform.haptic();
  safeLog("gift_claim",{amount:300,ticket:5,source:"welcome"});
  refreshUnderlying();
  if(reopen==="gift")showGift(false,sheetY);
  toast("🎁 데뷔 선물 · 🪙 300 · 🎟️ 5장");
}
/* 주간 시즌 보상: 지난 시즌 티어 보상을 선물함에서 한 번만 받아요 */
function claimSeasonGift(id,reopen){
  var g=(ui.seasonGifts||[]).filter(function(x){return x.id===id})[0];
  if(!g)return;
  var sheet=document.querySelector(".modal.sheet"),sheetY=sheet?sheet.scrollTop:0;
  ui.seasonGifts=(ui.seasonGifts||[]).filter(function(x){return x.id!==id});
  applyReward(g.reward);
  ui.giftHistory.unshift({title:g.title,reward:rewardText(g.reward)});
  Platform.haptic();safeLog("season_reward_claim",{season:g.seasonKey,tier:g.tier});
  safeLog("gift_claim",{amount:(g.reward&&g.reward.coin)||0,source:"season",tier:g.tier});
  refreshUnderlying();
  if(reopen==="gift")showGift(false,sheetY);
  toast("🏆 "+g.title+" · "+rewardText(g.reward));
}
function showGift(showHistory,scrollY){
  var items=giftItems();
  var html='<div class="grab"></div><div class="sheet-head"><div class="sh-mid">'
    +'<h3>선물함</h3><p class="muted" style="margin:6px 0 0">받을 선물 '+items.length+'개'
    +(S.ticket>0?" · 🎟️ 리롤권 "+fmt(S.ticket)+"장 보유":"")+'</p></div>'
    +'<button class="sheet-close" id="gift-close" aria-label="선물함 닫기">✕</button></div>';
  if(items.length===0){
    html+='<div class="empty-box"><div class="big-ic">🎁</div><b style="color:var(--txt)">받을 선물이 없어요</b>'
      +'<p class="muted">이벤트 출석 선물과 주간 시즌 보상이 도착하면 여기에 쌓여요.</p>'
      +'<button class="ghost-btn" id="gift-to-event" style="max-width:260px;margin:6px auto 0">📣 이벤트 보러 가기</button></div>';
  }else{
    html+=items.map(function(g){
      return '<div class="gift-row">'+(g.tier?'<img class="tier-sym gift-tier" src="'+((tierByName(g.tier)||TIERS[5]).img)+'" alt="" aria-hidden="true">':"")+'<div class="g-mid"><div class="g-title">'+g.title+'</div>'
        +'<div class="g-desc">'+g.desc+'</div>'
        +'<div class="g-reward">'+rewardParts(g.reward).map(function(p){return "<span>"+p+"</span>"}).join("")+'</div></div>'
        +'<button class="claim-btn" data-gift-id="'+g.id+'">받기</button></div>';
    }).join("");
  }
  html+='<button class="all-claim" id="gift-all" '+(items.length?"":"disabled")+'>모두 받기</button>'
    +'<button class="history-btn" id="gift-history">선물 기록 '+(showHistory?"▲":"▼")+'</button>';
  if(showHistory){
    html+='<div>'+(ui.giftHistory.length
      ?ui.giftHistory.map(function(h){
          return '<div class="hist-row"><span>🎁</span><span style="flex:1;min-width:0"><b>'+h.title+'</b>'
            +'<span class="muted" style="display:block;font-size:12px">'+h.reward+'</span></span>'
            +'<span style="color:var(--mint);font-weight:900;font-size:12.5px">수령 완료</span></div>';
        }).join("")
      :'<p class="muted" style="text-align:center;padding:8px 0">아직 받은 선물 기록이 없어요.</p>')+'</div>';
  }
  showModal(html,"sheet");
  var sheet=document.querySelector(".modal.sheet");
  if(sheet&&scrollY)sheet.scrollTop=scrollY;
  document.getElementById("gift-close").onclick=closeModal;
  var toEvent=document.getElementById("gift-to-event");
  if(toEvent)toEvent.onclick=function(){showEvent("attend")};
  overlay.querySelectorAll("[data-gift-id]").forEach(function(b){
    b.onclick=function(){
      var gid=b.dataset.giftId;
      if(gid==="welcome")claimWelcome("gift");
      else if(gid==="attend")claimAttend("gift");
      else if(gid.indexOf("season:")===0)claimSeasonGift(gid,"gift");
    };
  });
  document.getElementById("gift-all").onclick=function(){
    var list=giftItems();if(!list.length)return;
    if(ui.welcomeGift)claimWelcome(null);
    if(attendClaimable())claimAttend(null);
    list.filter(function(g){return g.id.indexOf("season:")===0}).forEach(function(g){claimSeasonGift(g.id,null)});
    refreshUnderlying();showGift(false);
    toast("🎁 선물 "+list.length+"개를 모두 받았어요");
  };
  document.getElementById("gift-history").onclick=function(){showGift(!showHistory)};
}

/* ---------- event ---------- */
function eventPaneHTML(tab){
  if(tab==="attend"){
    return '<div class="event-banner"><div class="eb-mid">'
      +'<div class="eb-title">14일 출석 선물</div>'
      +'<p class="muted" style="margin:7px 0 0">하루에 한 칸씩 열려요<br>놓친 날은 다음 접속 때 이어서 받아요</p></div>'
      +'<div class="eb-thumb">'+myImg()+'</div></div>'
      +ATTEND.map(function(a){
        var done=a.day<ui.attendDay;
        var claimable=a.day===ui.attendDay&&attendClaimable();
        var cls=done?"done":claimable?"claimable":"locked";
        var reward=a.day===14?"🪙 1,000 + 🎟️ 리롤권 20장 + 🏆 트로피 1개"
          :rewardParts(a).join(" + ").replace(/🎟️ ([\d,]+장)/,"🎟️ 리롤권 $1").replace(/🏆 ([\d,]+개)/,"🏆 트로피 $1");
        return '<div class="attend-row '+cls+'"><div class="a-day">'+a.day+'일<small>'+(claimable?"오늘":done?"완료":"예정")+'</small></div>'
          +'<div class="a-reward">'+reward+'</div>'
          +(claimable?'<button class="attend-claim" data-attend-claim="1">받기</button>'
            :done?'<span class="a-state">완료 ✓</span>'
            :'<span class="a-state lock">🔒 예정</span>')
          +'</div>';
      }).join("")
      +'<p class="muted">리롤권은 홈 선택 카드를 바꿀 때 써요. 14일 주기가 끝나면 처음부터 다시 시작해요.</p>';
  }
  if(tab==="deal"){
    return '<div class="event-banner"><div class="eb-mid"><div class="eb-title">시즌 패키지</div>'
      +'<p class="muted" style="margin:7px 0 0">코인으로 바로 교환해요<br>각 패키지는 선수 한 명당 한 번씩 살 수 있어요</p></div>'
      +'<div style="font-size:44px">🧣</div></div>'
      +DEALS.map(function(d){
        var bought=!!ui.dealsBought[d.id];
        return '<div class="deal-row"><span style="font-size:28px">'+d.ic+'</span><div class="d-mid">'
          +'<b>'+d.t+'</b><div class="muted" style="font-size:12.5px">'+d.d+'</div></div>'
          +'<button class="attend-claim" data-deal="'+d.id+'" '+(bought||S.coin<d.cost?"disabled style=opacity:.45":"")+'>'
          +(bought?"구매 완료":"🪙 "+fmt(d.cost))+'</button></div>';
      }).join("")
      +'<p class="muted">보유 코인 🪙 '+fmt(S.coin)+' · 코인이 부족하면 경기와 연습 수익으로 모아보세요.</p>';
  }
  if(tab==="shop"){
    return '<div class="event-banner"><div class="eb-mid"><div class="eb-title">이벤트 상점</div>'
      +'<p class="muted" style="margin:7px 0 0">리롤권과 트로피로 원하는 보상을 골라 교환해요<br>보유 리롤권 🎟️ '+fmt(S.ticket)+'장 · 트로피 🏆 '+fmt(S.trophy)+'개</p></div>'
      +'<div style="font-size:44px">❄️</div></div>'
      +'<div class="set-sec" style="margin:2px 2px 8px;color:var(--txt);font-size:15px">🎟️ 리롤권 교환</div>'
      +SHOP.map(function(sh){
        var n=ui.shopCounts[sh.id]||0;
        return '<div class="deal-row shop-row"><div class="shop-top"><span class="shop-ic">'+sh.ic+'</span><div class="d-mid">'
          +'<b>'+sh.t+'</b><div class="muted shop-desc">'+sh.d+(n?" · "+n+"회 교환함":"")+'</div></div></div>'
          +'<button class="attend-claim shop-btn" data-shop="'+sh.id+'" '+(S.ticket<sh.costTicket?"disabled style=opacity:.45":"")+'>🎟️ '+sh.costTicket+'장 교환</button></div>';
      }).join("")
      +'<div class="set-sec" style="margin:16px 2px 8px;color:var(--txt);font-size:15px">🏆 트로피 교환</div>'
      +TROPHY_SHOP.map(function(t){
        var owned=trophyShopOwned(t),dis=owned||S.trophy<t.cost;
        var tTitle=t.t,tDesc=t.d;
        if(t.id==="trophy-coin"){tTitle="코인 "+fmt(trophyCoinReward());tDesc="트로피 1개를 현재 스테이지 기준 코인으로 교환 (200 + "+trophyStageNum()+"×12)"}
        return '<div class="deal-row shop-row"><div class="shop-top"><span class="shop-ic">'+t.ic+'</span><div class="d-mid">'
          +'<b>'+tTitle+'</b><div class="muted shop-desc">'+tDesc+'</div></div></div>'
          +'<button class="attend-claim shop-btn" data-tshop="'+t.id+'" '+(dis?"disabled style=opacity:.45":"")+'>'
          +(owned?'보유 중':'🏆 '+t.cost+'개로 교환')+'</button></div>';
      }).join("")
      +'<p class="muted">트로피는 보스전 승리와 주간 시즌 보상으로 모아요. 리롤권은 출석 선물과 선물함에서 받고, 선택 카드 리롤과 컨디션 +1 즉시 회복('+TICKET_COND_COST+'장)에도 쓸 수 있어요.</p>'
      +'<p class="muted" id="shop-fan-bonus">💗 팬 1,000명당 연습 수익 +2% (최대 +30% · 15,000명) — 현재 팬 '+fmt(S.fans)+'명 · 연습 수익 +'+fanBonusPct()+'% · 시간당 🪙 '+fmt(offlineRatePerHour())+'</p>';
  }
  if(tab==="retire"){
    var inherit=inheritTotal(),bonusCoin=inheritCoinBonus(),canR=S.stage>=RETIRE_MIN_STAGE,bestNum=Math.max(0,S.bestStage||0)+1;
    return '<div class="event-banner"><div class="eb-mid"><div class="eb-title">은퇴 보상</div>'
      +'<p class="muted" style="margin:7px 0 0">명예의 전당 등록과 계승 포인트</p></div>'
      +'<div class="eb-thumb">'+myImg("",8,"레전드 단계 캐릭터")+'</div></div>'
      +'<div class="deal-row"><span style="font-size:28px">🌅</span><div class="d-mid">'
      +'<b>지금 은퇴하면 계승 '+inherit+'점 · 시작 코인 +🪙 '+fmt(bonusCoin)+'</b>'
      +'<div class="muted" style="font-size:12.5px">새 선수가 코인 '+fmt(bonusCoin)+'개(최고 '+bestNum+'스테이지 × '+INHERIT_COIN_PER_STAGE+')를 더 갖고 시작해요 · 현재 전투력 '+power()+' · 트로피 '+S.trophy+'개</div></div></div>'
      +'<p class="muted">강제 은퇴는 없어요. 월드챔피언까지 가도, 중간에 새 시즌을 시작해도 기록은 명예의 전당에 남아요.</p>'
      +(canR?'<button class="big-btn purple" id="event-retire">📖 커리어에서 은퇴하기</button>'
        :'<p class="muted" style="color:var(--gold);font-weight:800">🔒 17스테이지(아카데미 리그) 이상 달성 시 은퇴 가능</p><button class="big-btn purple" id="event-retire" disabled style="opacity:.5">📖 커리어에서 은퇴하기</button>');
  }
  return '<div class="event-banner"><div class="eb-mid"><div class="eb-title">공지</div>'
    +'<p class="muted" style="margin:7px 0 0">시즌과 이벤트 소식을 전해요</p></div>'
    +'<div style="font-size:44px">📣</div></div>'
    +'<details class="notice" open><summary>🎮 프로게이머 키우기 정식 출시</summary>'
    +'<p>PC방 알바생에서 월드챔피언까지, 64스테이지 커리어가 열렸어요. 진행 상황은 자동으로 저장되고, 일일 미션과 선택 카드는 매일 자정(한국 시간)에 새로 열려요.</p></details>'
    +'<details class="notice"><summary>🏅 '+seasonLabel()+' 랭킹 진행 중</summary>'
    +'<p>시즌 마감까지 '+seasonLeftText().replace("마감까지 ","")+' 남았어요. 시즌 점수는 기본 '+SEASON_BASE+'점 + 하루 최대 '+SEASON_DAILY_WIN_CAP+'승까지의 승리(1승당 '+SEASON_WIN_PTS+'점) + 보스 첫 격파('+SEASON_BOSS_PTS+'점) + 일일 미션 3개 올클리어(하루 '+SEASON_MISSION_PTS+'점)로 계산되고, 매주 월요일 00:00(한국 시간)에 초기화돼요. 지난 시즌 티어 기준 주간 티어 보상이 선물함으로 자동 지급되고, 1위·상위 10% 같은 순위권 보상은 전체 순위 리더보드(토스 게임센터) 연동 후 오픈 예정이에요.</p></details>'
    +'<details class="notice"><summary>🔋 컨디션 · 광고 일일 횟수 안내</summary>'
    +'<p>경기마다 컨디션 1을 걸고 이기면 돌려받아요. 최대 '+COND_MAX+'칸, '+COND_REGEN_MIN+'분마다 1칸씩 회복(오프라인 시간 반영)되고 컨디션 0이면 홈·대회 버튼이 회복 타이머로 바뀌어요. 광고 보상은 매일 자정(한국 시간)에 초기화되며 코인 충전(현재 스테이지 연습 수익 2시간 치 = 🪙 '+fmt(adCoinReward())+') 하루 '+AD_COIN_PER_DAY+'회 · 연습 수익 2배 하루 '+AD_OFFLINE_PER_DAY+'회 · 컨디션 +1 회복 하루 '+COND_AD_PER_DAY+'회 · 선택 카드 한 장 더 하루 '+AD_CHOICE_PER_DAY+'회까지예요.</p></details>'
    +'<details class="notice"><summary>📅 출석 선물 안내</summary>'
    +'<p>14일 출석 선물이 하루에 한 칸씩 열려요. 놓친 날은 다음 접속 때 이어서 받을 수 있으니 천천히 받아도 돼요.</p></details>';
}
function showEvent(tab,scrollY){
  ui.eventTab=tab||ui.eventTab;
  var navDots=eventNavDots();
  var side=[
    ["deal","시즌 패키지","코인 교환"],
    ["attend","출석 선물","오늘 "+((ui.attendDay-1)%14+1)+"일차"],
    ["shop","이벤트 상점","리롤권·트로피"],
    ["retire","은퇴 보상","명예의 전당"],
    ["notice","공지","시즌 소식"]
  ];
  var html='<div class="event-head"><h3>이벤트</h3>'
    +'<span class="pill">🎟️ '+fmt(S.ticket)+'</span>'
    +'<button class="sheet-close" id="event-x" aria-label="이벤트 닫기">✕</button></div>'
    +'<div class="event-body"><div class="event-side">'
    +side.map(function(s){
      var dot=!!navDots[s[0]];
      return '<button class="'+(ui.eventTab===s[0]?"on":"")+'" data-event-tab="'+s[0]+'"'+(dot?' data-dot="1" aria-label="'+s[1]+' · 받을 보상 있음"':"")+'>'
        +'<span class="ev-nav-name">'+s[1]+(dot?'<span class="ev-nav-dot" aria-hidden="true"></span>':"")+'</span>'
        +'<small>'+s[2]+'</small></button>';
    }).join("")
    +'</div><div class="event-pane" id="event-pane">'+eventPaneHTML(ui.eventTab)+'</div></div>'
    +'<div class="event-foot"><button class="hide-today'+(ui.eventHideDate===todayKey()?" on":"")+'" id="event-hide" aria-pressed="'+(ui.eventHideDate===todayKey())+'">'
    +'<span class="box">✓</span>오늘 하루 보지 않기</button>'
    +'<button class="event-close" id="event-close">닫기</button></div>';
  showModal(html,"event-modal");
  overlay.querySelector(".modal-bg").classList.add("event-bg");
  var pane=document.getElementById("event-pane");
  if(pane&&scrollY)pane.scrollTop=scrollY;
  applyTeamArt();
  var closeEvent=function(){
    closeModal();renderUtilbar();
    if(ui.eventHideDate===todayKey())toast("📣 오늘은 이벤트 알림 점을 띄우지 않아요");
  };
  document.getElementById("event-x").onclick=closeEvent;
  document.getElementById("event-close").onclick=closeEvent;
  document.getElementById("event-hide").onclick=function(){
    ui.eventHideDate=(ui.eventHideDate===todayKey())?"":todayKey();
    showEvent(ui.eventTab,pane?pane.scrollTop:0);
  };
  overlay.querySelectorAll("[data-event-tab]").forEach(function(b){
    b.onclick=function(){showEvent(b.dataset.eventTab)};
  });
  overlay.querySelectorAll("[data-attend-claim]").forEach(function(b){
    b.onclick=function(){claimAttend("event")};
  });
  overlay.querySelectorAll("[data-deal]").forEach(function(b){
    b.onclick=function(){
      var d=DEALS.filter(function(x){return x.id===b.dataset.deal})[0];
      if(!d||ui.dealsBought[d.id]||S.coin<d.cost)return;
      var y=pane?pane.scrollTop:0;
      S.coin-=d.cost;ui.dealsBought[d.id]=true;applyReward(d.reward);
      playSfx("coin");
      refreshUnderlying();showEvent("deal",y);
      toast(d.ic+" "+d.t+" 구매 완료 · "+rewardText(d.reward));
    };
  });
  overlay.querySelectorAll("[data-shop]").forEach(function(b){
    b.onclick=function(){
      var s=SHOP.filter(function(x){return x.id===b.dataset.shop})[0];
      if(!s||S.ticket<s.costTicket)return;
      var y=pane?pane.scrollTop:0;
      S.ticket-=s.costTicket;ui.shopCounts[s.id]=(ui.shopCounts[s.id]||0)+1;applyReward(s.reward);
      playSfx("coin");
      refreshUnderlying();showEvent("shop",y);
      toast(s.ic+" "+s.t+" 교환 완료 · 남은 리롤권 "+S.ticket+"장");
    };
  });
  overlay.querySelectorAll("[data-tshop]").forEach(function(b){
    b.onclick=function(){
      var t=TROPHY_SHOP.filter(function(x){return x.id===b.dataset.tshop})[0];
      if(!t||S.trophy<t.cost||trophyShopOwned(t))return;
      var y=pane?pane.scrollTop:0;
      S.trophy-=t.cost;
      playSfx("coin");
      if(t.once==="frame")S.frame=true;
      else if(t.once==="title"){addOwnedTitle(TROPHY_SHOP_TITLE);S.title=TROPHY_SHOP_TITLE;}
      else if(t.id==="trophy-coin"){
        var amt=trophyCoinReward();
        S.coin+=amt;
        refreshUnderlying();showEvent("shop",y);
        toast("🪙 코인 "+fmt(amt)+" 교환 완료 · 남은 트로피 "+S.trophy+"개");
        return;
      }
      else applyReward(t.reward);
      saveGame(true);
      refreshUnderlying();showEvent("shop",y);
      toast(t.ic+" "+t.t+" 교환 완료 · 남은 트로피 "+S.trophy+"개");
    };
  });
  var retire=document.getElementById("event-retire");
  if(retire)retire.onclick=function(){closeModal();ui.tab="career";render()};
}

/* ---------- settings ---------- */
function settingsMainHTML(){
  var st=ui.settings;
  return '<div class="grab"></div><div class="sheet-head"><div class="sh-mid"><h3>설정</h3></div>'
    +'<button class="sheet-close" id="set-close" aria-label="설정 닫기">✕</button></div>'
    +'<div class="profile-card"><div class="p-mid"><div class="p-label">선수 닉네임</div>'
    +'<div class="p-nick">'+esc(S.nick)+'<button class="edit-btn" data-set-view="team" aria-label="닉네임과 팀 편집">✏️</button></div></div>'
    +'<div class="p-id"><div class="p-label">랭킹 ID</div><b>'+ui.rankId+'</b><br>'
    +'<button class="copy-btn" id="copy-rank-id">복사</button></div></div>'

    +'<div class="set-sec">게임</div><div class="set-group">'
    +'<div class="set-row"><span class="s-ic">🌐</span><span class="s-name">언어</span>'
    +'<span class="s-val">한국어</span></div>'
    +'<div class="set-row"><span class="s-ic">🌙</span><span class="s-name">화면</span><span class="seg">'
    +'<button data-bright="1" class="'+(st.bright?"on":"")+'">밝게</button>'
    +'<button data-bright="0" class="'+(!st.bright?"on":"")+'">어둡게</button></span></div>'
    +'<button class="set-row" data-set-view="team"><span class="s-ic">🛡️</span><span class="s-name">팀 편집</span>'
    +'<span class="s-val">이름 · 팀 컬러</span><span class="s-arrow">›</span></button></div>'

    +'<div class="set-sec">소리</div><div class="set-group">'
    +'<div class="set-row"><span class="s-ic">🎵</span><span class="s-name">배경음악</span>'
    +'<button class="switch '+(st.bgm?"on":"")+'" data-toggle="bgm" aria-label="배경음악 토글" aria-pressed="'+!!st.bgm+'"></button></div>'
    +'<div class="set-row"><span class="s-ic">🔊</span><span class="s-name">효과음</span>'
    +'<button class="switch '+(st.sound?"on":"")+'" data-toggle="sound" aria-label="효과음 토글" aria-pressed="'+!!st.sound+'"></button></div></div>'

    +'<div class="set-sec">도움</div>'
    +'<div class="help-grid">'
    +'<button class="help-btn" data-help="notice"><span class="h-ic">📣</span>공지</button>'
    +'<button class="help-btn" data-help="faq"><span class="h-ic">❓</span>자주 묻는 질문</button>'
    +'<button class="help-btn" data-help="currency"><span class="h-ic">🪙</span>코인과 리롤권</button></div>'
    +'<div class="help-grid two">'
    +'<button class="help-btn" data-help="bug"><span class="h-ic">🐞</span>버그 신고·건의하기</button>'
    +'<button class="help-btn" data-help="rate"><span class="h-ic">⭐</span>앱 평가하기</button></div>'

    +'<div class="set-sec">약관 · 정보</div><div class="set-group">'
    +'<button class="set-row" data-legal="terms"><span class="s-name">이용약관</span><span class="s-arrow" style="margin-left:auto">›</span></button>'
    +'<button class="set-row" data-legal="privacy"><span class="s-name">개인정보처리방침</span><span class="s-arrow" style="margin-left:auto">›</span></button>'
    +'<div class="set-row"><span class="s-name">버전</span><span class="s-val">'+APP_VERSION+'</span></div></div>'
    +'<p class="muted" style="margin:18px 2px 0">문의는 버그 신고·건의하기에서 내용을 복사해 전달해주세요.<br>랭킹 기록 삭제 요청 시 랭킹 ID '+ui.rankId+'를 함께 보내주세요.</p>';
}
function settingsSubHTML(view){
  var head=function(title){
    return '<div class="grab"></div><button class="back-btn" id="set-back">‹ 설정</button>'
      +'<div class="sheet-head"><div class="sh-mid"><h3>'+title+'</h3></div>'
      +'<button class="sheet-close" id="set-close" aria-label="설정 닫기">✕</button></div><div style="height:12px"></div>';
  };
  if(view==="team"){
    var tc=teamColor(S.accent);
    return head("팀 편집")
      +'<div class="label" style="margin-top:0">선수 닉네임</div>'
      +'<input type="text" id="set-nick" maxlength="10" value="'+esc(S.nick)+'">'
      +'<div style="height:10px"></div><button class="big-btn" id="set-nick-save">닉네임 저장</button>'
      +'<div class="label">팀 컬러 <span style="color:'+tc.hex+'">'+tc.name+'</span></div><div class="swatches">'
      +TEAM_COLORS.map(function(c){
        return '<button class="swatch '+(S.accent===c.hex?"on":"")+'" data-set-accent="'+c.hex+'" style="background:'+c.hex+';--sw:'+c.hex+'" aria-label="팀 컬러 '+c.name+'" aria-pressed="'+(S.accent===c.hex)+'"></button>';
      }).join("")+'</div>'
      +'<p class="muted">팀 컬러를 바꾸면 캐릭터 유니폼과 화면 포인트 컬러에 바로 반영돼요.</p>'
      +'<div class="set-group"><div class="set-row"><span class="s-name">포지션</span><span class="s-val">'+posIcon(S.pos)+" "+S.pos.name+'</span></div>'
      +'<div class="set-row"><span class="s-name">시작 보너스</span><span class="s-val">'+bonusText(S.pos)+'</span></div>'
      +'<div class="set-row"><span class="s-name">기본 패시브</span><span class="s-val">'+S.pos.passive.icon+" "+S.pos.passive.name+'</span></div>'
      +'<div class="set-row" style="align-items:flex-start"><span class="s-name">패시브 효과</span><span class="s-val" style="font-size:12px;text-align:right;max-width:62%">'+S.pos.passive.desc+'</span></div>'
      +'<div class="set-row"><span class="s-name">어빌리티</span><span class="s-val">'+S.pos.ability.icon+" "+S.pos.ability.name+'</span></div>'
      +titleSettingsHTML()
      +'<div class="set-row"><span class="s-name">현재 리그</span><span class="s-val">'+LEAGUES[leagueIdx()].name+'</span></div></div>';
  }
  if(view==="faq"){
    return head("자주 묻는 질문")
      +'<details class="notice" open><summary>코인은 어떻게 모아요?</summary><p>경기 승리, 연습 수익, 일일 미션, 출석 선물로 모아요. 자리가 비어 있는 동안에도 연습 수익이 쌓이고, 체력이 높을수록 최대 8시간에서 12시간까지 더 쌓여요. 연습 수익은 시간당 120 + 스테이지×6 코인에 정글러 +20%, 팬 1,000명당 +2%(최대 +30% · 15,000명)가 더해져요.</p></details>'
      +'<details class="notice"><summary>리롤권은 어디에 써요?</summary><p>홈의 오늘의 선택 카드를 다른 카드로 바꿀 때 1장씩 써요. 이벤트 상점에서 코인·팬·트로피로 교환할 수도 있어요.</p></details>'
      +'<details class="notice"><summary>컨디션은 뭐예요?</summary><p>경기마다 컨디션 1칸을 걸어요. 이기면 돌려받고, 지면 잃어요. 최대 '+COND_MAX+'칸이고 '+COND_REGEN_MIN+'분마다 1칸씩 회복돼요(자리 비운 시간도 반영). 컨디션이 0이면 회복 타이머가 보이고 경기를 시작할 수 없어요. 광고로 하루 '+COND_AD_PER_DAY+'번 바로 1칸 회복할 수 있고, 패배 모달의 광고 회복과 같은 횟수를 써요.</p></details>'
      +'<details class="notice"><summary>광고 보상은 하루에 몇 번 받을 수 있나요?</summary><p>매일 자정(한국 시간)에 초기화돼요. 코인 충전(현재 스테이지 연습 수익 2시간 치 = 🪙 '+fmt(adCoinReward())+')은 하루 '+AD_COIN_PER_DAY+'회, 연습 수익 2배는 하루 '+AD_OFFLINE_PER_DAY+'회, 컨디션 +1 회복(패배 후 멘탈 +1 포함)은 하루 '+COND_AD_PER_DAY+'회, 선택 카드 한 장 더는 하루 '+AD_CHOICE_PER_DAY+'회까지예요. 남은 횟수는 버튼 옆에 표시되고, 한도를 다 쓰면 자정까지 버튼이 잠겨요.</p></details>'
      +'<details class="notice"><summary>포지션 패시브와 어빌리티는 어떻게 써요?</summary><p>기본 패시브는 항상 자동으로 적용돼요. 어빌리티는 경기 중 2턴이 지나면 충전되고, 홈 경기 화면의 어빌리티 버튼을 눌러 경기당 1회 사용할 수 있어요. 포지션별 효과는 성장 탭에서 확인할 수 있어요.</p></details>'
      +'<details class="notice"><summary>강화는 실패하나요?</summary><p>아니요. 능력치와 장비 강화는 항상 성공하고, 하락도 없어요.</p></details>'
      +'<details class="notice"><summary>장비 등급은 몇 단계까지 있나요?</summary><p>장비마다 일반 → 고급 → 희귀 → 레전드 → 신화 → 초월 → 불멸 → 월드챔피언, 총 8단계까지 올릴 수 있어요. 높은 등급일수록 전투력 보너스가 더 크게 늘어나요. 초월 승급에는 🏆 트로피 1개, 불멸 2개, 월드챔피언 3개가 함께 들어요.</p></details>'
      +'<details class="notice"><summary>시즌 보상은 언제 받아요?</summary><p>주간 시즌은 매주 월요일 00:00(한국 시간)에 새로 시작돼요. 시즌 점수는 기본 '+SEASON_BASE+'점 + 하루 최대 '+SEASON_DAILY_WIN_CAP+'승까지의 승리(1승당 '+SEASON_WIN_PTS+'점) + 보스 첫 격파('+SEASON_BOSS_PTS+'점) + 일일 미션 3개 올클리어(하루 '+SEASON_MISSION_PTS+'점)로만 계산되고 시즌이 바뀌면 초기화돼요. 월드챔피언 달성 후 64스테이지 반복 승리는 하루 '+FINAL_REPLAY_DAILY_CAP+'판까지 코인 20%·트로피 0으로 지급되고, 이후에는 보상이 없어요. 지난 시즌 점수·티어 기준 주간 티어 보상(코인·리롤권·트로피)이 선물함에 자동으로 들어와요. 1위·상위 10% 같은 순위권 보상은 전체 순위 리더보드(토스 게임센터) 연동 후 오픈 예정이에요.</p></details>';
  }
  if(view==="currency"){
    return head("코인과 리롤권")
      +'<div class="set-group">'
      +'<div class="set-row"><span class="s-ic">🪙</span><span class="s-name">코인</span><span class="s-val">'+fmt(S.coin)+'개</span></div>'
      +'<div class="set-row"><span class="s-ic">🎟️</span><span class="s-name">리롤권</span><span class="s-val">'+fmt(S.ticket)+'장</span></div>'
      +'<div class="set-row"><span class="s-ic">🏆</span><span class="s-name">트로피</span><span class="s-val">'+fmt(S.trophy)+'개</span></div>'
      +'<div class="set-row"><span class="s-ic">💗</span><span class="s-name">팬</span><span class="s-val">'+fmt(S.fans)+'명</span></div></div>'
      +'<p class="muted">코인은 강화와 장비에, 리롤권은 선택 카드 교체와 이벤트 상점 교환에 써요. 트로피는 보스전과 시즌 보상으로 모으고, 이벤트 상점에서 칭호·프레임·코인·리롤권으로 교환해요.</p>'
      +'<button class="big-btn" id="set-to-shop">📣 이벤트 상점 가기</button>';
  }
  if(view==="bug"){
    return head("버그 신고·건의하기")
      +'<p class="muted" style="margin-top:0">불편한 점이나 바라는 기능을 적어주세요. 복사해서 전달하면 개발에 반영할게요.</p>'
      +'<textarea id="bug-text" placeholder="예: 강화 버튼을 눌렀는데 코인이 줄지 않았어요"></textarea>'
      +'<div style="height:11px"></div><button class="big-btn" id="bug-copy">📋 내용 복사하기</button>'
      +'<p class="muted">랭킹 ID '+ui.rankId+'도 함께 복사돼요.</p>';
  }
  if(view==="rate"){
    return head("앱 평가하기")
      +'<p class="muted" style="text-align:center;margin-top:0">프로게이머 키우기, 어떠셨어요?</p>'
      +'<div class="star-row">'+[1,2,3,4,5].map(function(n){
        return '<button data-star="'+n+'" class="'+(n<=ui.rating?"on":"")+'" aria-label="'+n+'점">★</button>';
      }).join("")+'</div>'
      +'<p class="muted" style="text-align:center">'+(ui.rating?ui.rating+"점 평가 고마워요! 더 재미있게 만들게요 🎮":"별을 눌러 평가해주세요")+'</p>';
  }
  return settingsMainHTML();
}
function showSettings(view,scrollY){
  showModal(view==="main"?settingsMainHTML():settingsSubHTML(view),"sheet");
  var sheet=document.querySelector(".modal.sheet");
  if(sheet&&scrollY)sheet.scrollTop=scrollY;
  var keepY=function(){return sheet?sheet.scrollTop:0};
  var closeBtn=document.getElementById("set-close");
  if(closeBtn)closeBtn.onclick=closeModal;
  var back=document.getElementById("set-back");
  if(back)back.onclick=function(){showSettings("main")};
  overlay.querySelectorAll("[data-set-view]").forEach(function(b){
    b.onclick=function(){showSettings(b.dataset.setView)};
  });
  overlay.querySelectorAll("[data-help]").forEach(function(b){
    b.onclick=function(){
      if(b.dataset.help==="notice")showEvent("notice");
      else showSettings(b.dataset.help);
    };
  });
  var copyId=document.getElementById("copy-rank-id");
  if(copyId)copyId.onclick=function(){copyText(ui.rankId,"📋 랭킹 ID "+ui.rankId+" 복사했어요")};
  overlay.querySelectorAll("[data-bright]").forEach(function(b){
    b.onclick=function(){
      ui.settings.bright=b.dataset.bright==="1";
      document.body.classList.toggle("bright",ui.settings.bright);
      showSettings("main",keepY());
      toast(ui.settings.bright?"☀️ 화면을 밝게 바꿨어요":"🌙 화면을 어둡게 바꿨어요");
    };
  });
  overlay.querySelectorAll("[data-toggle]").forEach(function(b){
    b.onclick=function(){
      var k=b.dataset.toggle;
      ui.settings[k]=!ui.settings[k];
      saveGame(true);
      syncBgm();
      showSettings("main",keepY());
      if(k==="bgm")toast(ui.settings.bgm?"🎵 배경음악을 켰어요":"🔇 배경음악을 껐어요");
      else toast(ui.settings.sound?"🔊 효과음을 켰어요":"🔇 효과음을 껐어요");
    };
  });
  overlay.querySelectorAll("[data-legal]").forEach(function(b){
    b.onclick=function(){showLegal(b.dataset.legal)};
  });
  var nickSave=document.getElementById("set-nick-save");
  if(nickSave)nickSave.onclick=function(){
    var v=validateNick(document.getElementById("set-nick").value);
    if(!v.ok){toast(v.msg);return}
    if(nickKey(v.nick)===nickKey(S.nick)){toast("현재 닉네임과 같아요");return}
    nickSave.disabled=true;
    checkNicknameAvailable(v.nick,S.nick).then(function(res){
      nickSave.disabled=false;
      if(!res.ok){
        toast(res.reason==="reserved"?"사용할 수 없는 닉네임이에요"
          :res.reason==="error"?"중복확인에 실패했어요. 다시 시도해주세요"
          :"이미 사용 중인 닉네임이에요. 다른 닉네임을 입력해주세요");
        return;
      }
      S.nick=v.nick;draft.nick=v.nick;
      nickCheck={value:v.nick,status:"ok",reason:res.reason||""};
      refreshUnderlying();showSettings("team");
      toast("✏️ 닉네임을 "+v.nick+josaRo(v.nick)+" 바꿨어요");
    });
  };
  overlay.querySelectorAll("[data-set-accent]").forEach(function(b){
    b.onclick=function(){
      S.accent=b.dataset.setAccent;draft.accent=S.accent;
      refreshUnderlying();showSettings("team");
      toast("🎨 팀 컬러를 "+teamColor(S.accent).name+josaRo(teamColor(S.accent).name)+" 바꿨어요");
    };
  });
  overlay.querySelectorAll("[data-equip-title]").forEach(function(b){
    b.onclick=function(){
      var t=b.dataset.equipTitle;
      if(!equipTitle(t))return;
      saveGame(true);refreshUnderlying();showSettings("team",keepY());
      toast("👑 칭호를 '"+t+"'"+josaRo(t)+" 바꿨어요");
    };
  });
  var toShop=document.getElementById("set-to-shop");
  if(toShop)toShop.onclick=function(){showEvent("shop")};
  var bugCopy=document.getElementById("bug-copy");
  if(bugCopy)bugCopy.onclick=function(){
    var v=document.getElementById("bug-text").value.trim();
    if(!v){toast("내용을 먼저 적어주세요");return}
    copyText("[프로게이머 키우기 건의] 랭킹 ID "+ui.rankId+"\n"+v,"📋 건의 내용을 복사했어요");
  };
  overlay.querySelectorAll("[data-star]").forEach(function(b){
    b.onclick=function(){
      ui.rating=+b.dataset.star;saveGame();
      showSettings("rate");
      if(ui.rating>=4)Platform.requestReview();
      toast("⭐ "+ui.rating+"점 평가 고마워요!");
    };
  });
}


/* ---------- 이용약관 · 개인정보처리방침 ---------- */
function showLegal(kind){
  var body;
  if(kind==="terms"){
    body='<h3 style="text-align:left">이용약관</h3><div class="legal">'
      +'<h4>1. 서비스 내용</h4><p>프로게이머 키우기는 선수를 성장시켜 리그를 오르는 방치형 게임이에요. 코인·리롤권·트로피는 게임 안에서만 쓰는 재화이며 현금으로 바꿀 수 없어요.</p>'
      +'<h4>2. 광고와 재화</h4><p>보상형 광고는 항상 선택형이에요. 코인·리롤권·트로피는 게임 플레이와 보상형 광고로만 얻을 수 있고, 현금으로 사고팔 수 없어요.</p>'
      +'<h4>3. 금지 행위</h4><p>게임 데이터를 조작하거나, 다른 이용자의 닉네임을 사칭하거나, 서비스를 방해하는 행위는 금지돼요. 위반 시 랭킹 기록이 삭제될 수 있어요.</p>'
      +'<h4>4. 시즌과 보상</h4><p>랭킹 시즌은 매주 월요일 00:00(한국 시간)에 새로 시작하고 시즌 점수는 초기화돼요. 지난 시즌 점수·티어 기준 주간 티어 보상은 새 시즌 시작 시 선물함에 지급돼요. 순위권 보상은 전체 순위 리더보드 연동 후 제공돼요.</p>'
      +'<h4>5. 책임의 한계</h4><p>천재지변, 플랫폼 장애 등 운영자가 통제할 수 없는 사유로 서비스가 중단될 수 있어요. 게임 밸런스는 공지 후 조정될 수 있어요.</p></div>';
  }else{
    body='<h3 style="text-align:left">개인정보처리방침</h3><div class="legal">'
      +'<h4>수집하는 정보</h4><p>닉네임, 게임 진행 기록(스테이지·재화·전적), 설정값을 저장해요. 이름·연락처 같은 실명 정보는 수집하지 않아요.</p>'
      +'<h4>이용 목적과 보관</h4><p>게임 진행 상황 저장, 랭킹 점수 제출, 시즌 보상 지급에만 써요. 기록은 기기와 토스 저장소에 보관되며, 커리어 탭의 게임 데이터 초기화로 언제든 지울 수 있어요.</p>'
      +'<h4>광고</h4><p>보상형 광고는 토스 플랫폼을 통해 처리되며, 그 과정에서 플랫폼 사업자의 정책에 따라 정보가 처리될 수 있어요.</p>'
      +'<h4>이용자 권리</h4><p>랭킹 기록 삭제는 설정 화면의 랭킹 ID를 함께 보내 요청할 수 있어요. 데이터 초기화 시 저장된 기록은 복구할 수 없어요.</p></div>';
  }
  showModal(body+'<div style="height:16px"></div><button class="big-btn" id="legal-close">확인</button>',"sheet");
  document.getElementById("legal-close").onclick=function(){
    if(S)showSettings("main");else closeModal();
  };
}

/* ---------- 모달 · 보상형 광고 ---------- */
/* opts.lockBackdrop=true 인 모달은 바깥 어두운 영역(.modal-bg)을 탭해도 닫히지 않아요.
   (연습 수익 보상 시트처럼 실수로 닫히면 아쉬운 제안이 사라지는 모달에만 사용)
   닫기는 명시적 버튼(괜찮아요 / 광고 보고 연습 수익 2배) 또는 Escape·토스 뒤로가기(backEvent)로만 돼요.
   opts.onDismiss 가 있으면 그걸, 없으면 closeModal 을 닫기 동작으로 써요. */
var _modalLockBackdrop=false,_modalDismiss=null;
function showModal(inner,cls,opts){
  opts=opts||{};
  _modalLockBackdrop=!!opts.lockBackdrop;
  _modalDismiss=_modalLockBackdrop&&typeof opts.onDismiss==="function"?opts.onDismiss:null;
  overlay.innerHTML='<div class="modal-bg'+(_modalLockBackdrop?' lock-backdrop':'')+'" id="modal-bg"><div class="modal '+(cls||"")+'" role="dialog" aria-modal="true">'+inner+'</div></div>';
  applyTeamArt();
  document.getElementById("modal-bg").addEventListener("click",function(e){
    if(e.target.id==="modal-bg"&&!_modalLockBackdrop)closeModal();
  });
  Platform.modalState(true);
}
function modalDismiss(){if(_modalDismiss)_modalDismiss();else closeModal()}
function closeModal(){overlay.innerHTML="";_modalLockBackdrop=false;_modalDismiss=null;Platform.modalState(false)}
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&overlay.innerHTML){if(_modalLockBackdrop)modalDismiss();else closeModal();}
});
/* 보상형 광고: 끝까지 본 경우(earned===true)에만 onDone으로 보상을 지급해요.
   false·취소·에러·타임아웃이면 보상도, 횟수 차감도 없이 실패 안내만 띄우고 재시도할 수 있어요. */
var _adBusy=false;
function _adFail(){
  _adBusy=false;
  if(S)render();
  toast("📺 "+AD_FAIL_MSG);
}
function showAd(onDone,placement){
  if(_adBusy)return;
  if(!Platform.adsAvailable()){
    safeLog("ad_result",{placement:placement||"unknown",success:false});
    toast("📺 "+AD_FAIL_MSG);
    return;
  }
  _adBusy=true;
  closeModal();
  _adPlaying=true;syncBgm(); /* 보상형 광고 소리와 겹치지 않게 BGM 일시정지 */
  var settled=false,timer=null;
  var finish=function(ok){
    if(settled)return;
    settled=true;
    if(timer)clearTimeout(timer);
    _adPlaying=false;syncBgm(); /* 광고 종료(완료·실패·닫힘) → 현재 화면 BGM 재개 */
    safeLog("ad_result",{placement:placement||"unknown",success:!!ok});
    if(ok){
      _adBusy=false;
      try{onDone()}catch(e){}
    }else{
      _adFail();
    }
  };
  timer=setTimeout(function(){finish(false)},AD_TIMEOUT_MS);
  Promise.resolve().then(function(){return Platform.showRewardedAd()}).then(function(earned){
    finish(earned===true);
  }).catch(function(){
    finish(false);
  });
}
/* ---------- audio: 홈·전투 BGM 2곡 + Web Audio 상황별 효과음 ----------
   · BGM: assets/bgm-home.mp3 · assets/bgm-battle.mp3 (루프, 볼륨 0.26) — 설정의 '배경음악' 토글
   · 효과음: 추가 파일 0개, playSfx(kind)가 Web Audio로 합성 — 설정의 '효과음' 토글
   · iOS/토스 자동재생 정책: 첫 사용자 터치/클릭 후에만 재생을 시도하고 play() 거부는 조용히 무시해요.
   · document.hidden(백그라운드) · 보상형 광고(_adPlaying) 중에는 자동 일시정지되고 돌아오면 재개돼요. */
var audioCtx=null;
var BGM_VOLUME=0.26;
var bgmHome=null,bgmBattle=null,_bgmTrack="home",_bgmUnlocked=false,_adPlaying=false,_pageHidden=false;
var _lastSfxAt=0,_sfxHist=[],_tapCount=0;
function initBgm(){
  if(bgmHome&&bgmBattle)return;
  try{
    if(!bgmHome){bgmHome=new Audio("./assets/bgm-home.mp3");bgmHome.loop=true;bgmHome.preload="auto";bgmHome.volume=BGM_VOLUME;}
    if(!bgmBattle){bgmBattle=new Audio("./assets/bgm-battle.mp3");bgmBattle.loop=true;bgmBattle.preload="auto";bgmBattle.volume=BGM_VOLUME;}
  }catch(e){}
}
/* 현재 화면(홈 vs 전투)에 맞는 트랙 하나만 재생해요. 전투 진입 시 전투 트랙은 처음부터, 홈 복귀 시엔 멈췄던 지점부터. */
function syncBgm(){
  if(!S)return;
  initBgm();
  var track=ui.battle?"battle":"home";
  var cur=track==="battle"?bgmBattle:bgmHome,other=track==="battle"?bgmHome:bgmBattle;
  if(other&&!other.paused){try{other.pause()}catch(e){}}
  if(_bgmTrack!==track){
    _bgmTrack=track;
    if(track==="battle"&&cur){try{cur.currentTime=0}catch(e){}}
  }
  var allow=!!(ui.settings&&ui.settings.bgm&&_bgmUnlocked&&!_adPlaying&&!_pageHidden);
  if(!allow){if(cur&&!cur.paused){try{cur.pause()}catch(e){}}return}
  if(cur&&cur.paused){
    try{var p=cur.play();if(p&&typeof p.catch==="function")p.catch(function(){});}catch(e){}
  }
}
/* 첫 사용자 제스처에서 오디오 잠금 해제 + 현재 화면 트랙 재생 시도 (iOS/토스 자동재생 정책 대응) */
function _pgAudioGesture(){
  try{
    if(!_bgmUnlocked)_bgmUnlocked=true;
    if(S)syncBgm(); /* 온보딩 첫 클릭에서 S가 막 생겼다면 startBattle()의 syncBgm이 바로 재생해요 */
    if(audioCtx&&audioCtx.state==="suspended")audioCtx.resume();
  }catch(e){}
}
["pointerdown","touchstart","click","keydown"].forEach(function(ev){
  document.addEventListener(ev,_pgAudioGesture,{capture:true,passive:true});
});
/* Web Audio 합성 도구: 사인/삼각/스퀘어 톤과 노이즈 스웝 */
function _audioCtxGet(){
  if(!audioCtx){try{audioCtx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
  if(audioCtx.state==="suspended"){try{audioCtx.resume()}catch(e){}}
  return audioCtx;
}
function sfxTone(ctx,o){
  var t0=ctx.currentTime+(o.delay||0),dur=o.dur||0.1,vol=o.vol==null?0.05:o.vol;
  var osc=ctx.createOscillator(),g=ctx.createGain();
  osc.type=o.type||"sine";
  osc.frequency.setValueAtTime(o.f0,t0);
  if(o.f1&&o.f1!==o.f0)osc.frequency.exponentialRampToValueAtTime(Math.max(20,o.f1),t0+dur);
  g.gain.setValueAtTime(0.0001,t0);
  g.gain.exponentialRampToValueAtTime(vol,t0+Math.min(0.014,dur*0.3));
  g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  osc.connect(g);g.connect(ctx.destination);
  osc.start(t0);osc.stop(t0+dur+0.03);
}
function sfxNoise(ctx,o){
  var t0=ctx.currentTime+(o.delay||0),dur=o.dur||0.08,vol=o.vol==null?0.09:o.vol;
  var len=Math.max(1,Math.floor(ctx.sampleRate*dur));
  var buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
  for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
  var src=ctx.createBufferSource();src.buffer=buf;
  var f=ctx.createBiquadFilter();f.type=o.filter||"lowpass";
  f.frequency.setValueAtTime(o.f0||1000,t0);
  f.frequency.exponentialRampToValueAtTime(Math.max(40,o.f1||160),t0+dur);
  var g=ctx.createGain();
  g.gain.setValueAtTime(vol,t0);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  src.connect(f);f.connect(g);g.connect(ctx.destination);
  src.start(t0);src.stop(t0+dur+0.03);
}
function playSfx(kind){
  try{
    if(!S||!ui.settings||!ui.settings.sound)return;
    var now=(typeof performance!=="undefined"&&performance.now)?performance.now():Date.now();
    if(kind!=="tap"){
      _lastSfxAt=now;window.__pgLastSfx=kind;
      _sfxHist.push(kind);if(_sfxHist.length>40)_sfxHist.shift();
    }else if(now-_lastSfxAt<35){return} /* 같은 버튼이 이미 전용 효과음을 냈으면 탭 소리를 겹치지 않게 */
    if(kind==="tap")_tapCount++; /* 중복 방지로 건너뛴 탭은 세지 않아요 */
    var ctx=_audioCtxGet();if(!ctx)return;
    switch(kind){
      case "tap": /* 짧은 클릭 팝 520→680Hz */
        sfxTone(ctx,{type:"sine",f0:520,f1:680,dur:0.07,vol:0.045});break;
      case "hit": /* 일반 공격 타격음: 저역 스웝 + 노이즈 */
        sfxNoise(ctx,{f0:1200,f1:160,dur:0.08,vol:0.10});
        sfxTone(ctx,{type:"triangle",f0:180,f1:90,dur:0.08,vol:0.06});break;
      case "crit": /* 크리티컬: 밝고 강한 2음 임팩트 */
        sfxNoise(ctx,{f0:2400,f1:220,dur:0.10,vol:0.12});
        sfxTone(ctx,{type:"square",f0:880,f1:1320,dur:0.07,vol:0.05});
        sfxTone(ctx,{type:"triangle",f0:1320,f1:660,dur:0.12,vol:0.06,delay:0.05});break;
      case "ability": /* 어빌리티 발동: 상승 아르페지오 */
        [523.25,659.25,783.99,1046.5].forEach(function(f,i){sfxTone(ctx,{type:"triangle",f0:f,f1:f,dur:0.16,vol:0.07,delay:i*0.055})});break;
      case "win": /* 경기 승리 팡파르: C-E-G-C 상행 */
        [523.25,659.25,783.99,1046.5].forEach(function(f,i){sfxTone(ctx,{type:"triangle",f0:f,f1:f,dur:0.22,vol:0.075,delay:i*0.11})});break;
      case "boss_win": /* 보스/월드챔피언 승리: 더 풍성한 상행 코드 */
        [392,523.25,659.25,783.99,1046.5,1318.51].forEach(function(f,i){
          sfxTone(ctx,{type:"triangle",f0:f,f1:f,dur:0.30,vol:0.07,delay:i*0.10});
          sfxTone(ctx,{type:"sine",f0:f/2,f1:f/2,dur:0.30,vol:0.04,delay:i*0.10});
        });break;
      case "lose": /* 패배/컨디션 소모: 부드러운 하행 2음 */
        sfxTone(ctx,{type:"sine",f0:392,f1:329.63,dur:0.20,vol:0.07});
        sfxTone(ctx,{type:"sine",f0:329.63,f1:261.63,dur:0.30,vol:0.07,delay:0.18});break;
      case "upgrade": /* 스탯·장비 강화: 상승 차임 */
        [659.25,987.77].forEach(function(f,i){sfxTone(ctx,{type:"triangle",f0:f,f1:f*1.01,dur:0.16,vol:0.07,delay:i*0.08})});break;
      case "coin": /* 연습 수익·광고 코인·미션·출석·상점 교환: 반짝이는 2음 딩딩 */
        [1318.51,1760].forEach(function(f,i){sfxTone(ctx,{type:"sine",f0:f,f1:f,dur:0.12,vol:0.055,delay:i*0.07})});break;
      case "error": /* 비활성/부족 안내: 부드러운 낮은 틱 */
        sfxTone(ctx,{type:"sine",f0:170,f1:130,dur:0.09,vol:0.05});break;
    }
  }catch(e){}
}
/* 버튼 탭 소리 (설정의 '효과음' 토글) — 전용 효과음을 낸 버튼은 playSfx 안에서 중복 방지됨 */
document.addEventListener("click",function(e){
  if(!S||!ui.settings||!ui.settings.sound||!e.target.closest("button"))return;
  playSfx("tap");
});
/* 탭 전환 · 백그라운드 복귀 시 현재 화면 트랙 동기화 */
function syncBgmNow(){try{syncBgm();if(_pageHidden&&audioCtx&&audioCtx.state==="running")audioCtx.suspend()}catch(e){}}
document.addEventListener("visibilitychange",function(){
  _pageHidden=!!document.hidden;
  if(document.hidden){
    syncBgmNow();
  }else{
    applyDailyReset();if(S){render()}else{syncBgmNow()}
    if(audioCtx&&audioCtx.state==="suspended"){try{audioCtx.resume()}catch(e){}}
  }
});
/* 검증용 읽기 전용 이벤트 메뉴 빨간 점 상태 (UI 동작에는 쓰이지 않아요) */
window.__pgEventDotState=function(){
  var d=eventNavDots();
  var any=eventNavHasDot();
  return {dots:d,any:any,top:!!(any&&ui.eventHideDate!==todayKey()),hideToday:ui.eventHideDate===todayKey(),
    attendClaimable:attendClaimable(),shopReady:shopExchangeReady()};
};
/* 검증용 읽기 전용 오디오 상태 (UI 동작에는 쓰이지 않아요) */
window.__pgAudioState=function(){
  initBgm();
  return {
    unlocked:_bgmUnlocked,hidden:_pageHidden,adPlaying:_adPlaying,
    bgmOn:!!(ui.settings&&ui.settings.bgm),soundOn:!!(ui.settings&&ui.settings.sound),
    track:(S&&ui.battle)?"battle":"home",active:_bgmTrack,
    homePlaying:!!(bgmHome&&!bgmHome.paused),battlePlaying:!!(bgmBattle&&!bgmBattle.paused),
    homePaused:bgmHome?bgmHome.paused:true,battlePaused:bgmBattle?bgmBattle.paused:true,
    homeTime:bgmHome?bgmHome.currentTime:0,battleTime:bgmBattle?bgmBattle.currentTime:0,
    ctxState:audioCtx?audioCtx.state:"none",
    lastSfx:window.__pgLastSfx||"",sfxHist:_sfxHist.slice(),tapCount:_tapCount
  };
};
/* 1초 타이머: 연습 수익·컨디션 표시 갱신, KST 자정이 지나면 일일 초기화, 월요일 00:00에 주간 시즌 초기화 */
setInterval(function(){
  if(!S)return;
  var daily=applyDailyReset();
  if(daily){saveGame();if(!ui.battle&&!overlay.innerHTML)refreshUnderlying();toast("🌅 새로운 하루! 미션·출석·선택 카드·광고 횟수가 새로 열렸어요")}
  var regen=syncCondition();
  var season=checkSeasonChange();
  if(season){saveGame();if(!ui.battle&&!overlay.innerHTML)refreshUnderlying();toast("🏅 새 주간 시즌이 시작됐어요 · 지난 시즌 보상은 선물함에서 확인하세요")}
  var el=document.getElementById("offline-amt");
  if(el)el.textContent=fmt(offlineAmt());
  /* 남은 회복 시간 텍스트만 1초마다 부분 갱신 (전체 render는 타이머가 0이 되어 실제로 +1 회복된 regen 때만) */
  tickCondTimers();
  if(regen&&!ui.battle&&!overlay.innerHTML)refreshUnderlying();
},1000);

loadGame().then(function(loaded){
  if(S){
    var rookieBonus=maybeGrantRookieSeasonBonus();
    if(loaded)safeLog("session_start",{stage:S.stage,daysSinceJoin:daysSinceJoin(),cond:S.cond});
    render();
    if(rookieBonus)toast("🎁 루키 참가 보상 · 🪙 "+fmt(FIRST_SEASON_ROOKIE_BONUS)+" (첫 시즌이 3일 미만 남아서)");
  }else render();
});

/* 토스 뒤로가기(backEvent): 모달/시트가 열려 있으면 먼저 닫고, 없으면 토스 기본 동작에 맡겨요 */
window.__pgBack=function(){
  if(overlay.innerHTML){
    if(_modalLockBackdrop)modalDismiss(); /* 잠금 모달은 '괜찮아요'와 같은 닫기 동작 */
    else closeModal();
    return true;
  }
  return false;
};
/* 검증·디버그용 읽기/제어 훅 (일반 UI 동작에는 쓰이지 않아요) */
window.__progamer={
  get S(){return S},get ui(){return ui},get draft(){return draft},
  render:function(){render()},showModal:showModal,closeModal:closeModal,
  skipBattle:skipBattle,startBattle:startBattle,pickChoice:pickChoice,useAbility:useAbility,
  leagueIdx:leagueIdx,power:power,rankScore:rankScore,seasonKeyNow:seasonKeyNow,
  oppPower:oppPower,oppReflex:oppReflex,statCost:statCost,equipTrophyCost:equipTrophyCost,
  offlineRatePerHour:offlineRatePerHour,adCoinReward:adCoinReward,trophyCoinReward:trophyCoinReward,
  fanBonusPct:fanBonusPct,fanBonusRate:fanBonusRate,estimateWinPct:estimateWinPct,
  seasonTally:seasonTally,seasonDayRec:seasonDayRec,finalReplayRec:finalReplayRec,
  inheritTotal:inheritTotal,inheritCoinBonus:inheritCoinBonus,retirePoints:retirePoints,
  /* v13 검증·디버그용 */
  oppPowerEff:oppPowerEff,bossRetryPct:bossRetryPct,calcPower:calcPower,
  planRecommendedUpgrades:planRecommendedUpgrades,executeRecUpgrade:executeRecUpgrade,
  rookieStates:rookieStates,rookieCompletedCount:rookieCompletedCount,claimRookieGoal:claimRookieGoal,
  practiceLeft:practiceLeft,practiceEligible:practiceEligible,startPracticeBattle:startPracticeBattle,
  nextVisitInfo:nextVisitInfo,maybeGrantRookieSeasonBonus:maybeGrantRookieSeasonBonus,
  daysSinceJoin:daysSinceJoin,adsOn:adsOn,adStageCondOK:adStageCondOK,adStageBonusOK:adStageBonusOK,
  seasonDaysLeft:seasonDaysLeft,firstWinGiftPending:firstWinGiftPending,shareCareer:shareCareer,
  safeLog:safeLog,
  /* v14 검증·디버그용 */
  ownedTitlesList:ownedTitlesList,hasOwnedTitle:hasOwnedTitle,equipTitle:equipTitle,trophyShopOwned:trophyShopOwned,
  /* v15 검증·디버그용 */
  oppTier:oppTier,oppFilter:oppFilter,oppImg:oppImg,isBoss:isBoss,charSrc:charSrc,get LEAGUES(){return LEAGUES},
  /* v16 검증·디버그용 */
  oppName:oppName,oppSrc:oppSrc,oppRivalIdx:oppRivalIdx,oppFrameCls:oppFrameCls,get OPP_NAMES(){return OPP_NAMES},
  get ATTEND(){return ATTEND},get ROOKIE_GOALS(){return ROOKIE_GOALS},get GRADE_BONUS(){return GRADE_BONUS},get TROPHY_SHOP(){return TROPHY_SHOP}
};

export {};
