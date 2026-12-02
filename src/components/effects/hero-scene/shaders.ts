/**
 * GLSL for the two hero canvases. Both map each screen pixel back to a stage
 * pixel (1920 x 1080 space) with u_view, so every layer lines up exactly with
 * its static <img> twin and the layout in config.ts.
 *
 * Every wind rhythm is a whole number of cycles per u_windLoop seconds, so the
 * motion repeats seamlessly instead of drifting out of phase over time.
 */

export const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const COMMON = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;        // canvas size, device px
uniform vec3 u_view;       // device px per stage px, stage left, stage top (device px)
uniform float u_t;         // seconds
uniform float u_windLoop;  // seconds per wind cycle
uniform float u_leafRustle;
uniform float u_wind;      // 0..1: wind fades in from still, so the hand-off from the static images doesn't jump

vec2 stagePos() {
  return vec2(gl_FragCoord.x - u_view.y, (u_res.y - gl_FragCoord.y) - u_view.z) / u_view.x;
}

float freq(float cycles) { return 6.28318531 * cycles / u_windLoop; }

// One gust field for the whole scene: gusts roll left to right.
float gust(float x, float t) {
  float g = 0.5 + 0.5 * sin(freq(3.0) * t - 6.28318531 * x / 2600.0);
  g = g * g * g * g;
  float g2 = 0.5 + 0.5 * sin(freq(1.0) * t - 6.28318531 * x / 3800.0 + 1.3);
  return 0.25 + 0.75 * g + 0.35 * g2 * g2;
}

// Sample a premultiplied layer placed at rect (x, y, w, h) in stage px.
vec4 layerAt(sampler2D tex, vec4 rect, vec2 s) {
  vec2 uv = (s - rect.xy) / rect.zw;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0);
  return texture2D(tex, uv);
}

// Painted foliage only (green, not too bright): stone, sky and paths never move.
float foliage(vec4 c) {
  if (c.a < 0.5) return 0.0;
  vec3 col = c.rgb / c.a;
  return smoothstep(0.0, 0.07, col.g - max(col.r * 0.9, col.b))
       * smoothstep(0.85, 0.5, dot(col, vec3(0.3, 0.6, 0.1)));
}

vec2 rustle(vec2 s, float t, float amount) {
  return vec2(
    sin(freq(7.0) * t + s.x * 0.06 + s.y * 0.035) * 0.6 + sin(freq(12.0) * t + s.x * 0.13 - s.y * 0.08) * 0.4,
    0.45 * sin(freq(10.0) * t + s.x * 0.09 + s.y * 0.05)
  ) * amount;
}

float rustleAmount(float leaf, vec2 local, float region, float x, float t) {
  return u_wind * u_leafRustle * leaf * region
    * mix(0.5, 1.3, clamp((local.y - 600.0) / 480.0, 0.0, 1.0))
    * (0.55 + 0.6 * gust(x, t));
}
`;

/** Back canvas: drifting sky behind the landscape, whose bushes rustle. */
export const BACK_FRAGMENT = `${COMMON}
uniform sampler2D u_sky;
uniform sampler2D u_land;
uniform vec4 u_skyRect;
uniform vec4 u_landRect;
uniform float u_cloudLoop;

void main() {
  vec2 s = stagePos();
  float t = u_t;

  // Clouds drift left to right one full strip width per u_cloudLoop, wrapping seamlessly.
  float w = u_skyRect.z;
  float sx = mod(s.x - u_skyRect.x - (w / u_cloudLoop) * t, w) / w;
  float sy = clamp((s.y - u_skyRect.y) / u_skyRect.w, 0.0, 1.0);
  vec3 sky = texture2D(u_sky, vec2(sx, sy)).rgb;

  vec4 land = layerAt(u_land, u_landRect, s);
  vec2 local = s - u_landRect.xy;
  // Only the near hill on the right (and a little on the valley trees) rustles.
  float region = max(
    smoothstep(-40.0, 20.0, local.y - (700.0 + (local.x - 800.0) * 0.864)),
    0.3 * step(800.0, local.y)
  );
  float a = rustleAmount(foliage(land), local, region, s.x, t);
  if (a > 0.001) {
    vec4 moved = layerAt(u_land, u_landRect, s - rustle(s, t, a));
    if (moved.a > 0.5) land = moved;
  }
  gl_FragColor = vec4(sky * (1.0 - land.a) + land.rgb, 1.0);
}
`;

/** Front canvas: castle hillside (rustling bushes) with the swaying grass over it. */
export const FRONT_FRAGMENT = `${COMMON}
uniform sampler2D u_castle;
uniform sampler2D u_grass;
uniform vec4 u_castleRect;
uniform vec4 u_grassRect;
uniform float u_grassBend;
uniform float u_grassTop;
uniform float u_castleFoliageTop;

void main() {
  vec2 s = stagePos();
  float t = u_t;

  vec4 castle = layerAt(u_castle, u_castleRect, s);
  vec2 local = s - u_castleRect.xy;
  float a = rustleAmount(foliage(castle), local, step(u_castleFoliageTop, local.y), s.x, t);
  if (a > 0.001) castle = layerAt(u_castle, u_castleRect, s - rustle(s, t, a));

  // Grass bends from its base; the tips move most.
  float base = u_grassRect.y + u_grassRect.w;
  float height = base - (u_grassRect.y + u_grassTop);
  float bend = pow(clamp((base - s.y) / height, 0.0, 1.0), 1.6);
  float sway = sin(freq(4.0) * t + s.x * 0.0045) * 0.5 + sin(freq(7.0) * t + s.x * 0.013 + 1.7) * 0.25;
  float flutter = sin(freq(24.0) * t + s.x * 0.06 + s.y * 0.025) * 0.18;
  float off = (gust(s.x, t) + sway * 0.6 + flutter) * u_grassBend * bend * u_wind;
  vec4 grass = layerAt(u_grass, u_grassRect, vec2(s.x - off, s.y + abs(off) * 0.06 * bend));

  gl_FragColor = grass + castle * (1.0 - grass.a);
}
`;
