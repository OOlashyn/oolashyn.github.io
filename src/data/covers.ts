// Generated covers for posts without an `img` (see GeneratedCover.astro and socialImages.ts): a
// schematic of rounded nodes on a dotted grid, joined by right-angled connectors, with one node lit
// in the topic's colour holding the "o." mark. The layout comes from the post's slug, so every
// cover differs and none changes between builds; the colour comes from its most specific tag.

// The drawing's own coordinates. Pages show it with preserveAspectRatio="xMidYMid slice", like
// object-fit: cover, so it sits in the band every crop keeps: the post header shows about the
// middle half of the height on a wide screen, a square thumbnail the middle 900 units of width.
export const coverWidth = 1600;
export const coverHeight = 900;

interface TopicInk {
  light: string;
  dark: string;
}

// The lit node's colour per topic, for the light and dark themes. The first listed tag a post has
// wins, most specific first; anything else (PowerPlatform, PowerWheel...) takes the fallback.
const topicInks: [tags: string[], ink: TopicInk][] = [
  [['PowerAutomate'], { light: '#2563eb', dark: '#60a5fa' }],
  [['PCF'], { light: '#0f766e', dark: '#2dd4bf' }],
  // The brand violet (--violet-600 / --violet-500), so most posts carry the site's own colour
  [['PowerPages'], { light: '#5d47c6', dark: '#8b5cf6' }],
  [['Azure'], { light: '#0369a1', dark: '#38bdf8' }],
  [['AI'], { light: '#be123c', dark: '#fb7185' }],
  [['WebDevelopment', 'Astro', 'TypeScript'], { light: '#b45309', dark: '#fbbf24' }],
];
const fallbackInk: TopicInk = { light: '#5b5a7a', dark: '#a5a3c9' };

function getTopicInk(tags: string[]): TopicInk {
  return topicInks.find(([topicTags]) => topicTags.some((tag) => tags.includes(tag)))?.[1] ?? fallbackInk;
}

// Every colour of a cover, as hex, so sharp (librsvg) can render it for the share images
export interface CoverPalette {
  ground: string;
  dot: string;
  node: string;
  nodeLine: string;
  line: string;
  ink: string;
  glyph: string;
}

