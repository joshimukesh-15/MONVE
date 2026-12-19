-- Idempotent PostgreSQL seed matching MONVE's catalog, coupons, and demo accounts.
-- Note: For production, replace seeded passwords via environment bootstrap before launch.

INSERT INTO coupons (code, discount_type, discount_value, min_subtotal_cents, description, active)
VALUES
  ('MONVE10', 'percent', 10, 20000, '10% off orders of $200 or more', TRUE),
  ('WELCOME50', 'fixed', 5000, 40000, '$50 off orders of $400 or more', TRUE),
  ('ARCHIVE15', 'percent', 15, 65000, '15% off archival orders of $650+', TRUE),
  ('FREESHIP', 'shipping', 0, 0, 'Complimentary insured express shipping', TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO products (id, name, subtitle, description, category, price_cents, color_label, tag, image_url, image_alt, active)
VALUES
  ('monve-stride-01', 'Monve Stride 01', 'Low runner, charcoal calfskin and bone suede', 'Low-profile runner made from matte Italian calfskin, tonal suede overlays, and a dual-density rubber sole.', 'shoes', 34000, 'Charcoal / Bone', 'Footwear', '/src/assets/images/monve_shoe_runner.jpg', 'Monve Stride 01 minimalist charcoal and bone runner sneaker', TRUE),
  ('monve-chelsea-boot', 'Monve Chelsea Boot', 'Obsidian calfskin, lug sole', 'Whole-cut obsidian calfskin Chelsea boot shaped on a clean last with storm-welted construction and lightweight lug traction.', 'shoes', 49000, 'Obsidian Black', 'Flagship Shoe', '/src/assets/images/monve_shoe_boot.jpg', 'Monve Chelsea Boot in obsidian black full-grain calfskin', TRUE),
  ('monve-atelier-derby', 'Monve Atelier Derby', 'Warm taupe suede, matte calfskin trim', 'Minimal plain-toe derby pairing water-repellent Italian suede with matte calfskin piping and a clean stacked heel.', 'shoes', 38000, 'Warm Taupe', 'Footwear', '/src/assets/images/monve_shoe_derby.jpg', 'Monve Atelier Derby in warm taupe suede with matte black trim', TRUE),
  ('monve-court-sneaker', 'Monve Court Sneaker', 'Alabaster chalk suede, low-top cupsole', 'Clean low-top court sneaker cut from Italian chalk-toned suede with a contrasting obsidian calfskin heel tab and stitched flat cupsole.', 'shoes', 31000, 'Alabaster Chalk', 'Sneaker', '/src/assets/images/monve_shoe_sneaker.jpg', 'Monve Court Sneaker in matte alabaster chalk suede with obsidian heel tab', TRUE),
  ('monve-apex-sport', 'Monve Apex Sport', 'Carbon-plate knit, running shoe', 'Lightweight runner pairing breathable micro-knit mesh with a woven carbon-fiber heel stabilizer and dual-density midsole.', 'shoes', 36500, 'Matte Obsidian', 'Sports Shoe', '/src/assets/images/monve_shoe_sport.jpg', 'Monve Apex Sport obsidian engineered mesh running shoe with carbon stabilizer', TRUE),
  ('monve-trench-overcoat', 'Monve Trench Overcoat', 'Heavyweight charcoal wool, tailored drape', 'Full-length overcoat cut from 620 gsm double-faced virgin wool with concealed horn buttons and structured raglan shoulders.', 'clothes', 68000, 'Deep Charcoal', 'Flagship Apparel', '/src/assets/images/monve_cloth_coat.jpg', 'Monve Trench Overcoat in deep charcoal wool', TRUE),
  ('monve-technical-jacket', 'Monve Technical Jacket', 'Matte Japanese cotton-nylon, concealed zip', 'Crisp weather-resistant cropped bomber constructed from water-repellent Japanese gabardine with two-way matte black Riri hardware.', 'clothes', 42000, 'Matte Black', 'Apparel', '/src/assets/images/monve_cloth_jacket.jpg', 'Monve Technical Jacket in matte black Japanese cotton-nylon', TRUE),
  ('monve-merino-knit', 'Monve Merino Mock-Neck', 'Alabaster bone, extra-fine heavyweight knit', 'Dense 7-gauge extra-fine merino wool knit engineered to hold a structured mock-neck collar without pilling or losing tension.', 'clothes', 24000, 'Alabaster Bone', 'Apparel', '/src/assets/images/monve_cloth_knit.jpg', 'Monve Merino Mock-Neck sweater in alabaster bone white', TRUE),
  ('monve-articulated-cargo', 'Monve Articulated Cargo', 'Japanese cotton-nylon, pleated bellow pocket pant', 'Wide-tapered technical cargo trouser tailored from dense charcoal cotton-nylon with articulated knee darts and concealed snap bellow pockets.', 'clothes', 36000, 'Charcoal Slate', 'Cargo Trousers', '/src/assets/images/monve_cloth_cargo.jpg', 'Monve Articulated Cargo trousers in matte charcoal cotton-nylon', TRUE),
  ('monve-heavyweight-hoodie', 'Monve Heavyweight Hoodie', '520 gsm French terry, concealed matte zip layer', 'Heavy full-zip layer loomed from 520 gsm organic loopwheel cotton with a double-faced hood and tonal concealed hardware.', 'clothes', 29500, 'Stone Taupe', 'Heavyweight Fleece', '/src/assets/images/monve_cloth_hoodie.jpg', 'Monve Heavyweight Hoodie in warm stone taupe 520gsm cotton', TRUE),
  ('monve-one', 'Monve One', 'Planar magnetic, wireless and lossless USB-C', 'Closed-back 100 mm planar magnetic studio headphone milled from Grade-5 titanium with magnetic Italian lambskin seals.', 'audio', 58000, 'Brushed Titanium', 'Audio Flagship', '/src/assets/images/studio_aurum_one_clean_1797511523204.jpg', 'Monve One brushed titanium wireless headphones', TRUE),
  ('monve-open', 'Monve Reference Open', 'Open-back studio, copper planar grille', 'Open-grille studio edition featuring an exposed CNC honeycomb baffle and dual-sided copper trace planar diaphragm.', 'audio', 74000, 'Copper / Titanium', 'Limited Run', '/src/assets/images/studio_aurum_open_1797511495521.jpg', 'Monve Reference Open-Back headphones with copper acoustic mesh', TRUE),
  ('monve-dac-1', 'Monve DAC-1', 'Class-A desktop amplifier, knurled brass dial', 'Discrete Class-A desktop amplification housed in a bead-blasted titanium enclosure with a weighted solid-brass ladder wheel.', 'audio', 42000, 'Bead-Blasted Titanium', 'Audio Hardware', '/src/assets/images/studio_atelier_dac_1797511495181.jpg', 'Monve DAC-1 brushed titanium desktop headphone amplifier', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Representative variant & inventory seed (matches memoryStore.js quantities)
INSERT INTO product_variants (id, product_id, sku, size_label)
VALUES
  ('var-stride-40', 'monve-stride-01', 'MNV-STR01-40', '40'),
  ('var-stride-41', 'monve-stride-01', 'MNV-STR01-41', '41'),
  ('var-stride-42', 'monve-stride-01', 'MNV-STR01-42', '42'),
  ('var-stride-43', 'monve-stride-01', 'MNV-STR01-43', '43'),
  ('var-stride-44', 'monve-stride-01', 'MNV-STR01-44', '44'),
  ('var-one-default', 'monve-one', 'MNV-ONE-STD', 'default'),
  ('var-open-default', 'monve-open', 'MNV-OPEN-STD', 'default'),
  ('var-dac-default', 'monve-dac-1', 'MNV-DAC1-STD', 'default')
ON CONFLICT (product_id, size_label) DO NOTHING;

INSERT INTO inventory (variant_id, quantity_available)
VALUES
  ('var-stride-40', 4),
  ('var-stride-41', 2),
  ('var-stride-42', 5),
  ('var-stride-43', 1),
  ('var-stride-44', 0),
  ('var-one-default', 7),
  ('var-open-default', 2),
  ('var-dac-default', 5)
ON CONFLICT (variant_id) DO NOTHING;
