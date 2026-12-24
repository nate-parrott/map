// The GPU abstraction. Deliberately shaped like Metal/WebGPU (explicit pipelines,
// passes, uniform *buffers* with offsets, vertex buffers by slot) and nothing like
// WebGL, so a Metal backend is a direct translation. Rules that keep it portable:
//   - shaders are named entries in the compiled shader library (WGSL → GLSL / MSL)
//   - all constants go through uniform buffers; no loose uniforms
//   - pipelines own vertex layout, blend, depth and cull state
//   - everything the engine submits is plain data

export type VertexFormat =
  | 'float32' | 'float32x2' | 'float32x3' | 'float32x4'
  | 'sint16x2' | 'sint16x4' | 'uint16x2'
  | 'snorm8x4' | 'unorm8x4' | 'uint8x4';

export type VertexAttribute = { location: number; format: VertexFormat; offset: number };
export type VertexLayout = { stride: number; step: 'vertex' | 'instance'; attributes: VertexAttribute[] };
/** `keep`: leaves the colour alone, for a pass that only lays down depth */
export type BlendMode = 'none' | 'alpha' | 'multiply' | 'keep';
/** `screen`: as the screen has it, which pictures need that are smoothed */
export type TextureFormat = 'rgba8' | 'screen' | 'depth24' | 'depth32f';

export interface Buffer { readonly size: number; destroy(): void }
export interface Texture { readonly width: number; readonly height: number; readonly format: TextureFormat; destroy(): void }
export interface Pipeline { readonly label: string }

export type BufferUsage = 'vertex' | 'index' | 'uniform';
export type SamplerMode = 'linear-clamp' | 'linear-repeat' | 'compare';

export type PipelineDesc = {
  label: string;
  /** Module name in the compiled shader library; entry points are vs_main / fs_main. */
  shader: string;
  buffers: VertexLayout[];
  blend: BlendMode;
  depth: 'off' | 'test' | 'test-write';
  cull: 'none' | 'back' | 'front';
  depthBias?: { constant: number; slope: number };
};

export type RenderPassDesc = {
  label: string;
  /** Absent: render to the swapchain. */
  target?: { color?: Texture; depth?: Texture };
  /** Smooth the edges on the way there, in depth too. Needless for a picture that is smooth already. */
  smooth?: boolean;
  /** Drawn as if it were to be smoothed, but never gets there. */
  unseen?: boolean;
  clearColor?: [number, number, number, number];
  clearDepth?: boolean;
};

export interface RenderPass {
  setPipeline(p: Pipeline): void;
  /** Uniform buffer slot → buffer range. Offsets must be multiples of `uniformAlignment`. */
  setUniforms(slot: number, buffer: Buffer, offset: number, size: number): void;
  setTexture(slot: number, texture: Texture): void;
  setVertexBuffer(slot: number, buffer: Buffer, offset?: number): void;
  setIndexBuffer(buffer: Buffer, format: 'uint16' | 'uint32'): void;
  drawIndexed(indexCount: number, firstIndex?: number, instanceCount?: number): void;
  draw(vertexCount: number): void;
}

export type FrameStats = { draws: number; triangles: number };

export interface Device {
  readonly backend: 'webgl2' | 'metal';
  /** Clip-space depth range: WebGL is [-1, 1], Metal is [0, 1]. The camera builds matrices to match. */
  readonly clipZ: 'neg-one-to-one' | 'zero-to-one';
  readonly uniformAlignment: number;
  readonly stats: FrameStats;
  /** Set to measure GPU time; `gpuMs` is the latest reading, null where the backend can't tell. */
  timing: boolean;
  readonly gpuMs: number | null;
  createBuffer(usage: BufferUsage, data: ArrayBufferView | number): Buffer;
  /** Indices of triangles whose corners don't all pass on the same flat values: turns each so that they come from its last one, on any device. */
  lead<T extends Uint16Array | Uint32Array>(index: T): T;
  writeBuffer(buffer: Buffer, offset: number, data: ArrayBufferView): void;
  createTexture(width: number, height: number, format: TextureFormat, sampler: SamplerMode, opts?: { mipmaps?: boolean }): Texture;
  writeTexture(texture: Texture, x: number, y: number, width: number, height: number, rgba: Uint8Array | Uint8ClampedArray): void;
  generateMipmaps(texture: Texture): void;
  createPipeline(desc: PipelineDesc): Pipeline;
  resize(width: number, height: number): void;
  beginFrame(): void;
  pass(desc: RenderPassDesc, encode: (p: RenderPass) => void): void;
  endFrame(): void;
}
