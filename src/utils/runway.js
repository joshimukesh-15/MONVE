/**
 * Division labels and editorial copy for the MONVE 3D Depth Runway.
 */
export const RUNWAY_DIVISIONS = [
  {
    id: 'all',
    label: 'All Objects',
    eyebrow: 'MONVE ATELIER STUDY',
    title: 'ARCHIVE SERIES 2027',
    note: 'Italian calfskin footwear, tailored outerwear, and titanium planar acoustics arranged on a continuous spatial stage.',
  },
  {
    id: 'clothes',
    label: 'Clothes',
    eyebrow: 'DIVISION 01 · APPAREL',
    title: 'ARCHITECTURAL TAILORING',
    note: 'Double-faced virgin wool, water-repellent Japanese nylon, and dense 7-gauge merino sculpted for crisp drape.',
  },
  {
    id: 'audio',
    label: 'Headphones',
    eyebrow: 'DIVISION 02 · ACOUSTICS',
    title: 'PLANAR REFERENCE LAB',
    note: 'Grade-5 titanium enclosures, open copper acoustic grilles, and discrete Class-A amplification tuned for depth.',
  },
  {
    id: 'shoes',
    label: 'Shoes',
    eyebrow: 'DIVISION 03 · FOOTWEAR',
    title: 'MARCA ARCHIVE FOOTWEAR',
    note: 'Full-grain Italian box calf, hydro-repellent suede, and storm-welted soles shaped on an architectural last.',
  },
];

/**
 * Builds circular virtual slots so even 3-item single-category views
 * project a deep 5-step receding runway horizon without awkward gaps.
 */
export function buildRunwaySlots(products) {
  if (!products || products.length === 0) return [];
  const repeatCount = products.length < 6 ? 2 : 1;
  const slots = [];
  for (let pass = 0; pass < repeatCount; pass += 1) {
    products.forEach((product, productIndex) => {
      slots.push({
        slotKey: `${product.id}-slot-${pass}-${productIndex}`,
        product,
        productIndex,
        slotIndex: slots.length,
      });
    });
  }
  return slots;
}

/**
 * Wraps any real or integer offset cleanly onto [0, length).
 */
export function wrapIndex(value, length) {
  if (length <= 0) return 0;
  return ((value % length) + length) % length;
}

/**
 * Computes signed circular runway distance from stagePos to slotIndex.
 * Values slightly below 0 indicate the item gliding out past the viewer.
 */
export function getCircularDepth(slotIndex, stagePos, slotCount) {
  if (slotCount <= 0) return 0;
  const wrappedDelta = wrapIndex(slotIndex - stagePos, slotCount);
  if (wrappedDelta > slotCount - 0.65) {
    return wrappedDelta - slotCount;
  }
  return wrappedDelta;
}

/**
 * Returns GPU-friendly CSS transform metrics for a slot in the 3D Depth Runway.
 */
export function computeDepthTransform(depth, isCompact = false) {
  if (depth < -0.65 || depth > 4.65) {
    return {
      visible: false,
      xPx: 0,
      yPx: 0,
      scale: 0.25,
      blurPx: 10,
      opacity: 0,
      rotateY: 0,
      zIndex: 0,
    };
  }

  if (depth < 0) {
    const exitProgress = Math.abs(depth);
    return {
      visible: true,
      xPx: -exitProgress * (isCompact ? 95 : 150),
      yPx: exitProgress * 12,
      scale: 1 + exitProgress * 0.14,
      blurPx: exitProgress * 5,
      opacity: Math.max(0, 1 - exitProgress * 1.55),
      rotateY: exitProgress * 7,
      zIndex: 70,
    };
  }

  const stepBase = isCompact ? 76 : 132;
  const foreshorten = isCompact ? 8 : 15;
  const xPx = depth * stepBase - Math.pow(depth, 1.32) * foreshorten;
  const yPx = -depth * (isCompact ? 12 : 20);
  const scale = Math.pow(0.76, depth);
  const blurPx = depth <= 0.08 ? 0 : Math.min(8.5, Math.pow(depth, 1.2) * 1.75);
  const opacity = depth <= 0.08 ? 1 : Math.max(0, 1 - depth * 0.18);
  const rotateY = -Math.min(18, depth * 5.2);
  const zIndex = Math.round(60 - depth * 10);

  return {
    visible: true,
    xPx,
    yPx,
    scale,
    blurPx,
    opacity,
    rotateY,
    zIndex,
  };
}
