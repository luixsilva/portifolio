export const VERTEX = /* glsl */ `
attribute vec4 from;
attribute vec4 to;
attribute vec2 seed;
uniform vec4 fromPlace, toPlace; // x, y, escala, brilho
uniform vec2 fromTurn, toTurn;   // giro, inclinação
uniform vec2 mouse;
uniform float aspect, time, blend, dim, size, chop, shock;
varying float alpha;

// Os tipos de movimento são os de MOTION, em shapes.ts.
vec3 move(vec4 point) {
  vec3 p = point.xyz;
  float kind = point.w;
  if (kind < 0.5) return p;
  if (kind < 1.5) {
    float a = atan(p.z, p.x), r = length(p.xz);
    float wave = sin(a * 2.0 + time * 0.35 + r * 1.6) * 0.34 + sin(a * 3.0 - time * 0.22 + r * 2.3) * 0.17;
    p.y += wave * smoothstep(0.1, 1.5, r) * 1.25;
    return p;
  }
  if (kind < 2.5) {
    float bar = floor(p.x * 13.0);
    float level = 0.16 + 0.84 * abs(sin(bar * 1.7 + time * 1.5) * sin(bar * 0.61 - time * 0.9));
    p.y *= level * (1.0 - 0.45 * abs(p.x));
    return p;
  }
  if (kind < 3.5) {
    p.y += (sin(p.x * 3.0 + time * 0.9) * 0.06 + sin(p.z * 4.2 - time * 0.7 + p.x) * 0.05
      + sin((p.x + p.z) * 7.0 + time * 1.3) * 0.018) * chop;
    return p;
  }
  if (kind < 4.5) {
    p.x += sin(time * 0.55) * 0.75;
    p.z += sin(time * 0.935) * 0.35;
    p.y += abs(sin(time * 2.2)) * 0.42;
    return p;
  }
  if (kind < 5.5) {
    p.x = mod(p.x - time * 0.55 + 1.8, 3.6) - 1.8;
    return p;
  }
  float tilt = sin(time * 0.9) * 0.07 * chop;
  p.y += sin(time * 0.9) * 0.045 * chop;
  float c = cos(tilt), s = sin(tilt);
  p.xy = mat2(c, s, -s, c) * p.xy;
  return p;
}

vec3 place(vec3 p, vec2 turn, float scale) {
  float c = cos(turn.x), s = sin(turn.x);
  p.xz = mat2(c, -s, s, c) * p.xz;
  c = cos(turn.y); s = sin(turn.y);
  p.yz = mat2(c, s, -s, c) * p.yz;
  return p * scale;
}

void main() {
  float m = smoothstep(0.0, 1.0, clamp(blend * 1.6 - seed.x * 0.6, 0.0, 1.0));
  vec3 p = mix(place(move(from), fromTurn, fromPlace.z), place(move(to), toTurn, toPlace.z), m);
  // No meio do caminho, os pontos se espalham.
  vec3 scatter = vec3(fract(seed.x * 17.3), fract(seed.y * 31.7), fract(seed.x * 53.1)) - 0.5;
  p += scatter * sin(m * 3.1416) * 0.9;

  float depth = 3.4 - p.z;
  vec2 square = vec2(aspect, 1.0);
  vec2 screen = p.xy * 3.0 / depth / square + mix(fromPlace.xy, toPlace.xy, m);

  vec2 away = (screen - mouse) * square;
  float far = length(away);
  vec2 push = away / (far + 0.001) / square;
  screen += push * exp(-far * far * 22.0) * 0.09;
  float front = (far - shock * 2.4) * 7.0;
  screen += push * exp(-front * front) * 0.13 * (1.0 - shock);

  gl_Position = vec4(screen, 0.0, 1.0);
  gl_PointSize = max(1.0, size * (0.65 + 0.6 * seed.y) * 3.0 / depth);
  alpha = clamp((4.7 - depth) / 2.4, 0.12, 1.0) * (0.35 + 0.65 * seed.y) * mix(fromPlace.w, toPlace.w, m) * dim;
}`;

export const FRAGMENT = /* glsl */ `
precision mediump float;
varying float alpha;
void main() {
  float edge = smoothstep(0.5, 0.3, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(vec3(1.0), alpha * edge);
}`;
