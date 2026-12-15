/**
 * Alfajor 3D de la portada (Three.js).
 * - Arrastrar: lo giras (con inercia).
 * - Mouse: se inclina hacia el puntero.
 * - Scroll: la tapa de arriba se levanta y deja ver el arequipe.
 * Se pausa cuando la portada no está en pantalla y respeta "reducir movimiento".
 */
import {
  NeutralToneMapping, CanvasTexture, Color, DirectionalLight, Group, HemisphereLight,
  LatheGeometry, MathUtils, Mesh, MeshPhysicalMaterial, MeshStandardMaterial,
  PerspectiveCamera, PMREMGenerator, RepeatWrapping, Scene, SRGBColorSpace, Vector2,
  WebGLRenderer, type Material,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const C = {
  cookie: '#e9c99a',
  dulce: '#9a561f',
  choco: '#3a1e12',
  pink: '#f3c6d1',
  sugar: '#fffdf8',
};

/** Perfil redondeado para una galleta (se gira con LatheGeometry). */
function cookieProfile(R = 1.55, h = 0.2, e = 0.16, dome = 0.05) {
  const pts: Vector2[] = [new Vector2(0, -h)];
  pts.push(new Vector2(R - e, -h));
  for (let i = 1; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * Math.PI / 2;
    pts.push(new Vector2(R - e + Math.cos(a) * e, -h + e + Math.sin(a) * e));
  }
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * Math.PI / 2;
    pts.push(new Vector2(R - e + Math.cos(a) * e, h - e + Math.sin(a) * e));
  }
  for (let i = 1; i <= 6; i++) {
    const t = i / 6;
    const x = (R - e) * (1 - t);
    pts.push(new Vector2(x, h + dome * Math.sin(t * Math.PI / 2)));
  }
  return pts;
}

/** Relleno con borde abombado (arequipe que "se sale"). */
function fillingProfile(R = 1.48, h = 0.17, bulge = 0.09) {
  const pts: Vector2[] = [new Vector2(0, -h), new Vector2(R - 0.05, -h)];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const y = -h + t * 2 * h;
    pts.push(new Vector2(R + Math.sin(t * Math.PI) * bulge, y));
  }
  pts.push(new Vector2(R - 0.05, h), new Vector2(0, h));
  return pts;
}

/** Textura de "masa": puntitos dorados para que no se vea plástico. */
function doughTexture(base: string, speck: string, n = 2600) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) {
    g.globalAlpha = Math.random() * 0.35;
    g.fillStyle = Math.random() > 0.5 ? speck : '#fff6e3';
    const r = Math.random() * 2.2;
    g.beginPath();
    g.arc(Math.random() * 512, Math.random() * 512, r, 0, Math.PI * 2);
    g.fill();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(3, 2);
  return t;
}

type Variant = 'clasico' | 'choco' | 'pink' | 'limon';

function makeAlfajor(variant: Variant, mats: Record<string, Material>) {
  const g = new Group();
  const cookieGeo = new LatheGeometry(cookieProfile(), 72);
  const cookieMat =
    variant === 'choco' ? mats.choco : variant === 'pink' ? mats.pink : variant === 'limon' ? mats.sugar : mats.cookie;

  const top = new Group();
  const bot = new Group();
  const topMesh = new Mesh(cookieGeo, cookieMat);
  const botMesh = new Mesh(cookieGeo, variant === 'clasico' ? mats.cookie : cookieMat);
  botMesh.rotation.x = Math.PI; // la de abajo con la cúpula hacia abajo
  top.add(topMesh);
  bot.add(botMesh);
  top.position.y = 0.37;
  bot.position.y = -0.37;

  const filling = new Mesh(new LatheGeometry(fillingProfile(), 72), mats.dulce);

  g.add(bot, filling, top);

  return { root: g, top, bot, filling };
}

