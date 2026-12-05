import { type MuscleLoad } from '../engine/muscleLoad.js';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
// Vite emits the model as a hashed asset for this pattern; other bundlers leave the URL untouched.
const DEFAULT_MODEL_URL = '/models/muscles.glb';

// Anatomical figure (Z-Anatomy / BodyParts3D, built by scripts/build-muscle-model.mjs): one node per precise muscle code
// plus "other". Worked muscles are tinted from the natural muscle colour towards lime by their share of the load.
const muscleColor = new THREE.Color('#a8646a'), otherColor = new THREE.Color('#985a60'), lime = new THREE.Color('#c9ff3d');

// One download per session: started early (during the workout) so the summary can show the figure at once.
let modelPromise: Promise<THREE.Group> | null = null;
export function preloadMuscleModel(modelUrl = DEFAULT_MODEL_URL) {
  modelPromise ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelUrl).then(gltf => gltf.scene).catch(error => { modelPromise = null; throw error; });
  return modelPromise;
}

// Worked muscles are tinted towards lime by their share of the load; the materials are returned for disposal.
// The card style is a graphite figure in the card's own palette, so only the worked muscles carry colour.
const cardPalette = { muscle: new THREE.Color('#58635e'), other: new THREE.Color('#47504c'), glow: .34 };
function paintFigure(copy: THREE.Object3D, loads: MuscleLoad[], palette = { muscle: muscleColor, other: otherColor, glow: .2 }) {
  const materials: THREE.Material[] = [], shares = new Map(loads.map(item => [item.code, item.share]));
  copy.traverse(node => {
    if (!(node instanceof THREE.Mesh)) return;
    const code = node.name === 'other' || node.parent?.name === 'other' ? 'other' : node.name || node.parent?.name || 'other', share = shares.get(code) ?? 0;
    // Light load is a faint tint, the main load is full lime: the ramp is steeper than linear.
    const amount = share ? .12 + .88 * Math.pow(share, 1.4) : 0, color = (code === 'other' ? palette.other : palette.muscle).clone().lerp(lime, amount);
    const material = new THREE.MeshPhysicalMaterial({ color, roughness: .5, metalness: 0, clearcoat: .35, clearcoatRoughness: .45, sheen: .4, sheenColor: new THREE.Color('#ffd6d0'), emissive: share ? lime.clone().multiplyScalar(palette.glow * amount) : new THREE.Color(0) });
    materials.push(material); node.material = material;
  });
  return materials;
}

/** A still picture for the story card: the figure from the front and from the back side by side, on a transparent
 *  background, `width`×`height` pixels (drawn at twice the size and scaled down for smooth edges). */
export async function renderMuscleFigures(loads: MuscleLoad[], width: number, height: number, modelUrl = DEFAULT_MODEL_URL) {
  const source = await preloadMuscleModel(modelUrl);
  const scale = 2, renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  const figure = source.clone(true), materials = paintFigure(figure, loads, cardPalette);
  try {
    renderer.setPixelRatio(1); renderer.setSize(width * scale, height * scale, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene(); scene.add(figure);
    scene.add(new THREE.HemisphereLight('#ffffff', '#141816', 1.1));
    const half = width * scale / 2, camera = new THREE.PerspectiveCamera(22, half / (height * scale), .1, 50);
    const box = new THREE.Box3().setFromObject(figure), size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
    // The light rig turns with the view, so the back is lit like the front; a lime rim from behind outlines the silhouette.
    const rig = new THREE.Group(), aim = new THREE.Object3D(); rig.position.copy(center); rig.add(aim); scene.add(rig);
    for (const [color, intensity, x, y, z] of [['#fff4ee', 2.2, 1.4, 1.5, 2.6], ['#ffd9d4', .7, -2, .4, 1.5], ['#c9ff3d', 1.8, -1.8, .8, -2.4], ['#c9ff3d', 1.2, 1.8, .4, -2.4]] as const) {
      const light = new THREE.DirectionalLight(color, intensity); light.position.set(x, y, z); light.target = aim; rig.add(light);
    }
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), distance = Math.max(size.y * .54 / tan, size.x * .54 / (tan * camera.aspect)) + size.z / 2;
    renderer.setScissorTest(true);
    for (const [index, side] of [1, -1].entries()) {
      camera.position.set(center.x, center.y, center.z + side * distance); camera.lookAt(center); camera.updateMatrixWorld();
      rig.rotation.y = side > 0 ? 0 : Math.PI; rig.updateMatrixWorld(true);
      renderer.setViewport(index * half, 0, half, height * scale); renderer.setScissor(index * half, 0, half, height * scale);
      renderer.render(scene, camera);
    }
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const context = canvas.getContext('2d'); if (!context) throw new Error('Canvas unavailable');
    context.imageSmoothingQuality = 'high'; context.drawImage(renderer.domElement, 0, 0, width, height);
    return canvas;
  } finally { materials.forEach(material => material.dispose()); renderer.dispose(); renderer.forceContextLoss(); }
}

