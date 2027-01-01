#!/usr/bin/env python3
"""Generate independently crawlable language versions from the Korean source pages.
Run from the repository root with Python 3 and lxml installed.
"""
from pathlib import Path
from copy import deepcopy
from urllib.parse import urlsplit
from lxml import html, etree
import argparse, json, re

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://aminternational.co.kr'
LOCALES = {'ko': ('ko-KR', 'ko_KR', 'KR', '한국어'), 'en': ('en', 'en_US', 'EN', 'English'),
           'zh': ('zh-CN', 'zh_CN', 'CN', '简体中文'), 'ja': ('ja', 'ja_JP', 'JP', '日本語')}
TRANSLATIONS = json.loads((ROOT / 'i18n/translations.json').read_text())
PAGES = json.loads((ROOT / 'i18n/pages.json').read_text())
KOREAN = re.compile('[가-힣]')
ATTRS = {'alt','aria-label','title','placeholder','data-name','data-category','data-alt','content','data-title','data-description','data-tooltip','aria-description','label'}
missing = set()

def route(page, loc):
    return ('/' + (loc + '/' if loc != 'ko' else '') + ('' if page == 'index.html' else page))

def translate(value, loc):
    if not value or loc == 'ko': return value
    stripped = value.strip()
    entry = TRANSLATIONS.get(value) or TRANSLATIONS.get(stripped)
    if entry:
        if value in TRANSLATIONS: return entry[loc]
        return value[:len(value)-len(value.lstrip())] + entry[loc] + value[len(value.rstrip()):]
    if KOREAN.search(value): missing.add(value)
    return value

def localize_js(script, loc):
    if loc == 'ko': return script
    def convert(m):
        value = m.group(2)
        prefix = ''
        if value.startswith(r'\n'): prefix, value = r'\n', value[2:]
        if value in TRANSLATIONS:
            replacement = TRANSLATIONS[value][loc]
            # Preserve escaped leading newline for the mail subject.
            return json.dumps(('\n' if prefix else '') + replacement, ensure_ascii=False)
        if KOREAN.search(value): missing.add(value)
        return m.group(0)
    # A dynamic count needs language-specific order rather than string-by-string translation.
    count = {'en':"count + (count === 1 ? ' product' : ' products')",
             'zh':"count + '款产品'",'ja':"count + '製品'"}[loc]
    script = script.replace("'제품 ' + count + '개'", count)
    return re.sub(r"(['\"])([^'\"\n]*[가-힣][^'\"\n]*)\1", convert, script)

def internal_url(value, loc, resources=True):
    if not value or loc == 'ko': return value
    u = urlsplit(value)
    if u.scheme or u.netloc:
        if u.netloc != 'aminternational.co.kr': return value
        if u.path.lstrip('/') not in PAGES and u.path != '/': return value
        if u.fragment in ('organization', 'website', 'brand'): return value
        page = u.path.lstrip('/') or 'index.html'
        return SITE + route(page, loc) + ('?' + u.query if u.query else '') + ('#'+u.fragment if u.fragment else '')
    if value.startswith(('#','data:','//')): return value
    path = u.path.lstrip('/')
    if not path: return value
    if path in PAGES:
        new = route(path,loc)
    elif resources and path == 'script.js':
        new = f'/{loc}/script.js'
    elif resources:
        new = '/' + path if not value.startswith('/') else u.path
    else: return value
    return new + ('?' + u.query if u.query else '') + ('#'+u.fragment if u.fragment else '')

def json_translate(obj,loc,parent=None):
    if isinstance(obj,list): return [json_translate(x,loc,parent) for x in obj]
    if isinstance(obj,dict):
        out={}
        obj_type=obj.get('@type')
        for key,value in obj.items():
            if key=='inLanguage': out[key]=LOCALES[loc][0]
            elif key in ('url','@id','item') and isinstance(value,str):
                # Retain a stable global organization and website entity across languages.
                if obj_type in ('Organization','WebSite','Brand'):out[key]=value
                else:out[key]=internal_url(value,loc,False)
            else:out[key]=json_translate(value,loc,key)
        return out
    if isinstance(obj,str):
        return translate(obj,loc) if KOREAN.search(obj) else obj
    return obj

