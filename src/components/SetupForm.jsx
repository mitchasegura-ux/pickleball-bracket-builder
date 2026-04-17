import React, { useState, useCallback } from 'react'
import useStore from '../store/useStore'

const DEFAULT_COURTS = 4
const DEFAULT_ROUNDS = 9

function NumStepper({ label, value, onChange, min = 0, max = 20 }) {
  return (
    <div className="flex items-center gap-3">
      <span className="section-label w-28 shrink-0">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          className="w-8 h-8 rounded border border-[var(--court-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-white/30 transition-colors text-lg leading-none"
        >−</button>
        <span className="font-display text-2xl font-bold w-8 text-center text-[var(--pickle)]">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          className="w-8 h-8 rounded border border-[var(--court-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-white/30 transition-colors text-lg leading-none"
        >+</button>
      </div>
    </div>
  )
}

function NameList({ count, names, onChange, placeholder }) {
  if (count === 0) return null
  return (
    <div className="grid grid-cols-2 gap-2 mt-3">
      {Array.from({ length: count }).map((_, i) => (
        <input
          key={i}
          type="text"
          className="form-input"
          placeholder={`${placeholder} ${i + 1}`}
          value={names[i] ?? ''}
          onChange={e => {
            const next = [...names]
            next[i] = e.target.value
            onChange(next)
          }}
        />
      ))}
    </div>
  )
}

export default function SetupForm() {
  const generate = useStore(s => s.generate)

  const [numCourts, setNumCourts] = useState(DEFAULT_COURTS)
  const [courtNames, setCourtNames] = useState([])
  const [numMen, setNumMen] = useState(0)
  const [menNames, setMenNames] = useState([])
  const [numWomen, setNumWomen] = useState(0)
  const [womenNames, setWomenNames] = useState([])
  const [rounds, setRounds] = useState(DEFAULT_ROUNDS)
  const [error, setError] = useState('')

  const handleSubmit = useCallback((e) => {
    e.preventDefault()
    setError('')

    const total = numMen + numWomen
    if (total < 4) {
      setError('Need at least 4 players to fill one court.')
      return
    }
    if (numCourts < 1) {
      setError('Need at least 1 court.')
      return
    }
    if (rounds < 1) {
      setError('Need at least 1 round.')
      return
    }

    const players = [
      ...Array.from({ length: numMen }, (_, i) => ({
        id: i,
        name: menNames[i]?.trim() || `Man ${i + 1}`,
        gender: 'M',
      })),
      ...Array.from({ length: numWomen }, (_, i) => ({
        id: numMen + i,
        name: womenNames[i]?.trim() || `Woman ${i + 1}`,
        gender: 'F',
      })),
    ]

    const resolvedCourtNames = Array.from({ length: numCourts }, (_, i) =>
      courtNames[i]?.trim() || `Court ${i + 1}`
    )

    generate({ players, numCourts, totalRounds: rounds, courtNames: resolvedCourtNames })
  }, [numCourts, courtNames, numMen, menNames, numWomen, womenNames, rounds, generate])

  return (
    <div className="court-bg-pattern min-h-screen flex flex-col items-center justify-start py-12 px-4">
      {/* Header */}
      <div className="mb-10 text-center">
        <div className="inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold tracking-widest uppercase mb-4"
          style={{ background: 'rgba(240,224,64,0.12)', color: 'var(--pickle)', border: '1px solid rgba(240,224,64,0.25)' }}>
          Round Robin Generator
        </div>
        <h1 className="font-display text-5xl sm:text-6xl font-extrabold uppercase tracking-tight leading-none"
          style={{ color: 'var(--pickle)' }}>
          Pickleball
        </h1>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold uppercase tracking-widest text-white/70 mt-1">
          Scheduler
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-xl space-y-6">

        {/* Courts */}
        <section className="match-card space-y-4">
          <div className="section-label mb-1">Courts</div>
          <NumStepper label="# of Courts" value={numCourts} onChange={setNumCourts} min={1} max={12} />
          <div>
            <div className="section-label mb-2">Court Names</div>
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: numCourts }).map((_, i) => (
                <input
                  key={i}
                  type="text"
                  className="form-input"
                  placeholder={`Court ${i + 1}`}
                  value={courtNames[i] ?? ''}
                  onChange={e => {
                    const next = [...courtNames]
                    next[i] = e.target.value
                    setCourtNames(next)
                  }}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Men */}
        <section className="match-card space-y-3">
          <div className="flex items-center justify-between">
            <div className="section-label">Men</div>
            <div className="px-2 py-0.5 rounded text-xs font-mono font-semibold"
              style={{ background: 'rgba(74,222,128,0.12)', color: 'var(--mens-color)', border: '1px solid rgba(74,222,128,0.25)' }}>
              {numMen} players
            </div>
          </div>
          <NumStepper label="# of Men" value={numMen} onChange={setNumMen} min={0} max={24} />
          <NameList count={numMen} names={menNames} onChange={setMenNames} placeholder="Man" />
        </section>

        {/* Women */}
        <section className="match-card space-y-3">
          <div className="flex items-center justify-between">
            <div className="section-label">Women</div>
            <div className="px-2 py-0.5 rounded text-xs font-mono font-semibold"
              style={{ background: 'rgba(244,114,182,0.12)', color: 'var(--womens-color)', border: '1px solid rgba(244,114,182,0.25)' }}>
              {numWomen} players
            </div>
          </div>
          <NumStepper label="# of Women" value={numWomen} onChange={setNumWomen} min={0} max={24} />
          <NameList count={numWomen} names={womenNames} onChange={setWomenNames} placeholder="Woman" />
        </section>

        {/* Rounds */}
        <section className="match-card">
          <NumStepper label="Total Rounds" value={rounds} onChange={setRounds} min={1} max={30} />
          <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>
            Rounds alternate Mixed → Same-Gender. With {numMen}M / {numWomen}W on {numCourts} court{numCourts !== 1 ? 's' : ''},
            expect {Math.max(0, (numMen + numWomen) - numCourts * 4)} bye{(numMen + numWomen) - numCourts * 4 !== 1 ? 's' : ''} per mixed round.
          </p>
        </section>

        {error && (
          <div className="text-sm px-4 py-3 rounded"
            style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: '#f87171' }}>
            {error}
          </div>
        )}

        <button type="submit" className="btn-primary w-full text-lg py-4">
          Generate Schedule →
        </button>
      </form>
    </div>
  )
}
