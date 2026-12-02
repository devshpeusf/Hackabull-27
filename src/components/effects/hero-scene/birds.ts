/**
 * Flock of gulls that fly in from the upper right and vanish behind the castle.
 *
 * The birds move through 3D space and are projected with a perspective camera,
 * so they shrink and slow down on screen as they get farther away, the way
 * distant birds do. Physics notes:
 * - Constant airspeed; they steer gently toward a point behind the castle.
 * - Bank angle comes from the turn rate (tan(bank) = speed * turnRate / g),
 *   so they only tilt while turning, never at random angles.
 * - Flap-and-glide: about 3 wingbeats a second, then a glide with the wings
 *   held out; a slight climb while flapping and a slight sink while gliding.
 *
 * Randomness is seeded, so the flight looks the same on every visit.
 */

type Vec3 = { x: number; y: number; z: number };

type Bird = {
  el: HTMLDivElement;
  pos: Vec3;
  vel: Vec3;
  speed: number;
  target: Vec3;
  wait: number;
  steer: number;
  hz: number;
  phase: number;
  flapping: boolean;
  gliding: boolean;
  stateLeft: number;
  climb: number;
  yaw: number;
  bank: number;
  rnd: () => number;
};

export type FlockOptions = {
  src: string;
  perFlock: number;
  everySeconds: number;
  wingspan: number;
  /** Stage-px offset of the castle layer, so the birds still land behind it if it moves. */
  castleOffset: { x: number; y: number };
};

/** Camera: focal length (px) and the painting's horizon line, in stage px. */
const CAM = { f: 1400, cx: 960, cy: 583 };
/** Wingspan in px inside one 100 px frame of the sprite. */
const SPRITE_SPAN = 92;
const FRAMES = 10;
/** Sprite frame with the wings held out in a slight V. */
const GLIDE_FRAME = 4;
/** Real-world airspeed (m/s) and gravity, used only to work out the bank angle. */
const REAL_SPEED = 11;
const G = 9.81;
const STEP = 1 / 60;
const TAU = Math.PI * 2;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function norm(v: Vec3): Vec3 {
  const l = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / l, y: v.y / l, z: v.z / l };
}

function toWorld(sx: number, sy: number, z: number): Vec3 {
  return { x: ((sx - CAM.cx) * z) / CAM.f, y: ((sy - CAM.cy) * z) / CAM.f, z };
}

function frameOf(phase: number) {
  const p = ((phase % TAU) + TAU) % TAU;
  return Math.floor((p / TAU) * FRAMES) % FRAMES;
}

