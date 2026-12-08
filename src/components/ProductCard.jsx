import React from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../cart.jsx'
import { money, discount, thumb, needsCustom } from '../store.js'
export default function ProductCard({ p }) {
  const { add } = useCart(); const d = discount(p)
  const to = '/products/' + p.h
  return (
    <article className="card">
      {p.sold ? <span className="badge sold">SOLD OUT</span> : d > 0 && <span className="badge">-{d}%</span>}
      <Link to={to} className="img"><img loading="lazy" width="500" height="500" src={thumb(p.img[0], 500)} alt={p.t} /></Link>
      <div className="body">
        <h3><Link to={to}>{p.t}</Link></h3>
        <div className="price">{money(p.price)}{p.compare && <s>{money(p.compare)}</s>}</div>
        {p.mat && <div className="fact">{p.mat}</div>}
        {p.sold ? <button className="btn outline sm" disabled>Sold out</button>
          : needsCustom(p) ? <Link className="btn outline sm" to={to}>Personalise</Link>
          : p.v.length > 1 ? <Link className="btn outline sm" to={to}>Choose options</Link>
          : <button className="btn outline sm" onClick={() => add(p.h, p.v[0]?.name)}>Add to cart</button>}
      </div>
    </article>)
}
