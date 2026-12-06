// 글자수·바이트 세기 — 확인일 2026-12-06.
// 나이스(교육정보시스템) 기준: 한글 1자 3Byte, 영문·숫자 1Byte, 엔터 1Byte (교육부 학생부 기재 Q&A, star.moe.go.kr, 2026-07-13 답변)
// = 줄바꿈을 \n 하나로 맞춘 UTF-8 바이트 수와 같다.
function norm(s) { return String(s).replace(/\r\n?/g, '\n'); }
function chars(s) { return Array.from(s).length; }                          // 코드포인트 단위(이모지 1자)
function count(text) {
  var s = norm(text), noNl = s.replace(/\n/g, '');
  var b2 = 0; Array.from(s).forEach(function (c) { b2 += c.charCodeAt(0) < 128 ? 1 : 2; });
  return {
    withSpace: chars(noNl),                                                 // 공백 포함(줄바꿈 제외, 한글·워드 방식)
    withSpaceNl: chars(s),                                                  // 공백·줄바꿈 모두 포함
    noSpace: chars(s.replace(/\s/g, '')),                                   // 공백·줄바꿈 제외
    words: (s.trim().match(/\S+/g) || []).length,
    lines: s ? s.split('\n').length : 0,
    neis: new TextEncoder().encode(s).length,                               // 나이스·UTF-8: 한글 3, 영문 1, 엔터 1
    b2: b2                                                                   // 한글 2바이트 방식(EUC-KR식, 엔터 1)
  };
}
if (typeof module !== 'undefined') module.exports = { count: count };

// 검증: node count.js
if (typeof require !== 'undefined' && require.main === module) {
  var a = require('assert'), r;
  r = count('가나다'); a.strictEqual(r.neis, 9); a.strictEqual(r.b2, 6); a.strictEqual(r.withSpace, 3);
  r = count('abc 123'); a.strictEqual(r.neis, 7); a.strictEqual(r.noSpace, 6); a.strictEqual(r.words, 2);
  r = count('가\n나'); a.strictEqual(r.neis, 7);  // 한글 3+3, 엔터 1 (공식 기준)
  a.strictEqual(count('가\r\n나').neis, 7);        // 윈도 줄바꿈도 엔터 1로
  a.strictEqual(r.withSpace, 2); a.strictEqual(r.withSpaceNl, 3); a.strictEqual(r.lines, 2);
  r = count('저는 성실합니다.'); a.strictEqual(r.withSpace, 9); a.strictEqual(r.noSpace, 8); a.strictEqual(r.neis, 23); a.strictEqual(r.b2, 16); // 한글 7자·공백·마침표
  a.strictEqual(count('😀').withSpace, 1);
  a.strictEqual(count('').lines, 0); a.strictEqual(count('').words, 0);
  // 나이스 500자 한도 = 1,500Byte → 한글만 500자면 꽉 참
  a.strictEqual(count('가'.repeat(500)).neis, 1500);
  console.log('ok 글자수 검증 통과');
}
