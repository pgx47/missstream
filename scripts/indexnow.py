#!/usr/bin/env python3
"""Ping IndexNow avec les URLs du sitemap (Bing, Yandex, Ecosia...)."""
import os
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KEY = os.environ.get("INDEXNOW_KEY", "")
HOST = "missstream.xyz"


def urls_from_sitemap(root=ROOT) -> list[str]:
    base = f"https://{HOST}"
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    candidates = sorted(
        p for p in (root / "dist").glob("sitemap-*.xml") if "index" not in p.name
    ) + [root / "public" / "sitemap-latest.xml"]
    for xml in candidates:
        if not xml.is_file():
            continue
        urls = [loc.text for loc in ET.parse(xml).getroot().findall("s:url/s:loc", ns)]
        if urls:
            return urls
    # fallback : reconstruit depuis les fichiers de contenu
    urls = [base + "/", base + "/articles/", base + "/actualites/", base + "/bons-plans/"]
    for d, p in [("guides", "/articles/"), ("news", "/actualites/")]:
        for f in (root / f"src/content/{d}").glob("*.mdx"):
            urls.append(base + p + f.stem + "/")
    return urls


def main() -> int:
    if not KEY:
        print("INDEXNOW_KEY absent : skip.")
        return 0
    urls = urls_from_sitemap()
    import json

    payload = json.dumps(
        {
            "host": HOST,
            "key": KEY,
            "keyLocation": f"https://{HOST}/{KEY}.txt",
            "urlList": urls,
        }
    ).encode()
    req = urllib.request.Request(
        "https://api.indexnow.org/indexnow",
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        urllib.request.urlopen(req, timeout=20)
        print(f"IndexNow: {len(urls)} URLs pingées")
    except Exception as e:
        print(f"IndexNow KO (non-bloquant) : {e}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
