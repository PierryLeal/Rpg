'use client'

import { useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import type { CharacterAppearance } from '@/lib/character'
import { buildPlayerCharacter, type FloatMesh } from '@/lib/characterRenderer'

// ── Types ──────────────────────────────────────────────────────────────────────

export type TileType =
  | 'grass' | 'dirt' | 'cobblestone' | 'path' | 'forest-floor'
  | 'water' | 'sand' | 'snow' | 'stone' | 'wood-floor' | 'dungeon-floor'
  | 'lava' | 'swamp' | 'ice'
  | 'dungeon-wall' | 'brick-wall' | 'wood-wall' | 'house-wall' | 'fence' | 'pillar'
  | 'tree' | 'pine-tree' | 'rock' | 'bush' | 'flower-patch' | 'mountain'
  | 'dead-tree' | 'mushroom' | 'cactus' | 'palm-tree' | 'crystal'
  | 'house' | 'house-large' | 'tower' | 'ruins'
  | 'chest' | 'barrel' | 'torch' | 'sign' | 'well'
  | 'campfire' | 'tent' | 'grave' | 'lantern' | 'cart' | 'cauldron' | 'statue'
  | 'void'

export interface Token {
  id: string; x: number; y: number
  label: string; color: string; isPlayer: boolean
  hp?: number; maxHp?: number
  modelUrl?:    string               // custom GLB path — overrides GLTF lookup
  appearance?:  CharacterAppearance  // player custom character — auto-generates 3D model
}
export interface MapCell {
  x: number; y: number; type: TileType
  elevation: number; foggy: boolean
  ground?: TileType  // underlying terrain when a nature tile is painted on top
}
interface Props {
  width?: number; height?: number; tileSize?: number
  cells: MapCell[][]
  tokens: Token[]
  isDM?: boolean
  onCellClick?: (x: number, y: number) => void
  onCellDrag?: (x: number, y: number) => void
}

// ── Tile config ────────────────────────────────────────────────────────────────

interface TileConfig {
  color: number       // ground color
  height: number      // box height (1 = 1 unit)
  roughness: number
  metalness: number
  emissive?: number
  emissiveIntensity?: number
}

const TILE_CFG: Record<TileType, TileConfig> = {
  'grass':         { color: 0x4a9e2f, height: 0.15, roughness: 0.9, metalness: 0 },
  'dirt':          { color: 0x9c7240, height: 0.12, roughness: 1.0, metalness: 0 },
  'cobblestone':   { color: 0x7a7870, height: 0.18, roughness: 0.8, metalness: 0 },
  'path':          { color: 0xc8a84a, height: 0.10, roughness: 0.9, metalness: 0 },
  'forest-floor':  { color: 0x2e5a1a, height: 0.12, roughness: 1.0, metalness: 0 },
  'water':         { color: 0x1a70c0, height: 0.06, roughness: 0.1, metalness: 0.3, emissive: 0x0a3060, emissiveIntensity: 0.2 },
  'sand':          { color: 0xe0c060, height: 0.10, roughness: 1.0, metalness: 0 },
  'snow':          { color: 0xe8f0ff, height: 0.15, roughness: 0.9, metalness: 0 },
  'stone':         { color: 0x888480, height: 0.18, roughness: 0.7, metalness: 0.1 },
  'wood-floor':    { color: 0x9c6830, height: 0.14, roughness: 0.8, metalness: 0 },
  'dungeon-floor': { color: 0x302820, height: 0.10, roughness: 0.6, metalness: 0.1 },
  'dungeon-wall':  { color: 0x504840, height: 0.90, roughness: 0.7, metalness: 0.1 },
  'brick-wall':    { color: 0xa04830, height: 0.90, roughness: 0.8, metalness: 0 },
  'wood-wall':     { color: 0x7a5028, height: 0.90, roughness: 0.9, metalness: 0 },
  'house-wall':    { color: 0xd4c090, height: 0.90, roughness: 0.7, metalness: 0 },
  'fence':         { color: 0xb07838, height: 0.12, roughness: 0.9, metalness: 0 },
  'pillar':        { color: 0xd0ccc8, height: 0.12, roughness: 0.6, metalness: 0.1 },
  'tree':          { color: 0x4a9e2f, height: 0.15, roughness: 0.9, metalness: 0 },
  'pine-tree':     { color: 0x4a9e2f, height: 0.15, roughness: 0.9, metalness: 0 },
  'rock':          { color: 0x888480, height: 0.15, roughness: 0.9, metalness: 0 },
  'bush':          { color: 0x4a9e2f, height: 0.15, roughness: 0.9, metalness: 0 },
  'flower-patch':  { color: 0x4a9e2f, height: 0.12, roughness: 0.9, metalness: 0 },
  'mountain':      { color: 0x6a6258, height: 0.18, roughness: 0.8, metalness: 0.1 },
  'lava':          { color: 0x8a2800, height: 0.06, roughness: 0.8, metalness: 0, emissive: 0xff2200, emissiveIntensity: 0.6 },
  'swamp':         { color: 0x3a3518, height: 0.10, roughness: 1.0, metalness: 0 },
  'ice':           { color: 0xc8e8ff, height: 0.08, roughness: 0.1, metalness: 0.2 },
  'dead-tree':     { color: 0x4a9e2f, height: 0.15, roughness: 0.9, metalness: 0 },
  'mushroom':      { color: 0x4a9e2f, height: 0.12, roughness: 0.9, metalness: 0 },
  'cactus':        { color: 0xe0c060, height: 0.10, roughness: 1.0, metalness: 0 },
  'palm-tree':     { color: 0xe0c060, height: 0.10, roughness: 1.0, metalness: 0 },
  'crystal':       { color: 0x4a9e2f, height: 0.12, roughness: 0.3, metalness: 0.4, emissive: 0x2244aa, emissiveIntensity: 0.3 },
  'house':         { color: 0xc8a870, height: 0.15, roughness: 0.7, metalness: 0 },
  'house-large':   { color: 0xc8a870, height: 0.15, roughness: 0.7, metalness: 0 },
  'tower':         { color: 0x808078, height: 0.18, roughness: 0.7, metalness: 0.1 },
  'ruins':         { color: 0x706858, height: 0.15, roughness: 0.9, metalness: 0 },
  'chest':         { color: 0x9c7240, height: 0.15, roughness: 0.9, metalness: 0 },
  'barrel':        { color: 0x9c7240, height: 0.15, roughness: 0.9, metalness: 0 },
  'torch':         { color: 0x9c7240, height: 0.15, roughness: 0.9, metalness: 0 },
  'sign':          { color: 0x9c7240, height: 0.15, roughness: 0.9, metalness: 0 },
  'well':          { color: 0x888480, height: 0.15, roughness: 0.9, metalness: 0 },
  'campfire':      { color: 0x4a9e2f, height: 0.12, roughness: 0.9, metalness: 0 },
  'tent':          { color: 0x9c7240, height: 0.15, roughness: 0.9, metalness: 0 },
  'grave':         { color: 0x706858, height: 0.12, roughness: 0.9, metalness: 0 },
  'lantern':       { color: 0x7a7870, height: 0.12, roughness: 0.8, metalness: 0.1 },
  'cart':          { color: 0x9c7240, height: 0.12, roughness: 0.9, metalness: 0 },
  'cauldron':      { color: 0x3a3a38, height: 0.12, roughness: 0.7, metalness: 0.3 },
  'statue':        { color: 0x7a7870, height: 0.15, roughness: 0.6, metalness: 0.2 },
  'void':          { color: 0x111111, height: 0.05, roughness: 1.0, metalness: 0 },
}

// Tall opaque walls — no extra object drawn on top
const WALL_TILES = new Set<TileType>(['dungeon-wall', 'brick-wall', 'wood-wall', 'house-wall'])
// Plain terrain tiles — no extra object (water/lava handled separately)
const FLAT_TILES = new Set<TileType>(['grass', 'dirt', 'cobblestone', 'path', 'forest-floor', 'sand', 'snow', 'stone', 'wood-floor', 'dungeon-floor', 'swamp', 'ice', 'void'])
// Nature tiles that use accumulation logic
const NATURE_TILES = new Set<TileType>(['tree', 'pine-tree', 'rock', 'bush', 'flower-patch', 'mountain',
  'dead-tree', 'mushroom', 'cactus', 'palm-tree', 'crystal',
  'house', 'house-large', 'tower', 'ruins',
  'campfire', 'tent', 'grave', 'lantern', 'cart', 'cauldron', 'statue'])

// ── Seeded random (LCG) ────────────────────────────────────────────────────────

function lcg(seed: number) {
  let s = seed | 0
  return () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 0) / 0x100000000 }
}
function cellRng(col: number, row: number) { return lcg(col * 73856093 ^ row * 19349663) }

// ── Neighbor count ─────────────────────────────────────────────────────────────

function countNeighbors(c: MapCell[][], row: number, col: number, type: TileType): number {
  let n = 0
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const r = row + dr, cc = col + dc
      if (r >= 0 && r < c.length && cc >= 0 && cc < (c[0]?.length ?? 0))
        if (c[r][cc].type === type) n++
    }
  return n
}

// ── Material cache ─────────────────────────────────────────────────────────────

const matCache = new Map<string, THREE.MeshLambertMaterial>()
let waterMat: THREE.MeshPhongMaterial | null = null

function getMat(color: number, emissive = 0x000000, emissiveIntensity = 0): THREE.MeshLambertMaterial {
  const key = `${color}_${emissive}_${emissiveIntensity}`
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity }))
  }
  return matCache.get(key)!
}

function getWaterMat(): THREE.MeshPhongMaterial {
  if (!waterMat) {
    waterMat = new THREE.MeshPhongMaterial({
      color: 0x2a90dd,
      specular: 0xcceeFF,
      shininess: 140,
      transparent: true,
      opacity: 0.82,
      side: THREE.FrontSide,
    })
  }
  return waterMat
}

// ── Geometry helpers ───────────────────────────────────────────────────────────

function box(w: number, h: number, d: number)         { return new THREE.BoxGeometry(w, h, d) }
function cylinder(rt: number, rb: number, h: number, segs = 8) { return new THREE.CylinderGeometry(rt, rb, h, segs) }
function cone(r: number, h: number, segs = 8)         { return new THREE.ConeGeometry(r, h, segs) }
function sphere(r: number, ws = 8, hs = 6)            { return new THREE.SphereGeometry(r, ws, hs) }
function dodeca(r: number)                             { return new THREE.DodecahedronGeometry(r, 1) }


// ── Object builders ────────────────────────────────────────────────────────────
// nbCount = number of same-type 8-neighbors (0–8), drives accumulation scaling

