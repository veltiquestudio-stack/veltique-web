// VELTIQUE hero: the "Ventana" mark as a piece of real glass (three.js physical transmission).
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const cv = document.getElementById('glassv');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let gl = null;
try { gl = cv && cv.getContext('webgl2'); } catch (e) {}
if (gl) start();

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas: cv, context: gl, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.25 : 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  // logo geometry, from the 100x100 favicon: top bar + V
  const P = (x, y) => new THREE.Vector2((x - 50) / 25, (50 - y) / 25);
  const bar = new THREE.Shape([P(22, 20), P(78, 20), P(78, 30), P(22, 30)]);
  const vee = new THREE.Shape([P(22, 38), P(35, 38), P(50, 62), P(65, 38), P(78, 38), P(50, 82)]);
  const geo = new THREE.ExtrudeGeometry([bar, vee], { depth: 0.55, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.07, bevelSegments: 8, curveSegments: 4 });
  geo.center();

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.02, transmission: 1, thickness: 1.8, ior: 1.6,
    dispersion: 5, iridescence: 0.55, iridescenceIOR: 1.3, iridescenceThicknessRange: [180, 650],
    attenuationColor: new THREE.Color('#7FE0C8'), attenuationDistance: 7,
    clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.2, specularIntensity: 1
  });
  const mark = new THREE.Mesh(geo, glass);
  const group = new THREE.Group(); group.add(mark); scene.add(group);

  // light sources behind the glass, so the refraction has colour to bend
  const tex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
  })();
  const glow = (col, s, x, y, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: o, depthWrite: false })); m.position.set(x, y, -2.2); scene.add(m); return m; };
  const lights = [glow('#7FE0C8', 4.2, -1.2, 0.5, 0.42), glow('#F3E6CF', 3.6, 1.3, -0.5, 0.34), glow('#9FB8FF', 2.6, 0.3, 1.5, 0.22)];

  // thin studio light bars: sharp bright lines for the glass to bend and split
  const bars = [[-0.9, 0.35, 0.9], [0.15, -0.25, 0.6], [1.05, 0.2, 0.75]].map(([x, r, o]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 7), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, depthWrite: false }));
    m.position.set(x, 0, -1.4); m.rotation.z = r; scene.add(m); return m;
  });
  const fit = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const s = Math.min(1.25, Math.max(0.7, w / 700));
    group.scale.setScalar(s); group.position.y = 0;
  };
  new ResizeObserver(fit).observe(cv); fit();

  let px = 0, py = 0, rx = 0, ry = 0, visible = true;
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);

  const clock = new THREE.Clock();
  const frame = () => {
    const home = !location.hash || location.hash === '#home';
    if (visible && home) {
      const t = clock.getElapsedTime();
      rx += (py * 0.5 - rx) * 0.05; ry += (px * 0.9 - ry) * 0.05;
      group.rotation.set(rx + Math.sin(t * 0.6) * 0.08, ry + Math.sin(t * 0.35) * 0.55, Math.sin(t * 0.5) * 0.04);
      mark.position.y = Math.sin(t * 0.9) * 0.08;
      bars.forEach((b, i) => { b.position.x += Math.sin(t * 0.3 + i * 2) * 0.002; });
      lights[0].position.x = -1.2 + Math.sin(t * 0.4) * 0.6; lights[1].position.y = -0.4 + Math.cos(t * 0.33) * 0.5;
      renderer.render(scene, camera);
    }
    if (!still) requestAnimationFrame(frame);
  };
  renderer.render(scene, camera);
  cv.classList.add('on');
  if (!still) requestAnimationFrame(frame);
}
