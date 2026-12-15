import { useId, useState } from 'react'
import { SegmentControl } from '@/components/field-controls'
import { ScopeReticle } from '@/components/ScopeReticle'
import { conversion, formatNumber, formatRange, formatSigned, units } from '@/lib/units'
import type { ScopeOption } from '@/lib/scopes'
import type { RangeRow, TargetType, UnitSystem } from '@/types/ballistics'

const TARGET_SPECS = {
  plate10: { name: '10-inch round plate', width: 10, height: 10 },
  plate7: { name: '7-inch round plate', width: 7, height: 7 },
  bullseye: { name: 'Bullseye', width: 24, height: 24 },
  ipsc: { name: 'IPSC-style torso', width: 18, height: 30 },
  gong: { name: 'Steel gong', width: 12, height: 12 },
} as const

interface TargetViewProps {
  row: RangeRow
  targetType: TargetType
  unitSystem: UnitSystem
  /** Unit system for range labels; defaults to unitSystem. */
  rangeSystem?: UnitSystem
  scope: ScopeOption
}

type ViewMode = 'scope' | 'fit' | 'inspect'

function TargetShape({ targetType }: { targetType: TargetType }) {
  if (targetType === 'bullseye') {
    return (
      <g className="paper-target">
        {[12, 10, 8, 6, 4, 2].map((radius, index) => (
          <circle
            key={radius}
            cx="0"
            cy="0"
            r={radius}
            style={{ fill: index % 2 === 0 ? 'var(--target-paper)' : 'var(--target-paper-alt)' }}
          />
        ))}
        <circle cx="0" cy="0" r="0.65" className="target-center-mark" />
      </g>
    )
  }
  if (targetType === 'ipsc') {
    return (
      <g className="paper-target">
        <circle cx="0" cy="-10.5" r="4.5" />
        <path d="M-7 -7 L-9 0 L-7 14 L7 14 L9 0 L7 -7 Z" />
        <rect x="-4" y="-4" width="8" height="12" className="target-scoring-zone" />
        <path d="M-3 -10.5 L3 -10.5 M0 -13.5 L0 -7.5" className="target-scoring-zone" />
      </g>
    )
  }
  if (targetType === 'plate10' || targetType === 'plate7') {
    const radius = targetType === 'plate10' ? 5 : 3.5
    return (
      <g className="round-plate-target">
        <circle className="round-plate-face" cx="0" cy="0" r={radius} />
        <circle className="round-plate-ring" cx="0" cy="0" r={radius * 0.82} />
        <circle className="round-plate-center" cx="0" cy="0" r="0.12" />
      </g>
    )
  }
  return (
    <g className="steel-target">
      <rect x="-6" y="-6" width="12" height="12" rx="0.5" />
      <circle cx="-3.5" cy="-4.5" r="0.45" />
      <circle cx="3.5" cy="-4.5" r="0.45" />
      <path d="M-6 0 L6 0 M0 -6 L0 6" className="target-scoring-zone" />
    </g>
  )
}

