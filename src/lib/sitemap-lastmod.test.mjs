import test from 'node:test';
import assert from 'node:assert/strict';
import { frontmatterLastmod, contentUrl } from './sitemap-lastmod.mjs';

test('lit une publishDate entre quotes', () => {
  assert.equal(frontmatterLastmod("---\npublishDate: '2026-10-20'\n---\n"), '2026-10-20');
});

test('lit une publishDate sans quotes', () => {
  assert.equal(frontmatterLastmod('---\npublishDate: 2026-11-02\n---\n'), '2026-11-02');
});

test('updatedDate prioritaire sur publishDate', () => {
  const fm = '---\npublishDate: 2026-10-18\nupdatedDate: 2026-11-25T10:00:00Z\n---\n';
  assert.equal(frontmatterLastmod(fm), '2026-11-25');
});

test('updatedDate invalide retombe sur publishDate', () => {
  const fm = '---\npublishDate: 2026-10-18\nupdatedDate: pas-une-date\n---\n';
  assert.equal(frontmatterLastmod(fm), '2026-10-18');
});

test('aucune date => null', () => {
  assert.equal(frontmatterLastmod('---\ntitle: Sans date\n---\n'), null);
  assert.equal(frontmatterLastmod(undefined), null);
});

test('construit une URL de page avec slash final', () => {
  assert.equal(contentUrl('/articles/', 'mon-guide.mdx'), '/articles/mon-guide/');
  assert.equal(contentUrl('/actualites', 'breve.mdx'), '/actualites/breve/');
});
