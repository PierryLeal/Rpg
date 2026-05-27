'use client'

import { useRef, useEffect } from 'react'
import * as THREE from 'three'
import type { FloatMesh } from '@/lib/characterRenderer'
import { buildPlayerCharacter } from '@/lib/characterRenderer'
import type { CharacterAppearance } from '@/lib/character'

interface Props {
  appearance: CharacterAppearance
  className?: string
}

export function CharacterPreview({ appearance, className = 'w-full h-full' }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const rendRef  = useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const camRef   = useRef<THREE.PerspectiveCamera | null>(null)
  const frameRef = useRef(0)
  const floatRef = useRef<FloatMesh[]>([])
  const angleRef = useRef(Math.PI) // face the camera
  const clockRef = useRef(new THREE.Clock())

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(el.clientWidth || 260, el.clientHeight || 340)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    el.appendChild(renderer.domElement)
    renderer.domElement.style.cursor = 'grab'
    rendRef.current = renderer

    const scene = new THREE.Scene()
    sceneRef.current = scene

    // Warm ambient
    scene.add(new THREE.AmbientLight(0xfff4e0, 0.75))
    // Main key light (front-top-right)
    const key = new THREE.DirectionalLight(0xfff8f0, 1.6)
    key.position.set(2, 5, 3); key.castShadow = true
    key.shadow.mapSize.set(512, 512)
    scene.add(key)
    // Cool fill light (left)
    const fill = new THREE.DirectionalLight(0x8090c8, 0.5)
    fill.position.set(-4, 2, -2); scene.add(fill)
    // Rim light from behind (makes silhouette pop)
    const rim = new THREE.DirectionalLight(0xffd070, 0.4)
    rim.position.set(0, 3, -5); scene.add(rim)

    // Ground disc
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.52, 0.04, 32),
      new THREE.MeshPhongMaterial({ color: 0x2a2418, shininess: 20 })
    )
    ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground)
    // Gold ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.50, 0.025, 6, 36),
      new THREE.MeshPhongMaterial({ color: 0xd4a840, shininess: 80, specular: 0xffdd88 })
    )
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.021; scene.add(ring)

    // Camera — front-facing, shows full character
    const cam = new THREE.PerspectiveCamera(40, (el.clientWidth || 260) / (el.clientHeight || 340), 0.01, 100)
    cam.position.set(0, 1.1, 2.65); cam.lookAt(0, 0.44, 0)
    camRef.current = cam

    // ── Drag-to-rotate ────────────────────────────────────────────
    let isDragging = false
    let lastX = 0

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true; lastX = e.clientX
      renderer.domElement.setPointerCapture(e.pointerId)
      renderer.domElement.style.cursor = 'grabbing'
    }
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return
      angleRef.current += (e.clientX - lastX) * 0.014
      lastX = e.clientX
    }
    const onPointerUp = () => {
      isDragging = false
      renderer.domElement.style.cursor = 'grab'
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointermove', onPointerMove)
    renderer.domElement.addEventListener('pointerup', onPointerUp)

    let running = true
    const tick = () => {
      if (!running) return
      frameRef.current = requestAnimationFrame(tick)
      const t = clockRef.current.getElapsedTime()
      // no auto-rotate — user drags to rotate
      scene.rotation.y = angleRef.current
      for (const f of floatRef.current) {
        f.mesh.position.y = f.baseY + Math.sin(t * f.speed + f.phase) * 0.04
        const m = f.mesh.material as THREE.MeshPhongMaterial
        if (m?.emissiveIntensity !== undefined) {
          m.emissiveIntensity = 0.65 + Math.sin(t * f.speed * 1.3) * 0.30
        }
      }
      renderer.render(scene, cam)
    }
    tick()

    const ro = new ResizeObserver(() => {
      if (!el) return
      renderer.setSize(el.clientWidth, el.clientHeight)
      cam.aspect = el.clientWidth / el.clientHeight
      cam.updateProjectionMatrix()
    })
    ro.observe(el)

    return () => {
      running = false
      cancelAnimationFrame(frameRef.current)
      ro.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      renderer.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [])

  // rebuild character when appearance changes
  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    // keep first 6 scene objects: ambient, key, fill, rim, ground, ring
    while (scene.children.length > 6) scene.remove(scene.children[scene.children.length - 1])
    floatRef.current = []
    buildPlayerCharacter(scene, appearance, 0, 0, 0, 1, floatRef.current)
  }, [appearance])

  return (
    <div className="relative" style={{ width: '100%', height: '100%' }}>
      <div ref={mountRef} className={className} />
      <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[9px] font-cinzel text-dnd-parchment/30 pointer-events-none select-none">
        ↺ arraste para girar
      </span>
    </div>
  )
}
