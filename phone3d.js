/* =========================================================
   Celular 3D — Só Depois
   Camada fixa: o celular desce pela tela enquanto a página
   rola (como na versão animada) e entra descendo do topo
   ao carregar. A tela espelha o demo do site (contagem,
   barra e bloqueio dos apps).
   ========================================================= */
import * as THREE from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const canvas = document.getElementById('phone3d');
const demoPhone = document.getElementById('demo-phone');
const heroCards = document.querySelector('.hero-cards');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

const demo = {
  count: document.getElementById('demo-count'),
  label: document.getElementById('demo-label'),
  bar: document.getElementById('demo-bar'),
  tiles: Array.prototype.slice.call(document.querySelectorAll('#demo-apps .app'))
};

function fallback() {
  // sem WebGL: volta para o mockup original do site
  if (demoPhone) demoPhone.removeAttribute('hidden');
  const fc = document.querySelector('.fc-phone');
  if (fc) fc.style.setProperty('display', 'block', 'important');
  if (canvas) canvas.remove();
}

/* ================= RENDERIZADOR ================= */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
} catch (err) {
  console.error('WebGL indisponível:', err);
  window.__phone3dError = 'WebGL: ' + String(err && err.message ? err.message : err).slice(0, 50);
  fallback();
  try {
    if (!sessionStorage.getItem('sodepois-3d-retry')) {
      sessionStorage.setItem('sodepois-3d-retry', '1');
      setTimeout(function () { location.reload(); }, 600);
    }
  } catch (e) {}
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
window.addEventListener('pagehide', function () {
  cancelAnimationFrame(rafId);
  try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) {}
});
window.addEventListener('pageshow', function (e) {
  if (e.persisted) location.reload();
});
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
// near/far ajustados para dar precisão de profundidade ao celular
// (evita os pixels tremidos/z-fighting na tela)
const camera = new THREE.PerspectiveCamera(18, 1, 200, 14000);

const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
dirLight.position.set(-0.6, 1, 0.9).normalize().multiplyScalar(2000);
scene.add(dirLight, new THREE.AmbientLight(0xffffff, 0.35));
scene.add(new THREE.HemisphereLight(0xffffff, 0xbdbdc2, 1.0));

