import React from 'react'
import MatchCard from './MatchCard'

const TYPE_LABEL = {
  MIXED: 'Mixed Doubles',
  SAME_GENDER: "Men's + Women's",
  MENS: "Men's",
  WOMENS: "Women's",
}

export default function RoundSection({ round, roundIdx, activeId, overId, courtNames }) {
  const label = round.type === 'SAME_GENDER'
    ? "Men's + Women's"
    : TYPE_LABEL[round.type] ?? round.type

  const intendedLabel = round.type === 'SAME_GENDER'
    ? "Men's + Women's"
    : TYPE_LABEL[round.intendedType] ?? round.intendedType

  return (
    <div className="mb-6 print-round">
      {/* Round header */}
      <div className="flex items-center gap-3 mb-3 print-round-header">
        <span className="font-display font-extrabold text-2xl uppercase tracking-tight text-white print:text-black">
          Round {round.roundNumber}
        </span>
        <span className="font-display font-semibold text-sm uppercase tracking-widest"
          style={{ color: 'var(--text-muted)' }}>
          — {label}
        </span>
        {round.warning && (
          <span className="text-xs px-2 py-0.5 rounded font-mono"
            style={{ background: 'rgba(251,191,36,0.12)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }}>
            ⚠ intended {intendedLabel}
          </span>
        )}
        {round.error && (
          <span className="text-xs px-2 py-0.5 rounded font-mono"
            style={{ background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.3)' }}>
            {round.error}
          </span>
        )}
      </div>

      {/* Match grid */}
      {round.matches.length > 0 ? (
        <div className="grid gap-3 print-matches-grid"
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
          {round.matches.map((match, matchIdx) => (
            <MatchCard
              key={match.id}
              match={match}
              roundIdx={roundIdx}
              matchIdx={matchIdx}
              activeId={activeId}
              overId={overId}
              courtNames={courtNames}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No matches this round.</p>
      )}

      {/* Byes */}
      {round.byes.length > 0 && (
        <div className="mt-3 flex items-center gap-2 flex-wrap print-byes">
          <span className="section-label">Bye:</span>
          {round.byes.map(p => (
            <span key={p.id} className="text-xs px-2 py-0.5 rounded font-mono"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--court-border)', color: 'var(--text-muted)' }}>
              {p.name}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
