import csv, json, re, sys, html
src, dest = sys.argv[1], sys.argv[2]
rows = list(csv.DictReader(open(src, encoding='utf-8-sig')))
P = {}
for x in rows: P.setdefault(x['Handle'], []).append(x)
def plain(h):
    h = re.sub(r'<(br|/p|/li|/h\d)[^>]*>', '\n', h or '')
    h = re.sub(r'<[^>]+>', '', h)
    return re.sub(r'\n\s*\n+', '\n', html.unescape(h)).strip()
def num(s):
    try: return float(s)
    except: return None
def clean(s):
    # Catalogue fixes applied on every rebuild, so re-exports stay clean
    s = re.split(r"\n\s*If you(?:’|')d like, I can also create", s)[0]   # AI drafting leftover
    s = re.sub(r'^tand out ', 'Stand out ', s)
    s = re.sub(r'(?i)\bpersonolized\b', 'Personalised', s)
    s = re.sub(r'(?<![A-Za-z])ugdog\b', 'Mugdog', s)
    s = re.sub(r'\b(?:MugDog|MUGDOG)\b', 'Mugdog', s)
    s = re.sub(r'[ \t]*\b2025\b', '', s)
    return s.strip()
def title(s):
    s = re.sub(r'\s*\|\s*Mugdog\s*$', '', clean(s))
    return 'Personalised ' + s[13:].title() if s.startswith('Personalised ') and len(s.split()) <= 4 else s
def kind(t, cat):
    low = t.lower()
    if 'tote' in low: return 'Tote Bags'
    if 'combo' in low: return 'combo'
    if 'beer mug' in low: return 'Beer Mugs'
    if re.search(r'\bmugs?\b', low): return 'Mugs'
    if cat in ('Gift Giving', 'Gift Bags'): return 'combo'
    return ''
# Listings whose title contradicts their own description and product category
TITLE_FIX = {'possessed-maddy-stranger-things-design-tote-bag-1': 'Possessed Maddy Stranger Things Design Coffee Mug'}
TYPE_FIX = {'joey-to-my-chandler': 'Mugs'}
out = []
for handle, rs in P.items():
    f = rs[0]
    if f['Status'] != 'active': continue
    imgs = sorted({(int(r['Image Position'] or 0), r['Image Src']) for r in rs if r['Image Src']})
    images = [u for _, u in imgs]
    if not images: continue
    variants = []
    for r in rs:
        if r['Variant Price']:
            variants.append({'name': r['Option1 Value'] or 'Default Title', 'sku': r['Variant SKU'],
                'price': num(r['Variant Price']), 'compare': num(r['Variant Compare At Price']),
                'img': r.get('Variant Image') or '', 'qty': int(float(r['Variant Inventory Qty'] or 0)), 'policy': r['Variant Inventory Policy'], 'track': bool(r['Variant Inventory Tracker'])})
    if not variants: continue
    prices = [v['price'] for v in variants if v['price'] is not None]
    v0 = variants[0]
    soldout = all(v['track'] and v['policy'] == 'deny' and v['qty'] <= 0 for v in variants)
    name = TITLE_FIX.get(handle) or title(f['Title'].strip())
    cat = f['Product Category'].split('>')[-1].strip()
    ptype = next((t for k, t in TYPE_FIX.items() if handle.startswith(k)), None) or f['Type'] or kind(name, cat)
    out.append({'h': handle, 't': name, 'd': clean(plain(f['Body (HTML)'])),
        'type': ptype, 'cat': cat,
        'tags': [clean(t) for t in f['Tags'].split(',') if clean(t)],
        'img': images[:6], 'price': min(prices), 'compare': v0['compare'] if (v0['compare'] or 0) > min(prices) else None,
        'v': variants if len(variants) > 1 or variants[0]['name'] != 'Default Title' else [],
        'sold': soldout, 'mat': f.get('Drinkware material (product.metafields.shopify.drinkware-material)') or f.get('Bag/Case material (product.metafields.shopify.bag-case-material)', '')})
json.dump(out, open(dest, 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(out), 'products', sum(p['sold'] for p in out), 'sold out')
