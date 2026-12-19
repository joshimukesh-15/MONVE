export const ASSETS = {
  heroAtelier: '/src/assets/images/monve_hero_atelier.jpg',
  heroHeadphones: '/src/assets/images/hero_kairo_headphones_1797509288794.jpg',
  shoeRunner: '/src/assets/images/monve_shoe_runner.jpg',
  shoeSneaker: '/src/assets/images/monve_shoe_sneaker.jpg',
  shoeSport: '/src/assets/images/monve_shoe_sport.jpg',
  shoeBoot: '/src/assets/images/monve_shoe_boot.jpg',
  shoeDerby: '/src/assets/images/monve_shoe_derby.jpg',
  clothCoat: '/src/assets/images/monve_cloth_coat.jpg',
  clothJacket: '/src/assets/images/monve_cloth_jacket.jpg',
  clothCargo: '/src/assets/images/monve_cloth_cargo.jpg',
  clothHoodie: '/src/assets/images/monve_cloth_hoodie.jpg',
  clothKnit: '/src/assets/images/monve_cloth_knit.jpg',
  studioMonveOne: '/src/assets/images/studio_aurum_one_clean_1797511523204.jpg',
  studioMonveOpen: '/src/assets/images/studio_aurum_open_1797511495521.jpg',
  studioAtelierDac: '/src/assets/images/studio_atelier_dac_1797511495181.jpg',
};

export const HOUSE_DIVISIONS = [
  { metric: '01 · Shoes', caption: 'Italian Calfskin & Sculpted Soles' },
  { metric: '02 · Clothes', caption: 'Tailored Wool & Japanese Nylon' },
  { metric: '03 · Audio', caption: 'Grade-5 Titanium Planar Acoustics' },
  { metric: 'Atelier', caption: 'Tokyo · Copenhagen · San Francisco' },
];

