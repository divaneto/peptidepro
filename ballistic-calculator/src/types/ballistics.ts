export type UnitSystem = 'imperial' | 'metric'
export type RangeUnit = 'yd' | 'm'
export type RangeCardMode = 'step' | 'custom'
export type OutputUnit = 'MIL' | 'MOA'
export type DragModelName = 'G1' | 'G7'
export type AppTab = 'solve' | 'target' | 'card' | 'profiles'
export type TargetType = 'bullseye' | 'ipsc' | 'gong' | 'plate10' | 'plate7'

export interface RifleProfile {
  id: string
  name: string
  muzzleVelocityFps: number
  bc: number
  dragModel: DragModelName
  bulletWeightGrains: number
  bulletDiameterInches: number
  sightHeightInches: number
  zeroRangeYards: number
}

export interface ShotConditions {
  targetRangeYards: number
  windSpeedMph: number
  windDirectionDeg: number
  inclineDeg: number
  temperatureF: number
  pressureInHg: number
  humidityPercent: number
  altitudeFt: number
}

export interface RangeCardSettings {
  /** 'step': evenly spaced rows. 'custom': exactly the distances in customYards. */
  mode: RangeCardMode
  startYards: number
  maxYards: number
  stepYards: number
  customYards: number[]
}

export interface AppSettings {
  unitSystem: UnitSystem
  outputUnit: OutputUnit
  targetType: TargetType
  scopeId: string
  /**
   * Unit for every range/distance input (target, zero, range card). Independent of
   * unitSystem so a shooter can use imperial for everything else and still type the
   * exact metres from a metric rangefinder. Undefined = follow unitSystem.
   */
  rangeUnit?: RangeUnit
}

export interface RangeRow {
  rangeYards: number
  dropInches: number
  elevationMil: number
  elevationMoa: number
  windageInches: number
  windageMil: number
  windageMoa: number
  velocityFps: number
  energyFtLb: number
  timeSeconds: number
  mach: number
}

export interface CalculationResult {
  solution: RangeRow
  rows: RangeRow[]
  calculatedAt: Date
}

export const DEFAULT_PROFILES: RifleProfile[] = [
  {
    id: 'custom-65',
    name: 'Custom 6.5 mm · 140 gr',
    muzzleVelocityFps: 2710,
    bc: 0.29,
    dragModel: 'G7',
    bulletWeightGrains: 140,
    bulletDiameterInches: 0.264,
    sightHeightInches: 1.8,
    zeroRangeYards: 100,
  },
  {
    id: 'custom-308',
    name: 'Custom .308 · 175 gr',
    muzzleVelocityFps: 2600,
    bc: 0.243,
    dragModel: 'G7',
    bulletWeightGrains: 175,
    bulletDiameterInches: 0.308,
    sightHeightInches: 1.8,
    zeroRangeYards: 100,
  },
]

export const DEFAULT_CONDITIONS: ShotConditions = {
  targetRangeYards: 600,
  windSpeedMph: 10,
  windDirectionDeg: 90,
  inclineDeg: 0,
  temperatureF: 59,
  pressureInHg: 29.92,
  humidityPercent: 50,
  altitudeFt: 0,
}

export const DEFAULT_CARD: RangeCardSettings = {
  mode: 'step',
  startYards: 100,
  maxYards: 1000,
  stepYards: 100,
  customYards: [],
}

export const DEFAULT_SETTINGS: AppSettings = {
  unitSystem: 'imperial',
  outputUnit: 'MIL',
  targetType: 'plate10',
  scopeId: 'arken-ep5-vpr-mil',
}
