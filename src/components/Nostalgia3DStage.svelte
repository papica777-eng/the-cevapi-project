<script lang="ts">
  import * as THREE from 'three';
  import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
  import * as CANNON from 'cannon-es';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  interface PhysicsEntry {
    mesh: THREE.Mesh;
    body: CANNON.Body;
    radius: number;
  }

  interface TetraTheme {
    bg: string;
    band: string;
    text: string;
    sub: string;
    badge: string;
    useGoldLogo: boolean;
  }

  const TETRA_THEMES: TetraTheme[] = [
    { bg: '#5e0f1d', band: '#f7c948', text: '#f7c948', sub: '#faf6ee', badge: '0.25L', useGoldLogo: true },
    { bg: '#e84a27', band: '#faf6ee', text: '#5e0f1d', sub: '#0d0d0d', badge: '3.2%', useGoldLogo: false },
    { bg: '#f7c948', band: '#5e0f1d', text: '#5e0f1d', sub: '#0d0d0d', badge: 'ORIGIGI', useGoldLogo: false },
  ];

  let stageEl = $state<HTMLElement | null>(null);
  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let webglAvailable = $state(true);
  let isGrabbing = $state(false);

  function drawTetraCanvas(
    canvas: HTMLCanvasElement,
    theme: TetraTheme,
    logoImg: HTMLImageElement | null
  ) {
    const size = canvas.width;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = theme.band;
    ctx.fillRect(0, 88, size, 40);
    ctx.fillRect(0, 412, size, 36);

    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, size - 20, size - 20);

    if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      const targetW = size * 0.72;
      const targetH = targetW * (logoImg.naturalHeight / logoImg.naturalWidth);
      const drawX = (size - targetW) / 2;
      const drawY = size * 0.62 - targetH / 2;
      ctx.drawImage(logoImg, drawX, drawY, targetW, targetH);
    } else {
      ctx.fillStyle = theme.text;
      ctx.font = '800 84px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ORIGIGI', size / 2, size * 0.62);
    }

    ctx.fillStyle = theme.sub;
    ctx.font = '700 24px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`JOGURT · ${theme.badge}`, size / 2, size * 0.77);

    ctx.font = '700 20px monospace';
    ctx.fillText('1978 · MELBOURNE', size / 2, 54);
  }

  function createOrigigiTetraTexture(theme: TetraTheme) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    drawTetraCanvas(canvas, theme, null);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { canvas, tex, theme };
  }

  function createLetterCubeTexture(letter: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#141414';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#2d2d2d';
      ctx.lineWidth = 14;
      ctx.strokeRect(16, 16, 480, 480);
      ctx.fillStyle = '#faf6ee';
      ctx.font = '800 296px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letter, 256, 272);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function createCassetteTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ff5500';
      ctx.fillRect(0, 0, 512, 320);

      // Retro label strip
      ctx.fillStyle = '#faf6ee';
      ctx.fillRect(36, 30, 440, 185);
      ctx.fillStyle = '#5e0f1d';
      ctx.fillRect(36, 30, 440, 44);

      ctx.fillStyle = '#f7c948';
      ctx.font = '700 24px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('A · YUGO TAPE C-60', 54, 53);

      // Tape window + twin sprockets
      ctx.fillStyle = '#181818';
      ctx.fillRect(108, 102, 296, 84);
      ctx.fillStyle = '#faf6ee';
      ctx.beginPath();
      ctx.arc(178, 144, 24, 0, Math.PI * 2);
      ctx.arc(334, 144, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5500';
      ctx.beginPath();
      ctx.arc(178, 144, 10, 0, Math.PI * 2);
      ctx.arc(334, 144, 10, 0, Math.PI * 2);
      ctx.fill();

      // Bottom trapezoid recess
      ctx.fillStyle = '#222222';
      ctx.fillRect(96, 244, 320, 56);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function createIskraDialTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Bright glossy 1970s Iskra acrylic orange dial (#FF5500)
      const grad = ctx.createRadialGradient(390, 340, 60, 512, 512, 680);
      grad.addColorStop(0, '#ff731c');
      grad.addColorStop(0.55, '#ff5500');
      grad.addColorStop(1, '#d93800');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 1024);

      // Subtle acrylic inner bevel highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.lineWidth = 22;
      ctx.strokeRect(26, 26, 972, 972);

      // Crisp black 1970s geometric numerals (Iskra style)
      ctx.fillStyle = '#0d0d0d';
      ctx.font = '900 108px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const nums: Array<[string, number, number]> = [
        ['12', 512, 144],
        ['1', 724, 176],
        ['2', 856, 316],
        ['3', 874, 512],
        ['4', 850, 712],
        ['5', 716, 848],
        ['6', 512, 872],
        ['7', 312, 848],
        ['8', 174, 712],
        ['9', 150, 512],
        ['10', 188, 312],
        ['11', 316, 176],
      ];
      for (const [n, x, y] of nums) {
        ctx.fillText(n, x, y);
      }

      // Authentic Iskra retro emblem & Melbourne Live sub-stamp
      ctx.save();
      ctx.translate(692, 650);
      ctx.strokeStyle = '#0d0d0d';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, -34, 24, 0, Math.PI * 2);
      ctx.stroke();
      for (let a = 0; a < 6; a++) {
        const ang = (a * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(Math.cos(ang) * 34, -34 + Math.sin(ang) * 34);
        ctx.stroke();
      }
      ctx.fillStyle = '#0d0d0d';
      ctx.font = '800 44px sans-serif';
      ctx.fillText('iskra', 0, 18);
      ctx.restore();

      ctx.fillStyle = 'rgba(13, 13, 13, 0.72)';
      ctx.font = '700 26px monospace';
      ctx.fillText('MELBOURNE · LIVE', 512, 746);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  function getMelbourneTimeParts(): { hours: number; minutes: number; seconds: number; ms: number } {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Melbourne',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).formatToParts(now);

    const read = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    return {
      hours: read('hour') % 12,
      minutes: read('minute'),
      seconds: read('second'),
      ms: now.getMilliseconds(),
    };
  }

  function createRoundedSquareShape(size: number, radius: number): THREE.Shape {
    const s = new THREE.Shape();
    const h = size / 2;
    s.moveTo(-h + radius, -h);
    s.lineTo(h - radius, -h);
    s.quadraticCurveTo(h, -h, h, -h + radius);
    s.lineTo(h, h - radius);
    s.quadraticCurveTo(h, h, h - radius, h);
    s.lineTo(-h + radius, h);
    s.quadraticCurveTo(-h, h, -h, h - radius);
    s.lineTo(-h, -h + radius);
    s.quadraticCurveTo(-h, -h, -h + radius, -h);
    return s;
  }

  $effect(() => {
    const canvas = canvasEl;
    const container = stageEl;
    if (!canvas || !container) return;

    let glProbe: RenderingContext | null = null;
    try {
      glProbe = canvas.getContext('webgl2') || canvas.getContext('webgl');
    } catch {
      glProbe = null;
    }
    if (!glProbe) {
      webglAvailable = false;
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      webglAvailable = false;
      return;
    }

    const disposables: Array<{ dispose: () => void }> = [];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfaf6ee);

    const tanHalfFov = Math.tan((40 * Math.PI) / 360);
    function viewBounds() {
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 520);
      const isNarrow = w < 640;
      const camZ = isNarrow ? 17.5 : 14.2;
      const hh = camZ * tanHalfFov;
      const hw = hh * (w / h);
      return { w, h, camZ, hw, hh };
    }

    const initial = viewBounds();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initial.w, initial.h, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // HDRI Studio Environment via PMREM + RoomEnvironment (zero external network fetches)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    envScene.dispose();
    pmrem.dispose();
    disposables.push(envRT);

    const camera = new THREE.PerspectiveCamera(40, initial.w / initial.h, 0.1, 120);
    camera.position.set(0, 0.4, initial.camZ);

    // Studio key light casting crisp-yet-soft contact shadows onto the cream studio floor
    const ambient = new THREE.AmbientLight(0xfff9f0, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(6, 14, 9);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.radius = 4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const warmRim = new THREE.DirectionalLight(0xffb454, 0.9);
    warmRim.position.set(-9, 5, 6);
    scene.add(warmRim);

    // Real-time contact shadow catcher floor
    const floorGeo = new THREE.PlaneGeometry(40, 20);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.18 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -initial.hh + 0.15;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);
    disposables.push(floorGeo, floorMat);

    // CANNON-ES Rigid-Body World — Slow Dreamy Perpetual Bounce Physics
    const world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -4.4, 0),
    });
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = false;

    const plasticPhysMat = new CANNON.Material('plastic');
    const wallPhysMat = new CANNON.Material('wall');
    world.addContactMaterial(
      new CANNON.ContactMaterial(plasticPhysMat, plasticPhysMat, {
        friction: 0.08,
        restitution: 0.92,
      })
    );
    world.addContactMaterial(
      new CANNON.ContactMaterial(plasticPhysMat, wallPhysMat, {
        friction: 0.06,
        restitution: 0.96,
      })
    );

    const floorBody = new CANNON.Body({ mass: 0, material: wallPhysMat });
    floorBody.addShape(new CANNON.Plane());
    floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    floorBody.position.set(0, -initial.hh + 0.15, 0);
    world.addBody(floorBody);

    const ceilingBody = new CANNON.Body({ mass: 0, material: wallPhysMat });
    ceilingBody.addShape(new CANNON.Plane());
    ceilingBody.quaternion.setFromEuler(Math.PI / 2, 0, 0);
    ceilingBody.position.set(0, initial.hh + 0.8, 0);
    world.addBody(ceilingBody);

    const leftWall = new CANNON.Body({ mass: 0, material: wallPhysMat });
    leftWall.addShape(new CANNON.Plane());
    leftWall.quaternion.setFromEuler(0, Math.PI / 2, 0);
    leftWall.position.set(-initial.hw + 0.2, 0, 0);
    world.addBody(leftWall);

    const rightWall = new CANNON.Body({ mass: 0, material: wallPhysMat });
    rightWall.addShape(new CANNON.Plane());
    rightWall.quaternion.setFromEuler(0, -Math.PI / 2, 0);
    rightWall.position.set(initial.hw - 0.2, 0, 0);
    world.addBody(rightWall);

    const backWall = new CANNON.Body({ mass: 0, material: wallPhysMat });
    backWall.addShape(new CANNON.Plane());
    backWall.position.set(0, 0, -2.6);
    world.addBody(backWall);

    const frontWall = new CANNON.Body({ mass: 0, material: wallPhysMat });
    frontWall.addShape(new CANNON.Plane());
    frontWall.quaternion.setFromEuler(0, Math.PI, 0);
    frontWall.position.set(0, 0, 2.4);
    world.addBody(frontWall);

    // 1. ORIGIGI 3D Tetra Pak Geometries & Glossy Materials
    const tetraGeo = new THREE.TetrahedronGeometry(1.08, 0);
    const uvAttr = tetraGeo.attributes.uv;
    if (uvAttr) {
      for (let i = 0; i < uvAttr.count; i += 3) {
        uvAttr.setXY(i, 0.5, 0.94);
        uvAttr.setXY(i + 1, 0.04, 0.12);
        uvAttr.setXY(i + 2, 0.96, 0.12);
      }
      uvAttr.needsUpdate = true;
    }
    disposables.push(tetraGeo);

    const texBundles = TETRA_THEMES.map((t) => createOrigigiTetraTexture(t));
    const tetraMats = texBundles.map((b) => {
      const m = new THREE.MeshPhysicalMaterial({
        map: b.tex,
        roughness: 0.12,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      });
      disposables.push(b.tex, m);
      return m;
    });

    let disposed = false;
    const goldLogoImg = new Image();
    goldLogoImg.onload = () => {
      if (disposed) return;
      for (const b of texBundles) {
        if (b.theme.useGoldLogo) {
          drawTetraCanvas(b.canvas, b.theme, goldLogoImg);
          b.tex.needsUpdate = true;
        }
      }
    };
    goldLogoImg.src = asset('images/origigi-wordmark.svg');

    const burgundyLogoImg = new Image();
    burgundyLogoImg.onload = () => {
      if (disposed) return;
      for (const b of texBundles) {
        if (!b.theme.useGoldLogo) {
          drawTetraCanvas(b.canvas, b.theme, burgundyLogoImg);
          b.tex.needsUpdate = true;
        }
      }
    };
    burgundyLogoImg.src = asset('images/origigi-wordmark-burgundy.svg');

    // 2. Translucent Glossy Orange Plastic Blocks & Retro Cassettes
    const cassetteGeo = new THREE.BoxGeometry(1.66, 1.04, 0.28);
    const cassetteTex = createCassetteTexture();
    const translucentOrangeMat = new THREE.MeshPhysicalMaterial({
      color: 0xff5500,
      transmission: 0.6,
      ior: 1.45,
      thickness: 0.9,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const cassetteFaceMat = new THREE.MeshPhysicalMaterial({
      map: cassetteTex,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const cassetteMats = [
      translucentOrangeMat,
      translucentOrangeMat,
      translucentOrangeMat,
      translucentOrangeMat,
      cassetteFaceMat,
      cassetteFaceMat,
    ];
    const translucentBlockGeo = new THREE.BoxGeometry(1.15, 1.15, 1.15);
    disposables.push(cassetteGeo, cassetteTex, translucentOrangeMat, cassetteFaceMat, translucentBlockGeo);

    // 3. Bauhaus Glossy Spheres, Red Cylinders & Matte Black ĆEVAPI Cubes
    const sphereGeo = new THREE.SphereGeometry(0.72, 24, 24);
    const yellowMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7c948,
      roughness: 0.12,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const cylGeo = new THREE.CylinderGeometry(0.56, 0.56, 1.44, 24);
    const redMat = new THREE.MeshPhysicalMaterial({
      color: 0xe84a27,
      roughness: 0.12,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const cubeGeo = new THREE.BoxGeometry(1.16, 1.16, 1.16);
    disposables.push(sphereGeo, yellowMat, cylGeo, redMat, cubeGeo);

    // 4. HERO 1.8x 3D Rounded-Square Orange Iskra Wall Clock (Pinned Upper-Center + LIVE Melbourne Time)
    const clockScale = initial.w < 640 ? 1.35 : 1.82;
    const clockOuterSize = 1.62 * clockScale;
    const clockBodyShape = createRoundedSquareShape(clockOuterSize, 0.28 * clockScale);
    const clockGeo = new THREE.ExtrudeGeometry(clockBodyShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.11,
      bevelSegments: 4,
    });
    clockGeo.center();

    const clockFaceSize = clockOuterSize * 0.91;
    const clockFaceGeo = new THREE.PlaneGeometry(clockFaceSize, clockFaceSize);
    const iskraTex = createIskraDialTexture();

    const clockOrangeMat = new THREE.MeshPhysicalMaterial({
      color: 0xff5500,
      emissive: 0x3b1000,
      emissiveIntensity: 0.28,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
    });
    const clockFaceMat = new THREE.MeshPhysicalMaterial({
      map: iskraTex,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const handBlackMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0a,
      roughness: 0.25,
      metalness: 0.2,
    });
    const secondHandMat = new THREE.MeshStandardMaterial({
      color: 0xfaf6ee,
      roughness: 0.2,
    });
    const bracketMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.35,
      metalness: 0.55,
    });

    const clockGroup = new THREE.Group();
    const clockBodyMesh = new THREE.Mesh(clockGeo, clockOrangeMat);
    clockBodyMesh.castShadow = true;
    clockBodyMesh.receiveShadow = true;
    clockGroup.add(clockBodyMesh);

    const faceFront = new THREE.Mesh(clockFaceGeo, clockFaceMat);
    faceFront.position.z = 0.34;
    clockGroup.add(faceFront);

    // Subtle hanging twin black station-clock bars up to top ceiling
    const barGeo = new THREE.BoxGeometry(0.11, 3.2, 0.11);
    const leftBar = new THREE.Mesh(barGeo, bracketMat);
    leftBar.position.set(-clockOuterSize * 0.22, clockOuterSize * 0.5 + 1.5, -0.05);
    const rightBar = new THREE.Mesh(barGeo, bracketMat);
    rightBar.position.set(clockOuterSize * 0.22, clockOuterSize * 0.5 + 1.5, -0.05);
    clockGroup.add(leftBar, rightBar);

    // Live 3D animated Melbourne clock hands (pivoted cleanly at center)
    const hourPivot = new THREE.Group();
    hourPivot.position.z = 0.375;
    const hourLen = clockFaceSize * 0.29;
    const hourGeo = new THREE.BoxGeometry(clockScale * 0.095, hourLen, 0.035);
    const hourMesh = new THREE.Mesh(hourGeo, handBlackMat);
    hourMesh.position.y = hourLen * 0.42;
    hourPivot.add(hourMesh);
    clockGroup.add(hourPivot);

    const minPivot = new THREE.Group();
    minPivot.position.z = 0.405;
    const minLen = clockFaceSize * 0.39;
    const minGeo = new THREE.BoxGeometry(clockScale * 0.068, minLen, 0.03);
    const minMesh = new THREE.Mesh(minGeo, handBlackMat);
    minMesh.position.y = minLen * 0.44;
    minPivot.add(minMesh);
    clockGroup.add(minPivot);

    const secPivot = new THREE.Group();
    secPivot.position.z = 0.43;
    const secLen = clockFaceSize * 0.43;
    const secGeo = new THREE.BoxGeometry(clockScale * 0.025, secLen, 0.02);
    const secMesh = new THREE.Mesh(secGeo, secondHandMat);
    secMesh.position.y = secLen * 0.36;
    secPivot.add(secMesh);
    clockGroup.add(secPivot);

    const capGeo = new THREE.CylinderGeometry(clockScale * 0.09, clockScale * 0.09, 0.06, 20);
    capGeo.rotateX(Math.PI / 2);
    const capMesh = new THREE.Mesh(capGeo, handBlackMat);
    capMesh.position.z = 0.435;
    clockGroup.add(capMesh);

    // Warm orange acrylic glow point light around the hero Iskra clock
    const clockGlow = new THREE.PointLight(0xff5500, 2.2, 9, 1.5);
    clockGlow.position.set(0, 0, 1.8);
    clockGroup.add(clockGlow);

    const clockPosY = initial.hh * 0.56;
    clockGroup.position.set(0, clockPosY, -0.35);
    clockGroup.rotation.set(0.05, -0.06, 0.0);
    scene.add(clockGroup);

    // Static rigid-body bumper so falling Tetra Paks, cassettes & Bauhaus shapes slam and bounce off the hero Iskra clock
    const clockBumperBody = new CANNON.Body({ mass: 0, material: wallPhysMat });
    clockBumperBody.addShape(
      new CANNON.Box(new CANNON.Vec3(clockOuterSize * 0.52, clockOuterSize * 0.52, 0.42))
    );
    clockBumperBody.position.set(0, clockPosY, -0.35);
    world.addBody(clockBumperBody);

    disposables.push(
      clockGeo,
      clockFaceGeo,
      barGeo,
      hourGeo,
      minGeo,
      secGeo,
      capGeo,
      iskraTex,
      clockOrangeMat,
      clockFaceMat,
      handBlackMat,
      secondHandMat,
      bracketMat
    );

    const entries: PhysicsEntry[] = [];
    const spreadX = Math.max(2.2, initial.hw - 1.5);

    function addEntry(
      mesh: THREE.Mesh,
      shape: CANNON.Shape,
      mass: number,
      radius: number,
      spawnIdx: number
    ) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      const body = new CANNON.Body({
        mass,
        material: plasticPhysMat,
        linearDamping: 0.025,
        angularDamping: 0.055,
      });
      body.addShape(shape);
      body.position.set(
        (Math.random() * 2 - 1) * spreadX,
        (Math.random() * 1.5 - 0.6) * (initial.hh - 1.1),
        (Math.random() * 2 - 1) * 1.2
      );
      body.velocity.set(
        (Math.random() - 0.5) * 2.2,
        (Math.random() - 0.35) * 3.4,
        (Math.random() - 0.5) * 0.6
      );
      body.quaternion.setFromEuler(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      body.angularVelocity.set(
        (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 1.1
      );
      world.addBody(body);
      entries.push({ mesh, body, radius });
    }

    let spawnIdx = 0;

    // 5 ORIGIGI 3D Tetra Pak pyramids
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(tetraGeo, tetraMats[i % tetraMats.length]);
      addEntry(m, new CANNON.Sphere(0.76), 1.2, 0.85, spawnIdx++);
    }

    // 6 Matte-black Ć E V A P I letter cubes
    for (const letter of ['Ć', 'E', 'V', 'A', 'P', 'I']) {
      const tex = createLetterCubeTexture(letter);
      const mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.42,
        metalness: 0.06,
        clearcoat: 0.35,
      });
      disposables.push(tex, mat);
      const m = new THREE.Mesh(cubeGeo, mat);
      addEntry(m, new CANNON.Box(new CANNON.Vec3(0.58, 0.58, 0.58)), 1.5, 0.82, spawnIdx++);
    }

    // 3 Retro Cassettes + 2 Translucent Orange Plastic Blocks
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(cassetteGeo, cassetteMats);
      addEntry(m, new CANNON.Box(new CANNON.Vec3(0.83, 0.52, 0.16)), 1.1, 0.85, spawnIdx++);
    }
    for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(translucentBlockGeo, translucentOrangeMat);
      addEntry(m, new CANNON.Box(new CANNON.Vec3(0.575, 0.575, 0.575)), 1.3, 0.8, spawnIdx++);
    }

    // 3 Bauhaus Yellow Spheres & 2 Deep Red Cylinders
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(sphereGeo, yellowMat);
      addEntry(m, new CANNON.Sphere(0.72), 1.1, 0.72, spawnIdx++);
    }
    for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(cylGeo, redMat);
      addEntry(m, new CANNON.Cylinder(0.56, 0.56, 1.44, 12), 1.4, 0.85, spawnIdx++);
    }

    // Full Mouse & Touch Grab / Drag / Fling + Hover Push Interactivity
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPoint = new THREE.Vector3();
    const lastDragPos = new THREE.Vector3();
    const flingVel = new THREE.Vector3();

    const dragBody = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC });
    dragBody.collisionFilterGroup = 0;
    dragBody.collisionFilterMask = 0;
    world.addBody(dragBody);

    let activeConstraint: CANNON.PointToPointConstraint | null = null;
    let grabbedBody: CANNON.Body | null = null;
    let lastHoverPos = new THREE.Vector3();

    function updatePointer(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const meshes = entries.map((en) => en.mesh);
      const hits = raycaster.intersectObjects(meshes, true);
      if (hits.length === 0) return;

      let targetObj: THREE.Object3D | null = hits[0].object;
      let found: PhysicsEntry | undefined;
      while (targetObj && !found) {
        found = entries.find((en) => en.mesh === targetObj);
        targetObj = targetObj.parent;
      }
      if (!found) return;

      grabbedBody = found.body;
      isGrabbing = true;
      canvas.setPointerCapture(e.pointerId);

      const p = hits[0].point;
      dragPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1), p);
      dragBody.position.set(p.x, p.y, p.z);
      lastDragPos.copy(p);
      flingVel.set(0, 0, 0);

      const localPivot = grabbedBody.pointToLocalFrame(new CANNON.Vec3(p.x, p.y, p.z));
      activeConstraint = new CANNON.PointToPointConstraint(
        grabbedBody,
        localPivot,
        dragBody,
        new CANNON.Vec3(0, 0, 0)
      );
      world.addConstraint(activeConstraint);
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointerNdc, camera);

      if (activeConstraint && grabbedBody) {
        if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
          const { hw, hh } = viewBounds();
          hitPoint.x = Math.max(-hw + 0.5, Math.min(hw - 0.5, hitPoint.x));
          hitPoint.y = Math.max(-hh + 0.5, Math.min(hh - 0.4, hitPoint.y));
          flingVel.subVectors(hitPoint, lastDragPos).multiplyScalar(28);
          lastDragPos.copy(hitPoint);
          dragBody.position.set(hitPoint.x, hitPoint.y, hitPoint.z);
        }
        return;
      }

      // Gentle hover cursor push across nearby objects
      dragPlane.set(new THREE.Vector3(0, 0, 1), 0);
      if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
        const moveDist = hitPoint.distanceTo(lastHoverPos);
        if (moveDist > 0.04 && moveDist < 3.0) {
          for (const en of entries) {
            const dx = en.body.position.x - hitPoint.x;
            const dy = en.body.position.y - hitPoint.y;
            const d = Math.hypot(dx, dy);
            if (d < 2.2 && d > 0.01) {
              const strength = (1 - d / 2.2) * Math.min(moveDist * 14, 7.5);
              en.body.applyImpulse(new CANNON.Vec3((dx / d) * strength, (dy / d) * strength + 1.2, 0));
            }
          }
        }
        lastHoverPos.copy(hitPoint);
      }
    };

    const releaseGrab = (e?: PointerEvent) => {
      if (activeConstraint && grabbedBody) {
        world.removeConstraint(activeConstraint);
        grabbedBody.velocity.set(
          Math.max(-22, Math.min(22, flingVel.x)),
          Math.max(-22, Math.min(22, flingVel.y)),
          Math.max(-6, Math.min(6, flingVel.z))
        );
      }
      activeConstraint = null;
      grabbedBody = null;
      isGrabbing = false;
      if (e && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', releaseGrab);
    canvas.addEventListener('pointercancel', releaseGrab);

    const onResize = () => {
      const { w, h, camZ, hw, hh } = viewBounds();
      camera.aspect = w / h;
      camera.position.z = camZ;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      floorMesh.position.y = -hh + 0.15;
      floorBody.position.y = -hh + 0.15;
      ceilingBody.position.y = hh + 0.8;
      leftWall.position.x = -hw + 0.2;
      rightWall.position.x = hw - 0.2;

      const nextClockY = hh * 0.56;
      clockGroup.position.y = nextClockY;
      clockBumperBody.position.y = nextClockY;
    };
    window.addEventListener('resize', onResize);
    const resizeObs =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => onResize()) : null;
    resizeObs?.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;

      world.step(1 / 60, dt, 3);

      // Update live real-time Melbourne (AEDT/AEST) clock hands every frame
      const melb = getMelbourneTimeParts();
      const smoothSec = melb.seconds + melb.ms / 1000;
      const smoothMin = melb.minutes + smoothSec / 60;
      const smoothHour = melb.hours + smoothMin / 60;
      secPivot.rotation.z = -(smoothSec / 60) * Math.PI * 2;
      minPivot.rotation.z = -(smoothMin / 60) * Math.PI * 2;
      hourPivot.rotation.z = -(smoothHour / 12) * Math.PI * 2;
      clockGroup.rotation.y = -0.06 + Math.sin(now * 0.0007) * 0.05;

      const { hw, hh } = viewBounds();
      for (const en of entries) {
        // Perpetual slow dreamy bounce — never settle dead on the floor
        if (en.body !== grabbedBody) {
          const nearFloor = en.body.position.y <= -hh + en.radius + 0.42;
          if (nearFloor && en.body.velocity.y < 3.6) {
            en.body.velocity.y = 4.6 + Math.random() * 2.5;
            en.body.velocity.x += (Math.random() - 0.5) * 1.8;
            en.body.angularVelocity.set(
              (Math.random() - 0.5) * 1.5,
              (Math.random() - 0.5) * 1.5,
              (Math.random() - 0.5) * 1.2
            );
          }
          // Gentle max speed cap so bounce stays slow and dreamy
          const speed = en.body.velocity.length();
          if (speed > 10.5) {
            en.body.velocity.scale(10.5 / speed, en.body.velocity);
          }
        }
        if (en.body.position.y < -hh - 3) {
          en.body.position.set((Math.random() * 2 - 1) * (hw - 1.5), hh - 1.2, 0);
          en.body.velocity.set(0, -1.5, 0);
        }
        en.mesh.position.set(en.body.position.x, en.body.position.y, en.body.position.z);
        en.mesh.quaternion.set(
          en.body.quaternion.x,
          en.body.quaternion.y,
          en.body.quaternion.z,
          en.body.quaternion.w
        );
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', releaseGrab);
      canvas.removeEventListener('pointercancel', releaseGrab);
      window.removeEventListener('resize', onResize);
      resizeObs?.disconnect();
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
    };
  });
