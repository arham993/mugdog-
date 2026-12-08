import React, { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { collections, money, discount, thumb, needsCustom, variantAvailable, CUSTOM_RULES as R, STORE } from '../store.js'
import { useStoreData } from '../store-context.jsx'
import { useCart } from '../cart.jsx'
import ProductCard from '../components/ProductCard.jsx'

const faqs = custom => [
  custom && ['How do I personalise this?', 'Type your text, choose a design image, or both, before adding to cart. Design files are sent to us in the WhatsApp chat.'],
  ['How long does delivery take?', 'Pan-India orders ship in 4–7 business days. Same-day delivery is available in Jaipur on eligible orders — message us to check.'],
  ['What if it arrives damaged?', 'Message us with photos within 48 hours and we will replace it.'],
  ['Can I return a customised product?', 'Customised products are made to order and cannot be returned.'],
].filter(Boolean)

export default function Product() {
  const { handle } = useParams(); const { products, byHandle } = useStoreData(); const p = byHandle[handle]
  const { add, lines } = useCart(); const nav = useNavigate()
  const [sp] = useSearchParams(); const editKey = sp.get('edit'); const editing = lines.find(l => l.k === editKey && l.h === handle)
  const [img, setImg] = useState(null); const [vi, setVi] = useState(0); const [qty, setQty] = useState(1)
  const [msg, setMsg] = useState(''); const [file, setFile] = useState(''); const [error, setError] = useState(''); const [fileError, setFileError] = useState('')
  const [sticky, setSticky] = useState(false)
  const buyRef = useRef(); const customRef = useRef()

  useEffect(() => {
    const i = editing ? p.v.findIndex(v => v.name === editing.variant) : p?.v.findIndex(variantAvailable)
    setVi(Math.max(0, i ?? 0)); setImg(null); setQty(editing?.qty || 1)
    setMsg(editing?.custom?.text || ''); setFile(editing?.custom?.file || ''); setError(''); setFileError('')
    window.scrollTo(0, 0)
  }, [handle, editKey])
  useEffect(() => { if (p) document.title = `${p.t} – ${STORE.name}`; return () => { document.title = 'Mugdog – Custom Mugs, Beer Mugs & Tote Bags' } }, [p])
  useEffect(() => {
    const check = () => setSticky(buyRef.current ? buyRef.current.getBoundingClientRect().bottom < 0 : false)
    check(); window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [handle])

  if (!p) return <div className="wrap empty">Product not found. <Link className="link-u" to="/collections/all">Shop all</Link></div>
  const v = p.v[vi]; const price = v?.price ?? p.price; const compare = v ? v.compare : p.compare
  const custom = needsCustom(p); const unavailable = p.sold || (v && !variantAvailable(v))
  const col = { 'Tote Bags': 'tote-bags', 'Beer Mugs': 'beer-mugs', combo: 'combos', Mugs: 'mugs', 'Bar Set': 'bar-set' }[p.type] || 'all'
  const related = products.filter(x => x.type === p.type && x.h !== p.h && !x.sold).slice(0, 4)
  const paragraphs = p.d.split('\n').filter(Boolean)
  const main = img || v?.img || p.img[0]
  const images = [...new Set([...p.img, ...p.v.map(x => x.img).filter(Boolean)])]

  const pickFile = e => {
    const f = e.target.files[0]; setFileError(''); setFile('')
    if (!f) return
    if (!R.fileTypes.includes(f.type)) { setFileError('Please choose a JPG or PNG image.'); e.target.value = ''; return }
    if (f.size > R.maxMB * 1024 * 1024) { setFileError(`That file is over ${R.maxMB} MB. Please choose a smaller one.`); e.target.value = ''; return }
    setFile(f.name); setError('')
  }
  const buy = () => {
    const details = custom ? { text: msg.trim(), file } : null
    if (custom && !details.text && !details.file) {
      setError('Enter your text or choose a design image to continue.')
      customRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' }); customRef.current.querySelector('input').focus({ preventScroll: true })
      return
    }
    if (add(p.h, v?.name || 'Default Title', qty, details, editing?.k) && editing) nav('/products/' + p.h, { replace: true })
  }
  const label = unavailable ? 'Sold out' : editing ? 'Update cart' : 'Add to cart'

  return (<div className="wrap">
    <div className="crumbs"><Link to="/">Home</Link> / <Link to={'/collections/' + col}>{collections[col].title}</Link> / {p.t}</div>
    <div className="pdp">
      <div className="gallery"><div className="main"><img src={thumb(main, 1000)} alt={p.t} width="1000" height="1000" fetchpriority="high" /></div>
        {images.length > 1 && <div className="thumbs">{images.map((u, n) => <button key={u} className={u === main ? 'on' : ''} onClick={() => setImg(u)} aria-label={`Photo ${n + 1}`}><img src={thumb(u, 160)} alt="" /></button>)}</div>}</div>
      <div>
        <h1>{p.t}</h1>
        <div className="p-price">{money(price)}{compare > price && <><s>{money(compare)}</s><small>Save {discount({ price, compare })}%</small></>}</div>
        {p.mat && <ul className="facts"><li><span>Material</span>{p.mat}</li></ul>}
        {p.v.length > 0 && <div className="opts" role="group" aria-label="Options">{p.v.map((x, n) => <button key={x.name} className={n === vi ? 'on' : ''} aria-pressed={n === vi} disabled={!variantAvailable(x)} onClick={() => { setVi(n); setImg(null) }}>{x.name}{!variantAvailable(x) && ' (sold out)'}</button>)}</div>}
        {custom && <div className="custom" ref={customRef}>
          <h2>Personalise it</h2>
          <label>Your name or text
            <input type="text" value={msg} maxLength={R.maxText} onChange={e => { setMsg(e.target.value); setError('') }} aria-invalid={Boolean(error)} />
            <small className="muted">{msg.length}/{R.maxText}</small></label>
          <label>Design or photo (JPG or PNG, up to {R.maxMB} MB)
            <input type="file" accept={R.fileTypes.join(',')} onChange={pickFile} />
            {file && <small className="muted">Selected: {file}. Attach this file in the WhatsApp chat when you send your order.</small>}</label>
          {fileError && <div className="error" role="alert">{fileError}</div>}
          {error && <div className="error" role="alert">{error}</div>}
        </div>}
        <div className="buy" ref={buyRef}>
          <div className="r"><div className="qty"><button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button><span>{qty}</span><button onClick={() => setQty(qty + 1)} aria-label="Increase quantity">+</button></div>
            <button className="btn block" disabled={unavailable} onClick={buy}>{label}</button></div>
          <a className="link-u help" href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent('Hi Mugdog, I have a question about ' + p.t)}`} target="_blank" rel="noreferrer">Ask us on WhatsApp</a>
        </div>
        <div className="acc">
          {paragraphs.length > 0
            ? <details open><summary>Description</summary>{paragraphs.map((l, n) => <p key={n}>{l}</p>)}</details>
            : custom && <details open><summary>Description</summary><p>Made to order with your text or design. Add your details above, then send your order on WhatsApp.</p></details>}
          <details><summary>Shipping & delivery</summary><p>Pan-India orders ship in 4–7 business days. Same-day delivery in Jaipur is available on eligible orders only. <Link className="link-u" to="/page/shipping">Shipping policy</Link></p></details>
          {p.type === 'Mugs' && <details><summary>Care instructions</summary><p>Hand washing is recommended to help the print last longer. Avoid harsh scrubbing.</p></details>}
        </div>
        <div className="acc faq"><h2>Common questions</h2>{faqs(custom).map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div>
    </div>
    {related.length > 0 && <section className="section"><div className="sec-head"><h2>You may also like</h2></div><div className="grid">{related.map(r => <ProductCard key={r.h} p={r} />)}</div></section>}
    {sticky && !unavailable && <div className="sticky-buy"><div><b>{money(price)}</b><small>{v ? v.name : p.t}</small></div><button className="btn" onClick={buy}>{label}</button></div>}
  </div>)
}
