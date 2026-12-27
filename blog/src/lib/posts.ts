import { getCollection, type CollectionEntry } from 'astro:content';

/**
 * Every published post, newest first.
 *
 * Drafts stay visible during `astro dev` so you can preview them, and are
 * dropped from `astro build` so they never reach blogs.tbritt.xyz.
 */
export async function getPublishedPosts(): Promise<CollectionEntry<'blog'>[]> {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Tag -> the notes filed under it, newest first. The tags are ordered the same way: by their newest note. */
export async function getTagIndex(): Promise<Map<string, CollectionEntry<'blog'>[]>> {
  const posts = await getPublishedPosts();
  const index = new Map<string, CollectionEntry<'blog'>[]>();

  for (const post of posts) {
    for (const tag of post.data.tags) {
      const bucket = index.get(tag);
      if (bucket) bucket.push(post);
      else index.set(tag, [post]);
    }
  }

  // `posts` is newest first, so each tag's first note is its newest.
  const newest = (notes: CollectionEntry<'blog'>[]) => notes[0]?.data.pubDate.valueOf() ?? 0;
  return new Map([...index.entries()].sort(([aTag, a], [bTag, b]) => newest(b) - newest(a) || aTag.localeCompare(bTag)));
}
