'use client'

import { useEffect, useRef, useState } from 'react'

type OrbProps = { className?: string; compact?: boolean; interactive?: boolean }

const vertexSource = `
attribute vec3 a_position;
uniform float u_rotation;
uniform float u_tilt;
uniform float u_aspect;
varying vec3 v_normal;
varying vec3 v_position;
void main() {
  float c = cos(u_rotation), s = sin(u_rotation);
  vec3 p = vec3(c*a_position.x + s*a_position.z, a_position.y, -s*a_position.x + c*a_position.z);
  float ct = cos(u_tilt), st = sin(u_tilt);
  p = vec3(p.x, ct*p.y - st*p.z, st*p.y + ct*p.z);
  v_position = p;
  v_normal = normalize(p);
  gl_Position = vec4(p.x / u_aspect, p.y, p.z * 0.32, 1.0);
}`

const fragmentSource = `
precision mediump float;
varying vec3 v_normal;
varying vec3 v_position;
void main() {
  vec3 n = normalize(v_normal);
  float light = max(dot(n, normalize(vec3(-0.55, 0.65, 1.0))), 0.0);
  float rim = pow(1.0 - max(n.z, 0.0), 2.0);
  float bands = 0.5 + 0.5 * sin((v_position.y * 19.0) + (v_position.x * 7.0));
  vec3 deep = vec3(0.10, 0.035, 0.026);
  vec3 ember = vec3(0.88, 0.20, 0.10);
  vec3 gold = vec3(1.0, 0.56, 0.24);
  vec3 color = mix(deep, ember, 0.22 + light * 0.55 + bands * 0.08);
  color = mix(color, gold, rim * 0.72);
  gl_FragColor = vec4(color, 0.98);
}`

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const item = gl.createShader(type)
  if (!item) return null
  gl.shaderSource(item, source)
  gl.compileShader(item)
  if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) {
    gl.deleteShader(item)
    return null
  }
  return item
}

function sphereVertices(latitudeBands: number, longitudeBands: number) {
  const data: number[] = []
  const point = (lat: number, lon: number) => [
    Math.cos(lat) * Math.cos(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.sin(lon),
  ]
  for (let y = 0; y < latitudeBands; y++) {
    const lat0 = -Math.PI / 2 + (y / latitudeBands) * Math.PI
    const lat1 = -Math.PI / 2 + ((y + 1) / latitudeBands) * Math.PI
    for (let x = 0; x < longitudeBands; x++) {
      const lon0 = (x / longitudeBands) * Math.PI * 2
      const lon1 = ((x + 1) / longitudeBands) * Math.PI * 2
      const a = point(lat0, lon0), b = point(lat0, lon1), c = point(lat1, lon0), d = point(lat1, lon1)
      data.push(...a, ...c, ...b, ...b, ...c, ...d)
    }
  }
  return new Float32Array(data)
}

export function EclipseOrb({ className = '', compact = false, interactive = true }: OrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drag = useRef({ active: false, x: 0, y: 0, rotation: 0, tilt: 0.16 })
  const [available, setAvailable] = useState(true)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' })
    if (!gl) { setAvailable(false); return }

    const vs = shader(gl, gl.VERTEX_SHADER, vertexSource)
    const fs = shader(gl, gl.FRAGMENT_SHADER, fragmentSource)
    if (!vs || !fs) { setAvailable(false); return }
    const program = gl.createProgram()
    if (!program) { setAvailable(false); return }
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { setAvailable(false); return }

    const buffer = gl.createBuffer()
    if (!buffer) { setAvailable(false); return }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, sphereVertices(compact ? 24 : 38, compact ? 36 : 58), gl.STATIC_DRAW)
    gl.useProgram(program)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0)
    const rotation = gl.getUniformLocation(program, 'u_rotation')
    const tilt = gl.getUniformLocation(program, 'u_tilt')
    const aspect = gl.getUniformLocation(program, 'u_aspect')
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 0)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let lastFrame = 0
    let visible = !document.hidden
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.15 : 1.4)
      const width = Math.max(1, Math.round(rect.width * dpr))
      const height = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width; canvas.height = height
        gl.viewport(0, 0, width, height)
      }
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    const draw = (time: number) => {
      if (!visible) return
      if (time - lastFrame >= 32) {
        lastFrame = time
        if (!reducedMotion && !drag.current.active) drag.current.rotation += 0.0022
        resize()
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.uniform1f(rotation, drag.current.rotation)
        gl.uniform1f(tilt, drag.current.tilt)
        gl.uniform1f(aspect, canvas.width / Math.max(canvas.height, 1))
        gl.drawArrays(gl.TRIANGLES, 0, (compact ? 24 * 36 : 38 * 58) * 6)
      }
      frame = requestAnimationFrame(draw)
    }
    const visibility = () => {
      visible = !document.hidden
      cancelAnimationFrame(frame)
      if (visible) frame = requestAnimationFrame(draw)
    }
    document.addEventListener('visibilitychange', visibility)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs)
    }
  }, [compact])

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    drag.current.active = true
    drag.current.x = event.clientX; drag.current.y = event.clientY
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current.active) return
    const dx = event.clientX - drag.current.x, dy = event.clientY - drag.current.y
    drag.current.rotation += dx * 0.008
    drag.current.tilt = Math.max(-0.8, Math.min(0.8, drag.current.tilt + dy * 0.006))
    drag.current.x = event.clientX; drag.current.y = event.clientY
  }
  const onPointerUp = () => { drag.current.active = false }

  return (
    <div
      className={`eclipse-orb ${className}`}
      {...(interactive
        ? { 'aria-label': 'Interactive 3D Nexus constellation. Drag to rotate.', role: 'img' as const }
        : { 'aria-hidden': true as const })}
    >
      <div className="eclipse-orb-halo" />
      <div className="eclipse-orb-core" aria-hidden="true" />
      <div className="eclipse-orb-orbit eclipse-orb-orbit-one" />
      <div className="eclipse-orb-orbit eclipse-orb-orbit-two" />
      {available && <canvas
        ref={canvasRef}
        className="eclipse-orb-canvas"
        aria-hidden="true"
        onPointerDown={interactive ? onPointerDown : undefined}
        onPointerMove={interactive ? onPointerMove : undefined}
        onPointerUp={interactive ? onPointerUp : undefined}
        onPointerCancel={interactive ? onPointerUp : undefined}
      />}
      <div className="eclipse-orb-node eclipse-orb-node-a" />
      <div className="eclipse-orb-node eclipse-orb-node-b" />
      <div className="eclipse-orb-node eclipse-orb-node-c" />
      <div className="eclipse-orb-caption"><span>ONE SHARED MOMENT</span><span>TIME · PEOPLE · PLACE</span></div>
    </div>
  )
}
