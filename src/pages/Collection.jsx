import React, { useEffect, useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import { collections, themes, inCollection, search, needsCustom, STORE } from '../store.js'
import { useStoreData } from '../store-context.jsx'
const PER = 24
const prices = { 'u299': ['Up to ₹299', p => p.price <= 299], '300-499': ['₹300–499', p => p.price > 299 && p.price <= 499], '500-799': ['₹500–799', p => p.price > 499 && p.price <= 799], '800': ['₹800 and above', p => p.price > 799] }
const kinds = { custom: ['Personalise it', needsCustom], ready: ['Ready-made', p => !needsCustom(p)] }
const sorts = { 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price, az: (a, b) => a.t.localeCompare(b.t), za: (a, b) => b.t.localeCompare(a.t) }
const filters = { price: ['Price', prices], kind: ['Type', kinds], theme: ['Design theme', themes] }

export default function Collection({ mode }) {
  const { products } = useStoreData()
  const { slug = 'all' } = useParams(); const [sp, setSp] = useSearchParams()
  // Filters, sort and page live in the URL, so they survive going back from a product
  const q = sp.get('q') || ''; const sort = sp.get('sort') || 'featured'; const page = Number(sp.get('page')) || 1; const avail = sp.get('stock') === '1'
  const set = (name, value) => { const n = new URLSearchParams(sp); value ? n.set(name, value) : n.delete(name); if (name !== 'page') n.delete('page'); setSp(n, { replace: name !== 'page' }) }
  const title = mode === 'search' ? `Search: “${q}”` : (collections[slug]?.title || 'Shop All')
  const base = useMemo(() => mode === 'search' ? search(products, q) : inCollection(products, slug), [mode, slug, q, products])
  const apply = skip => base.filter(p => (!avail || !p.sold) && Object.entries(filters).every(([name, [, opts]]) => name === skip || !opts[sp.get(name)] || opts[sp.get(name)][1](p)))
  const found = apply()
  const items = sorts[sort] ? [...found].sort(sorts[sort]) : found
  const active = avail || Object.keys(filters).some(n => sp.get(n))
  const clear = () => { const n = new URLSearchParams(); if (q) n.set('q', q); setSp(n, { replace: true }) }
  useEffect(() => { window.scrollTo(0, 0) }, [slug, q, page])
  useEffect(() => { document.title = `${title} – ${STORE.name}` }, [title])
  const pages = Math.ceil(items.length / PER); const shown = items.slice((page - 1) * PER, page * PER)
  return (<div className="wrap">
    <div className="crumbs"><Link to="/">Home</Link> &nbsp;/&nbsp; {title}</div>
    <div className="col-head"><h1>{title}</h1><span className="muted">{items.length} {items.length === 1 ? 'product' : 'products'}</span></div>
    {mode !== 'search' && <div className="chips" style={{ marginTop: 16 }}>{['all', 'mugs', 'beer-mugs', 'tote-bags', 'combos', 'christmas', 'personalized'].map(s => <Link key={s} to={'/collections/' + s} className={'chip' + (s === slug ? ' on' : '')}>{collections[s].title}</Link>)}</div>}
    <div className="toolbar">
      {Object.entries(filters).map(([name, [label, opts]]) => {
        const pool = apply(name)
        const available = Object.entries(opts).map(([k, [text, test]]) => [k, text, pool.filter(test).length]).filter(([k, , n]) => n > 0 || sp.get(name) === k)
        // Hide a filter when it cannot narrow anything
        if (!sp.get(name) && (!available.length || (available.length === 1 && available[0][2] === pool.length))) return null
        return <select key={name} aria-label={label} value={sp.get(name) || ''} onChange={e => set(name, e.target.value)}>
          <option value="">{label}: All</option>{available.map(([k, text, n]) => <option key={k} value={k}>{text} ({n})</option>)}</select>
      })}
      <label><input type="checkbox" checked={avail} onChange={e => set('stock', e.target.checked ? '1' : '')} /> In stock only</label>
      {active && <button className="text-btn" onClick={clear}>Clear all</button>}
      <select className="sort" aria-label="Sort" value={sort} onChange={e => set('sort', e.target.value === 'featured' ? '' : e.target.value)}>
        <option value="featured">Sort: Featured</option><option value="price-asc">Price, low to high</option><option value="price-desc">Price, high to low</option><option value="az">A–Z</option><option value="za">Z–A</option></select>
    </div>
    {shown.length ? <div className="grid">{shown.map(p => <ProductCard key={p.h} p={p} />)}</div>
      : <div className="empty">
        <p>No products found{q && <> for “{q}”</>}.</p>
        {active && <p><button className="text-btn" onClick={clear}>Clear all filters</button></p>}
        <div className="chips center">{['mugs', 'beer-mugs', 'tote-bags', 'personalized', 'all'].map(s => <Link key={s} className="chip" to={'/collections/' + s}>{collections[s].title}</Link>)}</div>
      </div>}
    {pages > 1 && <div className="pager">{Array.from({ length: pages }, (_, n) => <button key={n} className={n + 1 === page ? 'on' : ''} onClick={() => set('page', n ? String(n + 1) : '')}>{n + 1}</button>)}</div>}
  </div>)
}
