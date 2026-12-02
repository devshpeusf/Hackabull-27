import { gsap } from "@/lib/gsap";
import { createFlock, type Flock } from "./birds";
import { heroScene, type StageLayer } from "./config";
import { BACK_FRAGMENT, FRONT_FRAGMENT, VERTEX } from "./shaders";

/**
 * Brings the static hero to life: drifting clouds, wind in the grass and
 * bushes, and the bird flock.
 *
 * It reuses the <img> elements HeroStage already rendered as its textures
 * (their currentSrc is the AVIF/WebP that next/image picked for this screen),
 * so the animation costs no extra image downloads. If anything fails (no
 * WebGL, an image error) it returns null and the static hero simply stays.
 */

type LayerName = keyof typeof heroScene.layers;

type Pass = {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  textures: WebGLTexture[];
  uniforms: Record<string, WebGLUniformLocation | null>;
};

export type HeroSceneController = {
  destroy(): void;
};

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("createShader failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "shader compile failed");
  }
  return shader;
}

function createPass(
  canvas: HTMLCanvasElement,
  fragment: string,
  images: HTMLImageElement[],
  samplerNames: string[],
  uniformNames: string[],
): Pass {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl) throw new Error("WebGL unavailable");

  const program = gl.createProgram();
  if (!program) throw new Error("createProgram failed");
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "link failed");
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  if (!buffer) throw new Error("createBuffer failed");
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  // Premultiplied uploads keep soft edges (grass tips, the mountain ridge) free of dark fringes.
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const textures = images.map((img, unit) => {
    const tex = gl.createTexture();
    if (!tex) throw new Error("createTexture failed");
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, samplerNames[unit]), unit);
    return tex;
  });

  const uniforms: Pass["uniforms"] = {};
  for (const name of ["u_res", "u_view", "u_t", "u_wind", "u_windLoop", "u_leafRustle", ...uniformNames]) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  gl.uniform1f(uniforms.u_windLoop, heroScene.motion.windLoopSeconds);
  gl.uniform1f(uniforms.u_leafRustle, heroScene.motion.leafRustle);
  return { gl, canvas, program, buffer, textures, uniforms };
}

function rect(pass: Pass, name: string, layer: StageLayer) {
  pass.gl.uniform4f(pass.uniforms[name], layer.x, layer.y, layer.width, layer.height);
}

function destroyPass(pass: Pass) {
  const { gl } = pass;
  pass.textures.forEach((t) => gl.deleteTexture(t));
  gl.deleteBuffer(pass.buffer);
  gl.deleteProgram(pass.program);
  // Browsers cap live WebGL contexts (~16), so hand this one back right away.
  gl.getExtension("WEBGL_lose_context")?.loseContext();
}