export function TargetView({ row, targetType, unitSystem, rangeSystem = unitSystem, scope }: TargetViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('scope')
  const clipId = `scope-${useId().replaceAll(':', '')}`
  const target = TARGET_SPECS[targetType]
  const aimX = -row.windageInches
  const aimUp = -row.dropInches
  const holdUnit = scope.unit
  const elevation = holdUnit === 'MIL' ? row.elevationMil : row.elevationMoa
  const windage = holdUnit === 'MIL' ? row.windageMil : row.windageMoa
  const dropUnit = units.drop(unitSystem)
  const unitPixels = holdUnit === 'MIL' ? 12 : 12 / 3.43774647
  const scopeAimX = 200 - windage * unitPixels
  const scopeAimY = 200 + elevation * unitPixels
  const scopeDistance = Math.hypot(scopeAimX - 200, scopeAimY - 200)
  const scopeAimVisible = scopeDistance <= 160
  const scopeIndicatorX = 200 + (scopeAimX - 200) / Math.max(scopeDistance, 1) * 160
  const scopeIndicatorY = 200 + (scopeAimY - 200) / Math.max(scopeDistance, 1) * 160
  const scopeIndicatorAngle = Math.atan2(scopeAimY - 200, scopeAimX - 200) * 180 / Math.PI

  let scale: number
  let centerX: number
  let centerY: number
  if (viewMode === 'fit') {
    const spanX = Math.max(target.width * 1.5, Math.abs(aimX) * 2 + target.width * 0.5)
    const spanY = Math.max(target.height * 1.4, Math.abs(aimUp) * 2 + target.height * 0.5)
    scale = Math.min(340 / spanX, 340 / spanY)
    centerX = aimX / 2
    centerY = aimUp / 2
  } else {
    scale = Math.min(10, 250 / target.width, 250 / target.height)
    centerX = 0
    centerY = 0
  }

  const targetX = 200 - centerX * scale
  const targetY = 200 + centerY * scale
  const aimPixelX = 200 + (aimX - centerX) * scale
  const aimPixelY = 200 - (aimUp - centerY) * scale
  const aimVisible = aimPixelX >= 24 && aimPixelX <= 376 && aimPixelY >= 24 && aimPixelY <= 376
  const indicatorX = Math.max(28, Math.min(372, aimPixelX))
  const indicatorY = Math.max(28, Math.min(372, aimPixelY))
  const indicatorAngle = Math.atan2(aimPixelY - 200, aimPixelX - 200) * 180 / Math.PI
  const sizeText = `${formatNumber(conversion.drop.from(target.width, unitSystem), 0)} × ${formatNumber(conversion.drop.from(target.height, unitSystem), 0)} ${dropUnit}`
  const rangeText = `${formatRange(conversion.range.from(row.rangeYards, rangeSystem))} ${units.range(rangeSystem)}`

  return (
    <div className="target-visual-view">
      <div className="target-readout">
        <div>
          <span>Elevation correction</span>
          <strong>{formatSigned(elevation, 2)} <small>{holdUnit}</small></strong>
          <em>{formatSigned(conversion.drop.from(aimUp, unitSystem), 1)} {dropUnit} {aimUp >= 0 ? 'up' : 'down'}</em>
        </div>
        <div>
          <span>Windage correction</span>
          <strong>{formatSigned(windage, 2)} <small>{holdUnit}</small></strong>
          <em>{formatSigned(conversion.drop.from(aimX, unitSystem), 1)} {dropUnit} {aimX >= 0 ? 'right' : 'left'}</em>
        </div>
      </div>

      <div className={`target-canvas-wrap ${viewMode === 'scope' ? 'scope-canvas-wrap' : ''}`}>
        {viewMode === 'scope' ? (
          <svg
            className="target-canvas scope-canvas"
            viewBox="0 0 400 400"
            role="img"
            aria-label={`${scope.brand} ${scope.model} with ${scope.reticle} reticle. Place the fine red crosshair ${formatNumber(Math.abs(elevation), 2)} ${holdUnit} ${elevation >= 0 ? 'down' : 'up'} and ${formatNumber(Math.abs(windage), 2)} ${holdUnit} ${-windage >= 0 ? 'right' : 'left'} on target center.`}
          >
            <defs>
              <clipPath id={clipId}><circle cx="200" cy="200" r="181" /></clipPath>
            </defs>
            <rect x="0" y="0" width="400" height="400" className="target-canvas-bg" />
            <circle cx="200" cy="200" r="184" className="scope-lens-bg" />
            <g clipPath={`url(#${clipId})`}>
              <g className="scope-target" transform={`translate(200 200) scale(${Math.min(4, 72 / Math.max(target.width, target.height))})`}>
                <TargetShape targetType={targetType} />
              </g>
              <ScopeReticle scope={scope} unitPixels={unitPixels} />
            </g>
            <circle cx="200" cy="200" r="187" className="scope-ring" />
            {scopeAimVisible ? (
              <g className="aim-marker scope-aim-marker" data-scope-hold={scope.id} transform={`translate(${scopeAimX} ${scopeAimY})`}>
                <circle r="4.5" />
                <path d="M-11 0 L-2.5 0 M2.5 0 L11 0 M0 -11 L0 -2.5 M0 2.5 L0 11" />
                <circle r="1.1" className="aim-marker-dot" />
              </g>
            ) : (
              <g className="aim-edge-indicator" data-scope-hold="outside" transform={`translate(${scopeIndicatorX} ${scopeIndicatorY}) rotate(${scopeIndicatorAngle})`}>
                <path d="M-8 -9 L10 0 L-8 9 Z" />
              </g>
            )}
          </svg>
        ) : (
          <svg
            className="target-canvas"
            viewBox="0 0 400 400"
            role="img"
            aria-label={`${target.name}. Required aim point is ${formatSigned(elevation, 2)} ${holdUnit} ${elevation >= 0 ? 'up' : 'down'} and ${formatSigned(windage, 2)} ${holdUnit} ${windage >= 0 ? 'right' : 'left'} of target center.`}
          >
            <rect x="0" y="0" width="400" height="400" className="target-canvas-bg" />
            <g transform={`translate(${targetX} ${targetY}) scale(${scale})`}>
              <TargetShape targetType={targetType} />
            </g>
            {aimVisible ? (
              <g className="aim-marker" transform={`translate(${aimPixelX} ${aimPixelY})`}>
                <circle r="4.5" />
                <path d="M-11 0 L-2.5 0 M2.5 0 L11 0 M0 -11 L0 -2.5 M0 2.5 L0 11" />
                <circle r="1.1" className="aim-marker-dot" />
              </g>
            ) : (
              <g className="aim-edge-indicator" transform={`translate(${indicatorX} ${indicatorY}) rotate(${indicatorAngle})`}>
                <path d="M-8 -9 L10 0 L-8 9 Z" />
              </g>
            )}
          </svg>
        )}
        <span className="target-scale-label">{viewMode === 'scope' ? 'Reticle hold' : viewMode === 'fit' ? 'Fit to hold' : 'Target detail'}</span>
        {viewMode === 'scope' && <span className="scope-lens-label">{scope.reticle} · {scope.focalPlane}</span>}
      </div>

      <div className="target-view-controls">
        <SegmentControl
          label="Target drawing view"
          value={viewMode}
          options={[{ value: 'scope', label: 'Scope' }, { value: 'fit', label: 'Fit target' }, { value: 'inspect', label: 'Inspect' }]}
          onChange={setViewMode}
        />
        <div>
          <strong>{viewMode === 'scope' ? `${scope.brand} · ${scope.reticle}` : target.name}</strong>
          <span>{viewMode === 'scope' ? `${scope.model} · ${rangeText}` : `${sizeText} · ${rangeText}`}</span>
        </div>
      </div>
      <p className="target-view-note">
        {viewMode === 'scope'
          ? scope.calibratedGrid
            ? `Place the fine red crosshair on target center. The marker uses the reticle’s native ${holdUnit} scale: elevation moves down the reticle and windage moves opposite the correction. Reticle artwork and target size are schematic; verify subtensions with your scope manual.`
            : `This ${scope.focalPlane} hunting reticle and the target size are illustrative rather than a calibrated holdover grid. Use the correction values for dialing, and verify any reticle hold at the manufacturer’s reference magnification.`
          : 'The crosshair is the required aim point relative to target center. In Inspect mode, an edge arrow points toward a hold outside the drawing.'}
      </p>
    </div>
  )
}
