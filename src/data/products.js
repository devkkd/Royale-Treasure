// lib/products.js
// ═════════════════════════════════════════════════════════════════════════════
//  HOW TO MANAGE
//  • Every product is ONE separate block below. Nothing is shared between them,
//    so editing one product never changes another.
//  • ADD a product  → copy the "BLANK TEMPLATE" block, paste it inside the
//                     `products` array (before the closing `];`), fill it in.
//  • REMOVE a product → delete its whole block ( { ... }, ).
//  • ORDER on the website = order of the blocks in this array.
//  • `slug` = the page address  (/shop-heritage/<slug>)  → must be UNIQUE,
//    lowercase, words joined with hyphens, never change it after going live.
//  • `images`: first image = card photo + big photo; the rest = thumbnails.
//    Put the files in  public/images/products/
// ═════════════════════════════════════════════════════════════════════════════

export const products = [
  // ───────────────────────────────────────────────────────────────────────────
  // 1) THE RUSTIC TIMBER DINING ENSEMBLE
  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: "rustic-timber-dining-ensemble",
    title: "The Rustic Timber Dining Ensemble",
    category: "Heritage Furniture | Rustic Dining",
    tagline: "A Celebration of Natural Craftsmanship",
    period: "To be confirmed",
    material: "Wood; species to be identified",
    origin: "To be confirmed",
    price: "₹80,000 - ₹2,50,000",
    images: [
      "/images/products/1.webp",
    ],

    // two paragraphs shown under the enquiry button
    intro: [
      "Rooted in the beauty of natural timber, this distinctive dining ensemble brings together organic textures, sculptural forms, and rustic elegance. Its substantial tabletop and individually characterful wooden chairs create a warm, inviting setting inspired by the enduring charm of heritage interiors.",
      "Designed to be more than a functional centrepiece, it celebrates the timeless tradition of gathering around a table — where craftsmanship, conversation, and meaningful moments come together.",
    ],

    // column 1 — PRODUCT DETAILS
    details: {
      lead: "The Rustic Timber Dining Ensemble",
      paragraphs: [
        "A celebration of natural beauty and timeless craftsmanship, The Rustic Timber Dining Ensemble brings together the warmth of solid wood, organic forms, and understated rustic elegance. Featuring a substantial wooden tabletop with natural, characterful edges and complementary wooden chairs, this ensemble creates an inviting setting for memorable gatherings.",
        "The natural grain, rich textures, and earthy tones lend each piece a distinctive character, reflecting the enduring appeal of traditional woodworking. Its rustic aesthetic blends effortlessly with heritage homes, country estates, boutique retreats, and contemporary interiors seeking a touch of old-world charm. Designed to be both functional and visually striking, this dining ensemble serves as more than a place to gather – it becomes the heart of a space where stories are shared and traditions continue.",
      ],
      features: [
        "Handcrafted aesthetic with a distinctive rustic character.",
        "Substantial wooden tabletop with natural, organic edges.",
        "Complementary wooden chairs with sculptural forms.",
        "Warm timber tones and naturally expressive wood grain.",
        "Versatile styling for heritage, rustic, and contemporary interiors.",
        "A statement dining ensemble for homes, hospitality spaces, and private retreats.",
      ],
    },

    // column 2 — CARE & PRESERVATION
    care: {
      intro:
        "Thoughtfully cared for, wooden furniture can retain its character and beauty for years to come. Follow these recommendations to preserve the natural appeal of your Rustic Timber Dining Ensemble.",
      tips: [
        { title: "Regular dusting:", text: "Clean the tabletop and chairs with a soft, dry cloth to prevent dust accumulation." },
        { title: "Protect from sunlight:", text: "Avoid prolonged exposure to direct sunlight and excessive heat, which may cause fading, drying, or warping." },
        { title: "Attend to spills promptly:", text: "Wipe spills immediately with a slightly damp cloth and dry the surface thoroughly." },
        { title: "Prevent scratches and stains:", text: "Use coasters, placemats, and table runners to protect the tabletop from heat, moisture, and everyday wear." },
        { title: "Choose suitable cleaning products:", text: "Avoid abrasive cleaners, harsh chemicals, and excessive water. Use wood-care products appropriate for the specific finish." },
        { title: "Maintain structural integrity:", text: "Check joints and fastenings periodically to ensure the table and chairs remain stable." },
        { title: "Handle with care:", text: "Lift furniture when moving it rather than dragging it across floors." },
        { title: "Preserve the finish:", text: "Apply polish or wood conditioner only when suitable for the wood and its existing finish." },
      ],
      note: {
        title: "A Note on Preservation",
        text: "Natural timber develops character over time. Gentle care, a stable indoor environment, and mindful use will help preserve the ensemble's distinctive grain, warm tones, and rustic appeal for years to come.",
      },
    },

    // column 3 — DELIVERY & SHIPPING
    delivery: {
      intro: "Each piece of furniture receives careful handling to ensure it reaches its destination in excellent condition.",
      items: [
        { title: "Estimated dispatch timeline:", text: "Approximately 3 - 4 weeks, subject to confirmation." },
        { title: "Shipping charges:", text: "Complimentary shipping is available for serviceable cities, towns, and PIN codes within the applicable delivery network." },
        { title: "Special delivery requests:", text: "For urgent enquiries or specific delivery requirements, please contact our team before placing your order." },
        { title: "Delivery arrangements:", text: "Timelines may vary depending on the destination, product availability, and transportation requirements." },
      ],
      closing:
        "For delivery confirmation and further assistance, please contact Royale Treasure with your location and product details.",
    },
  },

  // ───────────────────────────────────────────────────────────────────────────
  // 2) THE MARQUEE DINING HALL
  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: "marquee-dining-hall",
    title: "The Marquee Dining Hall",
    category: "Heritage Furniture | Event Dining",
    tagline: "A Celebration of Gathering",
    period: "Heritage Inspired | Restored & Curated",
    material: "Seasoned hardwood with hand-finished patina",
    origin: "Jaipur, Rajasthan, India",
    price: "₹1,20,000 - ₹3,50,000",
    images: [
      "/images/products/2.webp",
    ],

    intro: [
      "Conceived for grand banquet halls, heritage hotels, and ceremonial dining spaces, The Marquee Dining Hall brings architectural presence and warm timber craftsmanship to large-scale hospitality.",
      "Each table and seating grouping is proportioned for unhurried conversation, combining sturdy joinery with an understated royal character suited to palaces, resorts, and private estates.",
    ],

    details: {
      lead: "The Marquee Dining Hall",
      paragraphs: [
        "Designed to anchor expansive dining rooms and courtyard pavilions, The Marquee Dining Hall pairs generous solid-timber surfaces with balanced, classic silhouettes. Every detail is finished by skilled artisans in Jaipur to honour traditional proportions while meeting modern hospitality durability.",
        "Whether curated for boutique hotel conversions, private dining pavilions, or estate residences, the ensemble establishes an atmosphere of quiet grandeur and enduring warmth.",
      ],
      features: [
        "Generously proportioned dining layout suited for hospitality and banquet spaces.",
        "Solid seasoned hardwood construction with traditional mortise-and-tenon strength.",
        "Hand-rubbed heritage patina designed to age gracefully with regular use.",
        "Customisable seating configurations and finishes on request.",
        "Curated and finished by Royale Treasure artisans in Jaipur.",
      ],
    },

    care: {
      intro: "Thoughtful maintenance keeps solid hardwood dining furniture resilient across busy hospitality seasons and intimate family gatherings alike.",
      tips: [
        { title: "Regular dusting:", text: "Wipe surfaces daily with a soft, dry cotton cloth to remove dust without dulling the natural finish." },
        { title: "Protect from heat and moisture:", text: "Use mats, runners, and coasters beneath hot serving dishes and chilled glassware." },
        { title: "Avoid harsh chemicals:", text: "Clean only with mild wood-safe formulations and promptly blot any spills dry." },
        { title: "Climate stability:", text: "Keep away from prolonged direct afternoon sunlight or damp air vents to prevent timber movement." },
      ],
      note: {
        title: "A Note on Preservation",
        text: "Periodic conditioning with beeswax or a finish-appropriate wood balm preserves the rich depth of the grain for decades.",
      },
    },

    delivery: {
      intro: "Each piece of furniture receives careful handling to ensure it reaches its destination in excellent condition.",
      items: [
        { title: "Estimated dispatch timeline:", text: "Approximately 3 - 4 weeks, subject to confirmation." },
        { title: "Shipping charges:", text: "Complimentary shipping is available for serviceable cities, towns, and PIN codes within the applicable delivery network." },
        { title: "Special delivery requests:", text: "For urgent enquiries or specific delivery requirements, please contact our team before placing your order." },
        { title: "Delivery arrangements:", text: "Timelines may vary depending on the destination, product availability, and transportation requirements." },
      ],
      closing:
        "For delivery confirmation and further assistance, please contact Royale Treasure with your location and product details.",
    },
  },

  // ───────────────────────────────────────────────────────────────────────────
  // 3) THE STAINED GLASS LOUNGE
  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: "stained-glass-lounge",
    title: "The Stained Glass Lounge",
    category: "Heritage Furniture | Living Room",
    tagline: "A Study in Colour and Craft",
    period: "Heritage Inspired | Restored Timber & Glass",
    material: "Hand-carved hardwood and artisanal stained glass",
    origin: "Jaipur, Rajasthan, India",
    price: "₹95,000 - ₹2,80,000",
    images: [
      "/images/products/3.webp",
    ],

    intro: [
      "Inspired by the sunlit verandas and colour-washed haveli rooms of Rajasthan, The Stained Glass Lounge pairs carved timber architecture with luminous stained glass detailing.",
      "Ideal for boutique hotel lobbies, drawing rooms, and private lounges, it transforms shifting daylight into an intimate interplay of jewel-toned reflections and handcrafted woodwork.",
    ],

    details: {
      lead: "The Stained Glass Lounge",
      paragraphs: [
        "Crafted as a focal point for serene living rooms and hospitality lounges, The Stained Glass Lounge combines solid wood framing with traditionally fitted stained glass accents that cast warm colour across surrounding interiors.",
        "Each piece is curated and finished in our Jaipur studio, balancing heritage motifs with comfortable proportions so historic craft integrates effortlessly into contemporary living.",
      ],
      features: [
        "Artisanal stained glass inlays set within hand-finished hardwood frames.",
        "Warm architectural detailing drawn from traditional Rajasthani havelis.",
        "Designed for boutique hospitality lounges, libraries, and private residences.",
        "Custom colour palettes and timber finishes available on commission.",
        "Authenticated and restored to Royale Treasure standards in Jaipur.",
      ],
    },

    care: {
      intro: "With gentle routine care, both the hand-carved timber and stained glass elements retain their clarity and lustre for generations.",
      tips: [
        { title: "Glass cleaning:", text: "Clean stained glass panes gently using a soft microfibre cloth lightly dampened with plain water or ammonia-free glass cleaner." },
        { title: "Timber care:", text: "Dust the wooden frame with a dry, lint-free cloth and avoid letting moisture pool along glass beading." },
        { title: "Placement:", text: "Position away from high-impact walkways and extreme heat sources to safeguard glass joints." },
        { title: "Moving:", text: "Always lift from the solid timber base rather than pressing against glass panels." },
      ],
      note: {
        title: "A Note on Preservation",
        text: "Subtle variations in handmade glass and timber grain are hallmarks of authentic craftsmanship and deepen in character over time.",
      },
    },

    delivery: {
      intro: "Each piece of furniture receives careful handling to ensure it reaches its destination in excellent condition.",
      items: [
        { title: "Estimated dispatch timeline:", text: "Approximately 3 - 4 weeks, subject to confirmation." },
        { title: "Shipping charges:", text: "Complimentary shipping is available for serviceable cities, towns, and PIN codes within the applicable delivery network." },
        { title: "Special delivery requests:", text: "For urgent enquiries or specific delivery requirements, please contact our team before placing your order." },
        { title: "Delivery arrangements:", text: "Timelines may vary depending on the destination, product availability, and transportation requirements." },
      ],
      closing:
        "For delivery confirmation and further assistance, please contact Royale Treasure with your location and product details.",
    },
  },
];
