# 제 5회 UNIJAM 웹사이트

모바일·데스크탑 반응형 한 화면 사이트입니다. 상단 D-day 카운트다운, 가운데 3D 와이어프레임 모델과 클릭 포인트, 하단 로고로 구성됩니다.
**날짜, 문구, 클릭 포인트 내용, 로고, 3D 모델은 전부 `config.js` 한 파일에서 바꿉니다.**

## 자주 바꾸는 것
- 개최 일시(D-day 기준): `event.startDate`
- 상단 문구 / "with ..." 문구: `event.titleBefore`, `event.subtitle`
- 클릭 포인트: `hotspots` 목록. `pos`로 모델 위 위치, `label`은 상자 글, `title`·`lines`는 눌렀을 때 뜨는 창 내용
- 로고 이미지: `assets/images/`에 넣고 `logo.image`에 경로 입력

## 미리보기
- `미리보기.command` 를 더블클릭 → 브라우저가 자동으로 열립니다.
  - 처음에 "확인되지 않은 개발자" 경고가 뜨면: 파일 우클릭 → 열기.
  - 실행 권한 오류가 나면 터미널에서 한 번만: `chmod +x 미리보기.command`
- `index.html` 을 그냥 더블클릭하면 3D 모델이 안 보입니다. (브라우저 보안상 로컬 서버가 필요)

## 에셋 추가 / 교체
| 종류 | 넣을 폴더 | config.js 에서 바꿀 곳 |
|---|---|---|
| 3D 모델 (.glb) | `assets/models/` | `hero.model` |
| 로고·이미지 | `assets/images/` | `logo.image` |

- 같은 파일 이름으로 덮어쓰면 config 수정 없이 바로 바뀝니다. (브라우저 새로고침: Cmd+Shift+R)
- 색·글꼴은 `css/style.css` 맨 위 `:root` 변수에서 바꿉니다. (글꼴: VT323 + Galmuri11)

## 파일 구조
```
index.html        페이지 뼈대
config.js         ← 내용·에셋 경로 (여기만 수정)
css/style.css     디자인 (레트로 터미널, 720px 기준 모바일/데스크탑)
js/main.js        카운트다운, 클릭 포인트, 정보 창
js/scene.js       3D 모델 렌더링 (네온 와이어프레임 + 빛 번짐)
assets/           에셋 폴더
  models/1206.glb
  legacy/1206_GLB.html   (기존 단독 뷰어, 참고용)
```

## 배포
정적 사이트라 폴더 그대로 GitHub Pages, Netlify, Vercel 등에 올리면 됩니다.
3D 라이브러리(three.js)와 글꼴은 CDN에서 불러오므로 인터넷 연결이 필요합니다.
