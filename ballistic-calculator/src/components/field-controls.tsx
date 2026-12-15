import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

interface Conversion {
  from: (value: number) => number
  to: (value: number) => number
}

interface NumberFieldProps {
  id: string
  label: string
  value: number
  unit: string
  onValueChange: (value: number) => void
  conversion: Conversion
  decimals?: number
  step?: number
  min?: number
  max?: number
  hint?: string
}

export function NumberField({
  id,
  label,
  value,
  unit,
  onValueChange,
  conversion,
  decimals = 1,
  step = 1,
  min,
  max,
  hint,
}: NumberFieldProps) {
  const converted = conversion.from(value)
  const displayValue = Number.isFinite(converted)
    ? Number(converted.toFixed(decimals))
    : ''

  return (
    <div className="field-group">
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          className="number-input"
          value={displayValue}
          step={step}
          min={min}
          max={max}
          onChange={(event) => {
            const next = event.target.valueAsNumber
            onValueChange(Number.isFinite(next) ? conversion.to(next) : Number.NaN)
          }}
        />
        <span className="input-unit" aria-hidden="true">{unit}</span>
      </div>
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  )
}

interface TextFieldProps {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
}

export function TextField({ id, label, value, onValueChange, placeholder }: TextFieldProps) {
  return (
    <div className="field-group">
      <label htmlFor={id} className="field-label">{label}</label>
      <input
        id={id}
        type="text"
        className="number-input"
        value={value}
        placeholder={placeholder}
        maxLength={48}
        onChange={(event) => onValueChange(event.target.value)}
      />
    </div>
  )
}

interface SegmentOption<T extends string> {
  value: T
  label: string
}

interface SegmentControlProps<T extends string> {
  label: string
  value: T
  options: SegmentOption<T>[]
  onChange: (value: T) => void
  compact?: boolean
}

export function SegmentControl<T extends string>({
  label,
  value,
  options,
  onChange,
  compact = false,
}: SegmentControlProps<T>) {
  return (
    <div className={`segment-control ${compact ? 'segment-compact' : ''}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="segment-option"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

interface SelectFieldProps {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  children: ReactNode
}

export function SelectField({ id, label, value, onValueChange, children }: SelectFieldProps) {
  return (
    <div className="field-group">
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <select
          id={id}
          className="number-input appearance-none pr-12"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
      </div>
    </div>
  )
}

export function GridMark() {
  return (
    <span className="grid-mark" aria-hidden="true">
      {Array.from({ length: 9 }, (_, index) => <span key={index} />)}
    </span>
  )
}

interface SectionHeaderProps {
  id?: string
  title: string
  detail?: string
  action?: ReactNode
}

export function SectionHeader({ id, title, detail, action }: SectionHeaderProps) {
  return (
    <div className="section-heading">
      <GridMark />
      <div className="min-w-0 flex-1">
        <h2 id={id}>{title}</h2>
        {detail && <p>{detail}</p>}
      </div>
      {action}
    </div>
  )
}