def language_control(doc,page,loc):
    for e in doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," lang-selector ")]'): e.getparent().remove(e)
    header=doc.xpath('//header//div[contains(concat(" ",normalize-space(@class)," ")," nav-wrap ")]')[0]
    details=html.Element('details',{'class':'lang-selector'})
    summary=html.Element('summary',{'aria-label':translate('언어 선택',loc),'title':translate('언어 선택',loc)})
    summary.text=LOCALES[loc][2]
    details.append(summary)
    menu=html.Element('div',{'class':'lang-options'})
    for code,(lang,_,short,name) in LOCALES.items():
        a=html.Element('a',{'href':route(page,code),'hreflang':lang,'lang':lang,'data-locale':code})
        if loc==code:a.set('aria-current','page')
        a.text=short+' · '+name
        menu.append(a)
    details.append(menu)
    theme=header.xpath('./button[contains(@class,"theme-toggle")]')
    if theme:header.insert(header.index(theme[0]),details)
    else:header.append(details)

def seo(doc,page,loc):
    head=doc.xpath('//head')[0]
    for e in head.xpath('./link[@rel="alternate"][@hreflang] | ./meta[@property="og:locale:alternate"]'):head.remove(e)
    # Always link to the same clean home URL as the sitemap. After the initial
    # Korean rewrite, a subsequent rebuild starts from href="/" as well.
    for link in doc.xpath('//a[not(@data-locale) and (@href="index.html" or @href="/")]'):
        link.set('href',route('index.html',loc))
    if loc == 'ko':
        head.append(html.Element('link', rel='alternate', type='application/rss+xml',
                       title='AM INTERNATIONAL 제품과 사업 소식', href=SITE+'/rss.xml'))
    canonical=SITE+route(page,loc)
    for e in head.xpath('./link[@rel="canonical"]'):e.set('href',canonical)
    for e in head.xpath('./meta[@property="og:url"]'):e.set('content',canonical)
    for e in head.xpath('./meta[@property="og:locale"]'):e.set('content',LOCALES[loc][1])
    for code,(lang,og,_,__) in LOCALES.items():
        head.append(html.Element('link', rel='alternate', hreflang=lang, href=SITE+route(page,code)))
        if code!=loc:head.append(html.Element('meta',property='og:locale:alternate',content=og))
    head.append(html.Element('link', rel='alternate', hreflang='x-default', href=SITE+route(page,'ko')))
    if not head.xpath('./link[contains(@href,"locale.css")]'):head.append(html.Element('link',rel='stylesheet',href='/locale.css?v=20261228'))
    body=doc.xpath('//body')[0]
    if not body.xpath('./script[contains(@src,"locale.js")]'):body.append(html.Element('script',src='/locale.js?v=20261228',defer='defer'))

def localize(doc,page,loc):
    for link in doc.xpath('//head/link[@type="application/rss+xml"]'):
        link.getparent().remove(link)
    for e in doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," lang-selector ")]'): e.getparent().remove(e)
    doc.getroot().set('lang',LOCALES[loc][0])
    if loc!='ko':
        for e in doc.getroot().iter():
            if not isinstance(e.tag,str):continue
            if e.tag == 'script':
                if e.get('type')=='application/ld+json' and e.text:
                    try:e.text=json.dumps(json_translate(json.loads(e.text),loc),ensure_ascii=False,separators=(',',':'))
                    except (ValueError,TypeError):raise RuntimeError(f'Invalid JSON-LD: {page}')
                elif e.text:e.text=localize_js(e.text,loc)
            elif e.tag!='style':
                if e.text:e.text=translate(e.text,loc)
            if e.tail:e.tail=translate(e.tail,loc)
            for k,v in list(e.attrib.items()):
                if k in ATTRS and (KOREAN.search(v) or v in TRANSLATIONS):e.set(k,translate(v,loc))
                if k in ('href','src','action','data-gallery','data-image-fallback'):
                    if e.tag=='link' and e.get('rel') in ('alternate','canonical'):continue
                    e.set(k,internal_url(v,loc))
    language_control(doc,page,loc)
    seo(doc,page,loc)
    return doc