export function createFlock(container: HTMLElement, opts: FlockOptions) {
  const birds: Bird[] = [];
  // Four flock patterns, then repeat, so the sky never looks like the same flock on a loop.
  const PATTERNS = 4;
  const stepsPerWave = Math.round(opts.everySeconds / STEP);
  let stepN = 0;
  let waveN = 0;
  let acc = 0;
  let time = 0;

  function spawn(k: number) {
    const pr = mulberry32(2027 + (k % PATTERNS) * 7919);
    const R = (a: number, b: number) => a + pr() * (b - a);
    const { x: ox, y: oy } = opts.castleOffset;
    for (let i = 0; i < opts.perFlock; i++) {
      const start = toWorld(R(1960, 2120), R(150, 330), R(12, 16)); // just off the right edge, upper sky
      const target = toWorld(R(300, 470) + ox, R(520, 555) + oy, R(85, 95)); // behind the castle walls
      const dir = norm({ x: -R(0.55, 0.9), y: R(-0.06, 0), z: R(0.45, 0.8) });
      const speed = R(5.6, 6.4);
      const el = document.createElement("div");
      el.style.cssText =
        "position:absolute;left:0;top:0;width:100px;height:100px;opacity:0;" +
        `background:url("${opts.src}") 0 0 / ${FRAMES * 100}px 100px no-repeat;` +
        "transform-origin:50% 50%;will-change:transform,background-position,opacity;";
      container.appendChild(el);
      birds.push({
        el,
        pos: start,
        vel: { x: dir.x * speed, y: dir.y * speed, z: dir.z * speed },
        speed,
        target,
        wait: i * R(0.15, 0.35),
        steer: R(0.22, 0.32),
        hz: R(2.7, 3.2),
        phase: R(0, TAU),
        flapping: true,
        gliding: false,
        stateLeft: R(1, 2),
        climb: 0,
        yaw: Math.atan2(dir.x, dir.z),
        bank: 0,
        rnd: mulberry32(Math.floor(pr() * 1e9)),
      });
    }
  }

  function update(dt: number) {
    for (let i = birds.length - 1; i >= 0; i--) {
      const b = birds[i];
      if (b.wait > 0) {
        b.wait -= dt;
        continue;
      }
      const between = (lo: number, hi: number) => lo + b.rnd() * (hi - lo);

      // Steer toward the target at constant speed.
      const to = norm({ x: b.target.x - b.pos.x, y: b.target.y - b.pos.y, z: b.target.z - b.pos.z });
      const k = Math.min(1, b.steer * dt);
      const v = norm({
        x: b.vel.x + (to.x * b.speed - b.vel.x) * k,
        y: b.vel.y + (to.y * b.speed - b.vel.y) * k,
        z: b.vel.z + (to.z * b.speed - b.vel.z) * k,
      });
      b.vel = { x: v.x * b.speed, y: v.y * b.speed, z: v.z * b.speed };

      // Flap / glide rhythm.
      b.stateLeft -= dt;
      if (b.flapping) {
        b.phase += dt * b.hz * TAU;
        if (b.stateLeft <= 0) {
          b.flapping = false;
          b.gliding = false;
          b.stateLeft = between(0.6, 1.4);
        }
      } else if (!b.gliding) {
        // Finish the wingbeat until the wings reach the glide pose, then hold it.
        b.phase += dt * b.hz * TAU;
        if (frameOf(b.phase) === GLIDE_FRAME) b.gliding = true;
      } else if (b.stateLeft <= 0) {
        b.flapping = true;
        b.stateLeft = between(1, 2.2);
      }
      const climbTarget = b.flapping ? -0.06 : 0.05; // negative = up
      b.climb += (climbTarget - b.climb) * Math.min(1, dt * 2);
      b.pos = {
        x: b.pos.x + b.vel.x * dt,
        y: b.pos.y + (b.vel.y + b.climb) * dt,
        z: b.pos.z + b.vel.z * dt,
      };

      // Bank from the turn rate (coordinated turn), smoothed.
      const yaw = Math.atan2(b.vel.x, b.vel.z);
      let dyaw = yaw - b.yaw;
      if (dyaw > Math.PI) dyaw -= TAU;
      if (dyaw < -Math.PI) dyaw += TAU;
      b.yaw = yaw;
      const bankTarget = Math.atan((REAL_SPEED * (dyaw / dt)) / G);
      b.bank += (Math.max(-0.5, Math.min(0.5, bankTarget)) - b.bank) * Math.min(1, dt * 3);

      // Gone once it reaches the point behind the castle.
      if (b.pos.z >= b.target.z - 0.5) {
        b.el.remove();
        birds.splice(i, 1);
      }
    }
  }

  function stepOnce() {
    if (stepN % stepsPerWave === 0) spawn(waveN++);
    update(STEP);
    stepN++;
    time += STEP;
  }

  return {
    /** Advance the simulation by real elapsed seconds (fixed 60 Hz steps inside). */
    advance(dt: number) {
      acc += dt;
      while (acc >= STEP - 1e-9) {
        stepOnce();
        acc -= STEP;
      }
    },
    /** Position every bird. `unit` = screen px per stage px. */
    render(unit: number) {
      for (const b of birds) {
        if (b.wait > 0) {
          b.el.style.opacity = "0";
          continue;
        }
        const { x, y, z } = b.pos;
        const sx = CAM.cx + (CAM.f * x) / z;
        const sy = CAM.cy + (CAM.f * y) / z;
        const scale = ((CAM.f * opts.wingspan) / z / SPRITE_SPAN) * unit;
        // Wings look shorter when the bird is seen a little from the side.
        const h = norm(b.vel);
        const wing = norm({ x: h.z, y: 0, z: -h.x });
        const ray = norm(b.pos);
        const d = wing.x * ray.x + wing.z * ray.z;
        const fore = 0.6 + 0.4 * Math.sqrt(Math.max(0, 1 - d * d));
        const wobble = Math.sin(time * 0.6283 + b.phase * 0.1) * 0.03;
        const frame = b.gliding ? GLIDE_FRAME : frameOf(b.phase);
        b.el.style.backgroundPosition = `${-frame * 100}px 0`;
        b.el.style.transform = `translate(${sx * unit - 50}px, ${sy * unit - 50}px) rotate(${b.bank + wobble}rad) scale(${scale * fore}, ${scale})`;
        // Fade into the haze with distance.
        b.el.style.opacity = (1 - 0.5 * Math.min(1, Math.max(0, (z - 25) / 65))).toFixed(3);
        b.el.style.zIndex = String(1000 - Math.round(z * 5));
      }
    },
    destroy() {
      for (const b of birds) b.el.remove();
      birds.length = 0;
    },
  };
}

export type Flock = ReturnType<typeof createFlock>;