export const BASE_CATALOG_PRODUCTS = [
  // SHOES
  {
    id: 'monve-stride-01',
    name: 'Monve Stride 01',
    subtitle: 'Architectural Runner · Charcoal Calfskin & Bone Suede',
    category: 'shoes',
    price: 340,
    sizes: ['40', '41', '42', '43', '44'],
    image: ASSETS.shoeRunner,
    imageAlt: 'Monve Stride 01 minimalist charcoal and bone runner sneaker',
    tag: 'Footwear',
    description:
      'Low-profile architectural runner crafted from matte Italian calfskin, tonal suede overlays, and a custom sculpted dual-density sole.',
    specs: [
      { label: 'Upper', value: 'Italian Calfskin + Suede' },
      { label: 'Outsole', value: 'Sculpted Vibram Compound' },
      { label: 'Lining', value: 'Vegetable-Tanned Leather' },
      { label: 'Origin', value: 'Marche, Italy' },
    ],
  },
  {
    id: 'monve-chelsea-boot',
    name: 'Monve Chelsea Boot',
    subtitle: 'Obsidian Calfskin · Sculpted Lug Sole',
    category: 'shoes',
    price: 490,
    sizes: ['40', '41', '42', '43', '44'],
    image: ASSETS.shoeBoot,
    imageAlt: 'Monve Chelsea Boot in obsidian black full-grain calfskin',
    tag: 'Flagship Shoe',
    description:
      'Whole-cut obsidian calfskin Chelsea boot shaped on a sharp architectural last with storm-welted construction and lightweight lug traction.',
    specs: [
      { label: 'Leather', value: 'Full-Grain Box Calf' },
      { label: 'Construction', value: '360° Storm Welt' },
      { label: 'Sole', value: 'Lightweight Commando Lug' },
      { label: 'Origin', value: 'Marche, Italy' },
    ],
  },
  {
    id: 'monve-atelier-derby',
    name: 'Monve Atelier Derby',
    subtitle: 'Warm Taupe Suede · Matte Calfskin Trim',
    category: 'shoes',
    price: 380,
    sizes: ['40', '41', '42', '43', '44'],
    image: ASSETS.shoeDerby,
    imageAlt: 'Monve Atelier Derby in warm taupe suede with matte black trim',
    tag: 'Footwear',
    description:
      'Minimalist plain-toe derby pairing water-repellent Italian suede with matte calfskin piping and a clean stacked architectural heel.',
    specs: [
      { label: 'Upper', value: 'Hydro-Repellent Suede' },
      { label: 'Insole', value: 'Contoured Cork + Leather' },
      { label: 'Lacing', value: 'Waxed Cotton 4-Eyelet' },
      { label: 'Origin', value: 'Marche, Italy' },
    ],
  },
  {
    id: 'monve-court-sneaker',
    name: 'Monve Court Sneaker',
    subtitle: 'Alabaster Chalk Suede · Minimalist Low-Top Cupsole',
    category: 'shoes',
    price: 310,
    sizes: ['40', '41', '42', '43', '44'],
    image: ASSETS.shoeSneaker,
    imageAlt: 'Monve Court Sneaker in matte alabaster chalk suede with obsidian heel tab',
    tag: 'Sneaker',
    description:
      'Clean low-top court sneaker cut from Italian chalk-toned suede with a contrasting obsidian calfskin heel tab and stitched flat cupsole.',
    specs: [
      { label: 'Upper', value: 'Italian Chalk Suede' },
      { label: 'Heel Tab', value: 'Obsidian Calfskin' },
      { label: 'Cupsole', value: 'Sidewall Stitched Rubber' },
      { label: 'Origin', value: 'Marche, Italy' },
    ],
  },
  {
    id: 'monve-apex-sport',
    name: 'Monve Apex Sport',
    subtitle: 'Carbon-Plate Knit · Performance Running Shoe',
    category: 'shoes',
    price: 365,
    sizes: ['40', '41', '42', '43', '44'],
    image: ASSETS.shoeSport,
    imageAlt: 'Monve Apex Sport obsidian engineered mesh running shoe with carbon stabilizer',
    tag: 'Sports Shoe',
    description:
      'Architectural performance runner pairing breathable micro-knit mesh with a woven carbon-fiber heel stabilizer and sculpted dual-density midsole.',
    specs: [
      { label: 'Upper', value: 'Engineered Micro-Knit' },
      { label: 'Stabilizer', value: 'Woven Carbon Clip' },
      { label: 'Cushion', value: 'Dual-Density Nitrogen Foam' },
      { label: 'Weight', value: '248 g (Size 42)' },
    ],
  },
  // CLOTHES
  {
    id: 'monve-trench-overcoat',
    name: 'Monve Trench Overcoat',
    subtitle: 'Heavyweight Charcoal Wool · Tailored Drape',
    category: 'clothes',
    price: 680,
    sizes: ['S', 'M', 'L', 'XL'],
    image: ASSETS.clothCoat,
    imageAlt: 'Monve Trench Overcoat in deep charcoal architectural wool',
    tag: 'Flagship Apparel',
    description:
      'Full-length architectural overcoat cut from 620 gsm double-faced virgin wool with concealed horn buttons and structured raglan shoulders.',
    specs: [
      { label: 'Fabric', value: '620 gsm Virgin Wool' },
      { label: 'Fit', value: 'Relaxed Architectural' },
      { label: 'Closure', value: 'Concealed Horn Placket' },
      { label: 'Lining', value: 'Cupro Bemberg Satin' },
    ],
  },
  {
    id: 'monve-technical-jacket',
    name: 'Monve Technical Jacket',
    subtitle: 'Matte Japanese Cotton-Nylon · Concealed Zip',
    category: 'clothes',
    price: 420,
    sizes: ['S', 'M', 'L', 'XL'],
    image: ASSETS.clothJacket,
    imageAlt: 'Monve Technical Jacket in matte black Japanese cotton-nylon',
    tag: 'Apparel',
    description:
      'Crisp weather-resistant cropped bomber constructed from water-repellent Japanese gabardine with two-way matte black Riri hardware.',
    specs: [
      { label: 'Shell', value: 'Japanese Cotton-Nylon' },
      { label: 'Hardware', value: '2-Way Matte Riri Zip' },
      { label: 'Finish', value: 'PFC-Free DWR Coating' },
      { label: 'Pockets', value: 'Dual Concealed Welt' },
    ],
  },
  {
    id: 'monve-merino-knit',
    name: 'Monve Merino Mock-Neck',
    subtitle: 'Alabaster Bone · Extra-Fine Heavyweight Knit',
    category: 'clothes',
    price: 240,
    sizes: ['S', 'M', 'L', 'XL'],
    image: ASSETS.clothKnit,
    imageAlt: 'Monve Merino Mock-Neck sweater in alabaster bone white',
    tag: 'Apparel',
    description:
      'Dense 7-gauge extra-fine merino wool knit engineered to hold a sculptural mock-neck collar without pilling or losing tension.',
    specs: [
      { label: 'Yarn', value: '100% Extra-Fine Merino' },
      { label: 'Gauge', value: '7-Gauge Heavy Rib' },
      { label: 'Collar', value: 'Double-Fold Mock Neck' },
      { label: 'Origin', value: 'Biella, Italy' },
    ],
  },
  {
    id: 'monve-articulated-cargo',
    name: 'Monve Articulated Cargo',
    subtitle: 'Japanese Cotton-Nylon · Pleated Bellow Pocket Pant',
    category: 'clothes',
    price: 360,
    sizes: ['S', 'M', 'L', 'XL'],
    image: ASSETS.clothCargo,
    imageAlt: 'Monve Articulated Cargo trousers in matte charcoal cotton-nylon',
    tag: 'Cargo Trousers',
    description:
      'Wide-tapered technical cargo trouser tailored from dense charcoal cotton-nylon with articulated knee darts and concealed snap bellow pockets.',
    specs: [
      { label: 'Cloth', value: 'Japanese Gabardine Twill' },
      { label: 'Pockets', value: 'Dual Pleated Bellows' },
      { label: 'Hardware', value: 'Concealed Matte Snaps' },
      { label: 'Silhouette', value: 'Relaxed Taper' },
    ],
  },
  {
    id: 'monve-heavyweight-hoodie',
    name: 'Monve Heavyweight Hoodie',
    subtitle: '520 gsm French Terry · Concealed Matte Zip Layer',
    category: 'clothes',
    price: 295,
    sizes: ['S', 'M', 'L', 'XL'],
    image: ASSETS.clothHoodie,
    imageAlt: 'Monve Heavyweight Hoodie in warm stone taupe 520gsm cotton',
    tag: 'Heavyweight Fleece',
    description:
      'Sculptural full-zip layer loomed from 520 gsm organic loopwheel cotton with a double-faced architectural hood and tonal concealed hardware.',
    specs: [
      { label: 'Fabric', value: '520 gsm Loopwheel Terry' },
      { label: 'Zipper', value: '2-Way Concealed Matte' },
      { label: 'Hood', value: 'Structured Double Layer' },
      { label: 'Origin', value: 'Wakayama, Japan' },
    ],
  },
  // AUDIO
  {
    id: 'monve-one',
    name: 'Monve One',
    subtitle: 'Planar Magnetic · Wireless + Lossless USB-C',
    category: 'audio',
    price: 580,
    image: ASSETS.studioMonveOne,
    imageAlt: 'Monve One brushed titanium wireless headphones',
    tag: 'Audio Flagship',
    description:
      'Closed-back 100 mm planar magnetic studio headphone milled from Grade-5 titanium with magnetic Italian lambskin seals.',
    specs: [
      { label: 'Transducer', value: '100 mm Planar' },
      { label: 'Impedance', value: '32 Ω' },
      { label: 'Weight', value: '295 g' },
      { label: 'Battery', value: '42 hrs' },
    ],
  },
  {
    id: 'monve-open',
    name: 'Monve Reference Open',
    subtitle: 'Open-Back Studio · Copper Planar Grille',
    category: 'audio',
    price: 740,
    image: ASSETS.studioMonveOpen,
    imageAlt: 'Monve Reference Open-Back headphones with copper acoustic mesh',
    tag: 'Limited Run',
    description:
      'Open-grille studio edition featuring an exposed CNC honeycomb baffle and dual-sided copper trace planar diaphragm.',
    specs: [
      { label: 'Transducer', value: '104 mm Open Planar' },
      { label: 'Sensitivity', value: '98 dB/mW' },
      { label: 'Frequency', value: '6 Hz – 52 kHz' },
      { label: 'Cable', value: '2.0 m Braided XLR' },
    ],
  },
  {
    id: 'monve-dac-1',
    name: 'Monve DAC-1',
    subtitle: 'Class-A Desktop Amplifier · Knurled Brass Dial',
    category: 'audio',
    price: 420,
    image: ASSETS.studioAtelierDac,
    imageAlt: 'Monve DAC-1 brushed titanium desktop headphone amplifier',
    tag: 'Audio Hardware',
    description:
      'Discrete Class-A desktop amplification housed in a bead-blasted titanium enclosure with a weighted solid-brass ladder wheel.',
    specs: [
      { label: 'Output Power', value: '3.2 W @ 32 Ω' },
      { label: 'DAC Stage', value: 'Dual-Mono 32-bit' },
      { label: 'Outputs', value: '6.35 mm + 4.4 mm' },
      { label: 'Chassis', value: 'CNC Aluminum / Brass' },
    ],
  },
];

