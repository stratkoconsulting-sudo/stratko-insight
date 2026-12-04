# GLOBAL INSIGHT 웹사이트

국가(Country)·기업(Company) 비즈니스 인텔리전스를 무료로 제공하는 정적 웹사이트. GitHub Pages로 호스팅한다.

## 폴더 구조

```
index.html            홈 (Country·Company·리포트·뉴스레터)
about.html            소개, 데이터 원칙, 면책, 개인정보 처리방침
assets/style.css      디자인 (블루 톤)
assets/app.js         data/*.json 을 읽어 화면을 그림
data/countries.json   국가 지표 (원본)
data/companies.json   기업 실적 (원본)
data/reports.json     리포트 목록
data/*.csv            내려받기용 (scripts/build_csv.py 로 생성)
reports/<id>.md       리포트 본문 (마크다운)
reports/view.html     리포트 보기 화면 (?id=<id>)
scripts/build_csv.py  JSON → CSV 변환
scripts/publish_bi.py BI 게시 표시 글 → data/bi-reports.json, 그래프 → data/bi-infographics.json
assets/ig.js          Infographic 막대그래프 그리기
reports/infographic.html  Infographic 보기 화면 (?id=bi-ix-<id>)
```

## 게시 (처음 한 번)

1. GitHub에서 새 저장소를 만든다.
2. 이 폴더의 파일을 모두 올린다.
3. 저장소 Settings → Pages → Source: `Deploy from a branch`, Branch: `main` / `(root)` → Save.
4. 1~2분 뒤 주소로 접속해 확인한다.

## 콘텐츠 추가·갱신

- **국가·기업 수치 갱신**: `data/countries.json` 또는 `data/companies.json` 수정 → `python scripts/build_csv.py` → 커밋.
- **리포트 발행**: `reports/<id>.md` 작성 → `data/reports.json`에 항목 추가(`status: "published"`) → 커밋.
- 커밋하면 GitHub Pages가 자동으로 다시 게시한다.
- **Business Intelligence 보고서 게시**: BI 보고서 화면에서 '사이트 게시'로 표시 → 사용자가 Claude에게 "게시해줘" 요청 → Claude가 표시된 글(BI 저장소 `_k='pb'` 문서)을 받아 `python3 scripts/publish_bi.py <파일>` 실행 → `data/bi-reports.json` 커밋. 표시를 해제한 글은 다음 게시 때 사이트에서 빠진다. 자동 게시는 하지 않는다.

## 운영 원칙

- 상업적 재배포가 허용된 공개 데이터만 사용하고 출처를 표기한다.
- 광고·판매 없이 비영리로 운영한다. (판매·광고를 시작하면 사업자등록 검토)
- 회사 내부 정보는 사용하지 않는다.

## 남은 작업

- [ ] 수치 원 출처 기준 검증 (`status: "prototype"` → `"verified"`)
- [ ] 뉴스레터 서비스(스티비, Buttondown 등) 연결 후 개인정보 처리방침 갱신
- [ ] 문의 창구 개설
- [ ] (선택) 개인 도메인 연결

## 보안 원칙

- 저장소에 비밀번호·토큰·API 키·개인 메일 주소를 올리지 않는다(공개 저장소이며 git 이력에 영구히 남음).
- 모든 페이지에 콘텐츠 보안 정책(CSP)을 두고, 외부 스크립트는 cdnjs에서 무결성 해시(SRI)를 붙여서만 쓴다. 페이지 안 인라인 스크립트는 쓰지 않는다.
- 데이터 파일의 글은 화면에 넣을 때 모두 이스케이프하고, 리포트 마크다운은 DOMPurify로 거른다(이미지·폼·스타일 금지, https 링크만).
- 회원 가입창은 열람 안내용이며 보안 잠금이 아니다. 데이터 파일은 주소로 직접 열 수 있으므로 공개해도 되는 자료만 올린다.
- 게시는 사용자가 요청할 때만 Claude가 검증 스크립트(scripts/publish_bi.py)를 거쳐 커밋한다. BI 화면에서 GitHub로 직접 올리는 방식(토큰 저장)은 쓰지 않는다.
