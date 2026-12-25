/* ==========================================================================
   UNIJAM — 사이트 설정 파일
   --------------------------------------------------------------------------
   ✔ 글, 날짜, 클릭 포인트, 로고, 3D 모델은 전부 이 파일 하나에서 바꿉니다.
   ✔ 새 에셋은 assets/ 폴더에 넣고 아래에 경로만 적어주세요.
       - 3D 모델(.glb) → assets/models/
       - 로고·이미지 → assets/images/
   ✔ [ ] 로 감싼 글은 임시 문구입니다. 실제 내용으로 바꿔주세요.
   ========================================================================== */

const VENUE_ADDRESS = "서울특별시 서초구 사평대로57길 44";

const VENUE_MAP_EMBED_SRC =
  `https://www.google.com/maps?q=${encodeURIComponent(VENUE_ADDRESS)}&hl=ko&z=17&output=embed`;

export default {
  meta: {
    title: "제5회 UNIJAM",
    description: "제5회 UNIJAM",
    themeColor: "#000000",
  },

  /* ---------- 상단: 카운트다운 ---------- */
  event: {
    titleBefore: "제5회 UNIJAM with {logo} 개최까지", // D-day 앞 문구 ({logo} = 파트너 로고 자리)
    titleAfter: "제5회 UNIJAM with {logo} 진행 중",   // 시작 후 표시 문구
    partnerLogo: "assets/images/com2us-logo-white.svg", // 하양 컴투스 로고 (원본: assets/컴투스 로고.svg)
    partnerName: "컴투스",
    // 개최 일시 (한국 시간). 이 값을 기준으로 D-day를 셉니다.
    startDate: "2027-01-22T10:00:00+09:00", // 2027.01.22(금) 개최 확정 · 시작 시각 10:00은 임시
    subtitle: "",   // 타이머 아래 작은 문구 (비우면 숨김)
  },

  /* ---------- 하단: 로고 ----------
     image에 파일 경로를 넣으면 이미지 로고, 비우면 text로 표시됩니다. */
  logo: {
    image: "assets/images/unidev-logo-white.png", // 하양 로고 (원본: assets/UNIDEV_Logo.png)
    text: "UNIDEV",
    url: "https://www.unidev.kr/",   // 로고 클릭 시 이동할 링크 (비우면 링크 없음)
  },

  /* ---------- 가운데: 3D 모델 ---------- */
  hero: {
    model: "assets/models/1206.glb",
    color: "#44ffaa",
    faceOpacity: 0,   
    edgeAngle: 20,
    bloom: 1.0,
    autoRotate: true,
    grid: true,
  },

  /* ---------- 모델 위 클릭 포인트 ----------
     pos: 모델 위 위치. [x, y, z] 각각 -1 ~ 1
          (x: 왼쪽 -1 ↔ 오른쪽 1, y: 바닥 -1 ↔ 꼭대기 1, z: 뒤 -1 ↔ 앞 1)
     label: 포인트 옆 상자에 항상 보이는 짧은 글
     title / lines: 포인트를 누르면 뜨는 창의 제목과 내용
          "글자" = 번호 없는 한 줄,  ["가", "나"] = 번호 목록(1. 2.)
     image: 창 안 그림 칸 (지도 등) · align: "center"면 글 가운데 정렬 · linesLink: 글에 거는 링크
     link / linkLabel: 창 아래 버튼 (비우면 숨김)
     개수는 자유롭게 늘리거나 줄일 수 있습니다. */
  hotspots: [
    {
      pos: [-1, 1, 1],
      label: "ABOUT",
      title: "UNIJAM 이란?",
      lines: [
        "UNIJAM은 2박 3일간 진행되는 게임잼입니다. 현장에서 주어지는 주제에 따라 참가자들은 팀빌딩부터 시작하여, 플레이 가능한 게임을 처음부터 만들어 완성하게 됩니다. ",
        "",
        "[주최 / 주관]",
        "UNIDEV",
        "> INSTAGRAM",
        "",
        "[후원사]",
        "Com2uS, 게임문화재단",
      ],
      lineLinks: {
        "> INSTAGRAM": "https://www.instagram.com/unidev.official/",
      },
    },
    {
      pos: [1, 0.25, 1],
      label: "SCHEDULE",
      title: "일정",
      lines: [
        "2027.01.22(금) - 01.24(일)",
        "DAY 1 · 01.22(금) 14:00 | 개회식 · 주제 발표",
        "DAY 2 · 01.23(토) | 팀별 개발 진행",
        "DAY 3 · 01.24(일) 14:00 | 시연 · 시상",
      ],
    },
    {
      pos: [-1, -0.85, 1],
      label: "PLACE",
      title: "장소",
      mapEmbedSrc: VENUE_MAP_EMBED_SRC,
      mapTitle: "올댓마인드 신논현 위치 지도",
      align: "center",
      lines: [
        "올댓마인드 신논현",
        `${VENUE_ADDRESS}, 2~3층`,
      ],
      linesLink: `https://map.naver.com/p/search/${encodeURIComponent(VENUE_ADDRESS)}`,
    },
    {
      pos: [0.6, -0.7, 1],
      label: "APPLY",
      title: "참가 신청",
      lines: [["[모집 기간]\n2026.12.26 ~ 2027.01.02", 
        "[참가 대상]\nUNIDEV 활동회원 중 행사 시작일(2027.1.22) 기준 비현직자", 
        "[팀 구성 방법]\n당일 공개되는 주제에 맞춰 기획자가 아이디어를 제시하고, 그 아이디어로 팀원을 모집해 팀을 구성합니다."]
      ],
      link: "",
      linkLabel: "신청하기",
    },
  ],
};
