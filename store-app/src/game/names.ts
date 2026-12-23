/* 닉네임·팀 이름 검사 (기존 토스 버전 금지어 목록 + 정규화) */
const BAD_WORDS = ['시발','씨발','씨빨','시빨','씨팔','시팔','개새끼','개새키','개색끼','개쉐끼','병신','븅신','빙신','지랄','좆','좃','썅','엠창','니엄마','느금마','꺼져','닥쳐','후레자식','호로자식','개같','걸레같',
  'ㅅㅂ','ㅆㅂ','ㅂㅅ','ㅈㄹ','ㄱㅅㄲ','ㅁㅊㄴ','ㅆㅅㅌ','ㅅㅍ','ㅂㅈ','ㅈㅈ','ㅗㅗ','ㄲㅈ',
  'fuck','fck','fuk','phuck','shit','bitch','asshole','dickhead','cunt','pussy','whore','slut','sex','nigger','nigga','faggot','retard','rapist',
  'tlqkf','qudtls','sibal','shibal','ssibal','byungshin','jiral','jonna','jot'];
const RESERVED = ['운영자', '관리자', '시스템', '고객센터', '공지', 'admin', 'administrator', 'gm', 'system', 'ai'];
const SEP = /[\s_\-.,!?@#$%^&*()[\]{}~+=|\\/:;'"]/g;
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b' };

export function normalizeForFilter(s: string): string {
  return s.normalize('NFC').toLowerCase().replace(SEP, '').replace(/[0134578]/g, (d) => LEET[d] ?? d);
}
export function containsBadWord(raw: string): boolean {
  const n = normalizeForFilter(raw);
  const digitsGone = raw.normalize('NFC').toLowerCase().replace(SEP, '').replace(/[0-9]/g, '');
  return BAD_WORDS.some((w) => n.includes(w) || digitsGone.includes(w));
}

export function validateName(raw: string, min = 2, max = 10): { ok: boolean; reason?: string } {
  const v = raw.trim().normalize('NFC');
  if (v.length < min || v.length > max) return { ok: false, reason: `${min}~${max}자로 정해 주세요` };
  if (!/^[가-힣a-zA-Z0-9_ ]+$/.test(v)) return { ok: false, reason: '한글·영문·숫자·_만 쓸 수 있어요' };
  if (containsBadWord(v)) return { ok: false, reason: '사용할 수 없는 표현이 포함돼 있어요' };
  if (RESERVED.includes(v.toLowerCase().replace(/\s/g, ''))) return { ok: false, reason: '사용할 수 없는 이름이에요' };
  return { ok: true };
}
