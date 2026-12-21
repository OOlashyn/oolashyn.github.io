import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { visit } from 'unist-util-visit';
import sharp from 'sharp';

const publicDir = join(process.cwd(), 'public');

// Images wider than this are scaled down in the post (the content is at most 768px wide), so
// they link to the full-size file; ImageZoom.astro opens it in a dialog instead
const zoomMinWidth = 1000;

// Images are reused across posts and rebuilt pages, so read each file's size once
const sizeCache = new Map();

async function readSize(src) {
  if (sizeCache.has(src)) return sizeCache.get(src);
  const file = join(publicDir, decodeURIComponent(src.split(/[?#]/)[0]));
  let size;
  if (existsSync(file)) {
    const { width, height, orientation } = await sharp(file).metadata();
    // EXIF orientations 5–8 rotate the image a quarter turn, so the displayed size is swapped
    const rotated = (orientation ?? 1) >= 5;
    if (width && height) size = rotated ? { width: height, height: width } : { width, height };
  }
  if (!size)
    console.warn(
      `rehypeImageSize: could not read the size of ${src}; it may shift the layout when it loads.`,
    );
  sizeCache.set(src, size);
  return size;
}

/**
 * Rehype plugin for Markdown images served from public/ (e.g. /assets/img/...). Adds their
 * intrinsic width/height, so the page doesn't jump as they load, and lazy loading, since they
 * sit below the post's cover (the LCP image, loaded eagerly by CoverImage). File URLs stay the
 * same, so the RSS feed and sent newsletters are unaffected. Images wider than zoomMinWidth are
 * wrapped in a link to the file (class "image-zoom-link"). Raw <img> JSX in MDX isn't touched.
 */
export default function rehypeImageSize() {
  return async (tree) => {
    const images = [];
    visit(tree, 'element', (node, index, parent) => {
      const src = node.properties?.src;
      if (node.tagName !== 'img' || typeof src !== 'string') return;
      // Root-relative only: protocol-relative (//host) and external URLs aren't in public/
      if (!src.startsWith('/') || src.startsWith('//')) return;
      images.push({ node, index, parent });
    });

    await Promise.all(
      images.map(async ({ node, index, parent }) => {
        const props = node.properties;
        props.loading ??= 'lazy';
        props.decoding ??= 'async';
        if (!props.width && !props.height) {
          const size = await readSize(props.src);
          if (!size) return;
          props.width = size.width;
          props.height = size.height;
        }

        // Already inside a link: keep that link
        const linked = parent?.tagName === 'a';
        if (linked || Number(props.width) <= zoomMinWidth || index === undefined) return;
        const alt = typeof props.alt === 'string' ? props.alt.trim() : '';
        parent.children[index] = {
          type: 'element',
          tagName: 'a',
          properties: {
            href: props.src,
            className: ['image-zoom-link'],
            ariaLabel: alt ? `Enlarge image: ${alt}` : 'Enlarge image',
          },
          children: [node],
        };
      }),
    );
  };
}
