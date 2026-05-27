import { NextRequest, NextResponse } from 'next/server'
import { getSessionMap, setSessionMap } from '@/lib/map-store'
import type { MapCell } from '@/components/map/IsometricMap'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const cells = getSessionMap(params.id)
  return NextResponse.json({ cells })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { cells } = await req.json() as { cells: MapCell[][] }
  setSessionMap(params.id, cells)
  return NextResponse.json({ ok: true })
}
