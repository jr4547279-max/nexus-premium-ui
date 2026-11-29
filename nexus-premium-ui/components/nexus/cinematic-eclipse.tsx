'use client'

import { useEffect, useRef, useState } from 'react'

type Props = { className?: string }

const vertexSource = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`

const fragmentSource = `
precision mediump float;
varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_rotation;
uniform float u_tilt;
uniform float u_time;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1.,0.,0.)), f.x), mix(hash(i + vec3(0.,1.,0.)), hash(i + vec3(1.,1.,0.)), f.x), f.y), mix(mix(hash(i + vec3(0.,0.,1.)), hash(i + vec3(1.,0.,1.)), f.x), mix(hash(i + vec3(0.,1.,1.)), hash(i + vec3(1.,1.,1.)), f.x), f.y), f.z);
}
void main() {
  vec2 screen = (v_uv - 0.5) * 2.0;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(screen.x * aspect, screen.y) * 1.15;
  float radius = 0.78;
  float r = length(p);
  float angle = atan(p.y, p.x);

  // Soft, directionally uneven solar atmosphere beyond the occulting limb.
  float projectedRadius = radius * 2.45 / sqrt(9.0 - radius * radius);
  float edge = projectedRadius + 0.005 * sin(angle * 5.0 + 0.5) + 0.003 * sin(angle * 11.0 - 0.8) + 0.0015 * sin(angle * 23.0 + u_time * 0.16);
  float coronaDistance = abs(r - edge);
  float corona = exp(-coronaDistance * 132.0);
  float outside = max(r - edge, 0.0);
  float outerHalo = exp(-outside * 25.0) * step(edge, r);
  float warmth = smoothstep(-0.96, 0.72, -cos(angle + 0.18));
  float angularTexture = 0.73 + 0.17 * sin(angle * 7.0 + 0.7) + 0.08 * sin(angle * 19.0 - 1.3) + 0.045 * sin(angle * 37.0 + u_time * 0.2);
  float rayPattern = pow(0.5 + 0.5 * sin(angle * 31.0 + 1.1 * sin(angle * 5.0)), 12.0);
  float rays = rayPattern * exp(-outside * 29.0) * step(edge, r);
  float flareA = exp(-pow((angle - 2.48) / 0.031, 2.0)) * exp(-outside * 24.0) * step(edge, r);
  float flareB = exp(-pow((angle - 3.90) / 0.045, 2.0)) * exp(-outside * 34.0) * step(edge, r);
  vec3 ember = vec3(1.0, 0.19, 0.045);
  vec3 gold = vec3(1.0, 0.58, 0.28);
  vec3 cool = vec3(0.34, 0.48, 0.61);
  vec3 coronaColor = mix(cool, mix(ember, gold, 0.34 + 0.24 * warmth), warmth);
  vec3 color = coronaColor * (corona * angularTexture * (0.64 + 0.48 * warmth) + outerHalo * 0.12 + rays * (0.11 + 0.13 * warmth));
  color += vec3(1.0, 0.68, 0.40) * (flareA * 0.48 + flareB * 0.23);
  float bodyAlpha = 0.0;

  // Perspective ray / sphere intersection gives the body real curved normals.
  vec3 ro = vec3(0.0, 0.0, 3.0);
  vec3 rd = normalize(vec3(p, -2.45));
  float b = dot(ro, rd);
  float discriminant = b * b - (dot(ro, ro) - radius * radius);
  if (discriminant >= 0.0) {
    float t = -b - sqrt(discriminant);
    vec3 hit = ro + rd * t;
    float cy = cos(u_rotation), sy = sin(u_rotation);
    float cx = cos(u_tilt), sx = sin(u_tilt);
    vec3 n = normalize(vec3(cy * hit.x + sy * hit.z, hit.y, -sy * hit.x + cy * hit.z));
    n = normalize(vec3(n.x, cx * n.y - sx * n.z, sx * n.y + cx * n.z));
    float limb = pow(1.0 - max(n.z, 0.0), 18.0);
    float surface = noise(n * 22.0) * 0.55 + noise(n * 57.0) * 0.3 + noise(n * 113.0) * 0.15;
    vec3 lightDirection = normalize(vec3(-0.72, 0.26, 0.64));
    float reflectedLight = pow(max(dot(n, lightDirection), 0.0), 1.35);
    vec3 body = vec3(0.024, 0.026, 0.031) + vec3(0.020, 0.021, 0.024) * surface;
    body += vec3(0.050, 0.045, 0.040) * reflectedLight;
    body += vec3(0.038, 0.012, 0.0055) * limb * (0.34 + 0.66 * warmth);
    body += vec3(0.004, 0.008, 0.013) * limb * (1.0 - warmth) * 0.72;
    color = body;
    bodyAlpha = 1.0;
  }
  float alpha = max(max(color.r, color.g), color.b);
  gl_FragColor = vec4(color, max(bodyAlpha, clamp(alpha * 2.6, 0.0, 1.0)));
}`

function makeShader(gl: WebGLRenderingContext, kind: number, source: string) {
  const item = gl.createShader(kind)
  if (!item) return null
  gl.shaderSource(item, source)
  gl.compileShader(item)
  if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) {
    console.error('Eclipse shader compilation failed:', gl.getShaderInfoLog(item))
    gl.deleteShader(item)
    return null
  }
  return item
}

export function CinematicEclipse({ className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drag = useRef({ active: false, x: 0, y: 0, rotation: 0.16, tilt: -0.04 })
  const [fallback, setFallback] = useState(false)
  const [fallbackReason, setFallbackReason] = useState('initializing')

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas?.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power', premultipliedAlpha: false })
    if (!canvas) { setFallbackReason('canvas-unavailable'); setFallback(true); return }
    if (!gl) { setFallbackReason('webgl-unavailable'); setFallback(true); console.warn('Eclipse renderer: WebGL is unavailable; using the still scene.'); return }
    const vs = makeShader(gl, gl.VERTEX_SHADER, vertexSource)
    const fs = makeShader(gl, gl.FRAGMENT_SHADER, fragmentSource)
    const program = gl.createProgram()
    if (!vs || !fs || !program) { setFallbackReason('shader-compile-failed'); setFallback(true); return }
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error('Eclipse shader link failed:', gl.getProgramInfoLog(program)); setFallbackReason('shader-link-failed'); setFallback(true); return }

    const buffer = gl.createBuffer()
    if (!buffer) { setFallbackReason('buffer-unavailable'); setFallback(true); return }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW)
    gl.useProgram(program)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const resolution = gl.getUniformLocation(program, 'u_resolution')
    const rotation = gl.getUniformLocation(program, 'u_rotation')
    const tilt = gl.getUniformLocation(program, 'u_tilt')
    const time = gl.getUniformLocation(program, 'u_time')
    gl.clearColor(0, 0, 0, 0)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let lastFrame = 0
    let visible = !document.hidden
    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      const w = Math.max(1, Math.round(bounds.width * dpr))
      const h = Math.max(1, Math.round(bounds.height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    const draw = (now: number) => {
      if (!visible) return
      if (now - lastFrame > 40) {
        lastFrame = now
        if (!reducedMotion && !drag.current.active) drag.current.rotation += 0.0008
        resize()
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.uniform2f(resolution, canvas.width, canvas.height)
        gl.uniform1f(rotation, drag.current.rotation)
        gl.uniform1f(tilt, drag.current.tilt)
        gl.uniform1f(time, reducedMotion ? 0 : now * 0.00018)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
      }
      frame = requestAnimationFrame(draw)
    }
    const onVisibility = () => {
      visible = !document.hidden
      cancelAnimationFrame(frame)
      if (visible) frame = requestAnimationFrame(draw)
    }
    document.addEventListener('visibilitychange', onVisibility)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  const pointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    drag.current.active = true
    drag.current.x = event.clientX
    drag.current.y = event.clientY
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const pointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current.active) return
    drag.current.rotation += (event.clientX - drag.current.x) * 0.006
    drag.current.tilt = Math.max(-0.65, Math.min(0.65, drag.current.tilt + (event.clientY - drag.current.y) * 0.004))
    drag.current.x = event.clientX
    drag.current.y = event.clientY
  }
  const pointerUp = () => { drag.current.active = false }

  return (
    <div className={`eclipse-scene ${className}`} data-renderer={fallback ? fallbackReason : 'webgl'} role="img" aria-label="A dark, rotating sphere edged by an ember solar corona">
      <div className="eclipse-scene-star eclipse-scene-star-one" />
      <div className="eclipse-scene-star eclipse-scene-star-two" />
      <div className="eclipse-scene-star eclipse-scene-star-three" />
      {fallback && <div className="eclipse-scene-fallback" aria-hidden="true" />}
      <canvas ref={canvasRef} className="eclipse-scene-canvas" aria-hidden="true" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} />
      <span className="eclipse-scene-instruction">DRAG TO TURN THE LIGHT</span>
    </div>
  )
}
