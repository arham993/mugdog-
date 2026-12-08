import React from 'react'
import { Link } from 'react-router-dom'
import Carousel from '../components/Carousel.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { collections, inCollection, coverOf, thumb } from '../store.js'
import { useStoreData } from '../store-context.jsx'

const cats = ['mugs', 'beer-mugs', 'tote-bags']
const occasions = ['christmas', 'birthday', 'couple', 'friendship', 'corporate', 'under-299']
const recipients = ['for-mom', 'for-dad', 'for-brother', 'for-sister']

export default function Home() {
  const { products } = useStoreData()
  const featured = inCollection(products, 'best-sellers')
  const custom = inCollection(products, 'personalized')
  const circles = list => <div className="circles">{list.map(s => <Link key={s} to={'/collections/' + s}><img loading="lazy" width="300" height="300" src={thumb(coverOf(products, s), 300)} alt="" />{collections[s].title}</Link>)}</div>
  return (<>
    <section className="hero"><div className="wrap"><div className="inner">
      <div>
        <h1>Their favourite mug. Their everyday tote. Your thoughtful gift.</h1>
        <p>Coffee mugs, beer mugs and tote bags, ready-made or personalised.</p>
        <div className="actions"><Link className="btn" to="/collections/best-sellers">Shop Featured</Link><Link className="btn outline" to="/collections/personalized">Personalise a Gift</Link></div>
      </div>
      <div className="art"><img src={thumb(featured[0]?.img[0], 800)} alt={featured[0]?.t || ''} width="800" height="800" fetchpriority="high" /></div>
    </div></div></section>

    <section className="section"><div className="wrap">
      <div className="sec-head"><h2>Shop by Category</h2><Link className="link-u" to="/collections/all">Shop all</Link></div>
      <div className="cat-grid">{cats.map(s => <Link key={s} className="cat" to={'/collections/' + s}><img width="240" height="240" src={thumb(coverOf(products, s), 240)} alt="" />{collections[s].title}</Link>)}</div>
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="sec-head"><h2>Featured</h2><Link className="link-u" to="/collections/best-sellers">View all</Link></div>
      <Carousel>{featured.map(p => <ProductCard key={p.h} p={p} />)}</Carousel>
    </div></section>

    {custom.length > 0 && <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="sec-head"><h2>Personalise a Gift</h2><Link className="link-u" to="/collections/personalized">View all</Link></div>
      <p className="lead">Pick a product, add your text or design, then send your order on WhatsApp.</p>
      <div className="grid">{custom.map(p => <ProductCard key={p.h} p={p} />)}</div>
    </div></section>}

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="sec-head"><h2>Shop by Occasion</h2></div>{circles(occasions)}
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="sec-head"><h2>Shop by Recipient</h2></div>{circles(recipients)}
    </div></section>

    <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="band"><h2>Made in <em>Jaipur,</em> sent across India</h2>
        <p style={{ marginTop: 14 }}>Pan-India orders ship in 4–7 business days. Damaged items are replaced when reported with photos within 48 hours.</p>
        <div className="row"><Link className="btn" to="/page/about">About us</Link><Link className="btn outline" to="/page/refund">Refunds & replacements</Link></div></div>
    </div></section>
  </>)
}
