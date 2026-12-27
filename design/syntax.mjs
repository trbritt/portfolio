/**
 * The syntax theme: maps token kinds to the kit's seven code colours.
 *
 * Shiki reads this as a normal editor theme, but every colour is a token name
 * from tokens.mjs, so code follows the page theme (dark, HDR or light):
 *
 *   keyword   green
 *   type      purple
 *   number    pale green
 *   string    the one warm colour
 *   function  the strongest text colour
 *   punct     muted
 *   comment   faint, italic
 *
 * `inks` maps each colour to its short class in kit.css (.code .k, .t, .n ...),
 * so a site can replace the highlighter's inline colours with classes.
 */

const ink = (name) => `var(--syn-${name})`;

/** The kit.css class for each colour inside `.code`. */
export const inks = {
  [ink('keyword')]: 'k',
  [ink('type')]: 't',
  [ink('number')]: 'n',
  [ink('string')]: 's',
  [ink('fn')]: 'f',
  [ink('punct')]: 'p',
  [ink('comment')]: 'c',
};

/** Default text colour, for tokens that match no rule. */
export const plain = 'var(--ink)';

const rule = (name, scope) => ({ scope, settings: { foreground: ink(name) } });

export const theme = {
  name: 'tbritt',
  type: 'dark',
  colors: {
    'editor.foreground': plain,
    'editor.background': 'var(--well)',
  },
  // Later rules win where two match equally, so the general kinds come first.
  tokenColors: [
    rule('comment', ['comment', 'punctuation.definition.comment', 'string.comment']),
    rule('punct', ['punctuation', 'meta.brace', 'keyword.operator', 'storage.type.function.arrow', 'meta.embedded punctuation']),
    rule('keyword', [
      'keyword',
      'storage',
      'storage.type',
      'storage.modifier',
      'keyword.control',
      'keyword.other',
      'keyword.operator.new',
      'keyword.operator.expression',
      'keyword.operator.logical.python',
      'variable.language',
      'entity.name.tag',
      // The prompt of a shell session, and the name of a setting.
      'punctuation.separator.prompt',
      'support.type.property-name',
      'entity.name.tag.yaml',
    ]),
    rule('type', [
      'entity.name.type',
      'entity.name.class',
      'entity.name.struct',
      'entity.name.enum',
      'entity.name.trait',
      'entity.name.namespace',
      'entity.other.inherited-class',
      'support.type',
      'support.class',
      'storage.type.primitive',
      'storage.type.built-in',
      'storage.type.core.rust',
      'entity.name.type.numeric',
      'entity.name.type.primitive',
      'storage.modifier.lifetime',
      'entity.name.type.lifetime',
      'punctuation.definition.lifetime',
      'entity.other.attribute-name',
    ]),
    rule('number', ['constant', 'constant.numeric', 'constant.language', 'constant.character', 'constant.other', 'variable.other.constant', 'support.constant', 'variable.other.enummember']),
    rule('string', ['string', 'string.quoted', 'string.template', 'punctuation.definition.string', 'string.regexp']),
    rule('number', ['constant.character.escape', 'constant.other.placeholder']),
    rule('fn', ['entity.name.function', 'support.function', 'meta.function-call.generic', 'entity.name.function.macro', 'support.macro', 'entity.name.command', 'meta.attribute']),
  ],
};