/* ================= GEOMETRIA AUXILIAR ================= */
function roundedSlab(w, h, d, r, bevel) {
  const hw = w / 2 - r, hh = h / 2 - r;
  const s = new THREE.Shape();
  s.moveTo(-hw, -h / 2);
  s.lineTo(hw, -h / 2);
  s.absarc(hw, -hh, r, -Math.PI / 2, 0, false);
  s.lineTo(w / 2, hh);
  s.absarc(hw, hh, r, 0, Math.PI / 2, false);
  s.lineTo(-hw, h / 2);
  s.absarc(-hw, hh, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w / 2, -hh);
  s.absarc(-hw, -hh, r, Math.PI, Math.PI * 1.5, false);
  const depth = Math.max(0.5, d - bevel * 2);
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 20
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

function roundedPath(x, cx, cy, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  x.beginPath();
  x.moveTo(cx + r, cy);
  x.arcTo(cx + w, cy, cx + w, cy + h, r);
  x.arcTo(cx + w, cy + h, cx, cy + h, r);
  x.arcTo(cx, cy + h, cx, cy, r);
  x.arcTo(cx, cy, cx + w, cy, r);
  x.closePath();
}

/* ================= TELA DO APP ================= */
const screenCanvas = document.createElement('canvas');
screenCanvas.width = 576;
screenCanvas.height = 1280;
const sctx = screenCanvas.getContext('2d');

function drawLock(x, cx, cy, s, open) {
  x.strokeStyle = '#F6F1E9';
  x.lineWidth = s * 0.16;
  x.lineCap = 'round';
  x.beginPath();
  if (open) {
    x.arc(cx + s * 0.3, cy - s * 0.35, s * 0.38, Math.PI * 1.1, Math.PI * 1.95);
  } else {
    x.moveTo(cx - s * 0.38, cy - s * 0.08);
    x.lineTo(cx - s * 0.38, cy - s * 0.42);
    x.arc(cx, cy - s * 0.42, s * 0.38, Math.PI, 0);
    x.lineTo(cx + s * 0.38, cy - s * 0.08);
  }
  x.stroke();
  roundedPath(x, cx - s * 0.56, cy - s * 0.08, s * 1.12, s * 0.8, s * 0.16);
  x.fillStyle = '#F6F1E9';
  x.fill();
  x.fillStyle = '#0B0B0D';
  x.beginPath();
  x.arc(cx, cy + s * 0.22, s * 0.09, 0, Math.PI * 2);
  x.fill();
  roundedPath(x, cx - s * 0.05, cy + s * 0.22, s * 0.1, s * 0.2, s * 0.05);
  x.fill();
}

function drawMiniLock(x, cx, cy, s) {
  x.fillStyle = '#A69C8F';
  x.strokeStyle = '#A69C8F';
  x.lineWidth = s * 0.22;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(cx - s * 0.32, cy - s * 0.02);
  x.lineTo(cx - s * 0.32, cy - s * 0.34);
  x.arc(cx, cy - s * 0.34, s * 0.32, Math.PI, 0);
  x.lineTo(cx + s * 0.32, cy - s * 0.02);
  x.stroke();
  roundedPath(x, cx - s * 0.5, cy - s * 0.02, s, s * 0.6, s * 0.13);
  x.fill();
}

function drawTracked(x, text, cx, y, tracking) {
  x.font = '700 26px ' + FONT;
  let total = 0;
  for (const ch of text) total += x.measureText(ch).width + tracking;
  total -= tracking;
  let px = cx - total / 2;
  for (const ch of text) {
    x.fillText(ch, px, y);
    px += x.measureText(ch).width + tracking;
  }
}

function drawScreen() {
  const x = sctx;
  const W = 576, H = 1280;
  x.clearRect(0, 0, W, H);

  // fundo escuro com brilho quente no topo (como o app)
  const g = x.createRadialGradient(288, 90, 20, 288, 300, 980);
  g.addColorStop(0, '#29231e');
  g.addColorStop(0.65, '#090909');
  g.addColorStop(1, '#090909');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);

  // Dynamic Island
  roundedPath(x, 288 - 62, 26, 124, 36, 18);
  x.fillStyle = '#000000';
  x.fill();
  x.beginPath();
  x.arc(288 + 36, 44, 7, 0, Math.PI * 2);
  x.fillStyle = '#15171c';
  x.fill();

  const label = demo.label ? demo.label.textContent : 'em andamento';
  const done = /conclu/i.test(label);
  const countText = demo.count ? demo.count.textContent : '20:00';
  const frac = demo.bar && demo.bar.style.width ? parseFloat(demo.bar.style.width) / 100 : 0;

  x.textAlign = 'center';

  // cadeado (destranca quando a tarefa termina)
  drawLock(x, 288, 168, 46, done);

  // etiqueta
  x.fillStyle = '#FF8A3D';
  drawTracked(x, done ? 'CONCLUÍDA' : 'EM ANDAMENTO', 288, 292, 3.5);

  // contagem regressiva
  x.fillStyle = '#F6F1E9';
  x.font = '700 78px ' + FONT;
  x.fillText(countText, 288, 392);

  // chip da tarefa
  x.font = '400 27px ' + FONT;
  const chip = 'tomar banho · 20 min';
  const cw = x.measureText(chip).width + 52;
  roundedPath(x, 288 - cw / 2, 434, cw, 54, 27);
  x.strokeStyle = 'rgba(255,255,255,.14)';
  x.lineWidth = 2;
  x.stroke();
  x.fillStyle = '#A69C8F';
  x.fillText(chip, 288, 470);

  // barra de progresso
  const pw = 420, px = 288 - pw / 2, py = 530;
  roundedPath(x, px, py, pw, 10, 5);
  x.fillStyle = 'rgba(255,255,255,.1)';
  x.fill();
  if (frac > 0) {
    const pg = x.createLinearGradient(px, 0, px + pw, 0);
    pg.addColorStop(0, '#FF8A3D');
    pg.addColorStop(1, '#FFB057');
    roundedPath(x, px, py, Math.max(12, pw * frac), 10, 5);
    x.fillStyle = pg;
    x.fill();
  }

  // grade de apps bloqueados
  const glyphs = ['▶', '♫', '●', '▤', '◎', '▷'];
  const tw = 128, th = 128, gap = 24;
  const gx = 288 - (tw * 3 + gap * 2) / 2;
  const gy = 622;
  for (let i = 0; i < 6; i++) {
    const cx = gx + (i % 3) * (tw + gap);
    const cy = gy + Math.floor(i / 3) * (th + gap);
    const tile = demo.tiles[i];
    const unlocked = !!tile && tile.classList.contains('unlocked');
    roundedPath(x, cx, cy, tw, th, 26);
    x.fillStyle = 'rgba(255,255,255,.055)';
    x.fill();
    x.globalAlpha = unlocked ? 1 : 0.25;
    x.fillStyle = '#F6F1E9';
    x.font = '400 58px ' + FONT;
    x.fillText(glyphs[i], cx + tw / 2, cy + th / 2 + 21);
    x.globalAlpha = 1;
    if (!unlocked) drawMiniLock(x, cx + tw - 30, cy + 32, 15);
  }

  // rodapé discreto
  x.fillStyle = 'rgba(246,241,233,.35)';
  x.font = '400 22px ' + FONT;
  x.fillText('só depois.', 288, 1080);

  x.textAlign = 'left';
}

