/*
  PRODUCT CATALOG
  ----------------
  Edit this array to list your real products. Each product needs:
    id        - unique short string, never reuse/change once orders exist
    name      - product name
    tagline   - one-line spec summary shown under the name
    price     - number
    currency  - display symbol, e.g. "₹" or "$"
    stock     - "in" | "low" | "out"
    images    - array of image paths under assets/img/. First one is the
                card thumbnail and the default detail-page photo. Leave as
                [] to show a placeholder everywhere.
    desc      - short 1-line summary shown on the store grid card
    fullDesc  - longer description shown on the product's own page (use
                \n\n for paragraph breaks)
    specs     - optional array of {label, value} rows shown on the product page
*/
const PRODUCTS = [
 {
    id: "Single-cell-bms-01",
    name: "Single cell BMS/BOOST Converter 5V",
    tagline: "Singe cell BMS/BOOST Converter with Battery Indicator",
    price: 320,
    currency: "₹",
    stock: "in",
    images: [ "assets/img/unique-id-1.jpg",
    "assets/img/unique-id-2.jpg",
    "assets/img/unique-id-3.jpg",
    "assets/img/unique-id-4.jpg"],
    desc: "The Best All rounder BMS/Boost Solution for Battery Powered Projects with a 4 level Batt Indicator.",
    fullDesc: "The Single Cell BMS Boost Converter Module – 5V / 2A (Up to 2.8A with Cooling) is a compact and efficient power management solution designed for lithium-ion or lithium-polymer battery applications. It integrates both a Battery Management System (BMS) and a DC-DC boost converter, making it ideal for portable electronics, DIY power banks, and embedded systems.<br>This module safely manages a single 3.7V lithium battery by providing essential protection features such as overcharge, over-discharge, overcurrent, and short-circuit protection. At the same time, the onboard boost converter steps up the battery voltage to a stable 5V output, suitable for powering USB devices like smartphones, microcontrollers, and sensors.<br>With a standard output current of 2A and the ability to reach up to 2.8A when proper cooling is applied, it delivers reliable performance even under moderate load conditions. The module is designed for high efficiency, minimizing energy loss and extending battery life.",
    specs: [
      { label: "Output Voltage", value: "5V 2A ( Max 2.8 A)" },
      { label: "Connector", value: "Type C" },
      { label: "Input", value: "Single Cell Lithium Ion/ Lithium Polymer" },
      { label: "Short Circuit Protection", value: "Yes" },
      { label: "Battery Indicator", value: "Yes : 4 Levels" },
      { label: "Low Battery Cutoff", value: "Yes" },
      { label: "Short Circuit Protection", value: "Yes" },
      { label: "On/Off Switch", value: "Yes / Single Press On , Double Press OFF" },
       { label: "Auto Off when no current", value: "Yes" },
        { label: "Applications:", value: "PowerBank, Battery Powered Projects, Microcontroller Projects,Wearable electronics" },
         { label: "Mounting", value: "Yes M3 Holes" }
    ]
  }
];
