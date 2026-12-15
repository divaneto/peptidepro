import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import {
  Calculator,
  Check,
  ChevronRight,
  CircleAlert,
  Copy,
  Crosshair,
  Download,
  ExternalLink,
  FolderCog,
  LoaderCircle,
  Plus,
  RotateCcw,
  Smartphone,
  Table2,
  Target as TargetIcon,
  Trash2,
} from 'lucide-react'
import '../App.css'
import { NumberField, SectionHeader, SegmentControl, SelectField, TextField } from '@/components/field-controls'
import { TrajectoryChart } from '@/components/TrajectoryChart'
import { WindDial } from '@/components/WindDial'
import { TargetView } from '@/components/TargetView'
import { calculateBallistics, customDistances, MAX_INCLINE_DEG, validateBallistics } from '@/lib/ballistics'
import { getScope, SCOPE_OPTIONS } from '@/lib/scopes'
import { conversion, displayEnergy, formatNumber, formatSigned, parseDistanceList, rangeSystemOf, units } from '@/lib/units'
import { useStoredState } from '@/hooks/use-stored-state'
import {
  DEFAULT_CARD,
  DEFAULT_CONDITIONS,
  DEFAULT_PROFILES,
  DEFAULT_SETTINGS,
} from '@/types/ballistics'
import type {
  AppSettings,
  AppTab,
  CalculationResult,
  RangeCardSettings,
  RangeUnit,
  RifleProfile,
  ShotConditions,
} from '@/types/ballistics'