function addObject(
  scene: THREE.Scene,
  type: TileType,
  cx: number, cz: number,
  S: number,
  groundY: number,
  nbCount = 0,
  col = 0, row = 0,
  cells?: MapCell[][],
  elevation = 0,
) {
  const h   = groundY
  const rng = cellRng(col, row)

  const place = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rotY = 0) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.rotation.y = rotY
    m.castShadow = true
    scene.add(m)
    return m
  }
  const at    = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number) => place(geo, mat, cx, y, cz, rng() * Math.PI * 2)
  const near  = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number, dr: number, dz: number) =>
    place(geo, mat, cx + dr, y, cz + dz, rng() * Math.PI * 2)

  switch (type) {

    // ── Trees ──────────────────────────────────────────────────────────────────
    case 'tree': {
      const scale = (1 + Math.min(nbCount, 6) * 0.12) * (1 + elevation * 0.30)
      const th    = S * 0.48 * scale
      const tr    = S * 0.06 * scale

      // Trunk (slightly offset for natural look)
      const ox = (rng() - 0.5) * S * 0.12
      const oz = (rng() - 0.5) * S * 0.12
      place(cylinder(tr * 0.9, tr * 1.1, th, 6), getMat(0x5a3818), cx + ox, h + th * 0.5, cz + oz)

      // Foliage — grows with neighbors (reduced poly count for performance)
      const fr = S * (0.28 + nbCount * 0.035) * scale
      at(sphere(fr,        6, 4), getMat(0x2a7a10), h + th + fr * 0.5)
      at(sphere(fr * 0.75, 6, 4), getMat(0x38901a), h + th + fr * 1.15)

      // Dense clusters: one side blob only
      if (nbCount >= 3) {
        const a = rng() * Math.PI * 2
        near(sphere(fr * 0.58, 6, 4), getMat(0x307e14), h + th + fr * 0.65,
          Math.cos(a) * fr * 0.7, Math.sin(a) * fr * 0.7)
      }
      if (nbCount >= 6) {
        const a = rng() * Math.PI * 2
        near(sphere(fr * 0.44, 6, 4), getMat(0x3c9018), h + th + fr * 1.2,
          Math.cos(a) * fr * 0.88, Math.sin(a) * fr * 0.88)
      }
      break
    }

    // ── Pine trees ────────────────────────────────────────────────────────────
    case 'pine-tree': {
      const heightVar = 0.72 + rng() * 0.65
      const scale = (1 + Math.min(nbCount, 5) * 0.15) * heightVar * (1 + elevation * 0.30)
      const trH   = S * 0.28 * scale
      const cr    = S * 0.26 * scale

      at(cylinder(S * 0.04 * scale, S * 0.07 * scale, trH, 6), getMat(0x4a2e10), h + trH * 0.5)

      // Cone layers — capped for performance
      const layers = 3 + Math.min(nbCount, 2)
      for (let i = 0; i < layers; i++) {
        const t    = i / (layers - 1)
        const r    = cr * (1 - t * 0.6)
        const ch   = S * 0.48 * scale * (1 - t * 0.3)
        const y    = h + trH + S * 0.5 * scale * (t * 0.9)
        const dark = i % 2 === 0
        at(cone(r, ch, 7), getMat(dark ? 0x1a5810 : 0x267518), y + ch * 0.5)
      }
      break
    }

    // ── Rocks ─────────────────────────────────────────────────────────────────
    case 'rock': {
      const r0 = S * (0.20 + Math.min(nbCount, 6) * 0.038 + elevation * 0.055)
      const ox  = (rng() - 0.5) * S * 0.10
      const oz  = (rng() - 0.5) * S * 0.10

      place(dodeca(r0), getMat(0x706860), cx + ox, h + r0 * 0.65, cz + oz, rng() * Math.PI * 2)

      // Small accent rock for visual interest
      const ra = r0 * (0.38 + rng() * 0.18)
      const aa = rng() * Math.PI * 2, da = r0 * (1.0 + rng() * 0.35)
      place(dodeca(ra), getMat(0x686058), cx + Math.cos(aa)*da, h + ra*0.55, cz + Math.sin(aa)*da, rng()*Math.PI*2)

      // Directional bridges — connect visually to adjacent rock/water tiles
      if (cells) {
        const dirs = [{dr:0,dc:1},{dr:0,dc:-1},{dr:1,dc:0},{dr:-1,dc:0}] as const
        for (const {dr, dc} of dirs) {
          const nr = row+dr, nc = col+dc
          if (nr>=0 && nr<cells.length && nc>=0 && nc<(cells[0]?.length??0)) {
            if (cells[nr][nc].type === 'rock') {
              const rb = r0 * (0.50 + rng() * 0.16)
              place(dodeca(rb), getMat(0x686858),
                cx + dc * S * 0.50, h + rb * 0.55, cz + dr * S * 0.50, rng() * Math.PI * 2)
            } else if (cells[nr][nc].type === 'water') {
              // Small wet rock at the waterline
              const rw = r0 * (0.36 + rng() * 0.14)
              place(dodeca(rw), getMat(0x585a58),
                cx + dc * S * 0.46, h + rw * 0.45, cz + dr * S * 0.46, rng() * Math.PI * 2)
            }
          }
        }
      }
      break
    }

    // ── Mountain ──────────────────────────────────────────────────────────────
    case 'mountain': {
      const elevScale = 1 + elevation * 0.38          // ×1.0 (elev 0) → ×2.90 (elev 5)
      const nbScale   = 1 + Math.min(nbCount, 6) * 0.12
      const scale     = elevScale * nbScale

      const mh = S * 1.8 * scale    // height budget
      const mr = S * 0.46 * scale   // base radius

      // ── Rocky base ──────────────────────────────────────────────────────
      at(cylinder(mr * 0.78, mr * 1.06, S * 0.24 * scale, 8), getMat(0x524840), h + S*0.12*scale)

      // Rocky skirt — boulders scattered around the foot
      const nBase = 4 + Math.floor(rng() * 3)
      for (let i = 0; i < nBase; i++) {
        const a  = (i / nBase) * Math.PI * 2 + rng() * 0.9
        const d  = mr * (0.62 + rng() * 0.30)
        const rs = mr * (0.20 + rng() * 0.14)
        place(dodeca(rs), getMat(0x5a5248), cx + Math.cos(a)*d, h + rs*0.7, cz + Math.sin(a)*d, rng()*Math.PI*2)
      }

      // ── Mid rocky mass ───────────────────────────────────────────────────
      at(dodeca(mr * 0.58), getMat(0x5e5450), h + S*0.32*scale)
      const nMid = 2 + Math.floor(rng() * 2)
      for (let i = 0; i < nMid; i++) {
        const a  = rng() * Math.PI * 2
        const d  = mr * (0.35 + rng() * 0.22)
        const rs = mr * (0.28 + rng() * 0.12)
        place(dodeca(rs), getMat(0x625650), cx + Math.cos(a)*d, h + S*0.38*scale, cz + Math.sin(a)*d, rng()*Math.PI*2)
      }

      // ── Three offset truncated peaks — broad summits, not needle tips ────
      const peakBase = h + S * 0.24 * scale
      const p1H = mh * 0.65   // shorter relative to base = less spire-like

      // Primary (tallest) peak — truncated cone, wider base
      at(cylinder(mr * 0.10, mr * 0.64, p1H, 7), getMat(0x6a6058), peakBase + p1H * 0.5)

      // Secondary peak — offset
      const p2x = (rng() * 2 - 1) * mr * 0.60
      const p2z = (rng() * 2 - 1) * mr * 0.60
      const p2H = p1H * (0.60 + rng() * 0.20)
      place(cylinder(mr * 0.07, mr * 0.48, p2H, 6), getMat(0x706862),
        cx + p2x, peakBase + p2H * 0.5, cz + p2z, rng() * Math.PI * 2)

      // Tertiary peak — different offset
      const p3x = (rng() * 2 - 1) * mr * 0.75
      const p3z = (rng() * 2 - 1) * mr * 0.75
      const p3H = p1H * (0.38 + rng() * 0.15)
      place(cylinder(mr * 0.05, mr * 0.33, p3H, 5), getMat(0x686058),
        cx + p3x, peakBase + p3H * 0.5, cz + p3z, rng() * Math.PI * 2)

      // ── Snow: only near snow tiles OR at high elevation (4-5) ────────────
      let hasNearSnow = false
      if (cells) {
        for (let dr = -1; dr <= 1 && !hasNearSnow; dr++)
          for (let dc = -1; dc <= 1 && !hasNearSnow; dc++) {
            if (dr === 0 && dc === 0) continue
            const nr = row + dr, nc = col + dc
            if (nr >= 0 && nr < cells.length && nc >= 0 && nc < (cells[0]?.length ?? 0))
              if (cells[nr][nc].type === 'snow') hasNearSnow = true
          }
      }

      if (hasNearSnow || elevation >= 4) {
        const snowBase = peakBase + p1H * 0.65
        const snowW    = mr * (0.30 + elevation * 0.018)

        // Summit snow field — wide flat disc, not a pointed cap
        at(cylinder(snowW * 0.78, snowW, S * 0.05 * scale, 8),
          getMat(0xeef4ff, 0xe4eeff, 0.24), snowBase + S * 0.025 * scale)

        // Irregular snow blobs around disc edge — lumpy organic outline
        for (let i = 0; i < 6; i++) {
          const sa = (i / 6) * Math.PI * 2 + rng() * 0.5
          const sd = snowW * (0.55 + rng() * 0.40)
          const sz = snowW * (0.18 + rng() * 0.10)
          place(sphere(sz, 5, 3), getMat(0xeef4ff, 0xe0eeff, 0.20),
            cx + Math.cos(sa)*sd, snowBase + sz * 0.4, cz + Math.sin(sa)*sd)
        }

        // Snow clinging to upper rocky outcroppings
        for (let i = 0; i < 3; i++) {
          const sa = rng() * Math.PI * 2
          const sd = mr * (0.18 + rng() * 0.22)
          place(dodeca(mr * (0.06 + rng() * 0.04)), getMat(0xf0f4ff, 0xe0eaff, 0.16),
            cx + Math.cos(sa)*sd, snowBase + rng() * p1H * 0.14, cz + Math.sin(sa)*sd)
        }

        // Snow on secondary peak
        const sn2W = mr * 0.17
        place(cylinder(sn2W * 0.70, sn2W, S * 0.04 * scale, 7), getMat(0xeef4ff, 0xe0eeff, 0.18),
          cx + p2x, peakBase + p2H * 0.70 + S * 0.02 * scale, cz + p2z, rng() * Math.PI * 2)

        // Very high elevation: snow patches lower on the slopes too
        if (elevation >= 4) {
          for (let i = 0; i < 4; i++) {
            const sa = rng() * Math.PI * 2
            const sd = mr * (0.35 + rng() * 0.28)
            place(dodeca(mr * (0.05 + rng() * 0.04)), getMat(0xeef4ff, 0xe0eaff, 0.14),
              cx + Math.cos(sa)*sd, snowBase - p1H * (0.12 + rng() * 0.14), cz + Math.sin(sa)*sd)
          }
        }
      }
      break
    }

    // ── Bushes ────────────────────────────────────────────────────────────────
    case 'bush': {
      const scale = (1 + Math.min(nbCount, 6) * 0.11) * (1 + elevation * 0.28)
      const br    = S * (0.26 + nbCount * 0.032) * scale

      at(sphere(br, 7, 5), getMat(0x268a14), h + br * 0.85)
      at(sphere(br * 0.72, 7, 5), getMat(0x309818), h + br * 1.40)

      // Directional bridge blobs: push a sphere toward each adjacent bush neighbor
      if (cells) {
        const dirs = [{dr:0,dc:1},{dr:0,dc:-1},{dr:1,dc:0},{dr:-1,dc:0}] as const
        for (const {dr, dc} of dirs) {
          const nr = row + dr, nc = col + dc
          if (nr >= 0 && nr < cells.length && nc >= 0 && nc < (cells[0]?.length ?? 0)) {
            if (cells[nr][nc].type === 'bush') {
              place(sphere(br * 0.58, 6, 4), getMat(0x288010),
                cx + dc * S * 0.52, h + br * 0.72, cz + dr * S * 0.52, rng() * Math.PI * 2)
            } else if (cells[nr][nc].type === 'water') {
              // Small hanging bush blob drooping toward the waterline
              place(sphere(br * 0.38, 6, 4), getMat(0x1e7a12),
                cx + dc * S * 0.46, h + br * 0.26, cz + dr * S * 0.46, rng() * Math.PI * 2)
            }
          }
        }
      }
      if (nbCount >= 4) {
        const a = rng() * Math.PI * 2, d = br * 0.88
        near(sphere(br * 0.50, 6, 4), getMat(0x349020), h + br * 0.60, Math.cos(a)*d, Math.sin(a)*d)
      }
      break
    }

    // ── Flowers ───────────────────────────────────────────────────────────────
    case 'flower-patch': {
      const palette = [0xff4488, 0xffdd00, 0xff8800, 0xcc44ff, 0xff6666, 0xffffff, 0xff1144, 0xff88bb]

      // Detect adjacent flower patches for directional spread
      const flowerNeighbors: {dx: number, dz: number}[] = []
      if (cells) {
        const dirs = [{dr:0,dc:1},{dr:0,dc:-1},{dr:1,dc:0},{dr:-1,dc:0}] as const
        for (const {dr, dc} of dirs) {
          const nr = row+dr, nc = col+dc
          if (nr>=0 && nr<cells.length && nc>=0 && nc<(cells[0]?.length??0)) {
            if (cells[nr][nc].type === 'flower-patch')
              flowerNeighbors.push({dx: dc * S * 0.50, dz: dr * S * 0.50})
          }
        }
      }
      const hasNeighbors = flowerNeighbors.length > 0
      // Tight center cluster when isolated; wide spread to connect when adjacent
      const spread = hasNeighbors ? S * 0.52 : S * (0.16 + elevation * 0.06)
      const count  = Math.min(10, 4 + Math.min(nbCount, 3) + elevation)   // 4 → 10 flowers

      for (let i = 0; i < count; i++) {
        const angle  = (i / count) * Math.PI * 2 + rng() * 0.7
        const dist   = spread * (0.20 + rng() * 0.80)
        const fx     = cx + Math.cos(angle) * dist
        const fz     = cz + Math.sin(angle) * dist
        const stemH  = S * (0.10 + rng() * 0.08) * (1 + elevation * 0.18)
        const col3   = palette[Math.floor(rng() * palette.length)]
        const isBud  = rng() < 0.38   // more buds = fewer petal meshes
        const nPet   = isBud ? 0 : 5

        place(cylinder(S*0.013, S*0.016, stemH, 4), getMat(0x3a8820), fx, h + stemH*0.5, fz)

        if (isBud) {
          place(cylinder(S*0.020, S*0.014, S*0.048, 6), getMat(col3), fx, h + stemH + S*0.024, fz)
          place(cylinder(S*0.024, S*0.020, S*0.016, 5), getMat(0x287810), fx, h + stemH + S*0.003, fz)
        } else {
          const pr = S * (0.022 + rng() * 0.012)
          const pd = S * (0.036 + rng() * 0.012)
          for (let p = 0; p < nPet; p++) {
            const pa = (p / nPet) * Math.PI * 2 + rng() * 0.25
            place(sphere(pr, 5, 3), getMat(col3),
              fx + Math.cos(pa)*pd, h + stemH + pr*0.25, fz + Math.sin(pa)*pd)
          }
          place(sphere(pr * 0.65, 5, 3), getMat(0xffee22), fx, h + stemH + pr*0.8, fz)
        }
      }

      // Flowers growing at the waterline of adjacent water tiles
      if (cells) {
        const wdirs = [{dr:0,dc:1},{dr:0,dc:-1},{dr:1,dc:0},{dr:-1,dc:0}] as const
        for (const {dr, dc} of wdirs) {
          const nr = row+dr, nc = col+dc
          if (nr>=0 && nr<cells.length && nc>=0 && nc<(cells[0]?.length??0) && cells[nr][nc].type==='water') {
            const wCount = 2 + Math.floor(rng() * 2)
            for (let i = 0; i < wCount; i++) {
              const lateral = (rng() - 0.5) * S * 0.38
              const wfx = dc !== 0 ? cx + dc * S * 0.43 : cx + lateral
              const wfz = dr !== 0 ? cz + dr * S * 0.43 : cz + lateral
              const wStemH = S * (0.07 + rng() * 0.06)
              const wCol = palette[Math.floor(rng() * palette.length)]
              place(cylinder(S*0.011, S*0.014, wStemH, 4), getMat(0x3a8820), wfx, h + wStemH*0.5, wfz)
              place(cylinder(S*0.018, S*0.012, S*0.040, 6), getMat(wCol), wfx, h + wStemH + S*0.020, wfz)
            }
          }
        }
      }
      break
    }

    // ── Dead tree ─────────────────────────────────────────────────────────────
    case 'dead-tree': {
      const scale = (1 + Math.min(nbCount, 5) * 0.14) * (1 + elevation * 0.28)
      const trH   = S * 0.70 * scale
      const trR   = S * 0.055 * scale
      const tilt  = (rng() - 0.5) * 0.3

      const trunk = place(cylinder(trR * 0.7, trR * 1.1, trH, 6), getMat(0x4a3018), cx, h + trH * 0.5, cz)
      trunk.rotation.z = tilt

      // 3-4 bare branches
      const nBranch = 3 + Math.floor(rng() * 2)
      for (let i = 0; i < nBranch; i++) {
        const brH   = trH * (0.28 + rng() * 0.24)
        const brLen = S * (0.22 + rng() * 0.20) * scale
        const brR   = trR * (0.35 + rng() * 0.15)
        const brAng = rng() * Math.PI * 2
        const brY   = h + trH * (0.45 + i / nBranch * 0.42)
        const brPitch = 0.4 + rng() * 0.4
        const bx = cx + Math.cos(brAng) * brLen * 0.5
        const bz = cz + Math.sin(brAng) * brLen * 0.5
        const br = place(cylinder(brR * 0.5, brR, brLen, 5), getMat(0x3e2810), bx, brY + brH * 0.1, bz)
        br.rotation.z = brPitch * (rng() > 0.5 ? 1 : -1)
        br.rotation.y = brAng
        // sub-branch
        if (rng() > 0.4) {
          const sbLen = brLen * 0.55
          const sbAng = brAng + (rng() - 0.5) * 1.2
          const sbx = bx + Math.cos(sbAng) * sbLen * 0.5
          const sbz = bz + Math.sin(sbAng) * sbLen * 0.5
          const sb = place(cylinder(brR * 0.25, brR * 0.40, sbLen, 4), getMat(0x3e2810), sbx, brY + brLen * 0.35, sbz)
          sb.rotation.z = (brPitch + 0.3) * (rng() > 0.5 ? 1 : -1)
          sb.rotation.y = sbAng
        }
      }
      break
    }

    // ── Mushroom ──────────────────────────────────────────────────────────────
    case 'mushroom': {
      const count = 1 + Math.min(nbCount, 4)
      for (let i = 0; i < count; i++) {
        const scale = (0.7 + rng() * 0.6) * (1 + elevation * 0.22)
        const ox = (rng() - 0.5) * S * 0.44
        const oz = (rng() - 0.5) * S * 0.44
        const stemH = S * 0.22 * scale
        const capR  = S * 0.20 * scale
        place(cylinder(S * 0.055 * scale, S * 0.07 * scale, stemH, 7), getMat(0xd4c090), cx + ox, h + stemH * 0.5, cz + oz)
        const cap = place(sphere(capR, 8, 5), getMat(0xcc2222), cx + ox, h + stemH + capR * 0.38, cz + oz)
        cap.scale.y = 0.52
        // white spots
        const nSpots = 3 + Math.floor(rng() * 3)
        for (let s = 0; s < nSpots; s++) {
          const sa = rng() * Math.PI * 2
          const sd = capR * (0.3 + rng() * 0.45)
          place(sphere(capR * 0.10, 5, 3), getMat(0xffffff),
            cx + ox + Math.cos(sa) * sd, h + stemH + capR * 0.55 + rng() * capR * 0.1,
            cz + oz + Math.sin(sa) * sd)
        }
      }
      break
    }

    // ── Cactus ────────────────────────────────────────────────────────────────
    case 'cactus': {
      const scale = (1 + Math.min(nbCount, 4) * 0.18) * (1 + elevation * 0.25)
      const bH = S * 0.55 * scale
      const bR = S * 0.10 * scale
      at(cylinder(bR * 0.85, bR, bH, 8), getMat(0x2e7a20), h + bH * 0.5)
      // 2 arms
      for (const side of [-1, 1]) {
        const armY  = bH * (0.38 + rng() * 0.20)
        const armH  = bH * (0.42 + rng() * 0.18)
        const armR  = bR * 0.72
        const armX  = cx + side * bR * 2.0
        place(cylinder(armR * 0.8, armR, bR * 1.6, 7), getMat(0x2e7a20), armX, h + armY, cz)
        const vertX = armX + (rng() - 0.5) * bR * 0.4
        const arm = place(cylinder(armR * 0.7, armR * 0.85, armH, 7), getMat(0x2e7a20), vertX, h + armY + armH * 0.5, cz)
        arm.rotation.z = side * 0.12
      }
      break
    }

    // ── Palm tree ────────────────────────────────────────────────────────────
    case 'palm-tree': {
      const scale = (1 + Math.min(nbCount, 4) * 0.14) * (1 + elevation * 0.24)
      const trH   = S * 0.82 * scale
      const tilt  = 0.18 + rng() * 0.14
      const tiltAng = rng() * Math.PI * 2

      const trunk = place(cylinder(S * 0.048 * scale, S * 0.072 * scale, trH, 7), getMat(0x9c7840),
        cx, h + trH * 0.5, cz)
      trunk.rotation.z = tilt * Math.cos(tiltAng)
      trunk.rotation.x = tilt * Math.sin(tiltAng)

      const topX = cx + Math.sin(tiltAng) * tilt * trH * 0.4
      const topZ = cz + Math.cos(tiltAng) * tilt * trH * 0.4
      const topY = h + trH

      // fronds fan
      const nFronds = 6 + Math.floor(rng() * 3)
      for (let i = 0; i < nFronds; i++) {
        const fa = (i / nFronds) * Math.PI * 2 + rng() * 0.3
        const fLen = S * (0.38 + rng() * 0.18) * scale
        const fW   = S * 0.06 * scale
        const fDip = 0.22 + rng() * 0.18
        const fx = topX + Math.cos(fa) * fLen * 0.5
        const fz = topZ + Math.sin(fa) * fLen * 0.5
        const fr = place(box(fLen, fW * 0.5, fW), getMat(0x2e7a10), fx, topY - fDip * fLen * 0.5 + fW * 0.25, fz)
        fr.rotation.y = fa
        fr.rotation.z = -fDip
      }
      break
    }

    // ── Crystal ───────────────────────────────────────────────────────────────
    case 'crystal': {
      const colors = [0x4488ff, 0xaa44ff, 0x44ffcc, 0xff44aa, 0xffcc44]
      const baseColor = colors[Math.floor(rng() * colors.length)]
      const count = 2 + Math.min(nbCount, 5)

      for (let i = 0; i < count; i++) {
        const scale = (0.55 + rng() * 0.65) * (1 + elevation * 0.30)
        const ox = (rng() - 0.5) * S * 0.50
        const oz = (rng() - 0.5) * S * 0.50
        const cH  = S * (0.30 + rng() * 0.25) * scale
        const cR  = S * (0.06 + rng() * 0.04) * scale
        const rotY = rng() * Math.PI * 2
        const tilt = (rng() - 0.5) * 0.35
        const m1 = place(cone(cR, cH, 5), getMat(baseColor, baseColor, 0.4), cx + ox, h + cH * 0.5, cz + oz, rotY)
        m1.rotation.z = tilt
        const m2 = place(cone(cR * 0.75, cH * 0.55, 5), getMat(baseColor, baseColor, 0.5), cx + ox, h + cH * 0.88, cz + oz, rotY + Math.PI / 5)
        m2.rotation.x = Math.PI
        m2.rotation.z = tilt
      }
      break
    }

    // ── House ────────────────────────────────────────────────────────────────
    case 'house': {
      const wH  = S * 0.68
      const wC  = getMat(0xd4b87c)
      const roC = getMat(0x8a3820)
      const frC = getMat(0x5a3018)
      // walls
      place(box(S * 0.92, wH, S * 0.10), wC, cx,           h + wH * 0.5, cz - S * 0.41)
      place(box(S * 0.92, wH, S * 0.10), wC, cx,           h + wH * 0.5, cz + S * 0.41)
      place(box(S * 0.10, wH, S * 0.72), wC, cx - S * 0.41, h + wH * 0.5, cz)
      place(box(S * 0.10, wH, S * 0.72), wC, cx + S * 0.41, h + wH * 0.5, cz)
      // roof pyramid
      const roof = place(cone(S * 0.56, S * 0.44, 4), roC, cx, h + wH + S * 0.22, cz)
      roof.rotation.y = Math.PI / 4
      // chimney
      place(box(S * 0.10, S * 0.22, S * 0.10), getMat(0xa05030), cx + S * 0.18, h + wH + S * 0.28, cz - S * 0.14)
      // door
      place(box(S * 0.18, S * 0.36, S * 0.04), frC, cx, h + S * 0.18, cz - S * 0.43)
      // windows
      place(box(S * 0.14, S * 0.12, S * 0.04), getMat(0x88ccff, 0x6699ff, 0.25), cx - S * 0.26, h + S * 0.46, cz - S * 0.43)
      place(box(S * 0.14, S * 0.12, S * 0.04), getMat(0x88ccff, 0x6699ff, 0.25), cx + S * 0.26, h + S * 0.46, cz - S * 0.43)
      break
    }

    // ── House large ──────────────────────────────────────────────────────────
    case 'house-large': {
      const wH  = S * 0.72
      const wC  = getMat(0xc8a870)
      const roC = getMat(0x742e18)
      const frC = getMat(0x4a2810)
      // main section walls
      place(box(S * 0.88, wH, S * 0.08), wC, cx - S * 0.02, h + wH * 0.5, cz - S * 0.42)
      place(box(S * 0.88, wH, S * 0.08), wC, cx - S * 0.02, h + wH * 0.5, cz + S * 0.42)
      place(box(S * 0.08, wH, S * 0.76), wC, cx - S * 0.42, h + wH * 0.5, cz + S * 0.02)
      place(box(S * 0.08, wH, S * 0.76), wC, cx + S * 0.44, h + wH * 0.5, cz + S * 0.02)
      // main roof
      const roof1 = place(cone(S * 0.54, S * 0.46, 4), roC, cx, h + wH + S * 0.23, cz)
      roof1.rotation.y = Math.PI / 4
      // annex section
      const axOffset = S * 0.30
      place(box(S * 0.40, wH * 0.78, S * 0.08), wC, cx + axOffset, h + wH * 0.78 * 0.5, cz - S * 0.28)
      place(box(S * 0.40, wH * 0.78, S * 0.08), wC, cx + axOffset, h + wH * 0.78 * 0.5, cz + S * 0.28)
      place(box(S * 0.08, wH * 0.78, S * 0.46), wC, cx + axOffset + S * 0.16, h + wH * 0.78 * 0.5, cz)
      const roof2 = place(cone(S * 0.28, S * 0.28, 4), roC, cx + axOffset, h + wH * 0.78 + S * 0.14, cz)
      roof2.rotation.y = Math.PI / 4
      // door + windows
      place(box(S * 0.16, S * 0.34, S * 0.04), frC, cx - S * 0.18, h + S * 0.17, cz - S * 0.44)
      place(box(S * 0.12, S * 0.10, S * 0.04), getMat(0x88ccff, 0x6699ff, 0.25), cx + S * 0.20, h + S * 0.44, cz - S * 0.44)
      // chimneys
      place(box(S * 0.09, S * 0.24, S * 0.09), getMat(0xa05030), cx - S * 0.22, h + wH + S * 0.30, cz + S * 0.10)
      place(box(S * 0.09, S * 0.18, S * 0.09), getMat(0xa05030), cx + S * 0.16, h + wH * 0.78 + S * 0.22, cz + S * 0.22)
      break
    }

    // ── Tower ────────────────────────────────────────────────────────────────
    case 'tower': {
      const scale = (1 + Math.min(nbCount, 3) * 0.15) * (1 + elevation * 0.32)
      const tH = S * 1.40 * scale
      const tR = S * 0.28 * scale
      // main cylinder
      at(cylinder(tR * 0.92, tR, tH, 10), getMat(0x888078), h + tH * 0.5)
      // battlements: 6 merlons
      const nMer = 6
      for (let i = 0; i < nMer; i++) {
        const ma = (i / nMer) * Math.PI * 2
        const mx = cx + Math.cos(ma) * tR * 0.9
        const mz = cz + Math.sin(ma) * tR * 0.9
        place(box(tR * 0.38, S * 0.15 * scale, tR * 0.28), getMat(0x7a7068), mx, h + tH + S * 0.075 * scale, mz, ma)
      }
      // floor disk
      at(cylinder(tR * 1.06, tR * 1.06, S * 0.06 * scale, 10), getMat(0x7a7068), h + tH * 0.5 * 0.08)
      // optional conical cap at high elevation
      if (elevation >= 3) {
        const cap = place(cone(tR * 0.96, S * 0.50 * scale, 10), getMat(0x5a2810), cx, h + tH + S * 0.06 * scale, cz)
        void cap
      }
      // arrow slit windows
      for (let i = 0; i < 3; i++) {
        const wa = (i / 3) * Math.PI * 2
        const wx = cx + Math.cos(wa) * tR * 0.98
        const wz = cz + Math.sin(wa) * tR * 0.98
        place(box(tR * 0.12, S * 0.22 * scale, S * 0.04), getMat(0x181410), wx, h + tH * 0.55, wz, wa)
      }
      break
    }

    // ── Ruins ────────────────────────────────────────────────────────────────
    case 'ruins': {
      const rng2 = cellRng(col + 3, row + 7)
      // partial wall chunks
      const nChunks = 2 + Math.floor(rng() * 3)
      for (let i = 0; i < nChunks; i++) {
        const chW = S * (0.20 + rng() * 0.30)
        const chH = S * (0.22 + rng() * 0.40)
        const chD = S * (0.14 + rng() * 0.18)
        const ox  = (rng() - 0.5) * S * 0.68
        const oz  = (rng() - 0.5) * S * 0.68
        place(box(chW, chH, chD), getMat(0x706858), cx + ox, h + chH * 0.5, cz + oz, rng() * 0.6)
      }
      // rubble dodecahedrons
      const nRubble = 3 + Math.floor(rng2() * 4)
      for (let i = 0; i < nRubble; i++) {
        const rr = S * (0.04 + rng2() * 0.07)
        const ox = (rng2() - 0.5) * S * 0.80
        const oz = (rng2() - 0.5) * S * 0.80
        place(dodeca(rr), getMat(0x686058), cx + ox, h + rr * 0.7, cz + oz, rng2() * Math.PI * 2)
      }
      break
    }

    // ── Campfire ─────────────────────────────────────────────────────────────
    case 'campfire': {
      // stone ring
      const nStones = 6
      for (let i = 0; i < nStones; i++) {
        const sa = (i / nStones) * Math.PI * 2
        const sr = S * 0.22
        place(dodeca(S * 0.055), getMat(0x706858),
          cx + Math.cos(sa) * sr, h + S * 0.04, cz + Math.sin(sa) * sr, rng() * Math.PI * 2)
      }
      // crossed logs
      place(cylinder(S * 0.038, S * 0.050, S * 0.40, 5), getMat(0x6a3810), cx, h + S * 0.028, cz, 0)
      place(cylinder(S * 0.038, S * 0.050, S * 0.40, 5), getMat(0x6a3810), cx, h + S * 0.028, cz, Math.PI * 0.5)
      // flame layers
      place(cone(S * 0.10, S * 0.22, 7), getMat(0xff4400, 0xff2200, 0.7), cx, h + S * 0.11, cz, rng() * Math.PI * 2)
      place(cone(S * 0.07, S * 0.18, 6), getMat(0xff8800, 0xff6600, 0.8), cx, h + S * 0.20, cz, rng() * Math.PI * 2)
      place(cone(S * 0.04, S * 0.12, 5), getMat(0xffee00, 0xffcc00, 0.9), cx, h + S * 0.27, cz, rng() * Math.PI * 2)
      break
    }

    // ── Tent ────────────────────────────────────────────────────────────────
    case 'tent': {
      const tCol = [0x8a6040, 0x5a7840, 0x7a5030, 0x404860][Math.floor(rng() * 4)]
      const tH = S * 0.62
      const tR = S * 0.44
      const tent = place(cone(tR, tH, 3), getMat(tCol), cx, h + tH * 0.5, cz, Math.PI / 6 + rng() * 0.4)
      void tent
      // door opening (darker triangle)
      place(box(S * 0.16, S * 0.24, S * 0.02), getMat(0x201810), cx, h + S * 0.12, cz - tR * 0.85)
      // stake pegs
      for (let i = 0; i < 3; i++) {
        const pa = (i / 3) * Math.PI * 2
        const pd = tR * 0.90
        place(cylinder(S * 0.018, S * 0.022, S * 0.10, 4), getMat(0x8a6030),
          cx + Math.cos(pa) * pd, h + S * 0.05, cz + Math.sin(pa) * pd, rng() * 0.3)
      }
      break
    }

    // ── Grave ────────────────────────────────────────────────────────────────
    case 'grave': {
      // ground slab
      place(box(S * 0.42, S * 0.04, S * 0.62), getMat(0x706858), cx, h + S * 0.02, cz)
      // headstone
      place(box(S * 0.30, S * 0.42, S * 0.06), getMat(0x888278), cx, h + S * 0.21, cz - S * 0.24)
      // rounded top arc
      const arc = place(cylinder(S * 0.155, S * 0.155, S * 0.06, 8), getMat(0x888278), cx, h + S * 0.42 + S * 0.03, cz - S * 0.24)
      void arc
      // cross
      place(box(S * 0.06, S * 0.22, S * 0.04), getMat(0xa09888), cx, h + S * 0.24, cz - S * 0.24)
      place(box(S * 0.18, S * 0.06, S * 0.04), getMat(0xa09888), cx, h + S * 0.34, cz - S * 0.24)
      break
    }

    // ── Lantern ──────────────────────────────────────────────────────────────
    case 'lantern': {
      // pole
      at(cylinder(S * 0.025, S * 0.03, S * 0.68, 5), getMat(0x4a4840), h + S * 0.34)
      // arm
      place(box(S * 0.18, S * 0.025, S * 0.025), getMat(0x4a4840), cx + S * 0.09, h + S * 0.62, cz)
      // lantern box
      place(box(S * 0.14, S * 0.16, S * 0.14), getMat(0x4a4840), cx + S * 0.18, h + S * 0.58, cz)
      // glowing inner
      place(box(S * 0.09, S * 0.11, S * 0.09), getMat(0xffee88, 0xffcc44, 1.0), cx + S * 0.18, h + S * 0.58, cz)
      // pyramid cap
      const lCap = place(cone(S * 0.10, S * 0.10, 4), getMat(0x4a4840), cx + S * 0.18, h + S * 0.69, cz)
      lCap.rotation.y = Math.PI / 4
      // base plate
      place(box(S * 0.06, S * 0.04, S * 0.06), getMat(0x5a5850), cx, h + S * 0.02, cz)
      break
    }

    // ── Cart ─────────────────────────────────────────────────────────────────
    case 'cart': {
      const rotY = rng() * Math.PI * 2
      // bed
      const bed = place(box(S * 0.70, S * 0.08, S * 0.40), getMat(0x9c7040), cx, h + S * 0.22, cz, rotY)
      void bed
      // sides
      place(box(S * 0.70, S * 0.18, S * 0.04), getMat(0x8a6030), cx, h + S * 0.31, cz + Math.cos(rotY) * S * 0.22, rotY)
      place(box(S * 0.70, S * 0.18, S * 0.04), getMat(0x8a6030), cx, h + S * 0.31, cz - Math.cos(rotY) * S * 0.22, rotY)
      // wheels
      for (const side of [-0.30, 0.30]) {
        for (const fwBw of [-0.24, 0.24]) {
          const wx = cx + Math.cos(rotY + Math.PI * 0.5) * side * S
          const wz = cz + Math.sin(rotY + Math.PI * 0.5) * side * S
          const wheel = place(
            new THREE.TorusGeometry(S * 0.14, S * 0.028, 6, 14),
            getMat(0x6a4020), wx, h + S * 0.14, wz + fwBw * S * 0.5)
          wheel.rotation.y = rotY
        }
      }
      // handle pole
      place(cylinder(S * 0.02, S * 0.02, S * 0.40, 4), getMat(0x8a6030), cx + Math.cos(rotY) * S * 0.45, h + S * 0.18, cz + Math.sin(rotY) * S * 0.20, rotY + Math.PI * 0.5)
      break
    }

    // ── Cauldron ─────────────────────────────────────────────────────────────
    case 'cauldron': {
      // 3 legs
      for (let i = 0; i < 3; i++) {
        const la = (i / 3) * Math.PI * 2
        place(cylinder(S * 0.025, S * 0.03, S * 0.22, 4), getMat(0x303030),
          cx + Math.cos(la) * S * 0.16, h + S * 0.11, cz + Math.sin(la) * S * 0.16, la)
      }
      // body
      const body = place(cylinder(S * 0.22, S * 0.18, S * 0.30, 10), getMat(0x282828), cx, h + S * 0.22, cz)
      void body
      // rim
      at(cylinder(S * 0.24, S * 0.22, S * 0.04, 10), getMat(0x383838), h + S * 0.37)
      // liquid surface
      at(cylinder(S * 0.21, S * 0.21, S * 0.03, 10), getMat(0x226644, 0x44ff88, 0.5), h + S * 0.355)
      // bubbles
      for (let i = 0; i < 4; i++) {
        const ba = rng() * Math.PI * 2
        const bd = S * rng() * 0.14
        place(sphere(S * (0.018 + rng() * 0.014), 5, 3), getMat(0x44ee88, 0x22ff66, 0.6),
          cx + Math.cos(ba) * bd, h + S * 0.38, cz + Math.sin(ba) * bd)
      }
      break
    }

    // ── Statue ───────────────────────────────────────────────────────────────
    case 'statue': {
      // pedestal
      at(box(S * 0.32, S * 0.20, S * 0.32), getMat(0xd0ccc8), h + S * 0.10)
      // torso
      at(cylinder(S * 0.10, S * 0.13, S * 0.38, 8), getMat(0xc8c4c0), h + S * 0.39)
      // head
      at(sphere(S * 0.12, 8, 6), getMat(0xd4d0cc), h + S * 0.66)
      // arms
      const armAng = rng() * Math.PI * 2
      for (const side of [-1, 1]) {
        const armX = cx + side * S * 0.18
        const arm = place(cylinder(S * 0.040, S * 0.050, S * 0.28, 6), getMat(0xc8c4c0), armX, h + S * 0.48, cz)
        arm.rotation.z = side * 0.55
        arm.rotation.y = armAng
      }
      break
    }

    // ── Props (unchanged) ─────────────────────────────────────────────────────
    case 'chest': {
      at(box(S * 0.52, S * 0.32, S * 0.40), getMat(0x8a5c1c), h + S * 0.16)
      at(box(S * 0.56, S * 0.12, S * 0.44), getMat(0xa06820), h + S * 0.36)
      at(box(S * 0.56, S * 0.04, S * 0.06), getMat(0xd4a820), h + S * 0.32)
      break
    }
    case 'barrel': {
      at(cylinder(S*0.20, S*0.22, S*0.42, 10), getMat(0x7a4e1c), h + S*0.21)
      for (const hy of [0.10, 0.21, 0.32])
        at(cylinder(S*0.225, S*0.225, S*0.04, 10), getMat(0x4a3010), h + S*hy)
      break
    }
    case 'torch': {
      at(cylinder(S*0.03, S*0.03, S*0.55, 5), getMat(0x7a5030), h + S*0.27)
      at(cone(S*0.07, S*0.14, 6), getMat(0xff6600, 0xff4400, 0.6), h + S*0.62)
      at(cone(S*0.04, S*0.10, 6), getMat(0xffcc00, 0xffaa00, 0.8), h + S*0.66)
      break
    }
    case 'sign': {
      at(cylinder(S*0.035, S*0.035, S*0.5, 5), getMat(0x8a5c28), h + S*0.25)
      at(box(S*0.40, S*0.22, S*0.06), getMat(0xb07838), h + S*0.52)
      break
    }
    case 'well': {
      at(cylinder(S*0.32, S*0.32, S*0.06, 12), getMat(0x909088), h + S*0.03)
      at(cylinder(S*0.32, S*0.30, S*0.28, 12), getMat(0x888480), h + S*0.17)
      at(box(S*0.72, S*0.06, S*0.06), getMat(0x7a5028), h + S*0.38)
      at(cylinder(S*0.06, S*0.08, S*0.12, 6), getMat(0x706030), h + S*0.32)
      break
    }
    case 'fence': {
      at(box(S*0.92, S*0.05, S*0.06), getMat(0xb07838), h + S*0.22)
      at(box(S*0.92, S*0.05, S*0.06), getMat(0xb07838), h + S*0.34)
      for (const px of [-0.38, 0, 0.38]) {
        place(cylinder(S*0.04, S*0.04, S*0.42, 4), getMat(0x9a6828),
          cx + px * S, h + S*0.21, cz)
      }
      break
    }
    case 'pillar': {
      at(cylinder(S*0.18, S*0.22, S*0.96, 8), getMat(0xd0ccc8), h + S*0.48)
      at(cylinder(S*0.24, S*0.18, S*0.10, 8), getMat(0xdedad6), h + S*0.99)
      break
    }
    default: break
  }
}

