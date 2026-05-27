import type { TileType, MapCell } from '@/components/map/IsometricMap'

interface MapEntry {
  id: string
  name: string
  width: number
  height: number
  savedAt: string
}

interface MapData {
  cells: MapCell[][]
  width: number
  height: number
}

function cell(x: number, y: number, type: TileType): MapCell {
  return { x, y, type, elevation: 0, foggy: false }
}

function makeGrid(w: number, h: number, fill: TileType): MapCell[][] {
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => cell(x, y, fill))
  )
}

function set(g: MapCell[][], x: number, y: number, t: TileType) {
  if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = cell(x, y, t)
}

function fillRect(g: MapCell[][], x1: number, y1: number, x2: number, y2: number, t: TileType) {
  for (let y = y1; y <= y2; y++)
    for (let x = x1; x <= x2; x++)
      set(g, x, y, t)
}

function border(g: MapCell[][], t: TileType) {
  const h = g.length, w = g[0].length
  for (let x = 0; x < w; x++) { set(g, x, 0, t); set(g, x, h - 1, t) }
  for (let y = 0; y < h; y++) { set(g, 0, y, t); set(g, w - 1, y, t) }
}

// ── 1. Taverna do Dragão ───────────────────────────────────────────────────────

function tavernaDoDragao(): MapData {
  const W = 22, H = 16
  const g = makeGrid(W, H, 'wood-floor')
  border(g, 'wood-wall')

  // Bar counter along top-left
  fillRect(g, 2, 2, 10, 2, 'fence')
  fillRect(g, 2, 3, 2, 8, 'fence')

  // Tables with barrels
  ;[[5, 5], [6, 5], [5, 9], [6, 9], [13, 5], [14, 5], [13, 9], [14, 9]].forEach(
    ([x, y]) => set(g, x, y, 'barrel')
  )

  // Torches on walls
  ;[[1, 1], [11, 1], [20, 1], [1, 8], [20, 8], [1, 14], [11, 14], [20, 14]].forEach(
    ([x, y]) => set(g, x, y, 'torch')
  )

  // Fireplace area (chest = hearth)
  set(g, 11, 1, 'chest')

  // Sign near entrance
  set(g, 9, 13, 'sign'); set(g, 12, 13, 'sign')

  // Open doorway at bottom center
  set(g, 10, 15, 'wood-floor'); set(g, 11, 15, 'wood-floor')

  return { cells: g, width: W, height: H }
}

// ── 2. Floresta Encantada ──────────────────────────────────────────────────────

function florestaEncantada(): MapData {
  const W = 26, H = 20
  const g = makeGrid(W, H, 'forest-floor')

  // Dense tree border
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) set(g, x, y, 'tree')
    }
  }

  // Scattered pine trees
  ;[[5, 5], [8, 3], [11, 5], [17, 4], [20, 6], [22, 8], [4, 10], [6, 14], [9, 16], [14, 15], [20, 14]].forEach(
    ([x, y]) => set(g, x, y, 'pine-tree')
  )

  // Scattered oaks
  ;[[12, 4], [15, 6], [7, 8], [17, 9], [5, 12], [19, 12]].forEach(([x, y]) => set(g, x, y, 'tree'))

  // Central clearing
  fillRect(g, 9, 8, 17, 14, 'grass')

  // Pond
  fillRect(g, 10, 9, 14, 12, 'water')
  ;[[9, 9], [15, 10], [10, 13], [14, 8], [9, 12]].forEach(([x, y]) => set(g, x, y, 'rock'))

  // Bushes and flowers
  ;[[8, 7], [16, 7], [8, 14], [16, 14], [12, 7]].forEach(([x, y]) => set(g, x, y, 'bush'))
  ;[[11, 8], [15, 13], [13, 14]].forEach(([x, y]) => set(g, x, y, 'flower-patch'))

  return { cells: g, width: W, height: H }
}

// ── 3. Dungeon das Sombras ─────────────────────────────────────────────────────

function dungeonDasSombras(): MapData {
  const W = 24, H = 18
  const g = makeGrid(W, H, 'dungeon-wall')

  // Main corridor
  fillRect(g, 2, 7, 21, 10, 'dungeon-floor')

  // Rooms
  fillRect(g, 2, 2, 8, 6, 'dungeon-floor')
  fillRect(g, 15, 2, 21, 6, 'dungeon-floor')
  fillRect(g, 2, 11, 8, 15, 'dungeon-floor')
  fillRect(g, 15, 11, 21, 15, 'dungeon-floor')

  // Room connectors
  fillRect(g, 5, 6, 6, 7, 'dungeon-floor')
  fillRect(g, 17, 6, 18, 7, 'dungeon-floor')
  fillRect(g, 5, 10, 6, 11, 'dungeon-floor')
  fillRect(g, 17, 10, 18, 11, 'dungeon-floor')

  // Chests
  ;[[3, 3], [7, 3], [20, 3], [20, 14], [3, 14]].forEach(([x, y]) => set(g, x, y, 'chest'))

  // Torches
  ;[[4, 2], [7, 2], [16, 2], [20, 2], [4, 8], [11, 8], [19, 8], [4, 15], [20, 15]].forEach(
    ([x, y]) => set(g, x, y, 'torch')
  )

  // Barrels
  ;[[3, 5], [7, 5], [15, 14], [16, 14]].forEach(([x, y]) => set(g, x, y, 'barrel'))

  // Pillars in corridor
  ;[[5, 8], [11, 8], [17, 8]].forEach(([x, y]) => set(g, x, y, 'pillar'))

  return { cells: g, width: W, height: H }
}

