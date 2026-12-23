import { useRef } from 'react'

interface Props {
  label: string
  qty: number
  onChange: (qty: number) => void
}

export function Stepper({ label, qty, onChange }: Props) {
  // Keeps keyboard focus in place when Add turns into the + and - buttons.
  const justAdded = useRef(false)
  if (qty === 0) {
    return <button type="button" className="add" aria-label={`Add ${label}`} onClick={() => { justAdded.current = true; onChange(1) }}>Add</button>
  }
  return (
    <span className="stepper">
      <button type="button" aria-label={`Remove one ${label}`} onClick={() => onChange(qty - 1)}>−</button>
      <output aria-label={`${label} quantity`}>{qty}</output>
      <button type="button" autoFocus={justAdded.current} aria-label={`Add one more ${label}`} onClick={() => onChange(qty + 1)}>+</button>
    </span>
  )
}