// ── Water surface with chamfered land-adjacent corners ────────────────────────
// lN/lS/lE/lW = true when that cardinal neighbor is land (or out of bounds).
// Corners where BOTH adjacent cardinals are land get a diagonal chamfer,
// which makes water bodies look naturally rounded instead of grid-square.

function makeWaterSurface(lN: boolean, lS: boolean, lE: boolean, lW: boolean, S: number): THREE.ShapeGeometry {
  const h  = S * 0.5
  const ch = S * 0.40   // rounding radius — how far from corner the curve starts

  const sw = lS && lW   // south-west corner is land → round it
  const se = lS && lE
  const ne = lN && lE
  const nw = lN && lW

  // Trace CCW polygon in shape's local XY.
  // After mesh.rotation.x = -PI/2: local X → world X, local Y → world −Z (North).
  // So local (−h, −h) = SW in world; (+h, −h) = SE; (+h, +h) = NE; (−h, +h) = NW.
  // quadraticCurveTo(cpX, cpY, endX, endY) — control point at the sharp corner gives a
  // smooth inward curve that looks naturally rounded.
  const shape = new THREE.Shape()

  if (sw) shape.moveTo(-h + ch, -h); else shape.moveTo(-h, -h)

  // bottom edge → east, then SE corner
  if (se) { shape.lineTo(h - ch, -h); shape.quadraticCurveTo(h, -h, h, -h + ch) }
  else       shape.lineTo(h, -h)

  // right edge → north, then NE corner
  if (ne) { shape.lineTo(h, h - ch); shape.quadraticCurveTo(h, h, h - ch, h) }
  else       shape.lineTo(h, h)

  // top edge → west, then NW corner
  if (nw) { shape.lineTo(-h + ch, h); shape.quadraticCurveTo(-h, h, -h, h - ch) }
  else       shape.lineTo(-h, h)

  // left edge → south, then SW corner (ends exactly at moveTo so auto-close is a no-op)
  if (sw) { shape.lineTo(-h, -h + ch); shape.quadraticCurveTo(-h, -h, -h + ch, -h) }
  else       shape.lineTo(-h, -h)

  return new THREE.ShapeGeometry(shape, 12)
}

