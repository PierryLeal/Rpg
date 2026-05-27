import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import type { MapCell, TileType } from '@/components/map/IsometricMap'
import type { Token } from '@/components/map/IsometricMap'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// ── System prompt ──────────────────────────────────────────────────────────────

const SYSTEM = `You are an expert Dungeon Master creating tactical battle maps for D&D 5e. You have deep knowledge of D&D lore, monster stats, and what makes encounters feel cinematic and fun.

Given a scene description you output ONE JSON object — no markdown, no comments:
{
  "cells": [["tile",...], ...],
  "tokens": [{"x":4,"y":7,"label":"Li","color":"#8b008b","hp":135,"maxHp":135},...]
}

━━━ TILE VOCABULARY ━━━
terrain:   grass  dirt  cobblestone  path  forest-floor  water  sand  snow  stone  wood-floor  dungeon-floor  lava  swamp  ice
walls:     dungeon-wall  brick-wall  wood-wall  house-wall  fence  pillar
nature:    tree  pine-tree  rock  bush  flower-patch  mountain  dead-tree  mushroom  cactus  palm-tree  crystal
buildings: house  house-large  tower  ruins
objects:   chest  barrel  torch  sign  well  campfire  tent  grave  lantern  cart  cauldron  statue
special:   void

━━━ SPATIAL RULES (CRITICAL) ━━━
Tiles must form REGIONS not random scatter:
  WRONG: swamp grass swamp grass swamp  ← checkerboard, never do this
  RIGHT: swamp swamp swamp swamp grass  ← zones blending at edges

- cells[0]=north row, cells[row][col], every row = exactly WIDTH columns
- Terrain transitions: water→sand→grass, lava→stone→dungeon-floor, swamp→forest-floor→dirt
- Use 3×3+ clusters of the same tile; vary only at edges
- Keep wide open corridors (2+ tiles) for movement
- Objects and walls break up open space tactically (cover, chokepoints)

━━━ BIOME GUIDE ━━━
DUNGEON    → dungeon-wall border (2 tiles), dungeon-floor rooms, 2-tile corridors linking rooms, scatter torch/barrel/chest inside
CAVE/LAIR  → stone+dungeon-wall perimeter, wide stone/dungeon-floor chamber, lava pools 3×3+, crystal veins along walls, rock clusters
SWAMP      → swamp base (70%), water pools 3×3+ min, dead-tree clusters, mushroom patches, zero checkerboard
FOREST     → forest-floor base, dense tree/pine-tree zones (4×4+), dirt/grass path winding through, rock/bush for cover
VILLAGE    → cobblestone streets in cross or L pattern, house/house-large beside streets, well/sign at plaza, tree borders
CAMP       → dirt/grass base, tent clusters, campfire centers, barrel/cart scattered, fence perimeter on one side
TEMPLE     → stone or dungeon-floor base, pillar rows flanking center aisle, altar (statue/cauldron) at far end, torch at intervals
BEACH/COAST→ sand near water, grass inland, rock/cliff formations, water fills 30%+ of map

━━━ ENCOUNTER RULES ━━━
- Place tokens ONLY when description mentions enemies, creatures, or NPCs
- x/y on walkable tile (NOT dungeon-wall, brick-wall, wood-wall, house-wall, water, lava, void)
- x in [0, WIDTH-1], y in [0, HEIGHT-1]
- Boss: center of navigable area, or at altar/throne/lair back
- Minions: tactical positions — flanks, chokepoints, behind cover, NOT clustered on boss
- 2-char label max: Dr=dragon, Li=lich, Va=vampire, Tr=troll, Or=orc, Gb=goblin, Sk=skeleton, Zm=zombie, Wf=wolf, Kb=kobold, Bn=bandit, Cu=cultist, Gd=guard, Gi=giant
- HP reference (D&D 5e): dragon 178, lich 135, vampire 144, troll 84, giant 114, orc 15, goblin 7, skeleton 13, zombie 22, kobold 5, bandit 11, wolf 11
- Color: boss=dark red #8b0000, undead=grey #9a9080 or purple #6b3fa0, beasts=brown #8b6914, orcs=#c7522a, goblins=#6ab04c, cultists=#6b3fa0`

