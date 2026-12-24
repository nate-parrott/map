import type {
  Buffer, BufferUsage, Device, FrameStats, Pipeline, PipelineDesc, RenderPass, RenderPassDesc,
  SamplerMode, Texture, TextureFormat, VertexFormat, VertexLayout,
} from './device.ts';
import { SHADERS } from '../shaders/generated/library.ts';

const FORMATS: Record<VertexFormat, { size: number; type: number; norm: boolean; int: boolean }> = {
  float32: { size: 1, type: 0x1406, norm: false, int: false },
  float32x2: { size: 2, type: 0x1406, norm: false, int: false },
  float32x3: { size: 3, type: 0x1406, norm: false, int: false },
  float32x4: { size: 4, type: 0x1406, norm: false, int: false },
  sint16x2: { size: 2, type: 0x1402, norm: false, int: true },
  sint16x4: { size: 4, type: 0x1402, norm: false, int: true },
  uint16x2: { size: 2, type: 0x1403, norm: false, int: true },
  snorm8x4: { size: 4, type: 0x1400, norm: true, int: false },
  unorm8x4: { size: 4, type: 0x1401, norm: true, int: false },
  uint8x4: { size: 4, type: 0x1401, norm: false, int: true },
};

let nextId = 1;

class GLBuffer implements Buffer {
  readonly id = nextId++;
  readonly handle: WebGLBuffer;
  constructor(readonly gl: WebGL2RenderingContext, readonly target: number, readonly size: number, readonly dynamic: boolean, readonly onDestroy: (b: GLBuffer) => void) {
    this.handle = gl.createBuffer()!;
  }
  destroy() { this.onDestroy(this); this.gl.deleteBuffer(this.handle); }
}

class GLTexture implements Texture {
  readonly id = nextId++;
  readonly handle: WebGLTexture;
  constructor(readonly gl: WebGL2RenderingContext, readonly width: number, readonly height: number, readonly format: TextureFormat, private release: (id: number) => void) {
    this.handle = gl.createTexture()!;
  }
  destroy() { this.release(this.id); this.gl.deleteTexture(this.handle); }
}

class GLPipeline implements Pipeline {
  readonly label: string;
  constructor(readonly desc: PipelineDesc, readonly program: WebGLProgram) { this.label = desc.label; }
}

