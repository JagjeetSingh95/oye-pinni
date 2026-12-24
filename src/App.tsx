import { useEffect, useMemo, useRef, useState } from 'react'
import { Amphora, Bike, CandyOff, House, MapPin, Menu as MenuIcon, Phone, Share2, ShoppingBag, Truck, X } from 'lucide-react'
import { shop } from './config'
import { cartLines, rupees, totals, type Cart } from './order'
import { Film } from './Film'
import { Checkout } from './Checkout'
import { Instagram, WhatsApp } from './icons'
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

const shareText = `Try Oye Pinni! Homemade Punjabi pinnis in pure desi ghee, with no white sugar. Nani taught Maa. Maa taught us.\n${shop.url}`
const shareLink = `https://wa.me/?text=${encodeURIComponent(shareText)}`

const chatLink = `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent('Hi Oye Pinni! I have a question.')}`

const bigOrderLink = `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent('Hi Oye Pinni! I want to ask about a big order for a family function.')}`

export function App() {
  const [cart, setCart] = useState<Cart>({})
  const [loaded, setLoaded] = useState(false)
  const [open, setOpen] = useState(false)
  const [nav, setNav] = useState(false)

  // Read the saved cart after the first render, so it matches the prerendered page.
  useEffect(() => {
    setCart(loadCart())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      /* private browsing: the cart just won't be remembered */
    }
  }, [cart, loaded])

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
      <p className="notice">Same-day delivery in Chandigarh Tricity</p>

      <header className="top">
        <button className="icon-btn nav-btn" aria-label={nav ? 'Close menu' : 'Open menu'} aria-expanded={nav} aria-controls="nav" onClick={() => setNav(!nav)}>
          {nav ? <X /> : <MenuIcon />}
        </button>
        <nav id="nav" className={nav ? 'open' : ''} aria-label="Main" onClick={() => setNav(false)}>
          <a href="#menu">Shop</a>
          <a href="#kitchen">Our kitchen</a>
          <a href="#ingredients">Ingredients</a>
          <a href="#story">Our story</a>
          <a href="#delivery">Delivery</a>
        </nav>
        <a href="#home" className={pastLogo ? 'logo show' : 'logo'} tabIndex={pastLogo ? 0 : -1} aria-hidden={!pastLogo}>
          <img src="./logo.svg" alt="Oye Pinni!" width="314" height="201" />
        </a>
        <button className="icon-btn bag" aria-label={`Your order, ${packLabel}`} onClick={() => setOpen(true)}>
          <ShoppingBag />{packs > 0 && <span className="count">{packs}</span>}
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
            <a className="btn gold" href="#menu">Shop pinnis</a>
          </div>
          <picture>
            <source media="(max-width: 760px)" srcSet="./thali-phone.webp" width="1008" height="915" />
            <img className="hero-photo" src="./thali.webp" alt="Pinnis topped with almonds on a brass plate, one broken open" width="1144" height="1260" />
          </picture>
        </section>

        <ul className="promise">
          <li><House />Made at home</li>
          <li><Amphora />Pure desi ghee</li>
          <li><CandyOff />No white sugar</li>
          <li><Truck />Ships across India</li>
        </ul>

        <Film />

        <Menu cart={cart} setQty={setQty} chatLink={chatLink} />

        <section className="posters" aria-label="Oye! moments">
          <a className="poster chai" href="#menu">
            <h2>Chai ready hai?</h2>
            <p>Then you know what's missing.</p>
            <img src="./pinni-open.webp" alt="A pinni broken in half" width="955" height="714" loading="lazy" />
          </a>
          <a className="poster nani" href="#menu">
            <h2>Ek hor kha lo.</h2>
            <p>Every Nani, every single time.</p>
            <img src="./pinni.webp" alt="A pinni topped with an almond" width="874" height="820" loading="lazy" />
          </a>
          <a className="poster ghar" href={bigOrderLink} target="_blank" rel="noreferrer">
            <h2>Shaadi wala ghar?</h2>
            <p>Ask us about big orders.</p>
            <img src="./thali-phone.webp" alt="A brass plate full of pinnis" width="1008" height="915" loading="lazy" />
          </a>
        </section>

        <section className="inside" id="ingredients">
          <div className="wrap">
            <h2>No white sugar. Ever.</h2>
            <p className="lead">A pinni is Punjab's own laddu, and it's only as good as what goes into it.</p>
            <ul>
              <li><img src="./art/ghee.svg" alt="" width="400" height="400" loading="lazy" /><h3>Pure desi ghee</h3><p>The base of every pinni we make</p></li>
              <li><img src="./art/dates.svg" alt="" width="400" height="400" loading="lazy" /><h3>Khand, jaggery, dates</h3><p>All we ever sweeten with</p></li>
              <li><img src="./art/haldi.svg" alt="" width="400" height="400" loading="lazy" /><h3>Kachi haldi</h3><p>Raw turmeric, not powder</p></li>
              <li><img src="./art/nuts.svg" alt="" width="400" height="400" loading="lazy" /><h3>Dry fruits</h3><p>All through our Atta Pinni</p></li>
            </ul>
          </div>
        </section>

        <section className="story" id="story">
          <img src="./hands.webp" alt="Nani's hand passing a pinni into a younger hand" width="705" height="989" loading="lazy" />
          <div className="story-text">
            <h2>From Nani's kitchen to yours</h2>
            <p>Every Punjabi home has a dabba of pinnis, and somebody who makes them best. In ours it was Nani. She taught Maa, and Maa taught us.</p>
            <p>Oye Pinni is that same recipe, still made at home. Punjab se, pyaar se.</p>
          </div>
        </section>

        <section className="delivery" id="delivery">
          <div className="wrap">
            <h2>Easy to order</h2>
            <ol>
              <li><ShoppingBag /><h3>Pick your packs</h3><p>Choose 350 g or 500 g</p></li>
              <li><MapPin /><h3>Add your address</h3><p>So we know where to send them</p></li>
              <li><WhatsApp /><h3>Send on WhatsApp</h3><p>We confirm delivery and payment there</p></li>
            </ol>
            <div className="zones">
              <div><Bike /><h3>Chandigarh, Mohali, Panchkula</h3><p>Delivered the same day</p></div>
              <div><Truck /><h3>Everywhere else</h3><p>Shipped to you, charged by weight</p></div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="band" />
        <div className="wrap">
          <img src="./logo.svg" alt="" width="314" height="201" loading="lazy" />
          <p lang="pa" className="gurmukhi">ਪੰਜਾਬ ਤੋਂ, ਪਿਆਰ ਨਾਲ</p>
          <div className="contact">
            <a href={chatLink} target="_blank" rel="noreferrer"><WhatsApp />Chat on WhatsApp</a>
            <a href={`https://www.instagram.com/${shop.instagram}/`} target="_blank" rel="noreferrer"><Instagram />@{shop.instagram}</a>
            <a href={`tel:+${shop.whatsapp}`}><Phone />{shop.phoneLabel}</a>
            <a href={shareLink} target="_blank" rel="noreferrer"><Share2 />Share with family</a>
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