function drawBack() {
  const c = document.createElement('canvas');
  c.width = 576;
  c.height = 1280;
  const x = c.getContext('2d');
  x.fillStyle = '#1F1B1A';
  x.fillRect(0, 0, 576, 1280);
  x.textAlign = 'center';
  x.fillStyle = '#F6F1E9';
  x.font = '700 84px ' + FONT;
  const word = 'só depois';
  const w1 = x.measureText(word).width;
  const dot = x.measureText('.').width;
  x.fillText(word + '.', 288 - dot / 2, 700);
  x.fillStyle = '#FF5A1F';
  x.fillText('.', 288 - dot / 2 + w1 + 4, 700);
  x.fillStyle = 'rgba(246,241,233,.4)';
  x.font = '400 30px ' + FONT;
  x.fillText('app de foco para android', 288, 768);
  x.textAlign = 'left';
  x.globalCompositeOperation = 'destination-in';
  roundedPath(x, 0, 0, 576, 1280, 72);
  x.fill();
  return c;
}

function applyScreenMask() {
  sctx.globalCompositeOperation = 'destination-in';
  roundedPath(sctx, 0, 0, 576, 1280, 72);
  sctx.fill();
  sctx.globalCompositeOperation = 'source-over';
}

drawScreen();
applyScreenMask();

const screenTex = new THREE.CanvasTexture(screenCanvas);
screenTex.colorSpace = THREE.SRGBColorSpace;

// nitidez máxima da tela (sem serrilhado/pixels bugados)
screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

// brilho suave da tela
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 8, 128, 128, 124);
  g.addColorStop(0, 'rgba(255,255,255,.9)');
  g.addColorStop(0.5, 'rgba(255,255,255,.28)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return c;
}

/* ================= O CELULAR ================= */
const phone = new THREE.Group();
scene.add(phone);

// iPhone branco/prata (modelo do print): moldura clara, vidro preto,
// Dynamic Island, botões laterais e entrada na base.
const frameMat = new THREE.MeshPhysicalMaterial({
  color: 0xf4f4f5,
  metalness: 0.15,
  roughness: 0.42,
  clearcoat: 0.25,
  clearcoatRoughness: 0.4
});
const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0x060607,
  metalness: 0,
  roughness: 0.1,
  clearcoat: 1,
  clearcoatRoughness: 0.05
});

// corpo: moldura clara com laterais retas e cantos arredondados
const body = new THREE.Mesh(roundedSlab(310, 660, 34, 52, 4), frameMat);
phone.add(body);

// vidro preto da frente
const frontGlass = new THREE.Mesh(roundedSlab(306, 656, 2, 50, 0.6), glassMat);
frontGlass.position.z = 16.6;
phone.add(frontGlass);

// tela do app (com Dynamic Island)
const screenFront = new THREE.Mesh(
  new THREE.PlaneGeometry(290, 644),
  new THREE.MeshBasicMaterial({ map: screenTex, transparent: true, toneMapped: false, depthWrite: false })
);
screenFront.position.z = 18.6;
phone.add(screenFront);

// botões laterais (prata)
const btnMat = new THREE.MeshStandardMaterial({ color: 0xe4e4e7, roughness: 0.35, metalness: 0.4 });
const mkBtn = (x, y, h) => {
  const b = new THREE.Mesh(new RoundedBoxGeometry(8, h, 13, 3, 3.5), btnMat);
  b.position.set(x, y, 0);
  phone.add(b);
};
mkBtn(156, 120, 110);  // botão lateral direito
mkBtn(-156, 196, 36);  // botão de ação
mkBtn(-156, 118, 66);  // volume +
mkBtn(-156, 42, 66);   // volume -

// entrada e alto-falantes na base
const portMat = new THREE.MeshStandardMaterial({ color: 0x2c2c2f, roughness: 0.6 });
const port = new THREE.Mesh(new RoundedBoxGeometry(44, 4, 12, 2, 2), portMat);
port.position.set(0, -330.5, 0);
phone.add(port);
for (let i = 0; i < 4; i++) {
  const holeL = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 5), portMat);
  holeL.position.set(-58 - i * 13, -330.5, 0);
  phone.add(holeL);
  const holeR = holeL.clone();
  holeR.position.x = 58 + i * 13;
  phone.add(holeR);
}

// sombra suave embaixo do celular (como no print)
const shadowTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0, 'rgba(0,0,0,.5)');
  g.addColorStop(0.5, 'rgba(0,0,0,.16)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
})();
const phoneShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(380, 90),
  new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.5, depthWrite: false })
);
scene.add(phoneShadow);

