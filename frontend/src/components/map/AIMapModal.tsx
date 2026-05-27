'use client'

import { useState, useRef } from 'react'
import { Sparkles, X, Loader2, RefreshCw } from 'lucide-react'
import type { MapCell, Token } from './IsometricMap'

// ── Inspiration examples (DM-style scene descriptions) ────────────────────────

const EXAMPLES = [
  {
    tag: '🐉 Dragão',
    text: 'Covil vulcânico de um dragão vermelho. Câmara imensa de pedra com poças de lava, pilhas de ouro e cristais. O dragão fica no centro, cercado por 4 kobolds servidores que patrulham as entradas.',
  },
  {
    tag: '💀 Lich',
    text: 'Câmara funerária profunda de um lich. Paredes de pedra com tochas sinistras, duas fileiras de pilares, altar com caldeirão no fundo. O lich está no altar, 6 esqueletos guerreiros espalhados entre os pilares.',
  },
  {
    tag: '🏹 Emboscada',
    text: 'Floresta densa com trilha central de terra. Goblins em emboscada: 8 goblins escondidos entre as árvores nas bordas, um líder goblin atrás de uma rocha grande no meio.',
  },
  {
    tag: '🌿 Pântano',
    text: 'Pântano sombrio ao anoitecer. Água escura entre árvores mortas retorcidas, cogumelos bioluminescentes, névoa rasteira. Um troll enorme no centro e 4 orcs avançando pela beira das poças.',
  },
  {
    tag: '🏘️ Vilarejo',
    text: 'Vilarejo pequeno atacado. Ruas de pedra em cruz, casas ao redor, poço central. 6 bandidos saqueando — 2 na praça, 2 nas ruas laterais, 1 capitão na porta da taverna maior.',
  },
  {
    tag: '🔮 Templo',
    text: 'Templo subterrâneo de culto. Piso de pedra, duas fileiras de pilares, altar com estátua no fundo. Um fanático mestre realizando ritual no altar, 5 cultistas em semicírculo ao redor.',
  },
  {
    tag: '⛰️ Passagem',
    text: 'Passagem montanhosa estreita com neve e gelo. Pedras grandes dos dois lados formando cobertura. Patrulha inimiga: 1 orc-capitão e 5 orcs bloqueando a passagem no meio.',
  },
  {
    tag: '☠️ Cemitério',
    text: 'Cemitério abandonado à noite. Lápides e túmulos espalhados sobre grama escura, árvores mortas, névoa. 8 esqueletos emergindo dos túmulos espalhados, nenhum líder — horda.',
  },
]

const SIZES = [
  { label: 'Pequeno  15×12', w: 15, h: 12 },
  { label: 'Médio    25×20', w: 25, h: 20 },
  { label: 'Grande   35×28', w: 35, h: 28 },
]

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  onClose:  () => void
  onAccept: (cells: MapCell[][], tokens: Token[], width: number, height: number) => void
}

