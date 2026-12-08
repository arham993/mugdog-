import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../cart.jsx'
import { money, thumb, needsCustom, STORE } from '../store.js'
export default function CartDrawer() {
  const { open, setOpen, lines, total, setQty } = useCart()
  useEffect(() => {
    if (!open) return
    const esc = e => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', esc); document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = '' }
  }, [open])
  if (!open) return null
  const blocked = lines.some(l => l.problem)
  const describe = l => [
    `• ${l.p.t}${l.variant !== 'Default Title' ? ' (' + l.variant + ')' : ''} × ${l.qty} — ${money(l.price * l.qty)}`,
    l.custom?.text && `   Text: ${l.custom.text}`,
    l.custom?.file && `   Design file: ${l.custom.file} (I will attach it in this chat)`,
  ].filter(Boolean).join('\n')
  const msg = encodeURIComponent(`Hi Mugdog! I want to order:\n${lines.map(describe).join('\n')}\nSubtotal: ${money(total)}`)
  const files = lines.some(l => l.custom?.file)
  return (<>
    <div className="scrim" onClick={() => setOpen(false)} />
    <aside className="drawer" aria-label="Cart">
      <header>Your cart <button className="x" onClick={() => setOpen(false)} aria-label="Close">✕</button></header>
      <div className="lines">
        {!lines.length && <div className="empty">Your cart is empty.<br /><Link className="link-u" to="/collections/all" onClick={() => setOpen(false)}>Continue shopping</Link></div>}
        {lines.map(l => {
          const to = '/products/' + l.p.h + (needsCustom(l.p) ? '?edit=' + encodeURIComponent(l.k) : '')
          return (
            <div className="line" key={l.k}>
              <img src={thumb(l.image, 160)} alt="" width="76" height="76" />
              <div><Link to={to} onClick={() => setOpen(false)}>{l.p.t}</Link>
                {l.variant !== 'Default Title' && <div className="muted">Option: {l.variant}</div>}
                {l.custom?.text && <div className="muted">Text: “{l.custom.text}”</div>}
                {l.custom?.file && <div className="muted">Design: {l.custom.file}</div>}
                {l.problem && <div className="error">{l.problem}</div>}
                <div>{money(l.price)}{l.qty > 1 && <> × {l.qty} = {money(l.price * l.qty)}</>}</div>
                <div className="q">
                  <button onClick={() => setQty(l.k, l.qty - 1)} aria-label="Decrease quantity">−</button>{l.qty}
                  <button onClick={() => setQty(l.k, l.qty + 1)} aria-label="Increase quantity">+</button>
                  {needsCustom(l.p) && <Link className="link-u" to={to} onClick={() => setOpen(false)}>Edit</Link>}
                  <button className="text-btn" onClick={() => setQty(l.k, 0)}>Remove</button>
                </div></div>
            </div>)
        })}
      </div>
      {lines.length > 0 && <footer>
        <div className="tot"><span>Subtotal</span><b style={{ fontWeight: 500 }}>{money(total)}</b></div>
        <small className="muted">Delivery charges are not included.</small>
        {files && <small className="muted">This preview cannot upload files. Please attach your design in the WhatsApp chat.</small>}
        {blocked ? <button className="btn block" disabled>Fix the items above to continue</button>
          : <a className="btn block" href={`https://wa.me/${STORE.whatsapp}?text=${msg}`} target="_blank" rel="noreferrer">Send order on WhatsApp</a>}
        <small className="muted" style={{ textAlign: 'center' }}>Online payment is not set up yet. Your order is confirmed only after we reply.</small>
      </footer>}
    </aside></>)
}
