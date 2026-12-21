// ============================================================
// Shaders
// ============================================================
const GLSL_COMMON = `
uniform vec3 u_cam; uniform vec3 u_sun; uniform vec3 u_sunCol; uniform vec3 u_skyCol; uniform vec3 u_gndCol;
uniform vec3 u_fogCol; uniform float u_fogK; uniform float u_time;
uniform highp sampler2DShadow u_shadow; uniform mat4 u_shadowM; uniform vec2 u_shadowTexel;  // (texel in metres, depth bias)
uniform vec4 u_ball; uniform vec4 u_ballScr;
float shadowAt(vec3 wp, vec3 n) {
  vec4 s = u_shadowM * vec4(wp + n * u_shadowTexel.x * 1.5, 1.0);
  vec3 c = s.xyz / s.w * 0.5 + 0.5;
  if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) return 1.0;
  float t = 1.0 / float(textureSize(u_shadow, 0).x), b = c.z - u_shadowTexel.y;
  float sum = 0.0;
  sum += texture(u_shadow, vec3(c.xy + vec2(-0.6, -0.6) * t * 1.6, b));
  sum += texture(u_shadow, vec3(c.xy + vec2(0.6, -0.6) * t * 1.6, b));
  sum += texture(u_shadow, vec3(c.xy + vec2(-0.6, 0.6) * t * 1.6, b));
  sum += texture(u_shadow, vec3(c.xy + vec2(0.6, 0.6) * t * 1.6, b));
  return sum * 0.25;
}
vec3 skyAt(vec3 d) {
  float h = clamp(d.y, -0.2, 1.0);
  vec3 c = mix(vec3(0.86, 0.94, 1.0), vec3(0.32, 0.6, 1.0), pow(max(h, 0.0), 0.6));
  c = mix(c, vec3(0.62, 0.74, 0.86), clamp(-h * 5.0, 0.0, 1.0));
  float s = max(dot(d, u_sun), 0.0);
  return c + vec3(1.0, 0.92, 0.75) * (pow(s, 300.0) * 3.0 + pow(s, 8.0) * 0.18);
}
vec3 fogged(vec3 col, vec3 wp) {
  float d = length(wp - u_cam);
  float f = 1.0 - exp(-pow(d * u_fogK, 1.6));
  return mix(col, u_fogCol, clamp(f, 0.0, 1.0));
}
vec3 lit(vec3 base, vec3 n, float sh, float ao) {
  float ndl = max(dot(n, u_sun), 0.0);
  vec3 amb = mix(u_gndCol, u_skyCol, n.y * 0.5 + 0.5) * ao;
  vec3 c = base * (amb + u_sunCol * ndl * sh);
  // a soft shoulder above 0.75, so bright paving in full sun rolls off instead of clipping to white
  vec3 k = max(c - 0.75, 0.0);
  return min(c, 0.75) + k / (1.0 + k * 4.0);
}
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float bayer4(vec2 p) { ivec2 q = ivec2(mod(p, 4.0)); int i = q.x + q.y * 4; float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return (m[i] + 0.5) / 16.0; }
`;