export default function MuscleMap3D({ loads, label, frontLabel, backLabel, credit, modelUrl = DEFAULT_MODEL_URL, onInteract }: { loads: MuscleLoad[]; label: string; frontLabel: string; backLabel: string; credit: string; modelUrl?: string; onInteract?: (event: 'ready' | 'turn') => void }) {
  const host = useRef<HTMLDivElement>(null), target = useRef<number | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading'), [reason, setReason] = useState('');
  useEffect(() => {
    const element = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch (error) { setReason(error instanceof Error ? error.message : 'WebGL'); setState('failed'); return; }
    let disposed = false;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 10), figure = new THREE.Group();
    camera.position.set(0, .9, 3.35); camera.lookAt(0, .86, 0);
    scene.add(new THREE.HemisphereLight('#ffffff', '#2a1c1e', 1.25));
    const key = new THREE.DirectionalLight('#fff4ee', 2.2); key.position.set(1.4, 2.4, 2.6); scene.add(key);
    const fill = new THREE.DirectionalLight('#ffd9d4', .7); fill.position.set(-2, 1.2, 1.5); scene.add(fill);
    const rim = new THREE.DirectionalLight('#b8dcff', 1.1); rim.position.set(-1.5, 2, -2.5); scene.add(rim);
    scene.add(figure);
    const materials: THREE.Material[] = [];
    preloadMuscleModel(modelUrl).then(source => {
      if (disposed) return;
      // The cached model is shared: this view works on a copy and never disposes the shared geometry.
      const copy = source.clone(true);
      materials.push(...paintFigure(copy, loads));
      figure.add(copy); setState('ready'); onInteract?.('ready');
    }).catch(error => { if (!disposed) { setReason(error instanceof Error ? error.message : String(error)); setState('failed'); } });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    element.appendChild(renderer.domElement);
    const resize = () => { const width = element.clientWidth || 300, height = Math.round(Math.min(480, width * 1.3)); renderer.setSize(width, height, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = `${height}px`; camera.aspect = width / height; camera.updateProjectionMatrix(); };
    resize(); const observer = new ResizeObserver(resize); observer.observe(element);
    // Horizontal drag turns the figure; vertical movement stays page scrolling (touch-action: pan-y).
    let dragging: number | null = null, idle = true, frame = 0, last = performance.now();
    const down = (event: PointerEvent) => { dragging = event.clientX; idle = false; target.current = null; onInteract?.('turn'); };
    const move = (event: PointerEvent) => { if (dragging === null) return; figure.rotation.y += (event.clientX - dragging) * .012; dragging = event.clientX; };
    const up = () => { dragging = null; };
    renderer.domElement.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    const tick = (now: number) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (target.current !== null) { figure.rotation.y += (target.current - figure.rotation.y) * Math.min(1, dt * 8); if (Math.abs(target.current - figure.rotation.y) < .002) target.current = null; }
      else if (idle && dragging === null) figure.rotation.y += dt * .45;
      renderer.render(scene, camera); frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const turn = (event: Event) => { idle = false; const want = (event as CustomEvent<number>).detail, full = Math.PI * 2; target.current = want + Math.round((figure.rotation.y - want) / full) * full; };
    element.addEventListener('muscle-map-turn', turn);
    return () => {
      disposed = true; cancelAnimationFrame(frame); observer.disconnect(); element.removeEventListener('muscle-map-turn', turn);
      renderer.domElement.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      materials.forEach(material => material.dispose());
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [loads, modelUrl]);
  const turn = (angle: number) => host.current?.dispatchEvent(new CustomEvent('muscle-map-turn', { detail: angle }));
  // No WebGL or no WebAssembly (older iOS): the figure is skipped, the list of muscles below still explains the workout.
  if (state === 'failed') { console.warn('Muscle map unavailable', reason); return null; }
  return <div className="muscle-map-3d" data-state={state}>
    <div aria-label={label} className="muscle-map-canvas" ref={host} role="img">{state === 'loading' && <span className="loader" />}</div>
    <div className="muscle-map-turns"><button onClick={() => turn(0)} type="button">{frontLabel}</button><button onClick={() => turn(Math.PI)} type="button">{backLabel}</button></div>
    <small className="muscle-map-credit">{credit}</small>
  </div>;
}
