/**
 * Dates `lastmod` pour le sitemap, lues dans le frontmatter MDX.
 * Un `lastmod` fiable aide Google à prioriser la recrawl des pages modifiées.
 */

const DATE = /^[\'"]?(\d{4}-\d{2}-\d{2})(?:[T ][^\s\'"]+)?[\'"]?\s*$/;

function readDate(text, key) {
  const line = text.match(new RegExp(`^${key}:[ \\t]*(.+)$`, 'm'));
  if (!line) return null;
  const value = line[1].trim().replace(/^['"]|['"]$/g, '');
  return DATE.test(value) ? value.slice(0, 10) : null;
}

/** Date de dernière modification : updatedDate si valide, sinon publishDate. */
export function frontmatterLastmod(text) {
  if (typeof text !== 'string') return null;
  const updated = readDate(text, 'updatedDate');
  if (updated) return updated;
  return readDate(text, 'publishDate');
}

/** URL de page d'un fichier de contenu, avec slash final (format sitemap). */
export function contentUrl(prefix, file) {
  const id = file.replace(/\.mdx?$/, '');
  return `${prefix.replace(/\/?$/, '/')}${id}/`;
}
