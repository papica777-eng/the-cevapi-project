<script lang="ts">
  import * as THREE from 'three';
  import { siteMode } from '../lib/siteMode.svelte';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;
  const isStudio = $derived(siteMode.current === 'option2');

  interface FallingTetra {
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
    {
      bg: '#5e0f1d',
      band: '#f4a917',
      text: '#f4a917',
      sub: '#fbf9f4',
      badge: '0.25L',
      useGoldLogo: true,
    },
    {
      bg: '#ee4b2b',
      band: '#f6f1e7',
      text: '#5e0f1d',
      sub: '#0d0d0d',
      badge: '3.2%',
      useGoldLogo: false,
    },
    {
      bg: '#f4a917',
      band: '#5e0f1d',
      text: '#5e0f1d',
      sub: '#0d0d0d',
      badge: 'WDFRD',
      useGoldLogo: false,
    },
  ];

  let stageEl = $state<HTMLDivElement | null>(null);
  let canvasEl = $state<HTMLCanvasElement | null>(null);

  let zeroG = $state(false);
  let paused = $state(false);
  let webglAvailable = $state(true);
  let objectCount = $state(0);

  let dropMoreFn: (() => void) | null = null;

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

    // Graphic bands positioned across upper & lower edge of triangle face
    ctx.fillStyle = theme.band;
    ctx.fillRect(0, 92, size, 42);
    ctx.fillRect(0, 410, size, 38);

    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, size - 20, size - 20);

    // Paint exact extracted ORIGIGI PDF logo across widest horizontal span of triangle UV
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

  function createOrigigiTetraTexture(theme: TetraTheme): {
    canvas: HTMLCanvasElement;
    tex: THREE.CanvasTexture;
    theme: TetraTheme;
  } {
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
    const mode = siteMode.current;
    const canvas = canvasEl;
    const container = stageEl;
    if (!canvas || !container) return;

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mqReduced.matches) {
      paused = true;
    }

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
    const measureTarget = (containerEl.closest('#nostalgia') as HTMLElement | null) ?? containerEl;
    const tanHalfFov = Math.tan((42 * Math.PI) / 360);

    function viewBounds(): { w: number; h: number; camZ: number; hw: number; hh: number } {
      const w = Math.max(measureTarget.clientWidth, 320);
      const h = Math.max(measureTarget.clientHeight, 440);
      const camZ = 12.6 * (h / 600);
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

    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff9ee, 2.6);
    keyLight.position.set(5, 9, 11);
    scene.add(keyLight);

    const specFill = new THREE.DirectionalLight(0xffffff, 1.65);
    specFill.position.set(-7, 4, 8);
    scene.add(specFill);

    const rimLight = new THREE.DirectionalLight(0xf4a917, 1.15);
    rimLight.position.set(0, -8, 6);
    scene.add(rimLight);

    const baseGeo = new THREE.TetrahedronGeometry(1.12, 0);
    const uvAttr = baseGeo.attributes.uv;
    if (uvAttr) {
      for (let i = 0; i < uvAttr.count; i += 3) {
        uvAttr.setXY(i, 0.5, 0.94);
        uvAttr.setXY(i + 1, 0.04, 0.12);
        uvAttr.setXY(i + 2, 0.96, 0.12);
      }
      uvAttr.needsUpdate = true;
    }
    disposables.push(baseGeo);

    const texBundles = TETRA_THEMES.map((theme) => createOrigigiTetraTexture(theme));
    const materials: THREE.MeshPhysicalMaterial[] = texBundles.map((bundle) => {
      const mat = new THREE.MeshPhysicalMaterial({
        map: bundle.tex,
        roughness: 0.14,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        reflectivity: 1.0,
      });
      disposables.push(bundle.tex, mat);
      return mat;
    });

    // Stamp exact original extracted PDF ORIGIGI SVG logo onto each CanvasTexture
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

    const bodies: FallingTetra[] = [];
    const studioGlyphGeos: THREE.BufferGeometry[] = [];
    const studioGlyphMats: THREE.Material[] = [];

    if (mode === 'option2') {
      const boxGeo = new THREE.BoxGeometry(1.48, 1.48, 1.48);
      const slabGeo = new THREE.BoxGeometry(1.06, 1.48, 0.22);
      disposables.push(boxGeo, slabGeo);

      const glyphs = ['Ć', 'E', 'V', 'A', 'P', 'I', '64', 'ORIGIGI'];
      glyphs.forEach((glyph, idx) => {
        const tex = createGlyphBlockTexture(glyph, idx % 4 === 3);
        const mat = new THREE.MeshPhysicalMaterial({
          map: tex,
          roughness: 0.68,
          metalness: 0.08,
          clearcoat: 0.25,
        });
        disposables.push(tex, mat);
        studioGlyphGeos.push(boxGeo);
        studioGlyphMats.push(mat);
      });

      // Cockta 1953 Vintage Billboard 3D Slab
      const loader = new THREE.TextureLoader();
      const cocktaTex = loader.load(asset('images/nostalgia-cockta-poster.webp'));
      cocktaTex.colorSpace = THREE.SRGBColorSpace;
      const cocktaMat = new THREE.MeshPhysicalMaterial({
        map: cocktaTex,
        roughness: 0.2,
        clearcoat: 0.9,
      });
      disposables.push(cocktaTex, cocktaMat);
      studioGlyphGeos.push(slabGeo);
      studioGlyphMats.push(cocktaMat);
    }

    function spawnTetra(idx: number, fromTop = false) {
      let mesh: THREE.Mesh;
      let scale = 0.88 + Math.random() * 0.36;

      if (mode === 'option2' && studioGlyphMats.length > 0 && idx % 3 !== 0) {
        const gIdx = idx % studioGlyphMats.length;
        mesh = new THREE.Mesh(studioGlyphGeos[gIdx], studioGlyphMats[gIdx]);
        scale = 0.78 + Math.random() * 0.42;
      } else {
        const mat = materials[idx % materials.length];
        mesh = new THREE.Mesh(baseGeo, mat);
      }
      mesh.scale.setScalar(scale);

      const { hw, hh } = viewBounds();
      const spreadX = Math.max(1.2, hw - 1.0);
      mesh.position.set(
        (Math.random() * 2 - 1) * spreadX,
        fromTop ? hh + 1.2 + Math.random() * 1.4 : (Math.random() * 2 - 1) * (hh - 0.8),
        (Math.random() * 2 - 1) * 1.8
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      scene.add(mesh);

      bodies.push({
        mesh,
        vy: -(0.011 + Math.random() * 0.01),
        vx: (Math.random() - 0.5) * 0.006,
        rx: (Math.random() - 0.5) * 0.012 + 0.004,
        ry: (Math.random() - 0.5) * 0.014 + 0.005,
        rz: (Math.random() - 0.5) * 0.008,
        scale,
      });
      objectCount = bodies.length;
    }

    for (let i = 0; i < 24; i++) {
      spawnTetra(i, false);
    }

    dropMoreFn = () => {
      if (bodies.length >= 36) {
        const oldest = bodies.shift();
        if (oldest) scene.remove(oldest.mesh);
      }
      spawnTetra(bodies.length, true);
    };

    const onPointerClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const { hw, hh } = viewBounds();
      const px = (((e.clientX - rect.left) / rect.width) * 2 - 1) * hw;
      const py = (-((e.clientY - rect.top) / rect.height) * 2 + 1) * hh;
      for (const b of bodies) {
        const dx = b.mesh.position.x - px;
        const dy = b.mesh.position.y - py;
        const dist = Math.hypot(dx, dy) || 0.3;
        if (dist < 4.5) {
          b.vx += (dx / dist) * 0.035;
          b.vy += 0.02;
          b.ry += 0.03;
        }
      }
    };
    canvas.addEventListener('click', onPointerClick);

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
      if (!paused) {
        const { hw, hh } = viewBounds();
        const wallX = Math.max(1.0, hw - 0.85);

        for (const b of bodies) {
          if (!zeroG) {
            b.vy = Math.max(-0.024, b.vy - 0.00025);
          } else {
            b.vy *= 0.992;
          }
          b.vx *= 0.988;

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

          if (!zeroG && mode !== 'option2' && b.mesh.position.y < -hh - 1.4) {
            b.mesh.position.y = hh + 1.4;
            b.mesh.position.x = (Math.random() * 2 - 1) * wallX;
            b.vy = -(0.01 + Math.random() * 0.009);
          } else if (mode === 'option2') {
            if (!zeroG && b.mesh.position.y < -hh + 0.95) {
              b.mesh.position.y = -hh + 0.95;
              b.vy = Math.max(0.012, Math.abs(b.vy) * 0.74);
              b.vx += (Math.random() - 0.5) * 0.012;
              b.rz += (Math.random() - 0.5) * 0.014;
            } else if (b.mesh.position.y > hh - 0.95) {
              b.mesh.position.y = hh - 0.95;
              b.vy = -Math.abs(b.vy) * 0.8;
            }
          } else if (zeroG) {
            if (b.mesh.position.y > hh - 0.9) {
              b.mesh.position.y = hh - 0.9;
              b.vy = -Math.abs(b.vy) - 0.004;
            } else if (b.mesh.position.y < -hh + 0.9) {
              b.mesh.position.y = -hh + 0.9;
              b.vy = Math.abs(b.vy) + 0.004;
            }
          }
        }

        // Elastic pairwise body collisions in Studio 3D mode (TheMajors physics feel)
        if (mode === 'option2') {
          for (let i = 0; i < bodies.length; i++) {
            const a = bodies[i];
            for (let j = i + 1; j < bodies.length; j++) {
              const c = bodies[j];
              const dx = c.mesh.position.x - a.mesh.position.x;
              const dy = c.mesh.position.y - a.mesh.position.y;
              const minDist = (a.scale + c.scale) * 0.92;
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
                  const impulse = relVel * 0.85;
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
        }
      }
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('click', onPointerClick);
      window.removeEventListener('resize', onResize);
      resizeObs?.disconnect();
      dropMoreFn = null;
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
    };
  });
