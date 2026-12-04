<script lang="ts">
  import * as THREE from 'three';

  type ObjectKind = 'k67-red' | 'k67-blue' | 'bottle' | 'tetrapak' | 'block';

  interface PhysicsBody {
    mesh: THREE.Object3D;
    vx: number;
    vy: number;
    rx: number;
    ry: number;
    rz: number;
    radius: number;
  }

  let stageEl = $state<HTMLDivElement | null>(null);
  let canvasEl = $state<HTMLCanvasElement | null>(null);

  let zeroG = $state(false);
  let paused = $state(false);
  let webglAvailable = $state(true);
  let objectCount = $state(0);

  let dropMoreFn: (() => void) | null = null;

  function createK67Mesh(
    bodyColor: number,
    disposables: Array<{ dispose: () => void }>
  ): THREE.Group {
    const group = new THREE.Group();

    const shellGeo = new THREE.BoxGeometry(1.18, 1.24, 1.12);
    const shellMat = new THREE.MeshStandardMaterial({
      color: bodyColor,
      roughness: 0.28,
      metalness: 0.08,
    });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    group.add(shell);

    const glassGeo = new THREE.BoxGeometry(1.22, 0.46, 0.72);
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x11151c,
      roughness: 0.14,
      metalness: 0.45,
    });
    const frontGlass = new THREE.Mesh(glassGeo, glassMat);
    frontGlass.position.y = 0.16;
    group.add(frontGlass);

    const sideGlassGeo = new THREE.BoxGeometry(0.72, 0.46, 1.16);
    const sideGlass = new THREE.Mesh(sideGlassGeo, glassMat);
    sideGlass.position.y = 0.16;
    group.add(sideGlass);

    const trimGeo = new THREE.BoxGeometry(1.24, 0.12, 1.18);
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xfbf9f4,
      roughness: 0.45,
      metalness: 0.05,
    });
    const roofTrim = new THREE.Mesh(trimGeo, trimMat);
    roofTrim.position.y = 0.56;
    group.add(roofTrim);

    disposables.push(shellGeo, shellMat, glassGeo, glassMat, sideGlassGeo, trimGeo, trimMat);
    return group;
  }

  function createAmberBottleMesh(disposables: Array<{ dispose: () => void }>): THREE.Group {
    const group = new THREE.Group();
    const profile = [
      new THREE.Vector2(0.0, -0.78),
      new THREE.Vector2(0.28, -0.78),
      new THREE.Vector2(0.30, -0.14),
      new THREE.Vector2(0.22, 0.18),
      new THREE.Vector2(0.11, 0.46),
      new THREE.Vector2(0.11, 0.72),
      new THREE.Vector2(0.14, 0.76),
      new THREE.Vector2(0.0, 0.78),
    ];

    const bottleGeo = new THREE.LatheGeometry(profile, 22);
    const bottleMat = new THREE.MeshStandardMaterial({
      color: 0x8b3a0e,
      roughness: 0.18,
      metalness: 0.22,
    });
    const bottle = new THREE.Mesh(bottleGeo, bottleMat);
    group.add(bottle);

    const labelGeo = new THREE.CylinderGeometry(0.305, 0.305, 0.44, 22, 1, true);
    const labelMat = new THREE.MeshStandardMaterial({
      color: 0xf7c948,
      roughness: 0.52,
      side: THREE.DoubleSide,
    });
    const label = new THREE.Mesh(labelGeo, labelMat);
    label.position.y = -0.34;
    group.add(label);

    const capGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.08, 16);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xee4b2b,
      roughness: 0.35,
      metalness: 0.4,
    });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 0.79;
    group.add(cap);

    disposables.push(bottleGeo, bottleMat, labelGeo, labelMat, capGeo, capMat);
    return group;
  }

  function createTetraPakMesh(disposables: Array<{ dispose: () => void }>): THREE.Group {
    const group = new THREE.Group();
    const tetraGeo = new THREE.TetrahedronGeometry(0.74, 0);
    const tetraMat = new THREE.MeshStandardMaterial({
      color: 0xf6f1e7,
      roughness: 0.58,
      metalness: 0.04,
    });
    const carton = new THREE.Mesh(tetraGeo, tetraMat);
    group.add(carton);

    const bandGeo = new THREE.TorusGeometry(0.36, 0.08, 10, 20);
    const bandMat = new THREE.MeshStandardMaterial({
      color: 0xee4b2b,
      roughness: 0.48,
    });
    const band = new THREE.Mesh(bandGeo, bandMat);
    band.rotation.x = Math.PI / 2.6;
    group.add(band);

    disposables.push(tetraGeo, tetraMat, bandGeo, bandMat);
    return group;
  }

  function createMatteBlockMesh(disposables: Array<{ dispose: () => void }>): THREE.Mesh {
    const geo = new THREE.BoxGeometry(0.86, 0.86, 0.86);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0d0d0d,
      roughness: 0.65,
      metalness: 0.12,
    });
    disposables.push(geo, mat);
    return new THREE.Mesh(geo, mat);
  }

  $effect(() => {
    const canvas = canvasEl;
    const container = stageEl;
    if (!canvas || !container) return;

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mqReduced.matches) {
      paused = true;
    }

    // Check WebGL safely before instantiating Three.js renderer so zero errors occur on headless/disabled GPUs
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

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 420);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0, 12.2);

    const ambient = new THREE.AmbientLight(0xffffff, 1.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff7e6, 2.2);
    keyLight.position.set(6, 9, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xee4b2b, 1.0);
    rimLight.position.set(-7, -5, 6);
    scene.add(rimLight);

    const bodies: PhysicsBody[] = [];
    const KINDS: ObjectKind[] = ['k67-red', 'bottle', 'tetrapak', 'k67-blue', 'bottle', 'block'];

    function boundsHalfWidth(): number {
      const aspect = (container?.clientWidth || 1000) / Math.max(container?.clientHeight || 560, 1);
      return Math.max(3.6, 5.2 * aspect);
    }

    function spawnBody(kind: ObjectKind, fromTop = false) {
      let mesh: THREE.Object3D;
      let radius = 0.72;
      if (kind === 'k67-red') {
        mesh = createK67Mesh(0xee4b2b, disposables);
        radius = 0.82;
      } else if (kind === 'k67-blue') {
        mesh = createK67Mesh(0x2448e8, disposables);
        radius = 0.82;
      } else if (kind === 'bottle') {
        mesh = createAmberBottleMesh(disposables);
        radius = 0.74;
      } else if (kind === 'tetrapak') {
        mesh = createTetraPakMesh(disposables);
        radius = 0.7;
      } else {
        mesh = createMatteBlockMesh(disposables);
        radius = 0.65;
      }

      const hw = boundsHalfWidth() - 1.0;
      mesh.position.set(
        (Math.random() * 2 - 1) * hw,
        fromTop ? 5.6 + Math.random() * 1.5 : (Math.random() * 2 - 1) * 4.2,
        (Math.random() * 2 - 1) * 1.8
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      scene.add(mesh);

      bodies.push({
        mesh,
        vx: (Math.random() - 0.5) * 0.036,
        vy: fromTop ? -(0.02 + Math.random() * 0.025) : (Math.random() - 0.5) * 0.028,
        rx: (Math.random() - 0.5) * 0.022,
        ry: (Math.random() - 0.5) * 0.024,
        rz: (Math.random() - 0.5) * 0.016,
        radius,
      });
      objectCount = bodies.length;
    }

    for (let i = 0; i < 14; i++) {
      spawnBody(KINDS[i % KINDS.length], false);
    }

    dropMoreFn = () => {
      if (bodies.length >= 28) {
        const oldest = bodies.shift();
        if (oldest) scene.remove(oldest.mesh);
      }
      spawnBody(KINDS[Math.floor(Math.random() * KINDS.length)], true);
    };

    const pointerNdc = new THREE.Vector2(99, 99);
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const onPointerClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = (((e.clientX - rect.left) / rect.width) * 2 - 1) * boundsHalfWidth();
      const py = (-((e.clientY - rect.top) / rect.height) * 2 + 1) * 4.9;
      for (const b of bodies) {
        const dx = b.mesh.position.x - px;
        const dy = b.mesh.position.y - py;
        const dist = Math.hypot(dx, dy) || 0.25;
        if (dist < 4.5) {
          const force = (1 - dist / 4.5) * 0.14;
          b.vx += (dx / dist) * force;
          b.vy += (dy / dist) * force + 0.055;
        }
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('click', onPointerClick);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 420);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!paused) {
        const hw = boundsHalfWidth();
        const hh = 4.65;
        const gravity = zeroG ? 0 : -0.0014;

        const worldMouseX = pointerNdc.x * hw;
        const worldMouseY = pointerNdc.y * hh;

        for (const b of bodies) {
          b.vy += gravity;

          // Subtle pointer repulsion when cursor sweeps nearby
          const mdx = b.mesh.position.x - worldMouseX;
          const mdy = b.mesh.position.y - worldMouseY;
          const mDist = Math.hypot(mdx, mdy);
          if (mDist > 0.05 && mDist < 2.1) {
            b.vx += (mdx / mDist) * 0.0045;
            b.vy += (mdy / mDist) * 0.0045;
          }

          b.vx *= 0.996;
          b.vy = Math.max(-0.16, Math.min(0.16, b.vy * 0.996));

          b.mesh.position.x += b.vx;
          b.mesh.position.y += b.vy;
          b.mesh.rotation.x += b.rx;
          b.mesh.rotation.y += b.ry;
          b.mesh.rotation.z += b.rz;

          if (b.mesh.position.x > hw - b.radius) {
            b.mesh.position.x = hw - b.radius;
            b.vx = -Math.abs(b.vx) * 0.88;
          } else if (b.mesh.position.x < -hw + b.radius) {
            b.mesh.position.x = -hw + b.radius;
            b.vx = Math.abs(b.vx) * 0.88;
          }

          if (!zeroG && b.mesh.position.y < -hh - 1.2) {
            b.mesh.position.y = hh + 1.1;
            b.mesh.position.x = (Math.random() * 2 - 1) * (hw - 1);
            b.vy = -(0.015 + Math.random() * 0.025);
          } else if (zeroG) {
            if (b.mesh.position.y > hh - b.radius) {
              b.mesh.position.y = hh - b.radius;
              b.vy = -Math.abs(b.vy) * 0.9;
            } else if (b.mesh.position.y < -hh + b.radius) {
              b.mesh.position.y = -hh + b.radius;
              b.vy = Math.abs(b.vy) * 0.9;
            }
          }
        }
      }
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('click', onPointerClick);
      window.removeEventListener('resize', onResize);
      dropMoreFn = null;
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
    };
  });
