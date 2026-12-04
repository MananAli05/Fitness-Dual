import { useState } from 'react'

const INCH_CM = 2.54

function toFeetInches(cm) {
  if (!cm) return { feet: '', inches: '' }
  const totalInches = Math.round(Number(cm) / INCH_CM)
  return { feet: String(Math.floor(totalInches / 12)), inches: String(totalInches % 12) }
}

function toCm(feet, inches) {
  if (feet === '' && inches === '') return ''
  return String(Math.round((Number(feet || 0) * 12 + Number(inches || 0)) * INCH_CM))
}

const NUMBER_INPUT =
  '[appearance:textfield] bg-transparent text-paper tabular-nums outline-none placeholder:text-white/15 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'

// Height is always saved in cm. People can type it in feet and inches if they do not know it in cm.
export default function HeightInput({ value, onChange, large = false, id = 'height_cm', autoFocus = false }) {
  const [unit, setUnit] = useState('ft')
  const [parts, setParts] = useState(() => toFeetInches(value))

  const changePart = (key) => (e) => {
    const next = { ...parts, [key]: e.target.value }
    setParts(next)
    onChange(toCm(next.feet, next.inches))
  }

  const changeUnit = (next) => {
    if (next === 'ft') setParts(toFeetInches(value))
    setUnit(next)
  }

  const inputSize = large ? 'text-7xl font-semibold tracking-[-0.05em]' : 'text-base'
  const unitSize = large ? 'text-xl' : 'text-sm'
  const boxClass = large
    ? 'flex min-w-0 flex-1 items-baseline gap-3 border-b border-line pb-3 focus-within:border-teal'
    : 'flex min-w-0 flex-1 items-center gap-1'
  const asFeet = toFeetInches(value)
  const converted = !value ? '' : unit === 'ft' ? `${value} cm` : `${asFeet.feet} ft ${asFeet.inches} in`

  return (
    <div>
      <div
        className={`flex items-center gap-1 rounded-full border border-line p-0.5 ${large ? 'mb-8 inline-flex' : 'mb-2 inline-flex'}`}
      >
        {[
          ['ft', 'ft / in'],
          ['cm', 'cm'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => changeUnit(key)}
            aria-pressed={unit === key}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              unit === key ? 'bg-volt text-ink' : 'text-mute hover:text-paper'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {unit === 'ft' ? (
        <div
          className={
            large
              ? 'flex gap-6'
              : 'flex h-12 items-center gap-3 rounded-xl border border-line px-4 transition focus-within:border-teal hover:border-white/25'
          }
        >
          <label className={boxClass}>
            <input
              id={id}
              autoFocus={autoFocus}
              type="number"
              inputMode="numeric"
              min={3}
              max={7}
              placeholder="5"
              value={parts.feet}
              onChange={changePart('feet')}
              aria-label="Height in feet"
              className={`w-full ${inputSize} ${NUMBER_INPUT}`}
            />
            <span className={`text-mute ${unitSize}`}>ft</span>
          </label>
          <label className={boxClass}>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={11}
              placeholder="8"
              value={parts.inches}
              onChange={changePart('inches')}
              aria-label="Height in inches"
              className={`w-full ${inputSize} ${NUMBER_INPUT}`}
            />
            <span className={`text-mute ${unitSize}`}>in</span>
          </label>
        </div>
      ) : (
        <label
          className={
            large
              ? 'flex items-baseline gap-3 border-b border-line pb-3 focus-within:border-teal'
              : 'flex h-12 items-center gap-2 rounded-xl border border-line px-4 transition focus-within:border-teal hover:border-white/25'
          }
        >
          <input
            id={id}
            autoFocus={autoFocus}
            type="number"
            inputMode="decimal"
            min={120}
            max={230}
            placeholder="175"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label="Height in centimetres"
            className={`w-full ${inputSize} ${NUMBER_INPUT}`}
          />
          <span className={`text-mute ${unitSize}`}>cm</span>
        </label>
      )}

      {converted && <p className={`mt-2 text-mute ${large ? 'text-sm' : 'text-xs'}`}>That is {converted}</p>}
    </div>
  )
}
