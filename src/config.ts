/**
 * Everything you are likely to change lives in this file:
 * contact number, products, prices, shipping rates, brand video.
 */

export type Size = 350 | 500

export interface Product {
  id: string
  name: string
  note?: string
  description: string
  /** Price in rupees per pack. Leave a size out if you don't sell it. */
  prices: Partial<Record<Size, number>>
}

export const SIZES: Size[] = [350, 500]

export const shop = {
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
    description: 'The classic. Wheat atta, slow-roasted in desi ghee and rolled by hand.',
    prices: { 350: 260, 500: 360 },
  },
  {
    id: 'atta-flax',
    name: 'Atta Pinni',
    note: 'with Flaxseeds',
    description: 'The classic with alsi (flaxseed) for a deeper, nuttier bite.',
    prices: { 350: 260, 500: 375 },
  },
  {
    id: 'haldi',
    name: 'Haldi Pinni',
    description: 'Warm, earthy haldi in every bite. Made for cold mornings.',
    prices: { 350: 250, 500: 360 },
  },
  {
    id: 'methi-channa',
    name: 'Methi Channa Atta',
    description: 'Methi and channa atta together. Gently bitter, very Punjabi.',
    prices: { 350: 260, 500: 360 },
  },
  {
    id: 'methi-channa-sf',
    name: 'Methi Channa Atta',
    note: 'Sugar-Free',
    description: 'Our methi channa pinni in its sugar-free version.',
    prices: { 350: 260, 500: 360 },
  },
  {
    id: 'ragi',
    name: 'Ragi Date Jaggery',
    description: 'Ragi, sweetened with dates and jaggery.',
    prices: { 350: 260, 500: 375 },
  },
  {
    id: 'panjeeri',
    name: 'Desi Panjeeri',
    description: 'Loose, roasted and crumbly. Eat it by the spoon with warm milk.',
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
