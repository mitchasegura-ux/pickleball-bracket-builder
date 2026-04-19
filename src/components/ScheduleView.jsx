import React, { useState, useCallback } from 'react'
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import useStore from '../store/useStore'
import RoundSection from './RoundSection'

function parseSlotId(id) {
  if (!id) return null
  const parts = id.split('-')
  if (parts.length !== 4) return null
  return {
    r: parseInt(parts[0].slice(1)),
    c: parseInt(parts[1].slice(1)),
    t: parseInt(parts[2].slice(1)),
    p: parseInt(parts[3].slice(1)),
  }
}

function getPlayerFromId(schedule, id) {
  const pos = parseSlotId(id)
  if (!pos) return null
  try {
    return schedule[pos.r].matches[pos.c].teams[pos.t][pos.p]
  } catch {
    return null
  }
}

export default function ScheduleView() {
  const schedule = useStore(s => s.schedule)
  const config = useStore(s => s.config)
  const reset = useStore(s => s.reset)
  const swapPlayers = useStore(s => s.swapPlayers)
  const loadBracket = useStore(s => s.loadBracket)
  const courtNamesStore = useStore(s => s.courtNames)
  const bracketName = useStore(s => s.bracketName)
  const bracketDate = useStore(s => s.bracketDate)
  const updateMetadata = useStore(s => s.updateMetadata)

  const [activeId, setActiveId] = useState(null)
  const [overId, setOverId] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const handleDragStart = useCallback(({ active }) => {
    setActiveId(active.id)
  }, [])

  const handleDragOver = useCallback(({ over }) => {
    setOverId(over?.id ?? null)
  }, [])

  const handleDragEnd = useCallback(({ active, over }) => {
    setActiveId(null)
    setOverId(null)
    if (over && active.id !== over.id) {
      swapPlayers(active.id, over.id)
    }
  }, [swapPlayers])

  const handlePrint = () => window.print()

  const handleSave = () => {
    const state = {
      config,
      schedule,
      courtNames: courtNamesStore,
      bracketName,
      bracketDate,
    }
    const fileName = `${bracketName || 'pickleball-bracket'}-${bracketDate || 'no-date'}.json`
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleLoad = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result)
        if (!data.config || !data.schedule) {
          throw new Error('Invalid bracket file')
        }
        loadBracket(data)
      } catch (err) {
        alert(`Error loading bracket: ${err.message}`)
      }
      e.target.value = '' // Reset input
    }
    reader.readAsText(file)
  }

  const activePlayer = activeId ? getPlayerFromId(schedule, activeId) : null
  const courtNames = config?.courtNames ?? []

  // Summary stats
  const totalMatches = schedule.reduce((acc, r) => acc + r.matches.length, 0)
  const warnings = schedule.filter(r => r.warning || r.error).length

  return (
    <div className="court-bg-pattern min-h-screen print-page">
      {/* Top bar — hidden on print */}
      <div className="no-print sticky top-0 z-30 border-b"
        style={{ background: 'rgba(6,14,24,0.95)', backdropFilter: 'blur(10px)', borderColor: 'var(--court-border)' }}>
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={reset} className="btn-secondary !py-1.5 !px-3 !text-sm">
              ← New Schedule
            </button>
            <div className="hidden sm:flex items-center gap-3">
              <span className="font-display font-bold text-lg uppercase tracking-wider text-white">
                {schedule.length} Rounds
              </span>
              <span className="section-label">·</span>
              <span className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
                {totalMatches} matches
              </span>
              {warnings > 0 && (
                <span className="text-xs px-2 py-0.5 rounded font-mono"
                  style={{ background: 'rgba(251,191,36,0.12)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }}>
                  {warnings} constraint warning{warnings !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 no-print">
              <input
                type="text"
                placeholder="Bracket Name"
                className="form-input !py-1 !px-2 !text-xs w-32"
                value={bracketName}
                onChange={e => updateMetadata(e.target.value, bracketDate)}
              />
              <input
                type="date"
                className="form-input !py-1 !px-2 !text-xs w-24"
                value={bracketDate}
                onChange={e => updateMetadata(bracketName, e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono hidden sm:block" style={{ color: 'var(--text-muted)' }}>
                Drag names to swap · dropdown to reassign courts
              </span>
              <button onClick={handleSave} className="btn-secondary !py-2 !px-4 !text-sm">
                Save
              </button>
              <button onClick={handlePrint} className="btn-primary !py-2 !px-5 !text-sm">
                Print
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Print header */}
      <div className="hidden print:block print-header px-0 pt-0 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-2xl font-extrabold uppercase tracking-tight">
              {bracketName || 'Pickleball Round Robin'}
            </div>
            <div className="text-xs text-gray-500 mt-0.5 font-mono">
              {bracketDate && <span className="mr-2">{bracketDate}</span>}
              {config?.players?.filter(p => p.gender === 'M').length ?? 0}M /&nbsp;
              {config?.players?.filter(p => p.gender === 'F').length ?? 0}W ·&nbsp;
              {config?.numCourts ?? 0} courts · {schedule.length} rounds
            </div>
          </div>
          <div className="text-xs text-gray-400 font-mono">
            {courtNames.join(' · ')}
          </div>
        </div>
      </div>

      {/* Schedule */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="max-w-5xl mx-auto px-4 py-6 print:px-0 print:py-0">
          {schedule.map((round, roundIdx) => (
            <RoundSection
              key={round.roundNumber}
              round={round}
              roundIdx={roundIdx}
              activeId={activeId}
              overId={overId}
              courtNames={courtNames}
            />
          ))}
        </div>

        {/* Drag overlay */}
        <DragOverlay>
          {activePlayer && (
            <span className="player-chip shadow-xl"
              style={{ opacity: 1, background: 'rgba(240,224,64,0.25)', borderColor: 'var(--pickle)', color: 'var(--pickle)' }}>
              <span className="opacity-40 text-xs">⠿</span>
              {activePlayer.name}
            </span>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