async function layerImages(hero: HTMLElement) {
  const found = {} as Record<LayerName, HTMLImageElement>;
  for (const name of Object.keys(heroScene.layers) as LayerName[]) {
    const img = hero.querySelector<HTMLImageElement>(`[data-hero-layer="${name}"] img`);
    if (!img) throw new Error(`missing layer image: ${name}`);
    found[name] = img;
  }
  await Promise.all(Object.values(found).map((img) => img.decode()));
  return found;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export async function createHeroScene(els: {
  hero: HTMLElement;
  stage: HTMLElement;
  back: HTMLCanvasElement;
  front: HTMLCanvasElement;
  birds: HTMLElement;
  /** Abort before touching the canvases if the caller unmounted while images decoded. */
  signal?: AbortSignal;
}): Promise<HeroSceneController | null> {
  const { hero, stage, back, front, birds: birdsEl, signal } = els;
  const { layers, motion, birds: birdOptions } = heroScene;

  let backPass: Pass | null = null;
  let frontPass: Pass | null = null;
  try {
    const img = await layerImages(hero);
    // A cancelled run must bail here, before getContext(): both runs share the
    // same canvases (and so the same WebGL context), and destroying the stale
    // one would call loseContext() on the context the live run is drawing with.
    // React's dev-mode double mount hits this on every load.
    if (signal?.aborted) return null;
    backPass = createPass(back, BACK_FRAGMENT, [img.sky, img.landscape], ["u_sky", "u_land"], [
      "u_skyRect",
      "u_landRect",
      "u_cloudLoop",
    ]);
    rect(backPass, "u_skyRect", layers.sky);
    rect(backPass, "u_landRect", layers.landscape);
    backPass.gl.uniform1f(backPass.uniforms.u_cloudLoop, motion.cloudLoopSeconds);

    frontPass = createPass(front, FRONT_FRAGMENT, [img.castle, img.grass], ["u_castle", "u_grass"], [
      "u_castleRect",
      "u_grassRect",
      "u_grassBend",
      "u_grassTop",
      "u_castleFoliageTop",
    ]);
    rect(frontPass, "u_castleRect", layers.castle);
    rect(frontPass, "u_grassRect", layers.grass);
    frontPass.gl.uniform1f(frontPass.uniforms.u_grassBend, motion.grassBend);
    frontPass.gl.uniform1f(frontPass.uniforms.u_grassTop, motion.grassTop);
    frontPass.gl.uniform1f(frontPass.uniforms.u_castleFoliageTop, motion.castleFoliageTop);
  } catch {
    if (backPass) destroyPass(backPass);
    if (frontPass) destroyPass(frontPass);
    return null;
  }
  const passes = [backPass, frontPass];

  const flock: Flock | null = birdOptions.enabled
    ? createFlock(birdsEl, {
        src: birdOptions.src,
        perFlock: birdOptions.perFlock,
        everySeconds: birdOptions.everySeconds,
        wingspan: birdOptions.wingspan,
        castleOffset: { x: layers.castle.x, y: layers.castle.y },
      })
    : null;
  // Start mid-flight so the sky already has birds in it; they fade in below.
  flock?.advance(6);

  // Clouds and wind both repeat; wrapping time at their common period keeps
  // float precision from degrading on a tab left open for hours.
  const period =
    (motion.cloudLoopSeconds * motion.windLoopSeconds) /
    gcd(motion.cloudLoopSeconds, motion.windLoopSeconds);
  let t = 0;
  // Starts at 0 so the first frame matches the static images exactly (clouds
  // at their start position, grass upright), then the breeze picks up.
  const wind = { amount: 0 };
  let unit = 1;
  let view: [number, number, number] = [1, 0, 0];
  let size: [number, number] = [1, 1];

  function measure() {
    const h = hero.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    unit = s.width / heroScene.stage.width;
    // Never render more than ~1 device px per texel: sharper gains nothing
    // (the art is 1920 wide) and big canvases are slow on phones.
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, 1 / unit));
    size = [Math.round(h.width * dpr), Math.round(h.height * dpr)];
    view = [unit * dpr, (s.left - h.left) * dpr, (s.top - h.top) * dpr];
    for (const p of passes) {
      if (p.canvas.width !== size[0] || p.canvas.height !== size[1]) {
        p.canvas.width = size[0];
        p.canvas.height = size[1];
      }
    }
  }

  function draw() {
    for (const { gl, uniforms } of passes) {
      gl.viewport(0, 0, size[0], size[1]);
      gl.uniform2f(uniforms.u_res, size[0], size[1]);
      gl.uniform3f(uniforms.u_view, view[0], view[1], view[2]);
      gl.uniform1f(uniforms.u_t, t);
      gl.uniform1f(uniforms.u_wind, wind.amount);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    flock?.render(unit);
  }

  const tick = (_time: number, deltaMs: number) => {
    const dt = Math.min(deltaMs / 1000, 0.1);
    t = (t + dt) % period;
    flock?.advance(dt);
    draw();
  };

  // Run only while the hero is on screen and the tab is visible.
  let onScreen = true;
  let running = false;
  const sync = () => {
    const shouldRun = onScreen && document.visibilityState === "visible";
    if (shouldRun && !running) gsap.ticker.add(tick);
    if (!shouldRun && running) gsap.ticker.remove(tick);
    running = shouldRun;
  };
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  const ro = new ResizeObserver(() => {
    measure();
    draw();
  });

  measure();
  draw();
  hero.dataset.heroLive = "";
  gsap.to(wind, { amount: 1, duration: 2.5, ease: "sine.inOut" });
  gsap.fromTo(birdsEl, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power1.out" });
  io.observe(hero);
  ro.observe(hero);
  document.addEventListener("visibilitychange", sync);
  sync();

  return {
    destroy() {
      gsap.ticker.remove(tick);
      gsap.killTweensOf([birdsEl, wind]);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      flock?.destroy();
      passes.forEach(destroyPass);
      delete hero.dataset.heroLive;
    },
  };
}
