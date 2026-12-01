'use client'

import { useState } from 'react'
import styles from './GrowthStack.module.css'

export interface Lever {
  name: string
  icon: 'web' | 'search' | 'social' | 'ads' | 'email'
  moves: string
  summary: string
  plays: string[]
}

const ICONS: Record<Lever['icon'], React.ReactNode> = {
  web: (
    <>
      <rect x="2.5" y="4" width="19" height="15" />
      <path d="M2.5 8.5h19M6 6.2h.01M8.6 6.2h.01" />
      <path d="M8 15.5l3-4 2.5 2.5 2-2.5" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4 21 21" />
      <path d="M4.4 8.2h12.2M4.4 12.8h12.2M10.5 4a13 13 0 0 0 0 13 13 13 0 0 0 0-13Z" />
    </>
  ),
  social: (
    <>
      <path d="M4 10.5 19 4.5v15L4 13.5z" />
      <path d="M4 10.5H2.8v3H4" />
      <path d="M8 14v4.2a1.8 1.8 0 0 0 3.6 0V15.4" />
    </>
  ),
  ads: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.3" />
    </>
  ),
  email: (
    <>
      <rect x="2.5" y="5" width="19" height="14" />
      <path d="m2.5 6.5 9.5 7 9.5-7" />
    </>
  ),
}

function LeverIcon({ name }: { name: Lever['icon'] }) {
  return (
    <svg
      className={styles.leverIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name] ?? ICONS.web}
    </svg>
  )
}

const DEFAULT_PCT = 5
const DEFAULT_REVENUE = 100000

const gbp = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(n)

export default function GrowthStack({ items }: { items: Lever[] }) {
  const [pcts, setPcts] = useState<number[]>(() => items.map(() => DEFAULT_PCT))
  const [revenue, setRevenue] = useState(DEFAULT_REVENUE)
  const [open, setOpen] = useState<number | null>(null)

  const multiplier = pcts.reduce((acc, p) => acc * (1 + p / 100), 1)
  const total = (multiplier - 1) * 100
  const added = revenue * (multiplier - 1)
  const flat = pcts.reduce((a, b) => a + b, 0)

  const cumulative = pcts.reduce<number[]>((acc, p) => {
    const prev = acc.length ? acc[acc.length - 1] : 0
    acc.push((1 + prev / 100) * (1 + p / 100) * 100 - 100)
    return acc
  }, [])
  const peak = Math.max(...cumulative, 1)

  const setPct = (i: number, v: number) =>
    setPcts(prev => prev.map((p, idx) => (idx === i ? v : p)))

  return (
    <div className={styles.wrap}>
      <div className={styles.readout}>
        <div className={styles.readoutMain}>
          <span className={styles.readoutLabel}>// Revenue, compounded</span>
          <span className={styles.readoutValue}>+{total.toFixed(1)}%</span>
          <span className={styles.readoutNote}>
            Added together, those five sliders say {flat.toFixed(0)}%. Because they multiply, the real figure
            is {total.toFixed(1)}%.
          </span>
          <div className={styles.compound} aria-hidden="true">
            {cumulative.map((c, i) => (
              <div key={items[i].name} className={styles.compoundCol}>
                <span className={styles.compoundValue}>+{c.toFixed(1)}%</span>
                <span className={styles.compoundTrack}>
                  <span className={styles.compoundBar} style={{ height: `${(c / peak) * 100}%` }} />
                </span>
                <span className={styles.compoundNum}>{String(i + 1).padStart(2, '0')}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.readoutSide}>
          <label className={styles.revenueLabel} htmlFor="gs-revenue">
            Your monthly revenue
          </label>
          <div className={styles.revenueField}>
            <span className={styles.revenuePrefix}>£</span>
            <input
              id="gs-revenue"
              className={styles.revenueInput}
              type="text"
              inputMode="numeric"
              value={revenue.toLocaleString('en-GB')}
              onChange={e => {
                const n = Number(e.target.value.replace(/[^0-9]/g, ''))
                setRevenue(Number.isFinite(n) ? Math.min(n, 100000000) : 0)
              }}
            />
          </div>
          <dl className={styles.outcome}>
            <div className={styles.outcomeRow}>
              <dt>Extra per month</dt>
              <dd>{gbp(added)}</dd>
            </div>
            <div className={styles.outcomeRow}>
              <dt>Extra per year</dt>
              <dd className={styles.outcomeBig}>{gbp(added * 12)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <ul className={styles.levers}>
        {items.map((lever, i) => {
          const isOpen = open === i
          return (
            <li key={lever.name} className={`${styles.lever} ${isOpen ? styles.leverOpen : ''}`}>
              <div className={styles.leverHead}>
                <span className={styles.leverNum}>
                  <LeverIcon name={lever.icon} />
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className={styles.leverTitleWrap}>
                  <h3 className={styles.leverName}>{lever.name}</h3>
                  <span className={styles.leverMoves}>Moves: {lever.moves}</span>
                </div>
                <div className={styles.leverSlider}>
                  <input
                    className={styles.range}
                    type="range"
                    min={0}
                    max={25}
                    step={1}
                    value={pcts[i]}
                    aria-label={`Improvement on ${lever.name}, percent`}
                    onChange={e => setPct(i, Number(e.target.value))}
                  />
                  <span className={styles.rangeValue}>+{pcts[i]}%</span>
                </div>
              </div>
              <p className={styles.leverSummary}>{lever.summary}</p>
              <button
                type="button"
                className={styles.leverToggle}
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                {isOpen ? 'Hide the plays' : `View the plays (${lever.plays.length})`}
                <span className={styles.leverToggleIcon} aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <ul className={styles.plays}>
                  {lever.plays.map(play => (
                    <li key={play} className={styles.play}>
                      <span className={styles.playDot}>◆</span>
                      {play}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
