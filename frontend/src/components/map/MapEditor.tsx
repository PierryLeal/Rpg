'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { Save, Layers, Eye, EyeOff, RotateCcw, Plus, ChevronDown, ChevronRight, Sparkles, Radio } from 'lucide-react'
import { IsometricMap, type IsometricMapHandle, type TileType, type MapCell, type Token } from './IsometricMap'
import { AIMapModal } from './AIMapModal'
import { useMapPublish } from '@/hooks/useMapSync'
import toast from 'react-hot-toast'

// ── Tile Palette (categorized) ─────────────────────────────────────────────────

type TileEntry = { type: TileType; label: string; color: string; hint: string }
type Category = { name: string; tiles: TileEntry[] }

const TILE_CATEGORIES: Category[] = [
  {
    name: '🌿 Terreno',
    tiles: [
      { type: 'grass',         label: 'Grama',       color: '#4e9932', hint: 'Campos e prados' },
      { type: 'dirt',          label: 'Terra',        color: '#a07848', hint: 'Caminho e área aberta' },
      { type: 'cobblestone',   label: 'Calçada',      color: '#909088', hint: 'Ruas de pedra' },
      { type: 'path',          label: 'Trilha',       color: '#ccb070', hint: 'Trilha de estrada' },
      { type: 'forest-floor',  label: 'Floresta',     color: '#2e5820', hint: 'Chão de floresta' },
      { type: 'sand',          label: 'Areia',        color: '#e0bc60', hint: 'Deserto ou praia' },
      { type: 'snow',          label: 'Neve',         color: '#ecf4ff', hint: 'Montanhas e tundra' },
      { type: 'water',         label: 'Água',         color: '#1878c8', hint: 'Rios e lagos' },
      { type: 'swamp',         label: 'Pântano',      color: '#2e4a20', hint: 'Terreno alagado e sombrio' },
      { type: 'ice',           label: 'Gelo',         color: '#c8e8ff', hint: 'Superfície congelada' },
      { type: 'lava',          label: 'Lava',         color: '#ff5500', hint: 'Lava incandescente' },
    ],
  },
  {
    name: '🏰 Interior',
    tiles: [
      { type: 'stone',         label: 'Pedra',        color: '#888684', hint: 'Superfície rochosa' },
      { type: 'wood-floor',    label: 'Madeira',      color: '#a87040', hint: 'Taverna / navio / casa' },
      { type: 'dungeon-floor', label: 'Dungeon',      color: '#36302a', hint: 'Corredor e salas' },
    ],
  },
  {
    name: '🧱 Paredes',
    tiles: [
      { type: 'dungeon-wall',  label: 'Pedra escura', color: '#545048', hint: 'Parede de dungeon' },
      { type: 'brick-wall',    label: 'Tijolo',       color: '#a84e30', hint: 'Parede de tijolo' },
      { type: 'wood-wall',     label: 'Madeira',      color: '#825e34', hint: 'Parede de madeira' },
      { type: 'house-wall',    label: 'Casa',         color: '#d8caa8', hint: 'Parede residencial c/ janela' },
      { type: 'fence',         label: 'Cerca',        color: '#b0844c', hint: 'Cerca baixa' },
      { type: 'pillar',        label: 'Pilar',        color: '#d8d4d0', hint: 'Coluna de pedra' },
    ],
  },
  {
    name: '🌳 Natureza',
    tiles: [
      { type: 'tree',          label: 'Árvore',       color: '#30901e', hint: 'Árvore frondosa' },
      { type: 'pine-tree',     label: 'Pinheiro',     color: '#1c6020', hint: 'Pinheiro triangular' },
      { type: 'rock',          label: 'Rocha',        color: '#7c7878', hint: 'Boulder de pedra' },
      { type: 'mountain',      label: 'Montanha',     color: '#6a6258', hint: 'Pico com neve' },
      { type: 'bush',          label: 'Arbusto',      color: '#2e8022', hint: 'Arbusto baixo' },
      { type: 'flower-patch',  label: 'Flores',       color: '#ff4488', hint: 'Canteiro de flores' },
      { type: 'dead-tree',     label: 'Árvore morta', color: '#4a3018', hint: 'Árvore seca com galhos' },
      { type: 'palm-tree',     label: 'Palmeira',     color: '#9c7840', hint: 'Palmeira tropical' },
      { type: 'cactus',        label: 'Cacto',        color: '#2e7a20', hint: 'Cacto do deserto' },
      { type: 'mushroom',      label: 'Cogumelo',     color: '#cc2222', hint: 'Cogumelo com manchas' },
      { type: 'crystal',       label: 'Cristal',      color: '#4488ff', hint: 'Cristal mágico brilhante' },
    ],
  },
  {
    name: '🏠 Construções',
    tiles: [
      { type: 'house',         label: 'Casa',         color: '#d4b87c', hint: 'Casa com telhado e porta' },
      { type: 'house-large',   label: 'Casa grande',  color: '#c8a870', hint: 'Casa maior com anexo' },
      { type: 'tower',         label: 'Torre',        color: '#888078', hint: 'Torre cilíndrica com amêias' },
      { type: 'ruins',         label: 'Ruínas',       color: '#706858', hint: 'Paredes destruídas e escombros' },
    ],
  },
  {
    name: '🪓 Objetos',
    tiles: [
      { type: 'chest',         label: 'Baú',          color: '#7a5028', hint: 'Baú de tesouro' },
      { type: 'barrel',        label: 'Barril',       color: '#8c5c2c', hint: 'Barril de madeira' },
      { type: 'torch',         label: 'Tocha',        color: '#ff6600', hint: 'Tocha com chama' },
      { type: 'sign',          label: 'Placa',        color: '#8c6030', hint: 'Placa de madeira' },
      { type: 'well',          label: 'Poço',         color: '#888480', hint: 'Poço de pedra' },
      { type: 'campfire',      label: 'Fogueira',     color: '#ff4400', hint: 'Fogueira com pedras' },
      { type: 'tent',          label: 'Tenda',        color: '#8a6040', hint: 'Tenda de acampamento' },
      { type: 'grave',         label: 'Túmulo',       color: '#706858', hint: 'Lápide com cruz' },
      { type: 'lantern',       label: 'Lampião',      color: '#ffee88', hint: 'Lampião em poste' },
      { type: 'cart',          label: 'Carroça',      color: '#9c7040', hint: 'Carroça de madeira' },
      { type: 'cauldron',      label: 'Caldeirão',    color: '#282828', hint: 'Caldeirão borbulhante' },
      { type: 'statue',        label: 'Estátua',      color: '#c8c4c0', hint: 'Estátua de pedra' },
    ],
  },
]

