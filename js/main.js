/* ==========================================================================
   페이지 동작 — config.js 내용을 읽어 화면을 구성합니다.
   내용 수정은 config.js 에서 하세요. 이 파일은 손대지 않아도 됩니다.
   ========================================================================== */
import config from "../config.js";

const $ = (s) => document.querySelector(s);
const filled = (v) => v != null && String(v).trim() !== "";
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const { meta = {}, event = {}, logo = {}, hero = {} } = config;
const hotspots = (config.hotspots || []).filter((h) => h && Array.isArray(h.pos));

/* ---------- 메타 ---------- */
if (meta.title) document.title = meta.title;
if (meta.description) $('meta[name="description"]').content = meta.description;
if (meta.themeColor) $('meta[name="theme-color"]').content = meta.themeColor;

/* ---------- 카운트다운 ---------- */
const start = new Date(event.startDate);
const DAY = 86400000;
const KST = 9 * 3600000; // D-day는 한국 날짜 기준
const kstDay = (t) => Math.floor((t + KST) / DAY);
const pad = (n) => String(n).padStart(2, "0");

/* ---------- 플립 카드 ---------- */
const FLIP_MS = 560; // 윗장 접힘 + 아랫장 펼침 전체 시간 (CSS --flip-t × 2)
const half = (cls, v) => { const d = el("div", `flip__half ${cls}`); d.append(el("span", null, v)); return d; };
function makeDigit(v) {
  const card = el("div", "flip");
  card.append(half("flip__top", v), half("flip__bottom", v));
  card._v = v;
  return card;
}
function setDigit(card, v) {
  if (card._v === v) return;
  const old = card._v;
  card._v = v;
  card.querySelectorAll(".flip__flap-top, .flip__flap-bottom").forEach((n) => n.remove());
  const top = card.querySelector(":scope > .flip__top");
  const bottom = card.querySelector(":scope > .flip__bottom");
  top.firstChild.textContent = v;                       // 뒤에 있는 윗장은 새 숫자
  const flapTop = half("flip__top flip__flap-top", old); // 넘어가는 윗장 = 이전 숫자
  const flapBottom = half("flip__bottom flip__flap-bottom", v); // 내려오는 아랫장 = 새 숫자
  card.append(flapTop, flapBottom);
  clearTimeout(card._t);
  card._t = setTimeout(() => {
    bottom.firstChild.textContent = v;
    flapTop.remove(); flapBottom.remove();
  }, FLIP_MS);
}
const units = {};
document.querySelectorAll(".timer__card[data-unit]").forEach((n) => (units[n.dataset.unit] = n));
function setUnit(k, str) {
  const box = units[k];
  if (!box) return;
  while (box.children.length < str.length) box.prepend(makeDigit("0"));
  while (box.children.length > str.length) box.firstChild.remove();
  [...str].forEach((ch, i) => setDigit(box.children[i], ch));
}
function tick() {
  const now = Date.now();
  let left = isNaN(start) ? 0 : Math.max(0, start.getTime() - now);
  const s = Math.floor(left / 1000);
  setUnit("d", pad(Math.floor(s / 86400)));
  setUnit("h", pad(Math.floor(s / 3600) % 24));
  setUnit("m", pad(Math.floor(s / 60) % 60));
  setUnit("s", pad(s % 60));
  if (isNaN(start)) {
    setTitle(event.titleBefore);
    $("#dday").textContent = "";
    return;
  }
  const dd = kstDay(start.getTime()) - kstDay(now);
  if (start.getTime() > now) {
    setTitle(event.titleBefore);
    $("#dday").textContent = dd > 0 ? `D-${dd}` : "D-DAY";
  } else {
    setTitle(event.titleAfter || event.titleBefore);
    $("#dday").textContent = dd < 0 ? `D+${-dd}` : "D-DAY";
  }
}
// 제목 속 {logo} 자리에 파트너 로고 이미지를 넣음 (event.partnerLogo)
function setTitle(str = "") {
  const box = $("#countTitle");
  if (box._s === str) return;
  box._s = str;
  const parts = str.split("{logo}");
  box.replaceChildren();
  parts.forEach((t, i) => {
    if (i > 0) {
      if (filled(event.partnerLogo)) {
        const img = el("img", "top__partner");
        img.src = event.partnerLogo; img.alt = event.partnerName || "";
        img.addEventListener("load", maskPartner);
        box.append(img);
      } else box.append(event.partnerName || "");
    }
    box.append(t);
  });
}
function maskPartner() {
  const img = $(".top__partner"), crt = $(".crt");
  if (!img || !crt) return;
  const r = img.getBoundingClientRect();
  Object.entries({ "--lx": r.left - 2, "--ly": r.top - 2, "--lw": r.width + 4, "--lh": r.height + 4 })
    .forEach(([k, v]) => crt.style.setProperty(k, `${Math.round(v)}px`));
}
addEventListener("resize", maskPartner);
document.fonts?.ready.then(maskPartner);
tick();
setInterval(tick, 1000);

