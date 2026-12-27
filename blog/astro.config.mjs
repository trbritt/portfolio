import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import {
  transformerMetaHighlight,
  transformerMetaWordHighlight,
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationFocus,
  transformerNotationHighlight,
} from '@shikijs/transformers';
import cloudflare from '@astrojs/cloudflare';
import { theme } from '../design/syntax.mjs';
import { transformerKitCode } from './src/lib/shiki-code.ts';

// https://astro.build/config
export default defineConfig({
  site: 'https://blogs.tbritt.xyz',

  // The MDX integration inherits the `markdown` block below, so .md and .mdx
  // notes get the same mathematics and the same code.
  integrations: [mdx(), sitemap()],

  markdown: {
    // remark-math parses the formulas and KaTeX renders them at build time, so
    // the page ships no math script. `fleqn` left-aligns display formulas with a
    // 2em indent. The math font is set in design/kit.css, section 14.
    remarkPlugins: [remarkMath],
    // Render the footnotes heading as a visible kit label.
    remarkRehype: { footnoteLabelTagName: 'p', footnoteLabelProperties: { className: ['label'] } },
    rehypePlugins: [
      // Astro's own slug pass runs *after* user rehype plugins, so autolinking
      // would find no ids to link to. Slugging explicitly here fixes the order;
      // Astro's later pass is then a no-op since the ids already exist.
      rehypeSlug,
      [rehypeAutolinkHeadings, { behavior: 'wrap', properties: { class: 'heading-anchor' } }],
      [rehypeKatex, { fleqn: true }],
    ],
    shikiConfig: {
      // The kit's syntax theme. Each colour is a token name.
      theme,
      // Long lines scroll inside the block instead of wrapping, which keeps Rust
      // signatures and shell commands readable. kit.css sets the scrolling, so
      // Shiki's own wrap setting is off.
      wrap: null,
      langs: [],
      transformers: [
        // `{4,9-12}` after the fence, and `[!code word:Foo]` comments.
        transformerMetaHighlight(),
        transformerMetaWordHighlight(),
        // `// [!code ++]` / `[!code --]` / `[!code highlight]` / `[!code focus]`
        // / `[!code error]` / `[!code warning]` annotations.
        transformerNotationDiff({ matchAlgorithm: 'v3' }),
        transformerNotationHighlight({ matchAlgorithm: 'v3' }),
        transformerNotationFocus({ matchAlgorithm: 'v3' }),
        transformerNotationErrorLevel({ matchAlgorithm: 'v3' }),
        // Runs last: wraps the finished block in the kit's code markup.
        transformerKitCode(),
      ],
    },
  },

  build: {
    // Emit /posts/slug/index.html so URLs stay extensionless without relying
    // on host-specific rewrite rules.
    format: 'directory',
  },

  // The kit is in ../design, outside this folder, so allow the dev server to read it.
  vite: { server: { fs: { allow: ['..'] } } },

  adapter: cloudflare(),
});
