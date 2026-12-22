// The rendered hand: one short film per gesture. Each frame holds the colour on top and the transparency below.
export const PATHS = await (await fetch(new URL('gestures.json', import.meta.url))).json();

// Where the thumb is at a moment: x and y across the phone's screen (0 to 1) and its height over the glass in mm. Same easing as the render.
export function thumbAt(k, t) {
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) {
    const a = k[i - 1], b = k[i], s = (t - a[0]) / (b[0] - a[0]), e = s * s * (3 - 2 * s);
    return [1, 2, 3].map((n) => a[n] + (b[n] - a[n]) * e);
  }
  return k.at(-1).slice(1);
}

export function films(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true }); if (!gl) return null;
  const pr = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, 'attribute vec2 v; varying vec2 p; void main() { p = vec2(v.x, 1. - v.y); gl_Position = vec4(v * 2. - 1., 0., 1.); }'],
    [gl.FRAGMENT_SHADER, 'precision mediump float; varying vec2 p; uniform sampler2D t; void main() { vec3 c = texture2D(t, vec2(p.x, p.y * .5)).rgb; float a = clamp((texture2D(t, vec2(p.x, .5 + p.y * .5)).g - .02) / .96, 0., 1.); gl_FragColor = vec4(min(c, a), a); }']]) {
    const sh = gl.createShader(type); gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const v = gl.getAttribLocation(pr, 'v'); gl.enableVertexAttribArray(v); gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, to] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, to);
  return (video) => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video); gl.viewport(0, 0, canvas.width, canvas.height); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
}