// ── Tile validation ────────────────────────────────────────────────────────────

const VALID = new Set([
  'grass','dirt','cobblestone','path','forest-floor','water','sand','snow','stone',
  'wood-floor','dungeon-floor','lava','swamp','ice',
  'dungeon-wall','brick-wall','wood-wall','house-wall','fence','pillar',
  'tree','pine-tree','rock','bush','flower-patch','mountain','dead-tree','mushroom',
  'cactus','palm-tree','crystal',
  'house','house-large','tower','ruins',
  'chest','barrel','torch','sign','well','campfire','tent','grave','lantern','cart','cauldron','statue',
  'void',
])

const BLOCKED = new Set([
  'dungeon-wall','brick-wall','wood-wall','house-wall','water','lava','void',
])

function tile(v: unknown): TileType {
  return (typeof v === 'string' && VALID.has(v) ? v : 'grass') as TileType
}

// ── Route ──────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const { description, width, height } = await req.json() as {
    description: string; width: number; height: number
  }

  const w = Math.min(Math.max(width  || 20, 10), 40)
  const h = Math.min(Math.max(height || 16, 8),  35)

  const userMsg =
    `Create a ${w}×${h} D&D 5e battle map.\n\n` +
    `Scene: ${description}\n\n` +
    `Output exactly ${h} rows of exactly ${w} tiles in cells[][]. ` +
    `If enemies are mentioned, add tokens[] with tactical placement.`

  const msg = await client.messages.create({
    model:      'claude-sonnet-4-6',
    max_tokens: 8192,
    system:     SYSTEM,
    messages:   [{ role: 'user', content: userMsg }],
  })

  const raw = msg.content[0].type === 'text' ? msg.content[0].text : ''

  // Extract JSON — handle preamble/postamble
  const s = raw.indexOf('{')
  const e = raw.lastIndexOf('}')
  if (s === -1 || e === -1) {
    console.error('No JSON:\n', raw.slice(0, 400))
    return NextResponse.json({ error: 'Resposta inválida da IA', raw: raw.slice(0, 300) }, { status: 500 })
  }

  let parsed: { cells?: unknown[][]; tokens?: unknown[] }
  try {
    parsed = JSON.parse(raw.slice(s, e + 1))
  } catch (err) {
    return NextResponse.json({ error: `JSON inválido: ${err}` }, { status: 500 })
  }

  // Build cells grid
  const cells: MapCell[][] = Array.from({ length: h }, (_, y) => {
    const row = Array.isArray(parsed.cells?.[y]) ? parsed.cells![y] : []
    return Array.from({ length: w }, (_, x) => ({
      x, y, type: tile(row[x]), elevation: 0, foggy: false,
    }))
  })

  // Build tokens — validate position and walkability
  const rawTokens = Array.isArray(parsed.tokens) ? parsed.tokens : []
  const tokens: Token[] = rawTokens
    .filter((t): t is Record<string, unknown> => t !== null && typeof t === 'object')
    .map(t => ({
      id:       crypto.randomUUID(),
      x:        Math.round(Number(t.x ?? 0)),
      y:        Math.round(Number(t.y ?? 0)),
      label:    String(t.label ?? '?').slice(0, 2),
      color:    String(t.color ?? '#c7522a'),
      isPlayer: false,
      hp:       Number(t.hp ?? 10),
      maxHp:    Number(t.maxHp ?? t.hp ?? 10),
    }))
    .filter(t =>
      t.x >= 0 && t.x < w && t.y >= 0 && t.y < h &&
      !BLOCKED.has(cells[t.y]?.[t.x]?.type ?? 'void')
    )

  return NextResponse.json({ cells, tokens, width: w, height: h })
}
