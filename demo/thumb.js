// The thumb from the hand photo (720 x 720), bent live so that its pad follows a point on the phone's screen.
// Around the joint C the picture is turned and stretched inside one wedge only, so the palm stays where it is.
const FRAG = `precision highp float; varying vec2 p; uniform sampler2D t; uniform float a, s;
const vec2 C = vec2(425., 590.); const vec4 W = vec4(2.35, 3.05, 4.05, 6.);
float bend(float r) { return smoothstep(20., 150., r); }
void main() {
  vec2 d = p - C; float r = length(d), f = atan(d.y, d.x), k = a * bend(r); if (f < 0.) f += 6.28318;
  float g = f, m = 0.;
  if (f > W.x && f < W.w) {
    if (f < W.y + k) { m = (f - W.x) / (W.y + k - W.x); g = mix(W.x, W.y, m); }
    else if (f < W.z + k) { m = 1.; g = f - k; }
    else { m = (W.w - f) / (W.w - W.z - k); g = mix(W.w, W.z, m); }
  }
  float q = r / (1. + (s - 1.) * bend(r) * smoothstep(0., 1., m));
  vec2 u = (C + q * vec2(cos(g), sin(g)) - vec2(170., 400.)) / vec2(300., 320.);
  gl_FragColor = u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1. ? vec4(0.) : texture2D(t, u);
}`;
const TIP = [222, 452], C = [425, 590], SCREEN = [89, 40, 283, 596]; // in photo pixels
const arm = Math.hypot(TIP[0] - C[0], TIP[1] - C[1]), rest = Math.atan2(TIP[1] - C[1], TIP[0] - C[0]);

export async function thumb(canvas, src) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true }); if (!gl) return null;
  const img = new Image(); img.src = src; await img.decode();
  const pr = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, 'attribute vec2 v; varying vec2 p; void main() { p = vec2(v.x, 1. - v.y) * 720.; gl_Position = vec4(v * 2. - 1., 0., 1.); }'], [gl.FRAGMENT_SHADER, FRAG]]) {
    const sh = gl.createShader(type); gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const v = gl.getAttribLocation(pr, 'v'); gl.enableVertexAttribArray(v); gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  for (const [k, to] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, to);
  const ua = gl.getUniformLocation(pr, 'a'), us = gl.getUniformLocation(pr, 's');
  // x and y are 0 to 1 across the phone's screen; lift is how far the thumb is off the glass.
  return (x, y, lift = 0) => {
    const dx = SCREEN[0] + x * SCREEN[2] - C[0], dy = SCREEN[1] + y * SCREEN[3] - C[1];
    let turn = Math.atan2(dy, dx) - rest; if (turn < -Math.PI) turn += 2 * Math.PI; if (turn > Math.PI) turn -= 2 * Math.PI;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(ua, turn + lift * 0.05); gl.uniform1f(us, (Math.hypot(dx, dy) / arm) * (1 + lift * 0.05));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