/* ================= DIMENSIONAMENTO ================= */
const view = { vw: 0, vh: 0, pxPerUnit: 1, baseX: 0, baseY: 0, phonePxH: 480, maxScroll: 1 };

function layout() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  view.vw = vw;
  view.vh = vh;
  renderer.setSize(vw, vh, false);
  camera.aspect = vw / vh;

  // tamanho do celular em pixels de tela (como no mockup original)
  view.phonePxH = Math.min(Math.max(340, vh * 0.52), 520);
  view.pxPerUnit = view.phonePxH / 692;
  camera.position.z = vh / 2 / (Math.tan(THREE.MathUtils.degToRad(9)) * view.pxPerUnit);
  camera.updateProjectionMatrix();

  // como a garrafa: preso no meio da tela (horizontal = onde o herói mostra)
  let cx = vw * 0.5;
  if (heroCards) {
    const r = heroCards.getBoundingClientRect();
    cx = r.left + r.width / 2;
  }
  view.baseX = cx;
  view.baseY = vh * 0.52;
  view.maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
}
layout();
window.addEventListener('resize', layout);

/* ================= MOVIMENTO ================= */
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
if (!reduced && window.matchMedia('(pointer: fine)').matches) {
  const stage = heroCards || window;
  stage.addEventListener('mousemove', (e) => {
    const r = stage.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  stage.addEventListener('mouseleave', () => {
    pointer.tx = 0;
    pointer.ty = 0;
  });
}

// sincroniza a tela com o demo animado do site
let lastState = '';
function syncScreen() {
  const label = demo.label ? demo.label.textContent : '';
  const count = demo.count ? demo.count.textContent : '';
  const bar = demo.bar ? demo.bar.style.width : '';
  const tiles = demo.tiles.map((t) => (t.classList.contains('unlocked') ? 1 : 0)).join('');
  const s = label + '|' + count + '|' + bar + '|' + tiles;
  if (s !== lastState) {
    lastState = s;
    drawScreen();
    applyScreenMask();
    screenTex.needsUpdate = true;
  }
  view.maxScroll = Math.max(1, document.documentElement.scrollHeight - view.vh);
}
setInterval(syncScreen, 400);

/* ================= LOOP ================= */
const t0 = performance.now();
let rafId = 0;
let flightStart = 0;
function frame() {
  rafId = requestAnimationFrame(frame);
  if (document.hidden) return;
  const t = (performance.now() - t0) / 1000;
  const scrollY = window.scrollY;

  // ENTRADA: o celular vem descendo do topo ao carregar
  let entrance = 0;
  if (!reduced) {
    const k = Math.min(1, t / 0.45);
    entrance = -view.vh * 0.14 * Math.pow(1 - k, 3);
  }

  // DESCIDA MUITO LENTA (como a garrafa): preso no meio da tela,
  // desce só um pouquinho durante a página inteira — sempre visível
  const progress = Math.min(1, Math.max(0, scrollY / view.maxScroll));
  const screenY = view.baseY + progress * view.vh * 0.3 + entrance;
  const screenX = view.baseX;

  // fora da tela: some (mas ainda limpa o quadro)
  const half = view.phonePxH;
  phone.visible = screenY > -half * 1.6 && screenY < view.vh + half * 1.6;

  pointer.x += (pointer.tx - pointer.x) * 0.06;
  pointer.y += (pointer.ty - pointer.y) * 0.06;

  const p = progress;

  // VOO ÚNICO (como a ave): vem de longe, chega perto e congela no último quadro
  if (!reduced) {
    if (!flightStart) flightStart = t;
    const fp = Math.min(1, (t - flightStart) / 2.6);
    const fe = 1 - Math.pow(1 - fp, 3);
    phone.scale.setScalar(0.45 + 0.55 * fe);
    screenFront.material.opacity = 0.2 + 0.8 * fe;
  } else {
    phone.scale.setScalar(1);
    screenFront.material.opacity = 1;
  }

  phone.position.x = (screenX - view.vw / 2) / view.pxPerUnit;
  phone.position.y = -(screenY - view.vh / 2) / view.pxPerUnit;
  phoneShadow.visible = phone.visible;
  phoneShadow.position.set(phone.position.x, phone.position.y - 372, -30);

  if (reduced) {
    phone.rotation.set(0, -0.35, -0.04);
  } else {
    phone.rotation.y = -0.42 + p * 0.8 + Math.sin(t * 0.32) * 0.07 + pointer.x * 0.22;
    phone.rotation.x = Math.sin(t * 0.24) * 0.05 + pointer.y * 0.16;
    phone.rotation.z = -0.05 + Math.sin(t * 0.28) * 0.025;
  }

  renderer.render(scene, camera);
  window.__phone3dReady = true;
  try { sessionStorage.removeItem('sodepois-3d-retry'); } catch (e) {}
}
rafId = requestAnimationFrame(frame);
