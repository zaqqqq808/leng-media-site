'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './AuditVisuals.module.css'

/** Fires once when the panel scrolls into view, so the bars can draw themselves. */
function useDrawn<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [drawn, setDrawn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true)
          io.unobserve(el)
        }
      },
      { threshold: 0.25 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return { ref, drawn }
}

function Panel({
  note,
  heading,
  caption,
  children,
  innerRef,
}: {
  note: string
  heading: string
  caption: string
  children: React.ReactNode
  innerRef?: React.Ref<HTMLDivElement>
}) {
  return (
    <div className={styles.panel} ref={innerRef}>
      <span className={styles.note}>{note}</span>
      <h3 className={styles.panelHeading}>{heading}</h3>
      <div className={styles.panelBody}>{children}</div>
      <p className={styles.caption}>{caption}</p>
    </div>
  )
}

/* ---------------- 01 · funnel ---------------- */

export interface FunnelStep { label: string; count: string; pct: string; drop: string }

export function LeakFunnel({
  note, heading, steps, caption,
}: { note: string; heading: string; steps: FunnelStep[]; caption: string }) {
  const { ref, drawn } = useDrawn<HTMLDivElement>()
  return (
    <Panel note={note} heading={heading} caption={caption} innerRef={ref}>
      <ul className={styles.funnelRows}>
        {steps.map((step, i) => (
          <li key={step.label} className={styles.funnelRow}>
            <span className={styles.funnelLabel}>{step.label}</span>
            <span className={styles.funnelCount}>{step.count}</span>
            <span className={styles.funnelPct}>{step.pct}</span>
            <span className={styles.track}>
              <span
                className={styles.bar}
                style={{
                  width: drawn ? `max(4px, ${parseFloat(step.pct)}%)` : 0,
                  transitionDelay: `${i * 140}ms`,
                }}
              />
            </span>
            <span className={styles.funnelDrop}>{step.drop}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

/* ---------------- 02 · margin ---------------- */

export interface MarginSegment { label: string; value: string; good?: boolean }

export function MarginSplit({
  note, heading, segments, caption,
}: { note: string; heading: string; segments: MarginSegment[]; caption: string }) {
  const { ref, drawn } = useDrawn<HTMLDivElement>()
  const nums = segments.map(s => Math.abs(parseFloat(s.value.replace(/[^0-9.]/g, ''))) || 0)
  const total = nums.reduce((a, b) => a + b, 0) || 1

  return (
    <Panel note={note} heading={heading} caption={caption} innerRef={ref}>
      <div className={styles.stack} role="img" aria-label="Where a 100 pound order goes">
        {segments.map((seg, i) => (
          <span
            key={seg.label}
            className={`${styles.stackSeg} ${seg.good ? styles.stackSegGood : ''}`}
            style={{
              width: drawn ? `${(nums[i] / total) * 100}%` : 0,
              transitionDelay: `${i * 110}ms`,
            }}
          />
        ))}
      </div>
      <ul className={styles.legend}>
        {segments.map(seg => (
          <li key={seg.label} className={`${styles.legendRow} ${seg.good ? styles.legendRowGood : ''}`}>
            <span className={`${styles.swatch} ${seg.good ? styles.swatchGood : ''}`} aria-hidden="true" />
            <span className={styles.legendLabel}>{seg.label}</span>
            <span className={styles.legendValue}>{seg.value}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

/* ---------------- 03 · profit centres ---------------- */

export interface CentreRow { label: string; value: string; pct: number; negative?: boolean; cost?: boolean }
export interface CentreGroup { label: string; rows: CentreRow[] }

export function ProfitCentres({
  note, heading, centres, footer, caption,
}: { note: string; heading: string; centres: CentreGroup[]; footer: string; caption: string }) {
  const { ref, drawn } = useDrawn<HTMLDivElement>()
  let n = 0
  return (
    <Panel note={note} heading={heading} caption={caption} innerRef={ref}>
      {centres.map(group => (
        <div key={group.label} className={styles.centreGroup}>
          <span className={styles.centreLabel}>{group.label}</span>
          <ul className={styles.profitRows}>
            {group.rows.map(row => {
              const delay = n++ * 100
              const tone = row.negative
                ? styles.profitBarBad
                : row.cost
                  ? styles.profitBarCost
                  : styles.profitBarGood
              return (
                <li key={row.label} className={styles.profitRow}>
                  <span className={styles.profitLabel}>{row.label}</span>
                  <span className={styles.axis}>
                    <span
                      className={`${styles.profitBar} ${tone}`}
                      style={{ width: drawn ? `${row.pct}%` : 0, transitionDelay: `${delay}ms` }}
                    />
                  </span>
                  <span className={`${styles.profitValue} ${row.negative || row.cost ? '' : styles.profitValueGood}`}>
                    {row.value}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      <p className={styles.centreFooter}>{footer}</p>
    </Panel>
  )
}

/* ---------------- 04 · SWOT ---------------- */

export interface SwotCell { key: string; title: string; line: string }

export function SwotGrid({
  note, heading, cells, caption,
}: { note: string; heading: string; cells: SwotCell[]; caption: string }) {
  const { ref, drawn } = useDrawn<HTMLDivElement>()
  return (
    <Panel note={note} heading={heading} caption={caption} innerRef={ref}>
      <div className={styles.swot}>
        {cells.map((cell, i) => (
          <div
            key={cell.key}
            className={`${styles.swotCell} ${drawn ? styles.swotCellIn : ''}`}
            style={{ transitionDelay: `${i * 90}ms` }}
          >
            <span className={styles.swotKey}>{cell.key}</span>
            <span className={styles.swotTitle}>{cell.title}</span>
            <span className={styles.swotLine}>{cell.line}</span>
          </div>
        ))}
      </div>
    </Panel>
  )
}

/* ---------------- tiles ---------------- */

const ICONS: Record<string, React.ReactNode> = {
  data: (
    <>
      <path d="M3 17V9M9 17V4M15 17v-6M21 17v-9" />
      <path d="M2 21h20" />
    </>
  ),
  cash: (
    <>
      <rect x="2.5" y="6.5" width="19" height="12" />
      <circle cx="12" cy="12.5" r="2.6" />
      <path d="M6 10.5v4M18 10.5v4" />
    </>
  ),
  team: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
      <path d="M16 5.5a3 3 0 0 1 0 5.6M18 20c0-2.6-1-4.4-2.6-5.3" />
    </>
  ),
  stack: (
    <>
      <path d="M12 3 3 7.5l9 4.5 9-4.5L12 3Z" />
      <path d="m3 12.5 9 4.5 9-4.5" />
      <path d="m3 17 9 4.5 9-4.5" />
    </>
  ),
}

export function AuditTiles({ tiles }: { tiles: { key: string; title: string; line: string }[] }) {
  return (
    <ul className={styles.tiles}>
      {tiles.map(tile => (
        <li key={tile.key} className={styles.tile}>
          <svg
            className={styles.tileIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {ICONS[tile.key] ?? ICONS.data}
          </svg>
          <h4 className={styles.tileTitle}>{tile.title}</h4>
          <p className={styles.tileLine}>{tile.line}</p>
        </li>
      ))}
    </ul>
  )
}
