import * as THREE from 'three'
import type { CharacterAppearance } from './character'
import { RACE_INFO } from './character'

export interface FloatMesh { mesh: THREE.Mesh; baseY: number; speed: number; phase: number }

// ── Material helpers ───────────────────────────────────────────────────────────

function lam(color: number) {
  return new THREE.MeshLambertMaterial({ color })
}
function phong(color: number, shine = 40, specular = 0x666666, emissive = 0, ei = 0) {
  return new THREE.MeshPhongMaterial({ color, shininess: shine, specular, emissive, emissiveIntensity: ei })
}
function glowMat(color: number, strength = 0.9) {
  return new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: strength, shininess: 60 })
}

// ── buildPlayerCharacter ───────────────────────────────────────────────────────

export function buildPlayerCharacter(
  scene: THREE.Scene,
  app: CharacterAppearance,
  cx: number,
  y0: number,
  cz: number,
  s: number,
  floatMeshes?: FloatMesh[],
) {
  const hx = (c: string) => parseInt(c.replace('#', ''), 16)

  const skinC  = hx(app.skinColor)
  const hairC  = hx(app.hairColor)
  const eyeC   = hx(app.eyeColor)
  const primC  = hx(app.primaryColor)
  const secC   = hx(app.secondaryColor)

  const skinMat  = phong(skinC, 12, 0x222222)
  const hairMat  = lam(hairC)
  const eyeMat   = glowMat(eyeC, 0.25)
  const armorMat = phong(primC, 55, 0x999999)   // shiny metal/cloth
  const trimMat  = phong(secC,  40, 0x777777)
  const leatherMat = phong(primC, 18, 0x333333) // matte leather

  const ri = RACE_INFO[app.race]
  const hs = ri.heightScale
  const ws = ri.widthScale

  // body type scales
  const bwm: Record<string, number> = { slim: 0.87, average: 1.0, muscular: 1.16, stout: 1.22 }
  const bwFactor = bwm[app.bodyType ?? 'average'] ?? 1.0
  const bhFactor = app.bodyType === 'stout' ? 0.91 : 1.0

  const charH = s * 0.86 * hs * bhFactor
  const W     = s * 0.195 * ws * bwFactor

  const legH   = charH * 0.38
  const torsoH = charH * 0.30
  const headR  = charH * 0.138
  const armH   = charH * 0.28
  const neckH  = headR * 0.35

  const legY   = y0 + legH * 0.5
  const torsoY = y0 + legH + torsoH * 0.5
  const neckY  = y0 + legH + torsoH + neckH * 0.5
  const headY  = y0 + legH + torsoH + neckH + headR * 1.08
  const armY   = y0 + legH + torsoH * 0.68

  // ── geometry helpers ────────────────────────────────────────────────────────
  const bx = (w: number, h_: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h_, d), m)
    mesh.position.set(x, y, z); mesh.rotation.y = ry
    mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh
  }
  const cy = (rt: number, rb: number, h_: number, seg: number, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h_, seg), m)
    mesh.position.set(x, y, z); mesh.castShadow = true; scene.add(mesh); return mesh
  }
  const sp = (r: number, m: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m)
    mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz)
    mesh.castShadow = true; scene.add(mesh); return mesh
  }
  const cn = (r: number, h_: number, seg: number, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, h_, seg), m)
    mesh.position.set(x, y, z); mesh.castShadow = true; scene.add(mesh); return mesh
  }
  const flt = (mesh: THREE.Mesh, speed = 1.2, phase = 0) => {
    floatMeshes?.push({ mesh, baseY: mesh.position.y, speed, phase }); return mesh
  }

  const isRobed   = app.charClass === 'mage' || app.charClass === 'cleric'
  const isArmored = app.charClass === 'warrior' || app.charClass === 'paladin'
  const isBow     = app.weapon === 'bow'

  // ── NECK ──────────────────────────────────────────────────────────────────
  // Only visible for non-robed characters
  if (!isRobed) {
    cy(W * 0.32, W * 0.30, neckH, 7, skinMat, cx, neckY, cz)
  }

  // ── LEGS / ROBE ────────────────────────────────────────────────────────────
  if (isRobed) {
    // Flowing robe — wide at bottom, tapered at waist
    cy(W * 1.55, W * 1.80, legH + torsoH * 0.50, 10, armorMat, cx, y0 + (legH + torsoH * 0.50) * 0.5, cz)
    // Robe hem detail
    cy(W * 1.62, W * 1.88, W * 0.14, 10, trimMat, cx, y0 + W * 0.07, cz)
  } else if (isArmored) {
    // Armored leg plates
    const legMat = armorMat
    bx(W * 0.60, legH * 0.88, W * 0.55, legMat, cx - W * 0.52, legY + legH * 0.06, cz)
    bx(W * 0.60, legH * 0.88, W * 0.55, legMat, cx + W * 0.52, legY + legH * 0.06, cz)
    // Knee caps
    bx(W * 0.64, W * 0.18, W * 0.58, trimMat, cx - W * 0.52, legY + legH * 0.28, cz)
    bx(W * 0.64, W * 0.18, W * 0.58, trimMat, cx + W * 0.52, legY + legH * 0.28, cz)
    // Armored boots
    bx(W * 0.68, W * 0.32, W * 0.90, trimMat, cx - W * 0.52, y0 + W * 0.16, cz + W * 0.08)
    bx(W * 0.68, W * 0.32, W * 0.90, trimMat, cx + W * 0.52, y0 + W * 0.16, cz + W * 0.08)
    // Belt plate
    bx(W * 1.80, W * 0.22, W * 1.05, trimMat, cx, y0 + legH + W * 0.11, cz)
  } else {
    // Leather/cloth legs
    const legC = app.charClass === 'barbarian' ? lam(hx(app.skinColor)) : leatherMat
    cy(W * 0.44, W * 0.42, legH, 7, legC, cx - W * 0.46, legY, cz)
    cy(W * 0.44, W * 0.42, legH, 7, legC, cx + W * 0.46, legY, cz)
    // Leather boots
    bx(W * 0.62, W * 0.30, W * 0.86, trimMat, cx - W * 0.46, y0 + W * 0.15, cz + W * 0.06)
    bx(W * 0.62, W * 0.30, W * 0.86, trimMat, cx + W * 0.46, y0 + W * 0.15, cz + W * 0.06)
    // Belt
    cy(W * 0.92, W * 0.92, W * 0.20, 8, trimMat, cx, y0 + legH + W * 0.10, cz)
  }

  // ── TORSO ──────────────────────────────────────────────────────────────────
  if (isArmored) {
    // Metal breastplate — box = clearly armored look
    bx(W * 1.60 * ws, torsoH, W * 1.08 * ws, armorMat, cx, torsoY, cz)
    // Torso trim (bottom edge)
    bx(W * 1.65 * ws, W * 0.09, W * 1.12 * ws, trimMat, cx, torsoY - torsoH * 0.49, cz)
    // Torso trim (top edge)
    bx(W * 1.62 * ws, W * 0.06, W * 1.10 * ws, trimMat, cx, torsoY + torsoH * 0.49, cz)
  } else if (!isRobed) {
    // Leather/cloth torso
    const tMat = app.charClass === 'barbarian' ? lam(skinC) : leatherMat
    cy(W * 0.86 * ws, W * 0.78 * ws, torsoH, 9, tMat, cx, torsoY, cz)
  }

  // Shoulder pads — warrior & paladin
  if (isArmored) {
    bx(W * 0.90, W * 0.40, W * 0.82, armorMat, cx - W * 1.14 * ws, armY + armH * 0.44, cz)
    bx(W * 0.90, W * 0.40, W * 0.82, armorMat, cx + W * 1.14 * ws, armY + armH * 0.44, cz)
    // Round pauldron dome on top
    sp(W * 0.42, armorMat, cx - W * 1.14 * ws, armY + armH * 0.65, cz)
    sp(W * 0.42, armorMat, cx + W * 1.14 * ws, armY + armH * 0.65, cz)
  }
  // Barbarian fur shoulders
  if (app.charClass === 'barbarian') {
    bx(W * 0.78, W * 0.42, W * 0.72, lam(0x5a3a1a), cx - W * 1.02 * ws, armY + armH * 0.44, cz)
    bx(W * 0.78, W * 0.42, W * 0.72, lam(0x5a3a1a), cx + W * 1.02 * ws, armY + armH * 0.44, cz)
  }
  // Cleric chest symbol
  if (app.charClass === 'cleric') {
    bx(W * 0.16, W * 0.46, W * 0.07, trimMat, cx, torsoY + torsoH * 0.14, cz - W * 0.88)
    bx(W * 0.46, W * 0.16, W * 0.07, trimMat, cx, torsoY + torsoH * 0.26, cz - W * 0.88)
  }
  // Ranger chest strap / quiver strap
  if (app.charClass === 'ranger') {
    bx(W * 0.12, torsoH * 0.85, W * 0.08, trimMat, cx + W * 0.30, torsoY, cz - W * 0.90, 0.2)
  }

  // ── ARMS ──────────────────────────────────────────────────────────────────
  if (isArmored) {
    // Gauntlet/vambrace boxes
    bx(W * 0.52, armH * 0.90, W * 0.46, armorMat, cx - W * 1.12 * ws, armY, cz)
    bx(W * 0.52, armH * 0.90, W * 0.46, armorMat, cx + (isBow ? W * 0.52 : W * 1.12) * ws, armY, cz)
  } else {
    const armMat = leatherMat
    const aL = cy(W * 0.30, W * 0.28, armH, 7, armMat, cx - W * 1.10 * ws, armY, cz)
    const aR = cy(W * 0.30, W * 0.28, armH, 7, armMat, cx + (isBow ? W * 0.52 : W * 1.10) * ws, armY, cz)
    aL.rotation.z = 0.14; aR.rotation.z = -0.14
  }
  // Hands (all classes)
  sp(W * 0.27, skinMat, cx - W * 1.15 * ws, armY - armH * 0.54, cz)
  sp(W * 0.27, skinMat, cx + (isBow ? W * 0.50 : W * 1.15) * ws, armY - armH * 0.54, cz)

  // ── HEAD ──────────────────────────────────────────────────────────────────

  if (app.race === 'dragonborn') {
    // ── DRAGONBORN: full draconic head ──────────────────────────────────────
    const scaleM = phong(skinC, 30, 0x555555)
    const crestM = phong(secC, 40, 0x888888)

    // Wide, slightly flattened reptilian skull
    const skull = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.08, 14, 10), scaleM)
    skull.position.set(cx, headY, cz)
    skull.scale.set(1.18, 0.88, 1.05)
    skull.castShadow = true; scene.add(skull)

    // Broad muzzle (two-part: upper + lower)
    bx(headR * 0.98, headR * 0.64, headR * 1.0, scaleM, cx, headY - headR * 0.22, cz - headR * 0.85)
    bx(headR * 0.78, headR * 0.30, headR * 0.88, scaleM, cx, headY - headR * 0.50, cz - headR * 1.10)
    // Lower jaw slightly wider
    bx(headR * 0.92, headR * 0.22, headR * 0.92, scaleM, cx, headY - headR * 0.48, cz - headR * 0.82)

    // Nostrils
    sp(headR * 0.11, lam(0x111111), cx - headR * 0.25, headY - headR * 0.38, cz - headR * 1.26)
    sp(headR * 0.11, lam(0x111111), cx + headR * 0.25, headY - headR * 0.38, cz - headR * 1.26)

    // Glowing slit eyes
    const drEyeM = glowMat(eyeC, 1.0)
    sp(headR * 0.20, drEyeM, cx - headR * 0.50, headY + headR * 0.12, cz - headR * 0.90)
    sp(headR * 0.20, drEyeM, cx + headR * 0.50, headY + headR * 0.12, cz - headR * 0.90)
    flt(scene.children[scene.children.length - 1] as THREE.Mesh, 1.1, 0)
    flt(scene.children[scene.children.length - 2] as THREE.Mesh, 1.1, 0.5)

    // Head crest ridges (dragon-style)
    for (let i = 0; i < 6; i++) {
      const rH = headR * (0.28 + i * 0.05)
      const ridge = cn(headR * 0.10, rH, 4, crestM, cx, headY + headR * (0.55 + i * 0.28), cz + headR * 0.18)
      ridge.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.18
    }
    // Neck dorsal spines
    for (let i = 0; i < 4; i++) {
      const spine = cn(headR * 0.07, headR * 0.22, 4, crestM, cx, headY - headR * (1.0 + i * 0.24), cz + headR * 0.38)
      spine.rotation.x = -0.2
    }
    // Tail nub
    const tailM = phong(skinC, 20)
    const tail = cy(W * 0.12, W * 0.06, charH * 0.28, 5, tailM, cx, y0 + charH * 0.28, cz + W * 0.50)
    tail.rotation.x = 0.80
    cn(W * 0.06, W * 0.10, 4, tailM, cx, y0 + charH * 0.05, cz + W * 0.88)

  } else {
    // ── NON-DRAGONBORN HEAD ─────────────────────────────────────────────────
    const headType = app.headType ?? 'round'
    const hScX = { round: 1.0, oval: 0.82, angular: 1.12, square: 1.22 }[headType]
    const hScY = { round: 1.0, oval: 1.26, angular: 0.94, square: 0.90 }[headType]
    const hScZ = { round: 1.0, oval: 0.92, angular: 0.90, square: 1.05 }[headType]

    sp(headR, skinMat, cx, headY, cz, hScX, hScY, hScZ)

    // Jaw/chin (protrudes forward on face side)
    const jawW = { round: 1.18, oval: 0.90, angular: 1.42, square: 1.60 }[headType]
    bx(headR * jawW, headR * 0.50, headR * 0.80, skinMat, cx, headY - headR * 0.65, cz - headR * 0.38)

    // Eyes — visible, with slight glow
    sp(headR * 0.21, eyeMat, cx - headR * 0.39, headY + headR * 0.12, cz - headR * 0.89)
    sp(headR * 0.21, eyeMat, cx + headR * 0.39, headY + headR * 0.12, cz - headR * 0.89)

    // Eyebrows
    bx(headR * 0.34, headR * 0.09, headR * 0.07, hairMat, cx - headR * 0.38, headY + headR * 0.36, cz - headR * 0.96)
    bx(headR * 0.34, headR * 0.09, headR * 0.07, hairMat, cx + headR * 0.38, headY + headR * 0.36, cz - headR * 0.96)

    // Nose (prominent box)
    bx(headR * 0.20, headR * 0.24, headR * 0.14, skinMat, cx, headY - headR * 0.06, cz - headR * 0.96)
    // Mouth line
    bx(headR * 0.36, headR * 0.06, headR * 0.05, lam(Math.max(0, skinC - 0x111111)), cx, headY - headR * 0.32, cz - headR * 0.96)
  }

  // ── RACIAL FEATURES ────────────────────────────────────────────────────────

  switch (app.race) {
    case 'elf': {
      // Long, graceful pointed ears
      const eM = phong(skinC, 10)
      const e1 = cn(headR * 0.11, headR * 0.62, 4, eM, cx - headR * 1.02, headY + headR * 0.12, cz)
      e1.rotation.z = -0.52; e1.rotation.x = -0.10
      const e2 = cn(headR * 0.11, headR * 0.62, 4, eM, cx + headR * 1.02, headY + headR * 0.12, cz)
      e2.rotation.z = 0.52; e2.rotation.x = -0.10
      // High cheekbones (slight bulge)
      sp(headR * 0.30, skinMat, cx - headR * 0.72, headY - headR * 0.10, cz - headR * 0.72)
      sp(headR * 0.30, skinMat, cx + headR * 0.72, headY - headR * 0.10, cz - headR * 0.72)
      break
    }
    case 'dwarf': {
      // Thick layered beard
      bx(headR * 1.62, headR * 0.96, headR * 0.58, hairMat, cx, headY - headR * 0.98, cz - headR * 0.05)
      bx(headR * 1.30, headR * 0.55, headR * 0.50, hairMat, cx, headY - headR * 1.46, cz - headR * 0.06)
      bx(headR * 0.88, headR * 0.40, headR * 0.40, hairMat, cx, headY - headR * 1.80, cz - headR * 0.04)
      // Mustache
      bx(headR * 1.18, headR * 0.22, headR * 0.22, hairMat, cx, headY - headR * 0.42, cz - headR * 0.92)
      // Bushy eyebrows
      bx(headR * 0.50, headR * 0.14, headR * 0.09, hairMat, cx - headR * 0.36, headY + headR * 0.40, cz - headR * 0.95)
      bx(headR * 0.50, headR * 0.14, headR * 0.09, hairMat, cx + headR * 0.36, headY + headR * 0.40, cz - headR * 0.95)
      // Thick neck
      cy(W * 0.44, W * 0.42, neckH * 1.6, 7, skinMat, cx, neckY, cz)
      break
    }
    case 'orc': {
      // Lower jaw protrusion
      bx(headR * 1.30, headR * 0.32, headR * 0.52, skinMat, cx, headY - headR * 0.80, cz - headR * 0.04)
      // Big upward tusks
      const tM = phong(0xd8d4b8, 20)
      const t1 = cn(headR * 0.11, headR * 0.55, 5, tM, cx - headR * 0.40, headY - headR * 0.72, cz - headR * 0.52)
      t1.rotation.z = 0.28; t1.rotation.x = -0.18
      const t2 = cn(headR * 0.11, headR * 0.55, 5, tM, cx + headR * 0.40, headY - headR * 0.72, cz - headR * 0.52)
      t2.rotation.z = -0.28; t2.rotation.x = -0.18
      // Heavy brow ridge
      bx(headR * 1.72, headR * 0.22, headR * 0.34, skinMat, cx, headY + headR * 0.38, cz - headR * 0.88)
      // Flat broad nose
      bx(headR * 0.32, headR * 0.28, headR * 0.18, skinMat, cx, headY - headR * 0.05, cz - headR * 0.98)
      break
    }
    case 'tiefling': {
      // Long curved ram horns
      const hm = phong(0x1a0606, 60, 0x440000)
      // Left horn — curves outward then up
      const h1a = cn(headR * 0.13, headR * 0.55, 5, hm, cx - headR * 0.56, headY + headR * 0.72, cz)
      h1a.rotation.z = -0.48; h1a.rotation.x = 0.22
      const h1b = cn(headR * 0.09, headR * 0.42, 5, hm, cx - headR * 0.90, headY + headR * 1.16, cz - headR * 0.12)
      h1b.rotation.z = 0.12; h1b.rotation.x = -0.20
      // Right horn
      const h2a = cn(headR * 0.13, headR * 0.55, 5, hm, cx + headR * 0.56, headY + headR * 0.72, cz)
      h2a.rotation.z = 0.48; h2a.rotation.x = 0.22
      const h2b = cn(headR * 0.09, headR * 0.42, 5, hm, cx + headR * 0.90, headY + headR * 1.16, cz - headR * 0.12)
      h2b.rotation.z = -0.12; h2b.rotation.x = -0.20
      // Glowing eyes (always for tiefling)
      const tfEyeM = glowMat(eyeC, 0.95)
      sp(headR * 0.23, tfEyeM, cx - headR * 0.39, headY + headR * 0.12, cz - headR * 0.89)
      sp(headR * 0.23, tfEyeM, cx + headR * 0.39, headY + headR * 0.12, cz - headR * 0.89)
      flt(scene.children[scene.children.length - 1] as THREE.Mesh, 1.0, 0.3)
      flt(scene.children[scene.children.length - 2] as THREE.Mesh, 1.0, 0.8)
      // Tail
      const tailM = phong(skinC, 15)
      const tail = cy(W * 0.10, W * 0.055, charH * 0.34, 5, tailM, cx, y0 + charH * 0.32, cz + W * 0.48)
      tail.rotation.x = 0.72
      cn(W * 0.08, W * 0.16, 4, tailM, cx, y0 + charH * 0.06, cz + W * 0.84)
      // Forehead brow nubs
      sp(headR * 0.12, hm, cx - headR * 0.30, headY + headR * 0.52, cz - headR * 0.92)
      sp(headR * 0.12, hm, cx + headR * 0.30, headY + headR * 0.52, cz - headR * 0.92)
      break
    }
    case 'halfling': {
      // Round chubby cheeks
      sp(headR * 0.38, skinMat, cx - headR * 0.72, headY - headR * 0.14, cz - headR * 0.68, 1, 0.85, 1)
      sp(headR * 0.38, skinMat, cx + headR * 0.72, headY - headR * 0.14, cz - headR * 0.68, 1, 0.85, 1)
      // Big round nose
      sp(headR * 0.20, skinMat, cx, headY - headR * 0.08, cz - headR * 0.98)
      // Small ear round
      sp(headR * 0.22, skinMat, cx - headR * 0.92, headY + headR * 0.08, cz)
      sp(headR * 0.22, skinMat, cx + headR * 0.92, headY + headR * 0.08, cz)
      // Hairy feet hint
      bx(W * 0.60, W * 0.12, W * 1.0, lam(hairC), cx - W * 0.52, y0 + W * 0.06, cz + W * 0.12)
      bx(W * 0.60, W * 0.12, W * 1.0, lam(hairC), cx + W * 0.52, y0 + W * 0.06, cz + W * 0.12)
      break
    }
  }

  // ── FACE FEATURES (user-chosen) ────────────────────────────────────────────

  const ff = app.faceFeature ?? 'clean'

  // Beard — skip if race already has one OR dragonborn
  if (ff === 'beard' && app.race !== 'dwarf' && app.race !== 'dragonborn') {
    bx(headR * 1.52, headR * 0.95, headR * 0.62, hairMat, cx, headY - headR * 0.98, cz - headR * 0.04)
    bx(headR * 1.20, headR * 0.26, headR * 0.22, hairMat, cx, headY - headR * 0.44, cz - headR * 0.93)
    bx(headR * 0.72, headR * 0.46, headR * 0.38, hairMat, cx, headY - headR * 1.35, cz - headR * 0.06)
  }

  // Scar — diagonal slash visible on face
  if (ff === 'scar' && app.race !== 'dragonborn') {
    const scar = new THREE.Mesh(new THREE.BoxGeometry(headR * 0.09, headR * 0.84, headR * 0.05),
      phong(0xcc4444, 10, 0x441111, 0xaa2222, 0.25))
    scar.position.set(cx + headR * 0.20, headY + headR * 0.04, cz - headR * 0.96)
    scar.rotation.z = 0.38; scar.castShadow = true; scene.add(scar)
  }

  // Markings — glowing tribal/tattoo marks
  if (ff === 'markings' && app.race !== 'orc' && app.race !== 'tiefling' && app.race !== 'dragonborn') {
    const mkM = glowMat(secC, 0.55)
    bx(headR * 0.28, headR * 0.28, headR * 0.06, mkM, cx, headY + headR * 0.48, cz - headR * 0.98)
    bx(headR * 0.13, headR * 0.13, headR * 0.05, mkM, cx - headR * 0.44, headY + headR * 0.24, cz - headR * 0.98)
    bx(headR * 0.13, headR * 0.13, headR * 0.05, mkM, cx + headR * 0.44, headY + headR * 0.24, cz - headR * 0.98)
    bx(headR * 0.10, headR * 0.38, headR * 0.05, mkM, cx, headY - headR * 0.58, cz - headR * 0.98)
  }

  // ── HAIR ──────────────────────────────────────────────────────────────────

  if (app.race !== 'dragonborn' && app.hairStyle !== 'bald') {
    switch (app.hairStyle) {
      case 'short': {
        // Tight buzz-cut cap — close to skull, no volume
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(headR * 1.03, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
          hairMat
        )
        cap.position.set(cx, headY + headR * 0.02, cz); scene.add(cap)
        // Side sideburns
        bx(headR * 0.18, headR * 0.46, headR * 0.20, hairMat, cx - headR * 0.98, headY - headR * 0.18, cz)
        bx(headR * 0.18, headR * 0.46, headR * 0.20, hairMat, cx + headR * 0.98, headY - headR * 0.18, cz)
        // Hairline strip at forehead
        bx(headR * 1.50, headR * 0.10, headR * 0.08, hairMat, cx, headY + headR * 0.44, cz - headR * 0.80)
        break
      }

      case 'long': {
        // Full cap on top
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(headR * 1.05, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
          hairMat
        )
        cap.position.set(cx, headY, cz); scene.add(cap)
        // Massive back curtain well below shoulders
        bx(headR * 1.80, charH * 0.58, headR * 0.40, hairMat, cx, headY - charH * 0.25, cz + headR * 0.52)
        // Two wide side cascades visible from front
        bx(headR * 0.44, charH * 0.52, headR * 0.34, hairMat, cx - headR * 1.16, headY - charH * 0.22, cz + headR * 0.14)
        bx(headR * 0.44, charH * 0.52, headR * 0.34, hairMat, cx + headR * 1.16, headY - charH * 0.22, cz + headR * 0.14)
        // Front wisps framing the face
        bx(headR * 0.22, charH * 0.16, headR * 0.16, hairMat, cx - headR * 0.74, headY - charH * 0.04, cz - headR * 0.72)
        bx(headR * 0.22, charH * 0.16, headR * 0.16, hairMat, cx + headR * 0.74, headY - charH * 0.04, cz - headR * 0.72)
        break
      }

      case 'mohawk': {
        // Seven dramatic tall spikes along the center-top ridge
        const spikeH = [0.68, 0.90, 1.10, 1.22, 1.10, 0.90, 0.68]
        for (let i = 0; i < 7; i++) {
          const ht = headR * spikeH[i]
          const zOff = (i - 3) * headR * 0.26
          cn(headR * 0.15, ht, 5, hairMat, cx, headY + headR * 0.90 + ht * 0.5, cz + zOff)
        }
        // Shaved sides — darker skin underlayer is visible by absence of hair cap
        break
      }

      case 'braids': {
        // Small tight cap
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(headR * 1.02, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.46),
          hairMat
        )
        cap.position.set(cx, headY + headR * 0.06, cz); scene.add(cap)
        // Two thick braids with alternating segments (visible braid pattern)
        for (const side of [-1, 1] as const) {
          const bxPos = cx + side * headR * 0.90
          for (let seg = 0; seg < 7; seg++) {
            const sy = headY - charH * 0.06 - seg * charH * 0.078
            const segZ = cz + (seg % 2 === 0 ? headR * 0.12 : -headR * 0.12)
            cy(headR * 0.32, headR * 0.22, charH * 0.088, 6, hairMat, bxPos, sy, segZ)
          }
          // Gold bead at tip
          sp(headR * 0.24, phong(0xd4a840, 80, 0xffcc44), bxPos, headY - charH * 0.60, cz)
        }
        break
      }

      case 'wild': {
        // Chaotic spikes radiating in all directions — clearly wild/unruly
        const angles = [0, 0.52, 1.05, 1.57, 2.09, 2.62, 3.14, 3.67, 4.19, 4.71, 5.24, 5.76]
        for (let i = 0; i < angles.length; i++) {
          const ang = angles[i]
          const len = headR * (0.55 + 0.28 * Math.abs(Math.sin(i * 1.9)))
          const spike = cn(headR * 0.13, len, 4, hairMat,
            cx + Math.cos(ang) * headR * 0.66,
            headY + headR * (0.30 + 0.48 * Math.abs(Math.sin(i * 0.7))),
            cz + Math.sin(ang) * headR * 0.50)
          spike.rotation.z = Math.cos(ang) * 0.65
          spike.rotation.x = Math.sin(ang) * 0.55
        }
        // Extra tall upward spikes on crown
        for (let i = 0; i < 3; i++) {
          const ang = (i / 3) * Math.PI * 2
          cn(headR * 0.14, headR * 1.05, 4, hairMat,
            cx + Math.cos(ang) * headR * 0.28,
            headY + headR * 0.92 + headR * 0.525,
            cz + Math.sin(ang) * headR * 0.20)
        }
        break
      }
    }
  }

  // ── CLASS HEADGEAR ─────────────────────────────────────────────────────────

  switch (app.charClass) {
    case 'mage': {
      cy(headR * 1.28, headR * 1.28, headR * 0.12, 9, armorMat, cx, headY + headR * 1.02, cz)
      cn(headR * 0.92, charH * 0.28, 7, armorMat, cx, headY + headR * 1.08 + charH * 0.14, cz)
      cy(headR * 0.94, headR * 0.94, headR * 0.13, 9, trimMat, cx, headY + headR * 1.12, cz)
      // Star buckle on hat
      bx(headR * 0.18, headR * 0.18, headR * 0.06, phong(0xffdd44, 90, 0xffff88), cx, headY + headR * 1.14, cz - headR * 0.94)
      break
    }
    case 'rogue': {
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(headR * 1.14, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.70),
        armorMat
      )
      hood.position.set(cx, headY - headR * 0.14, cz); scene.add(hood)
      // Hood front shadow rim
      bx(headR * 2.0, headR * 0.10, headR * 0.08, trimMat, cx, headY + headR * 0.18, cz - headR * 1.10)
      break
    }
    case 'paladin': {
      cy(headR * 1.06, headR * 1.04, headR * 0.80, 10, armorMat, cx, headY + headR * 0.76, cz)
      bx(headR * 1.30, headR * 0.20, headR * 0.14, trimMat, cx, headY + headR * 0.28, cz - headR * 1.04)
      // Plume
      bx(headR * 0.12, headR * 0.72, headR * 0.12, lam(0xee4444), cx, headY + headR * 1.58, cz + headR * 0.10)
      break
    }
    case 'cleric': {
      const coif = new THREE.Mesh(
        new THREE.SphereGeometry(headR * 1.06, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.58),
        armorMat
      )
      coif.position.set(cx, headY, cz); scene.add(coif)
      // Halo ring
      const haloM = phong(secC, 80, 0xffdd88, secC, 0.55)
      const halo = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.72, headR * 0.06, 6, 24), haloM)
      halo.rotation.x = -Math.PI / 2; halo.position.set(cx, headY + headR * 1.45, cz)
      scene.add(halo)
      flt(halo, 0.55, 0)
      break
    }
    case 'ranger': {
      const rhood = new THREE.Mesh(
        new THREE.SphereGeometry(headR * 1.10, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.62),
        leatherMat
      )
      rhood.position.set(cx, headY - headR * 0.08, cz + headR * 0.10); scene.add(rhood)
      break
    }
    case 'barbarian': {
      // Horned helmet band
      bx(headR * 1.92, headR * 0.24, headR * 0.70, lam(0x5a3a18), cx, headY + headR * 0.95, cz)
      const horn1 = cn(headR * 0.16, headR * 0.58, 6, phong(0xd8c8a0, 25), cx - headR * 0.86, headY + headR * 1.02, cz)
      horn1.rotation.z = -0.58
      const horn2 = cn(headR * 0.16, headR * 0.58, 6, phong(0xd8c8a0, 25), cx + headR * 0.86, headY + headR * 1.02, cz)
      horn2.rotation.z = 0.58
      break
    }
    case 'bard': {
      cy(headR * 0.86, headR * 1.00, headR * 0.66, 9, armorMat, cx, headY + headR * 0.98, cz)
      cy(headR * 1.24, headR * 1.24, headR * 0.11, 9, armorMat, cx, headY + headR * 0.70, cz)
      const feather = bx(headR * 0.09, headR * 0.72, headR * 0.18, lam(0xeeee44), cx + headR * 0.74, headY + headR * 1.56, cz)
      feather.rotation.z = 0.32
      break
    }
  }

  // ── WEAPON ────────────────────────────────────────────────────────────────

  const wx  = cx + W * 1.52 * ws
  const wxL = cx - W * 1.52 * ws
  const wAY = armY - armH * 0.08

  switch (app.weapon) {
    case 'sword': {
      const swordM  = phong(0xdce8f0, 95, 0xbbddff)
      const goldM   = phong(0xb0a060, 70, 0xddcc88)
      // Pommel (bottom sphere)
      sp(W * 0.19, goldM, wx, wAY - charH * 0.10, cz)
      // Grip (wrapped leather)
      cy(W * 0.09, W * 0.09, charH * 0.24, 7, lam(0x4a2a08), wx, wAY + charH * 0.02, cz)
      // Grip wrapping bands
      bx(W * 0.24, W * 0.035, W * 0.24, goldM, wx, wAY - charH * 0.02, cz)
      bx(W * 0.24, W * 0.035, W * 0.24, goldM, wx, wAY + charH * 0.06, cz)
      // Crossguard
      bx(W * 0.70, W * 0.12, W * 0.16, goldM, wx, wAY + charH * 0.16, cz)
      // Ricasso (blade base, slightly wider)
      bx(W * 0.15, charH * 0.08, W * 0.07, swordM, wx, wAY + charH * 0.22, cz)
      // Blade with fuller (thin central ridge creates depth)
      bx(W * 0.13, charH * 0.56, W * 0.07, swordM, wx, wAY + charH * 0.50, cz)
      bx(W * 0.04, charH * 0.50, W * 0.04, phong(0xeef4ff, 99, 0xffffff), wx, wAY + charH * 0.48, cz)
      // Tapered tip
      cn(W * 0.08, charH * 0.11, 4, swordM, wx, wAY + charH * 0.81, cz)
      break
    }
    case 'staff': {
      // Shaft
      cy(W * 0.068, W * 0.068, charH * 1.05, 7, lam(0x6a4a18), cx + W * 1.46 * ws, y0 + charH * 0.52, cz)
      // Orb
      const orbM = new THREE.MeshPhongMaterial({ color: secC, emissive: secC, emissiveIntensity: 0.9, shininess: 80, transparent: true, opacity: 0.88 })
      const orb = sp(W * 0.34, orbM, cx + W * 1.46 * ws, y0 + charH * 1.10, cz)
      flt(orb, 1.3)
      // Metal bands on shaft
      cy(W * 0.14, W * 0.14, W * 0.05, 8, phong(0xd4a840, 80, 0xffdd88), cx + W * 1.46 * ws, y0 + charH * 0.72, cz)
      cy(W * 0.14, W * 0.14, W * 0.05, 8, phong(0xd4a840, 80, 0xffdd88), cx + W * 1.46 * ws, y0 + charH * 0.92, cz)
      break
    }
    case 'dagger': {
      const bladeM = phong(0xd0d8e0, 90, 0xaaccee)
      cy(W * 0.09, W * 0.09, charH * 0.16, 6, lam(0x4a2a08), wx, wAY - charH * 0.06, cz)
      bx(W * 0.36, W * 0.09, W * 0.12, phong(0x9a8050, 50), wx, wAY + charH * 0.04, cz)
      bx(W * 0.11, charH * 0.28, W * 0.07, bladeM, wx, wAY + charH * 0.18, cz)
      cn(W * 0.08, charH * 0.07, 4, bladeM, wx, wAY + charH * 0.33, cz)
      break
    }
    case 'bow': {
      const bowMat = lam(0x7a5020)
      // Main bow limb (arc)
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(charH * 0.34, W * 0.055, 7, 28, Math.PI * 1.18),
        bowMat
      )
      arc.position.set(wxL, wAY + charH * 0.08, cz)
      arc.rotation.z = Math.PI / 2; scene.add(arc)
      // Grip (center handle, wrapped in darker leather)
      cy(W * 0.11, W * 0.11, charH * 0.18, 7, phong(0x4a2a08, 12), wxL, wAY + charH * 0.08, cz)
      // Bowstring
      cy(W * 0.018, W * 0.018, charH * 0.68, 5, lam(0xe8dcc0), wxL - W * 0.32, wAY + charH * 0.08, cz)
      // Top & bottom nock tips (small spheres at limb ends)
      sp(W * 0.06, phong(0xd4a840, 80, 0xffcc44), wxL, wAY + charH * 0.08 + charH * 0.34, cz)
      sp(W * 0.06, phong(0xd4a840, 80, 0xffcc44), wxL, wAY + charH * 0.08 - charH * 0.34, cz)
      // Arrow nocked on string
      bx(W * 0.050, charH * 0.34, W * 0.050, lam(0x8a5a20), wxL - W * 0.08, wAY + charH * 0.14, cz)
      cn(W * 0.055, W * 0.09, 4, phong(0xd0c060, 50, 0xeeee88), wxL - W * 0.08, wAY + charH * 0.32, cz)
      // Fletching (tail feathers)
      for (let f = 0; f < 3; f++) {
        const ang = (f / 3) * Math.PI * 2
        const fletch = bx(W * 0.04, charH * 0.08, W * 0.12, lam(0xdd3333),
          wxL - W * 0.08 + Math.cos(ang) * W * 0.06,
          wAY - charH * 0.02,
          cz + Math.sin(ang) * W * 0.06)
        fletch.rotation.y = ang
      }
      break
    }
    case 'axe': {
      const axeHeadM = phong(0xa8a8b0, 70, 0xccccdd)
      cy(W * 0.078, W * 0.078, charH * 0.68, 6, lam(0x5a3a10), wx, wAY + charH * 0.07, cz)
      // Main axe head
      bx(W * 0.80, W * 0.66, W * 0.16, axeHeadM, wx + W * 0.30, wAY + charH * 0.38, cz)
      // Beard of axe (lower extension)
      bx(W * 0.38, W * 0.30, W * 0.12, axeHeadM, wx + W * 0.14, wAY + charH * 0.22, cz)
      // Top spike
      cn(W * 0.08, charH * 0.12, 4, axeHeadM, wx, wAY + charH * 0.60, cz)
      break
    }
    case 'hammer': {
      const hammerM = phong(0x8a8898, 70, 0xaaaacc)
      cy(W * 0.078, W * 0.078, charH * 0.60, 6, lam(0x5a3a10), wx, wAY + charH * 0.06, cz)
      bx(W * 0.50, W * 0.46, W * 0.44, hammerM, wx, wAY + charH * 0.36, cz)
      cy(W * 0.24, W * 0.24, W * 0.07, 8, phong(0xd4a840, 80, 0xffdd88), wx, wAY + charH * 0.60, cz)
      break
    }
    case 'none': break
  }

  // ── RANGER QUIVER ─────────────────────────────────────────────────────────

  if (app.charClass === 'ranger') {
    cy(W * 0.18, W * 0.18, charH * 0.32, 7, trimMat, cx, armY + charH * 0.06, cz + W * 0.72 * ws)
    for (let i = 0; i < 4; i++) {
      cy(W * 0.028, W * 0.028, charH * 0.16, 4, lam(0x8a4a10),
        cx + (i - 1.5) * W * 0.09, armY + charH * 0.25, cz + W * 0.72 * ws)
    }
  }

  // ── PLAYER GLOW HALO ──────────────────────────────────────────────────────

  if (floatMeshes) {
    const haloM = new THREE.MeshPhongMaterial({
      color: 0x4488ff, emissive: 0x2255cc, emissiveIntensity: 0.9,
      transparent: true, opacity: 0.78, shininess: 40,
    })
    const halo = new THREE.Mesh(new THREE.TorusGeometry(s * 0.22, s * 0.022, 8, 30), haloM)
    halo.rotation.x = -Math.PI / 2
    halo.position.set(cx, headY + headR * 1.30, cz)
    scene.add(halo)
    floatMeshes.push({ mesh: halo, baseY: headY + headR * 1.30, speed: 0.62, phase: 0 })
  }
}
