// ============================================================
// WebGL2 helpers: programs, buffers, render targets
// ============================================================
let gl = null;
const GLCAPS = { samples: 0 };

const GLX = {
  init(canvas) {
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: true, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    GLCAPS.samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) || 0);
    // (lets the driver compile shaders off the page's thread)
    GLCAPS.parallel = !!gl.getExtension('KHR_parallel_shader_compile');
    return true;
  },
  // Programs are made in two steps, so the driver can compile them while the city is built: program() hands the
  // sources over and returns at once; ready() (before the first frame) waits for the result and finds the uniforms.
  program(vs, fs, name) {
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram(), sh = [mk(gl.VERTEX_SHADER, vs), mk(gl.FRAGMENT_SHADER, fs)];
    gl.attachShader(p, sh[0]); gl.attachShader(p, sh[1]);
    gl.linkProgram(p);
    return { p, u: null, name, sh, src: [vs, fs] };
  },
  ready(pr) {
    if (pr.u) return pr;
    const p = pr.p;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      for (let i = 0; i < 2; i++) {
        const s = pr.sh[i];
        if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) continue;
        const log = gl.getShaderInfoLog(s) || '', m = /ERROR: \d+:(\d+)/.exec(log);
        let ex = '';
        if (m) { const L = pr.src[i].split('\n'), n = +m[1]; ex = L.slice(Math.max(0, n - 3), n + 1).map((l, j) => `${Math.max(1, n - 2) + j}: ${l}`).join('\n'); }
        throw new Error(`[${pr.name}] ${i ? 'fragment' : 'vertex'}: ${log}\n${ex}`);
      }
      throw new Error(`[${pr.name}] link: ${gl.getProgramInfoLog(p)}`);
    }
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); const nm = info.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, info.name); }
    for (const s of pr.sh) { gl.detachShader(p, s); gl.deleteShader(s); }
    pr.u = u; pr.sh = pr.src = null;
    return pr;
  },
  // a static mesh: interleaved float32 [pos3 nrm3 col4 extra2] = 12 floats a vertex, and room for instancing
  meshVao(data, instanced) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const S = 48;
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, S, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, S, 24);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, S, 40);
    let ib = null;
    if (instanced) {
      // per instance: 4 vec4 (pos+scale, quat, scale3+seed, anim)
      ib = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      gl.bufferData(gl.ARRAY_BUFFER, 64 * 64, gl.DYNAMIC_DRAW);
      for (let k = 0; k < 4; k++) {
        gl.enableVertexAttribArray(4 + k);
        gl.vertexAttribPointer(4 + k, 4, gl.FLOAT, false, 64, k * 16);
        gl.vertexAttribDivisor(4 + k, 1);
      }
    }
    gl.bindVertexArray(null);
    return { vao, vb, ib, ibCap: 64, count: data.length / 12 };
  },
  // a render target: color (+ depth), multisampled renderbuffers or textures
  target(w, h, opts) {
    const t = { w, h, fb: gl.createFramebuffer(), color: null, depth: null, msaa: !!opts.samples };
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
    if (opts.samples) {
      t.color = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, t.color);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, opts.samples, gl.RGBA8, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, t.color);
      t.depth = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, t.depth);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, opts.samples, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, t.depth);
    } else {
      if (opts.color !== false) {
        t.color = GLX.tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.color, 0);
      } else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
      if (opts.depth) {
        t.depth = GLX.tex(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
        if (opts.shadow) {
          gl.bindTexture(gl.TEXTURE_2D, t.depth);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
        }
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t.depth, 0);
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return t;
  },
  tex(w, h, ifmt, fmt, type, filter, data = null) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  },
  freeTarget(t) {
    if (!t) return;
    gl.deleteFramebuffer(t.fb);
    for (const x of [t.color, t.depth]) { if (!x) continue; if (t.msaa) gl.deleteRenderbuffer(x); else gl.deleteTexture(x); }
  },
  blit(src, dst, w, h, bits) {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, src.fb);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, dst.fb);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, bits, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
  },
};
