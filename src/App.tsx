import { useEffect, useMemo, useRef, useState } from 'react'
import { shop } from './config'
import { cartLines, rupees, totals, type Cart } from './order'
import { BrandVideo } from './BrandVideo'
import { Checkout } from './Checkout'
import { Menu } from './Menu'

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

  // The small header logo appears once the big one has scrolled away.
  const bigLogo = useRef<HTMLImageElement>(null)
  const [pastLogo, setPastLogo] = useState(false)
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setPastLogo(!e.isIntersecting), { rootMargin: '-70px 0px 0px' })
    if (bigLogo.current) seen.observe(bigLogo.current)
    return () => seen.disconnect()
  }, [])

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
        <a href="#home" className={pastLogo ? 'logo show' : 'logo'} tabIndex={pastLogo ? 0 : -1} aria-hidden={!pastLogo}>
          <img src="./logo.svg" alt="Oye Pinni!" width="314" height="201" />
        </a>
        <nav aria-label="Main">
          <a href="#menu">Menu</a>
          <a href="#ingredients">Ingredients</a>
          <a href="#story">Our story</a>
        </nav>
        <button className="cart-btn" onClick={() => setOpen(true)}>
          Your order{packs > 0 && <span className="count">{packs}</span>}
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-text">
            <h1>
              <img ref={bigLogo} src="./logo.svg" alt="Oye Pinni!" width="314" height="201" />
              <span>Homemade Punjabi pinnis</span>
            </h1>
            <p className="tagline">Nani taught Maa. Maa taught us.</p>
            <a className="btn gold" href="#menu">Order now</a>
          </div>
          <picture>
            <source media="(max-width: 760px)" srcSet="./thali-phone.webp" width="1008" height="915" />
            <img className="hero-photo" src="./thali.webp" alt="Pinnis topped with almonds on a brass plate, one broken open" width="1144" height="1260" />
          </picture>
        </section>

        <ul className="promise">
          <li>Pure desi ghee</li>
          <li>No white sugar</li>
          <li>Made at home</li>
        </ul>

        <Menu cart={cart} setQty={setQty} chatLink={chatLink} />

        <section className="inside" id="ingredients">
          <div className="wrap">
            <h2>No white sugar. Ever.</h2>
            <p className="lead">A pinni is Punjab's own laddu, and it's only as good as what goes into it. This is what goes into ours.</p>
            <dl>
              <div><dt>Pure desi ghee</dt><dd>The base of every pinni we make.</dd></div>
              <div><dt>Desi khand, jaggery, dates</dt><dd>The only things we sweeten with.</dd></div>
              <div><dt>Kachi haldi</dt><dd>Raw turmeric in our Haldi Pinni, not powder.</dd></div>
              <div><dt>Dry fruits</dt><dd>Mixed generously through our Atta Pinni.</dd></div>
            </dl>
          </div>
        </section>

        <section className="story" id="story">
          <BrandVideo src={shop.brandVideo} poster="./hands.webp" />
          <div className="story-text">
            <h2>From Nani's kitchen to yours</h2>
            <p>Every Punjabi home has a dabba of pinnis, and somebody who makes them best. In ours it was Nani. She taught Maa, and Maa taught us.</p>
            <p>Oye Pinni is that same recipe, still made at home. Punjab se, pyaar se.</p>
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
            <h3 className="how">Three steps to order</h3>
            <ol>
              <li><b>Pick your packs</b> from the menu.</li>
              <li><b>Fill in your address</b> so we know where to send them.</li>
              <li><b>Press send on WhatsApp.</b> We confirm your order and payment in the chat.</li>
            </ol>
          </div>
        </section>
      </main>

      <footer>
        <div className="band" />
        <div className="wrap">
          <img src="./logo.svg" alt="" width="314" height="201" loading="lazy" />
          <p lang="pa" className="gurmukhi">ਪੰਜਾਬ ਤੋਂ, ਪਿਆਰ ਨਾਲ</p>
          <div className="contact">
            <a href={chatLink} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
            <a href={`tel:+${shop.whatsapp}`}>Call {shop.phoneLabel}</a>
          </div>
          {shop.fssai && <p>FSSAI Lic. No. {shop.fssai}</p>}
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
