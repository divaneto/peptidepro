import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { conversion, units } from '@/lib/units'
import type { RangeRow, UnitSystem } from '@/types/ballistics'

interface TrajectoryChartProps {
  rows: RangeRow[]
  unitSystem: UnitSystem
  /** Unit system for the range axis; defaults to unitSystem. */
  rangeSystem?: UnitSystem
}

export function TrajectoryChart({ rows, unitSystem, rangeSystem = unitSystem }: TrajectoryChartProps) {
  const data = rows.map((row) => ({
    range: Number(conversion.range.from(row.rangeYards, rangeSystem).toFixed(1)),
    drop: Number(conversion.drop.from(row.dropInches, unitSystem).toFixed(2)),
  }))
  const rangeUnit = units.range(rangeSystem)
  const dropUnit = units.drop(unitSystem)

  return (
    <div className="trajectory-chart" role="img" aria-label={`Trajectory chart, drop in ${dropUnit} over range in ${rangeUnit}`}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 8, bottom: 2, left: -12 }} accessibilityLayer>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="2 5" vertical={false} />
          <XAxis
            dataKey="range"
            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--line-color)' }}
            minTickGap={28}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={48}
          />
          <ReferenceLine y={0} stroke="var(--text-muted)" strokeOpacity={0.5} />
          <Tooltip
            cursor={{ stroke: 'var(--accent-color)', strokeOpacity: 0.45 }}
            contentStyle={{
              background: 'var(--surface-raised)',
              border: '1px solid var(--line-strong)',
              borderRadius: '4px',
              color: 'var(--text-primary)',
              fontSize: '12px',
            }}
            labelStyle={{ color: 'var(--text-primary)', marginBottom: '4px' }}
            formatter={(value) => [`${Number(value).toFixed(1)} ${dropUnit}`, 'Drop']}
            labelFormatter={(label) => `Range ${label} ${rangeUnit}`}
          />
          <Line
            type="monotone"
            dataKey="drop"
            stroke="var(--accent-color)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: 'var(--accent-color)', stroke: 'var(--surface-base)' }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