</script>

<div class="n3d-stage" bind:this={stageEl}>
  {#if webglAvailable}
    <canvas bind:this={canvasEl} class="n3d-stage__canvas" aria-label="Interactive 3D falling Yugoslavian nostalgic artifacts"></canvas>
  {:else}
    <!-- Graceful zero-error CSS/SVG fallback when headless GPU/WebGL is disabled -->
    <div class="n3d-fallback" aria-hidden="true">
      <div class="n3d-float n3d-float--1">K67</div>
      <div class="n3d-float n3d-float--2">COCKTA</div>
      <div class="n3d-float n3d-float--3">JOGURT</div>
      <div class="n3d-float n3d-float--4">1964</div>
    </div>
  {/if}

  <!-- The Majors Agency Cobalt-Highlighted Monospace Manifesto -->
  <div class="n3d-manifesto">
    <p class="n3d-manifesto__line">
      <span>Selling vintage 1970s–80s Balkan nostalgia &mdash;</span>
    </p>
    <p class="n3d-manifesto__line">
      <span>K67 kiosks, Jugoplastika terraces, cold herbal soda</span>
    </p>
    <p class="n3d-manifesto__line">
      <span>&amp; wood-fired somun in the heart of Melbourne.</span>
    </p>
  </div>

  <!-- Minimal Physics HUD -->
  <div class="n3d-hud">
    <span class="mono n3d-hud__count">3D ARTIFACTS: {webglAvailable ? objectCount : 'FALLBACK'}</span>
    <div class="n3d-hud__btns">
      <button type="button" onclick={() => dropMoreFn?.()} disabled={!webglAvailable}>
        + DROP MORE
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
    position: relative;
    width: 100%;
    height: clamp(460px, 68vh, 660px);
    background: #fbf9f4;
    border-top: 2px solid #0d0d0d;
    border-bottom: 2px solid #0d0d0d;
    overflow: hidden;
    display: grid;
    place-items: center;

    &__canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      cursor: grab;

      &:active {
        cursor: grabbing;
      }
    }
  }

  .n3d-manifesto {
    position: relative;
    z-index: 4;
    pointer-events: none;
    text-align: center;
    padding-inline: 1rem;
    max-width: 960px;
    display: grid;
    gap: 0.42rem;

    &__line {
      margin: 0;

      span {
        display: inline-block;
        background: #2448e8;
        color: #fbf9f4;
        font-family: 'IBM Plex Mono', monospace;
        font-weight: 700;
        font-size: clamp(0.84rem, 1.85vw, 1.38rem);
        line-height: 1.35;
        padding: 0.34rem 0.72rem;
        border: 2px solid #0d0d0d;
        box-shadow: 4px 4px 0 #0d0d0d;
      }
    }
  }

  .n3d-hud {
    position: absolute;
    bottom: 1rem;
    inset-inline: 1rem;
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
      color: #f7c948;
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
          background: #f7c948;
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

  .n3d-fallback {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }

  .n3d-float {
    position: absolute;
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 1.2rem;
    border: 2px solid #0d0d0d;
    box-shadow: 4px 4px 0 #0d0d0d;
    padding: 0.7rem 1rem;
    animation: float-bob 6s ease-in-out infinite;

    &--1 { top: 14%; left: 8%; background: #ee4b2b; color: #fbf9f4; }
    &--2 { top: 18%; right: 10%; background: #f7c948; color: #0d0d0d; animation-delay: 1.2s; }
    &--3 { bottom: 20%; left: 14%; background: #2448e8; color: #fbf9f4; animation-delay: 2.4s; }
    &--4 { bottom: 22%; right: 14%; background: #0d0d0d; color: #f6f1e7; animation-delay: 3.1s; }
  }

  @keyframes float-bob {
    0%, 100% { transform: translateY(0) rotate(-3deg); }
    50% { transform: translateY(-16px) rotate(4deg); }
  }
</style>
