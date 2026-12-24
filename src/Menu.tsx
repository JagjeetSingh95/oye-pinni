import { useState } from 'react'
import { products, SIZES, type Size } from './config'
import { rupees, type Cart } from './order'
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
        <h2>Pick your pinni</h2>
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
                <img className={p.photo ? 'pic photo' : 'pic'} src={p.photo ?? `./art/${p.art}.svg`} alt="" width="400" height="400" loading="lazy" />
                <div className="item-text">
                  <h3>{name}</h3>
                  <p>{p.ingredients}</p>
                  {shown !== size && <p className="also">{shown} g pack only</p>}
                  {other && <p className="also">{cart[`${p.id}:${other}`]} × {other} g also in your order</p>}
                </div>
                <div className="buy">
                  <span className="price">{rupees(p.prices[shown]!)}</span>
                  <Stepper key={key} label={`${name}, ${shown} g`} qty={cart[key] ?? 0} onChange={(q) => setQty(key, q)} />
                </div>
              </li>
            )
          })}
        </ul>
        <p className="ask">
          Allergic to something, or want gluten-free? <a href={chatLink} target="_blank" rel="noreferrer">Ask us on WhatsApp</a>
        </p>
      </div>
    </section>
  )
}
