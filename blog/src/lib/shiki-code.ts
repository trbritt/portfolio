import type { ShikiTransformer } from 'shiki';
import type { Element, Root } from 'hast';
import { inks, plain } from '../../../design/syntax.mjs';

/**
 * Wraps a highlighted block in the kit's code markup (kit.css, section 13): a
 * figure with a caption and a copy button. Shiki's inline colours are replaced
 * by the kit's ink classes, so the page has no inline colour styles.
 *
 * Options, read from the words after the opening fence:
 *
 *   ```rust title="src/lib.rs" showLineNumbers {4,9-12}
 *
 *   title=           what the caption says, in place of the language
 *   showLineNumbers  numbered lines
 *   {4,9-12}         marked lines (transformerMetaHighlight does these)
 */

/** Shell sessions get no copy button, because copying would include the prompts. */
const SESSIONS = new Set(['console', 'shellsession']);

/** Caption label for each language used in the notes. */
const NAMES: Record<string, string> = {
  rust: 'Rust',
  toml: 'TOML',
  console: 'Shell session',
  shellsession: 'Shell session',
  bash: 'Shell',
  sh: 'Shell',
  zsh: 'Shell',
  c: 'C',
  cpp: 'C++',
  python: 'Python',
  fortran: 'Fortran',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  js: 'JavaScript',
  javascript: 'JavaScript',
  json: 'JSON',
  yaml: 'YAML',
  sql: 'SQL',
  diff: 'Diff',
  text: 'Text',
  plaintext: 'Text',
};

const TITLE = /title="([^"]*)"/;
const COLOUR = /color:\s*([^;]+)/;

const el = (tagName: string, properties: Element['properties'], children: Element['children'] = []): Element => ({
  type: 'element',
  tagName,
  properties,
  children,
});

const classesOf = (node: Element) => String(node.properties.class ?? '').split(/\s+/).filter(Boolean);

export function transformerKitCode(): ShikiTransformer {
  return {
    name: 'kit-code',

    // Map each token's colour (an ink name) to that ink's class.
    span(node) {
      const colour = COLOUR.exec(String(node.properties.style ?? ''))?.[1]?.trim();
      if (!colour) return;
      node.properties.style = undefined;
      const ink = (inks as Record<string, string>)[colour];
      if (ink) node.properties.class = [...classesOf(node), ink].join(' ');
      else if (colour !== plain) throw new Error(`code: token colour ${colour} is not an ink in design/syntax.mjs`);
    },

    root(root: Root) {
      const at = root.children.findIndex((node): node is Element => node.type === 'element' && node.tagName === 'pre');
      if (at === -1) return;

      const pre = root.children[at] as Element;
      const meta = this.options.meta?.__raw ?? '';
      const lang = (this.options.lang ?? 'text').toLowerCase();
      const label = TITLE.exec(meta)?.[1] ?? NAMES[lang] ?? lang;

      // Background and text colour come from the wrapper.
      pre.properties.style = undefined;
      const kept = classesOf(pre).filter((name) => name.startsWith('has-'));
      if (/\bshowLineNumbers\b/.test(meta)) kept.push('line-numbers');
      pre.properties.class = kept.length > 0 ? kept.join(' ') : undefined;

      const caption = el('figcaption', {}, [
        el('span', {}, [{ type: 'text', value: label }]),
        ...(SESSIONS.has(lang)
          ? []
          : [el('button', { type: 'button', class: 'btn-quiet', 'data-copy': '', 'aria-label': `Copy this code: ${label}` }, [{ type: 'text', value: 'Copy' }])]),
      ]);

      root.children[at] = el('figure', { class: 'code well', 'data-lang': lang }, [caption, pre]);
    },
  };
}