// ── House-wall top cap (parapet ledge) ────────────────────────────────────────

function addWallCap(scene: THREE.Scene, cx: number, cz: number, S: number, wallTop: number) {
  // Thin ledge slightly wider than the wall to give a parapet look
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(S * 1.02, S * 0.06, S * 1.02),
    getMat(0xc8b880)
  )
  cap.position.set(cx, wallTop + S * 0.03, cz)
  cap.castShadow = true
  scene.add(cap)
}

// ── GLTF model system ──────────────────────────────────────────────────────────
// CC0 sources: KayKit (GitHub), Kenney.nl, Quaternius (via poly.pizza CDN)
// Drop additional .glb files in /public/models/creatures/ and add entries below.

// Label → GLB path.
// Humanoids/undead: KayKit (polished RPG style)
// Beasts/monsters: Quaternius (best free coverage for non-humanoid shapes)
// Missing entries fall back to procedural geometry.
const CREATURE_MODEL_PATHS: Record<string, string> = {
  // ── Bosses (Quaternius) ────────────────────────────────
  DR: '/models/creatures/dragon.glb',
  DV: '/models/creatures/dragon_evolved.glb',  // forced green via MODEL_MATERIAL_OVERRIDES
  // ── Beasts (Quaternius) ────────────────────────────────
  WF: '/models/creatures/wolf.glb',
  WL: '/models/creatures/werewolf_sb.glb',     // Sketchfab: stylized-nightmarish-werewolf
  // ── Goblins / Orcs (Quaternius / Sketchfab) ───────────
  GB: '/models/creatures/goblin_sf.glb',       // Sketchfab: goblin-low-poly (Deep Rock Labs)
  GC: '/models/creatures/goblin_sf.glb',       // cap goblin — bigger via HEIGHTS
  KB: '/models/creatures/goblin.glb',          // kobold fallback — Quaternius
  OR: '/models/creatures/orc_sf.glb',          // Sketchfab: low-poly-orc (Riltariki)
  OC: '/models/creatures/orc_sf.glb',          // orc captain — bigger via HEIGHTS
  // ── Giants (Quaternius) ────────────────────────────────
  GI: '/models/creatures/giant.glb',
  TR: '/models/creatures/yeti.glb',
  // ── Undead (KayKit + Sketchfab) ───────────────────────
  SK: '/models/creatures/skeleton.glb',
  LI: '/models/creatures/lich.glb',
  ZM: '/models/creatures/zombie_sf.glb',       // Sketchfab: dark-fantasy-zombie-v1
  GH: '/models/creatures/ghost_sf.glb',        // Sketchfab: haunting-ghost-lvl-1-3
  VA: '/models/creatures/vampire_sf.glb',      // Sketchfab: vampire-rigged-3d
  // ── Dark casters (Sketchfab) ──────────────────────────
  CU: '/models/creatures/cultist_sf.glb',      // Sketchfab: cultist (DJMaesen/Blood remake)
  FM: '/models/creatures/cultist_sf.glb',      // fanatic same shape
  // ── Humanoids (KayKit) ────────────────────────────────
  KN: '/models/creatures/knight.glb',
  GD: '/models/creatures/adventurer.glb',      // guard — Quaternius adventurer
  MG: '/models/creatures/mage_npc.glb',
  RG: '/models/creatures/rogue_npc.glb',
  BB: '/models/creatures/barbarian.glb',
  BN: '/models/creatures/rogue_npc.glb',       // bandit shares rogue shape
  BC: '/models/creatures/barbarian.glb',       // bandit captain — heavy fighter
}
const PLAYER_MODEL_PATH = '/models/creatures/player.glb'

// Y-axis rotation — Quaternius FBX2glTF models face +Z, need π to face camera.
// KayKit models already face camera correctly (no rotation needed).
const CREATURE_MODEL_ROT: Record<string, number> = {
  // Quaternius FBX2glTF — face +Z, need π
  DR: Math.PI, DV: Math.PI,
  WF: Math.PI, KB: Math.PI,
  GI: Math.PI, TR: Math.PI,
  GD: Math.PI,
  // KayKit — already face camera, no rotation needed
  // Sketchfab models — start at 0, tune per model after visual test
  // (add Math.PI here for any that face away from camera)
}

// Target rendered height (world-units)
const CREATURE_HEIGHTS: Record<string, number> = {
  DR: 1.30, DV: 1.40,
  WF: 0.56, WL: 0.92,
  GB: 0.58, GC: 0.74, KB: 0.50,
  OR: 0.82, OC: 1.00,
  GI: 1.20, TR: 1.10,
  SK: 0.82, ZM: 0.82, GH: 0.76, LI: 0.92, VA: 0.88,
  CU: 0.80, FM: 0.80,
  KN: 0.86, GD: 0.82, MG: 0.82, RG: 0.78, BB: 0.88, BN: 0.78, BC: 0.86,
}

type CacheEntry = THREE.Group | 'loading' | null  // null = failed / not found

// Per-URL material overrides — only for models whose embedded colors are wrong.
// Meshes cycle through the array: [0] body, [1] accent, [2] horns/details.
const MODEL_MATERIAL_OVERRIDES: Record<string, THREE.MeshPhongMaterial[]> = {
  // dragon_evolved.glb has reddish-brown PBR baseColorFactor — force green for Green Dragon
  '/models/creatures/dragon_evolved.glb': [
    new THREE.MeshPhongMaterial({ color: 0x1e7a22, shininess: 90, specular: 0x224422 }),
    new THREE.MeshPhongMaterial({ color: 0x0d4810, shininess: 60 }),
    new THREE.MeshPhongMaterial({ color: 0x2a1a08, shininess: 70, specular: 0x332211 }),
  ],
}

let _gltfLoader: GLTFLoader | null = null
const _modelCache = new Map<string, CacheEntry>()
const _modelCallbacks = new Set<() => void>()

function _loader(): GLTFLoader {
  if (!_gltfLoader) _gltfLoader = new GLTFLoader()
  return _gltfLoader
}

function loadModel(url: string) {
  if (_modelCache.has(url)) return
  _modelCache.set(url, 'loading')
  _loader().load(
    url,
    gltf => {
      const grp = gltf.scene
      const overrideMats = MODEL_MATERIAL_OVERRIDES[url] ?? null

      let meshIdx = 0
      grp.traverse(c => {
        const mesh = c as THREE.Mesh
        if (!mesh.isMesh) return
        mesh.castShadow = true
        mesh.receiveShadow = true
        if (overrideMats) {
          mesh.material = overrideMats[meshIdx % overrideMats.length]
          meshIdx++
        } else {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          mats.forEach(m => {
            if (!m) return
            m.side = THREE.DoubleSide
            m.depthWrite = true
            m.needsUpdate = true
          })
        }
      })
      _modelCache.set(url, grp)
      _modelCallbacks.forEach(cb => cb())
    },
    undefined,
    () => _modelCache.set(url, null),  // 404 / load error — uses geometric fallback
  )
}

function getModel(url: string): THREE.Group | null {
  const v = _modelCache.get(url)
  return (v && v !== 'loading') ? v as THREE.Group : null
}

// Scale model to targetH, feet at y=0, XZ-centered.
// SkeletonUtils.clone() is required for models with SkinnedMesh (armature/bones) —
// the standard .clone() leaves all clones sharing the original skeleton, breaking poses.
function fitModel(template: THREE.Group, targetH: number, rotY = 0): THREE.Group {
  const clone = skeletonClone(template) as THREE.Group
  clone.position.set(0, 0, 0)
  clone.rotation.set(0, rotY, 0)
  clone.scale.set(1, 1, 1)
  clone.updateMatrixWorld(true)

  const box1 = new THREE.Box3().setFromObject(clone)
  const h1   = box1.getSize(new THREE.Vector3()).y
  const sc   = targetH / Math.max(h1, 0.001)
  clone.scale.setScalar(sc)
  clone.updateMatrixWorld(true)  // refresh after scale change

  const box2   = new THREE.Box3().setFromObject(clone)
  const center = box2.getCenter(new THREE.Vector3())
  clone.position.x -= center.x
  clone.position.z -= center.z
  clone.position.y -= box2.min.y  // lift feet to y=0
  return clone
}

// ── Creature token builder ─────────────────────────────────────────────────────

interface AuraMesh { mesh: THREE.Mesh; phase: number; speed: number; baseY: number; kind: 'pulse' | 'orbit' | 'float' }

function toAuraMesh(f: FloatMesh): AuraMesh {
  return { mesh: f.mesh, phase: f.phase, speed: f.speed, baseY: f.baseY, kind: 'float' }
}

// Aura rings drawn on top of the model (GLTF or geometric)
function _addCreatureAuras(
  lbl: string, tok: Token, scene: THREE.Scene,
  cx: number, cz: number, y0: number, s: number, aurasOut: AuraMesh[],
) {
  const ring = (r: number, tube: number, color: number, emissive: number, phase: number, speed = 1.2, kind: AuraMesh['kind'] = 'pulse') => {
    const m = new THREE.Mesh(
      new THREE.TorusGeometry(r, tube, 6, 32),
      new THREE.MeshPhongMaterial({ color, emissive, emissiveIntensity: 0.8, transparent: true, opacity: 0.55 }),
    )
    m.rotation.x = -Math.PI / 2; m.position.set(cx, y0 + s * 0.06, cz); scene.add(m)
    aurasOut.push({ mesh: m, phase, speed, baseY: y0 + s * 0.06, kind })
  }
  if (lbl === 'DR' || lbl === 'DV') {
    const c = lbl === 'DV' ? 0x44ff44 : 0xff6600; const e = lbl === 'DV' ? 0x00cc00 : 0xff3300
    ring(s * 0.44, s * 0.045, c, e, 0.0, 1.8); ring(s * 0.56, s * 0.025, c, e, Math.PI, 1.4)
  } else if (lbl === 'LI') {
    ring(s * 0.42, s * 0.04, 0x9900cc, 0x6600aa, 0.5, 1.0); ring(s * 0.55, s * 0.022, 0xcc66ff, 0x9933cc, 2.1, 0.7)
  } else if (lbl === 'VA') {
    ring(s * 0.40, s * 0.038, 0xcc0000, 0x880000, 1.0, 0.9); ring(s * 0.52, s * 0.018, 0xff2222, 0xaa0000, 2.8, 0.6)
  } else if (lbl === 'TR') {
    ring(s * 0.43, s * 0.028, 0x336600, 0x224400, 2.5, 0.6)
  } else if (lbl === 'ZM') {
    ring(s * 0.38, s * 0.025, 0x446633, 0x334422, 3.0, 0.5)
  } else if (lbl === 'CU' || lbl === 'FM') {
    ring(s * 0.38, s * 0.028, 0x8800aa, 0x550088, 1.8, 0.9)
  } else if (lbl === 'GH') {
    ring(s * 0.38, s * 0.030, 0x88ccff, 0x4488bb, 0.2, 0.8)
  } else if (lbl === 'KN') {
    ring(s * 0.38, s * 0.022, 0xaaaacc, 0x666688, 0.5, 0.6)
  } else if (lbl === 'MG') {
    ring(s * 0.40, s * 0.028, 0x8844ff, 0x5522cc, 1.0, 0.9); ring(s * 0.52, s * 0.016, 0xcc88ff, 0x8844cc, 2.5, 0.6, 'orbit')
  } else if (lbl === 'RG') {
    ring(s * 0.36, s * 0.018, 0x224422, 0x112211, 1.5, 1.1)
  } else if (lbl === 'BB') {
    ring(s * 0.44, s * 0.030, 0xcc4400, 0x882200, 0.8, 0.8)
  } else if (tok.isPlayer) {
    ring(s * 0.38, s * 0.030, 0x2266ff, 0x1144cc, 0.0, 0.7)
  }
}

