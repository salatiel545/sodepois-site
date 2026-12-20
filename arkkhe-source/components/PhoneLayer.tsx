'use client';
import { useEffect, useRef } from 'react';
export default function PhoneLayer({ className = '' }: { className?: string }) {
const hostRef = useRef<HTMLDivElement>(null);
useEffect(() => {
const host = hostRef.current;
if (!host) return;
let disposed = false;
let raf = 0;
let renderer: import('three').WebGLRenderer | undefined;
let scene: import('three').Scene | undefined;
let phone: import('three').Group | undefined;
let resizeObserver: ResizeObserver | undefined;
let intersectionObserver: IntersectionObserver | undefined;
let removeMotionListeners: (() => void) | undefined;
let canvas: HTMLCanvasElement | undefined;
let contextLost = false;
let inView = true;
let reducedMotion: MediaQueryList | undefined;
const boot = async () => {
try {
const [THREE, { RoundedBoxGeometry }] = await Promise.all([
import('three'),
import('three/addons/geometries/RoundedBoxGeometry.js'),
]);
if (disposed || !host) return;
canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
canvas.style.display = 'block';
canvas.style.width = '100%';
canvas.style.height = '100%';
renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
host.appendChild(canvas);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.setClearColor(0x000000, 0);
scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(22, 1, 10, 8000);
scene.add(new THREE.AmbientLight(0xffffff, 1.05));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
keyLight.position.set(-500, 700, 900);
scene.add(keyLight);
const edgeLight = new THREE.DirectionalLight(0xff5a1f, 0.6);
edgeLight.position.set(500, -300, -400);
scene.add(edgeLight);
const screenCanvas = document.createElement('canvas');
screenCanvas.width = 576;
screenCanvas.height = 1280;
const ctx = screenCanvas.getContext('2d');
if (!ctx) throw new Error('2D canvas unavailable');
const drawRounded = (x: number, y: number, w: number, h: number, r: number) => {
ctx.beginPath();
ctx.roundRect(x, y, w, h, r);
};
const drawScreen = () => {
const W = screenCanvas.width;
const H = screenCanvas.height;
ctx.clearRect(0, 0, W, H);
const bg = ctx.createLinearGradient(0, 0, 0, H);
bg.addColorStop(0, '#201a16');
bg.addColorStop(0.42, '#0b0b0d');
bg.addColorStop(1, '#070708');
ctx.fillStyle = bg;
drawRounded(0, 0, W, H, 66);
ctx.fill();
ctx.fillStyle = '#020203';
drawRounded(212, 24, 152, 42, 21);
ctx.fill();
ctx.fillStyle = '#171a20';
ctx.beginPath(); ctx.arc(338, 45, 8, 0, Math.PI * 2); ctx.fill();
ctx.textAlign = 'center';
ctx.fillStyle = '#f4f1eb';
ctx.font = '600 30px system-ui, sans-serif';
ctx.fillText('só depois', 288, 128);
ctx.fillStyle = '#FF5A1F';
ctx.font = '700 25px system-ui, sans-serif';
ctx.fillText('EM ANDAMENTO', 288, 248);
ctx.fillStyle = '#f6f1e9';
ctx.font = '700 82px system-ui, sans-serif';
ctx.fillText('20:00', 288, 365);
ctx.fillStyle = 'rgba(255,255,255,.05)';
drawRounded(78, 410, 420, 62, 31); ctx.fill();
ctx.strokeStyle = 'rgba(255,255,255,.17)'; ctx.lineWidth = 2; ctx.stroke();
ctx.fillStyle = '#c6bbae';
ctx.font = '400 26px system-ui, sans-serif';
ctx.fillText('tomar banho · 20 min', 288, 450);
ctx.fillStyle = 'rgba(255,255,255,.1)';
drawRounded(78, 520, 420, 10, 5); ctx.fill();
const progress = ctx.createLinearGradient(78, 0, 498, 0);
progress.addColorStop(0, '#FF5A1F'); progress.addColorStop(1, '#FF5A1F');
ctx.fillStyle = progress; drawRounded(78, 520, 116, 10, 5); ctx.fill();
const glyphs = ['▶', '♫', '●', '▤', '◎', '▷'];
const tile = 120, gap = 30, startX = 72, startY = 592;
glyphs.forEach((glyph, i) => {
const col = i % 3, row = Math.floor(i / 3);
const x = startX + col * (tile + gap), y = startY + row * (tile + gap);
ctx.fillStyle = 'rgba(255,255,255,.065)';
drawRounded(x, y, tile, tile, 24); ctx.fill();
ctx.fillStyle = 'rgba(246,241,233,.5)';
ctx.font = '400 52px system-ui, sans-serif';
ctx.fillText(glyph, x + tile / 2, y + 76);
ctx.strokeStyle = '#a69c8f'; ctx.lineWidth = 5;
ctx.beginPath(); ctx.arc(x + 91, y + 35, 10, Math.PI, 0); ctx.stroke();
ctx.fillStyle = '#a69c8f'; drawRounded(x + 81, y + 34, 20, 17, 4); ctx.fill();
});
ctx.fillStyle = 'rgba(246,241,233,.42)';
ctx.font = '400 22px system-ui, sans-serif';
ctx.fillText('app de foco para Android', 288, 1110);
ctx.textAlign = 'left';
};
drawScreen();
const screenTexture = new THREE.CanvasTexture(screenCanvas);
screenTexture.colorSpace = THREE.SRGBColorSpace;
screenTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
const phoneGroup = new THREE.Group();
phone = phoneGroup;
scene.add(phoneGroup);
const frameMat = new THREE.MeshPhysicalMaterial({
color: 0xf7f3e9, metalness: 0.24, roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.3,
});
const glassMat = new THREE.MeshPhysicalMaterial({
color: 0x070708, metalness: 0, roughness: 0.13, clearcoat: 1, clearcoatRoughness: 0.06,
});
const roundedSlab = (w: number, h: number, d: number, radius: number, bevel: number) => {
const hw = w / 2 - radius, hh = h / 2 - radius;
const shape = new THREE.Shape();
shape.moveTo(-hw, -h / 2);
shape.lineTo(hw, -h / 2);
shape.absarc(hw, -hh, radius, -Math.PI / 2, 0, false);
shape.lineTo(w / 2, hh);
shape.absarc(hw, hh, radius, 0, Math.PI / 2, false);
shape.lineTo(-hw, h / 2);
shape.absarc(-hw, hh, radius, Math.PI / 2, Math.PI, false);
shape.lineTo(-w / 2, -hh);
shape.absarc(-hw, -hh, radius, Math.PI, Math.PI * 1.5, false);
const depth = Math.max(0.5, d - bevel * 2);
const geometry = new THREE.ExtrudeGeometry(shape, {
depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
bevelSegments: 4, curveSegments: 20,
});
geometry.translate(0, 0, -depth / 2);
return geometry;
};
const body = new THREE.Mesh(roundedSlab(310, 660, 34, 52, 4), frameMat);
phoneGroup.add(body);
const front = new THREE.Mesh(roundedSlab(306, 656, 2, 50, 0.6), glassMat);
front.position.z = 17;
phoneGroup.add(front);
const display = new THREE.Mesh(
new THREE.PlaneGeometry(290, 644),
new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false }),
);
display.position.z = 19;
phoneGroup.add(display);
const buttonMat = new THREE.MeshStandardMaterial({ color: 0xd7d7da, metalness: 0.38, roughness: 0.35 });
const button = (x: number, y: number, h: number) => {
const mesh = new THREE.Mesh(new RoundedBoxGeometry(8, h, 12, 3, 3), buttonMat);
mesh.position.set(x, y, 0);
phoneGroup?.add(mesh);
};
button(156, 118, 108);
button(-156, 190, 36);
button(-156, 115, 62);
button(-156, 40, 62);
const shadowCanvas = document.createElement('canvas');
shadowCanvas.width = shadowCanvas.height = 256;
const shadowCtx = shadowCanvas.getContext('2d');
if (shadowCtx) {
const shadow = shadowCtx.createRadialGradient(128, 128, 10, 128, 128, 124);
shadow.addColorStop(0, 'rgba(0,0,0,.42)');
shadow.addColorStop(0.55, 'rgba(0,0,0,.14)');
shadow.addColorStop(1, 'rgba(0,0,0,0)');
shadowCtx.fillStyle = shadow;
shadowCtx.fillRect(0, 0, 256, 256);
}
const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
const shadowPlane = new THREE.Mesh(
new THREE.PlaneGeometry(420, 108),
new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false, opacity: 0.55 }),
);
shadowPlane.position.set(0, -365, -35);
scene.add(shadowPlane);
reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const phoneTarget = { x: -0.035, y: -0.28, z: -0.018 };
let frameTime = 0;
const resize = () => {
if (!host || !renderer) return;
const width = Math.max(1, host.clientWidth);
const height = Math.max(1, host.clientHeight);
renderer.setSize(width, height, false);
camera.aspect = width / height;
const viewHeight = Math.max(780, 380 / camera.aspect);
camera.position.set(0, 0, viewHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))));
camera.updateProjectionMatrix();
if (!contextLost) renderer.render(scene!, camera);
};
if (typeof ResizeObserver !== 'undefined') {
resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(host);
}
resize();
const frameLoop = (now: number) => {
raf = 0;
if (disposed || contextLost || !renderer || !scene || !phone || document.hidden || !inView) return;
const dt = Math.min(0.05, frameTime ? (now - frameTime) / 1000 : 1 / 60);
frameTime = now;
if (!reducedMotion?.matches) {
const blend = 1 - Math.exp(-dt * 5.5);
phone.rotation.x += (phoneTarget.x - phone.rotation.x) * blend;
phone.rotation.y += (phoneTarget.y - phone.rotation.y) * blend;
phone.rotation.z += (phoneTarget.z - phone.rotation.z) * blend;
const t = now / 1000;
phone.position.y = Math.sin(t * 0.55) * 3.5;
phone.rotation.y += Math.sin(t * 0.32) * 0.012;
}
renderer.render(scene, camera);
if (!reducedMotion?.matches) raf = window.requestAnimationFrame(frameLoop);
};
const updateScrollTarget = () => {
if (!host || reducedMotion?.matches) return;
const rect = host.getBoundingClientRect();
const viewportCenter = window.innerHeight * 0.5;
const offset = Math.max(-1, Math.min(1, (viewportCenter - (rect.top + rect.height * 0.5)) / Math.max(1, window.innerHeight)));
phoneTarget.x = -0.035 + offset * 0.055;
phoneTarget.y = -0.28 + offset * 0.16;
phoneTarget.z = -0.018 - offset * 0.025;
};
const resumeIfAllowed = () => {
if (reducedMotion?.matches) {
if (raf) window.cancelAnimationFrame(raf);
raf = 0;
if (!contextLost && renderer && scene) renderer.render(scene, camera);
} else if (!document.hidden && inView && !contextLost && !raf) {
updateScrollTarget();
frameTime = 0;
raf = window.requestAnimationFrame(frameLoop);
}
};
const onScroll = () => {
if (!resizeObserver) resize();
updateScrollTarget();
if (!reducedMotion?.matches && !raf && !document.hidden && inView && !contextLost) {
raf = window.requestAnimationFrame(frameLoop);
}
};
const onContextLost = (event: Event) => {
event.preventDefault();
contextLost = true;
if (raf) window.cancelAnimationFrame(raf);
raf = 0;
};
const onContextRestored = () => {
contextLost = false;
resize();
resumeIfAllowed();
};
canvas?.addEventListener('webglcontextlost', onContextLost, false);
canvas?.addEventListener('webglcontextrestored', onContextRestored, false);
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
document.addEventListener('visibilitychange', resumeIfAllowed);
if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', resumeIfAllowed);
else reducedMotion.addListener?.(resumeIfAllowed);
removeMotionListeners = () => {
window.removeEventListener('scroll', onScroll);
window.removeEventListener('resize', onScroll);
document.removeEventListener('visibilitychange', resumeIfAllowed);
if (reducedMotion?.removeEventListener) reducedMotion.removeEventListener('change', resumeIfAllowed);
else reducedMotion?.removeListener?.(resumeIfAllowed);
canvas?.removeEventListener('webglcontextlost', onContextLost);
canvas?.removeEventListener('webglcontextrestored', onContextRestored);
};
if (typeof IntersectionObserver !== 'undefined') {
intersectionObserver = new IntersectionObserver(([entry]) => {
inView = entry.isIntersecting;
if (!inView && raf) {
window.cancelAnimationFrame(raf);
raf = 0;
} else if (inView) resumeIfAllowed();
}, { threshold: 0 });
intersectionObserver.observe(host);
}
updateScrollTarget();
raf = window.requestAnimationFrame(frameLoop);
} catch {
window.cancelAnimationFrame(raf);
removeMotionListeners?.();
resizeObserver?.disconnect();
intersectionObserver?.disconnect();
scene?.traverse((object) => {
if ((object as import('three').Mesh).isMesh) {
const mesh = object as import('three').Mesh;
mesh.geometry.dispose();
const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
materials.forEach((material) => {
const map = (material as import('three').Material & { map?: import('three').Texture }).map;
map?.dispose();
material.dispose();
});
}
});
renderer?.dispose();
renderer = undefined;
host?.replaceChildren();
}
};
void boot();
return () => {
disposed = true;
window.cancelAnimationFrame(raf);
removeMotionListeners?.();
resizeObserver?.disconnect();
intersectionObserver?.disconnect();
if (renderer) {
scene?.traverse((object) => {
if ((object as import('three').Mesh).isMesh) {
const mesh = object as import('three').Mesh;
mesh.geometry.dispose();
const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
materials.forEach((material) => {
const map = (material as import('three').Material & { map?: import('three').Texture }).map;
map?.dispose();
material.dispose();
});
}
});
renderer.dispose();
renderer.domElement.remove();
}
host.replaceChildren();
phone = undefined;
};
}, []);
return <div ref={hostRef} aria-hidden="true" className={`pointer-events-none select-none ${className}`} />;
}
