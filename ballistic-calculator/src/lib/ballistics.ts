import {
  Ammo,
  Angular,
  Atmo,
  Calculator,
  Distance,
  DragModel,
  DragTables,
  Energy,
  Shot,
  UNew,
  Velocity,
  Weapon,
  Wind,
} from 'js-ballistics'
import type { TrajectoryData } from 'js-ballistics'
import type {
  RangeCardSettings,
  RangeRow,
  RifleProfile,
  ShotConditions,
} from '@/types/ballistics'

export const MAX_INCLINE_DEG = 60

/**
 * The UI measures wind direction as where the wind comes FROM, relative to the
 * shooter: 0° = front (headwind), 90° = left, 180° = rear (tailwind), 270° = right.
 * js-ballistics uses 0° = from behind the shooter and 90° = from the left,
 * so front/rear must be mirrored before handing the angle to the solver.
 */
export function toSolverWindDirection(uiDegrees: number) {
  return ((180 - uiDegrees) % 360 + 360) % 360
}

function toRangeRow(point: TrajectoryData, cosIncline: number): RangeRow {
  return {
    // The solver steps along the horizontal axis; report the line-of-sight
    // range the shooter actually measures with a rangefinder.
    rangeYards: point.distance.In(Distance.Yard) / cosIncline,
    // Drop is measured perpendicular to the sight line, not above the ground.
    dropInches: point.slantHeight.In(Distance.Inch),
    elevationMil: -point.dropAngle.In(Angular.MRad),
    elevationMoa: -point.dropAngle.In(Angular.MOA),
    windageInches: point.windage.In(Distance.Inch),
    windageMil: -point.windageAngle.In(Angular.MRad),
    windageMoa: -point.windageAngle.In(Angular.MOA),
    velocityFps: point.velocity.In(Velocity.FPS),
    energyFtLb: point.energy.In(Energy.FootPound),
    timeSeconds: point.time,
    mach: point.mach,
  }
}

/**
 * Builds the shot and finds the zero once; the returned function then fires to
 * any line-of-sight range. js-ballistics measures trajectoryRange and
 * trajectoryStep along the horizontal, so they are projected with cos(incline).
 */
async function prepareShot(profile: RifleProfile, conditions: ShotConditions) {
  const cosIncline = Math.cos(conditions.inclineDeg * Math.PI / 180)
  const dragModel = new DragModel({
    bc: profile.bc,
    dragTable: profile.dragModel === 'G7' ? DragTables.G7 : DragTables.G1,
    weight: UNew.Grain(profile.bulletWeightGrains),
    diameter: UNew.Inch(profile.bulletDiameterInches),
  })
  const ammo = new Ammo({ dm: dragModel, mv: UNew.FPS(profile.muzzleVelocityFps) })
  const weapon = new Weapon({ sightHeight: UNew.Inch(profile.sightHeightInches) })
  const atmo = new Atmo({
    altitude: UNew.Foot(conditions.altitudeFt),
    temperature: UNew.Fahrenheit(conditions.temperatureF),
    pressure: UNew.InHg(conditions.pressureInHg),
    humidity: conditions.humidityPercent / 100,
  })
  const winds = conditions.windSpeedMph > 0
    ? [new Wind({
        velocity: UNew.MPH(conditions.windSpeedMph),
        directionFrom: UNew.Degree(toSolverWindDirection(conditions.windDirectionDeg)),
      })]
    : []
  const shot = new Shot({ weapon, ammo, atmo, winds })
  const calculator = new Calculator()

  await calculator.setWeaponZero(shot, UNew.Yard(profile.zeroRangeYards))
  shot.lookAngle = UNew.Degree(conditions.inclineDeg)

  return async (maxRangeYards: number, stepYards: number): Promise<RangeRow[]> => {
    const result = await calculator.fire({
      shot,
      trajectoryRange: UNew.Yard(maxRangeYards * cosIncline),
      trajectoryStep: UNew.Yard(stepYards * cosIncline),
    })
    return result.samples.map((point) => toRangeRow(point, cosIncline))
  }
}

/** One row at exactly this line-of-sight range. */
async function fireAt(fire: (max: number, step: number) => Promise<RangeRow[]>, rangeYards: number) {
  const row = (await fire(rangeYards, rangeYards)).at(-1)
  if (!row) throw new Error('The solver did not return a target solution.')
  // Report the exact distance that was asked for (avoids 114.9999 m style rounding).
  return { ...row, rangeYards }
}

/** Even-step rows that begin exactly at the start value: start, start + step, … ≤ end. */
export function stepDistances(card: RangeCardSettings) {
  const distances: number[] = []
  if (!(card.stepYards > 0)) return distances
  for (let index = 0; index <= 1000; index += 1) {
    const distance = card.startYards + index * card.stepYards
    if (distance > card.maxYards + 1e-6) break
    if (distance >= 1) distances.push(distance)
  }
  return distances
}

