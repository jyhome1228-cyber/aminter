"""Validate local, public HTML and discovery files before deploying. Run with Python 3 + lxml."""
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit, urljoin
import json
from lxml import etree, html

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://aminternational.co.kr/"
codes = {"ko-KR": "", "en": "en/", "zh-CN": "zh/", "ja": "ja/"}
pages = json.loads((ROOT / "i18n/pages.json").read_text())
entries = etree.parse(str(ROOT / "sitemap.xml")).getroot()
urls = {el.findtext("{*}loc"): el for el in entries}
assert len(entries) == len(urls) == len(pages) * len(codes)
assert "Sitemap: " + SITE + "sitemap.xml" in (ROOT / "robots.txt").read_text()
titles, desc, types = set(), set(), Counter()
for name in pages:
    route = "" if name == "index.html" else name
    alternatives = {code: SITE + prefix + route for code, prefix in codes.items()}
    alternatives["x-default"] = alternatives["ko-KR"]
    for code, folder in codes.items():
        url = alternatives[code]
        doc = html.parse(str(ROOT / folder / name))
        assert doc.getroot().get("lang") == code, url
        assert doc.xpath('//link[@rel="canonical"]/@href') == [url], url
        assert doc.xpath('//meta[@property="og:url"]/@content') == [url], url
        assert doc.xpath('//a[contains(concat(" ", normalize-space(@class)," ")," logo ")]/@href') == ["/"+folder]*2, url
        assert len(doc.xpath('//h1')) == 1, url
        assert "noindex" not in doc.xpath('string(//meta[@name="robots"]/@content)').lower(), url
        for nodes in (doc.xpath('//link[@hreflang]'), urls[url].findall('{*}link'), doc.xpath('//a[@data-locale]')):
            expected = {k:v for k,v in alternatives.items() if k != "x-default" or nodes[0].get('data-locale') is None}
            assert len(nodes) == len(expected), url
            assert {n.get('hreflang'):urljoin(url,n.get('href')) for n in nodes} == expected, url
        g = json.loads(doc.xpath('string(//script[@type="application/ld+json"])'))["@graph"]
        web = next(n for n in g if n["@type"] == "WebPage")
        assert web['url'] == url and web['inLanguage'] == code, url
        assert web["name"] == doc.xpath("string(//title)") == doc.xpath('string(//meta[@property="og:title"]/@content)'), url
        assert web["description"] == doc.xpath('string(//meta[@name="description"]/@content)'), url
        assert web["name"] and web["name"] not in titles and web["description"] not in desc, url
        titles.add(web["name"])
        desc.add(web["description"])
        types.update(n["@type"] for n in g)
        if name.startswith("product-"):
            product = next(n for n in g if n["@type"] == "Product")
            assert product["url"] == url and product["@id"] == web["mainEntity"]["@id"], url
            img = product["image"]
            img = img[0] if isinstance(img, list) else img
            assert doc.xpath('//meta[@property="og:image"]/@content') == [img], url
            assert (ROOT / urlsplit(img).path.lstrip("/")).is_file(), url
            crumbs = next(n for n in g if n["@type"] == "BreadcrumbList")["itemListElement"]
            assert crumbs[-1]["item"] == url, url
        feed = doc.xpath('//link[@type="application/rss+xml"]/@href')
        assert feed == ([SITE+"rss.xml"] if not folder else []), url
feed = etree.parse(str(ROOT / "rss.xml"))
links = feed.xpath("/rss/channel/item/link/text()")
assert feed.xpath("/rss/channel/item/guid/text()") == links
assert len(set(links)) == len(links)
assert set(links) == {SITE + p for p in pages if p.startswith(("business-","brand-","product-"))}
assert "noindex" in html.parse(str(ROOT/"admin.html")).xpath('string(//meta[@name="robots"]/@content)')
print(len(urls), "canonical pages,", len(links), "feed items,", dict(types))