export function initHero() {
  const section = document.querySelector<HTMLElement>('[data-hero]');
  const canvas = section?.querySelector<HTMLCanvasElement>('[data-hero-canvas]');
  if (!section || !canvas) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Progreso del scroll (0 → 1) mientras la portada está "pegada"
  const progress = () => {
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - innerHeight;
    return MathUtils.clamp(-r.top / Math.max(total, 1), 0, 1);
  };
  const setP = () => section.style.setProperty('--p', progress().toFixed(4));
  addEventListener('scroll', setP, { passive: true });
  setP();

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    section.classList.add('no-webgl');
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.4, 10);

  scene.add(new HemisphereLight('#fff6e8', '#e9d3a6', 1.1));
  const key = new DirectionalLight('#fff0d6', 2.4);
  key.position.set(3, 5, 4);
  const rim = new DirectionalLight('#bcd6e8', 1.6);
  rim.position.set(-4, 2, -3);
  scene.add(key, rim);

  const mats: Record<string, Material> = {
    cookie: new MeshPhysicalMaterial({ map: doughTexture(C.cookie, '#c08f55', 3200), roughness: 0.7, sheen: 0.6, sheenColor: new Color('#fff3df'), sheenRoughness: 0.5 }),
    dulce: new MeshPhysicalMaterial({ color: new Color(C.dulce), roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 0.25 }),
    choco: new MeshPhysicalMaterial({ color: C.choco, roughness: 0.32, clearcoat: 0.5 }),
    pink: new MeshPhysicalMaterial({ color: C.pink, roughness: 0.45, clearcoat: 0.3 }),
    sugar: new MeshStandardMaterial({ map: doughTexture('#fbf3e2', '#f6e6a6', 5000), roughness: 1 }),
  };

  // Alfajor protagonista
  const hero = makeAlfajor('clasico', mats);
  const spin = new Group(); // giro por arrastre
  spin.add(hero.root);
  const stage = new Group(); // inclinación por mouse + posición
  stage.add(spin);
  scene.add(stage);

  // Mini alfajores flotando alrededor
  const variants: Variant[] = ['choco', 'pink', 'limon', 'clasico', 'choco', 'pink'];
  const minis = variants.map((v, i) => {
    const a = makeAlfajor(v, mats);
    const s = 0.3 + (i % 3) * 0.05;
    a.root.scale.setScalar(s);
    const spots = [[5.0, 1.9, -1.5], [-4.7, 2.3, -2], [-5.2, -1.7, -1], [2.4, 3.1, -3.5], [5.5, -2.1, -2.5], [-2.2, -3.4, -4]];
    const [x, y, z] = spots[i];
    const base = { x, y, z };
    a.root.position.set(base.x, base.y, base.z);
    a.root.rotation.set(Math.random() * 2, Math.random() * 2, 0);
    scene.add(a.root);
    return { ...a, base, speed: 0.4 + Math.random() * 0.5, phase: Math.random() * 6 };
  });

  // Tamaño / responsive
  let mobile = false;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    mobile = camera.aspect < 0.9;
    camera.position.z = mobile ? 13.5 : 10;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Interacción: arrastrar para girar
  const drag = { active: false, x: 0, y: 0, vx: 0, vy: 0 };
  const rot = { x: 0.62, y: 0 };
  const pointer = { x: 0, y: 0 };
  canvas.addEventListener('pointerdown', (e) => {
    drag.active = true; drag.x = e.clientX; drag.y = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (!drag.active) return;
    drag.vy = (e.clientX - drag.x) * 0.012;
    drag.vx = (e.clientY - drag.y) * 0.008;
    rot.y += drag.vy; rot.x += drag.vx;
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const end = () => { drag.active = false; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => { pointer.x = 0; pointer.y = 0; });

  // Bucle
  let running = false;
  let raf = 0;
  let t0 = performance.now();
  let smoothP = 0;

  const frame = (now: number) => {
    const dt = Math.min((now - t0) / 1000, 0.05);
    t0 = now;
    const t = now / 1000;
    const p = progress();
    smoothP += (p - smoothP) * Math.min(dt * 6, 1);
    const e = MathUtils.smootherstep(smoothP, 0, 1);

    // inercia del arrastre + giro lento en reposo
    if (!drag.active) {
      rot.y += drag.vy; rot.x += drag.vx;
      drag.vy *= 0.94; drag.vx *= 0.9;
      rot.y += dt * 0.25 * (1 - e * 0.8);
      rot.x += (0.62 + e * 0.15 - rot.x) * Math.min(dt * 2, 1);
    }
    rot.x = MathUtils.clamp(rot.x, -0.2, 1.3);
    spin.rotation.set(rot.x, rot.y, 0);

    stage.rotation.x += (pointer.y * 0.18 - stage.rotation.x) * Math.min(dt * 4, 1);
    stage.rotation.z += (-pointer.x * 0.12 - stage.rotation.z) * Math.min(dt * 4, 1);
    stage.position.y = (mobile ? -0.2 : -0.35) + Math.sin(t * 1.3) * 0.08 + e * 0.3;
    stage.scale.setScalar((mobile ? 0.78 : 0.82) + e * 0.22);

    // Apertura por scroll
    hero.top.position.y = 0.37 + e * 1.55;
    hero.top.position.x = e * 0.55;
    hero.top.rotation.z = e * 0.35;
    hero.top.rotation.x = -e * 0.5;
    hero.bot.position.y = -0.37 - e * 0.3;
    hero.filling.rotation.y = t * 0.1;

    minis.forEach((m, i) => {
      const spread = 1 + e * 0.9;
      m.root.visible = !mobile || i < 4;
      m.root.position.x = m.base.x * spread * (mobile ? 0.5 : 1);
      m.root.position.y = m.base.y * spread * (mobile ? 1.7 : 1) + Math.sin(t * m.speed + m.phase) * 0.25;
      m.root.position.z = m.base.z;
      m.root.rotation.x += dt * m.speed * 0.6;
      m.root.rotation.y += dt * m.speed * (i % 2 ? 1 : -1);
      m.top.position.y = 0.37 + Math.max(0, Math.sin(t * 1.4 + m.phase)) * 0.25 * e;
    });

    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (running || reduced) return;
    running = true; t0 = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0 }).observe(section);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  if (reduced) {
    frame(performance.now());
    addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
  }

  // Para pruebas/capturas: window.__hero.render(p)
  (window as any).__hero = { render: () => frame(performance.now()), stop };
}