function buildCreatureToken(
  scene: THREE.Scene,
  tok: Token,
  cx: number,
  cz: number,
  s: number,
  groundY: number,
  aurasOut: AuraMesh[],
) {
  const col = parseInt(tok.color.replace('#', ''), 16)
  const lbl = tok.label.toUpperCase()

  // Helper: simple box
  const box3 = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; scene.add(m); return m
  }
  const cyl3 = (rt: number, rb: number, h: number, seg: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat)
    m.position.set(x, y, z); m.castShadow = true; scene.add(m); return m
  }
  const sph3 = (r: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat)
    m.position.set(x, y, z); m.castShadow = true; scene.add(m); return m
  }
  const tor3 = (r: number, tube: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 28), mat)
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m
  }

  const auraRing = (r: number, tube: number, color: number, emissive: number, x: number, y: number, z: number, phase: number, speed = 1.2, kind: AuraMesh['kind'] = 'pulse') => {
    const m = new THREE.Mesh(
      new THREE.TorusGeometry(r, tube, 6, 32),
      new THREE.MeshPhongMaterial({ color, emissive, emissiveIntensity: 0.8, transparent: true, opacity: 0.55 })
    )
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m)
    aurasOut.push({ mesh: m, phase, speed, baseY: y, kind })
    return m
  }

  const y0 = groundY // tile surface Y

  // ── Base disc ─────────────────────────────────────────────────────────────
  // (drawn first so it appears under everything)
  const discCol = tok.isPlayer ? 0x1a3a6a : 0x3a1010
  cyl3(s * 0.33, s * 0.33, s * 0.06, 18, getMat(discCol), cx, y0 + s * 0.03, cz)

  // ── HP arc ────────────────────────────────────────────────────────────────
  if (tok.hp !== undefined && tok.maxHp) {
    const pct = tok.hp / tok.maxHp
    const hpCol = pct > 0.5 ? 0x22cc44 : pct > 0.25 ? 0xeeaa00 : 0xee2222
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.36, s * 0.022, 6, 28, pct * Math.PI * 2),
      getMat(hpCol)
    )
    arc.rotation.x = -Math.PI / 2; arc.position.set(cx, y0 + s * 0.01, cz); scene.add(arc)
  }

  // ── Try GLTF model ────────────────────────────────────────────────────────
  const modelPath = tok.isPlayer
    ? (tok.modelUrl ?? PLAYER_MODEL_PATH)
    : (tok.modelUrl ?? CREATURE_MODEL_PATHS[lbl])

  if (modelPath) {
    loadModel(modelPath)  // no-op if already loading/cached
    const template = getModel(modelPath)
    if (template) {
      const targetH = (CREATURE_HEIGHTS[lbl] ?? 0.82) * s
      const rotY    = CREATURE_MODEL_ROT[lbl] ?? 0
      const m = fitModel(template, targetH, rotY)
      m.position.x += cx
      m.position.y += y0
      m.position.z += cz
      scene.add(m)
      // Auras are added below after early return
      _addCreatureAuras(lbl, tok, scene, cx, cz, y0, s, aurasOut)
      return
    }
  }

  // ── Geometric fallback (used until .glb file is available) ────────────────

  if (lbl === 'DR' || lbl === 'DV') {
    // Dragon — imposing quadruped, bat wings spread in Z, dorsal spines, claws
    const sc    = 1.15
    const isDV  = lbl === 'DV'
    const baseC = isDV ? 0x1a5a1a : 0x8a1a08
    const darkC = isDV ? 0x0e3010 : 0x4a0606
    const scaleC = isDV ? 0x44cc44 : 0xdd4400
    const bodyMat  = new THREE.MeshPhongMaterial({ color: baseC, shininess: 70, specular: 0x334422 })
    const darkMat  = new THREE.MeshPhongMaterial({ color: darkC, shininess: 50 })
    const scaleMat = new THREE.MeshPhongMaterial({ color: scaleC, shininess: 90, specular: 0x442200 })

    // body (horizontal cylinder along X, head at -X)
    const drBody = new THREE.Mesh(new THREE.CylinderGeometry(s*0.26*sc, s*0.22*sc, s*0.68*sc, 9), bodyMat)
    drBody.position.set(cx, y0+s*0.38*sc, cz); drBody.rotation.z = Math.PI/2; drBody.castShadow = true; scene.add(drBody)
    // haunches / chest
    const drHaunch = new THREE.Mesh(new THREE.SphereGeometry(s*0.24*sc, 9, 7), bodyMat)
    drHaunch.position.set(cx+s*0.30*sc, y0+s*0.42*sc, cz); drHaunch.castShadow = true; scene.add(drHaunch)
    const drChest  = new THREE.Mesh(new THREE.SphereGeometry(s*0.22*sc, 9, 7), bodyMat)
    drChest.position.set(cx-s*0.26*sc, y0+s*0.40*sc, cz); drChest.castShadow = true; scene.add(drChest)
    // neck
    const drNeck = new THREE.Mesh(new THREE.CylinderGeometry(s*0.12*sc, s*0.16*sc, s*0.52*sc, 8), bodyMat)
    drNeck.position.set(cx-s*0.22*sc, y0+s*0.72*sc, cz-s*0.08); drNeck.rotation.z = 0.60; drNeck.castShadow = true; scene.add(drNeck)
    // head + snout
    box3(s*0.34*sc, s*0.26*sc, s*0.38*sc, bodyMat, cx-s*0.50*sc, y0+s*1.02*sc, cz-s*0.10)
    box3(s*0.22*sc, s*0.14*sc, s*0.26*sc, darkMat, cx-s*0.63*sc, y0+s*0.96*sc, cz-s*0.11)
    // nostrils
    const nostM = new THREE.MeshPhongMaterial({ color: 0x1a0000, emissive: isDV ? 0x003300 : 0x220000, emissiveIntensity: 0.9 })
    ;[cz-s*0.20, cz-s*0.04].forEach(nz => {
      const n = new THREE.Mesh(new THREE.SphereGeometry(s*0.026, 5, 4), nostM)
      n.position.set(cx-s*0.74*sc, y0+s*0.94*sc, nz); scene.add(n)
    })
    // horns (back-swept pair)
    const hornMat = new THREE.MeshPhongMaterial({ color: 0x1a1008, shininess: 110, specular: 0x443322 })
    ;[{ hx: -0.44, rz: -0.45 }, { hx: -0.56, rz: 0.45 }].forEach(({ hx, rz }) => {
      const h = new THREE.Mesh(new THREE.ConeGeometry(s*0.05, s*0.30, 5), hornMat)
      h.position.set(cx+hx*s*sc, y0+s*1.22*sc, cz-s*0.07); h.rotation.z = rz; h.rotation.x = -0.30; scene.add(h)
    })
    // dorsal spines along back
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(s*0.034, s*0.16+i*s*0.02, 4), scaleMat)
      sp.position.set(cx - s*0.22*sc + i*s*0.18*sc, y0+s*0.62*sc, cz); scene.add(sp)
    }
    // glowing eyes
    const eyeM = new THREE.MeshPhongMaterial({ color: isDV ? 0x88ff00 : 0xff4400, emissive: isDV ? 0x44cc00 : 0xcc2200, emissiveIntensity: 1.6 })
    ;[cz-s*0.25, cz+s*0.03].forEach(ez => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(s*0.042, 7, 6), eyeM)
      e.position.set(cx-s*0.50*sc, y0+s*1.06*sc, ez); scene.add(e)
    })
    // 4 legs with upper+lower segments and claws
    for (const [lx, lz] of [[cx-s*0.14*sc, cz-s*0.22*sc],[cx-s*0.14*sc, cz+s*0.22*sc],[cx+s*0.25*sc, cz-s*0.22*sc],[cx+s*0.25*sc, cz+s*0.22*sc]] as [number,number][]) {
      const uLeg = new THREE.Mesh(new THREE.CylinderGeometry(s*0.08*sc, s*0.07*sc, s*0.22*sc, 6), darkMat)
      uLeg.position.set(lx, y0+s*0.28*sc, lz); uLeg.castShadow = true; scene.add(uLeg)
      const lLeg = new THREE.Mesh(new THREE.CylinderGeometry(s*0.06*sc, s*0.05*sc, s*0.20*sc, 6), darkMat)
      lLeg.position.set(lx, y0+s*0.10*sc, lz); lLeg.castShadow = true; scene.add(lLeg)
      for (const dz of [-s*0.06, 0, s*0.06]) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(s*0.020, s*0.08, 3), scaleMat)
        claw.position.set(lx-s*0.03, y0+s*0.01, lz+dz); claw.rotation.z = Math.PI; scene.add(claw)
      }
    }
    // tail (2 segments + spike)
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(s*0.10*sc, s*0.07*sc, s*0.44*sc, 6), darkMat)
    t1.position.set(cx+s*0.58*sc, y0+s*0.42*sc, cz); t1.rotation.z = -0.65; t1.castShadow = true; scene.add(t1)
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(s*0.06*sc, s*0.03*sc, s*0.36*sc, 5), darkMat)
    t2.position.set(cx+s*0.90*sc, y0+s*0.72*sc, cz); t2.rotation.z = -1.05; t2.castShadow = true; scene.add(t2)
    const tSpike = new THREE.Mesh(new THREE.ConeGeometry(s*0.06*sc, s*0.20*sc, 4), scaleMat)
    tSpike.position.set(cx+s*1.10*sc, y0+s*0.98*sc, cz); tSpike.rotation.z = -Math.PI/2; scene.add(tSpike)

    // BAT WINGS — flat BoxGeometry panels spreading outward in ±Z
    // sign=-1 → left wing (-Z), sign=+1 → right wing (+Z)
    // rotation.x = sign*angle droops the far edge downward for that wing
    const wingC   = isDV ? 0x0e3a0e : 0x3a0504
    const wingMat = new THREE.MeshPhongMaterial({ color: wingC, side: THREE.DoubleSide, transparent: true, opacity: 0.92, shininess: 28 })
    const spineMatW = new THREE.MeshPhongMaterial({ color: isDV ? 0x1a5a1a : 0x661508, shininess: 60 })
    const mkWing = (sign: number) => {
      // inner membrane panel
      const inner = new THREE.Mesh(new THREE.BoxGeometry(s*0.56*sc, s*0.012, s*0.44*sc), wingMat)
      inner.position.set(cx-s*0.04*sc, y0+s*0.72*sc, cz+sign*s*0.22*sc)
      inner.rotation.x = sign*0.38; inner.rotation.y = sign*(-0.18); inner.castShadow = true; scene.add(inner)
      // outer membrane panel
      const outer = new THREE.Mesh(new THREE.BoxGeometry(s*0.46*sc, s*0.012, s*0.40*sc), wingMat)
      outer.position.set(cx+s*0.08*sc, y0+s*0.52*sc, cz+sign*s*0.55*sc)
      outer.rotation.x = sign*0.64; outer.rotation.y = sign*(-0.28); outer.castShadow = true; scene.add(outer)
      // tip panel
      const tip = new THREE.Mesh(new THREE.BoxGeometry(s*0.28*sc, s*0.012, s*0.24*sc), wingMat)
      tip.position.set(cx+s*0.16*sc, y0+s*0.32*sc, cz+sign*s*0.76*sc)
      tip.rotation.x = sign*0.88; tip.rotation.y = sign*(-0.38); tip.castShadow = true; scene.add(tip)
      // 3 finger spines radiating outward
      for (const [ox, oy, oz, rx] of [[-0.10, 0.62, 0.36, 0.32],[0.06, 0.46, 0.56, 0.58],[0.18, 0.30, 0.72, 0.80]] as [number,number,number,number][]) {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(s*0.018, s*0.010, s*0.60*sc, 4), spineMatW)
        sp.position.set(cx+ox*s*sc, y0+oy*s*sc, cz+sign*oz*s*sc); sp.rotation.x = sign*rx; sp.castShadow = true; scene.add(sp)
      }
    }
    mkWing(-1); mkWing(1)
    // aura
    const aC = isDV ? 0x44ff44 : 0xff6600; const aE = isDV ? 0x00cc00 : 0xff3300
    auraRing(s*0.52, s*0.048, aC, aE, cx, y0+s*0.06, cz, 0.0, 1.8, 'pulse')
    auraRing(s*0.68, s*0.026, aC, aE, cx, y0+s*0.10, cz, Math.PI, 1.4, 'pulse')

  } else if (lbl === 'LI') {
    // Lich — deep-violet robe, ancient skull, floating gold crown, soul-fire staff
    const robeMat = new THREE.MeshPhongMaterial({ color: 0x1a0044, shininess: 30, specular: 0x220055 })
    const boneMat = new THREE.MeshPhongMaterial({ color: 0xe8dfc8, shininess: 15 })
    const glowBlu = new THREE.MeshPhongMaterial({ color: 0x44aaff, emissive: 0x0055cc, emissiveIntensity: 1.4 })
    // robe (wider at base)
    cyl3(s*0.18, s*0.28, s*0.56, 8, robeMat, cx, y0+s*0.40, cz)
    box3(s*0.32, s*0.06, s*0.28, robeMat, cx, y0+s*0.14, cz)   // robe hem flare
    // torso visible above robe (dark ribbed)
    box3(s*0.20, s*0.18, s*0.12, new THREE.MeshPhongMaterial({ color: 0x110022, shininess: 10 }), cx, y0+s*0.59, cz)
    // skull
    sph3(s*0.155, boneMat, cx, y0+s*0.78, cz)
    // jaw
    box3(s*0.16, s*0.056, s*0.10, boneMat, cx, y0+s*0.65, cz+s*0.04)
    // eye sockets
    sph3(s*0.038, glowBlu, cx-s*0.062, y0+s*0.80, cz-s*0.09)
    sph3(s*0.038, glowBlu, cx+s*0.062, y0+s*0.80, cz-s*0.09)
    // crown (floating, animates)
    const crown = new THREE.Mesh(new THREE.TorusGeometry(s*0.13, s*0.028, 6, 14),
      new THREE.MeshPhongMaterial({ color: 0xddbb00, emissive: 0x886600, emissiveIntensity: 0.6, shininess: 120 }))
    crown.rotation.x = -Math.PI*0.18; crown.position.set(cx, y0+s*0.93, cz); scene.add(crown)
    aurasOut.push({ mesh: crown, phase: 0, speed: 0.8, baseY: y0+s*0.93, kind: 'float' })
    // crown points
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      const cpt = new THREE.Mesh(new THREE.ConeGeometry(s*0.018, s*0.058, 4),
        new THREE.MeshPhongMaterial({ color: 0xddbb00, emissive: 0x886600, emissiveIntensity: 0.5 }))
      cpt.position.set(cx + Math.cos(a)*s*0.13, y0+s*0.96, cz + Math.sin(a)*s*0.13); scene.add(cpt)
    }
    // staff
    cyl3(s*0.025, s*0.025, s*1.02, 6, new THREE.MeshPhongMaterial({ color: 0x5a3a10, shininess: 20 }), cx-s*0.22, y0+s*0.52, cz)
    // orb at staff top
    const sOrb = sph3(s*0.088, new THREE.MeshPhongMaterial({ color: 0x9955ff, emissive: 0x6622cc, emissiveIntensity: 1.3, shininess: 80 }), cx-s*0.22, y0+s*1.06, cz)
    aurasOut.push({ mesh: sOrb, phase: Math.PI*0.5, speed: 1.1, baseY: y0+s*1.06, kind: 'float' })
    // skeletal arms
    box3(s*0.06, s*0.32, s*0.06, boneMat, cx-s*0.22, y0+s*0.54, cz)
    box3(s*0.06, s*0.32, s*0.06, boneMat, cx+s*0.22, y0+s*0.54, cz)
    // auras
    auraRing(s*0.44, s*0.042, 0xaa00ee, 0x6600aa, cx, y0+s*0.05, cz, 0.5, 1.1, 'pulse')
    auraRing(s*0.58, s*0.022, 0xdd88ff, 0x9933cc, cx, y0+s*0.09, cz, 2.1, 0.75, 'orbit')

  } else if (lbl === 'VA') {
    // Vampire — pale nobleman, dramatic swept cape, crimson eyes
    const skinM = new THREE.MeshPhongMaterial({ color: 0xddc8b8, shininess: 40 })
    const suitM = new THREE.MeshPhongMaterial({ color: 0x0d0508, shininess: 25, specular: 0x220011 })
    const capeM = new THREE.MeshPhongMaterial({ color: 0x2a0004, side: THREE.DoubleSide, shininess: 10 })
    const eyeVM = new THREE.MeshPhongMaterial({ color: 0xff1111, emissive: 0xcc0000, emissiveIntensity: 1.6 })
    // legs
    box3(s*0.09, s*0.30, s*0.09, suitM, cx-s*0.08, y0+s*0.17, cz)
    box3(s*0.09, s*0.30, s*0.09, suitM, cx+s*0.08, y0+s*0.17, cz)
    // torso (slim)
    cyl3(s*0.13, s*0.15, s*0.44, 8, suitM, cx, y0+s*0.32+s*0.15, cz)
    // cape (two large panels swept back)
    const cL = new THREE.Mesh(new THREE.BoxGeometry(s*0.04, s*0.52, s*0.44), capeM)
    cL.position.set(cx-s*0.20, y0+s*0.42, cz+s*0.10); cL.rotation.y = 0.32; cL.castShadow = true; scene.add(cL)
    const cR = new THREE.Mesh(new THREE.BoxGeometry(s*0.04, s*0.52, s*0.44), capeM)
    cR.position.set(cx+s*0.20, y0+s*0.42, cz+s*0.10); cR.rotation.y = -0.32; cR.castShadow = true; scene.add(cR)
    // collar (white)
    box3(s*0.26, s*0.06, s*0.08, new THREE.MeshPhongMaterial({ color: 0xeee8e0 }), cx, y0+s*0.61, cz-s*0.04)
    // head
    sph3(s*0.148, skinM, cx, y0+s*0.76, cz)
    // slicked-back hair
    const hairM = new THREE.MeshPhongMaterial({ color: 0x0d0808, shininess: 60 })
    box3(s*0.18, s*0.10, s*0.16, hairM, cx, y0+s*0.83, cz+s*0.06)
    // crimson eyes
    sph3(s*0.034, eyeVM, cx-s*0.052, y0+s*0.765, cz-s*0.11)
    sph3(s*0.034, eyeVM, cx+s*0.052, y0+s*0.765, cz-s*0.11)
    // fangs
    const fangM = new THREE.MeshPhongMaterial({ color: 0xf0eee0, shininess: 80 })
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(s*0.014, s*0.048, 3), fangM)
    f1.position.set(cx-s*0.04, y0+s*0.726, cz-s*0.13); f1.rotation.z = Math.PI; scene.add(f1)
    const f2 = new THREE.Mesh(new THREE.ConeGeometry(s*0.014, s*0.048, 3), fangM)
    f2.position.set(cx+s*0.04, y0+s*0.726, cz-s*0.13); f2.rotation.z = Math.PI; scene.add(f2)
    // arms alongside cape
    box3(s*0.08, s*0.36, s*0.08, suitM, cx-s*0.22, y0+s*0.50, cz-s*0.02)
    box3(s*0.08, s*0.36, s*0.08, suitM, cx+s*0.22, y0+s*0.50, cz-s*0.02)
    auraRing(s*0.42, s*0.040, 0xcc0000, 0x880000, cx, y0+s*0.05, cz, 1.0, 0.9, 'pulse')
    auraRing(s*0.54, s*0.020, 0xff2222, 0xaa0000, cx, y0+s*0.08, cz, 2.8, 0.6, 'orbit')

  } else if (lbl === 'TR') {
    // Troll — hulking mossy brute, hunched, long clawed arms
    const tBaseM = new THREE.MeshPhongMaterial({ color: 0x2e6a28, shininess: 15, specular: 0x112210 })
    const tDarkM = new THREE.MeshPhongMaterial({ color: 0x1a3e16, shininess: 8 })
    const tWartM = new THREE.MeshPhongMaterial({ color: 0x1c4818, shininess: 5 })
    // lower body / legs
    box3(s*0.16, s*0.28, s*0.16, tDarkM, cx-s*0.12, y0+s*0.18, cz)
    box3(s*0.16, s*0.28, s*0.16, tDarkM, cx+s*0.12, y0+s*0.18, cz)
    // torso (hunched — shift forward)
    const tTorso = cyl3(s*0.28, s*0.34, s*0.58, 8, tBaseM, cx, y0+s*0.46, cz)
    tTorso.rotation.z = 0.15
    // belly bump
    sph3(s*0.24, tBaseM, cx-s*0.06, y0+s*0.48, cz-s*0.08)
    // head (small, sunk between shoulders)
    sph3(s*0.17, tBaseM, cx-s*0.10, y0+s*0.83, cz-s*0.05)
    // brow ridge
    box3(s*0.24, s*0.06, s*0.10, tDarkM, cx-s*0.10, y0+s*0.90, cz-s*0.10)
    // small yellow eyes
    sph3(s*0.030, new THREE.MeshPhongMaterial({ color: 0xeebb00, emissive: 0xaa8800, emissiveIntensity: 0.8 }), cx-s*0.16, y0+s*0.85, cz-s*0.14)
    sph3(s*0.030, new THREE.MeshPhongMaterial({ color: 0xeebb00, emissive: 0xaa8800, emissiveIntensity: 0.8 }), cx-s*0.04, y0+s*0.85, cz-s*0.14)
    // long arms (reach down)
    const aL = box3(s*0.12, s*0.48, s*0.12, tBaseM, cx-s*0.36, y0+s*0.44, cz)
    aL.rotation.z = 0.22
    const aR = box3(s*0.12, s*0.48, s*0.12, tBaseM, cx+s*0.36, y0+s*0.44, cz)
    aR.rotation.z = -0.22
    // warts (small lumps on body)
    for (const [wx, wy, wz] of [[-0.06,0.60,s*0.14],[0.12,0.52,-s*0.14],[0.04,0.40,s*0.16]] as [number,number,number][]) {
      sph3(s*0.044, tWartM, cx+wx*s, y0+wy*s, cz+wz)
    }
    // claws at arm ends
    for (const sign of [-1, 1]) {
      for (const dz of [-s*0.06, 0, s*0.06]) {
        const cl = new THREE.Mesh(new THREE.ConeGeometry(s*0.022, s*0.08, 3), tDarkM)
        cl.position.set(cx + sign*s*0.42, y0+s*0.20, cz+dz); cl.rotation.z = sign * 0.60; scene.add(cl)
      }
    }
    auraRing(s*0.46, s*0.030, 0x44aa00, 0x226600, cx, y0+s*0.04, cz, 2.5, 0.6, 'pulse')

  } else if (lbl === 'GI') {
    // Giant — colossal, primitive club, shaggy fur trim
    const gSkin = new THREE.MeshPhongMaterial({ color: 0xb87a50, shininess: 20, specular: 0x441100 })
    const gFur  = new THREE.MeshPhongMaterial({ color: 0x6a4428, shininess: 5 })
    const gClub = new THREE.MeshPhongMaterial({ color: 0x5a3a18, shininess: 15 })
    // legs
    cyl3(s*0.14, s*0.16, s*0.36, 7, gSkin, cx-s*0.14, y0+s*0.22, cz)
    cyl3(s*0.14, s*0.16, s*0.36, 7, gSkin, cx+s*0.14, y0+s*0.22, cz)
    // torso (barrel chest)
    cyl3(s*0.30, s*0.36, s*0.64, 9, gSkin, cx, y0+s*0.52+s*0.18, cz)
    // fur belt/loincloth
    box3(s*0.52, s*0.12, s*0.20, gFur, cx, y0+s*0.44, cz)
    // shoulders (huge)
    sph3(s*0.20, gSkin, cx-s*0.38, y0+s*0.78, cz)
    sph3(s*0.20, gSkin, cx+s*0.38, y0+s*0.78, cz)
    // arms
    cyl3(s*0.13, s*0.16, s*0.52, 7, gSkin, cx-s*0.40, y0+s*0.54, cz)
    cyl3(s*0.13, s*0.16, s*0.52, 7, gSkin, cx+s*0.40, y0+s*0.54, cz)
    // fists
    sph3(s*0.14, gSkin, cx-s*0.40, y0+s*0.26, cz)
    sph3(s*0.14, gSkin, cx+s*0.40, y0+s*0.26, cz)
    // head
    sph3(s*0.22, gSkin, cx, y0+s*1.04, cz)
    // brow + small deep-set eyes
    box3(s*0.28, s*0.07, s*0.14, gFur, cx, y0+s*1.08, cz-s*0.12)
    sph3(s*0.036, new THREE.MeshPhongMaterial({ color: 0x220800, emissive: 0x110400, emissiveIntensity: 0.5 }), cx-s*0.08, y0+s*1.04, cz-s*0.17)
    sph3(s*0.036, new THREE.MeshPhongMaterial({ color: 0x220800, emissive: 0x110400, emissiveIntensity: 0.5 }), cx+s*0.08, y0+s*1.04, cz-s*0.17)
    // club (primitive, held in right hand)
    cyl3(s*0.035, s*0.035, s*0.72, 6, gClub, cx+s*0.42, y0+s*0.68, cz-s*0.10)
    cyl3(s*0.085, s*0.055, s*0.22, 7, gClub, cx+s*0.42, y0+s*1.06, cz-s*0.10)
    auraRing(s*0.50, s*0.032, 0xcc7722, 0x885500, cx, y0+s*0.04, cz, 1.2, 0.5, 'pulse')

  } else if (lbl === 'SK') {
    // Skeleton — articulated bones, glowing green soul-fire eyes, held blade
    const bMat = new THREE.MeshPhongMaterial({ color: 0xe0d8b8, shininess: 18, specular: 0x443322 })
    const darkB = new THREE.MeshPhongMaterial({ color: 0xa89878, shininess: 10 })
    // pelvis / lower spine
    cyl3(s*0.08, s*0.10, s*0.24, 6, bMat, cx, y0+s*0.16, cz)
    // hip bones (two side bumps)
    sph3(s*0.060, bMat, cx-s*0.10, y0+s*0.20, cz); sph3(s*0.060, bMat, cx+s*0.10, y0+s*0.20, cz)
    // upper spine
    cyl3(s*0.055, s*0.070, s*0.26, 6, bMat, cx, y0+s*0.36, cz)
    // rib cage (flat box + individual ribs)
    box3(s*0.24, s*0.26, s*0.11, darkB, cx, y0+s*0.47, cz)
    for (let r = 0; r < 3; r++) {
      const ry = y0+s*(0.36+r*0.072)
      box3(s*0.24, s*0.016, s*0.10, bMat, cx, ry, cz)
    }
    // collar bones
    box3(s*0.32, s*0.018, s*0.06, bMat, cx, y0+s*0.64, cz)
    // skull
    sph3(s*0.140, bMat, cx, y0+s*0.76, cz)
    // glowing eyes
    const skEye = new THREE.MeshPhongMaterial({ color: 0x00ff55, emissive: 0x00cc44, emissiveIntensity: 1.8 })
    sph3(s*0.036, skEye, cx-s*0.052, y0+s*0.77, cz-s*0.10)
    sph3(s*0.036, skEye, cx+s*0.052, y0+s*0.77, cz-s*0.10)
    // jaw (slightly open)
    box3(s*0.14, s*0.046, s*0.09, bMat, cx, y0+s*0.64, cz+s*0.04)
    // arms (thin bone cylinders)
    const skArm = (sign: number) => {
      cyl3(s*0.038, s*0.044, s*0.28, 5, bMat, cx+sign*s*0.20, y0+s*0.52, cz)
      cyl3(s*0.032, s*0.038, s*0.24, 5, bMat, cx+sign*s*0.20, y0+s*0.30, cz)
      sph3(s*0.048, bMat, cx+sign*s*0.20, y0+s*0.38, cz) // elbow knob
    }
    skArm(-1); skArm(1)
    // legs
    cyl3(s*0.040, s*0.046, s*0.26, 5, bMat, cx-s*0.08, y0+s*0.14, cz)
    cyl3(s*0.040, s*0.046, s*0.26, 5, bMat, cx+s*0.08, y0+s*0.14, cz)
    // held sword (old rusted)
    const swordM = new THREE.MeshPhongMaterial({ color: 0x886644, shininess: 35, specular: 0x332211 })
    cyl3(s*0.018, s*0.018, s*0.42, 4, swordM, cx-s*0.20, y0+s*0.52, cz-s*0.10)
    box3(s*0.16, s*0.016, s*0.04, swordM, cx-s*0.20, y0+s*0.46, cz-s*0.10)  // guard
    auraRing(s*0.40, s*0.032, 0x00dd44, 0x00aa33, cx, y0+s*0.04, cz, 0.8, 0.9, 'pulse')
    auraRing(s*0.52, s*0.018, 0x88ffaa, 0x44cc77, cx, y0+s*0.08, cz, 3.0, 0.6, 'orbit')

  } else if (lbl === 'ZM') {
    // Zombie — rotting, hunched, one arm outstretched, decay aura
    const zSkin = new THREE.MeshPhongMaterial({ color: 0x6a8a5a, shininess: 5, specular: 0x223322 })
    const zDark = new THREE.MeshPhongMaterial({ color: 0x3a5230, shininess: 3 })
    const zWound = new THREE.MeshPhongMaterial({ color: 0x8a3a2a, emissive: 0x441a10, emissiveIntensity: 0.4 })
    // legs (stiff)
    box3(s*0.10, s*0.26, s*0.10, zDark, cx-s*0.09, y0+s*0.16, cz)
    box3(s*0.10, s*0.26, s*0.10, zDark, cx+s*0.09, y0+s*0.16, cz)
    // torso (hunched forward)
    const zBody = cyl3(s*0.14, s*0.18, s*0.42, 8, zSkin, cx, y0+s*0.44, cz)
    zBody.rotation.z = 0.28
    // wound marks on torso
    box3(s*0.06, s*0.10, s*0.08, zWound, cx-s*0.04, y0+s*0.48, cz-s*0.10)
    // head (tilted)
    const zHead = sph3(s*0.148, zSkin, cx-s*0.06, y0+s*0.72, cz)
    zHead.rotation.z = 0.35
    // white dead eyes
    sph3(s*0.032, new THREE.MeshPhongMaterial({ color: 0xeeeee0, emissive: 0x888880, emissiveIntensity: 0.3 }), cx-s*0.11, y0+s*0.73, cz-s*0.10)
    sph3(s*0.032, new THREE.MeshPhongMaterial({ color: 0xeeeee0, emissive: 0x888880, emissiveIntensity: 0.3 }), cx-s*0.02, y0+s*0.73, cz-s*0.10)
    // good arm (down)
    box3(s*0.09, s*0.32, s*0.09, zSkin, cx+s*0.22, y0+s*0.50, cz)
    // outstretched rotting arm
    const zArm = box3(s*0.08, s*0.08, s*0.34, zDark, cx-s*0.14, y0+s*0.58, cz-s*0.22)
    zArm.rotation.x = -0.72; zArm.rotation.z = 0.40
    // dangling hand
    sph3(s*0.060, zSkin, cx-s*0.16, y0+s*0.46, cz-s*0.40)
    auraRing(s*0.38, s*0.028, 0x55aa44, 0x336633, cx, y0+s*0.04, cz, 3.0, 0.55, 'pulse')

  } else if (lbl === 'WF' || lbl === 'WL') {
    // Wolf — proper quadruped: horizontal body, 4 legs, canine head + snout, ears, tail
    const wMat   = getMat(col)
    const darkW  = getMat(Math.max(0, col - 0x181818))
    const bellyM = getMat(Math.min(0xffffff, col + 0x202020))

    // horizontal barrel body
    const wBody = new THREE.Mesh(new THREE.CylinderGeometry(s*0.17, s*0.14, s*0.58, 8), wMat)
    wBody.position.set(cx, y0 + s*0.30, cz); wBody.rotation.z = Math.PI/2; wBody.castShadow = true; scene.add(wBody)
    // chest sphere
    const chest = new THREE.Mesh(new THREE.SphereGeometry(s*0.18, 8, 6), bellyM)
    chest.position.set(cx - s*0.22, y0 + s*0.30, cz); chest.castShadow = true; scene.add(chest)
    // haunch sphere
    const haunch = new THREE.Mesh(new THREE.SphereGeometry(s*0.16, 8, 6), wMat)
    haunch.position.set(cx + s*0.22, y0 + s*0.30, cz); haunch.castShadow = true; scene.add(haunch)
    // neck — angled forward+up
    const wNeck = new THREE.Mesh(new THREE.CylinderGeometry(s*0.085, s*0.11, s*0.26, 7), wMat)
    wNeck.position.set(cx - s*0.32, y0 + s*0.48, cz); wNeck.rotation.z = 0.72; wNeck.castShadow = true; scene.add(wNeck)
    // head box
    const wHead = new THREE.Mesh(new THREE.BoxGeometry(s*0.24, s*0.20, s*0.24), wMat)
    wHead.position.set(cx - s*0.46, y0 + s*0.60, cz); wHead.castShadow = true; scene.add(wHead)
    // snout
    const snout = new THREE.Mesh(new THREE.BoxGeometry(s*0.18, s*0.12, s*0.18), darkW)
    snout.position.set(cx - s*0.59, y0 + s*0.54, cz); snout.castShadow = true; scene.add(snout)
    // nose tip
    const nose = new THREE.Mesh(new THREE.SphereGeometry(s*0.05, 6, 5), getMat(0x1a0808))
    nose.position.set(cx - s*0.68, y0 + s*0.53, cz); scene.add(nose)
    // pointed ears
    const earM = darkW
    const we1 = new THREE.Mesh(new THREE.ConeGeometry(s*0.055, s*0.14, 4), earM)
    we1.position.set(cx - s*0.40, y0 + s*0.74, cz - s*0.09); we1.rotation.z = -0.25; scene.add(we1)
    const we2 = new THREE.Mesh(new THREE.ConeGeometry(s*0.055, s*0.14, 4), earM)
    we2.position.set(cx - s*0.40, y0 + s*0.74, cz + s*0.09); we2.rotation.z = 0.25; scene.add(we2)
    // 4 legs
    for (const [lx, lz] of [[cx-s*0.20, cz-s*0.14],[cx-s*0.20, cz+s*0.14],[cx+s*0.20, cz-s*0.14],[cx+s*0.20, cz+s*0.14]]) {
      const wleg = new THREE.Mesh(new THREE.CylinderGeometry(s*0.05, s*0.04, s*0.30, 5), darkW)
      wleg.position.set(lx as number, y0 + s*0.15, lz as number); wleg.castShadow = true; scene.add(wleg)
    }
    // tail arching up over back
    const wTail1 = new THREE.Mesh(new THREE.CylinderGeometry(s*0.06, s*0.04, s*0.30, 5), wMat)
    wTail1.position.set(cx + s*0.36, y0 + s*0.40, cz); wTail1.rotation.z = -0.80; wTail1.castShadow = true; scene.add(wTail1)
    const wTail2 = new THREE.Mesh(new THREE.CylinderGeometry(s*0.035, s*0.018, s*0.24, 5), bellyM)
    wTail2.position.set(cx + s*0.54, y0 + s*0.60, cz); wTail2.rotation.z = -1.30; wTail2.castShadow = true; scene.add(wTail2)

  } else if (lbl === 'GB' || lbl === 'GC' || lbl === 'KB') {
    // Goblin / Kobold — wiry, oversized head, huge pointy ears, beady eyes, dagger
    const isKB   = lbl === 'KB'
    const gBase  = new THREE.MeshPhongMaterial({ color: isKB ? 0x8a5a2a : 0x4a7a2a, shininess: 20 })
    const gDark  = new THREE.MeshPhongMaterial({ color: isKB ? 0x5a3810 : 0x2a5015, shininess: 10 })
    const gEyeM  = new THREE.MeshPhongMaterial({ color: 0xffee00, emissive: 0xcc9900, emissiveIntensity: 1.0 })
    // short legs
    box3(s*0.072, s*0.20, s*0.072, gDark, cx-s*0.07, y0+s*0.13, cz)
    box3(s*0.072, s*0.20, s*0.072, gDark, cx+s*0.07, y0+s*0.13, cz)
    // compact body
    cyl3(s*0.10, s*0.13, s*0.26, 7, gBase, cx, y0+s*0.32, cz)
    // arms
    box3(s*0.068, s*0.24, s*0.068, gBase, cx-s*0.17, y0+s*0.30, cz)
    box3(s*0.068, s*0.24, s*0.068, gBase, cx+s*0.17, y0+s*0.30, cz)
    // oversized head
    sph3(s*0.145, gBase, cx, y0+s*0.58, cz)
    // enormous pointy ears
    for (const sign of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(s*0.048, s*0.16, 4), gDark)
      ear.position.set(cx+sign*s*0.16, y0+s*0.62, cz+s*0.04); ear.rotation.z = sign*(-0.55); scene.add(ear)
    }
    // beady yellow eyes
    sph3(s*0.030, gEyeM, cx-s*0.050, y0+s*0.590, cz-s*0.11)
    sph3(s*0.030, gEyeM, cx+s*0.050, y0+s*0.590, cz-s*0.11)
    // big nose
    sph3(s*0.036, gDark, cx, y0+s*0.566, cz-s*0.130)
    // dagger (held up)
    const dagM = new THREE.MeshPhongMaterial({ color: 0xaaaaaa, shininess: 80, specular: 0x888888 })
    cyl3(s*0.016, s*0.016, s*0.28, 4, dagM, cx+s*0.18, y0+s*0.46, cz-s*0.08)
    box3(s*0.10, s*0.012, s*0.04, dagM, cx+s*0.18, y0+s*0.40, cz-s*0.08)  // guard
    if (lbl === 'GC') {
      // goblin captain has a small shield
      box3(s*0.14, s*0.18, s*0.04, new THREE.MeshPhongMaterial({ color: 0x774422, shininess: 20 }), cx-s*0.20, y0+s*0.42, cz-s*0.06)
    }
    auraRing(s*0.34, s*0.024, isKB ? 0xdd7700 : 0x55aa22, isKB ? 0xaa4400 : 0x337711, cx, y0+s*0.04, cz, 1.5, 0.8, 'pulse')

  } else if (lbl === 'OR' || lbl === 'OC') {
    // Orc — stocky green brute, prominent tusks, battle-worn
    const oBase = new THREE.MeshPhongMaterial({ color: 0x3a7a2a, shininess: 22, specular: 0x112210 })
    const oDark = new THREE.MeshPhongMaterial({ color: 0x224a18, shininess: 12 })
    const oTusk = new THREE.MeshPhongMaterial({ color: 0xeedd88, shininess: 40 })
    const oArmr = new THREE.MeshPhongMaterial({ color: 0x5a4a30, shininess: 35, specular: 0x332211 })
    // legs
    cyl3(s*0.11, s*0.13, s*0.28, 7, oDark, cx-s*0.12, y0+s*0.18, cz)
    cyl3(s*0.11, s*0.13, s*0.28, 7, oDark, cx+s*0.12, y0+s*0.18, cz)
    // broad torso
    cyl3(s*0.17, s*0.21, s*0.46, 8, oBase, cx, y0+s*0.48, cz)
    // studded leather armor
    box3(s*0.30, s*0.28, s*0.16, oArmr, cx, y0+s*0.56, cz)
    // thick arms
    box3(s*0.11, s*0.38, s*0.11, oBase, cx-s*0.28, y0+s*0.46, cz)
    box3(s*0.11, s*0.38, s*0.11, oBase, cx+s*0.28, y0+s*0.46, cz)
    // head
    sph3(s*0.165, oBase, cx, y0+s*0.76, cz)
    // heavy brow
    box3(s*0.24, s*0.062, s*0.12, oDark, cx, y0+s*0.81, cz-s*0.11)
    // deep-set eyes
    sph3(s*0.028, new THREE.MeshPhongMaterial({ color: 0xdd3300, emissive: 0x881100, emissiveIntensity: 0.6 }), cx-s*0.068, y0+s*0.77, cz-s*0.14)
    sph3(s*0.028, new THREE.MeshPhongMaterial({ color: 0xdd3300, emissive: 0x881100, emissiveIntensity: 0.6 }), cx+s*0.068, y0+s*0.77, cz-s*0.14)
    // tusks (upward-curving lower jaw fangs)
    const mkTusk = (sign: number) => {
      const t = new THREE.Mesh(new THREE.ConeGeometry(s*0.022, s*0.10, 4), oTusk)
      t.position.set(cx+sign*s*0.066, y0+s*0.69, cz-s*0.14); t.rotation.z = sign*(-0.40); t.rotation.x = -0.28; scene.add(t)
    }
    mkTusk(-1); mkTusk(1)
    if (lbl === 'OC') {
      // captain carries a cleaver axe
      cyl3(s*0.030, s*0.030, s*0.56, 5, new THREE.MeshPhongMaterial({ color: 0x5a4020, shininess: 10 }), cx+s*0.30, y0+s*0.52, cz-s*0.10)
      box3(s*0.18, s*0.22, s*0.06, new THREE.MeshPhongMaterial({ color: 0x9a9a9a, shininess: 60, specular: 0x666666 }), cx+s*0.30, y0+s*0.84, cz-s*0.10)
    }
    auraRing(s*0.43, s*0.030, 0x55cc22, 0x337711, cx, y0+s*0.04, cz, 2.2, 0.65, 'pulse')

  } else if (lbl === 'CU' || lbl === 'FM') {
    // Cultist / Fanatic — hooded figure, ritual dagger, orbiting chaos orb
    const cRobe = new THREE.MeshPhongMaterial({ color: 0x1a001a, shininess: 12, specular: 0x110011 })
    const cAcct = new THREE.MeshPhongMaterial({ color: 0x550033, shininess: 35 })
    // robe body
    cyl3(s*0.14, s*0.20, s*0.48, 8, cRobe, cx, y0+s*0.32, cz)
    box3(s*0.28, s*0.06, s*0.24, cRobe, cx, y0+s*0.10, cz)  // robe hem
    // torso detail (red trim)
    box3(s*0.22, s*0.20, s*0.10, new THREE.MeshPhongMaterial({ color: 0x2a0010 }), cx, y0+s*0.52, cz)
    // hood (cone)
    const hood = new THREE.Mesh(new THREE.ConeGeometry(s*0.16, s*0.24, 8), cRobe)
    hood.position.set(cx, y0+s*0.72, cz); scene.add(hood)
    // shadowed face (barely visible)
    sph3(s*0.100, new THREE.MeshPhongMaterial({ color: 0x0d0008, shininess: 5 }), cx, y0+s*0.64, cz)
    // glowing cultist eyes
    sph3(s*0.024, new THREE.MeshPhongMaterial({ color: col, emissive: col, emissiveIntensity: 1.8 }), cx-s*0.038, y0+s*0.645, cz-s*0.08)
    sph3(s*0.024, new THREE.MeshPhongMaterial({ color: col, emissive: col, emissiveIntensity: 1.8 }), cx+s*0.038, y0+s*0.645, cz-s*0.08)
    // arms + ritual dagger
    box3(s*0.08, s*0.30, s*0.08, cRobe, cx-s*0.20, y0+s*0.44, cz)
    const dagCult = box3(s*0.08, s*0.30, s*0.08, cAcct, cx+s*0.20, y0+s*0.50, cz-s*0.06)
    dagCult.rotation.z = -0.30
    cyl3(s*0.018, s*0.018, s*0.28, 4, cAcct, cx+s*0.22, y0+s*0.60, cz-s*0.10)
    // orbiting chaos orb
    const orbM = new THREE.MeshPhongMaterial({ color: col, emissive: col, emissiveIntensity: 1.0, shininess: 60 })
    const orb = sph3(s*0.076, orbM, cx+s*0.30, y0+s*0.64, cz)
    orb.userData.orbitCX = cx; orb.userData.orbitCZ = cz; orb.userData.orbitR = s*0.32
    aurasOut.push({ mesh: orb, phase: 0, speed: 1.5, baseY: y0+s*0.64, kind: 'orbit' })
    auraRing(s*0.40, s*0.030, 0xaa00cc, 0x660088, cx, y0+s*0.05, cz, 1.8, 1.0, 'pulse')
    auraRing(s*0.52, s*0.018, 0xdd44ff, 0x8800cc, cx, y0+s*0.09, cz, 3.5, 0.7, 'orbit')

  } else if (tok.isPlayer) {
    if (tok.appearance) {
      // Full custom character — built by characterRenderer
      const floats: FloatMesh[] = []
      buildPlayerCharacter(scene, tok.appearance, cx, y0, cz, s, floats)
      floats.forEach(f => aurasOut.push(toAuraMesh(f)))
    } else {
      // Generic player fallback (no appearance set yet)
      const pMat = getMat(0x3a6aaa)
      cyl3(s * 0.12, s * 0.16, s * 0.44, 10, pMat, cx, y0 + s * 0.28, cz)
      sph3(s * 0.15, getMat(0xf0d0b0), cx, y0 + s * 0.61, cz)
      box3(s * 0.10, s * 0.36, s * 0.10, pMat, cx - s * 0.24, y0 + s * 0.34, cz)
      box3(s * 0.10, s * 0.36, s * 0.10, pMat, cx + s * 0.24, y0 + s * 0.34, cz)
      const halo = tor3(s * 0.18, s * 0.022, new THREE.MeshPhongMaterial({ color: 0x4488ff, emissive: 0x2255cc, emissiveIntensity: 1.0, transparent: true, opacity: 0.8 }), cx, y0 + s * 0.78, cz)
      aurasOut.push({ mesh: halo, phase: 0, speed: 0.6, baseY: y0 + s * 0.78, kind: 'float' })
      auraRing(s * 0.38, s * 0.030, 0x2266ff, 0x1144cc, cx, y0 + s * 0.04, cz, 0.0, 0.7, 'pulse')
    }

  } else if (lbl === 'GH') {
    // Ghost — translucent white drifting form (fallback; ghost.glb used when available)
    const gMat = new THREE.MeshPhongMaterial({ color: 0xaaddff, emissive: 0x4488cc, emissiveIntensity: 0.8, transparent: true, opacity: 0.62, shininess: 20 })
    cyl3(s*0.10, s*0.18, s*0.50, 8, gMat, cx, y0+s*0.30, cz)
    sph3(s*0.155, gMat, cx, y0+s*0.64, cz)
    // wispy tail
    cyl3(s*0.06, s*0.14, s*0.20, 6, gMat, cx, y0+s*0.08, cz)
    // eyes
    sph3(s*0.030, new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0xaaccff, emissiveIntensity: 1.2 }), cx-s*0.052, y0+s*0.654, cz-s*0.10)
    sph3(s*0.030, new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0xaaccff, emissiveIntensity: 1.2 }), cx+s*0.052, y0+s*0.654, cz-s*0.10)
    // floating aura
    const gHalo = tor3(s*0.16, s*0.018, new THREE.MeshPhongMaterial({ color: 0x88ccff, emissive: 0x4488cc, emissiveIntensity: 1.0, transparent: true, opacity: 0.5 }), cx, y0+s*0.78, cz)
    aurasOut.push({ mesh: gHalo, phase: 0, speed: 0.55, baseY: y0+s*0.78, kind: 'float' })
    auraRing(s*0.38, s*0.032, 0x88ccff, 0x4488bb, cx, y0+s*0.05, cz, 0.2, 0.8, 'pulse')

  } else if (lbl === 'KN') {
    // Knight fallback — armored warrior
    const armorM = new THREE.MeshPhongMaterial({ color: col, shininess: 80, specular: 0x888888 })
    const darkM  = new THREE.MeshPhongMaterial({ color: Math.max(0, col - 0x202020), shininess: 60 })
    cyl3(s*0.11, s*0.14, s*0.30, 7, darkM, cx-s*0.10, y0+s*0.18, cz)
    cyl3(s*0.11, s*0.14, s*0.30, 7, darkM, cx+s*0.10, y0+s*0.18, cz)
    cyl3(s*0.15, s*0.18, s*0.44, 8, armorM, cx, y0+s*0.44, cz)
    box3(s*0.11, s*0.38, s*0.11, armorM, cx-s*0.26, y0+s*0.42, cz)
    box3(s*0.11, s*0.38, s*0.11, armorM, cx+s*0.26, y0+s*0.42, cz)
    sph3(s*0.15, armorM, cx, y0+s*0.74, cz)
    // helmet visor
    box3(s*0.22, s*0.06, s*0.20, darkM, cx, y0+s*0.72, cz-s*0.05)
    box3(s*0.16, s*0.04, s*0.16, getMat(0x111111), cx, y0+s*0.74, cz-s*0.11)
    auraRing(s*0.40, s*0.026, col, col, cx, y0+s*0.04, cz, 0.5, 0.6, 'pulse')

  } else if (lbl === 'MG') {
    // Mage NPC fallback — robed spellcaster
    const robeM = new THREE.MeshPhongMaterial({ color: col, shininess: 25 })
    cyl3(s*0.12, s*0.20, s*0.52, 8, robeM, cx, y0+s*0.34, cz)
    box3(s*0.28, s*0.06, s*0.22, robeM, cx, y0+s*0.10, cz)
    sph3(s*0.145, getMat(0xf0d8c0), cx, y0+s*0.73, cz)
    const hat = new THREE.Mesh(new THREE.ConeGeometry(s*0.16, s*0.30, 7), robeM)
    hat.position.set(cx, y0+s*0.90, cz); scene.add(hat)
    cyl3(s*0.025, s*0.025, s*0.92, 5, getMat(0x4a3010), cx-s*0.22, y0+s*0.50, cz)
    sph3(s*0.076, new THREE.MeshPhongMaterial({ color: 0xaa44ff, emissive: 0x6622cc, emissiveIntensity: 1.2, shininess: 60 }), cx-s*0.22, y0+s*0.98, cz)
    auraRing(s*0.40, s*0.030, col, col, cx, y0+s*0.04, cz, 0.5, 0.8, 'orbit')

  } else if (lbl === 'RG') {
    // Rogue fallback — slim dark-clad figure
    const darkC = new THREE.MeshPhongMaterial({ color: col, shininess: 15 })
    box3(s*0.08, s*0.28, s*0.08, darkC, cx-s*0.08, y0+s*0.17, cz)
    box3(s*0.08, s*0.28, s*0.08, darkC, cx+s*0.08, y0+s*0.17, cz)
    cyl3(s*0.11, s*0.14, s*0.42, 8, darkC, cx, y0+s*0.44, cz)
    box3(s*0.09, s*0.34, s*0.09, darkC, cx-s*0.22, y0+s*0.42, cz)
    box3(s*0.09, s*0.34, s*0.09, darkC, cx+s*0.22, y0+s*0.42, cz)
    sph3(s*0.135, getMat(0xd0b898), cx, y0+s*0.73, cz)
    box3(s*0.18, s*0.06, s*0.14, darkC, cx, y0+s*0.78, cz+s*0.04)  // hood
    auraRing(s*0.36, s*0.020, col, col, cx, y0+s*0.04, cz, 1.0, 1.2, 'pulse')

  } else if (lbl === 'BB') {
    // Barbarian fallback — huge muscular warrior
    const bbM  = new THREE.MeshPhongMaterial({ color: col, shininess: 20 })
    cyl3(s*0.14, s*0.16, s*0.32, 7, bbM, cx-s*0.12, y0+s*0.20, cz)
    cyl3(s*0.14, s*0.16, s*0.32, 7, bbM, cx+s*0.12, y0+s*0.20, cz)
    cyl3(s*0.22, s*0.28, s*0.52, 8, bbM, cx, y0+s*0.54, cz)
    sph3(s*0.18, bbM, cx-s*0.32, y0+s*0.78, cz); sph3(s*0.18, bbM, cx+s*0.32, y0+s*0.78, cz)
    box3(s*0.14, s*0.48, s*0.14, bbM, cx-s*0.34, y0+s*0.54, cz)
    box3(s*0.14, s*0.48, s*0.14, bbM, cx+s*0.34, y0+s*0.54, cz)
    sph3(s*0.175, bbM, cx, y0+s*0.90, cz)
    // horned helm
    const hH = new THREE.Mesh(new THREE.CylinderGeometry(s*0.15, s*0.17, s*0.14, 7), bbM)
    hH.position.set(cx, y0+s*1.00, cz); scene.add(hH)
    const bH1 = new THREE.Mesh(new THREE.ConeGeometry(s*0.04, s*0.18, 4), bbM)
    bH1.position.set(cx-s*0.15, y0+s*1.06, cz); bH1.rotation.z = -0.4; scene.add(bH1)
    const bH2 = new THREE.Mesh(new THREE.ConeGeometry(s*0.04, s*0.18, 4), bbM)
    bH2.position.set(cx+s*0.15, y0+s*1.06, cz); bH2.rotation.z = 0.4; scene.add(bH2)
    auraRing(s*0.44, s*0.030, col, col, cx, y0+s*0.04, cz, 0.8, 0.7, 'pulse')

  } else {
    // Generic humanoid fallback (Gd, Bn, etc.)
    const fMat = getMat(col)
    cyl3(s * 0.12, s * 0.16, s * 0.42, 8, fMat, cx, y0 + s * 0.27, cz)
    sph3(s * 0.14, fMat, cx, y0 + s * 0.58, cz)
    box3(s * 0.10, s * 0.34, s * 0.10, fMat, cx - s * 0.23, y0 + s * 0.32, cz)
    box3(s * 0.10, s * 0.34, s * 0.10, fMat, cx + s * 0.23, y0 + s * 0.32, cz)
  }
}

