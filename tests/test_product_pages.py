import hashlib
import json
import unittest
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]
PRODUCTS = json.loads((ROOT / "content/products.json").read_text())
BASE = "https://synctools.cn"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.tags = []
        self.ids = set()
        self.anchors = []
        self.schemas = []
        self.title = ""
        self.text = ""
        self.in_title = False
        self.in_schema = False
        self.schema = ""
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        self.tags.append((tag, d))
        if "id" in d:
            self.ids.add(d["id"])
        if tag == "a":
            self.anchors.append(d.get("href", ""))
        if tag == "title":
            self.in_title = True
        if tag == "script" and d.get("type") == "application/ld+json":
            self.in_schema = True
            self.schema = ""

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "script" and self.in_schema:
            self.in_schema = False
            self.schemas.append(json.loads(self.schema))

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        elif self.in_schema:
            self.schema += data
        else:
            self.text += data

    def attrs(self, tag):
        return [a for t, a in self.tags if t == tag]

    def meta(self, name, property_=False):
        key = "property" if property_ else "name"
        return next(x["content"] for x in self.attrs("meta") if x.get(key) == name)


class ProductPageTests(unittest.TestCase):
    def test_static_asset_versions_match_contents(self):
        pages = list(ROOT.glob("*.html")) + list((ROOT / "products").glob("*/index.html"))
        for file in pages:
            page = Page(file)
            for tag, attr in (("link", "href"), ("script", "src")):
                for item in page.attrs(tag):
                    ref = urlsplit(item.get(attr, ""))
                    if ref.scheme or ref.netloc or not (ref.path.endswith(".css") or ref.path.endswith(".js")):
                        continue
                    asset = (file.parent / ref.path).resolve()
                    if asset.name not in ("styles.css", "product-page.css", "subpage.css") and asset.parent != ROOT / "assets" / "js":
                        continue
                    expected = hashlib.sha256(asset.read_bytes()).hexdigest()[:12]
                    self.assertEqual(ref.query, "v=" + expected, (file, ref.path))

    def test_home_links_work_with_no_javascript(self):
        for filename in ("index.html", "SyncTools Pro.html"):
            page = Page(ROOT / filename)
            self.assertIn("products", page.ids)
            for p in PRODUCTS:
                self.assertIn(f"products/{p['slug']}/", page.anchors)
        header = (ROOT / "parts/Header.jsx").read_text()
        for p in PRODUCTS:
            self.assertIn(f"href: 'products/{p['slug']}/'", header)
        self.assertIn("href={d.href}", header)
        self.assertNotIn("<QQLoginButton", header)
        self.assertNotIn("<QQLoginButton", (ROOT / "parts/SubShared.jsx").read_text())
        self.assertIn("<QQLoginButton", (ROOT / "parts/pages/AccountPage.jsx").read_text())

    def test_download_routes_and_changelog(self):
        download = "https://activate.synctools.cn/download"
        legacy = Page(ROOT / "Download.html")
        self.assertEqual(legacy.meta("robots"), "noindex,follow")
        self.assertEqual([x["href"] for x in legacy.attrs("link") if x.get("rel") == "canonical"], [download])
        self.assertIn(download, legacy.anchors)
        self.assertIn({"http-equiv": "refresh", "content": "0; url=" + download}, legacy.attrs("meta"))
        entries = json.loads((ROOT / "content/changelog.json").read_text())
        self.assertEqual(len(entries), 4)
        docs = Page(ROOT / "Docs.html")
        self.assertIn("changelog", docs.ids)
        for entry in entries:
            self.assertIn(entry["version"], docs.text)
            for change in entry["changes"]:
                self.assertIn(change, docs.text)
        source = (ROOT / "parts/pages/DocsPage.jsx").read_text()
        guide = source.split('id="guide"', 1)[1].split('id="features"', 1)[0]
        self.assertNotIn("激活", guide)
        self.assertNotIn("yuque.com", source)
        self.assertIn("CHANGELOG_ENTRIES", source)
        for path in [ROOT / "index.html", ROOT / "Docs.html", *list((ROOT / "products").glob("*/index.html"))]:
            page = Page(path)
            self.assertIn(download, page.anchors)
            self.assertFalse(any("Download.html" in link for link in page.anchors))
        sitemap = {el.text for el in ET.parse(ROOT / "sitemap.xml").findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
        self.assertNotIn(BASE + "/Download.html", sitemap)

    def test_product_pages_have_unique_indexable_metadata_and_content(self):
        titles, descriptions, canonicals = set(), set(), set()
        for p in PRODUCTS:
            page = Page(ROOT / "products" / p["slug"] / "index.html")
            canonical = BASE + "/products/" + p["slug"] + "/"
            self.assertEqual(page.title, p["title"])
            self.assertEqual(page.meta("description"), p["description"])
            self.assertEqual(page.meta("robots"), "index,follow")
            self.assertEqual(page.meta("og:url", True), canonical)
            self.assertEqual(page.meta("og:title", True), page.title)
            self.assertEqual([x["href"] for x in page.attrs("link") if x.get("rel") == "canonical"], [canonical])
            self.assertEqual(len(page.attrs("h1")), 1)
            self.assertIn(p["headline"], page.text)
            for feature, description in p["features"]:
                self.assertIn(feature, page.text)
                self.assertIn(description, page.text)
            for question, answer in p["faqs"]:
                self.assertIn(question, page.text)
                self.assertIn(answer, page.text)
            self.assertIn(p["compatibility"], page.text)
            graph = page.schemas[0]["@graph"]
            self.assertIn("BreadcrumbList", {x["@type"] for x in graph})
            self.assertIn("SoftwareApplication", {x["@type"] for x in graph})
            self.assertTrue(all(not a.get("src") for a in page.attrs("script")), "product content must be static")
            self.assertNotIn("QQ登录", page.text)
            self.assertNotIn("QQ登录", "".join(page.anchors))
            for href in page.anchors:
                self.assertTrue(href and href != "#", f"placeholder href on {p['slug']}")
                u = urlsplit(href)
                if u.scheme or u.netloc:
                    self.assertEqual(u.scheme, "https")
                    continue
                path = page.path.parent / unquote(u.path) if u.path else page.path
                path = path.resolve()
                if path.is_dir():
                    path /= "index.html"
                self.assertTrue(path.is_file(), (page.path, href))
                if u.fragment:
                    self.assertIn(u.fragment, Page(path).ids, (page.path, href))
            titles.add(page.title)
            descriptions.add(page.meta("description"))
            canonicals.add(canonical)
        self.assertEqual(len(titles), len(PRODUCTS))
        self.assertEqual(len(descriptions), len(PRODUCTS))
        sitemap = {el.text for el in ET.parse(ROOT / "sitemap.xml").findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
        self.assertTrue(canonicals.issubset(sitemap))
        self.assertTrue({BASE + "/", BASE + "/Store.html", BASE + "/Docs.html"}.issubset(sitemap))


if __name__ == "__main__":
    unittest.main()
