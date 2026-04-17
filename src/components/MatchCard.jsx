import React from 'react'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import useStore from '../store/useStore'

const TYPE_LABEL = { MIXED: 'Mixed', MENS: "Men's", WOMENS: "Women's" }
const TYPE_BADGE = { MIXED: 'badge-mixed', MENS: 'badge-mens', WOMENS: 'badge-womens' }

function PlayerChip({ id, player, isDragging, isOver }) {
  const { attributes, listeners, setNodeRef: setDragRef, transform } = useDraggable({ id })
  const { setNodeRef: setDropRef, isOver: hovering } = useDroppable({ id })

  const isActiveOver = isOver || hovering

  const style = transform && !isDragging ? undefined : undefined

  return (
    <span
      ref={node => { setDragRef(node); setDropRef(node) }}
      {...listeners}
      {...attributes}
      className={`player-chip ${isDragging ? 'is-dragging' : ''} ${isActiveOver ? 'is-over' : ''}`}
      title="Drag to swap"
    >
      <span className="opacity-40 text-xs select-none">⠿</span>
      {player.name}
    </span>
  )
}

export default function MatchCard({ match, roundIdx, matchIdx, activeId, overId, courtNames }) {
  const updateMatchCourt = useStore(s => s.updateMatchCourt)

  const makeId = (t, p) => `r${roundIdx}-c${matchIdx}-t${t}-p${p}`

  return (
    <div className="match-card">
      {/* Court selector + type badge */}
      <div className="flex items-center justify-between mb-3">
        <select
          className="form-input !w-auto !py-1 !px-2 !text-xs cursor-pointer"
          value={match.courtName}
          onChange={e => updateMatchCourt(roundIdx, matchIdx, e.target.value)}
        >
          {courtNames.map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <span className={`text-xs font-display font-bold tracking-widest uppercase px-2 py-0.5 rounded ${TYPE_BADGE[match.type]}`}>
          {TYPE_LABEL[match.type]}
        </span>
      </div>

      {/* Teams */}
      <div className="space-y-3">
        {match.teams.map((team, teamIdx) => (
          <React.Fragment key={teamIdx}>
            {teamIdx === 1 && (
              <div className="flex items-center gap-3 py-1">
                <div className="flex-1 h-px bg-[var(--court-border)]" />
                <div className="text-center text-xs font-display font-bold tracking-widest uppercase px-2"
                  style={{ color: 'var(--text-muted)' }}>
                  vs
                </div>
                <div className="flex-1 h-px bg-[var(--court-border)]" />
              </div>
            )}
            <div className="flex gap-2 justify-center items-center">
              {team.map((player, playerIdx) => {
                const id = makeId(teamIdx, playerIdx)
                return (
                  <PlayerChip
                    key={player.id}
                    id={id}
                    player={player}
                    isDragging={activeId === id}
                    isOver={overId === id && activeId !== id}
                  />
                )
              })}
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}