// ── Main component ─────────────────────────────────────────────────────────────

const S = 1 // 1 world-unit per tile — constant, never driven by the tileSize prop

export interface IsometricMapHandle {
  rotate: (dir: 1 | -1) => void
}

export const IsometricMap = forwardRef<IsometricMapHandle, Props>(function IsometricMap({
  width = 20, height = 15, tileSize: _tileSize = 1,
  cells, tokens, isDM = false,
  onCellClick, onCellDrag,
}: Props, ref) {
  const mountRef   = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef   = useRef<THREE.Scene | null>(null)
  const cameraRef  = useRef<THREE.OrthographicCamera | null>(null)
  const frameRef   = useRef<number>(0)

  // Always-current refs — solve stale-closure problem completely
  const cellsRef       = useRef(cells)
  const tokensRef      = useRef(tokens)
  const dimsRef        = useRef({ width: cells[0]?.length ?? width, height: cells.length })
  const onClickRef     = useRef(onCellClick)
  const onDragRef      = useRef(onCellDrag)
  const isDMRef        = useRef(isDM)
  const waterMeshesRef  = useRef<THREE.Mesh[]>([])
  const lavaMeshesRef   = useRef<THREE.Mesh[]>([])
  const tokenAurasRef   = useRef<AuraMesh[]>([])
  const clockRef        = useRef(new THREE.Clock())

  cellsRef.current  = cells
  tokensRef.current = tokens
  dimsRef.current   = { width: cells[0]?.length ?? width, height: cells.length }
  onClickRef.current  = onCellClick
  onDragRef.current   = onCellDrag
  isDMRef.current     = isDM

  // Camera state — frustum controls zoom for orthographic
  const camRef   = useRef({ azimuth: Math.PI / 4, targetAzimuth: Math.PI / 4, polar: Math.PI / 3.2, frustum: 12, panX: 0, panZ: 0 })
  const ptrRef   = useRef({ down: false, btn: 0, lastX: 0, lastY: 0, startX: 0, startY: 0, dragged: false })
  const activePtrId = useRef<number | null>(null)
  const needRebuildRef = useRef(false)

  // ── Scene build ──────────────────────────────────────────────────────────────

  const buildScene = useCallback(() => {
    const scene = sceneRef.current
    if (!scene) return

    // Dispose old geometries to avoid memory leak
    scene.traverse(obj => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose()
      }
    })
    while (scene.children.length > 0) scene.remove(scene.children[0])

    const c   = cellsRef.current
    const H   = c.length
    const W   = c[0]?.length ?? 0
    const isD = isDMRef.current

    // Lights
    scene.add(new THREE.AmbientLight(0xffeedd, 0.6))

    const sun = new THREE.DirectionalLight(0xfff4e0, 1.0)
    sun.position.set(W * 0.4, W * 0.8, H * 0.3)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    const sc = Math.max(W, H) * 0.6
    sun.shadow.camera.left   = -sc; sun.shadow.camera.right = sc
    sun.shadow.camera.top    =  sc; sun.shadow.camera.bottom = -sc
    sun.shadow.camera.near   = 0.5; sun.shadow.camera.far = W * 4
    scene.add(sun)

    const fill = new THREE.DirectionalLight(0x8899ff, 0.25)
    fill.position.set(-W * 0.3, W * 0.5, -H * 0.3)
    scene.add(fill)

    const offX = -(W * S) / 2
    const offZ = -(H * S) / 2

    waterMeshesRef.current  = []
    lavaMeshesRef.current   = []
    tokenAurasRef.current   = []

    // BFS: compute depth of each water tile from the nearest shore.
    // Shore tiles (adjacent to land or map edge) get depth 1; deeper tiles get higher values.
    const waterDepth: number[][] = Array.from({ length: H }, () => new Array(W).fill(0))
    {
      const q: [number, number][] = []
      for (let r = 0; r < H; r++) {
        for (let co = 0; co < W; co++) {
          if (c[r][co].type !== 'water') continue
          for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
            const nr = r+dr, nc = co+dc
            if (nr<0||nr>=H||nc<0||nc>=W||c[nr][nc].type!=='water') {
              waterDepth[r][co] = 1; q.push([r, co]); break
            }
          }
        }
      }
      for (let qi = 0; qi < q.length; qi++) {
        const [r, co] = q[qi]
        for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
          const nr = r+dr, nc = co+dc
          if (nr>=0&&nr<H&&nc>=0&&nc<W&&c[nr][nc].type==='water'&&waterDepth[nr][nc]===0) {
            waterDepth[nr][nc] = waterDepth[r][co] + 1
            q.push([nr, nc])
          }
        }
      }
    }

    for (let row = 0; row < H; row++) {
      for (let col = 0; col < W; col++) {
        const cell = c[row][col]
        const cfg  = TILE_CFG[cell.type] ?? TILE_CFG['grass']
        const cx   = col * S + S * 0.5 + offX
        const cz   = row * S + S * 0.5 + offZ

        // ── Water: depth-colored base + chamfered rounded surface ────────
        if (cell.type === 'water') {
          // Which cardinal neighbors are land (or map edge)?
          const lN = row === 0     || c[row-1][col].type !== 'water'
          const lS = row === H - 1 || c[row+1][col].type !== 'water'
          const lE = col === W - 1 || c[row][col+1].type !== 'water'
          const lW = col === 0     || c[row][col-1].type !== 'water'
          const isShore = lN || lS || lE || lW

          // Depth-based color: shallow (1) = bright, deep (4+) = navy
          const d = waterDepth[row][col] || 1
          const depthColor = d <= 1 ? 0x58c8f0 : d === 2 ? 0x1888d8 : d === 3 ? 0x0850a0 : 0x053070

          // Depth base box — top at S*0.06, safely below surface at S*0.077
          const depthBox = new THREE.Mesh(
            new THREE.BoxGeometry(S * 1.001, S * 0.06, S * 1.001),
            getMat(depthColor)
          )
          depthBox.position.set(cx, S * 0.03, cz)
          scene.add(depthBox)

          // Surface: chamfered where water meets land, square where fully surrounded
          const surfGeo = makeWaterSurface(lN, lS, lE, lW, S)
          const surf = new THREE.Mesh(surfGeo, getWaterMat())
          surf.rotation.x = -Math.PI / 2
          surf.position.set(cx, S * 0.077, cz)
          surf.userData.waterPhase = (col * 1.7 + row * 2.3) % (Math.PI * 2)
          scene.add(surf)
          waterMeshesRef.current.push(surf)

          // Subtle foam overlay only on shoreline tiles
          if (isShore) {
            const foam = new THREE.Mesh(
              makeWaterSurface(lN, lS, lE, lW, S),
              new THREE.MeshLambertMaterial({ color: 0xc8e8ff, transparent: true, opacity: 0.18 })
            )
            foam.rotation.x = -Math.PI / 2
            foam.position.set(cx, S * 0.082, cz)
            scene.add(foam)
          }

          continue  // skip generic tile processing
        }

        // ── Lava: depth-colored base + animated glowing surface ───────────
        if (cell.type === 'lava') {
          const lavaBase = new THREE.Mesh(
            new THREE.BoxGeometry(S * 1.001, S * 0.06, S * 1.001),
            getMat(0x5a0000)
          )
          lavaBase.position.set(cx, S * 0.03, cz)
          scene.add(lavaBase)

          const lavaGeo = makeWaterSurface(false, false, false, false, S)
          const lavaSurf = new THREE.Mesh(lavaGeo,
            new THREE.MeshPhongMaterial({
              color: 0xff5500, emissive: 0xff2200, emissiveIntensity: 0.6,
              specular: 0xff8800, shininess: 60, transparent: true, opacity: 0.92,
            })
          )
          lavaSurf.rotation.x = -Math.PI / 2
          lavaSurf.position.set(cx, S * 0.077, cz)
          lavaSurf.userData.lavaPhase = (col * 1.3 + row * 1.9) % (Math.PI * 2)
          scene.add(lavaSurf)
          lavaMeshesRef.current.push(lavaSurf)
          continue
        }

        // ── Generic tile ───────────────────────────────────────────────────
        const th = cfg.height * S

        // Nature tiles show the terrain they sit on, not their own placeholder color
        const groundCfg = (NATURE_TILES.has(cell.type) && cell.ground && TILE_CFG[cell.ground])
          ? TILE_CFG[cell.ground]
          : cfg

        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(S * 0.97, th, S * 0.97),
          getMat(groundCfg.color, groundCfg.emissive ?? 0, groundCfg.emissiveIntensity ?? 0)
        )
        mesh.position.set(cx, th * 0.5, cz)
        mesh.receiveShadow = true
        mesh.castShadow = true
        scene.add(mesh)

        // Wavy shore bank: N thin flat strips extending from land into the water tile.
        // bankH is kept just above the water surface so strips look like natural
        // shallow ground at waterline — not raised walls. Depth varies per strip
        // via a 3-octave seeded wave to give organic, irregular edges.
        if (FLAT_TILES.has(cell.type)) {
          const bankMat = getMat(cfg.color, cfg.emissive ?? 0, cfg.emissiveIntensity ?? 0)
          const bankH   = S * 0.11   // barely above water surface (S*0.077) — thin, natural

          for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]] as const) {
            const nr = row+dr, nc = col+dc
            if (nr>=0 && nr<H && nc>=0 && nc<W && c[nr][nc].type === 'water') {
              const rngB  = cellRng(col * 6271 + dr * 1009 + 3, row * 7919 + dc * 1013 + 5)
              const baseD = S * 0.22
              const A1 = baseD * 0.42, f1 = 1.0 + rngB() * 2.0, ph1 = rngB() * Math.PI * 2
              const A2 = baseD * 0.24, f2 = 4.0 + rngB() * 3.0, ph2 = rngB() * Math.PI * 2
              const A3 = baseD * 0.16, f3 = 8.0 + rngB() * 5.0, ph3 = rngB() * Math.PI * 2
              const N   = 8

              for (let i = 0; i < N; i++) {
                const t    = (i + 0.5) / N
                const wave = A1 * Math.sin(t * Math.PI * f1 + ph1)
                           + A2 * Math.sin(t * Math.PI * f2 + ph2)
                           + A3 * Math.sin(t * Math.PI * f3 + ph3)
                const depth = Math.max(S * 0.04, baseD + wave)

                let bank: THREE.Mesh
                if (dr !== 0) {
                  bank = new THREE.Mesh(
                    new THREE.BoxGeometry(S / N * 1.05, bankH, depth), bankMat)
                  bank.position.set(
                    cx - S * 0.5 + t * S, bankH * 0.5,
                    cz + dr * (S * 0.5 + depth * 0.5))
                } else {
                  bank = new THREE.Mesh(
                    new THREE.BoxGeometry(depth, bankH, S / N * 1.05), bankMat)
                  bank.position.set(
                    cx + dc * (S * 0.5 + depth * 0.5), bankH * 0.5,
                    cz - S * 0.5 + t * S)
                }
                bank.receiveShadow = true
                scene.add(bank)
              }
            }
          }
        }

        if (!FLAT_TILES.has(cell.type) && !WALL_TILES.has(cell.type)) {
          const nb = NATURE_TILES.has(cell.type) ? countNeighbors(c, row, col, cell.type) : 0
          addObject(scene, cell.type, cx, cz, S, th, nb, col, row, c, cell.elevation)
        }
        if (cell.type === 'house-wall') addWallCap(scene, cx, cz, S, th)

        if (cell.foggy) {
          const fogMesh = new THREE.Mesh(
            new THREE.BoxGeometry(S * 0.97, S * 0.8, S * 0.97),
            new THREE.MeshLambertMaterial({ color: 0x1a1830, transparent: true, opacity: 0.82 })
          )
          fogMesh.position.set(cx, th + S * 0.4, cz)
          scene.add(fogMesh)
        }
      }
    }

    // Tokens — creature-specific 3D models with animated auras
    for (const tok of tokensRef.current) {
      if (tok.x < 0 || tok.y < 0 || tok.y >= H || tok.x >= W) continue
      const tcx  = tok.x * S + S * 0.5 + offX
      const tcz  = tok.y * S + S * 0.5 + offZ
      const cell = c[tok.y]?.[tok.x]
      const base = cell ? (TILE_CFG[cell.type]?.height ?? 0.15) * S : 0
      buildCreatureToken(scene, tok, tcx, tcz, S, base, tokenAurasRef.current)
    }
  }, [])

  // ── Camera helpers ────────────────────────────────────────────────────────────

  function rotate45(dir: 1 | -1) {
    camRef.current.targetAzimuth += dir * (Math.PI / 4)
  }

  useImperativeHandle(ref, () => ({ rotate: rotate45 }))

  function applyCamera(cam: THREE.OrthographicCamera, el: HTMLElement) {
    const { azimuth, polar, frustum, panX, panZ } = camRef.current
    const dist = frustum * 3.2
    cam.position.set(
      dist * Math.sin(polar) * Math.sin(azimuth) + panX,
      dist * Math.cos(polar),
      dist * Math.sin(polar) * Math.cos(azimuth) + panZ
    )
    cam.lookAt(panX, 0, panZ)
    const a = el.clientWidth / el.clientHeight
    cam.left = -frustum * a; cam.right = frustum * a
    cam.top = frustum; cam.bottom = -frustum
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()  // keep matrixWorld in sync so pickCell rays are always correct
  }

  // ── Setup (runs once) ────────────────────────────────────────────────────────

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const elW = el.clientWidth  || 800
    const elH = el.clientHeight || 600

    // Initial frustum: show ~14 tiles in the shorter dimension
    const W = dimsRef.current.width, H = dimsRef.current.height
    camRef.current.frustum = Math.min(W, H) * 0.5

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(elW, elH)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.setClearColor(0x1a1410)
    el.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Scene
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x1a1410, 0.012)
    sceneRef.current = scene

    // Camera
    const a = elW / elH
    const f = camRef.current.frustum
    const cam = new THREE.OrthographicCamera(-f*a, f*a, f, -f, 0.1, Math.max(W,H)*50)
    cameraRef.current = cam
    applyCamera(cam, el)

    buildScene()

    // Preload all creature GLTF models; rebuild scene when any finishes loading
    const onModelLoad = () => { needRebuildRef.current = true }
    _modelCallbacks.add(onModelLoad)
    const modelUrls = [...new Set([...Object.values(CREATURE_MODEL_PATHS), PLAYER_MODEL_PATH])]
    modelUrls.forEach(loadModel)

    // Render loop
    let running = true
    const tick = () => {
      if (!running) return
      frameRef.current = requestAnimationFrame(tick)
      if (needRebuildRef.current) { needRebuildRef.current = false; buildScene() }

      // Smooth azimuth rotation (Q/E buttons lerp toward targetAzimuth)
      const rotDiff = camRef.current.targetAzimuth - camRef.current.azimuth
      if (Math.abs(rotDiff) > 0.001) {
        camRef.current.azimuth += rotDiff * 0.14
        applyCamera(cam, el)
      }

      // Animate water: single shared material, very subtle shimmer only (no Y jitter)
      const t = clockRef.current.getElapsedTime()
      if (waterMeshesRef.current.length > 0) {
        const mat = waterMeshesRef.current[0].material as THREE.MeshPhongMaterial
        mat.opacity = 0.88 + Math.sin(t * 0.7) * 0.02
      }
      // Animate token auras (pulse opacity/emissive, orbit, float)
      for (const a of tokenAurasRef.current) {
        const phase = t * a.speed + a.phase
        const mat = a.mesh.material as THREE.MeshPhongMaterial
        if (a.kind === 'pulse') {
          mat.emissiveIntensity = 0.55 + Math.sin(phase) * 0.35
          mat.opacity           = 0.40 + Math.sin(phase * 0.7) * 0.15
        } else if (a.kind === 'orbit') {
          const ocx = a.mesh.userData.orbitCX as number
          const ocz = a.mesh.userData.orbitCZ as number
          const or  = a.mesh.userData.orbitR  as number
          if (ocx !== undefined) {
            a.mesh.position.x = ocx + Math.cos(phase) * or
            a.mesh.position.z = ocz + Math.sin(phase) * or
            a.mesh.position.y = a.baseY + Math.sin(phase * 1.3) * 0.05
          }
          mat.emissiveIntensity = 0.7 + Math.sin(phase) * 0.3
        } else if (a.kind === 'float') {
          a.mesh.position.y = a.baseY + Math.sin(phase) * 0.04
          mat.emissiveIntensity = 0.6 + Math.sin(phase * 1.2) * 0.4
        }
      }

      // Animate lava: pulse emissive intensity per-mesh with per-tile phase offset
      for (const m of lavaMeshesRef.current) {
        const mat = m.material as THREE.MeshPhongMaterial
        mat.emissiveIntensity = 0.5 + Math.sin(t * 1.4 + (m.userData.lavaPhase as number)) * 0.25
      }

      renderer.render(scene, cam)
    }
    tick()

    // Resize
    const ro = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight)
      applyCamera(cam, el)
    })
    ro.observe(el)

    // ── Controls ────────────────────────────────────────────────────────────────
    // Scroll → zoom (scale frustum)
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      camRef.current.frustum = Math.max(1.5, Math.min(60, camRef.current.frustum * (e.deltaY > 0 ? 1.09 : 0.91)))
      applyCamera(cam, el)
    }

    const resetPtr = () => {
      ptrRef.current.down = false
      activePtrId.current = null
    }

    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault()
      if (activePtrId.current !== null) return
      activePtrId.current = e.pointerId
      el.setPointerCapture(e.pointerId)
      ptrRef.current = { down: true, btn: e.button, lastX: e.clientX, lastY: e.clientY, startX: e.clientX, startY: e.clientY, dragged: false }
    }

    const onPointerMove = (e: PointerEvent) => {
      // Guard: wrong pointer, state not down, or button already released
      if (!ptrRef.current.down || e.pointerId !== activePtrId.current || e.buttons === 0) return
      const dx = e.clientX - ptrRef.current.lastX
      const dy = e.clientY - ptrRef.current.lastY
      ptrRef.current.lastX = e.clientX
      ptrRef.current.lastY = e.clientY

      const btn = ptrRef.current.btn
      const pan   = btn === 1 || (btn === 0 && (e.shiftKey || e.ctrlKey))
      const orbit = btn === 2 || (btn === 1 && e.altKey)

      if (orbit) {
        const newAz = camRef.current.azimuth - dx * 0.006
        camRef.current.azimuth = newAz
        camRef.current.targetAzimuth = newAz
        camRef.current.polar = Math.max(0.2, Math.min(Math.PI * 0.45, camRef.current.polar - dy * 0.006))
        applyCamera(cam, el)
      } else if (pan) {
        const speed = camRef.current.frustum / (el.clientHeight * 0.5)
        const az = camRef.current.azimuth
        const wx = (Math.cos(az) * dx + Math.sin(az) * dy) * speed
        const wz = (-Math.sin(az) * dx + Math.cos(az) * dy) * speed
        camRef.current.panX -= wx
        camRef.current.panZ -= wz
        applyCamera(cam, el)
      } else if (btn === 0 && (e.buttons & 1)) {
        const dist = Math.hypot(e.clientX - ptrRef.current.startX, e.clientY - ptrRef.current.startY)
        if (dist > 4) {
          ptrRef.current.dragged = true
          const hit = pickCell(e, cam, el, dimsRef.current)
          if (hit) onDragRef.current?.(hit.x, hit.y)
        }
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activePtrId.current) return
      try { el.releasePointerCapture(e.pointerId) } catch {}
      if (ptrRef.current.down && ptrRef.current.btn === 0 && !ptrRef.current.dragged && !e.shiftKey && !e.ctrlKey) {
        const hit = pickCell(e, cam, el, dimsRef.current)
        if (hit) onClickRef.current?.(hit.x, hit.y)
      }
      resetPtr()
    }

    // Clean up stuck state when capture is lost (e.g. pointer left window while held)
    const onLostCapture = (e: PointerEvent) => {
      if (e.pointerId === activePtrId.current) resetPtr()
    }
    const onPointerCancel = (e: PointerEvent) => {
      if (e.pointerId === activePtrId.current) resetPtr()
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key.toLowerCase() === 'q') rotate45(-1)
      if (e.key.toLowerCase() === 'e') rotate45(1)
    }

    el.addEventListener('wheel',              onWheel,        { passive: false })
    el.addEventListener('pointerdown',        onPointerDown,  { passive: false })
    el.addEventListener('pointermove',        onPointerMove,  { passive: false })
    el.addEventListener('pointerup',          onPointerUp)
    el.addEventListener('pointercancel',      onPointerCancel)
    el.addEventListener('lostpointercapture', onLostCapture)
    el.addEventListener('contextmenu',        e => e.preventDefault())
    window.addEventListener('keydown',        onKeyDown)

    return () => {
      running = false
      cancelAnimationFrame(frameRef.current)
      ro.disconnect()
      renderer.dispose()
      window.removeEventListener('keydown', onKeyDown)
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
      _modelCallbacks.delete(onModelLoad)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Signal rebuild when cells/tokens change — done in the render loop to avoid
  // calling buildScene inside a React render (causes flicker)
  useEffect(() => {
    needRebuildRef.current = true
  }, [cells, tokens])

  return (
    <div ref={mountRef} className="w-full h-full"
      style={{ cursor: 'crosshair', touchAction: 'none' }} />
  )
})

// ── Ray → cell hit detection ───────────────────────────────────────────────────

function pickCell(
  e: PointerEvent,
  cam: THREE.OrthographicCamera,
  el: HTMLElement,
  dims: { width: number; height: number },
): { x: number; y: number } | null {
  const rect = el.getBoundingClientRect()
  const ndcX = ((e.clientX - rect.left) / rect.width)  * 2 - 1
  const ndcY = -((e.clientY - rect.top)  / rect.height) * 2 + 1

  const ray = new THREE.Raycaster()
  ray.setFromCamera(new THREE.Vector2(ndcX, ndcY), cam)

  // Intersect the ground plane at Y = 0.13 (grass tile top surface with S=1)
  const plane  = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.13)
  const target = new THREE.Vector3()
  if (!ray.ray.intersectPlane(plane, target)) return null

  // Map is centered: tile(col, row) center = (col + 0.5 - W/2, _, row + 0.5 - H/2)
  const col = Math.floor(target.x + dims.width  / 2)
  const row = Math.floor(target.z + dims.height / 2)
  if (col < 0 || col >= dims.width || row < 0 || row >= dims.height) return null
  return { x: col, y: row }
}