def serialize(doc):
    return etree.tostring(doc,method='html',encoding='unicode',doctype='<!doctype html>')+'\n'

if __name__=='__main__':
    for page in PAGES:
        doc=html.parse(str(ROOT/page))
        # Korean pages are the single source of truth, while the generator refreshes their hreflang controls.
        original=deepcopy(doc)
        for loc in LOCALES:
            out=ROOT / (loc if loc!='ko' else '') / page
            out.parent.mkdir(exist_ok=True)
            out.write_text(serialize(localize(deepcopy(original),page,loc)),encoding='utf-8')
    for loc in ('en','zh','ja'):
        for name in ('script.js','firebase-public.js'):
            s=(ROOT/name).read_text()
            if name=='firebase-public.js':
                s=s.replace("'./firebase-core.js","'../firebase-core.js").replace("'./firebase-config.js","'../firebase-config.js")
            (ROOT/loc/name).write_text(localize_js(s,loc),encoding='utf-8')
    from xml.etree.ElementTree import Element, SubElement, tostring, register_namespace
    register_namespace('', 'http://www.sitemaps.org/schemas/sitemap/0.9')
    register_namespace('xhtml','http://www.w3.org/1999/xhtml')
    ns='http://www.sitemaps.org/schemas/sitemap/0.9'; xn='http://www.w3.org/1999/xhtml'
    urls=Element('{'+ns+'}urlset')
    for page in PAGES:
        for loc in LOCALES:
            node=SubElement(urls,'{'+ns+'}url')
            SubElement(node,'{'+ns+'}loc').text=SITE+route(page,loc)
            for code,(lang,*_) in LOCALES.items():
                SubElement(node,'{'+xn+'}link',{'rel':'alternate','hreflang':lang,'href':SITE+route(page,code)})
            SubElement(node,'{'+xn+'}link',{'rel':'alternate','hreflang':'x-default','href':SITE+route(page,'ko')})
    (ROOT/'sitemap.xml').write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n'+tostring(urls,encoding='utf-8')+b'\n')
    # The feed contains only public catalog, brand and service entries. Preserve
    # their canonical identities, and never use a build date as a publication date.
    feed=Element('rss',version='2.0')
    channel=SubElement(feed,'channel')
    for tag,value in [('title','에이엠인터내셔널 제품과 사업 정보'),('link',SITE+'/'),
                      ('description','데일리해빗, 오드벨, 아스크라 제품 정보와 브랜드 개발 및 유통 제휴 안내'),
                      ('language','ko-KR')]:
        SubElement(channel,tag).text=value
    products=html.parse(str(ROOT/'products.html'))
    catalog=list(dict.fromkeys(products.xpath('//main//a[starts-with(@href,"product-")]/@href')))
    if set(catalog)!={p for p in PAGES if p.startswith('product-')}:
        raise ValueError('Public catalog and product pages disagree')
    for page in catalog+[p for p in PAGES if p.startswith(('brand-','business-'))]:
        doc=html.parse(str(ROOT/page))
        entry=SubElement(channel,'item')
        url=SITE+route(page,'ko')
        SubElement(entry,'title').text=doc.xpath('string(//title)').split(' | ')[0]
        SubElement(entry,'link').text=url
        SubElement(entry,'guid',isPermaLink='true').text=url
        SubElement(entry,'description').text=doc.xpath('string(//meta[@name="description"]/@content)')
    (ROOT/'rss.xml').write_bytes(tostring(feed,encoding='utf-8',xml_declaration=True)+b'\n')
    if missing:
        print('Untranslated Korean strings:',len(missing))
        for s in sorted(missing):print(repr(s))
        raise SystemExit(2)
    print(f'Generated {len(PAGES)*len(LOCALES)} pages, with reciprocal hreflang and localized scripts.')
