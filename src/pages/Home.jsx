import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Carousel from '../components/Carousel.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { collections, inCollection, coverOf, thumb, STORE } from '../store.js'
import { useStoreData } from '../store-context.jsx'

const slides = [
  { t: ['Mugs.', 'Made for.', 'You.'], to: 'mugs', bg: 'var(--sage)' },
  { t: ['Christmas.', 'Gifted.', 'Personal.'], to: 'personalized', bg: 'var(--blush)' },
  { t: ['Beer.', 'Mugs.', 'Cheers.'], to: 'beer-mugs', bg: 'var(--sand)' },
]
const cats = ['mugs', 'beer-mugs', 'tote-bags', 'combos', 'bar-set', 'couple', 'rakhi', 'fathers-day', 'mothers-day', 'eid', 'religious', 'personalized']
const occ = [['birthday', 'Cake, candles & a perfect mug'], ['couple', 'Matching sets for two'], ['friendship', 'For the one who gets you'], ['corporate', 'Gifts that impress'], ['personalized', 'Your name, your design'], ['under-299', 'Thoughtful, pocket-friendly']]

export default function Home() {
  const { products } = useStoreData()
  const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI(x => (x + 1) % slides.length), 5500); return () => clearInterval(t) }, [])
  const best = inCollection(products, 'best-sellers').slice(0, 12)
  const beer = inCollection(products, 'beer-mugs').filter(p => !p.sold).slice(0, 8)
  const tote = inCollection(products, 'tote-bags').filter(p => !p.sold).slice(0, 8)
  const mosaic = inCollection(products, 'mugs').filter(p => !p.sold).slice(40, 52)
  return (<>
    <section className="hero">
      {slides.map((s, n) => (
        <div key={n} className={'slide' + (n === i ? ' on' : '')} style={{ background: s.bg }}>
          <div className="wrap"><div className="inner">
            <div><div className="stars">★★★★★ <span style={{ color: 'var(--text)', fontSize: 13 }}>4.9 (589)</span></div>
              <h1>{s.t.map((l, k) => <div key={k}>{l}</div>)}</h1>
              <Link className="btn" to={'/collections/' + s.to}>SHOP NOW</Link></div>
            <div className="art"><img src={thumb(coverOf(products, s.to), 800)} alt="" /></div>
          </div></div>
        </div>))}
      <div className="car-ctl" style={{ position: 'absolute', bottom: 14, width: '100%', margin: 0 }}>
        <button onClick={() => setI((i + slides.length - 1) % slides.length)}>‹</button>
        {slides.map((_, n) => <span key={n} onClick={() => setI(n)} style={{ cursor: 'pointer', width: n === i ? 26 : 8, height: 8, borderRadius: 9, background: n === i ? 'var(--text)' : '#0003' }} />)}
        <button onClick={() => setI((i + 1) % slides.length)}>›</button>
      </div>
    </section>

    <section className="section"><div className="wrap">
      <div className="sec-head"><h2>Shop by Category</h2></div>
      <Carousel className="cats">{cats.map(s => <Link key={s} className="cat" to={'/collections/' + s}><img loading="lazy" src={thumb(coverOf(products, s), 240)} alt="" />{collections[s].title}</Link>)}</Carousel>
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="sec-head"><h2>Best Sellers</h2><Link className="link-u" to="/collections/best-sellers">View all products</Link></div>
      <Carousel>{best.map(p => <ProductCard key={p.h} p={p} />)}</Carousel>
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap tiles">
      {[['Special combo', 'Winter Sale', 'combos', 'var(--sand)'], ['Just arrived!', 'Stranger Things', 'personalized', 'var(--sage)'], ['Collection', 'Christmas Gifts', 'under-499', 'var(--sky)']].map(([a, b, s, bg], n) => (
        <div className="tile" key={s} style={{ background: bg }}>
          <img loading="lazy" src={thumb(inCollection(products, s).filter(p => !p.sold)[n * 3]?.img[0], 700)} alt="" />
          <small>{a}</small><h3>{b}</h3><Link className="btn sm" to={'/collections/' + s}>Show more</Link>
        </div>))}
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="sec-head"><h2>Shop by Occasion</h2></div>
      <div className="circles">{occ.map(([s, d]) => <Link key={s} to={'/collections/' + s}><img loading="lazy" src={thumb(coverOf(products, s), 300)} alt="" />{collections[s].title}<small>{d}</small></Link>)}</div>
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="band"><h2>Gifts <em>delivered</em> to your<br />doorstep</h2>
        <p style={{ marginTop: 14 }}>Same-day delivery in Jaipur · Pan-India shipping · Customised on WhatsApp</p>
        <div className="row"><Link className="btn" to="/page/about">ABOUT US</Link><a className="btn outline" href={`https://wa.me/${STORE.whatsapp}`}>CUSTOM ORDER</a></div></div>
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="sec-head"><h2>Beer Mugs</h2><Link className="link-u" to="/collections/beer-mugs">View all products</Link></div>
      <div className="grid">{beer.map(p => <ProductCard key={p.h} p={p} />)}</div>
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="photo-band"><div className="mosaic">{mosaic.map(p => <img key={p.h} loading="lazy" src={thumb(p.img[0], 300)} alt="" />)}</div>
        <div className="content"><div>100%</div><h2>Customised Mugs</h2><Link className="btn" style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }} to="/collections/personalized">View products</Link></div></div>
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="sec-head"><h2>Tote Bags</h2><Link className="link-u" to="/collections/tote-bags">View all products</Link></div>
      <div className="grid">{tote.map(p => <ProductCard key={p.h} p={p} />)}</div>
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="sec-head"><h2>We promise!</h2></div>
      <div className="promise">{[['Every day', 'Fresh designs'], ['Hand-checked', 'Quality prints'], ['Same day', 'Jaipur delivery']].map(([a, b]) => <div key={b}><small>{a}</small><h3>{b}</h3></div>)}</div>
    </div></section>
  </>)
}