</script>

<section
  class="majors-3d"
  class:is-grabbing={isGrabbing}
  id="nostalgia"
  bind:this={stageEl}
  aria-label="01 Nostalgia — Interactive 1970s Yugoslavia 3D Physics Studio"
>
  <h1 class="sr-only">The Ćevapi Project — 1970s Yugoslavia Nostalgia</h1>

  {#if webglAvailable}
    <canvas
      bind:this={canvasEl}
      class="majors-3d__canvas"
      aria-label="Interactive 3D physics studio with falling ORIGIGI Tetra Paks, translucent orange cassettes, Bauhaus shapes and Iskra clock"
    ></canvas>
  {:else}
    <!-- Responsive Fallback Video (16:9 Burgundy/Marigold Waves & Iskra Clock on Desktop, 9:16 on Mobile) -->
    <video
      autoplay
      muted
      loop
      playsinline
      class="majors-3d__fallback-video majors-3d__fallback-video--desktop"
      aria-hidden="true"
    >
      <source src={asset('media/nostalgia-iskra-desktop.webm')} type="video/webm" />
      <source src={asset('media/nostalgia-iskra-desktop.mp4')} type="video/mp4" />
    </video>
    <video
      autoplay
      muted
      loop
      playsinline
      class="majors-3d__fallback-video majors-3d__fallback-video--mobile"
      aria-hidden="true"
    >
      <source src={asset('media/nostalgia-iskra-mobile.webm')} type="video/webm" />
      <source src={asset('media/nostalgia-iskra-mobile.mp4')} type="video/mp4" />
    </video>
  {/if}

  <div class="majors-3d__statement">
    <p>
      <mark>
        1970s Yugoslavia nostalgia. Bold colours, plastic shine, hardwood charcoal &amp; zero delivery apps.
      </mark>
    </p>
  </div>
</section>

<style lang="scss">
  .majors-3d {
    position: relative;
    width: 100%;
    height: 100vh;
    height: 100svh;
    min-height: 540px;
    background: #faf6ee;
    color: #0d0d0d;
    border-bottom: 3px solid #0d0d0d;
    display: grid;
    place-items: center;
    overflow: hidden;
    touch-action: pan-y;

    &.is-grabbing {
      touch-action: none;

      .majors-3d__canvas {
        cursor: grabbing;
      }
    }

    &__canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      display: block;
      cursor: grab;
    }

    &__statement {
      position: relative;
      z-index: 5;
      pointer-events: none;
      max-width: min(92vw, 780px);
      padding-inline: 1rem;
      text-align: center;
      margin-top: clamp(7rem, 18vh, 13.5rem);

      p {
        margin: 0;
      }

      mark {
        background: #233dff;
        color: #ffffff;
        font-family: 'Syne', sans-serif;
        font-weight: 800;
        font-size: clamp(1.3rem, 3.4vw, 2.7rem);
        line-height: 1.32;
        letter-spacing: -0.025em;
        padding: 0.22rem 0.65rem;
        box-decoration-break: clone;
        -webkit-box-decoration-break: clone;
      }
    }

    &__fallback-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      z-index: 1;

      &--mobile {
        display: none;
      }

      @media (max-width: 767px) {
        &--desktop {
          display: none;
        }
        &--mobile {
          display: block;
        }
      }
    }
  }
</style>
