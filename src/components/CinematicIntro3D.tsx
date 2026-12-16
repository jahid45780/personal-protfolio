import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface CinematicIntro3DProps {
  startTimeMs: number;
  isMobile: boolean;
  enableParticles: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  onWebglUnavailable?: () => void;
}

const _dummy = new THREE.Object3D();

function easeOutCubic(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export default function CinematicIntro3D({
  startTimeMs,
  isMobile,
  enableParticles,
  primaryColor = "#7c3aed",
  secondaryColor = "#6366f1",
  onWebglUnavailable,
}: CinematicIntro3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const startRef = useRef(startTimeMs);
  const onUnavailableRef = useRef(onWebglUnavailable);

  useEffect(() => {
    startRef.current = startTimeMs;
  }, [startTimeMs]);

  useEffect(() => {
    onUnavailableRef.current = onWebglUnavailable;
  }, [onWebglUnavailable]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const probeCanvas = document.createElement("canvas");
    const probeGl = probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl");
    if (!probeGl) {
      onUnavailableRef.current?.();
      return;
    }

    let isSoftwareGl = false;
    try {
      const debugExt = probeGl.getExtension("WEBGL_debug_renderer_info");
      const param = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : probeGl.RENDERER;
      const gpuName = String(probeGl.getParameter(param) || "");
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuName);
      probeGl.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      isSoftwareGl = false;
    }

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 720;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04040a, 0.068);

    const camera = new THREE.PerspectiveCamera(40, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.08, isMobile ? 8.6 : 7.7);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && !isMobile,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    const maxDpr = isMobile ? 1.35 : 2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onUnavailableRef.current?.();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    // Studio reflection environment for crisp metallic and glass speculars
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3-point + sweeping rim cinematic lighting
    const hemiLight = new THREE.HemisphereLight(0xa5b4fc, 0x090714, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 0);
    keyLight.position.set(4.5, 5.2, 5.0);
    scene.add(keyLight);

    const rimViolet = new THREE.PointLight(new THREE.Color(primaryColor), 0, 24, 1.7);
    rimViolet.position.set(-3.8, 2.1, 3.2);
    scene.add(rimViolet);

    const rimIndigo = new THREE.PointLight(new THREE.Color(secondaryColor), 0, 24, 1.7);
    rimIndigo.position.set(3.6, -2.0, 2.8);
    scene.add(rimIndigo);

    const sweepLight = new THREE.PointLight(0xe0e7ff, 0, 18, 1.5);
    sweepLight.position.set(-5.0, 1.0, 4.2);
    scene.add(sweepLight);

    // Composite 7-part futuristic architectural emblem (THREE.Group)
    const structure = new THREE.Group();
    structure.scale.setScalar(0.54);
    scene.add(structure);

    // 1. Inner optical glass crystal core
    const glassCoreGeo = new THREE.IcosahedronGeometry(0.88, 0);
    const glassCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0xc7d2fe,
      metalness: 0.08,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.42 : 1,
      ior: 1.72,
      thickness: 1.35,
      attenuationColor: new THREE.Color(primaryColor),
      attenuationDistance: 1.6,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const glassCore = new THREE.Mesh(glassCoreGeo, glassCoreMat);
    structure.add(glassCore);

    // 2. Faceted dark brushed-obsidian metallic exoskeleton
    const cageGeo = new THREE.IcosahedronGeometry(1.16, 1);
    const cageMat = new THREE.MeshPhysicalMaterial({
      color: 0x16192b,
      metalness: 0.94,
      roughness: 0.18,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      wireframe: true,
      transparent: true,
      opacity: 0.82,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    structure.add(cageMesh);

    // 3. Outer chamfered metallic octahedron frame accent
    const crownGeo = new THREE.OctahedronGeometry(1.36, 0);
    const crownMat = new THREE.MeshStandardMaterial({
      color: 0x818cf8,
      emissive: 0x312e81,
      emissiveIntensity: 0.4,
      metalness: 0.9,
      roughness: 0.22,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    });
    const crownMesh = new THREE.Mesh(crownGeo, crownMat);
    structure.add(crownMesh);

    // 4. Primary brushed titanium-violet gimbal ring
    const ringAlphaGeo = new THREE.TorusGeometry(1.74, 0.032, 20, isMobile ? 64 : 96);
    const ringAlphaMat = new THREE.MeshPhysicalMaterial({
      color: 0xa5b4fc,
      metalness: 0.95,
      roughness: 0.14,
      clearcoat: 0.85,
    });
    const ringAlpha = new THREE.Mesh(ringAlphaGeo, ringAlphaMat);
    ringAlpha.rotation.x = Math.PI / 3.1;
    ringAlpha.rotation.y = Math.PI / 8;
    structure.add(ringAlpha);

    // 5. Secondary dark-chrome orbital ring
    const ringBetaGeo = new THREE.TorusGeometry(2.08, 0.022, 16, isMobile ? 64 : 96);
    const ringBetaMat = new THREE.MeshStandardMaterial({
      color: 0x7c3aed,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.35,
      metalness: 0.9,
      roughness: 0.2,
    });
    const ringBeta = new THREE.Mesh(ringBetaGeo, ringBetaMat);
    ringBeta.rotation.x = -Math.PI / 4.2;
    ringBeta.rotation.y = Math.PI / 3.5;
    structure.add(ringBeta);

    // 6. Equatorial translucent glass halo ring
    const haloGeo = new THREE.TorusGeometry(2.42, 0.012, 12, isMobile ? 64 : 96);
    const haloMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      emissive: 0x6366f1,
      emissiveIntensity: 0.55,
      metalness: 0.65,
      roughness: 0.15,
      transparent: true,
      opacity: 0.55,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.rotation.x = Math.PI / 2.2;
    structure.add(haloMesh);

    // 7. Four beveled satellite prisms orbiting along Ring Alpha
    const nodeGeo = new THREE.OctahedronGeometry(0.1, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xe0e7ff,
      emissive: 0x6366f1,
      emissiveIntensity: 0.85,
      metalness: 0.88,
      roughness: 0.16,
    });
    const nodeCoords: Array<[number, number, number]> = [
      [1.74, 0, 0],
      [-1.74, 0, 0],
      [0, 1.74, 0],
      [0, -1.74, 0],
    ];
    nodeCoords.forEach(([x, y, z]) => {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(x, y, z);
      ringAlpha.add(node);
    });

    // Instanced subtle particle dust field (optimized count on mobile)
    const particleCount = enableParticles ? (isMobile ? 28 : 68) : 0;
    const particleGeo = new THREE.SphereGeometry(0.022, 6, 6);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xc7d2fe,
      emissive: 0x6366f1,
      emissiveIntensity: 0.8,
      roughness: 0.3,
      metalness: 0.4,
      transparent: true,
      opacity: 0,
    });
    const particles = new THREE.InstancedMesh(
      particleGeo,
      particleMat,
      Math.max(particleCount, 1)
    );
    particles.visible = particleCount > 0;
    particles.frustumCulled = false;

    const particleSeeds = Array.from({ length: particleCount }, (_, i) => {
      const angle = (i / Math.max(particleCount, 1)) * Math.PI * 2;
      const radius = 2.15 + (i % 8) * 0.42;
      const y = ((i % 11) - 5) * 0.42;
      const scale = 0.55 + (i % 5) * 0.18;
      const orbitSpeed = 0.16 + (i % 4) * 0.05;
      return { angle, radius, y, scale, orbitSpeed };
    });

    if (particleCount > 0) {
      scene.add(particles);
    }

    const updateParticles = (sec: number) => {
      if (particleCount === 0) return;
      for (let i = 0; i < particleCount; i++) {
        const s = particleSeeds[i];
        const a = s.angle + sec * s.orbitSpeed;
        _dummy.position.set(
          Math.cos(a) * s.radius,
          s.y + Math.sin(sec * 0.9 + i) * 0.14,
          Math.sin(a) * s.radius * 0.65 - 0.35
        );
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        particles.setMatrixAt(i, _dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;
    };
    updateParticles(0);

    const updateViewportSize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    updateViewportSize();

    const resizeObserver = new ResizeObserver(updateViewportSize);
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let prevNow = performance.now();

    function afterDraw(cb: () => void) {
      const ctx = renderer.getContext() as WebGL2RenderingContext;
      if (!ctx || typeof ctx.fenceSync !== "function") {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
      ctx.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && ctx.getSyncParameter(sync, ctx.SYNC_STATUS);
        if (state === ctx.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) ctx.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const baseCamZ = isMobile ? 8.6 : 7.6;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - prevNow) / 1000, 0.05);
      prevNow = now;

      const elapsedMs = Math.max(0, Math.min(3000, now - startRef.current));
      const sec = elapsedMs / 1000;

      // Phase 1 (0 - 800ms): Emerge from deep darkness
      const p1 = easeOutCubic(elapsedMs / 800);
      // Phase 2 (800 - 2000ms): Smooth camera push-in & full metallic illumination
      const p2 = easeInOutCubic((elapsedMs - 800) / 1200);
      // Phase 3 (2000 - 3000ms): Cinematic light sweep + subtle zoom transition out
      const p3 = easeInOutCubic((elapsedMs - 2000) / 1000);

      // Lighting intensity envelope across 0 -> 3000ms
      const fadeOutFactor = 1 - p3 * 0.55;
      hemiLight.intensity = p1 * 0.85 * fadeOutFactor;
      keyLight.intensity = p1 * 2.25 * fadeOutFactor;
      rimViolet.intensity = p1 * 7.5 * fadeOutFactor;
      rimIndigo.intensity = p1 * 6.5 * fadeOutFactor;

      // Sweeping highlight passes across center between 2000ms - 2800ms
      const sweepActive = Math.sin(Math.min(1, Math.max(0, (elapsedMs - 1950) / 800)) * Math.PI);
      sweepLight.intensity = sweepActive * 11;
      sweepLight.position.x = -5.2 + p3 * 10.4;

      if (particleCount > 0) {
        particleMat.opacity = p1 * 0.82 * (1 - p3 * 0.75);
        updateParticles(sec);
      }

      // 3D sculpture emergence & graceful rotation
      const baseScale = isMobile ? 0.72 : 0.94;
      const targetScale = baseScale * (0.56 + p1 * 0.44 + p3 * 0.14);
      const dampedScale = THREE.MathUtils.damp(structure.scale.x, targetScale, 7, delta);
      structure.scale.setScalar(dampedScale);

      glassCore.rotation.y += delta * 0.42;
      glassCore.rotation.x += delta * 0.18;
      cageMesh.rotation.y -= delta * 0.24;
      crownMesh.rotation.y += delta * 0.16;
      ringAlpha.rotation.z += delta * 0.55;
      ringBeta.rotation.z -= delta * 0.38;
      haloMesh.rotation.z += delta * 0.2;

      structure.rotation.y = p1 * 0.28 + p2 * 0.65 + p3 * 0.35;
      structure.position.y = Math.sin(sec * 1.4) * 0.06;

      // Slow cinematic camera movement pushing gently inward
      const targetCamZ = baseCamZ - p1 * 0.75 - p2 * 1.05 - p3 * 0.55;
      const targetCamX = Math.sin(sec * 0.65) * 0.16 * (1 - p3 * 0.5);
      const targetCamY = 0.12 - p2 * 0.08;

      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 5, delta);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 4, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 4, delta);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);

      glassCoreGeo.dispose();
      glassCoreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      crownGeo.dispose();
      crownMat.dispose();
      ringAlphaGeo.dispose();
      ringAlphaMat.dispose();
      ringBetaGeo.dispose();
      ringBetaMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [isMobile, enableParticles, primaryColor, secondaryColor]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="w-full h-full relative select-none"
    />
  );
}
