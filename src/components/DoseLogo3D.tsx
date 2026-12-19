import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

export const OFFICIAL_LOGO_SRC = '/assets/aistudio/13864_ecc4e9dc.jpg';

/** Compact brand image preserving the original Dose d'espoir emblem */
export const LogoMark: React.FC<{ className?: string; alt?: string }> = ({
  className = 'w-10 h-10',
  alt = "Dose d'espoir logo",
}) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={`${className} rounded-xl bg-gradient-to-br from-[#078C91] to-[#913EAA] flex items-center justify-center text-white font-bold text-xs shrink-0`}
      >
        DE
      </div>
    );
  }
  return (
    <img
      src={OFFICIAL_LOGO_SRC}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-xl object-cover bg-white shrink-0`}
    />
  );
};

// Reusable scratch math objects (zero GC in loop)
const _targetPos = new THREE.Vector3();

/** Probe a real WebGL context once on the target canvas so THREE.WebGLRenderer never logs fatal errors */
function acquireWebGLContext(canvas: HTMLCanvasElement): {
  gl: WebGL2RenderingContext | WebGLRenderingContext | null;
  isSoftwareGl: boolean;
} {
  try {
    const attrs: WebGLContextAttributes = {
      alpha: true,
      antialias: true,
      depth: true,
      stencil: false,
      powerPreference: 'default',
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false,
    };

    const gl2 = canvas.getContext('webgl2', attrs) as WebGL2RenderingContext | null;
    const gl =
      gl2 ||
      (canvas.getContext('webgl', attrs) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl', attrs) as WebGLRenderingContext | null);

    if (!gl || (typeof gl.isContextLost === 'function' && gl.isContextLost())) {
      return { gl: null, isSoftwareGl: false };
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');

    // Direct3D9Ex / legacy Intel HD 4000 drivers can return a context that immediately faults in Three.js r160+
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { gl, isSoftwareGl };
  } catch {
    return { gl: null, isSoftwareGl: false };
  }
}

function createTurquoiseHeadShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.35, 1.55);
  s.bezierCurveTo(-0.78, 1.48, -1.04, 1.08, -1.08, 0.62);
  s.bezierCurveTo(-1.10, 0.44, -1.08, 0.34, -1.16, 0.22);
  s.bezierCurveTo(-1.32, 0.04, -1.48, -0.10, -1.45, -0.19);
  s.bezierCurveTo(-1.42, -0.26, -1.24, -0.25, -1.20, -0.32);
  s.bezierCurveTo(-1.16, -0.38, -1.27, -0.45, -1.22, -0.52);
  s.bezierCurveTo(-1.17, -0.57, -1.24, -0.64, -1.19, -0.71);
  s.bezierCurveTo(-1.13, -0.82, -1.15, -1.01, -0.96, -1.06);
  s.bezierCurveTo(-0.76, -1.11, -0.58, -1.05, -0.42, -1.12);
  s.bezierCurveTo(-0.22, -1.21, -0.20, -1.45, -0.40, -1.62);
  s.bezierCurveTo(-0.56, -1.73, -0.66, -1.74, -0.58, -1.76);
  s.bezierCurveTo(-0.08, -1.68, 0.32, -1.22, 0.22, -0.62);
  s.bezierCurveTo(0.14, -0.12, -0.18, 0.25, -0.36, 0.65);
  s.bezierCurveTo(-0.52, 1.00, -0.48, 1.32, -0.35, 1.55);
  return s;
}

function createLeftWingShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0.45, 0.88);
  s.bezierCurveTo(0.26, 0.44, 0.20, -0.12, 0.50, -0.60);
  s.bezierCurveTo(0.68, -0.88, 0.78, -1.06, 0.79, -1.20);
  s.bezierCurveTo(0.92, -0.92, 0.96, -0.56, 0.90, -0.24);
  s.bezierCurveTo(0.84, 0.08, 0.62, 0.16, 0.52, 0.32);
  s.bezierCurveTo(0.40, 0.50, 0.40, 0.70, 0.45, 0.88);
  return s;
}

function createRightWingShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(1.56, 1.15);
  s.bezierCurveTo(1.66, 0.62, 1.58, -0.08, 1.24, -0.60);
  s.bezierCurveTo(1.06, -0.88, 0.90, -1.08, 0.81, -1.22);
  s.bezierCurveTo(0.98, -0.82, 1.03, -0.46, 0.96, -0.14);
  s.bezierCurveTo(0.90, 0.16, 1.06, 0.22, 1.28, 0.40);
  s.bezierCurveTo(1.48, 0.58, 1.54, 0.88, 1.56, 1.15);
  return s;
}

interface DoseLogo3DProps {
  className?: string;
  compact?: boolean;
  interactive?: boolean;
  theme?: 'dark' | 'light';
}

/**
 * Interactive CSS 3D sculptural emblem used cleanly whenever WebGL is unavailable,
 * lost, or reduced-motion is preferred — preserves depth, metallic silver discs,
 * lighting, shadows, and smooth pointer tilt with zero WebGL errors.
 */
const DoseLogoCSS3D: React.FC<{
  className: string;
  compact: boolean;
  interactive: boolean;
}> = ({ className, compact, interactive }) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [imgFailed, setImgFailed] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    setTilt({
      rx: Math.max(-16, Math.min(16, -ny * 14)),
      ry: Math.max(-20, Math.min(20, nx * 18)),
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`${className} relative flex items-center justify-center overflow-hidden select-none`}
      style={{ perspective: '1200px' }}
      aria-label="Dose d'espoir 3D emblem"
    >
      {/* Volumetric deep turquoise & royal purple aura */}
      <div
        className="pointer-events-none absolute rounded-full blur-3xl animate-aura-breath"
        style={{
          width: compact ? '150px' : '420px',
          height: compact ? '150px' : '420px',
          background:
            'radial-gradient(circle at 30% 42%, rgba(32,217,208,0.42), rgba(135,57,165,0.44) 52%, transparent 74%)',
        }}
      />

      {/* Luminous conic rotating light ring behind the logo */}
      <div
        className={`pointer-events-none absolute rounded-full animate-spin-slow ${
          compact ? 'w-[126px] h-[126px] p-[2px]' : 'w-[280px] h-[280px] sm:w-[390px] sm:h-[390px] p-[2px]'
        }`}
        style={{
          background:
            'conic-gradient(from 0deg, rgba(32,217,208,0.75), rgba(135,57,165,0.12), rgba(207,166,232,0.85), rgba(8,127,131,0.15), rgba(32,217,208,0.75))',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 1.5px))',
          WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 1.5px))',
        }}
      />

      {/* Tilted orbital glass rings */}
      {!compact && (
        <>
          <div
            className="pointer-events-none absolute w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] rounded-full border border-[#20D9D0]/28 shadow-[0_0_24px_rgba(32,217,208,0.16)]"
            style={{
              transform: `rotateX(70deg) rotateY(${tilt.ry * 0.45 + 14}deg)`,
              transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
          <div
            className="pointer-events-none absolute w-[350px] h-[350px] sm:w-[490px] sm:h-[490px] rounded-full border border-[#CFA6E8]/22 shadow-[0_0_28px_rgba(135,57,165,0.2)]"
            style={{
              transform: `rotateX(-64deg) rotateZ(${tilt.ry * 0.55 + 24}deg)`,
              transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </>
      )}

      {/* Floating 3D extruded emblem medallion */}
      <div
        className="animate-gentle-float relative"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Deep rear shadow plate */}
        <div
          className={`absolute inset-0 ${compact ? 'rounded-[22px]' : 'rounded-[34px]'} bg-gradient-to-br from-[#043B46] via-[#151E32] to-[#32103F] opacity-90`}
          style={{
            transform: 'translateZ(-26px) translateY(10px)',
            boxShadow:
              '0 34px 80px rgba(32, 217, 208, 0.28), 0 22px 55px rgba(135, 57, 165, 0.34)',
          }}
        />
        {/* Metallic extruded bezel layer 1 */}
        <div
          className={`absolute -inset-1.5 ${compact ? 'rounded-[24px]' : 'rounded-[36px]'} bg-gradient-to-br from-[#20D9D0]/90 via-[#DCE5EC]/80 to-[#8739A5]/90 opacity-95`}
          style={{ transform: 'translateZ(-12px)' }}
        />

        {/* Primary front glass emblem */}
        <div
          className={`relative ${
            compact
              ? 'w-24 h-24 rounded-[20px]'
              : 'w-56 h-56 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-[30px]'
          } overflow-hidden bg-white shadow-2xl border border-white/60`}
          style={{ transform: 'translateZ(14px)' }}
        >
          {!imgFailed ? (
            <img
              src={OFFICIAL_LOGO_SRC}
              alt="Dose d'espoir"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#087F83] to-[#8739A5] flex items-center justify-center text-white font-bold text-2xl">
              Dose d&apos;espoir
            </div>
          )}

          {/* Cursor-reactive specular reflection */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(${122 + tilt.ry * 2.2}deg, rgba(255,255,255,0.34) 0%, transparent 40%, rgba(135,57,165,0.12) 100%)`,
            }}
          />
        </div>

        {/* Floating translucent geometric depth accents (hero only) */}
        {!compact && (
          <>
            <span
              className="pointer-events-none absolute -top-5 -end-5 w-4 h-4 rounded-full bg-gradient-to-br from-white via-[#DCE5EC] to-[#8FA3B0] shadow-[0_0_16px_rgba(220,229,236,0.8)]"
              style={{ transform: 'translateZ(42px)' }}
            />
            <span
              className="pointer-events-none absolute -bottom-4 -start-6 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#20D9D0] to-[#087F83] shadow-[0_0_18px_rgba(32,217,208,0.85)]"
              style={{ transform: 'translateZ(36px)' }}
            />
            <span
              className="pointer-events-none absolute top-1/2 -end-8 w-3 h-3 rounded-full bg-gradient-to-br from-[#CFA6E8] to-[#8739A5] shadow-[0_0_18px_rgba(207,166,232,0.85)]"
              style={{ transform: 'translateZ(46px)' }}
            />
            <span
              className="pointer-events-none absolute -top-7 start-8 w-6 h-6 rotate-45 rounded-md border border-[#20D9D0]/45 bg-[#20D9D0]/10 backdrop-blur-sm"
              style={{ transform: 'translateZ(26px)' }}
            />
            <span
              className="pointer-events-none absolute -bottom-6 end-10 w-5 h-5 rotate-12 rounded-md border border-[#CFA6E8]/45 bg-[#8739A5]/15 backdrop-blur-sm"
              style={{ transform: 'translateZ(30px)' }}
            />
          </>
        )}
      </div>

      {/* Luminous reflection pedestal directly underneath floating emblem */}
      {!compact && (
        <div
          className="pointer-events-none absolute bottom-6 sm:bottom-8 w-56 sm:w-72 h-7 rounded-[100%] blur-md opacity-70 animate-aura-breath"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(32,217,208,0.42) 0%, rgba(135,57,165,0.34) 48%, transparent 76%)',
          }}
        />
      )}
    </div>
  );
};

export const DoseLogo3D: React.FC<DoseLogo3DProps> = ({
  className = 'w-full h-[380px] sm:h-[460px] lg:h-[520px]',
  compact = false,
  interactive = true,
  theme = 'dark',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setFallback(true);
      return;
    }

    // Create the canvas first and verify a working WebGL context before constructing THREE.WebGLRenderer.
    // This avoids THREE.WebGLRenderer logging console errors on Direct3D9Ex / restricted sandboxes.
    const canvas = document.createElement('canvas');
    const { gl, isSoftwareGl } = acquireWebGLContext(canvas);
    if (!gl) {
      setFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setFallback(true);
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl && !compact;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 160);
    const height = Math.max(container.clientHeight, 160);
    renderer.setSize(width, height, false);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    let envTex: THREE.Texture | null = null;
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmremGenerator.dispose();
    } catch {
      // Proceed cleanly with directional lighting only if PMREM fails on older GPUs
    }

    const camera = new THREE.PerspectiveCamera(compact ? 36 : 38, width / height, 0.1, 100);
    camera.position.set(0, 0.05, compact ? 5.2 : 5.75);

    const hemi = new THREE.HemisphereLight(0xf3eef8, 0x0c343d, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.2);
    keyLight.position.set(4.5, 5.2, 6.0);
    if (!isSoftwareGl && !compact) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.02;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -3.5;
      keyLight.shadow.camera.right = 3.5;
      keyLight.shadow.camera.top = 3.5;
      keyLight.shadow.camera.bottom = -3.5;
    }
    scene.add(keyLight);

    const fillTurquoise = new THREE.DirectionalLight(0x28c7cf, 1.35);
    fillTurquoise.position.set(-5.0, 1.2, 3.2);
    scene.add(fillTurquoise);

    const rimPurple = new THREE.DirectionalLight(0xd47be8, 1.55);
    rimPurple.position.set(5.2, -1.5, -3.6);
    scene.add(rimPurple);

    if (!isSoftwareGl && !compact && typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
      try {
        RectAreaLightUniformsLib.init();
        const softbox = new THREE.RectAreaLight(0xffffff, 2.4, 5, 3);
        softbox.position.set(0, 3.6, 4.2);
        softbox.lookAt(0, 0, 0);
        scene.add(softbox);
      } catch {
        // Optional softbox light
      }
    }

    const logoGroup = new THREE.Group();
    scene.add(logoGroup);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const turquoiseMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#078C91'),
      emissive: new THREE.Color('#03393d'),
      emissiveIntensity: 0.22,
      roughness: 0.22,
      metalness: 0.14,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
      reflectivity: 0.9,
    });
    const deepTurquoiseMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#086D75'),
      roughness: 0.35,
      metalness: 0.28,
      clearcoat: 0.65,
    });
    const purpleLeftMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#7C3199'),
      emissive: new THREE.Color('#351346'),
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.24,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
    });
    const purpleRightMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#A849BA'),
      emissive: new THREE.Color('#471952'),
      emissiveIntensity: 0.28,
      roughness: 0.18,
      metalness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const silverMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E8EEF2'),
      metalness: 0.88,
      roughness: 0.2,
      clearcoat: 0.7,
      clearcoatRoughness: 0.16,
    });
    materials.push(turquoiseMat, deepTurquoiseMat, purpleLeftMat, purpleRightMat, silverMat);

    const headShape = createTurquoiseHeadShape();
    const headGeo = new THREE.ExtrudeGeometry(headShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.06,
      bevelSegments: compact ? 4 : 6,
      curveSegments: compact ? 24 : 36,
    });
    headGeo.translate(0, 0, -0.13);
    headGeo.computeVertexNormals();
    geometries.push(headGeo);

    const headMesh = new THREE.Mesh(headGeo, turquoiseMat);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    logoGroup.add(headMesh);

    const headBackGeo = new THREE.ExtrudeGeometry(headShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: compact ? 18 : 28,
    });
    headBackGeo.translate(0.03, -0.02, -0.23);
    geometries.push(headBackGeo);
    logoGroup.add(new THREE.Mesh(headBackGeo, deepTurquoiseMat));

    const discSpecs: Array<[number, number, number, number]> = [
      [-0.08, 1.56, 0.095, 0.02],
      [-0.22, 1.24, 0.125, 0.05],
      [-0.28, 0.85, 0.15, 0.07],
      [-0.16, 0.42, 0.175, 0.09],
      [0.06, -0.05, 0.185, 0.09],
      [0.28, -0.52, 0.165, 0.07],
      [0.26, -0.96, 0.135, 0.05],
      [0.06, -1.32, 0.1, 0.02],
    ];

    const discProfile = [
      new THREE.Vector2(0.0, -0.08),
      new THREE.Vector2(0.84, -0.08),
      new THREE.Vector2(1.0, -0.045),
      new THREE.Vector2(1.0, 0.045),
      new THREE.Vector2(0.84, 0.08),
      new THREE.Vector2(0.0, 0.08),
    ];
    const baseDiscGeo = new THREE.LatheGeometry(discProfile, compact ? 20 : 32);
    baseDiscGeo.rotateX(Math.PI / 2);
    geometries.push(baseDiscGeo);

    const discMeshes: THREE.Mesh[] = [];
    discSpecs.forEach(([x, y, r, z], idx) => {
      const m = new THREE.Mesh(baseDiscGeo, silverMat);
      m.position.set(x, y, z);
      m.scale.set(r, r, r * 3.1 + 0.35);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData = { baseY: y, phase: idx * 0.55 };
      discMeshes.push(m);
      logoGroup.add(m);
    });

    const leftWingGeo = new THREE.ExtrudeGeometry(createLeftWingShape(), {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.045,
      bevelSegments: compact ? 4 : 6,
      curveSegments: compact ? 22 : 34,
    });
    leftWingGeo.translate(0, 0, -0.08);
    leftWingGeo.computeVertexNormals();
    geometries.push(leftWingGeo);
    const leftWingMesh = new THREE.Mesh(leftWingGeo, purpleLeftMat);
    leftWingMesh.rotation.y = 0.08;
    leftWingMesh.castShadow = true;
    leftWingMesh.receiveShadow = true;
    logoGroup.add(leftWingMesh);

    const rightWingGeo = new THREE.ExtrudeGeometry(createRightWingShape(), {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.095,
      bevelSize: 0.05,
      bevelSegments: compact ? 4 : 6,
      curveSegments: compact ? 22 : 34,
    });
    rightWingGeo.translate(0, 0, -0.05);
    rightWingGeo.computeVertexNormals();
    geometries.push(rightWingGeo);
    const rightWingMesh = new THREE.Mesh(rightWingGeo, purpleRightMat);
    rightWingMesh.rotation.y = -0.1;
    rightWingMesh.castShadow = true;
    rightWingMesh.receiveShadow = true;
    logoGroup.add(rightWingMesh);

    const figHeadGeo = new THREE.LatheGeometry(discProfile, 36);
    figHeadGeo.rotateX(Math.PI / 2);
    geometries.push(figHeadGeo);
    const figHeadMesh = new THREE.Mesh(figHeadGeo, purpleRightMat);
    figHeadMesh.position.set(0.95, 0.72, 0.14);
    figHeadMesh.scale.set(0.32, 0.32, 1.85);
    figHeadMesh.castShadow = true;
    figHeadMesh.receiveShadow = true;
    logoGroup.add(figHeadMesh);

    logoGroup.position.set(-0.08, 0.04, 0);
    if (compact) logoGroup.scale.setScalar(1.08);

    let outerRing: THREE.Mesh | null = null;
    if (!compact) {
      const ringGeo = new THREE.TorusGeometry(2.15, 0.012, 12, 120);
      const ringMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(theme === 'dark' ? '#6EE1E5' : '#078C91'),
        metalness: 0.85,
        roughness: 0.25,
        transparent: true,
        opacity: theme === 'dark' ? 0.38 : 0.28,
      });
      geometries.push(ringGeo);
      materials.push(ringMat);
      outerRing = new THREE.Mesh(ringGeo, ringMat);
      outerRing.rotation.x = Math.PI * 0.42;
      outerRing.rotation.y = 0.22;
      scene.add(outerRing);

      const ringGeo2 = new THREE.TorusGeometry(2.38, 0.008, 12, 120);
      const ringMat2 = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#B46BD4'),
        metalness: 0.8,
        roughness: 0.25,
        transparent: true,
        opacity: theme === 'dark' ? 0.32 : 0.22,
      });
      geometries.push(ringGeo2);
      materials.push(ringMat2);
      const outerRing2 = new THREE.Mesh(ringGeo2, ringMat2);
      outerRing2.rotation.x = -Math.PI * 0.35;
      outerRing2.rotation.z = 0.45;
      scene.add(outerRing2);
      outerRing.userData.ring2 = outerRing2;
    }

    const particleCount = compact ? 18 : 42;
    const pGeo = new THREE.SphereGeometry(0.028, 8, 8);
    const pMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.35,
      emissive: 0x078c91,
      emissiveIntensity: 0.6,
    });
    geometries.push(pGeo);
    materials.push(pMat);

    const particles = new THREE.InstancedMesh(pGeo, pMat, particleCount);
    particles.frustumCulled = false;
    const pSeeds: Array<{ angle: number; radius: number; y: number; speed: number; scale: number }> = [];
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = ['#078C91', '#4EC9CE', '#913EAA', '#D38BE8', '#E2E9ED'];

    for (let i = 0; i < particleCount; i++) {
      const seed = {
        angle: (i / particleCount) * Math.PI * 2 + Math.random() * 0.5,
        radius: (compact ? 1.5 : 1.95) + Math.random() * (compact ? 0.6 : 1.25),
        y: (Math.random() - 0.5) * 3.1,
        speed: 0.16 + Math.random() * 0.25,
        scale: 0.45 + Math.random() * 1.1,
      };
      pSeeds.push(seed);
      color.set(palette[i % palette.length]);
      particles.setColorAt(i, color);
      dummy.position.set(
        Math.cos(seed.angle) * seed.radius,
        seed.y,
        Math.sin(seed.angle) * seed.radius * 0.6
      );
      dummy.scale.setScalar(seed.scale);
      dummy.updateMatrix();
      particles.setMatrixAt(i, dummy.matrix);
    }
    particles.instanceMatrix.needsUpdate = true;
    if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    particles.computeBoundingSphere();
    scene.add(particles);

    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {
        // Non-fatal
      }
    }

    let pointerX = 0;
    let pointerY = 0;
    let dragRotY = 0;
    let isDragging = false;
    let lastClientX = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerY = THREE.MathUtils.clamp(ny, -1, 1);
      if (isDragging) {
        dragRotY += (e.clientX - lastClientX) * 0.008;
        lastClientX = e.clientX;
      }
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      lastClientX = e.clientX;
    };
    const handlePointerUp = () => {
      isDragging = false;
    };
    const handlePointerLeave = () => {
      isDragging = false;
      pointerX = 0;
      pointerY = 0;
    };

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    container.addEventListener('pointerleave', handlePointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 120);
      const h = Math.max(container.clientHeight, 120);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl2 = renderer.getContext() as WebGL2RenderingContext;
      if (!gl2 || typeof gl2.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 120);
        return;
      }
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl2.deleteSync(sync);
          return;
        }
        const st = sync && gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
        if (st === gl2.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl2.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      const autoYaw = Math.sin(t * 0.55) * 0.28;
      const targetRotY = autoYaw + pointerX * 0.42 + dragRotY;
      const targetRotX = -pointerY * 0.2 + Math.cos(t * 0.42) * 0.05;

      logoGroup.rotation.y = THREE.MathUtils.damp(logoGroup.rotation.y, targetRotY, 4.2, dt);
      logoGroup.rotation.x = THREE.MathUtils.damp(logoGroup.rotation.x, targetRotX, 4.2, dt);
      logoGroup.position.y = Math.sin(t * 1.15) * 0.1 + 0.04;

      for (let i = 0; i < discMeshes.length; i++) {
        const m = discMeshes[i];
        m.position.y = (m.userData.baseY as number) + Math.sin(t * 1.6 + (m.userData.phase as number)) * 0.025;
      }
      figHeadMesh.position.y = 0.72 + Math.sin(t * 1.4 + 0.6) * 0.04;

      if (outerRing) {
        outerRing.rotation.z = t * 0.18;
        const ring2 = outerRing.userData.ring2 as THREE.Mesh | undefined;
        if (ring2) ring2.rotation.y = -t * 0.14;
      }

      for (let i = 0; i < particleCount; i++) {
        const s = pSeeds[i];
        const ang = s.angle + t * s.speed;
        _targetPos.set(
          Math.cos(ang) * s.radius,
          s.y + Math.sin(t * 0.9 + i) * 0.18,
          Math.sin(ang) * s.radius * 0.55
        );
        dummy.position.copy(_targetPos);
        dummy.scale.setScalar(s.scale * (0.82 + 0.18 * Math.sin(t * 2 + i)));
        dummy.updateMatrix();
        particles.setMatrixAt(i, dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;

      try {
        renderer.render(scene, camera);
      } catch {
        setFallback(true);
        return;
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      container.removeEventListener('pointerleave', handlePointerLeave);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      envTex?.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [compact, interactive, theme]);

  if (fallback) {
    return <DoseLogoCSS3D className={className} compact={compact} interactive={interactive} />;
  }

  return (
    <div
      ref={mountRef}
      className={`${className} relative select-none ${interactive ? 'cursor-grab active:cursor-grabbing' : ''}`}
      aria-label="Dose d'espoir interactive 3D emblem"
    />
  );
};