const PRODUCT_META = {
  'monve-stride-01': {
    colorLabel: 'Charcoal / Bone',
    rating: 4.9,
    stockBySize: { '40': 4, '41': 2, '42': 5, '43': 1, '44': 0 },
    completeLookIds: ['monve-articulated-cargo', 'monve-heavyweight-hoodie', 'monve-one'],
    reviews: [
      { id: 'r1', author: 'Rohan K.', rating: 5, date: '2026-11-28', verified: true, fit: 'True to size', title: 'Minimal silhouette, zero break-in', body: 'Calfskin feels supple on day one and the dual-density sole easily handles 10k city steps.' },
      { id: 'r2', author: 'Maya D.', rating: 5, date: '2026-11-14', verified: true, fit: 'True to size', title: 'Pairs with cargos and wool trousers', body: 'Super clean bone suede panel without loud branding. Worth every dollar.' },
      { id: 'r3', author: 'Vikram S.', rating: 4, date: '2026-10-30', verified: true, fit: 'Slightly snug', title: 'Clean stitching', body: 'Between 42 and 43 I went 43 and it fits effortlessly with thicker socks.' },
    ],
  },
  'monve-chelsea-boot': {
    colorLabel: 'Obsidian Black',
    rating: 4.8,
    stockBySize: { '40': 3, '41': 5, '42': 2, '43': 4, '44': 2 },
    completeLookIds: ['monve-trench-overcoat', 'monve-merino-knit', 'monve-one'],
    reviews: [
      { id: 'r4', author: 'Daniel P.', rating: 5, date: '2026-12-01', verified: true, fit: 'True to size', title: 'Solid storm welt', body: 'Kept my feet completely dry through rain while staying sharp under an overcoat.' },
      { id: 'r5', author: 'Karan B.', rating: 4, date: '2026-11-08', verified: true, fit: 'True to size', title: 'Sleek last', body: 'Took two wears for the ankle shaft to relax, now easily my daily winter boot.' },
    ],
  },
  'monve-atelier-derby': {
    colorLabel: 'Warm Taupe',
    rating: 4.7,
    stockBySize: { '40': 2, '41': 4, '42': 6, '43': 3, '44': 1 },
    completeLookIds: ['monve-trench-overcoat', 'monve-merino-knit', 'monve-open'],
    reviews: [
      { id: 'r6', author: 'Sidharth R.', rating: 5, date: '2026-11-19', verified: true, fit: 'True to size', title: 'Architectural shape', body: 'Taupe suede reads refined without looking dressy or stiff.' },
      { id: 'r7', author: 'Elena V.', rating: 4, date: '2026-10-22', verified: true, fit: 'True to size', title: 'Great hydro treatment', body: 'Spills beaded straight off the suede right out of the box.' },
    ],
  },
  'monve-court-sneaker': {
    colorLabel: 'Alabaster Chalk',
    rating: 4.8,
    stockBySize: { '40': 6, '41': 7, '42': 2, '43': 5, '44': 3 },
    completeLookIds: ['monve-technical-jacket', 'monve-articulated-cargo', 'monve-one'],
    reviews: [
      { id: 'r8', author: 'Nikhil J.', rating: 5, date: '2026-12-04', verified: true, fit: 'True to size', title: 'Cleaner than designer staples', body: 'The sidewall-stitched cupsole and matte chalk suede elevate every monochrome look.' },
      { id: 'r9', author: 'Hannah L.', rating: 5, date: '2026-11-26', verified: true, fit: 'True to size', title: 'Comfortable immediately', body: 'Zero heel rub even with no-show socks.' },
    ],
  },
  'monve-apex-sport': {
    colorLabel: 'Matte Obsidian',
    rating: 4.9,
    stockBySize: { '40': 1, '41': 3, '42': 4, '43': 2, '44': 2 },
    completeLookIds: ['monve-technical-jacket', 'monve-heavyweight-hoodie', 'monve-one'],
    reviews: [
      { id: 'r10', author: 'Arjun M.', rating: 5, date: '2026-12-10', verified: true, fit: 'True to size', title: 'Snappy heel lockdown', body: 'Used these for intervals and travel—super lightweight at 248g with real bounce.' },
      { id: 'r11', author: 'Priya N.', rating: 5, date: '2026-12-02', verified: true, fit: 'True to size', title: 'Stealth gym runner', body: 'Finally a true performance shoe that still looks architectural with dark apparel.' },
    ],
  },
  'monve-trench-overcoat': {
    colorLabel: 'Deep Charcoal',
    rating: 4.9,
    stockBySize: { S: 2, M: 5, L: 3, XL: 1 },
    completeLookIds: ['monve-chelsea-boot', 'monve-merino-knit', 'monve-open'],
    reviews: [
      { id: 'r12', author: 'Ishaan G.', rating: 5, date: '2026-11-29', verified: true, fit: 'Relaxed drape', title: 'Serious 620 gsm weight', body: 'Hangs like a runway piece. Concealed horn placket is a crisp touch.' },
      { id: 'r13', author: 'Claire T.', rating: 5, date: '2026-11-05', verified: true, fit: 'True to size', title: 'Incredible drape', body: 'Warm without bulk and rooms cleanly over a heavyweight hoodie.' },
    ],
  },
  'monve-technical-jacket': {
    colorLabel: 'Matte Black',
    rating: 4.7,
    stockBySize: { S: 4, M: 2, L: 5, XL: 0 },
    completeLookIds: ['monve-articulated-cargo', 'monve-apex-sport', 'monve-one'],
    reviews: [
      { id: 'r14', author: 'Dev K.', rating: 5, date: '2026-11-18', verified: true, fit: 'True to size', title: 'Zero sheen nylon', body: 'Matte Japanese cotton-nylon feels dry and technical, and the Riri zip glides smoothly.' },
      { id: 'r15', author: 'Omar F.', rating: 4, date: '2026-10-12', verified: true, fit: 'Cropped fit', title: 'Great outer shell', body: 'Pairs cleanly with high-waist cargos.' },
    ],
  },
  'monve-merino-knit': {
    colorLabel: 'Alabaster Bone',
    rating: 4.8,
    stockBySize: { S: 5, M: 4, L: 2, XL: 3 },
    completeLookIds: ['monve-trench-overcoat', 'monve-atelier-derby', 'monve-open'],
    reviews: [
      { id: 'r16', author: 'Tanya R.', rating: 5, date: '2026-12-03', verified: true, fit: 'True to size', title: 'Neck holds structure all day', body: 'Dense 7-gauge knit feels substantial and zero itch directly on skin.' },
      { id: 'r17', author: 'Marcus H.', rating: 5, date: '2026-11-15', verified: true, fit: 'True to size', title: 'Zero pilling', body: 'Three weeks in regular rotation and it still looks crisp.' },
    ],
  },
  'monve-articulated-cargo': {
    colorLabel: 'Charcoal Slate',
    rating: 4.9,
    stockBySize: { S: 3, M: 6, L: 2, XL: 2 },
    completeLookIds: ['monve-stride-01', 'monve-heavyweight-hoodie', 'monve-one'],
    reviews: [
      { id: 'r18', author: 'Kabir A.', rating: 5, date: '2026-12-06', verified: true, fit: 'Relaxed taper', title: 'Best tailored cargos I own', body: 'Bellow pockets sit completely flat until filled, and the knee articulation looks crisp.' },
      { id: 'r19', author: 'Liam C.', rating: 5, date: '2026-11-22', verified: true, fit: 'True to size', title: 'Heavyweight gabardine', body: 'Wears easily with court sneakers or Chelsea boots.' },
    ],
  },
  'monve-heavyweight-hoodie': {
    colorLabel: 'Stone Taupe',
    rating: 4.8,
    stockBySize: { S: 4, M: 3, L: 1, XL: 3 },
    completeLookIds: ['monve-articulated-cargo', 'monve-court-sneaker', 'monve-one'],
    reviews: [
      { id: 'r20', author: 'Ananya S.', rating: 5, date: '2026-12-09', verified: true, fit: 'Boxy relaxed', title: 'Hood actually holds its shape', body: '520 gsm loopwheel terry drapes cleanly and the concealed zipper keeps it sharp.' },
      { id: 'r21', author: 'Noah W.', rating: 4, date: '2026-11-20', verified: true, fit: 'True to size', title: 'Rich muted stone hue', body: 'Looks effortless layered under the trench coat.' },
    ],
  },
  'monve-one': {
    colorLabel: 'Brushed Titanium',
    rating: 4.9,
    stock: 7,
    completeLookIds: ['monve-dac-1', 'monve-heavyweight-hoodie', 'monve-stride-01'],
    reviews: [
      { id: 'r22', author: 'Samar P.', rating: 5, date: '2026-12-05', verified: true, fit: 'Comfortable clamp', title: 'Studio clarity wirelessly', body: 'Lossless USB-C mode matches wired reference cans and the magnetic lambskin pads seal cleanly.' },
      { id: 'r23', author: 'David Z.', rating: 5, date: '2026-11-12', verified: true, fit: 'Lightweight 295g', title: 'Zero fatigue over 4 hours', body: 'Build quality feels machined like camera hardware.' },
    ],
  },
  'monve-open': {
    colorLabel: 'Copper / Titanium',
    rating: 5.0,
    stock: 2,
    completeLookIds: ['monve-dac-1', 'monve-merino-knit', 'monve-atelier-derby'],
    reviews: [
      { id: 'r24', author: 'Julian M.', rating: 5, date: '2026-12-01', verified: true, fit: 'Neutral clamp', title: 'Huge natural soundstage', body: 'Paired with the DAC-1, instrument separation and sub-bass extension are remarkable.' },
      { id: 'r25', author: 'Meera V.', rating: 5, date: '2026-11-17', verified: true, fit: 'Open breathable', title: 'Heirloom industrial design', body: 'Copper honeycomb grille looks sculptural on a desk.' },
    ],
  },
  'monve-dac-1': {
    colorLabel: 'Bead-Blasted Titanium',
    rating: 4.8,
    stock: 5,
    completeLookIds: ['monve-open', 'monve-one', 'monve-trench-overcoat'],
    reviews: [
      { id: 'r26', author: 'Kenji T.', rating: 5, date: '2026-11-27', verified: true, fit: 'Desktop form', title: 'Weighted brass wheel is pure joy', body: 'Drives planars effortlessly with zero noise floor.' },
    ],
  },
};

export const CATALOG_PRODUCTS = BASE_CATALOG_PRODUCTS.map((product) => {
  const meta = PRODUCT_META[product.id] || {};
  return {
    ...product,
    colorLabel: meta.colorLabel || 'Monochrome',
    rating: meta.rating || 4.8,
    reviewCount: (meta.reviews || []).length,
    stockBySize: meta.stockBySize || null,
    stock: typeof meta.stock === 'number' ? meta.stock : 8,
    completeLookIds: meta.completeLookIds || [],
    reviews: meta.reviews || [],
  };
});
