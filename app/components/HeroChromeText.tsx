"use client"

import { useLayoutEffect, useRef } from "react"

type HeroChromeTextProps = {
    lines: string[]
}

const vertexShaderSource = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;

void main(){
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const fragmentShaderSource = `
precision mediump float;

varying vec2 vUv;
uniform sampler2D textMask;
uniform float time;

void main(){
  vec4 mask = texture2D(textMask, vUv);
  if (mask.a < 0.01) discard;

  float gradient = mix(0.25, 1.0, smoothstep(0.1, 0.9, vUv.y));
  float band = smoothstep(0.0, 1.0, sin((vUv.x + time * 0.06) * 6.283));
  float shine = smoothstep(0.35, 0.9, band) * 0.55;

  // faux bevel + edge highlights
  float edge = smoothstep(0.02, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 0.98, vUv.x));
  float rim = smoothstep(0.0, 0.2, vUv.y) + (1.0 - smoothstep(0.8, 1.0, vUv.y));
  float bevel = mix(0.85, 1.15, edge) * mix(0.9, 1.1, rim);

  vec3 base = vec3(0.68) * gradient * bevel;
  vec3 color = base + vec3(shine);

  // subtle depth tint
  color += vec3(0.06, 0.06, 0.08) * (1.0 - gradient);
  color = clamp(color, 0.0, 1.2);

  gl_FragColor = vec4(color, mask.a);
}
`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    return shader
}

export default function HeroChromeText({ lines }: HeroChromeTextProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const containerRef = useRef<HTMLDivElement | null>(null)
    const textCanvasRef = useRef<HTMLCanvasElement | null>(null)
    const heroProgressRef = useRef(0)
    const scrollProgressRef = useRef(0)
    const heroActiveRef = useRef(true)

    useLayoutEffect(() => {
        const container = containerRef.current
        const canvas = canvasRef.current
        if (!container || !canvas) return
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

        const stride = 4 * 4
        const posLoc = gl.getAttribLocation(program, "position")
        gl.enableVertexAttribArray(posLoc)
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, stride, 0)

        const uvLoc = gl.getAttribLocation(program, "uv")
        gl.enableVertexAttribArray(uvLoc)
        gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, stride, 2 * 4)

        const maskLoc = gl.getUniformLocation(program, "textMask")
        const timeLoc = gl.getUniformLocation(program, "time")

        const textCanvas = document.createElement("canvas")
        textCanvasRef.current = textCanvas
        const textCtx = textCanvas.getContext("2d")
        if (!textCtx) return

        const drawText = () => {
            const style = getComputedStyle(container.parentElement as HTMLElement)
            const fontSize = parseFloat(style.fontSize || "96")
            const lineHeightValue = parseFloat(style.lineHeight || `${fontSize * 0.95}`)
            const lineHeight = Number.isFinite(lineHeightValue) ? lineHeightValue : fontSize * 0.95
            const letterSpacing = parseFloat(style.letterSpacing || "0")
            const fontWeight = style.fontWeight || "700"
            const fontFamily = style.fontFamily || "sans-serif"

            const width = Math.ceil(container.clientWidth)
            const height = Math.ceil(lineHeight * lines.length)
            const dpr = Math.min(window.devicePixelRatio || 1, 2)

            textCanvas.width = Math.max(1, Math.floor(width * dpr))
            textCanvas.height = Math.max(1, Math.floor(height * dpr))
            textCtx.clearRect(0, 0, textCanvas.width, textCanvas.height)
            textCtx.scale(dpr, dpr)
            textCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`
            textCtx.fillStyle = "#ffffff"
            textCtx.textBaseline = "alphabetic"

            lines.forEach((line, index) => {
                const y = (index + 1) * lineHeight
                if (Math.abs(letterSpacing) < 0.01) {
                    textCtx.fillText(line, 0, y)
                } else {
                    let x = 0
                    Array.from(line).forEach((char) => {
                        textCtx.fillText(char, x, y)
                        x += textCtx.measureText(char).width + letterSpacing
                    })
                }
            })

            return { width, height, dpr }
        }

        const texture = gl.createTexture()
        const updateTexture = () => {
            const metrics = drawText()
            if (!metrics) return
            const { width, height, dpr } = metrics
            canvas.width = Math.floor(width * dpr)
            canvas.height = Math.floor(height * dpr)
            canvas.style.width = `${width}px`
            canvas.style.height = `${height}px`
            gl.viewport(0, 0, canvas.width, canvas.height)

            gl.activeTexture(gl.TEXTURE0)
            gl.bindTexture(gl.TEXTURE_2D, texture)
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

            if (maskLoc) gl.uniform1i(maskLoc, 0)
        }

        updateTexture()
        window.addEventListener("resize", updateTexture)

        const onHeroProgress = (event: Event) => {
            const custom = event as CustomEvent<{ progress: number }>
            const progress = custom.detail?.progress ?? 0
            heroProgressRef.current = progress
            heroActiveRef.current = progress < 1
        }
        const onScrollProgress = (event: Event) => {
            const custom = event as CustomEvent<{ progress: number }>
            scrollProgressRef.current = custom.detail?.progress ?? 0
        }

        window.addEventListener("hero-progress", onHeroProgress as EventListener)
        window.addEventListener("scroll-progress", onScrollProgress as EventListener)

        let rafId = 0
        const render = (now: number) => {
            const progress = heroActiveRef.current ? heroProgressRef.current : scrollProgressRef.current
            const t = progress * 6.283 // tie shine to timeline/scroll
            if (timeLoc) gl.uniform1f(timeLoc, t)
            gl.clear(gl.COLOR_BUFFER_BIT)
            gl.drawArrays(gl.TRIANGLES, 0, 6)
            rafId = requestAnimationFrame(render)
        }
        rafId = requestAnimationFrame(render)

        return () => {
            window.removeEventListener("resize", updateTexture)
            window.removeEventListener("hero-progress", onHeroProgress as EventListener)
            window.removeEventListener("scroll-progress", onScrollProgress as EventListener)
            cancelAnimationFrame(rafId)
        }
    }, [lines])

    return (
        <div ref={containerRef} className="absolute inset-0 pointer-events-none">
            <canvas ref={canvasRef} className="block h-full w-full" />
        </div>
    )
}
