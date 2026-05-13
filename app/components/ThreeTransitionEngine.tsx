"use client";

import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
  useReducer,
} from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import debounce from "lodash/debounce";
import dynamic from "next/dynamic";

gsap.registerPlugin(ScrollTrigger);

if (typeof window !== "undefined") {
  ScrollTrigger.config({ ignoreMobileResize: true });
}

interface Uniforms {
  [uniform: string]: THREE.IUniform<any>;
  dispFactor: THREE.IUniform<number>;
  texture1: THREE.IUniform<THREE.Texture>;
  texture2: THREE.IUniform<THREE.Texture>;
  disp: THREE.IUniform<THREE.Texture>;
  angle1: THREE.IUniform<number>;
  angle2: THREE.IUniform<number>;
  intensity1: THREE.IUniform<number>;
  intensity2: THREE.IUniform<number>;
  uCanvasRes: THREE.IUniform<THREE.Vector2>;
  uImageRes1: THREE.IUniform<THREE.Vector2>;
  uImageRes2: THREE.IUniform<THREE.Vector2>;
  uFocalPoint1: THREE.IUniform<THREE.Vector2>;
  uFocalPoint2: THREE.IUniform<THREE.Vector2>;
  uTransitionMode: THREE.IUniform<number>;
}

interface PerformanceMetrics {
  fps: number[];
  frameTime: number[];
  memoryUsage: number;
  textureCount: number;
  timestamp: number[];
}

interface DeviceCapabilities {
  tier: "low" | "medium" | "high";
  pixelRatio: number;
  maxTextureSize: number;
  memory: number;
  processorCount: number;
  isMobile: boolean;
  webpSupported: boolean;
}

export interface SequenceStep {
  type: "hold" | "transition";
  duration: number; // Relative weight (e.g., 1.0, 0.5)
  content?: React.ReactNode | ((progress: number) => React.ReactNode); // Content to show during 'hold'
  imageIndex?: number; // Optional explicit index to transition TO
  onUpdate?: (progress: number) => void; // Callback for custom animation progress (0-1) during hold
  groupId?: string; // Optional identifier to group contiguous steps with shared UI
  dispIndex?: number; // Optional explicit index for displacement map
  transitionMode?: "displace" | "crossfade" | "cinematic";
}

interface Props {
  transitionDuration?: number;
  displacementIntensity?: number;
  rotationAngles?: [number, number];
  onProgress?: (progress: number) => void;
  onLoad?: () => void;
  onError?: (error: Error) => void;
  imageAspect?: number;
  storyImages?: string[];
  displacementImages?: string[];
  quality?: "auto" | "high" | "medium" | "low";
  priority?: boolean;
  preloadCount?: number;
  className?: string;
  ariaLabel?: string;
  enableAnalytics?: boolean;
  onPerformanceIssue?: (metrics: PerformanceMetrics) => void;
  debug?: boolean; suppressLoader?: boolean;
  useProceduralDisplacement?: boolean;
  transitionModes?: Array<"displace" | "crossfade" | "cinematic">;
  controlledProgress?: number;
  controlledIndex?: number;
  controlledNextIndex?: number;
  controlledActive?: boolean;
  controlledProgressRef?: React.MutableRefObject<number | null>;
  controlledIndexRef?: React.MutableRefObject<number | null>;
  controlledNextIndexRef?: React.MutableRefObject<number | null>;
  controlledActiveRef?: React.MutableRefObject<boolean | null>;
  sequence?: SequenceStep[];
  startDelay?: number;
  endDelay?: number;
  scrubDelay?: number;
  snap?:
    | ScrollTrigger.SnapVars
    | number
    | number[]
    | ((value: number) => number);
  focalPoints?: Array<[number, number]>;
}

interface AssetEntry<T extends THREE.Texture> {
  asset: T;
  src: string;
  lastUsed: number;
  width: number;
  height: number;
  usageCount: number;
}

interface State {
  phase: "initializing" | "loading" | "compiling" | "ready" | "error";
  isVisible: boolean;
  debugText: string;
  images: {
    loaded: number;
    total: number;
    failed: string[];
  };
  displacement: {
    loaded: number;
    total: number;
    failed: string[];
  };
  webgl: {
    supported: boolean;
    maxTextureSize: number;
    renderer: string;
    contextLost: boolean;
  };
  performance: {
    fps: number;
    avgFPS: number;
    tier: "low" | "medium" | "high";
    pixelRatio: number;
    capabilities: DeviceCapabilities | null;
  };
  error: string | null;
}

type Action =
  | { type: "SET_PHASE"; payload: State["phase"] }
  | { type: "SET_VISIBLE"; payload: boolean }
  | { type: "SET_DEBUG_TEXT"; payload: string }
  | { type: "UPDATE_IMAGES"; payload: Partial<State["images"]> }
  | { type: "UPDATE_DISPLACEMENT"; payload: Partial<State["displacement"]> }
  | { type: "SET_WEBGL"; payload: Partial<State["webgl"]> }
  | { type: "UPDATE_PERFORMANCE"; payload: Partial<State["performance"]> }
  | { type: "SET_ERROR"; payload: string | null };

/* ============================
   LRU CACHE IMPLEMENTATION
============================ */

/* ============================
   ASSET MANAGER (UNIFIED CACHE)
============================ */

class AssetManager<T extends THREE.Texture> {
  private cache: Map<string, AssetEntry<T>>;
  private maxSize: number;
  private keyOrder: string[];

  constructor(maxSize: number = 20) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.keyOrder = [];
  }

  get(key: string): T | undefined {
    const entry = this.cache.get(key);
    if (entry) {
      entry.lastUsed = Date.now();
      entry.usageCount++;
      // Move to front of LRU
      this.keyOrder = this.keyOrder.filter((k) => k !== key);
      this.keyOrder.unshift(key);
      return entry.asset;
    }
    return undefined;
  }

  set(key: string, asset: T, width: number = 0, height: number = 0): void {
    if (this.cache.has(key)) {
      this.keyOrder = this.keyOrder.filter((k) => k !== key);
    } else if (this.keyOrder.length >= this.maxSize) {
      const lruKey = this.keyOrder.pop();
      if (lruKey) {
        const entry = this.cache.get(lruKey);
        if (entry && entry.usageCount <= 1) {
          entry.asset.dispose();
          this.cache.delete(lruKey);
        } else {
          // If still in use, put it back for now but mark it as old
          this.keyOrder.push(lruKey);
        }
      }
    }

    this.keyOrder.unshift(key);
    this.cache.set(key, {
      asset,
      src: key,
      lastUsed: Date.now(),
      width,
      height,
      usageCount: 1,
    });
  }

  release(key: string) {
    const entry = this.cache.get(key);
    if (entry) {
      entry.usageCount = Math.max(0, entry.usageCount - 1);
      if (entry.usageCount === 0 && Date.now() - entry.lastUsed > 60000) {
        this.delete(key);
      }
    }
  }

  delete(key: string): void {
    const entry = this.cache.get(key);
    if (entry) {
      entry.asset.dispose();
      this.cache.delete(key);
      this.keyOrder = this.keyOrder.filter((k) => k !== key);
    }
  }

  clear(): void {
    this.cache.forEach((entry) => entry.asset.dispose());
    this.cache.clear();
    this.keyOrder = [];
  }

  getSimilar(
    width: number,
    height: number,
    tolerance: number = 0.1,
  ): T | undefined {
    const targetAspect = width / height;
    for (const entry of this.cache.values()) {
      const aspect = entry.width / entry.height;
      if (
        Math.abs(aspect - targetAspect) < tolerance &&
        Date.now() - entry.lastUsed > 30000
      ) {
        return entry.asset;
      }
    }
    return undefined;
  }

  get size(): number {
    return this.cache.size;
  }
}

/* ============================
   SHADERS
============================ */

const vertexShader = `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
}
`;

