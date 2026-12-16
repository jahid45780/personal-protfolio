import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface Hero3DCanvasProps {
  mode?: "hero" | "navbar" | "intro";
  intensity?: number;
  speed?: number;
  opacity?: number;
  isDark?: boolean;
  showSculpture?: boolean;
  showParticles?: boolean;
  animateBackground?: boolean;
  quality?: "auto" | "low" | "medium" | "high";
  primaryColor?: string;
  secondaryColor?: string;
  className?: string;
}

const _pointer = { x: 0, y: 0 };
const _dummy = new THREE.Object3D();

export default function Hero3DCanvas({
  mode = "hero",
  intensity = 1,
  speed = 1,
  opacity = 1,
  isDark = true,
  showSculpture = true,
  showParticles = true,
  animateBackground = true,
  quality = "auto",
  primaryColor = "#6366f1",
  secondaryColor = "#38bdf8",
  className = "",
}: Hero3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const configRef = useRef({
    mode,
    intensity,
    speed,
    opacity,
    showSculpture,
    showParticles,
    animateBackground,
  });
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    configRef.current = {
      mode,
      intensity,
      speed,
      opacity,
      showSculpture,
      showParticles,
      animateBackground,
    };
  }, [mode, intensity, speed, opacity, showSculpture, showParticles, animateBackground]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const isSmallViewport = typeof window !== "undefined" && window.innerWidth < 768;
    const lowHardware =
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;

    if (quality === "low") {
      setWebglUnsupported(true);
      return;
    }

    const effectiveQuality: "low" | "medium" | "high" =
      quality === "auto"
        ? isSmallViewport || lowHardware
          ? "medium"
          : "high"
        : quality;

    const probeCanvas = document.createElement("canvas");
    const gl = probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl");
    if (!gl) {
      setWebglUnsupported(true);
      return;
    }

    let isSoftwareGl = false;
    try {
      const debugExt = gl.getExtension("WEBGL_debug_renderer_info");
      const param = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpuName = String(gl.getParameter(param) || "");
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuName);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      isSoftwareGl = false;
    }

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 720;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 100);
    camera.position.set(0, 0.2, 6.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && effectiveQuality === "high",
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.15 : 1.05;
    const maxDpr = effectiveQuality === "medium" ? 1.35 : 2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglUnsupported(true);
    };
    const handleContextRestored = () => {
      setWebglUnsupported(false);
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", handleContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3-point studio lighting with warm/cool contrast
    const hemiLight = new THREE.HemisphereLight(
      isDark ? 0x60a5fa : 0x3b82f6,
      isDark ? 0x1e1b4b : 0xcbd5e1,
      0.85
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.1);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const rimBlueColor = new THREE.Color(secondaryColor || "#38bdf8");
    const rimPurpleColor = new THREE.Color(primaryColor || "#8b5cf6");

    const rimBlue = new THREE.PointLight(rimBlueColor, 6.8, 22, 1.8);
    rimBlue.position.set(-3.5, 2.2, 2.5);
    scene.add(rimBlue);

    const rimPurple = new THREE.PointLight(rimPurpleColor, 6.0, 22, 1.8);
    rimPurple.position.set(3.2, -2.4, 2.0);
    scene.add(rimPurple);

    // Composite procedural 3D architectural sculpture (THREE.Group of 6+ distinct parts)
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    const coreGeo = new THREE.IcosahedronGeometry(1.06, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: isDark ? 0x1e293b : 0x334155,
      metalness: 0.9,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);

    const latticeGeo = new THREE.IcosahedronGeometry(1.24, 1);
    const latticeMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.45,
      wireframe: true,
      roughness: 0.35,
      metalness: 0.65,
      transparent: true,
      opacity: 0.55,
    });
    const latticeMesh = new THREE.Mesh(latticeGeo, latticeMat);
    sculpture.add(latticeMesh);

    const ringPrimaryGeo = new THREE.TorusGeometry(1.75, 0.045, 20, 96);
    const ringPrimaryMat = new THREE.MeshStandardMaterial({
      color: 0x818cf8,
      metalness: 0.92,
      roughness: 0.2,
    });
    const ringPrimary = new THREE.Mesh(ringPrimaryGeo, ringPrimaryMat);
    ringPrimary.rotation.x = Math.PI / 3;
    sculpture.add(ringPrimary);

    const ringSecondaryGeo = new THREE.TorusGeometry(2.12, 0.03, 16, 96);
    const ringSecondaryMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.85,
      roughness: 0.28,
    });
    const ringSecondary = new THREE.Mesh(ringSecondaryGeo, ringSecondaryMat);
    ringSecondary.rotation.y = Math.PI / 4;
    ringSecondary.rotation.x = -Math.PI / 5;
    sculpture.add(ringSecondary);

    const nodeGeo = new THREE.OctahedronGeometry(0.14, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      metalness: 0.75,
      roughness: 0.2,
    });
    const satellitePositions: Array<[number, number, number]> = [
      [1.75, 0, 0],
      [-1.75, 0, 0],
      [0, 1.75, 0],
    ];
    satellitePositions.forEach(([x, y, z]) => {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(x, y, z);
      ringPrimary.add(node);
    });

    // Instanced particle field spanning Hero + Navbar atmospheric band (adaptive mobile count)
    const particleCount = effectiveQuality === "medium" ? 36 : 84;
    const particleGeo = new THREE.SphereGeometry(0.032, 8, 8);
    const particleMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x93c5fd : 0x4f46e5,
      emissive: isDark ? 0x3b82f6 : 0x4338ca,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.3,
    });
    const particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    const particleSeeds = Array.from({ length: particleCount }, (_, i) => {
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 1.9 + (i % 9) * 0.48;
      const y = ((i % 13) - 5.5) * 0.44;
      const scale = 0.6 + (i % 5) * 0.16;
      return { angle, radius, y, scale, speed: 0.09 + (i % 4) * 0.035 };
    });
    particles.frustumCulled = false;
    scene.add(particles);

    const updateParticles = (elapsed: number, spreadFactor: number) => {
      for (let i = 0; i < particleCount; i++) {
        const s = particleSeeds[i];
        const a = s.angle + elapsed * s.speed;
        _dummy.position.set(
          Math.cos(a) * s.radius * spreadFactor,
          s.y + Math.sin(elapsed * 0.65 + i) * 0.16,
          Math.sin(a) * s.radius * 0.52 - 0.6
        );
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        particles.setMatrixAt(i, _dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;
    };
    updateParticles(0, 1.35);

    const handlePointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      _pointer.x = (e.clientX / w - 0.5) * 2;
      _pointer.y = (e.clientY / h - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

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
    const clock = new THREE.Clock();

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

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const cfg = configRef.current;

      const motionAllowed = !prefersReducedMotion && cfg.animateBackground;
      const effectiveSpeed = motionAllowed ? cfg.speed * cfg.intensity : 0;

      const isNavbarMode = cfg.mode === "navbar";
      const isIntroMode = cfg.mode === "intro";
      const viewportW = container.clientWidth || window.innerWidth;
      const isDesktopHero = !isNavbarMode && !isIntroMode && viewportW >= 1024;

      // Sculpture visibility & placement (centered on intro, right column on desktop hero, subtle ambient on navbar)
      sculpture.visible = isNavbarMode || isIntroMode ? true : cfg.showSculpture;
      particles.visible = cfg.showParticles;

      const targetSculptureX = isIntroMode ? 0 : isNavbarMode ? 2.4 : isDesktopHero ? 1.85 : 0;
      const targetSculptureY = isIntroMode
        ? viewportW < 640
          ? 0.45
          : 0.35
        : isNavbarMode
        ? 1.55
        : isDesktopHero
        ? -0.1
        : -0.35;
      const targetSculptureScale = isIntroMode
        ? viewportW < 640
          ? 0.68
          : 0.92
        : isNavbarMode
        ? 0.55
        : isDesktopHero
        ? 1.0
        : 0.68;

      sculpture.position.x = THREE.MathUtils.damp(sculpture.position.x, targetSculptureX, 5, delta);
      sculpture.position.y = THREE.MathUtils.damp(
        sculpture.position.y,
        targetSculptureY + (motionAllowed ? Math.sin(elapsed * 1.1) * 0.08 : 0),
        5,
        delta
      );
      const nextScale = THREE.MathUtils.damp(sculpture.scale.x, targetSculptureScale, 5, delta);
      sculpture.scale.setScalar(nextScale);

      const targetCamY = isNavbarMode ? 1.75 : isIntroMode ? 0.1 : 0.15;
      const targetCamZ = isNavbarMode ? 5.6 : isIntroMode ? (viewportW < 640 ? 7.2 : 6.1) : 6.4;
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        motionAllowed ? _pointer.x * 0.28 : 0,
        4.2,
        delta
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        targetCamY - (motionAllowed ? _pointer.y * 0.18 : 0),
        4.2,
        delta
      );
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 4.2, delta);

      coreMesh.rotation.y += delta * 0.28 * effectiveSpeed;
      coreMesh.rotation.x += delta * 0.12 * effectiveSpeed;
      latticeMesh.rotation.y -= delta * 0.18 * effectiveSpeed;
      ringPrimary.rotation.z += delta * 0.35 * effectiveSpeed;
      ringSecondary.rotation.z -= delta * 0.25 * effectiveSpeed;

      sculpture.rotation.y = THREE.MathUtils.damp(
        sculpture.rotation.y,
        _pointer.x * 0.35,
        4.5,
        delta
      );
      sculpture.rotation.x = THREE.MathUtils.damp(
        sculpture.rotation.x,
        _pointer.y * 0.24,
        4.5,
        delta
      );

      if (motionAllowed) {
        updateParticles(elapsed * effectiveSpeed, isDesktopHero || isNavbarMode ? 1.4 : 1.0);
      }

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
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
      window.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", handleContextRestored);

      coreGeo.dispose();
      coreMat.dispose();
      latticeGeo.dispose();
      latticeMat.dispose();
      ringPrimaryGeo.dispose();
      ringPrimaryMat.dispose();
      ringSecondaryGeo.dispose();
      ringSecondaryMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [isDark, quality, primaryColor, secondaryColor]);

  if (webglUnsupported) {
    return (
      <div
        aria-hidden="true"
        className={`w-full h-full ${className}`}
        style={{
          background: isDark
            ? `radial-gradient(circle at 50% 40%, ${primaryColor}26 0%, ${secondaryColor}14 45%, transparent 75%)`
            : `radial-gradient(circle at 50% 40%, ${primaryColor}1c 0%, ${secondaryColor}12 45%, transparent 75%)`,
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      style={{ opacity }}
      className={`w-full h-full relative select-none transition-opacity duration-300 ${className}`}
      aria-hidden="true"
    />
  );
}