const ALL_TILES_FLAT = TILE_CATEGORIES.flatMap(c => c.tiles)

// Tiles that grow when painted on themselves — each additional click raises elevation (max 5)
const STACKABLE_TILES = new Set<TileType>([
  'tree', 'pine-tree', 'rock', 'bush', 'flower-patch', 'mountain',
  'dead-tree', 'mushroom', 'cactus', 'palm-tree', 'crystal',
  'house', 'house-large', 'tower', 'ruins', 'statue',
])

// ── Monster Palette ────────────────────────────────────────────────────────────

const MONSTER_PALETTE = [
  // ── Humanoids ──────────────────────────────────────────
  { id: 'bandit',    label: 'Bn', name: 'Bandido',     color: '#7a5a2a', hp: 11,  cr: '1/8' },
  { id: 'guard',     label: 'Gd', name: 'Guarda',      color: '#5a6a8a', hp: 16,  cr: '1/8' },
  { id: 'knight',    label: 'Kn', name: 'Cavaleiro',   color: '#8a8aaa', hp: 52,  cr: '3'   },
  { id: 'mage',      label: 'Mg', name: 'Mago',        color: '#5a2a8a', hp: 40,  cr: '6'   },
  { id: 'rogue',     label: 'Rg', name: 'Ladino',      color: '#2a4a2a', hp: 27,  cr: '2'   },
  { id: 'barbarian', label: 'Bb', name: 'Bárbaro',     color: '#8a3a1a', hp: 67,  cr: '5'   },
  // ── Orcs & Goblins ─────────────────────────────────────
  { id: 'goblin',    label: 'Gb', name: 'Goblin',      color: '#4a7a2a', hp: 7,   cr: '1/4' },
  { id: 'goblin_c',  label: 'Gc', name: 'Cap. Goblin', color: '#3a6a1a', hp: 21,  cr: '1'   },
  { id: 'orc',       label: 'Or', name: 'Orc',         color: '#c7522a', hp: 15,  cr: '1/2' },
  { id: 'orc_c',     label: 'Oc', name: 'Cap. Orc',    color: '#a83818', hp: 42,  cr: '2'   },
  { id: 'kobold',    label: 'Kb', name: 'Kobold',      color: '#8a4a1a', hp: 5,   cr: '1/8' },
  // ── Undead ─────────────────────────────────────────────
  { id: 'skeleton',  label: 'Sk', name: 'Esqueleto',   color: '#ccc5a0', hp: 13,  cr: '1/4' },
  { id: 'zombie',    label: 'Zm', name: 'Zumbi',       color: '#5a7a4e', hp: 22,  cr: '1/4' },
  { id: 'ghost',     label: 'Gh', name: 'Fantasma',    color: '#aaccff', hp: 45,  cr: '4'   },
  { id: 'vampire',   label: 'Va', name: 'Vampiro',     color: '#6a0a0a', hp: 144, cr: '13'  },
  { id: 'lich',      label: 'Li', name: 'Lich',        color: '#2a0066', hp: 135, cr: '21'  },
  // ── Beasts ─────────────────────────────────────────────
  { id: 'wolf',      label: 'Wf', name: 'Lobo',        color: '#8b6914', hp: 11,  cr: '1/4' },
  { id: 'werewolf',  label: 'Wl', name: 'Lobisomem',   color: '#4a3a2a', hp: 58,  cr: '3'   },
  // ── Giants & Trolls ────────────────────────────────────
  { id: 'troll',     label: 'Tr', name: 'Troll',       color: '#2d5a1b', hp: 84,  cr: '5'   },
  { id: 'giant',     label: 'Gi', name: 'Gigante',     color: '#b08050', hp: 114, cr: '7'   },
  // ── Cultists ───────────────────────────────────────────
  { id: 'cultist',   label: 'Cu', name: 'Cultista',    color: '#4a0060', hp: 9,   cr: '1/8' },
  { id: 'fanatic',   label: 'Fm', name: 'Fanático',    color: '#6a0040', hp: 22,  cr: '2'   },
  // ── Boss Monsters ──────────────────────────────────────
  { id: 'dragon',    label: 'Dr', name: 'Dragão',      color: '#b22222', hp: 178, cr: '17'  },
  { id: 'dragon_v',  label: 'Dv', name: 'Dragão Verd.',color: '#1a6a1a', hp: 207, cr: '22'  },
  // ── Players ────────────────────────────────────────────
  { id: 'player',    label: 'P1', name: 'Jogador',     color: '#4a90d9', hp: 30,  cr: '-'   },
]

