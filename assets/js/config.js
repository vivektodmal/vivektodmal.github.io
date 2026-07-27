/*
  SITE CONFIG
  -----------
  Your business details, contact info, and manual payment settings.
  This is the main file to fill in with your real information.
*/
const SITE_CONFIG = {
 businessName: "ThorTech Embedded Store",
  tagline: "Hardware & firmware for RF, embedded, and signal systems",
  contactEmail: "vivektodmal@gmail.com",
  whatsapp: "+91(7276729306)",            // e.g. "+91 90000 00000" — leave "" to hide the WhatsApp link
  location: "Pune, India",

  // Shown on the checkout screen under "Bank Transfer"
  bank: {
    accountName: "Vivek Todmal",
    accountNumber: "098501571465",
    ifsc: "ICIC0000985",
    bankName: "ICICI Bank",
    upiId: "7276729306.etb@icici"
  },

  // Path to your UPI/payment QR code image.
  // Generate one from your bank/UPI app ("Show My QR") and save it here.
  qrImagePath: "assets/img/payment-qr.png",

  // Orders are never auto-confirmed. After paying, the buyer sends you
  // this reference number + a screenshot, and you fulfill manually.
  orderPrefix: "ORD",

  // Formspree endpoint — makes the order-confirmation and service-inquiry
  // forms submit straight to your email, without opening the visitor's own
  // mail app. Free at https://formspree.io — see README.md "Set up form
  // emails" for the two-minute setup. Leave "" to fall back to mailto links
  // (works, but only if the visitor has an email app configured).
  formspreeEndpoint: "https://formspree.io/f/mbdnqgre",

  // Flat shipping fee, added once per order at checkout (not shown in the
  // cart drawer, which displays the items subtotal only). Set to 0 for
  // free shipping.
  shippingFlatRate: 100
};
