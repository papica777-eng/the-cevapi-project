<script lang="ts">
  import * as THREE from 'three';
  import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
  import * as CANNON from 'cannon-es';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  interface PhysicsEntry {
    mesh: THREE.Object3D;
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
    world.addBody(floorBody);

    const ceilingBody = new CANNON.Body({ mass: 0, material: wallPhysMat });
    ceilingBody.addShape(new CANNON.Plane());
    ceilingBody.quaternion.setFromEuler(Math.PI / 2, 0, 0);
    ceilingBody.position.set(0, initial.hh - 0.35, 0);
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
    backWall.position.set(0, 0, -3.2);
    world.addBody(backWall);

    const frontWall = new CANNON.Body({ mass: 0, material: wallPhysMat });
    frontWall.addShape(new CANNON.Plane());
    frontWall.quaternion.setFromEuler(0, Math.PI, 0);
    frontWall.position.set(0, 0, 2.6);
    world.addBody(frontWall);

    // 1. ORIGIGI 3D Tetra Pak Geometries & Glossy Materials (compact ~0.78x scale)
    const tetraGeo = new THREE.TetrahedronGeometry(0.84, 0);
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

    // Sleek dark braided hanging ropes/cords anchored cleanly past top viewport edge during descent
    const ropeGeo = new THREE.CylinderGeometry(0.042, 0.042, 10.5, 12);
    const leftRope = new THREE.Mesh(ropeGeo, bracketMat);
    leftRope.position.set(-clockOuterSize * 0.22, clockOuterSize * 0.5 + 5.2, -0.05);
    const rightRope = new THREE.Mesh(ropeGeo, bracketMat);
    rightRope.position.set(clockOuterSize * 0.22, clockOuterSize * 0.5 + 5.2, -0.05);
    clockGroup.add(leftRope, rightRope);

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

    let clockTargetY = initial.hh * 0.56;
    const clockStartY = initial.hh + clockOuterSize * 0.95;
    const descentStartMs = performance.now();
    const DESCENT_DURATION_MS = 2600;

    clockGroup.position.set(0, clockStartY, -0.35);
    clockGroup.rotation.set(0.05, -0.04, 0.0);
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
    const spreadX = Math.max(2.4, initial.hw - 1.0);
    const spreadY = Math.max(2.6, initial.hh - 1.0);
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

      let sx = -spreadX + ((col + 0.5) / cols) * (spreadX * 2) + (Math.random() - 0.5) * 0.6;
      const sy = spreadY - ((row + 0.5) / rows) * (spreadY * 2) + (Math.random() - 0.5) * 0.5;
      if (Math.abs(sx) < clockOuterSize * 0.78 && sy > clockTargetY - clockOuterSize * 0.78) {
        sx = sx >= 0 ? clockOuterSize * 1.02 : -clockOuterSize * 1.02;
      }

      const body = new CANNON.Body({
        mass,
        material: plasticPhysMat,
        linearDamping: 0.012,
        angularDamping: 0.02,
      });
      body.addShape(shape);
      body.position.set(sx, sy, (Math.random() * 2 - 1) * 1.5);

      const angle = Math.random() * Math.PI * 2;
      const drift = 0.45 + Math.random() * 0.5;
      body.velocity.set(
        Math.cos(angle) * drift,
        Math.sin(angle) * drift,
        (Math.random() - 0.5) * 0.2
      );
      body.quaternion.setFromEuler(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      body.angularVelocity.set(
        (Math.random() - 0.5) * 0.44,
        (Math.random() - 0.5) * 0.44,
        (Math.random() - 0.5) * 0.36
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

    // 4 Retro 1970s Audio Cassettes (reduced count for airy composition)
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(cassetteGeo, cassetteMatSets[i % cassetteMatSets.length]);
      addEntry(m, new CANNON.Box(new CANNON.Vec3(0.68, 0.42, 0.12)), 0.95, 0.68);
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
      floorBody.position.y = -hh + 0.35;
      ceilingBody.position.y = hh - 0.35;
      leftWall.position.x = -hw + 0.2;
      rightWall.position.x = hw - 0.2;

      clockTargetY = hh * 0.56;
      if (performance.now() - descentStartMs >= DESCENT_DURATION_MS) {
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

      // Smooth 2.6s ease-out rope descent of the Hero Iskra Clock + subtle damped pendulum settle sway
      const rawT = Math.min(1, Math.max(0, (now - descentStartMs) / DESCENT_DURATION_MS));
      const eased = 1 - Math.pow(1 - rawT, 3);
      const curClockY = clockStartY + (clockTargetY - clockStartY) * eased;
      clockGroup.position.y = curClockY;
      clockBumperBody.position.y = curClockY;
      clockGroup.rotation.z = Math.sin(rawT * Math.PI * 3.5) * 0.045 * (1 - rawT);

      // Update live real-time Melbourne (AEDT/AEST) clock hands every frame
      const melb = getMelbourneTimeParts();
      const smoothSec = melb.seconds + melb.ms / 1000;
      const smoothMin = melb.minutes + smoothSec / 60;
      const smoothHour = melb.hours + smoothMin / 60;
      secPivot.rotation.z = -(smoothSec / 60) * Math.PI * 2;
      minPivot.rotation.z = -(smoothMin / 60) * Math.PI * 2;
      hourPivot.rotation.z = -(smoothHour / 12) * Math.PI * 2;
      clockGroup.rotation.y = -0.04 + Math.sin(now * 0.0006) * 0.03;

      const { hw, hh } = viewBounds();
      for (const en of entries) {
        // True weightless Antigravity cruise — slow dreamy drift across full 100svh viewport
        if (en.body !== grabbedBody) {
          const speed = en.body.velocity.length();
          if (speed < 0.38) {
            const ang = Math.random() * Math.PI * 2;
            en.body.velocity.set(
              Math.cos(ang) * 0.65,
              Math.sin(ang) * 0.65,
              (Math.random() - 0.5) * 0.14
            );
          } else if (speed > 2.8) {
            en.body.velocity.scale(2.8 / speed, en.body.velocity);
          }

          if (Math.abs(en.body.position.x) > hw + 1.5 || Math.abs(en.body.position.y) > hh + 1.5) {
            en.body.position.set(
              Math.max(-hw + 1, Math.min(hw - 1, en.body.position.x)),
              Math.max(-hh + 1, Math.min(hh - 1, en.body.position.y)),
              0
            );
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
