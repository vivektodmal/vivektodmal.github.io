# Bench — hardware & firmware site (GitHub Pages)

A plain HTML/CSS/JS site: a store for finished builds, a services page for
custom work, and a manual checkout that takes payment by QR code or bank
transfer. No backend, no build step — it runs as-is on GitHub Pages.

## How the checkout actually works

There's no payment processor. When someone checks out:
1. They see your QR code and bank details, and a generated order reference.
2. They pay you directly (UPI app, bank app, whatever).
3. They fill in a small form and hit "I've paid" — this opens their email
   client with your order reference, items, and total pre-filled, addressed
   to your `contactEmail`. They attach their payment screenshot and send it.
4. You check your bank/UPI app for the payment, matching by the reference
   number or amount, then fulfill the order and reply to confirm.

Nothing about payment status is tracked automatically — you're the one who
confirms it, which is the point of doing this manually.

## 0. Set up form emails (recommended)

Two forms on this site email you: the checkout "I've paid" confirmation, and
the services-page inquiry form. By default they use a `mailto:` link, which
only works if the visitor has an email app configured on that device (often
not true on desktop browsers). To make both forms submit directly instead:

1. Go to [formspree.io](https://formspree.io) and create a free account.
2. Create a new form, set its destination to your email address.
3. Copy the endpoint URL it gives you (looks like `https://formspree.io/f/xxxxxxxx`).
4. Paste it into `assets/js/config.js` as `formspreeEndpoint`.

With this set, both forms POST straight to your inbox with no app needed.
One limitation: Formspree's plain form POST can't attach files, so the
checkout confirmation will ask the buyer to also send their payment
screenshot to your email or WhatsApp separately, referencing their order
number. Leave `formspreeEndpoint` as `""` to keep using `mailto:` instead.

## 1. Fill in your details

Edit **`assets/js/config.js`**:
- `businessName`, `tagline`, `contactEmail`, `location`
- `bank` — account name/number/IFSC/UPI ID for the "Bank transfer" panel
- `qrImagePath` — where your QR image lives (default `assets/img/payment-qr.png`)

Generate the QR from your bank or UPI app (usually "Show my QR" / "Receive
money"), save the image, and drop it in `assets/img/payment-qr.png`.

## 2. Add your products

Edit **`assets/js/products.js`** — one object per product:
```js
{
  id: "unique-id",       // keep this stable once you've taken orders for it
  name: "Product name",
  tagline: "Short spec line",
  price: 2500,
  currency: "₹",
  stock: "in",           // "in" | "low" | "out"
  images: [              // any number of photos — first is the store thumbnail
    "assets/img/unique-id-1.jpg",
    "assets/img/unique-id-2.jpg"
  ],
  desc: "One-line summary shown on the store grid card.",
  fullDesc: "Longer description shown on the product's own page.\n\nUse a blank line for a paragraph break.",
  specs: [                // optional spec rows on the product page
    { label: "Range", value: "70 MHz – 6 GHz" }
  ]
}
```
Photos go in `assets/img/`. Each product automatically gets its own page at
`product.html?id=unique-id` with a clickable photo strip if it has more than
one image — the store grid links to it, you don't need to create anything
per-product beyond the data above.

## 3. Edit the text

- `index.html` — hero headline/lede, the "about the bench" paragraph
- `services.html` — the three service cards and the "how it works" steps
- `contact.html` — pulls from `config.js` automatically

## 4. Test locally (optional)

Any static file server works, e.g. with Python installed:
```bash
cd site
python3 -m http.server 8000
```
Then open `http://localhost:8000`.

## 5. Deploy to GitHub Pages

1. Create a new repository on GitHub (public, unless you have GitHub Pro/Team
   for private-repo Pages).
2. Push this folder's contents to the repo root:
   ```bash
   cd site
   git init
   git add .
   git commit -m "Initial site"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```
3. On GitHub: go to the repo → **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to "Deploy from a branch".
5. Set **Branch** to `main` and folder to `/ (root)`, then **Save**.
6. Wait a minute or two — GitHub will show your live URL, typically:
   `https://YOUR_USERNAME.github.io/YOUR_REPO/`
7. Every time you `git push` after that, the live site updates automatically
   (usually within a minute).

### Using your own domain (optional)
Add a `CNAME` file to the repo root containing just your domain
(e.g. `store.yourdomain.com`), and point a `CNAME` DNS record at
`YOUR_USERNAME.github.io`. GitHub Pages → Settings will show this and confirm
once DNS resolves.

## Notes & limits

- Everything is client-side. A visitor could technically read your source —
  don't put anything sensitive beyond your public bank/UPI receiving details
  (the same details you'd hand anyone paying you) in `config.js`.
- The cart lives in the browser's `localStorage`, per-device — it's not
  shared across a buyer's devices, and there's no order database anywhere.
  Every order's paper trail is the email it sends you, so treat that inbox
  as your order log.
- No inventory is actually deducted automatically — update `stock` in
  `products.js` yourself as things sell out.
