/* ============================================================
   NF Fragrance — product catalog
   ------------------------------------------------------------
   HOW TO ADD / UPDATE PRODUCTS
   1. Copy one of the objects below and change the fields.
   2. `id` must be unique + URL-safe (lowercase, dashes only).
   3. `variants[].stock` is the live on-hand count. Set it to 0
      and the size shows as "Sold out" automatically.
   4. `image` points at a file in /assets/img/.
   No build step, no framework — save the file and redeploy.
   ============================================================ */

const PRODUCTS = [
  {
    id: "sauvage-edp",
    name: "Sauvage",
    brand: "Dior",
    gender: "Men",
    family: "Aromatic Fougère",
    year: 2015,
    image: "assets/img/sauvage.svg",
    badge: "Bestseller",
    blurb:
      "Radiant bergamot cracked open by Sichuan pepper, resting on a vast bed of ambroxan. The scent that redefined the modern masculine.",
    notes: {
      top: ["Calabrian Bergamot", "Sichuan Pepper"],
      heart: ["Lavender", "Geranium", "Elemi"],
      base: ["Ambroxan", "Cedar", "Labdanum"]
    },
    rating: 4.8,
    reviews: 2417,
    variants: [
      { size: "1.0 oz EDP", price: 62.99, retail: 88.0, stock: 14 },
      { size: "3.4 oz EDP", price: 109.99, retail: 155.0, stock: 26 },
      { size: "6.8 oz EDP", price: 149.99, retail: 205.0, stock: 6 }
    ]
  },
  {
    id: "territoire",
    name: "Territoire",
    brand: "Yves De Sistelle",
    gender: "Men",
    family: "Woody Spicy",
    year: 2004,
    image: "assets/img/territoire.svg",
    badge: "Best Value",
    blurb:
      "The cult favourite. Bright citrus and mint over a warm, resinous amber-wood dry-down that punches far above its price.",
    notes: {
      top: ["Lemon", "Mint", "Grapefruit"],
      heart: ["Nutmeg", "Jasmine", "Cardamom"],
      base: ["Amber", "Sandalwood", "Musk"]
    },
    rating: 4.6,
    reviews: 1188,
    variants: [
      { size: "3.4 oz EDP", price: 29.99, retail: 65.0, stock: 42 },
      { size: "6.7 oz EDP", price: 44.99, retail: 90.0, stock: 11 }
    ]
  },
  {
    id: "bleu-de-chanel",
    name: "Bleu de Chanel",
    brand: "Chanel",
    gender: "Men",
    family: "Woody Aromatic",
    year: 2010,
    image: "assets/img/bleu.svg",
    badge: null,
    blurb:
      "Citrus zest, dry incense and a smoky sandalwood core. Tailored, quietly confident, and impossible to place — which is the point.",
    notes: {
      top: ["Grapefruit", "Lemon", "Pink Pepper"],
      heart: ["Ginger", "Nutmeg", "Jasmine"],
      base: ["Incense", "Sandalwood", "Cedar"]
    },
    rating: 4.7,
    reviews: 1642,
    variants: [
      { size: "1.7 oz EDP", price: 94.99, retail: 132.0, stock: 9 },
      { size: "3.4 oz EDP", price: 129.99, retail: 175.0, stock: 17 },
      { size: "5.0 oz EDP", price: 164.99, retail: 220.0, stock: 0 }
    ]
  },
  {
    id: "acqua-di-gio",
    name: "Acqua di Giò",
    brand: "Giorgio Armani",
    gender: "Men",
    family: "Aquatic Citrus",
    year: 1996,
    image: "assets/img/acqua.svg",
    badge: "Classic",
    blurb:
      "Sea spray, sun-warmed citrus and rosemary. Thirty years on, still the benchmark every aquatic fragrance is measured against.",
    notes: {
      top: ["Bergamot", "Neroli", "Green Tangerine"],
      heart: ["Rosemary", "Persimmon", "Jasmine"],
      base: ["Patchouli", "Cedar", "Amber"]
    },
    rating: 4.5,
    reviews: 3055,
    variants: [
      { size: "1.7 oz EDT", price: 58.99, retail: 82.0, stock: 21 },
      { size: "3.4 oz EDT", price: 76.99, retail: 110.0, stock: 33 },
      { size: "6.7 oz EDT", price: 98.99, retail: 142.0, stock: 4 }
    ]
  },
  {
    id: "eros",
    name: "Eros",
    brand: "Versace",
    gender: "Men",
    family: "Oriental Fougère",
    year: 2012,
    image: "assets/img/eros.svg",
    badge: "Trending",
    blurb:
      "Mint and green apple over tonka, vanilla and vetiver. Loud, sweet and unapologetic — built for a night that runs long.",
    notes: {
      top: ["Mint", "Green Apple", "Lemon"],
      heart: ["Tonka Bean", "Ambroxan", "Geranium"],
      base: ["Vanilla", "Vetiver", "Oakmoss"]
    },
    rating: 4.6,
    reviews: 1974,
    variants: [
      { size: "1.7 oz EDT", price: 46.99, retail: 72.0, stock: 18 },
      { size: "3.4 oz EDT", price: 64.99, retail: 95.0, stock: 29 },
      { size: "6.7 oz EDT", price: 84.99, retail: 125.0, stock: 7 }
    ]
  }
];

/* ---- helpers shared by every page ---- */
const NF = {
  products: PRODUCTS,
  find: (id) => PRODUCTS.find((p) => p.id === id),
  money: (n) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD" }),
  lowest: (p) => Math.min(...p.variants.map((v) => v.price)),
  inStock: (p) => p.variants.some((v) => v.stock > 0),
  totalStock: (p) => p.variants.reduce((s, v) => s + v.stock, 0),
  savings: (p) => {
    const v = p.variants.find((x) => x.price === NF.lowest(p));
    return Math.round(((v.retail - v.price) / v.retail) * 100);
  }
};
