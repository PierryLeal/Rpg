'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Map, Trash2, Edit, ChevronLeft, Download } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { seedExampleMaps } from '@/lib/exampleMaps'

interface SavedMap {
  id: string
  name: string
  width: number
  height: number
  savedAt: string
}

function loadMapsFromStorage(): SavedMap[] {
  try {
    return JSON.parse(localStorage.getItem('rpg_maps') || '[]')
  } catch {
    return []
  }
}

function deleteMap(id: string) {
  const maps = loadMapsFromStorage().filter(m => m.id !== id)
  localStorage.setItem('rpg_maps', JSON.stringify(maps))
  localStorage.removeItem(`rpg_map_${id}`)
}

export default function MapsPage() {
  const { user } = useAuthStore()
  const router = useRouter()
  const [maps, setMaps] = useState<SavedMap[]>([])

  useEffect(() => {
    if (!user) { router.push('/login'); return }
    seedExampleMaps()
    setMaps(loadMapsFromStorage())
  }, [user, router])

  function handleDelete(id: string) {
    deleteMap(id)
    setMaps(loadMapsFromStorage())
  }

  function handleExport(id: string, name: string) {
    const raw = localStorage.getItem(`rpg_map_${id}`)
    if (!raw) return
    const blob = new Blob([raw], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${name}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-dnd-dark-bg">
      {/* Header */}
      <header className="border-b border-dnd-gold/20 px-8 py-5 flex items-center gap-4">
        <Link href="/dashboard"
          className="flex items-center gap-1.5 text-dnd-parchment/50 hover:text-dnd-gold transition-colors">
          <ChevronLeft className="w-4 h-4" />
          <span className="font-cinzel text-sm">Dashboard</span>
        </Link>
        <div className="h-4 w-px bg-dnd-gold/20" />
        <Map className="w-5 h-5 text-dnd-gold" />
        <h1 className="font-cinzel font-bold text-xl text-dnd-gold">Meus Mapas</h1>

        <div className="ml-auto">
          <Link href="/maps/editor"
            className="btn-dnd-primary flex items-center gap-2 px-5 py-2.5 text-sm">
            <Plus className="w-4 h-4" /> Novo Mapa
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-10">
        {maps.length === 0 ? (
          <div className="dnd-panel p-16 text-center border-dashed">
            <Map className="w-16 h-16 text-dnd-gold/20 mx-auto mb-4" />
            <h2 className="font-cinzel font-semibold text-xl text-dnd-parchment/60 mb-2">
              Nenhum mapa criado
            </h2>
            <p className="font-merriweather text-dnd-parchment/40 text-sm mb-8 max-w-md mx-auto">
              Crie mapas isométricos para suas sessões. Os mapas são salvos localmente no seu navegador.
            </p>
            <Link href="/maps/editor" className="btn-dnd-primary inline-flex items-center gap-2 px-8 py-3">
              <Plus className="w-4 h-4" /> Criar Primeiro Mapa
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {maps.map(map => (
              <div key={map.id} className="dnd-panel p-5 hover:border-dnd-gold/50 transition-all duration-300 group">
                {/* Map thumbnail placeholder */}
                <div className="w-full h-36 rounded bg-dnd-deep-blue/20 border border-dnd-stone/20 mb-4
                               flex items-center justify-center text-dnd-gold/20">
                  <Map className="w-12 h-12" />
                </div>

                <h3 className="font-cinzel font-semibold text-dnd-parchment mb-1">{map.name}</h3>
                <p className="font-merriweather text-xs text-dnd-parchment/40 mb-4">
                  {map.width}×{map.height} células •{' '}
                  {new Date(map.savedAt).toLocaleDateString('pt-BR')}
                </p>

                <div className="flex gap-2">
                  <Link href={`/maps/editor?id=${map.id}`}
                    className="btn-dnd-secondary flex-1 flex items-center justify-center gap-1.5 text-xs py-2">
                    <Edit className="w-3 h-3" /> Editar
                  </Link>
                  <button onClick={() => handleExport(map.id, map.name)}
                    className="btn-dnd-secondary px-3 py-2 text-xs"
                    title="Exportar JSON">
                    <Download className="w-3 h-3" />
                  </button>
                  <button onClick={() => handleDelete(map.id)}
                    className="px-3 py-2 rounded text-xs border border-red-900/30 text-red-400/60
                               hover:bg-red-900/20 hover:text-red-400 hover:border-red-700/40 transition-all"
                    title="Deletar mapa">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
