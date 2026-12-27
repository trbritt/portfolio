/**
 * Site-wide strings for Notes. Copy is plain and first person, the site is
 * always called Notes, and dates are ISO dates.
 */
import identity from '../../design/identity.json';

export const SITE = {
  /** Site name. The lockup beside the mark reads: tbritt notes. */
  title: 'Notes',
  /** Author, tagline and one-sentence bio are shared by both sites: design/identity.json. */
  author: identity.name,
  degree: identity.degree,
  line: identity.line,
  sentence: identity.sentence,
  email: identity.email,
  /** The portfolio site. */
  portfolio: identity.site,
  /** Meta description, used by search results and link previews. */
  description: `Notes on high-performance computing, cryptography, numerical methods and physics, by ${identity.name}.`,
  /** The opening paragraph of the index. */
  lead: 'Long accounts of how the systems I build work: cryptography, concurrency, numerical methods and physics, with the code and the mathematics left in.',
};

/** Site sections, numbered as in the bar. */
export const SECTIONS = [
  { index: '01', title: 'Notes', href: '/' },
  { index: '02', title: 'Tags', href: '/tags/' },
] as const;

/** ISO date, YYYY-MM-DD. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Reading time in minutes at 220 words per minute. */
export function readingTime(body: string | undefined): number {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