export function AIMapModal({ onClose, onAccept }: Props) {
  const [description, setDescription] = useState('')
  const [sizeIdx,     setSizeIdx]     = useState(1)
  const [loading,     setLoading]     = useState(false)
  const [elapsed,     setElapsed]     = useState(0)
  const [result,      setResult]      = useState<{
    cells: MapCell[][]; tokens: Token[]; w: number; h: number
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const tickerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const size = SIZES[sizeIdx]

  async function generate() {
    if (!description.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    setElapsed(0)
    if (tickerRef.current) clearInterval(tickerRef.current)
    const t0 = Date.now()
    tickerRef.current = setInterval(
      () => setElapsed(Math.round((Date.now() - t0) / 100) / 10), 100
    )

    try {
      const res  = await fetch('/api/ai/generate-map', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ description, width: size.w, height: size.h }),
      })
      const data = await res.json()
      if (!res.ok || data.error) throw new Error(data.error ?? 'Erro desconhecido')
      setResult({ cells: data.cells, tokens: data.tokens ?? [], w: data.width, h: data.height })
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
      if (tickerRef.current) clearInterval(tickerRef.current)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm">
      <div className="dnd-panel w-[580px] max-h-[94vh] flex flex-col overflow-hidden shadow-2xl">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-dnd-gold/20">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-dnd-gold" />
            <span className="font-cinzel text-sm text-dnd-gold">Criar Mapa — Caderno do Mestre</span>
          </div>
          <button onClick={onClose} className="text-dnd-parchment/35 hover:text-dnd-parchment/80 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">

          {/* ── Description ─────────────────────────────────────────────── */}
          <div className="px-5 pt-4 pb-3">
            <label className="block font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50 mb-2.5">
              Descreva a cena como um mestre descreveria para os jogadores
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') generate() }}
              autoFocus
              rows={5}
              placeholder="Ex: Pântano sombrio ao anoitecer. Água escura entre árvores mortas, cogumelos bioluminescentes e névoa rasteira. Um troll enorme aguarda no centro, com 4 orcs patrulhando as bordas das poças..."
              className="w-full bg-black/30 border border-dnd-stone/25 rounded-lg px-3.5 py-3 font-merriweather text-[12px] text-dnd-parchment/85 placeholder-dnd-parchment/18 focus:border-dnd-gold/45 focus:outline-none resize-none leading-relaxed"
            />
            <p className="mt-1.5 font-cinzel text-[9px] text-dnd-parchment/22">
              Ctrl+Enter para gerar  ·  descreva o cenário, os inimigos e onde ficam
            </p>
          </div>

          {/* ── Inspiration chips ────────────────────────────────────────── */}
          <div className="px-5 pb-4">
            <p className="font-cinzel text-[9px] uppercase tracking-wider text-dnd-parchment/25 mb-2">
              Inspirações rápidas
            </p>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLES.map(ex => (
                <button
                  key={ex.tag}
                  onClick={() => setDescription(ex.text)}
                  className="px-2.5 py-1 rounded font-cinzel text-[9px] border border-dnd-stone/22 text-dnd-parchment/40 hover:border-dnd-gold/40 hover:text-dnd-parchment/75 hover:bg-dnd-gold/5 transition-all"
                >
                  {ex.tag}
                </button>
              ))}
            </div>
          </div>

          {/* ── Size ────────────────────────────────────────────────────── */}
          <div className="px-5 pb-4">
            <label className="block font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50 mb-2">
              Tamanho do mapa
            </label>
            <div className="flex gap-2">
              {SIZES.map((s, i) => (
                <button key={s.label} onClick={() => setSizeIdx(i)}
                  className={`flex-1 py-1.5 rounded font-cinzel text-[10px] border transition-all ${
                    sizeIdx === i
                      ? 'border-dnd-gold/55 bg-dnd-gold/10 text-dnd-gold'
                      : 'border-dnd-stone/22 text-dnd-parchment/45 hover:border-dnd-gold/28'
                  }`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── Error ────────────────────────────────────────────────────── */}
          {error && (
            <div className="mx-5 mb-4 bg-red-900/20 border border-red-500/30 rounded-lg p-3 font-merriweather text-[11px] text-red-400">
              {error}
            </div>
          )}

          {/* ── Result ───────────────────────────────────────────────────── */}
          {result && !loading && (
            <div className="mx-5 mb-4 bg-dnd-dark-bg/60 border border-dnd-gold/20 rounded-lg p-3.5 space-y-2">
              <p className="font-cinzel text-[10px] text-dnd-gold/80">
                Mapa gerado: {result.w}×{result.h} tiles
              </p>
              {result.tokens.length > 0 ? (
                <div className="space-y-1">
                  <p className="font-cinzel text-[9px] text-dnd-parchment/40 uppercase tracking-wider">
                    Tokens posicionados
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.tokens.map(t => (
                      <span key={t.id}
                        className="flex items-center gap-1.5 px-2 py-0.5 rounded font-cinzel text-[10px] border"
                        style={{ borderColor: t.color + '60', color: t.color }}>
                        <span className="w-2 h-2 rounded-full inline-block" style={{ background: t.color }} />
                        {t.label}  {t.hp}PV  ({t.x},{t.y})
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="font-cinzel text-[9px] text-dnd-parchment/30">
                  Nenhum inimigo detectado na descrição
                </p>
              )}
            </div>
          )}
        </div>

        {/* ── Footer ──────────────────────────────────────────────────────── */}
        <div className="px-5 py-3.5 border-t border-dnd-gold/20 flex gap-2">
          <button
            onClick={generate}
            disabled={loading || !description.trim()}
            className="flex-1 btn-dnd-primary flex items-center justify-center gap-2 py-2.5 disabled:opacity-35"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span className="font-cinzel text-[11px]">Criando mapa... {elapsed}s</span>
              </>
            ) : result ? (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="font-cinzel text-[11px]">Gerar novamente</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span className="font-cinzel text-[11px]">Criar Mapa</span>
              </>
            )}
          </button>

          {result && (
            <button
              onClick={() => { onAccept(result.cells, result.tokens, result.w, result.h); onClose() }}
              className="flex-1 btn-dnd-secondary flex items-center justify-center gap-2 py-2.5"
            >
              <span className="font-cinzel text-[11px]">✓ Usar este mapa</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