// ---------- props: every instanced mesh ----------
const PROP_VS = (shadow) => `#version 300 es
precision highp float;
layout(location=0) in vec3 a_pos; layout(location=1) in vec3 a_nrm; layout(location=2) in vec4 a_col; layout(location=3) in vec2 a_ex;
layout(location=4) in vec4 i0; layout(location=5) in vec4 i1; layout(location=6) in vec4 i2; layout(location=7) in vec4 i3;
uniform mat4 u_vp; uniform vec4 u_piv[10]; uniform float u_time; uniform float u_sig; uniform vec3 u_pal[48];
out vec3 v_wp; out vec3 v_n; out vec3 v_col; out vec3 v_obj; out vec3 v_on; flat out int v_mat; flat out float v_seed; flat out int v_nodither;
vec3 qrot(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c); }
vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
vec3 rotZ(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z); }
float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  vec3 p = a_pos, n = a_nrm;
  int part = int(a_ex.x + 0.5);
  int kind = int(i3.y + 0.5); bool panic = kind >= 10; if (panic) kind -= 10;
  float ph = i3.x, amt = i3.z;
  if (part > 0 && kind > 0) {
    float ang = 0.0, kn = 0.0; int ax = 0;
    if (kind == 1) {
      // walking: thigh and shin swing together, the knee bending as the leg comes forward
      float sw = sin(ph) * 0.6 * min(amt, 1.6), kb = 0.8 * min(amt, 1.2);
      if (part == 1 || part == 5) ang = sw; else if (part == 2 || part == 6) ang = -sw;
      else if (part == 3) ang = panic ? -2.75 + sin(ph * 2.0) * 0.4 : -sw * 0.9;
      else if (part == 4) ang = panic ? -2.75 - sin(ph * 2.0) * 0.4 : sw * 0.9;
      if (part == 5) kn = max(0.0, -cos(ph)) * kb; else if (part == 6) kn = max(0.0, cos(ph)) * kb;
    } else if (kind == 6) {
      // sitting (amt 1 down, 0 stood up): on a seat (ph 0) thighs forward and shins down; on the ground (ph 1)
      // knees up a little, feet out in front
      bool gr = ph > 0.5;
      if (part == 1 || part == 2 || part == 5 || part == 6 || part == 7) ang = (gr ? -1.9 : -1.35) * amt;
      if (part == 5 || part == 6) kn = (gr ? 0.9 : 1.35) * amt;
      if (part == 3 || part == 4) ang = (gr ? -0.8 : -0.5) * amt;
    } else if (kind == 2 || kind == 7) {
      float sw = sin(ph) * 0.7 * min(amt, 1.5);
      // (kind 2's big animals swing their back legs as parts 5 and 6, each with the front leg across from it)
      if (part == 1 || (kind == 2 && part == 5)) ang = sw; else if (part == 2 || (kind == 2 && part == 6)) ang = -sw; else if (part == 8) { ang = sin(u_time * 7.0 + ph) * 0.5; ax = 1; }
      else if (kind == 7 && (part == 3 || part == 4)) p = u_piv[part].xyz;   // (a bird on the ground: wings folded)
    } else if (kind == 8) {
      // a bird in flight: wings out and flapping (amt how hard: gliding in to land is gentler), legs and the folded
      // wings tucked away
      if (part == 3 || part == 4) { float f = 0.2 + sin(u_time * 24.0 + ph * 7.0) * 0.85 * amt; ang = part == 3 ? -f : f; ax = 2; }
      else if (part == 1 || part == 2 || part == 5 || part == 6) p = u_piv[part].xyz;
    } else if (kind == 3) { if (part == 6 || part == 7) ang = ph; }
    else if (kind == 9) { if (part == 1) { ang = u_time * 0.7 + ph; ax = 2; } }   // (sails and blades turning round z)
    else if (kind == 5) {
      // a traffic light: the lamp lit for this road's phase (green 10 s, amber 2.5 s, red; the other road half a
      // cycle on); the others shrink into their dark sockets (sigState in the movers does the same sums)
      float t = mod(u_sig + ph + (amt > 0.5 ? 14.0 : 0.0), 28.0);
      int lit = t < 10.0 ? 3 : t < 12.5 ? 2 : 1;
      if (part != lit) p = u_piv[part].xyz;
    }
    vec3 pv = u_piv[part].xyz;
    // (a shin bends at its knee first, then swings with its thigh from the hip)
    if ((kind == 1 || kind == 6) && (part == 5 || part == 6)) { p = rotX(p - pv, kn) + pv; n = rotX(n, kn); pv = u_piv[part - 4].xyz; }
    if (ax == 0) { p = rotX(p - pv, ang) + pv; n = rotX(n, ang); }
    else if (ax == 1) { p = rotY(p - pv, ang) + pv; n = rotY(n, ang); }
    else { p = rotZ(p - pv, ang) + pv; n = rotZ(n, ang); }
  }
  vec3 sc = i2.xyz * i0.w;
  vec3 lp = p * sc;
  if (kind == 4) { float b = sin(u_time * 1.4 + i3.x) * 0.025 + sin(u_time * 2.3 + i3.x * 2.0) * 0.012; lp.x += b * lp.y * lp.y / max(sc.y, 0.01) * 0.25; lp.z += b * 0.6 * lp.y * lp.y / max(sc.y, 0.01) * 0.25; }
  vec3 wp = qrot(i1, lp) + i0.xyz;
  v_wp = wp;
  v_n = normalize(qrot(i1, n / max(i2.xyz, vec3(1e-4))));
  v_obj = p * i2.xyz; v_on = n;
  float m = i3.w; v_nodither = m > 9.5 ? 1 : 0; if (m > 9.5) m -= 11.0;
  v_mat = m < -0.5 ? int(a_ex.y + 0.5) : int(m + 0.5);
  v_seed = i2.w;
  vec3 col = a_col.rgb;
  int slot = int(a_col.a + 0.5);
  if (slot > 0) {
    if (i2.w < 0.0) { float c = -i2.w - 1.0; col *= vec3(floor(c / 65536.0), mod(floor(c / 256.0), 256.0), mod(c, 256.0)) / 255.0; }
    else col *= u_pal[(slot - 1) * 8 + int(h1(i2.w * 0.731 + float(slot) * 7.13) * 7.999)];
  }
  v_col = col;
  gl_Position = u_vp * vec4(wp, 1.0);
}`;
const PROP_FS = `#version 300 es
precision highp float;
in vec3 v_wp; in vec3 v_n; in vec3 v_col; in vec3 v_obj; in vec3 v_on; flat in int v_mat; flat in float v_seed; flat in int v_nodither;
out vec4 o;
uniform vec3 u_camFwd; uniform float u_seeThru;
${GLSL_COMMON}
void main() {
  vec3 n = normalize(v_n), base = v_col, V = normalize(u_cam - v_wp);
  float spec = 0.0, emis = 0.0, ao = 1.0, gloss = 40.0;
  bool wall = abs(v_on.y) < 0.5;
  if (v_mat == 3) {
    // a lattice: bars along the edges of 4 m cells and their diagonals; the rest is open
    vec2 uv = (abs(v_on.x) > 0.5 ? v_obj.zy : v_obj.xy) / 4.5;
    vec2 f = fract(uv); float w = max(fwidth(uv.x), fwidth(uv.y));
    float bar = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
    bar = min(bar, min(abs(f.x - f.y), abs(f.x + f.y - 1.0)) * 0.75);
    if (bar > 0.11 + w * 0.6 && w < 0.35 && wall) discard;
  }
  if (v_mat == 1 && wall) {
    // windows: a grid of panes, one floor high and 2.6 m wide, on the walls
    vec2 uv = vec2(abs(v_on.x) > 0.5 ? v_obj.z : v_obj.x, v_obj.y) / vec2(2.6, 3.3);
    vec2 cell = floor(uv), f = fract(uv); float w = max(fwidth(uv.x), fwidth(uv.y));
    float wx = smoothstep(0.2 - w, 0.2 + w, f.x) * smoothstep(0.8 + w, 0.8 - w, f.x);
    float wy = smoothstep(0.3 - w, 0.3 + w, f.y) * smoothstep(0.86 + w, 0.86 - w, f.y);
    float win = wx * wy * step(0.6, v_obj.y);
    float rnd = hash13(vec3(cell, v_seed));
    vec3 glass = mix(vec3(0.2, 0.3, 0.42), vec3(0.62, 0.76, 0.9), clamp(V.y * 0.5 + 0.35 + rnd * 0.25, 0.0, 1.0));
    if (rnd > 0.9) glass = vec3(1.0, 0.86, 0.55);
    win = mix(win, 0.3, smoothstep(0.25, 0.6, w));
    base = mix(base, glass, win); spec = win * 0.6; gloss = 80.0;
    base *= 0.92 + 0.08 * step(0.5, fract(v_obj.y / 3.3 + 0.12));
  } else if (v_mat == 2 && wall) {
    // a glass curtain wall: panes between thin mullions, each pane a little different, the sky in it
    vec2 uv = vec2(abs(v_on.x) > 0.5 ? v_obj.z : v_obj.x, v_obj.y) / vec2(1.8, 3.8);
    vec2 cell = floor(uv), f = fract(uv); float w = max(fwidth(uv.x), fwidth(uv.y));
    float mull = 1.0 - smoothstep(0.05 - w, 0.05 + w, min(f.x, 1.0 - f.x)) * smoothstep(0.06 - w, 0.06 + w, min(f.y, 1.0 - f.y));
    mull = mix(mull, 0.15, smoothstep(0.3, 0.7, w));
    float rnd = hash13(vec3(cell, v_seed));
    vec3 R = reflect(-V, n);
    vec3 refl = skyAt(R) * 0.75 + base * 0.35;
    vec3 g = mix(base * 0.55, refl, 0.55) * (0.85 + rnd * 0.25);
    if (rnd > 0.96) g = mix(g, vec3(1.0, 0.9, 0.6), 0.6);
    base = mix(g, vec3(0.92, 0.95, 0.98), mull); spec = (1.0 - mull) * 1.2; gloss = 150.0;
  } else if (v_mat == 2) { base *= 0.8; }
  if (v_mat == 6) { spec = 0.9; gloss = 90.0; }
  if (v_mat == 4) emis = 1.0;
  if (v_mat == 5) base *= 0.9 + 0.15 * hash12(floor(v_obj.xz * 4.0));
  if (!wall && (v_mat == 1 || v_mat == 2) && v_on.y > 0.5) base *= 0.82;
  // see through things between the camera and the goo
  if (u_seeThru > 0.5 && v_nodither == 0) {
    vec2 d = gl_FragCoord.xy - u_ballScr.xy;
    float rr = length(d) / u_ballScr.z;
    float depth = dot(v_wp - u_cam, u_camFwd);
    if (rr < 1.0 && depth < u_ballScr.w) { if (bayer4(gl_FragCoord.xy) < smoothstep(1.0, 0.55, rr) * 0.82) discard; }
  }
  float sh = shadowAt(v_wp, n);
  vec3 col = lit(base, n, sh, ao);
  if (spec > 0.0) { vec3 H = normalize(u_sun + V); col += u_sunCol * pow(max(dot(n, H), 0.0), gloss) * spec * sh; }
  col = mix(col, base * 1.1, emis);
  o = vec4(fogged(col, v_wp), 1.0);
}`;
const SHADOW_FS = `#version 300 es
precision highp float;
in vec3 v_wp; in vec3 v_n; in vec3 v_col; in vec3 v_obj; in vec3 v_on; flat in int v_mat; flat in float v_seed; flat in int v_nodither;
out vec4 o;
void main() {
  if (v_mat == 3 && abs(v_on.y) < 0.5) {
    vec2 uv = (abs(v_on.x) > 0.5 ? v_obj.zy : v_obj.xy) / 4.5; vec2 f = fract(uv);
    float bar = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)); bar = min(bar, min(abs(f.x - f.y), abs(f.x + f.y - 1.0)) * 0.75);
    if (bar > 0.11) discard;
  }
  o = vec4(1.0);
}`;

