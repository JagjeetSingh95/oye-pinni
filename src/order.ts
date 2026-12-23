import { localCities, localDeliveryCharge, products, shippingRates, shop, type Size } from './config'

/** Cart keys look like "atta:350"; the value is the number of packs. */
export type Cart = Record<string, number>

export interface Line {
  key: string
  name: string
  size: Size
  qty: number
  price: number
  total: number
}

export interface Customer {
  name: string
  phone: string
  email: string
  area: string
  address: string
  city: string
  pincode: string
  note: string
}

export interface Order {
  id: string
  customer: Customer
  lines: Line[]
  grams: number
  subtotal: number
  /** null = to be confirmed on WhatsApp */
  delivery: number | null
}

export const OTHER = 'Other'
export const emptyCustomer: Customer = {
  name: '', phone: '', email: '', area: '', address: '', city: '', pincode: '', note: '',
}

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN')
export const weight = (g: number) => (g >= 1000 ? `${g / 1000} kg` : `${g} g`)
export const isLocal = (area: string) => localCities.includes(area)

export function cartLines(cart: Cart): Line[] {
  return products.flatMap((p) =>
    (Object.entries(p.prices) as [string, number][]).flatMap(([s, price]) => {
      const key = `${p.id}:${s}`
      const qty = cart[key] ?? 0
      const name = p.note ? `${p.name} ${p.note}` : p.name
      return qty > 0 ? [{ key, name, size: Number(s) as Size, qty, price, total: qty * price }] : []
    }),
  )
}

export function totals(lines: Line[]) {
  return {
    packs: lines.reduce((n, l) => n + l.qty, 0),
    grams: lines.reduce((n, l) => n + l.qty * l.size, 0),
    subtotal: lines.reduce((n, l) => n + l.total, 0),
  }
}

export function deliveryCharge(area: string, grams: number): number | null {
  if (isLocal(area)) return localDeliveryCharge
  return shippingRates.find((r) => grams <= r.upToGrams)?.charge ?? null
}

/** Returns the 10-digit Indian mobile number, or null if it isn't one. */
export function cleanPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '').replace(/^(0|91)(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(digits) ? digits : null
}

export type Errors = Partial<Record<keyof Customer, string>>

export function validate(c: Customer): Errors {
  // Same order as the form, so focus lands on the first problem.
  const e: Errors = {}
  if (!c.area) e.area = 'Choose where to deliver'
  if (c.name.trim().length < 2) e.name = 'Enter your name'
  if (!cleanPhone(c.phone)) e.phone = 'Enter a 10-digit mobile number'
  if (!/^\S+@\S+\.\S{2,}$/.test(c.email.trim())) e.email = 'Enter an email like name@example.com'
  if (c.address.trim().length < 8) e.address = 'Enter house number, street and area'
  if (c.area === OTHER && c.city.trim().length < 2) e.city = 'Enter your city and state'
  if (!/^[1-9]\d{5}$/.test(c.pincode.trim())) e.pincode = 'Enter a 6-digit PIN code'
  return e
}

export function createOrder(cart: Cart, c: Customer): Order {
  const lines = cartLines(cart)
  const { grams, subtotal } = totals(lines)
  const d = new Date()
  const date = [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('')
  const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const code = Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => letters[n % letters.length]).join('')
  return {
    id: `OP-${date}-${code}`,
    customer: { ...c, phone: cleanPhone(c.phone) ?? c.phone, email: c.email.trim(), name: c.name.trim() },
    lines,
    grams,
    subtotal,
    delivery: deliveryCharge(c.area, grams),
  }
}

export const cityOf = (c: Customer) => (c.area === OTHER ? c.city.trim() : c.area)

export function whatsappLink(o: Order): string {
  const c = o.customer
  const text = [
    `Hi Oye Pinni! I'd like to place this order.`,
    ``,
    `*Order ${o.id}*`,
    ...o.lines.map((l) => `${l.qty} x ${l.name}, ${l.size} g = ${rupees(l.total)}`),
    ``,
    `Subtotal: ${rupees(o.subtotal)}`,
    isLocal(c.area)
      ? `Same-day delivery: ${o.delivery ? rupees(o.delivery) : 'Free'}`
      : `Shipping (${weight(o.grams)}): ${o.delivery === null ? 'please confirm' : rupees(o.delivery)}`,
    ...(o.delivery === null ? [] : [`*Total: ${rupees(o.subtotal + o.delivery)}*`]),
    ``,
    `*Deliver to*`,
    c.name,
    c.address.trim(),
    `${cityOf(c)} ${c.pincode.trim()}`,
    `Phone: ${c.phone}`,
    `Email: ${c.email}`,
    ...(c.note.trim() ? [`Note: ${c.note.trim()}`] : []),
  ].join('\n')
  return `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(text)}`
}

/** Adds the order to the Google Sheet. The sheet ignores an order id it already has, so a retry is safe. */
export async function saveOrder(o: Order): Promise<boolean> {
  if (!shop.orderSheetUrl) return false
  const c = o.customer
  const body = JSON.stringify({
    id: o.id,
    name: c.name,
    phone: c.phone,
    email: c.email,
    area: c.area,
    address: c.address.trim(),
    city: cityOf(c),
    pincode: c.pincode.trim(),
    note: c.note.trim(),
    items: o.lines.map((l) => `${l.qty} x ${l.name} ${l.size} g`).join('\n'),
    packs: o.lines.reduce((n, l) => n + l.qty, 0),
    grams: o.grams,
    subtotal: o.subtotal,
    delivery: o.delivery,
  })
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      // text/plain keeps this a "simple" request, which Apps Script needs.
      // keepalive lets it finish while the phone switches to WhatsApp.
      const res = await fetch(shop.orderSheetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body,
        keepalive: true,
      })
      if ((await res.json()).ok) return true
    } catch {
      /* try again */
    }
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)))
  }
  return false
}