/** per pixel, where edges are smoothed: as many as browsers take for a canvas */
const SAMPLES = 4;
/** Smoothed pixels can only be put on the screen from the same format. */
const screenFormat = (gl: WebGL2RenderingContext) => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); return gl.getParameter(gl.ALPHA_BITS) ? gl.RGBA8 : gl.RGB8; };
function smoothing(gl: WebGL2RenderingContext, w: number, h: number, color: number) {
  const fbo = gl.createFramebuffer()!, most = gl.getParameter(gl.MAX_SAMPLES);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  const buffers = [[color, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].map(([format, at]) => {
    const r = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, r);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(SAMPLES, most), format, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r);
    return r;
  });
  return { fbo, buffers };
}
/** Tries it out: can a smoothed picture be put on this canvas, and is it the same one? */
function canSmooth(gl: WebGL2RenderingContext) {
  if (gl.getParameter(gl.MAX_SAMPLES) < SAMPLES) return false;
  const { fbo, buffers } = smoothing(gl, 4, 4, screenFormat(gl)), px = new Uint8Array(4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  let ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  if (ok) {
    gl.clearColor(1, 0.4, 0.2, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    gl.blitFramebuffer(0, 0, 4, 4, 0, 0, 4, 4, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    ok = [255, 102, 51].every((v, i) => Math.abs(px[i] - v) < 3);
  }
  gl.deleteFramebuffer(fbo); buffers.forEach((b) => gl.deleteRenderbuffer(b));
  return gl.getError() === gl.NO_ERROR && ok;
}

export class WebGL2Device implements Device {
  readonly backend = 'webgl2';
  readonly clipZ = 'neg-one-to-one';
  readonly uniformAlignment: number;
  private flatFirst: boolean;
  stats: FrameStats = { draws: 0, triangles: 0 };
  readonly gl: WebGL2RenderingContext;
  private fbos = new Map<string, WebGLFramebuffer>();
  /**
   * Keyed by pipeline layout + buffers + offsets: WebGL has no base-instance, so offsets live in VAOs.
   * Buffers rewritten each frame are read from ever new offsets, so those are left out of the key and set again (`at`).
   */
  private vaos = new Map<string, { vao: WebGLVertexArrayObject; at: number[] }>();
  private vaosByBuffer = new Map<number, Set<string>>();

  /** The browser took the GPU away (long in the background, short of memory): nothing here draws again. */
  onLost: () => void = () => {};
  timing = false;
  gpuMs: number | null = null;
  private timer: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
  private queries: WebGLQuery[] = [];
  private measuring = false;

  /** Edges on the screen are smoothed here rather than by the canvas, which would do it to every picture put on it. */
  private smooths = false;
  readonly canvas: HTMLCanvasElement;
  /** the format of the screen, and of what is smoothed for it */
  private opaque: number;

  /** May put a new canvas in the place of the one given: see `canvas`. */
  constructor(canvas: HTMLCanvasElement, antialias = true) {
    // (a canvas that only takes finished pictures needs no depth)
    const context = (bare: boolean) => canvas.getContext('webgl2', { antialias: antialias && !bare, alpha: false, depth: !bare, powerPreference: 'high-performance', desynchronized: false });
    let gl = context(antialias);
    if (gl && antialias && !(this.smooths = canSmooth(gl))) {
      // what a canvas was once asked for stays, so asking it to do the smoothing after all takes another
      const fresh = canvas.cloneNode() as HTMLCanvasElement;
      canvas.replaceWith(fresh); canvas = fresh;
      gl = context(false);
    }
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl; this.canvas = canvas; this.opaque = screenFormat(gl);
    canvas.addEventListener('webglcontextlost', () => this.onLost());
    // Metal reads what a triangle passes flat off its first corner, WebGL off its last. To make up for that Safari writes every list
    // of indices anew for each draw: over 5 GB of them after one zoom, and then it takes the map away. So ask for the first.
    const flat = gl.getExtension('WEBGL_provoking_vertex');
    flat?.provokingVertexWEBGL(flat.FIRST_VERTEX_CONVENTION_WEBGL);
    this.flatFirst = !!flat;
    this.timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    this.uniformAlignment = Math.max(256, gl.getParameter(gl.UNIFORM_BUFFER_OFFSET_ALIGNMENT));
  }

  createBuffer(usage: BufferUsage, data: ArrayBufferView | number): Buffer {
    const gl = this.gl;
    const target = usage === 'vertex' ? gl.ARRAY_BUFFER : usage === 'index' ? gl.ELEMENT_ARRAY_BUFFER : gl.UNIFORM_BUFFER;
    const b = new GLBuffer(gl, target, typeof data === 'number' ? data : data.byteLength, typeof data === 'number', (buf) => this.dropVaos(buf.id));
    gl.bindVertexArray(null);
    gl.bindBuffer(target, b.handle);
    if (typeof data === 'number') gl.bufferData(target, data, gl.DYNAMIC_DRAW);
    else gl.bufferData(target, data, usage === 'uniform' ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    return b;
  }

  lead<T extends Uint16Array | Uint32Array>(index: T): T {
    if (this.flatFirst) for (let i = 0; i < index.length; i += 3) { const last = index[i + 2]; index[i + 2] = index[i + 1]; index[i + 1] = index[i]; index[i] = last; }
    return index;
  }

  writeBuffer(buffer: Buffer, offset: number, data: ArrayBufferView) {
    const b = buffer as GLBuffer;
    this.gl.bindVertexArray(null);
    this.gl.bindBuffer(b.target, b.handle);
    this.gl.bufferSubData(b.target, offset, data);
  }

  createTexture(width: number, height: number, format: TextureFormat, sampler: SamplerMode, opts?: { mipmaps?: boolean }): Texture {
    const gl = this.gl;
    const t = new GLTexture(gl, width, height, format, id => {
      // The terrain target follows viewport size. Release its attachment on resize.
      for (const [key, fbo] of this.fbos) if (key.split('/').includes(String(id))) {
        gl.deleteFramebuffer(fbo);
        this.fbos.delete(key);
      }
    });
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t.handle);
    const internal = format === 'rgba8' ? gl.RGBA8 : format === 'screen' ? this.opaque : format === 'depth24' ? gl.DEPTH_COMPONENT24 : gl.DEPTH_COMPONENT32F;
    const levels = opts?.mipmaps ? Math.floor(Math.log2(Math.max(width, height))) + 1 : 1;
    gl.texStorage2D(gl.TEXTURE_2D, levels, internal, width, height);
    const wrap = sampler === 'linear-repeat' ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    const linear = format === 'rgba8' || format === 'screen' || sampler === 'compare';
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, linear ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : linear ? gl.LINEAR : gl.NEAREST);
    if (sampler === 'compare') {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    }
    return t;
  }

  writeTexture(texture: Texture, x: number, y: number, w: number, h: number, rgba: Uint8Array | Uint8ClampedArray) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, (texture as GLTexture).handle);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
  }

  generateMipmaps(texture: Texture) {
    this.gl.activeTexture(this.gl.TEXTURE0);
    this.gl.bindTexture(this.gl.TEXTURE_2D, (texture as GLTexture).handle);
    this.gl.generateMipmap(this.gl.TEXTURE_2D);
  }

  private programs = new Map<string, WebGLProgram>();
  createPipeline(desc: PipelineDesc): Pipeline {
    const gl = this.gl, made = this.programs.get(desc.shader);
    if (made) return new GLPipeline(desc, made);
    const src = SHADERS[desc.shader];
    if (!src) throw new Error(`Unknown shader ${desc.shader}`);
    const program = gl.createProgram()!;
    const compile = (type: number, code: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(program, s);
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, src.glsl.vs), fs = compile(gl.FRAGMENT_SHADER, src.glsl.fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`${desc.label}: ${gl.getProgramInfoLog(program)}\n${gl.getShaderInfoLog(vs)}\n${gl.getShaderInfoLog(fs)}`);
    }
    gl.useProgram(program);
    for (const u of src.uniforms) {
      const i = gl.getUniformBlockIndex(program, u.name);
      if (i !== gl.INVALID_INDEX) gl.uniformBlockBinding(program, i, u.slot);
    }
    for (const t of src.textures) {
      const loc = gl.getUniformLocation(program, t.name);
      if (loc) gl.uniform1i(loc, t.slot);
    }
    this.programs.set(desc.shader, program);
    return new GLPipeline(desc, program);
  }

  resize(width: number, height: number) {
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
  }

  beginFrame() {
    const gl = this.gl;
    this.stats = { draws: 0, triangles: 0 };
    if (!this.timer) return;
    // results arrive a few frames late
    while (this.queries.length && gl.getQueryParameter(this.queries[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = this.queries.shift()!, ns: number = gl.getQueryParameter(q, gl.QUERY_RESULT);
      if (!gl.getParameter(this.timer.GPU_DISJOINT_EXT)) this.gpuMs = this.gpuMs === null ? ns / 1e6 : this.gpuMs * 0.8 + (ns / 1e6) * 0.2;
      gl.deleteQuery(q);
    }
    if (!this.timing) { this.gpuMs = null; return; }
    if (this.queries.length > 4) return;
    const q = gl.createQuery()!;
    gl.beginQuery(this.timer.TIME_ELAPSED_EXT, q);
    this.queries.push(q);
    this.measuring = true;
  }
  endFrame() {
    this.gl.bindVertexArray(null);
    if (this.measuring) { this.gl.endQuery(this.timer!.TIME_ELAPSED_EXT); this.measuring = false; }
  }

  pass(desc: RenderPassDesc, encode: (p: RenderPass) => void) {
    const gl = this.gl, color = desc.target?.color as GLTexture | undefined, depth = desc.target?.depth as GLTexture | undefined, smooth = !!desc.smooth && (desc.target ? !!color && !!depth : this.smooths);
    let w = this.canvas.width, h = this.canvas.height;
    if (desc.target) {
      const t = (color ?? depth)!;
      w = t.width; h = t.height;
      gl.bindFramebuffer(gl.FRAMEBUFFER, smooth ? this.smoothed(w, h) : this.framebuffer(color, depth));
    } else gl.bindFramebuffer(gl.FRAMEBUFFER, smooth ? this.smoothed(w, h) : null);
    gl.viewport(0, 0, w, h);
    let mask = 0;
    if (desc.clearColor) { gl.clearColor(...desc.clearColor); mask |= gl.COLOR_BUFFER_BIT; }
    if (desc.clearDepth) { gl.depthMask(true); gl.clearDepth(1); mask |= gl.DEPTH_BUFFER_BIT; }
    if (mask) gl.clear(mask);
    const p = new GLRenderPass(this);
    encode(p);
    if (smooth) {
      if (!desc.unseen) {
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, desc.target ? this.framebuffer(color, depth) : null);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.store!.fbo);
        gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | (desc.target ? gl.DEPTH_BUFFER_BIT : 0), gl.NEAREST);
      }
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      return;
    }
    if (desc.target && !desc.target.color) return;
    if (desc.target?.depth && desc.target.color) gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);
  }

  private framebuffer(color?: GLTexture, depth?: GLTexture) {
    const gl = this.gl, key = `${color?.id ?? 0}/${depth?.id ?? 0}`;
    let f = this.fbos.get(key);
    if (f) return f;
    f = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    if (color) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color.handle, 0);
    else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
    if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth.handle, 0);
    this.fbos.set(key, f);
    return f;
  }

  /**
   * Several samples per pixel to draw into, for the screen or a pair of textures. It is big, and new ones are slow, so
   * there is one for all: a smaller picture takes a corner of it.
   */
  private store: { fbo: WebGLFramebuffer; buffers: WebGLRenderbuffer[]; w: number; h: number } | null = null;
  private smoothed(w: number, h: number) {
    const gl = this.gl, s = this.store;
    // (3 to 2 pixels per point, as in motion, is 2.25 times)
    if (s && s.w >= w && s.h >= h && s.w * s.h < w * h * 3) return s.fbo;
    if (s) { gl.deleteFramebuffer(s.fbo); s.buffers.forEach((b) => gl.deleteRenderbuffer(b)); }
    return (this.store = { ...smoothing(gl, w, h, this.opaque), w, h }).fbo;
  }

  bindVao(layouts: VertexLayout[], buffers: (GLBuffer | undefined)[], offsets: number[], index: GLBuffer | undefined) {
    const gl = this.gl;
    let key = `${index?.id ?? 0}`;
    for (let i = 0; i < layouts.length; i++) key += `|${buffers[i]!.id}@${buffers[i]!.dynamic ? '' : offsets[i]}:${layouts[i].stride}:${layouts[i].attributes.length}`;
    const point = (slot: number) => {
      const layout = layouts[slot];
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[slot]!.handle);
      for (const a of layout.attributes) {
        const f = FORMATS[a.format];
        if (f.int) gl.vertexAttribIPointer(a.location, f.size, f.type, layout.stride, offsets[slot] + a.offset);
        else gl.vertexAttribPointer(a.location, f.size, f.type, f.norm, layout.stride, offsets[slot] + a.offset);
      }
    };
    const have = this.vaos.get(key);
    if (have) {
      gl.bindVertexArray(have.vao);
      for (let i = 0; i < layouts.length; i++) if (have.at[i] !== offsets[i]) { point(i); have.at[i] = offsets[i]; }
      return;
    }
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    layouts.forEach((layout, slot) => {
      point(slot);
      for (const a of layout.attributes) { gl.enableVertexAttribArray(a.location); gl.vertexAttribDivisor(a.location, layout.step === 'instance' ? 1 : 0); }
    });
    if (index) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index.handle);
    this.vaos.set(key, { vao, at: offsets.slice(0, layouts.length) });
    for (const b of [...buffers, index]) if (b) {
      let s = this.vaosByBuffer.get(b.id);
      if (!s) this.vaosByBuffer.set(b.id, (s = new Set()));
      s.add(key);
    }
  }

  private dropVaos(bufferId: number) {
    for (const key of this.vaosByBuffer.get(bufferId) ?? []) {
      const v = this.vaos.get(key);
      if (v) { this.gl.deleteVertexArray(v.vao); this.vaos.delete(key); }
    }
    this.vaosByBuffer.delete(bufferId);
  }
}

