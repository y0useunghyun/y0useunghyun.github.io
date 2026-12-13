# y0useunghyun.github.io

유승현이 손으로 쓴 사이트. https://y0useunghyun.github.io/

## 페이지

- `index.html` 첫 화면. 소개글, 더보기
- `work.html` 만든 사이트 목록
- `photo.html` 사진. 한 장(엽서 크기, 누르면 다음)·전부(누르면 크게). 파일은 `photo/YYMMDD/NN.webp`
- `me.html` 유승현 그는 누구인가. 누르면 한 문장씩

## 약속

1. 태그는 모양이 아니라 역할로 고른다. 모양은 CSS가 맡는다.
2. 이동은 a, 동작은 button.
3. div와 span은 맞는 태그가 없을 때만 쓴다.
4. 제목은 h1부터 단계를 건너뛰지 않는다.
5. CSS를 꺼도 순서대로 읽히고 쓸 수 있어야 한다.
6. HTML과 CSS만 쓴다. 목록은 한 줄씩 직접 쓴다.
   - 예외: 첫 화면 더보기를 펼치면 화면 내리기, 유승현 페이지 클릭하면 한 문장씩 (script 몇 줄). HTML만으로는 안 돼서.
   - 예외: 사진 페이지 한 장/전부 바꾸기, 다음 사진, 크게 보기 (script 몇 줄).
   - 예외: Adobe Fonts 글꼴(jjjgothic) 불러오기 script. 한글 글꼴은 Adobe가 스크립트로만 보내서.
7. 코드에 주석을 달지 않는다. 설명은 md에. 하위 폴더(random)에서 뺀 주석은 각 폴더 README.md에 있다.

## 업데이트 일자

처음엔 안 보인다. 첫 화면 더보기를 끝까지 열어 이메일이 나온 뒤 「...더보기」를 한 번 더 누르면 한 줄(`footer`)이 나온다: 왼쪽 「업데이트 날짜」(누르면 아래로 업데이트 표가 펼쳐짐), 오른쪽 끝 「위로」(맨 위로). 사이트를 고치면 ① summary 속 `time`의 datetime(YYYY-MM-DD)과 글자(YYYY.MM.DD)를 바꾸고 ② 표 `tbody` 맨 위에 그날 `tr` 한 줄(같은 날이면 그 줄에 덧붙임).

## 새 사이트 추가

`work.html` 표 `tbody` 끝에 `tr` 한 줄. 번호는 이어서 직접 적는다.

## 새 사진 추가

`photo/YYMMDD/`에 1600px webp(EXIF 지움)를 넣고, `photo.html` 목록 맨 위에 `li` 한 줄씩.