const baseFragmentShader = `
varying vec2 vUv;

uniform vec2 uCanvasRes;
uniform vec2 uImageRes1;
uniform vec2 uImageRes2;
uniform float uTransitionMode;
uniform float dispFactor;
uniform sampler2D disp;
uniform sampler2D texture1;
uniform sampler2D texture2;

#ifdef QUALITY_HIGH
  uniform float angle1;
  uniform float angle2;
  uniform float intensity1;
  uniform float intensity2;

  float rand(vec2 p){
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  
  float smoothNoise(vec2 p){
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = rand(i);
    float b = rand(i + vec2(1.0, 0.0));
    float c = rand(i + vec2(0.0, 1.0));
    float d = rand(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }
  
  mat2 getRotM(float a){
    float s = sin(a);
    float c = cos(a);
    return mat2(c,-s,s,c);
  }
#else
  uniform float intensity1;
  uniform float intensity2;
#endif

uniform vec2 uFocalPoint1;
uniform vec2 uFocalPoint2;

vec2 coverUv(vec2 uv, vec2 imgRes, vec2 canvRes, vec2 focal){
  float canvasRatio = canvRes.x / canvRes.y;
  float imageRatio = imgRes.x / imgRes.y;
  vec2 scale = vec2(1.0);
  if (canvasRatio > imageRatio) {
    scale.y = imageRatio / canvasRatio;
  } else {
    scale.x = canvasRatio / imageRatio;
  }
  return (uv - 0.5) * scale + focal;
}

void main(){
  vec2 uv1 = coverUv(vUv, uImageRes1, uCanvasRes, uFocalPoint1);
  vec2 uv2 = coverUv(vUv, uImageRes2, uCanvasRes, uFocalPoint2);
  vec4 d = texture2D(disp, vUv);

  float safe = clamp((dispFactor - 0.08) / 0.84, 0.0, 1.0);
  vec2 p1, p2;

  #ifdef QUALITY_HIGH
    vec2 v = (d.rg * 2.0 - 1.0) * 1.5;
    p1 = clamp(uv1 + getRotM(angle1) * v * intensity1 * safe, 0.001, 0.999);
    p2 = clamp(uv2 + getRotM(angle2) * v * intensity2 * (1.0 - safe), 0.001, 0.999);
  #else
    float displace = (d.r - 0.5) * 0.3 * intensity1;
    #ifdef QUALITY_LOW
      displace *= 1.5;
    #endif
    p1 = clamp(uv1 + vec2(displace * (1.0 - dispFactor), 0.0), 0.001, 0.999);
    p2 = clamp(uv2 + vec2(displace * dispFactor, 0.0), 0.001, 0.999);
  #endif

  vec4 t1 = texture2D(texture1, p1);
  vec4 t2 = texture2D(texture2, p2);
  vec4 color = mix(t1, t2, safe);

  // Cinematic / Crossfade Logic
  if (uTransitionMode > 1.5) { // Cinematic
    #ifdef QUALITY_HIGH
      float t = clamp(dispFactor, 0.0, 1.0);
      vec2 center = vec2(0.5, 0.5);
      float scaleA = mix(1.0, 1.06, t);
      float scaleB = mix(0.95, 1.0, t);
      vec2 uvA = (uv1 - center) / scaleA + center;
      vec2 uvB = (uv2 - center) / scaleB + center;
      
      float midBlur = smoothstep(0.18, 0.5, t) * smoothstep(0.82, 0.5, t);
      float blurAmt = midBlur * 0.004;
      
      vec4 aBlur = (texture2D(texture1, uvA + vec2(-blurAmt, 0.0)) + texture2D(texture1, uvA + vec2(blurAmt, 0.0)) + texture2D(texture1, uvA + vec2(0.0, -blurAmt)) + texture2D(texture1, uvA + vec2(0.0, blurAmt)) + t1) / 5.0;
      vec4 bBlur = (texture2D(texture2, uvB + vec2(-blurAmt, 0.0)) + texture2D(texture2, uvB + vec2(blurAmt, 0.0)) + texture2D(texture2, uvB + vec2(0.0, -blurAmt)) + texture2D(texture2, uvB + vec2(0.0, blurAmt)) + t2) / 5.0;
      
      float grain = smoothNoise(vUv * 12.0 + vec2(t * 0.4, t * 0.1));
      float threshold = mix(1.1, -0.1, t);
      float dissolve = smoothstep(threshold - 0.08, threshold + 0.08, grain);
      color = mix(mix(t1, aBlur, midBlur), mix(t2, bBlur, midBlur), dissolve);
    #else
      color = mix(t1, t2, dispFactor);
    #endif
  } else if (uTransitionMode > 0.5) { // Crossfade
    float t = clamp(dispFactor, 0.0, 1.0);
    float parallax = (t - 0.5) * 0.04;
    vec2 uvA = (uv1 - 0.5) * (1.0 + t * 0.02) + 0.5 + vec2(0.0, parallax);
    vec2 uvB = (uv2 - 0.5) * (1.0 + (1.0 - t) * 0.02) + 0.5 - vec2(0.0, parallax);
    color = mix(texture2D(texture1, clamp(uvA, 0.001, 0.999)), texture2D(texture2, clamp(uvB, 0.001, 0.999)), t);
  }

  // Vignette removed per request.
  gl_FragColor = color;
}
`;

/* ============================
   ERROR BOUNDARY
============================ */

class ThreeJSErrorBoundary extends React.Component<
  {
    children: React.ReactNode;
    onError?: (error: Error) => void;
  },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: {
    children: React.ReactNode;
    onError?: (error: Error) => void;
  }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Three.js error:", error, errorInfo);
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 bg-black text-white flex items-center justify-center p-8 text-center">
          <div>
            <h2 className="text-2xl mb-4">
              Something went wrong with the 3D effect
            </h2>
            <p className="text-gray-400 mb-4">
              {this.state.error?.message || "Unknown error"}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-white text-black rounded hover:bg-gray-200 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ============================
   STATE REDUCER
============================ */

const initialState: State = {
  phase: "initializing",
  isVisible: true,
  debugText: "",
  images: {
    loaded: 0,
    total: 0,
    failed: [],
  },
  displacement: {
    loaded: 0,
    total: 0,
    failed: [],
  },
  webgl: {
    supported: true,
    maxTextureSize: 4096,
    renderer: "unknown",
    contextLost: false,
  },
  performance: {
    fps: 60,
    avgFPS: 60,
    tier: "high",
    pixelRatio: 1,
    capabilities: null,
  },
  error: null,
};

function stateReducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_PHASE":
      return { ...state, phase: action.payload };
    case "SET_VISIBLE":
      return { ...state, isVisible: action.payload };
    case "SET_DEBUG_TEXT":
      return { ...state, debugText: action.payload };
    case "UPDATE_IMAGES":
      return { ...state, images: { ...state.images, ...action.payload } };
    case "UPDATE_DISPLACEMENT":
      return {
        ...state,
        displacement: { ...state.displacement, ...action.payload },
      };
    case "SET_WEBGL":
      return { ...state, webgl: { ...state.webgl, ...action.payload } };
    case "UPDATE_PERFORMANCE":
      return {
        ...state,
        performance: {
          ...state.performance,
          ...action.payload,
        },
      };
    case "SET_ERROR":
      return { ...state, error: action.payload, phase: "error" };
    default:
      return state;
  }
}

/* ============================
   TEXTURE POOL
============================ */

/* ============================
   WEB WORKER FOR TEXTURE PROCESSING
============================ */

/* ============================
   HELPER FUNCTIONS (SSR Safe)
============================ */

const checkWebGL = (): {
  supported: boolean;
  maxTextureSize: number;
  renderer: string;
} => {
  if (typeof window === "undefined")
    return { supported: false, maxTextureSize: 0, renderer: "SSR" };
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return { supported: false, maxTextureSize: 0, renderer: "none" };
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = debugInfo
      ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      : "unknown";
    return {
      supported: true,
      maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      renderer: String(renderer),
    };
  } catch {
    return { supported: false, maxTextureSize: 0, renderer: "error" };
  }
};

const checkWebPSupport = (): boolean => {
  if (typeof window === "undefined") return false;
  const canvas = document.createElement("canvas");
  return canvas.toDataURL("image/webp").indexOf("data:image/webp") === 0;
};

const getDeviceCapabilities = (
  quality: "auto" | "high" | "medium" | "low" = "auto",
): DeviceCapabilities => {
  const defaults = {
    tier: "high" as const,
    pixelRatio: 1,
    maxTextureSize: 4096,
    memory: 4,
    processorCount: 4,
    isMobile: false,
    webpSupported: false,
  };
  if (typeof window === "undefined") return defaults;
  try {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const pixelRatio = window.devicePixelRatio || 1;
    const webpSupported = checkWebPSupport();
    // Tier detection
    let tier: "low" | "medium" | "high" =
      quality === "auto" ? (isMobile ? "medium" : "high") : quality;

    // --- REFINED PIXEL RATIO LOGIC ---
    // Previously: if (isMobile) adjustedPixelRatio = 1;
    // Now: Allow high-DPI (Retina) rendering on mobile for better quality
    let adjustedPixelRatio = Math.min(
      pixelRatio,
      tier === "high" ? 2.5 : tier === "medium" ? 2.0 : 1.5,
    );
    
    // On mobile, we cap slightly tighter than desktop but still allow HD (1.5 - 2.0)
    if (isMobile) {
      adjustedPixelRatio = Math.min(adjustedPixelRatio, tier === "high" ? 2.0 : 1.5);
    }

    const glMax = checkWebGL().maxTextureSize || 4096;
    
    // --- REFINED TEXTURE SIZE CAPS ---
    // Previously: isMobile ? 1536 : glMax
    // Now: Allow 2K textures on modern mobile devices
    const mobileCap =
      isMobile && tier === "low" ? 1024 : 
      isMobile && tier === "medium" ? 2048 :
      isMobile && tier === "high" ? 4096 : glMax;

    return {
      ...defaults,
      tier,
      pixelRatio: adjustedPixelRatio,
      isMobile,
      webpSupported,
      maxTextureSize: Math.min(glMax, mobileCap),
    };
  } catch {
    return defaults;
  }
};

