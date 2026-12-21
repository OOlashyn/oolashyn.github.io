import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';
import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark';
import rehypeExternalLinks from 'rehype-external-links';
import rehypeCodeBar from './src/plugins/rehypeCodeBar.mjs';
import rehypeHeadingAnchors from './src/plugins/rehypeHeadingAnchors.mjs';
import rehypeImageSize from './src/plugins/rehypeImageSize.mjs';

export default defineConfig({
  site: 'https://olashyn.dev',
  output: 'static',
  // Sass compresses the CSS (whitespace and comments only). Vite's Lightning CSS minifier is
  // off because it rewrites declarations: it folded `monospace, monospace` to `monospace`
  // (13px code in Chrome) and animation longhands into a shorthand that drops
  // `animation-timeline`. It saved ~140 bytes gzipped over Sass's output.
  vite: {
    build: { cssMinify: false },
    css: { preprocessorOptions: { scss: { style: 'compressed' } } },
  },
  // Build 4 pages at a time. Most of the build is the share images (src/pages/[kind]/), which
  // sharp renders off the main thread, so this saves ~5s; the pages are too small for the
  // memory use Astro warns about.
  build: { concurrency: 4 },
  trailingSlash: 'always',
  // Astro 7 defaults to 'jsx' whitespace stripping; keep v6's HTML-aware behaviour
  compressHTML: true,
  fonts: [
    // Body text: a variable font made for reading at small sizes (one file covers every weight).
    // Italic is a separate file, fetched only on pages that use it.
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-body',
      weights: ['300 700'],
      styles: ['normal', 'italic'],
    },
    // Headings and interface text (nav, labels, buttons): variable, one file for every weight
    {
      provider: fontProviders.google(),
      name: 'Geist',
      cssVariable: '--font-heading',
      weights: ['300 700'],
      styles: ['normal'],
    },
    // Code. Not preloaded: only pages with code download it. A named font comes first in the
    // stack, so code never falls into the `monospace, monospace` size trick (see _base.scss).
    {
      provider: fontProviders.google(),
      name: 'Geist Mono',
      cssVariable: '--font-mono',
      weights: ['400 700'],
      styles: ['normal'],
      fallbacks: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
    },
  ],
  integrations: [
    mdx(),
    // /subscribed/ is where Kit's confirmation link lands; nobody should find it by searching
    sitemap({ filter: (page) => !page.endsWith('/subscribed/') }),
    icon(),
  ],
  markdown: {
    // Keep the unified (remark/rehype) pipeline instead of Astro 7's default Sätteri
    // processor, so the rehype plugins below keep working unchanged.
    processor: unified({
      rehypePlugins: [
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
        rehypeCodeBar,
        rehypeImageSize,
        // Astro adds heading ids after these plugins; run it here so the anchors can use them
        rehypeHeadingIds,
        rehypeHeadingAnchors,
      ],
    }),
    shikiConfig: {
      theme: 'github-dark',
      transformers: [
        {
          // github-dark's comment grey (#6a737d) is 3.05:1 on its #24292e background, below
          // WCAG AA's 4.5:1. #959da5 (GitHub's muted grey) is 5.34:1. Every other token passes.
          name: 'comment-contrast',
          span(node) {
            const style = node.properties.style;
            if (typeof style === 'string' && /#6a737d/i.test(style)) {
              node.properties.style = style.replace(/#6a737d/gi, '#959DA5');
            }
          },
        },
      ],
    },
  },
});
