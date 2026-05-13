"use client"

import { useLayoutEffect, useRef } from "react"
import gsap from "gsap"

type ProgramsWebGLBackgroundProps = {
    sources: string[]
}

const vertexShaderSource = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const fragmentShaderSource = `
precision mediump float;

varying vec2 vUv;
uniform sampler2D imageCurrent;
uniform sampler2D imageNext;
uniform sampler2D disp;
uniform float progress;
uniform float direction; // 1.0 or -1.0
uniform vec2 resolution;
uniform vec2 imageRes;

vec2 coverUv(vec2 uv, vec2 imgRes, vec2 canvRes){
  float canvasRatio = canvRes.x / canvRes.y;
  float imageRatio = imgRes.x / imgRes.y;
  vec2 scale = vec2(1.0);
  if (canvasRatio > imageRatio) {
    scale.y = imageRatio / canvasRatio;
  } else {
    scale.x = canvasRatio / imageRatio;
  }
  return (uv - 0.5) * scale + 0.5;
}

void main() {
  vec2 uv = vUv;
  
  // Aspect ratio correction
  vec2 uvCover = coverUv(uv, imageRes, resolution);
  
  // Displacement
  vec4 dispColor = texture2D(disp, uvCover);
  float dispX = dispColor.r * 2.0 - 1.0;
  float dispY = dispColor.g * 2.0 - 1.0;
  
  // Create a directional flow based on progress
  vec2 dist = vec2(dispX, dispY) * 0.5 * progress;
  
  vec2 uvCurrent = uvCover + dist * progress;
  vec2 uvNext = uvCover - dist * (1.0 - progress);
  
  vec4 current = texture2D(imageCurrent, uvCurrent);
  vec4 next = texture2D(imageNext, uvNext);
  
  // Mix based on progress and displacement intensity
  float mixVal = smoothstep(0.0, 1.0, progress);
  vec4 color = mix(current, next, mixVal);

  // Cooked-in dark gradient overlay (left-to-right) for text contrast
  // Darkens the left 70% of the viewport smoothly
  float contrastGradient = smoothstep(0.0, 0.7, vUv.x);
  float contrastIntensity = mix(0.1, 1.0, contrastGradient); 
  
  gl_FragColor = vec4(color.rgb * contrastIntensity, color.a);
}
`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    // Check compilation log
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        return null;
    }
    return shader
}

export default function ProgramsWebGLBackground({ sources }: ProgramsWebGLBackgroundProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const currentIndexRef = useRef(0)
    const nextIndexRef = useRef(0)
    const progressRef = useRef({ value: 0 })
    const tweenRef = useRef<gsap.core.Tween | null>(null)
    const queueRef = useRef<number[]>([])

    useLayoutEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const gl = canvas.getContext("webgl")
        if (!gl) return

        const vs = compile(gl, gl.VERTEX_SHADER, vertexShaderSource)
        const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentShaderSource)
        if (!vs || !fs) return

        const program = gl.createProgram()
        if (!program) return
        gl.attachShader(program, vs)
        gl.attachShader(program, fs)
        gl.linkProgram(program)
        gl.useProgram(program)

        // Buffers and geometry
        const vertices = new Float32Array([
            -1, -1, 0, 0,
            1, -1, 1, 0,
            -1, 1, 0, 1,
            -1, 1, 0, 1,
            1, -1, 1, 0,
            1, 1, 1, 1,
        ])
        const buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)

        const posLoc = gl.getAttribLocation(program, "position")
        const uvLoc = gl.getAttribLocation(program, "uv")
        const stride = 4 * 4
        gl.enableVertexAttribArray(posLoc)
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, stride, 0)
        gl.enableVertexAttribArray(uvLoc)
        gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, stride, 2 * 4)

        // Uniforms
        const progressLoc = gl.getUniformLocation(program, "progress")
        const resLoc = gl.getUniformLocation(program, "resolution")
        const imgResLoc = gl.getUniformLocation(program, "imageRes")
        const dispLoc = gl.getUniformLocation(program, "disp")
        const currLoc = gl.getUniformLocation(program, "imageCurrent")
        const nextLoc = gl.getUniformLocation(program, "imageNext")

        // Textures
        const textures = sources.map(src => {
            const tex = gl.createTexture()
            const img = new Image()
            img.src = src
            img.onload = () => {
                gl.bindTexture(gl.TEXTURE_2D, tex)
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
                // Just update resolution once
                if (imgResLoc) gl.uniform2f(imgResLoc, img.width, img.height)
            }
            return tex
        })

        // Displacement Map
        const dispTex = gl.createTexture()
        const dispImg = new Image()
        // Using mapping from task: streak.png -> disp1.jpg
        dispImg.src = "/disp1.webp"
        dispImg.onload = () => {
            gl.activeTexture(gl.TEXTURE2)
            gl.bindTexture(gl.TEXTURE_2D, dispTex)
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dispImg)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        }

        const resize = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
            gl.viewport(0, 0, canvas.width, canvas.height)
            if (resLoc) gl.uniform2f(resLoc, canvas.width, canvas.height)
        }
        window.addEventListener("resize", resize)
        resize()

        const render = () => {
            const currentTex = textures[currentIndexRef.current]
            const nextTex = textures[nextIndexRef.current]

            if (currentTex) {
                gl.activeTexture(gl.TEXTURE0)
                gl.bindTexture(gl.TEXTURE_2D, currentTex)
                if (currLoc) gl.uniform1i(currLoc, 0) // Texture unit 0
            }
            if (nextTex) {
                gl.activeTexture(gl.TEXTURE1)
                gl.bindTexture(gl.TEXTURE_2D, nextTex)
                if (nextLoc) gl.uniform1i(nextLoc, 1) // Texture unit 1
            }
            if (dispLoc) gl.uniform1i(dispLoc, 2) // Texture unit 2 for displacement

            if (progressLoc) gl.uniform1f(progressLoc, progressRef.current.value)

            gl.drawArrays(gl.TRIANGLES, 0, 6)
            requestAnimationFrame(render)
        }
        render()

        const startTransition = (to: number) => {
            if (tweenRef.current && tweenRef.current.isActive()) {
                // If already transitioning, just update the queue
                return
            }
            nextIndexRef.current = to
            progressRef.current.value = 0

            tweenRef.current = gsap.to(progressRef.current, {
                value: 1,
                duration: 1.0,
                ease: "power2.inOut",
                onComplete: () => {
                    currentIndexRef.current = to
                    nextIndexRef.current = to
                    progressRef.current.value = 0
                    tweenRef.current = null
                    if (queueRef.current.length > 0) {
                        const next = queueRef.current.shift()!
                        // small delay or immediate
                        startTransition(next)
                    }
                },
            })
        }

        const onProgram = (event: Event) => {
            const custom = event as CustomEvent<{ index: number }>
            const nextIndex = custom.detail?.index ?? 0

            // If we are already heading to this index, ignore
            if (nextIndex === nextIndexRef.current && tweenRef.current) return
            if (nextIndex === currentIndexRef.current && !tweenRef.current) return

            if (tweenRef.current) {
                queueRef.current.push(nextIndex)
            } else {
                startTransition(nextIndex)
            }
        }

        window.addEventListener("programs-bg", onProgram as EventListener)

        return () => {
            window.removeEventListener("resize", resize)
            window.removeEventListener("programs-bg", onProgram as EventListener)
            // Cleanup textures
            textures.forEach(t => gl.deleteTexture(t))
            gl.deleteTexture(dispTex)
        }
    }, [sources])

    return (
        <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 h-full w-full z-0"
        />
    )
}