// ---------- the ground: streets, sidewalks, grass, plazas, the beach and the sea ----------
const GROUND_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_pos;
uniform mat4 u_vp; out vec3 v_wp;
void main() { v_wp = a_pos; gl_Position = u_vp * vec4(a_pos, 1.0); }`;
const GROUND_FS = `#version 300 es
precision highp float;
in vec3 v_wp; out vec4 o;
uniform sampler2D u_types; uniform vec4 u_grid; uniform vec2 u_gridN; uniform vec3 u_road; uniform vec2 u_isl;
uniform vec4 u_noRoad[8]; uniform int u_noRoadN; uniform vec4 u_park; uniform vec4 u_contact[1];
uniform int u_map; uniform sampler2D u_mapTex; uniform vec4 u_mapRect;
${GLSL_COMMON}
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y); }
float islandD(vec2 p) { float a = atan(p.y, p.x); return pow(pow(abs(p.x) / u_isl.x, 4.0) + pow(abs(p.y) / u_isl.y, 4.0), 0.25) + 0.012 * sin(a * 7.0 + 1.0) + 0.008 * sin(a * 13.0 + 2.0); }
// a soft-edged band: 1 inside [a, b]
float band(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) * smoothstep(b + w, b - w, x); }
void main() {
  vec2 p = v_wp.xz;
  float P = u_road.x, RD = u_road.y, SW = u_road.z;
  float px = max(fwidth(p.x), fwidth(p.y));
  float isl = islandD(p);
  vec3 col; float spec = 0.0, gloss = 30.0, wet = 0.0;
  if (u_map == 1) {
    // the jungle, from its painted map (04e-jungle.js): r trails, g the river, b rock, a clearings
    vec4 jm = texture(u_mapTex, (p - u_mapRect.xy) / u_mapRect.zw);
    float n1 = vnoise(p * 0.07), n2 = vnoise(p * 0.55), n3 = vnoise(p * 3.1), fine = 1.0 - smoothstep(0.05, 0.3, px);
    // the forest floor: deep green moss, patches of fallen leaves
    vec3 moss = mix(vec3(0.17, 0.38, 0.14), vec3(0.27, 0.49, 0.18), n1);
    vec3 litter = mix(vec3(0.42, 0.32, 0.17), vec3(0.53, 0.41, 0.21), n3);
    col = mix(moss, litter, smoothstep(0.5, 0.78, n2 * 0.7 + n1 * 0.3) * 0.75);
    col *= 0.9 + 0.16 * n3 * fine;
    // clearings: sunny grass
    vec3 cg = mix(vec3(0.33, 0.58, 0.21), vec3(0.46, 0.67, 0.25), n2) * (0.93 + 0.14 * n3 * fine);
    cg = mix(cg, litter, smoothstep(0.62, 0.85, n3 * 0.6 + n1 * 0.4) * 0.45);
    col = mix(col, cg, smoothstep(0.25, 0.7, jm.a + (n1 - 0.5) * 0.35));
    // rock: the highlands and the ruins' paving, grass in its hollows
    vec3 rock = mix(vec3(0.5, 0.47, 0.42), vec3(0.63, 0.59, 0.52), n2) * (0.88 + 0.2 * n3 * fine);
    float rk = smoothstep(0.42, 0.62, jm.b + (n1 - 0.5) * 0.35);
    col = mix(col, rock, rk);
    // the trails: packed earth with a lighter middle
    float tr = smoothstep(0.3, 0.6, jm.r);
    vec3 dirt = mix(vec3(0.58, 0.44, 0.27), vec3(0.7, 0.56, 0.36), n3 * 0.6 + jm.r * 0.4);
    col = mix(col, dirt, tr * (1.0 - rk * 0.6));
    // the river: muddy banks, then water, moving downstream
    float bank = smoothstep(0.1, 0.32, jm.g), wat = smoothstep(0.42, 0.56, jm.g);
    col = mix(col, vec3(0.44, 0.37, 0.25) * (0.88 + 0.22 * n3), bank * (1.0 - wat));
    if (wat > 0.0) {
      float w = vnoise(p * 0.12 + u_time * 0.25) * 0.5 + vnoise(p * 0.45 - u_time * 0.4) * 0.5;
      vec3 water = mix(vec3(0.13, 0.46, 0.48), vec3(0.22, 0.6, 0.58), w);
      water = mix(water, vec3(0.86, 0.95, 0.9), smoothstep(0.035, 0.0, abs(jm.g - 0.5)) * 0.5);
      col = mix(col, water, wat); spec = wat * 0.7; gloss = 50.0 + w * 50.0; wet = wat;
    }
  } else if (u_map == 2) {
    // the farm, from its painted map (04g-farm.js): r lanes (farm tracks half), g ponds, b soil (yards half, ploughed
    // full), a crops (stubble half, ripe wheat full); the crop rows' direction per grid square in u_types (1 rows
    // along z, 2 along x), ROW_W (2.2 m) apart, the stripes across them
    vec4 fm = texture(u_mapTex, (p - u_mapRect.xy) / u_mapRect.zw);
    float n1 = vnoise(p * 0.07), n2 = vnoise(p * 0.55), n3 = vnoise(p * 3.1), fine = 1.0 - smoothstep(0.05, 0.3, px);
    vec2 g = (p - u_grid.xy) / P; vec2 cell = floor(g);
    float rows = 0.0;
    if (cell.x >= 0.0 && cell.y >= 0.0 && cell.x < u_gridN.x && cell.y < u_gridN.y) rows = texelFetch(u_types, ivec2(cell), 0).r * 255.0;
    // 0 on a row, 1 midway between two (faded out where the stripes get too fine to draw)
    float across = abs(fract((rows > 1.5 ? p.y : p.x) / 2.2) - 0.5) * 2.0;
    float stripe = rows > 0.5 ? (1.0 - smoothstep(0.25, 0.9, px)) : 0.0;
    // meadow grass, sunny, in big soft patches
    vec3 grass = mix(vec3(0.4, 0.68, 0.27), vec3(0.54, 0.78, 0.32), n1 * 0.6 + n2 * 0.4);
    grass = mix(grass, vec3(0.62, 0.78, 0.36), smoothstep(0.62, 0.85, n1) * 0.4);
    col = grass * (0.93 + 0.14 * n3 * fine);
    // farmyards and the fair: packed earth and straw; then ploughed soil in ridges and furrows
    // (the yard's edge broken up by the noise, worn grass patches left in it, darker where wheels go)
    // (two value noises at a slant to each other, so the earth's blotches don't line up in squares)
    float yard = smoothstep(0.2, 0.42, fm.b + (n1 - 0.5) * 0.3), soil = smoothstep(0.66, 0.85, fm.b);
    float e2 = clamp((n2 + vnoise(mat2(0.8, -0.6, 0.6, 0.8) * p * 0.43 + 7.0) - 1.0) * 1.2 + 0.5, 0.0, 1.0);
    vec3 earth = mix(vec3(0.5, 0.42, 0.29), vec3(0.6, 0.52, 0.37), e2) * (0.9 + 0.18 * n3 * fine);
    earth = mix(earth, vec3(0.44, 0.37, 0.26), smoothstep(0.55, 0.8, vnoise(p * 0.25 + 3.0)) * 0.5);
    earth = mix(earth, mix(grass, earth, 0.3) * 0.9, smoothstep(0.56, 0.86, e2 * 0.5 + n1 * 0.5) * 0.6);
    col = mix(col, earth, yard * (1.0 - soil));
    vec3 plow = mix(vec3(0.5, 0.35, 0.21), vec3(0.42, 0.28, 0.16), n2 * 0.6 + n1 * 0.4);
    plow *= mix(1.0, 0.74 + 0.4 * (1.0 - across), stripe) * (0.92 + 0.14 * n3 * fine);
    col = mix(col, plow, soil);
    // stubble (pale straw, raked in lines) and ripe wheat (gold, a wind wave running over it)
    float stub = smoothstep(0.18, 0.4, fm.a), wheat = smoothstep(0.66, 0.85, fm.a);
    vec3 straw = mix(vec3(0.86, 0.77, 0.5), vec3(0.8, 0.7, 0.44), n2) * mix(1.0, 0.9 + 0.16 * (1.0 - across), stripe) * (0.94 + 0.12 * n3 * fine);
    col = mix(col, straw, stub * (1.0 - wheat));
    float wave = vnoise(p * 0.045 + vec2(u_time * 0.32, u_time * 0.12)) * 0.65 + vnoise(p * 0.16 + vec2(u_time * 0.6, 0.0)) * 0.35;
    vec3 gold = mix(vec3(0.84, 0.62, 0.22), vec3(0.98, 0.84, 0.42), smoothstep(0.25, 0.8, wave));
    gold *= mix(1.0, 0.84 + 0.22 * (1.0 - across), stripe) * (0.92 + 0.14 * n3 * fine);
    col = mix(col, gold, wheat);
    // the lanes: grey country tarmac, worn lighter down the middle; the farm tracks: dirt
    float lane = smoothstep(0.62, 0.82, fm.r), track = smoothstep(0.22, 0.42, fm.r) * (1.0 - lane);
    vec3 tarmac = mix(vec3(0.46, 0.45, 0.43), vec3(0.54, 0.53, 0.5), n2) * (0.92 + 0.14 * n3 * fine);
    tarmac = mix(tarmac, tarmac * 1.12, smoothstep(0.92, 1.0, fm.r) * 0.6);
    col = mix(col, tarmac, lane);
    vec3 dirt = mix(vec3(0.6, 0.47, 0.3), vec3(0.68, 0.55, 0.37), n3);
    col = mix(col, dirt, track);
    // the ponds: a muddy rim, reeds' green, then clear water with the sky in it
    float bank = smoothstep(0.08, 0.3, fm.g), wat = smoothstep(0.42, 0.58, fm.g);
    col = mix(col, vec3(0.42, 0.4, 0.26) * (0.88 + 0.22 * n3), bank * (1.0 - wat));
    if (wat > 0.0) {
      float w = vnoise(p * 0.12 + u_time * 0.12) * 0.5 + vnoise(p * 0.45 - u_time * 0.2) * 0.5;
      vec3 water = mix(vec3(0.16, 0.5, 0.56), vec3(0.26, 0.64, 0.66), w);
      water = mix(water, vec3(0.1, 0.36, 0.42), smoothstep(0.7, 1.0, fm.g) * 0.5);
      col = mix(col, water, wat); spec = wat * 0.75; gloss = 60.0 + w * 50.0; wet = wat;
    }
  } else {
    // grass everywhere first, with a two-scale mottle
    float gn = vnoise(p * 0.35) * 0.6 + vnoise(p * 2.3) * 0.4;
    vec3 grass = mix(vec3(0.36, 0.72, 0.3), vec3(0.5, 0.82, 0.34), gn);
    grass *= 0.94 + 0.12 * vnoise(p * 9.0) * (1.0 - smoothstep(0.05, 0.3, px));
    col = grass;
    vec2 g = (p - u_grid.xy) / P;
    vec2 cell = floor(g), l = (g - cell) * P;
    bool inGrid = cell.x >= 0.0 && cell.y >= 0.0 && cell.x < u_gridN.x && cell.y < u_gridN.y;
    float type = 0.0;
    if (inGrid) type = texelFetch(u_types, ivec2(cell), 0).r * 255.0;
    // merged blocks (the start park, the big landmarks): no road through them
    bool merged = false; vec4 mr = vec4(0.0);
    for (int i = 0; i < 8; i++) { if (i >= u_noRoadN) break; vec4 r = u_noRoad[i]; if (p.x > r.x && p.x < r.z && p.y > r.y && p.y < r.w) { merged = true; mr = r; } }
    bool road = !merged && (l.x < RD || l.y < RD) && isl < 0.965;
    // the block: its kind of ground, a sidewalk round it
    if (!road && isl < 0.975) {
      vec2 bl = l - RD, bs = vec2(P - RD);
      if (merged) { bl = p - mr.xy; bs = mr.zw - mr.xy; }
      float edge = min(min(bl.x, bs.x - bl.x), min(bl.y, bs.y - bl.y));
      int t = int(type + 0.5);
      if (t == 2 || t == 3) { // shops, offices: paving
        float tile = step(0.06, fract(p.x / 2.0)) * step(0.06, fract(p.y / 2.0));
        col = mix(vec3(0.7, 0.68, 0.66), vec3(0.8, 0.78, 0.75), mix(tile, 0.85, smoothstep(0.02, 0.1, px)));
        if (t == 3) col *= vec3(0.96, 0.98, 1.0);
      } else if (t == 4 || t == 6) { // towers, landmark plazas: big stone tiles in two tones
        vec2 tc = floor(p / 4.0); float ch = mod(tc.x + tc.y, 2.0);
        col = mix(vec3(0.78, 0.76, 0.72), vec3(0.66, 0.66, 0.68), mix(ch, 0.5, smoothstep(0.08, 0.4, px)));
        float rim = smoothstep(0.05, 0.0, min(fract(p.x / 4.0), fract(p.y / 4.0)) - px);
        col *= 1.0 - 0.08 * rim;
      } else if (t == 5 || t == 7) { // parks: grass with winding paths (and the start park's round plaza)
        vec2 c = (t == 7 && merged) ? (mr.xy + mr.zw) * 0.5 : (p - bl + bs * 0.5);
        vec2 q = p - c;
        float pathA = abs(q.y - sin(q.x * 0.05) * 9.0), pathB = abs(q.x + sin(q.y * 0.06 + 1.0) * 8.0);
        float ring = abs(length(q) - (t == 7 ? 26.0 : 12.0));
        float path = min(min(pathA, pathB), ring);
        float pw = t == 7 ? 3.2 : 2.0;
        vec3 gravel = mix(vec3(0.86, 0.78, 0.62), vec3(0.8, 0.72, 0.56), vnoise(p * 3.0));
        col = mix(col, gravel, smoothstep(pw + px, pw - px, path));
        if (t == 7) {
          // warm stone in rings, each stone a little different, a terracotta ring every fourth
          float pl = length(q + vec2(0.0, 2.0)), ri = floor(pl / 1.6);
          float an = atan(q.y + 2.0, q.x) * (3.0 + ri * 1.3);
          float tiles = step(0.07, fract(pl / 1.6)) * step(0.05, fract(an));
          vec3 stone = mix(vec3(0.84, 0.74, 0.6), vec3(0.74, 0.64, 0.52), hash12(vec2(ri, floor(an))));
          if (mod(ri, 4.0) == 3.0) stone = mix(vec3(0.74, 0.46, 0.36), vec3(0.66, 0.4, 0.32), hash12(vec2(floor(an), ri)));
          stone *= mix(0.72, 1.0, mix(tiles, 0.9, smoothstep(0.03, 0.12, px)));
          col = mix(col, stone, smoothstep(19.0 + px, 19.0 - px, pl));
        }
      } else if (t == 1) { // houses: lawns, a little greener
        col = grass * vec3(0.95, 1.04, 0.95);
      }
      // the sidewalk and its curb
      if (t != 0 && !(t == 7 && false)) {
        float sw = smoothstep(SW + px, SW - px, edge);
        float slab = step(0.05, fract((abs(bl.x - bs.x * 0.5) + abs(bl.y - bs.y * 0.5)) / 2.2));
        vec3 walk = mix(vec3(0.74, 0.74, 0.76), vec3(0.82, 0.82, 0.84), mix(slab, 0.9, smoothstep(0.03, 0.12, px)));
        col = mix(col, walk, sw);
        float curb = smoothstep(0.25 + px, 0.25 - px, edge);
        col = mix(col, vec3(0.9, 0.9, 0.9), curb);
      }
    }
    if (road) {
      // asphalt with a fine grain, the centre line, lane lines and the crossings
      float an = vnoise(p * 6.0) * (1.0 - smoothstep(0.05, 0.2, px));
      col = vec3(0.27, 0.28, 0.31) + an * 0.04;
      bool hor = l.y < RD, ver = l.x < RD;
      if (hor && ver) {
        // the crossing: zebra stripes on each side
        col *= 0.97;
      } else {
        float a = hor ? l.y : l.x, along = hor ? p.x : p.y, nearX = hor ? l.x : l.y;
        float c = abs(a - RD * 0.5);
        col = mix(col, vec3(1.0, 0.8, 0.2), band(c, 0.12, 0.32, px));
        float dash = step(0.5, fract(along / 6.0)), fine = 1.0 - smoothstep(0.2, 0.5, px);
        col = mix(col, vec3(0.95), band(c, 2.01, 2.19, px) * dash * fine);
        // the parking lane at the curb: its edge line and a tick between each bay (6.2 m)
        col = mix(col, vec3(0.92), band(c, 4.04, 4.16, px) * fine);
        float tick = smoothstep(0.08 + px, 0.04, abs(fract(along / 6.2 + 0.5) - 0.5) * 6.2);
        col = mix(col, vec3(0.92), step(4.1, c) * tick * fine * 0.85);
        // zebra crossings at the ends of each stretch
        float zz = min(nearX - RD, P - nearX);
        if (zz < 4.0 && zz > 0.5) { float st = step(0.5, fract(a / 1.2)); col = mix(col, vec3(0.95), st * (1.0 - smoothstep(0.3, 0.6, px))); }
      }
    }
  }
  // the beach and the sea
  float sand = smoothstep(0.965, 0.98, isl);
  col = mix(col, mix(vec3(0.96, 0.88, 0.66), vec3(0.9, 0.8, 0.58), vnoise(p * 0.8)), sand);
  float sea = smoothstep(1.0, 1.006, isl);
  if (sea > 0.0) {
    float w = vnoise(p * 0.08 + u_time * 0.05) * 0.5 + vnoise(p * 0.3 - u_time * 0.12) * 0.5;
    vec3 water = mix(vec3(0.12, 0.55, 0.85), vec3(0.2, 0.72, 0.95), w);
    water = mix(vec3(0.45, 0.88, 0.92), water, smoothstep(1.0, 1.05, isl));
    float foam = smoothstep(0.012, 0.0, abs(isl - 1.004 - sin(u_time * 1.3 + p.x * 0.02) * 0.002));
    water = mix(water, vec3(1.0), foam * 0.8);
    col = mix(col, water, sea); spec = sea * 0.8; gloss = 60.0 + w * 60.0;
  }
  vec3 n = vec3(0.0, 1.0, 0.0);
  if (max(sea, wet) > 0.0) { float e = 0.6; n = normalize(vec3((vnoise(p * 0.3 + u_time * 0.2) - 0.5) * 0.15, 1.0, (vnoise(p * 0.3 + 7.0 - u_time * 0.17) - 0.5) * 0.15)); }
  float sh = shadowAt(v_wp, vec3(0, 1, 0));
  // the goo's soft contact shadow
  vec2 bd = p - u_ball.xz; float br = length(bd) / max(u_ball.w, 0.01);
  float ao = 1.0 - 0.55 * smoothstep(1.35, 0.6, br);
  vec3 c2 = lit(col, n, sh, ao) * mix(1.0, ao, 0.6);
  if (spec > 0.0) { vec3 V = normalize(u_cam - v_wp); vec3 H = normalize(u_sun + V); c2 += u_sunCol * pow(max(dot(n, H), 0.0), gloss) * spec * sh; c2 = mix(c2, skyAt(reflect(-V, n)), max(sea, wet) * 0.25); }
  o = vec4(fogged(c2, v_wp), 1.0);
}`;

// ---------- the sky (drawn behind everything) ----------
const SKY_VS = `#version 300 es
precision highp float;
const vec2 P[3] = vec2[3](vec2(-1, -1), vec2(3, -1), vec2(-1, 3));
out vec2 v_uv;
void main() { v_uv = P[gl_VertexID]; gl_Position = vec4(P[gl_VertexID], 1.0, 1.0); }`;
const SKY_FS = `#version 300 es
precision highp float;
in vec2 v_uv; out vec4 o; uniform mat4 u_ivp;
${GLSL_COMMON}
void main() {
  vec4 a = u_ivp * vec4(v_uv, -1.0, 1.0), b = u_ivp * vec4(v_uv, 1.0, 1.0);
  vec3 d = normalize(b.xyz / b.w - a.xyz / a.w);
  vec3 c = skyAt(d);
  o = vec4(c, 1.0);
}`;

// ---------- the goo ----------
const GOO_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_pos; layout(location=1) in vec3 a_nrm;
uniform mat4 u_vp; uniform vec3 u_center; out vec3 v_wp; out vec3 v_n;
void main() { v_wp = u_center + a_pos; v_n = a_nrm; gl_Position = u_vp * vec4(v_wp, 1.0); }`;
const GOO_SHADOW_FS = `#version 300 es
precision highp float; out vec4 o; void main() { o = vec4(1.0); }`;
const GOO_FS = `#version 300 es
precision highp float;
in vec3 v_wp; in vec3 v_n; out vec4 o;
uniform sampler2D u_scene; uniform sampler2D u_depth; uniform vec2 u_res; uniform vec2 u_nf; uniform vec3 u_camFwd;
uniform vec3 u_center; uniform float u_rad; uniform vec3 u_goo; uniform mat4 u_view;
uniform vec3 u_faceDir; uniform vec3 u_faceRight; uniform vec3 u_faceUp; uniform vec4 u_faceState;
${GLSL_COMMON}
float linDepth(float d) { float z = d * 2.0 - 1.0; return 2.0 * u_nf.x * u_nf.y / (u_nf.y + u_nf.x - z * (u_nf.y - u_nf.x)); }
// soft ellipse: 1 inside, antialiased by the screen-space width of its distance
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
float ell(vec2 p, vec2 r) { float d = length(p / r) - 1.0; float w = fwidth(d) * 0.8 + 1e-4; return smoothstep(w, -w, d); }
void main() {
  vec3 n = normalize(v_n), rd = normalize(v_wp - u_cam);
  vec2 uv = gl_FragCoord.xy / u_res;
  float tFrag = length(v_wp - u_cam), cosA = dot(rd, u_camFwd);
  // how much goo the eye looks through: from here to the far side of the ball, or to whatever is inside it
  vec3 oc = u_cam - u_center; float bq = dot(oc, rd), cq = dot(oc, oc) - u_rad * u_rad, disc = bq * bq - cq;
  float tOut = disc > 0.0 ? -bq + sqrt(disc) : tFrag;
  float tScene = linDepth(texture(u_depth, uv).r) / max(cosA, 0.05);
  float thick = clamp(min(tOut, tScene) - tFrag, 0.0, u_rad * 2.0) / u_rad;
  // refraction: the scene behind bent by the surface, but never something in front of the goo
  vec3 nv = mat3(u_view) * n;
  vec2 off = nv.xy * (0.05 + 0.07 * min(thick, 1.5)) * (u_ballScr.z / u_res.y) * 1.6;
  vec2 uvR = uv - off;
  float dR = linDepth(texture(u_depth, uvR).r) / max(cosA, 0.05);
  if (dR < tFrag) uvR = uv;
  vec3 behind = texture(u_scene, uvR).rgb;
  // the jelly: light soaked up through its depth in its own colour, and its colour glowing back out
  vec3 sigma = (1.0 - u_goo) * 1.9 + 0.12;
  vec3 T = exp(-sigma * thick * 1.15);
  float sh = shadowAt(v_wp, n);
  float ndl = dot(n, u_sun);
  // (the body colour grows with the depth looked through, but doesn't fade where the goo lets its own colour
  // through: so it stays bright and candy-like over dark ground, and the edges stay clear)
  vec3 scat = u_goo * (0.42 + 0.5 * max(ndl * 0.6 + 0.4, 0.0) * mix(0.55, 1.0, sh)) * (0.35 + 0.4 * smoothstep(0.0, 1.2, thick));
  vec3 col = behind * T * 0.8 + scat;
  // a glow deep inside
  col += u_goo * 0.12 * smoothstep(0.4, 1.6, thick);
  // fresnel reflection of the sky, a sharp sun highlight and a soft one, a rim of light
  float NV = max(dot(n, -rd), 0.0);
  float F = 0.03 + 0.97 * pow(1.0 - NV, 4.0);
  col = mix(col, skyAt(reflect(rd, n)) * 1.05, F * 0.55);
  vec3 H = normalize(u_sun - rd);
  float NH = max(dot(n, H), 0.0);
  col += u_sunCol * (pow(NH, 220.0) * 2.6 + pow(NH, 30.0) * 0.18) * sh;
  col += mix(u_goo, vec3(1.0), 0.4) * pow(1.0 - NV, 3.0) * 0.28;
  // the face: two big eyes with highlights, and a mouth (a smile, open after a gulp)
  vec3 dir = normalize(v_wp - u_center);
  float fz = dot(dir, u_faceDir);
  if (fz > 0.3) {
    float fx = dot(dir, u_faceRight), fy = dot(dir, u_faceUp);
    float blink = u_faceState.x, mouth = u_faceState.y, squint = u_faceState.z;
    vec3 ink = vec3(0.07, 0.1, 0.2);
    for (int s = -1; s <= 1; s += 2) {
      vec2 e = vec2(fx - float(s) * 0.25, fy - 0.12);
      float eh = 0.19 * (1.0 - blink * 0.92) * (1.0 - squint * 0.75);
      float eye = ell(e, vec2(0.12, max(eh, 0.012)));
      if (squint > 0.3) {
        // squeezed shut after a knock: > <
        vec2 c = vec2(e.x * float(s), e.y);
        float ch = min(sdSeg(c, vec2(0.08, 0.07), vec2(-0.06, 0.0)), sdSeg(c, vec2(-0.06, 0.0), vec2(0.08, -0.07)));
        float w = fwidth(ch) + 1e-4;
        eye = max(eye * (1.0 - squint), smoothstep(0.022 + w, 0.022 - w, ch) * squint);
      }
      col = mix(col, ink, eye);
      float hl = ell(e - vec2(0.035, 0.07) * (1.0 - blink), vec2(0.04, 0.045)) * (1.0 - blink) * (1.0 - squint);
      col = mix(col, vec3(1.0), hl);
      float hl2 = ell(e - vec2(-0.04, -0.07), vec2(0.018, 0.02)) * (1.0 - blink) * (1.0 - squint);
      col = mix(col, vec3(1.0), hl2 * 0.9);
    }
    vec2 m = vec2(fx, fy + 0.14);
    if (mouth > 0.05) {
      float mo = ell(m, vec2(0.08 + mouth * 0.05, 0.02 + mouth * 0.11));
      col = mix(col, vec3(0.32, 0.05, 0.12), mo);
      col = mix(col, vec3(1.0, 0.45, 0.55), ell(m + vec2(0.0, 0.05 + mouth * 0.04), vec2(0.05 + mouth * 0.03, 0.025 + mouth * 0.04)) * mo);
    } else {
      // a smile: a thin arc
      float r = length(m - vec2(0.0, 0.12)), arc = abs(r - 0.14);
      float w = fwidth(arc) + 1e-4;
      float smile = smoothstep(0.016 + w, 0.016 - w, arc) * step(m.y, 0.06) * step(abs(m.x), 0.1);
      col = mix(col, ink, smile);
    }
  }
  o = vec4(fogged(col, v_wp), 1.0);
}`;