</script>

<div class="n3d-stage" class:n3d-stage--studio={isStudio} bind:this={stageEl}>
  {#if webglAvailable}
    <canvas bind:this={canvasEl} class="n3d-stage__canvas" aria-label="Falling glossy ORIGIGI 3D Tetra Pak pyramids and typography"></canvas>
  {:else}
    <div class="n3d-fallback" aria-hidden="true">
      <div class="n3d-tri n3d-tri--1">ORIGIGI</div>
      <div class="n3d-tri n3d-tri--2">0.25L</div>
      <div class="n3d-tri n3d-tri--3">ORIGIGI</div>
    </div>
  {/if}

  <div class="n3d-manifesto">
    {#if isStudio}
      <p class="n3d-manifesto__single">
        <mark>Taking people back to 1970s Yugoslavia — pure nostalgia, zero menus.</mark>
      </p>
    {:else}
      <p class="n3d-manifesto__line">
        <span>1970s–80s Balkan street nostalgia —</span>
      </p>
      <p class="n3d-manifesto__line">
        <span>bold plastic shine, falling ORIGIGI Tetra Pak</span>
      </p>
      <p class="n3d-manifesto__line">
        <span>&amp; charcoal craft in the heart of Melbourne.</span>
      </p>
    {/if}
  </div>

  <div class="n3d-hud">
    <span class="mono n3d-hud__count">
      {isStudio ? `THEMAJORS × CEVAPI 3D: ${webglAvailable ? objectCount : 'FALLBACK'}` : `ORIGIGI TETRA 3D: ${webglAvailable ? objectCount : 'FALLBACK'}`}
    </span>
    <div class="n3d-hud__btns">
      <button type="button" onclick={() => dropMoreFn?.()} disabled={!webglAvailable}>
        {isStudio ? '+ DROP OBJECT' : '+ DROP TETRA'}
      </button>
      <button type="button" class:is-active={zeroG} onclick={() => (zeroG = !zeroG)} disabled={!webglAvailable}>
        {zeroG ? 'GRAVITY ON' : 'ZERO-G'}
      </button>
      <button type="button" class:is-active={paused} onclick={() => (paused = !paused)}>
        {paused ? 'RESUME' : 'PAUSE'}
      </button>
    </div>
  </div>
</div>

<style lang="scss">
  .n3d-stage {
    position: static;
    width: 100%;
    height: clamp(430px, 60vh, 560px);
    background: transparent;
    border-top: 2px solid #0d0d0d;
    display: grid;
    grid-template-rows: 1fr auto;
    place-items: center;
    pointer-events: none;

    &__canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      display: block;
      cursor: pointer;
      pointer-events: auto;
    }
  }

  .n3d-manifesto {
    position: relative;
    z-index: 4;
    pointer-events: none;
    text-align: center;
    padding-inline: 1rem;
    max-width: 920px;
    display: grid;
    gap: 0.42rem;

    &__line {
      margin: 0;

      span {
        display: inline-block;
        background: #5e0f1d;
        color: #fbf9f4;
        font-family: 'IBM Plex Mono', monospace;
        font-weight: 700;
        font-size: clamp(0.84rem, 1.85vw, 1.35rem);
        line-height: 1.35;
        padding: 0.34rem 0.72rem;
        border: 2px solid #0d0d0d;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 4px 4px 0 #f4a917;
      }
    }
  }

  .n3d-hud {
    position: relative;
    align-self: end;
    width: 100%;
    max-width: 1320px;
    margin-inline: auto;
    padding: 0 1.25rem 1.15rem;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.65rem;
    pointer-events: none;

    &__count {
      pointer-events: auto;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      background: #0d0d0d;
      color: #f4a917;
      padding: 0.34rem 0.65rem;
      border: 1.5px solid #0d0d0d;
    }

    &__btns {
      pointer-events: auto;
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;

      button {
        font-family: 'IBM Plex Mono', monospace;
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        background: #fbf9f4;
        color: #0d0d0d;
        border: 2px solid #0d0d0d;
        box-shadow: 2px 2px 0 #0d0d0d;
        padding: 0.34rem 0.68rem;
        cursor: pointer;

        &:hover:not(:disabled) {
          background: #f4a917;
        }

        &.is-active {
          background: #ee4b2b;
          color: #fbf9f4;
        }

        &:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
      }
    }
  }

  .n3d-stage--studio {
    height: 100svh;
    min-height: 100svh;
    background: #ffffff;
  }

  .n3d-manifesto__single {
    margin: 0 auto;
    max-width: min(92vw, 760px);

    mark {
      background: #f4a917;
      color: #0d0d0d;
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: clamp(1.35rem, 3.6vw, 2.95rem);
      line-height: 1.25;
      letter-spacing: -0.025em;
      padding: 0.22rem 0.55rem;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
    }
  }

  .n3d-stage--studio .n3d-hud__count {
    background: #0d0d0d;
    color: #ffffff;
  }

  .n3d-fallback {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }

  .n3d-tri {
    position: absolute;
    width: 110px;
    height: 98px;
    clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
    display: grid;
    place-items: end center;
    padding-bottom: 14px;
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 0.78rem;
    animation: tri-fall 6s linear infinite;

    &--1 { top: 10%; left: 12%; background: #5e0f1d; color: #f4a917; }
    &--2 { top: 20%; right: 14%; background: #ee4b2b; color: #fbf9f4; animation-delay: 1.5s; }
    &--3 { bottom: 18%; left: 22%; background: #f4a917; color: #5e0f1d; animation-delay: 3s; }
  }

  @keyframes tri-fall {
    0% { transform: translateY(-25px) rotate(-6deg); }
    50% { transform: translateY(25px) rotate(6deg); }
    100% { transform: translateY(-25px) rotate(-6deg); }
  }
</style>