if (filled(event.subtitle)) $("#subtitle").textContent = event.subtitle;
else $("#subtitle").hidden = true;

/* ---------- 로고 ---------- */
const logoEl = $("#logo");
if (filled(logo.image)) {
  const img = el("img");
  img.src = logo.image;
  img.alt = logo.text || "logo";
  logoEl.append(img);
  logoEl.classList.add("has-img");
} else logoEl.textContent = logo.text || "";
if (filled(logo.url)) {
  logoEl.href = logo.url;
  logoEl.target = "_blank";
  logoEl.rel = "noopener";
}
if (!filled(logo.image) && !filled(logo.text)) logoEl.hidden = true;

/* ---------- 정보 창 ---------- */
const panel = $("#panel");
let lastFocus = null;
function openPanel(i) {
  const h = hotspots[i];
  $("#panelTitle").textContent = h.title || h.label || "";
  const ol = $("#panelLines");
  // 그림 칸 (image 항목이 있으면 표시, 파일이 없으면 빈 네모 + 안내)
  const media = $("#panelMedia");

  media.replaceChildren();
  media.classList.remove("is-empty");

  // 지도 임베드 URL이 있는 경우
  if (filled(h.mapEmbedSrc)) {
    media.hidden = false;

    const iframe = el("iframe");

    iframe.src = h.mapEmbedSrc;
    iframe.title = h.mapTitle || "위치 지도";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.allowFullscreen = true;

    media.append(iframe);

  // 일반 이미지가 있는 경우
  } else if (h.image !== undefined) {
    media.hidden = false;

    const empty = () => {
      media.replaceChildren(
        el("span", null, h.imagePlaceholder || "이미지 준비 중")
      );
      media.classList.add("is-empty");
    };

    if (filled(h.image)) {
      const img = el("img");

      img.alt = h.imageAlt || h.title || "";
      img.onerror = empty;
      img.src = h.image;

      media.append(img);
    } else {
      empty();
    }

  // 둘 다 없는 경우
  } else {
    media.hidden = true;
  }
  $("#panelLines").classList.toggle("is-center", h.align === "center");
  // 글자 한 줄 = 번호 없는 문단, [..] 배열 = 번호 목록 (1. 2. 3.)
  ol.replaceChildren(...(h.lines || []).filter((t) => Array.isArray(t) ? t.some(filled) : t === "" || filled(t)).map((t) => {
    if (!Array.isArray(t)) {
      const para = el("p", "panel__p");
      const href = h.lineLinks?.[t] ?? h.linesLink;

      if (filled(href)) {
        const a = el("a", "panel__textlink", t);
        a.href = href; a.target = "_blank"; a.rel = "noopener";
        para.append(a);
      } else para.textContent = t === "" ? "\u00A0" : t;
      return para;
    }
    const list = el("ol", "panel__list");
    list.append(...t.filter(filled).map((x) => el("li", null, x)));
    return list;
  }));
  const link = $("#panelLink");
  if (filled(h.link)) {
    link.href = h.link;
    link.textContent = h.linkLabel || "바로가기";
    link.hidden = false;
  } else link.hidden = true;
  lastFocus = document.activeElement;
  panel.hidden = false;
  setActive(i);
  $("#panelClose").focus();
}
function closePanel() {
  panel.hidden = true;
  setActive(-1);
  if (lastFocus) lastFocus.focus();
}
$("#panelClose").addEventListener("click", closePanel);
$("#panelDone").addEventListener("click", closePanel);
panel.addEventListener("click", (e) => { if (e.target === panel) closePanel(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) closePanel(); });

/* ---------- 클릭 포인트 + 정보 상자 + 연결선 ---------- */
const NS = "http://www.w3.org/2000/svg";
const svg = $("#leaders");
const spotsEl = $("#spots");
const items = hotspots.map((h, i) => {
  const spot = el("button", "spot");
  spot.type = "button";
  spot.setAttribute("aria-label", `${h.label || h.title} 정보 보기`);
  const tag = el("button", "tag", h.label || h.title || "");
  tag.type = "button";
  const line = document.createElementNS(NS, "line");
  [spot, tag].forEach((b) => b.addEventListener("click", () => openPanel(i)));
  spotsEl.append(spot, tag);
  svg.append(line);
  spot.style.opacity = tag.style.opacity = "0";
  return { spot, tag, line, x: null, y: null, tx: 0, ty: 0 };
});
function setActive(i) {
  items.forEach((it, k) => {
    it.spot.classList.toggle("is-active", k === i);
    it.tag.classList.toggle("is-active", k === i);
  });
}