class GLRenderPass implements RenderPass {
  private pipeline: GLPipeline | null = null;
  private buffers: (GLBuffer | undefined)[] = [];
  private offsets: number[] = [];
  private index: GLBuffer | undefined;
  private indexType = 0;
  private indexSize = 2;
  private dirty = true;
  constructor(private dev: WebGL2Device) {}

  setPipeline(p: Pipeline) {
    if (p === this.pipeline) return;
    const gl = this.dev.gl, d = (p as GLPipeline).desc;
    this.pipeline = p as GLPipeline;
    this.dirty = true;
    gl.useProgram(this.pipeline.program);
    if (d.blend === 'none') gl.disable(gl.BLEND);
    else {
      gl.enable(gl.BLEND);
      if (d.blend === 'alpha') gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // premultiplied
      else if (d.blend === 'keep') gl.blendFunc(gl.ZERO, gl.ONE);
      else gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
    }
    if (d.depth === 'off') gl.disable(gl.DEPTH_TEST);
    else { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); }
    gl.depthMask(d.depth === 'test-write');
    if (d.cull === 'none') gl.disable(gl.CULL_FACE);
    else { gl.enable(gl.CULL_FACE); gl.cullFace(d.cull === 'back' ? gl.BACK : gl.FRONT); }
    if (d.depthBias) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(d.depthBias.slope, d.depthBias.constant); }
    else gl.disable(gl.POLYGON_OFFSET_FILL);
  }
  private uniforms: { buffer: Buffer; offset: number }[] = [];
  setUniforms(slot: number, buffer: Buffer, offset: number, size: number) {
    const u = this.uniforms[slot];
    if (u && u.buffer === buffer && u.offset === offset) return;
    this.uniforms[slot] = { buffer, offset };
    this.dev.gl.bindBufferRange(this.dev.gl.UNIFORM_BUFFER, slot, (buffer as GLBuffer).handle, offset, size);
  }
  setTexture(slot: number, texture: Texture) {
    const gl = this.dev.gl;
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, (texture as GLTexture).handle);
  }
  setVertexBuffer(slot: number, buffer: Buffer, offset = 0) {
    if (this.buffers[slot] === buffer && this.offsets[slot] === offset) return;
    this.buffers[slot] = buffer as GLBuffer;
    this.offsets[slot] = offset;
    this.dirty = true;
  }
  setIndexBuffer(buffer: Buffer, format: 'uint16' | 'uint32') {
    if (this.index !== buffer) this.dirty = true;
    this.index = buffer as GLBuffer;
    this.indexType = format === 'uint16' ? 0x1403 : 0x1405;
    this.indexSize = format === 'uint16' ? 2 : 4;
  }
  private bind() {
    if (!this.dirty) return;
    this.dev.bindVao(this.pipeline!.desc.buffers, this.buffers, this.offsets, this.index);
    this.dirty = false;
  }
  drawIndexed(count: number, first = 0, instances = 1) {
    if (!count || !instances) return;
    this.bind();
    this.dev.gl.drawElementsInstanced(4, count, this.indexType, first * this.indexSize, instances);
    this.dev.stats.draws++;
    this.dev.stats.triangles += (count / 3) * instances;
  }
  draw(count: number) {
    this.bind();
    this.dev.gl.drawArrays(4, 0, count);
    this.dev.stats.draws++;
    this.dev.stats.triangles += count / 3;
  }
}
