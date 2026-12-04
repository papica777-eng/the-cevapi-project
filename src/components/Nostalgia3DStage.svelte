<script lang="ts">
  import * as THREE from 'three';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  interface FallingBody {
    mesh: THREE.Mesh;
    vy: number;
    vx: number;
    rx: number;
    ry: number;
    rz: number;
    scale: number;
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
    { bg: '#5e0f1d', band: '#f4a917', text: '#f4a917', sub: '#fbf9f4', badge: '0.25L', useGoldLogo: true },
    { bg: '#ee4b2b', band: '#f6f1e7', text: '#5e0f1d', sub: '#0d0d0d', badge: '3.2%', useGoldLogo: false },
    { bg: '#f4a917', band: '#5e0f1d', text: '#5e0f1d', sub: '#0d0d0d', badge: 'ORIGIGI', useGoldLogo: false },
  ];

  let stageEl = $state<HTMLDivElement | null>(null);
  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let webglAvailable = $state(true);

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
    ctx.fillRect(0, 92, size, 42);
    ctx.fillRect(0, 410, size, 38);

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
    ctx.fillText('1978 · MELBOURNE', size / 2, 56);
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

  function createGlyphBlockTexture(glyph: string, accent = false): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = accent ? '#5e0f1d' : '#0f0f0f';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = accent ? '#f4a917' : '#2a2a2a';
      ctx.lineWidth = 14;
      ctx.strokeRect(14, 14, 484, 484);

      ctx.fillStyle = accent ? '#f4a917' : '#f7f7f5';
      ctx.font = glyph.length > 2 ? '800 108px sans-serif' : '800 280px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(glyph, 256, 268);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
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
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      webglAvailable = false;
      return;
    }

    const disposables: Array<{ dispose: () => void }> = [];
    const scene = new THREE.Scene();

    const containerEl = container;
    const measureTarget = (containerEl.closest('#the-cevapi') as HTMLElement | null) ?? containerEl;
    const tanHalfFov = Math.tan((42 * Math.PI) / 360);

    function viewBounds() {
      const w = Math.max(measureTarget.clientWidth, 320);
      const h = Math.max(measureTarget.clientHeight, 520);
      const camZ = 12.8 * (h / 620);
      const hh = camZ * tanHalfFov;
      const hw = hh * (w / h);
      return { w, h, camZ, hw, hh };
    }

    const initial = viewBounds();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initial.w, initial.h, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const camera = new THREE.PerspectiveCamera(42, initial.w / initial.h, 0.1, 200);
    camera.position.set(0, 0, initial.camZ);

    scene.add(new THREE.AmbientLight(0xffffff, 1.45));

    const keyLight = new THREE.DirectionalLight(0xfff9ee, 2.5);
    keyLight.position.set(5, 9, 11);
    scene.add(keyLight);

    const specFill = new THREE.DirectionalLight(0xffffff, 1.55);
    specFill.position.set(-7, 4, 8);
    scene.add(specFill);

    const rimLight = new THREE.DirectionalLight(0xf4a917, 1.05);
    rimLight.position.set(0, -8, 6);
    scene.add(rimLight);

    // 3D Geometry 1: ORIGIGI Tetra Pak pyramids
    const tetraGeo = new THREE.TetrahedronGeometry(1.16, 0);
    const uvAttr = tetraGeo.attributes.uv;
    if (uvAttr) {
      for (let i = 0; i < uvAttr.count; i += 3) {
        uvAttr.setXY(i, 0.5, 0.94);
        uvAttr.setXY(i + 1, 0.04, 0.12);
        uvAttr.setXY(i + 2, 0.96, 0.12);
      }
      uvAttr.needsUpdate = true;
    }

    // 3D Geometry 2 & 3: Matte black letter cubes + vintage poster slabs
    const boxGeo = new THREE.BoxGeometry(1.48, 1.48, 1.48);
    const slabGeo = new THREE.BoxGeometry(1.06, 1.48, 0.22);
    disposables.push(tetraGeo, boxGeo, slabGeo);

    const texBundles = TETRA_THEMES.map((theme) => createOrigigiTetraTexture(theme));
    const tetraMats = texBundles.map((bundle) => {
      const mat = new THREE.MeshPhysicalMaterial({
        map: bundle.tex,
        roughness: 0.14,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      });
      disposables.push(bundle.tex, mat);
      return mat;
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

    const extraGeos: THREE.BufferGeometry[] = [];
    const extraMats: THREE.Material[] = [];

    const glyphs = ['Ć', 'E', 'V', 'A', 'P', 'I', '64', 'ORIGIGI'];
    glyphs.forEach((glyph, idx) => {
      const tex = createGlyphBlockTexture(glyph, idx % 4 === 3);
      const mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.65,
        metalness: 0.08,
        clearcoat: 0.25,
      });
      disposables.push(tex, mat);
      extraGeos.push(boxGeo);
      extraMats.push(mat);
    });

    const loader = new THREE.TextureLoader();
    for (const posterRel of [
      'images/nostalgia-cockta-poster.webp',
      'images/pin-tetrapak-1950.webp',
      'images/pin-iskra-clock.webp',
      'images/pin-sadni-jogurt.webp',
    ]) {
      const pTex = loader.load(asset(posterRel));
      pTex.colorSpace = THREE.SRGBColorSpace;
      const pMat = new THREE.MeshPhysicalMaterial({
        map: pTex,
        roughness: 0.22,
        clearcoat: 0.85,
      });
      disposables.push(pTex, pMat);
      extraGeos.push(slabGeo);
      extraMats.push(pMat);
    }

    const bodies: FallingBody[] = [];

    function spawnBody(idx: number) {
      let mesh: THREE.Mesh;
      let scale = 0.86 + Math.random() * 0.42;

      if (idx % 3 !== 0) {
        const gIdx = idx % extraMats.length;
        mesh = new THREE.Mesh(extraGeos[gIdx], extraMats[gIdx]);
        scale = 0.78 + Math.random() * 0.38;
      } else {
        mesh = new THREE.Mesh(tetraGeo, tetraMats[idx % tetraMats.length]);
      }

      mesh.scale.setScalar(scale);

      const { hw, hh } = viewBounds();
      const spreadX = Math.max(1.2, hw - 1.0);
      mesh.position.set(
        (Math.random() * 2 - 1) * spreadX,
        (Math.random() * 2 - 1) * (hh - 1.0),
        (Math.random() * 2 - 1) * 1.6
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      scene.add(mesh);

      bodies.push({
        mesh,
        vy: -(0.008 + Math.random() * 0.01),
        vx: (Math.random() - 0.5) * 0.012,
        rx: (Math.random() - 0.5) * 0.012 + 0.004,
        ry: (Math.random() - 0.5) * 0.014 + 0.005,
        rz: (Math.random() - 0.5) * 0.008,
        scale,
      });
    }

    for (let i = 0; i < 22; i++) {
      spawnBody(i);
    }

    const onPointerKick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const { hw, hh } = viewBounds();
      const px = (((e.clientX - rect.left) / rect.width) * 2 - 1) * hw;
      const py = (-((e.clientY - rect.top) / rect.height) * 2 + 1) * hh;
      for (const b of bodies) {
        const dx = b.mesh.position.x - px;
        const dy = b.mesh.position.y - py;
        const dist = Math.hypot(dx, dy) || 0.3;
        if (dist < 4.8) {
          b.vx += (dx / dist) * 0.04;
          b.vy += 0.032;
          b.ry += 0.035;
        }
      }
    };
    canvas.addEventListener('click', onPointerKick);

    const onResize = () => {
      const { w, h, camZ } = viewBounds();
      camera.aspect = w / h;
      camera.position.z = camZ;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', onResize);
    const resizeObs =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => onResize()) : null;
    resizeObs?.observe(measureTarget);

    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const { hw, hh } = viewBounds();
      const wallX = Math.max(1.0, hw - 0.9);

      for (const b of bodies) {
        b.vy = Math.max(-0.028, b.vy - 0.0003);
        b.vx *= 0.992;

        b.mesh.position.x += b.vx;
        b.mesh.position.y += b.vy;
        b.mesh.rotation.x += b.rx;
        b.mesh.rotation.y += b.ry;
        b.mesh.rotation.z += b.rz;

        if (b.mesh.position.x > wallX) {
          b.mesh.position.x = wallX;
          b.vx = -Math.abs(b.vx);
        } else if (b.mesh.position.x < -wallX) {
          b.mesh.position.x = -wallX;
          b.vx = Math.abs(b.vx);
        }

        if (b.mesh.position.y < -hh + 0.95) {
          b.mesh.position.y = -hh + 0.95;
          b.vy = Math.max(0.015, Math.abs(b.vy) * 0.78);
          b.vx += (Math.random() - 0.5) * 0.014;
          b.rz += (Math.random() - 0.5) * 0.014;
        } else if (b.mesh.position.y > hh - 0.95) {
          b.mesh.position.y = hh - 0.95;
          b.vy = -Math.abs(b.vy) * 0.8;
        }
      }

      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        for (let j = i + 1; j < bodies.length; j++) {
          const c = bodies[j];
          const dx = c.mesh.position.x - a.mesh.position.x;
          const dy = c.mesh.position.y - a.mesh.position.y;
          const minDist = (a.scale + c.scale) * 0.94;
          const distSq = dx * dx + dy * dy;
          if (distSq > 0.0001 && distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.mesh.position.x -= nx * overlap;
            a.mesh.position.y -= ny * overlap;
            c.mesh.position.x += nx * overlap;
            c.mesh.position.y += ny * overlap;

            const dvx = a.vx - c.vx;
            const dvy = a.vy - c.vy;
            const relVel = dvx * nx + dvy * ny;
            if (relVel > 0) {
              const impulse = relVel * 0.86;
              a.vx -= impulse * nx;
              a.vy -= impulse * ny;
              c.vx += impulse * nx;
              c.vy += impulse * ny;
              a.rx += ny * 0.008;
              c.ry -= nx * 0.008;
            }
          }
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('click', onPointerKick);
      window.removeEventListener('resize', onResize);
      resizeObs?.disconnect();
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
    };
  });
