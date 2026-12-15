import type { ScopeOption } from '@/lib/scopes'

const CENTER = 200

function steps(min: number, max: number, step: number) {
  const count = Math.floor((max - min) / step + 0.0001)
  return Array.from({ length: count + 1 }, (_, index) => Number((min + index * step).toFixed(4)))
}

interface ReticleProps {
  scope: ScopeOption
  unitPixels: number
}

export function ScopeReticle({ scope, unitPixels }: ReticleProps) {
  const { family, unit } = scope
  const simple = family === 'plex' || family === 'four-a'
  const axisStep = unit === 'MIL' ? 0.5 : 2
  const x = (value: number) => CENTER + value * unitPixels
  const y = (value: number) => CENTER + value * unitPixels
  const label = (value: number) => Number(value.toFixed(2)).toString()
  const hasTree = family === 'vpr' || family === 'tor' || family === 'dm2' || family === 'h2cmr'
  const heavyPosts = family === 'vpr' || family === 'p4fl'

  return (
    <g className={`scope-reticle scope-reticle-${family}`} data-reticle={scope.id}>
      {!simple && (
        <>
          <path
            className="reticle-fine"
            d={`M ${x(-scope.maxSide)} ${CENTER} H ${x(scope.maxSide)} M ${CENTER} ${y(-scope.maxUp)} V ${y(scope.maxDown)}`}
          />

          {steps(-scope.maxSide, scope.maxSide, axisStep).map((value) => {
            const major = Math.abs(value / scope.labelStep - Math.round(value / scope.labelStep)) < 0.001
            const length = major ? 7 : 4
            return (
              <path
                key={`wind-${value}`}
                className="reticle-tick"
                d={`M ${x(value)} ${CENTER - length} V ${CENTER + length}`}
              />
            )
          })}

          {steps(-scope.maxUp, scope.maxDown, axisStep).filter((value) => value !== 0).map((value) => {
            const major = Math.abs(value / scope.labelStep - Math.round(value / scope.labelStep)) < 0.001
            const length = major ? 7 : 4
            return (
              <path
                key={`elev-${value}`}
                className="reticle-tick"
                d={`M ${CENTER - length} ${y(value)} H ${CENTER + length}`}
              />
            )
          })}

          {steps(scope.labelStep, scope.maxSide, scope.labelStep).flatMap((value) => [-value, value]).map((value) => (
            <text key={`wind-label-${value}`} className="reticle-number" x={x(value)} y={CENTER - 11} textAnchor="middle">
              {label(Math.abs(value))}
            </text>
          ))}

          {hasTree && steps(scope.treeStep, scope.maxDown, scope.treeStep).map((depth) => {
            const row = depth / scope.treeStep
            const halfWidth = Math.min(scope.maxSide * 0.9, (1.35 + row * 0.43) * scope.treeStep)
            const showLabel = Math.abs(depth / scope.labelStep - Math.round(depth / scope.labelStep)) < 0.001
            return (
              <g key={`tree-${depth}`}>
                <path className="reticle-tree-line" d={`M ${x(-halfWidth)} ${y(depth)} H ${x(halfWidth)}`} />
                {steps(-halfWidth, halfWidth, scope.dotStep).map((offset) => (
                  <circle key={`dot-${depth}-${offset}`} className="reticle-dot" cx={x(offset)} cy={y(depth)} r={family === 'tor' || family === 'dm2' ? 0.85 : 1} />
                ))}
                {showLabel && (
                  <>
                    <text className="reticle-number" x={x(-halfWidth) - 5} y={y(depth) + 3} textAnchor="end">{label(depth)}</text>
                    <text className="reticle-number" x={x(halfWidth) + 5} y={y(depth) + 3}>{label(depth)}</text>
                  </>
                )}
              </g>
            )
          })}
        </>
      )}

      {(heavyPosts || simple) && (
        <g className="reticle-posts">
          <path d={`M 18 ${CENTER} H ${family === 'plex' || simple ? 137 : x(-scope.maxSide) - 12}`} />
          <path d={`M ${family === 'plex' || simple ? 263 : x(scope.maxSide) + 12} ${CENTER} H 382`} />
          {family === 'plex' && <path d={`M ${CENTER} 18 V 137`} />}
          <path d={`M ${CENTER} ${family === 'plex' || simple ? 263 : y(scope.maxDown) + 12} V 382`} />
        </g>
      )}

      {simple && (
        <path className="reticle-fine" d={family === 'plex'
          ? 'M 105 200 H 295 M 200 105 V 295'
          : 'M 105 200 H 295 M 200 105 V 295'} />
      )}

      {family !== 'plex' && <circle className="reticle-center-dot" cx={CENTER} cy={CENTER} r="2" />}
    </g>
  )
}
