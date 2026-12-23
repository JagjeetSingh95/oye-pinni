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

## Put it online

`.github/workflows/deploy.yml` publishes to GitHub Pages on every push to `main`. Turn it on once in **Settings > Pages > Source: GitHub Actions**. Vercel and Netlify also work with their default Vite settings.

After you have a final domain, change `og:image` in `index.html` to the full address (`https://your-domain/share.jpg`) so WhatsApp shows the preview picture.
