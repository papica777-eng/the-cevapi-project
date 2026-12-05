<script lang="ts">
  import * as THREE from 'three';
  import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
  import * as CANNON from 'cannon-es';

  let {
    baseUrl = '/',
    variant = 'flatlay',
    palette = 'classic',
    showRainbow = false,
  }: {
    baseUrl?: string;
    variant?: 'float' | 'stilllife' | 'flatlay';
    palette?: 'classic' | 'vintage70s';
    showRainbow?: boolean;
  } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  interface PhysicsEntry {
    mesh: THREE.Object3D;
    body: CANNON.Body;
    radius: number;
  }

  interface StillLifeDrop {
    mesh: THREE.Object3D;
    xFrac: number;
    maxAbsX: number;
    restYOffset: number;
    restZ: number;
    startRot: [number, number, number];
    restRot: [number, number, number];
    delayMs: number;
    durationMs: number;
  }

  interface FlatLayPiece {
    mesh: THREE.Object3D;
    deskPos: [number, number, number];
    mobPos: [number, number, number];
    deskScale: number;
    mobScale: number;
    baseRot: [number, number, number];
    phase: number;
  }

  function easeOutBounce(t: number): number {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) {
      return n1 * t * t;
    } else if (t < 2 / d1) {
      const u = t - 1.5 / d1;
      return n1 * u * u + 0.78;
    } else if (t < 2.5 / d1) {
      const u = t - 2.25 / d1;
      return n1 * u * u + 0.94;
    } else {
      const u = t - 2.625 / d1;
      return n1 * u * u + 0.985;
    }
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

  interface CassetteTheme {
    shell: string;
    label: string;
    stripe: string;
    title: string;
    titleColor: string;
  }

  const CASSETTE_THEMES: CassetteTheme[] = [
    { shell: '#ff5500', label: '#faf6ee', stripe: '#5e0f1d', title: 'A · YUGO TAPE C-60', titleColor: '#f7c948' },
    { shell: '#1c1c1c', label: '#f7c948', stripe: '#0d0d0d', title: 'B · SARAJEVO 74 C-90', titleColor: '#faf6ee' },
    { shell: '#5e0f1d', label: '#faf6ee', stripe: '#ee4b2b', title: 'A · ORIGIGI MIX C-60', titleColor: '#faf6ee' },
  ];

  function createCassetteTexture(theme: CassetteTheme): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = theme.shell;
      ctx.fillRect(0, 0, 512, 320);

      // Subtle screw details in corners
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      for (const [sx, sy] of [[22, 22], [490, 22], [22, 298], [490, 298]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Retro label strip
      ctx.fillStyle = theme.label;
      ctx.fillRect(36, 30, 440, 188);
      ctx.fillStyle = theme.stripe;
      ctx.fillRect(36, 30, 440, 46);

      ctx.fillStyle = theme.titleColor;
      ctx.font = '700 24px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(theme.title, 54, 54);

      // Tape window + twin sprockets
      ctx.fillStyle = '#181818';
      ctx.fillRect(108, 102, 296, 84);
      ctx.fillStyle = '#faf6ee';
      ctx.beginPath();
      ctx.arc(178, 144, 25, 0, Math.PI * 2);
      ctx.arc(334, 144, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme.shell;
      ctx.beginPath();
      ctx.arc(178, 144, 11, 0, Math.PI * 2);
      ctx.arc(334, 144, 11, 0, Math.PI * 2);
      ctx.fill();

      // Bottom trapezoid recess
      ctx.fillStyle = '#141414';
      ctx.fillRect(96, 244, 320, 56);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function createToyPistolShape(): THREE.Shape {
    const s = new THREE.Shape();
    // Sleek 1970s retro toy pistol silhouette with curved backstrap & contoured grip
    s.moveTo(-0.88, 0.36);
    s.lineTo(0.84, 0.36);
    s.quadraticCurveTo(0.94, 0.36, 0.94, 0.24);
    s.lineTo(0.94, 0.06);
    s.lineTo(0.24, 0.04);
    s.lineTo(0.16, -0.22);
    s.quadraticCurveTo(0.12, -0.28, -0.02, -0.28);
    s.lineTo(-0.22, -0.28);
    s.lineTo(-0.34, -0.78);
    s.quadraticCurveTo(-0.38, -0.86, -0.52, -0.86);
    s.lineTo(-0.74, -0.82);
    s.quadraticCurveTo(-0.84, -0.78, -0.82, -0.66);
    s.lineTo(-0.74, -0.14);
    s.quadraticCurveTo(-0.86, -0.02, -0.94, 0.14);
    s.quadraticCurveTo(-0.98, 0.28, -0.88, 0.36);
    s.closePath();

    // Open trigger guard window
    const hole = new THREE.Path();
    hole.moveTo(-0.18, -0.2);
    hole.lineTo(0.06, -0.2);
    hole.quadraticCurveTo(0.11, -0.2, 0.11, -0.06);
    hole.lineTo(0.1, 0.01);
    hole.lineTo(-0.18, 0.01);
    hole.closePath();
    s.holes.push(hole);
    return s;
  }

  function createCrestShieldShape(scale = 1): THREE.Shape {
    const s = new THREE.Shape();
    const w = 0.72 * scale;
    const h = 0.88 * scale;
    s.moveTo(0, h);
    s.quadraticCurveTo(w * 0.58, h * 0.96, w, h * 0.72);
    s.quadraticCurveTo(w * 0.94, h * 0.18, w * 0.96, -h * 0.18);
    s.quadraticCurveTo(w * 0.88, -h * 0.66, 0, -h);
    s.quadraticCurveTo(-w * 0.88, -h * 0.66, -w * 0.96, -h * 0.18);
    s.quadraticCurveTo(-w * 0.94, h * 0.18, -w, h * 0.72);
    s.quadraticCurveTo(-w * 0.58, h * 0.96, 0, h);
    return s;
  }

  function drawCrestEmblemCanvas(canvas: HTMLCanvasElement, crestImg: HTMLImageElement | null) {
    const size = canvas.width;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm cream vintage enamel shield background
    const grad = ctx.createRadialGradient(size * 0.42, size * 0.36, 30, size * 0.5, size * 0.5, size * 0.68);
    grad.addColorStop(0, '#fffaf0');
    grad.addColorStop(1, '#ecdcc2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    if (crestImg && crestImg.complete && crestImg.naturalWidth > 0) {
      const pad = size * 0.04;
      const drawW = size - pad * 2;
      const drawH = drawW * (crestImg.naturalHeight / crestImg.naturalWidth);
      const drawY = (size - drawH) / 2;
      ctx.drawImage(crestImg, pad, drawY, drawW, drawH);
    } else {
      ctx.fillStyle = '#5e0f1d';
      ctx.font = '900 66px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('THE', size / 2, size * 0.28);
      ctx.fillText('ĆEVAPI', size / 2, size * 0.44);
      ctx.font = '800 44px sans-serif';
      ctx.fillText('PROJECT', size / 2, size * 0.58);
      ctx.font = '700 34px serif';
      ctx.fillText('SINCE 1964', size / 2, size * 0.74);
    }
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
    const activeVariant = variant;
    const activePalette = palette;
    const activeRainbow = showRainbow;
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
        alpha: activeRainbow,
        powerPreference: 'high-performance',
      });
      if (activeRainbow) {
        renderer.setClearColor(0x000000, 0);
      }
    } catch {
      webglAvailable = false;
      return;
    }

    const disposables: Array<{ dispose: () => void }> = [];
    const scene = new THREE.Scene();
    scene.background = activeRainbow
      ? null
      : new THREE.Color(activePalette === 'vintage70s' ? 0xf6f1e3 : 0xfaf6ee);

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
    if (activeVariant === 'flatlay') {
      keyLight.position.set(4.5, 6.5, 13.5);
    } else {
      keyLight.position.set(6, 14, 9);
    }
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

    const getStillFloorY = (w: number, hh: number) => -hh + (w < 640 ? 0.72 : 0.88);

    // Real-time soft gallery shadow catcher (horizontal floor for float/stilllife, vertical studio table backdrop for flatlay)
    const floorGeo = new THREE.PlaneGeometry(40, 24);
    const floorMat = new THREE.ShadowMaterial({
      opacity: activeVariant === 'stilllife' ? 0.24 : activeVariant === 'flatlay' ? 0.13 : 0.1,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    if (activeVariant === 'flatlay') {
      floorMesh.rotation.x = 0;
      floorMesh.position.set(0, 0, -0.58);
    } else {
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.y =
        activeVariant === 'stilllife'
          ? getStillFloorY(initial.w, initial.hh) + 0.004
          : -initial.hh + 0.15;
    }
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);
    disposables.push(floorGeo, floorMat);

    // VERSION 3: 3D Retro Burgundy & Marigold Studio Rug beneath the still-life sculpture
    let rugGroup: THREE.Group | null = null;
    if (activeVariant === 'stilllife') {
      const rugTex = new THREE.TextureLoader().load(asset('images/origigi-grease-paper.webp'));
      rugTex.colorSpace = THREE.SRGBColorSpace;
      rugTex.wrapS = THREE.RepeatWrapping;
      rugTex.wrapT = THREE.RepeatWrapping;
      rugTex.center.set(0.5, 0.5);
      rugTex.rotation = Math.PI / 2;
      rugTex.repeat.set(1.35, 1.0);
      rugTex.anisotropy = 8;

      const rugW = initial.w < 640 ? 7.2 : 11.8;
      const rugD = initial.w < 640 ? 2.9 : 3.5;

      const rugBorderGeo = new THREE.PlaneGeometry(1, 1);
      const rugBorderMat = new THREE.MeshStandardMaterial({
        color: 0x240b0e,
        roughness: 0.9,
      });
      const rugBorderMesh = new THREE.Mesh(rugBorderGeo, rugBorderMat);
      rugBorderMesh.rotation.x = -Math.PI / 2;
      rugBorderMesh.scale.set(rugW + 0.14, rugD + 0.14, 1);
      rugBorderMesh.position.y = -0.004;

      const rugTopGeo = new THREE.PlaneGeometry(1, 1);
      const rugTopMat = new THREE.MeshStandardMaterial({
        map: rugTex,
        roughness: 0.88,
        metalness: 0.02,
      });
      const rugTopMesh = new THREE.Mesh(rugTopGeo, rugTopMat);
      rugTopMesh.rotation.x = -Math.PI / 2;
      rugTopMesh.scale.set(rugW, rugD, 1);
      rugTopMesh.receiveShadow = true;

      rugGroup = new THREE.Group();
      rugGroup.add(rugBorderMesh, rugTopMesh);
      rugGroup.position.set(0, getStillFloorY(initial.w, initial.hh), 0.35);
      rugGroup.rotation.y = -0.03;
      scene.add(rugGroup);
      disposables.push(rugTex, rugBorderGeo, rugBorderMat, rugTopGeo, rugTopMat);
    }

    // CANNON-ES Rigid-Body World — True Weightless Antigravity Float
    const world = new CANNON.World({
      gravity: new CANNON.Vec3(0, 0, 0),
    });
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = false;

    const plasticPhysMat = new CANNON.Material('plastic');
    const wallPhysMat = new CANNON.Material('wall');
    world.addContactMaterial(
      new CANNON.ContactMaterial(plasticPhysMat, plasticPhysMat, {
        friction: 0.02,
        restitution: 0.96,
      })
    );
    world.addContactMaterial(
      new CANNON.ContactMaterial(plasticPhysMat, wallPhysMat, {
        friction: 0.02,
        restitution: 0.98,
      })
    );

    const floorBody = new CANNON.Body({ mass: 0, material: wallPhysMat });
    floorBody.addShape(new CANNON.Plane());
    floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    floorBody.position.set(0, -initial.hh + 0.35, 0);

    const ceilingBody = new CANNON.Body({ mass: 0, material: wallPhysMat });
    ceilingBody.addShape(new CANNON.Plane());
    ceilingBody.quaternion.setFromEuler(Math.PI / 2, 0, 0);
    ceilingBody.position.set(0, initial.hh - 0.35, 0);

    if (activeVariant !== 'float') {
      world.addBody(floorBody);
      world.addBody(ceilingBody);
    }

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
    backWall.position.set(0, 0, -3.2);
    world.addBody(backWall);

    const frontWall = new CANNON.Body({ mass: 0, material: wallPhysMat });
    frontWall.addShape(new CANNON.Plane());
    frontWall.quaternion.setFromEuler(0, Math.PI, 0);
    frontWall.position.set(0, 0, 2.6);
    world.addBody(frontWall);

    // 1. ORIGIGI 3D Tetra Pak Geometries & Glossy Materials (upright flat-base pyramid)
    const tetraGeo = new THREE.TetrahedronGeometry(0.84, 0);
    tetraGeo.rotateZ(Math.PI / 4);
    tetraGeo.rotateX(-Math.atan(1 / Math.SQRT2));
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

    // 2. Retro 1970s Audio Cassettes (3 authentic colourways, compact ~0.78x scale)
    const cassetteGeo = new THREE.BoxGeometry(1.36, 0.84, 0.21);
    disposables.push(cassetteGeo);

    const cassetteMatSets: THREE.Material[][] = CASSETTE_THEMES.map((theme, idx) => {
      const tex = createCassetteTexture(theme);
      const sideMat =
        idx === 0
          ? new THREE.MeshPhysicalMaterial({
              color: 0xff5500,
              transmission: 0.58,
              ior: 1.45,
              thickness: 0.7,
              roughness: 0.12,
              clearcoat: 1.0,
              clearcoatRoughness: 0.05,
            })
          : new THREE.MeshPhysicalMaterial({
              color: new THREE.Color(theme.shell),
              roughness: 0.16,
              clearcoat: 1.0,
              clearcoatRoughness: 0.08,
            });
      const faceMat = new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });
      disposables.push(tex, sideMat, faceMat);
      return [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat];
    });

    // 3. Detailed Multi-Part 3D Retro Yugoslavian Glossy Plastic Toy Dart Pistols
    const pistolShape = createToyPistolShape();
    const pistolGeo = new THREE.ExtrudeGeometry(pistolShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 4,
    });
    pistolGeo.center();

    const slideRibGeo = new THREE.BoxGeometry(1.52, 0.08, 0.14);
    const gripPlateGeo = new THREE.BoxGeometry(0.32, 0.56, 0.36);
    const triggerGeo = new THREE.BoxGeometry(0.06, 0.17, 0.08);
    const barrelOuterGeo = new THREE.CylinderGeometry(0.105, 0.115, 0.32, 18);
    barrelOuterGeo.rotateZ(Math.PI / 2);
    const muzzleTipGeo = new THREE.CylinderGeometry(0.12, 0.11, 0.14, 18);
    muzzleTipGeo.rotateZ(Math.PI / 2);
    const dartShaftGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.34, 14);
    dartShaftGeo.rotateZ(Math.PI / 2);
    const dartCupGeo = new THREE.ConeGeometry(0.135, 0.17, 18);
    dartCupGeo.rotateZ(-Math.PI / 2);

    const pistolOrangeMat = new THREE.MeshPhysicalMaterial({
      color: 0xff5500,
      transmission: 0.54,
      ior: 1.45,
      thickness: 0.85,
      roughness: 0.09,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const pistolRedMat = new THREE.MeshPhysicalMaterial({
      color: 0xe62418,
      roughness: 0.1,
      metalness: 0.03,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const gripCreamMat = new THREE.MeshPhysicalMaterial({
      color: 0xfaf6ee,
      roughness: 0.22,
      clearcoat: 0.7,
    });
    const triggerDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.35,
      metalness: 0.25,
    });
    const dartBlueMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c6bff,
      roughness: 0.15,
      clearcoat: 0.95,
    });
    const muzzleYellowMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7c948,
      roughness: 0.12,
      clearcoat: 1.0,
    });

    // 3B. 3D Glossy "THE ĆEVAPI PROJECT SINCE 1964" Shield Emblem
    const crestShape = createCrestShieldShape(1.0);
    const crestGeo = new THREE.ExtrudeGeometry(crestShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    crestGeo.center();
    const crestFaceGeo = new THREE.ShapeGeometry(createCrestShieldShape(0.95));
    // Normalize ShapeGeometry UVs cleanly to [0..1] for crest-1964.webp
    const cPos = crestFaceGeo.attributes.position;
    const cUv = crestFaceGeo.attributes.uv;
    if (cPos && cUv) {
      for (let i = 0; i < cPos.count; i++) {
        const u = (cPos.getX(i) + 0.72) / 1.44;
        const v = (cPos.getY(i) + 0.88) / 1.76;
        cUv.setXY(i, u, v);
      }
      cUv.needsUpdate = true;
    }

    const crestCanvas = document.createElement('canvas');
    crestCanvas.width = 512;
    crestCanvas.height = 512;
    drawCrestEmblemCanvas(crestCanvas, null);
    const crestTex = new THREE.CanvasTexture(crestCanvas);
    crestTex.colorSpace = THREE.SRGBColorSpace;
    crestTex.anisotropy = 8;

    const crestEdgeMat = new THREE.MeshPhysicalMaterial({
      color: 0x5e0f1d,
      roughness: 0.14,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const crestFaceMat = new THREE.MeshPhysicalMaterial({
      map: crestTex,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const crestImg = new Image();
    crestImg.onload = () => {
      if (disposed) return;
      drawCrestEmblemCanvas(crestCanvas, crestImg);
      crestTex.needsUpdate = true;
    };
    crestImg.src = asset('images/crest-1964.webp');

    disposables.push(
      pistolGeo,
      slideRibGeo,
      gripPlateGeo,
      triggerGeo,
      barrelOuterGeo,
      muzzleTipGeo,
      dartShaftGeo,
      dartCupGeo,
      pistolOrangeMat,
      pistolRedMat,
      gripCreamMat,
      triggerDarkMat,
      dartBlueMat,
      muzzleYellowMat,
      crestGeo,
      crestFaceGeo,
      crestTex,
      crestEdgeMat,
      crestFaceMat
    );

    function createToyPistolGroup(translucentOrange: boolean): THREE.Group {
      const grp = new THREE.Group();
      const mainMat = translucentOrange ? pistolOrangeMat : pistolRedMat;
      grp.add(new THREE.Mesh(pistolGeo, mainMat));

      // Raised top sight rib
      const rib = new THREE.Mesh(slideRibGeo, translucentOrange ? muzzleYellowMat : mainMat);
      rib.position.set(0.02, 0.43, 0);
      grp.add(rib);

      // Textured side grip plates
      const grip = new THREE.Mesh(gripPlateGeo, translucentOrange ? gripCreamMat : triggerDarkMat);
      grip.position.set(-0.54, -0.45, 0);
      grip.rotation.z = -0.22;
      grp.add(grip);

      // Curved trigger inside guard
      const trig = new THREE.Mesh(triggerGeo, triggerDarkMat);
      trig.position.set(-0.04, -0.08, 0);
      trig.rotation.z = 0.28;
      grp.add(trig);

      // Stepped barrel + yellow muzzle collar + cobalt-blue suction-cup dart
      const barrel = new THREE.Mesh(barrelOuterGeo, mainMat);
      barrel.position.set(0.96, 0.21, 0);
      grp.add(barrel);

      const muzzle = new THREE.Mesh(muzzleTipGeo, muzzleYellowMat);
      muzzle.position.set(1.12, 0.21, 0);
      grp.add(muzzle);

      const dartShaft = new THREE.Mesh(dartShaftGeo, dartBlueMat);
      dartShaft.position.set(1.3, 0.21, 0);
      grp.add(dartShaft);

      const dartCup = new THREE.Mesh(dartCupGeo, dartBlueMat);
      dartCup.position.set(1.48, 0.21, 0);
      grp.add(dartCup);

      grp.scale.setScalar(0.76);
      return grp;
    }

    function createCrestEmblemGroup(): THREE.Group {
      const grp = new THREE.Group();
      grp.add(new THREE.Mesh(crestGeo, crestEdgeMat));
      const front = new THREE.Mesh(crestFaceGeo, crestFaceMat);
      front.position.z = 0.142;
      grp.add(front);
      const back = new THREE.Mesh(crestFaceGeo, crestFaceMat);
      back.position.z = -0.142;
      back.rotation.y = Math.PI;
      grp.add(back);
      grp.scale.setScalar(0.96);
      return grp;
    }

    // 4. HERO 3D Rounded-Square Orange Iskra Wall Clock (LIVE Melbourne Time)
    const clockScale =
      activeVariant === 'flatlay'
        ? initial.w < 640
          ? 1.18
          : 1.62
        : initial.w < 640
          ? 1.12
          : 1.46;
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
      emissive: 0x260900,
      emissiveIntensity: 0.08,
      roughness: 0.12,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.06,
      reflectivity: 0.85,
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
    clockBodyMesh.castShadow = activeVariant !== 'stilllife';
    clockBodyMesh.receiveShadow = true;
    clockGroup.add(clockBodyMesh);

    const faceFront = new THREE.Mesh(clockFaceGeo, clockFaceMat);
    faceFront.position.z = 0.34;
    clockGroup.add(faceFront);

    // Sleek dark braided hanging ropes/cords anchored cleanly past top viewport edge during descent (hidden in flatlay gallery mode)
    const ropeGeo = new THREE.CylinderGeometry(0.042, 0.042, 10.5, 12);
    const leftRope = new THREE.Mesh(ropeGeo, bracketMat);
    leftRope.position.set(-clockOuterSize * 0.22, clockOuterSize * 0.5 + 5.2, -0.05);
    const rightRope = new THREE.Mesh(ropeGeo, bracketMat);
    rightRope.position.set(clockOuterSize * 0.22, clockOuterSize * 0.5 + 5.2, -0.05);
    if (activeVariant !== 'flatlay') {
      clockGroup.add(leftRope, rightRope);
    }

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

    // Subtle warm gallery highlight around the Iskra clock
    const clockGlow = new THREE.PointLight(0xff7733, 0.65, 7, 1.8);
    clockGlow.position.set(0, 0, 1.8);
    clockGroup.add(clockGlow);

    let clockTargetY =
      activeVariant === 'flatlay'
        ? initial.w < 640
          ? 0.65
          : 0.42
        : activeVariant === 'stilllife'
          ? initial.hh * 0.48
          : initial.hh * 0.42;
    const clockStartY = activeVariant === 'flatlay' ? clockTargetY : initial.hh + clockOuterSize * 0.95;
    const descentStartMs = performance.now();
    const DESCENT_DURATION_MS = 2600;

    clockGroup.position.set(0, clockStartY, activeVariant === 'flatlay' ? 0.0 : -0.35);
    clockGroup.rotation.set(activeVariant === 'flatlay' ? 0.0 : 0.05, activeVariant === 'flatlay' ? 0.0 : -0.04, 0.0);
    scene.add(clockGroup);

    // Static rigid-body bumper tracks the Iskra clock as it descends and settles at upper-center
    const clockBumperBody = new CANNON.Body({ mass: 0, material: wallPhysMat });
    clockBumperBody.addShape(
      new CANNON.Box(new CANNON.Vec3(clockOuterSize * 0.52, clockOuterSize * 0.52, 0.42))
    );
    clockBumperBody.position.set(0, clockStartY, -0.35);
    world.addBody(clockBumperBody);

    disposables.push(
      clockGeo,
      clockFaceGeo,
      ropeGeo,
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
    const stillDrops: StillLifeDrop[] = [];
    const flatPieces: FlatLayPiece[] = [];
    const spreadX = Math.max(2.6, initial.hw - 1.15);
    const spreadY = Math.max(2.6, initial.hh - 1.15);

    if (activeVariant === 'flatlay') {
      // VERSION 4: Museum Gallery Flat-Lay — Center Iskra Clock framed by 2 Tetra Paks (left),
      // 1 Translucent Orange Toy Pistol (top-right), and 1 Retro Cassette (bottom-right)
      const addFlat = (
        mesh: THREE.Object3D,
        deskPos: [number, number, number],
        mobPos: [number, number, number],
        deskScale: number,
        mobScale: number,
        baseRot: [number, number, number],
        phase: number
      ) => {
        mesh.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        scene.add(mesh);
        flatPieces.push({ mesh, deskPos, mobPos, deskScale, mobScale, baseRot, phase });
      };

      // Top-left: ORIGIGI Tetra Pak 1
      const topLeftTetra = new THREE.Mesh(tetraGeo, tetraMats[0]);
      addFlat(
        topLeftTetra,
        [-2.78, 1.56, 0.04],
        [-1.32, 2.38, 0.04],
        0.86,
        0.62,
        [0.24, 0.44, 0.46],
        0.0
      );

      // Bottom-left: ORIGIGI Tetra Pak 2
      const botLeftTetra = new THREE.Mesh(tetraGeo, tetraMats[1]);
      addFlat(
        botLeftTetra,
        [-2.96, -0.78, 0.04],
        [-1.38, -1.16, 0.04],
        0.88,
        0.64,
        [-0.14, -0.34, -0.52],
        1.7
      );

      // Top-right: Translucent Orange Retro Toy Dart Pistol
      const topRightPistol = createToyPistolGroup(true);
      addFlat(
        topRightPistol,
        [2.92, 1.52, 0.08],
        [1.38, 2.32, 0.08],
        0.84,
        0.56,
        [0.05, Math.PI - 0.14, 0.34],
        3.1
      );

      // Bottom-right: Retro 1970s Dark Charcoal Audio Cassette
      const botRightCassette = new THREE.Mesh(cassetteGeo, cassetteMatSets[1]);
      addFlat(
        botRightCassette,
        [2.82, -0.82, 0.06],
        [1.34, -1.16, 0.06],
        0.92,
        0.64,
        [0.04, -0.05, 0.34],
        4.6
      );
    } else if (activeVariant === 'stilllife') {
      // VERSION 3: Curated Still-Life Drop — 2 Tetra Paks + 2 Toy Pistols + 1 Larger Hero 1964 Emblem
      // All drop together with the descending Iskra clock, bounce softly and settle cleanly on the floor
      const addStill = (
        mesh: THREE.Object3D,
        xFrac: number,
        maxAbsX: number,
        restYOffset: number,
        restZ: number,
        startRot: [number, number, number],
        restRot: [number, number, number],
        delayMs: number,
        durationMs: number
      ) => {
        mesh.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        scene.add(mesh);
        stillDrops.push({
          mesh,
          xFrac,
          maxAbsX,
          restYOffset,
          restZ,
          startRot,
          restRot,
          delayMs,
          durationMs,
        });
      };

      const isMob = initial.w < 640;

      // 1. Hero Larger "THE ĆEVAPI PROJECT SINCE 1964" Shield Emblem — dead center front in perfect upright stance
      const heroEmblem = createCrestEmblemGroup();
      heroEmblem.scale.setScalar(isMob ? 1.04 : 1.38);
      addStill(
        heroEmblem,
        0,
        0,
        isMob ? 1.08 : 1.38,
        0.48,
        [-0.32, -0.5, 0.2],
        [-0.05, -0.03, 0.0],
        180,
        2150
      );

      // 2. Two Glossy ORIGIGI Tetra Pak Pyramids standing upright on their flat base flanking the emblem
      const leftTetra = new THREE.Mesh(tetraGeo, tetraMats[0]);
      leftTetra.scale.setScalar(isMob ? 0.78 : 1.06);
      addStill(
        leftTetra,
        isMob ? -0.44 : -0.34,
        2.7,
        isMob ? 0.34 : 0.44,
        0.18,
        [0.9, 1.1, -0.7],
        [0.0, 0.42, 0.0],
        320,
        1950
      );

      const rightTetra = new THREE.Mesh(tetraGeo, tetraMats[1]);
      rightTetra.scale.setScalar(isMob ? 0.78 : 1.06);
      addStill(
        rightTetra,
        isMob ? 0.44 : 0.34,
        2.7,
        isMob ? 0.34 : 0.44,
        0.22,
        [-0.85, -1.0, 0.7],
        [0.0, -0.42, 0.0],
        420,
        2000
      );

      // 3. Two Detailed 3D Retro Toy Dart Pistols resting cleanly on left & right (full grip visible)
      const leftPistol = createToyPistolGroup(true);
      leftPistol.scale.setScalar(isMob ? 0.54 : 0.84);
      addStill(
        leftPistol,
        isMob ? -0.78 : -0.66,
        4.95,
        isMob ? 0.56 : 0.78,
        0.32,
        [0.45, 0.85, -0.65],
        [0.04, 0.32, -0.06],
        520,
        2100
      );

      const rightPistol = createToyPistolGroup(false);
      rightPistol.scale.setScalar(isMob ? 0.54 : 0.84);
      addStill(
        rightPistol,
        isMob ? 0.78 : 0.66,
        4.95,
        isMob ? 0.56 : 0.78,
        0.32,
        [-0.4, Math.PI - 0.85, 0.65],
        [0.04, Math.PI - 0.32, 0.06],
        620,
        2150
      );
    } else {
      // VERSION 2 (Restored Brutal Antigravity Studio): 17 interactive floating retro objects
      // (5 Tetra Paks + 5 Detailed Toy Pistols + 3 1964 Shield Emblems + 4 Audio Cassettes)
      let slotIdx = 0;
      const totalSlots = 17;

      function addEntry(
        mesh: THREE.Object3D,
        shape: CANNON.Shape,
        mass: number,
        radius: number
      ) {
        mesh.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        scene.add(mesh);

        const cols = initial.w < 640 ? 4 : 5;
        const rows = Math.ceil(totalSlots / cols);
        const col = slotIdx % cols;
        const row = Math.floor(slotIdx / cols);
        slotIdx++;

        let sx = (((col + 0.5) / cols) * 2 - 1) * spreadX + (Math.random() - 0.5) * 0.45;
        let sy = (((row + 0.5) / rows) * 2 - 1) * spreadY + (Math.random() - 0.5) * 0.45;
        if (Math.abs(sx) < 1.9 && sy > 0.2) {
          sy = -Math.abs(sy) - 0.85;
        }

        const body = new CANNON.Body({
          mass,
          material: plasticPhysMat,
          linearDamping: 0.02,
          angularDamping: 0.03,
        });
        body.addShape(shape);
        body.position.set(sx, sy, (Math.random() * 2 - 1) * 1.6);

        const fallSpeed = -(0.55 + Math.random() * 0.45);
        body.velocity.set(
          (Math.random() - 0.5) * 0.36,
          fallSpeed,
          (Math.random() - 0.5) * 0.14
        );
        body.quaternion.setFromEuler(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        body.angularVelocity.set(
          (Math.random() - 0.5) * 0.36,
          (Math.random() - 0.5) * 0.36,
          (Math.random() - 0.5) * 0.28
        );
        world.addBody(body);
        entries.push({ mesh, body, radius });
      }

      // 5 Glossy 3D ORIGIGI Tetra Pak pyramids
      for (let i = 0; i < 5; i++) {
        const m = new THREE.Mesh(tetraGeo, tetraMats[i % tetraMats.length]);
        addEntry(m, new CANNON.Sphere(0.59), 1.0, 0.66);
      }

      // 5 Detailed Multi-Part 3D Retro Toy Dart Pistols
      for (let i = 0; i < 5; i++) {
        const pistol = createToyPistolGroup(i % 2 === 0);
        addEntry(pistol, new CANNON.Box(new CANNON.Vec3(0.78, 0.44, 0.15)), 1.1, 0.74);
      }

      // 3 Glossy 3D "THE ĆEVAPI PROJECT SINCE 1964" Shield Emblems
      for (let i = 0; i < 3; i++) {
        const emblem = createCrestEmblemGroup();
        addEntry(emblem, new CANNON.Box(new CANNON.Vec3(0.68, 0.82, 0.14)), 1.15, 0.78);
      }

      // 4 Retro 1970s Audio Cassettes
      for (let i = 0; i < 4; i++) {
        const m = new THREE.Mesh(cassetteGeo, cassetteMatSets[i % cassetteMatSets.length]);
        addEntry(m, new CANNON.Box(new CANNON.Vec3(0.68, 0.42, 0.12)), 0.95, 0.68);
      }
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

      if (activeVariant === 'flatlay') {
        floorMesh.rotation.x = 0;
        floorMesh.position.set(0, 0, -0.58);
      } else {
        floorMesh.rotation.x = -Math.PI / 2;
        floorMesh.position.y =
          activeVariant === 'stilllife' ? getStillFloorY(w, hh) + 0.004 : -hh + 0.15;
      }
      if (rugGroup) {
        rugGroup.position.y = getStillFloorY(w, hh);
        const rw = w < 640 ? 7.2 : 11.8;
        const rd = w < 640 ? 2.9 : 3.5;
        rugGroup.children[0].scale.set(rw + 0.14, rd + 0.14, 1);
        rugGroup.children[1].scale.set(rw, rd, 1);
      }
      floorBody.position.y = -hh + 0.35;
      ceilingBody.position.y = hh - 0.35;
      leftWall.position.x = -hw + 0.2;
      rightWall.position.x = hw - 0.2;

      clockTargetY =
        activeVariant === 'flatlay'
          ? w < 640
            ? 0.65
            : 0.42
          : activeVariant === 'stilllife'
            ? hh * 0.48
            : hh * 0.42;
      if (activeVariant === 'flatlay' || performance.now() - descentStartMs >= DESCENT_DURATION_MS) {
        clockGroup.position.y = clockTargetY;
        clockBumperBody.position.y = clockTargetY;
      }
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

      if (activeVariant === 'flatlay') {
        // Serene flat-lay center mount with subtle pointer parallax
        clockGroup.position.set(0, clockTargetY, 0);
        clockGroup.rotation.set(
          -pointerNdc.y * 0.035,
          pointerNdc.x * 0.045,
          0
        );
      } else {
        // Smooth 2.6s ease-out rope descent of the Hero Iskra Clock + subtle damped pendulum settle sway
        const rawT = Math.min(1, Math.max(0, (now - descentStartMs) / DESCENT_DURATION_MS));
        const eased = 1 - Math.pow(1 - rawT, 3);
        const curClockY = clockStartY + (clockTargetY - clockStartY) * eased;
        clockGroup.position.y = curClockY;
        clockBumperBody.position.y = curClockY;
        clockGroup.rotation.z = Math.sin(rawT * Math.PI * 3.5) * 0.045 * (1 - rawT);
        clockGroup.rotation.y = -0.04 + Math.sin(now * 0.0006) * 0.03;
      }

      const { w, hw, hh } = viewBounds();
      if (activeVariant === 'flatlay') {
        const isMobNow = w < 640;
        const sec = now * 0.001;
        for (const piece of flatPieces) {
          const pos = isMobNow ? piece.mobPos : piece.deskPos;
          const sc = isMobNow ? piece.mobScale : piece.deskScale;
          const driftY = Math.sin(sec * 0.85 + piece.phase) * 0.032;
          piece.mesh.scale.setScalar(sc);
          piece.mesh.position.set(
            pos[0] + pointerNdc.x * 0.08,
            pos[1] + driftY + pointerNdc.y * 0.06,
            pos[2]
          );
          piece.mesh.rotation.set(
            piece.baseRot[0] - pointerNdc.y * 0.05,
            piece.baseRot[1] + pointerNdc.x * 0.06,
            piece.baseRot[2] + Math.sin(sec * 0.6 + piece.phase) * 0.015
          );
        }
      } else if (activeVariant === 'stilllife') {
        const floorY = getStillFloorY(w, hh);
        const elapsed = now - descentStartMs;
        for (const item of stillDrops) {
          const t = Math.min(1, Math.max(0, (elapsed - item.delayMs) / item.durationMs));
          const bounced = easeOutBounce(t);
          const rotEase = 1 - Math.pow(1 - t, 3);
          const targetX =
            item.xFrac === 0
              ? 0
              : Math.sign(item.xFrac) * Math.min(Math.abs(item.xFrac) * hw, item.maxAbsX);
          const startY = hh + 2.6;
          const restY = floorY + item.restYOffset;
          const curY = startY + (restY - startY) * bounced;

          item.mesh.position.set(targetX, curY, item.restZ);
          item.mesh.rotation.set(
            item.startRot[0] + (item.restRot[0] - item.startRot[0]) * rotEase,
            item.startRot[1] + (item.restRot[1] - item.startRot[1]) * rotEase,
            item.startRot[2] + (item.restRot[2] - item.startRot[2]) * rotEase
          );
        }
      } else {
        for (const en of entries) {
          // Continuous slow-motion Antigravity fall (respawns seamlessly at top)
          if (en.body !== grabbedBody) {
            if (en.body.velocity.y > -0.42) {
              en.body.velocity.y -= 0.8 * dt;
            } else if (en.body.velocity.y < -1.35) {
              en.body.velocity.y = -1.35;
            }
            if (Math.abs(en.body.velocity.x) > 0.7) {
              en.body.velocity.x *= 0.96;
            }

            if (en.body.position.y < -hh - 1.45) {
              en.body.position.set(
                (Math.random() * 2 - 1) * Math.max(1.4, hw - 0.85),
                hh + 1.45 + Math.random() * 0.8,
                (Math.random() * 2 - 1) * 1.4
              );
              en.body.velocity.set(
                (Math.random() - 0.5) * 0.36,
                -(0.55 + Math.random() * 0.45),
                (Math.random() - 0.5) * 0.14
              );
            } else if (en.body.position.y > hh + 2.4) {
              en.body.position.y = hh + 1.4;
            }

            if (Math.abs(en.body.position.x) > hw + 1.5) {
              en.body.position.x = Math.max(-hw + 0.9, Math.min(hw - 0.9, en.body.position.x));
            }
          }
          en.mesh.position.set(en.body.position.x, en.body.position.y, en.body.position.z);
          en.mesh.quaternion.set(
            en.body.quaternion.x,
            en.body.quaternion.y,
            en.body.quaternion.z,
            en.body.quaternion.w
          );
        }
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
  class:is-flatlay={variant === 'flatlay'}
  class:is-vintage70s={palette === 'vintage70s'}
  class:is-newsprint={showRainbow}
  id="nostalgia"
  bind:this={stageEl}
  aria-label="01 Nostalgia — Interactive 1970s Yugoslavia 3D Physics Studio"
>
  <h1 class="sr-only">The Ćevapi Project — 1970s Yugoslavia Nostalgia</h1>

  {#if showRainbow}
    <!-- Aged 1970s vintage newspaper / archival paper stock texture, foxing vignette & subtle fold crease -->
    <div class="majors-3d__newsprint-paper" aria-hidden="true"></div>
    <div class="majors-3d__newsprint-grain" aria-hidden="true"></div>
  {/if}

  {#if palette === 'vintage70s'}
    <div class="v70-hero-stamp" aria-hidden="true">
      <span class="v70-num">01</span>
      <span class="v70-hero-stamp__sep">/</span>
      <span class="v70-num v70-num--year">1964</span>
    </div>
  {/if}

  {#if showRainbow}
    <!-- 4-Colour 1970s Curved Rainbow Backdrop (Desktop) -->
    <svg
      class="majors-3d__rainbow-bg majors-3d__rainbow-bg--desktop"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMinYMin slice"
      aria-hidden="true"
    >
      <path
        d="M 110 1200 L 110 420 A 280 280 0 0 1 390 140 L 2200 140"
        fill="none"
        stroke="#4A8B82"
        stroke-width="24"
      />
      <path
        d="M 142 1200 L 142 420 A 248 248 0 0 1 390 172 L 2200 172"
        fill="none"
        stroke="#D95D39"
        stroke-width="24"
      />
      <path
        d="M 174 1200 L 174 420 A 216 216 0 0 1 390 204 L 2200 204"
        fill="none"
        stroke="#E5A93B"
        stroke-width="24"
      />
      <path
        d="M 206 1200 L 206 420 A 184 184 0 0 1 390 236 L 2200 236"
        fill="none"
        stroke="#2B1810"
        stroke-width="24"
      />
    </svg>

    <!-- 4-Colour 1970s Curved Rainbow Backdrop (Mobile — hugs top & left edge so center copy stays 100% crisp) -->
    <svg
      class="majors-3d__rainbow-bg majors-3d__rainbow-bg--mobile"
      viewBox="0 0 390 844"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M 14 860 L 14 196 A 110 110 0 0 1 124 86 L 410 86"
        fill="none"
        stroke="#4A8B82"
        stroke-width="8"
      />
      <path
        d="M 25 860 L 25 196 A 99 99 0 0 1 124 97 L 410 97"
        fill="none"
        stroke="#D95D39"
        stroke-width="8"
      />
      <path
        d="M 36 860 L 36 196 A 88 88 0 0 1 124 108 L 410 108"
        fill="none"
        stroke="#E5A93B"
        stroke-width="8"
      />
      <path
        d="M 47 860 L 47 196 A 77 77 0 0 1 124 119 L 410 119"
        fill="none"
        stroke="#2B1810"
        stroke-width="8"
      />
    </svg>

    <!-- Dedicated Responsive Bottom-Right 1976 Yellow Fićo & Red K67 Kiosk (NEVER cropped at any width) -->
    <svg
      class="majors-3d__k67-corner"
      viewBox="0 -72 320 240"
      aria-hidden="true"
    >
      <defs>
        <filter id="v4SmokeBlur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <linearGradient id="v4SmokeGrad" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#5c4636" stop-opacity="0.72" />
          <stop offset="55%" stop-color="#7c6654" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#a08c78" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- Soft organic rising charcoal smoke wisps from K67 chimney -->
      <g class="majors-3d__smoke" filter="url(#v4SmokeBlur)">
        <path
          class="majors-3d__wisp majors-3d__wisp--1"
          d="M 234 36 C 228 22, 239 10, 232 -6 C 226 -18, 237 -32, 233 -46 C 237 -30, 244 -16, 239 -4 C 245 10, 238 24, 236 36 Z"
          fill="url(#v4SmokeGrad)"
        />
        <path
          class="majors-3d__wisp majors-3d__wisp--2"
          d="M 235 36 C 242 20, 229 6, 238 -10 C 245 -24, 232 -38, 240 -52 C 232 -36, 224 -22, 231 -8 C 225 8, 233 22, 233 36 Z"
          fill="url(#v4SmokeGrad)"
        />
        <path
          class="majors-3d__wisp majors-3d__wisp--3"
          d="M 234 36 C 230 24, 237 12, 234 -2 C 230 -16, 240 -28, 236 -42 C 242 -28, 238 -14, 240 -2 C 243 12, 237 24, 236 36 Z"
          fill="url(#v4SmokeGrad)"
        />
      </g>

      <!-- K67 Chimney -->
      <rect x="230" y="36" width="8" height="20" fill="#2B1810" />

      <!-- Red K67 Modular Kiosk -->
      <rect
        x="130"
        y="54"
        width="168"
        height="15"
        rx="2"
        fill="#D95D39"
        stroke="#2B1810"
        stroke-width="2.5"
      />
      <rect
        x="142"
        y="69"
        width="144"
        height="89"
        fill="#D95D39"
        stroke="#2B1810"
        stroke-width="2.5"
      />
      <rect x="143.5" y="70.5" width="141" height="8" fill="#7A2E14" opacity="0.45" />
      <line x1="176" y1="69" x2="176" y2="158" stroke="#2B1810" stroke-width="2" />
      <line x1="252" y1="69" x2="252" y2="158" stroke="#2B1810" stroke-width="2" />
      <line x1="142" y1="126" x2="286" y2="126" stroke="#2B1810" stroke-width="2" />
      <rect x="181" y="80" width="66" height="42" fill="#2B1810" />
      <rect x="218" y="108" width="9" height="14" fill="#F1E8D2" />
      <rect x="230" y="102" width="11" height="20" fill="#F1E8D2" />
      <rect x="142" y="150" width="144" height="8" fill="#2B1810" />

      <!-- Yellow Fićo (Zastava 750) parked in front of K67 -->
      <path
        d="M 16 144 C 14 132, 22 117, 36 106 C 51 95, 76 92, 102 93 C 122 94, 134 103, 143 115 L 171 119 C 179 121, 183 128, 183 139 L 183 146 L 16 146 Z"
        fill="#E5A93B"
        stroke="#2B1810"
        stroke-width="2.6"
        stroke-linejoin="round"
      />
      <path
        d="M 45 117 C 52 105, 67 100, 82 100 L 82 117 Z"
        fill="#F1E8D2"
        stroke="#2B1810"
        stroke-width="2.2"
        stroke-linejoin="round"
      />
      <path
        d="M 88 100 L 112 100 C 123 101, 131 108, 136 117 L 88 117 Z"
        fill="#F1E8D2"
        stroke="#2B1810"
        stroke-width="2.2"
        stroke-linejoin="round"
      />
      <line x1="85" y1="117" x2="85" y2="145" stroke="#2B1810" stroke-width="1.8" />
      <line x1="25" y1="126" x2="177" y2="126" stroke="#2B1810" stroke-width="1.6" />
      <line x1="92" y1="122" x2="100" y2="122" stroke="#2B1810" stroke-width="2.2" stroke-linecap="round" />
      <rect x="177" y="124" width="6" height="9" rx="2" fill="#F1E8D2" stroke="#2B1810" stroke-width="1.8" />
      <rect x="10" y="140" width="9" height="5" rx="1.5" fill="#2B1810" />
      <rect x="179" y="140" width="9" height="5" rx="1.5" fill="#2B1810" />
      <circle cx="52" cy="145" r="14" fill="#2B1810" />
      <circle cx="52" cy="145" r="7" fill="#F1E8D2" stroke="#E5A93B" stroke-width="2" />
      <circle cx="152" cy="145" r="14" fill="#2B1810" />
      <circle cx="152" cy="145" r="7" fill="#F1E8D2" stroke="#E5A93B" stroke-width="2" />

      <!-- Ground baseline -->
      <line x1="0" y1="159" x2="310" y2="159" stroke="#2B1810" stroke-width="2.6" stroke-linecap="round" />
    </svg>
  {/if}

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

  <div
    class="majors-3d__statement"
    class:is-stilllife={variant === 'stilllife'}
    class:is-flatlay={variant === 'flatlay'}
  >
    <p>
      1970s Yugoslavia nostalgia. Bold colours, plastic shine, hardwood charcoal &amp; zero delivery apps.
    </p>
  </div>

  {#if variant === 'flatlay'}
    <a href="#the-cevapi" class="majors-3d__scroll" aria-label="Scroll to The Ćevapi section">
      <span>SCROLL</span>
      <span class="majors-3d__scroll-arrow" aria-hidden="true">↓</span>
    </a>
  {/if}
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

    &.is-flatlay {
      border-bottom: 1px solid rgba(13, 13, 13, 0.08);

      .majors-3d__canvas {
        cursor: default;
      }
    }

    &.is-newsprint {
      background: #f1e8d2;
      color: #2b1810;
      border-bottom: 1px solid rgba(43, 24, 16, 0.22);

      .majors-3d__statement.is-flatlay p {
        color: #2b1810;
      }

      .majors-3d__scroll {
        color: rgba(43, 24, 16, 0.6);
      }
    }

    &__newsprint-paper {
      position: absolute;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background:
        /* Warm aged paper edge foxing & oxidized corners */
        radial-gradient(ellipse at 50% 48%, rgba(250, 244, 228, 0.42) 38%, rgba(164, 121, 68, 0.22) 86%, rgba(108, 69, 32, 0.34) 100%),
        /* Subtle vintage aging blotches */
        radial-gradient(circle at 12% 18%, rgba(154, 108, 54, 0.14) 0%, transparent 28%),
        radial-gradient(circle at 88% 82%, rgba(145, 98, 48, 0.16) 0%, transparent 32%),
        radial-gradient(circle at 84% 14%, rgba(160, 118, 62, 0.11) 0%, transparent 24%);
      box-shadow: inset 0 0 90px rgba(96, 62, 26, 0.2);
    }

    &__newsprint-grain {
      position: absolute;
      inset: 0;
      z-index: 4;
      pointer-events: none;
      opacity: 0.11;
      mix-blend-mode: multiply;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0.25'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23p)' fill='%233d2412'/%3E%3Ccircle cx='34' cy='58' r='1.1' fill='%232b1810' opacity='0.45'/%3E%3Ccircle cx='192' cy='42' r='0.9' fill='%232b1810' opacity='0.4'/%3E%3Ccircle cx='118' cy='214' r='1.2' fill='%235a3818' opacity='0.38'/%3E%3Ccircle cx='228' cy='176' r='0.8' fill='%232b1810' opacity='0.35'/%3E%3C/svg%3E");
      background-repeat: repeat;
      background-size: 260px 260px;
    }

    &__rainbow-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
      pointer-events: none;
      opacity: 0.9;
      mix-blend-mode: multiply;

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

    &__k67-corner {
      position: absolute;
      right: clamp(0.85rem, 3.6vw, 3.6rem);
      bottom: clamp(0.85rem, 2.8vh, 2.4rem);
      width: clamp(132px, 21vw, 310px);
      height: auto;
      z-index: 2;
      pointer-events: none;
      overflow: visible;
      mix-blend-mode: multiply;

      @media (max-width: 640px) {
        right: 0.75rem;
        bottom: 0.75rem;
        width: 118px;
        opacity: 0.92;
      }
    }

    &__wisp {
      opacity: 0;
      transform-origin: 234px 36px;
      animation: k67WispRise 5.4s ease-in-out infinite;

      &--2 {
        animation-delay: -1.8s;
      }

      &--3 {
        animation-delay: -3.6s;
      }
    }

    @keyframes k67WispRise {
      0% {
        transform: translate(0, 2px) scale(0.7, 0.55) skewX(0deg);
        opacity: 0;
      }
      22% {
        opacity: 0.72;
      }
      60% {
        transform: translate(-5px, -28px) scale(1.22, 1.15) skewX(-5deg);
        opacity: 0.45;
      }
      100% {
        transform: translate(6px, -62px) scale(1.65, 1.45) skewX(6deg);
        opacity: 0;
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
      max-width: min(86vw, 560px);
      padding: 0.85rem 1.35rem;
      text-align: center;
      margin-top: clamp(7rem, 18vh, 12.5rem);
      background: rgba(250, 246, 238, 0.72);
      backdrop-filter: blur(6px);
      border: 1px solid rgba(13, 13, 13, 0.08);

      &.is-stilllife {
        margin-top: clamp(0.5rem, 2vh, 1.5rem);
      }

      &.is-flatlay {
        position: absolute;
        bottom: clamp(4.6rem, 11vh, 6.8rem);
        left: 50%;
        transform: translateX(-50%);
        width: min(90vw, 520px);
        margin-top: 0;
        padding: 0;
        background: transparent;
        backdrop-filter: none;
        border: 0;

        p {
          font-size: clamp(0.95rem, 1.35vw, 1.15rem);
          font-weight: 400;
          line-height: 1.52;
          color: #262421;
        }
      }

      p {
        margin: 0;
        font-family: 'Space Grotesk', sans-serif;
        font-weight: 500;
        font-size: clamp(1.02rem, 1.85vw, 1.42rem);
        line-height: 1.48;
        letter-spacing: -0.015em;
        color: #1a1917;
      }
    }

    &__scroll {
      position: absolute;
      bottom: 1.35rem;
      left: 50%;
      transform: translateX(-50%);
      z-index: 6;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 0.18rem;
      text-decoration: none;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.66rem;
      font-weight: 500;
      letter-spacing: 0.16em;
      color: rgba(26, 25, 23, 0.48);
      transition: color 0.16s ease, transform 0.16s ease;

      &:hover {
        color: #0d0d0d;
        transform: translate(-50%, 2px);
      }
    }

    &__scroll-arrow {
      font-size: 0.9rem;
      line-height: 1;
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