// a moved towards b by t (0..1), in sRGB: enough for tints of one hue
function mix(a: string, b: string, t: number): string {
  const channel = (hex: string, i: number): number => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const out = [0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t));
  return `#${out.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Get a post's cover colours for one theme: tints of its topic colour on a near-neutral ground.
 */
export function getCoverPalette(tags: string[], theme: 'light' | 'dark'): CoverPalette {
  const ink = getTopicInk(tags)[theme];
  if (theme === 'dark') {
    const ground = mix(ink, '#0e0e12', 0.9);
    return {
      ground,
      dot: mix(ink, ground, 0.8),
      node: mix(ink, '#0e0e12', 0.8),
      nodeLine: mix(ink, ground, 0.55),
      line: mix(ink, ground, 0.6),
      ink,
      glyph: ground,
    };
  }
  return {
    ground: mix(ink, '#ffffff', 0.94),
    dot: mix(ink, '#ffffff', 0.78),
    node: '#ffffff',
    nodeLine: mix(ink, '#ffffff', 0.62),
    line: mix(ink, '#ffffff', 0.55),
    ink,
    glyph: '#ffffff',
  };
}

// Deterministic random numbers from the slug (FNV-1a hash seeding mulberry32)
function seededRandom(seed: string): () => number {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The grid the nodes snap to: cells of 180×150, at most 7 across and 2 down
const cellWidth = 180;
const cellHeight = 150;
const maxColumns = 7;
const rows = 2;
const nodeWidth = 120;
const nodeHeight = 80;
// The lit node grows by this much on every side
const litGrow = 20;
// Where the band of nodes is centred on the page: a little above the middle, so the lower row
// isn't lost in the post header's fade. Share images have no fade and centre it.
const pageBandCentreY = 430;

// How far the lit node's centre may sit from the middle
const maxLitOffset = 160;

/**
 * The viewBox for small covers (cards, the featured post, "Read next"): a 16:10 window on the
 * band, so the nodes stay legible at thumbnail size. Wide covers show the whole drawing.
 */
export const closeViewBox = `${coverWidth / 2 - 500} ${pageBandCentreY - 312.5} 1000 625`;

type Cell = [column: number, row: number];

// A walk across the grid from left to right that sometimes steps up or down a row: 5 to 8 nodes
function walkCells(random: () => number): Cell[] {
  const cells: Cell[] = [];
  let column = 0;
  let row = Math.floor(random() * rows);
  while (column < maxColumns && cells.length < 8) {
    if (!cells.some(([c, r]) => c === column && r === row)) cells.push([column, row]);
    if (random() < 0.6 || cells.length < 2) column += 1;
    else row = row === 0 ? 1 : 0;
  }
  return cells.length >= 5 ? cells : walkCells(random);
}

/**
 * Draw a post's cover as the inside of an SVG with a coverWidth × coverHeight viewBox. Colours
 * are any CSS colour values: hex for sharp, custom properties for the page's themes. idPrefix
 * keeps the dot pattern's id unique when several covers share a page; bandCentreY moves the
 * nodes up or down.
 */
export function drawCover(
  slug: string,
  paint: CoverPalette,
  idPrefix: string,
  bandCentreY: number = pageBandCentreY,
): string {
  const random = seededRandom(slug);
  const cells = walkCells(random);
  const lit = Math.min(cells.length - 2, 1 + Math.floor(random() * (cells.length - 2)));

  // Centre whatever columns and rows the walk used
  const columns = cells.map(([c]) => c);
  const usedRows = cells.map(([, r]) => r);
  const spanX = (Math.max(...columns) - Math.min(...columns)) * cellWidth + nodeWidth;
  const spanY = (Math.max(...usedRows) - Math.min(...usedRows)) * cellHeight + nodeHeight;
  let originX = (coverWidth - spanX) / 2 - Math.min(...columns) * cellWidth;
  // Keep the lit node near the middle, so narrow and tall crops (thumbnails, the featured post)
  // still show it
  const litOffset = originX + cells[lit][0] * cellWidth + nodeWidth / 2 - coverWidth / 2;
  if (Math.abs(litOffset) > maxLitOffset) originX -= litOffset - Math.sign(litOffset) * maxLitOffset;
  const originY = bandCentreY - spanY / 2 - Math.min(...usedRows) * cellHeight;
  const place = ([c, r]: Cell): [x: number, y: number] => [originX + c * cellWidth, originY + r * cellHeight];

  const style = (rules: Record<string, string | number>): string =>
    Object.entries(rules).map(([key, value]) => `${key}:${value}`).join(';');

  const patternId = `${idPrefix}-dots`;
  let svg = `<defs><pattern id="${patternId}" width="40" height="40" patternUnits="userSpaceOnUse">`
    + `<circle cx="20" cy="20" r="2.5" style="${style({ fill: paint.dot })}"/></pattern></defs>`;
  svg += `<rect width="${coverWidth}" height="${coverHeight}" style="${style({ fill: paint.ground })}"/>`;
  svg += `<rect width="${coverWidth}" height="${coverHeight}" fill="url(#${patternId})"/>`;

  // Connectors first, from centre to centre, so the nodes sit on top of them
  const lineStyle = style({ fill: 'none', stroke: paint.line, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  for (let i = 1; i < cells.length; i++) {
    const [x1, y1] = place(cells[i - 1]);
    const [x2, y2] = place(cells[i]);
    const ax = x1 + nodeWidth / 2;
    const ay = y1 + nodeHeight / 2;
    const bx = x2 + nodeWidth / 2;
    const by = y2 + nodeHeight / 2;
    const midX = (ax + bx) / 2;
    svg += `<path d="M${ax} ${ay}H${midX}V${by}H${bx}" style="${lineStyle}"/>`;
  }

  cells.forEach((cell, i) => {
    const [x, y] = place(cell);
    if (i !== lit) {
      svg += `<rect x="${x}" y="${y}" width="${nodeWidth}" height="${nodeHeight}" rx="18" `
        + `style="${style({ fill: paint.node, stroke: paint.nodeLine, 'stroke-width': 3 })}"/>`;
      return;
    }
    svg += `<rect x="${x - litGrow}" y="${y - litGrow}" width="${nodeWidth + litGrow * 2}" `
      + `height="${nodeHeight + litGrow * 2}" rx="28" style="${style({ fill: paint.ink })}"/>`;
    // The "o." mark (as in favicon.svg): a thick ring and a dot below right of it
    const ringX = x + nodeWidth / 2 - 10;
    const ringY = y + nodeHeight / 2;
    svg += `<circle cx="${ringX}" cy="${ringY}" r="22" `
      + `style="${style({ fill: 'none', stroke: paint.glyph, 'stroke-width': 16 })}"/>`;
    svg += `<circle cx="${ringX + 34}" cy="${ringY + 18}" r="9" style="${style({ fill: paint.glyph })}"/>`;
  });

  return svg;
}

/**
 * A post's cover as a standalone SVG document at the given pixel size, cropped like
 * object-fit: cover: what sharp renders for the share images.
 */
export function getCoverSvg(slug: string, tags: string[], width: number, height: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" `
    + `viewBox="0 0 ${coverWidth} ${coverHeight}" preserveAspectRatio="xMidYMid slice">`
    + `${drawCover(slug, getCoverPalette(tags, 'dark'), 'cover', coverHeight / 2)}</svg>`;
}

let renderedCovers = 0;

/**
 * A fresh id prefix for a cover drawn into a page, so two covers never share a pattern id.
 */
export function nextCoverId(): string {
  renderedCovers += 1;
  return `cover-${renderedCovers}`;
}