const getOptimalImageUrl = (url: string, webpSupported: boolean): string => {
  // Placeholder images — kept for dev/demo purposes
  if (url.includes("via.placeholder.com")) {
    return webpSupported
      ? url.replace("placeholder.com", "placeholder.com/webp")
      : url;
  }

  // ── Local static assets (e.g. /sections/hero/hero_bg_opt.webp) ──────────
  // These are served directly from /public with no image-optimisation pipeline.
  // Appending ?fm=webp&q=85 does NOTHING for quality but DOES bust the browser
  // cache on every page load, causing re-fetches and perceived blurriness on
  // slow mobile connections. Return the path unchanged.
  if (url.startsWith("/") && !url.startsWith("//")) {
    return url;
  }

  // ── External CDN URLs — apply optimisation hints if supported ───────────
  try {
    const base =
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost";
    const urlObj = new URL(url, base);
    if (webpSupported) urlObj.searchParams.set("fm", "webp");
    urlObj.searchParams.set("q", "90");
    return urlObj.toString();
  } catch {
    return url;
  }
};

const createProceduralDisplacementTexture = async (
  size: number = 256,
): Promise<THREE.CanvasTexture> => {
  if (typeof document === "undefined") {
    const canvas = { width: 1, height: 1 } as HTMLCanvasElement;
    return new THREE.CanvasTexture(canvas);
  }

  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      resolve(new THREE.CanvasTexture(canvas));
      return;
    }

    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % size;
      const y = Math.floor(i / 4 / size);
      const n1 = Math.sin(x * 0.1) * Math.cos(y * 0.1);
      const n2 = Math.sin(x * 0.2 + 10) * Math.cos(y * 0.2 + 10);
      const noise = (n1 * 0.7 + n2 * 0.3) * 0.5 + 0.5;
      data[i] = data[i + 1] = data[i + 2] = noise * 255;
      data[i + 3] = 255;
    }
    ctx.putImageData(imageData, 0, 0);
    resolve(new THREE.CanvasTexture(canvas));
  });
};

/* ============================
   LOADING FALLBACK
============================ */

const LoadingFallback = () => (
  <div className="fixed inset-0 bg-black text-white">
    <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.05),transparent_45%)]" />
    <div className="absolute inset-0 bg-[linear-gradient(320deg,rgba(255,64,64,0.08),transparent_55%)]" />
    <div className="absolute inset-0 bg-gradient-to-b from-black via-black/80 to-black" />

    <div className="absolute inset-0 grid place-items-center">
      <div className="w-[86vw] max-w-2xl rounded-[28px] border border-white/10 bg-white/5 px-8 py-10 backdrop-blur-md">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.45em] text-white/60">
          <span>Fusion Fitness</span>
          <span>Welcome</span>
        </div>
        <h2 className="mt-6 text-3xl sm:text-5xl tracking-tight">
          Welcome to Fusion Fitness
        </h2>
        <p className="mt-3 text-sm text-white/60">
          Training begins shortly.
        </p>
        <div className="mt-6 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/3 bg-white/70 animate-pulse" />
        </div>
      </div>
    </div>
  </div>
);

const ScrambleText = ({
  text,
  durationMs = 1400,
  tickMs = 45,
}: {
  text: string;
  durationMs?: number;
  tickMs?: number;
}) => {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    let active = true;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const start = Date.now();

    const scramble = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(1, elapsed / durationMs);
      const revealCount = Math.floor(text.length * progress);
      const next = text
        .split("")
        .map((ch, i) => {
          if (ch === " ") return " ";
          if (i < revealCount) return ch;
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join("");

      if (active) setDisplay(next);
      if (progress >= 1) {
        if (active) setDisplay(text);
        return false;
      }
      return true;
    };

    scramble();
    const interval = setInterval(() => {
      if (!scramble()) clearInterval(interval);
    }, tickMs);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [text, durationMs, tickMs]);

  return <span aria-label={text}>{display}</span>;
};

/* ============================
   TEST UTILITIES
============================ */

export const testUtils = {
  simulateScroll: (progress: number) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("scroll-progress", { detail: progress }),
      );
    }
  },

  getWebGLInfo: checkWebGL,

  createMockTexture: (
    color: string = "#808080",
    width: number = 64,
    height: number = 64,
  ) => {
    if (typeof document === "undefined") return null;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
    return new THREE.CanvasTexture(canvas);
  },
};

/* ============================
   MAIN COMPONENT
============================ */