// ── Helpers ────────────────────────────────────────────────────────────────────

type Tool = 'paint' | 'erase' | 'fog' | 'token' | 'reveal'

const MAP_W_DEFAULT = 40
const MAP_H_DEFAULT = 30

function createEmptyCell(x: number, y: number, type: TileType = 'grass'): MapCell {
  return { x, y, type, elevation: 0, foggy: false }
}

function createEmptyMap(w: number, h: number): MapCell[][] {
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => createEmptyCell(x, y, 'grass'))
  )
}

// ── Component ──────────────────────────────────────────────────────────────────

export function MapEditor({ mapId, sessionId }: { mapId?: string; sessionId?: string }) {
  const [mapWidth, setMapWidth]   = useState(MAP_W_DEFAULT)
  const [mapHeight, setMapHeight] = useState(MAP_H_DEFAULT)

  const [cells, setCells] = useState<MapCell[][]>(() => {
    if (mapId) {
      try {
        const saved = localStorage.getItem(`rpg_map_${mapId}`)
        if (saved) {
          const data = JSON.parse(saved)
          setMapWidth(data.width)
          setMapHeight(data.height)
          return data.cells
        }
      } catch {}
    }
    return createEmptyMap(MAP_W_DEFAULT, MAP_H_DEFAULT)
  })

  const [tokens, setTokens] = useState<Token[]>([])
  const [mapName, setMapName] = useState(() => {
    if (mapId) {
      try {
        const maps = JSON.parse(localStorage.getItem('rpg_maps') || '[]')
        return maps.find((m: any) => m.id === mapId)?.name ?? 'Novo Mapa'
      } catch {}
    }
    return 'Novo Mapa'
  })

  const [showAI,        setShowAI]        = useState(false)
  const [selectedTile, setSelectedTile] = useState<TileType>('grass')
  const [tool, setTool]                 = useState<Tool>('paint')
  const [brushSize, setBrushSize]       = useState(1)
  const [brushShape, setBrushShape]     = useState<'square' | 'circle'>('square')
  const [showFog, setShowFog]           = useState(true)
  const [isSaving, setIsSaving]         = useState(false)
  const [selectedMonster, setSelectedMonster] = useState(MONSTER_PALETTE[0])
  const [openCategories, setOpenCategories]   = useState<Record<string, boolean>>({ '🌿 Terreno': true })

  const isDM = true
  const mapRef = useRef<IsometricMapHandle>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { publish, publishing } = useMapPublish(sessionId ?? null)

  // ── Auto-save ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapId) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => save(false), 1500)
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cells])

  // ── Brush ─────────────────────────────────────────────────────────────────────
  // Apply AI-generated map (terrain + enemy tokens)
  const applyAIMap = useCallback((aiCells: MapCell[][], aiTokens: Token[], w: number, h: number) => {
    setCells(aiCells)
    setMapWidth(w)
    setMapHeight(h)
    if (aiTokens.length > 0) setTokens(aiTokens)
    publish(aiCells)
    const msg = aiTokens.length > 0
      ? `Mapa IA: ${w}×${h} tiles · ${aiTokens.length} inimigo${aiTokens.length > 1 ? 's' : ''}`
      : `Mapa IA aplicado — ${w}×${h} tiles`
    toast.success(msg)
  }, [publish])

  const applyBrush = useCallback((cx: number, cy: number) => {
    setCells(prev => {
      const next = prev.map(row => row.map(cell => ({ ...cell })))
      const r = brushSize - 1

      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (brushShape === 'circle') {
            const dist = Math.sqrt(dx * dx + dy * dy)
            if (dist > r + 0.5) continue
          }
          const tx = cx + dx; const ty = cy + dy
          if (!next[ty]?.[tx]) continue

          if (tool === 'erase') {
            next[ty][tx].type = 'grass'
            next[ty][tx].elevation = 0
            next[ty][tx].ground = undefined
          } else if (tool === 'fog') {
            next[ty][tx].foggy = !next[cy]?.[cx]?.foggy
          } else if (tool === 'reveal') {
            next[ty][tx].foggy = false
          } else {
            if (STACKABLE_TILES.has(selectedTile) && next[ty][tx].type === selectedTile) {
              // Painting same stackable tile → increase elevation (max 5)
              next[ty][tx].elevation = Math.min(5, (next[ty][tx].elevation || 0) + 1)
            } else {
              const prevType = next[ty][tx].type
              next[ty][tx].type = selectedTile
              next[ty][tx].elevation = 0
              // Preserve underlying terrain when placing nature on top of it
              if (STACKABLE_TILES.has(selectedTile) && !STACKABLE_TILES.has(prevType)) {
                next[ty][tx].ground = prevType
              } else {
                next[ty][tx].ground = undefined
              }
            }
          }
        }
      }
      publish(next)
      return next
    })
  }, [tool, selectedTile, brushSize, brushShape, publish])

  const handleCellClick = useCallback((x: number, y: number) => {
    if (tool === 'token') {
      setTokens(prev => {
        const filtered = prev.filter(t => !(t.x === x && t.y === y))
        return [...filtered, {
          id: crypto.randomUUID(),
          x, y,
          label: selectedMonster.label,
          color: selectedMonster.color,
          isPlayer: selectedMonster.id === 'player',
          hp: selectedMonster.hp,
          maxHp: selectedMonster.hp,
        }]
      })
      return
    }
    applyBrush(x, y)
  }, [tool, selectedMonster, applyBrush])

  // ── Expand ────────────────────────────────────────────────────────────────────
  const expandRight = () => {
    const add = 8
    setCells(prev => prev.map((row, y) => [...row, ...Array.from({ length: add }, (_, i) => createEmptyCell(row.length + i, y))]))
    setMapWidth(w => w + add)
  }
  const expandDown = () => {
    const add = 8
    setCells(prev => [...prev, ...Array.from({ length: add }, (_, y) =>
      Array.from({ length: mapWidth }, (_, x) => createEmptyCell(x, mapHeight + y))
    )])
    setMapHeight(h => h + add)
  }
  const expandLeft = () => {
    const add = 4
    setCells(prev => prev.map((row, y) => [
      ...Array.from({ length: add }, (_, i) => createEmptyCell(i, y)),
      ...row.map(c => ({ ...c, x: c.x + add })),
    ]))
    setMapWidth(w => w + add)
  }
  const expandUp = () => {
    const add = 4
    setCells(prev => [
      ...Array.from({ length: add }, (_, y) => Array.from({ length: mapWidth }, (_, x) => createEmptyCell(x, y))),
      ...prev.map((row, y) => row.map(c => ({ ...c, y: c.y + add }))),
    ])
    setMapHeight(h => h + add)
  }

  // ── Save ──────────────────────────────────────────────────────────────────────
  function save(notify = true) {
    const id = mapId ?? crypto.randomUUID()
    localStorage.setItem(`rpg_map_${id}`, JSON.stringify({ cells, width: mapWidth, height: mapHeight }))
    const maps = JSON.parse(localStorage.getItem('rpg_maps') || '[]')
    const idx = maps.findIndex((m: any) => m.id === id)
    const entry = { id, name: mapName, width: mapWidth, height: mapHeight, savedAt: new Date().toISOString() }
    if (idx >= 0) maps[idx] = entry; else maps.push(entry)
    localStorage.setItem('rpg_maps', JSON.stringify(maps))
    if (notify) {
      setIsSaving(true); setTimeout(() => setIsSaving(false), 1200)
      toast.success('Mapa salvo!')
    }
  }

  function reset() {
    setCells(createEmptyMap(mapWidth, mapHeight)); setTokens([])
    toast('Mapa reiniciado', { icon: '🗺️' })
  }

  function revealAll() {
    setCells(prev => prev.map(row => row.map(c => ({ ...c, foggy: false }))))
    toast.success('Névoa de guerra removida')
  }

  const displayCells = showFog ? cells : cells.map(row => row.map(c => ({ ...c, foggy: false })))
  const activeTileInfo = ALL_TILES_FLAT.find(t => t.type === selectedTile)

  const toggleCategory = (name: string) =>
    setOpenCategories(prev => ({ ...prev, [name]: !prev[name] }))

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <>
    {showAI && (
      <AIMapModal
        onClose={() => setShowAI(false)}
        onAccept={(cells, tokens, w, h) => applyAIMap(cells, tokens, w, h)}
      />
    )}
    <div className="flex h-full bg-dnd-dark-bg overflow-hidden">

      {/* ── Sidebar ────────────────────────────────────────────────────────── */}
      <aside className="w-56 flex-shrink-0 flex flex-col border-r border-dnd-gold/20 bg-dnd-dark-bg overflow-y-auto">

        {/* Map info */}
        <div className="p-3 border-b border-dnd-gold/20">
          <input
            value={mapName}
            onChange={e => setMapName(e.target.value)}
            className="w-full bg-transparent font-cinzel font-bold text-dnd-gold text-xs border-b border-transparent hover:border-dnd-gold/30 focus:border-dnd-gold focus:outline-none pb-0.5"
          />
          <p className="font-merriweather text-[10px] text-dnd-parchment/30 mt-0.5">
            {mapWidth}×{mapHeight} tiles
          </p>
        </div>

        {/* Tools */}
        <SideSection title="Ferramenta">
          {([
            { id: 'paint',  label: 'Pintar',  icon: '🖌️' },
            { id: 'erase',  label: 'Apagar',  icon: '🌿' },
            { id: 'fog',    label: 'Névoa',   icon: '🌫️' },
            { id: 'reveal', label: 'Revelar', icon: '👁️' },
            { id: 'token',  label: 'Token',   icon: '👹' },
          ] as { id: Tool; label: string; icon: string }[]).map(t => (
            <ToolBtn key={t.id} active={tool === t.id} onClick={() => setTool(t.id)}>
              {t.icon} {t.label}
            </ToolBtn>
          ))}
        </SideSection>

        {/* Brush controls */}
        {tool !== 'token' && (
          <SideSection title="Pincel">
            <div className="px-1 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-merriweather text-[10px] text-dnd-parchment/50">
                  Tamanho: <span className="text-dnd-gold font-bold">{brushSize}</span>
                </span>
                <div className="flex gap-1">
                  {(['square', 'circle'] as const).map(s => (
                    <button key={s} onClick={() => setBrushShape(s)}
                      className={`px-1.5 py-0.5 rounded text-[11px] border transition-all ${brushShape === s ? 'border-dnd-gold/60 text-dnd-gold bg-dnd-gold/10' : 'border-dnd-stone/30 text-dnd-parchment/40'}`}>
                      {s === 'square' ? '▪' : '●'}
                    </button>
                  ))}
                </div>
              </div>
              <input type="range" min={1} max={7} step={1} value={brushSize}
                onChange={e => setBrushSize(Number(e.target.value))}
                className="w-full accent-yellow-600" />
              <div className="flex justify-between text-[9px] text-dnd-parchment/20 font-cinzel">
                <span>1</span><span>4</span><span>7</span>
              </div>

              {/* Brush preview */}
              <div className="flex justify-center py-1">
                <BrushPreview size={brushSize} shape={brushShape} />
              </div>
            </div>
          </SideSection>
        )}

        {/* Tile palette (categorized, collapsible) */}
        {tool === 'paint' && (
          <div className="border-b border-dnd-gold/10">
            <p className="px-3 pt-2.5 pb-1 font-cinzel text-[9px] uppercase tracking-widest text-dnd-gold/40">Tiles</p>
            {TILE_CATEGORIES.map(cat => (
              <div key={cat.name}>
                <button
                  onClick={() => toggleCategory(cat.name)}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-cinzel text-dnd-parchment/55 hover:text-dnd-parchment/80 transition-colors"
                >
                  <span>{cat.name}</span>
                  {openCategories[cat.name]
                    ? <ChevronDown className="w-3 h-3" />
                    : <ChevronRight className="w-3 h-3" />}
                </button>
                {openCategories[cat.name] && (
                  <div className="px-2 pb-1.5 space-y-0.5">
                    {cat.tiles.map(tile => (
                      <button
                        key={tile.type}
                        title={tile.hint}
                        onClick={() => setSelectedTile(tile.type)}
                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left transition-all duration-100 ${
                          selectedTile === tile.type
                            ? 'bg-dnd-gold/15 text-dnd-gold border border-dnd-gold/40'
                            : 'text-dnd-parchment/55 hover:bg-dnd-stone/15 hover:text-dnd-parchment/80'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-sm flex-shrink-0 border border-black/30"
                          style={{ background: tile.color }}
                        />
                        <span className="font-cinzel text-[10px] truncate">{tile.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Monster palette */}
        {tool === 'token' && (
          <SideSection title="Tokens">
            {MONSTER_PALETTE.map(m => (
              <button key={m.id} onClick={() => setSelectedMonster(m)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left transition-all duration-100 ${
                  selectedMonster.id === m.id
                    ? 'bg-dnd-gold/15 text-dnd-gold border border-dnd-gold/40'
                    : 'text-dnd-parchment/55 hover:bg-dnd-stone/15 hover:text-dnd-parchment'
                }`}>
                <span className="w-5 h-5 rounded-full border flex items-center justify-center text-[8px] font-cinzel flex-shrink-0"
                  style={{ borderColor: m.color, color: m.color }}>{m.label}</span>
                <div className="min-w-0">
                  <p className="font-cinzel text-[10px] truncate">{m.name}</p>
                  <p className="font-merriweather text-[9px] text-dnd-parchment/30">CR {m.cr} • {m.hp} PV</p>
                </div>
              </button>
            ))}
          </SideSection>
        )}

        {/* Token list */}
        {tokens.length > 0 && (
          <SideSection title={`Tokens no mapa (${tokens.length})`}>
            {tokens.map(t => (
              <div key={t.id} className="flex items-center gap-2 px-2 py-1 text-[10px]">
                <span className="w-3.5 h-3.5 rounded-full flex-shrink-0" style={{ background: t.color }} />
                <span className="font-cinzel text-dnd-parchment/60 truncate">{t.label} ({t.x},{t.y})</span>
                <button onClick={() => setTokens(p => p.filter(tk => tk.id !== t.id))}
                  className="ml-auto text-red-400/50 hover:text-red-400 text-sm">×</button>
              </div>
            ))}
          </SideSection>
        )}

        {/* Rotation */}
        <SideSection title="Câmera">
          <div className="px-1 flex gap-1.5">
            <button onClick={() => mapRef.current?.rotate(-1)}
              className="flex-1 btn-dnd-secondary flex items-center justify-center gap-1 text-[11px] py-1.5"
              title="Girar esquerda (Q)">
              ↺ <span className="font-cinzel text-[10px]">Esq</span>
            </button>
            <button onClick={() => mapRef.current?.rotate(1)}
              className="flex-1 btn-dnd-secondary flex items-center justify-center gap-1 text-[11px] py-1.5"
              title="Girar direita (E)">
              ↻ <span className="font-cinzel text-[10px]">Dir</span>
            </button>
          </div>
          <p className="text-center font-cinzel text-[9px] text-dnd-parchment/25 pt-0.5">
            ou teclas Q / E • arrastar btn direito
          </p>
        </SideSection>

        {/* Actions */}
        <div className="p-3 border-t border-dnd-gold/20 space-y-2 mt-auto">
          <button onClick={() => setShowAI(true)}
            className="btn-dnd-primary w-full flex items-center gap-2 text-[11px] py-1.5 justify-center">
            <Sparkles className="w-3 h-3" /> Gerar com IA
          </button>
          {sessionId && (
            <div className={`flex items-center gap-2 px-2 py-1 rounded text-[10px] font-cinzel ${
              publishing ? 'text-yellow-400' : 'text-green-400/60'
            }`}>
              <Radio className="w-3 h-3" />
              {publishing ? 'Publicando...' : 'Ao vivo para jogadores'}
            </div>
          )}
          <button onClick={() => setShowFog(!showFog)}
            className="btn-dnd-secondary w-full flex items-center gap-2 text-[11px] py-1.5 justify-center">
            {showFog ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            {showFog ? 'Ver sem névoa' : 'Mostrar névoa'}
          </button>
          <button onClick={revealAll}
            className="btn-dnd-secondary w-full flex items-center gap-2 text-[11px] py-1.5 justify-center">
            <Layers className="w-3 h-3" /> Revelar Tudo
          </button>
          <button onClick={() => save(true)}
            className={`btn-dnd-primary w-full flex items-center gap-2 text-[11px] py-1.5 justify-center transition-all ${isSaving ? 'opacity-70' : ''}`}>
            <Save className="w-3 h-3" /> {isSaving ? 'Salvando...' : 'Salvar'}
          </button>
          <button onClick={reset}
            className="w-full flex items-center gap-2 text-[11px] py-1.5 justify-center rounded border border-red-900/30 text-red-400/60 hover:bg-red-900/20 hover:text-red-400 transition-all font-cinzel">
            <RotateCcw className="w-3 h-3" /> Reiniciar
          </button>
        </div>
      </aside>

      {/* ── Map Area ───────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        <div className="flex justify-center py-1 border-b border-dnd-gold/10 flex-shrink-0">
          <button onClick={expandUp}
            className="flex items-center gap-1 px-3 py-0.5 rounded text-[10px] font-cinzel text-dnd-parchment/30 hover:text-dnd-gold hover:bg-dnd-gold/10 transition-all">
            <Plus className="w-2.5 h-2.5" /> +4 linhas (cima)
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="flex items-center px-1 border-r border-dnd-gold/10 flex-shrink-0">
            <button onClick={expandLeft}
              className="flex flex-col items-center gap-1 p-1 rounded text-[10px] font-cinzel text-dnd-parchment/30 hover:text-dnd-gold hover:bg-dnd-gold/10 transition-all">
              <Plus className="w-2.5 h-2.5" />
              <span className="[writing-mode:vertical-rl] text-[9px]">+4</span>
            </button>
          </div>

          {/* Canvas */}
          <div className="flex-1 overflow-hidden relative">
            <IsometricMap
              ref={mapRef}
              width={mapWidth}
              height={mapHeight}
              tileSize={52}
              cells={displayCells}
              tokens={tokens}
              isDM={isDM}
              onCellClick={handleCellClick}
              onCellDrag={applyBrush}
            />

            {/* Active tool badge */}
            <div className="absolute top-2 left-2 pointer-events-none">
              <div className="dnd-panel px-3 py-1.5 text-[11px] font-cinzel text-dnd-gold/70 flex items-center gap-2">
                {tool === 'paint' ? (
                  <>
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-black/30"
                      style={{ background: activeTileInfo?.color ?? '#888' }}
                    />
                    <span>{activeTileInfo?.label ?? selectedTile}</span>
                  </>
                ) : tool === 'erase' ? '🌿 Apagando'
                  : tool === 'fog'    ? '🌫️ Névoa'
                  : tool === 'reveal' ? '👁️ Revelando'
                  : `👹 ${selectedMonster.name}`}
                {tool !== 'token' && (
                  <span className="text-dnd-parchment/30 text-[10px]">
                    {brushShape === 'circle' ? '●' : '▪'} {brushSize}px
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center px-1 border-l border-dnd-gold/10 flex-shrink-0">
            <button onClick={expandRight}
              className="flex flex-col items-center gap-1 p-1 rounded text-[10px] font-cinzel text-dnd-parchment/30 hover:text-dnd-gold hover:bg-dnd-gold/10 transition-all">
              <Plus className="w-2.5 h-2.5" />
              <span className="[writing-mode:vertical-rl] text-[9px]">+8</span>
            </button>
          </div>
        </div>

        <div className="flex justify-center py-1 border-t border-dnd-gold/10 flex-shrink-0">
          <button onClick={expandDown}
            className="flex items-center gap-1 px-3 py-0.5 rounded text-[10px] font-cinzel text-dnd-parchment/30 hover:text-dnd-gold hover:bg-dnd-gold/10 transition-all">
            <Plus className="w-2.5 h-2.5" /> +8 linhas (baixo)
          </button>
        </div>
      </div>
    </div>
    </>
  )
}

// ── Brush Preview ──────────────────────────────────────────────────────────────

function BrushPreview({ size, shape }: { size: number; shape: 'square' | 'circle' }) {
  const max = 7
  const cells = Array.from({ length: max }, (_, row) =>
    Array.from({ length: max }, (_, col) => {
      const cx = Math.floor(max / 2); const cy = Math.floor(max / 2)
      const dx = col - cx; const dy = row - cy
      const r = size - 1
      if (shape === 'circle') return Math.sqrt(dx * dx + dy * dy) <= r + 0.5
      return Math.abs(dx) <= r && Math.abs(dy) <= r
    })
  )
  return (
    <div className="grid gap-px" style={{ gridTemplateColumns: `repeat(${max}, 1fr)` }}>
      {cells.flat().map((active, i) => (
        <div key={i}
          className={`w-2.5 h-2.5 rounded-[1px] ${active ? 'bg-dnd-gold/70' : 'bg-dnd-stone/20'}`}
        />
      ))}
    </div>
  )
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function SideSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-dnd-gold/10">
      <p className="px-3 pt-2.5 pb-1 font-cinzel text-[9px] uppercase tracking-widest text-dnd-gold/40">{title}</p>
      <div className="px-2 pb-2 space-y-0.5">{children}</div>
    </div>
  )
}

function ToolBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-left font-cinzel text-[11px] transition-all duration-100 ${
        active
          ? 'bg-dnd-gold/15 text-dnd-gold border border-dnd-gold/40'
          : 'text-dnd-parchment/55 hover:bg-dnd-stone/15 hover:text-dnd-parchment'
      }`}>
      {children}
    </button>
  )
}
