// Molar 3D feito só com código (Three.js), inspirado na foto de referência de um molar realista:
// coroa larga com quatro cúspides e sulcos no topo, colo mais estreito e duas raízes que afinam
// até a ponta. A forma é uma única superfície contínua (campo de distância + marching cubes),
// então coroa e raízes se fundem suavemente, como num dente de verdade.
import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ---------- Funções de distância (SDF) ----------
function ellipsoid(px, py, pz, cx, cy, cz, rx, ry, rz) {
  const x = (px - cx) / rx, y = (py - cy) / ry, z = (pz - cz) / rz;
  const k0 = Math.hypot(x, y, z);
  const k1 = Math.hypot(x / rx, y / ry, z / rz);
  return k1 === 0 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
}
function sphere(px, py, pz, cx, cy, cz, r) {
  return Math.hypot(px - cx, py - cy, pz - cz) - r;
}
// Cone arredondado entre dois pontos (raiz que afina)
function roundCone(px, py, pz, a, b, r1, r2) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const l2 = bax * bax + bay * bay + baz * baz;
  const rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const pax = px - a[0], pay = py - a[1], paz = pz - a[2];
  const y = pax * bax + pay * bay + paz * baz;
  const z = y - l2;
  const cx = pax * l2 - bax * y, cy = pay * l2 - bay * y, cz = paz * l2 - baz * y;
  const x2 = cx * cx + cy * cy + cz * cz;
  const y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}
function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
function smax(a, b, k) { return -smin(-a, -b, k); }

// Molar: y para cima. Coroa no topo (y ~ 0.2 a 1.0), raízes até y ~ -1.15
function molarSDF(x, y, z) {
  // corpo da coroa, levemente mais largo no sentido x
  let d = ellipsoid(x, y, z, 0, 0.42, 0, 0.8, 0.58, 0.7);
  // quatro cúspides
  d = smin(d, sphere(x, y, z, 0.38, 0.72, 0.3, 0.34), 0.25);
  d = smin(d, sphere(x, y, z, -0.38, 0.72, 0.3, 0.33), 0.25);
  d = smin(d, sphere(x, y, z, 0.38, 0.7, -0.3, 0.33), 0.25);
  d = smin(d, sphere(x, y, z, -0.36, 0.68, -0.3, 0.32), 0.25);
  // colo (cintura logo abaixo da coroa)
  d = smin(d, ellipsoid(x, y, z, 0, 0.0, 0, 0.6, 0.3, 0.5), 0.2);
  // duas raízes, afastando um pouco e curvando para dentro na ponta
  d = smin(d, roundCone(x, y, z, [0.32, 0.0, 0.0], [0.42, -0.55, 0.02], 0.34, 0.22), 0.2);
  d = smin(d, roundCone(x, y, z, [0.42, -0.55, 0.02], [0.3, -1.12, 0.05], 0.22, 0.07), 0.12);
  d = smin(d, roundCone(x, y, z, [-0.32, 0.0, 0.0], [-0.42, -0.55, -0.02], 0.34, 0.22), 0.2);
  d = smin(d, roundCone(x, y, z, [-0.42, -0.55, -0.02], [-0.3, -1.12, -0.05], 0.22, 0.07), 0.12);
  // fossa central e sulcos em cruz no topo
  d = smax(d, -sphere(x, y, z, 0, 1.08, 0, 0.3), 0.12);
  d = smax(d, -ellipsoid(x, y, z, 0, 0.98, 0, 0.62, 0.12, 0.06), 0.08);
  d = smax(d, -ellipsoid(x, y, z, 0, 0.98, 0, 0.06, 0.12, 0.5), 0.08);
  // furca: separa as raízes embaixo
  d = smax(d, -ellipsoid(x, y, z, 0, -0.62, 0, 0.16, 0.42, 0.9), 0.1);
  return d;
}

export function createMolar(material, resolution = 64) {
  const mc = new MarchingCubes(resolution, material, false, false, 90000);
  const S = 1.3; // a grade cobre de -S a S
  const n = mc.size;
  for (let k = 0; k < n; k++) {
    const z = (k / (n - 1)) * 2 * S - S;
    for (let j = 0; j < n; j++) {
      const y = (j / (n - 1)) * 2 * S - S;
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * 2 * S - S;
        mc.field[i + j * n + k * n * n] = -molarSDF(x, y, z);
      }
    }
  }
  mc.isolation = 0;
  mc.update();
  // copia para uma geometria fixa (não precisa recalcular a cada quadro)
  const geo = new THREE.BufferGeometry();
  const count = mc.count;
  geo.setAttribute('position', new THREE.BufferAttribute(mc.positionArray.slice(0, count * 3), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(mc.normalArray.slice(0, count * 3), 3));
  geo.scale(S, S, S);
  return new THREE.Mesh(geo, material);
}

function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

const canvas = document.getElementById('tooth3d');

if (canvas && webglOk()) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  // reflexos de estúdio, como na foto de referência
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.25, 6.4);

  // Esmalte: branco marfim, com verniz brilhante
  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xf2ede3,
    roughness: 0.26,
    envMapIntensity: 0.75,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    sheen: 0.5,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color(0xdff6fa),
  });

  const tooth = createMolar(enamel);
  const pivot = new THREE.Group();
  pivot.add(tooth);
  pivot.rotation.set(0.18, -0.4, 0.06);
  scene.add(pivot);

  // Luzes nas cores da marca
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(2.5, 3, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x6fe6ef, 2.4);
  rim.position.set(-3, 1.5, -2.5);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x0b2f7a, 0.5));

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pointerX = 0, pointerY = 0;
  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  // Só anima enquanto o topo está visível
  let visible = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(canvas);

  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    resize();
    const t = clock.getElapsedTime();
    if (!reduce) {
      pivot.rotation.y = -0.4 + t * 0.55 + pointerX * 0.3;
      pivot.rotation.x = 0.18 + Math.sin(t * 0.8) * 0.07 + pointerY * 0.12;
      pivot.position.y = Math.sin(t * 1.3) * 0.1;
    }
    renderer.render(scene, camera);
  }
  frame();

  if (window.gsap && !reduce) {
    gsap.from(pivot.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1.1, ease: 'back.out(1.7)', delay: 0.6 });
  }
} else if (canvas) {
  canvas.remove();
}
