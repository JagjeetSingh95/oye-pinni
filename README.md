# Oye Pinni!

Order website for Oye Pinni. Customers pick packs, fill in their address and send the order on WhatsApp. Each order is also saved to a Google Sheet, which you can download as Excel.

React, TypeScript and Vite. No server to run.

## Run it

```
npm install
npm run dev
```

## Change prices, products, shipping or video

Edit `src/config.ts`. It holds the WhatsApp number, products, prices, shipping rates, brand video and FSSAI number.

- **Shipping:** fill in `charge` for each weight in `shippingRates`. Until then the site says shipping is confirmed on WhatsApp.
- **Video:** put the file in `public/` and set `brandVideo: './brand-video.mp4'`, or paste a YouTube link. Keep a file under about 20 MB.
- **Product photos:** put square photos in `public/photos/` and set `photo: './photos/haldi.jpg'` on the product. Until then its phulkari motif shows (drawn by `tools/make_art.py`).

## Connect the order sheet

1. Create a blank Google Sheet named "Oye Pinni Orders".
2. In it, open **Extensions > Apps Script**, delete what's there, and paste `google-apps-script/Code.gs`. Save.
3. Choose `setup` in the function list and press **Run**. Allow access when Google asks. An "Orders" tab appears.
4. Press **Deploy > New deployment**, type **Web app**. Set *Execute as* to **Me** and *Who has access* to **Anyone**. Deploy.
5. Copy the web app URL (it ends in `/exec`) into `orderSheetUrl` in `src/config.ts`.
6. Place a test order and check that the row appears.

For Excel: **File > Download > Microsoft Excel (.xlsx)**.

If you edit `Code.gs` later, use **Deploy > Manage deployments > Edit > New version**, so the URL stays the same.

The sheet holds customers' phone numbers and addresses. Share it only with people who handle orders.

## How an order works

The order is saved to the sheet when the customer presses "Place order on WhatsApp", and WhatsApp opens with the message ready. The customer still has to press send. A row with no matching WhatsApp message means they stopped there, so you can follow up.

## SEO and link previews

- Titles, description and Google schema: `src/seo.ts`. Products and prices come from `src/config.ts`, so they always match the shop.
- Preview picture (`public/og.jpg`) and icons: `python3 tools/make_share_images.py`.
- Add your Instagram or Facebook links to `social` in `src/config.ts`.
- The build writes the full page into `index.html`, plus `robots.txt` and `sitemap.xml`.

## Put it online (Cloudflare)

The site runs on Cloudflare at https://oye-pinni.in. Every push to `main` goes live by itself.

First-time setup, in the Cloudflare dashboard:

1. Add the domain `oye-pinni.in` and point your registrar's nameservers to the two Cloudflare gives you.
2. **Workers & Pages > Create application > GitHub**, pick this repo. Name `oye-pinni`, build command `npm run build`, deploy command `npx wrangler deploy`.
3. Open the project, then **Settings > Domains & Routes > Add > Custom Domain**: `oye-pinni.in`.
