import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { STORE, collections } from '../store.js'
import { useCart } from '../cart.jsx'
import CartDrawer from './CartDrawer.jsx'
import logo from '../../Untitled-1_logo_1_200x__2_-removebg-preview.avif'

const occasions = ['christmas', 'birthday', 'couple', 'friendship', 'corporate', 'diwali', 'rakhi', 'fathers-day', 'mothers-day', 'eid', 'under-299', 'under-499']
const recipients = ['for-mom', 'for-dad', 'for-brother', 'for-sister']
export function Logo() { return <Link to="/" className="logo"><img src={logo} alt={`${STORE.name} home`} /></Link> }

export function Header() {
  const nav = useNavigate(); const { count, total, setOpen } = useCart()
  const [q, setQ] = useState(''); const [menu, setMenu] = useState(false)
  const go = e => { e.preventDefault(); if (q.trim()) { nav('/search?q=' + encodeURIComponent(q.trim())); setMenu(false) } }
  return (<>
    <div className="announce">{STORE.announcement}</div>
    <header className={'header' + (menu ? ' open' : '')}>
      <div className="wrap">
        <div className="top">
          <Logo />
          <form className="searchbox" onSubmit={go} role="search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search mugs, totes, designs…" aria-label="Search" />
          </form>
          <button className="pill dark" onClick={() => setOpen(true)} aria-label="Open cart">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 4h2l2.5 11h11L21 7H6"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>
            <span>{'₹' + total.toLocaleString('en-IN')} ({count})</span>
          </button>
          <button className="burger pill" onClick={() => setMenu(m => !m)} aria-label="Menu">☰</button>
        </div>
        <nav className="nav" onClick={() => setMenu(false)}>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/collections/best-sellers">Featured</NavLink>
          <div className="dd"><span>Shop by Occasion ▾</span>
            <div className="menu">{occasions.map(s => <Link key={s} to={'/collections/' + s}>{collections[s].title}</Link>)}</div></div>
          <div className="dd"><span>Shop by Recipient ▾</span>
            <div className="menu">{recipients.map(s => <Link key={s} to={'/collections/' + s}>{collections[s].title}</Link>)}</div></div>
          <div className="dd"><span>Categories ▾</span>
            <div className="menu">{['mugs', 'beer-mugs', 'tote-bags', 'combos', 'bar-set'].map(s => <Link key={s} to={'/collections/' + s}>{collections[s].title}</Link>)}</div></div>
          <NavLink to="/collections/all">Shop All</NavLink>
          <NavLink to="/page/about">About Us</NavLink>
          <NavLink to="/page/contact">Contact Us</NavLink>
                  </nav>
      </div>
    </header>
    <CartDrawer />
  </>)
}

export function Footer() {
  const list = ['mugs', 'beer-mugs', 'tote-bags', 'combos', 'christmas', 'personalized']
  return (
    <footer className="footer"><div className="wrap">
      <div className="fgrid">
        <div><Logo /><p style={{marginTop:14}}>Custom mugs, beer mugs, tote bags & gifts — made to be remembered.</p>
          <p>{STORE.phone}<br/>{STORE.email}<br/>{STORE.address}</p></div>
        <div><h4>Collections</h4>{list.map(s => <Link key={s} to={'/collections/' + s}>{collections[s].title}</Link>)}</div>
        <div><h4>Quick links</h4><Link to="/collections/all">Shop All</Link><Link to="/collections/best-sellers">Featured</Link><Link to="/page/about">About Us</Link><Link to="/page/contact">Contact Us</Link><a href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent('Hi Mugdog, I want to track my order.')}`} target="_blank" rel="noreferrer">Track your order</a></div>
        <div><h4>Information</h4><Link to="/page/shipping">Shipping Policy</Link><Link to="/page/refund">Refund Policy</Link><Link to="/page/privacy">Privacy Policy</Link><Link to="/page/terms">Terms of Service</Link></div>
      </div>
      <div className="copy">© {new Date().getFullYear()} {STORE.name}. All rights reserved.</div>
    </div>
    <a className="wa" href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us</a>
    </footer>)
}
