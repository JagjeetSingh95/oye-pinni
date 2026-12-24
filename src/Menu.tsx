import { useState } from 'react'
import { products, SIZES, type Size } from './config'
import { rupees, type Cart } from './order'
import { WhatsApp } from './icons'
import { Stepper } from './Stepper'

interface Props {
  cart: Cart
  setQty: (key: string, qty: number) => void
  chatLink: string
}

export function Menu({ cart, setQty, chatLink }: Props) {
  const [size, setSize] = useState<Size>(SIZES[0])

  return (
    <section className="menu" id="menu">
      <div className="wrap">
        <h2>Our pinnis</h2>
        <fieldset className="sizes">
          <legend>Pack size</legend>
          {SIZES.map((s) => (
            <label key={s}>
              <input type="radio" name="size" value={s} checked={size === s} onChange={() => setSize(s)} />
              <span>{s} g</span>
            </label>
          ))}
        </fieldset>

        <ul className="items">
          {products.map((p) => {
            // Some products come in one size only: show that size whatever the switch says.
            const shown = p.prices[size] === undefined ? SIZES.find((s) => p.prices[s] !== undefined)! : size
            const name = p.note ? `${p.name} ${p.note}` : p.name
            const key = `${p.id}:${shown}`
            const other = SIZES.find((s) => s !== shown && cart[`${p.id}:${s}`])
            return (
              <li key={p.id}>
                <img src={p.photo ?? `./art/${p.art}.svg`} alt="" width="400" height="400" loading="lazy" />
                <h3>{name}</h3>
                <p>{p.ingredients}</p>
                <div className="buy">
                  <p className="price">
                    <b>{rupees(p.prices[shown]!)}</b> <span>{shown} g{shown !== size && ' only'}</span>
                    {other && <em>+ {cart[`${p.id}:${other}`]} × {other} g added</em>}
                  </p>
                  <Stepper key={key} label={`${name}, ${shown} g`} qty={cart[key] ?? 0} onChange={(q) => setQty(key, q)} />
                </div>
              </li>
            )
          })}
          <li className="help">
            <WhatsApp />
            <h3>Not sure which one?</h3>
            <p>Ask us about gluten-free, allergies or big orders.</p>
            <a className="btn" href={chatLink} target="_blank" rel="noreferrer">Chat with us</a>
          </li>
        </ul>
      </div>
    </section>
  )
}