</script>

<section class="majors-stage" id="the-cevapi" bind:this={stageEl} aria-label="1970s Yugoslavia Philosophy">
  {#if webglAvailable}
    <canvas
      bind:this={canvasEl}
      class="majors-stage__canvas"
      aria-label="Interactive falling 3D ORIGIGI Tetra Pak pyramids and vintage artifacts"
    ></canvas>
  {:else}
    <div class="majors-fallback" aria-hidden="true">
      <div class="majors-tri majors-tri--1">ORIGIGI</div>
      <div class="majors-tri majors-tri--2">0.25L</div>
      <div class="majors-tri majors-tri--3">1964</div>
    </div>
  {/if}

  <div class="majors-statement">
    <p>
      <mark>
        1970s Yugoslavia nostalgia. Bold colours, plastic shine, hardwood charcoal &amp; zero delivery apps.
      </mark>
    </p>
  </div>
</section>

<style lang="scss">
  .majors-stage {
    position: relative;
    width: 100%;
    height: 100svh;
    min-height: 540px;
    background: #ffffff;
    color: #0d0d0d;
    border-bottom: 3px solid #0d0d0d;
    display: grid;
    place-items: center;
    overflow: hidden;

    &__canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      display: block;
      cursor: pointer;
    }
  }

  .majors-statement {
    position: relative;
    z-index: 6;
    pointer-events: none;
    max-width: min(92vw, 760px);
    padding-inline: 1rem;
    text-align: center;

    p {
      margin: 0;
    }

    mark {
      background: #233dff;
      color: #ffffff;
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: clamp(1.35rem, 3.6vw, 2.8rem);
      line-height: 1.32;
      letter-spacing: -0.025em;
      padding: 0.24rem 0.68rem;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
    }
  }

  .majors-fallback {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .majors-tri {
    position: absolute;
    width: 112px;
    height: 98px;
    clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
    display: grid;
    place-items: end center;
    padding-bottom: 14px;
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 0.78rem;
    animation: m-fall 6s linear infinite;

    &--1 { top: 12%; left: 12%; background: #5e0f1d; color: #f4a917; }
    &--2 { top: 22%; right: 14%; background: #ee4b2b; color: #ffffff; animation-delay: 1.5s; }
    &--3 { bottom: 18%; left: 24%; background: #233dff; color: #ffffff; animation-delay: 3s; }
  }

  @keyframes m-fall {
    0% { transform: translateY(-25px) rotate(-6deg); }
    50% { transform: translateY(25px) rotate(6deg); }
    100% { transform: translateY(-25px) rotate(-6deg); }
  }
</style>
