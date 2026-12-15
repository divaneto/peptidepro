import { useId, useRef } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'

interface WindDialProps {
  degrees: number
  directionLabel: string
  onChange: (degrees: number) => void
}

function normalize(degrees: number) {
  return ((Math.round(degrees) % 360) + 360) % 360
}

export function WindDial({ degrees, directionLabel, onChange }: WindDialProps) {
  const dragging = useRef(false)
  const markerId = `wind-arrow-${useId().replaceAll(':', '')}`
  const current = Number.isFinite(degrees) ? normalize(degrees) : 0
  const radians = current * Math.PI / 180
  const sourceX = 100 - Math.sin(radians) * 70
  const sourceY = 100 - Math.cos(radians) * 70

  const updateFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const dx = event.clientX - (bounds.left + bounds.width / 2)
    const dy = event.clientY - (bounds.top + bounds.height / 2)
    const next = Math.atan2(-dx, -dy) * 180 / Math.PI
    onChange(normalize(next))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 15 : 1
    let next: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = normalize(current + step)
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = normalize(current - step)
    if (event.key === 'PageUp') next = normalize(current + 15)
    if (event.key === 'PageDown') next = normalize(current - 15)
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = 359
    if (next !== null) {
      event.preventDefault()
      onChange(next)
    }
  }

  return (
    <div
      className="wind-dial"
      role="slider"
      tabIndex={0}
      aria-label="Wind source direction"
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={current}
      aria-valuetext={`${current} degrees, wind from ${directionLabel.toLowerCase()}`}
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => {
        event.preventDefault()
        dragging.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
        updateFromPointer(event)
      }}
      onPointerMove={(event) => {
        if (dragging.current) updateFromPointer(event)
      }}
      onPointerUp={(event) => {
        dragging.current = false
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId)
        }
      }}
      onPointerCancel={() => { dragging.current = false }}
    >
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <marker id={markerId} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="var(--accent-color)" />
          </marker>
        </defs>
        <circle cx="100" cy="100" r="88" className="wind-dial-face" />
        {Array.from({ length: 24 }, (_, index) => {
          const angle = index * 15 * Math.PI / 180
          const major = index % 3 === 0
          const inner = major ? 75 : 81
          return (
            <line
              key={index}
              x1={100 + Math.sin(angle) * inner}
              y1={100 - Math.cos(angle) * inner}
              x2={100 + Math.sin(angle) * 87}
              y2={100 - Math.cos(angle) * 87}
              className={major ? 'wind-tick major' : 'wind-tick'}
            />
          )
        })}
        <text x="100" y="18" textAnchor="middle">FRONT</text>
        <text x="15" y="104" textAnchor="middle">LEFT</text>
        <text x="100" y="190" textAnchor="middle">REAR</text>
        <text x="185" y="104" textAnchor="middle">RIGHT</text>
        <line
          x1={sourceX}
          y1={sourceY}
          x2="100"
          y2="100"
          className="wind-arrow-line"
          markerEnd={`url(#${markerId})`}
        />
        <circle cx="100" cy="100" r="4" className="wind-dial-center" />
        <circle cx={sourceX} cy={sourceY} r="10" className="wind-dial-handle" />
      </svg>
    </div>
  )
}
