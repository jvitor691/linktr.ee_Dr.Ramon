// Dente 3D feito só com código (Three.js): coroa com cúspides e duas raízes,
// inspirado no dente do logo RM. Gira devagar e segue levemente o dedo/mouse.
import * as THREE from 'three';

const canvas = document.getElementById('tooth3d');

function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

if (canvas && webglOk()) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0.2, 6.2);

  // Material: esmalte branco com verniz
  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xf7fbff,
    roughness: 0.28,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    sheen: 0.4,
    sheenColor: new THREE.Color(0xbfe9ef),
  });

  const tooth = new THREE.Group();

  // Coroa: esfera achatada com quatro cúspides na face de cima
  const crown = new THREE.SphereGeometry(1, 72, 54);
  const p = crown.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.x *= 1.08; v.z *= 0.92; v.y *= 0.78;
    if (v.y > 0) {
      const cusps = Math.cos(v.x * Math.PI * 1.05) * Math.cos(v.z * Math.PI * 1.1);
      v.y = v.y * 0.82 + 0.16 * Math.max(cusps, -0.4) * Math.min(1, v.y * 2.2);
    } else {
      v.y *= 0.9; // colo do dente
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  crown.computeVertexNormals();
  tooth.add(new THREE.Mesh(crown, enamel));

  // Raízes: perfis torneados (lathe), afinando até a ponta
  const rootProfile = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    rootProfile.push(new THREE.Vector2(0.42 * Math.pow(1 - t, 0.75) + 0.02, -t * 1.45));
  }
  const rootGeo = new THREE.LatheGeometry(rootProfile, 40);
  [-1, 1].forEach((side) => {
    const root = new THREE.Mesh(rootGeo, enamel);
    root.position.set(0.44 * side, -0.32, 0);
    root.rotation.z = 0.16 * side;
    tooth.add(root);
  });

  tooth.rotation.set(0.25, -0.5, 0.08);
  tooth.scale.setScalar(0.92);
  scene.add(tooth);

  // Luzes nas cores da marca
  scene.add(new THREE.HemisphereLight(0xffffff, 0x0b2f7a, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(2.5, 3, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x5fe3ee, 2.2);
  rim.position.set(-3, 1, -2);
  scene.add(rim);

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
      tooth.rotation.y = -0.5 + t * 0.6 + pointerX * 0.3;
      tooth.rotation.x = 0.25 + Math.sin(t * 0.8) * 0.08 + pointerY * 0.15;
      tooth.position.y = Math.sin(t * 1.3) * 0.12;
    }
    renderer.render(scene, camera);
  }
  frame();

  // Entrada suave (usa o GSAP se estiver carregado)
  if (window.gsap && !reduce) {
    gsap.from(tooth.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1.1, ease: 'back.out(1.7)', delay: 0.6 });
  }
} else if (canvas) {
  canvas.remove();
}
