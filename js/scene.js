/* ==========================================================================
   히어로 3D 장면 — GLB 모델을 네온 와이어프레임 + 블룸으로 렌더링
   모델/색/세기는 config.js 의 hero 항목에서 바꿉니다.
   ========================================================================== */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

export function initHero(container, opts = {}, cb = {}) {
  const o = {
    color: "#44ffaa",
    faceOpacity: 0.035,
    edgeAngle: 20,
    bloom: 1,
    autoRotate: true,
    grid: true,
    ...opts,
  };
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BG = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#0a0f0a");

  /* ---------- 렌더러 ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(BG, 1);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = BG;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 10000);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42 * o.bloom, 0.15, 0.4);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------- 카메라 궤도 상태 ---------- */
  const orbit = { theta: 0.6, phi: 1.12, dist: 400, vTheta: 0, vPhi: 0 };
  const target = new THREE.Vector3();
  const size = { w: 1, h: 1 };
  const spots = []; // 클릭 포인트의 3D 위치
  let fitRadius = 100;
  let lastInteract = -Infinity;

  /* ---------- 크기 대응 ---------- */
  function resize() {
    const w = container.clientWidth || innerWidth;
    const h = container.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, w < 720 ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);

    camera.aspect = w / h;
    const ins = o.insets ? o.insets() : { top: 0, bottom: 0 };
    const freeH = Math.max(h * 0.35, h - ins.top - ins.bottom);
    // 화면 비율에 맞춰 모델이 꽉 차도록 거리 계산
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const vfovFree = 2 * Math.atan(Math.tan(vfov / 2) * freeH / h);
    const portrait = h > w;
    const fill = portrait ? 0.84 : 0.9;   // 모바일은 Figma처럼 모델을 작게
    orbit.dist = fitRadius / Math.sin(Math.min(vfovFree, hfov) / 2) / fill;
    if (scene.fog) { scene.fog.near = orbit.dist; scene.fog.far = orbit.dist + fitRadius * 3; }
    camera.setViewOffset(w, h, 0, -(ins.top - ins.bottom) / 2, w, h);
    camera.updateProjectionMatrix();
    size.w = w; size.h = h;
  }
  new ResizeObserver(resize).observe(container);
  addEventListener("resize", resize);

  /* ---------- 모델 로드 ---------- */
  const group = new THREE.Group();
  scene.add(group);
  const color = new THREE.Color(o.color);

  new GLTFLoader().load(
    o.model,
    (gltf) => {
      const root = gltf.scene;
      root.updateMatrixWorld(true);
      const edgeMat = new THREE.LineBasicMaterial({ color });
      const faceMat = new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: o.faceOpacity,
        side: THREE.DoubleSide, depthWrite: false,
      });
      root.traverse((child) => {
        if (!child.isMesh) return;
        const geo = child.geometry.clone().applyMatrix4(child.matrixWorld);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, o.edgeAngle), edgeMat);
        group.add(edges);
        if (o.faceOpacity > 0) group.add(new THREE.Mesh(geo, faceMat));
      });

      // 중심 정렬 + 바닥 그리드
      const box = new THREE.Box3().setFromObject(group);
      const center = box.getCenter(new THREE.Vector3());
      group.position.sub(center);
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      fitRadius = sphere.radius;
      const half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
      // 지정한 위치에서 가장 가까운 모델 꼭짓점에 포인트를 붙임
      const verts = [];
      group.children.forEach((c) => {
        if (!c.isLineSegments) return;
        const a = c.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) verts.push(new THREE.Vector3().fromBufferAttribute(a, i).sub(center));
      });
      (o.hotspots || []).forEach((p) => {
        const [x = 0, y = 0, z = 0] = p || [];
        const want = new THREE.Vector3(x * half.x, y * half.y, z * half.z);
        let best = want, bd = Infinity;
        for (const v of verts) { const d = v.distanceToSquared(want); if (d < bd) { bd = d; best = v; } }
        spots.push(best.clone());
      });
      if (o.grid) {
        // 바닥 격자: 모델 주변은 진하게, 멀어질수록 옅게
        const r = sphere.radius, size = r * 6, div = 40, step = size / div, half = size / 2;
        const C = new THREE.Color(0x46ff78), FAR = new THREE.Color(0x000000);   // 멀면 완전히 사라짐
        const shade = (x, z) => {
          const t = Math.min(1, Math.hypot(x, z) / (r * 1.8));      // 0 = 모델 중심, 1 = 바깥(안 보임)
          const k = Math.pow(1 - t, 2.2);
          return FAR.clone().lerp(C, k * 0.6);
        };
        const pos = [], col = [], seg = 30;
        for (let i = 0; i <= div; i++) {
          const a = -half + i * step;
          for (let s2 = 0; s2 < seg; s2++) {
            const b0 = -half + (size * s2) / seg, b1 = -half + (size * (s2 + 1)) / seg;
            for (const [x0, z0, x1, z1] of [[a, b0, a, b1], [b0, a, b1, a]]) {
              const c0 = shade(x0, z0), c1 = shade(x1, z1);
              pos.push(x0, 0, z0, x1, 0, z1); col.push(c0.r, c0.g, c0.b, c1.r, c1.g, c1.b);
            }
          }
        }
        const gg = new THREE.BufferGeometry();
        gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
        const grid = new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }));   // 바닥 불투명도 40%
        grid.position.y = box.min.y - center.y;
        scene.add(grid);
        scene.fog = new THREE.Fog(BG, 1, 2);
        scene.fog.color = BG.clone();
      }
      resize();
      cb.onReady && cb.onReady();
    },
    (e) => { if (e.total && cb.onProgress) cb.onProgress(e.loaded / e.total); },
    (err) => { console.error(err); cb.onError && cb.onError(err); }
  );

  /* ---------- 조작 (드래그 회전) ----------
     touch-action: pan-y 이므로 모바일에서 세로 스와이프는 페이지 스크롤,
     가로 스와이프만 모델 회전에 쓰입니다. 휠 줌은 페이지 스크롤을 막지 않도록 뺐습니다. */
  let drag = null;
  const el = renderer.domElement;
  container.addEventListener("pointerdown", (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, mouse: e.pointerType === "mouse" };
    container.setPointerCapture(e.pointerId);
  });
  container.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    orbit.vTheta = -dx * 0.006;
    orbit.vPhi = -dy * 0.004;
    lastInteract = performance.now();
    cb.onInteract && cb.onInteract();
  });
  const end = (e) => { if (drag && drag.id === e.pointerId) drag = null; };
  container.addEventListener("pointerup", end);
  container.addEventListener("pointercancel", end);


  /* ---------- 화면 밖이면 렌더 중지 (배터리 절약) ---------- */
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(container);

  /* ---------- 루프 ---------- */
  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible || document.hidden) return;

    // 손을 떼면 기다림 없이 바로 자동 회전 재개 (0.4초 동안 부드럽게 속도 회복)
    const ease = Math.min(1, (performance.now() - lastInteract) / 400);
    if (o.autoRotate && !reduceMotion && !drag) orbit.theta += dt * 0.12 * ease;
    orbit.theta += orbit.vTheta;
    orbit.phi = THREE.MathUtils.clamp(orbit.phi + orbit.vPhi, 0.35, 1.5);
    const damp = drag ? 0 : Math.pow(0.004, dt);
    orbit.vTheta *= damp;
    orbit.vPhi *= damp;

    const phi = orbit.phi;
    camera.position.set(
      target.x + orbit.dist * Math.sin(phi) * Math.cos(orbit.theta),
      target.y + orbit.dist * Math.cos(phi),
      target.z + orbit.dist * Math.sin(phi) * Math.sin(orbit.theta)
    );
    camera.lookAt(target);
    composer.render();

    // 클릭 포인트 화면 좌표 계산 → main.js 에서 상자·선 배치
    if (cb.onFrame && spots.length) {
      const camDist = camera.position.length();
      const v = new THREE.Vector3();
      const rpx = fitRadius / camDist * (size.h / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
      cb.onFrame(spots.map((p) => {
        v.copy(p).project(camera);
        return {
          x: (v.x + 1) / 2 * size.w,
          y: (1 - v.y) / 2 * size.h,
          far: camera.position.distanceTo(p) > camDist,
        };
      }), rpx);
    }
  }
  resize();
  tick();
}
