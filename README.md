# 임수혁의 학기 노트

학기마다 들은 과목을 정리해서, 강의가 어떤 흐름으로 이어지는지 보이게 모아 두는 사이트입니다.
Vanilla JS로만 만들었고, 서버나 빌드 도구는 필요 없습니다.

## 폴더 구조

```
content/<학기>/semester.json            학기 이름과 소개
content/<학기>/<과목>/course.json       과목 정보와 강의 흐름(flow)
content/<학기>/<과목>/notes/*.md        공개 노트 (front matter의 visibility: public 필수)
private/<학기>/<과목>/notes/            비공개 자료 (git에 안 올라감)
scripts/build-manifest.mjs              목록 파일 생성
```

## 노트 추가하기

1. `content/2026-2/<과목>/notes/`에 md 파일을 넣고, 맨 위에 front matter를 붙입니다.

   ```
   ---
   title: 정규화
   label: lec08
   course: db
   type: 정리본
   order: 8
   tags: [FD, BCNF]
   visibility: public
   summary: 이상 현상, 함수 종속성, 클로저, BCNF 분해
   ---
   ```

2. 강의 흐름에 넣으려면 `course.json`의 `flow`에 노트 id(파일 이름)를 추가합니다.
3. `node scripts/build-manifest.mjs`를 실행합니다.
4. 커밋하고 push하면 GitHub Pages에 반영됩니다.

## 내 컴퓨터에서 보기

```
node scripts/build-manifest.mjs
python -m http.server 8000
```

브라우저에서 http://localhost:8000 을 엽니다. 파일을 더블클릭해서 열면 동작하지 않습니다.

## 공개와 비공개

- 노트 본문의 상대 경로 이미지(`image/lec08/…png`)는 강의 슬라이드 캡처라서 `private/<학기>/<과목>/notes/image/`에 둡니다.
- 내 컴퓨터에서는 `manifest.local.json`이 있어서 그림까지 보이고, 배포본에서는 그 자리에 안내 문구가 나옵니다.
- `content/` 안의 노트에 `visibility: public`이 없으면 목록에서 빠지고 경고가 나옵니다. 비공개 노트는 `private/`에 두세요.
