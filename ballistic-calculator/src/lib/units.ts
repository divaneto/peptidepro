import type { AppSettings, RangeUnit, UnitSystem } from '@/types/ballistics'

/** The unit system used for range/distance values only (yd ↔ imperial, m ↔ metric). */
export function rangeSystemOf(settings: Pick<AppSettings, 'unitSystem' | 'rangeUnit'>): UnitSystem {
  const unit: RangeUnit = settings.rangeUnit ?? (settings.unitSystem === 'metric' ? 'm' : 'yd')
  return unit === 'm' ? 'metric' : 'imperial'
}

/** Parse "110, 115 347;600" into numbers. Returns null if any entry is not a number. */
export function parseDistanceList(text: string): number[] | null {
  const parts = text.split(/[\s,;]+/).filter(Boolean)
  const values = parts.map((part) => Number(part.replace(/[^0-9.+-]/g, '')))
  return values.every((value) => Number.isFinite(value)) ? values : null
}

export const units = {
  range: (system: UnitSystem) => system === 'imperial' ? 'yd' : 'm',
  drop: (system: UnitSystem) => system === 'imperial' ? 'in' : 'cm',
  smallDistance: (system: UnitSystem) => system === 'imperial' ? 'in' : 'cm',
  diameter: (system: UnitSystem) => system === 'imperial' ? 'in' : 'mm',
  velocity: (system: UnitSystem) => system === 'imperial' ? 'fps' : 'm/s',
  wind: (system: UnitSystem) => system === 'imperial' ? 'mph' : 'km/h',
  temperature: (system: UnitSystem) => system === 'imperial' ? '°F' : '°C',
  pressure: (system: UnitSystem) => system === 'imperial' ? 'inHg' : 'hPa',
  altitude: (system: UnitSystem) => system === 'imperial' ? 'ft' : 'm',
  energy: (system: UnitSystem) => system === 'imperial' ? 'ft·lb' : 'J',
  weight: (system: UnitSystem) => system === 'imperial' ? 'gr' : 'g',
}

export const conversion = {
  range: {
    from: (value: number, system: UnitSystem) => system === 'imperial' ? value : value * 0.9144,
    to: (value: number, system: UnitSystem) => system === 'imperial' ? value : value / 0.9144,
  },
  drop: {
    from: (value: number, system: UnitSystem) => system === 'imperial' ? value : value * 2.54,
    to: (value: number, system: UnitSystem) => system === 'imperial' ? value : value / 2.54,
  },
  diameter: {
    from: (value: number, system: UnitSystem) => system === 'imperial' ? value : value * 25.4,
    to: (value: number, system: UnitSystem) => system === 'imperial' ? value : value / 25.4,
  },
  velocity: {
    from: (value: number, system: UnitSystem) => system === 'imperial' ? value : value * 0.3048,
    to: (value: number, system: UnitSystem) => system === 'imperial' ? value : value / 0.3048,
  },
  wind: {
    from: (value: number, system: UnitSystem) => system === 'imperial' ? value : value * 1.609344,
    to: (value: number, system: UnitSystem) => system === 'imperial' ? value : value / 1.609344,
  },
  temperature: {
    from: (value: number, system: UnitSystem) => system === 'imperial' ? value : value * 1.8 + 32,
    to: (value: number, system: UnitSystem) => system === 'imperial' ? value : (value - 32) / 1.8,
  },
  pressure: {
    from: (value: number, system: UnitSystem) => system === 'imperial' ? value : value * 33.8638867,
    to: (value: number, system: UnitSystem) => system === 'imperial' ? value : value / 33.8638867,
  },
  altitude: {
    from: (value: number, system: UnitSystem) => system === 'imperial' ? value : value * 0.3048,
    to: (value: number, system: UnitSystem) => system === 'imperial' ? value : value / 0.3048,
  },
  weight: {
    from: (value: number, system: UnitSystem) => system === 'imperial' ? value : value / 15.4323584,
    to: (value: number, system: UnitSystem) => system === 'imperial' ? value : value * 15.4323584,
  },
}

export function displayEnergy(valueFtLb: number, system: UnitSystem) {
  return system === 'imperial' ? valueFtLb : valueFtLb * 1.355817948
}

export function formatNumber(value: number, decimals = 1) {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

/** Range display: whole numbers as-is (115), otherwise one decimal (91.4). Never hides a fraction by rounding to 0 dp. */
export function formatRange(value: number) {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 1 }).format(value)
}

export function formatSigned(value: number, decimals = 1) {
  if (!Number.isFinite(value)) return '—'
  const formatted = formatNumber(Math.abs(value), decimals)
  return `${value >= 0 ? '+' : '−'}${formatted}`
}