export function customDistances(card: RangeCardSettings) {
  return [...new Set(card.customYards.filter(Number.isFinite).map((value) => Number(value.toFixed(6))))]
    .sort((a, b) => a - b)
}

export async function calculateBallistics(
  profile: RifleProfile,
  conditions: ShotConditions,
  card: RangeCardSettings,
) {
  const fire = await prepareShot(profile, conditions)
  const solution = await fireAt(fire, conditions.targetRangeYards)

  let rows: RangeRow[]
  if (card.mode === 'custom') {
    rows = []
    for (const distance of customDistances(card)) rows.push(await fireAt(fire, distance))
  } else {
    rows = []
    for (const distance of stepDistances(card)) rows.push(await fireAt(fire, distance))
  }

  return { solution, rows, calculatedAt: new Date() }
}

function isFiniteNumber(value: number) {
  return Number.isFinite(value)
}

function inRange(value: number, min: number, max: number) {
  return isFiniteNumber(value) && value >= min && value <= max
}

export function validateBallistics(
  profile: RifleProfile,
  conditions: ShotConditions,
  card: RangeCardSettings,
): string[] {
  const errors: string[] = []

  if (!profile.name.trim()) errors.push('Give the active profile a name.')
  if (!inRange(profile.muzzleVelocityFps, 100, 5000)) errors.push('Muzzle velocity must be between 100 and 5,000 fps.')
  if (!inRange(profile.bc, 0.01, 1.5)) errors.push('Ballistic coefficient must be between 0.010 and 1.500.')
  if (!inRange(profile.bulletWeightGrains, 1, 1000)) errors.push('Bullet weight must be between 1 and 1,000 grains.')
  if (!inRange(profile.bulletDiameterInches, 0.05, 1)) errors.push('Bullet diameter is outside the supported range.')
  if (!inRange(profile.sightHeightInches, 0, 10)) errors.push('Sight height must be between 0 and 10 inches.')
  if (!inRange(profile.zeroRangeYards, 10, 2000)) errors.push('Zero range must be between 10 and 2,000 yards.')
  if (!inRange(conditions.targetRangeYards, 10, 3000)) errors.push('Target range must be between 10 and 3,000 yards.')
  if (!inRange(conditions.windSpeedMph, 0, 100)) errors.push('Wind speed must be between 0 and 100 mph.')
  if (!inRange(conditions.windDirectionDeg, 0, 360)) errors.push('Wind direction must be between 0° and 360°.')
  if (!inRange(conditions.inclineDeg, -MAX_INCLINE_DEG, MAX_INCLINE_DEG)) {
    errors.push(`Incline must be between −${MAX_INCLINE_DEG}° and +${MAX_INCLINE_DEG}°.`)
  }
  if (!inRange(conditions.temperatureF, -60, 140)) errors.push('Temperature is outside the supported range.')
  if (!inRange(conditions.pressureInHg, 15, 32)) errors.push('Station pressure is outside the supported range.')
  if (!inRange(conditions.humidityPercent, 0, 100)) errors.push('Humidity must be between 0% and 100%.')
  if (!inRange(conditions.altitudeFt, -1000, 20000)) errors.push('Altitude is outside the supported range.')
  if (card.mode === 'custom') {
    const distances = customDistances(card)
    if (distances.length === 0) errors.push('Add at least one range-card distance.')
    if (distances.length > 100) errors.push('Range card is limited to 100 distances.')
    if (distances.some((value) => !inRange(value, 1, 3000))) {
      errors.push('Range-card distances must be between 1 and 3,000 yards (2,743 m).')
    }
    return errors
  }
  if (!inRange(card.startYards, 0, 3000)) errors.push('Range-card start must be between 0 and 3,000 yards.')
  if (!inRange(card.maxYards, 10, 3000)) errors.push('Range-card end must be between 10 and 3,000 yards.')
  if (!inRange(card.stepYards, 1, 1000)) errors.push('Range-card step must be between 1 and 1,000 yards.')
  if (isFiniteNumber(card.startYards) && isFiniteNumber(card.maxYards) && card.startYards > card.maxYards) {
    errors.push('Range-card start cannot be greater than its end.')
  }
  if (
    isFiniteNumber(card.maxYards)
    && isFiniteNumber(card.stepYards)
    && card.stepYards > 0
    && (card.maxYards - (Number.isFinite(card.startYards) ? card.startYards : 0)) / card.stepYards >= 100
  ) {
    errors.push('Range card is limited to 100 rows. Increase the step size.')
  }

  return errors
}
