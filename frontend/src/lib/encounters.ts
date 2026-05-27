import type { Token } from '@/components/map/IsometricMap'
import type { MapCell, TileType } from '@/components/map/IsometricMap'

// ── Token template ─────────────────────────────────────────────────────────────

export interface EnemyTemplate {
  label: string
  color: string
  hp: number
  role: 'boss' | 'elite' | 'minion' | 'ambush' | 'patrol' | 'spread'
}

export interface Encounter {
  id: string
  label: string
  terrain: string        // hint to AI about what terrain to generate
  tokens: EnemyTemplate[]
}

// ── D&D 5e encounter templates ─────────────────────────────────────────────────

const g = (n: number, t: Omit<EnemyTemplate, 'role'>, role: EnemyTemplate['role']): EnemyTemplate[] =>
  Array.from({ length: n }, () => ({ ...t, role }))

export const ENCOUNTERS: Encounter[] = [
  {
    id: 'none',
    label: '— Apenas cenário',
    terrain: '',
    tokens: [],
  },

  // ── Dragon encounters ──────────────────────────────────────────────────────
  {
    id: 'red-dragon',
    label: '🐉 Dragão Vermelho + Kobolds',
    terrain: 'Covil vulcânico: câmara central de pedra com lava, cristais e montanhas de ouro',
    tokens: [
      { label: 'Dr', color: '#8b0000', hp: 178, role: 'boss' },
      ...g(4, { label: 'Kb', color: '#6b3010', hp: 5 }, 'minion'),
    ],
  },
  {
    id: 'green-dragon',
    label: '🐲 Dragão Verde + Cultistas',
    terrain: 'Floresta antiga e densa com clareira central, névoa e ruínas cobertas de trepadeiras',
    tokens: [
      { label: 'Dv', color: '#1a5c1a', hp: 207, role: 'boss' },
      ...g(4, { label: 'Cu', color: '#6b3fa0', hp: 14 }, 'minion'),
    ],
  },

  // ── Undead ─────────────────────────────────────────────────────────────────
  {
    id: 'lich',
    label: '💀 Lich + Esqueletos',
    terrain: 'Cripta profunda de pedra: sala do trono com altar central, ossos e tochas sinistras',
    tokens: [
      { label: 'Li', color: '#8b008b', hp: 135, role: 'boss' },
      ...g(6, { label: 'Sk', color: '#ccc5a0', hp: 13 }, 'spread'),
    ],
  },
  {
    id: 'vampire',
    label: '🧛 Vampiro + Zumbis',
    terrain: 'Castelo sombrio: grande salão com pilares, caixões e janelas quebradas',
    tokens: [
      { label: 'Va', color: '#580000', hp: 144, role: 'boss' },
      ...g(4, { label: 'Zm', color: '#5a7a4e', hp: 22 }, 'spread'),
    ],
  },
  {
    id: 'skeleton-horde',
    label: '☠️ Horda de Esqueletos',
    terrain: 'Cemitério com túmulos, lápides, árvores mortas e névoa rasteira',
    tokens: [
      ...g(8, { label: 'Sk', color: '#ccc5a0', hp: 13 }, 'spread'),
    ],
  },

  // ── Humanoids ──────────────────────────────────────────────────────────────
  {
    id: 'goblin-ambush',
    label: '🏹 Emboscada de Goblins',
    terrain: 'Floresta densa com trilha estreita central, árvores grossas e pedras para cobertura',
    tokens: [
      { label: 'GC', color: '#2d7a1a', hp: 21, role: 'boss' },
      ...g(8, { label: 'Gb', color: '#6ab04c', hp: 7 }, 'ambush'),
    ],
  },
  {
    id: 'orc-warband',
    label: '⚔️ Bando de Orcs',
    terrain: 'Vale rochoso com passagem estreita, pedras grandes, duas pontes de madeira',
    tokens: [
      { label: 'OC', color: '#8b2e0e', hp: 42, role: 'boss' },
      ...g(6, { label: 'Or', color: '#c7522a', hp: 15 }, 'patrol'),
    ],
  },
  {
    id: 'bandit-camp',
    label: '🗡️ Acampamento Bandido',
    terrain: 'Clareira no bosque: acampamento com tendas, fogueiras, barris e paliçada de madeira',
    tokens: [
      { label: 'BC', color: '#5a2a0e', hp: 65, role: 'boss' },
      ...g(6, { label: 'Bn', color: '#7a5a2a', hp: 11 }, 'patrol'),
    ],
  },
  {
    id: 'cultist-ritual',
    label: '🔮 Ritual de Cultistas',
    terrain: 'Templo subterrâneo: câmara ritual circular com altar central, runas e velas',
    tokens: [
      { label: 'FM', color: '#3d0066', hp: 40, role: 'boss' },
      ...g(5, { label: 'Cu', color: '#6b3fa0', hp: 9 }, 'spread'),
    ],
  },

  // ── Beasts ─────────────────────────────────────────────────────────────────
  {
    id: 'wolf-pack',
    label: '🐺 Matilha de Lobos',
    terrain: 'Floresta de pinheiros com rio ao centro, pedras e moita',
    tokens: [
      { label: 'WL', color: '#4a3010', hp: 37, role: 'boss' },
      ...g(4, { label: 'Wf', color: '#8b6914', hp: 11 }, 'spread'),
    ],
  },
  {
    id: 'troll-warband',
    label: '👹 Troll + Orcs',
    terrain: 'Pântano com terreno irregular, árvores mortas, névoa e pedras aflorando',
    tokens: [
      { label: 'Tr', color: '#2d5a1b', hp: 84, role: 'boss' },
      ...g(4, { label: 'Or', color: '#c7522a', hp: 15 }, 'minion'),
    ],
  },

  // ── Dungeon ────────────────────────────────────────────────────────────────
  {
    id: 'dungeon-patrol',
    label: '🔦 Patrulha de Dungeon',
    terrain: 'Dungeon de pedra com sala central, corredores laterais, baús e armadilhas',
    tokens: [
      { label: 'GD', color: '#545048', hp: 52, role: 'boss' },
      ...g(4, { label: 'Gd', color: '#6b5840', hp: 16 }, 'patrol'),
    ],
  },
]

