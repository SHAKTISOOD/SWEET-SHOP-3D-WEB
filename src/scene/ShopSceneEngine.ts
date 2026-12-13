import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SHOWCASE_SWEETS } from '../data/sweets';
import { evaluateChoreography } from '../utils/scrollChoreography';
import { createExteriorStreet } from './exterior';
import { createShopInterior } from './interior';
import { createLalajiRig } from './lalaji';
import { createShopMaterials } from './materials';
import { createShopTextures } from './textures';

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface ShopSceneController {
  setTargetProgress: (progress: number) => void;
  setOrderConfirmed: (confirmed: boolean) => void;
  resize: () => void;
  dispose: () => void;
}

export function mountShopScene(container: HTMLElement): ShopSceneController {
  const isSoftwareGl = detectSoftwareWebGL();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  renderer.setSize(width, height);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const skyColor = new THREE.Color(0xd5c4aa);
  scene.background = skyColor;
  scene.fog = new THREE.Fog(0xd5c4aa, 14, 38);

  // Studio environment reflections for brass, gold, silver varq, and showcase glass
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(42, width / Math.max(1, height), 0.1, 80);

  // --- Balanced Warm/Cool Heritage Lighting Rig (<= 3 shadow casters, 1 active) ---
  const hemiLight = new THREE.HemisphereLight(0xd2e4fa, 0x5c422a, 0.68);
  hemiLight.position.set(0, 20, 0);
  scene.add(hemiLight);

  const sunKeyLight = new THREE.DirectionalLight(0xffe4b8, 1.55);
  sunKeyLight.position.set(7.5, 11.5, 10.0);
  sunKeyLight.castShadow = !isSoftwareGl;
  sunKeyLight.shadow.mapSize.set(1024, 1024);
  sunKeyLight.shadow.camera.near = 1;
  sunKeyLight.shadow.camera.far = 32;
  const d = 9.5;
  sunKeyLight.shadow.camera.left = -d;
  sunKeyLight.shadow.camera.right = d;
  sunKeyLight.shadow.camera.top = d;
  sunKeyLight.shadow.camera.bottom = -d;
  sunKeyLight.shadow.bias = -0.0005;
  sunKeyLight.shadow.normalBias = 0.02;
  scene.add(sunKeyLight);

  // Warm shop interior overhead light
  const interiorCenterLight = new THREE.PointLight(0xffcb80, 11, 15, 1.55);
  interiorCenterLight.position.set(0.5, 3.25, -3.4);
  scene.add(interiorCenterLight);

  // Calibrated mithai showcase light that tracks active sweet tray without blowing out labels
  const showcaseLight = new THREE.PointLight(0xffd794, 3.2, 6.5, 1.5);
  showcaseLight.position.set(-0.2, 1.65, -2.55);
  scene.add(showcaseLight);

  // Warm hearth / kadhai & heritage wall glow light
  const kadhaiLight = new THREE.PointLight(0xff8a30, 8.5, 8.0, 1.5);
  kadhaiLight.position.set(-3.1, 2.25, -3.6);
  scene.add(kadhaiLight);

  // Back shelf warm wash light
  const shelfWashLight = new THREE.PointLight(0xffc978, 7.2, 10, 1.5);
  shelfWashLight.position.set(0.6, 2.55, -5.4);
  scene.add(shelfWashLight);

  // --- Build Procedural 3D World ---
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createShopTextures(maxAniso);
  const materials = createShopMaterials(textures, isSoftwareGl);
  const exterior = createExteriorStreet(materials, textures);
  const interior = createShopInterior(materials, textures);
  const lalaji = createLalajiRig(materials);

  scene.add(exterior.group, interior.group, lalaji.root);

  // Pre-warm shaders on GPU
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Mutable animation state (zero allocations in tick!)
  let targetProgress = 0;
  let smoothProgress = 0;
  let orderConfirmed = false;
  let disposed = false;
  let contextLost = false;
  let frameId = 0;

  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const targetCamPos = new THREE.Vector3();
  const targetCamLook = new THREE.Vector3();

  // Initialize camera & actors directly at progress 0 so first paint is exact
  const initState = evaluateChoreography(0, false);
  camPos.set(initState.cameraPosition.x, initState.cameraPosition.y, initState.cameraPosition.z);
  camLook.set(initState.cameraLookAt.x, initState.cameraLookAt.y, initState.cameraLookAt.z);
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  exterior.setShutterOpen(initState.shutterOpen);
  lalaji.update(initState.lalaji, 0, 1);

  let lastTimeMs = performance.now();
  const startTimeMs = lastTimeMs;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;

    const nowMs = performance.now();
    const delta = Math.min((nowMs - lastTimeMs) / 1000, 0.08);
    lastTimeMs = nowMs;
    const elapsed = (nowMs - startTimeMs) / 1000;

    // Smooth scroll progress damping (snappier on software WebGL so scroll jumps settle fast)
    const dampLambda = isSoftwareGl ? 22 : 9;
    smoothProgress = THREE.MathUtils.damp(smoothProgress, targetProgress, dampLambda, Math.max(delta, 0.016));
    if (Math.abs(targetProgress - smoothProgress) < 0.0004) {
      smoothProgress = targetProgress;
    }

    const choreo = evaluateChoreography(smoothProgress, orderConfirmed);

    targetCamPos.set(choreo.cameraPosition.x, choreo.cameraPosition.y, choreo.cameraPosition.z);
    targetCamLook.set(choreo.cameraLookAt.x, choreo.cameraLookAt.y, choreo.cameraLookAt.z);

    const camAlpha = 1 - Math.exp(-(isSoftwareGl ? 24 : 10) * Math.max(delta, 0.016));
    camPos.lerp(targetCamPos, camAlpha);
    camLook.lerp(targetCamLook, camAlpha);

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // Update shutter, interior warmth, and tracking lights
    exterior.setShutterOpen(choreo.shutterOpen);
    exterior.updateIdle(elapsed);

    const activeSweet = SHOWCASE_SWEETS[choreo.activeTrayIndex] ?? SHOWCASE_SWEETS[0];
    showcaseLight.position.x = THREE.MathUtils.damp(
      showcaseLight.position.x,
      activeSweet.trayX,
      8,
      Math.max(delta, 0.016),
    );
    interiorCenterLight.intensity = 9.0 + choreo.interiorWarmth * 4.5;
    kadhaiLight.intensity = 8.0 + Math.sin(elapsed * 7.5) * 0.9;

    interior.updateIdle(elapsed, choreo.activeTrayIndex, choreo.chapterId >= 5);
    lalaji.update(choreo.lalaji, elapsed, Math.max(delta, 0.016));

    if (!contextLost) {
      renderer.render(scene, camera);
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
  };
  const onContextRestored = () => {
    contextLost = false;
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

  // Kick off render loop
  tick();

  const resize = () => {
    if (disposed) return;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / Math.max(1, h);
    // Slightly widen vertical FOV on narrow mobile screens so storefront & counter frame cleanly
    camera.fov = w < 640 ? 54 : 42;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  };
  resize();

  return {
    setTargetProgress: (p: number) => {
      targetProgress = Math.max(0, Math.min(1, p));
    },
    setOrderConfirmed: (confirmed: boolean) => {
      orderConfirmed = confirmed;
    },
    resize,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      lalaji.dispose();
      exterior.dispose();
      interior.dispose();
      materials.dispose();
      textures.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