const directConversion = { from: (value: number) => value, to: (value: number) => value }
const windDirections = [
  { value: 0, label: 'Front' },
  { value: 45, label: 'Front left' },
  { value: 90, label: 'Left' },
  { value: 135, label: 'Rear left' },
  { value: 180, label: 'Rear' },
  { value: 225, label: 'Rear right' },
  { value: 270, label: 'Right' },
  { value: 315, label: 'Front right' },
]

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function makeId() {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `profile-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function windName(degrees: number) {
  if (!Number.isFinite(degrees)) return 'Unknown direction'
  const normalized = ((degrees % 360) + 360) % 360
  const names = ['Front', 'Front left', 'Left', 'Rear left', 'Rear', 'Rear right', 'Right', 'Front right']
  return names[Math.round(normalized / 45) % 8] ?? 'Front'
}

function csvCell(value: string | number) {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export default function Home() {
  const [profiles, setProfiles] = useStoredState<RifleProfile[]>('fieldline.profiles.v1', DEFAULT_PROFILES)
  const [activeProfileId, setActiveProfileId] = useStoredState('fieldline.active-profile.v1', DEFAULT_PROFILES[0]!.id)
  const [conditions, setConditions] = useStoredState<ShotConditions>('fieldline.conditions.v1', DEFAULT_CONDITIONS)
  const [card, setCard] = useStoredState<RangeCardSettings>('fieldline.card.v1', DEFAULT_CARD)
  const [settings, setSettings] = useStoredState<AppSettings>('fieldline.settings.v1', DEFAULT_SETTINGS)
  const [tab, setTab] = useState<AppTab>('solve')
  const [result, setResult] = useState<CalculationResult | null>(null)
  const [resultKey, setResultKey] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [isCalculating, setIsCalculating] = useState(false)
  const [notice, setNotice] = useState('')
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)
  const requestId = useRef(0)
  const autoStarted = useRef(false)

  const activeProfile = profiles.find((profile) => profile.id === activeProfileId)
    ?? profiles[0]
    ?? DEFAULT_PROFILES[0]!
  const { unitSystem, outputUnit } = settings
  const rangeSystem = rangeSystemOf(settings)
  const rangeUnit: RangeUnit = rangeSystem === 'metric' ? 'm' : 'yd'
  const activeScope = getScope(settings.scopeId)
  const inputKey = useMemo(
    () => JSON.stringify([activeProfile, conditions, card]),
    [activeProfile, conditions, card],
  )
  const isStale = Boolean(result && resultKey !== inputKey)

  useEffect(() => {
    const onInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onInstallPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onInstallPrompt)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 2400)
    return () => window.clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [tab])

  const handleCalculate = useCallback(async () => {
    const currentRequest = ++requestId.current
    const validationErrors = validateBallistics(activeProfile, conditions, card)
    if (validationErrors.length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors([])
    setIsCalculating(true)
    try {
      const nextResult = await calculateBallistics(activeProfile, conditions, card)
      if (currentRequest !== requestId.current) return
      setResult(nextResult)
      setResultKey(inputKey)
      setNotice('Firing solution updated')
    } catch (error) {
      if (currentRequest !== requestId.current) return
      setErrors([error instanceof Error ? error.message : 'The solver could not calculate this shot.'])
    } finally {
      if (currentRequest === requestId.current) setIsCalculating(false)
    }
  }, [activeProfile, conditions, card, inputKey])

  useEffect(() => {
    if (autoStarted.current) return
    autoStarted.current = true
    void handleCalculate()
  }, [handleCalculate])

  const updateCondition = <K extends keyof ShotConditions>(key: K, value: ShotConditions[K]) => {
    setConditions((current) => ({ ...current, [key]: value }))
  }

  const updateCard = <K extends keyof RangeCardSettings>(key: K, value: RangeCardSettings[K]) => {
    setCard((current) => ({ ...current, [key]: value }))
  }

  const updateProfile = (patch: Partial<RifleProfile>) => {
    setProfiles((current) => current.map((profile) => (
      profile.id === activeProfile.id ? { ...profile, ...patch } : profile
    )))
  }

  // Ranges are stored in yards at full precision, so an exact entry such as
  // 115 m is kept exactly and shows as 115 m again. Only a step-mode range card
  // whose values are all round (e.g. the 100/1000/100 yd default) is re-laid-out
  // in round numbers of the new unit; anything the shooter typed is left alone.
  const changeRangeUnit = (next: RangeUnit) => {
    setSettings((current) => ({ ...current, rangeUnit: next }))
    if (next === rangeUnit) return
    const nextSystem = next === 'm' ? 'metric' : 'imperial'
    setCard((current) => {
      if (current.mode !== 'step') return current
      const shown = [current.startYards, current.maxYards, current.stepYards]
        .map((value) => conversion.range.from(value, rangeSystem))
      const isRoundLayout = shown.every((value) => Math.abs(value / 25 - Math.round(value / 25)) < 1e-6)
      if (!isRoundLayout) return current
      const snap = (yards: number, step: number, min: number) => conversion.range.to(
        Math.max(min, Math.round(conversion.range.from(yards, nextSystem) / step) * step),
        nextSystem,
      )
      return {
        ...current,
        startYards: snap(current.startYards, 50, 0),
        maxYards: snap(current.maxYards, 50, 50),
        stepYards: snap(current.stepYards, 25, 25),
      }
    })
  }

  // IMP/MET also moves the range unit along with it; the range unit can then be
  // overridden on its own with the yd/m switch next to the range fields.
  const changeUnitSystem = (next: AppSettings['unitSystem']) => {
    setSettings((current) => ({ ...current, unitSystem: next }))
    changeRangeUnit(next === 'metric' ? 'm' : 'yd')
  }

  const [customText, setCustomText] = useState('')
  const [customTextUnit, setCustomTextUnit] = useState<RangeUnit | null>(null)
  // Re-render the typed list in the current range unit when it changes (or on first load).
  if (customTextUnit !== rangeUnit) {
    setCustomTextUnit(rangeUnit)
    setCustomText(customDistances(card)
      .map((yards) => Number(conversion.range.from(yards, rangeSystem).toFixed(1)))
      .join(', '))
  }
  const customParseError = card.mode === 'custom' && parseDistanceList(customText) === null
  const updateCustomText = (text: string) => {
    setCustomText(text)
    const values = parseDistanceList(text)
    if (values) updateCard('customYards', values.map((value) => conversion.range.to(value, rangeSystem)))
  }

  const rangeUnitControl = (
    <SegmentControl
      label="Range unit"
      value={rangeUnit}
      compact
      options={[{ value: 'yd', label: 'yd' }, { value: 'm', label: 'm' }]}
      onChange={changeRangeUnit}
    />
  )

  const createProfile = () => {
    const profile: RifleProfile = {
      ...DEFAULT_PROFILES[0]!,
      id: makeId(),
      name: 'New rifle profile',
    }
    setProfiles((current) => [...current, profile])
    setActiveProfileId(profile.id)
    setNotice('New profile created')
  }

  const duplicateProfile = () => {
    const profile = { ...activeProfile, id: makeId(), name: `${activeProfile.name} copy` }
    setProfiles((current) => [...current, profile])
    setActiveProfileId(profile.id)
    setNotice('Profile duplicated')
  }

  const deleteProfile = () => {
    if (profiles.length <= 1) return
    if (!window.confirm(`Delete “${activeProfile.name}”? This cannot be undone.`)) return
    const remaining = profiles.filter((profile) => profile.id !== activeProfile.id)
    setProfiles(remaining)
    setActiveProfileId(remaining[0]!.id)
    setNotice('Profile deleted')
  }

  const handleInstall = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === 'accepted') setNotice('Fieldline added to your device')
    setInstallPrompt(null)
  }

  const solutionText = useMemo(() => {
    if (!result) return ''
    const elevation = outputUnit === 'MIL' ? result.solution.elevationMil : result.solution.elevationMoa
    const windage = outputUnit === 'MIL' ? result.solution.windageMil : result.solution.windageMoa
    return `${activeProfile.name}\nTarget ${formatNumber(conversion.range.from(conditions.targetRangeYards, rangeSystem), 0)} ${units.range(rangeSystem)}\nElevation ${formatSigned(elevation, 2)} ${outputUnit} ${elevation >= 0 ? 'UP' : 'DOWN'}\nWindage ${formatSigned(windage, 2)} ${outputUnit} ${windage >= 0 ? 'RIGHT' : 'LEFT'}`
  }, [result, outputUnit, activeProfile.name, conditions.targetRangeYards, rangeSystem])

  const copySolution = async () => {
    try {
      await navigator.clipboard.writeText(solutionText)
      setNotice('Solution copied')
    } catch {
      setNotice('Clipboard is unavailable in this browser')
    }
  }

  const exportRangeCard = async () => {
    if (!result) return
    const rangeUnit = units.range(rangeSystem)
    const dropUnit = units.drop(unitSystem)
    const velocityUnit = units.velocity(unitSystem)
    const energyUnit = units.energy(unitSystem)
    const metadata = [
      ['# Profile', activeProfile.name],
      ['# Drag model', `${activeProfile.dragModel} BC ${activeProfile.bc}`],
      ['# Muzzle velocity', `${conversion.velocity.from(activeProfile.muzzleVelocityFps, unitSystem).toFixed(1)} ${velocityUnit}`],
      ['# Zero', `${conversion.range.from(activeProfile.zeroRangeYards, rangeSystem).toFixed(1)} ${rangeUnit}`],
      ['# Wind', `${conversion.wind.from(conditions.windSpeedMph, unitSystem).toFixed(1)} ${units.wind(unitSystem)} from ${windName(conditions.windDirectionDeg).toLowerCase()} (${conditions.windDirectionDeg} degrees)`],
      ['# Incline', `${conditions.inclineDeg} degrees; ranges are line of sight`],
      ['# Atmosphere', `${conversion.temperature.from(conditions.temperatureF, unitSystem).toFixed(1)} ${units.temperature(unitSystem)}, ${conversion.pressure.from(conditions.pressureInHg, unitSystem).toFixed(2)} ${units.pressure(unitSystem)}, ${conditions.humidityPercent}% RH`],
      ['# Notice', 'Verify all solutions with safe live-fire validation'],
    ]
    const header = [
      `Range (${rangeUnit})`,
      `Elevation (${outputUnit})`,
      `Windage (${outputUnit})`,
      `Drop (${dropUnit})`,
      `Velocity (${velocityUnit})`,
      `Energy (${energyUnit})`,
      'Time (s)',
      'Mach',
    ]
    const rows = result.rows.map((row) => [
      conversion.range.from(row.rangeYards, rangeSystem).toFixed(1),
      (outputUnit === 'MIL' ? row.elevationMil : row.elevationMoa).toFixed(2),
      (outputUnit === 'MIL' ? row.windageMil : row.windageMoa).toFixed(2),
      conversion.drop.from(row.dropInches, unitSystem).toFixed(2),
      conversion.velocity.from(row.velocityFps, unitSystem).toFixed(1),
      displayEnergy(row.energyFtLb, unitSystem).toFixed(1),
      row.timeSeconds.toFixed(3),
      row.mach.toFixed(2),
    ])
    const csv = [...metadata, header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')
    const fileName = `Fieldline-${activeProfile.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-range-card.csv`

    if (Capacitor.isNativePlatform()) {
      try {
        const [{ Directory, Filesystem }, { Share }] = await Promise.all([
          import('@capacitor/filesystem'),
          import('@capacitor/share'),
        ])
        const file = await Filesystem.writeFile({
          path: fileName,
          data: csv,
          directory: Directory.Cache,
        })
        await Share.share({
          title: 'Fieldline range card',
          text: `${activeProfile.name} range card`,
          url: file.uri,
          dialogTitle: 'Share range card',
        })
        setNotice('Range card ready to share')
      } catch (error) {
        if (error instanceof Error && /cancel/i.test(error.message)) return
        setNotice('Range card could not be shared')
      }
      return
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
    // Safari can cancel the download if the URL is revoked synchronously.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Range card exported')
  }

  const elevation = result
    ? outputUnit === 'MIL' ? result.solution.elevationMil : result.solution.elevationMoa
    : 0
  const windage = result
    ? outputUnit === 'MIL' ? result.solution.windageMil : result.solution.windageMoa
    : 0

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to calculator</a>
      <header className="app-header">
        <div className="header-inner">
          <button type="button" className="brand" onClick={() => setTab('solve')} aria-label="Fieldline home">
            <Crosshair aria-hidden="true" />
            <span>
              <strong>FIELDLINE</strong>
              <small>BALLISTIC COMPUTER</small>
            </span>
          </button>
          <div className="header-actions">
            <SegmentControl
              label="Input units"
              value={unitSystem}
              compact
              options={[
                { value: 'imperial', label: 'IMP' },
                { value: 'metric', label: 'MET' },
              ]}
              onChange={changeUnitSystem}
            />
            {installPrompt && (
              <button type="button" className="icon-button" onClick={handleInstall} aria-label="Install Fieldline app" title="Install app">
                <Smartphone aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className={`app-main ${tab !== 'profiles' ? 'with-calculate-dock' : ''}`}>
        {notice && (
          <div className="toast" role="status">
            <Check aria-hidden="true" />
            {notice}
          </div>
        )}

        {tab === 'solve' && (
          <div className="solve-layout">
            <div className="input-column order-2 lg:order-1">
              <section className="app-section" aria-labelledby="shot-heading">
                <SectionHeader id="shot-heading" title="Shot" detail="Target, wind, and line-of-sight angle" action={rangeUnitControl} />
                <div className="form-grid">
                  <NumberField
                    id="target-range"
                    label="Target range"
                    value={conditions.targetRangeYards}
                    unit={units.range(rangeSystem)}
                    conversion={{ from: (value) => conversion.range.from(value, rangeSystem), to: (value) => conversion.range.to(value, rangeSystem) }}
                    decimals={0}
                    step={1}
                    min={10}
                    hint="Exact rangefinder reading, any whole number"
                    onValueChange={(value) => updateCondition('targetRangeYards', value)}
                  />
                  <NumberField
                    id="incline"
                    label="Incline"
                    value={conditions.inclineDeg}
                    unit="deg"
                    conversion={directConversion}
                    decimals={1}
                    step={1}
                    min={-MAX_INCLINE_DEG}
                    max={MAX_INCLINE_DEG}
                    hint="Positive = uphill. Enter line-of-sight range above."
                    onValueChange={(value) => updateCondition('inclineDeg', value)}
                  />
                  <NumberField
                    id="wind-speed"
                    label="Wind speed"
                    value={conditions.windSpeedMph}
                    unit={units.wind(unitSystem)}
                    conversion={{ from: (value) => conversion.wind.from(value, unitSystem), to: (value) => conversion.wind.to(value, unitSystem) }}
                    decimals={1}
                    step={1}
                    min={0}
                    onValueChange={(value) => updateCondition('windSpeedMph', value)}
                  />
                  <NumberField
                    id="wind-direction"
                    label="Wind from"
                    value={conditions.windDirectionDeg}
                    unit="deg"
                    conversion={directConversion}
                    decimals={0}
                    step={15}
                    min={0}
                    max={360}
                    onValueChange={(value) => updateCondition('windDirectionDeg', value)}
                  />
                </div>
                <div className="wind-direction-control">
                  <div className="wind-input-layout">
                    <WindDial
                      degrees={conditions.windDirectionDeg}
                      directionLabel={windName(conditions.windDirectionDeg)}
                      onChange={(value) => updateCondition('windDirectionDeg', value)}
                    />
                    <div className="wind-readout">
                      <span>Wind from</span>
                      <strong>{windName(conditions.windDirectionDeg)}</strong>
                      <small>Drag the arrow to any angle, or focus it and use the arrow keys.</small>
                      <em>Direction is where the wind comes from.</em>
                    </div>
                  </div>
                  <div className="wind-presets" role="group" aria-label="Quick wind direction">
                    {windDirections.map((direction) => (
                      <button
                        key={direction.value}
                        type="button"
                        aria-pressed={conditions.windDirectionDeg === direction.value}
                        onClick={() => updateCondition('windDirectionDeg', direction.value)}
                      >
                        {direction.label}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section className="app-section" aria-labelledby="atmosphere-heading">
                <SectionHeader
                  id="atmosphere-heading"
                  title="Atmosphere"
                  detail="Use station pressure, not sea-level pressure"
                  action={(
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        setConditions(DEFAULT_CONDITIONS)
                        setNotice('Conditions reset')
                      }}
                    >
                      <RotateCcw aria-hidden="true" /> Reset
                    </button>
                  )}
                />
                <div className="form-grid">
                  <NumberField
                    id="temperature"
                    label="Temperature"
                    value={conditions.temperatureF}
                    unit={units.temperature(unitSystem)}
                    conversion={{ from: (value) => conversion.temperature.from(value, unitSystem), to: (value) => conversion.temperature.to(value, unitSystem) }}
                    decimals={1}
                    step={1}
                    onValueChange={(value) => updateCondition('temperatureF', value)}
                  />
                  <NumberField
                    id="pressure"
                    label="Station pressure"
                    value={conditions.pressureInHg}
                    unit={units.pressure(unitSystem)}
                    conversion={{ from: (value) => conversion.pressure.from(value, unitSystem), to: (value) => conversion.pressure.to(value, unitSystem) }}
                    decimals={unitSystem === 'imperial' ? 2 : 1}
                    step={unitSystem === 'imperial' ? 0.01 : 1}
                    onValueChange={(value) => updateCondition('pressureInHg', value)}
                  />
                  <NumberField
                    id="humidity"
                    label="Relative humidity"
                    value={conditions.humidityPercent}
                    unit="%"
                    conversion={directConversion}
                    decimals={0}
                    step={5}
                    min={0}
                    max={100}
                    onValueChange={(value) => updateCondition('humidityPercent', value)}
                  />
                  <NumberField
                    id="altitude"
                    label="Altitude"
                    value={conditions.altitudeFt}
                    unit={units.altitude(unitSystem)}
                    conversion={{ from: (value) => conversion.altitude.from(value, unitSystem), to: (value) => conversion.altitude.to(value, unitSystem) }}
                    decimals={0}
                    step={100}
                    onValueChange={(value) => updateCondition('altitudeFt', value)}
                  />
                </div>
              </section>

              <section className="app-section" aria-labelledby="load-heading">
                <SectionHeader
                  id="load-heading"
                  title="Rifle & load"
                  detail="Values used by the active profile"
                  action={(
                    <button type="button" className="text-button" onClick={() => setTab('profiles')}>
                      Edit <ChevronRight aria-hidden="true" />
                    </button>
                  )}
                />
                <div className="load-summary">
                  <strong>{activeProfile.name}</strong>
                  <dl>
                    <div><dt>Muzzle</dt><dd>{formatNumber(conversion.velocity.from(activeProfile.muzzleVelocityFps, unitSystem), 0)} {units.velocity(unitSystem)}</dd></div>
                    <div><dt>Drag</dt><dd>{activeProfile.dragModel} · {formatNumber(activeProfile.bc, 3)}</dd></div>
                    <div><dt>Zero</dt><dd>{formatNumber(conversion.range.from(activeProfile.zeroRangeYards, rangeSystem), 0)} {units.range(rangeSystem)}</dd></div>
                  </dl>
                </div>
              </section>
            </div>

            <section className="solution-panel order-1 lg:order-2" aria-labelledby="solution-heading">
              <div className="solution-topline">
                <span id="solution-heading">Firing solution</span>
                <span className={`solution-status ${isStale ? 'stale' : ''}`}>
                  <i aria-hidden="true" />
                  {isCalculating ? 'Calculating' : isStale ? 'Inputs changed' : result ? 'Ready' : 'Not calculated'}
                </span>
              </div>

              <div className="solution-context">
                <button type="button" onClick={() => setTab('profiles')}>
                  {activeProfile.name}
                  <ChevronRight aria-hidden="true" />
                </button>
                <strong>{formatNumber(conversion.range.from(conditions.targetRangeYards, rangeSystem), 0)} <small>{units.range(rangeSystem)}</small></strong>
              </div>

              {result ? (
                <>
                  <div className="primary-solution" aria-live="polite">
                    <span>Elevation · {elevation >= 0 ? 'Up' : 'Down'}</span>
                    <div><strong>{formatSigned(elevation, 2)}</strong><em>{outputUnit}</em></div>
                  </div>
                  <div className="secondary-solution">
                    <div>
                      <span>Windage · {windage >= 0 ? 'Right' : 'Left'}</span>
                      <strong>{formatSigned(windage, 2)} <small>{outputUnit}</small></strong>
                    </div>
                    <SegmentControl
                      label="Angular output unit"
                      value={outputUnit}
                      compact
                      options={[{ value: 'MIL', label: 'MIL' }, { value: 'MOA', label: 'MOA' }]}
                      onChange={(value) => setSettings((current) => ({ ...current, outputUnit: value }))}
                    />
                  </div>

                  <dl className="solution-stats">
                    <div>
                      <dt>Drop</dt>
                      <dd>{formatSigned(conversion.drop.from(result.solution.dropInches, unitSystem), 1)} <small>{units.drop(unitSystem)}</small></dd>
                    </div>
                    <div>
                      <dt>Velocity</dt>
                      <dd>{formatNumber(conversion.velocity.from(result.solution.velocityFps, unitSystem), 0)} <small>{units.velocity(unitSystem)}</small></dd>
                    </div>
                    <div>
                      <dt>Flight time</dt>
                      <dd>{formatNumber(result.solution.timeSeconds, 2)} <small>s</small></dd>
                    </div>
                    <div>
                      <dt>Energy</dt>
                      <dd>{formatNumber(displayEnergy(result.solution.energyFtLb, unitSystem), 0)} <small>{units.energy(unitSystem)}</small></dd>
                    </div>
                  </dl>

                  <div className="solution-actions">
                    <button type="button" className="text-button" onClick={copySolution}>
                      <Copy aria-hidden="true" /> Copy solution
                    </button>
                    <button type="button" className="text-button" onClick={() => setTab('target')}>
                      <TargetIcon aria-hidden="true" /> Target view
                    </button>
                    <span>Mach {formatNumber(result.solution.mach, 2)}</span>
                  </div>

                  <div className="chart-block">
                    <div className="chart-heading">
                      <h3>Trajectory</h3>
                      <span>Drop relative to sight line</span>
                    </div>
                    <TrajectoryChart rows={result.rows} unitSystem={unitSystem} rangeSystem={rangeSystem} />
                  </div>
                </>
              ) : (
                <div className="solution-empty">
                  <Crosshair aria-hidden="true" />
                  <h3>Ready for your inputs</h3>
                  <p>Check the shot and atmosphere values, then calculate your solution.</p>
                </div>
              )}

              {errors.length > 0 && (
                <div className="error-summary" role="alert">
                  <CircleAlert aria-hidden="true" />
                  <div>
                    <strong>Check your inputs</strong>
                    <ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {tab === 'target' && (
          <section className="target-page" aria-labelledby="target-page-heading">
            <SectionHeader
              id="target-page-heading"
              title="Scope & target"
              detail={`${activeProfile.name} · ${isStale ? 'recalculation needed' : 'current firing solution'}`}
            />
            <div className="target-page-controls">
              <SelectField
                id="scope-type"
                label="Scope & reticle"
                value={activeScope.id}
                onValueChange={(value) => setSettings((current) => ({ ...current, scopeId: value }))}
              >
                {(['Arken', 'Bushnell', 'Schmidt & Bender', 'Swarovski'] as const).map((brand) => (
                  <optgroup key={brand} label={brand}>
                    {SCOPE_OPTIONS.filter((scope) => scope.brand === brand).map((scope) => (
                      <option key={scope.id} value={scope.id}>{scope.model} · {scope.reticle}</option>
                    ))}
                  </optgroup>
                ))}
              </SelectField>
              <SelectField
                id="target-type"
                label="Target type"
                value={settings.targetType}
                onValueChange={(value) => setSettings((current) => ({ ...current, targetType: value as AppSettings['targetType'] }))}
              >
                <option value="plate10">10-inch round plate</option>
                <option value="plate7">7-inch round plate</option>
                <option value="bullseye">Bullseye</option>
                <option value="ipsc">IPSC-style torso</option>
                <option value="gong">Steel gong</option>
              </SelectField>
            </div>
            <div className="scope-selection-meta">
              <span>{activeScope.focalPlane} · {activeScope.unit} · {activeScope.calibratedGrid ? 'Angular reticle' : 'Hunting reticle'}</span>
              <a href={activeScope.reference} target="_blank" rel="noreferrer">
                Manufacturer reference <ExternalLink aria-hidden="true" />
              </a>
            </div>
            {isStale && (
              <div className="target-stale-note" role="status">
                <CircleAlert aria-hidden="true" />
                Inputs have changed. Select Update target to refresh this aim point.
              </div>
            )}
            {result ? (
              <TargetView
                row={result.solution}
                targetType={settings.targetType}
                unitSystem={unitSystem}
                rangeSystem={rangeSystem}
                scope={activeScope}
              />
            ) : (
              <div className="solution-empty"><TargetIcon aria-hidden="true" /><h3>No aim point yet</h3><p>Calculate a solution to draw the target hold.</p></div>
            )}
          </section>
        )}

        {tab === 'card' && (
          <section className="range-card-view" aria-labelledby="range-card-heading">
            <SectionHeader
              id="range-card-heading"
              title="Range card"
              detail={`${activeProfile.name} · ${isStale ? 'recalculation needed' : 'current inputs'}`}
              action={(
                <button
                  type="button"
                  className="secondary-button export-button"
                  disabled={!result || isStale}
                  onClick={() => void exportRangeCard()}
                  title={isStale ? 'Recalculate before exporting' : Capacitor.isNativePlatform() ? 'Share CSV range card' : 'Download CSV range card'}
                >
                  <Download aria-hidden="true" /> Export CSV
                </button>
              )}
            />

            <div className="range-mode-bar">
              <SegmentControl
                label="Range-card rows"
                value={card.mode}
                options={[{ value: 'step', label: 'Even steps' }, { value: 'custom', label: 'My distances' }]}
                onChange={(value) => updateCard('mode', value)}
              />
              {rangeUnitControl}
            </div>
            <div className="range-settings">
              {card.mode === 'custom' ? (
                <div className="field-group range-custom-field">
                  <label htmlFor="card-custom" className="field-label">Distances ({units.range(rangeSystem)})</label>
                  <textarea
                    id="card-custom"
                    className="number-input range-custom-input"
                    inputMode="decimal"
                    rows={2}
                    value={customText}
                    placeholder="e.g. 110, 115, 236, 347, 512"
                    aria-invalid={customParseError}
                    onChange={(event) => updateCustomText(event.target.value)}
                  />
                  <p className="field-hint">
                    {customParseError
                      ? 'Use numbers only, separated by commas or spaces.'
                      : `Any exact distances, in any order: ${customDistances(card).length} row${customDistances(card).length === 1 ? '' : 's'}.`}
                  </p>
                </div>
              ) : (
                <>
                <NumberField
                  id="card-start"
                  label="Start"
                  value={card.startYards}
                  unit={units.range(rangeSystem)}
                  conversion={{ from: (value) => conversion.range.from(value, rangeSystem), to: (value) => conversion.range.to(value, rangeSystem) }}
                  decimals={0}
                  step={1}
                  min={0}
                  onValueChange={(value) => updateCard('startYards', value)}
                />
                <NumberField
                  id="card-end"
                  label="End"
                  value={card.maxYards}
                  unit={units.range(rangeSystem)}
                  conversion={{ from: (value) => conversion.range.from(value, rangeSystem), to: (value) => conversion.range.to(value, rangeSystem) }}
                  decimals={0}
                  step={1}
                  min={10}
                  onValueChange={(value) => updateCard('maxYards', value)}
                />
                <NumberField
                  id="card-step"
                  label="Step"
                  value={card.stepYards}
                  unit={units.range(rangeSystem)}
                  conversion={{ from: (value) => conversion.range.from(value, rangeSystem), to: (value) => conversion.range.to(value, rangeSystem) }}
                  decimals={0}
                  step={1}
                  min={1}
                  onValueChange={(value) => updateCard('stepYards', value)}
                />
                </>
              )}
              <div className="range-unit-control">
                <span className="field-label">Correction</span>
                <SegmentControl
                  label="Range-card angular unit"
                  value={outputUnit}
                  options={[{ value: 'MIL', label: 'MIL' }, { value: 'MOA', label: 'MOA' }]}
                  onChange={(value) => setSettings((current) => ({ ...current, outputUnit: value }))}
                />
              </div>
            </div>

            {errors.length > 0 && (
              <div className="error-summary" role="alert">
                <CircleAlert aria-hidden="true" />
                <div><strong>Check your inputs</strong><ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul></div>
              </div>
            )}

            {result ? (
              <div className={`range-data ${isStale ? 'range-data-stale' : ''}`}>
                <div className="range-data-heading">
                  <span>{result.rows.length} rows</span>
                  <span>Drop: negative = below sight line</span>
                </div>
                <div className="range-table-wrap">
                  <table className="range-table">
                    <thead>
                      <tr>
                        <th scope="col">Range<br /><small>{units.range(rangeSystem)}</small></th>
                        <th scope="col">Elev.<br /><small>{outputUnit}</small></th>
                        <th scope="col">Wind<br /><small>{outputUnit}</small></th>
                        <th scope="col">Drop<br /><small>{units.drop(unitSystem)}</small></th>
                        <th scope="col">Velocity<br /><small>{units.velocity(unitSystem)}</small></th>
                        <th scope="col">Energy<br /><small>{units.energy(unitSystem)}</small></th>
                        <th scope="col">Time<br /><small>s</small></th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.map((row) => (
                        <tr key={row.rangeYards}>
                          <th scope="row">{formatNumber(conversion.range.from(row.rangeYards, rangeSystem), 0)}</th>
                          <td>{formatSigned(outputUnit === 'MIL' ? row.elevationMil : row.elevationMoa, 2)}</td>
                          <td>{formatSigned(outputUnit === 'MIL' ? row.windageMil : row.windageMoa, 2)}</td>
                          <td>{formatSigned(conversion.drop.from(row.dropInches, unitSystem), 1)}</td>
                          <td>{formatNumber(conversion.velocity.from(row.velocityFps, unitSystem), 0)}</td>
                          <td>{formatNumber(displayEnergy(row.energyFtLb, unitSystem), 0)}</td>
                          <td>{formatNumber(row.timeSeconds, 2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="range-mobile-list">
                  {result.rows.map((row) => (
                    <article key={row.rangeYards} className="range-mobile-row">
                      <header>
                        <strong>{formatNumber(conversion.range.from(row.rangeYards, rangeSystem), 0)} <small>{units.range(rangeSystem)}</small></strong>
                        {(() => {
                          const rowElevation = outputUnit === 'MIL' ? row.elevationMil : row.elevationMoa
                          return <span>{formatNumber(Math.abs(rowElevation), 2)} {outputUnit} <small>{rowElevation >= 0 ? 'UP' : 'DOWN'}</small></span>
                        })()}
                      </header>
                      <dl>
                        <div><dt>Wind</dt><dd>{(() => {
                          const rowWindage = outputUnit === 'MIL' ? row.windageMil : row.windageMoa
                          return `${formatNumber(Math.abs(rowWindage), 2)} ${outputUnit} ${rowWindage >= 0 ? 'R' : 'L'}`
                        })()}</dd></div>
                        <div><dt>Drop</dt><dd>{formatSigned(conversion.drop.from(row.dropInches, unitSystem), 1)} {units.drop(unitSystem)}</dd></div>
                        <div><dt>Velocity</dt><dd>{formatNumber(conversion.velocity.from(row.velocityFps, unitSystem), 0)} {units.velocity(unitSystem)}</dd></div>
                        <div><dt>Flight</dt><dd>{formatNumber(row.timeSeconds, 2)} s</dd></div>
                      </dl>
                    </article>
                  ))}
                </div>
              </div>
            ) : (
              <div className="solution-empty"><Table2 aria-hidden="true" /><h3>No range card yet</h3><p>Calculate a solution to build the table.</p></div>
            )}
          </section>
        )}

        {tab === 'profiles' && (
          <div className="profiles-layout">
            <section className="profile-list-section" aria-labelledby="profiles-heading">
              <SectionHeader id="profiles-heading" title="Rifle profiles" detail={`${profiles.length} saved on this browser`} />
              <div className="profile-list">
                {profiles.map((profile) => (
                  <button
                    key={profile.id}
                    type="button"
                    className="profile-list-item"
                    aria-pressed={profile.id === activeProfile.id}
                    onClick={() => setActiveProfileId(profile.id)}
                  >
                    <span>
                      <strong>{profile.name}</strong>
                      <small>{profile.dragModel} {formatNumber(profile.bc, 3)} · {formatNumber(conversion.velocity.from(profile.muzzleVelocityFps, unitSystem), 0)} {units.velocity(unitSystem)}</small>
                    </span>
                    <ChevronRight aria-hidden="true" />
                  </button>
                ))}
              </div>
              <button type="button" className="primary-button new-profile-button" onClick={createProfile}>
                <Plus aria-hidden="true" /> New profile
              </button>
              <p className="storage-note">Profiles and settings are stored only in this browser. Clearing browser data removes them; they do not sync between devices.</p>
            </section>

            <section className="profile-editor" aria-labelledby="profile-editor-heading">
              <SectionHeader
                id="profile-editor-heading"
                title="Edit profile"
                detail="Changes save automatically"
                action={(
                  <button type="button" className="text-button" onClick={duplicateProfile}>
                    <Copy aria-hidden="true" /> Duplicate
                  </button>
                )}
              />
              <TextField id="profile-name" label="Profile name" value={activeProfile.name} onValueChange={(value) => updateProfile({ name: value })} placeholder="Rifle and ammunition" />
              <div className="form-grid profile-form-grid">
                <NumberField
                  id="muzzle-velocity"
                  label="Muzzle velocity"
                  value={activeProfile.muzzleVelocityFps}
                  unit={units.velocity(unitSystem)}
                  conversion={{ from: (value) => conversion.velocity.from(value, unitSystem), to: (value) => conversion.velocity.to(value, unitSystem) }}
                  decimals={unitSystem === 'imperial' ? 0 : 1}
                  step={1}
                  onValueChange={(value) => updateProfile({ muzzleVelocityFps: value })}
                />
                <NumberField
                  id="ballistic-coefficient"
                  label="Ballistic coefficient"
                  value={activeProfile.bc}
                  unit="BC"
                  conversion={directConversion}
                  decimals={3}
                  step={0.001}
                  onValueChange={(value) => updateProfile({ bc: value })}
                />
                <NumberField
                  id="bullet-weight"
                  label="Bullet weight"
                  value={activeProfile.bulletWeightGrains}
                  unit={units.weight(unitSystem)}
                  conversion={{ from: (value) => conversion.weight.from(value, unitSystem), to: (value) => conversion.weight.to(value, unitSystem) }}
                  decimals={unitSystem === 'imperial' ? 0 : 2}
                  step={1}
                  onValueChange={(value) => updateProfile({ bulletWeightGrains: value })}
                />
                <NumberField
                  id="bullet-diameter"
                  label="Bullet diameter"
                  value={activeProfile.bulletDiameterInches}
                  unit={units.diameter(unitSystem)}
                  conversion={{ from: (value) => conversion.diameter.from(value, unitSystem), to: (value) => conversion.diameter.to(value, unitSystem) }}
                  decimals={unitSystem === 'imperial' ? 3 : 2}
                  step={unitSystem === 'imperial' ? 0.001 : 0.1}
                  onValueChange={(value) => updateProfile({ bulletDiameterInches: value })}
                />
                <NumberField
                  id="sight-height"
                  label="Sight height"
                  value={activeProfile.sightHeightInches}
                  unit={units.smallDistance(unitSystem)}
                  conversion={{ from: (value) => conversion.drop.from(value, unitSystem), to: (value) => conversion.drop.to(value, unitSystem) }}
                  decimals={unitSystem === 'imperial' ? 2 : 1}
                  step={0.1}
                  onValueChange={(value) => updateProfile({ sightHeightInches: value })}
                />
                <NumberField
                  id="zero-range"
                  label="Zero range"
                  value={activeProfile.zeroRangeYards}
                  unit={units.range(rangeSystem)}
                  conversion={{ from: (value) => conversion.range.from(value, rangeSystem), to: (value) => conversion.range.to(value, rangeSystem) }}
                  decimals={0}
                  step={1}
                  onValueChange={(value) => updateProfile({ zeroRangeYards: value })}
                />
              </div>
              <div className="drag-model-control">
                <span className="field-label">Drag model</span>
                <SegmentControl
                  label="Projectile drag model"
                  value={activeProfile.dragModel}
                  options={[{ value: 'G1', label: 'G1' }, { value: 'G7', label: 'G7' }]}
                  onChange={(value) => updateProfile({ dragModel: value })}
                />
                <p>Use the drag model assigned to the BC by your bullet manufacturer. G7 is commonly used for boat-tail match projectiles; G1 for many conventional and factory-listed projectiles.</p>
              </div>
              <button type="button" className="danger-button" disabled={profiles.length <= 1} onClick={deleteProfile}>
                <Trash2 aria-hidden="true" /> Delete profile
              </button>
            </section>
          </div>
        )}

        <footer className="app-footer">
          <p><strong>Verify before use.</strong> This point-mass G1/G7 solver is for sporting and educational use. Confirm your zero and true the model with safe live-fire data. Spin drift, Coriolis, and custom drag curves are not included.</p>
          <span>FIELDLINE · OFFLINE CAPABLE</span>
        </footer>
      </main>

      {tab !== 'profiles' && (
        <div className="calculate-dock">
          <button type="button" className="primary-button calculate-button" disabled={isCalculating} onClick={() => void handleCalculate()}>
            {isCalculating ? <LoaderCircle className="spin" aria-hidden="true" /> : <Calculator aria-hidden="true" />}
            {isCalculating ? 'Calculating…' : tab === 'card' ? 'Update range card' : tab === 'target' ? 'Update target' : isStale ? 'Recalculate solution' : 'Calculate solution'}
          </button>
        </div>
      )}

      <nav className="bottom-nav" aria-label="Main navigation">
        <button type="button" aria-pressed={tab === 'solve'} onClick={() => setTab('solve')}>
          <Crosshair aria-hidden="true" />
          <span>Solve</span>
        </button>
        <button type="button" aria-pressed={tab === 'target'} onClick={() => setTab('target')}>
          <TargetIcon aria-hidden="true" />
          <span>Target</span>
        </button>
        <button type="button" aria-pressed={tab === 'card'} onClick={() => setTab('card')}>
          <Table2 aria-hidden="true" />
          <span>Range card</span>
        </button>
        <button type="button" aria-pressed={tab === 'profiles'} onClick={() => setTab('profiles')}>
          <FolderCog aria-hidden="true" />
          <span>Profiles</span>
        </button>
      </nav>
    </div>
  )
}