// ── Blocked tiles (can't place tokens here) ────────────────────────────────────

const BLOCKED: Set<TileType> = new Set([
  'dungeon-wall', 'brick-wall', 'wood-wall', 'house-wall',
  'water', 'lava', 'void',
])

// ── Token placement algorithm ──────────────────────────────────────────────────

export function placeEncounterTokens(
  cells: MapCell[][],
  encounter: Encounter,
  width: number,
  height: number,
): Token[] {
  if (encounter.tokens.length === 0) return []

  // Build walkable tile list
  const walkable: { x: number; y: number; distToCenter: number }[] = []
  const cx = width  / 2
  const cy = height / 2

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!BLOCKED.has(cells[y]?.[x]?.type ?? 'void')) {
        walkable.push({ x, y, distToCenter: Math.hypot(x - cx, y - cy) })
      }
    }
  }

  if (walkable.length === 0) return []

  // Sort by distance to center (ascending)
  walkable.sort((a, b) => a.distToCenter - b.distToCenter)

  const occupied = new Set<string>()
  const key = (x: number, y: number) => `${x},${y}`

  function claim(x: number, y: number): boolean {
    const k = key(x, y)
    if (occupied.has(k)) return false
    occupied.add(k)
    return true
  }

  // Find best walkable tile at approx angle + distance from a center point
  function nearestFree(
    fromX: number, fromY: number,
    angle: number, minDist: number, maxDist: number,
  ): { x: number; y: number } | null {
    // Try concentric rings at requested angle
    for (let r = minDist; r <= maxDist; r++) {
      for (let spread = 0; spread <= 1.2; spread += 0.3) {
        for (const sign of [1, -1]) {
          const a = angle + spread * sign
          const tx = Math.round(fromX + Math.cos(a) * r)
          const ty = Math.round(fromY + Math.sin(a) * r)
          if (tx < 0 || ty < 0 || tx >= width || ty >= height) continue
          if (BLOCKED.has(cells[ty]?.[tx]?.type ?? 'void')) continue
          if (claim(tx, ty)) return { x: tx, y: ty }
        }
      }
    }
    // Fallback: next unoccupied walkable
    for (const w of walkable) {
      if (!occupied.has(key(w.x, w.y))) { occupied.add(key(w.x, w.y)); return w }
    }
    return null
  }

  const tokens: Token[] = []

  // ── Place boss first (center of walkable area) ─────────────────────────────
  let bossPos = walkable.find(w => !occupied.has(key(w.x, w.y))) ?? walkable[0]
  if (bossPos) occupied.add(key(bossPos.x, bossPos.y))

  const bossTpl = encounter.tokens.find(t => t.role === 'boss')
  if (bossTpl && bossPos) {
    tokens.push(makeToken(bossTpl, bossPos.x, bossPos.y))
  }

  const bx = bossPos?.x ?? cx
  const by = bossPos?.y ?? cy

  // ── Place remaining by role ────────────────────────────────────────────────
  const minions     = encounter.tokens.filter(t => t.role === 'minion')
  const elites      = encounter.tokens.filter(t => t.role === 'elite')
  const ambushers   = encounter.tokens.filter(t => t.role === 'ambush')
  const patrollers  = encounter.tokens.filter(t => t.role === 'patrol')
  const spreaders   = encounter.tokens.filter(t => t.role === 'spread')

  // minions: circle around boss at radius 2
  for (let i = 0; i < minions.length; i++) {
    const a = (i / minions.length) * Math.PI * 2
    const pos = nearestFree(bx, by, a, 2, 5)
    if (pos) tokens.push(makeToken(minions[i], pos.x, pos.y))
  }

  // elites: close to boss but behind it (back half)
  for (let i = 0; i < elites.length; i++) {
    const a = Math.PI + (i / Math.max(elites.length, 1) - 0.5) * 1.2
    const pos = nearestFree(bx, by, a, 1, 4)
    if (pos) tokens.push(makeToken(elites[i], pos.x, pos.y))
  }

  // ambushers: perimeter of the map, 2+ tiles from edge
  for (let i = 0; i < ambushers.length; i++) {
    const a = (i / ambushers.length) * Math.PI * 2
    // Place at outer ring (far from center)
    const far = [...walkable].reverse()
    for (const w of far) {
      if (!occupied.has(key(w.x, w.y))) {
        // prefer tiles near the angle
        const wAngle = Math.atan2(w.y - cy, w.x - cx)
        if (Math.abs(wAngle - a) < 0.8) {
          occupied.add(key(w.x, w.y))
          tokens.push(makeToken(ambushers[i], w.x, w.y))
          break
        }
      }
    }
  }

  // patrollers: spread along horizontal/vertical axis through map center
  for (let i = 0; i < patrollers.length; i++) {
    const t = (i + 1) / (patrollers.length + 1)
    const px = Math.round(width  * (0.2 + t * 0.6))
    const py = Math.round(height * (0.35 + t * 0.3))
    const pos = nearestFree(px, py, 0, 0, 4)
    if (pos) tokens.push(makeToken(patrollers[i], pos.x, pos.y))
  }

  // spreaders: evenly distributed across walkable area
  if (spreaders.length > 0) {
    const step = Math.floor(walkable.length / (spreaders.length + 1))
    for (let i = 0; i < spreaders.length; i++) {
      const candidate = walkable[(i + 1) * step]
      if (candidate && !occupied.has(key(candidate.x, candidate.y))) {
        occupied.add(key(candidate.x, candidate.y))
        tokens.push(makeToken(spreaders[i], candidate.x, candidate.y))
      }
    }
  }

  return tokens
}

function makeToken(t: EnemyTemplate, x: number, y: number): Token {
  return {
    id: crypto.randomUUID(),
    x, y,
    label: t.label,
    color: t.color,
    isPlayer: false,
    hp: t.hp,
    maxHp: t.hp,
  }
}
