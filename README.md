# 진로 나침반 (Career Compass)

중·고등학생과 대학생·취준생을 위한 **무료 진로·적성 진단 + 학과·직무 탐색 + 현실 Q&A + 1만 원 정밀 진로 리포트** 정적 웹사이트.
서버·DB·로그인·유료 API 없이 HTML/CSS/JS만으로 동작하며 GitHub Pages에 배포됩니다.

- 라이브: https://eocntkfkd1-sudo.github.io/career-compass/

## 파일 구성
- `index.html` — 헤더/트랙 전환, 히어로, `#quiz`(RIASEC 12문항 진단), `#explore`(학과 20 / 직무 18 탐색 + 모달), `#qna`(중·고등 8 + 대학·취준 8), `#report`(1만 원 정밀 리포트: 비교표·6챕터 목차·신청서 준비 폼), 푸터
- `about.html`, `privacy.html` — 서비스 소개 / 개인정보 처리방침(최소수집·즉시 파기·비식별 통계·만 14세 이상)
- `assets/styles.css` — 디자인 시스템(White/#F8FAFC/#0F172A/#2563EB/#E2E8F0, Pretendard CDN)
- `assets/data-core.js` — RIASEC 유형·15조합 해석·트랙별 문항 12개씩·추천 로직
- `assets/data-explore.js` — 탐색 카드 20+18개, Q&A 16선
- `assets/app.js` — 트랙 전환(localStorage), 진단 진행/채점/SVG 레이더·막대, 결과 텍스트 복사, 탐색 검색·필터·모달, 아코디언, 신청서 검증·mailto 생성
- `robots.txt`, `sitemap.xml`, `assets/favicon.svg`, `assets/og-image.png`

## 정직한 운영 원칙
- 가짜 후기·가짜 상담사 프로필·보장 합격률/연봉 수치 없음.
- 무료 진단은 브라우저(localStorage)에만 저장, 서버 전송 없음.
- 1만 원 정밀 리포트: 정적 사이트 서버에 입력값·성적표를 저장하지 않고, 메일 앱에서 `eocntkfkd1@gmail.com`으로 발송. 실명·학교명 미수집(닉네임 선택 + 권역/학교 유형만), 만 14세 이상 전용, 식별 정보는 발송 후 즉시 파기, 비식별 통계는 별도 선택 동의([통계 활용 동의: Y/N]).

## Google AdSense 붙이는 방법 (승인 후)
1. `index.html`·`about.html`·`privacy.html`의 `<head>`에 있는 AdSense 주석을 풀어 `ca-pub-...` 게시자 ID를 넣습니다.
2. 광고를 넣을 위치(예: `#explore` 카드 아래, `#qna` 아래)에 `<ins class="adsbygoogle">` 슬롯을 추가합니다.
3. `privacy.html`의 “쿠키 및 자동 수집 정보” 항목에 광고 쿠키 안내를 갱신합니다.

## 로컬 확인
정적 파일이므로 `python3 -m http.server 8000` 후 `http://localhost:8000/`에서 확인합니다.
