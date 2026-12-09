import React from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../cart.jsx'
import { money, thumb, STORE } from '../store.js'
export default function CartDrawer() {
  const { open, setOpen, lines, total, setQty } = useCart()
  if (!open) return null
  const msg = encodeURIComponent('Hi Mugdog! I want to order:\n' + lines.map(l => `• ${l.p.t}${l.variant !== 'Default Title' ? ' (' + l.variant + ')' : ''} × ${l.qty}`).join('\n') + `\nTotal: ${money(total)}`)
  return (<>
    <div className="scrim" onClick={() => setOpen(false)} />
    <aside className="drawer" aria-label="Cart">
      <header>Your cart <button onClick={() => setOpen(false)} aria-label="Close">✕</button></header>
      <div className="lines">
        {!lines.length && <div className="empty">Your cart is empty.</div>}
        {lines.map(l => (
          <div className="line" key={l.k}>
            <img src={thumb(l.p.img[0], 160)} alt="" />
            <div><Link to={'/products/' + l.p.h} onClick={() => setOpen(false)}>{l.p.t}</Link>
              {l.variant !== 'Default Title' && <div style={{color:'var(--muted)'}}>{l.variant}</div>}
              <div>{money(l.price)}</div>
              <div className="q"><button onClick={() => setQty(l.k, l.qty - 1)}>−</button>{l.qty}<button onClick={() => setQty(l.k, l.qty + 1)}>+</button></div></div>
          </div>))}
      </div>
      {lines.length > 0 && <footer>
        <div className="tot"><span>Subtotal</span><b style={{fontWeight:500}}>{money(total)}</b></div>
        <a className="btn block" href={`https://wa.me/${STORE.whatsapp}?text=${msg}`} target="_blank" rel="noreferrer">Checkout on WhatsApp</a>
        <small style={{color:'var(--muted)',textAlign:'center'}}>Demo checkout — connect your payment gateway or Shopify checkout here.</small>
      </footer>}
    </aside></>)
}