function ThreeTransitionEngineContent({
  transitionDuration = 0.8,
  displacementIntensity = 0.8,
  rotationAngles = [Math.PI, -Math.PI * 3],
  onProgress,
  onLoad,
  onError,
  imageAspect = 16 / 9,
  storyImages = [
    "https://via.placeholder.com/800x450/222222/ffffff?text=Story+1",
    "https://via.placeholder.com/800x450/333333/ffffff?text=Story+2",
    "https://via.placeholder.com/800x450/444444/ffffff?text=Story+3",
    "https://via.placeholder.com/800x450/555555/ffffff?text=Story+4",
    "https://via.placeholder.com/800x450/666666/ffffff?text=Story+5",
    "https://via.placeholder.com/800x450/777777/ffffff?text=Story+6",
  ],
  displacementImages = [
    "https://via.placeholder.com/512x512/888888/ffffff?text=Disp+1",
    "https://via.placeholder.com/512x512/999999/ffffff?text=Disp+2",
    "https://via.placeholder.com/512x512/aaaaaa/ffffff?text=Disp+3",
  ],
  quality = "auto",
  priority = false,
  preloadCount = 3,
  className = "",
  ariaLabel = "Scrollable image story with displacement effects",
  enableAnalytics = false,
  onPerformanceIssue,
  debug = false,
  useProceduralDisplacement = false,
  transitionModes,
  controlledProgress,
  controlledIndex,
  controlledNextIndex,
  controlledActive,
  controlledProgressRef: controlledProgressRefProp,
  controlledIndexRef: controlledIndexRefProp,
  controlledNextIndexRef: controlledNextIndexRefProp,
  controlledActiveRef: controlledActiveRefProp,
  sequence = [],
  startDelay = 0,
  endDelay = 0,
  scrubDelay = 0.5,
  snap,
  focalPoints,
  suppressLoader = false,
}: Props) {
  const mount = useRef<HTMLDivElement | null>(null);
  const scrollTriggerId = useRef(
    `scroll-trigger-${Math.random().toString(36).substr(2, 9)}`,
  );
  const [activeStepProgress, setActiveStepProgress] = useState<
    Record<number, number>
  >({});
  const [currentActiveHold, setCurrentActiveHold] = useState<number | null>(
    null,
  );

  const [state, dispatch] = useReducer(stateReducer, {
    ...initialState,
    images: { ...initialState.images, total: storyImages.length },
    displacement: {
      ...initialState.displacement,
      total: displacementImages.length,
    },
  });

  const [isClient, setIsClient] = useState(false);
  const isControlled =
    (controlledProgressRefProp &&
      controlledIndexRefProp &&
      controlledNextIndexRefProp) ||
    (controlledProgress !== undefined &&
      controlledIndex !== undefined &&
      controlledNextIndex !== undefined);

  const isLoading = state.phase !== "ready" && state.phase !== "error";
  const fps = state.performance.fps;
  const isVisible = state.isVisible;
  const debugText = state.debugText;
  
  // Use a ref to store a stable initial version of capabilities to avoid re-render loops
  const initialCapabilitiesRef = useRef<DeviceCapabilities | null>(null);
  
  const deviceCapabilities = useMemo(() => {
    if (state.performance.capabilities) return state.performance.capabilities;
    if (!initialCapabilitiesRef.current) {
      initialCapabilitiesRef.current = getDeviceCapabilities(quality);
    }
    return initialCapabilitiesRef.current;
  }, [state.performance.capabilities, quality]);
  const deviceCapabilitiesRef = useRef(deviceCapabilities);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const rafRef = useRef<number | undefined>(undefined);
  const assetManagerRef = useRef(new AssetManager<THREE.Texture>(50));
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const intersectionObserverRef = useRef<IntersectionObserver | null>(null);
  const lowFPSCount = useRef<number>(0);
  const lastFrameTime = useRef<number>(performance.now());
  const isVisibleRef = useRef<boolean>(false);
  const animateRef = useRef<(() => void) | null>(null);
  const fpsUpdateInterval = useRef<NodeJS.Timeout | undefined>(undefined);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const proceduralDispTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const metricsRef = useRef<PerformanceMetrics>({
    fps: [],
    frameTime: [],
    memoryUsage: 0,
    textureCount: 0,
    timestamp: [],
  });

  const textureSizeRef = useRef<Map<string, { width: number; height: number }>>(
    new Map(),
  );
  const controlledProgressRef = useRef<number>(0);
  const controlledIndexRef = useRef<number>(0);
  const controlledNextIndexRef = useRef<number>(1);
  const controlledActiveRef = useRef<boolean | undefined>(undefined);

  const isMobile = deviceCapabilities.isMobile;
  const easeStrength = 0.12;

  // Normalize scroll for mobile to ensure smooth cinematic experience
  useLayoutEffect(() => {
    if (isMobile && typeof window !== "undefined") {
      let normalization = ScrollTrigger.normalizeScroll(true);
      return () => {
        if (normalization && typeof normalization.kill === "function") {
          normalization.kill();
        }
      };
    }
  }, [isMobile]);

  // Set isClient to true when component mounts
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Initialize capabilities
  useEffect(() => {
    if (isClient) {
      const caps = getDeviceCapabilities(quality);
      dispatch({
        type: "UPDATE_PERFORMANCE",
        payload: {
          capabilities: caps,
          tier: caps.tier,
          pixelRatio: caps.pixelRatio,
        },
      });
    }
  }, [isClient, quality]);

  // Initialize procedural texture
  useEffect(() => {
    if (!isClient) return;
    const timer = setTimeout(async () => {
      try {
        const textureSize = deviceCapabilities.isMobile
          ? 128
          : deviceCapabilities.tier === "low"
            ? 128
            : 256;
        const texture =
          await createProceduralDisplacementTexture(textureSize);
        proceduralDispTextureRef.current = texture;
      } catch (error) {
        console.warn("Failed to create procedural texture:", error);
        if (typeof document !== "undefined") {
          const canvas = document.createElement("canvas");
          canvas.width = 64;
          canvas.height = 64;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "#808080";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          proceduralDispTextureRef.current = new THREE.CanvasTexture(canvas);
        }
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [isClient, deviceCapabilities.tier, deviceCapabilities.isMobile]);

  // Preload images for better performance
  const preloadImages = useCallback(
    (urls: string[]) => {
      const webpSupported = deviceCapabilitiesRef.current.webpSupported;
      urls.forEach((url) => {
        const optimizedUrl = getOptimalImageUrl(url, webpSupported);
        const img = new Image();
        img.src = optimizedUrl;
        if (priority) {
          img.loading = "eager";
          img.fetchPriority = "high";
        }
      });
    },
    [priority],
  );

  // WebGL check
  useEffect(() => {
    if (!isClient) return;

    const info = checkWebGL();
    dispatch({ type: "SET_WEBGL", payload: { ...info, contextLost: false } });
    dispatch({ type: "SET_PHASE", payload: "loading" });
  }, [isClient]);

  // FPS monitoring and analytics
  const updateMetrics = useCallback(() => {
    const now = performance.now();
    metricsRef.current.fps.push(fps);
    metricsRef.current.frameTime.push(now - lastFrameTime.current);
    metricsRef.current.timestamp.push(now);

    if (metricsRef.current.fps.length > 60) {
      metricsRef.current.fps.shift();
      metricsRef.current.frameTime.shift();
      metricsRef.current.timestamp.shift();
    }

    const avgFPS =
      metricsRef.current.fps.reduce((a: number, b: number) => a + b, 0) /
      metricsRef.current.fps.length;

    dispatch({
      type: "UPDATE_PERFORMANCE",
      payload: { avgFPS },
    });

    if (avgFPS < 30 && enableAnalytics) {
      onPerformanceIssue?.(metricsRef.current);
    }

    if (avgFPS < 30 && deviceCapabilities.tier === "high") {
      lowFPSCount.current++;
      if (lowFPSCount.current > 30) { // Increased threshold from 10 to 30 to allow for transient bursts
        dispatch({
          type: "UPDATE_PERFORMANCE",
          payload: { pixelRatio: Math.min(deviceCapabilities.pixelRatio, 1.5) },
        });
        if (rendererRef.current) {
          rendererRef.current.setPixelRatio(1.5);
        }
      }
    } else if (avgFPS > 55) {
      lowFPSCount.current = Math.max(0, lowFPSCount.current - 1);
    }
  }, [fps, deviceCapabilities.tier, enableAnalytics, onPerformanceIssue]);

  useEffect(() => {
    if (!isClient) return;

    fpsUpdateInterval.current = setInterval(() => {
      const now = performance.now();
      const delta = now - lastFrameTime.current;
      const currentFPS = Math.round(1000 / delta);
      dispatch({ type: "UPDATE_PERFORMANCE", payload: { fps: currentFPS } });
      lastFrameTime.current = now;
      updateMetrics();
    }, 1000);

    return () => {
      if (fpsUpdateInterval.current) {
        clearInterval(fpsUpdateInterval.current);
      }
    };
  }, [isClient, updateMetrics]);

  useEffect(() => {
    if (!isControlled) return;
    if (
      controlledProgressRefProp ||
      controlledIndexRefProp ||
      controlledNextIndexRefProp ||
      controlledActiveRefProp
    ) {
      return;
    }
    controlledProgressRef.current = THREE.MathUtils.clamp(
      controlledProgress ?? 0,
      0,
      1,
    );
    controlledIndexRef.current = Math.max(0, Math.floor(controlledIndex ?? 0));
    controlledNextIndexRef.current = Math.max(
      0,
      Math.floor(controlledNextIndex ?? 1),
    );
    controlledActiveRef.current = controlledActive;
  }, [
    isControlled,
    controlledProgress,
    controlledIndex,
    controlledNextIndex,
    controlledActive,
  ]);

  useEffect(() => {
    if (!isClient) return;
    let active = true;
    storyImages.forEach((src) => {
      if (textureSizeRef.current.has(src)) return;
      const img = new Image();
      img.onload = () => {
        if (!active) return;
        if (img.width && img.height) {
          textureSizeRef.current.set(src, {
            width: img.width,
            height: img.height,
          });
        }
      };
      img.src = src;
    });
    return () => {
      active = false;
    };
  }, [isClient, storyImages]);

  useEffect(() => {
    if (!debug) return;
    const interval = setInterval(() => {
      const hasCanvas = !!mount.current?.querySelector("canvas");
      dispatch({
        type: "SET_DEBUG_TEXT",
        payload: `canvas:${hasCanvas ? "yes" : "no"} visible:${isVisible ? "yes" : "no"} fps:${Math.round(fps)}`,
      });
    }, 200);
    return () => clearInterval(interval);
  }, [debug, fps, isVisible]);

  useEffect(() => {
    isVisibleRef.current = isVisible;
    if (!rendererRef.current) return;
    if (isVisible) {
      if (!rafRef.current && animateRef.current) {
        animateRef.current();
      }
    } else if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = undefined;
    }
  }, [isVisible]);

  useEffect(() => {
    deviceCapabilitiesRef.current = deviceCapabilities;
  }, [deviceCapabilities]);

  useEffect(() => {
    if (!isClient || !mount.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          dispatch({ type: "SET_VISIBLE", payload: entry.isIntersecting });
        });
      },
      { threshold: 0.1 },
    );
    intersectionObserverRef.current = observer;
    observer.observe(mount.current);

    return () => {
      observer.disconnect();
      intersectionObserverRef.current = null;
    };
  }, [isClient]);

  /* ---------- TEXTURE LOADING WITH PRIORITY ---------- */
  useEffect(() => {
    if (!isClient || !state.webgl.supported) return;
    if (storyImages.length < 2) {
      dispatch({ type: "SET_PHASE", payload: "ready" });
      onLoad?.();
      return;
    }

    const minLoadingMs = 1400;
    const loadStart = Date.now();
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    const loadingManager = new THREE.LoadingManager();
    const loader = new THREE.TextureLoader(loadingManager);

    loadingManager.onProgress = (url, loaded, total) => {
      if (!signal.aborted) {
        const isImage = url.includes("text=Story");
        const isDisplacement = url.includes("text=Disp");

        if (isImage) {
          dispatch({
            type: "UPDATE_IMAGES",
            payload: { loaded },
          });
        } else if (isDisplacement) {
          dispatch({
            type: "UPDATE_DISPLACEMENT",
            payload: { loaded },
          });
        }

        dispatch({ type: "SET_PHASE", payload: "loading" });
      }
    };

    loadingManager.onLoad = () => {
      if (!signal.aborted) {
        dispatch({ type: "SET_PHASE", payload: "compiling" });
        setTimeout(() => {
          if (!signal.aborted) {
            dispatch({ type: "SET_PHASE", payload: "ready" });
            onLoad?.();
          }
        }, 100);
      }
    };

    loadingManager.onError = (url) => {
      console.warn(`Error loading texture: ${url}`);
    };

    const loadTextureInternal = async (
      src: string,
      priority: "high" | "low" = "low",
      signal: AbortSignal,
    ): Promise<THREE.Texture | null> => {
      if (signal.aborted) return null;

      // Check asset manager first
      const existing = assetManagerRef.current.get(src);
      if (existing) return existing;

      return new Promise((resolve) => {
        if (signal.aborted) {
          resolve(null);
          return;
        }

        const caps = deviceCapabilitiesRef.current;
        const optimizedUrl = getOptimalImageUrl(src, caps.webpSupported);

        const maxTextureSize = caps.isMobile
          ? caps.tier === "low"
            ? 1024
            : caps.tier === "medium"
            ? 2048
            : 4096
          : caps.maxTextureSize;

        const downscaleTextureIfNeeded = (texture: THREE.Texture) => {
          const img = texture.image as
            | HTMLImageElement
            | HTMLCanvasElement
            | { width?: number; height?: number }
            | undefined;
          const width = (img as any)?.width;
          const height = (img as any)?.height;
          if (!width || !height) return texture;

          const longEdge = Math.max(width, height);
          if (longEdge <= maxTextureSize) return texture;

          if (typeof document === "undefined") return texture;
          const scale = maxTextureSize / longEdge;
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(width * scale));
          canvas.height = Math.max(1, Math.round(height * scale));
          const ctx = canvas.getContext("2d");
          if (!ctx) return texture;
          ctx.drawImage(img as any, 0, 0, canvas.width, canvas.height);

          const scaled = new THREE.CanvasTexture(canvas);
          scaled.wrapS = texture.wrapS;
          scaled.wrapT = texture.wrapT;
          scaled.minFilter = texture.minFilter;
          scaled.magFilter = texture.magFilter;
          scaled.generateMipmaps = texture.generateMipmaps;
          texture.dispose();
          return scaled;
        };

        loader.load(
          optimizedUrl,
          (texture) => {
            if (signal.aborted) {
              texture.dispose();
              resolve(null);
              return;
            }

            texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
            texture.minFilter =
              caps.tier === "low"
                ? THREE.LinearFilter
                : THREE.LinearMipmapLinearFilter;
            texture.magFilter = THREE.LinearFilter;
            texture.generateMipmaps = caps.tier !== "low";

            const finalTexture = downscaleTextureIfNeeded(texture);

            const img = finalTexture.image as
              | { width?: number; height?: number }
              | undefined;
            if (img?.width && img?.height) {
              textureSizeRef.current.set(src, {
                width: img.width,
                height: img.height,
              });
            }

            // Add to asset manager (automatically handles size limits and LRU)
            assetManagerRef.current.set(
              src,
              finalTexture,
              (finalTexture.image as any)?.width || 1,
              (finalTexture.image as any)?.height || 1,
            );

            resolve(finalTexture);
          },
          undefined,
          (error) => {
            console.warn(`Failed to load texture: ${src}`, error);
            resolve(null);
          },
        );
      });
    };

    const loadTexture = async (
      src: string,
      priority: "high" | "low",
      signal: AbortSignal,
      retries: number = 2,
    ): Promise<THREE.Texture | null> => {
      let attempt = 0;
      let result: THREE.Texture | null = null;
      while (attempt <= retries && !signal.aborted) {
        result = await loadTextureInternal(src, priority, signal);
        if (result) return result;
        attempt += 1;
        if (attempt <= retries) {
          await new Promise((r) => setTimeout(r, 300 * attempt));
        }
      }
      return null;
    };

    const loadAllTextures = async () => {
      try {
        const highPriorityImages = storyImages;
        const criticalUrls = highPriorityImages.concat(displacementImages);
        preloadImages(criticalUrls);

        const displacementPromises = displacementImages.map((src) =>
          loadTexture(src, "high", signal),
        );

        const highPriorityPromises = highPriorityImages.map((src) =>
          loadTexture(src, "high", signal),
        );

        const firstBatch = await Promise.all([
          ...highPriorityPromises,
          ...displacementPromises,
        ]);
        if (firstBatch.some((tex) => !tex)) {
          throw new Error("Failed to load required textures.");
        }

        if (signal.aborted) return;

        dispatch({
          type: "UPDATE_IMAGES",
          payload: { loaded: highPriorityImages.length },
        });
        dispatch({
          type: "UPDATE_DISPLACEMENT",
          payload: { loaded: displacementImages.length },
        });

        if (!signal.aborted) {
          const elapsed = Date.now() - loadStart;
          const remaining = Math.max(0, minLoadingMs - elapsed);
          setTimeout(() => {
            if (!signal.aborted) {
              dispatch({ type: "SET_PHASE", payload: "ready" });
              onLoad?.();
            }
          }, remaining);
        }
      } catch (error) {
        console.error("Texture loading error:", error);
        dispatch({ type: "SET_ERROR", payload: (error as Error).message });
        onError?.(error as Error);
      }
    };

    loadAllTextures();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [
    isClient,
    state.webgl.supported,
    onLoad,
    onError,
    storyImages,
    displacementImages,
    preloadImages,
    preloadCount,
  ]);

  /* ---------- THREE.JS SETUP ---------- */
  useEffect(() => {
    if (
      !isClient ||
      !mount.current ||
      !canvasRef.current ||
      !state.webgl.supported ||
      isLoading ||
      state.error ||
      !proceduralDispTextureRef.current ||
      storyImages.length < 2 ||
      !isVisible
    ) {
      return;
    }

    if (rendererRef.current) {
      return;
    }

    if (!canvasRef.current.isConnected) {
      return;
    }

    const testGl =
      canvasRef.current.getContext("webgl2") ||
      canvasRef.current.getContext("webgl") ||
      canvasRef.current.getContext("experimental-webgl");
    if (!testGl) {
      dispatch({ type: "SET_ERROR", payload: "WebGL context unavailable." });
      return;
    }

    const getResForSrc = (src: string, texture?: THREE.Texture | null) => {
      const cached = textureSizeRef.current.get(src);
      if (cached) {
        return new THREE.Vector2(cached.width, cached.height);
      }
      const img = texture?.image as
        | { width?: number; height?: number }
        | undefined;
      if (img?.width && img?.height) {
        textureSizeRef.current.set(src, {
          width: img.width,
          height: img.height,
        });
        return new THREE.Vector2(img.width, img.height);
      }
      return new THREE.Vector2(imageAspect * 1000, 1000);
    };

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.OrthographicCamera(0, 0, 0, 0, 1, 10);
    camera.position.z = 1;
    cameraRef.current = camera;

    // Renderer setup with context loss handling
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      context: testGl as WebGLRenderingContext,
      alpha: true,
      antialias: deviceCapabilities.tier !== "low",
      powerPreference:
        deviceCapabilities.tier === "high" ? "high-performance" : "low-power",
    });
    renderer.setPixelRatio(deviceCapabilities.pixelRatio);
    renderer.setClearColor(0x000000, 0);
    rendererRef.current = renderer;

    // Context loss handling
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      dispatch({
        type: "SET_WEBGL",
        payload: { ...state.webgl, contextLost: true },
      });
      dispatch({
        type: "SET_ERROR",
        payload: "WebGL context lost. Tap “Try Again” to reload.",
      });
    };

    const handleContextRestored = () => {
      dispatch({
        type: "SET_WEBGL",
        payload: { ...state.webgl, contextLost: false },
      });
      dispatch({ type: "SET_ERROR", payload: null });
      // Reinitialize would go here
    };

    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    renderer.domElement.addEventListener(
      "webglcontextrestored",
      handleContextRestored,
    );

    // Load textures from pool with fallbacks
    const getTextureFromPool = (src: string): THREE.Texture => {
      // Try asset manager first
      const cached = assetManagerRef.current.get(src);
      if (cached) return cached;

      if (typeof document !== "undefined") {
        const canvas = document.createElement("canvas");
        canvas.width = 800;
        canvas.height = 450;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const hue = Math.random() * 360;
          ctx.fillStyle = `hsl(${hue}, 70%, 30%)`;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = "white";
          ctx.font = "bold 24px Arial";
          ctx.textAlign = "center";
          ctx.fillText("Image", canvas.width / 2, canvas.height / 2 - 20);
          ctx.fillText(
            "Failed to Load",
            canvas.width / 2,
            canvas.height / 2 + 20,
          );
        }
        const fallbackTexture = new THREE.CanvasTexture(canvas);
        assetManagerRef.current.set(src, fallbackTexture);
        return fallbackTexture;
      }

      return new THREE.CanvasTexture({
        width: 1,
        height: 1,
      } as HTMLCanvasElement);
    };

    const textures = storyImages.map((src) => getTextureFromPool(src));
    const activeDispIndexRef = { current: 0 };
    const activeTransitionModeRef: {
      current: "displace" | "crossfade" | "cinematic";
    } = { current: "displace" };

    const getDispTexture = (index: number) => {
      if (useProceduralDisplacement || displacementImages.length === 0) {
        return proceduralDispTextureRef.current!;
      }
      const src = displacementImages[index % displacementImages.length];
      const pooled = assetManagerRef.current.get(src);
      return pooled || proceduralDispTextureRef.current!;
    };

    const getTransitionMode = (index: number) => {
      if (!transitionModes || transitionModes.length === 0) return "crossfade";
      if (index < transitionModes.length) {
        return transitionModes[index] || "crossfade";
      }
      return "crossfade";
    };

    const getTransitionModeValue = (
      mode: "displace" | "crossfade" | "cinematic",
    ) => {
      if (mode === "cinematic") return 2;
      if (mode === "crossfade") return 1;
      return 0;
    };

    // Select appropriate shader based on device tier
    const defines = [];
    if (deviceCapabilities.tier === "high")
      defines.push("#define QUALITY_HIGH");
    else if (deviceCapabilities.tier === "low")
      defines.push("#define QUALITY_LOW");
    const fragmentShader = defines.join("\n") + "\n" + baseFragmentShader;

    // Uniforms setup
    const uniforms: Uniforms = {
      dispFactor: { value: 0 },
      texture1: { value: textures[0] },
      texture2: { value: textures[1] },
      disp: { value: getDispTexture(0) },
      angle1: { value: rotationAngles[0] },
      angle2: { value: rotationAngles[1] },
      uFocalPoint1: { value: new THREE.Vector2(0.5, 0.5) },
      uFocalPoint2: { value: new THREE.Vector2(0.5, 0.5) },
      intensity1: {
        value:
          deviceCapabilities.tier === "low"
            ? displacementIntensity * 0.5
            : displacementIntensity,
      },
      intensity2: {
        value:
          deviceCapabilities.tier === "low"
            ? displacementIntensity * 0.5
            : displacementIntensity,
      },
      uCanvasRes: { value: new THREE.Vector2(1, 1) },
      uImageRes1: { value: new THREE.Vector2(1, 1) },
      uImageRes2: { value: new THREE.Vector2(1, 1) },
      uTransitionMode: { value: 0 },
    };
    // Material and mesh
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
    });
    materialRef.current = material;

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    meshRef.current = mesh;
    scene.add(mesh);

    /* ---------- RESIZE HANDLER ---------- */
    const handleResize = () => {
      if (
        !rendererRef.current ||
        !cameraRef.current ||
        !meshRef.current ||
        !mount.current
      )
        return;

      const { width, height } = mount.current.getBoundingClientRect();

      rendererRef.current.setSize(width, height);

      cameraRef.current.left = -width / 2;
      cameraRef.current.right = width / 2;
      cameraRef.current.top = height / 2;
      cameraRef.current.bottom = -height / 2;
      cameraRef.current.updateProjectionMatrix();

      meshRef.current.scale.set(width, height, 1);

      if (materialRef.current) {
        const uniforms = materialRef.current.uniforms as Uniforms;
        uniforms.uCanvasRes.value.set(width, height);
        uniforms.uImageRes1.value.copy(
          getResForSrc(storyImages[0], textures[0]),
        );
        uniforms.uImageRes2.value.copy(
          getResForSrc(storyImages[1], textures[1]),
        );
      }

      try {
        if (typeof performance !== "undefined" && "memory" in performance) {
          const memPerf = performance as Performance & {
            memory?: { usedJSHeapSize: number };
          };
          metricsRef.current.memoryUsage = memPerf.memory?.usedJSHeapSize || 0;
        } else {
          metricsRef.current.memoryUsage =
            assetManagerRef.current.size * 5 * 1024 * 1024;
        }
      } catch (e) {
        metricsRef.current.memoryUsage =
          assetManagerRef.current.size * 2 * 1024 * 1024;
      }

      metricsRef.current.textureCount = assetManagerRef.current.size;
    };

    const debouncedResize = debounce(handleResize, 100);

    resizeObserverRef.current = new ResizeObserver(debouncedResize);
    resizeObserverRef.current.observe(mount.current);

    window.addEventListener("resize", debouncedResize);
    handleResize();

    /* ---------- SCROLL SETUP ---------- */

    let targetProgress = 0;
    let smoothProgress = 0;

    const totalDuration =
      sequence && sequence.length > 0
        ? sequence.reduce((acc, step) => acc + step.duration, 0)
        : storyImages.length - 1;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        targetProgress = Math.min(
          targetProgress + 1 / (storyImages.length - 1),
          1,
        );
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        targetProgress = Math.max(
          targetProgress - 1 / (storyImages.length - 1),
          0,
        );
      }
    };

    if (!isControlled) {
      const scrollDistance = totalDuration * window.innerHeight;

      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.vars.id === scrollTriggerId.current) {
          trigger.kill();
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          id: scrollTriggerId.current,
          trigger: document.body,
          start: "top top",
          end: `+=${scrollDistance}`,
          scrub: scrubDelay,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Hide all sequence content initially
      console.log(`[Engine] Initializing visibility flow...`);
      gsap.set(".sequence-content", { autoAlpha: 0 });

      // Ensure Hero is visible immediately
      if (document.querySelector(".sequence-content-0")) {
        gsap.set(".sequence-content-0", { autoAlpha: 1 });
      }

      if (sequence && sequence.length > 0) {
        let currentProgress = 0;
        const totalTransitions = Math.max(1, storyImages.length - 1);
        const progressStep = 1 / totalTransitions;
        const progressProxy = { value: 0 };

        sequence.forEach((step, index) => {
          if (step.type === "hold") {
            if (step.content) {
              const prevStep = index > 0 ? sequence[index - 1] : null;
              const nextStep =
                index < sequence.length - 1 ? sequence[index + 1] : null;
              const nextHold = sequence
                .slice(index + 1)
                .find((s) => s.type === "hold");

              const isFirstInGroup =
                !step.groupId ||
                index === 0 ||
                sequence
                  .slice(0, index)
                  .reverse()
                  .find((s) => s.type === "hold")?.groupId !== step.groupId;
              const isLastInGroup =
                !step.groupId || !nextHold || nextHold.groupId !== step.groupId;

              const groupSelector = step.groupId
                ? `.group-${step.groupId}`
                : `.sequence-content-${index}`;

              if (isFirstInGroup) {
                if (index === 0) {
                  tl.to(groupSelector, { autoAlpha: 1, duration: 0.01 });
                } else {
                  tl.to(groupSelector, { autoAlpha: 1, duration: 0.5 });
                }
              }

              if (step.onUpdate || typeof step.content === "function") {
                tl.to(
                  {},
                  {
                    duration: step.duration,
                    ease: "none",
                    onStart: () => {
                      setCurrentActiveHold(index);
                    },
                    onReverseComplete: () => {
                      // Find the previous hold step when scrolling back
                      let prevHoldIndex = -1;
                      for (let i = index - 1; i >= 0; i--) {
                        if (sequence[i].type === "hold") {
                          prevHoldIndex = i;
                          break;
                        }
                      }
                      if (prevHoldIndex !== -1)
                        setCurrentActiveHold(prevHoldIndex);
                    },
                    onUpdate: function () {
                      const rawP = this.progress();
                      const p = Math.round(rawP * 1000) / 1000;
                      if (step.onUpdate) step.onUpdate(p);

                      // Update progress state for function-based content to drive UI animations
                      if (typeof step.content === "function") {
                        setActiveStepProgress((prev) => {
                          if (prev[index] === p) return prev;
                          return { ...prev, [index]: p };
                        });
                      }
                    },
                  },
                );
              } else {
                tl.to(
                  {},
                  {
                    duration: step.duration,
                    ease: "none",
                    onStart: () => {
                      setCurrentActiveHold(index);
                    },
                  },
                );
              }

              if (isLastInGroup && nextHold) {
                tl.to(groupSelector, { autoAlpha: 0, duration: 0.5 });
              }
            } else {
              // Non-content hold (still update state)
              tl.to(
                {},
                {
                  duration: step.duration,
                  onStart: () => setCurrentActiveHold(index),
                  onReverseComplete: () => {
                    let prevHoldIndex = -1;
                    for (let i = index - 1; i >= 0; i--) {
                      if (sequence[i].type === "hold") {
                        prevHoldIndex = i;
                        break;
                      }
                    }
                    if (prevHoldIndex !== -1)
                      setCurrentActiveHold(prevHoldIndex);
                  },
                },
              );
            }
          } else if (step.type === "transition") {
            const nextProgress = Math.min(1, currentProgress + progressStep);

            // If transition has a groupId, it should maintain that group's visibility
            if (step.groupId) {
              const groupSelector = `.group-${step.groupId}`;
              // We don't need to do much here if autoAlpha is already 1,
              // but we want to ensure it doesn't hide.
            }

            tl.to(progressProxy, {
              value: nextProgress,
              duration: step.duration,
              ease: "sine.inOut",
              onStart: () => {
                if (step.dispIndex !== undefined) {
                  activeDispIndexRef.current = step.dispIndex;
                }
                if (step.transitionMode !== undefined) {
                  activeTransitionModeRef.current = step.transitionMode;
                }
              },
              onReverseComplete: () => {
                // When reversing, restore the previous explicit states or fallback
                let prevDispIndex = -1;
                let prevMode:
                  | "displace"
                  | "crossfade"
                  | "cinematic"
                  | undefined = undefined;

                for (let i = index - 1; i >= 0; i--) {
                  const s = sequence[i];
                  if (s.type === "transition") {
                    if (prevDispIndex === -1 && s.dispIndex !== undefined)
                      prevDispIndex = s.dispIndex;
                    if (
                      prevMode === undefined &&
                      s.transitionMode !== undefined
                    )
                      prevMode = s.transitionMode;
                    if (prevDispIndex !== -1 && prevMode !== undefined) break;
                  }
                }
                if (prevDispIndex !== -1) {
                  activeDispIndexRef.current = prevDispIndex;
                }
                if (prevMode !== undefined) {
                  activeTransitionModeRef.current = prevMode;
                }
              },
              onUpdate: () => {
                targetProgress = progressProxy.value;
                onProgress?.(progressProxy.value);
              },
            });
            currentProgress = nextProgress;
          }
        });
      } else {
        const progressProxy = { value: 0 };
        tl.to(progressProxy, {
          value: 1,
          duration: 1,
          ease: "none",
          onUpdate: () => {
            targetProgress = progressProxy.value;
          },
        });
      }

      scrollTriggerRef.current = tl.scrollTrigger as any;

      window.addEventListener("keydown", handleKeyDown);
    } // This closing brace belongs to the if (!isControlled) block

    /* ---------- ANIMATION LOOP ---------- */
    function animate() {
      try {
        const activeOverride =
          controlledActiveRefProp?.current ?? controlledActiveRef.current;
        const shouldRender = activeOverride ?? isVisibleRef.current;
        if (
          !rendererRef.current ||
          !sceneRef.current ||
          !cameraRef.current ||
          !materialRef.current ||
          !shouldRender
        ) {
          if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = undefined;
          }
          return;
        }

        const now = performance.now();
        lastFrameTime.current = now;
        const uniforms = materialRef.current.uniforms as Uniforms;
        const maxIndex = storyImages.length - 1;

        if (isControlled) {
          const externalProgress =
            controlledProgressRefProp?.current ?? controlledProgressRef.current;
          const externalIndex =
            controlledIndexRefProp?.current ?? controlledIndexRef.current;
          const externalNextIndex =
            controlledNextIndexRefProp?.current ??
            controlledNextIndexRef.current;
          targetProgress = THREE.MathUtils.clamp(externalProgress ?? 0, 0, 1);
          const currentIndex = THREE.MathUtils.clamp(
            externalIndex ?? 0,
            0,
            maxIndex,
          );
          const nextIndex = THREE.MathUtils.clamp(
            externalNextIndex ?? 1,
            0,
            maxIndex,
          );
          const t = THREE.MathUtils.clamp(targetProgress, 0, 1);

          uniforms.texture1.value = textures[currentIndex];
          uniforms.texture2.value = textures[nextIndex];
          uniforms.uImageRes1.value.copy(
            getResForSrc(storyImages[currentIndex], textures[currentIndex]),
          );
          uniforms.uImageRes2.value.copy(
            getResForSrc(storyImages[nextIndex], textures[nextIndex]),
          );

          if (focalPoints) {
            const f1 = focalPoints[currentIndex] || [0.5, 0.5];
            const f2 = focalPoints[nextIndex] || [0.5, 0.5];
            uniforms.uFocalPoint1.value.set(f1[0], f1[1]);
            uniforms.uFocalPoint2.value.set(f2[0], f2[1]);
          } else {
            uniforms.uFocalPoint1.value.set(0.5, 0.5);
            uniforms.uFocalPoint2.value.set(0.5, 0.5);
          }
          const mode = getTransitionMode(currentIndex);
          const baseIntensity =
            deviceCapabilities.tier === "low"
              ? displacementIntensity * 0.5
              : displacementIntensity;
          const activeIntensity = mode === "displace" ? baseIntensity : 0;
          uniforms.intensity1.value = activeIntensity;
          uniforms.intensity2.value = activeIntensity;
          uniforms.uTransitionMode.value = getTransitionModeValue(mode);
          uniforms.disp.value = getDispTexture(currentIndex);
          uniforms.dispFactor.value = t;

          rendererRef.current.render(sceneRef.current, cameraRef.current);
          rafRef.current = requestAnimationFrame(animate);
          return;
        }

        if (targetProgress <= 0.001 && smoothProgress <= 0.001) {
          uniforms.texture1.value = textures[0];
          uniforms.texture2.value = textures[1];
          uniforms.uImageRes1.value.copy(
            getResForSrc(storyImages[0], textures[0]),
          );
          uniforms.uImageRes2.value.copy(
            getResForSrc(storyImages[1], textures[1]),
          );
          
          if (focalPoints) {
            const f1 = focalPoints[0] || [0.5, 0.5];
            const f2 = focalPoints[1] || [0.5, 0.5];
            uniforms.uFocalPoint1.value.set(f1[0], f1[1]);
            uniforms.uFocalPoint2.value.set(f2[0], f2[1]);
          } else {
            uniforms.uFocalPoint1.value.set(0.5, 0.5);
            uniforms.uFocalPoint2.value.set(0.5, 0.5);
          }

          const mode = getTransitionMode(0);
          const baseIntensity =
            deviceCapabilities.tier === "low"
              ? displacementIntensity * 0.5
              : displacementIntensity;
          const activeIntensity = mode === "displace" ? baseIntensity : 0;
          uniforms.intensity1.value = activeIntensity;
          uniforms.intensity2.value = activeIntensity;
          uniforms.uTransitionMode.value = getTransitionModeValue(mode);

          const dispIndex = 0;
          uniforms.disp.value = getDispTexture(dispIndex);

          uniforms.dispFactor.value = 0;
          rendererRef.current.render(sceneRef.current, cameraRef.current);
          rafRef.current = requestAnimationFrame(animate);
          return;
        }

        const diff = targetProgress - smoothProgress;
        if (Math.abs(diff) < 0.0005) {
          smoothProgress = targetProgress;
        } else {
          smoothProgress += diff * easeStrength;
        }

        smoothProgress = THREE.MathUtils.clamp(smoothProgress, 0, 1);

        const prog = smoothProgress * maxIndex;
        let index = Math.floor(prog);
        let t = prog - index;

        if (smoothProgress >= 0.999) {
          uniforms.texture1.value = textures[maxIndex];
          uniforms.texture2.value = textures[maxIndex];
          uniforms.uImageRes1.value.copy(
            getResForSrc(storyImages[maxIndex], textures[maxIndex]),
          );
          uniforms.uImageRes2.value.copy(
            getResForSrc(storyImages[maxIndex], textures[maxIndex]),
          );

          if (focalPoints) {
            const f = focalPoints[maxIndex] || [0.5, 0.5];
            uniforms.uFocalPoint1.value.set(f[0], f[1]);
            uniforms.uFocalPoint2.value.set(f[0], f[1]);
          } else {
            uniforms.uFocalPoint1.value.set(0.5, 0.5);
            uniforms.uFocalPoint2.value.set(0.5, 0.5);
          }

          const mode = getTransitionMode(maxIndex - 1);
          const baseIntensity =
            deviceCapabilities.tier === "low"
              ? displacementIntensity * 0.5
              : displacementIntensity;
          const activeIntensity = mode === "displace" ? baseIntensity : 0;
          uniforms.intensity1.value = activeIntensity;
          uniforms.intensity2.value = activeIntensity;
          uniforms.uTransitionMode.value = getTransitionModeValue(mode);

          const dispIndex = Math.floor(maxIndex / 2);
          uniforms.disp.value = getDispTexture(dispIndex);

          uniforms.dispFactor.value = 0;
          rendererRef.current.render(sceneRef.current, cameraRef.current);
          rafRef.current = requestAnimationFrame(animate);
          return;
        }

        if (index >= maxIndex) {
          index = maxIndex - 1;
          t = 1;
        }

        t = THREE.MathUtils.clamp(t, 0, 1);

        uniforms.texture1.value = textures[index];
        uniforms.texture2.value = textures[index + 1];
        uniforms.uImageRes1.value.copy(
          getResForSrc(storyImages[index], textures[index]),
        );
        uniforms.uImageRes2.value.copy(
          getResForSrc(storyImages[index + 1], textures[index + 1]),
        );

        if (focalPoints) {
          const f1 = focalPoints[index] || [0.5, 0.5];
          const f2 = focalPoints[index + 1] || [0.5, 0.5];
          uniforms.uFocalPoint1.value.set(f1[0], f1[1]);
          uniforms.uFocalPoint2.value.set(f2[0], f2[1]);
        } else {
          uniforms.uFocalPoint1.value.set(0.5, 0.5);
          uniforms.uFocalPoint2.value.set(0.5, 0.5);
        }

        const mode =
          sequence && sequence.length > 0
            ? activeTransitionModeRef.current
            : getTransitionMode(index);

        const baseIntensity =
          deviceCapabilities.tier === "low"
            ? displacementIntensity * 0.5
            : displacementIntensity;
        const activeIntensity = mode === "displace" ? baseIntensity : 0;
        uniforms.intensity1.value = activeIntensity;
        uniforms.intensity2.value = activeIntensity;
        uniforms.uTransitionMode.value = getTransitionModeValue(mode);

        const dispIndex =
          sequence && sequence.length > 0
            ? activeDispIndexRef.current
            : Math.floor(index / 2);

        uniforms.disp.value = getDispTexture(dispIndex);

        uniforms.dispFactor.value = t;

        rendererRef.current.render(sceneRef.current, cameraRef.current);
        rafRef.current = requestAnimationFrame(animate);
      } catch (error) {
        console.error("Animation error:", error);
        dispatch({ type: "SET_ERROR", payload: (error as Error).message });
      }
    }

    animateRef.current = animate;
    if (isVisibleRef.current) {
      animate();
    }

    /* ---------- CLEANUP ---------- */
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (rendererRef.current) {
        rendererRef.current.domElement.removeEventListener(
          "webglcontextlost",
          handleContextLost,
        );
        rendererRef.current.domElement.removeEventListener(
          "webglcontextrestored",
          handleContextRestored,
        );
      }

      if (scrollTriggerRef.current) {
        scrollTriggerRef.current.kill();
      }

      window.removeEventListener("resize", debouncedResize);

      if (resizeObserverRef.current) {
        if (mount.current) {
          resizeObserverRef.current.unobserve(mount.current);
        }
        resizeObserverRef.current.disconnect();
      }

      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }

      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current = null;
      }

      if (materialRef.current) {
        materialRef.current.dispose();
        materialRef.current = null;
      }

      if (meshRef.current) {
        meshRef.current.geometry.dispose();
        meshRef.current = null;
      }

      sceneRef.current = null;
      cameraRef.current = null;
      animateRef.current = null;
    };
  }, [
    isClient,
    state.webgl.supported,
    isLoading,
    state.error,
    displacementIntensity,
    rotationAngles,
    transitionDuration,
    onProgress,
    storyImages,
    displacementImages,
    deviceCapabilities,
    state.webgl,
    isVisible,
    imageAspect,
    transitionModes,
    useProceduralDisplacement,
    isControlled,
    sequence,
  ]);

  // Cleanup asset manager on unmount
  useEffect(() => {
    return () => {
      assetManagerRef.current.clear();
    };
  }, []);

  // Show loading state during initial render (until hydration)
  if (!isClient) {
    return suppressLoader ? null : <LoadingFallback />;
  }

  // Guard: need at least 2 images for transitions
  if (!storyImages || storyImages.length < 2) {
    const fallbackImage = storyImages?.[0];
    return (
      <div className="fixed inset-0 bg-black text-white flex items-center justify-center p-8 text-center">
        <div>
          <h2 className="text-2xl font-bold mb-4">Not enough images</h2>
          <p className="text-gray-400 mb-4">
            Provide at least 2 images to enable transitions.
          </p>
          {fallbackImage && (
            <div
              className="w-[80vw] max-w-4xl aspect-video rounded overflow-hidden border border-white/10 bg-center bg-cover"
              style={{ backgroundImage: `url(${fallbackImage})` }}
              aria-label="Fallback image"
            />
          )}
        </div>
      </div>
    );
  }

  // Show WebGL fallback
  if (!state.webgl.supported) {
    return (
      <div className="fixed inset-0 bg-black text-white flex items-center justify-center p-8 text-center">
        <div>
          <h2 className="text-2xl font-bold mb-4">WebGL Not Supported</h2>
          <p className="text-gray-400 mb-4">
            Your browser doesn't support WebGL. Please update to a modern
            browser.
          </p>
          <p className="text-sm text-gray-500">
            Detected: {state.webgl.renderer}
          </p>
        </div>
      </div>
    );
  }

  // Show error state
  if (state.error) {
    return (
      <div className="fixed inset-0 bg-black text-white flex items-center justify-center p-8 text-center">
        <div>
          <h2 className="text-2xl font-bold mb-4">Loading Error</h2>
          <p className="text-gray-400 mb-4">{state.error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-white text-black rounded hover:bg-gray-200 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Show loading screen with detailed progress
  if (isLoading && !suppressLoader) {
    const imageTotal = Math.max(1, state.images.total);
    const dispTotal = Math.max(1, state.displacement.total);
    const imageProgress = state.images.total
      ? state.images.loaded / imageTotal
      : 0;
    const dispProgress = state.displacement.total
      ? state.displacement.loaded / dispTotal
      : 0;
    const totalProgress = (imageProgress * 0.7 + dispProgress * 0.3) * 100;

    const getPhaseText = () => {
      switch (state.phase) {
        case "initializing":
          return "Initializing...";
        case "loading":
          return `Loading assets... ${Math.round(totalProgress)}%`;
        case "compiling":
          return "Compiling shaders...";
        default:
          return "Loading...";
      }
    };

    return (
      <div className="fixed inset-0 bg-black text-white">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.06),transparent_45%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(320deg,rgba(255,64,64,0.10),transparent_55%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-black/80 to-black" />

        {/* Centered status */}
        <div className="relative z-10 flex h-full w-full items-center justify-center px-6">
          <div className="w-[90vw] max-w-3xl rounded-[32px] border border-white/10 bg-white/5 px-8 py-10 backdrop-blur-md">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.5em] text-white/60">
                  Welcome to Fusion Fitness
                </p>
                <h2 className="mt-4 text-3xl sm:text-5xl font-black tracking-tight">
                  {state.phase === "loading" ? "Welcome to Fusion Fitness" : "Welcome to Fusion Fitness"}
                </h2>
                <p className="mt-3 text-sm text-white/60">
                  Elevate your strength and endurance.
                </p>
              </div>
              <div className="text-right">
                <div className="text-4xl sm:text-6xl tabular-nums">
                  {Math.round(totalProgress)}%
                </div>
                <div className="mt-2 text-[10px] uppercase tracking-[0.35em] text-white/50">
                  Preparing your workout
                </div>
              </div>
            </div>

            <div className="mt-8 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-white/80 transition-all duration-300 ease-out"
                style={{ width: `${Math.min(100, Math.max(0, totalProgress))}%` }}
                role="progressbar"
                aria-valuenow={totalProgress}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.35em] text-white/50">
              <span>Scrambled welcome</span>
              <span className="h-[1px] w-8 bg-white/20" />
              <ScrambleText text="WELCOME TO FUSION FITNESS" />
            </div>

            {state.images.failed.length > 0 && (
              <div className="mt-4 text-[10px] uppercase tracking-[0.35em] text-red-200/80">
                {state.images.failed.length} assets failed to load
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        ref={mount}
        className={`fixed inset-0 z-50 ${className}`}
        role="application"
        aria-label={ariaLabel}
        aria-live="polite"
        aria-describedby="transition-description"
      >
        {isClient && <canvas ref={canvasRef} className="h-full w-full" />}
      </div>

      <div id="transition-description" className="sr-only">
        Scroll-based image transition engine. Use arrow keys or swipe to
        navigate between {storyImages.length} images.
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {`Displaying image ${Math.round((meshRef.current?.material as THREE.ShaderMaterial)?.uniforms?.dispFactor?.value * (storyImages.length - 1) + 1 || 1)} of ${storyImages.length}`}
      </div>

      <div className="fixed bottom-8 right-8 text-white/50 text-sm hidden md:block">
        <div className="flex gap-4">
          <span>← ↑ Previous</span>

          <span>↓ → Next</span>
        </div>
      </div>

      {!isVisible && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="text-white text-center">
            <div className="animate-pulse">Rendering paused - tab inactive</div>
          </div>
        </div>
      )}

      {enableAnalytics && (
        <div className="fixed top-4 left-4 text-xs text-gray-500 bg-black/50 px-2 py-1 rounded hidden lg:block">
          FPS: {Math.round(fps)} | Tier: {deviceCapabilities.tier} | Assets:{" "}
          {assetManagerRef.current.size}
        </div>
      )}

      {debug && (
        <div className="fixed top-4 left-4 z-[9999] text-xs text-white bg-black/70 px-2 py-1 rounded">
          {debugText || "debug..."}
        </div>
      )}

      {/* Sequence Content Container */}
      <div className="fixed inset-0 z-50 pointer-events-none">
        {/* Render Non-Grouped Items */}
        {sequence &&
          sequence.map((step, index) => {
            if (step.type !== "hold" || !step.content || step.groupId)
              return null;

            const progress = activeStepProgress[index] || 0;
            const content = (
              typeof step.content === "function"
                ? step.content(progress)
                : step.content
            ) as React.ReactNode;

            return (
              <div
                key={index}
                className={`sequence-content sequence-content-${index} absolute inset-0 flex items-center justify-center opacity-0 pointer-events-auto`}
              >
                {content}
              </div>
            );
          })}

        {/* Render Persistent Grouped Items */}
        {(() => {
          if (!sequence) return null;

          const uniqueGroups = Array.from(
            new Set(sequence.map((s) => s.groupId).filter(Boolean)),
          );

          return uniqueGroups.map((groupId) => {
            const activeStepInGroup = sequence.findIndex(
              (s, idx) => s.groupId === groupId && idx === currentActiveHold,
            );
            const groupFirstIndex = sequence.findIndex(
              (s) => s.groupId === groupId,
            );
            const step =
              activeStepInGroup !== -1 ? sequence[activeStepInGroup] : null;
            const progress =
              activeStepInGroup !== -1
                ? activeStepProgress[activeStepInGroup] || 0
                : 0;
            const content = (
              step && step.content
                ? typeof step.content === "function"
                  ? step.content(progress)
                  : step.content
                : null
            ) as React.ReactNode;

            return (
              <div
                key={groupId as string}
                className={`sequence-content group-${groupId} absolute inset-0 flex items-center justify-center opacity-0`}
              >
                {content}
              </div>
            );
          });
        })()}
      </div>
    </>
  );
}

/* ============================
   DYNAMIC EXPORT
============================ */

export default function ThreeTransitionEngine(props: Props) {
  return (
    <ThreeJSErrorBoundary onError={props.onError}>
      <ThreeTransitionEngineContent {...props} />
    </ThreeJSErrorBoundary>
  );
}

// Also export the dynamic version for Next.js
export const DynamicThreeTransitionEngine = dynamic(
  () => import("./ThreeTransitionEngine").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => null,
  },
);
