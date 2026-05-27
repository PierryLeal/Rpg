'use client'

import { useEffect, useState, useCallback, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, Save } from 'lucide-react'
import Link from 'next/link'
import { useAuthStore } from '@/store/auth'
import { MapEditor } from '@/components/map/MapEditor'

function EditorContent() {
  const { user } = useAuthStore()
  const router = useRouter()
  const searchParams = useSearchParams()
  const mapId = searchParams.get('id')

  useEffect(() => {
    if (!user) router.push('/login')
  }, [user, router])

  if (!user) return null

  return (
    <div className="flex flex-col h-screen bg-dnd-dark-bg">
      <header className="flex-shrink-0 h-10 border-b border-dnd-gold/20 flex items-center gap-3 px-4 bg-dnd-dark-bg/95 z-50">
        <Link href="/maps"
          className="flex items-center gap-1.5 text-dnd-parchment/50 hover:text-dnd-gold transition-colors">
          <ChevronLeft className="w-4 h-4" />
          <span className="font-cinzel text-xs">Meus Mapas</span>
        </Link>
        <div className="h-4 w-px bg-dnd-gold/20" />
        <span className="font-cinzel text-sm text-dnd-gold">
          {mapId ? 'Editar Mapa' : 'Novo Mapa'}
        </span>
      </header>
      <div className="flex-1 overflow-hidden">
        <MapEditor mapId={mapId ?? undefined} />
      </div>
    </div>
  )
}

export default function MapEditorPage() {
  return (
    <Suspense>
      <EditorContent />
    </Suspense>
  )
}
