import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { localCities } from './config'
import {
  cartLines, createOrder, deliveryCharge, emptyCustomer, isLocal, OTHER, rupees, saveOrder, totals,
  validate, weight, whatsappLink, type Cart, type Customer, type Errors,
} from './order'
import { WhatsApp } from './icons'
import { Stepper } from './Stepper'

interface Props {
  open: boolean
  cart: Cart
  setQty: (key: string, qty: number) => void
  onClose: () => void
  onPlaced: () => void
}

export function Checkout({ open, cart, setQty, onClose, onPlaced }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [c, setC] = useState<Customer>(emptyCustomer)
  const [errors, setErrors] = useState<Errors>({})
  const [placed, setPlaced] = useState<{ id: string; link: string } | null>(null)

  useEffect(() => {
    const d = dialog.current
    if (open && !d?.open) d?.showModal()
    if (!open && d?.open) d.close()
  }, [open])

  const lines = cartLines(cart)
  const { grams, subtotal } = totals(lines)
  const delivery = c.area ? deliveryCharge(c.area, grams) : null

  const set = (k: keyof Customer, value: string) => {
    setC((prev) => ({ ...prev, [k]: value }))
    setErrors((prev) => ({ ...prev, [k]: undefined }))
  }

  const close = () => {
    setPlaced(null)
    onClose()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const found = validate(c)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      document.getElementById(`f-${first}`)?.focus()
      return
    }
    const order = createOrder(cart, c)
    const link = whatsappLink(order)
    void saveOrder(order)
    // Must run right here in the click, or phones block it as a pop-up.
    window.open(link, '_blank')
    setPlaced({ id: order.id, link })
    onPlaced()
  }

  const field = (k: keyof Customer, label: string, input: ReactNode) => (
    <div className={`field f-${k}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      {input}
      {errors[k] && <p className="error" id={`e-${k}`}>{errors[k]}</p>}
    </div>
  )
  const bind = (k: keyof Customer) => ({
    id: `f-${k}`,
    name: k,
    value: c[k],
    'aria-invalid': !!errors[k],
    'aria-describedby': errors[k] ? `e-${k}` : undefined,
    onChange: (e: { target: { value: string } }) => set(k, e.target.value),
  })

  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-labelledby="drawer-title"
      onClose={close}
      onClick={(e) => e.target === dialog.current && close()}
    >
      <div className="drawer-in">
        <div className="drawer-head">
          <h2 id="drawer-title">{placed ? 'One last step' : 'Your order'}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={close}><X /></button>
        </div>

        {placed ? (
          <div className="done">
            <p>Your order <b>{placed.id}</b> is written out in WhatsApp. <b>Press send there</b> and we'll reply to confirm delivery and payment.</p>
            <a className="btn rani" href={placed.link} target="_blank" rel="noreferrer"><WhatsApp />Open WhatsApp</a>
            <p className="hint">WhatsApp didn't open by itself? Use the button above.</p>
          </div>
        ) : lines.length === 0 ? (
          <div className="done">
            <p>Nothing here yet. Add a pack from the menu to start your order.</p>
            <a className="btn rani" href="#menu" onClick={close}>See the menu</a>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <ul className="lines">
              {lines.map((l) => (
                <li key={l.key}>
                  <span><b>{l.name}</b><small>{l.size} g, {rupees(l.price)} each</small></span>
                  <Stepper label={`${l.name}, ${l.size} g`} qty={l.qty} onChange={(q) => setQty(l.key, q)} />
                  <span className="amt">{rupees(l.total)}</span>
                </li>
              ))}
            </ul>

            <fieldset className="areas" aria-describedby={errors.area ? 'e-area' : undefined}>
              <legend>Where should we deliver?</legend>
              {[...localCities, OTHER].map((a, i) => (
                <label key={a}>
                  <input type="radio" name="area" id={i === 0 ? 'f-area' : undefined} value={a} checked={c.area === a} onChange={() => set('area', a)} />
                  <span>{a === OTHER ? 'Other city' : a}</span>
                </label>
              ))}
              {errors.area && <p className="error" id="e-area">{errors.area}</p>}
              {c.area && <p className="hint">{isLocal(c.area) ? 'Same-day delivery.' : 'We ship to you. Shipping is charged by weight.'}</p>}
            </fieldset>

            <div className="fields">
              {field('name', 'Name', <input {...bind('name')} autoComplete="name" />)}
              {field('phone', 'Phone number', <input {...bind('phone')} type="tel" inputMode="tel" autoComplete="tel" />)}
              {field('email', 'Email', <input {...bind('email')} type="email" autoComplete="email" />)}
              {field('address', 'Address', <textarea {...bind('address')} rows={2} autoComplete="street-address" />)}
              {c.area === OTHER && field('city', 'City and state', <input {...bind('city')} autoComplete="address-level2" />)}
              {field('pincode', 'PIN code', <input {...bind('pincode')} inputMode="numeric" maxLength={6} autoComplete="postal-code" />)}
              {field('note', 'Note for us (optional)', <input {...bind('note')} />)}
            </div>

            <div className="pay">
              <dl>
                <div><dt>Subtotal</dt><dd>{rupees(subtotal)}</dd></div>
                {c.area && (
                  <div>
                    <dt>{isLocal(c.area) ? 'Same-day delivery' : `Shipping, ${weight(grams)}`}</dt>
                    <dd>{delivery === null ? 'Confirmed on WhatsApp' : delivery === 0 ? 'Free' : rupees(delivery)}</dd>
                  </div>
                )}
                <div className="total">
                  <dt>{delivery === null ? 'Total before delivery' : 'Total'}</dt>
                  <dd>{rupees(subtotal + (delivery ?? 0))}</dd>
                </div>
              </dl>
              <button className="btn rani" type="submit"><WhatsApp />Place order on WhatsApp</button>
              <p className="hint">We use your details only to deliver this order.</p>
            </div>
          </form>
        )}
      </div>
    </dialog>
  )
}
