/**
 * Everything you are likely to change lives in this file:
 * contact number, products, prices, shipping rates, brand video.
 */

export type Size = 350 | 500

export interface Product {
  id: string
  name: string
  note?: string
  /** Shown under the name in the menu. */
  ingredients: string
  /** Phulkari motif from /public/art, shown until you add a photo. */
  art: string
  /** Your own product photo from /public, e.g. './photos/haldi.jpg'. Square works best. */
  photo?: string
  /** Price in rupees per pack. Leave a size out if you don't sell it. */
  prices: Partial<Record<Size, number>>
}

export const SIZES: Size[] = [350, 500]

export const shop = {
  /** Website address, without a slash at the end. */
  url: 'https://oye-pinni.in',

  /** Links to your Instagram, Facebook or YouTube pages. Google uses them to recognise the brand. */
  social: [] as string[],

  /** Country code + number, digits only. */
  whatsapp: '918556062929',
  phoneLabel: '+91 85560 62929',

  /** Google Apps Script web app URL. See README, "Connect the order sheet". */
  orderSheetUrl: '',

  /**
   * Brand video. Either a file in /public (e.g. './brand-video.mp4')
   * or a YouTube link. While empty, the section shows the photo alone.
   */
  brandVideo: '',

  /** Your FSSAI number. Shown in the footer once filled in. */
  fssai: '',
}

export const products: Product[] = [
  {
    id: 'atta',
    name: 'Atta Pinni',
    ingredients: 'Wheat atta, pure desi ghee, desi khand, dry fruits',
    art: 'atta',
    prices: { 350: 260, 500: 360 },
  },
  {
    id: 'atta-flax',
    name: 'Atta Pinni',
    note: 'with Flaxseeds',
    ingredients: 'Wheat atta, flaxseeds, pure desi ghee, desi khand, dry fruits',
    art: 'flax',
    prices: { 350: 260, 500: 375 },
  },
  {
    id: 'haldi',
    name: 'Haldi Pinni',
    ingredients: 'Raw kachi haldi, pure desi ghee, desi khand',
    art: 'haldi',
    prices: { 350: 250, 500: 360 },
  },
  {
    id: 'methi-channa',
    name: 'Methi Channa Atta',
    ingredients: 'Methi, channa atta, pure desi ghee, desi khand',
    art: 'methi',
    prices: { 350: 260, 500: 360 },
  },
  {
    id: 'methi-channa-sf',
    name: 'Methi Channa Atta',
    note: 'Sugar-Free',
    ingredients: 'Methi, channa atta, pure desi ghee, sweetened only with dates',
    art: 'dates',
    prices: { 350: 260, 500: 360 },
  },
  {
    id: 'ragi',
    name: 'Ragi Date Jaggery',
    ingredients: 'Ragi, dates, jaggery, pure desi ghee',
    art: 'ragi',
    prices: { 350: 260, 500: 375 },
  },
  {
    id: 'panjeeri',
    name: 'Desi Panjeeri',
    ingredients: 'Roasted atta, pure desi ghee, desi khand',
    art: 'panjeeri',
    prices: { 500: 350 },
  },
]

/** Same-day delivery cities, and what you charge there (0 = free). */
export const localCities = ['Chandigarh', 'Mohali', 'Panchkula']
export const localDeliveryCharge = 0

/**
 * Shipping outside the Tricity, by total weight of the order.
 * Put your courier rates in `charge` (rupees). While a charge is null, the
 * site tells the customer that shipping will be confirmed on WhatsApp.
 */
export const shippingRates: { upToGrams: number; charge: number | null }[] = [
  { upToGrams: 500, charge: null },
  { upToGrams: 1000, charge: null },
  { upToGrams: 2000, charge: null },
  { upToGrams: 5000, charge: null },
]
