import { useEffect, useMemo, useState } from 'react'
import { localCities, products, shop, SIZES } from './config'
import { cartLines, rupees, totals, type Cart } from './order'
import { BrandVideo } from './BrandVideo'
import { Checkout } from './Checkout'
import { Stepper } from './Stepper'

const CART_KEY = 'oye-pinni-cart'

function loadCart(): Cart {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? '{}')
    return saved && typeof saved === 'object' ? (saved as Cart) : {}
  } catch {
    return {}
  }
}

const chatLink = `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent('Hi Oye Pinni! I have a question.')}`

export function App() {
  const [cart, setCart] = useState<Cart>(loadCart)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      /* private browsing: the cart just won't be remembered */
    }
  }, [cart])

  const { packs, subtotal } = useMemo(() => totals(cartLines(cart)), [cart])
  const packLabel = `${packs} ${packs === 1 ? 'pack' : 'packs'}`

  const setQty = (key: string, qty: number) =>
    setCart((c) => {
      const next = { ...c, [key]: Math.min(Math.max(qty, 0), 50) }
      if (!next[key]) delete next[key]
      return next
    })

  return (
    <>
      <header className="top">
        <a href="#home" className="logo"><img src="./logo.png" alt="Oye Pinni!" width="314" height="201" /></a>
        <nav aria-label="Main">
          <a href="#menu">Menu</a>
          <a href="#story">Our story</a>
          <a href="#delivery">Delivery</a>
        </nav>
        <button className="cart-btn" onClick={() => setOpen(true)}>
          Your order{packs > 0 && <span className="count">{packs}</span>}
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <img className="hero-photo" src="./hands.webp" alt="Nani's hand passing a pinni into a younger hand" width="705" height="989" />
          <div className="hero-text">
            <h1>Nani taught Maa.<br />Maa taught us.</h1>
            <p>Homemade pinnis and desi panjeeri, Punjab se, pyaar se.</p>
            <a className="btn gold" href="#menu">Choose your pinnis</a>
            <p className="hero-note">Same-day delivery in {localCities.slice(0, -1).join(', ')} and {localCities.at(-1)}</p>
          </div>
        </section>

        <section className="menu" id="menu">
          <div className="wrap">
            <div className="menu-head">
              <h2>Our menu</h2>
              <p>Pick a pack size and add as many as you like. Pre-orders are welcome too.</p>
            </div>
            <ul className="items">
              {products.map((p) => (
                <li key={p.id}>
                  <div className="item-text">
                    <h3>{p.name}{p.note && <small> {p.note}</small>}</h3>
                    <p>{p.description}</p>
                  </div>
                  <div className="packs">
                    {SIZES.map((s) => {
                      const price = p.prices[s]
                      const key = `${p.id}:${s}`
                      const label = `${p.name}${p.note ? ' ' + p.note : ''}, ${s} g`
                      if (price === undefined) return <div key={s} className="pack none" aria-hidden="true" />
                      return (
                        <div key={s} className={cart[key] ? 'pack on' : 'pack'}>
                          <span className="pack-info"><span>{s} g</span><b>{rupees(price)}</b></span>
                          <Stepper label={label} qty={cart[key] ?? 0} onChange={(q) => setQty(key, q)} />
                        </div>
                      )
                    })}
                  </div>
                </li>
              ))}
            </ul>
            <p className="ask">
              Want gluten-free, or need to check ingredients and allergens? <a href={chatLink} target="_blank" rel="noreferrer">Ask us on WhatsApp</a> before you order.
            </p>
          </div>
        </section>

        <section className="story" id="story">
          <BrandVideo src={shop.brandVideo} poster="./plate.webp" />
          <div className="story-text">
            <h2>A family recipe, still made at home</h2>
            <p>Every Punjabi home has a dabba of pinnis, and somebody who makes them best. In ours it was Nani. She taught Maa, and Maa taught us.</p>
            <p>Now we make them for your home too.</p>
          </div>
        </section>

        <section className="delivery" id="delivery">
          <div className="wrap">
            <h2>How it reaches you</h2>
            <div className="zones">
              <div>
                <h3>Chandigarh, Mohali, Panchkula</h3>
                <p>Delivered the same day.</p>
              </div>
              <div>
                <h3>Everywhere else</h3>
                <p>Shipped to your address. The shipping charge depends on the weight of your order.</p>
              </div>
            </div>
            <ol>
              <li><b>Pick your packs</b> from the menu.</li>
              <li><b>Fill in your address</b> so we know where to send them.</li>
              <li><b>Press send on WhatsApp.</b> We confirm your order and payment in the chat.</li>
            </ol>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <img src="./logo.png" alt="" width="314" height="201" loading="lazy" />
          <p lang="pa" className="gurmukhi">ਪੰਜਾਬ ਤੋਂ, ਪਿਆਰ ਨਾਲ</p>
          <div className="contact">
            <a href={chatLink} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
            <a href={`tel:+${shop.whatsapp}`}>Call {shop.phoneLabel}</a>
            {shop.fssai && <span>FSSAI Lic. No. {shop.fssai}</span>}
          </div>
        </div>
      </footer>

      {packs > 0 && !open && (
        <button className="bar" onClick={() => setOpen(true)}>
          <span>{packLabel}, {rupees(subtotal)}</span>
          <b>Review order</b>
        </button>
      )}

      <Checkout open={open} cart={cart} setQty={setQty} onClose={() => setOpen(false)} onPlaced={() => setCart({})} />
    </>
  )
}