// ── 4. Vila dos Comerciantes ───────────────────────────────────────────────────

function vilaDosComerciantes(): MapData {
  const W = 30, H = 22
  const g = makeGrid(W, H, 'grass')

  // Main road (vertical)
  fillRect(g, 13, 0, 16, H - 1, 'cobblestone')

  // Cross road (horizontal)
  fillRect(g, 0, 9, W - 1, 12, 'cobblestone')

  // House 1 – top-left
  fillRect(g, 2, 1, 11, 7, 'house-wall')
  fillRect(g, 3, 2, 10, 6, 'wood-floor')
  set(g, 6, 7, 'wood-floor') // doorway

  // House 2 – top-right
  fillRect(g, 17, 1, 28, 7, 'house-wall')
  fillRect(g, 18, 2, 27, 6, 'wood-floor')
  set(g, 22, 7, 'wood-floor')

  // House 3 – bottom-left
  fillRect(g, 2, 13, 11, 20, 'house-wall')
  fillRect(g, 3, 14, 10, 19, 'wood-floor')
  set(g, 6, 13, 'wood-floor')

  // House 4 – bottom-right
  fillRect(g, 17, 13, 28, 20, 'house-wall')
  fillRect(g, 18, 14, 27, 19, 'wood-floor')
  set(g, 22, 13, 'wood-floor')

  // Paths to houses
  fillRect(g, 7, 7, 12, 8, 'path')
  fillRect(g, 17, 7, 22, 8, 'path')
  fillRect(g, 7, 13, 12, 13, 'path')
  fillRect(g, 17, 13, 22, 13, 'path')

  // Market center
  set(g, 14, 10, 'well')
  ;[[11, 9], [11, 11], [18, 9], [18, 11]].forEach(([x, y]) => set(g, x, y, 'barrel'))

  // Signs at intersections
  ;[[12, 8], [17, 8], [12, 13], [17, 13]].forEach(([x, y]) => set(g, x, y, 'sign'))

  // Corner trees
  ;[[0, 0], [1, 0], [0, 1], [28, 0], [29, 0], [28, 1], [0, 20], [1, 21], [28, 20], [29, 21]].forEach(
    ([x, y]) => set(g, x, y, 'tree')
  )

  // Fences around houses
  for (let x = 2; x <= 11; x++) { set(g, x, 0, 'fence') }
  for (let x = 17; x <= 28; x++) { set(g, x, 0, 'fence') }

  return { cells: g, width: W, height: H }
}

// ── 5. Caverna do Rei Goblin ───────────────────────────────────────────────────

function cavernDoReiGoblin(): MapData {
  const W = 22, H = 18
  const g = makeGrid(W, H, 'dungeon-wall')

  // Main cavern
  fillRect(g, 2, 3, 19, 14, 'stone')

  // Irregular walls via rocks
  ;[
    [2, 3], [3, 3], [2, 4], [2, 13], [3, 14], [2, 14],
    [19, 3], [18, 3], [19, 4], [19, 13], [18, 14], [19, 14],
    [7, 3], [7, 4], [14, 3], [14, 4],
  ].forEach(([x, y]) => set(g, x, y, 'rock'))

  // Underground lake
  fillRect(g, 9, 8, 14, 11, 'water')
  ;[[8, 8], [15, 9], [9, 12], [14, 7]].forEach(([x, y]) => set(g, x, y, 'water'))
  ;[[8, 7], [15, 7], [8, 12], [15, 12]].forEach(([x, y]) => set(g, x, y, 'rock'))

  // Throne room at back
  fillRect(g, 8, 3, 13, 7, 'dungeon-floor')
  ;[[11, 4], [9, 5], [13, 5]].forEach(([x, y]) => set(g, x, y, 'chest'))
  ;[[9, 3], [12, 3]].forEach(([x, y]) => set(g, x, y, 'torch'))

  // Torches along walls
  ;[[3, 5], [18, 5], [3, 12], [18, 12]].forEach(([x, y]) => set(g, x, y, 'torch'))

  // Goblin supplies
  ;[[5, 5], [6, 5], [16, 13], [17, 13]].forEach(([x, y]) => set(g, x, y, 'barrel'))

  // Entrance passage at bottom
  fillRect(g, 9, 14, 12, 17, 'dungeon-floor')

  return { cells: g, width: W, height: H }
}

// ── Seed ──────────────────────────────────────────────────────────────────────

const SEED_KEY = 'rpg_maps_seeded_v1'

export function seedExampleMaps() {
  if (typeof window === 'undefined') return
  if (localStorage.getItem(SEED_KEY)) return

  const maps: { name: string; data: MapData }[] = [
    { name: 'Taverna do Dragão',    data: tavernaDoDragao() },
    { name: 'Floresta Encantada',   data: florestaEncantada() },
    { name: 'Dungeon das Sombras',  data: dungeonDasSombras() },
    { name: 'Vila dos Comerciantes', data: vilaDosComerciantes() },
    { name: 'Caverna do Rei Goblin', data: cavernDoReiGoblin() },
  ]

  const entries: MapEntry[] = []

  for (const { name, data } of maps) {
    const id = crypto.randomUUID()
    localStorage.setItem(`rpg_map_${id}`, JSON.stringify(data))
    entries.push({ id, name, width: data.width, height: data.height, savedAt: new Date().toISOString() })
  }

  // Merge with any existing user maps (shouldn't be any on first load, but be safe)
  const existing: MapEntry[] = JSON.parse(localStorage.getItem('rpg_maps') || '[]')
  localStorage.setItem('rpg_maps', JSON.stringify([...entries, ...existing]))
  localStorage.setItem(SEED_KEY, '1')
}
