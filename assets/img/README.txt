Put product photos and your payment QR code here.

- payment-qr.png   -> your UPI/bank QR code (see assets/js/config.js: qrImagePath)

- product photos   -> name them however you like, e.g. sdr-rx-01-1.jpg,
                      sdr-rx-01-2.jpg, sdr-rx-01-3.jpg for a product with
                      multiple angles. Then in assets/js/products.js, set
                      that product's "images" field to a list, e.g.:

                        images: [
                          "assets/img/sdr-rx-01-1.jpg",
                          "assets/img/sdr-rx-01-2.jpg",
                          "assets/img/sdr-rx-01-3.jpg"
                        ]

                      The first image is used as the store-grid thumbnail.
                      All of them appear as a clickable photo strip on that
                      product's own page. Leave "images" as [] to show a
                      placeholder instead — the site still works fine
                      without photos.