// ---------- particles: goo drops, splats, dust ----------
const PART_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_pos; layout(location=1) in vec3 a_nrm;
layout(location=4) in vec4 i0; layout(location=5) in vec4 i1; layout(location=6) in vec4 i2;
uniform mat4 u_vp; out vec3 v_wp; out vec3 v_n; out vec4 v_c;
void main() { vec3 p = a_pos * i1.xyz * i0.w; v_wp = p + i0.xyz; v_n = normalize(a_nrm / max(i1.xyz, vec3(0.05))); v_c = i2; gl_Position = u_vp * vec4(v_wp, 1.0); }`;
const PART_FS = `#version 300 es
precision highp float;
in vec3 v_wp; in vec3 v_n; in vec4 v_c; out vec4 o;
${GLSL_COMMON}
void main() {
  vec3 n = normalize(v_n), V = normalize(u_cam - v_wp);
  vec3 col = lit(v_c.rgb, n, 1.0, 1.0);
  vec3 H = normalize(u_sun + V);
  col += u_sunCol * pow(max(dot(n, H), 0.0), 60.0) * 0.8 * step(0.99, v_c.a);
  col += v_c.rgb * pow(1.0 - max(dot(n, V), 0.0), 2.0) * 0.3;
  o = vec4(fogged(col, v_wp) * v_c.a, v_c.a);
}`;

// ---------- the final picture ----------
const POST_FS = `#version 300 es
precision highp float;
in vec2 v_uv; out vec4 o; uniform sampler2D u_img; uniform float u_vig;
void main() {
  vec2 uv = v_uv * 0.5 + 0.5;
  vec3 c = texture(u_img, uv).rgb;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, 1.1);
  c = pow(c, vec3(0.97));
  vec2 q = uv - 0.5; c *= 1.0 - dot(q, q) * u_vig;
  o = vec4(c, 1.0);
}`;