// 상자가 상단 타이틀·하단 로고와 겹치지 않도록 범위 계산
function bounds() {
  const top = $(".top").getBoundingClientRect().bottom + 10;
  const bottom = $(".bottom").getBoundingClientRect().top - 10;
  return { top, bottom };
}
let B = bounds();
addEventListener("resize", () => (B = bounds()));
setTimeout(() => (B = bounds()), 800); // 글꼴 로드 후 다시 계산
document.fonts && document.fonts.ready.then(() => { B = bounds(); dispatchEvent(new Event("resize")); });

function layout(points, rpx) {
  const w = innerWidth;
  const cx = w / 2;
  const mobile = w < 720;
  const offY = mobile ? 30 : Math.min(70, Math.max(30, innerHeight * 0.06));
  // 상자는 모델 바깥 좌우 열에 배치 (스케치처럼)
  const reach = Math.min(rpx * (mobile ? 0.55 : 0.8), w / 2 - 40);
  const want = points.map((p, i) => {
    const it = items[i];
    // 가운데 근처에서는 좌우가 자꾸 바뀌지 않도록 이전 방향 유지
    if (!it.side || Math.abs(p.x - cx) > rpx * 0.15) it.side = p.x < cx ? -1 : 1;
    const side = it.side;
    const tw = it.tag.offsetWidth, th = it.tag.offsetHeight;
    let tx = side < 0 ? cx - reach - tw : cx + reach;
    tx = Math.max(8, Math.min(w - tw - 8, tx));
    return { i, side, tx, ty: p.y - offY - th / 2, th };
  });
  // 같은 쪽 상자끼리 겹치지 않게 위아래로 밀어냄
  [-1, 1].forEach((side) => {
    const col = want.filter((q) => q.side === side).sort((a, b) => a.ty - b.ty);
    let y = B.top;
    col.forEach((q) => { q.ty = Math.max(q.ty, y); y = q.ty + q.th + 10; });
    let max = B.bottom;
    for (let k = col.length - 1; k >= 0; k--) { const q = col[k]; q.ty = Math.min(q.ty, max - q.th); max = q.ty - 10; }
  });

  want.forEach(({ i, tx, ty }) => {
    const it = items[i];
    const p = points[i];
    const tw = it.tag.offsetWidth, th = it.tag.offsetHeight;
    if (it.x == null) { it.tx = tx; it.ty = ty; }
    it.tx += (tx - it.tx) * 0.1;
    it.ty += (ty - it.ty) * 0.1;
    it.x = p.x; it.y = p.y;

    it.spot.style.transform = `translate(${p.x}px, ${p.y}px)`;
    it.tag.style.transform = `translate(${it.tx}px, ${it.ty}px)`;
    const ex = it.tx + tw / 2 < p.x ? it.tx + tw : it.tx;
    const ey = it.ty + th / 2;
    it.line.setAttribute("x1", p.x); it.line.setAttribute("y1", p.y);
    it.line.setAttribute("x2", ex); it.line.setAttribute("y2", ey);
    const op = p.far ? "0.4" : "1";
    it.spot.style.opacity = it.tag.style.opacity = op;
    it.line.style.opacity = p.far ? "0.3" : "0.9";
  });
}

/* ---------- 3D ---------- */
const loader = $("#loader");
const hint = $("#hint");
const showError = (msg) => {
  loader.classList.add("is-error");
  loader.querySelector("span").textContent = msg;
  $("#loaderPct").textContent = "";
};
let hintTimer = setTimeout(() => hint.classList.add("is-hidden"), 9000);

if (location.protocol === "file:") {
  showError("3D 모델은 로컬 서버에서만 보입니다. 폴더의 '미리보기.command'를 실행해주세요.");
} else if (filled(hero.model)) {
  import("./scene.js")
    .then(({ initHero }) =>
      initHero($("#stage"), {
        ...hero,
        hotspots: hotspots.map((h) => h.pos),
        // 모델은 상단 패널과 하단 로고 사이 빈 공간 가운데에 배치
        // 모바일은 하단 안내 문구 위까지 비워 두어 모델이 조금 위에 오도록 (Figma 비율)
        insets: () => ({ top: $(".top").getBoundingClientRect().bottom, bottom: innerHeight - Math.min($(".bottom").getBoundingClientRect().top, innerWidth < 720 ? $("#hint").getBoundingClientRect().top - 30 : Infinity) }),
      }, {
        onProgress: (p) => ($("#loaderPct").textContent = `${Math.round(p * 100)}%`),
        onReady: () => loader.classList.add("is-done"),
        onInteract: () => { clearTimeout(hintTimer); hint.classList.add("is-hidden"); },
        onFrame: layout,
        onError: () => showError(`3D 모델을 불러오지 못했습니다: ${hero.model}`),
      })
    )
    .catch((err) => {
      console.error(err);
      showError("3D 화면을 불러오지 못했습니다. 인터넷 연결을 확인해주세요.");
    });
} else loader.hidden = true;
