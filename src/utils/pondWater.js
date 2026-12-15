// Sunlit pond water, drawn on a canvas: drifting waves, the bright web of light they focus,
// soft shadows of the floating plants, and a ring of ripples where the guest taps.

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'

const FRAGMENT = `
precision highp float;
uniform vec2 size;      // pond, CSS pixels
uniform float pixel;    // CSS pixels per canvas pixel
uniform float time;
uniform vec3 tap;       // x, y, seconds since the tap (negative: none)
uniform float parting;  // 1 once the plants are floating away
uniform vec2 calm;      // half-size of the quiet water in the middle
uniform sampler2D shade;

vec2 hash(vec2 c) {
  c = mod(c, 289.);
  float n = mod((c.x * 34. + 1.) * c.x, 289.) + c.y;
  n = mod((n * 34. + 1.) * n, 289.);
  float a = n * 6.2831853 / 41.;
  return vec2(cos(a), sin(a));
}
float noise(vec2 v) {
  vec2 i = floor(v), f = fract(v), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(
    mix(dot(hash(i), f), dot(hash(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
    mix(dot(hash(i + vec2(0, 1)), f - vec2(0, 1)), dot(hash(i + 1.), f - 1.), u.x), u.y);
}
float thread(vec2 v, float sharp) { return pow(max(0., 1. - abs(noise(v)) * 2.1), sharp); }

void main() {
  vec2 at = vec2(gl_FragCoord.x * pixel, size.y - gl_FragCoord.y * pixel);
  vec2 v = at / 210.;

  // Waves bend everything seen through them.
  vec2 bend = vec2(noise(v * .9 + vec2(time * .11, 3.)), noise(v * .9 + vec2(9., -time * .09)));
  bend += .4 * vec2(noise(v * 2.3 - time * .13), noise(v * 2.3 + 5. + time * .12));

  float ring = 0.;
  if (tap.z >= 0.) {
    vec2 from = at - tap.xy;
    float d = length(from), front = tap.z * 520.;
    ring = sin((d - front) * .06) * exp(-abs(d - front) * .011) * exp(-tap.z * .8) * step(d, front + 60.);
    bend += from / max(d, 1.) * ring * .55;
  }
  vec2 q = v + bend * .62;

  // Two webs of light slide across each other; where they meet, the sun sparkles.
  float a = thread(q * vec2(.95, 1.35) + vec2(time * .07, time * .05), 7.);
  float b = thread(q.yx * vec2(1.75, 1.3) + vec2(4. - time * .06, time * .08), 8.);
  float web = a * .55 + b * .34 + a * b * 1.1;

  // Patches of sunshine wander over the pond, strongest from the upper right.
  float sun = smoothstep(-.28, .42, noise(v * .42 + vec2(time * .05, -time * .035)));
  sun *= .62 + .5 * smoothstep(1.25, .1, distance(at / size, vec2(.82, .08)));

  float depth = smoothstep(-.5, .5, noise(v * .55 + bend * .3 + 20.));
  vec3 water = mix(vec3(.012, .27, .305), vec3(.03, .52, .53), depth * .62 + sun * .42);
  // The shadows leave with the plants.
  float leaving = parting * smoothstep(.1, 1., tap.z);
  water *= 1. - .52 * (1. - leaving) * texture2D(shade, (at + bend * 15.) / size).r;

  // Calmer, deeper water behind the monogram and text.
  float open = max(leaving, smoothstep(.15, 1.15, length((at - size * .5) / calm)));
  water *= mix(.62, 1., open);
  web *= mix(.3, 1., open);

  vec3 light = mix(vec3(.42, .80, .78), vec3(1., .90, .66), sun);
  water += light * web * (.16 + .62 * sun);
  water += vec3(1., .95, .80) * smoothstep(.62, 1., a * b * 1.5) * sun * .55 * open;
  water += vec3(.75, .95, .92) * max(ring, -.25) * .34;

  gl_FragColor = vec4(water, 1.);
}`

/** Draws the plants' shadows once; the shader then makes them waver. */
function drawShade(w, h, items) {
  const k = 256 / Math.max(w, h)
  const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 256 })
  const c = canvas.getContext('2d')
  c.fillStyle = '#000'
  c.fillRect(0, 0, 256, 256)
  c.scale(256 / w, 256 / h)
  for (const { x, y, r } of items) {
    // The sun stands at the upper right, so shadows fall to the lower left.
    const sx = x - r * 0.42
    const sy = y + r * 0.5
    const g = c.createRadialGradient(sx, sy, r * 0.62, sx, sy, r * 1.16 + 2 / k)
    g.addColorStop(0, 'rgb(255 255 255 / .9)')
    g.addColorStop(1, 'rgb(255 255 255 / 0)')
    c.fillStyle = g
    c.fillRect(sx - r * 1.5, sy - r * 1.5, r * 3, r * 3)
  }
  return canvas
}

/** Starts the water. Returns { ripple(x, y, parting), stop() }, or null where WebGL is unavailable. */
export function startWater(canvas, { width, height, items, clear, still }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  // The water is soft, so it is drawn below screen resolution to stay light on phones.
  const scale = Math.min(1, 900 / Math.max(width, height))
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)

  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.viewport(0, 0, canvas.width, canvas.height)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawShade(width, height, items))
  for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)

  const at = (name) => gl.getUniformLocation(program, name)
  gl.uniform2f(at('size'), width, height)
  gl.uniform1f(at('pixel'), 1 / scale)
  gl.uniform2f(at('calm'), clear.x * 1.35, clear.y * 1.35)
  const time = at('time')
  const parting = at('parting')
  const tap = at('tap')
  let touched = null
  let frame = 0
  const draw = (now) => {
    const seconds = now / 1000
    if (touched && touched.start === undefined) touched.start = seconds
    gl.uniform1f(time, still ? 12 : 12 + (seconds % 3600))
    gl.uniform3f(tap, touched?.x ?? 0, touched?.y ?? 0, touched ? seconds - touched.start : -1)
    gl.uniform1f(parting, touched?.parting ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!still) frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return {
    ripple: (x, y, parts) => {
      touched = { x, y, parting: parts }
    },
    stop: () => cancelAnimationFrame(frame),
  }
}
