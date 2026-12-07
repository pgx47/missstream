import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import indexnow


class IndexNowTests(unittest.TestCase):
    def test_reads_built_sitemap_first(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "dist").mkdir()
            (root / "dist" / "sitemap-0.xml").write_text(
                '<?xml version="1.0" encoding="UTF-8"?>'
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                '<url><loc>https://missstream.xyz/articles/test/</loc></url>'
                "</urlset>"
            )
            self.assertEqual(
                indexnow.urls_from_sitemap(root),
                ["https://missstream.xyz/articles/test/"],
            )

    def test_falls_back_to_content_files(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            guides = root / "src" / "content" / "guides"
            guides.mkdir(parents=True)
            (guides / "mon-guide.mdx").write_text("---\ntitle: x\n---\n")
            urls = indexnow.urls_from_sitemap(root)
            self.assertIn("https://missstream.xyz/articles/mon-guide/", urls)

    def test_ignores_sitemap_index(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "dist").mkdir()
            (root / "dist" / "sitemap-index.xml").write_text(
                '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                "<sitemap><loc>https://missstream.xyz/sitemap-0.xml</loc></sitemap>"
                "</sitemapindex>"
            )
            urls = indexnow.urls_from_sitemap(root)
            self.assertNotIn("https://missstream.xyz/sitemap-0.xml", urls)
            self.assertIn("https://missstream.xyz/", urls)


if __name__ == "__main__":
    unittest.main()
